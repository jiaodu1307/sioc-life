import {furniture} from './room-lingang-furniture.js';

// Keep the original sample flat photo indices stable. The photographs establish the
// visible fittings and sight lines, but not the connections between rooms.
const paint = '#f5f1eb', oak = 'wood:#c99e7b', trim = 'wood:#927563';
const enamel = '#f7f7f3', steel = '#a7b3b9', frame = '#353f4d';

function shell({wall, box, oval}, w, d, h, lamps, left = true, back = true) {
    for (const side of ['left', 'right']) {
        if (side === 'left' && !left) continue;
        const x = side === 'left' ? 0 : w;
        wall(side, () => {
            box(x ? x+.04 : -.04,d/2,0,.08,d,h,paint);
            box(x ? x-.009 : .009,d/2,0,.018,d,.063,trim);
        });
    }
    if (back) wall('back', () => {
        box(w/2,d+.04,0,w+.16,.08,h,paint);
        box(w/2,d-.008,0,w,.016,.064,trim);
    });
    wall('ceiling', () => {
        for (const [x,y] of lamps) {
            oval(x,y,h-.014,.084,.084,.014,steel);
            oval(x,y,h-.018,.07,.07,.006,'light:#fff2cf');
        }
    });
}

// Dark two-track sliders, with the frosted balcony parapet behind the glazing.
function slider(box, x, y, span, top) {
    box(x,y,.02,.028,span,top-.05,'light:#e3f0ff');
    box(x,y,.06,.037,span,1.07,'#a8bfd8');
    box(x,y,1.13,.044,span,.025,'#8b9ead');
    for (const z of [0,top-.07]) box(x,y,z,.11,span,.07,frame);
    for (const u of [-span/2,0,span/2]) box(x,y+u,0,.10,.061,top,frame);
    box(x,y,1.02,.139,.035,.14,'#262c34');
}

// u runs along the worktop and v measures out from its wall. Reuse the same
// fronts, shelves and sink with the axes swapped for the L-shaped kitchenette.
function worktop({box,rod,wall}, right, edge, start, width, count, sink, upper) {
    const xyz = (u,v,z) => right ? [edge-v,start+u,z] : [start+u,edge-v,z];
    function block(u,v,z,w,d,h,color) {
        box(...xyz(u,v,z),right?d:w,right?w:d,h,color);
    }
    const c=width/2, pitch=width/count;
    block(c,.285,0,width-.04,.52,.085,'#343138');
    block(c,.28,.085,width,.558,.704,'#9e998e');
    for (let i=0;i<count;i++) block((i+.5)*pitch,.572,.086,pitch-.009,.028,.694,'#eeeae1');
    block(c,.30,.788,width+.005,.6,.054,'marble:#29292e');
    block(c,.021,.842,width,.042,.051,'#27262a');
    const span=upper==='half' ? width-.42 : right ? width-.82 : width;
    wall(right?'right':'back', () => {
        block(span/2,.006,.89,span,.012,1.74,'#eee9df');
        const n=Math.round(span/.086);
        for(let i=1;i<n;i++) block(i*span/n,.014,.89,.0035,.004,1.74,'#aeaa9f');
        for(let z=1.10;z<2.61;z+=.30) block(span/2,.015,z,span,.005,.004,'#b1aaa1');
        if(upper==='half') block(width-.21,.10,.893,.42,.20,1.757,paint);
    });
    if (upper==='full') {
        // One open cupboard at the left in the second photograph.
        block(c,.034,1.51,width,.035,.81,'#cfc9be');
        for (const z of [1.50,1.87,2.31]) block(c,.17,z,width,.295,.022,enamel);
        for (let i=0;i<=3;i++) block(i*width/3,.17,1.52,.021,.295,.79,enamel);
        for (let i=1;i<3;i++) block((i+.5)*width/3,.325,1.494,width/3-.008,.024,.84,enamel);
        block(.01,.521,1.50,.022,.404,.826,enamel);
        for (const z of [1.59,2.18]) block(.046,.278,z,.062,.022,.026,'#737578');
        return;
    }
    if (upper==='half') {
        block(.57,.16,1.70,1.14,.29,.94,'#cbc6bf');
        for(let i=0;i<2;i++) block(.285+i*.57,.32,1.69,.563,.03,.95,enamel);
    }
    for (const z of [1.485,1.91]) {
        const lo=z>1.5 && upper==='half' ? 1.14 : 0;
        const mid=(lo+span)/2;
        block(mid,.138,z,span-lo,.252,.035,'wood:#987351');
        block(mid,.033,z+.035,span-lo,.022,.081,'wood:#77573b');
        block(mid,.195,z-.011,span-lo-.04,.036,.012,'light:#ffedb7');
    }
    block(sink,.315,.842,.58,.39,.012,steel);
    block(sink,.315,.854,.526,.33,.006,'#657477');
    block(sink,.315,.86,.45,.264,.005,'#899593');
    const tap=sink-.15;
    rod(xyz(tap,.104,.843),xyz(tap,.104,1.10),.016,steel);
    let prev=xyz(tap,.104,1.10);
    for(let i=1;i<=12;i++) {
        const a=i*Math.PI/12, next=xyz(tap+.066*(1-Math.cos(a)),.104+.087*(1-Math.cos(a)),1.10+.113*Math.sin(a));
        rod(prev,next,.013,steel);
        prev=next;
    }
    rod(prev,xyz(tap+.132,.278,1.055),.015,steel);
    rod(xyz(tap,.104,.91),xyz(tap+.087,.104,.946),.011,steel);
}

