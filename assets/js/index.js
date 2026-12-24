import { courseKeywords } from './course-index.js';

import { normalize, keywords, ranked } from './search.js';

(() => {
    const input = document.querySelector('#query');
    const form = input.form;
    const matches = document.querySelector('#matches');
    const status = document.querySelector('#search-status');
    const items = [];
    let pending = 0;
    function add(title, section, url, words = [], site = '') {
        items.push({ title, section, url, site, terms: normalize([title, ...words].join('|')) });
    }
    const notice=document.getElementById('term-notice');
    if (notice && Date.now() < Date.parse(notice.dataset.until)) {
        notice.hidden=false;
        add(notice.textContent,'研究生部 ↗',notice.href,['寒假 放假 春节 返校 注册 假期']);
    }
    add('枫林生活指南','徐汇','life/fenglin.html',['枫林园区 枫林专区 枫林新生 徐汇园区 老园区']);
    add('临港生活指南','奉贤','life/lingang.html',['临港园区 临港专区 新园区 新校区 临港新生 奉贤园区']);
    add('临港园区实拍','临港生活','life/lingang.html#photos',['临港图集 临港照片 园区实拍']);
    add('双园区轻量导览', '离线版', 'life/pocket.html', ['下载离线地图 网络慢 单文件 弱网']);
    add('第一次来所', '双园区', '#visit', ['新生 报到 报道 地址 入学指南 园区地址']);
    add('联系与反馈', '首页', '#contact', ['二手群 闲置交易 研究生会 公众号 微信群 站长 小红书 联系方式 纠错']);
    add('常用链接', '首页', '#links', ['官网 邮箱 系统入口']);
    add('枫林园区到所路线', '交通出行', 'life/transportation.html#fenglin',
        ['枫林交通 徐汇交通 枫林地址 零陵路345号 东安路站 1号口 枫林怎么去 无障碍 电梯 直梯 行李箱']);
    add('临港园区到所路线', '交通出行', 'life/transportation.html#lingang',
        ['临港交通 奉贤交通 临港地址 平峰路90号 临港怎么去']);
    add('机场、火车站与枫林往返','交通出行','life/transportation.html#city',['飞机 车站 高铁 上海站 上海南站 火车站到枫林']);
    add('虹桥去临港','交通出行','life/transportation.html#hongqiao-lingang',['虹桥到临港 虹桥机场到临港 虹桥火车站到临港']);
    add('虹桥与枫林往返','交通出行','life/transportation.html#hongqiao',['虹桥火车站 虹桥机场 虹桥到枫林 枫林到虹桥']);
    add('浦东机场与枫林往返','交通出行','life/transportation.html#pudong',['浦东机场到枫林 枫林到浦东机场']);
    add('宿舍 3D 看房', '实拍对照', 'life/accommodation.html?room=inside-b', ['3D宿舍 宿舍建模 立体看房 三维宿舍 宿舍模型 3D看房 床位布局']);
    add('枫林宿舍', '住宿指南', 'life/accommodation.html#inside-grid', ['枫林住宿 徐汇宿舍 所里宿舍 枫林房费 枫林洗衣 枫林床铺 枫林宿舍楼']);
    add('枫林食堂与周边', '餐饮攻略', 'life/food.html?campus=fenglin', ['枫林餐饮 枫林吃饭 枫林美食 枫林食堂 枫林食堂时间 枫林7号楼食堂']);
    add('临港食堂与周边', '餐饮攻略', 'life/food.html?campus=lingang', ['临港餐饮 临港吃饭 临港美食']);
    add('临港食堂开餐时间', '临港生活', 'life/lingang.html#food',
        ['临港食堂时间 临港食堂几点 临港食堂营业时间 临港早餐 临港开饭 食堂开餐时间 临港午餐 临港晚餐 临港菜单 临港2号楼食堂']);
    add('临港宿舍 · 3D 看整间', '3 号楼', 'life/accommodation.html?room=outside-g',
        ['临港3号楼宿舍3D', '临港3号楼3D', '临港整间宿舍', '临港宿舍整间', '临港宿舍布局', '临港宿舍全景',
            '临港宿舍模型', '临港房间', '临港寝室', '临港模型', '临港看房', '临港3D看房', '临港3D宿舍', '3D临港']);
    add('临港 3 号楼宿舍楼层', '临港生活', 'life/lingang.html#dorm',
        ['临港宿舍楼层 临港住宿分配 临港宿舍分配 临港男生宿舍 临港女生宿舍 临港3号楼分配']);
    add('临港自习室与教室', '1 号楼', 'life/lingang.html#study',
        ['临港教室 临港上课 临港教学楼 临港报告厅 临港研讨室 临港休息区 临港阶梯教室 临港饮水机 临港自习时间 临港插座 临港实验课']);
    add('临港门禁、快递与外卖', '临港生活', 'life/lingang.html#services',
        ['临港快递站 临港取件 临港外卖柜 临港取餐 临港南门 临港西南侧门 临港北门 临港进出 临港出入口']);
    add('临港宿管、报修与医务室', '办事地点', 'life/lingang.html#help',
        ['临港保洁 临港物业 临港医务室 临港报修 临港值班室 临港研究生部 临港宿管']);
    add('临港宿舍上网与宽带', '临港生活', 'life/lingang.html#network',
        ['临港网络 临港校园网 临港园区网 临港上网 临港宽带 临港宿舍网络 临港VPN 临港WiFi 临港电信 临港移动 临港联通']);
    add('临港台球馆与 KTV', '2 号楼地下一层', 'life/lingang.html#billiards',
        ['临港KTV 临港唱歌 临港台球 临港桌球 临港活动室']);
    add('临港宿舍房费与洗衣', '3 号楼', 'life/accommodation.html#outside-g',
        ['临港宿舍房费 临港洗衣机 临港烘干 临港住宿费 临港房费 临港单人间 临港双人间 临港宿舍费 临港房租']);
    add('临港运动场馆', '临港生活', 'life/lingang.html#sports',
        ['临港打球 临港健身房 临港乒乓球 临港羽毛球 临港篮球 临港足球 临港舞蹈房 临港舞蹈室']);
    add('临港宿舍上下铺', '3D 看房', 'life/accommodation.html?room=outside-g&photo=5&view=photo', ['临港床位 临港上下铺']);
    add('临港双人书桌', '3D 看房', 'life/accommodation.html?room=outside-g&photo=6&view=photo', ['临港书桌 临港宿舍书桌']);
    add('临港衣柜内部', '3D 看房', 'life/accommodation.html?room=outside-g&photo=7&view=photo', ['临港衣柜 临港宿舍衣柜']);

    [
        ['proposal', '开题报告', '开题清单 开题申请 登记表'],
        ['midterm', '中期考核', '中期清单 考核登记表 中期报告'],
        ['doctoral', '转博考核', '转博清单 转博报名 转博网报 升学 硕博连读'],
        ['graduation', '毕业与离所', '毕业清单 离所清单 论文 答辩 学位申请 送审'],
        ['templates', '记录模板', '空白模板 实验记录模板 学业模板 笔记 下载'],
        ['notes', '研一课程笔记', '复习 模板'],
        ['seminar', '组会与 Seminar 文献报告', '汇报 PPT 模板'],
        ['data', '分子数据整理', '实验记录 机器学习 模板'],
        ['training', '模型训练', '实验记录 机器学习 模板'],
        ['evaluation', '推理与评估', '实验记录 机器学习 模板']
    ].forEach(([id, title, words]) => add(title, '学业清单', 'study/resources.html#' + id, [words]));
    add('临港园区 3D 导览', '立体示意', 'life/campus.html?campus=lingang', ['临港地图 临港园区地图 楼号 校区']);
    add('枫林园区 3D 导览', '立体示意', 'life/campus.html?campus=fenglin', ['徐汇 老园区 枫林地图 枫林园区地图 楼号 校区']);
    add('两园区往返', '交通出行', 'life/transportation.html#transfer', ['江平专线 沈杜公路 江山路正博路 枫林到临港 临港到枫林 公交']);
    add('临港园区去蓝湾天地', '交通出行', 'life/transportation.html#blue-bay', ['临港7路 云樱路']);
    add('临港球馆和活动室', '休闲运动', 'life/entertainment.html#lingang', ['临港运动 临港健身 篮球 羽毛球']);
    add('枫林运动场地', '休闲运动', 'life/entertainment.html#fenglin', ['游泳馆 健身房 乒乓球 来沪动 体育场馆预约']);
    add('活动与报名', '休闲运动', 'life/entertainment.html#events', ['临港讲坛 枫林论坛 活动报名']);
    add('枫林图书馆与服务时间', '5 号楼', 'life/fenglin.html#library',
        ['开放时间 开馆时间 图书馆时间 图书馆开放时间 自习 枫林自习 阅览室 文献服务 窗口']);
    add('枫林报告厅与会议室','枫林指南','life/fenglin.html#venues',['枫林讲座 枫林听报告 君谋楼报告厅 长恭厅 寿樑厅 寿梁厅 鸣龙厅']);
    add('学术报告与讲座', '所官网 ↗', 'https://sioc.cas.cn/news/xsbg/index.html', ['近期报告 学术讲座 学术活动']);
    add('课表与 Seminar 安排','课程资料','study/courses.html#schedule',['课表 课程表 课程安排 研一课表 研讨课 教学安排 Seminar安排']);
    add('文献检索与传递', '学业清单', 'study/resources.html#library',
        ['论文下载 图书馆 文献传递 数据库 查文献 所外访问 远程访问 查收查引 SciFinder Reaxys ChemDraw 正版软件']);
    document.querySelectorAll('.nav-card').forEach(card => {
        add(card.querySelector('h3').textContent, '指南', card.href, [card.dataset.terms, card.querySelector('p').textContent]);
    });
    document.querySelectorAll('.link-item').forEach(link => add(link.textContent.trim(), '常用链接 ↗', link.href));

    function indexPlaces({sites}) {
        for (const [key, site] of Object.entries(sites)) {
            const campus = site.name.replace('园区', '');
            const ids = new Set([...site.blocks.map(b => b[0]), ...Object.keys(site.places).map(Number)]);
            for (const id of ids) {
                const place = site.places[id];
                // 所公寓 has an internal ID but no public building number.
                const building = place?.title || id + ' 号楼';
                const label = place?.title || (place ? building + ' · ' + place.name : building);
                place?.indoor?.photos.forEach(({label}, i) => {
                    add(campus + label + ' · 3D', building, 'life/campus.html?campus=' + key + '&place=' + id + '&interior=' + (i+1),
                        [label + '模型', campus + building + label, campus + label.replace(/\s*0\d$/, '') + '3D']);
                });
                const words = [building, place?.short, place?.name, ...(place?.aliases || [])].filter(Boolean);
                add(label, site.name + ' · 3D', 'life/campus.html?campus=' + key + '&place=' + id,
                    words.flatMap(word => [word, campus + word, site.name + word]), key);
            }
        }
    }

    let loading;
    let incomplete = false;
    function loadIndex() {
        if (loading) return loading;
        const sources = {
            courses(data) {
                Object.entries(data).forEach(([category, courses]) => courses.forEach(course => add(course.title, '课程资料',
                    'study/courses.html?q=' + encodeURIComponent(course.title),
                    courseKeywords(course, category))));
            },
            food(data) {
                data.forEach(item => {
                    const campus = item.campus==='lingang' ? '临港' : '枫林';
                    const url = 'life/food.html?campus=' + item.campus + '&q=' + encodeURIComponent(item.name);
                    const name = item.historical ? campus+' · 往届餐饮' : campus+' · 餐饮';
                    add(item.name, name, url, [campus, item.address, ...item.tags.flatMap(tag=>[tag,campus+tag]),
                        item.name.includes('食堂') ? campus+'食堂' : '']);
                });
            },
            accommodation(data) {
                Object.values(data).flat().forEach(room => {
                    const short=room.shortName.replace('园区', '');
                    add(room.name, '宿舍指南','life/accommodation.html#'+room.id,
                        [room.summary,short+'宿舍',short+'住宿',room.id==='outside-g'?'临港住宿':'',room.id.startsWith('inside-')?'枫林'+short:'']);
                    // The Lingang full-room link is indexed before any data fetch.
                    if (room.id === 'outside-g') return;
                    add(short+' · 3D 看房','实拍对照','life/accommodation.html?room='+room.id,
                        [short+'模型',short+'宿舍模型',short+'看房',short+'宿舍3D', '3D'+short]);
                });
            }
        };
        // No slow data file should hold up navigation or results from another source.
        const requests = Object.entries(sources).map(async ([file, read]) => {
            const res = await fetch('assets/data/' + file + '.json');
            if (!res.ok) throw new Error();
            const data = await res.json();
            return () => read(data);
        });
        requests.push(import('./campus-data.js').then(module => () => indexPlaces(module)));
        pending = requests.length;
        loading = Promise.all(requests.map(async request => {
            try { (await request)(); } catch { incomplete = true; }
            pending--;
            if (!matches.hidden && document.activeElement === input) showResults();
        }));
        return loading;
    }

    function close() {
        matches.hidden = true;
        status.textContent = '';
    }

    function showResults() {
        const terms=keywords(input.value);
        if (!terms.length || document.activeElement !== input) return close();
        const results=ranked(items,terms);
        const byNumber=terms.join('').includes('号楼');
        matches.replaceChildren();
        matches.scrollTop = 0;
        const campuses = new Set(results.map(item => item.site).filter(Boolean));
        if (campuses.size > 1 && byNumber) {
            const prompt = document.createElement('p');
            prompt.textContent = '两个园区都有这个楼号，请选择园区。';
            prompt.id = 'choose-campus';
            matches.append(prompt);
        }
        const limit=6;
        for (const [index,item] of results.entries()) {
            const link = document.createElement('a');
            link.href = item.url;
            link.hidden = index>=limit;
            const tag = document.createElement('small');
            tag.textContent = item.section;
            link.append(item.title, tag);
            matches.append(link);
        }
        if (results.length>limit) {
            const more=document.createElement('button');
            more.type='button';
            more.className='more';
            more.textContent='显示其余 '+(results.length-limit)+' 项';
            more.onclick=()=>{
                const rest=matches.querySelectorAll('a[hidden]');
                for(const link of rest) link.hidden=false;
                rest[0]?.focus();
                more.remove();
            };
            matches.append(more);
        }
        if (pending || !results.length || incomplete) {
            const message = document.createElement('p');
            message.textContent = pending ? '正在补充搜索结果…' : incomplete ? '部分资料暂时加载不了，可直接打开下方栏目。' : '没找到，试试“临港快递”“课表”或“开题”。';
            matches.append(message);
        }
        status.textContent = '找到 ' + results.length + ' 项';
        matches.hidden = false;
    }

    matches.addEventListener('click', event => { if (event.target.closest('a')) close(); });
    input.addEventListener('focus', loadIndex);
    input.addEventListener('click', showResults);
    input.addEventListener('input', () => { loadIndex(); showResults(); });
    form.addEventListener('submit', async event => {
        event.preventDefault();
        input.focus();
        const ready = loadIndex();
        const submitted = input.value;
        showResults();
        // A slow source can turn an apparent single match into several choices.
        await ready;
        if (matches.hidden || input.value !== submitted || document.activeElement !== input) return;
        const links = matches.querySelectorAll('a');
        if (links.length === 1 && !incomplete) {
            links[0].click();
        } else if (links.length > 1 && !matches.querySelector('#choose-campus')) {
            const prompt = document.createElement('p');
            prompt.textContent = '找到 ' + links.length + ' 项，请选择';
            matches.prepend(prompt);
            status.textContent = prompt.textContent;
        }
    });
    form.addEventListener('keydown', event => {
        if (event.isComposing) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            input.focus();
            close();
        } else if (!matches.hidden && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
            event.preventDefault();
            const links = [input, ...matches.querySelectorAll('a:not([hidden]),button.more')];
            const step = event.key === 'ArrowDown' ? 1 : -1;
            links[(links.indexOf(event.target) + step + links.length) % links.length].focus();
        }
    });
    document.addEventListener('pointerdown', event => {
        if (!form.contains(event.target)) close();
    });
    form.addEventListener('focusout', event => {
        if (event.relatedTarget && !form.contains(event.relatedTarget)) close();
    });
})();

// A browser's default lazy-loading distance can include the whole homepage.
const contact = document.querySelector('#contact');
function loadCodes() {
    for (const link of contact.querySelectorAll('.qr-img')) {
        const image = new Image();
        image.alt = link.getAttribute('aria-label');
        image.onload = () => link.replaceChildren(image);
        image.src = link.href;
    }
}
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
            observer.disconnect();
            loadCodes();
        }
    }, {rootMargin:'100px'});
    observer.observe(contact);
} else loadCodes();
