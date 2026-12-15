// Optional build step for maintainers. Run from the repository root with sharp installed.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

async function build() {
    const base = 'assets/images';
    for (const group of ['lingang', 'cats/主页', 'food']) {
        const folder = path.join(base, group);
        const out = path.join(base, 'thumbs', group);
        fs.mkdirSync(out, { recursive: true });
        for (const name of fs.readdirSync(folder).filter(name => /\.jpg$/i.test(name))) {
            const src = path.join(folder, name);
            const dest = path.join(out, path.parse(name).name + '.webp');
            await sharp(src).autoOrient()
                .resize({ width: 760, height: 960, fit: 'inside', withoutEnlargement: true })
                .webp({ quality: 78 }).toFile(dest);
        }
    }
}
build().catch(error => { console.error(error); process.exitCode = 1; });
