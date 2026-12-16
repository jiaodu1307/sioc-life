// Optional build step for maintainers. Use --dorms to rebuild only accommodation previews.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const base = 'assets/images';

async function thumbnail(src, dest) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    await sharp(src).autoOrient()
        .resize({ width: 760, height: 960, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 78 }).toFile(dest);
}

async function build() {
    if (!process.argv.includes('--dorms')) {
        for (const group of ['lingang', 'cats/主页', 'food']) {
            const folder = path.join(base, group);
            for (const name of fs.readdirSync(folder).filter(name => /\.jpg$/i.test(name))) {
                const dest = path.join(base, 'thumbs', group, path.parse(name).name + '.webp');
                await thumbnail(path.join(folder, name), dest);
            }
        }
    }

    // Only build photos already listed on the public page, including the Lingang folder.
    const rooms = Object.values(require('../assets/data/accommodation.json')).flat();
    for (const photo of new Set(rooms.flatMap(room => room.images))) {
        const match = photo.match(/^\.\.\/assets\/images\/(?:宿舍|dorms)\/([^/]+)\/([^/]+)\.jpe?g$/i);
        if (!match || match[1] === '..' || photo.includes('\\')) throw Error('Invalid dorm photo: ' + photo);
        const dest = path.join(base, 'thumbs', '宿舍', match[1], match[2] + '.webp');
        await thumbnail(path.join('life', photo), dest);
    }
}
build().catch(error => { console.error(error); process.exitCode = 1; });
