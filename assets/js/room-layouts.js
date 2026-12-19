import {lingang} from './room-lingang.js';
import {shuangfeng} from './room-shuangfeng.js';

const chalk='#fcfaf6', steel='#d6d8d8', iron='#444444', oak='wood:#d9af80';
const white='#edeee9', handle='#98866b';
const colours={
    maple:{metal:steel,body:'wood:#ba9065',door:'wood:#d5aa76',wood:'wood:#cfa674',seat:'#302e2d',blinds:'#78adbd'},
    blue:{metal:chalk,body:white,door:'#5779a7',wood:'wood:#bd8f64',seat:white,blinds:'#adcddd'},
    apt:{metal:white,body:'#e6e9e5',door:white,wood:oak,seat:'#eb992b',blinds:'#d5dcda'},
    amber:{metal:'#b8c4c6',body:'wood:#aa6031',door:'wood:#d68c47',wood:'wood:#db9053',seat:'wood:#75452e',blinds:'#958373'}
};

// Define furniture in local (along the bed, away from the wall, height) coordinates.
function sideKit({box,rod,wall},side,start,flip,span=2.04) {
    const point=([u,v,z])=>[side==='left'?v:this.w-v, start+(flip?span-u:u),z];
    const b=(u,v,z,l,breadth,height,colour)=>box(...point([u,v,z]),breadth,l,height,colour);
    const r=(a,c,radius,colour)=>rod(point(a),point(c),radius,colour);
    return {b,r,wall};
}

function chair({b,r},u,v,colour,back=colour) {
    const legs=colour===white || colour==='#eb992b' ? white : colour;
    b(u,v,.423,.39,.39,.035,colour);
    for(const a of [-1,1]) {
        for(const j of [-1,1]) r([u+a*.15,v+j*.15,.43],[u+a*.18,v+j*.18,0],.015,legs);
        r([u+a*.165,v+.163,.395],[u+a*.165,v+.206,.815],.016,legs);
    }
    b(u,v+.202,.648,.375,.028,.164,back);
}

