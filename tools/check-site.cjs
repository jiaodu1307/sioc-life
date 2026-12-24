// Run with node tools/check-site.cjs. No server, network or npm install needed.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/^\uFEFF/, '');
const files = new Set(), sparse = new Set(), ids = new Map(), links = [];
const errors = [];

function scan(dir = '') {
    for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
        if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
        const file = path.posix.join(dir, entry.name);
        if (entry.isDirectory()) scan(file);
        else if (entry.isFile()) files.add(file);
    }
}
scan();
// Only skip-worktree entries count as present. Ordinary tracked deletions must fail.
try {
    const index = execFileSync('git', ['ls-files', '-t', '-z'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    for (const row of index.split('\0')) if (row.startsWith('S ')) sparse.add(row.slice(2));
} catch { /* Source archives have no Git index. Check their files directly. */ }

function anchor(page, id) {
    if (!id || ids.get(page)?.has(id)) errors.push(page + ' 缺少或重复的锚点 #' + id);
    else ids.get(page)?.add(id);
}

// Collect before resolving so forward links and dynamically rendered rooms work.
for (const file of files) {
    if (file.endsWith('.html')) {
        ids.set(file, new Set());
        const html = read(file).replace(/<!--[\s\S]*?-->|(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1');
        for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
            for (const [, key, , value] of tag.matchAll(/\s(id|src|href|action|poster|srcset)\s*=\s*(["'])(.*?)\2/gi)) {
                const attr = key.toLowerCase(), url = value.replace(/&amp;/g, '&');
                if (attr === 'id') anchor(file, url);
                else if (attr === 'srcset') {
                    for (const item of url.split(',')) links.push([file, item.trim().split(/\s+/)[0]]);
                } else links.push([file, url]);
            }
        }
    } else if (file.endsWith('.css')) {
        for (const [, url] of read(file).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) links.push([file, url.trim()]);
    } else if (file.endsWith('.js')) {
        for (const [, url] of read(file).matchAll(/\b(?:from\s*|import\s*(?:\(\s*)?)["'](\.\.?\/[^"']+)["']/g)) links.push([file, url]);
    }
}

for (const name of ['accommodation', 'cats', 'food', 'courses']) {
    const file = 'assets/data/' + name + '.json';
    const page = (name === 'courses' ? 'study/' : 'life/') + name + '.html';
    links.push(['index.html', file], ['index.html', page]);
    if (!files.has(file)) continue;
    let data;
    try { data = JSON.parse(read(file)); }
    catch (error) { errors.push(file + ' (' + error.message + ')'); continue; }
    for (const item of Object.values(data).flat()) {
        if (name === 'accommodation') anchor(page, item.id);
        if (name === 'cats') links.push([page, '../assets/images/thumbs/cats/cards/' + path.parse(item.image).name + '.webp', file]);
        for (const image of item.images ?? (item.image ? [item.image] : [])) links.push([page, image, file]);
        for (const resource of item.resources ?? []) {
            // GitHub's raw media URL points to a Git LFS attachment in this repository.
            const url = resource.link?.replace(/^https:\/\/media\.githubusercontent\.com\/media\/[^/]+\/[^/]+\/main\//, '../');
            links.push([page, url, file]);
        }
    }
}

// The galleries derive WebP URLs at runtime, following tools/thumbnails.cjs.
for (const [page, ref, source] of [...links]) {
    const photo = ref?.match(/^(.*\/images\/)(lingang|cats|food|宿舍|dorms)\/(.+)\.jpe?g$/i);
    if (!photo) continue;
    const group = photo[2] === 'dorms' ? '宿舍' : photo[2];
    links.push([page, photo[1] + 'thumbs/' + group + '/' + photo[3] + '.webp', source]);
}

// Static string literals only. JS links resolve relative to the page, not the script.
for (const [script, page] of [['index', 'index.html'], ['campus', 'life/campus.html'], ['campus-data', 'life/campus.html']]) {
    const file = 'assets/js/' + script + '.js';
    if (!files.has(file)) continue;
    for (const [, url] of read(file).matchAll(/["']([\w./-]+\.html#[\w-]+)["']/g)) links.push([page, url, file]);
}

// The Lingang hub is static so its essential directions work on a weak connection.
// Check the repeated floor and meal listings when updating the detailed guides.
const hub = read('life/lingang.html');
const rooms = JSON.parse(read('assets/data/accommodation.json'));
const allocation = rooms.outside.find(r => r.id === 'outside-g')?.allocation;
if (!allocation || !hub.includes(allocation.source)) errors.push('临港住宿来源或日期不一致');
for (const [level, residents] of allocation?.floors || []) {
    if (!hub.includes('<dt>' + level + '</dt><dd>' + residents + '</dd>')) errors.push('临港楼层分配不一致 ' + level);
}
const times = [...read('life/food.html').matchAll(/<dt>(早餐|午餐|晚餐)<\/dt><dd>[^<]+<\/dd>/g)];
if (times.length !== 3 || times.some(([row]) => !hub.includes(row))) errors.push('临港食堂时间不一致');
const gallery = [...hub.matchAll(/class="gallery-item"[^>]* href="([^"]+)"/g)].map(m => m[1]);
if (!gallery.length || new Set(gallery).size !== gallery.length) errors.push('临港图集缺少图片或有重复条目');
for (const [, tag] of hub.matchAll(/(<a\b[^>]*\bdata-photo\b[^>]*>)/g)) {
    if (!gallery.includes(tag.match(/href="([^"]+)"/)?.[1])) errors.push('临港大图缺少对应图集项 ' + tag);
}

let local = 0, skipped = 0;
for (const [page, ref, source = page] of links) {
    try {
        if (!ref || ref === '#') throw new Error('空链接');
        const url = new URL(ref, 'https://site.invalid/' + page);
        if (url.origin !== 'https://site.invalid') continue;
        local++;
        const target = decodeURIComponent(url.pathname.slice(1)).replace(/(^|\/)$/, '$1index.html');
        if (!files.has(target)) {
            if (sparse.has(target)) { skipped++; continue; }
            throw new Error('文件不存在');
        }
        if (url.hash && ids.has(target) && !ids.get(target).has(decodeURIComponent(url.hash.slice(1)))) {
            throw new Error('锚点不存在');
        }
    } catch (error) { errors.push(source + ' → ' + ref + ' (' + error.message + ')'); }
}
console.log('已检查 %d 个页面、%d 处站内引用，其中 %d 处仅核对 Git 稀疏检出记录。', ids.size, local, skipped);
if (errors.length) {
    for (const error of errors) console.error(error);
    process.exitCode = 1;
}
