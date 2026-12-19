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
    if (location.protocol === 'file:') return;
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
        view.target=[marker.x,marker.y,marker.z*.47];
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
    // An explicit selection always takes priority over the overview shortcut.
    const dormId = selected || site.featuredDorm;
    const dorm = site.places[dormId];
    const entry = byId('room-entry');
    byId('dorm').href = 'accommodation.html#' + (dorm?.room || (key === 'lingang' ? 'outside-g' : 'inside-a'));
    entry.hidden = !dorm?.room;
    if (dorm?.room) {
        entry.href = 'accommodation.html?room=' + dorm.room;
        byId('room-building').textContent = dorm.unlocated ? dorm.short : nameOf(dormId);
    } else {
        entry.removeAttribute('href');
    }
    byId('places').classList.toggle('has-selection', !!selected);
    byId('scope').hidden = !!selected;
    byId('focus').hidden=!selected || !!place?.unlocated;
    byId('buildings').value = selected;
    byId('place-title').textContent = label + (place && !place.title ? ' · ' + place.name : '');
    byId('description').textContent = showPlanBlocks ?
        '楼位据 3 月导览牌，建设情况待核实。选「室外球场」切回 10 月实景。' : selected ? place?.text ||
        '仅标示楼位，用途和开放情况待核实。' : site.intro;
    linkList('links', place?.links || (selected ? [site.sources[0]] : [['到达与换乘','transportation.html#'+key],site.sources[0]]));
    document.querySelectorAll('#picks button, #landmarks button').forEach(btn => btn.setAttribute('aria-pressed', Number(btn.dataset.id) === selected));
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
    byId('address').textContent = site.address + ' · 交通 →';
    byId('address').href = 'transportation.html#' + key;
    byId('amap').href='https://uri.amap.com/search?keyword='+encodeURIComponent('上海市'+site.address.replaceAll(' ',''))+'&city=310000&view=map&src=sioc-life';
    byId('plan').title = '切换俯视，起始方向为上北下南';
    byId('dining').href = 'food.html?campus=' + key;
    byId('sports').href = 'entertainment.html#' + key;
    byId('gallery').href = key==='lingang' ? 'lingang.html' : 'https://sioc.cas.cn/about/yq/';
    byId('gallery').textContent = key==='lingang' ? '临港生活专区' : '官网园区风貌';
    byId('scope').textContent = site.summary;
    byId('basis').textContent = site.note;
    linkList('sources', site.sources);
    byId('labels').replaceChildren();
    byId('picks').replaceChildren();
    byId('landmarks').replaceChildren();
    byId('buildings').replaceChildren(new Option('查看全园', '0'));
    markers = [];
    const ids = new Set(site.blocks.map(b=>b[0]));
    for (const [id,place] of Object.entries(site.places)) {
        if (place.unlocated || place.point) ids.add(Number(id));
    }
    for (const id of [...ids].sort((a,b)=>a-b)) {
        const place = site.places[id];
        const suffix = place?.unlocated ? ' · 待核' : site.planOnly?.includes(id) ? ' · 3 月图示' : '';
        byId('buildings').add(new Option(nameOf(id) + suffix, id));
        const title = place?.short || nameOf(id);
        if (place) {
            const button = document.createElement('button');
            button.textContent = key==='lingang' && !place.title && !title.includes('号楼') ? id+' · '+title : title;
            button.dataset.id = id;
            button.onclick = () => { selectPlace(id,true); showModel(); };
            byId(place.point ? 'landmarks' : 'picks').append(button);
        }
        if (place?.unlocated) continue;
        const block = site.blocks.find(b=>b[0]===id);
        const [x,y,z] = place?.point || [block[1],block[2],block[5]*4.15+3];
        const el = document.createElement('span');
        el.title = title;
        el.className = place?.point ? 'pin landmark' : 'pin';
        el.onclick = () => selectPlace(id);
        byId('labels').append(el);
        markers.push({id,el,x,y,z,place});
    }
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
    const tiny = cam.width < 540;
    const used = [];
    const diningId = key==='lingang' ? 2 : 7;
    const priority = m=> m.id===selected ? 6 : m.id===90 ? 5 : m.id===diningId ? 4 :
        m.place?.point || m.id===null ? 2 : m.place ? 3 : 1;
    const ordered = [...markers].sort((a,b)=>priority(b)-priority(a));
    for (const m of ordered) {
        const {el,id,place}=m;
        const active = id===selected;
        if (site.planOnly && (showPlanBlocks ? id===92 : site.planOnly.includes(id))) {el.hidden=true;continue;}
        if (view.target && !active && id) {el.hidden=true;continue;}
        const number = !!id && !place && !active;
        if (id) {
            const short = place?.short || String(id);
            const showNumber = place && !place.title && !short.includes('号楼') && (!tiny || active || (key==='lingang' && id<=4));
            const name = showNumber ? id+' · '+short : active && !place ? nameOf(id) : short;
            if(el.textContent!==name) el.textContent=name;
            el.classList.toggle('active',active);
            el.classList.toggle('number',number);
        }
        const [px,py]=cam.screen(m.x,m.y,m.z);
        const y=py-(id && !number ? 23:0);
        const w=(tiny?11:13)*el.textContent.replace(/[0-9 ·]{2}/g,'x').length+(number?8:tiny?13:20);
        const h=number?18:tiny?23:27;
        const box=[px-w/2,y-h/2,px+w/2,y+h/2];
        const overlap=used.some(([a,b,c,d])=> box[0]<c+3 && box[2]>a-3 && box[1]<d+3 && box[3]>b-3);
        el.hidden = !active && (overlap || box[0]<0 || box[2]>cam.width || box[1]<0 || box[3]>cam.height);
        if (!el.hidden) {
            used.push(box);
            el.style.transform = `translate(${px}px,${y}px) translate(-50%,-50%)`;
        }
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
    // Project geographic north through the same tilt as the ground plane.
    const north = view.yaw + (site.north ?? 0);
    const bearing = Math.atan2(Math.sin(north), Math.cos(north)*cam.v);
    byId('north').style.transform='rotate('+bearing+'rad)';
    byId('plan').setAttribute('aria-pressed',view.pitch===Math.PI/2);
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
byId('toggle').onclick=()=>{
    const layer=byId('labels');
    layer.hidden=!layer.hidden;
    byId('toggle').setAttribute('aria-pressed',!layer.hidden);
    requestDraw();
};
byId('reset').onclick=()=>{ reset(); selectPlace(0); };
byId('buildings').onchange=e=>{ selectPlace(Number(e.target.value),true); showModel(); };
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
        ArrowDown:()=>orbit(0,-.12),'+':()=>zoom(1.2),'=':()=>zoom(1.2),'-':()=>zoom(1/1.2),Home:()=>{reset();selectPlace(0);},Escape:()=>{selectPlace(0);canvas.blur();}};
    if (Object.hasOwn(actions,e.key)) { e.preventDefault();actions[e.key](); }
});

let tap;
canvas.addEventListener('pointerdown',e=>{
    if (e.button!==0 || pointers.size>=2) return;
    if (e.pointerType === 'mouse') canvas.focus({preventScroll:true});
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
    if(tap) selectPlace(renderer.pick(e.clientX,e.clientY));
    tap=null;
});
canvas.addEventListener('lostpointercapture',e=>{pointers.delete(e.pointerId);tap=null;});
canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
canvas.addEventListener('webglcontextrestored',()=>{renderer=createRenderer(canvas);requestDraw();});
showSite(params.get('campus')==='fenglin'?'fenglin':'lingang',Number(params.get('place')),params.get('view')==='plan');
if (params.get('focus')==='1' && selected && !byId('focus').hidden) focusPlace(true);
new ResizeObserver(requestDraw).observe(canvas);
