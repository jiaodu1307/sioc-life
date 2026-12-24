import { bindTools } from './view-tools.js';
import { interiorViewer } from './campus-interiors.js';
import { sites } from './campus-data.js';
import { buildModel } from './campus-model.js';
import { camera, createRenderer } from './campus-renderer.js';

const byId = id => document.getElementById(id);
const canvas = byId('model');
let renderer = createRenderer(canvas);
const params = new URLSearchParams(location.search);
const view = {};
let site, key, selected, geometry, markers, pending, showPlanBlocks;
const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
const nameOf = id => site.places[id]?.title || id + ' 号楼';
const pointers = new Map();
const hasInterior = place => !!(place?.room || place?.indoor);
const dialog=byId('interior');
const portable=!!byId('pocket-interiors');

function setInteriorURL(number) {
    if (portable) return;
    const url=new URL(location.href);
    if (number) url.searchParams.set('interior',number);
    else url.searchParams.delete('interior');
    if (url.href!==location.href) history.replaceState(history.state,'',url);
}
const closeTools=bindTools(byId('map-tools'));
const interior=interiorViewer(dialog,setInteriorURL,()=>{
    interior.close();
    if (history.state?.fromCampus) history.back();
    else setInteriorURL(0);
});

function showInterior(number=1) {
    const place=site.places[selected];
    if (!hasInterior(place)) { setInteriorURL(0); return; }
    const title=place.candidate ? nameOf(selected)+' · 楼位待核实' : place.unlocated ? place.short : nameOf(selected);
    interior.open(site.name.slice(0,2)+' · '+title,place,number);
}

// Only explicit clicks enter a building. Existing map links, including the
// return link in the housing guide, still show its location from outside.
function visit(id,source='map') {
    const fromList=source==='list';
    closeTools();
    if (id!==selected || !hasInterior(site.places[id])) selectPlace(id,fromList);
    // A tentative match must show its evidence before suggesting a room.
    // Explicit room cards go directly to the documented interior.
    if (!hasInterior(site.places[selected]) || (site.places[selected].candidate && source!=='room')) {
        if (fromList) showModel();
        return;
    }
    if (!portable) {
        const url=new URL(location.href);
        url.searchParams.set('interior','1');
        history.pushState({fromCampus:true},'',url);
    }
    showInterior();
}
window.addEventListener('popstate',()=>{
    const query=new URLSearchParams(location.search);
    if (!query.has('interior')) {
        if (dialog.open) interior.close();
        return;
    }
    const campus=query.get('campus')==='fenglin'?'fenglin':'lingang';
    const id=Number(query.get('place'));
    if (key!==campus || id!==selected) showSite(campus,id,query.get('view')==='plan');
    showInterior(Number(query.get('interior')));
});

function linkList(target, items) {
    byId(target).replaceChildren(...items.map(([text, href]) => {
        const a = document.createElement('a');
        a.href = href;
        a.textContent = text + ' ↗';
        if (href.startsWith('https:') || href.endsWith('.jpg')) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
        }
        return a;
    }));
}

function updateURL() {
    // File URLs cannot change their query via replaceState in all browsers.
    if (portable || location.protocol === 'file:') return;
    const url = new URL(location.href);
    if (view.target) url.searchParams.set('focus','1');
    else url.searchParams.delete('focus');
    url.searchParams.set('campus', key);
    if (view.pitch===Math.PI/2) url.searchParams.set('view','plan');
    else url.searchParams.delete('view');
    if (selected) url.searchParams.set('place', selected);
    else url.searchParams.delete('place');
    if (url.href!==location.href) history.replaceState(null, '', url);
}

function reset() {
    Object.assign(view, {yaw: site.yaw ?? -(site.north ?? 0), pitch: site.pitch ?? .74, zoom: 1, x: 0, y: 0, target:null});
    requestDraw();
}

function showModel() {
    if (canvas.getBoundingClientRect().top < document.querySelector('header').offsetHeight) {
        byId('stage').scrollIntoView({block:'start'});
    }
}

