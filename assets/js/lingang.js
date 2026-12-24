const photos = [...document.querySelectorAll('.gallery-item')];
const filters = document.querySelector('.filters');
const viewer = document.getElementById('imageModal');
const stage = viewer.querySelector('.photo-stage');
const fullImage = document.getElementById('fullImage');
const statusText = document.getElementById('load-state');
const isMarch = photo => photo.href.includes('IMG_20260306_');
let visible = photos, sequence = photos, current = 0;

function filterPhotos(filter) {
    visible = photos.filter(photo => {
        photo.hidden = filter !== 'all' && isMarch(photo) !== (filter === 'march');
        return !photo.hidden;
    });
    for (const button of filters.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    }
    document.getElementById('photo-count').textContent = visible.length + ' 张';
}

// Restore older deep links even when they point into the other season.
function openAnchor() {
    const target = document.getElementById(location.hash.slice(1));
    if (!photos.includes(target)) return;
    if (target.hidden) filterPhotos(isMarch(target) ? 'march' : 'autumn');
    target.scrollIntoView({block:'center'});
}
filterPhotos('autumn');
filters.hidden = false;
filters.addEventListener('click', event => {
    if (event.target.dataset.filter) filterPhotos(event.target.dataset.filter);
});
window.addEventListener('hashchange', openAnchor);
document.querySelector('a[href="#map"]').addEventListener('click', () => {
    if (location.hash === '#map') openAnchor();
});
openAnchor();

function showPhoto(index) {
    current = (index + sequence.length) % sequence.length;
    const photo = sequence[current];
    const date = photo.href.match(/IMG_(\d{4})(\d{2})(\d{2})_/);
    const caption = photo.firstChild.textContent.trim();
    document.getElementById('position').textContent = (current + 1) + ' / ' + sequence.length;
    document.getElementById('caption').textContent = caption + (date ? ' · ' + date.slice(1).join('.') : '');
    fullImage.alt = caption;
    fullImage.hidden = true;
    statusText.textContent = '正在加载大图…';
    fullImage.src = photo.href;
}
fullImage.onload = () => {
    statusText.textContent = '';
    fullImage.hidden = false;
};
fullImage.onerror = () => {
    if (!viewer.open) return;
    const preview = sequence[current].querySelector('img');
    if (preview && fullImage.src !== preview.dataset.src) {
        fullImage.src = preview.dataset.src;
        document.getElementById('caption').textContent += '（预览）';
    } else statusText.textContent = '照片加载失败，请联网后重试。';
};

// The browser's own lazy threshold can fetch the whole album on a wide screen.
const nearGallery = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        nearGallery.unobserve(entry.target);
        entry.target.src = entry.target.dataset.src;
    }
}, {rootMargin:'240px'}) : null;
for (const photo of photos) {
    const thumbnail = new Image();
    thumbnail.alt = '';
    thumbnail.loading = 'lazy';
    thumbnail.decoding = 'async';
    thumbnail.onerror = () => {
        thumbnail.remove();
        const notice = document.createElement('small');
        notice.textContent = '预览不可用，查看大图';
        photo.append(notice);
    };
    thumbnail.dataset.src = photo.href.replace('/images/lingang/', '/images/thumbs/lingang/').replace(/\.jpg$/, '.webp');
    photo.append(thumbnail);
    if (nearGallery) nearGallery.observe(thumbnail);
    else thumbnail.src = thumbnail.dataset.src;
}
for (const link of document.querySelectorAll('.gallery-item, [data-photo]')) {
    link.addEventListener('click', event => {
        if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const photo = photos.find(item => item.href === link.href);
        if (!photo) return;
        event.preventDefault();
        sequence = link.hasAttribute('data-photo') ? photos.filter(item => isMarch(item) === isMarch(photo)) : visible;
        viewer.showModal();
        showPhoto(sequence.indexOf(photo));
    });
}

document.getElementById('prev').onclick = () => showPhoto(current - 1);
document.getElementById('next').onclick = () => showPhoto(current + 1);
viewer.querySelector('.close-modal').onclick = () => viewer.close();
viewer.addEventListener('click', event => {
    if (event.target === viewer || event.target === stage) viewer.close();
});
viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showPhoto(current - 1);
    if (event.key === 'ArrowRight') showPhoto(current + 1);
});
viewer.addEventListener('close', () => {
    if (!viewer.open) fullImage.removeAttribute('src');
});

let start;
stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
stage.addEventListener('touchend', event => {
    if (!start || window.visualViewport?.scale > 1) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy))) {
        event.preventDefault();
        showPhoto(current + (dx < 0 ? 1 : -1));
    }
});
