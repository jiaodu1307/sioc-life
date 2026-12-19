// 双峰路3.jpg shows the aisle. 双峰路4.jpg is a close-up of a bunk.
// Distances only reproduce the proportions in the photographs.
const metal = '#ecebe3', oak = 'wood:#ae917c', plaster = '#f3f0e9';
const charcoal = '#31373a', silver = '#adb5b7';

function bedroom({box,rod,oval,wall}) {
    wall('left', () => box(-.04,3.25,0,.08,6.5,3.15,plaster));
    wall('right', () => box(2.58,3.25,0,.08,6.5,3.15,plaster));
    wall('back', () => {
        box(1.27,6.54,0,2.54,.08,3.15,plaster);
        box(1.53,6.465,0,1.04,.07,2.09,'wood:#b59982');
        box(1.53,6.422,0,.94,.022,2.03,'wood:#927965');
        box(1.53,6.403,.015,.921,.017,2.003,'wood:#b69c85');
        box(1.14,6.382,.79,.071,.03,.23,charcoal);
        box(1.19,6.353,.865,.16,.035,.025,silver);
        box(1.53,6.386,1.54,.38,.008,.22,'#f8f8f5');
        for(const z of [1.6,1.65,1.7]) box(1.53,6.38,z,.28,.003,.018,'#a0b1bc');
    });
    wall('ceiling', () => {
        // Only the two visible edges of the doorway, shown from the photo position.
        box(.293,-.025,0,.586,.05,3.15,'#454d50');
        box(.614,-.025,0,.068,.05,3.15,metal);
        box(2.25,-.025,0,.58,.05,3.15,'#a1b3be');
        box(1.939,-.025,0,.043,.05,3.15,metal);
        for(let i=0;i<8;i++) box(1.27,.32+.83*i,3.054,2.54,.075,.096,'#575b62');
        box(1.19,3.25,3.01,.038,6.5,.042,'#777c84');
        box(2.39,3.25,2.87,.3,6.5,.28,'#52555c');
        for(const y of [.96,2.55,3.73]) {
            rod([1.09,y,2.88],[1.09,y,3.14],.008,charcoal);
            oval(1.09,y,2.841,.087,.087,.056,'#646572');
            oval(1.09,y,2.829,.077,.077,.012,'light:#fff9dd');
        }
    });

    // Stagger the pleats to distinguish the gathered and closed curtains.
    function curtain(start,length,z,height) {
        const n=Math.max(4,Math.round(length/.073)),step=length/n;
        const cloth=['fabric:#c4bfb8','fabric:#aaa69e','fabric:#d1cec7','fabric:#c3bfb6'];
        for(let j=0;j<n;j++) {
            const y=start+(j+.5)*step, fold=j%2;
            box(.927+fold*.013,y,z+fold*.006,.035,step,height-fold*.006,cloth[j%4]);
            if(fold) rod([.941,y,z+.006],[.948,y,z+height],step*.39,cloth[(j+1)%4],6);
            if(j%3===0) box(.952,y,z+height-.038,.019,.026,.06,'#e6e3dc');
        }
    }
    function divider(y,z,h) {
        box(.526,y,z,.891,.027,h,oak);
        for(const x of [.068,.986]) box(x,y,z,.034,.041,h,metal);
        box(.526,y,z+h-.048,.899,.045,.048,metal);
    }
    function bed(y,z) {
        box(.526,y,z,.94,1.998,.069,metal);
        box(.526,y,z+.069,.9,1.974,.021,'#72818b');
        box(.526,y,z+.09,.89,1.962,.069,'fabric:#f5f0e7');
    }
    // Each divider is shared between two consecutive bunks.
    for(let i=0;i<=3;i++) {
        const y=.105+2.04*i;
        divider(y,.295,1.196);
        for(const x of [.068,.986]) box(x,y,0,.034,.041,.295,metal);
        wall('upper',()=>divider(y,1.491,1.267));
    }
    for(let i=0;i<3;i++) {
        const y=.105+2.04*i;
        bed(y+1.02,.295);
        for(const u of [.081,.39]) {
            rod([1.055,y+u,.34],[1.055,y+u,1.53],.017,metal);
            for(const z of [.346,1.489]) rod([.992,y+u,z],[1.055,y+u,z],.014,metal);
        }
        for(let j=0;j<4;j++) rod([1.055,y+.081,.468+.273*j],[1.055,y+.39,.468+.273*j],.015,metal);
        rod([.947,y+.026,1.45],[.947,y+2.014,1.45],.013,metal);
        curtain(y+(i===0?1.79:.14),i===0 ? .22 : 1.61,.467,.976);
        wall('upper', () => {
            bed(y+1.02,1.491);
            for(const x of [.092,.947]) rod([x,y+.023,2.718],[x,y+2.017,2.718],.016,metal);
            // Guard rail and grab handle leave an opening over the ladder.
            for(const u of [.53,.91,1.29,1.67]) rod([.994,y+u,1.555],[.994,y+u,1.824],.014,metal);
            rod([.994,y+.53,1.824],[.994,y+1.67,1.824],.018,metal);
            for(const z of [1.607,1.846]) rod([.986,y,z],[1.084,y,z],.018,metal);
            rod([1.084,y,1.607],[1.084,y,1.846],.018,metal);
            // Headboard, switch and reading light from the close-up.
            box(.043,y+1.884,1.653,.052,.241,1.04,oak);
            box(.081,y+1.884,2.082,.025,.089,.089,charcoal);
            rod([.093,y+1.884,2.706],[.154,y+1.884,2.559],.009,charcoal);
            oval(.154,y+1.884,2.504,.044,.044,.055,charcoal);
            curtain(y+.06,i===2 ? .48 : 1.26,1.655,1.055);
            curtain(y+1.825,.17,1.655,1.055);
        });
    }

    // Tall lockers have pale handles above and separate locking drawers below.
    const front=1.76;
    for(let i=0;i<3;i++) {
        const y=front+i*1.44;
        box(2.26,y+.72,0,.55,1.439,2.53,'wood:#9b806f');
        for(const off of [.36,1.08]) {
            box(1.968,y+off,.69,.031,.708,1.832,oak);
            box(1.941,y+off+(off<.72 ? .289 : -.289),1.37,.028,.019,.143,metal);
            for(let j=0;j<2;j++) {
                box(1.968,y+off,.033+j*.327,.031,.708,.318,oak);
                box(1.936,y+off,.267+j*.327,.034,.073,.037,charcoal);
                rod([1.912,y+off,.203+j*.327],[1.937,y+off,.256+j*.327],.014,'#4b4642');
            }
        }
    }
    // A small blue mask on a yellow peg is visible on the end panel.
    oval(2.108,front-.013,1.949,.022,.021,.039,'#f0bd44');
    for(const s of [-1,1]) rod([2.108,front-.027,1.957],[2.108+s*.047,front-.027,1.845],.003,metal);
    box(2.108,front-.024,1.713,.096,.016,.139,'#8ccbe1');
    for(let i=0;i<3;i++) box(2.108,front-.037,1.737+i*.036,.096,.009,.007,'#b5dceb');
    box(2.26,.82,.763,.55,1.31,.041,'#f8f3e4');
    for(const y of [.21,1.423]) box(2.27,y,0,.48,.034,.763,oak);
    oval(2.087,.72,.423,.181,.178,.039,'#f9f6ed');
    for(const x of [1.99,2.18]) for(const y of [.63,.81]) rod([x,y,.008],[x,y,.423],.014,'#aa876b');
    oval(2.21,1.171,.804,.037,.037,.173,'#f8a811');
    oval(2.21,1.171,.977,.023,.023,.036,'#f8d28a');
    oval(2.21,1.171,1.013,.017,.017,.014,'#435e9f');
}

