// A single illustrated bedroom. Looking at the bunk the balcony is on the
// left, while for the desks it is on the right. The aisle, recess and clearances
// are estimates. The wet areas in the sample flats are not part of this mesh.
const w=3.32, h=2.73, slider=5.76, d=slider+.92, hall=1.66, recess=2.26;
const white='#fcf8ed', plaster='#fff5e7', trim='wood:#946f56';
const timber='floor:#c0a28a', dark='#253746';

// Local furniture axes run along and into the wall in the reference photos.
// Rotating both points and section vectors keeps handles and hinges aligned.
function mount(api, origin, sign) {
    const turn=([x,y,z])=>[-sign*y,sign*x,z];
    const point=([x,y,z])=>[origin[0]-sign*y,origin[1]+sign*x,z];
    return {
        wall:api.wall,
        box:(x,y,z,a,b,...args)=>api.box(...point([x,y,z]),b,a,...args),
        oval:(x,y,z,a,b,...args)=>api.oval(...point([x,y,z]),b,a,...args),
        rod:(a,b,...args)=>api.rod(point(a),point(b),...args),
        tube:(a,b,u,v,...args)=>api.tube(point(a),point(b),turn(u),turn(v),...args)
    };
}

// The whole model and the three photo perspectives share these transforms.
const bedOrigin=[w-3.15,slider], deskOrigin=[2.65,slider-4.04];
const cabinetOrigin=[.58,deskOrigin[1]+.75];
function drawBunk({box,rod,wall}) {
    const white='#fffbec', metal='#f1ecdc', oak='wood:#936b52';
    const x=.735, y=2.05, depth=1.01, top=2.075;
    // Local frame at the front left bedpost. The four steps face the camera.
    const part=(a,b,z,dx,dy,dz,tint=white)=>box(x+a,y+b,z,dx,dy,dz,tint);
    const tube=(a,b,r,c=metal,n=8)=>rod([x+a[0],y+a[1],a[2]],[x+b[0],y+b[1],b[2]],r,c,n);
    for(let i=0;i<4;i++) {
        const offset=i*.248, level=.312*(i+1);
        part(-.25,offset+.126,.029,.45,.245,level-.044,metal);
        part(-.25,offset-.001,level-.304,.402,.017,.281,'wood:#c49b7c');
        part(-.25,offset-.014,level-.266,.096,.01,.032,'#69767b');
        part(-.25,offset-.02,level-.263,.078,.009,.013,'#d2d6d1');
        part(-.25,offset+.112,level-.017,.471,.261,.017);
        for(const pos of [.039,.123]) for(const a of [-.36,-.14])
            part(a,offset+pos,level,.125,.03,.0015,'#73a2b2');
    }
    part(-.486,.012,0,.051,.05,.946);
    tube([-.486,.01,.798],[-.486,.155,.798],.011);
    tube([-.486,.155,.798],[-.486,.99,1.664],.011);
    tube([-.486,.99,1.664],[-.486,.99,1.215],.011);
    tube([-.486,.01,.607],[-.486,.99,.607],.009);

    function posts(z,end) {
        for(const a of [0,2]) for(const b of [0,depth])
            part(a,b,z,.057,.058,end-z);
    }
    function deck(z) {
        for(const b of [0,depth]) {
            part(1,b,z,1.96,.04,.097,metal);
            for(const dz of [.012,.06]) part(1,b-.021,z+dz,1.96,.012,.022);
        }
        for(const a of [.017,.35,.678,1,1.32,1.65,1.983])
            part(a,.505,z+.017,.036,.979,.058,metal);
        for(let i=0;i<10;i++)part(1,.067+i*.097,z+.077,1.977,.093,.021,'wood:#cfac8a');
    }
    posts(0,1.65);
    deck(.345);
    for(const a of [.013,1.987]) {
        part(a,.505,.44,.026,.98,.302,oak);
        part(a,.505,.742,.044,.98,.032);
    }
    part(1,.505,.443,1.933,.959,.061,'fabric:#e1d7c9');
    for(const z of [.452,.499])tube([.034,.026,z],[1.966,.026,z],.005,'#ffeede');
    // A subtle stitched diamond grid on the lower mattress.
    for(let i=-5;i<=10;i++) {
        const a=.04+i*.193, start=Math.max(0,.04-a), end=Math.min(.95,1.96-a);
        if(end-start<.001) continue;
        for(const s of [1,-1]) {
            const first=s>0?.03:.98;
            tube([a+start,first+s*start,.504],[a+end,first+s*end,.504],.002,'#fff5e4',4);
        }
    }
    wall('upper',()=>{
        posts(1.65,top);
        deck(1.65);
        for(const z of [1.757,1.914,2.046])part(1,.003,z,1.954,.03,.029);
        part(1,.007,1.782,1.954,.014,.138,oak);
        for(const a of [.48,.839,1.161,1.53])part(a,0,1.932,.025,.029,.126);
        part(1,-.005,1.758,.315,.03,.30);
        for(const a of [0,2])part(a,.505,2.03,.035,.956,.034);
        part(1,depth,2.03,1.96,.035,.034);
    });
}