function focusPlace(on) {
    const marker=markers.find(m => m.id===selected);
    if (!on && view.target && view.pitch!==Math.PI/2) reset();
    view.target=null;
    view.x=view.y=0;
    view.zoom=1;
    if (on && marker) {
        // A label may sit on a far corner. Aim at the whole building in close-up.
        const block=site.cornerLot && site.blocks.find(b=>b[0]===selected);
        view.target=block ? [block[1],block[2],block[5]*2.075] : [marker.x,marker.y,marker.z*.47];
        const [yaw,pitch,zoom]=marker.place?.focus ?? (marker.place?.point ? [-.12,1.1,3.2] : [-.62,.62,2.45]);
        view.zoom=zoom;
        if (view.pitch!==Math.PI/2) {
            view.yaw=yaw;
            view.pitch=pitch;
        }
    }
    byId('focus').textContent=view.target ? '看全园' : '拉近看';
    byId('focus').setAttribute('aria-pressed',!!view.target);
    updateURL();
    requestDraw();
}

function selectPlace(id, recenter = false) {
    const wasFocused=!!view.target;
    selected = (site.places[id]?.unlocated || site.places[id]?.point || site.blocks.some(block => block[0] === id)) ? id : 0;
    const place = site.places[selected];
    // The March sign and October photo show different uses for the same area.
    // Never display sports facilities underneath the sign's grey buildings.
    const planBlocks = !!site.planOnly?.includes(selected);
    if (!geometry || showPlanBlocks !== planBlocks) {
        showPlanBlocks = planBlocks;
        geometry = buildModel(site,showPlanBlocks);
    }
    // The tall lecture building masks the smaller dorm at the opening angle.
    if (recenter && place?.preferPlan) {
        view.yaw=-(site.north ?? 0);
        view.pitch=Math.PI/2;
    }
    const label = selected ? nameOf(selected) : site.name;
    if (!wasFocused && !recenter && !selected) {
        byId('focus').setAttribute('aria-pressed','false');
        byId('focus').textContent='拉近看';
    }
    const entry = byId('room-entry');
    byId('dorm').href = 'accommodation.html#' + (place?.room || (key === 'lingang' ? 'outside-g' : 'inside-a'));
    entry.hidden = !hasInterior(place);
    if (entry.hidden) entry.removeAttribute('href');
    else {
        entry.href = 'campus.html?campus='+key+'&place='+selected+'&interior=1';
        byId('room-building').textContent = place.unlocated ? place.short : label;
    }
    byId('inside-preview').hidden=!!selected;
    byId('focus').hidden=!selected || !!place?.unlocated;
    byId('buildings').options[0].text=selected?'返回全园':'找楼栋或地点';
    byId('buildings').value = selected;
    byId('place-title').textContent = label + (place && !place.title ? ' · ' + place.name : '');
    byId('description').textContent = showPlanBlocks ?
        '楼位据 3 月导览牌，建设情况待核实。选「室外球场」切回 10 月实景。' : selected ? place?.text ||
        '仅标示楼位，用途和开放情况待核实。' : site.intro;
    linkList('links', place?.links || (selected ? [site.sources[0]] : []));
    if (wasFocused || recenter) focusPlace(false);
    else { updateURL(); requestDraw(); }
}

