// Details from the institute's campus album. Only public facades are modelled.
// Dimensions and window counts are illustrative.
export function fenglinGate({box,polygon,oval}, x, y) {
    box(x-10,y,6,4,.2,3.6,'dddeda','fffdf4');
    box(x-10,y+2,5.7,.25,1.45,1.65,'608087');
    box(x+14,y,15,2.8,.2,4.2,'cecebf','f6f5e9');
    const sign=(u,v,z)=>[x+u,y+1.48+v,z];
    polygon([sign(8,0,1.7),sign(10,0,1.7),sign(9,0,3.5)],'2057a7');
    for(const h of [1.8,2.8]) box(x+15.7,y+1.46,h>2?6:9,.15,h,.37,'214b85');
    oval(x+14,y+2.4,7,1.25,.27,'538052');
    for (let i=0;i<9;i++) box(x+9+i*1.3,y+2.6,.86,.58,.29,.63,i%2?'ed767a':'f9dab9');
}

// Return true when the generic building has been replaced in full.
export function detailFenglin({box, tile, polygon}, block) {
    if (!block) {
        // Tree-lined walk beside the lawn, with low hedges and lamp posts.
        for (const x of [19,44]) {
            for (let y=12;y<74;y+=18) {
                box(x,y,.35,.35,.21,4,'647474');
                box(x,y,1,1,4.2,.55,'fcf1ce');
            }
        }
        box(54,-3,63,1.45,.2,1.1,'55926e','71a763');
        for (let i=0;i<4;i++) tile(51+i,46,.48,15,.2,'b6b9b2');
        return false;
    }
    const [id,x,y,w,d,floors]=block;
    if (![1,2,3,5].includes(id)) return false;
    const tower=id===2 && floors>2;
    const west=x-w/2, south=y+d/2, north=y-d/2;
    const h=.26+4.15*floors;
    const wall=id===5?'c69888':id===3?'dcd4bf':'e8e6db';
    const roof=id===5?'a89a91':'c8cfcb';
    box(x,y,w,d,.26,h-.26,wall,roof);
    for (const axis of [0,1]) for (const side of [-1,1]) {
        const span=axis?d:w;
        const half=span/2;
        const shade=(axis?-.1:.1)*side+.91;
        function panel(a,b,bottom,top,colour,offset=.09) {
            const edge=side*((axis?w:d)/2+offset);
            const point=(u,z)=>axis?[x+edge,y+u,z]:[x+u,y+edge,z];
            polygon([point(a,bottom),point(b,bottom),point(b,top),point(a,top)],colour,shade);
        }
        if (id===2 || id===1) {
            const core=tower && axis===1 && side===-1;
            const end=core ? half-8 : half-1;
            const start=-half+1;
            // Recessed blue ribbon windows and the pale solid spine facing the lawn.
            for(let i=0;i<floors;i++) {
                const base=i*4.15+.94;
                const colour=id===1?'6698a0':i%3===1?'487499':'4b6c8d';
                panel(start,end,base,base+(i===0?3.33:2.65),colour);
                for (let u=start+3;u<end-.3;u+=3) panel(u,u+.17,base,base+2.65,'a2bdca',.15);
                if (core) panel(end-2,end,base,base+2.65,'374a62',.16);
            }
            if(core) {
                panel(end+.75,end+2,.27,h,'516178');
                panel(end+2,half,.27,h,'f3efe6');
            }
            if (id===1) {
                panel(start,end-4,h-4,h-.6,'576b72',.2);
                for(let z=h-3.7;z<h-.5;z+=.65) panel(start,end-4,z,z+.19,'98a9ac',.25);
                if (!axis && side>0) polygon([[x+end-3,south+.22,h-3.5],[x+end-.4,south+.22,h-3.5],[x+end-1.7,south+.22,h-1.2]],'3863a3');
            }
        } else {
            // #3 has orange piers and sunshades. #5 has a rose stone grid.
            const count=Math.round(span/(id===5?5.3:5.8));
            const step=(span-2)/count;
            for (let i=0;i<count;i++) {
                const a=1-half+i*step;
                if(id===3) panel(a,a+.93,4.4,h-.4,'e6946f');
                for(let f=0;f<floors;f++) {
                    const z=1.2+4.15*f;
                    panel(a+1,a+step-.4,z,z+2.46,f%3?'64808a':'526f7c');
                    panel(a+1,a+step-.4,z+1.86,z+2.08,'b8cfcb',.13);
                    panel(a+step*.55,a+step*.55+.18,z,z+2.46,'bccbc8',.14);
                }
            }
            if(id===3) for(let f=1;f<=floors;f++) {
                const top=4.15*f+.17;
                panel(-half+.15,half-.15,top-.49,top+.15,'788384',.19);
            }
        }
    }
    if(tower) {
        // The covered ground floor and tall unglazed corner are visible from the gate.
        box(west-.25,y-2,2.3,d-7,4.65,.72,'a4aeb6','f2f4ef');
        for (let i=0;i<4;i++) box(west-.75,north+2+6*i,1.6,1.2,.26,4.4,'d8d9d3');
        box(west+3,south+.19,6.1,.5,.28,h-.28,'e4e7e4');
        box(west+.6,south-3,1.55,6.2,.28,h-.28,'e0e2e0');
    }
    if (id===5) {
        box(x+9,south+.4,17,.85,.28,3.65,'476879');
        box(x+9,south+1,19,3.5,3.94,.5,'b8bcb7','ede9e0');
    }
    box(x,y,w+.6,d+.6,h,.53,'c4c6bd','f4f3ec');
    tile(x,y,w-1.6,d-1.6,h+.56,roof);
    if (id===3 || id===1) {
        for (let i=0;i<5;i++) box(x-w*.36+i*w*.17,y,w*.14,d*.46,h+.57,1.3,'889594','aab4b5');
    } else if (!tower && id===2) {
        for(let i=0;i<6;i++) box(west+4+i*5.5,y,.76,d-3,h+.57,.42,'edf2ef');
    } else box(x+w*.27,y,w*.22,d*.38,h+.57,1.9,'a0988b','eee9da');
    return true;
}
