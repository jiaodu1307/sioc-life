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
    const details = element('div');
    details.id = 'details-container';
    details.append(element('h2','section-title','住宿详情'));
    const lingang = document.getElementById('lingang-grid');
    for (const group of ['inside', 'outside']) {
        const grid = document.getElementById(group + '-grid');
        grid.replaceChildren();
        for (const item of data[group]) {
            const card = element('article', 'dorm-card');
            const title = element('h3', 'dorm-title');
            const jump = element('a', '', item.name);
            jump.href = '#' + item.id;
            title.append(jump);
            const intro = element('div', 'dorm-info');
            intro.append(title, element('p', 'dorm-details', item.summary));

            const section = element('section', 'accommodation-section');
            const panel = element('details','dorm-panel');
            panel.id = item.id;
            panel.append(element('summary','',item.name),section);
            const info = element('div', 'dorm-details');
            if (item.allocation) info.append(floorGuide(item.allocation));
            for (const [key, value] of Object.entries(item.details)) {
                const line = element('p');
                line.append(element('strong', '', key), '　', value);
                info.append(line);
            }

            const [cover, album, getPhoto] = roomGalleries(item);
            card.append(cover, intro, roomButton(item,getPhoto));
            info.append(roomButton(item,getPhoto));
            section.append(album, info);
            if (lingang && item.id === 'outside-g') {
                const map=element('a','building-link','园区 3D · 3 号楼 →');
                map.href='campus.html?campus=lingang&place=3&focus=1';
                const zone=element('a','building-link','临港专区 →');
                zone.href='lingang.html#dorm';
                jump.textContent='3 号楼 · 楼层与入住';
                intro.append(map,zone);
                lingang.append(card);
            } else grid.append(card);
            if(item.id==='outside-g') details.children[0].after(panel);
            else details.append(panel);
        }
    }
    document.querySelector('main .comments-section').before(details);
    // Re-open a collapsed room for both bookmarked and repeated in-page links.
    function openPanel() {
        const panel=document.getElementById(location.hash.slice(1));
        if (panel?.classList.contains('dorm-panel')) panel.open=true;
        panel?.scrollIntoView();
    }
    window.addEventListener('hashchange',openPanel);
    document.addEventListener('click',event=>{
        const link=event.target.closest('a[href^="#"]');
        if(link && link.hash===location.hash) openPanel();
    });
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

// Keep the selected photo when jumping from a card to its details. Each view
// has just one lazy image, so the other slides make no requests until selected.
function roomGalleries({ id, name, images, coverPhoto = 1 }) {
    let current = 0;
    const views = [createView(false), createView(true)];

    function show(index) {
        current = (index + images.length) % images.length;
        const original = images[current];
        const preview = original.replace(/\/images\/(?:宿舍|dorms)\//, '/images/thumbs/宿舍/')
            .replace(/\.jpe?g$/i, '.webp');
        for (const { photo, img, count, unavailable, detail } of views) {
            photo.href = detail ? original : '#' + id;
            photo.hidden = false;
            unavailable.hidden = true;
            img.alt = name + '，第 ' + (current + 1) + ' 张，共 ' + images.length + ' 张';
            img.onerror = () => {
                if (img.getAttribute('src') !== original) {
                    img.src = original;
                } else {
                    photo.hidden = true;
                    unavailable.hidden = false;
                }
            };
            img.src = preview;
            if (count) count.textContent=(current+1)+' / '+images.length;
        }
    }

    function createView(detail) {
        const gallery = element('div', 'image-gallery');
        const photo = element('a', 'gallery-photo');
        const img = new Image();
        img.loading = 'lazy';
        img.decoding = 'async';
        img.draggable = false;
        photo.append(img);
        if (detail) {
            photo.target = '_blank';
            photo.rel = 'noopener noreferrer';
            photo.append(element('span', 'gallery-original', '查看原图 ↗'));
        } else {
            photo.title = '查看住宿详情';
        }
        const unavailable = element('div', 'no-image-placeholder', '这张照片暂时无法显示');
        gallery.append(photo, unavailable);

        let count;
        if (images.length > 1 && !detail) {
            gallery.append(element('span','photo-count',images.length+' 张实拍'));
        }
        if (images.length > 1 && detail) {
            const nav = element('div', 'gallery-nav');
            nav.setAttribute('role', 'group');
            nav.setAttribute('aria-label', name + '照片');
            count=element('span','gallery-count');
            count.setAttribute('aria-live','polite');
            function step(label,sign,delta) {
                const button=element('button','gallery-step',sign);
                button.type='button';
                button.setAttribute('aria-label',label);
                button.onclick=()=>show(current+delta);
                return button;
            }
            nav.append(step('上一张','‹',-1),count,step('下一张','›',1));
            gallery.append(nav);
            gallery.addEventListener('keydown', event => {
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                event.preventDefault();
                show(current + (event.key === 'ArrowLeft' ? -1 : 1));
            });

            let start;
            gallery.addEventListener('touchstart', event => {
                start = event.touches.length === 1 ? event.touches[0] : null;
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
        return { gallery, photo, img, count, unavailable, detail };
    }

    if (images.length) show(coverPhoto - 1);
    else for (const view of views) view.photo.hidden = true;
    return [...views.map(view => view.gallery),()=>current];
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