function chair({box,rod,oval},x,y,tint) {
    // A light sled-like tubular frame and an open lower back.
    for (const sign of [-1,1]) {
        const px=x+sign*.227;
        for(const j of [-1,1]) {
            const fy=y+j*.233;
            rod([px+sign*.015,fy,.007],[px,y+j*.185,.407],.011,white);
            oval(px+sign*.015,fy,0,.013,.013,.017,dark);
        }
        rod([px,y-.185,.407],[px,y+.185,.407],.011,white);
        rod([px,y-.185,.407],[x+sign*.164,y-.175,.437],.012,white);
        rod([x+sign*.167,y-.175,.437],[x+sign*.178,y-.239,.735],.017,white);
        box(x+sign*.178,y-.221,.514,.046,.036,.205,white);
    }
    oval(x,y,.414,.215,.218,.021,white);
    oval(x,y,.435,.207,.215,.034,tint);
    box(x,y-.217,.541,.379,.032,.196,white);
    rod([x-.19,y-.219,.551],[x+.19,y-.219,.551],.014,white);
    rod([x-.19,y-.222,.733],[x+.19,y-.222,.733],.015,white);
}

function drawDesk(api) {
    const {box,rod,oval,wall}=api, edge=1.5, d=2.65, span=1.15;
    const ivory='wood:#fff5da', birch='wood:#f3e6cc', white='#fffef7', metal='#353437';
    // Measure v out from the wall behind the desks.
    const panel=(x,v,z,a,b,c,finish=birch)=>box(edge+x,d-v,z,a,b,c,finish);
    function lock(x,v,z) {
        rod([edge+x,d-v,z],[edge+x,d-v-.026,z],.013,metal);
        rod([edge+x,d-v-.025,z],[edge+x-.006,d-v-.025,z-.054],.004,metal);
        panel(x-.005,v+.025,z-.043,.016,.009,.021,metal);
    }
    for(let i=0;i<2;i++){
        const x=i*span;
        panel(x+.575,.309,.723,span-.002,.618,.027,ivory);
        panel(x+.575,.023,.028,span-.002,.033,1.73,birch);
        panel(x+.575,.151,1.366,span-.002,.247,.018,ivory);
        panel(x+.208,.30,0,.395,.546,.045,birch);
        panel(x+.208,.296,.043,.412,.566,.677,'wood:#bcb29e');
        panel(x+.208,.595,.046,.409,.026,.476,birch);
        panel(x+.208,.595,.535,.409,.026,.183,birch);
        panel(x+.407,.311,.037,.018,.573,.681,ivory);
        lock(x+.199,.609,.656);
        lock(x+.342,.609,.448);
        // Sockets, cable entry and the hanging cupboard above this seat.
        panel(x+.842,.044,.904,.229,.014,.055,white);
        for (let j=0;j<3;j++){
            for (const dx of [-.01,.01]) panel(x+.79+j*.056+dx,.052,.922,.005,.004,.012,'#81796f');
            panel(x+.79+j*.056,.052,.942,.005,.004,.007,metal);
        }
        oval(edge+x+.986,d-.109,.75,.035,.035,.004,'#d6cbb4');
        oval(edge+x+.986,d-.109,.754,.022,.022,.002,'#736857');
        wall('upper',()=>{
            panel(x+.575,.148,1.741,span-.002,.293,.791,'wood:#b5aa91');
            panel(x+.575,.151,1.729,span-.002,.306,.018,ivory);
            for (const q of [.2875,.8625])panel(x+q,.308,1.734,.571,.026,.8,ivory);
            lock(x+.596,.322,1.797);
        });
        chair(api,edge+x+.762,d-(i ? .632 : .58), i ? 'fabric:#697a8c':'fabric:#c9241f');
    }
    for(const x of [.011,2.289])panel(x,.171,.75,.022,.301,.98,ivory);
    panel(span,.329,.75,.024,.578,.98,ivory);
    // Small dark insets suggest circular holes without cutting the sheet.
    for(let j=0;j<16;j++)for(let i=0;i<9;i++){
        panel(span,.074+i*.063,.796+j*.059,.025,.014,.014,'#81776b');
    }
}

