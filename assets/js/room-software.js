import {ambientField} from './room-mesh.js';

// Rasterize only depth and the winning face. A shelf may cover the same pixel as
// the floor, a wall and several other shelves, but we only shade that pixel once.
function raster(mesh, cam, w, h, depth, faces) {
    const {buffer:b}=mesh;
    const {eye,right,up,forward,photo}=cam;
    const sx=w*cam.kx/2, sy=-h*cam.ky/2, cx=w*(1+cam.dx)/2-.5, cy=h*(1-cam.dy)/2-.5;
    const x=[], y=[], z=[], X=[], Y=[], Z=[];
    const near=.045;
    // The camera-space near plane can cut one triangle into a quad.
    function project(i,u,v,d) {
        const k=photo?1/d:1;
        X[i]=cx+sx*u*k;
        Y[i]=cy+sy*v*k;
        Z[i]=photo?k:-d; // Inverse depth varies linearly on a perspective triangle.
    }
    function triangle(i,j,k,face) {
        if(Y[i]>Y[j]) [i,j]=[j,i];
        if(Y[j]>Y[k]) [j,k]=[k,j];
        if(Y[i]>Y[j]) [i,j]=[j,i];
        const y0=Math.max(0,Math.ceil(Y[i])), y1=Math.min(h,Math.ceil(Y[k]));
        if(y0>=y1)return;
        const ax=X[j]-X[i], ay=Y[j]-Y[i], bx=X[k]-X[i], by=Y[k]-Y[i];
        const det=ax*by-ay*bx;
        if(Math.abs(det)<1e-8)return;
        const slope=((Z[j]-Z[i])*by-(Z[k]-Z[i])*ay)/det;
        for(let row=y0;row<y1;row++) {
            const t=(row-Y[i])/by;
            const start=X[i]+bx*t;
            const end=row<Y[j]?X[i]+ax*(row-Y[i])/ay:X[j]+(X[k]-X[j])*(row-Y[j])/(by-ay);
            const left=Math.max(0,Math.ceil(Math.min(start,end)));
            const stop=Math.min(w,Math.ceil(Math.max(start,end)));
            let q=Z[i]+(Z[k]-Z[i])*t+slope*(left-start);
            for(let p=row*w+left,last=row*w+stop;p<last;p++,q+=slope) {
                if(q>depth[p]) { depth[p]=q; faces[p]=face; }
            }
        }
    }
    depth.fill(-Infinity);
    for(const {key,first,count} of mesh.layers) {
        if(!cam.visible(key))continue;
        for(let f=first*10;f<(first+count)*10;f+=30) {
            for(let i=0;i<3;i++) {
                const t=f+i*10, u=b[t]-eye[0],v=b[t+1]-eye[1],p=b[t+2]-eye[2];
                x[i]=u*right[0]+v*right[1]+p*right[2];
                y[i]=u*up[0]+v*up[1]+p*up[2];
                z[i]=u*forward[0]+v*forward[1]+p*forward[2];
            }
            let n=0;
            for(let i=0,j=2;i<3;j=i++) {
                if((z[i]<near)!==(z[j]<near)) {
                    const t=(near-z[j])/(z[i]-z[j]);
                    project(n++,x[j]+(x[i]-x[j])*t,y[j]+(y[i]-y[j])*t,near);
                }
                if(z[i]>=near)project(n++,x[i],y[i],z[i]);
            }
            if(n>=3)triangle(0,1,2,f);
            if(n===4)triangle(0,2,3,f);
        }
    }
}

