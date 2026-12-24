// node tools/mirror.cjs --check  |  node tools/mirror.cjs ../sioc-life-mirror
// Follow published references only. Never copy the whole checkout or upload anything.
const fs = require('node:fs');
const path = require('node:path');
const root = fs.realpathSync(path.resolve(__dirname, '..'));
const courseHost = 'https://jiaodu1307.github.io/sioc-life/public/courses/';
const files = new Set([
    'index.html', 'study/courses.html', 'study/resources.html',
    ...['accommodation', 'campus', 'cats', 'entertainment', 'fenglin', 'food', 'lingang', 'pocket', 'transportation']
        .map(name => 'life/' + name + '.html'),
    ...['courses', 'accommodation', 'cats', 'food'].map(name => 'assets/data/' + name + '.json')
]);
const textFiles = new Map();
let attachments = 0;

function addAsset(from, ref) {
    if (!ref || /^(?:[a-z]+:|\/|#)/i.test(ref)) return;
    const file = path.posix.join(path.posix.dirname(from), ref.split(/[?#]/)[0]);
    if (!/^(?:assets\/(?:css\/[\w-]+\.css|js\/[\w-]+\.js|images\/.+\.(?:svg|png|jpe?g|webp))|study\/templates\/[\w-]+\.md)$/i.test(file)) return;
    files.add(file);
    // The galleries construct previews from the original image path at runtime.
    const image = file.match(/^assets\/images\/(lingang|cats|food|宿舍|dorms)\/(.+)\.jpe?g$/i);
    if (image) {
        const group = image[1] === 'dorms' ? '宿舍' : image[1];
        files.add('assets/images/thumbs/' + group + '/' + image[2] + '.webp');
        if (group === 'cats') files.add('assets/images/thumbs/cats/cards/' + path.posix.basename(image[2]) + '.webp');
    }
}

function prepare(file, text) {
    if (file.endsWith('.html')) {
        text = text.replace(/<button\b[^>]*\bid=["']load-comments["'][^>]*>[\s\S]*?<\/button>/gi, '');
        const html = text.replace(/<!--[\s\S]*?-->/g, '');
        for (const [, ref] of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) addAsset(file, ref);
    } else if (file.endsWith('.css')) {
        for (const [, ref] of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) addAsset(file, ref.trim());
    } else if (file.endsWith('.js')) {
        if (file === 'assets/js/common.js') {
            text = text.replace(/^ *\/\/ mirror:omit:start\s*$[\s\S]*?^ *\/\/ mirror:omit:end\s*$/gm, '');
            if (/mirror:omit:|giscus\.app|serviceWorker\.register/.test(text)) {
                throw Error('请检查 common.js 的镜像排除标记，评论组件和原站缓存不应随镜像发布。');
            }
        }
        if (file === 'assets/js/course-index.js') {
            // Treat original-site attachments as searchable files, including their format and filename.
            const local = '!resource.isExternal';
            if (!text.includes(local)) throw Error('课程索引逻辑已变化，请检查镜像下载链接。');
            text = text.replaceAll(local, local + " || resource.link.startsWith('" + courseHost + "')");
        }
        for (const [, ref] of text.matchAll(/\b(?:from\s*|import\s*(?:\(\s*)?)["'](\.\.?\/[^"']+)["']/g)) addAsset(file, ref);
    } else if (file.endsWith('.json')) {
        const data = JSON.parse(text);
        // Photos in the catalog use the paths of their rendering pages, not those of the JSON.
        const page = 'life/' + path.basename(file, '.json') + '.html';
        for (const item of Object.values(data).flat()) {
            for (const image of item.images ?? (item.image ? [item.image] : [])) addAsset(page, image);
            for (const resource of item.resources ?? []) {
                if (/^https:\/\//.test(resource.link)) continue;
                const prefix = '../public/courses/';
                if (!resource.link.startsWith(prefix)) throw Error('无法处理的附件路径 ' + resource.link);
                resource.link = courseHost + resource.link.slice(prefix.length);
                resource.isExternal = true; // Open across origins without relying on the download attribute.
                attachments++;
            }
        }
        return JSON.stringify(data, null, 2) + '\n';
    }
    return text;
}

function destination(name) {
    if (process.argv.length !== 3 || !name || (name.startsWith('-') && name !== '--check')) {
        throw Error('用法：node tools/mirror.cjs --check 或 node tools/mirror.cjs ../sioc-life-mirror');
    }
    if (name === '--check') return null;
    const resolved = path.resolve(name);
    const output = path.join(fs.realpathSync(path.dirname(resolved)), path.basename(resolved));
    const relative = path.relative(root, output);
    if (!path.isAbsolute(relative) && !relative.startsWith('..' + path.sep)) throw Error('请指定仓库外的新目录。');
    if (fs.existsSync(output)) throw Error('目标已存在，请另选新目录。');
    return output;
}

function build(output) {
    let bytes = 0;
    // Adding a dependency to the Set schedules it for the same pass, exactly once.
    for (const file of files) {
        const source = path.join(root, file);
        if (/[\\:]|(^|\/)\./.test(file) || fs.realpathSync(source) !== source || !fs.statSync(source).isFile()) {
            throw Error('非普通站点文件 ' + file);
        }
        let size = fs.statSync(source).size;
        if (/\.(html|js|json|css)$/.test(file)) {
            const text = prepare(file, fs.readFileSync(source, 'utf8').replace(/^\uFEFF/, ''));
            textFiles.set(file, text);
            size = Buffer.byteLength(text);
        }
        if (size > 25 * 1024 * 1024) throw Error('单文件超过 25 MiB，请先压缩或改用原站链接 ' + file);
        bytes += size;
    }
    if (output) {
        fs.mkdirSync(output);
        for (const file of files) {
            const target = path.join(output, file);
            fs.mkdirSync(path.dirname(target), { recursive: true });
            if (textFiles.has(file)) fs.writeFileSync(target, textFiles.get(file), { flag: 'wx' });
            else fs.copyFileSync(path.join(root, file), target, fs.constants.COPYFILE_EXCL);
        }
    }
    console.log('%s · %d 个文件，%s MiB，%d 个课程附件指向原站。', output || '只检查，未写入', files.size, (bytes / 1048576).toFixed(2), attachments);
}

try { build(destination(process.argv[2])); }
catch (error) { console.error(error.message); process.exitCode = 1; }