function loft(kit,type,style=0) {
    const {b,r,wall}=kit;
    const {metal,body,door,wood,seat}=colours[type];
    const apt=type==='apt',amber=type==='amber',blue=type==='blue';
    const W=.9,H=1.69;
    // Wardrobe, drawer front, desk top and partitioned open bookcase.
    b(.32,.35,.035,.565,.66,H-.04,body);
    for(let i=0;i<(blue?1:2);i++){
        const u=blue ? .32:.18+i*.28;
        b(u,.688,.068,blue ? .546:.273,.029,H-.086,door);
        b(blue ? .535:u+(i?-.086:.086),.714,.81,.015,.022,.15,handle);
        if(!blue) b(u+(i?-.086:.086),.714,.195,.015,.022,.105,handle);
    }
    b(1.30,.33,.739,1.386,.614,.049,wood);
    b(1.30,.043,.22,1.37,.045,1.452,apt?'#729db3':body);
    b(1.77,.32,.032,.39,.575,.702,body);
    for(const [z,h] of [[.064,.46],[.541,.162]]) {
        b(1.77,.62,z,.37,.028,h,door);
        b(1.77,.644,z+h-.067,.126,.024,.014,handle);
    }
    for(const u of [.614,1.964]) b(u,.267,.77,.033,.50,.901,body);
    for(const z of [1.121,1.404]){
        b(1.31,.179,z,1.285,.26,.029,body);
        b(blue?1.29:1.53,.18,z,.027,.26,.267,body);
    }
    b(1.22,.088,.89,.172,.019,.082,white);
    for(const u of [1.169,1.222,1.273]) b(u,.098,.895,.026,.004,.021,'#b9b9b7');
    if(apt||amber){
        for(let i=0;i<5;i++) b(.75+.043*i,.18,1.15,.04,.165,.19+.055*(i%2),['#67949b','#e2ab65','#f5e4c5','#596479','#a6664a'][i]);
        b(1.28,.32,.79,.36,.25,.021,'#65717a');
        if(apt) b(1.87,.75,.03,.22,.028,1.63,'#55859e');
    }
    chair(kit,1.12,style%2 ? .91:.80,seat,apt?white:seat);
    for(const u of [.028,2.012]) for (const v of [.045,W]) {
        r([u,v,.01],[u,v,H],.023,metal);
    }
    wall('upper',()=>{
        b(1.02,W/2,H,2.046,W+.042,.078,metal);
        b(1.02,W/2,H+.079,1.99,W-.028,.074,style===2?'fabric:#819dae':chalk);
        for(const u of [.035,2.005]){
            r([u,.045,H],[u,.045,H+.394],.019,metal);
            r([u,.045,H+.394],[u,W,H+.394],.019,metal);
            r([u,W,H],[u,W,H+.394],.019,metal);
            for(const v of [.24,.46,.68]) r([u,v,H+.09],[u,v,H+.39],.011,metal);
        }
        for (const u of [.16,1.51]) r([u,W,H],[u,W,H+.37],.019,metal);
        r([.16,W,H+.37],[1.51,W,H+.37],.019,metal);
        for(const u of [.48,.82,1.17]) r([u,W,H+.08],[u,W,H+.37],.012,metal);
        if(type!=='maple') {
            b(.314,.44,H+.157,.41,.637,.091,'fabric:#efe7d7');
            b(1.62,.471,H+.16,.553,.76,.11,style%2?'fabric:#79939e':'fabric:#c38c6c');
        }
    });
    // Curved top of the ladder and individual anti-slip step pads.
    for(const u of [1.608,1.962]){
        r([u,1.177,.02],[u,.99,1.602],.019,metal);
        r([u,.99,1.602],[u,.96,1.67],.019,metal);
        r([u,.96,1.67],[u,.894,1.712],.019,metal);
    }
    for(let i=0;i<5;i++){
        const z=.265+i*.299,v=1.177-z*.118;
        b(1.785,v,z,.355,.076,.024,type==='maple'?iron:metal);
    }
}

function ac({box},x,y,z) {
    box(x,y,z,.88,.22,.282,'#fbfaf5');
    box(x,y-.112,z+.039,.766,.016,.048,'#838683');
    box(x,y-.125,z+.046,.77,.031,.015,white);
    box(x+.34,y-.115,z+.175,.057,.018,.022,'#5d9491');
}
function curtain({box},x,y,w,z,h,colour,side=false) {
    const count=Math.ceil(w/.052);
    for(let i=0;i<count;i++) {
        const u=(i+.5)*w/count-w/2;
        const offset=.031*Math.sin(i*1.29);
        box(x+(side?offset:u),y+(side?u:offset),z+.013*Math.cos(i),side ? .052:w/count+.006,
            side?w/count+.006:.052,h,'fabric:'+colour);
    }
}

