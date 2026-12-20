// Room coordinates in metres (illustrative): x right, y into the room, z up.
// Separate wall batches allow cutaways without making back faces transparent.
export const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const minus = (a,b) => a.map((n,i)=>n-b[i]);
const cross = ([a,b,c],[u,v,w]) => [b*w-c*v,c*u-a*w,a*v-b*u];
const unit = a => {const m=Math.hypot(...a); return a.map(n=>n/m);};
const surfaces={wood:1, floor:2, tile:3, light:4, fabric:5, marble:6};

export function buildRoom(room) {
    const {w,d,h}=room;
    const groups=new Map(), solids=[];
    let layer='main';
    function wall(key,fn) {
        const last=layer;
        layer=key;
        fn();
        layer=last;
    }
    function face(points,normal,material) {
        const [kind,hex]=material.includes(':') ? material.split(':') : ['',material];
        const n=parseInt(hex.replace('#',''),16);
        const rgb=[n>>16,n>>8&255,n&255].map(x=>x/255);
        if(!groups.has(layer)) groups.set(layer,[]);
        const dest=groups.get(layer);
        for(let i=2;i<points.length;i++) {
            for(const p of [points[0],points[i-1],points[i]]) dest.push(...p,...rgb,...normal,surfaces[kind]||0);
        }
    }
    function box(x,y,z,width,depth,height,color) {
        const x0=x-width/2,x1=x+width/2,y0=y-depth/2,y1=y+depth/2,t=z+height;
        const a=[x0,y0,z],b=[x1,y0,z],c=[x1,y1,z],e=[x0,y1,z];
        const A=[x0,y0,t],B=[x1,y0,t],C=[x1,y1,t],E=[x0,y1,t];
        face([a,b,B,A],[0,-1,0],color);
        face([b,c,C,B],[1,0,0],color);
        face([c,e,E,C],[0,1,0],color);
        face([e,a,A,E],[-1,0,0],color);
        face([A,B,C,E],[0,0,1],color);
        face([e,c,b,a],[0,0,-1],color);
        if ((layer==='main'||layer==='upper') && t>0 && width*depth*height>.0004) {
            solids.push([a,C,layer]);
        }
    }
    function tube(a,b,u,v,color,segments) {
        const ring=(p)=>Array.from({length:segments},(_,i)=>{
            const t=i*Math.PI*2/segments;
            return p.map((n,j)=>n+u[j]*Math.cos(t)+v[j]*Math.sin(t));
        });
        const bottom=ring(a),top=ring(b);
        const axis=unit(minus(b,a));
        for(let i=0;i<segments;i++) {
            const j=(i+1)%segments;
            const normal=unit(cross(minus(bottom[j],bottom[i]),axis));
            face([bottom[i],bottom[j],top[j],top[i]],normal,color);
        }
        face(bottom,axis.map(n=>-n),color);
        face(top,axis,color);
    }
    function rod(a,b,r,color,segments=8) {
        const axis=unit(minus(b,a));
        const u=unit(cross(axis,Math.abs(axis[2])>.95 ? [1,0,0] : [0,0,1])).map(n=>n*r);
        tube(a,b,u,cross(axis,u),color,segments);
    }
    function oval(x,y,z,rx,ry,height,color) {
        tube([x,y,z],[x,y,z+height],[rx,0,0],[0,ry,0],color,24);
    }
    if (room.floorParts) {
        for(const [x0,y0,x1,y1,finish] of room.floorParts) {
            const x=(x0+x1)/2,y=(y0+y1)/2;
            box(x,y,-.145,x1-x0,y1-y0,.13,'#ad9e90');
            box(x,y,-.019,x1-x0,y1-y0,.019,finish);
            wall('ceiling',()=>box(x,y,h,x1-x0,y1-y0,.06,room.ceiling||'#faf9f6'));
        }
    } else {
        box(w/2,d/2,-.145,w+.17,d+.12,.13,'#b8aaa0');
        box(w/2,d/2,-.019,w+.16,d+.11,.019,room.floorColor ||
            (room.floor==='tile' ? 'tile:#b7b5b0' : 'floor:#d6ad7d'));
        wall('ceiling',()=>box(w/2,d/2,h,w+.1,d+.1,.06,room.ceiling||'#faf9f6'));
    }
    room.draw({box,rod,oval,wall,tube});
    const layers=[], buffer=new Float32Array([...groups.values()].reduce((n,g)=>n+g.length,0));
    let offset=0;
    for(const [key,group] of groups) {
        layers.push({key,first:offset/10,count:group.length/10});
        buffer.set(group,offset);
        offset+=group.length;
    }
    return {buffer,layers,solids,room};
}

