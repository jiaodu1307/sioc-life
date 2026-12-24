// Freestanding landmarks facing Lingling Road (+y), after the institute's
// campus photo album. Sizes are exaggerated for the overview camera.
function emblem(polygon, x, y, z, r) {
    const a=[x-r,y,z], b=[x+r,y,z], c=[x,y,z+1.8*r], o=[x,y,z+.55*r];
    polygon([a,b,o],'102c85');
    polygon([b,c,o],'1747c5');
    polygon([c,a,o],'2865e1');
}

// Extrude a strip in the x/z plane. Each point can vary the stroke width.
function ribbon(polygon, y, path, width, depth, colour, loop=false) {
    const n=path.length;
    const sections=path.map(([x,z,weight=1],i)=>{
        const a=path[i-1] || path[loop?n-1:0], b=path[i+1] || path[loop?0:n-1];
        const dx=b[0]-a[0], dz=b[1]-a[1];
        const k=weight*width*.5/Math.hypot(dx,dz);
        return [[x-dz*k,y,z+dx*k],[x+dz*k,y,z-dx*k],
            [x+dz*k,y-depth,z-dx*k],[x-dz*k,y-depth,z+dx*k]];
    });
    if (!loop) {
        polygon(sections[0],colour,.81);
        polygon(sections[n-1],colour,.86);
    }
    for (let i=0;i<(loop?n:n-1);i++) {
        const [a,b,c,d]=sections[i], [e,f,g,h]=sections[(i+1)%n];
        const up=e[0]>a[0];
        polygon([a,b,f,e],colour);
        polygon([d,c,g,h],colour,.78);
        polygon([a,e,h,d],colour,up?1.14:.72);
        polygon([b,f,g,c],colour,up?.72:1.14);
    }
}

function flowers(polygon, x, y, z, size, colour) {
    const peak=[x,y,z+.27], edge=[[x-size,y,z],[x,y-size*.8,z],[x+size,y,z],[x,y+size*.8,z]];
    edge.forEach((a,i)=>polygon([peak,a,edge[(i+1)%4]],colour,[.86,.78,1,1.09][i]));
}

export function fenglinLawn({box,oval,polygon}) {
    oval(32,42.5,7.96,3.46,.21,'548b4e');
    oval(32,42.5,7.58,3.06,.29,'3f7044');
    oval(32,42.3,7.1,2.27,.34,'a13634');
    box(31.75,42.35,13.8,1.95,.33,.31,'8e463b','edf0dc');

    // The intertwined hearts rise behind the white lettering.
    function heart(cx,y,w,h,stroke,colour) {
        const curve=[[0,0,.64],[-.62,.28],[-.89,.5],[-1,.69],[-.94,.86],[-.76,.97],[-.48,1],[-.2,.92],
            [0,.77,.54],[.2,.92],[.48,1],[.76,.97],[.94,.86],[1,.69],[.89,.5],[.62,.28]];
        ribbon(polygon,y,curve.map(([u,v,t])=>[cx+u*w,.72+v*h,t]),stroke,.43,colour,true);
    }
    heart(27.84,41.68,2.97,4.78,.74,'c72240');
    heart(30.88,42.28,2.12,3.51,.64,'ed3846');

    const ring=(cx,cz,rx,rz,slant=0)=>Array.from({length:12},(_,i)=>{
        const t=i*Math.PI/6;
        return [cx+rx*Math.cos(t)+slant*Math.sin(t),cz+rz*Math.sin(t)];
    });
    const letter=(path,loop=false)=>ribbon(polygon,43.24,path,.48,.42,'fcfcf7',loop);
    letter([[29.06,2.64],[27.89,2.64],[27.56,2.49],[27.43,2.17],[27.55,1.89],
        [27.89,1.72],[28.67,1.72],[29,1.54],[29.1,1.2],[28.94,.91],[28.62,.85],[27.28,.85]]);
    box(29.76,43.03,.44,.42,.64,2.23,'fcfcf7');
    letter(ring(31.42,1.74,.95,.89),true);
    letter([[34.56,2.64],[33.8,2.64],[33.24,2.37],[33.01,1.74],[33.24,1.1],[33.8,.85],[34.56,.85]]);

    // Sweeping orange 70 with the blue prism held inside the zero.
    ribbon(polygon,42.89,[[35.13,4.29,.32],[35.68,3.92],[36.38,3.86],[37.66,4.09,.66],
        [38.38,4.03,.2],[37.23,3.29,.83],[36.45,2.18],[35.84,.66,1.18]],.66,.52,'f86f34');
    ribbon(polygon,42.67,ring(37.91,1.81,1.03,.97,.36),.49,.4,'ff8036',true);
    emblem(polygon,37.91,42.63,1.36,.57);
    for (let i=-8;i<=8;i++) {
        const x=32+i*.76, y=44.39-.014*i*i;
        flowers(polygon,x,y,.45,.68,i%3?'ef4337':'c92032');
        flowers(polygon,x+.27,y+.72,.39,.66,i%2?'ff8b35':'ff6934');
    }
}

