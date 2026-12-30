// Copies the self-hosted Latin font and builds an SVG sprite from Phosphor icons (MIT).
// Run after `npm install`: node scripts/build-assets.mjs
// The Korean font (assets/fonts/tellover-ko.woff2) is a subset of Pretendard (OFL) and is kept in the repository.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const nm = path.join(root, 'node_modules');
const out = path.join(root, 'assets');
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });

const font = path.join(nm, '@fontsource-variable/libre-franklin');
fs.copyFileSync(path.join(font, 'files/libre-franklin-latin-wght-normal.woff2'), path.join(out, 'fonts/libre-franklin.woff2'));
fs.copyFileSync(path.join(font, 'LICENSE'), path.join(out, 'fonts/OFL-libre-franklin.txt'));

const icons = path.join(nm, '@phosphor-icons/core/assets/bold');
const names = ['microphone', 'stop', 'eye', 'eye-slash', 'check', 'x', 'question', 'arrow-counter-clockwise', 'highlighter', 'warning-circle', 'arrow-up-left', 'note-pencil'];
const inner = (name) => fs.readFileSync(path.join(icons, `${name}-bold.svg`), 'utf8').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
fs.writeFileSync(path.join(out, 'icons.svg'), `<svg xmlns="http://www.w3.org/2000/svg">\n${names.map((n) => `<symbol id="${n}" viewBox="0 0 256 256">${inner(n)}</symbol>`).join('\n')}\n</svg>\n`);
fs.copyFileSync(path.join(nm, '@phosphor-icons/core/LICENSE'), path.join(out, 'LICENSE-phosphor.txt'));
fs.writeFileSync(path.join(out, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" rx="40" fill="#20419a"/><g fill="#fff" transform="translate(32 32) scale(.75)">${inner('check')}</g></svg>\n`);
console.log('assets ready');
