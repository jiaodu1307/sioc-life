// A small per-site cache for public text and thumbnails. Never store query strings,
// course downloads, full-size photos, third-party resources or partial responses.
const scope = self.registration.scope;
const prefix = 'sioc-life:' + scope + ':';
const version = prefix + '10';
const allowed = /^(?:index\.html|life\/(?:accommodation|campus|cats|food|entertainment|fenglin|lingang|transportation|pocket)\.html|study\/(?:courses|resources)\.html|assets\/(?:js\/[\w-]+\.js|css\/[\w-]+\.css|data\/(?:accommodation|cats|food|courses)\.json|images\/(?:(?:mark|campus)\.svg|apple-touch-icon\.png)|images\/thumbs\/(?:lingang|宿舍|food|cats)\/[^?#]+\.webp))$/;
function canonical(input) {
    const url = new URL(input, scope);
    if (!url.href.startsWith(scope)) return null;
    let file;
    try { file = decodeURIComponent(url.href.slice(scope.length).split(/[?#]/)[0]) || 'index.html'; }
    catch { return null; }
    if (!allowed.test(file) || file.includes('..') || file.includes('\\')) return null;
    if (url.search && !file.endsWith('.html')) return null;
    return new URL(file, scope).href;
}

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const old = (await caches.keys()).filter(key=>key.startsWith(prefix) && key!==version);
        await Promise.all(old.map(key=>caches.delete(key)));
        await self.clients.claim();
    })());
});

async function update(key, warm=false) {
    const res = await fetch(key, {cache:warm?'force-cache':'default', credentials:'omit'});
    if (res.status===200 && !res.redirected && !/no-store|private/i.test(res.headers.get('cache-control') || '')) {
        const copy = res.clone();
        try { await (await caches.open(version)).put(key,copy); }
        catch { /* Storage quota must not break normal online requests. */ }
    }
    return res;
}

// Seed from the first page before it was controlled. Use the browser's HTTP cache.
self.addEventListener('message', event => {
    if (!event.source?.url.startsWith(scope) || event.data?.type!=='warm' || !Array.isArray(event.data.paths)) return;
    const keys = new Set(event.data.paths.slice(0,80).map(canonical).filter(Boolean));
    event.waitUntil(Promise.allSettled([...keys].map(key=>update(key,true))));
});

self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method!=='GET' || req.headers.has('range') || req.headers.has('authorization') ||
        req.cache==='no-store' || req.cache==='only-if-cached') return;
    const key = canonical(req.url);
    if (!key) return;
    const cached = caches.open(version).then(cache=>cache.match(key)).catch(()=>null);
    // On explicit reload, prefer the current version. Otherwise render the last
    // good copy straight away, refreshing it in the background when online.
    const fresh = update(key).catch(()=>null);
    event.waitUntil(fresh);
    event.respondWith((async () => {
        const hit = await cached;
        if (hit && !['reload','no-cache'].includes(req.cache)) return hit;
        const res = await fresh;
        if (res && res.status < 500) return res;
        if (hit || res) return hit || res;
        if (req.mode!=='navigate') return Response.error();
        return new Response('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>暂时离线</title><main style="max-width:34em;margin:15vh auto;padding:24px;font:17px/1.8 system-ui;color:#174540"><h2>暂时离线</h2><p>这页还没有保存。请联网后重试，或返回已看过的页面。</p><a href="'+scope+'">生活指南首页</a></main></html>', {status:503,headers:{'Content-Type':'text/html;charset=utf-8'}});
    })());
});