function shade(mesh,cam,ao,depth,faces,pixels) {
    const {data,width:w,height:h}=pixels;
    const {buffer:b,room}=mesh;
    const {eye,right,up,forward,photo}=cam;
    const {field,size:[sx,sy,sz],width:stride,scale}=ao;
    // A single filtered density sample approximates the two WebGL samples.
    function density(x,y,z) {
        const u=Math.max(0,Math.min(sx-1.01,x*scale+2.5));
        const v=Math.max(0,Math.min(sy-1.01,y*scale+2.5));
        const a=Math.max(0,Math.min(sz-1.01,z*scale+2.5));
        const i=u|0,j=v|0,k=a|0;
        const p=((k>>3)*sy+j)*stride+(k%8)*sx+i;
        const q=p+(k%8===7?sy*stride-7*sx:sx);
        const dx=u-i,dy=v-j,dz=a-k;
        const lo=(field[p]*(1-dx)+field[p+1]*dx)*(1-dy)+(field[p+stride]*(1-dx)+field[p+stride+1]*dx)*dy;
        const hi=(field[q]*(1-dx)+field[q+1]*dx)*(1-dy)+(field[q+stride]*(1-dx)+field[q+stride+1]*dx)*dy;
        return lo+(hi-lo)*dz;
    }
    for(let row=0;row<h;row++) {
        const v=(1-(2*row+1)/h-cam.dy)/cam.ky;
        for(let col=0;col<w;col++) {
            const p=row*w+col,q=depth[p],dest=p*4;
            if(q===-Infinity) { data[dest+3]=0; continue; }
            const f=faces[p], kind=b[f+9];
            const d=photo?1/q:-q, k=photo?d:1;
            const u=((2*col+1)/w-1-cam.dx)/cam.kx;
            const x=eye[0]+forward[0]*d+(right[0]*u+up[0]*v)*k;
            const y=eye[1]+forward[1]*d+(right[1]*u+up[1]*v)*k;
            const z=eye[2]+forward[2]*d+(right[2]*u+up[2]*v)*k;
            const nx=b[f+6],ny=b[f+7],nz=b[f+8], horizontal=Math.abs(nz)>.6;
            const a=horizontal?x:Math.abs(nx)>.6?y:x, t=horizontal?y:z;
            let light=.89-.086*nx+.055*ny+.14*nz;
            const edge=horizontal?Math.min(x,y,room.w-x,room.d-y):z;
            light*=1-Math.max(0,1-Math.max(edge,0)/.23)*(horizontal ? .10 : .16);
            light*=1-Math.min(.43,density(x+.144*nx,y+.144*ny,z+.144*nz)*.0033);
            if(kind===1 || kind===2) {
                if(kind===2) {
                    const plank=Math.floor(x/.165), line=y/1.08+plank*.337;
                    light*=.955+.09*((plank*17+Math.floor(line)*7)&31)/31;
                    if(Math.abs(x/.165-Math.round(x/.165))<.016 || Math.abs(line-Math.round(line))<.003)light*=.9;
                }
                light*=1+.024*Math.sin(93*(horizontal?a:t)+1.5*Math.sin((horizontal?t:a)*5));
            } else if(kind===3 && (Math.abs(a/.6-Math.round(a/.6))<.006 || Math.abs(t/.6-Math.round(t/.6))<.006)) light*=.84;
            const day=Math.max(0,Math.min(1,(y/room.d-.36)/.64));
            light*=photo ? 255*(.79+.11*day+.10*Math.max(0,1-Math.abs(x/room.w-.5)*2)) : 248;
            data[dest]=kind===4?b[f+3]*255:b[f+3]*light*(1.045-.045*day)+4;
            data[dest+1]=kind===4?b[f+4]*255:b[f+4]*light*(1.02+.025*day)+5;
            data[dest+2]=kind===4?b[f+5]*255:b[f+5]*light*(.98+.11*day)+7;
            data[dest+3]=255;
        }
    }
}

export function software(canvas) {
    const ctx=canvas.getContext('2d');
    let depth,faces,pixels,ao,previous,trimmed;
    return (mesh,cam,cut)=>{
        const w=canvas.width,h=canvas.height;
        if(!pixels || pixels.width!==w || pixels.height!==h) {
            depth=new Float32Array(w*h);
            faces=new Uint32Array(w*h);
            pixels=ctx.createImageData(w,h);
        }
        if(mesh!==previous || cut!==trimmed) {
            ao=ambientField(mesh,cut);
            previous=mesh;
            trimmed=cut;
        }
        raster(mesh,cam,w,h,depth,faces);
        shade(mesh,cam,ao,depth,faces,pixels);
        ctx.putImageData(pixels,0,0);
    };
}
