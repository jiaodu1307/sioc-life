// Details from the institute's campus album. Only public facades are modelled.
// Dimensions and window counts are illustrative.
// The podium follows the round corner at Lingling and Fenglin roads.
function lectureHall({polygon,box},x,y,w,d) {
    const r=12, east=x+w/2, west=x-w/2, north=y-d/2, south=y+d/2;
    const outline=[[west,north],[east,north]];
    for(let i=0;i<=9;i++) {
        const a=i*Math.PI/18;
        outline.push([east-r+r*Math.cos(a),south-r+r*Math.sin(a)]);
    }
    outline.push([west,south]);
    for(let i=1;i<outline.length;i++) {
        const [a,b]=outline[i-1], [c,e]=outline[i];
        const shade=.79+.23*(c<a?1:0);
        function band(z,h,colour) {
            polygon([[a,b,z],[c,e,z],[c,e,z+h],[a,b,z+h]],colour,shade);
        }
        band(.26,.65,'bbbab2');
        for(let f=0;f<2;f++){
            band(.91+f*4,2.95,'7995a3');
            band(3.86+f*4,1,'f2f0ea');
        }
        const bays=Math.ceil(Math.hypot(c-a,e-b)/3.1);
        for(let j=0;j<bays;j++) box(a+(c-a)*j/bays,b+(e-b)*j/bays,.35,.35,.27,8.7,'dbdcd6');
    }
    polygon(outline.map(([u,v])=>[u,v,8.92]),'c5cbc7');
    for(let j=0;j<7;j++) box(west+3+j*3.8,y,1,d-2,8.94,.45,'f5f2e8');
    box(west+8,north+2,13,4,8.95,1.25,'adb9b8','e6e9e4');
}

// Blue wall numerals on the west ends of Junmou Hall and dorm 6.
function numberOnWall({box},x,y,z,digit,k) {
    const stroke=(dy,dz,w,h)=>box(x,y+dy*k,.09,w*k,z+dz*k,h*k,'204693');
    for(const dz of [0,1,2]) stroke(0,dz,1.27,.25);
    stroke(-.51,.2,.25,.85);
    if(digit===6)stroke(-.51,1.2,.25,.85);
    stroke(.51,digit===6?.2:1.2,.25,.85);
}

// The side facing the lawn is almost completely blank.
function dormSix(draw,x,y,w,d) {
    const {box,tile}=draw;
    const a=x-w/2;
    box(x,y,w,d,.26,12.45,'ddc7b9','e1dacf');
    for(const side of [-1,1]) {
        const edge=y+side*d/2;
        for(let f=0;f<3;f++) {
            for(let j=0;j<6;j++) {
                const xx=a+2.1+3.76*j;
                box(xx,edge,2.08,.19,1.25+4.15*f,2.36,'63777f');
                box(xx,edge+side*.12,.12,.1,1.25+4.15*f,2.36,'e0d6c7');
            }
        }
    }
    box(a-.04,y-3.8,.16,1.7,.34,11.7,'525e63');
    for(let j=0;j<3;j++) box(a-.13,y-3.8,.13,1.85,3.95+j*4,.18,'aea99f');
    numberOnWall(draw,a-.14,y+1.75,5.25,6,1.25);
    box(x,y,w+.45,d+.45,12.7,.45,'c3bbb1','f4ede0');
    tile(x,y,w-1,d-1,13.2,'9aa5a0');
    box(x+4,y,w*.28,4,13.24,1.2,'bcc0b8','e7e6dd');
}

function westBuilding({box,tile},x,y,w,d) {
    box(x,y,w,d,.26,11.9,'c7c6b8','a5acaa');
    for(const side of [-1,1]) {
        const edge=x+side*w/2;
        for(let f=0;f<3;f++) {
            for(let j=0;j<12;j++) box(edge,y+(j-5.5)*4,.16,2.28,1.45+f*3.95,2.25,'748f95');
        }
        box(x,y+side*(d/2-2.4),w+1,4.8,.26,12.34,'bdbfaf','787f7b');
    }
    tile(x,y,w-1,d-10,12.21,'676f70');
    box(x,y,2.65,d-8,12.24,.47,'959a96','899292');
}

