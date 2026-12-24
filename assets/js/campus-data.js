// Block tuples: [id, x, y, width, depth, visual storeys, facade].
// Height and footprint dimensions are illustration parameters, not survey data.
// A repeated id describes wings of the same building.
const notice = 'https://sioc.cas.cn/news/tzgg/202607/t20260702_8237169.html';
const construction = 'https://www.10100.com/article/65241543';
const visit = 'https://sioc.cas.cn/news/zhxw/202609/t20260903_8278419.html';
const gateInfo = 'https://sioc.cas.cn/yjsb/zsgz/sszs/202603/t20260313_8159138.html';
const lawn = 'https://sioc.cas.cn/news/zhxw/202606/t20260622_8231833.html';
const court = 'https://sioc.cas.cn/news/tzgg/202407/t20240709_7214696.html';
const photo = (id, date='0306') => '../assets/images/lingang/IMG_2026' + date + '_' + id + '.jpg';
const outdoorPhoto = photo('111129','1010');
const entrancePhoto = photo('113428','1022');
const diningPhoto = photo('121416','1130');

const apartments='https://sioc.cas.cn/yjsb/tg/xsbg/202112/t20211213_6297683.html';
const westWing='https://www.openstreetmap.org/way/372649208';
const northNeighbour='https://sthj.sh.gov.cn/cmsres/34/348ded62ab3d4bedb129b6060f37471e/005407980934a22c31554fd1fd72646f.pdf#page=20';

