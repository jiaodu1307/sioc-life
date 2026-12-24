document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('../assets/data/accommodation.json');
        if (!response.ok) throw new Error('HTTP ' + response.status);
        renderAccommodation(await response.json());
    } catch (error) {
        console.error('住宿资料加载失败', error);
        document.querySelector('.accommodation-section').textContent = '住宿资料暂时无法加载，请刷新重试。';
    }
});

function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
}

function floorGuide({source, floors, note}) {
    const guide = element('div', 'dorm-allocation');
    const title = element('h3', '', '3 号楼楼层安排');
    const list = element('dl');
    for (const [level, residents] of floors) {
        list.append(element('dt', '', level), element('dd', '', residents));
    }
    guide.append(title, element('small', '', source), list, element('p', '', note));
    return guide;
}

function renderAccommodation(data) {
    roomData = [...data.inside, ...data.outside];
    const lingang = document.getElementById('lingang-grid');
    lingang.replaceChildren();
    for (const group of ['inside', 'outside']) {
        const grid = document.getElementById(group + '-grid');
        for (const item of data[group]) {
            const card = element('article', 'dorm-card');
            const panel = element('details', 'dorm-panel');
            panel.id = item.id;
            const summary = element('summary');
            const intro = element('span', 'dorm-info');
            const title = item.id === 'outside-g' ? '3 号楼 · 楼层与入住' : item.name;
            intro.append(element('span', 'dorm-title', title), element('span', 'dorm-teaser', item.summary));
            const { gallery, nav, getPhoto } = roomGallery(item, panel);
            summary.append(gallery, intro);
            const info = element('div', 'dorm-details');
            if (item.allocation) info.append(floorGuide(item.allocation));
            const text = element('div');
            info.append(text);
            for (const [key, value] of Object.entries(item.details)) {
                const line = element('p');
                line.append(element('strong', '', key), '　', value);
                text.append(line);
            }
            if (item.id === 'outside-g') {
                const map = element('a', 'building-link', '定位 3 号楼 →');
                map.href = 'campus.html?campus=lingang&place=3&focus=1';
                const zone = element('a', 'building-link', '临港专区 →');
                zone.href = 'lingang.html#dorm';
                text.append(map, zone);
            }
            panel.append(summary, nav, info);
            card.append(panel, roomButton(item, getPhoto));
            (item.id === 'outside-g' ? lingang : grid).append(card);

            // Use the native disclosure for touch and keyboard. Update the shareable
            // fragment without navigating away or adding a history step per toggle.
            summary.addEventListener('click', () => {
                const link = new URL(location.href);
                if (!panel.open) link.hash = item.id;
                else if (link.hash === '#' + item.id) link.hash = '';
                if (link.href !== location.href) history.replaceState(history.state, '', link);
            });
        }
    }
    function openPanel() {
        const panel = document.getElementById(location.hash.slice(1));
        if (panel?.classList.contains('dorm-panel')) panel.open = true;
        panel?.scrollIntoView();
    }
    window.addEventListener('hashchange', openPanel);
    openPanel();
    function syncViewer() {
        const params=new URLSearchParams(location.search);
        const requested=roomData.find(item=>item.id===params.get('room'));
        if (!requested) {
            if (roomDialog?.open) roomDialog.close();
            return;
        }
        if (canView) openRoom(requested,Number(params.get('photo'))-1,params.get('view'));
        else { location.hash=requested.id; openPanel(); }
    }
    window.addEventListener('popstate',syncViewer);
    syncViewer();
}