export function courtDetails({box,polygon},x,y) {
    const line=(cx,cy,z,r,start,end,width,colour)=>{
        const p=(a,b)=>[cx+b*Math.cos(a),cy+b*Math.sin(a),z];
        for(let i=0;i<22;i++) {
            const a=start+(end-start)*i/22,b=a+(end-start)/22;
            polygon([p(a,r),p(b,r),p(b,r+width),p(a,r+width)],colour);
        }
    };
    for(const s of [-1,1]){
        const a=s>0?Math.PI:0;
        line(x,y+s*12.4,.36,6.6,a,a+Math.PI,.18,'fffde8');
        line(x,y+s*8.7,.37,1.73,a,a+Math.PI,.16,'fffde8');
        box(x,y+s*13.5,.16,1.6,3.32,.13,'de7550');
        line(x,y+s*12.7,3.43,.42,0,Math.PI*2,.14,'e35b29');
        // Open mesh fencing and paired floodlights.
        for(let j=-2;j<=2;j++) box(x+j*4.75,y+16*s,.13,.13,.29,4.6,'40656a');
        for(let j=-3;j<=3;j++) box(x+9.5*s,y+j*4,.12,.12,.29,4.6,'40656a');
        for(let j=0;j<=5;j++) {
            box(x,y+16*s,19,.08,.4+j*.88,.07,'658b87');
            box(x+9.5*s,y,.08,32,.4+j*.88,.07,'658b87');
        }
        for(const v of [-11,11]) {
            box(x+10*s,y+v,.2,.2,.2,8.3,'667578');
            box(x+9.75*s,y+v,.65,1.65,8.35,.75,'506967','e0eae6');
            box(x+9.38*s,y+v,.12,1.58,8.38,.6,'fff6cf');
        }
    }
}

// The two buildings along Lingling Road read as a low stepped, banded
// street frontage and a taller apartment with a recessed middle bay.
function streetFront({box,tile,polygon},block) {
    const [id,x,y,w,d,floors]=block;
    const apartment=id===8, podium=floors===2;
    const west=x-w/2, east=x+w/2, south=y+d/2;
    const h=.26+4.15*floors;
    const stone=apartment?'e3c4a5':'dddcd4';
    box(x,y,w,d,.26,h-.26,stone,'c3cfcc');
    for(let f=0;f<floors;f++) {
        const z=1.03+f*4.15;
        for(const side of [-1,1]) for(const vertical of [false,true]){
            const span=vertical?d:w;
            const pos=(u,dz,offset)=>vertical?[x+side*(w/2+offset),y+u,z+dz]:[x+u,y+side*(d/2+offset),z+dz];
            const panel=(a,b,bottom,top,c,offset=.09)=>polygon([pos(a,bottom,offset),pos(b,bottom,offset),
                pos(b,top,offset),pos(a,top,offset)],c,(vertical?-.09:.1)*side+.92);
            const n=apartment?(vertical?5:7):Math.max(2,Math.round(span/4));
            const step=(span-1.4)/n;
            const glass=apartment?2.25:2.84;
            for(let col=0;col<n;col++){
                const a=-span/2+.7+step*col;
                const gap=apartment?.55:.08;
                const dark=apartment?col===Math.floor(n/2):(f+col)%4===1;
                panel(a+gap,a+step-gap,0,glass,dark?'466477':apartment?'68818b':'729ba8');
                panel(a+gap,a+step-gap,glass-.64,glass-.51,'d0e2e4',.15);
            }
            if(!apartment) panel(-span/2,span/2,-.48,-.2,'f5f5eb',.16);
        }
    }
    if(apartment) {
        for(const dir of [-1,1]) {
            box(x+dir*2.42,south+.05,.74,.67,.26,h,'f7e5cd');
            box(x+dir*12.28,south+.05,.55,.46,.26,h,'f8dfc5');
            box(x+dir*7.18,south+.08,8.8,.37,h-1.22,1.28,'c39f86');
        }
        box(x,y,4.75,d+.32,.27,h-.25,'c7977b');
        for(let f=0;f<floors;f++) box(x,y,3.8,d+.56,1.13+4.15*f,2.26,'5c717c');
        box(x,y,w+.75,d+.75,h,.63,'c6ac94','f3e4cf');
        tile(x,y,w-1.4,d-1.4,h+.68,'beb5a5');
        box(x,y+1,w*.52,d*.35,h+.72,2.38,'ab907b','e4d6c3');
        box(x-3.4,y+1,7.3,5.9,h+3.12,1.1,'bcb2a1','efebdf');
    } else {
        box(x,y,w+.75,d+.75,h,.55,'acbabc','fbf9f0');
        tile(x,y,w-1.5,d-1.2,h+.59,'b0bfc0');
        if(!podium){
            box(x-5,y-3,29,7,h+.62,1.48,'839498','c5cecb');
            for(let j=0;j<6;j++) box(west+6+j*4.5,y-3,3.5,4.3,h+2.13,.48,'b2bdbc','8b999b');
            box(east-6,y,8,14,h+.62,2.5,'a4b4b4','e1e7e3');
            box(east+.26,y+1,.55,8,.26,7.37,'507280');
            box(east+1.3,y+1,4,10,7.65,.44,'adc0bc','f1efe0');
            for(const v of [-3,5])box(east+2.5,y+v,.44,.44,.26,7.39,'d6d9d1');
        } else {
            for(let u=west+1;u<east;u+=5.7) box(u,south+.2,.48,.54,.26,h-.3,'e9e6db');
        }
    }
}

