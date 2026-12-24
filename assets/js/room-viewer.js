import {sites} from './campus-data.js';
import {rooms} from './room-layouts.js';
import {captions,proportions,preview} from './room-photos.js';
import {roomStage} from './room-stage.js';

export function roomViewer(dialog,data) {
    const get=id=>dialog.querySelector('#room-'+id);
    const image=get('photo'),list=get('list');
    let item;
    const stage=roomStage(dialog,get,updateMode);

    const locations=new Map();
    for(const [campus,site] of Object.entries(sites)) {
        for(const [id,place] of Object.entries(site.places)) {
            if(!place.room)continue;
            locations.set(place.room,{
                label:place.candidate?'楼位推测 →':place.unlocated?'园区导览 →':campus==='lingang'?'定位 3 号楼 →':(place.title||id+' 号楼')+'位置 →',
                url:'campus.html?campus='+campus+'&place='+id+(place.unlocated || place.candidate?'':'&focus=1')
            });
        }
    }
    for (const entry of data) {
        const whole=rooms[entry.id].some(r=>r.walk);
        list.add(new Option(whole?'临港 · 整间':entry.shortName,entry.id));
        if(whole)list.add(new Option('临港 · 样板间','sample'));
    }

    function updateMode(room,mode) {
        const whole=!!room.walk;
        get('label').textContent=whole ? (mode==='photo' ? captions[item.id][room.photo] : '3 号楼 · 双人间') : room.title;
        get('note').textContent=room.note;
        get('photos').querySelectorAll('button').forEach(button=>{
            const active=(!whole || mode==='photo') && Number(button.dataset.photo)===room.photo;
            button.setAttribute('aria-pressed',String(active));
        });
        const url=new URL(location.href);
        url.searchParams.set('room',item.id);
        if(whole && mode!=='photo')url.searchParams.delete('photo');
        else url.searchParams.set('photo',room.photo+1);
        if(mode==='orbit')url.searchParams.delete('view');
        else url.searchParams.set('view',mode);
        if(location.href!==url.href)history.replaceState(history.state,'',url);
    }

    function choose(index,mode) {
        stage.choose(rooms[item.id],index,mode,proportions[item.id]?.[index]);
        const original=item.images[index];
        get('original').href=original;
        get('original').hidden=false;
        get('missing').hidden=true;
        image.alt=item.shortName+' · '+captions[item.id][index]+'实拍';
        image.onload=()=>stage.resize(image.naturalWidth/image.naturalHeight);
        image.onerror=()=>{
            if(image.getAttribute('src')!==original) image.src=original;
            else {
                get('original').hidden=true;
                get('missing').hidden=false;
            }
        };
        image.src=preview(original);
    }

    function open(entry,index=-1,mode) {
        item=entry;
        const photo=Number.isInteger(index) && entry.images[index] ? index : (entry.coverPhoto || 1)-1;
        const suite=rooms[entry.id].find(r=>r.walk);
        const combined=suite && photo>=suite.photo;
        list.value=suite && !combined ? 'sample' : entry.id;
        get('detail').href='#'+entry.id;
        get('ready').hidden=false;
        const campus=get('campus');
        const match=locations.get(entry.id);
        campus.hidden=!match;
        if(match){
            campus.href=match.url;
            campus.textContent=match.label;
        }
        const options=[];
        for(const [i,url] of entry.images.entries()) {
            if(suite && (i>=suite.photo)!==combined)continue;
            const button=document.createElement('button');
            button.type='button';
            button.dataset.photo=i;
            button.textContent=captions[entry.id][i];
            if(combined) {
                const thumb=new Image();
                thumb.src=preview(url);
                thumb.alt='';
                thumb.onerror=()=>thumb.remove();
                button.prepend(thumb);
            }
            button.onclick=()=>choose(i,'photo');
            options.push(button);
        }
        get('photos').replaceChildren(...options);
        get('photos').hidden=options.length<2;
        choose(photo,mode==='photo'||mode==='plan'||(combined && mode==='inside') ? mode : 'orbit');
        dialog.scrollTop=0;
    }
    get('detail').onclick=event=>{
        event.preventDefault();
        // Replace the viewer entry with the requested details. Back should
        // not restore a closed viewer with a stale room query.
        const url=new URL(location.href);
        for (const field of ['room','photo','view']) url.searchParams.delete(field);
        url.hash=item.id;
        history.replaceState(null,'',url);
        dialog.close();
        const panel=document.getElementById(item.id);
        panel.open=true;
        panel.querySelector('summary').focus({preventScroll:true});
        panel.scrollIntoView();
    };
    list.onchange=()=>{
        if(list.value==='sample')open(data.find(entry=>entry.id==='outside-g'),0);
        else open(data.find(entry=>entry.id===list.value));
    };
    return {open,close:stage.close};
}
