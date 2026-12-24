function foodGallery(name, images) {
    const media = document.createElement('div');
    media.className = 'food-card__media';
    const main = new Image();
    main.className = 'main-img';
    main.loading = 'lazy';
    const photo = document.createElement('a');
    photo.target = '_blank';
    photo.rel = 'noopener';
    photo.append(main);
    media.append(photo);

    let index = 0;
    function show(i) {
        index = (i + images.length) % images.length;
        const original = images[index];
        if (images.length > 1) {
            const next = media.querySelector('.nav-next');
            next.textContent = `${index + 1} / ${images.length} ›`;
            next.setAttribute('aria-label', `下一张，当前第 ${index + 1} 张，共 ${images.length} 张`);
        }
        main.alt = `${name}，第 ${index + 1} 张`;
        photo.href = original;
        photo.setAttribute('aria-label', `查看${name}原图，第 ${index + 1} 张（新标签页）`);
        main.onerror = () => {
            if (main.getAttribute('src') !== original) {
                main.src = original;
            } else if (images.length === 1) {
                media.remove();
            } else {
                images.splice(index, 1);
                if (images.length === 1) media.querySelectorAll('button').forEach(btn => btn.remove());
                show(index);
            }
        };
        main.src = original.replace('/images/', '/images/thumbs/').replace(/\.jpe?g$/i, '.webp');
    }

    if (images.length > 1) {
        // With only two pictures, previous and next lead to the same image.
        function control(direction, label, step) {
            const button = document.createElement('button');
            button.className = 'media-nav nav-' + direction;
            button.type = 'button';
            button.setAttribute('aria-label', label);
            button.textContent = '‹';
            button.onclick = () => show(index + step);
            media.append(button);
        }
        if (images.length > 2) control('prev', '上一张', -1);
        control('next', '下一张', 1);
        media.onkeydown = event => {
            if (event.key === 'ArrowLeft') show(index - 1);
            if (event.key === 'ArrowRight') show(index + 1);
        };
    }
    show(0);
    return media;
}

const campusNames = { fenglin: '枫林', lingang: '临港' };
const tools = document.querySelector('#food-tools');
const search = document.querySelector('#food-search');
const summary = document.querySelector('#food-count');
const reset = document.querySelector('#food-reset');
const past = document.querySelector('#past-food');
const pastCount = document.querySelector('#past-count');
const filters = tools.querySelectorAll('[data-campus]');
const groups = document.querySelectorAll('.food-group');
const initial = new URLSearchParams(location.search).get('campus');
let campus = Object.hasOwn(campusNames, initial) ? initial : 'all';
const cards = [];

function normalize(value) {
    return value.normalize('NFKC').toLowerCase()
        .replace(/[()\s·-]/g, '')
        .replace(/[一二三七](?=号楼|楼|层)/g, n => '零一二三四五六七'.indexOf(n))
        .replace(/(\d)层/g, '$1楼')
        .replace(/kfc/g, '肯德基').replace(/starbucks/g, '星巴克');
}

function externalLink(label, url) {
    const link = document.createElement('a');
    link.href = url;
    link.textContent = label + ' ↗';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
}

function addFood(item) {
    const card = document.createElement('article');
    card.className = 'food-card';
    card.innerHTML = `
        <div class="food-card__content">
            <div class="food-card__tags"></div>
            <h3 class="food-card__title"></h3>
            <p class="food-card__address"></p>
            <p class="food-card__review"></p>
            <div class="food-card__links"></div>
        </div>`;
    const content = card.querySelector('.food-card__content');
    const campusName = campusNames[item.campus];
    for (const tag of [campusName, item.tags.join(' · ')]) {
        const label = document.createElement('span');
        label.textContent = tag;
        content.querySelector('.food-card__tags').append(label);
    }
    content.querySelector('h3').textContent = item.name;
    content.querySelector('.food-card__address').textContent = item.address;
    content.querySelector('.food-card__review').textContent = item.shortReview;
    if (item.pastPrice) {
        const price = document.createElement('span');
        price.className = 'food-price';
        price.textContent = '往届参考价 ' + item.pastPrice;
        content.querySelector('.food-card__tags').append(price);
    }
    const links = content.querySelector('.food-card__links');
    const detail = item.detailId && document.getElementById(item.detailId)?.content;
    if (detail) {
        card.classList.add('food-card--detailed');
        links.before(detail.cloneNode(true));
    }
    if (item.place) {
        const guide = document.createElement('a');
        guide.href = 'campus.html?campus=' + item.campus + '&place=' + item.place;
        guide.textContent = '查看 ' + item.place + ' 号楼位置 →';
        links.append(guide);
    } else {
        const map = new URL('https://uri.amap.com/search');
        map.searchParams.set('city', '310000');
        map.searchParams.set('keyword', item.mapQuery || item.name);
        map.searchParams.set('src', 'sioc-life');
        links.append(externalLink('高德地图', item.mapUrl || map.href));
    }
    if (item.sourceUrl) links.append(externalLink(item.source, item.sourceUrl));

    const images = item.images?.length ? item.images : item.image ? [item.image] : [];
    if (images.length) card.prepend(foodGallery(item.name, images));
    const group = item.historical ? 'past-food' : item.category === '所内' ? 'internal-food' : 'external-food';
    document.getElementById(group).querySelector('.food-grid').append(card);
    const text = [campusName, item.category, item.name, item.address, item.mapQuery, item.shortReview, ...item.tags];
    if (group === 'external-food' && item.campus === 'lingang' && text.join('').includes('蓝湾天地')) {
        card.classList.add('lingang-nearby');
        text.push('蓝湾天地公交');
    }
    if (detail) text.push(detail.textContent, '开餐时间', '食堂时间', '三餐时间', '营业时间', '取餐', '校内');
    if (item.place && item.name.includes('食堂')) text.push(item.place + '号楼食堂');
    if (item.historical) text.push('往届记录');
    cards.push({ card, campus: item.campus, historical: item.historical,
        name: normalize(item.name), text: normalize(text.join('|')) });
}