// The cover and expanded gallery share one photo and the same 3D viewpoint.
function roomGallery({ id, name, images, coverPhoto = 1 }, panel) {
    let current = coverPhoto - 1;
    const gallery = element('span', 'image-gallery');
    const img = new Image();
    img.className = 'gallery-photo';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.draggable = false;
    const unavailable = element('span', 'no-image-placeholder', '这张照片暂时无法显示');
    gallery.append(img, unavailable);
    const nav = element('div', 'gallery-nav');
    nav.setAttribute('role', 'group');
    nav.setAttribute('aria-label', name + '实拍');
    const original = element('a', 'gallery-original', '看原图 ↗');
    original.target = '_blank';
    original.rel = 'noopener noreferrer';
    const count = element('span', 'gallery-count');
    count.setAttribute('aria-live', 'polite');

    function show(index) {
        current = (index + images.length) % images.length;
        const url = images[current];
        original.href = url;
        img.hidden = original.hidden = false;
        unavailable.hidden = true;
        img.alt = name + '，第 ' + (current + 1) + ' 张实拍';
        img.onerror = () => {
            if (img.getAttribute('src') !== url) img.src = url;
            else {
                img.hidden = original.hidden = true;
                unavailable.hidden = false;
            }
        };
        img.src = url.replace(/\/images\/(?:宿舍|dorms)\//, '/images/thumbs/宿舍/')
            .replace(/\.jpe?g$/i, '.webp');
        // First four Lingang photos show a sample unit, separate from the bedroom.
        const room = id === 'outside-g' ? (current < 4 ? '样板间 · ' : '双人间 · ') : '';
        count.textContent = room + (current + 1) + ' / ' + images.length;
    }

    if (images.length > 1) {
        gallery.append(element('span', 'photo-count', images.length + ' 张实拍'));
        function step(label, sign, delta) {
            const button = element('button', 'gallery-step', sign);
            button.type = 'button';
            button.setAttribute('aria-label', label);
            button.onclick = () => show(current + delta);
            return button;
        }
        nav.append(step('上一张', '‹', -1), count, step('下一张', '›', 1));
        panel.addEventListener('keydown', event => {
            if (!panel.open || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
            event.preventDefault();
            show(current + (event.key === 'ArrowLeft' ? -1 : 1));
        });
        let start;
        gallery.addEventListener('touchstart', event => {
            start = panel.open && event.touches.length === 1 ? event.touches[0] : null;
        }, { passive: true });
        gallery.addEventListener('touchend', event => {
            if (!start) return;
            const dx = event.changedTouches[0].clientX - start.clientX;
            const dy = event.changedTouches[0].clientY - start.clientY;
            start = null;
            if (Math.abs(dx) < 36 || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
            if (event.cancelable) event.preventDefault();
            show(current + (dx < 0 ? 1 : -1));
        });
    }
    nav.append(original);
    if (images.length) show(current);
    else img.hidden = nav.hidden = true;
    return { gallery, nav, getPhoto: () => current };
}

// Keep the ordinary photo gallery usable when the viewer has not been requested.
const roomDialog = document.getElementById('room-view');
const roomProgress = document.getElementById('room-progress');
const canView = !!roomDialog?.showModal && 'ResizeObserver' in window;
let viewer, roomData, lastOpen, generation=0;
function roomButton(item, getPhoto, mode) {
    const button = element('button', 'view-room', '3D 看房');
    button.type='button';
    button.setAttribute('aria-label', item.shortName+' 3D 看房');
    button.setAttribute('aria-haspopup','dialog');
    button.hidden=!canView;
    button.onclick=()=>{
        // One history step per visit. Changing the camera updates that step.
        const photo=getPhoto();
        const link=new URL(location.href);
        link.searchParams.set('room',item.id);
        link.searchParams.set('photo',photo+1);
        history.pushState({fromGuide:true},'',link);
        openRoom(item,photo,mode);
    };
    return button;
}
async function openRoom(item, photo, mode) {
    const ticket=++generation;
    lastOpen=document.activeElement;
    if (!viewer) {
        roomProgress.hidden=false;
        roomProgress.textContent='正在加载房间…';
    }
    try {
        roomDialog.showModal();
        const {roomViewer}=await import('./room-viewer.js');
        if (generation!==ticket || !roomDialog.open) return;
        viewer ??= roomViewer(roomDialog,roomData);
        roomProgress.hidden=true;
        viewer.open(item,photo,mode);
    } catch(error) {
        console.error(error);
        document.getElementById('room-ready').hidden=true;
        roomProgress.hidden=false;
        roomProgress.textContent='模型暂时无法加载。关闭后仍可浏览实拍，联网后再试。';
    }
}
document.getElementById('room-close')?.addEventListener('click',()=>roomDialog.close());
roomDialog?.addEventListener('click',event=>{
    if (event.target!==roomDialog)return;
    const rect=roomDialog.getBoundingClientRect();
    if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) roomDialog.close();
});
roomDialog?.addEventListener('close',()=>{
    if (roomDialog.open) return;
    generation++;
    viewer?.close();
    const link=new URL(location.href);
    if (link.searchParams.has('room') && history.state?.fromGuide) {
        history.back();
    } else if (link.searchParams.has('room')) {
        link.searchParams.delete('room');
        link.searchParams.delete('photo');
        link.searchParams.delete('view');
        history.replaceState(null,'',link);
    }
    if (lastOpen && lastOpen!==document.body && document.activeElement===document.body) lastOpen.focus({preventScroll:true});
});