function shell(kit,room,type,options={}) {
    const {wall,box,rod}=kit,{w,d,h}=room;
    const {blinds}=colours[type];
    const {width=w*.64,sill=.83,curt=.452,frame='#8a979d'}=options;
    const side=(w-width)/2;
    for (const which of ['left','right'])wall(which,()=>{
        const x=which==='left'?-.043:w+.043;
        box(x,d/2,0,.084,d,h,'#efede8');
        box(x,d/2,.003,.114,d,.082,'#998474');
    });
    wall('back',()=>{
        box(w/2,d+.042,0,w+.165,.084,h,'#f7f5ef');
        box(w/2,d-.006,.005,w,.035,.071,'#998676');
        const top=h-.48;
        box(w/2,d-.019,sill,width,.048,top-sill,frame);
        for(let i=0;i<3;i++){
            const cx=side+width*(i+.5)/3;
            box(cx,d-.048,sill+.044,width/3-.048,.025,top-sill-.45,options.dark?'#456073':'light:#d3e7ec');
            box(cx,d-.048,top-.36,width/3-.048,.025,.319,options.dark?'#536672':'light:#e6f4f7');
            if(!options.dark)box(cx,d-.064,sill+.06,width/3-.056,.012,.34,'light:#c0d6cb');
        }
        box(w/2,d-.07,sill-.046,width+.09,.143,.052,frame);
        if(type==='amber'||options.dark){
            for(const z of [1.375,1.74,2.05])box(w/2,d-.065,z,width,.018,.014,'#667278');
        }
        rod([side-.17,d-.12,top+.092],[w-side+.17,d-.12,top+.092],.016,'#7f7771');
        for(const sign of [-1,1]){
            const x=w/2+sign*(width/2-curt/2+.16);
            curtain(kit,x,d-.159,curt,.095,top,blinds);
        }
        if(type==='maple') {
            ac(kit,w/2+.275,d-.13,h-.355);
            for(const z of [1.27,1.37])box(w/2,d-.081,z,width-.03,.021,.013,'#8a9297');
            wall('ceiling',()=>{
                for(const x of [.39,w-.39])box(x,d-1.72,h-.06,.041,3.24,.056,'#c1bdb7');
            });
        }
    });
    wall('ceiling',()=>{
        if(type==='apt'){
            for(let x=.38;x<w;x+=.6) box(x,d/2,h-.016,.012,d,.016,'#b3babe');
            for(let y=.33;y<d;y+=.6) box(w/2,y,h-.016,w,.012,.016,'#b3babe');
        }
        for(const i of [.26,.73]) {
            if(type==='amber') kit.oval(w/2,d*i,h-.06,.138,.138,.058,'light:#fffef4');
            else box(w/2,d*i,h-.051,type==='apt' ? .53:1.04,type==='apt' ? .53:.115,.05,'light:#fffdf2');
        }
    });
}

function loftRoom(type,description) {
    return {...description,upper:true,draw(kit) {
        const {w,d}=this;
        const {box,rod,wall}=kit;
        const apt=type==='apt', maple=type==='maple',amber=type==='amber';
        shell(kit,this,type,{width:maple?2.14:w-.28,curt:maple ? .44:amber?1.01:.794,dark:amber});
        for(const side of ['left','right']) {
            const start=side==='left' ? .52:.40;
            loft(sideKit.call(this,kit,side,start,amber || side==='right'),type,0);
            if(!amber||side==='left')loft(sideKit.call(this,kit,side,start+2.072,side==='left'),type,1);
        }
        if(maple) {
            kit.oval(w/2,d-.32,.364,.153,.153,.04,oak);
            for(const a of [-1,1])for(const b of [-1,1]) rod([w/2+.102*a,d-.32+.102*b,.015],[w/2+.072*a,d-.32+.072*b,.38],.019,oak);
        } else {
            wall('back',()=>rod([.14,d-.49,2.19],[w-.14,d-.49,2.19],.015,steel));
            if(amber){
                box(w/2,d-.51,.793,.87,.48,.045,oak);
                for(const i of [-1,1])for(const k of [-1,1]) box(w/2+i*.39,d-.51+k*.18,.01,.038,.038,.79,iron);
            }
        }
        if(apt){
            // The tall pale cabinet is immediately to the left in the doorway view.
            box(.493,.288,0,.925,.443,1.79,white);
            wall('ceiling',()=>{
                box(w/2,-.52,-.04,w,1.04,.043,'floor:#9e775a');
                box(w/2,-.141,.005,w-.447,.087,.013,'#9f4f42');
                box(.087,-.073,0,.18,.112,this.h,white);
                box(2.442,-.073,0,1.701,.112,this.h,white);
            });
            for(const x of [.265,.722]){
                box(x,.042,.041,.447,.041,1.705,'#f7f7f0');
                box(x<.49 ? .417:.566,.01,.83,.022,.029,.124,handle);
            }
            wall('front',()=>{
                box(.57,-.046,0,1.14,.087,this.h,white);
                box(w-.45,-.046,0,.9,.087,this.h,white);
                box(w*.54,-.051,2.23,w-2.04,.08,this.h-2.23,white);
                box(w*.54,-.051,0,w-2.04,.04,2.23,'wood:#b4a480');
                box(1.77,-.025,.023,1.115,.026,2.122,'#ded1b3');
                box(1.361,.02,.865,.178,.035,.035,iron);
                box(2.395,.391,0,.099,.807,this.h,white);
            });
        }
    }};
}

