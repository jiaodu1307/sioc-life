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

export const sites = {
    lingang: {
        name:'临港园区', address:'奉贤区平峰路 90 号', gate:0, size:[302,330],
        yaw:.32, pitch:.92,
        // Only draw the four plan footprints when looking up one of them.
        planOnly:[22,23,24,25],
        summary:'浅灰楼体仅表示导览牌上的位置。西北侧按 10 月球场实拍绘制，选 22–25 号楼可对照 3 月导览牌。',
        intro:'从平峰路入口进来，左边依次是 1 号楼、2 号楼食堂和 3 号楼宿舍。找室外球场，往 4 号楼方向看。',
        note:'25 个楼号取自 2026 年 3 月导览牌。西北侧球场、草地和凉棚按 10 月实拍示意，2、3、4 号楼外观参照秋冬照片。道路、层数与距离均有简化，入住情况更新至 2026 年 12 月。',
        sources:[['3 月导览牌',photo('120916')],['入口与旗台',entrancePhoto],['2 号楼与宿舍',diningPhoto],['4 号楼与球场',outdoorPhoto],['上海有机所 · 园区介绍',visit],['上海有机所 · 食堂楼层',notice],['建设方 · 一期实景',construction]],
        roads:[['江山路',0,-157],['正旭路',-143,0],['正博路',143,0],['平峰路',0,157]],
        blocks:[
            [1,-96,108,40,60,6,'brick'],[1,-56,122,40,32,5,'brick'],
            [2,-83,45,64,34,3,'hall'],[2,-94,25,42,7,3,'brick'],
            [3,-83,-3,59,15,12,'red'],[4,-100,-56,35,16,13,'red'],
            [5,87,119,80,26,7,'brick'],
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
            90:{title:'平峰路入口',short:'平峰路入口',name:'南侧大门',aliases:['南门','大门','平峰路大门'],point:[0,149,4],focus:[.22,.63,3.6],text:'来所请定位奉贤区平峰路 90 号。江山路正博路公交站在园区北侧，图示入口仅供参考，访客请以接待通知为准。',links:[['交通与换乘','transportation.html#lingang'],['入口实拍',entrancePhoto],['所方地址',notice]]},
            92:{title:'临港室外球场',short:'室外球场',name:'篮球场与足球场',aliases:['篮球场','足球场','运动场','室外运动场','草坪','凉棚'],point:[-59,-112,1],focus:[.09,1.3,3.45],text:'4 号楼旁有一片草地，往北能看到蓝色篮球场和绿色足球场。这里按 2026 年 10 月实拍示意，使用时间与预约方式请查看现场通知。',links:[['球场实拍',outdoorPhoto],['临港运动指南','lingang.html#sports'],['对照 3 月导览牌',photo('120916')]]},
            1:{name:'公共技术支撑平台',short:'公共平台',text:'平峰路一侧的 L 形楼体，在 2 号楼以南。建设方介绍了楼内的阅读空间，参观和使用请先向接待人确认。',links:[['建设方介绍',construction],['园区入口实拍',photo('115311')]]},
            2:{name:'综合服务中心',short:'食堂 · 球馆',aliases:['食堂','羽毛球馆','乒乓球馆','健身房','舞蹈房','医务室'],focus:[.54,.86,3.45],text:'认准橙色楼角的 2 字。吃饭先到一楼，同层还有羽毛球馆、乒乓球馆。楼层牌将健身房、舞蹈房和医务室标在二楼，开放安排以现场为准。',links:[['开餐时间','lingang.html#food'],['运动场馆','lingang.html#sports'],['楼层牌',photo('114146','1010')],['楼外实拍',diningPhoto]]},
            3:{name:'宿舍楼',short:'宿舍',aliases:['学生宿舍','住宿','公寓','研究生宿舍','寝室'],focus:[.35,.63,3.5],text:'食堂北侧这栋带成排阳台的红色高楼是当前住宿楼。2026 年 12 月的楼层安排可在住宿页查看，个人入住以分配通知为准。',links:[['宿舍家具 3D','accommodation.html?room=outside-g&photo=5&view=photo'],['楼层安排与实拍','accommodation.html#outside-g'],['楼外实拍',diningPhoto]]},
            4:{name:'宿舍楼 · 开放待确认',short:'4 号楼',aliases:['宿舍','宿舍楼'],focus:[.51,.96,3.5],text:'靠近室外球场，灰色窗格外有红色竖框。截至 2026 年 12 月，尚未确认 4 号楼开放入住。当前住宿楼是 3 号楼，请按分配通知报到。',links:[['4 号楼实拍',outdoorPhoto],['3 号楼住宿指南','accommodation.html#outside-g'],['室外运动','lingang.html#sports']]},
            5:{name:'关键技术攻关平台',short:'科研楼',text:'在导览牌东南角，靠近平峰路和正博路。园区里不止一栋科研楼，约见前请核对楼号。',links:[['建设方介绍',construction],['查看导览牌',photo('120916')]]},
            11:{name:'平峰路一侧的中轴位置',short:'中轴',text:'导览牌将 11 号标在平峰路一侧的中轴线上，12、13 号在它北面。此处只表示图示位置，现场建设状态请另行确认。',links:[['查看导览牌',photo('120916')]]}
        }
    },
    fenglin: {
        name:'枫林园区', address:'徐汇区零陵路 345 号', gate:10, size:[230,216],
        // Local x follows Lingling Road towards Fenglin Road. True north is
        // clockwise from the top of this street-aligned plan.
        north:22*Math.PI/180, pitch:.96, cornerLot:true,
        summary:'灰色楼体仅作参照，东北侧弧形楼在相邻地块。4 号宿舍楼位置待核实，暂不标点。楼高、外观和道路均为示意。',
        intro:'从零陵路 345 号进门，右边是君谋楼，左边是 7 号楼食堂。沿主路往里走，左侧经过篮球场和 5 号楼，右侧是君谋楼外草坪和 3 号楼。',
        note:'以零陵路和枫林路为参照，对照卫星影像、中科院会议手册和所方照片。所方早期航拍未显示现有的 7 号楼。点「俯视」可切到上北下南的视角。Google 地图的文字可能偏离实景，建议关闭标签对照。',
        sources:[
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
        roads:[['零陵路',-51,101],['枫林路',108,-45]],
        blocks:[
            [1,-28,-80,55,25,9,'glass'],
            [2,73,47,36,28,15,'blue'],[2,73,71,36,20,2,'stone'],
            [3,55,-14,68,17,6,'cream'],
            [5,-26,-14,44,18,7,'rose'],
            [6,91,16,23,12,3,'stone'],
            [7,-22,68,46,22,9,'glass'],[7,-22,82,46,6,2,'stone'],
            [8,-83,70,32,26,15,'sand']
        ],
        // Context is deliberately excluded from the building picker.
        context:[[0,-70,18,12,49,3,'muted'],[0,54,-41,34,11,2,'muted']],
        court:[-41,27,true],
        walks:[[10,-2,9,183],[21,1,156,7],[-24,-50,72,7],[-55,-48,7,105],
            [55,-29,89,6],[97,8,7,72],[32,81,48,8],[50,43,6,76],[-21,49,64,7],
            [-55,42,7,90],[-27,88,150,5],[67,28,34,5],[9,-66,9,28]],
        lawns:[[31,40,30,69],[-15,24,33,40],[-24,-37,47,14],[35,15,15,12]],
        trees:[[-52,-100,8,0,7],[-56,-93,0,9,7],[-44,-55,8,0,6],[-48,-42,8,0,6],
            [-46,-2,8,0,6],[-53,8,0,7,6],[-29,9,7,0,5],[-29,43,7,0,5],[2,14,0,7,5],
            [17,6,0,10,6],[22,-2,8,0,10],[98,-16,0,8,3],[98,34,0,7,8],
            [17,88,8,0,11],[-102,89,8,0,8],[-47,90,8,0,6],[-104,48,0,8,5],
            [21,-57,9,0,9],[18,-94,0,8,4],[92,-96,0,8,5]],
        paths:[],
        places:{
            90:{title:'零陵路入口',short:'345 号门',name:'正门',aliases:['大门','零陵路大门'],point:[10,92,3],text:'零陵路 345 号，靠近东安路地铁站 1 号口。面对大门，左侧是 7 号楼食堂，右侧是君谋楼。',links:[['交通与换乘','transportation.html#fenglin'],['大门实景','https://sioc.cas.cn/about/yq/202306/W020230606414567389486.jpg']]},
            91:{title:'君谋楼外草坪',short:'草坪',name:'大草坪',point:[31,42,1],text:'从零陵路大门进来，主路右侧、君谋楼前的草坪。所方曾在这里举办毕业歌会。',links:[['草坪活动',lawn],['所方实景','https://sioc.cas.cn/about/yq/202306/W020230606414982737149.jpg']]},
            92:{title:'篮球场',short:'篮球场',name:'室外球场',point:[-41,27,1],text:'在主路西侧、7 号楼与 5 号楼之间。场地开放安排以现场通知为准。',links:[['运动场地','entertainment.html#fenglin'],['所方公告',court]]},
            1:{name:'科研楼',short:'1 号楼',text:'从零陵路进门沿主路向里，位于 5 号楼后方。所方资料记载地上九层，含设备层。',links:[['所方建筑介绍','https://www.sioc.ac.cn/news/tzgg/202312/t20231205_6940191.html'],['园区风貌','https://sioc.cas.cn/about/yq/']]},
            2:{name:'君谋楼',short:'君谋楼',text:'零陵路大门右侧，靠近枫林路口。主楼十五层，裙房两层。一楼有报告厅，二楼有多功能厅。',links:[['落成与命名','https://sioc.cas.cn/xwzx/tpxw/201111/t20111128_3402998.html'],['近期学术活动','https://sioc.cas.cn/hzjl/'],['枫林论坛','https://sioc.cas.cn/yjsb/xywh/zxhd/202604/t20260424_8190947.html']]},
            3:{name:'科研楼',short:'3 号楼',text:'从大门沿主路往里，过右侧草坪可见这栋六层长楼，隔着主路与 5 号楼相望。',links:[['所方楼宇资料','https://sioc.cas.cn/shkjl/tzgg/202303/t20230314_6697410.html'],['从君谋楼看过去','https://sioc.cas.cn/about/yq/202306/W020230606415346757594.jpg']]},
            4:{name:'宿舍 · 楼位待核实',short:'4 号楼 · 待核',unlocated:true,text:'目前的公开图没有标清 4 号宿舍楼的位置，暂不在图上高亮。可先查看同学拍摄的四人间，报到前核对住宿分配通知。',links:[['四人间 3D 看房','accommodation.html?room=inside-b'],['看房间照片','accommodation.html#inside-b'],['所方公寓介绍','https://sioc.cas.cn/yjsb/tg/xsbg/202112/t20211213_6297683.html']]},
            5:{name:'长恭厅与文献服务',short:'长恭厅',aliases:['寿樑厅','寿梁厅','鸣龙厅','文献传递服务点'],text:'从大门往里走，过左侧篮球场即到。长恭厅、寿樑厅和鸣龙厅在一楼，图书馆文献传递服务点在二楼 204。',links:[['长恭厅',notice],['寿樑厅','https://www.sioc.cas.cn/news/tzgg/202603/t20260303_8147490.html'],['鸣龙厅','https://sioc.cas.cn/news/tzgg/202506/t20250611_7801804.html'],['文献检索与传递','../study/resources.html#library']]},
            6:{name:'六号楼宿舍',short:'6 号楼',preferPlan:true,text:'靠枫林路一侧，在 3 号楼与君谋楼之间。站内收录了房间实拍和生活设施记录。',links:[['所方实景 · 楼号','https://sioc.cas.cn/about/yq/202306/W020230606416020117665.jpg'],['六号楼 3D 看房','accommodation.html?room=inside-c'],['查看宿舍详情','accommodation.html#inside-c']]},
            7:{name:'食堂与咖啡吧',short:'食堂',text:'进门左侧，位于所公寓和主路之间。往届同学记录的一楼咖啡吧、二楼自选餐和三楼面食窗口都在这栋楼里。具体窗口以现场为准。',links:[['枫林吃饭指南','food.html?campus=fenglin'],['三楼面食实拍','../assets/images/food/所食堂三楼面.jpg'],['建设时期照片','https://sioc.cas.cn/news/zhxw/201607/t20160701_6769522.html']]},
            8:{name:'所公寓',short:'所公寓',title:'所公寓',text:'在园区西南角，沿零陵路与 7 号楼相邻。所方资料记载共十五层。往届同学使用零陵路 357 号门牌，寄件前请核对收件地址。',links:[['所方位置说明','https://www.sioc.ac.cn/news/tzgg/202209/t20220902_6771816.html'],['所公寓 3D 看房','accommodation.html?room=inside-a'],['公寓房型和设施','accommodation.html#inside-a']]}
        }
    }
};