function twoDoors(api) {
    const {box,wall}=api;
    shell(api,5.6,5.15,2.65,[[.86,3.48]]);
    worktop(api,false,5.15,.02,2.42,5,1.67,'half');
    // Only the part beyond the doorways that can be seen from the hall.
    box(4.09,2.575,0,3.02,5.15,.016,'floor:#d2c6ba');
    box(4.09,1.34,.016,3.02,.087,2.634,paint);
    box(4.09,1.29,.016,3.02,.016,.056,trim);
    wall('right',()=>slider(box,5.58,2.97,2.38,2.26));
    for(const [a,b] of [[0,.10],[1.08,1.60],[2.62,5.15]]) {
        box(2.515,(a+b)/2,0,.13,b-a,2.65,paint);
        box(2.442,(a+b)/2,0,.016,b-a,.064,trim);
    }
    for (const [a,b] of [[.10,1.08],[1.60,2.62]]) {
        const mid=(a+b)/2;
        box(2.515,mid,2.15,.13,b-a,.50,paint);
        box(2.514,mid,0,.168,b-a,.02,'marble:#4d505b');
        box(2.514,mid,2.091,.17,b-a+.07,.077,oak);
        for (const p of [a,b]) box(2.514,p,0,.17,.070,2.17,oak);
    }
    box(.75,5.115,1.12,.24,.035,.087,enamel);
    for (let i=0;i<4;i++) box(.669+i*.052,5.094,1.153,.01,.011,.02,'#817970');
}

function corner(api) {
    const {box,wall}=api;
    shell(api,5.05,4.42,2.65,[[1.8,2.62],[3.74,3.40]],false);
    wall('left',()=>{
        for(const [a,b] of [[0,1.79],[3.55,4.42]]) {
            box(-.04,(a+b)/2,0,.08,b-a,2.65,paint);
            box(.008,(a+b)/2,0,.016,b-a,.061,trim);
        }
        box(-.04,2.67,2.13,.08,1.76,.52,paint);
        slider(box,-.023,2.67,1.76,2.13);
    });
    wall('back',()=>{
        box(1.18,4.402,.065,2.36,.036,2.32,'#ded2c8');
        box(1.18,4.35,2.385,2.36,.14,.265,paint);
        for(const x of [.29,2.13]) box(x,4.37,.27,.084,.028,.084,enamel);
    });
    box(2.72,4.07,0,.72,.70,2.65,paint);
    box(2.72,3.709,0,.72,.022,.063,trim);
    box(2.77,3.71,.264,.086,.021,.086,enamel);
    box(3.76,4.10,2.34,1.36,.64,.31,paint);
    box(4.448,4.10,.843,.024,.64,1.807,paint);
    worktop(api,false,4.42,3.08,1.36,3,null,'full');
    worktop(api,true,5.05,1.41,3.0,6,1.77,'shelves');
}

function bathroom({box,oval,wall,rod}) {
    const stone='tile:#c7c3bf', porcelain='#fbfbf9';
    wall('back',()=>{
        box(.77,1.62,0,1.70,.08,2.4,stone);
        for(const x of [.75,1.32]) {
            rod([x,1.58,1.64],[x,1.36,1.64],.012,steel);
            rod([x,1.54,1.64],[x,1.54,1.52],.011,steel);
        }
        for(let i=0;i<6;i++) rod([.75,1.36+i*.038,1.64],[1.32,1.36+i*.038,1.64],.008,steel);
        rod([.75,1.54,1.52],[1.32,1.54,1.52],.011,steel);
    });
    wall('left',()=>{
        box(-.04,.79,0,.08,1.58,2.4,'tile:#d7cbc0');
        box(.018,.565,1.09,.036,1.12,1.17,'#8e7e6d');
        box(.04,.565,1.104,.012,1.092,1.142,'#bfd0d4');
    });
    wall('right',()=>box(1.58,.79,0,.08,1.58,2.4,stone));
    box(.265,1.35,0,.53,.46,2.4,'tile:#d6c8bb');
    box(.246,.57,.19,.468,1.08,.565,'#a59177');
    for(let i=0;i<3;i++) box(.484,.21+i*.36,.19,.025,.351,.552,'wood:#d3bc9b');
    // Recess the basin into the counter and return the lip up both walls.
    box(.265,.56,.755,.53,1.12,.02,'#e4e4e0');
    box(.265,.113,.775,.53,.226,.053,porcelain);
    box(.265,.962,.775,.53,.316,.053,porcelain);
    box(.057,.515,.775,.114,.578,.053,porcelain);
    box(.481,.515,.775,.098,.578,.053,porcelain);
    box(.01,.56,.828,.02,1.12,.046,porcelain);
    box(.275,1.11,.828,.51,.02,.046,porcelain);
    oval(.306,.514,.775,.028,.028,.004,'#48575d');
    for (let i=-1;i<=1;i++) box(.306+.011*i,.514,.779,.004,.042,.003,steel);
    oval(.075,.514,.828,.025,.025,.132,steel);
    box(.137,.514,.94,.157,.042,.024,steel);
    box(.112,.514,.972,.106,.026,.012,steel);
    box(1.037,1.466,.12,.36,.211,.608,porcelain);
    rod([.772,1.58,.21],[.772,1.51,.21],.016,steel);
    rod([.772,1.51,.21],[.87,1.44,.14],.008,steel);
    rod([.87,1.44,.14],[.95,1.38,.129],.008,steel);
    box(1.037,1.466,.728,.365,.215,.033,porcelain);
    oval(1.037,1.46,.761,.029,.029,.007,steel);
    oval(1.037,1.23,0,.148,.242,.321,'#f2eee7');
    oval(1.037,1.19,.31,.188,.283,.085,porcelain);
    oval(1.037,1.19,.395,.181,.274,.01,'#afaead');
    oval(1.037,1.19,.405,.187,.282,.034,porcelain);
    box(1.448,.97,.003,.097,.097,.006,steel);
    for(let i=0;i<6;i++) box(1.413+.014*i,.97,.009,.005,.074,.003,'#58616a');
}

