import {ambientField, frame} from './room-mesh.js';
import {software} from './room-software.js';

const vertex = `
attribute vec3 pos, rgb, normal;
attribute float material;
uniform vec3 eye, right, up, forward;
uniform vec4 size;
uniform float photo;
varying vec3 p, n, tint;
varying float kind;
void main(){
    vec3 v=pos-eye;
    float d=dot(v,forward);
    float w=mix(1.,d,photo);
    vec2 clip=vec2(dot(v,right),dot(v,up))*size.xy + size.zw*w;
    float z=mix((d-12.)/11.,1.003*d-.090135,photo);
    gl_Position=vec4(clip,z,w);
    p=pos;
    n=normal;
    tint=rgb;
    kind=material;
}`;

const fragment = `
precision highp float;
varying vec3 p,n,tint;
varying float kind;
uniform vec3 room, grid, eye;
uniform float photo;
uniform vec2 atlas;
uniform float scale;
uniform sampler2D density;

float sliceAt(vec2 xy,float z){
    vec2 corner=vec2(mod(z,8.),floor(z/8.));
    return texture2D(density,(corner*grid.xy+xy)/atlas).r;
}
float sampleAt(vec3 point){
    vec3 g=clamp(point*scale+vec3(3.,3.,2.5),vec3(.5),grid-vec3(.5,.5,1.1));
    float z=floor(g.z);
    return mix(sliceAt(g.xy,z),sliceAt(g.xy,z+1.),fract(g.z));
}
float noise(vec2 q){
    vec3 a=fract(vec3(q.xyx)*.1031);
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
}
void main(){
    vec3 colour=tint;
    vec2 st=abs(n.z)>.6 ? p.xy : vec2(abs(n.x)>.6?p.y:p.x,p.z);
    if(kind>.5 && kind<2.5){
        vec2 uv=abs(n.z)>.6?st:st.yx;
        if(kind>1.5){
            vec2 planks=vec2(uv.x/.165,uv.y/1.08);
            planks.y+=noise(vec2(floor(planks.x),1.));
            vec2 rim=abs(fract(planks)-.5);
            float seam=max(smoothstep(.477,.5,rim.x),smoothstep(.496,.5,rim.y));
            colour*=.955+.09*noise(floor(planks))-.115*seam;
        }
        float grain=uv.x*93.+1.7*sin(uv.y*3.5+uv.x*7.)+.4*sin(uv.y*9.+uv.x*33.);
        colour*=1.+.018*sin(grain)+.016*sin(grain*2.3)+.009*sin(grain*5.);
    } else if(kind>2.5 && kind<3.5){
        vec2 rim=abs(fract(st/.6)-.5);
        colour*=1.-.19*smoothstep(.492,.5,max(rim.x,rim.y));
    } else if(kind>3.5 && kind<4.5){
        gl_FragColor=vec4(colour,1.);
        return;
    } else if(kind>4.5 && kind<5.5){
        colour*=1.+.015*(noise(floor(st*125.))-.5);
    } else if(kind>5.5){
        colour*=1.+.024*sin(25.*st.x+9.*sin(4.*st.y+st.x));
    }

    float nearShade=sampleAt(p+n*.117);
    float softShade=sampleAt(p+n*.22+vec3(-.03,.035,.035));
    float contact=1.-min(.49,.58*nearShade+.39*softShade);
    // Darken the surfaces below shelves and beds. The softer second sample
    // also grounds the desks and mattresses when the near wall is removed.
    vec3 origin=p+n*.065;
    float overhead=sampleAt(origin+vec3(.02,.06,.215))*.60
                  +sampleAt(origin+vec3(-.04,.085,.43))*.40;
    contact*=1.-.30*overhead;
    if(n.z>.95 && p.z<.04) {
        float shadow=sampleAt(origin+vec3(.008,.021,.665))
                    +sampleAt(origin+vec3(-.02,.155,1.67));
        contact*=1.-.21*min(1.,shadow);
    }
    vec3 away=min(p,room-p);
    float edge=min(away.x,away.y);
    if(abs(n.z)>.6) contact*=.90+.10*smoothstep(0.,.22,edge);
    else contact*=.84+.16*smoothstep(.0,.24,p.z);

    // Warm overhead diffuse light mixed with cool window light.
    float l=.89+dot(n,vec3(-.086,.055,.14));
    float daylight=smoothstep(.36,1.,p.y/room.y);
    vec3 light=mix(vec3(1.045,1.02,.98),vec3(1.00,1.045,1.09),daylight);
    float central=1.-smoothstep(.16,.49,abs(p.x/room.x-.5));
    float reach=.77+.105*central+.105*daylight+.08*smoothstep(.6,2.3,p.z);
    colour*=light*l*contact*mix(.975,reach,photo);
    // A diffuse window reflection on flooring at grazing angles.
    if(photo>.5 && p.z<.02 && n.z>.97) {
        vec3 ray=normalize(p-eye);
        vec2 across=ray.xy*1.8+p.xy-vec2(.5*room.x,.84*room.y);
        float gloss=exp(-dot(across*vec2(2.15,.9),across*vec2(2.15,.9)));
        colour+=gloss*vec3(.105,.112,.114)*contact;
    }
    colour+=vec3(.016,.02,.026);
    gl_FragColor=vec4(colour,1.);
}`;