// The white bunk beds in photos 2–4 and the honey-coloured lofts in photo 1
// are separate scenes. Only two stacks can be seen in the former.
const bunks={
    title:'上下铺和储物柜',photo:1,w:3.22,d:5.48,h:2.84,upper:true,floorColor:'floor:#b58a61',
    eye:[2.035,-.562,1.536],aim:[.187,4.37,.521],fov:77,
    note:'左侧可见两组上下铺，右侧是白色高柜和灰色分格柜。图外的床位没有补画。',
    views:[
        {photo:2,eye:[1.05,2.72,1.4],aim:[2.98,2.765,1.36],fov:98},
        {photo:3,eye:[2.52,2.435,1.513],aim:[.1,2.611,1.669],fov:89}
    ],
    draw(kit) {
        const {w,d,h}=this;
        const {box,wall,rod}=kit;
        shell(kit,this,'blue',{width:2.75,curt:1.03,frame:'#383c3f',dark:true});
        wall('front',()=>{
            box(w/2,-.05,0,w,.092,h,'#f6f3ef');
            box(2.43,.012,0,.914,.055,2.156,'wood:#908064');
            box(2.088,.068,.996,.165,.067,.035,iron);
        });
        wall('left',()=>{
            for(const z of [2.16,2.64]) rod([.052,.07,z],[.052,d-.05,z],.013,'#9a9188');
            for(const y of [1.031,2.628]) rod([.052,y,.04],[.052,y,2.817],.015,steel);
        });
        wall('ceiling',()=>rod([.967,.03,h-.121],[.967,d-.218,h-.121],.016,'#9a9188'));
        for (const s of [.714,2.85]) {
            const {b,r}=sideKit.call(this,kit,'left',s,false);
            for(const u of [0,2.046]) for(const v of [.052,.963]){
                r([u,v,.006],[u,v,1.979],.022,white);
            }
            for (const z of [.376,1.605]) {
                const bunk=()=>{
                    for(const v of [.049,.97]) b(1.025,v,z,2.08,.047,.079,white);
                    for(let i=0;i<13;i++) b(1.025,.081+i*.071,z+.033,2.034,.065,.038,oak);
                    for(const u of [0,2.046]){
                        r([u,.052,z+.344],[u,.963,z+.344],.017,white);
                        for(let i=1;i<4;i++)r([u,.222*i,z+.044],[u,.222*i,z+.344],.01,white);
                    }
                    if(z>1){
                        r([.123,.97,z+.365],[1.521,.97,z+.365],.016,white);
                        for(const u of [.123,.81,1.521]) r([u,.97,z+.024],[u,.97,z+.365],.014,white);
                    }
                };
                if(z>1)wall('upper',bunk);else bunk();
            }
            for(const u of [1.571,1.936])r([u,.99,.413],[u,.99,1.956],.018,white);
            for(let i=0;i<6;i++) b(1.756,.99,.541+i*.242,.375,.046,.032,white);
        }
        wall('upper',()=>{
            for(const u of [2.86,4.88]) for(const x of [.052,.965]) {
                box(x,u,1.89,.021,.021,.74,iron);
                box(x,3.874,2.63,.024,2.06,.022,iron);
            }
            for(const y of [2.86,4.88])box(.5,y,2.63,.942,.025,.024,iron);
        });
        for(let i=0;i<4;i++) {
            const y=1.701+.548*i;
            box(w-.334,y,0,.641,.537,2.19,'#f7f7f4');
            box(w-.664,y+.169,.91,.026,.021,.25,handle);
        }
        for(const start of [.642,3.655])for(let i=0;i<2;i++) for(let j=0;j<3;j++) {
            const y=start+.20+i*.397;
            box(w-.27,y,j*.622,.514,.388,.613,'#969d9e');
            box(w-.534,y+.138,j*.622+.266,.029,.022,.124,iron);
        }
        wall('right',()=>{
            box(w-.132,4.02,2.246,.255,.904,.304,chalk);
            box(w-.266,4.02,2.277,.017,.748,.046,'#707674');
        });
        for(const [x,y,l,b] of [[1.82,d-.467,1.332,.474],[1.553,1.07,.641,1.238]]){
            box(x,y,.762,l,b,.04,white);
            for(const i of [-1,1])for(const j of [-1,1])box(x+i*(l/2-.05),y+j*(b/2-.05),0,.036,.036,.765,white);
        }
        for(const x of [1.53,2.088]) chair({b:(u,v,z,l,b,h,c)=>box(u,d-v,z,l,b,h,c),
            r:(a,t,r,c)=>rod([a[0],d-a[1],a[2]],[t[0],d-t[1],t[2]],r,c)},x,.913,'#5c3725');
        chair(sideKit.call(this,kit,'left',.27,false),1.51,1.38,'#67432a');
    }
};