function emptyRoom(api) {
    const {box,rod,wall}=api;
    shell(api,3.24,5.90,2.70,[],true,false);
    // The recessed passage, door and projecting partition are visible from the
    // empty room. No furniture or adjoining floor plan is inferred here.
    box(.86,3.54,0,1.72,.16,2.7,paint);
    box(.86,3.45,0,1.72,.02,.057,trim);
    box(1.64,4.76,0,.16,2.28,2.70,paint);
    box(.78,4.76,0,1.56,2.28,2.68,'#beb9b4');
    box(1.395,3.445,1.18,.085,.03,.085,enamel);
    wall('ceiling',()=>{
        box(2.48,4.68,2.52,1.52,2.44,.18,paint);
        for (const y of [3.9,5.27]) api.oval(2.425,y,2.504,.062,.062,.016,'light:#fff4d5');
    });
    wall('right',()=>{
        box(3.219,4.83,.23,.042,.49,.31,'#ddd9d2');
        box(3.194,4.83,.24,.016,.467,.287,'#f5f3ed');
        for(let i=0;i<7;i++) box(3.18,4.97-i*.046,.461,.008,.022,.019,'#bfbbb4');
        box(3.222,3.94,.26,.036,.082,.082,enamel);
    });
    wall('back',()=>{
        box(.78,5.94,0,1.56,.08,2.70,paint);
        box(2.48,5.94,0,1.52,.08,2.70,paint);
        box(2.202,5.891,0,.936,.018,2.09,'#a29281');
        box(2.20,5.807,.01,1.02,.22,.017,'marble:#5f5d5d');
        box(2.202,5.846,2.09,1.065,.11,.07,oak);
        for(const x of [1.718,2.686]) box(x,5.846,0,.071,.11,2.09,oak);
        box(2.662,5.341,.022,.054,.90,2.044,oak);
        rod([2.62,4.98,.987],[2.73,4.98,.987],.018,'#937553');
        rod([2.62,4.98,.987],[2.62,5.106,.987],.012,'#c69c61');
    });
}

export const lingang = [
    {title:'一字台面与双门洞',note:'参照左侧水槽、灯带和两处门框。门内只示意照片可见的木地面和玻璃门，未推断整套户型。',photo:0,
        w:5.6,d:5.15,h:2.65,floor:'tile',eye:[.24,.51,1.47],aim:[1.58,1.96,1.17],fov:61.82,draw:twoDoors},
    {title:'转角台面与阳台',note:'左侧为玻璃移门，右侧为转角柜台。这一视角单独建模，不与双门洞拼接。',photo:1,
        w:5.05,d:4.42,h:2.65,floor:'tile',eye:[3.94,.31,1.425],aim:[3.27,2.19,1.257],fov:60.14,draw:corner},
    {title:'卫生间',note:'可见洗手台、镜面、马桶和毛巾架。照片未拍全淋浴区，未补画其位置。',photo:2,
        w:1.54,d:1.58,h:2.4,floor:'tile',eye:[.99,-.497,1.443],aim:[.428,1.372,1.006],fov:77.74,draw:bathroom},
    {title:'空房与门廊',note:'样板间保留了凸墙和通向房门的过道。想看家具，可切换到上下铺、书桌或衣柜。',photo:3,
        w:3.24,d:5.90,h:2.7,floor:'wood',floorColor:'floor:#c8b6a6',eye:[1.072,-.115,1.398],aim:[1.401,1.846,1.178],fov:57.89,draw:emptyRoom},
    ...furniture
];
