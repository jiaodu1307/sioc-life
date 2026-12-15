(() => {
    const input = document.querySelector('#query');
    const form = input.form;
    const matches = document.querySelector('#matches');
    const status = document.querySelector('#search-status');
    const items = [];
    const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[()\s-]/g, '');
    function add(title, section, url, words = []) {
        items.push({ title, section, url, terms: normalize([title, ...words].join('|')) });
    }

    [
        ['proposal', '开题报告', '开题申请 登记表'],
        ['midterm', '中期考核', '考核登记表 中期报告'],
        ['doctoral', '转博考核', '升学 硕博连读'],
        ['graduation', '毕业与离所', '论文 答辩 学位申请 送审'],
        ['templates', '空白模板', '实验记录 笔记 下载'],
        ['notes', '研一课程笔记', '复习 模板'],
        ['seminar', '组会与 Seminar 文献报告', '汇报 PPT 模板'],
        ['data', '分子数据整理', '实验记录 机器学习 模板'],
        ['training', '模型训练', '实验记录 机器学习 模板'],
        ['evaluation', '推理与评估', '实验记录 机器学习 模板']
    ].forEach(([id, title, words]) => add(title, '学业清单', 'study/resources.html#' + id, [words]));
    add('临港园区 3D 导览', '立体示意', 'life/campus.html?campus=lingang', ['临港地图 临港园区地图 楼号 校区']);
    add('枫林园区 3D 导览', '立体示意', 'life/campus.html?campus=fenglin', ['徐汇 老园区 枫林地图 枫林园区地图 君谋楼 长恭厅']);
    add('两园区往返', '交通出行', 'life/transportation.html#transfer', ['江平专线 沈杜公路 江山路正博路 枫林到临港 临港到枫林 公交']);
    add('临港园区去蓝湾天地', '交通出行', 'life/transportation.html#blue-bay', ['临港7路 云樱路']);
    add('临港球馆和活动室', '休闲运动', 'life/entertainment.html#lingang', ['临港运动 临港健身 篮球 羽毛球']);
    add('枫林运动场地', '休闲运动', 'life/entertainment.html#fenglin', ['游泳馆 健身房 乒乓球']);
    add('活动与报名', '休闲运动', 'life/entertainment.html#events', ['临港讲坛 枫林论坛 活动报名']);
    add('文献检索与传递', '学习资料', 'study/resources.html#library', ['论文下载 图书馆 文献传递 数据库 查文献']);
    add('研究生部表单', '研究生部 ↗', 'https://sioc.cas.cn/yjsb/xzzq/sqbd/', ['奖学金 成绩单 在读证明 居住证明']);
    document.querySelectorAll('.nav-card').forEach(card => {
        add(card.querySelector('h3').textContent, '指南', card.href, [card.dataset.terms, card.querySelector('p').textContent]);
    });
    document.querySelectorAll('.link-item').forEach(link => add(link.textContent.trim(), '常用链接 ↗', link.href));

    let loading;
    let incomplete = false;
    function loadIndex() {
        if (loading) return loading;
        const sources = {
            courses(data) {
                Object.values(data).flat().forEach(course => add(course.title, '课程资料',
                    'study/courses.html?q=' + encodeURIComponent(course.title),
                    [course.teachers, ...(course.aliases || []), ...course.resources.map(r => r.text)]));
            },
            food(data) {
                data.forEach(item => {
                    const campus = item.campus==='lingang' ? '临港' : '枫林';
                    const url = 'life/food.html?campus=' + item.campus + '&q=' + encodeURIComponent(item.name);
                    const name = item.historical ? campus+' · 往届餐饮' : campus+' · 餐饮';
                    add(item.name, name, url, [campus, item.address, ...item.tags,
                        item.name.includes('食堂') ? campus+'食堂' : '']);
                });
            },
            accommodation(data) {
                Object.values(data).flat().forEach(room => add(room.name, '宿舍指南',
                    'life/accommodation.html#' + room.id, [room.summary, room.shortName.replace('园区', '') + '宿舍']));
            }
        };
        loading = Promise.all(Object.entries(sources).map(async ([file, read]) => {
            try {
                const res = await fetch('assets/data/' + file + '.json');
                if (!res.ok) throw new Error();
                read(await res.json());
            } catch {
                incomplete = true;
            }
        }));
        return loading;
    }

    function close() {
        matches.hidden = true;
        status.textContent = '';
    }

    function showResults() {
        const terms = input.value.trim().split(/\s+/).map(normalize).filter(Boolean);
        if (!terms.length || document.activeElement !== input) return close();
        const results = items.filter(item => terms.every(term => item.terms.includes(term)));
        results.sort((a, b) => Number(normalize(b.title).includes(terms[0])) - Number(normalize(a.title).includes(terms[0])));
        matches.replaceChildren();
        for (const item of results) {
            const link = document.createElement('a');
            link.href = item.url;
            const tag = document.createElement('small');
            tag.textContent = item.section;
            link.append(item.title, tag);
            matches.append(link);
        }
        if (!results.length || incomplete) {
            const message = document.createElement('p');
            message.textContent = incomplete ? '部分索引暂时无法加载，可直接打开下方栏目。' : '没有找到相关内容，试试“开题”或“物理有机”。';
            matches.append(message);
        }
        status.textContent = '找到 ' + results.length + ' 项';
        matches.hidden = false;
    }

    input.addEventListener('focus', loadIndex);
    input.addEventListener('click', () => loadIndex().then(showResults));
    input.addEventListener('input', () => loadIndex().then(showResults));
    form.addEventListener('submit', async event => {
        event.preventDefault();
        await loadIndex();
        input.focus();
        showResults();
        if (!matches.hidden) matches.querySelector('a')?.click();
    });
    form.addEventListener('keydown', event => {
        if (event.isComposing) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            input.focus();
            close();
        } else if (!matches.hidden && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
            event.preventDefault();
            const links = [input, ...matches.querySelectorAll('a')];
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
