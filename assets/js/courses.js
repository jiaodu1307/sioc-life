import { categories, courseKeywords, resourceFormat } from './course-index.js';

(() => {
    const list = document.querySelector('#course-list');
    const template = document.querySelector('#course-template');
    const tools = document.querySelector('#course-tools');
    const search = document.querySelector('#course-search');
    const filters = tools.querySelectorAll('[data-type]');
    const clear = document.querySelector('#course-clear');
    const count = document.querySelector('#course-count');
    const url = new URL(location.href);
    const initialType = url.searchParams.get('type');
    let type = Object.keys(categories).includes(initialType) ? initialType : 'all';
    const entries = [];
    let suggestedType;

    function normalize(text) {
        return text.normalize('NFKC').toLowerCase().replace(/[()\s-]/g, '');
    }

    function addCourse(course, category) {
        const card = template.content.firstElementChild.cloneNode(true);
        card.querySelector('h2').textContent = course.title;
        card.querySelector('.course-type').textContent = categories[category];
        const teachers = card.querySelector('.course-teachers');
        teachers.textContent = course.teachers ? '授课老师 · ' + course.teachers : '';
        const files = card.querySelector('.course-files');
        const keywords = courseKeywords(course, category);

        for (const resource of course.resources) {
            const row = document.createElement('div');
            const link = document.createElement('a');
            link.href = resource.link;
            row.append(link);
            const format = resourceFormat(resource);
            if (resource.isExternal) {
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                const external = new URL(link.href);
                const baidu = external.hostname === 'pan.baidu.com';
                const code = baidu && external.searchParams.get('pwd');
                if (code) {
                    const hint = document.createElement('span');
                    hint.textContent = '提取码 ' + code;
                    row.append(hint);
                }
            } else {
                link.download = '';
            }
            const label = document.createElement('strong');
            label.textContent = format + (resource.isExternal ? ' ↗' : ' ↓');
            link.append(resource.text, label);
            files.append(row);
        }

        if (!course.resources.length) files.textContent = '暂无公开附件，请留意年级群通知。';
        card.querySelector('.course-remark').textContent = course.remark || '';
        list.append(card);
        entries.push({ card, category, text: normalize(keywords.join('|')) });
    }

    function update() {
        const query = search.value.trim();
        const words = query.split(/\s+/).map(normalize);
        let total = 0;
        suggestedType = null;
        for (const { card, category, text } of entries) {
            const matches = words.every(word => text.includes(word));
            const filtered = type !== 'all' && type !== category;
            card.hidden = filtered || !matches;
            if (matches && filtered) suggestedType = category;
            if (!card.hidden) total++;
        }
        if (total || !query) suggestedType = null;
        filters.forEach(button => button.setAttribute('aria-pressed', button.dataset.type === type));
        clear.hidden = !query && type === 'all';
        clear.textContent = suggestedType ? '查看' + categories[suggestedType] + '课' : '清空筛选';
        count.textContent = total ? '共 ' + total + ' 门课程' : suggestedType ?
            categories[type] + '课无匹配，' + categories[suggestedType] + '课有结果。' :
            '没有匹配的课程，试试简称或老师姓名。';

        // 让分享链接和浏览器返回操作保留当前筛选条件。
        if (query) url.searchParams.set('q', query);
        else url.searchParams.delete('q');
        if (type !== 'all') url.searchParams.set('type', type);
        else url.searchParams.delete('type');
        if (url.href !== location.href) history.replaceState(null, '', url);
    }

    async function loadCourses() {
        count.textContent = '正在加载课程…';
        try {
            const response = await fetch('../assets/data/courses.json');
            if (!response.ok) throw new Error('HTTP ' + response.status);
            const data = await response.json();
            for (const category of Object.keys(categories)) {
                data[category].forEach(course => addCourse(course, category));
            }
        } catch (error) {
            console.error('加载课程失败', error);
            list.replaceChildren();
            count.textContent = '课程加载失败，请刷新页面重试。';
            return;
        }
        search.value = url.searchParams.get('q') || '';
        search.addEventListener('input', update);
        filters.forEach(button => button.addEventListener('click', () => {
            type = button.dataset.type;
            update();
        }));
        clear.addEventListener('click', () => {
            const keepQuery = !!suggestedType;
            if (!keepQuery) search.value = '';
            type = suggestedType || 'all';
            update();
            if (!keepQuery) search.focus();
        });
        tools.hidden = false;
        update();
    }

    loadCourses();
})();