export const sites = {
    lingang: {
        name:'临港园区', address:'奉贤区平峰路 90 号', gate:0, size:[302,330],
        yaw:.32, pitch:.92,
        // Only draw the four plan footprints when looking up one of them.
        planOnly:[22,23,24,25],
        summary:'浅灰楼体仅示意楼位。选 22–25 号楼查看 3 月图示。',
        intro:'南门进园左侧依次是 1 号楼教学楼、2 号楼食堂和 3 号楼宿舍。',
        note:'楼号取自 2026 年 3 月导览牌。西北侧球场、草地和凉棚参照 10 月实拍，2–4 号楼外观参照秋冬照片。楼层用途和开放时间据 12 月同学反馈，以现场通知为准。道路、层数及室内布局均为示意。',
        sources:[['3 月导览牌',photo('120916')],['入口与旗台',entrancePhoto],['2 号楼与宿舍',diningPhoto],['4 号楼与球场',outdoorPhoto],['上海有机所 · 园区介绍',visit],['上海有机所 · 食堂楼层',notice],['建设方 · 一期实景',construction]],
        roads:[['江山路',0,-157],['正旭路',-143,0],['正博路',143,0],['平峰路',0,157]],
        blocks:[
            [1,-96,108,40,60,6,'brick'],[1,-56,122,40,32,5,'brick'],
            [2,-83,45,64,34,3,'hall'],[2,-94,25,42,7,3,'brick'],
            [3,-83,-3,59,15,12,'red'],[4,-100,-56,35,16,13,'red'],
            [5,87,119,80,26,9,'brick'],
            [6,60,-114,15,11,1,'muted'],[7,60,-134,15,10,1,'muted'],
            [8,86,-124,13,27,2,'muted'],[9,121,-122,20,30,2,'muted'],
            [10,-27,-121,17,30,2,'muted'],
            [11,5,62,81,35,6,'muted'],[11,-28,84,15,9,3,'muted'],[11,38,84,15,9,3,'muted'],
            [12,-18,-66,30,48,6,'muted'],[12,-24,-39,18,6,6,'muted'],
            [13,33,-66,30,48,6,'muted'],[13,39,-39,18,6,6,'muted'],
            [14,94,79,66,18,4,'muted'],[15,120,-17,16,16,2,'muted'],
            [16,80,44,37,13,3,'muted'],[17,121,27,18,54,4,'muted'],
            [18,121,-61,16,50,4,'muted'],[19,81,-80,35,16,3,'muted'],
            [20,81,-46,35,16,3,'muted'],[21,81,11,36,19,3,'muted'],
            [22,-63,-56,24,15,3,'muted'],[23,-103,-98,26,14,3,'muted'],
            [24,-66,-97,26,14,3,'muted'],[25,-93,-132,45,16,2,'muted']
        ],
        walks:[[6,112,19,77],[7,-14,18,116],[-43,-40,9,212],[54,-11,7,208],
            [16,98,232,9],[-81,70,92,7],[-83,11,86,6],[-82,-81,88,8],
            [-81,-25,90,8],[0,-99,263,7],[1,2,78,5],[6,37,82,7],[97,61,75,6],
            [101,-25,6,152],[4,-137,44,5],[33,-121,6,40],[-124,1,6,285]],
        lawns:[[-18,2,26,51],[32,2,26,51],[-80,-37,67,8],[7,-120,41,27],
            [31,121,17,34],[-12,120,16,36],[82,-14,28,27]],
        trees:[[-133,-135,0,12,24],[135,-135,0,12,24],[-113,145,10,0,9],[22,145,10,0,11],
            [-39,-89,0,13,15],[52,-90,0,13,14],[-110,14,11,0,6],[-105,76,10,0,6],
            [61,100,10,0,7],[-6,-25,0,9,7],[19,-25,0,9,7],[-113,-34,10,0,7],
            [69,29,10,0,4],[-111,-133,9,0,6],[-10,-112,10,0,6]],
        paths:[[-31,30,29,-56],[18,30,26,-56]],
        places:{
            90:{title:'平峰路入口',short:'平峰路入口',name:'南侧大门',aliases:['南门','大门','平峰路大门'],point:[0,149,4],focus:[.22,.63,3.6],text:'南门在平峰路 90 号，江山路正博路公交站在园区北侧。访客按接待通知入园。',links:[['交通与换乘','transportation.html#lingang'],['门禁与取件','lingang.html#services'],['入口实拍',entrancePhoto],['所方地址',notice]]},
            92:{title:'临港室外球场',short:'室外球场',name:'篮球场与足球场',aliases:['篮球场','足球场','运动场','室外运动场','草坪','凉棚'],point:[-59,-112,1],focus:[.09,1.3,3.45],text:'4 号楼旁草地以北，蓝色为篮球场，绿色为足球场。预约看现场通知。',links:[['球场实拍',outdoorPhoto],['临港运动指南','lingang.html#sports'],['对照 3 月导览牌',photo('120916')]]},
            1:{name:'教学楼',short:'教学楼',roof:[-83,125,28],aliases:['公共技术支撑平台','公共平台','教室','阶梯教室','自习室','报告厅','研讨室','休息区'],
                indoor:{group:'study',title:'教室',guide:'lingang.html#study',photos:[
                    {photo:0,label:'阶梯教室 02',floor:'一层 · 西侧',url:'../assets/images/lingang/dec-lecture-02.jpg'},
                    {photo:1,label:'北侧休息区',floor:'一层 · 北侧',url:'../assets/images/lingang/dec-study-lounge.jpg'}
                ]},
                text:'西侧是教室，东侧是实验区。一层北侧可自习，五层自习室和研讨室开放到 23:30。',links:[['上课与自习','lingang.html#study'],['报告厅实拍',photo('121110')],['建设方介绍',construction]]},
            2:{name:'综合服务中心',short:'食堂 · 球馆',
                indoor:{group:'activities',title:'场馆',guide:'lingang.html#sports',photos:[
                    {photo:0,label:'乒乓球馆',floor:'一层',url:photo('114304','1010')},
                    {photo:2,label:'羽毛球馆',floor:'一层',url:photo('114315','1010')},
                    {photo:1,label:'镜面活动室',floor:'二层 · 舞蹈室',url:photo('123003')},
                    {photo:3,label:'台球馆',floor:'地下一层 · 从 2、3 号楼间下楼',url:'../assets/images/lingang/dec-billiards.jpg',guide:'lingang.html#billiards'}
                ]},
                aliases:['食堂','羽毛球馆','乒乓球馆','健身房','舞蹈房','舞蹈室','医务室','台球馆','KTV'],focus:[.54,.86,3.45],text:'一层有食堂、羽毛球馆和乒乓球馆，二层有健身房、舞蹈室和医务室。台球馆和 KTV 在地下一层。',links:[['开餐时间','lingang.html#food'],['运动场馆','lingang.html#sports'],['楼层牌',photo('114146','1010')],['楼外实拍',diningPhoto]]},
            3:{name:'宿舍楼',short:'宿舍',room:'outside-g',aliases:['学生宿舍','住宿','公寓','研究生宿舍','寝室','宿管'],focus:[.35,.63,3.5],text:'食堂北侧带阳台的红楼，一层有宿管和休息区。硕博住双人间，入住以分配通知为准。',links:[['楼层安排与实拍','accommodation.html#outside-g'],['宿舍上网','lingang.html#network'],['楼外实拍',diningPhoto]]},
            4:{name:'宿舍楼 · 暂未使用',short:'4 号楼',aliases:['宿舍','宿舍楼'],focus:[.51,.96,3.5],text:'室外球场旁，红框灰窗。据 2026 年 12 月同学反馈，目前住在 3 号楼。',links:[['4 号楼实拍',outdoorPhoto],['3 号楼住宿指南','accommodation.html#outside-g'],['室外运动','lingang.html#sports']]},
            5:{name:'实验楼',short:'实验楼',roof:[110,119,40],aliases:['关键技术攻关平台','科研楼','基础实验室','实验课'],text:'园区东南角。据 2026 年 12 月同学反馈，目前使用一、二层和九层。基础实验室在九层，工位和柜子在实验室外。',links:[['建设方介绍',construction],['查看导览牌',photo('120916')]]},
            11:{name:'平峰路一侧的中轴位置',short:'中轴',secondary:true,text:'在 12、13 号楼南侧。仅标示导览牌上的位置，建设情况待核实。',links:[['查看导览牌',photo('120916')]]}
        }
    },
    fenglin: {
        name:'枫林园区', address:'徐汇区零陵路 345 号', gate:10, size:[230,216],
        // Local x follows Lingling Road towards Fenglin Road. True north is
        // clockwise from the top of this street-aligned plan.
        north:22*Math.PI/180, yaw:.27, pitch:1.05, cornerLot:true,
        summary:'灰楼仅供参照。4 号楼位置为推测，请向宿管确认。',
        intro:'零陵路进门左侧是 7 号楼食堂，右侧是君谋楼。',
        note:'外形参照所方历年照片，楼间距离和高度为示意。卫星图可见球场西侧长楼，未见楼号。北侧弧形楼在园外。俯视图上北下南。',
        sources:[
            ['所方 · 公寓分类',apartments],['西侧长楼轮廓',westWing],['北邻同号楼 · 第 20 页',northNeighbour],
            ['Google 地图 · 卫星图','https://www.google.com/maps/@31.19445,121.45175,18z/data=!3m1!1e3'],
            ['高德 · 零陵路入口','https://ditu.amap.com/place/B00155LAEO'],
            ['© OpenStreetMap 贡献者','https://www.openstreetmap.org/copyright'],
            ['街区地图','https://www.openstreetmap.org/#map=18/31.19445/121.45175'],
            ['中科院会议手册 · 第 46 页','https://academics.casad.cas.cn/xshd/kxyjsqylt/2021/d124c/202111/P020240606353716794095.pdf#page=46'],
            ['所方航拍','https://sioc.cas.cn/about/yq/202306/W020230606415667193582.jpg'],
            ['大门实景','https://sioc.cas.cn/about/yq/202306/W020230606414567389486.jpg'],
            ['君谋楼外草坪',lawn],['所方 · 篮球场',court],
            ['草坪实景','https://sioc.cas.cn/about/yq/202306/W020230606414982737149.jpg'],
            ['邻近园区位置图','https://cemps.cas.cn/local/201812/W020181221641388833023.png'],
            ['到达指引',gateInfo]
        ],
        roads:[['零陵路',-50,102],['枫林路',108,-42]],
        blocks:[
            [1,-34,-76,55,23,9,'glass'],
            [2,73,50,38,28,15,'blue'],[2,73,74,38,20,2,'stone'],
            [3,53,-15,66,17,6,'cream'],
            // Physical footprint only. The west wing's number is still unverified.
            [4,-75,21,14,51,3,'muted'],
            [5,-26,-16,43,18,7,'rose'],
            [6,86,19,23,13,3,'stone'],
            [7,-24,66,48,22,9,'glass'],[7,-24,81,48,8,2,'stone'],
            [8,-93,71,33,28,15,'sand']
        ],
        // Neutral neighbours and low-rise silhouettes are not numbered POIs.
        context:[[0,43,-43,36,12,2,'muted'],[0,-42,-96,23,8,2,'muted'],[0,-64,-101,17,8,2,'muted']],
        court:[-41,26,true],
        walks:[[10,-1,9,183],[18,1,153,7],[-29,-49,77,7],[-61,-19,7,141],
            [56,-30,87,6],[99,18,5,92],[34,81,47,8],[50,42,7,79],[-26,49,70,7],
            [-58,70,8,41],[-22,88,153,5],[73,30,46,6],[-3,-69,7,41],[-66,51,26,5]],
        lawns:[[31,40,30,69],[-14,24,31,40],[-24,-37,46,12],[62,16,18,15]],
        trees:[[-72,-92,0,8,6],[-54,-58,8,0,7],[-49,-42,8,0,6],
            [-49,-2,8,0,6],[-54,7,0,7,6],[-27,8,7,0,5],[-27,43,7,0,5],[2,14,0,7,5],
            [17,6,0,10,6],[22,-2,8,0,10],[93,-19,0,8,3],[98,38,0,8,7],
            [17,88,8,0,10],[-105,89,8,0,7],[-46,91,8,0,6],[-107,50,8,0,4],
            [21,-55,9,0,9],[15,-97,0,9,4],[92,-96,0,8,5],[-66,5,0,9,5]],
        paths:[],
        places:{
            90:{title:'零陵路入口',short:'345 号门',name:'正门',aliases:['大门','零陵路大门'],point:[10,92,3],focus:[-.12,.43,3.6],text:'零陵路 345 号，近东安路地铁站 1 号口。',links:[['交通与换乘','transportation.html#fenglin'],['大门实景','https://sioc.cas.cn/about/yq/202306/W020230606414567389486.jpg']]},
            91:{title:'君谋楼外草坪',short:'草坪',name:'大草坪',point:[31,42,3],focus:[0,.43,3.6],text:'进门后在主路右侧，君谋楼前。花坛按建所 70 周年照片复原，布置会变动。',links:[['草坪活动',lawn],['所方实景','https://sioc.cas.cn/about/yq/202306/W020230606414982737149.jpg']]},
            92:{title:'篮球场',short:'篮球场',name:'室外球场',point:[-41,26,1],focus:[-.16,1.32,3.6],text:'主路西侧，7 号楼和 5 号楼之间。开放时间见现场通知。',links:[['运动场地','entertainment.html#fenglin'],['球赛实景','https://sioc.cas.cn/news/zhxw/202411/t20241120_7443501.html'],['所方公告',court]]},
            1:{name:'科研楼',short:'1 号楼',focus:[.29,.64,3.1],text:'从零陵路进门沿主路走，在 5 号楼后。地上九层，含设备层。',links:[['所方建筑介绍','https://www.sioc.ac.cn/news/tzgg/202312/t20231205_6940191.html'],['园区风貌','https://sioc.cas.cn/about/yq/']]},
            2:{name:'君谋楼',short:'君谋楼',roof:[74,75,10],focus:[-.86,.48,2.16],text:'进门右侧，近枫林路口。主楼十五层，裙房两层。一楼报告厅，二楼多功能厅。',links:[['落成与命名','https://sioc.cas.cn/xwzx/tpxw/201111/t20111128_3402998.html'],['近期学术报告','https://sioc.cas.cn/news/xsbg/index.html'],['枫林论坛','https://sioc.cas.cn/yjsb/xywh/zxhd/202604/t20260424_8190947.html']]},
            3:{name:'科研楼',short:'3 号楼',roof:[41,-15,29],focus:[-.53,.87,3.15],text:'主路右侧草坪后的六层长楼，正对 5 号楼。',links:[['所方楼宇资料','https://sioc.cas.cn/shkjl/tzgg/202303/t20230314_6697410.html'],['从君谋楼看过去','https://sioc.cas.cn/about/yq/202306/W020230606415346757594.jpg']]},
            4:{name:'宿舍 · 楼位推测',room:'inside-b',short:'4 号楼 · 推测',candidate:'西侧长楼',roof:[-75,-1,13],focus:[1.42,.69,3.5],
                text:'篮球场西侧、所公寓北侧的长楼可能是 4 号楼。所方将两处公寓分开列出，地图未能确认楼号。入住请向宿管核实。',
                links:[['公寓分类',apartments],['所方楼宇清单','https://sioc.cas.cn/news/tzgg/202211/t20221121_6771864.html'],['长楼轮廓',westWing]]},
            5:{name:'长恭厅与文献服务',short:'长恭厅',focus:[.26,.76,3.45],aliases:['寿樑厅','寿梁厅','鸣龙厅','文献传递服务点','图书馆','文献服务'],text:'左侧篮球场后。长恭厅、寿樑厅、鸣龙厅在一楼，文献传递服务点在二楼 204。',links:[['长恭厅','https://sioc.cas.cn/news/xsbg/202612/t20261201_8318279.html'],['寿樑厅','https://sioc.cas.cn/news/tzgg/202610/t20261030_8300530.html'],['鸣龙厅','https://sioc.cas.cn/news/tzgg/202506/t20250611_7801804.html'],['图书馆与服务时间','fenglin.html#library'],['文献检索与传递','../study/resources.html#library']]},
            6:{name:'宿舍',aliases:['六号楼宿舍'],room:'inside-c',short:'6 号楼',roof:[93,14,14],focus:[-1.48,.46,3.6],text:'靠枫林路，在 3 号楼与君谋楼之间。',links:[['所方实景 · 楼号','https://sioc.cas.cn/about/yq/202306/W020230606416020117665.jpg'],['查看宿舍详情','accommodation.html#inside-c']]},
            7:{name:'食堂与所史展厅',short:'食堂',roof:[-21,71,39],aliases:['咖啡吧','所史馆','所史展厅','科学家精神教育基地'],focus:[.76,.55,3.1],text:'进门左侧，一楼有科学家精神教育基地。往届记录为二楼自选餐、三楼面食。',links:[['一楼展厅实景','https://shb.cas.cn/hqdj/djzt/kxjjsjyjd/202603/t20260330_8179213.html'],['枫林吃饭指南','food.html?campus=fenglin'],['三楼面食实拍','../assets/images/food/所食堂三楼面.jpg'],['建设时期照片','https://sioc.cas.cn/news/zhxw/201607/t20160701_6769522.html']]},
            8:{name:'所公寓',room:'inside-a',short:'所公寓',title:'所公寓',roof:[-94,72,64],focus:[.57,.56,2.35],text:'园区西南角，紧邻 7 号楼，共十五层。往届使用零陵路 357 号，寄件前请核对。',links:[['所方位置说明','https://www.sioc.ac.cn/news/tzgg/202209/t20220902_6771816.html'],['公寓房型和设施','accommodation.html#inside-a']]}
        }
    }
};
