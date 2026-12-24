// Two separate views of Building 1. Spacing and seat counts are illustrative.
const steel='#d4d2c9', charcoal='#272930', white='light:#fffff8';

function lecture({box,wall}) {
    const {w,d,h}=this, ledge='wood:#c4ac85', oak='floor:#e1c699';
    const rise=.125, run=.89, start=3.37, rows=9, rear=rise*rows;
    const side='#bfad8f', finish='#ecd1b6';
    wall('left',()=>{
        box(-.04,d/2,0,.08,d,h,side);
        // Side windows with mostly drawn blinds.
        for(const y of [1.24,2.94,4.64,6.34,8.04,9.74,11.44]) {
            box(.015,y,1.76,.031,.89,h-1.87,'#6d6151');
            box(.036,y,1.82,.017,.82,h-1.99,'light:#d4e2f4');
            box(.06,y,1.89,.035,.74,h-2.03,'#c4b59e');
            box(.064,y,1.875,.041,.76,.025,steel);
        }
    });
    wall('right',()=>box(w+.04,d/2,0,.08,d,h,side));
    wall('back',()=>{
        box(w/2,d+.04,0,w+.16,.08,h,finish);
        for(const x of [1.59,4.34,6.34,8.34]) {
            box(x,d-.03,rear+.48,.92,.06,1.94,'#aa998d');
            box(x,d-.066,rear+.52,.82,.015,1.85,'light:#efe9f7');
            box(x,d-.085,rear+1.25,.85,.03,1.17,'#cbb697');
        }
        box(w-1.08,d-.042,rear,1.13,.09,2.24,'#493d36');
        box(w-1.08,d-.1,rear,1.01,.044,2.17,'#716152');
        box(7.34,d-.05,2.57,.98,.11,.31,charcoal);
        for(const x of [7.1,7.23,7.45,7.58])box(x,d-.11,2.65,.076,.015,.13,'light:#d63632');
        for(const x of [.45,w-.45])box(x,d-.022,rear+.31,.18,.05,.092,'#fcf8e7');
    });
    wall('front',()=>box(w/2,-.04,0,w+.16,.08,h,side));
    wall('ceiling',()=>{
        for(let i=0;i<5;i++){
            const y=2.25+i*2.18;
            box(w/2,y,h-.035,w-.78,.078,.035,'#363330');
            if(i<3)box(w/2,y+1.09,h-.032,w-.88,.109,.032,white);
            for(const x of [2.43,w-2.43])box(x,y+.54,h-.023,.56,.21,.023,'#978f84');
        }
        for(const x of [2.09,w-2.1]){
            box(x,7.45,3.21,.05,.05,h-3.21,charcoal);
            box(x,7.45,2.49,1.28,.095,.73,charcoal);
            box(x,7.398,2.53,1.2,.014,.65,'#15191d');
        }
    });
    // Shared modesty panels, book shelves and uprights keep the rows light.
    for(let i=0;i<rows;i++){
        const z=(i+1)*rise, y=start+i*run, depth=i===rows-1 ? d-y : run;
        box(w/2,y+depth/2,0,w,depth,z,oak);
        box(w/2,y+.017,z-.081,w,.036,.082,'#514438');
        for(const x of [2.7,7.6])box(x,y+.063,z,.29,.059,.005,'#dbae41');
        for(const [left,seats] of [[.25,4],[3.15,8],[8.05,5]]){
            const span=seats*.5, mid=left+span/2;
            box(mid,y+.2,z+.709,span,.345,.034,ledge);
            box(mid,y+.22,z+.574,span-.044,.26,.022,'#978364');
            box(mid,y+.06,z+.205,span,.035,.505,ledge);
            for(let j=0;j<=seats;j++){
                const x=left+j*.5;
                if(j%2===0 || j===seats)box(x,y+.117,z,.042,.085,.709,steel);
                if(j===seats)break;
                box(x+.25,y+.734,z+.36,.423,.057,.39,charcoal);
                box(x+.25,y+.67,z+.404,.416,.082,.265,'wood:#997855');
            }
            box(mid,y+.739,z+.308,span,.067,.064,charcoal);
            for(const s of [-1,1])box(mid+s*(span/2-.09),y+.739,z,.052,.082,.314,steel);
        }
    }
    box(5.65,1.62,0,1.25,.63,.89,'#d3ccc1');
    box(5.65,1.62,.89,1.32,.71,.075,ledge);
    box(5.65,1.71,.965,.62,.21,.16,charcoal);
    box(6.55,2.24,0,.31,.17,.007,'#b39052');
}