const low={
    title:'落地床与书桌',photo:0,w:3.4,d:5.274,h:2.9,
    eye:[1.72,-1.17,1.357],aim:[1.857,4.46,.912],fov:41,floorColor:'floor:#8e6e53',
    note:'靠窗是两张带储物抽屉的落地床，近处可见书桌和立柜。只还原照片内的部分。',
    draw(kit) {
        const {w,d}=this;
        shell(kit,this,'amber',{width:2.8,sill:.16,curt:.844,dark:true,frame:'#343934'});
        kit.wall('left',()=>kit.box(.136,d-.934,2.29,.258,.91,.343,chalk));
        for(const side of ['left','right']) {
            const {b,r}=sideKit.call(this,kit,side,0,false);
            b(.687,.379,.744,1.32,.709,.047,oak);
            b(.695,.181,1.303,1.288,.326,.049,oak);
            b(.701,.18,1.909,1.293,.33,.045,oak);
            b(1.57,.423,0,.583,.78,2.116,oak);
            b(1.57,.827,.061,.571,.04,1.562,'wood:#e4bd8d');
            b(1.57,.827,1.641,.571,.04,.465,'wood:#e4bd8d');
            r([1.38,.864,.808],[1.38,.864,.966],.015,handle);
            chair({b,r},.686,.88,'#3a3331');
            b(2.92,.531,.081,2.066,1.002,.428,oak);
            for(const u of [2.389,3.421]){
                b(u,1.061,.125,.994,.03,.343,'wood:#e5be91');
                b(u,1.085,.339,.195,.016,.027,handle);
            }
            b(2.914,.543,.51,2.074,1.081,.053,'wood:#f1c797');
            b(3.949,.53,.46,.045,1.064,.499,oak);
            if(side==='left') {
                b(2.901,.552,.569,1.966,.986,.093,'#d1b5a7');
                b(2.901,.552,.665,1.971,.989,.039,'fabric:#94825e');
                b(3.657,.553,.713,.382,.746,.096,'fabric:#ede3cd');
            }else{
                for(let i=0;i<8;i++)b(2.04+i*.234,.077,.56,.202,.044,.91,oak);
                for(const z of [.682,1.046,1.36])b(2.919,.119,z,1.966,.041,.042,'wood:#896b4e');
            }
            b(4.438,.315,.756,.931,.544,.045,oak);
            for(let j=0;j<3;j++)b(4.42,.177,1.11+j*.27,.91,.315,.034,oak);
            b(4.87,.191,.751,.045,.359,1.092,oak);
        }
        kit.wall('back',()=>{
            kit.box(w/2,d-.094,.012,.75,.061,1.901,'#454544');
            kit.box(w/2,d-.139,.078,.672,.046,1.792,'#3c4545');
        });
    }
};