function showSite(nextKey, initial = 0, plan = false) {
    key = nextKey;
    site = sites[key];
    geometry = null;
    reset();
    if (plan) { view.yaw=-(site.north ?? 0); view.pitch=Math.PI/2; }
    document.querySelectorAll('[data-site]').forEach(btn => btn.setAttribute('aria-pressed',btn.dataset.site===key));
    byId('address').textContent = site.address;
    const travel=byId('travel');
    if (travel) travel.href = 'transportation.html#' + key;
    closeTools();
    byId('amap').href='https://uri.amap.com/search?keyword='+encodeURIComponent('上海市'+site.address.replaceAll(' ',''))+'&city=310000&view=map&src=sioc-life';
    byId('plan').title = '切换俯视，起始方向为上北下南';
    byId('dining').href = 'food.html?campus=' + key;
    byId('sports').href = 'entertainment.html#' + key;
    byId('gallery').href = key==='lingang' ? 'lingang.html' : 'fenglin.html';
    byId('gallery').textContent = key==='lingang' ? '临港生活专区' : '枫林生活指南';
    byId('scope').textContent = site.summary;
    byId('basis').textContent = site.note;
    linkList('sources', site.sources);
    byId('labels').replaceChildren();
    byId('inside-list').replaceChildren();
    const list=byId('buildings');
    list.replaceChildren(new Option('找楼栋或地点','0'));
    const groups=['室内实拍与 3D','楼栋与地标','其他楼号'].map(label=>{
        const group=document.createElement('optgroup');
        group.label=label;
        return group;
    });
    markers = [];
    const ids = new Set(site.blocks.map(b=>b[0]));
    for (const [id,place] of Object.entries(site.places)) {
        if (place.unlocated || place.point) ids.add(Number(id));
    }
    for (const id of [...ids].sort((a,b)=>a-b)) {
        const place = site.places[id];
        const title = place?.short || nameOf(id);
        const suffix = site.planOnly?.includes(id) ? ' · 3 月图示' : '';
        const option = !place || place.title || place.unlocated || place.candidate ? title :
            nameOf(id)+' · '+(title.includes('号楼') ? place.name : title);
        groups[hasInterior(place)?0:place?1:2].append(new Option(option+suffix,id));
        if (hasInterior(place) && !place.unlocated) {
            const link=document.createElement('a');
            link.href='campus.html?campus='+key+'&place='+id+'&interior=1';
            link.setAttribute('aria-haspopup','dialog');
            link.dataset.id=id;
            const picture=document.createElement('img');
            picture.alt='';
            picture.loading='lazy';
            picture.decoding='async';
            picture.onerror=()=>picture.remove();
            interior.cover(place).then(src=>picture.src=src).catch(()=>picture.remove());
            const label=document.createElement('span');
            label.textContent=place.title || id+' 号楼 · '+(place.indoor?.title || '宿舍');
            link.append(picture,label);
            link.onclick=event=>enter(event,id);
            byId('inside-list').append(link);
        }
        if (place?.unlocated) continue;
        const block = site.blocks.find(b=>b[0]===id);
        // Anchor an irregular building on a clear patch of its roof.
        const [x,y,z] = place?.point || place?.roof || [block[1],block[2],block[5]*4.15+3];
        const el = document.createElement('span');
        el.title = title;
        el.className = place?.point ? 'pin landmark' : 'pin';
        el.dataset.id=id;
        if (place?.candidate) {
            el.classList.add('tentative');
            el.title=place.candidate+' · 楼号待核实';
        } else if (hasInterior(place)) {
            el.title=title+' · 看室内实拍与 3D';
            el.classList.add('indoor');
            el.append(document.createElement('i'));
        }
        const text=document.createTextNode('');
        el.append(text);
        el.onclick = () => visit(id);
        byId('labels').append(el);
        markers.push({id,el,text,x,y,z,place});
    }
    list.append(...groups.filter(group=>group.children.length));
    for (const [title,x,y] of site.roads) {
        const el = document.createElement('span');
        el.textContent = title;
        el.className = 'road';
        byId('labels').append(el);
        markers.push({id:null,el,x,y,z:0});
    }
    selectPlace(initial, true);
}

function drawLabels(cam) {
    if (byId('labels').hidden) return;
    const mainOnly=byId('toggle').value==='main';
    const tiny = cam.width < 540;
    const used = [];
    const diningId = key==='lingang' ? 2 : 7;
    const priority = m=> m.id===selected ? 7 : m.place?.candidate ? 1 : hasInterior(m.place) ? 6 : m.id===90 ? 5 : m.id===diningId ? 4 :
        m.place?.point || m.id===null ? 2 : m.place ? 3 : 1;
    const ordered = [...markers].sort((a,b)=>priority(b)-priority(a));
    for (const m of ordered) {
        const {el,id,place}=m;
        const active = id===selected;
        if (mainOnly && !active && (!place || place.secondary)) {el.hidden=true;continue;}
        if (site.planOnly && (showPlanBlocks ? id===92 : site.planOnly.includes(id))) {el.hidden=true;continue;}
        if (view.target && (site.cornerLot || (!active && id))) {el.hidden=true;continue;}
        const number = !!id && !place && !active;
        if (id) {
            const short = place?.candidate && !active ? place.candidate : place?.short || String(id);
            const showNumber = place && !place.candidate && !place.title && !short.includes('号楼') && (!tiny || active || (key==='lingang' && id<=5));
            const name = showNumber ? id+' · '+short : active && !place ? nameOf(id) : short;
            if(m.text.data!==name) m.text.data=name;
            el.classList.toggle('active',active);
            el.classList.toggle('number',number);
        }
        const [px,py]=cam.screen(m.x,m.y,m.z);
        const w=(tiny?11:13)*el.textContent.replace(/[0-9 ·]{2}/g,'x').length+(number?8:tiny?13:20)+(el.classList.contains('indoor')?(tiny?15:18):0);
        const h=number?18:tiny?(hasInterior(place)?30:26):28;
        // Keep the dot anchored to its roof when an adjacent tower crowds a label.
        const lead=!!id && !number && site.cornerLot;
        const x=lead ? clamp(px,w/2+4,cam.width-w/2-4) : px;
        const lifted=lead && !place.point;
        let placed=false;
        for (const lift of lifted ? [0,33] : [0]) {
            const y=py-(id && !number ? 23+lift:0);
            const box=[x-w/2,y-h/2,x+w/2,y+h/2];
            const overlap=used.some(([a,b,c,d])=> box[0]<c+3 && box[2]>a-3 && box[1]<d+3 && box[3]>b-3);
            if (!active && (overlap || box[0]<0 || box[2]>cam.width || box[1]<0 || box[3]>cam.height || Math.abs(x-px)>w/2-5)) continue;
            if (lead) {
                el.style.setProperty('--lift',lift+'px');
                el.style.setProperty('--stem',(px-x)+'px');
            }
            used.push(box);
            el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
            placed=true;
            break;
        }
        el.hidden=!placed;
    }
}