// Local y points away from the table. Five tapered panels form the curved back.
function shellChair({rod,tube},x,y,angle,color) {
    const c=Math.cos(angle), s=Math.sin(angle);
    const p=(u,v,z)=>[x+c*(.68+v)-s*u,y+s*(.68+v)+c*u,z];
    for(const a of [-1,1])for(const b of [-1,1]){
        rod(p(a*.196,b*.185,0),p(a*.137,b*.135,.42),.025,'wood:#f7d89c',5);
    }
    rod(p(0,0,.398),p(0,0,.474),.235,color,12);
    for(let i=-2;i<=2;i++){
        const t=i*.57, a=Math.sin(t), b=Math.cos(t);
        const u=c*b-s*a, v=s*b+c*a;
        const height=.16-.008*i*i;
        const edge=k=>p(.249*Math.sin(k),.249*Math.cos(k),.445+height);
        tube(edge(t+.315),edge(t-.315),[u*.064,v*.064,height],[u*.009,v*.009,height],color,4);
    }
}

function lounge(api) {
    const {wall,box,rod,oval}=api, {w,d,h}=this;
    const wallColor='wood:#f7ddbb', trim='#54483d', top='#f6f8fc';
    wall('left',()=>{
        box(-.04,d/2,0,.08,d,h,wallColor);
        box(.016,d/2,0,.033,d,.063,trim);
        box(.016,d/2,.55,.032,d,.012,'#cbb79f');
        box(.021,3.62,1.03,.042,.19,.086,top);
    });
    wall('back',()=>{
        box(w/2,d+.04,0,w+.08,.08,h,wallColor);
        box(w/2,d-.016,0,w,.032,.063,trim);
        box(w/2,d-.016,.55,w,.032,.012,'#cfb593');
        for(let x=1.18;x<w;x+=1.18)box(x,d-.004,.56,.008,.01,h-.56,'#e2c9ac');
        for(const x of [2.94,5.42,8.51]){
            box(x,d-.013,.33,.174,.03,.09,top);
            for(const s of [-1,1])box(x+s*.041,d-.031,.36,.023,.01,.018,trim);
        }
    });
    wall('ceiling',()=>{
        box(w/2,d-1.61,h-.25,w,3.22,.25,'#74614e');
        box(w/2,d-3.22,h-.25,w,.064,.25,wallColor);
        for(const z of [.055,.103,.151])box(w/2,d-3.258,h-z,w-.12,.022,.03,charcoal);
        for(const x of [1.28,4.17,7.06])for(const a of [-.14,.14]){
            box(x+a,d-2.48,h-.45,.029,.067,.2,charcoal);
        }
    });
    for(let x=.9;x<w;x+=.9)box(x,d/2,0,.009,d,.002,'#737c86');
    for(let y=.9;y<d;y+=.9)box(w/2,y,0,w,.009,.002,'#737c86');
    // The row along the wall has paired, dark-framed chairs.
    for(const x of [1.5,4,6.92]){
        const y=d-.57;
        box(x,y,.75,1.02,.67,.044,top);
        box(x,y,0,.68,.39,.034,charcoal);
        box(x,y,.03,.112,.112,.728,charcoal);
        for(const s of [-1,1]){
            const u=x+s*.702;
            box(u,y,.421,.473,.48,.082,'fabric:#aeb9b7');
            box(u+s*.225,y,.5,.059,.48,.406,'fabric:#bcc6c2');
            for(const a of [-1,1]){
                box(u,y+.224*a,.392,.48,.03,.043,charcoal);
                box(u+s*.21,y+.224*a,0,.033,.033,.91,charcoal);
                box(u-s*.21,y+.224*a,0,.033,.033,.65,charcoal);
                box(u,y+.224*a,.625,.47,.033,.033,charcoal);
            }
        }
    }
    for(const [x,y,angle,orange] of [[1.82,3.73,.24,[1,2]],[4.48,3.44,.12,[0,3]],[7,3.65,.19,[1,3]]]){
        oval(x,y,.742,.493,.493,.043,top);
        rod([x,y,.02],[x,y,.742],.068,charcoal,8);
        rod([x,y,0],[x,y,.029],.306,charcoal,12);
        for(let i=0;i<4;i++)shellChair(api,x,y,angle+i*Math.PI/2,orange.includes(i)?'fabric:#ffa04b':'fabric:#bcd5f4');
    }
}

export const study=[
    {
        title:'阶梯教室 02', photo:0, w:10.8,d:12.3,h:4.04,
        floorColor:'floor:#dfc59e', ceiling:'#f0e4d5', eye:[8.35,.38,1.42], aim:[5.52,8.52,1.29], fov:67,
        yaw:.54, pitch:.71, note:'从讲台看向后排。座位排布按实拍估算。', draw:lecture
    },
    {
        title:'北侧休息区', photo:1, w:9.3,d:6.48,h:3.38,
        floorColor:'marble:#535f6d', eye:[7.69,.21,1.21], aim:[4.29,5.92,.66], fov:65,
        yaw:.54, pitch:.72, note:'圆桌后方是靠墙座位，墙边有插座。间距按实拍估算。', draw:lounge
    }
];