const corner={
    title:'转角双窗 · 上床下桌',photo:1,w:4.89,d:4.96,h:2.9,upper:true,
    floorColor:'floor:#d6b381',eye:[1.25,.508,1.414],aim:[3.519,4.50,.227],fov:75,
    note:'后墙与右墙各有一扇窗，白色床架配蓝色柜门。按角窗实拍摆放三组床桌，书桌近照用于参考家具细节。',
    views:[{photo:0,eye:[2.155,1.492,1.353],aim:[.15,1.712,1.008],fov:70}],
    draw(kit){
        const {box,wall,rod,oval}=kit,{w,d,h}=this;
        wall('left',()=>box(-.043,d/2,0,.084,d,h,'#efede8'));
        wall('front',()=>box(w/2,-.042,0,w,.084,h,'#eeeae5'));
        // Twin walls meet behind the wardrobe. Leave a solid pier between windows.
        function windowWall(side,start,end){
            const panel=(u,v,z,a,b,c,color)=>side
                ? box(w-v,u,z,b,a,c,color) : box(u,d-v,z,a,b,c,color);
            const mid=(start+end)/2, span=end-start;
            panel((side?d:w)/2,-.043,0,side?d:w,.084,h,'#e9e9e7');
            panel((side?d:w)/2,.015,0,side?d:w,.038,.079,'#73695e');
            panel(mid,.023,.85,span,.047,1.768,'#2a343f');
            for(let i=0;i<3;i++){
                const u=start+span*(i+.5)/3;
                panel(u,.052,.936,span/3-.057,.021,1.193,'#4b637b');
                panel(u,.052,2.19,span/3-.057,.021,.364,'light:#b3c7de');
                panel(u,.065,1.28,span/3-.057,.012,.242,'light:#aab7d0');
            }
            panel(mid,.069,.81,span+.09,.14,.057,'#918d87');
            panel(mid,.108,2.708,span+.29,.046,.037,white);
            for(const u of [start+.053,end-.053])
                curtain(kit,side?w-.14:u,side?u:d-.14,.334,.065,2.635,'#89b6ca',side);
        }
        wall('back',()=>windowWall(false,.28,w-2.21));
        wall('right',()=>windowWall(true,.56,d-.19));
        const left=sideKit.call(this,kit,'left',.661,false);
        loft(left,'blue',0);
        left.b(1.143,.458,.788,.06,.133,.019,white);
        left.b(1.35,.441,.788,.088,.089,.024,'#514135');
        const back={
            b:(u,v,z,a,b,c,color)=>box(w-.21-u,d-.162-v,z,a,b,c,color),
            r:([u,v,z],[i,j,k],radius,color)=>rod([w-.21-u,d-.162-v,z],[w-.21-i,d-.162-j,k],radius,color),
            wall
        };
        loft(back,'blue',1);
        const right=sideKit.call({w:w-.182},kit,'right',d-3.968,false);
        loft(right,'blue',2);
        right.b(1.133,.375,.899,.583,.041,.339,'#292f38');
        right.b(1.133,.375,.79,.084,.049,.116,'#383f47');
        right.b(1.133,.375,.79,.26,.16,.021,'#393d43');
        chair(back,3.28,.996,white,'#293139');
        back.b(3.28,1.229,.405,.382,.057,.427,'fabric:#272932');
        oval(w-1.239,d-2.206,0,.16,.16,.141,'#7dbc8f');
        oval(w-1.239,d-2.206,.141,.167,.167,.017,'#b9ded0');
        oval(w-1.239,d-2.206,.158,.146,.146,.005,'#4e9b78');
        for (const x of [1.92,2.268]) {
            oval(x,2.993,.001,.055,.126,.032,'#352f2d');
            oval(x,3.042,.033,.057,.078,.05,'#3f4349');
        }
        box(1.7,d-.41,0,.524,.445,.775,'#dedfdb');
    }
};