function drawWardrobe({box,rod,tube,wall}) {
    const birch='wood:#efe1cc',cream='wood:#fff7e9',dark='#302c2b',steel='#77736d';
    const block=(a,b,z,dx,dy,dz,color=birch)=>box(a,b,z,dx,dy,dz,color);
    // Top lockers and the closed wardrobe to the left.
    block(0,.29,0,1.5,.57,.06);
    block(-.375,.289,.06,.75,.566,1.94,'#a18f7e');
    wall('upper',()=>{
        block(0,.29,2,1.5,.57,.514,'#ae9d86');
        for(let i=0;i<4;i++){
            const a=-.75+(i+.5)*.375;
            block(a,-.004,2.004,.37,.021,.508);
            block(a+(i%2?-.153:.153),-.035,2.077,.019,.025,.183,dark);
        }
    });
    for(const a of [-.5625,-.1875]){
        block(a,-.004,.043,.37,.021,1.955);
        block(a+(a<-.375?.153:-.153),-.035,.92,.019,.025,.169,dark);
    }
    block(-.335,-.021,.84,.032,.015,.046,dark);

    // Hanging rail, three drawers on the left, two cubbies on the right.
    block(.375,.57,.06,.75,.018,1.94);
    for (const a of [.009,.741]){
        block(a,.282,.06,.018,.563,1.94,cream);
        block(a,.358,1.865,.03,.046,.089,steel);
    }
    rod([.024,.358,1.9],[.726,.358,1.9],.016,steel);
    for(const z of [.055,.651,1.98])block(.375,.282,z,.747,.565,.02,cream);
    block(.335,.284,.075,.019,.56,.576,cream);
    block(.539,.284,.354,.386,.56,.018,cream);
    block(.172,.308,.075,.307,.487,.576,'#84766c');
    for(let i=0;i<3;i++)block(.172,.043,.076+i*.192,.301,.022,.175,cream);
    wall('shut',()=>{
        for(const a of [.1875,.5625]){
            block(a,-.004,.043,.37,.021,1.955);
            block(a+(a<.375?.153:-.153),-.035,.92,.019,.025,.169,dark);
        }
        block(.413,-.021,.84,.032,.015,.046,dark);
    });
    wall('open',()=>{
        // A four-sided vertical tube with its base diagonals along u and v
        // forms a thin rectangular door swung out about its own hinge.
        for(const [a,angle,side] of [[0,.222,-1],[.75,.182,1]]) {
            const dx=-Math.sin(angle),dy=-Math.cos(angle);
            const along=(offset,z,s=0)=>[a+offset*dx-s*dy,offset*dy+s*dx,z];
            const u=[.186*dx+.01*dy,.186*dy-.01*dx,0];
            const v=[.186*dx-.01*dy,.186*dy+.01*dx,0];
            tube(along(.186,.05),along(.186,1.99),u,v,cream,4);
            rod(along(.342,.92,side*.025),along(.342,1.09,side*.025),.012,dark);
            for(const z of [.165,.61,1.22,1.885]) {
                block(a-side*.014,.033,z,.02,.048,.065,steel);
                rod(along(.053,z+.028,-side*.016),[a-side*.02,.051,z+.028],.01,steel);
            }
        }
    });
}