// Both WebGL and the CPU fallback use this camera. Photo mode retains the original
// vanishing point. Orbit mode fits the bounding box through all four quadrants.
export function frame(room,view,width,height) {
    const walk=view.mode==='inside' && room.walk;
    const photo=view.mode==='photo' || !!walk, plan=view.mode==='plan';
    const camera=walk ? walk(view.progress ?? .5) : room;
    const {w,d,h}=room, aspect=width/height;
    const aim=photo ? minus(camera.aim,camera.eye) : null;
    const yaw=photo ? Math.atan2(aim[0],aim[1])+view.yaw : plan?0:view.yaw;
    const pitch=photo ? Math.atan2(-aim[2],Math.hypot(aim[0],aim[1]))+view.pitch : plan?Math.PI/2:view.pitch;
    const c=Math.cos(yaw),s=Math.sin(yaw),v=Math.sin(pitch),r=Math.cos(pitch);
    const right=[c,-s,0],up=[s*v,c*v,r],forward=[s*r,c*r,-v];
    const size=photo ? Math.tan((walk ? 75 : camera.fov)*Math.PI/360) :
        Math.max((w*Math.abs(c)+d*Math.abs(s)+.25)/aspect,(w*Math.abs(s)+d*Math.abs(c))*v+h*r+.25)*.54;
    const k=view.zoom/size;
    const eye=photo ? camera.eye : [w/2,d/2,h*.48].map((n,i)=>n-12*forward[i]);
    const visible=key=> {
        switch(key) {
            case 'outlook': return photo;
            case 'open': return !!view.open;
            case 'shut': return !view.open;
            case 'upper': return !view.cut;
            case 'left': return photo || (!plan && s<.06);
            case 'mirror':return !photo && !plan && s>-.06;
            case 'right':return photo || (!plan && s>-.06);
            case 'back': return photo || (!plan && c>-.06);
            case 'front':return photo ? eye[1]>.04 : !plan && c<-.06;
            case 'ceiling':return photo;
            default:return true;
        }
    };
    return {eye,right,up,forward,photo,visible,kx:k/aspect,ky:k,dx:view.dx,dy:view.dy};
}

// A small room-space density field, stored as tiled slices. Sampling outside a
// surface darkens contact areas beneath shelves, around chairs and at bed feet.
export function ambientField(mesh,cut) {
    const {w,d,h}=mesh.room;
    const scale=16, sx=Math.ceil(w*scale)+6, sy=Math.ceil(d*scale)+6, sz=Math.ceil(h*scale)+6;
    const area=sx*sy;
    let src=new Uint8Array(area*sz),dst=new Uint8Array(src.length);
    for(const [a,b,layer] of mesh.solids) {
        if(cut && layer==='upper')continue;
        const lo=a.map(n=>Math.max(1,Math.floor(n*scale+3)));
        const hi=b.map((n,i)=>Math.min([sx,sy,sz][i]-1,Math.ceil(n*scale+3)));
        if(hi[0]<=lo[0])continue;
        for(let z=lo[2];z<hi[2];z++) for(let y=lo[1];y<hi[1];y++){
            const i=z*area+y*sx;
            src.fill(255,i+lo[0],i+hi[0]);
        }
    }
    for(let pass=0;pass<2;pass++) for(const step of [1,sx,area]) {
        for(let i=step*2;i<src.length-step*2;i++) {
            dst[i]=(src[i-2*step]+src[i+2*step]+2*(src[i-step]+src[i+step])+2*src[i])>>3;
        }
        [src,dst]=[dst,src];
    }
    const width=sx*8,height=sy*Math.ceil(sz/8);
    const field=new Uint8Array(width*height);
    for(let z=0;z<sz;z++)for(let y=0;y<sy;y++){
        const base=z*area+y*sx;
        field.set(src.subarray(base,base+sx),((z>>3)*sy+y)*width+(z%8)*sx);
    }
    return {field,width,height,size:[sx,sy,sz],scale};
}
