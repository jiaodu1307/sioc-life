// The photo looks through the entrance. Place the camera just inside the
// glazing and use the visible table as the scale reference for this bay.
const timber='wood:#392829', trim='#211c23', brass='#c7a472', green='fabric:#0e934e';

function poolTable({box,rod},x,y) {
    box(x,y,.51,1.48,2.79,.24,timber);
    box(x,y,.745,1.59,2.9,.044,trim);
    box(x,y,.789,1.49,2.8,.017,green);
    for(const sign of [-1,1]) {
        // Short, stepped profiles suggest the turned legs without a dense mesh.
        for(const dy of [-1.11,0,1.11]) {
            const post=(z,end,r,c)=>rod([x+sign*.51,y+dy,z],[x+sign*.51,y+dy,end],r,c,8);
            post(0,.065,.084,trim);
            post(.065,.51,.065,timber);
            post(.14,.32,.1,timber);
            post(.37,.423,.087,trim);
        }
        box(x,y+sign*1.393,.787,1.32,.118,.05,timber);
        box(x,y+sign*1.332,.804,1.32,.033,.03,green);
        for(const end of [-1,1]) {
            box(x+sign*.733,y+end*.69,.787,.124,1.22,.05,timber);
            box(x+sign*.665,y+end*.69,.804,.037,1.22,.03,green);
        }
        for(const dy of [-1.36,0,1.36]) {
            const u=x+sign*.705,v=y+dy;
            rod([u,v,.72],[u,v,.832],.094,brass,10);
            rod([u,v,.832],[u,v,.838],.061,trim,10);
        }
    }
    // Low-poly balls with a narrower cap above the central band.
    for(const [u,v,color] of [[-.25,-.18,'#f6bc24'],[-.05,-.11,'#dd4832'],
        [.39,-.66,'#191628'],[-.24,-.99,'#ffffe3'],[.25,.72,'#5374c3']]) {
        const band=(z,end,r)=>rod([x+u,y+v,z],[x+u,y+v,end],r,color,8);
        band(.806,.864,.017);
        band(.814,.856,.027);
    }
}

export const billiards={
    title:'台球馆', photo:3, w:9.1,d:10.45,h:3.06,
    floorColor:'floor:#dbcab1',ceiling:'#36353e',
    eye:[3.55,.18,1.55], aim:[4.76,10.3,.16], fov:48,
    yaw:.48, pitch:.76, note:'从门口看，左侧是沙发，右侧是球台。仅示意照片可见区域，尺寸按单张照片估算。',
    draw(api) {
        const {box,wall,rod}=api,{w,d,h}=this;
        const paint='#f4e4ce', steel='#aeb5b9', led='light:#eefffb';
        const x=5.45,y=6.7;
        poolTable(api,x,y);
        // Upholstered waiting bench on a recessed metal plinth.
        box(2.17,6.56,0,1.3,3.24,.24,steel);
        box(2.17,6.56,.24,1.36,3.3,.25,'fabric:#554445');
        box(1.64,6.56,.49,.3,3.3,.45,'fabric:#514045');
        for(const v of [4.99,8.13])box(2.17,v,.28,1.37,.18,.56,'fabric:#614d4e');
        for(let i=0;i<3;i++)box(2.32,5.54+i*1.02,.49,1.03,1,.14,'fabric:#826965');
        rod([3.01,8.13,0],[2.77,8.13,1.46],.014,timber,6);

        for(const [side,u] of [['left',0],['right',w]])wall(side,()=>{
            box(u,d/2,0,.09,d,h,paint);
            box(u,d/2,0,.13,d,.071,trim);
            box(u,d/2,h-.1,.17,d,.095,trim);
            for(let i=1;i<9;i++)box(u,i*d/9,.07,.097,.012,h-.17,'#d7c6b2');
        });
        wall('back',()=>{
            box(w/2,d,0,w,.09,h,paint);
            box(w/2,d,0,w,.13,.07,trim);
            for(const [u,width,finish] of [[1.38,1.1,'#585b62'],[7.17,1.68,'wood:#b69d81']]) {
                box(u,d-.06,0,width,.09,2.37,trim);
                box(u,d-.112,0,width-.11,.045,2.3,finish);
                box(u,d-.15,.84,.047,.05,.65,steel);
            }
        });
        wall('front',()=>{
            // Open framing keeps the glass transparent on the cutaway.
            for(let i=0;i<=6;i++)box(i*w/6,0,0,.082,.09,h,steel);
            box(w/2,0,1.26,w,.045,.09,'#c7d1d3');
            box(w/2,0,1.23,w,.05,.03,'#4385b7');
        });
        wall('ceiling',()=>{
            const z=2.51;
            box(x,y,z,2.22,3.65,.11,'#242633');
            for(const s of [-1,1]) {
                box(x+s*1.04,y,z-.02,.042,3.5,.021,led);
                box(x,y+s*1.73,z-.02,2.08,.042,.021,led);
                for(const t of [-1,1]) {
                    box(x+s*.82,y+t*1.5,z+.11,.018,.018,h-z-.11,trim);
                    box(x+s*.247,y+t*.68,z-.025,.404,1.27,.03,led);
                }
            }
            for(const u of [1.4,3.08,w-.69])box(u,d/2,h-.041,.064,d,.041,led);
        });
    }
};