function draw() {
    pending = false;
    const width=canvas.clientWidth, height=canvas.clientHeight;
    if (!width || !height) return;
    const cam=camera(view,width,height,site);
    // The marker identifies the close-up. Preserve the actual facade colours.
    renderer.render(geometry,cam,view.target ? 0 : selected);
    drawLabels(cam);
    const stamp=byId('stage').querySelector('.stamp');
    const heading=view.target && site.cornerLot ? site.places[selected]?.short : '';
    const caption=heading ? (site.places[selected].candidate ? heading : heading+' · 示意') : '示意模型 · 非等比例';
    if (stamp.textContent!==caption) stamp.textContent=caption;
    // Project geographic north through the same tilt as the ground plane.
    const north = view.yaw + (site.north ?? 0);
    const bearing = Math.atan2(Math.sin(north), Math.cos(north)*cam.v);
    byId('north').style.transform='rotate('+bearing+'rad)';
    const plan=view.pitch===Math.PI/2;
    const modeLabel=plan?'立体':'俯视';
    if (byId('plan').textContent!==modeLabel) byId('plan').textContent=modeLabel;
    const moved=view.zoom!==1 || view.x || view.y || view.yaw!==(site.yaw ?? -(site.north ?? 0)) || view.pitch!==(site.pitch ?? .74);
    byId('reset').hidden=!moved && !selected && byId('toggle').value==='main';
    byId('hint').classList.toggle('compact',!byId('reset').hidden);
    const hint=byId('hint');
    const marked=!byId('labels').hidden && byId('labels').querySelector('.indoor:not([hidden])');
    hint.classList.toggle('unlabelled',!marked);
    const cue=marked?'点绿标看室内':'点楼查看';
    if (hint.querySelector('span').textContent!==cue) hint.querySelector('span').textContent=cue;
    byId('out').disabled=view.zoom<=.72;
    byId('in').disabled=view.zoom>=3.6;
}
function requestDraw() {
    if (!pending) { pending=true; requestAnimationFrame(draw); }
}
function orbit(delta,tilt) {
    const previousPitch=view.pitch;
    view.yaw+=delta;
    view.pitch=clamp(view.pitch+tilt,.36,Math.PI/2);
    if ((previousPitch===Math.PI/2)!==(view.pitch===Math.PI/2)) updateURL();
    requestDraw();
}
function shift(x,y) {
    const limit=(view.zoom-.6)*.5;
    view.x=clamp(view.x+x,-canvas.clientWidth*limit,canvas.clientWidth*limit);
    view.y=clamp(view.y+y,-canvas.clientHeight*limit,canvas.clientHeight*limit);
    requestDraw();
}
function zoom(factor) {
    view.zoom=clamp(view.zoom*factor,.72,3.6);
    shift(0,0);
}
byId('left').onclick=()=>orbit(-Math.PI/8,0);
byId('right').onclick=()=>orbit(Math.PI/8,0);
byId('in').onclick=()=>zoom(1.25);
byId('out').onclick=()=>zoom(.8);
byId('focus').onclick=()=>{ focusPlace(!view.target); showModel(); };
byId('plan').onclick=()=>{
    const detail=!!view.target;
    const aerial = view.pitch===Math.PI/2;
    reset();
    if (!aerial) { view.yaw=-(site.north ?? 0); view.pitch=Math.PI/2; }
    if (detail) focusPlace(true);
    else updateURL();
};
byId('toggle').onchange=()=>{
    byId('labels').hidden=byId('toggle').value==='off';
    requestDraw();
};
function restoreMap() {
    closeTools();
    reset();
    byId('toggle').value='main';
    byId('labels').hidden=false;
    selectPlace(0);
}
function enter(event,id) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    visit(id,'room');
}
byId('room-entry').onclick=event=>enter(event,selected);
byId('reset').onclick=restoreMap;
byId('buildings').onchange=e=>e.target.value==='0'?restoreMap():visit(Number(e.target.value),'list');
document.querySelectorAll('[data-site]').forEach(btn=>btn.onclick=()=>showSite(btn.dataset.site));
canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey || e.metaKey) return;
    // Let the page scroll until the viewer is focused, and again at either limit.
    if (document.activeElement !== canvas || !e.deltaY ||
        (view.zoom <= .72 && e.deltaY > 0) || (view.zoom >= 3.6 && e.deltaY < 0)) return;
    e.preventDefault();
    zoom(Math.exp(-clamp(e.deltaY,-180,180)*.0016));
},{passive:false});
canvas.addEventListener('keydown',e=>{
    if (e.shiftKey && e.key.startsWith('Arrow')) {
        e.preventDefault();
        shift(e.key==='ArrowLeft' ? -24 : e.key==='ArrowRight' ? 24 : 0,
            e.key==='ArrowUp' ? -24 : e.key==='ArrowDown' ? 24 : 0);
        return;
    }
    const actions = {ArrowLeft:()=>orbit(-.16,0),ArrowRight:()=>orbit(.16,0),ArrowUp:()=>orbit(0,.12),
        ArrowDown:()=>orbit(0,-.12),'+':()=>zoom(1.2),'=':()=>zoom(1.2),'-':()=>zoom(1/1.2),Home:restoreMap,Escape:()=>{selectPlace(0);canvas.blur();}};
    if (Object.hasOwn(actions,e.key)) { e.preventDefault();actions[e.key](); }
});