// Each pair of digits is a pen position (x, downward z) on a 10 x 10 grid.
// Strokes let both renderers draw the stone sign without fonts or textures.
const inscription={
    中:'1216868212 5059', 国:'1119898111 2373 3575 5357 2777 6677',
    科:'4001 0343 2029 2307 2345 5162 5364 4695 7079',
    学:'1122 4052 8173 05039395 257557 0787 575939',
    院:'19113113253616 5061 43429293 5474 3696 5639 76799997',
    上:'5058 5484 0989', 海:'0112 0415 0826 5033 4191 44848869 4438 2595 5465 5667 2888',
    有:'0292 503305 3474 3439 747959 3676 3878',
    机:'0343 2029 2307 2345 39565171799996',
    化:'4005 2329 5059799997 9156', 研:'0040 2105 1318383313 5191 4595 616639 8189',
    究:'4051 04029294 4325 6375 1686899997 534709',
    所:'40111609 13434616 91616649 6494 8489'
};

function engrave(polygon, text, x, y, z, size) {
    for (const char of text) {
        for (const line of inscription[char].split(' ')) {
            for (let i=2;i<line.length;i+=2) {
                const a=x+size*line[i-2], b=z-size*line[i-1];
                const dx=x+size*line[i]-a, dz=z-size*line[i+1]-b;
                const k=.54*size/Math.hypot(dx,dz);
                const u=dz*k, v=dx*k;
                polygon([[a-u,y,b+v],[a+u,y,b-v],[a+dx+u,y,b+dz-v],[a+dx-u,y,b+dz+v]],'173974');
            }
        }
        x+=size*12;
    }
}

export function fenglinGate({box,tile,polygon,oval}, x, y) {
    tile(x,y,18,6,.22,'dcded6');
    for (const side of [-1,1]) tile(x+side*3.8,y,.14,5.9,.25,'e8b556');
    // Glazed guard booth on the left. Clear passage between the folded gates.
    box(x-10.3,y-.12,5.8,4.1,.22,1.13,'c0c8c6');
    box(x-10.3,y-.12,5.67,4,1.35,1.98,'456779','638591');
    for (const u of [-13.06,-10.3,-7.54]) box(x+u,y+1.9,.16,.18,1.35,2,'e6eeeb');
    box(x-10.3,y-.12,6.44,4.65,3.33,.32,'95a5a8','f2f2e8');
    for (const s of [-1,1]) {
        const at=u=>x+s*u;
        box(at(5.03),y,.62,.94,.22,2,'465665','e5e9e7');
        box(at(5.03),y+.49,.45,.08,1.25,.16,'f38054');
        box(at(6.29),y,1.97,.36,2.06,.11,'bcc7cd');
        for (let i=0;i<4;i++) {
            const u=5.36+i*.49;
            for (const flip of [0,1]) {
                const a=at(u+flip*.49), b=at(u+(1-flip)*.49), v=y+.11*flip;
                polygon([[a,v,.24],[a+.1,v,.24],[b+.1,v,2.08],[b,v,2.08]],flip?'78909a':'485761');
            }
        }
    }
    // Granite nameplate with a recessed end facing the driveway.
    box(x+14.93,y,14.58,2.7,.2,4.74,'cccac0','eeeae0');
    for (const v of [-1.12,1.12]) box(x+7.26,y+v,.8,.46,.2,4.74,'cecfc5','eeeae0');
    box(x+7.26,y,.8,1.78,4.12,.82,'cecfc5','eeeae0');
    const front=y+1.4;
    emblem(polygon,x+9.03,front,3.15,.77);
    engrave(polygon,'中国科学院',x+11.1,front,4.35,.146);
    engrave(polygon,'上海有机化学研究所',x+8.08,front,2.62,.126);
    for (const [u,w] of [[13.46,4.8],[18.19,4.18]]) box(x+u,front,w,.05,.94,.13,'23477c');
    oval(x+15.1,y+2.4,6.75,1.03,.24,'447447');
    for (let i=-5;i<=5;i++) flowers(polygon,x+15.1+1.05*i,y+2.4,.32,.81,i%2?'cf506c':'e98f96');
}
