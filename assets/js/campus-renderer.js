// The same orthographic camera drives the 3D mesh, building picking and HTML labels.
export function camera(view, width, height, site) {
    const {yaw, pitch, zoom, x, y} = view;
    const c = Math.cos(yaw), s = Math.sin(yaw), v = Math.sin(pitch), r = Math.cos(pitch);
    const [w,d] = site.size;
    const fitW = w*Math.abs(c)+d*Math.abs(s);
    const fitH = (w*Math.abs(s)+d*Math.abs(c))*v + 51*r;
    const scale = Math.min((width-26)/fitW,(height-55)/fitH)*zoom;
    // Keep the selected object on the rotation axis when looking at details.
    const [tx,ty,tz]=view.target || [0,0,0];
    const centerX=width/2+x-(c*tx-s*ty)*scale;
    const centerY=height/2+y+(view.target?0:11*r)-((s*tx+c*ty)*v-tz*r)*scale;
    return {
        c, s, v, r, scale, centerX, centerY, width, height,
        screen(px,py,pz) {
            return [centerX+(c*px-s*py)*scale, centerY+((s*px+c*py)*v-pz*r)*scale];
        }
    };
}

function webgl(canvas, gl) {
    const program=gl.createProgram();
    function shader(type,source) {
        const part=gl.createShader(type);
        gl.shaderSource(part, source);
        gl.compileShader(part);
        if(!gl.getShaderParameter(part,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(part));
        gl.attachShader(program,part);
        gl.deleteShader(part);
    }
    shader(gl.VERTEX_SHADER, `
        attribute vec3 point, pigment;
        attribute float id;
        uniform vec4 angle, transform;
        uniform float selected, picking;
        varying vec3 colour;
        void main() {
            float ahead = angle.y * point.x + angle.x * point.y;
            vec2 screen = vec2(angle.x * point.x - angle.y * point.y, ahead * angle.z - point.z * angle.w);
            gl_Position = vec4(screen * transform.xy + transform.zw, -(ahead * angle.w + point.z * angle.z) / 500., 1.);
            colour = pigment;
            if (selected > 0. && abs(selected - id) < 0.1)
                colour = mix(pigment, vec3(1., 0.69, 0.21), 0.48);
            if (picking > 0.) colour = vec3(id / 255., 0., 0.);
        }`);
    shader(gl.FRAGMENT_SHADER, `
        precision mediump float;
        varying vec3 colour;
        void main() { gl_FragColor=vec4(colour,1.); }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const u = name=>gl.getUniformLocation(program,name);
    const angle=u('angle'), transform=u('transform'), selected=u('selected'), picking=u('picking');
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(const [name,size,index] of [['point',3,0],['pigment',3,3],['id',1,6]]) {
        const at=gl.getAttribLocation(program,name);
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at,size,gl.FLOAT,false,28,index*4);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.DITHER);
    gl.depthFunc(gl.LEQUAL);
    let lastData, n;
    function draw(pick) {
        gl.clearColor(0,0,0,pick?1:0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform1f(picking,pick);
        gl.drawArrays(gl.TRIANGLES,0,n);
    }
    return {
        render(data,cam,focus) {
            if (lastData!==data) {
                gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
                lastData=data;
                n=data.length/7;
            }
            const {c,s,v,r,scale,width,height,centerX,centerY}=cam;
            gl.viewport(0,0,canvas.width,canvas.height);
            gl.uniform4f(angle,c,s,v,r);
            gl.uniform4f(transform,2*scale/width,-2*scale/height,2*centerX/width-1,1-2*centerY/height);
            gl.uniform1f(selected,focus);
            draw(0);
        },
        pick(x,y) {
            const rgba = new Uint8Array(4);
            draw(1);
            gl.readPixels(x,canvas.height-1-y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
            draw(0);
            return rgba[0];
        }
    };
}

// Without WebGL, rasterize the same triangles with a small software depth buffer.
// Only redraw on input or resize. Keep the backing store small on low-power phones.
function software(canvas) {
    const ctx=canvas.getContext('2d');
    let pixels, zBuffer, ids;
    return {
        render(data,cam,focus) {
            const w=canvas.width, h=canvas.height, ratio=w/cam.width;
            if (!pixels || pixels.width!==w || pixels.height!==h) {
                pixels=ctx.createImageData(w,h);
                zBuffer=new Float32Array(w*h);
                ids=new Uint8Array(w*h);
            }
            pixels.data.fill(0);
            zBuffer.fill(-Infinity);
            ids.fill(0);
            const {c,s,v,r,scale,centerX,centerY}=cam;
            const xs=[],ys=[],zs=[];
            for(let t=0;t<data.length;t+=21) {
                for(let k=0;k<3;k++) {
                    const i=t+k*7, x=data[i], y=data[i+1], z=data[i+2], depth=s*x+c*y;
                    xs[k]=(centerX+(c*x-s*y)*scale)*ratio;
                    ys[k]=(centerY+(depth*v-z*r)*scale)*ratio;
                    zs[k]=depth*r+z*v;
                }
                const ax=xs[1]-xs[0], ay=ys[1]-ys[0], bx=xs[2]-xs[0], by=ys[2]-ys[0];
                const det=ax*by-ay*bx;
                if(Math.abs(det)<.001) continue;
                const x0=Math.max(0,Math.floor(Math.min(xs[0],xs[1],xs[2])));
                const x1=Math.min(w-1,Math.ceil(Math.max(xs[0],xs[1],xs[2])));
                const y0=Math.max(0,Math.floor(Math.min(ys[0],ys[1],ys[2])));
                const y1=Math.min(h-1,Math.ceil(Math.max(ys[0],ys[1],ys[2])));
                const id=data[t+6], a=focus && id===focus ? .48:0;
                const red=255*((1-a)*data[t+3]+a), green=255*((1-a)*data[t+4]+.69*a), blue=255*((1-a)*data[t+5]+.21*a);
                for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) {
                    const dx=x+.5-xs[0], dy=y+.5-ys[0];
                    const p=(dx*by-dy*bx)/det, q=(dy*ax-dx*ay)/det;
                    if(p<0 || q<0 || p+q>1) continue;
                    const z=zs[0]+p*(zs[1]-zs[0])+q*(zs[2]-zs[0]);
                    const i=y*w+x;
                    if(z<zBuffer[i]) continue;
                    zBuffer[i]=z;
                    ids[i]=id;
                    pixels.data[i*4]=red;
                    pixels.data[i*4+1]=green;
                    pixels.data[i*4+2]=blue;
                    pixels.data[i*4+3]=255;
                }
            }
            ctx.putImageData(pixels,0,0);
        },
        pick(x,y) {return ids[y*canvas.width+x];}
    };
}

export function createRenderer(canvas) {
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true});
    const renderer=gl ? webgl(canvas,gl) : software(canvas);
    return {
        render(data,cam,selected) {
            const ratio=gl ? Math.min(2,window.devicePixelRatio || 1) : 1;
            const w=Math.max(1,Math.round(cam.width*ratio)), h=Math.max(1,Math.round(cam.height*ratio));
            if(canvas.width!==w || canvas.height!==h) { canvas.width=w;canvas.height=h; }
            renderer.render(data,cam,selected);
        },
        pick(x,y) {
            const rect=canvas.getBoundingClientRect();
            return renderer.pick(Math.floor((x-rect.left)*canvas.width/rect.width),
                Math.floor((y-rect.top)*canvas.height/rect.height));
        }
    };
}
