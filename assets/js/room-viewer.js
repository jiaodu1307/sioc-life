import {rooms} from './room-layouts.js';
import {buildRoom} from './room-mesh.js';
import {renderer} from './room-renderer.js';

const captions={
    'inside-a':['朝门口','独卫','朝窗边'],
    'inside-b':['朝窗边'],
    'inside-c':['床桌','上下铺','储物柜','床架'],
    'outside-d':['靠窗床位'],
    'outside-e':['书桌','角窗'],
    'outside-f':['盥洗区','床铺','上铺'],
    'outside-g':['双门洞','转角台面','卫生间','空房','上下铺','双人书桌','衣柜内部']
};
// Retain the camera framing even if the original and thumbnail are offline.
const proportions={
    'inside-a':[16/9,9/16,9/16], 'inside-c':[3/4], 'outside-d':[16/9],
    'outside-g':[1.48,1.48,.674,1.48,4/3,4/3,3/4]
};
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
const preview=url=>url.replace(/\/images\/(?:宿舍|dorms)\//,'/images/thumbs/宿舍/').replace(/\.jpe?g$/i,'.webp');

export function roomViewer(dialog,data) {
    const get=id=>dialog.querySelector('#room-'+id);
    let canvas=get('canvas');
    const stage=canvas.parentElement, image=get('photo'),list=get('list');
    const view={};
    let paint,mesh,room,item,pending=0,ratio=4/3;
    try {
        paint=renderer(canvas);
    } catch {
        // A failed WebGL shader still locks the element to its WebGL context.
        const replacement=canvas.cloneNode(false);
        canvas.replaceWith(replacement);
        canvas=replacement;
        paint=renderer(canvas,true);
    }
    const pointers=new Map();

    for (const entry of data) list.add(new Option(entry.shortName,entry.id));

    function schedule() {
        if (pending || !dialog.open) return;
        pending=requestAnimationFrame(()=>{
            pending=0;
            if(!mesh || !dialog.open)return;
            const photo=view.mode==='photo';
            const width=stage.clientWidth, height=stage.clientHeight;
            canvas.style.width=(photo?Math.min(width,height*ratio):width)+'px';
            canvas.style.height=(photo?Math.min(height,width/ratio):height)+'px';
            paint(mesh,view);
        });
    }
    new ResizeObserver(schedule).observe(stage);
    canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
    canvas.addEventListener('webglcontextrestored',()=>{paint=renderer(canvas);schedule();});
    function zoom(factor) {
        view.zoom=clamp(view.zoom*factor,.72,3);
        get('minus').disabled=view.zoom<=.72;
        get('plus').disabled=view.zoom>=3;
        schedule();
    }
    function drag(dx,dy,pan=false){
        if(pan || view.mode==='plan') {
            view.dx=clamp(view.dx+2*dx/canvas.clientWidth,-1.6,1.6);
            view.dy=clamp(view.dy-2*dy/canvas.clientHeight,-1.6,1.6);
        } else if(view.mode==='orbit') {
            view.yaw-=dx*.009;
            view.pitch=clamp(view.pitch+dy*.007,.15,1.55);
        } else {
            view.yaw=clamp(view.yaw-dx*.004,-.77,.77);
            view.pitch=clamp(view.pitch-dy*.004,-.48,.59);
        }
        schedule();
    }
    function cut(on) {
        view.cut=on;
        const part=typeof room.upper==='string' ? room.upper : '上铺';
        get('cut').textContent=(on?'显示':'隐藏')+part;
        get('cut').setAttribute('aria-pressed',String(on));
        schedule();
    }
    function setMode(mode,keepCut=false) {
        const orbit=mode==='orbit';
        Object.assign(view,{mode,yaw:orbit ? (room.yaw ?? .46) : 0,pitch:orbit ? .72 : 0,dx:0,dy:0,zoom:1});
        cut(keepCut && !!view.cut);
        zoom(1);
        get('ready').dataset.mode=mode;
        const url=new URL(location.href);
        url.searchParams.set('room',item.id);
        url.searchParams.set('photo',room.photo+1);
        if(mode==='orbit')url.searchParams.delete('view');
        else url.searchParams.set('view',mode);
        if(location.href!==url.href)history.replaceState(null,'',url);
        for(const btn of get('angles').children) btn.setAttribute('aria-pressed',String(btn.dataset.angle===mode));
        get('guide').textContent=({
            orbit:'拖动旋转 · 双指缩放或平移 · 选择「实拍视角」对照照片',
            plan:'拖动平移 · 双指或加减键缩放 · 画面上方为房间深处',
            photo:'按实拍机位取景 · 拖动环顾 · 复位回到照片角度'
        })[mode];
    }
    function choose(index,mode) {
        const options=rooms[item.id];
        const base=options.find(r=>r.photo===index || r.views?.some(v=>v.photo===index)) || options[0];
        const angle=base.views?.find(v=>v.photo===index);
        room=angle ? {...base,...angle} : base;
        const original=item.images[room.photo];
        mesh=buildRoom(room);
        get('label').textContent=room.title;
        get('cut').hidden=!room.upper;
        get('note').textContent=room.note+' 尺寸按照片估算。';
        get('original').href=original;
        get('original').hidden=false;
        get('missing').hidden=true;
        ratio=proportions[item.id]?.[room.photo] || 4/3;
        image.alt=item.shortName+' · '+captions[item.id][room.photo]+'实拍';
        image.onload=()=>{ratio=image.naturalWidth/image.naturalHeight; schedule();};
        image.onerror=()=>{
            if(image.getAttribute('src')!==original) image.src=original;
            else {
                get('original').hidden=true;
                get('missing').hidden=false;
            }
        };
        image.src=preview(original);
        for(const [i,button] of [...get('photos').children].entries()){
            button.setAttribute('aria-pressed',String(i===room.photo));
        }
        setMode(mode);
    }
    function open(entry,index=-1,mode) {
        item=entry;
        list.value=entry.id;
        get('detail').href='#'+entry.id;
        get('ready').hidden=false;
        const options=entry.images.map((url,i)=>{
            const button=document.createElement('button');
            button.type='button';
            button.textContent=captions[entry.id][i];
            button.onclick=()=>choose(i,'photo');
            return button;
        });
        get('photos').replaceChildren(...options);
        const photo=Number.isInteger(index) && entry.images[index] ? index : (entry.coverPhoto || 0)-1;
        choose(photo,mode==='photo'||mode==='plan' ? mode : 'orbit');
        dialog.scrollTop=0;
    }
    get('detail').onclick=event=>{
        event.preventDefault();
        dialog.close();
        location.hash=item.id;
        document.getElementById(item.id).scrollIntoView();
    };
    list.onchange=()=>open(data.find(entry=>entry.id===list.value));
    get('angles').onclick=e=>{
        if(e.target.dataset.angle)setMode(e.target.dataset.angle,e.target.dataset.angle!=='photo');
    };
    get('cut').onclick=()=>cut(!view.cut);
    get('reset').onclick=()=>setMode(view.mode);
    get('minus').onclick=()=>zoom(.8);
    get('plus').onclick=()=>zoom(1.25);
    canvas.onkeydown=e=>{
        const actions={ArrowLeft:()=>drag(-18,0,e.shiftKey),ArrowRight:()=>drag(18,0,e.shiftKey),
            ArrowUp:()=>drag(0,-18,e.shiftKey),ArrowDown:()=>drag(0,18,e.shiftKey),
            '+':()=>zoom(1.25),'=':()=>zoom(1.25),'-':()=>zoom(.8),Home:()=>setMode(view.mode)};
        if(Object.prototype.hasOwnProperty.call(actions,e.key)){e.preventDefault();actions[e.key]();}
    };
    canvas.addEventListener('wheel',e=>{
        if(document.activeElement!==canvas || e.ctrlKey || e.metaKey)return;
        e.preventDefault();
        zoom(Math.exp(-clamp(e.deltaY,-150,150)*.00166));
    },{passive:false});
    canvas.onpointerdown=e=>{
        if(e.button!==0 || pointers.size>=2)return;
        canvas.setPointerCapture(e.pointerId);
        canvas.focus({preventScroll:true});
        pointers.set(e.pointerId,[e.clientX,e.clientY]);
    };
    canvas.onpointermove=e=>{
        if(!pointers.has(e.pointerId))return;
        const [x,y]=pointers.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y;
        if(pointers.size===2) {
            const [a,b]=[...pointers].find(([id])=>id!==e.pointerId)[1];
            zoom(Math.hypot(e.clientX-a,e.clientY-b)/Math.max(1,Math.hypot(x-a,y-b)));
            drag(dx*.5,dy*.5,true);
        } else drag(dx,dy,e.shiftKey);
        pointers.set(e.pointerId,[e.clientX,e.clientY]);
    };
    canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pointers.delete(e.pointerId);
    return {open,close(){ pointers.clear(); }};
}
