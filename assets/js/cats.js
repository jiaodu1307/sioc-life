const grid = document.querySelector('.cat-grid');
const modal = document.getElementById('imageModal');
const fullImage = document.getElementById('modalImage');
const preview = document.getElementById('cat-preview');
const message = document.getElementById('photo-status');
const details = document.getElementById('cat-details');
const previous = document.getElementById('cat-prev');
const next = document.getElementById('cat-next');
const thumbnailURL = src => src.replace('/images/cats/', '/images/thumbs/cats/').replace(/\.jpe?g$/i, '.webp');
const cardURL = src => thumbnailURL(src).replace('/cats/主页/', '/cats/cards/');
const original = document.getElementById('cat-original');
let cats, index;

function showCat(i) {
    index = (i + cats.length) % cats.length;
    const cat = cats[index];
    document.getElementById('cat-title').textContent = cat.name;
    document.getElementById('cat-index').textContent = (index + 1) + ' / ' + cats.length;
    details.replaceChildren();
    for (const [key, value] of Object.entries(cat.details)) {
        if (!value) continue;
        const term = document.createElement('dt');
        const description = document.createElement('dd');
        term.textContent = key;
        description.textContent = value;
        details.append(term, description);
    }

    // Gallery-sized preview first. Only fetch the original on request.
    original.href = cat.image;
    fullImage.hidden = true;
    preview.hidden = false;
    preview.alt = fullImage.alt = cat.name;
    preview.src = cardURL(cat.image);
    message.textContent = '';
    fullImage.src = thumbnailURL(cat.image);
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
}

preview.onerror = () => {
    preview.hidden = true;
    if (message.textContent) message.textContent = '图片加载失败';
};
fullImage.onload = () => {
    preview.hidden = true;
    fullImage.hidden = false;
    message.textContent = '';
};
fullImage.onerror = () => {
    if (modal.open && fullImage.hasAttribute('src')) {
        message.textContent = preview.hidden ? '图片加载失败' : '已显示小图';
    }
};
previous.onclick = () => showCat(index - 1);
next.onclick = () => showCat(index + 1);
modal.onkeydown = event => {
    if (event.key === 'ArrowLeft') previous.click();
    if (event.key === 'ArrowRight') next.click();
};
modal.querySelector('.close-modal').onclick = () => modal.close();
modal.onclick = event => {
    if (event.target === modal) modal.close();
};
modal.onclose = () => {
    if (modal.open) return;
    fullImage.removeAttribute('src');
    preview.removeAttribute('src');
};

let start;
modal.addEventListener('touchstart', event => {
    start = event.touches.length === 1 && !event.target.closest('button') ? event.touches[0] : null;
}, {passive:true});
modal.addEventListener('touchend', event => {
    if (!start || window.visualViewport?.scale > 1) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) showCat(index + (dx < 0 ? 1 : -1));
}, {passive:true});

function catCard(cat, i) {
    const card = document.createElement('a');
    card.className = 'cat-card';
    card.href = cat.image;
    card.setAttribute('aria-label', '查看' + cat.name + '的档案和大图');
    card.setAttribute('aria-haspopup', 'dialog');
    card.innerHTML = '<span class="cat-image"></span><span class="cat-name"></span><span class="cat-description"></span>';
    card.querySelector('.cat-name').textContent = cat.name.replace(/\(.+\)$/, '');
    card.querySelector('.cat-description').textContent = cat.details.特征 || cat.details.毛色;
    const thumbnail = new Image();
    thumbnail.alt = '';
    thumbnail.className = 'cat-thumbnail';
    thumbnail.loading = 'lazy';
    thumbnail.decoding = 'async';
    thumbnail.onerror = () => {
        if (thumbnail.getAttribute('src') === cardURL(cat.image)) thumbnail.src = thumbnailURL(cat.image);
        else thumbnail.replaceWith('暂无图片');
    };
    thumbnail.src = cardURL(cat.image);
    card.querySelector('.cat-image').append(thumbnail);
    card.onclick = event => {
        if (!modal.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        showCat(i);
    };
    return card;
}

fetch('../assets/data/cats.json')
    .then(response => {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
    })
    .then(data => {
        cats = data;
        previous.hidden = next.hidden = cats.length < 2;
        grid.replaceChildren(...cats.map(catCard));
    })
    .catch(error => {
        console.error('加载猫猫数据失败', error);
        grid.querySelector('.cat-loading').textContent = '猫猫图鉴暂时无法加载，请稍后刷新。';
    });
