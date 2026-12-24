// Run with node tools/check-rooms.mjs. Render the actual CPU fallback in memory.
import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import {sites} from '../assets/js/campus-data.js';
import {buildModel} from '../assets/js/campus-model.js';
import {camera,createRenderer} from '../assets/js/campus-renderer.js';
import {activities} from '../assets/js/room-activities.js';
import {study} from '../assets/js/room-study.js';
import {interiorPhotos,preview} from '../assets/js/room-photos.js';
import {rooms} from '../assets/js/room-layouts.js';
import {buildRoom, frame} from '../assets/js/room-mesh.js';
import {software} from '../assets/js/room-software.js';

const page = new URL('../life/accommodation.html', import.meta.url);
const data = JSON.parse(readFileSync(new URL('../assets/data/accommodation.json', page), 'utf8'));
const entries = Object.values(data).flat();
assert.deepEqual(Object.keys(rooms).sort(), entries.map(item => item.id).sort(), '宿舍与模型编号不一致');
assert(entries.length >= 7 && entries.flatMap(item => item.images).length >= 21, '宿舍或实拍数低于现有收录量');

const width = 128, height = 96;
let pixels;
const context = {
    createImageData: (w, h) => ({width:w, height:h, data:new Uint8ClampedArray(w*h*4)}),
    putImageData({data}) {
        // RGB can persist underneath fully transparent pixels between frames.
        pixels = new Uint32Array(data.buffer).map((p, i) => data[4*i+3] ? p : 0);
    }
};
const paint = software({width, height, getContext: () => context});
function render(mesh, mode, cut = false, options = {}) {
    const label = mesh.room.title + ' / ' + mode;
    const orbit = mode === 'orbit';
    const view = {mode, cut, yaw:orbit ? .56 : 0, pitch:orbit ? .75 : 0, zoom:1, dx:0, dy:0, ...options};
    const cam = frame(mesh.room, view, width, height);
    assert([...cam.eye, ...cam.right, ...cam.up, ...cam.forward, cam.kx, cam.ky].every(Number.isFinite), label);
    pixels = null;
    paint(mesh, cam, cut);
    assert(pixels && pixels.some(p => p && p !== pixels[0]), label + ' 未渲染出有效画面');
    return pixels;
}

