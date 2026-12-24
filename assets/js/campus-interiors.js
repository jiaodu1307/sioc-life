import {interiorPhotos,preview} from './room-photos.js';

// The guide and its tiles share one catalog. A failed request can be retried.
const pocket=document.getElementById('pocket-interiors');
const assets=pocket ? JSON.parse(pocket.textContent) : null;
let catalog;
function accommodation() {
    if (assets) return assets.entries;
    catalog??=fetch('../assets/data/accommodation.json')
        .then(response=>{
            if (!response.ok) throw Error('Housing catalog unavailable');
            return response.json();
        })
        .then(data=>Object.values(data).flat())
        .catch(error=>{catalog=null;throw error;});
    return catalog;
}

export function interiorViewer(dialog,onChange,onExit) {
    const get=id=>dialog.querySelector('#space-'+id);
    const image=get('photo');
    let generation=0,stage,models,photos,current,guide;
    function updateMode(room) {
        const item=photos[current];
        get('caption').textContent=item.floor ? item.floor+' · 布局按实拍估算' : room.title;
    }
    function draw(mode) {
        if (!models) return;
        const item=photos[current];
        const ratio=image.complete && image.naturalHeight ? image.naturalWidth/image.naturalHeight : item.ratio;
        stage.choose(models,item.photo,mode,ratio);
        get('status').hidden=true;
        get('ready').hidden=false;
    }
    function choose(index,mode='orbit') {
        current=index;
        const {url,label}=photos[index];
        get('detail').href=photos[index].guide || guide;
        for (const [i,button] of [...get('choices').children].entries()) {
            button.setAttribute('aria-pressed',i===index);
        }
        const original=get('original');
        original.href=url;
        original.hidden=false;
        get('missing').hidden=true;
        image.alt=label+'实拍';
        image.onload=()=>stage?.resize(image.naturalWidth/image.naturalHeight);
        image.onerror=()=>{
            if (!pocket && image.getAttribute('src')!==url) image.src=url;
            else {
                original.hidden=true;
                get('missing').hidden=false;
            }
        };
        image.src=pocket ? assets.previews[url] : preview(url);
        get('ref').hidden=false;
        get('caption').textContent=label;
        onChange(index+1);
        draw(mode);
    }
    async function open(title,place,number) {
        const ticket=++generation;
        models=null;
        get('title').textContent=title;
        get('choices').replaceChildren();
        // Switch halls above the model. Dorm detail choices sit beside the
        // photos they describe, not alongside the camera controls.
        if (place.room) get('ref').after(get('choices'));
        else dialog.querySelector('.space-bar').after(get('choices'));
        get('ready').hidden=get('ref').hidden=true;
        get('status').hidden=false;
        get('status').textContent='正在加载室内模型…';
        get('caption').textContent='';
        get('detail').textContent=place.room?'住宿详情 →':place.indoor.title+'指南 →';
        guide=place.room?'accommodation.html#'+place.room:place.indoor.guide;
        get('detail').href=guide;
        if (!dialog.open) dialog.showModal();
        dialog.scrollTop=0;
        try {
            let angle='orbit';
            const entries=place.room ? await accommodation() : [];
            if (ticket!==generation || !dialog.open) return;
            photos=interiorPhotos(place,entries);
            get('choices').hidden=photos.length===1;
            for (const [i,item] of photos.entries()) {
                const button=document.createElement('button');
                button.type='button';
                button.textContent=item.label;
                button.onclick=()=>{
                    const mode=models ? get('ready').dataset.mode : angle;
                    // A dorm detail should match its photograph. A new hall
                    // keeps the current angle so both plans can be compared.
                    angle=place.room ? 'photo' : mode;
                    choose(i,angle);
                };
                get('choices').append(button);
            }
            choose(Number.isInteger(number)&&photos[number-1] ? number-1 : 0);
            // Keep the photos accessible if the 3D modules fail to load.
            const [{roomStage},layout]=await Promise.all([
                import('./room-stage.js'),
                place.room ? import('./room-layouts.js') :
                    place.indoor.group==='study' ? import('./room-study.js') : import('./room-activities.js')
            ]);
            if (ticket!==generation || !dialog.open) return;
            stage??=roomStage(dialog,get,updateMode);
            models=place.room ? layout.rooms[place.room] : layout[place.indoor.group];
            draw(angle);
        } catch (error) {
            if (ticket!==generation || !dialog.open) return;
            models=null;
            get('status').textContent='暂时无法加载模型，请联网后重试。';
            console.warn(error);
        }
    }
    function close() {
        ++generation;
        stage?.close();
        dialog.close();
    }
    get('close').onclick=onExit;
    dialog.oncancel=e=>{e.preventDefault();onExit();};
    dialog.onclick=e=>{
        if (e.target!==dialog) return;
        const r=dialog.getBoundingClientRect();
        if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) onExit();
    };
    // Read the same public thumbnails used for the interior photos.
    async function cover(place) {
        const entries=place.room ? await accommodation() : [];
        const [{url}]=interiorPhotos(place,entries);
        return pocket ? assets.previews[url] : preview(url);
    }
    return {open,close,cover};
}