// Return true when the generic building has been replaced in full.
export function detailFenglin(draw, block) {
    const {box,tile,polygon}=draw;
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
    if (id===2 && floors===2) { lectureHall(draw,x,y,w,d); return true; }
    if (id===4) { westBuilding(draw,x,y,w,d); return true; }
    if (id===6) { dormSix(draw,x,y,w,d); return true; }
    if (id===7 || id===8) { streetFront(draw,block); return true; }
    if (![1,2,3,5].includes(id)) return false;
    const tower=id===2;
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
                panel(-half+.15,half-.15,top-.67,top+.18,'7d8687',.19);
                if(!axis) for(let j=0;j<3;j++) panel(-half+.15,half-.15,top-.64+j*.27,top-.54+j*.27,'bdc6c4',.24);
            }
        }
    }
    if(tower) {
        numberOnWall(draw,west-.32,y+d/2-3.2,13,2,1.55);
        // The covered ground floor and tall unglazed corner are visible from the gate.
        box(west-.25,y-2,2.3,d-7,4.65,.72,'a4aeb6','f2f4ef');
        for (let i=0;i<4;i++) box(west-.75,north+2+6*i,1.6,1.2,.26,4.4,'d8d9d3');
        box(west+3,south+.19,6.1,.5,.28,h-.28,'e4e7e4');
        box(west+.6,south-3,1.55,6.2,.28,h-.28,'e0e2e0');
    }
    if (id===5) {
        // A small projection steps back from the main slab on the north side.
        box(x+9,north-2,11,4,.26,h-.26,'b98c82','dfc8bd');
        box(x+9,north-2,11.25,4.3,h,.51,'ae9184','eee0d1');
        for(let i=0;i<floors;i++) box(x+9,north-4,3.3,.23,1.25+4.15*i,2.46,'547079');
        box(x+9,south+.4,17,.85,.28,3.65,'476879');
        box(x+9,south+1,19,3.5,3.94,.5,'b8bcb7','ede9e0');
    }
    box(x,y,w+.6,d+.6,h,.53,'c4c6bd','f4f3ec');
    tile(x,y,w-1.6,d-1.6,h+.56,roof);
    if (id===3 || id===1) {
        if(id===1) {
            for(let i=0;i<5;i++) box(x-w*.36+i*w*.17,y,w*.14,d*.46,h+.57,1.3,'889594','aab4b5');
            box(x+w/2,y,.37,d*.6,.34,h-.55,'557f95');
            for(let j=0;j<9;j++)box(x+w/2+.21,y,.12,d*.6,3.8+j*4.15,.26,'c3d9df');
        }
        if(id===3) {
            box(x,y,w-.75,d-.8,h+.57,2.4,'e2e3dc','c5cecb');
            for(const side of [-1,1]) for(let i=0;i<6;i++) box(x,y+side*(d/2-.36),w-.75,.12,h+.77+i*.36,.23,'747f81');
            for(let j=0;j<6;j++) box(x-27+j*10.8,y,w*.135,d*.5,h+3,1.15,'8c979a','a1acaf');
        }
    } else box(x+w*.27,y,w*.22,d*.38,h+.57,1.9,'a0988b','eee9da');
    return true;
}
