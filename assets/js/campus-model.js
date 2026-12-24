import { detailFenglin, courtDetails } from './campus-fenglin.js';
import { fenglinGate, fenglinLawn } from './fenglin-landmarks.js';
import { detailLingang, lingangGate, lingangSports } from './campus-lingang.js';

// Local model coordinates: x increases towards the right of the plan, y towards the
// bottom, z upwards. All dimensions are illustrative, not geographic coordinates.
export function buildModel(site,showPlanBlocks=false) {
    const vertices = [];
    let object = 0;
    let seed = 1512;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const swatches = new Map();
    function colour(hex, shade) {
        const key = hex + ':' + Math.round(shade * 100);
        if (!swatches.has(key)) {
            const n = parseInt(hex, 16);
            swatches.set(key, [n >> 16, n >> 8 & 255, n & 255].map(v => Math.min(1, v * shade / 255)));
        }
        return swatches.get(key);
    }
    function polygon(points, hex, shade = 1) {
        const rgb = colour(hex, shade);
        for (let i = 2; i < points.length; i++) {
            for (const p of [points[0], points[i - 1], points[i]]) vertices.push(...p, ...rgb, object);
        }
    }
    function tile(x, y, w, d, z, hex) {
        polygon([[x-w/2,y-d/2,z],[x+w/2,y-d/2,z],[x+w/2,y+d/2,z],[x-w/2,y+d/2,z]], hex);
    }
    // Only five faces are needed because the camera always stays above the ground.
    function box(x, y, w, d, base, height, hex, roof = hex) {
        const a = x-w/2, b = x+w/2, c = y-d/2, e = y+d/2, h = base + height;
        polygon([[a,c,base],[b,c,base],[b,c,h],[a,c,h]],hex,.74);
        polygon([[b,c,base],[b,e,base],[b,e,h],[b,c,h]],hex,.81);
        polygon([[a,e,base],[b,e,base],[b,e,h],[a,e,h]],hex,.97);
        polygon([[a,c,base],[a,e,base],[a,e,h],[a,c,h]],hex,1.02);
        tile(x, y, w, d, h, roof);
    }
    function oval(x,y,w,d,z,hex) {
        polygon(Array.from({length:12},(_,i)=>[x+w*Math.cos(i*Math.PI/6),y+d*Math.sin(i*Math.PI/6),z]),hex);
    }
    function tree(x,y,r) {
        const h = r * (1.9 + random());
        const tint = ['529578','73a768','87b470','468574','609c72'][Math.floor(random()*5)];
        oval(x+r*.5,y-r*.45,r*1.22,r*.89,.22,'93b291');
        box(x,y,.75,.75,0,h*.64,'926a51');
        const ring = (height, radius, offset) => Array.from({length:7},(_,i) => {
            const a=(i+offset)*Math.PI*2/7;
            return [x+radius*Math.cos(a), y+radius*Math.sin(a), height];
        });
        let prev = ring(h*.39,r*.55,.5);
        for (const [height,radius,offset,light] of [[.59,1,0,.83],[.87,.8,.5,1.01],[1.06,.06,0,1.18]]) {
            const next = ring(h*height,r*radius,offset);
            for (let i=0;i<7;i++) {
                const j=(i+1)%7;
                const shade=light-.13*Math.cos(i*.9+.62)+random()*.04;
                polygon([prev[i],prev[j],next[j]],tint,shade);
                polygon([prev[i],next[j],next[i]],tint,shade+.035);
            }
            prev = next;
        }
        polygon(prev,tint,1.15);
    }
    function promenade(x,y,dx,dy,count) {
        for (let i=0;i<count;i++) tree(x+dx*i,y+dy*i,2.4+random()*1.55);
    }
    const [w,d]=site.size;
    if (site.cornerLot) {
        // Only the south and east sides meet public roads. The apartment
        // occupies the short extension at the southwest corner of the site.
        for (const [x,y,width,depth] of [[14,0,202,216],[-100,74,26,68]]) {
            box(x,y,width,depth,-7,5,'91b9ad','a8c5b6');
            box(x,y,width,depth,-2,2,'f9f3dd','dbe6ce');
            tile(x,y,width,depth,.06,'c1d9aa');
        }
        tile(1,99,228,18,.07,'f2ebdb');
        tile(106,-9,18,198,.07,'f2ebdb');
        tile(1,101,228,12,.08,'92a9ab');
        tile(108,-6,12,204,.08,'92a9ab');
        for (let x=-108;x<102;x+=9) tile(x,101,4,.6,.1,'f9f7e0');
        for (let y=-103;y<92;y+=9) tile(108,y,.6,4,.1,'f9f7e0');
        // Neighbouring crescent-shaped building, deliberately unnumbered.
        tile(53,-81,88,54,.09,'d6ded5');
        for (let i=-5;i<=5;i++) {
            const x=54+i*5, y=-79-i*i*.19;
            box(x,y,5.05,18,0,34,'c1cbc8','e5ebe6');
            for (let z=2;z<33;z+=4) box(x,y,5.06,18.2,z,1.9,'95a9aa');
        }
        oval(54,-81,6,6,34.1,'f2f3ee');
        oval(54,-81,4,4,34.2,'bdc9c7');
    } else {
        box(0,0,w+4,d+4,-7,5,'91b9ad','a8c5b6');
        box(0,0,w,d,-2,2,'f9f3dd','dbe6ce');
        tile(0,0,w-5,d-5,.02,'a1b4b6');
        tile(0,0,w-23,d-23,.04,'f2ebdb');
        tile(0,0,w-28,d-28,.06,'c1d9aa');
        for (const side of [-1,1]) {
            for(let x=-w/2+10; x<w/2-7; x+=9) tile(x,side*(d/2-7),4,.55,.1,'f9f7e0');
            for(let y=-d/2+10; y<d/2-7; y+=9) tile(side*(w/2-7),y,.55,4,.1,'f9f7e0');
        }
    }
    // Ground details are composited in z order, independent of the viewing angle.
    for(const [x,y,width,depth] of site.walks) tile(x,y,width,depth,.12,'f4efde');
    for(const [x,y,width,depth] of site.lawns) {
        tile(x,y,width,depth,.13,'9fca91');
        tile(x,y,width-2,depth-2,.14,'b1d899');
    }
    const detail = site.cornerLot ? detailFenglin : detailLingang;
    const draw = {box, tile, oval, polygon};
    const gate = site.gate;
    object = 90;
    tile(gate,d/2-20,18,18,.16,'e5decb');
    for (let i=-3;i<=3;i++) tile(gate+2*i,d/2-7,1.3,7,.15,'faf7df');
    const drawGate = site.cornerLot ? fenglinGate : lingangGate;
    drawGate(draw,gate,d/2-16);
    object=0;
    if (site.planOnly && !showPlanBlocks) {
        object=92;
        lingangSports(draw);
        object=0;
    }
    if (site.court) {
        object=92;
        const [x,y,vertical]=site.court;
        const paint=(u,v,width,depth,z,hex)=>{
            if (vertical) tile(x+v,y+u,depth,width,z,hex);
            else tile(x+u,y+v,width,depth,z,hex);
        };
        const post=(u,width,depth,base,height)=>{
            if (vertical) box(x,y+u,depth,width,base,height,'fffde8');
            else box(x+u,y,width,depth,base,height,'fffde8');
        };
        paint(0,0,32,19,.28,'608fa5');
        paint(0,0,28,15,.3,'549fcc');
        for(const s of [-1,1]) {
            paint(0,s*7.35,28,.28,.32,'fffde8');
            paint(s*13.85,0,.25,15,.32,'fffde8');
            paint(s*11.25,0,5,5,.32,'cf765c');
            post(s*14.7,.4,.4,.32,3.2);
            post(s*14.4,.4,2.2,3.4,1.2);
        }
        paint(0,0,.25,15,.32,'fffde8');
        oval(x,y,2.4,2.4,.33,'fffde8');
        oval(x,y,2.1,2.1,.34,'549fcc');
        courtDetails(draw,x,y);
        object=91;
        const [lx,ly,lw,ld]=site.lawns[0];
        tile(lx,ly,lw-1,ld-1,.16,'91c17c');
        fenglinLawn(draw);
        object=0;
    }
    detail(draw, null);
    for (const row of site.trees) promenade(...row);
    for(const [x,y,dx,dy] of site.paths) {
        const length=Math.hypot(dx,dy);
        for(let i=0;i<length;i+=4) tile(x+dx*i/length,y+dy*i/length,2.5,2.6,.19,'eaeadd');
    }
    // Low-rise brick wings, glazed blocks, and tall residential slabs use different facades.
    const styles = {
        brick:['dd8062','a84f3c','fff4e0','405d67'],
        hall:['f0b06e','c17447','fff7e3','407580'],
        glass:['d4e4e4','b5cccf','f5f8f2','45859a'],
        blue:['bbcdd5','91b2c5','eff4ef','337198'],
        stone:['ece3cd','c3b6a0','fffaed','587786'],
        red:['c86755','ac5143','f6d1ab','5f747c'],
        cream:['eadfcf','b68d77','f8f5e8','627b86'],
        rose:['e6c2ae','a98372','fff7e4','506d77'],
        sand:['ecd3a9','b4926d','fff5da','667a82'],
        muted:['c5cdc3','aab5ab','e3e8df','93a6a6']
    };
    for (const block of [...site.blocks, ...(site.context ?? [])]) {
        const [id,x,y,width,depth,floors,style] = block;
        if (!showPlanBlocks && site.planOnly?.includes(id)) continue;
        const height = floors * 4.15;
        const [wall,trim,roof,windowColour] = styles[style];
        const low = style==='muted';
        const glass = ['glass','blue'].includes(style);
        const a=x-width/2, b=x+width/2, c=y-depth/2, e=y+depth/2;
        const shift=Math.min(height*.29,10);
        polygon([[a,c,.24],[a+shift,c-shift,.24],[b+shift,c-shift,.24],[b+shift,e-shift,.24],[b,e,.24],[a,e,.24]],'94ae9d');
        tile(x,y,width+2.8,depth+2.8,.25,'c1c6b7');
        object=id;
        if (detail(draw, block)) { object=0; continue; }
        box(x,y,width,depth,.26,height,wall,roof);
        // Recessed window ribbons, divided by piers on all four sides.
        for(const axis of [0,1]) for(const s of [-1,1]) {
            const span = axis ? depth : width;
            const face = (axis ? width : depth)*s/2;
            function pane(start,end,base,top,offset) {
                const point=(u,z)=>axis ? [x+face+s*offset,y+u,z] : [x+u,y+face+s*offset,z];
                return [point(start,base),point(end,base),point(end,top),point(start,top)];
            }
            const cols = Math.max(1, Math.floor((span-1)/(glass?4.5:5.1)));
            const step=(span-2)/cols;
            const factor=(axis ? -.1 : .11)*s+.93;
            for(let f=0;f<floors;f++) {
                const base=1.25+f*4.15;
                const top=base+(glass?3:2.25);
                const gutter=low ? .9 : glass ? .17 : style==='red' ? .39 : .62;
                for(let i=0;i<cols;i++) {
                    const u=1-span/2+i*step;
                    polygon(pane(u+gutter,u+step-gutter,base,top,.085),windowColour,factor*(.9+random()*.23));
                    if (!low) polygon(pane(u+gutter,u+step-gutter,top-.55,top,.135),'bfdade',factor*.9);
                }
                if (glass || style==='red') polygon(pane(-span/2,span/2,base-.62,base-.27,.1),roof,factor);
            }
        }
        const h=height+.26;
        box(x,y,width+.65,depth+.65,h,.63,trim,roof);
        tile(x,y,width-2,depth-2,h+.66,low?'d2dacf':glass?'c7d4d4':'d8d1bd');
        if(!low && width>12 && depth>10) {
            box(x-width*.19,y-depth*.15,width*.29,depth*.3,h+.7,1.7,trim,roof);
            box(x+width*.21,y+depth*.12,width*.18,depth*.29,h+.7,.95,'afc4c4','edf2ea');
            if (style==='cream') {
                for (let u=a+4;u<b-2;u+=7) box(u,e+.26,1,.35,1,height-1,'d99678');
            }
            if(width>20) {
                box(x,y+depth/2+.12,5,1.1,.28,3.3,'396674');
                box(x,y+depth/2+1,7,3,3.59,.42,roof);
            }
        }
        object=0;
    }
    return new Float32Array(vertices);
}