function shell({box,wall,oval,rod}) {
    // Entry from the narrower timber-floored passage.
    wall('front',()=>{
        box(hall/2,-.04,0,hall,.08,h,plaster);
        box(1.01,.004,.018,.91,.025,2.08,'wood:#bf9472');
        for (const x of [.526,1.494]) box(x,.023,0,.062,.066,2.14,trim);
        box(1.01,.024,2.08,1.03,.066,.064,trim);
        box(.66,.043,.91,.043,.029,.152,'#786756');
        rod([.66,.05,1.02],[.66,.113,1.02],.015,'#d0b98a');
        rod([.66,.113,1.02],[.807,.113,1.02],.014,'#d0b98a');
        box((w+hall)/2,recess-.044,.07,w-hall+.08,.088,h-.07,plaster);
        box(hall+.22,recess+.012,1.16,.085,.03,.085,white);
    });
    wall('left',()=>{
        box(-.04,slider/2,.07,.08,slider,h-.07,plaster);
        box(.018,.877,.25,.036,.47,.32,'#cecfca');
        box(.042,.877,.26,.015,.442,.31,white);
        for(let i=0;i<7;i++)box(.053,.737+i*.044,.476,.008,.022,.015,'#c2bfba');
    });
    wall('right',()=>{
        box(hall+.04,recess/2,.07,.08,recess,h-.07,plaster);
        box(w+.04,(slider+recess)/2,.07,.08,slider-recess,h-.07,plaster);
    });
    // Keep a low outline even when a foreground wall is cut away.
    for(const [x,y,sx,sy] of [[-.027,slider/2,.066,slider],[hall+.03,recess/2,.06,recess],
        [(w+hall)/2,recess-.03,w-hall,.065],[w+.03,(slider+recess)/2,.067,slider-recess],
        [.252,.017,.50,.04],[1.58,.017,.16,.04]])box(x,y,0,sx,sy,.07,trim);
    box(1.015,.026,0,1.01,.16,.017,'marble:#55504c');
    wall('ceiling',()=>{
        box(hall/2,recess/2,2.53,hall,recess,.20,plaster);
        for(const [x,y,z] of [[.91,.71,2.52],[.91,1.81,2.52],[1.55,3.87,h-.01]]) {
            const radius=y>3?.21:.058;
            oval(x,y,z-.009,radius,radius,.021,'light:#fff4cf');
        }
    });
    wall('back',()=>{
        // Dark two-track frames and gathered curtains. The middle lane
        // between the tracks stays clear for the walk-through camera.
        for (const [x,width] of [[.366,.732],[w-.48,.96]]) {
            box(x,slider+.038,0,width,.076,h,plaster);
        }
        box(1.546,slider+.038,2.20,1.65,.076,h-2.20,plaster);
        for(const x of [.74,1.876,2.35]) box(x,slider,.01,.05,.078,2.2,dark);
        for(const z of [.008,2.156]) box(1.548,slider,z,1.66,.086,.048,dark);
        box(1.879,slider-.054,.92,.033,.051,.181,'#474947');
        rod([.066,slider-.106,2.46],[w-.08,slider-.106,2.46],.018,'#b5aa98');
        for(const side of [1,-1]) {
            for(let i=0;i<13;i++) {
                const x=side===1?.075+i*.048:w-.074-i*.048;
                const mid=side===1?.19+i*.028:w-.19-i*.028;
                const y=slider-.105-(i%2)*.038;
                const c=i%2?'fabric:#958477':'fabric:#706154';
                rod([x,y,2.43],[mid,y,1],.04,c);
                rod([mid,y,1],[x,y,.025],.039,c);
                rod([x,y,2.39],[x,slider-.106,2.467],.012,'#c7b9a7');
            }
            box(side===1?.36:w-.36,slider-.12,.958,.436,.132,.077,'fabric:#b4a28c');
        }
        box(w/2,d+.03,0,w,.055,1.01,'#5f7477');
        for(let i=0;i<20;i++)box(w/2,d-.006,.027+i*.048,w,.027,.012,'#acbbb9');
        box(w/2,d-.019,1.01,w,.073,.064,'#354550');
        for(const x of [.02,w-.02])box(x,d-.446,0,.061,.881,1.07,'#75878a');
    });
    // Hints of the low terracotta facade visible beyond the balcony, indoors only.
    wall('outlook',()=>{
        box(w/2,d+.32,0,w+1,.035,h,'light:#d9f1fc');
        box(w/2,d+.255,1.02,w+1,.046,.34,'light:#e49d76');
        for(let i=0;i<7;i++)box(i*.58,d+.222,1.04,.22,.02,.18,'light:#6b777e');
    });
}

function draw(api) {
    shell(api);
    drawBunk(mount(api,bedOrigin,-1));
    drawDesk(mount(api,deskOrigin,1));
    drawWardrobe(mount(api,cabinetOrigin,1));
}

// The camera follows the aisle instead of moving through desks, steps or jambs.
function walk(t) {
    const y=.42+t*(d-1.21);
    const x=1.09+.44*Math.min(1,Math.max(0,(y-1.58)/1.7));
    return {eye:[x,y,1.49],aim:[x,y+2,1.19]};
}
export const bedroom = {
    title:'临港双人间', upper:'上层', w,d,h, draw, walk, yaw:-.86, pitch:.82,
    note:'面向阳台，左桌右床。布局按实拍估算。',
    // Non-rectangular footprint, with a separate tile finish outside the slider.
    floorParts:[[0,0,hall,recess,timber],[0,recess,w,slider,timber],[0,slider,w,d,'tile:#a8aaa3']],
    ceiling:'#fcf5eb',
    photo:4,eye:[w-2.708,slider-1.782,1.466],aim:[w-1.10,slider-1.46,1.338],fov:81.62,
    views:[
        {photo:5,eye:[2.16,deskOrigin[1]+2.311,1.467],aim:[.22,deskOrigin[1]+2.295,1.272],fov:82},
        {photo:6,eye:[1.627,cabinetOrigin[1]+.406,1.44],aim:[.641,cabinetOrigin[1]+.242,1.242],fov:102.56}
    ]
};
