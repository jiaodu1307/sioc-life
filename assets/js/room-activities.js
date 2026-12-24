import {badminton} from './room-badminton.js';
import {billiards} from './room-billiards.js';

// The two rooms below are independent reconstructions from one photograph each.
// Use a regulation table as a scale reference. All room dimensions are estimates.
const paint='#fff3e6', rear='#ffe8d2', skirting='#383331', bright='light:#fffffc';
const hallFloor='floor:#e2ae84', studioFloor='floor:#e5c5a3';

// Recessed ceiling: the outer frame sits below alternating baffles and light bars.
function baffles(box,w,d,h,reflected=false) {
    const width=w-1.65, n=Math.round((d-1.4)/.17);
    const strip=reflected?'light:#e1edf3':bright;
    const panel=reflected?'#a69685':'#c4ae9d';
    for(const edge of [.41,w-.41])box(edge,d/2,h-.16,.82,d,.16,panel);
    for(const end of [.35,d-.35])box(w/2,end,h-.16,width,.70,.16,panel);
    box(w/2,d/2,h-.018,width,d-1.4,.018,'#49423e');
    for(let i=0;i<n;i++) {
        const y=.7+(i+.5)*(d-1.4)/n;
        box(w/2,y,h-.15,width,.048,.15,panel);
        if(i%14===8)box(w/2,y+.084,h-.148,width,.085,.048,strip);
        if(i%14===2)for(const x of [1.44,w*.5,w-1.44])box(x,y+.086,h-.136,.104,.094,.02,strip);
    }
}

function cabinet(box,x,y) {
    box(x,y,.02,.36,.22,.56,'#ad2230');
    box(x,y,.58,.382,.24,.022,'#c5343f');
    box(x,y-.112,.46,.19,.008,.05,'#ffdfce');
    for(const i of [-1,1])box(x+i*.14,y,0,.056,.18,.03,skirting);
}

function table({box,rod},x,y) {
    const navy='#232030', rim='#fbf7f5', crimson='#a21127';
    // Arched trestles. The two long rails rise under the centre of the net.
    const arch=offset=>{
        let last;
        for(let i=-6;i<=6;i++){
            const t=i/6;
            const next=[x+1.02*t,y+offset,.042+.56*(1-t*t)];
            if(last)rod(last,next,.052,crimson,6);
            last=next;
        }
    };
    for(const sign of [-1,1]){
        const u=sign*.56, v=sign*1.02;
        arch(u);
        box(x,y+u,.59,.75,.09,.12,navy);
        for(const side of [-1,1]) {
            rod([x+side*.09,y+u,.58],[x+side*.95,y+u,.69],.08,navy,6);
            rod([x+v,y+side*.56,.037],[x+v,y+side*.19,.68],.063,crimson,6);
            rod([x+v,y+side*.56,.037],[x+v,y+side*.32,.23],.05,crimson,6);
            box(x+v,y+side*.56,0,.083,.09,.036,skirting);
        }
        rod([x+v,y-.32,.23],[x+v,y+.32,.23],.053,'#741224',6);
        box(x+v,y,.24,.115,.67,.45,'#8f1928');
    }
    box(x,y,.676,2.74,1.525,.077,navy);
    box(x,y,.753,2.74,1.525,.007,'#6364ab');
    for(const s of [-1,1]){
        box(x+s*1.36,y,.76,.02,1.525,.004,rim);
        box(x,y+s*.752,.76,2.70,.02,.004,rim);
        box(x,y+s*.849,.688,.024,.024,.236,navy);
        box(x,y+s*.79,.688,.04,.136,.026,navy);
        for(const i of [-1,1])box(x+i*1.09,y+s*.765,.693,.127,.01,.036,'#b53944');
    }
    box(x,y,.76,2.706,.012,.003,rim);
    box(x,y,.766,.01,1.69,.146,'fabric:#3b3b69');
    box(x,y,.912,.014,1.70,.01,rim);
}

function pingPong(api) {
    const {wall,box}=api, {w,d,h}=this;
    wall('ceiling',()=>baffles(box,w,d,h));
    for(const [edge,y] of [['front',-.04],['back',d+.04]])wall(edge,()=>{
        box(w/2,y,0,w+.16,.08,h,rear);
        box(w/2,y,0,w,.12,.064,skirting);
    });
    wall('back',()=>{
        box(4.8,d-.016,.41,.312,.034,.127,'#817b74');
        box(4.8,d-.036,.417,.19,.014,.109,'light:#2aae73');
    });
    wall('left',()=>{
        box(-.04,d/2,0,.08,d,h,paint);
        box(.01,d/2,0,.02,d,.065,skirting);
        box(.018,d-1.04,0,.04,1.43,2.36,skirting);
        box(.04,d-.73,.024,.032,.62,2.28,'wood:#a48064');
        box(.37,d-1.694,.024,.74,.04,2.28,'wood:#a48064');
        box(.61,d-1.73,.48,.035,.048,1.38,'#53463b');
        box(.024,d-1.04,2.51,.048,.31,.136,'light:#318764');
        cabinet(box,.36,d-2.4);
    });
    wall('right',()=>{
        box(w+.04,d/2-1,0,.08,d-2,h,paint);
        box(w-.01,d/2-1,0,.02,d-2,.064,skirting);
        box(w,d-.16,0,.15,.32,h,skirting);
        box(w-.02,d-2.66,1.36,.04,.39,.43,'#5c5251');
        box(w-.05,d-2.66,1.39,.03,.33,.36,'#eadcc9');
        // Glimpse of the tall windows in the adjacent sports hall.
        box(w+.05,d-1.07,0,.026,1.88,h,'light:#bbdef4');
        box(w+.02,d-1.07,0,.042,1.88,.61,'#92b6dd');
        box(w+.02,d-1.07,.61,.04,1.88,.44,'#a1cca7');
        for(const z of [1.09,2.20,2.96])box(w,d-1.07,z,.06,1.88,.038,skirting);
        for(const y of [d-.38,d-1.88])box(w,y,0,.16,.24,h,'#bb8175');
    });
    for(const [edge,offset,y] of [['left',.31,10.93],['left',.31,2.32],['right',w-.31,10.93],['right',w-.31,2.32]]) {
        wall(edge,()=>{
            box(offset,y,0,.61,.78,h-.15,paint);
            box(offset,y,0,.64,.81,.056,skirting);
        });
    }
    for(const y of [4.77,8.07,11.22])table(api,4.86,y);
}