function updateFood() {
    const query = search.value.trim();
    // “枫林咖啡” and “枫林 咖啡” should agree, but keep road names intact.
    const terms = query.replace(/^(临港|枫林)(?!路)(?:园区)?/, '$1 ')
        .replace(/([一二三七\d])\s+(?=号楼|楼|层)/g, '$1').trim().split(/\s+/).map(normalize);
    const exactName = normalize(query);
    const inCampus = entry => campus === 'all' || entry.campus === campus;
    const exact = cards.some(entry => inCampus(entry) && entry.name === exactName);
    let count = 0, pastMatches = 0, otherCampus;
    for (const entry of cards) {
        const matches = exact ? entry.name === exactName : terms.every(term => entry.text.includes(term));
        entry.card.hidden = !inCampus(entry) || !matches;
        if (!entry.card.hidden) {
            if (entry.historical) pastMatches++;
            else count++;
        } else if (matches) otherCampus = entry.campus;
    }
    pastCount.textContent = pastMatches + ' 条';
    past.open = pastMatches > 0 && (!!query || location.hash === '#past-food');
    groups.forEach(group => { group.hidden = !group.querySelector('.food-card:not([hidden])'); });
    filters.forEach(button => button.setAttribute('aria-pressed', button.dataset.campus === campus));
    reset.hidden = !query;
    const scope = campusNames[campus] || '两个园区';
    if (count || pastMatches) {
        const counts = [count && count + ' 处', pastMatches && '往届 ' + pastMatches + ' 条'].filter(Boolean);
        summary.textContent = [scope, ...counts].join(' · ');
    } else {
        summary.textContent = otherCampus ? scope + '没有匹配，试试' + campusNames[otherCampus] + '园区。' :
            '没有匹配的地点，试试更短的关键词。';
    }
    const url = new URL(location.href);
    if (campus === 'all') url.searchParams.delete('campus');
    else url.searchParams.set('campus', campus);
    if (query) url.searchParams.set('q', query);
    else url.searchParams.delete('q');
    if (url.href !== location.href) history.replaceState(null, '', url);
}

async function loadFood() {
    try {
        const response = await fetch('../assets/data/food.json');
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const items = await response.json();
        items.forEach(addFood);
    } catch (error) {
        console.error('加载餐饮信息失败', error);
        summary.textContent = '暂时无法加载餐饮信息，请稍后刷新。';
        return;
    }
    search.value = new URLSearchParams(location.search).get('q') || '';
    search.addEventListener('input', updateFood);
    search.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.isComposing) search.blur();
    });
    filters.forEach(button => button.addEventListener('click', () => {
        const next = button.dataset.campus;
        if (next === campus) return;
        // A link from home selects one restaurant by name. Leave that selection
        // when changing campuses, but keep general searches such as “咖啡”.
        const name = normalize(search.value);
        if (cards.some(entry => entry.name === name && !entry.card.hidden)) search.value = '';
        campus = next;
        updateFood();
    }));
    reset.addEventListener('click', () => {
        search.value = '';
        updateFood();
        search.focus();
    });
    document.querySelector('.food-intro').hidden = true;
    tools.hidden = false;
    updateFood();
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

loadFood();