const wash={
    title:'独卫 · 洗漱区',photo:1,w:2.267,d:2.91,h:2.56,floor:'tile',
    eye:[1.046,-.247,1.534],aim:[1.202,2.655,.803],fov:81,
    note:'按实拍单独还原磨砂隔断、台盆和洗衣机。洗衣机为照片中的摆设，入住配置以现场为准。',
    draw({box,wall,rod,oval}) {
        const {w,d,h}=this;
        for(const x of [-.039,w+.039])wall(x<0?'left':'right',()=>box(x,d/2,0,.077,d,h,'marble:#dbdfdc'));
        wall('back',()=>{
            box(w/2,d+.034,0,w,.075,h,'tile:#d3d6d6');
            box(w/2,d-.032,.535,w-.033,.069,1.893,'#47505c');
            for(let i=0;i<11;i++)rod([.176+.19*i,d-.148,.56],[.176+.19*i,d-.148,1.092],.014,steel);
            for(const z of [.565,1.097])rod([0,d-.148,z],[w,d-.148,z],.024,steel);
        });
        box(.252,1.113,.223,.49,1.10,.566,oak);
        box(.261,1.113,.796,.515,1.124,.077,chalk);
        oval(.25,1.097,.874,.182,.327,.011,'#c5d3d7');
        box(.284,2.19,.028,.514,.592,.904,white);
        box(.284,2.19,.935,.456,.552,.03,'#454e57');
        oval(.284,2.19,.963,.182,.191,.011,'#263338');
        const mint='#b1d3ce';
        for(const x of [1.122,1.719,2.203])box(x,1.836,.036,.036,.053,2.138,steel);
        box(1.414,1.836,.103,.57,.032,2.041,mint);
        box(1.646,1.836,2.154,1.136,.057,.051,steel);
        box(1.646,1.836,.012,1.136,.057,.073,'#958d86');
        box(2.191,1.143,.036,.04,1.306,2.137,mint);
        box(2.152,.573,.978,.096,.025,.027,'#66747a');
        for(const z of [.32,1.83])box(1.137,1.789,z,.086,.041,.094,'#70777c');
        box(1.66,1.777,1.05,.038,.07,.038,steel);
        box(.24,.543,.331,.44,.023,.428,'wood:#d3ae7d');
        box(.18,.518,.504,.029,.02,.113,handle);
        wall('ceiling',()=>box(.428,2.12,h-.012,.31,.34,.016,'light:#fffef4'));
    }
};

export const rooms={
    'inside-a':[loftRoom('apt',{
        title:'四人间 · 上床下桌',photo:2,w:3.29,d:5.55,h:2.82,
        eye:[.914,-1.887,1.583],aim:[1.129,4.572,.165],fov:76,
        views:[{photo:0,eye:[1.974,5.064,1.422],aim:[1.877,.638,1.203],fov:47}],
        note:'沿走道布置白色床架与浅色柜体。可对照门口和窗边两个方向，双人间和三人间未展示。'
    }),wash],
    'inside-b':[loftRoom('maple',{
        title:'四人间 · 上床下桌',photo:0,w:3.96,d:5.579,h:3.02,
        eye:[2.03,-.99,1.493],aim:[1.268,5.527,.428],fov:65,
        floorColor:'floor:#c59665',
        note:'按照片摆放左右各两组床桌、浅木柜和蓝色窗帘。上下铺六人间不在这张照片里。'
    })],
    'inside-c':[loftRoom('amber',{
        title:'上床下桌',photo:0,w:3.194,d:5.176,h:2.934,
        eye:[1.606,-.31,1.514],aim:[1.47,4.77,.5],fov:77,
        note:'按实拍可见的三组床桌摆放，保留棕色窗帘、木椅和窗边小桌。'
    }),bunks],
    'outside-d':[low],
    'outside-e':[corner],
    'outside-f':shuangfeng,
    'outside-g':lingang
};