// Draw the opposing walls twice, placing a second, reflected room beyond the
// glass. The real panel seams stay in front as the perspective camera turns.
function studio({box,wall}) {
    const {w,d,h}=this;
    const far=fn=>fn((x,...rest)=>box(2*w-x,...rest));
    function left(b) {
        b(-.04,d/2,0,.08,d,h,paint);
        b(.01,d/2,0,.02,d,.066,skirting);
        for(const y of [1.64,d-.28]) {
            b(.188,y,0,.376,.53,h-.16,paint);
            b(.194,y,0,.392,.552,.065,skirting);
        }
        b(.028,3.86,0,.06,1.92,h-.15,skirting);
        for(const side of [-1,1]){
            b(.074,3.86+side*.422,.024,.036,.808,2.26,'#9aadb5');
            b(.136,3.86+side*.092,.64,.12,.035,.97,skirting);
        }
    }
    function back(b) {
        b(w/2,d+.04,0,w+.04,.08,h,rear);
        b(w/2,d-.01,0,w,.024,.064,skirting);
        cabinet(b,w-3.09,d-.142);
        b(w-2.32,d-.013,1.35,.135,.03,.105,'#958c7e');
        for(const x of [1.2,w-2.68,w-1.05])b(x,d-.014,.23,.136,.031,.087,'#efe8db');
    }
    function front(b) {
        b(w/2,-.04,0,w+.04,.08,h,paint);
        b(w/2,.01,0,w,.02,.064,skirting);
    }
    wall('left',()=>left(box));
    wall('back',()=>back(box));
    wall('front',()=>front(box));
    wall('ceiling',()=>baffles(box,w,d,h));
    wall('outlook',()=>far(b=>{
        b(w/2,d/2,-.04,w,d,.04,'floor:#e4c8af');
        b(w/2,d/2,h,w,d,.04,'#ded9d2');
        baffles(b,w,d,h,true);
        left(b);
        back(b);
        front(b);
    }));

    const bays=[[0,3.98,0],[3.98,4.80,.32],[4.80,d-.66,0],[d-.66,d,.32]];
    for(const [a,b,depth] of bays){
        const x=w-depth, mid=(a+b)/2, span=b-a, n=Math.ceil(span/1.18);
        wall('right',()=>{
            for(const z of [0,h-.205])box(x,mid,z,.057,span,.06,skirting);
            for(let i=0;i<=n;i++)box(x,a+span*i/n,0,.022,(i===0||i===n) ? .018 : .007,h-.17,'#665f5a');
            if(depth)for(const y of [a,b])box(w-depth/2,y,0,depth,.012,h-.15,'#505255');
        });
        // A cutaway uses a silver backing instead of the virtual room.
        wall('mirror',()=>{
            box(x+.019,mid,.04,.032,span,h-.05,depth?'#95acb8':'#c4d7dc');
            box(x-.001,mid,.06,.006,span,.46,'#c2b8ac');
            if(depth)box(w-depth/2,mid,h-.054,depth,span,.054,'#ada79f');
            for(let i=0;i<n;i++) {
                const y=a+span*(i+.5)/n;
                box(x-.002,y-.17,.53,.006,.088,h-.74,'#dce9eb');
                box(x-.002,y-.068,.53,.006,.038,h-.74,'#e2edef');
            }
        });
    }
}

export const activities=[
    {
        title:'乒乓球馆', photo:0, w:8.8,d:14.9,h:3.55,
        floorColor:hallFloor, eye:[2.65,.68,1.585], aim:[4.51,8.68,1.46], fov:52,
        yaw:.85, pitch:.76, note:'三张球台依次排开。间距按实拍估算。', draw:pingPong
    },
    {
        title:'镜面活动室', photo:1, w:7.4,d:11.6,h:3.26,
        floorColor:studioFloor, eye:[1.35,2.82,1.58], aim:[5.68,5.38,1.44], fov:66,
        yaw:.69, pitch:.69, note:'整面镜墙，木地板。房间尺寸按实拍估算。', draw:studio
    },
    badminton,
    billiards
];