// 双峰路2.jpg only establishes the wash area, not its connection to the bedroom.
function washroom({box,rod,oval,wall}) {
    const white='#fffaf0', grey='#d8d9d3', steel='#242f37';
    wall('left', () => {
        box(-.04,1.625,0,.08,3.25,3.23,'#ece8df');
        box(.282,1.383,0,.564,.07,3.23,'#eee5d7');
        box(.008,.675,.837,.016,1.343,1.97,'marble:#eeeae1');
        // The mirror faces down the width of the room.
        rod([.016,.993,1.454],[.045,.993,1.454],.207,charcoal,36);
        rod([.045,.993,1.454],[.048,.993,1.454],.196,'#e8e3d6',36);
        rod([.027,.594,1.451],[.083,.594,1.451],.013,white);
        rod([.082,.594,1.451],[.082,.594,1.357],.01,white);
    });
    wall('right', () => {
        box(1.86,1.625,0,.08,3.25,3.23,'#efeee8');
        for(const y of [1.025,2.684]) {
            box(1.799,y,0,.042,.87,2.275,steel);
            box(1.77,y,.055,.018,.768,2.155,'#9db6bd');
            box(1.753,y-.313,.96,.02,.093,.174,charcoal);
            box(1.714,y-.313,1.034,.063,.032,.031,charcoal);
            box(1.675,y-.251,1.034,.035,.157,.031,charcoal);
            for(const z of [.234,1.755]) box(1.763,y+.39,z,.045,.042,.168,charcoal);
        }
        for(const y of [1.582,2.07]) {
            box(1.805,y,1.226,.03,.071,.116,white);
            box(1.785,y,1.241,.012,.048,.075,grey);
        }
    });
    wall('back', () => {
        box(.91,3.29,0,1.82,.08,3.23,plaster);
        box(.91,3.235,0,1.82,.03,.066,charcoal);
        box(1.044,3.221,.987,1.378,.058,1.411,'#4d575c');
        for(const x of [.717,1.371]) box(x,3.182,1.032,.621,.021,1.28,'light:#dbeaf3');
        box(1.044,3.145,1.47,.018,.065,.113,steel);
        box(1.044,3.141,.949,1.45,.209,.038,'#e0e4e3');
        for(let i=0;i<4;i++) box(1.044,3.159,2.214+i*.044,1.378,.043,.042,'#778186');
        box(1.044,3.227,3.024,1.426,.042,.19,'#818d94');
        for(let i=0;i<6;i++) box(1.044,3.187,3.034+.03*i,1.426,.042,.009,'#a5b1b8');
        rod([.325,3.172,2.33],[.325,3.172,1.71],.003,silver);
        oval(.325,3.172,1.664,.009,.009,.046,silver);
    });
    // Build the two inset sinks out of ledges, leaving the basins lower.
    box(.253,.685,.193,.486,1.31,.527,'wood:#ac9980');
    box(.266,.679,.72,.512,1.326,.038,grey);
    box(.069,.679,.758,.102,1.326,.103,white);
    box(.499,.679,.758,.068,1.326,.103,white);
    for(const y of [.067,.679,1.291]) box(.2925,y,.758,.345,.102,.103,white);
    for(const y of [.373,.985]) {
        box(.2925,y,.761,.345,.505,.008,'#e3dfd0');
        oval(.208,y,.769,.021,.021,.004,silver);
        box(.081,y,.861,.038,.04,.146,'#a9aaa6');
        box(.154,y,.977,.142,.035,.026,'#bdbdb8');
        box(.22,y,.951,.024,.031,.026,'#a9aaa6');
        box(.103,y,1.012,.075,.032,.015,silver);
    }
    box(.242,2.324,.74,.484,1.805,.073,'#efeeea');
    box(1.171,2.94,.923,1.081,.492,.039,'#444d53');
    for(const x of [.676,1.666]) for(const y of [2.738,3.143]) box(x,y,0,.044,.044,.923,steel);
    for(const y of [2.738,3.143]) box(1.171,y,.173,.952,.035,.043,steel);
    oval(.586,3.137,.987,.039,.039,.084,'#bc9481');
}

export const shuangfeng = [
    {
        title:'六人间 · 上下铺', photo:1, upper:true, yaw:.17,
        views:[{photo:2,eye:[1.78,5.68,1.85],aim:[.048,5.015,2.234],fov:58}],
        note:'按过道和床铺近照还原左侧三组上下铺、右侧衣柜和近处白桌。柜格数量和过道宽度为估算。',
        w:2.54, d:6.5, h:3.15, floor:'wood', floorColor:'floor:#e0bc92', ceiling:'#414650',
        eye:[1.435,-1.22,1.46], aim:[.731,5,1.46], fov:54, draw:bedroom
    },
    {
        title:'盥洗区 · 双台盆', photo:0,
        note:'左侧双台盆和圆镜、右侧玻璃门及窗下桌均来自实拍。照片没有显示盥洗区与卧室的连接方式。',
        w:1.82, d:3.25, h:3.23, floor:'tile', floorColor:'tile:#928981',
        eye:[.966,-.71,1.43], aim:[.83,3.14,1.35], fov:53, draw:washroom
    }
];
