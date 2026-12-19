const bunk = (() => {
    // Separate view of the bunk and balcony door, independent of the desk.
    const w=2.86, d=3.15, h=2.73;
    const white='#fffbec', metal='#f1ecdc', oak='wood:#936b52', paint='#fff6e5';
    const x=.735, y=2.05, depth=1.01, top=2.075;
    function draw({box,rod,wall}) {
        wall('back',()=>{
            box(w/2,d+.04,0,w+.16,.08,h,paint);
            box(w/2,d-.094,2.32,w,.19,h-2.32,paint);
            box(w/2,d-.01,0,w,.02,.06,'wood:#b3977e');
        });
        wall('right',()=>{
            box(w+.04,d/2,0,.08,d,h,paint);
            box(w-.01,d/2,0,.02,d,.06,'wood:#b3977e');
        });
        wall('left',()=>{
            const edge=2.14;
            box(-.04,(edge+d)/2,0,.08,d-edge,h,paint);
            box(-.04,edge/2,2.21,.08,edge,h-2.21,paint);
            box(-.062,edge/2,0,.022,edge,2.21,'light:#e3f5ff');
            box(-.046,edge/2,1.02,.008,edge,.35,'light:#ec9c72');
            box(-.034,edge/2,.025,.01,edge,.97,'#6c7b81');
            for(let i=0;i<21;i++) box(-.026,edge/2,.05+i*.044,.01,edge,.008,'#a8b1b3');
            box(-.02,edge/2,1.01,.009,edge,.081,'#bfdeeb');
            for(const z of [.012,2.124]) box(.012,edge/2,z,.069,edge,.067,'#293444');
            for(const sy of [.045,1.07,2.08]) box(.015,sy,.022,.061,.068,2.15,'#243344');
            rod([.09,.03,2.34],[.09,d-.05,2.34],.018,'#b5a392');
            for(let i=0;i<13;i++) {
                const sy=2.49+i*.043;
                rod([.104+(i%2)*.033,sy,.045],[.103+(i%2)*.033,sy,2.319],.036,
                    i%2?'fabric:#796457':'fabric:#5d5049');
                rod([.09,sy,2.28],[.09,sy,2.341],.009,metal);
            }
            box(.135,2.752,.91,.119,.579,.078,'fabric:#948170');
        });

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
    return {
        title:'靠窗上下铺与抽屉梯',note:'靠阳台门一侧有四级抽屉梯。隐藏上铺可看下铺、护板和床架。',photo:4,upper:true,
        w,d,h,eye:[1.782,.442,1.466],aim:[1.46,2.05,1.338],fov:81.62,
        floor:'wood',floorColor:'floor:#c2aa91',ceiling:'#f8eedb',draw
    };
})();

// Do not infer the position of the desk in relation to the bunk.
const desk = (() => {
    const w=4.04,d=2.65,h=2.74, edge=1.5, span=1.15;
    const ivory='wood:#fff5da', birch='wood:#f3e6cc', white='#fffef7',
        metal='#353437', paint='#fff3db', trim='wood:#8a7460';

    function chair({box,rod,oval},x,y,tint) {
        // A light sled-like tubular frame and an open lower back.
        for (const sign of [-1,1]) {
            const px=x+sign*.227;
            for(const j of [-1,1]) {
                const fy=y+j*.233;
                rod([px+sign*.015,fy,.007],[px,y+j*.185,.407],.011,white);
                oval(px+sign*.015,fy,0,.013,.013,.017,metal);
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

    function draw(api) {
        const {box,rod,oval,wall}=api;
        // Measure v out from the wall behind the desks.
        const panel=(x,v,z,a,b,c,finish=birch)=>box(edge+x,d-v,z,a,b,c,finish);
        function lock(x,v,z) {
            rod([edge+x,d-v,z],[edge+x,d-v-.026,z],.013,metal);
            rod([edge+x,d-v-.025,z],[edge+x-.006,d-v-.025,z-.054],.004,metal);
            panel(x-.005,v+.025,z-.043,.016,.009,.021,metal);
        }
        wall('back',()=>box(w/2,d+.04,0,w+.08,.08,h,paint));
        wall('left',()=>box(-.04,d/2,0,.08,d,h,paint));
        wall('right',()=>{
            box(w+.04,d-.42,0,.08,.84,h,paint);
            box(w-.01,d-.42,0,.02,.84,.063,trim);
            box(w+.04,(d-.84)/2,2.35,.08,d-.84,h-2.35,paint);
            box(w+.038,(d-.84)/2,.02,.025,d-.84,2.32,'light:#fffcee');
            for (const yy of [.04,.9,d-.87]) box(w,yy,0,.072,.05,2.35,metal);
            for (const z of [0,2.31]) box(w,(d-.84)/2,z,.072,d-.84,.045,metal);
        });

        // Four tall wardrobe doors and corresponding overhead compartments.
        panel(-.75,.301,.028,1.496,.593,2.508,'#b1a18b');
        panel(-.75,.288,0,1.482,.564,.03,birch);
        panel(-.009,.309,.03,.018,.618,2.51,ivory);
        for (let i=0;i<4;i++) {
            const x=-1.5+(i+.5)*.375;
            const hand=x+(i%2 ? -.154 : .154);
            for(const [z,height,pull] of [[.031,1.986,1.04],[2.021,.517,2.156]]) {
                panel(x,.61,z,.37,.026,height,birch);
                panel(hand,.647,pull-.081,.023,.026,.162,metal);
                for (const q of [-.065,.065]) panel(hand,.628,pull+q,.018,.018,.02,metal);
            }
            if(i%2)lock(hand,.625,.894);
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

        // Tied-back drapes between the desktop and the window reveal.
        const cx=w-.112;
        rod([cx,d-1.76,2.555],[cx,d-.03,2.555],.016,'#dad3bf');
        for (let i=0;i<13;i++) {
            const base=d-.705+i*.049;
            const x=cx+(i%2 ? -.039:.009);
            const gather=d-.672+i*.027;
            const tone=i%2 ? 'fabric:#bfaf97':'fabric:#897969';
            rod([x,base,2.54],[cx,gather,.969],.042,tone);
            rod([cx,gather,.969],[x,d-.682+i*.044,.03],.04,tone);
            rod([x,base,2.5],[cx,base,2.58],.009,metal);
        }
        box(cx,d-.51,.923,.132,.429,.09,'fabric:#b2a187');
    }
    return {title:'双人书桌与衣柜',note:'两张书桌中间有洞洞板，各配插座、书架和抽屉。床与书桌的相对位置还需全景确认。',w,d,h,
        photo:5,upper:'吊柜',floor:'wood',floorColor:'floor:#b49982',eye:[2.311,.43,1.467],aim:[2.295,2.43,1.272],fov:82,draw};
})();

// Camera fitted to the inside corners, hanging bar and lower shelves.
// This is a separate view of the wardrobe, without belongings on the desk.
const wardrobe = (() => {
    const w=3.18,d=2.25,h=2.7;
    const birch='wood:#efe1cc',cream='wood:#fff7e9',dark='#302c2b',steel='#77736d';
    const x=1.08,y=d-.58;
    function draw({box,rod,tube,wall}) {
        const block=(a,b,z,dx,dy,dz,color=birch)=>box(x+a,y+b,z,dx,dy,dz,color);
        wall('back',()=>{
            box(w/2,d+.04,0,w+.16,.08,h,'#faf2e4');
            box(w/2,d-.009,0,w,.018,.065,'wood:#887268');
        });

        for(const [side,edge] of [['left',0],['right',w]]) {
            const sign=edge ? 1 : -1;
            wall(side,()=>{
                box(edge+.04*sign,d/2,0,.08,d,h,'#faf2e4');
                box(edge-.009*sign,d/2,0,.018,d,.063,'wood:#887268');
            });
        }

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
        rod([x+.024,y+.358,1.9],[x+.726,y+.358,1.9],.016,steel);
        for(const z of [.055,.651,1.98])block(.375,.282,z,.747,.565,.02,cream);
        block(.335,.284,.075,.019,.56,.576,cream);
        block(.539,.284,.354,.386,.56,.018,cream);
        block(.172,.308,.075,.307,.487,.576,'#84766c');
        for(let i=0;i<3;i++)block(.172,.043,.076+i*.192,.301,.022,.175,cream);

        // A four-sided vertical tube with its base diagonals along u and v
        // forms a thin rectangular door swung out about its own hinge.
        for(const [a,angle,side] of [[0,.222,-1],[.75,.182,1]]) {
            const dx=-Math.sin(angle),dy=-Math.cos(angle);
            const along=(offset,z,s=0)=>[x+a+offset*dx-s*dy,y+offset*dy+s*dx,z];
            const u=[.186*dx+.01*dy,.186*dy-.01*dx,0];
            const v=[.186*dx-.01*dy,.186*dy+.01*dx,0];
            tube(along(.186,.05),along(.186,1.99),u,v,cream,4);
            rod(along(.342,.92,side*.025),along(.342,1.09,side*.025),.012,dark);
            for(const z of [.165,.61,1.22,1.885]) {
                block(a-side*.014,.033,z,.02,.048,.065,steel);
                rod(along(.053,z+.028,-side*.016),[x+a-side*.02,y+.051,z+.028],.01,steel);
            }
        }

        // Visible end of the desk, with a shelf and two keyed fronts.
        block(1.333,.27,.729,1.15,.613,.027,cream);
        block(1.333,.55,.755,1.15,.028,.974);
        block(1.333,.421,1.366,1.15,.25,.018,cream);
        block(.964,.284,.025,.409,.535,.701,'#b6a893');
        for(const [z,dz,lockX] of [[.041,.48,1.103],[.53,.19,.962]]){
            block(.964,.004,z,.409,.023,dz,cream);
            rod([x+lockX,y,z+dz-.06],[x+lockX,y-.036,z+dz-.06],.014,dark);
            rod([x+lockX,y-.036,z+dz-.06],[x+lockX,y-.039,z+dz-.117],.004,dark);
        }
        wall('upper',()=>block(1.333,.415,1.73,1.15,.306,.783,cream));
    }
    return {
        title:'衣柜内部与收纳格',note:'挂衣杆下方有一块隔板，左下是三层抽屉，右下是两格开放收纳。',
        photo:6,upper:'顶柜',w,d,h,eye:[x+.406,y-1.047,1.44],aim:[x+.242,y-.061,1.242],fov:102.56,
        floor:'wood',floorColor:'floor:#b89b82',draw
    };
})();

export const furniture = [bunk, desk, wardrobe];