function hardware(gl) {
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
        const shader=gl.createShader(type);
        gl.shaderSource(shader,source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program,shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    for (const [name,count,offset] of [['pos',3,0],['rgb',3,3],['normal',3,6],['material',1,9]]) {
        const at=gl.getAttribLocation(program,name);
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at,count,gl.FLOAT,false,40,offset*4);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
    const uniforms={};
    for (const key of ['eye','forward','right','up','size','photo','atlas','grid','room','scale']) {
        uniforms[key]=gl.getUniformLocation(program,key);
    }
    let previous,trimmed;
    return (mesh,cam,cut)=>{
        if (previous!==mesh || trimmed!==cut) {
            if(previous!==mesh) gl.bufferData(gl.ARRAY_BUFFER,mesh.buffer,gl.STATIC_DRAW);
            const {w,d,h}=mesh.room;
            const {width,height,field,size,scale}=ambientField(mesh,cut);
            gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,width,height,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,field);
            gl.uniform2f(uniforms.atlas,width,height);
            gl.uniform3fv(uniforms.grid,size);
            gl.uniform3f(uniforms.room,w,d,h);
            gl.uniform1f(uniforms.scale,scale);
            previous=mesh;
            trimmed=cut;
        }
        gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        for(const key of ['eye','forward','right','up']) gl.uniform3fv(uniforms[key],cam[key]);
        gl.uniform1f(uniforms.photo,Number(cam.photo));
        gl.uniform4f(uniforms.size,cam.kx,cam.ky,cam.dx,cam.dy);
        for (const part of mesh.layers) {
            if(cam.visible(part.key)) gl.drawArrays(gl.TRIANGLES,part.first,part.count);
        }
    };
}

export function renderer(canvas,forceSoftware=false) {
    const gl=!forceSoftware && canvas.getContext('webgl',{alpha:true,depth:true,antialias:true});
    const paint=gl ? hardware(gl) : software(canvas);
    return (mesh,view)=>{
        const w=canvas.clientWidth,h=canvas.clientHeight;
        if(!w || !h)return;
        const ratio=gl ? Math.min(2,window.devicePixelRatio || 1) : Math.min(1,760/w);
        const width=Math.round(w*ratio), height=Math.round(h*ratio);
        if (width!==canvas.width || height!==canvas.height) {canvas.width=width;canvas.height=height;}
        paint(mesh,frame(mesh.room,view,w,h),view.cut);
    };
}