let tap,hit;
canvas.addEventListener('pointerdown',e=>{
    if (e.button!==0 || pointers.size>=2) return;
    if (e.pointerType === 'mouse') canvas.focus({preventScroll:true});
    hit=null;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
    tap=pointers.size===1 ? [e.clientX,e.clientY] : null;
});
canvas.addEventListener('pointermove',e=>{
    if (!pointers.has(e.pointerId)) return;
    const [x,y]=pointers.get(e.pointerId);
    const dx=e.clientX-x,dy=e.clientY-y;
    if(tap && Math.hypot(tap[0]-e.clientX,tap[1]-e.clientY)>4) tap=null;
    if (pointers.size===2) {
        const [a,b]=[...pointers].find(([id])=>id!==e.pointerId)[1];
        zoom(Math.hypot(e.clientX-a,e.clientY-b)/Math.max(1,Math.hypot(x-a,y-b)));
        shift(dx/2,dy/2);
    } else if(e.shiftKey) shift(dx,dy);
    else orbit(-dx*.008,dy*.006);
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
});
canvas.addEventListener('pointerup',e=>{
    if(!pointers.delete(e.pointerId)) return;
    // A touch also synthesizes a click. Opening on pointerup would send
    // that click to the new dialog (including its backdrop or a control).
    hit=tap ? renderer.pick(e.clientX,e.clientY) : null;
    tap=null;
});
canvas.addEventListener('click',()=>{
    if (hit!=null) visit(hit);
    hit=null;
});
canvas.addEventListener('lostpointercapture',e=>{pointers.delete(e.pointerId);tap=null;});
canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
canvas.addEventListener('webglcontextrestored',()=>{renderer=createRenderer(canvas);requestDraw();});
showSite(params.get('campus')==='fenglin'?'fenglin':'lingang',Number(params.get('place')),params.get('view')==='plan');
if (params.get('focus')==='1' && selected && !byId('focus').hidden) focusPlace(true);
if (params.has('interior')) showInterior(Number(params.get('interior')));
new ResizeObserver(requestDraw).observe(canvas);