const originals = new Set();
let sceneCount = 0;
for (const {id, images, coverPhoto=1} of entries) {
    const angles = [];
    assert(images.length, id + ' 缺少实拍');
    assert(Number.isInteger(coverPhoto) && images[coverPhoto-1], id + ' 封面照片不存在');
    for (const url of images) {
        const thumb = preview(url);
        for (const path of [url, thumb]) {
            const file = statSync(new URL(path, page));
            assert(file.isFile() && file.size, id + ' 文件无效 ' + path);
        }
        const original = new URL(url, page).href;
        assert(!originals.has(original), id + ' 重复实拍 ' + url);
        originals.add(original);
    }
    for (const base of rooms[id]) {
        sceneCount++;
        const label = id + ' / ' + base.title;
        assert(base.title && base.note && [base.w, base.d, base.h].every(n => Number.isFinite(n) && n > 0), label);
        const cameras = new Set();
        for (const angle of [base, ...(base.views ?? [])]) {
            const room = {...base, ...angle};
            angles.push(angle.photo);
            assert([room.eye, room.aim].every(p => p.length === 3 && p.every(Number.isFinite)), label);
            assert.notDeepEqual(room.eye, room.aim, label + ' 机位与目标重合');
            assert(room.fov > 0 && room.fov < 180, label + ' 视角无效');
            const camera = JSON.stringify([room.eye, room.aim, room.fov]);
            assert(!cameras.has(camera), label + ' 机位重复');
            cameras.add(camera);
            const mesh = buildRoom(room);
            assert(mesh.buffer.length && mesh.buffer.length % 30 === 0 && mesh.buffer.every(Number.isFinite), label);
            assert.equal(mesh.layers.some(layer => layer.key === 'upper'), !!room.upper, label + ' 上铺开关不匹配');
            render(mesh, 'photo');
            render(mesh, 'orbit');
            const plan = render(mesh, 'plan');
            if (room.upper) assert.notDeepEqual(render(mesh, 'plan', true), plan, label + ' 隐藏上层无变化');
        }
    }
    assert.deepEqual(angles.sort((a, b) => a-b), [...images.keys()], id + ' 实拍与机位未一一对应');
}
// All three furniture views belong to the same room as the aisle.
const dorm = sites.lingang.places[3].room;
assert.equal(dorm, 'outside-g');
for (const site of Object.values(sites)) {
    for (const place of Object.values(site.places)) {
        if (place.room) assert(rooms[place.room], '地图入口缺少房间模型 ' + place.room);
    }
}
// Campus imagery must belong to the selected building, including in the
// standalone guide. In particular Lingang 4 is not the Fenglin residence.
assert.deepEqual(interiorPhotos(sites.lingang.places[3],entries).map(x=>x.photo),[4,5,6]);
assert.equal(sites.lingang.places[4].room,undefined);
// Do not silently upgrade an inferred footprint to a confirmed residence.
const west=sites.fenglin.places[4];
assert.equal(west.room,'inside-b');
assert.equal(west.candidate,'西侧长楼');
assert.match(west.short,/推测/);
assert.match(west.text,/未能确认楼号/);
assert.deepEqual(interiorPhotos(west,entries).map(x=>x.photo),[0]);
assert.equal(sites.fenglin.places[6].room,'inside-c');
assert.equal(sites.fenglin.places[8].room,'inside-a');
// Render the roof anchors using the same depth buffer as the fallback map.
const site=sites.fenglin;
const meshF=buildModel(site);
assert(meshF.length && meshF.length%21===0 && meshF.every(Number.isFinite));
const ctx={
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData(){}
};
const renderer=createRenderer({
    getContext:type=>type==='2d'?ctx:null,
    getBoundingClientRect(){return {left:0,top:0,width:this.width,height:this.height};}
});
for(const [yaw,pitch] of [[site.yaw,site.pitch],[-site.north,Math.PI/2]]) {
    const cam=camera({yaw,pitch,zoom:1,x:0,y:0},800,625,site);
    renderer.render(meshF,cam,0);
    for(const [key,place] of Object.entries(site.places)){
        const id=Number(key);
        const b=site.blocks.find(b=>b[0]===id);
        const point=place.roof || place.point || [b[1],b[2],b[5]*4.15+3];
        const hit=renderer.pick(...cam.screen(...point));
        assert.equal(hit,id,'枫林地图标注落在别的楼上 '+id);
    }
}
console.log('已核对枫林立体和正北俯视图的楼顶及地标落点。');
const venues=[
    [1,'study',study,['阶梯教室 02','北侧休息区']],
    [2,'activities',activities,['乒乓球馆','羽毛球馆','镜面活动室','台球馆']]
];
for (const [id,group,models,labels] of venues) {
    const place=sites.lingang.places[id];
    assert.equal(place.indoor.group,group);
    const photos=interiorPhotos(place,entries);
    assert.deepEqual(photos.map(x=>x.label),labels);
    assert.equal(new Set(photos.map(x=>x.photo)).size,models.length);
    for (const {url,photo,label} of photos) {
        const scene=models.find(room=>room.photo===photo);
        assert.equal(scene?.title,label);
        for (const ref of [url,preview(url)]) assert(statSync(new URL(ref,page)).size,ref);
        const shape=buildRoom(scene);
        assert(shape.buffer.length && shape.buffer.length%30===0 && shape.buffer.every(Number.isFinite),label);
        const photoPixels=render(shape,'photo');
        assert.notDeepEqual(render(shape,'orbit'),photoPixels,label);
        assert.notDeepEqual(render(shape,'plan'),photoPixels,label);
        if (label==='镜面活动室') {
            assert(shape.layers.some(layer=>layer.key==='mirror'));
            assert.notDeepEqual(render(shape,'photo',false,{yaw:.35}),photoPixels);
        }
    }
    console.log('已核对临港 %d 号楼 %d 处实拍、立体与俯视渲染。',id,photos.length);
}
const bedroom = rooms[dorm].find(r => r.walk);
assert(bedroom, '临港缺少整间模型');
assert.deepEqual([bedroom, ...bedroom.views].map(r => r.photo), [4, 5, 6]);
const mesh = buildRoom(bedroom);
let previous;
for (let step = 0; step <= 100; step++) {
    const progress = step/100;
    const {eye} = bedroom.walk(progress);
    const [x,y,z] = eye;
    assert(bedroom.floorParts.some(([a,b,c,d]) => x>=a && y>=b && x<=c && y<=d), '机位偏离过道');
    assert(z > 0 && z < bedroom.h);
    assert(!mesh.solids.some(([lo,hi]) => eye.every((n,i) => n >= lo[i] && n <= hi[i])), '机位进入家具');
    if (previous) assert(Math.hypot(...eye.map((n,i)=>n-previous[i])) < .08, '过道移动不连续');
    previous = eye;
}
const doorway = render(mesh,'inside',false,{progress:0});
const balcony = render(mesh,'inside',false,{progress:1,yaw:Math.PI});
assert.notDeepEqual(doorway, balcony, '转身后画面未变');
mesh.room = {...bedroom, ...bedroom.views[1]};
assert.notDeepEqual(render(mesh,'photo',false,{open:true}), render(mesh,'photo'), '衣柜开门画面未变');
console.log('已检查 %d 处宿舍、%d 个场景、%d 张实拍及对应机位。', entries.length, sceneCount, originals.size);
