import {bindTools} from './view-tools.js';
import {buildRoom} from './room-mesh.js';
import {renderer} from './room-renderer.js';

const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));

// Shared by the housing guide and the in-map viewer. One canvas and a single
// set of pointer handlers per dialog, including the software fallback.
export function roomStage(dialog,get,onMode) {
    const closeTools=bindTools(get('tools'));
    let canvas=get('canvas');
    const stage=canvas.parentElement;
    const view={};
    let paint,mesh,room,previous,pending=0,ratio=4/3;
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
        } else if(view.mode==='inside'){
            view.yaw-=dx*.006;
            view.pitch=clamp(view.pitch-dy*.005,-1.21,1.13);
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

    function move(value) {
        view.progress=clamp(value,0,1);
        get('walk').value=Math.round(view.progress*100);
        schedule();
    }

    function setMode(mode,keepCut=false) {
        const orbit=mode==='orbit', whole=!!room.walk;
        Object.assign(view,{mode,yaw:orbit ? (room.yaw ?? .46) : 0,pitch:orbit ? (room.pitch ?? .72) : 0,
            dx:0,dy:0,zoom:1,open:whole && mode==='photo' && room.photo===6});
        cut(mode!=='inside' && keepCut && !!view.cut);
        zoom(1);
        if (mode==='inside') move(.48);
        const ready=get('ready');
        ready.dataset.mode=mode;
        ready.classList.toggle('whole',whole);
        get('path').hidden=mode!=='inside';
        get('cut').hidden=!room.upper || mode==='inside';
        // Only offer the next useful action. The same button takes the
        // visitor back to the overview from every alternate viewpoint.
        const primary=get('primary');
        primary.dataset.angle=orbit ? (whole?'inside':'photo') : 'orbit';
        primary.textContent=orbit ? (whole?'走进去':'实拍角度') : (whole?'看整间':'看全景');
        get('photo-angle').hidden=!whole || mode==='photo';
        get('angles').querySelector('button[data-angle="plan"]').hidden=mode==='plan';
        get('guide').textContent=orbit?'拖动旋转':mode==='plan'?'拖动平移':'拖动环顾';
        closeTools();
        onMode(room,mode);
    }

    function choose(options,index,mode,aspect=4/3) {
        ratio=aspect;
        const base=options.find(r=>r.photo===index || r.views?.some(v=>v.photo===index)) || options[0];
        const angle=base.views?.find(v=>v.photo===index);
        room=angle ? {...base,...angle} : base;
        // The bedroom has one floor and one furniture mesh. Only the camera
        // and the visible pair of cupboard doors change between reference views.
        if (previous===base) mesh.room=room;
        else {
            mesh=buildRoom(room);
            previous=base;
        }
        setMode(mode);
    }
    get('walk').oninput=e=>move(e.target.valueAsNumber/100);
    get('turn').onclick=()=>{view.yaw+=Math.PI;view.pitch=0;schedule();};
    get('angles').onclick=e=>{
        if(e.target.dataset.angle)setMode(e.target.dataset.angle,e.target.dataset.angle!=='photo');
    };
    get('cut').onclick=()=>cut(!view.cut);
    get('reset').onclick=()=>setMode(view.mode);
    get('minus').onclick=()=>zoom(.8);
    get('plus').onclick=()=>zoom(1.25);
    canvas.onkeydown=e=>{
        if(view.mode==='inside' && ['w','s','W','S'].includes(e.key)){
            e.preventDefault();
            move(view.progress+(e.key.toLowerCase()==='w' ? .045 : -.045));
            return;
        }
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
    return {
        choose,
        resize(aspect) { ratio=aspect; schedule(); },
        close() { pointers.clear(); }
    };
}
