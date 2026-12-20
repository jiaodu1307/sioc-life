// October game setup and March empty hall. Four pairs of net supports give
// the spacing. Draw in court metres, then scale the whole hall for the room
// renderer, whose light field and orbit distance are sized for a bedroom.
const scale=.30;
const width=35.6, depth=18, height=9.25;
const point=(x,y,z)=>[scale*x,scale*y,scale*z];

export const badminton={
    title:'羽毛球馆', photo:2,
    w:width*scale, d:depth*scale, h:height*scale,
    eye:point(31.43,.1,1.625), aim:point(26.44,8.77,1.755), fov:88,
    yaw:-.40, pitch:.79, floorColor:'floor:#d69c69', ceiling:'#14151d',
    note:'四片球场并排，球网按 10 月实拍摆放。尺寸为估算。',
    draw({box,rod,wall,tube}) {
        const b=(x,y,z,w,d,h,finish)=>box(...point(x,y,z),w*scale,d*scale,h*scale,finish);
        const r=(a,c,radius,finish)=>rod(point(...a),point(...c),radius*scale,finish,6);
        const ink='#272833', chalk='#fff6e3', red='#c52937', led='light:#ffefb8';
        const mid=depth/2;
        for(let i=0;i<4;i++) {
            const x=5.28+i*8.24;
            // Painted vinyl strips and the singles, doubles and service lines.
            wall('surface',()=>{
                for(let k=0;k<4;k++)b(x+(k-1.5)*1.8,mid,0,1.8,14.48,.015,k%2?'#597fab':'#5e86b0');
                for(const offset of [-3.05,-2.59,2.59,3.05]) {
                    b(x+offset,mid,.015,.064,13.46,.008,chalk);
                }
                for(const sign of [-1,1]) {
                    for(const y of [1.98,5.94,6.7])b(x,mid+y*sign,.015,6.1,.064,.009,chalk);
                    b(x,mid+4.34*sign,.015,.054,4.72,.008,chalk);
                }
            });
            for(const sign of [-1,1]) {
                const post=x+3.07*sign, base=post+.38*sign;
                b(post+.23*sign,mid,.017,.59,.085,.052,red);
                b(post,mid,.054,.055,.055,1.51,red);
                b(post,mid,1.545,.071,.074,.035,'#70182c');
                b(base,mid,.02,.49,.26,.067,'#6e2230');
                tube(point(base-.2,mid,.08),point(base+.2,mid,.08),
                    point(0,.14,0),point(0,0,.099),red,10);
                b(post,mid,.93,.061,.061,.047,'#f8dfbd');
            }
            // Fine, open mesh suspended between the red weighted posts.
            for(let n=1;n<39;n++)b(x-3.07+n*6.14/39,mid,.77,.011,.011,.75,'#484652');
            for(let n=0;n<6;n++)b(x,mid,.77+n*.126,6.14,.012,.012,'#504a55');
            for(const sign of [-1,1])r([x,mid,1.51],[x+3.07*sign,mid,1.55],.033,chalk);
        }

        // Both window walls have a tall ground-level row and a clerestory.
        // The panes hint at the courtyard colours without modelling other blocks.
        function windows(end) {
            const span=end?depth:width;
            const panel=(x,y,z,w,d,h,colour)=>end?b(y,x,z,d,w,h,colour):b(x,depth-y,z,w,d,h,colour);
            const m=span/2;
            panel(m,-.112,0,span,.224,5.77,'wood:#a35f44');
            panel(m,-.112,5.77,span,.224,height-5.77,'#363743');
            panel(m,.07,4.93,span,.16,.84,'wood:#935335');
            panel(m,.037,0,span,.078,.092,'#59372e');
            const panes=end?[2.84,7.22,11.6,16.08]:[3.05,7.48,11.89,16.3,20.71,25.12,29.53,33.94];
            for(const [index,x] of panes.entries()) {
                const door=end && index===3;
                const brick=end?index>1:index>3;
                const w=1.74;
                for(const [z,h] of [[0,4.90],[5.77,2.82]]){
                    panel(x,.023,z,w+.11,.067,h+.05,ink);
                    const tone=brick?(z?'#f2b6b6':'#f69e84'):(z?'#e1f3fa':'#c7d5e0');
                    panel(x,.062,z+.052,w,.021,h-.075,'light:'+tone);
                }
                // Thin bands of hazy greenery and masonry behind the transoms.
                panel(x,.076,.05,w,.019,.78,'light:#aaba85');
                panel(x,.082,.15,w,.016,.23,'light:#879e68');
                panel(x,.079,.87,w,.014,.08,'light:#d8e4cc');
                for(const z of [index===7?4.14:3.09,6.51]){
                    panel(x,.076,z,w,.016,.59,brick?'light:#c88b7f':'light:#b5d3e5');
                    const column=x+(index%3-1)*.46;
                    panel(column,.087,z,.72,.015,.56,'light:#a4bdcf');
                    panel(column,.098,z,.045,.014,.56,'#798b96');
                }
                if(!end && index%3!==0) {
                    const side=index%2?1:-1;
                    const branch=(u,z)=>[x+side*u,depth-.103,z];
                    r(branch(.38,.36),branch(.04,1.5),.03,'#71604c');
                    r(branch(.04,1.5),branch(-.65,3.4),.018,'#816858');
                    r(branch(.04,1.5),branch(.58,2.38),.016,'#927962');
                }
                for(const z of [1.52,3.02,6.76,7.84])panel(x,.11,z,w,.049,.074,ink);
                if(door) {
                    panel(x,.125,0,.098,.09,2.34,ink);
                    panel(x,.125,2.34,w,.08,.13,ink);
                    panel(x,.172,2.37,.44,.04,.12,'light:#68d29c');
                }
            }
        }
        wall('left',()=>windows(true));
        wall('back',()=>{
            windows(false);
            for(const x of [1.78,10.76,19.74,28.72]){
                b(x,depth-.18,0,.82,.39,5.83,'wood:#925541');
                b(x,depth-.18,5.83,.82,.39,height-5.83,ink);
                b(x,depth-.39,0,.116,.056,6.14,led);
                for(const s of [-1,1])r([x,depth-.42,6.13],[x+s*1.6,depth-.42,8.73],.063,led);
                b(x-.29,depth-.404,.42,.31,.053,.13,'light:#5abd8b');
            }
        });
        // Low timber seats with a central cubby sit between each pair of windows.
        for(const x of [5.26,14.1,22.9,31.72]){
            b(x,depth-.47,.017,2.58,.54,.35,'wood:#996334');
            b(x,depth-.47,.367,2.67,.59,.07,'wood:#e5b77c');
            b(x,depth-.46,.436,.62,.56,.27,'wood:#b88153');
            b(x,depth-.75,.443,.55,.02,.21,'#6c492f');
        }
        for(const side of ['front','right'])wall(side,()=>{
            const right=side==='right', half=(right?depth:width)/2;
            const panel=(x,y,z,w,d,h,c)=>right?b(width-y,x,z,d,w,h,c):b(x,y,z,w,d,h,c);
            panel(half,-.103,0,2*half,.206,height,'#d0cbc2');
            panel(half,.026,0,2*half,.057,.112,'#605956');
            panel(half,.034,height-.49,2*half,.072,.49,ink);
            panel(2*half-1.94,.046,.27,1.35,.084,1.64,'#eceae4');
            for(let i=0;i<15;i++)panel(2*half-1.94,.09,.37+.10*i,1.17,.015,.061,'#8d8b89');
        });
        wall('ceiling',()=>{
            for(let j=0;j<9;j++){
                const y=1+2*j;
                b(width/2,y,8.93,width,.101,.242,'#2a2d37');
                b(width/2,y,8.91,width,.115,.025,'#60636b');
            }
            for(let i=0;i<16;i++){
                const x=.18+2.205*i;
                b(x,mid,8.73,.165,depth,.196,'#171923');
                b(x,mid,8.712,.205,depth,.022,'#41434b');
                for(let j=0;j<6;j++) {
                    const y=1.5+3*j;
                    b(x,y,8.673,.179,.42,.042,'#86775f');
                    for(let n=-1;n<=1;n++)b(x,y+.12*n,8.656,.132,.071,.021,'light:#fff6da');
                }
            }
        });
    }
};
