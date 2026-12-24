// Writes index.html from the captured panels, src/film.css, src/scenes.mjs and src/timeline.js.
import fs from 'node:fs'; import path from 'node:path';
import { scenes, DURATION } from '../src/scenes.mjs';
const root = path.resolve(import.meta.dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
fs.copyFileSync(path.join(root, 'node_modules/gsap/dist/gsap.min.js'), path.join(root, 'assets/gsap.min.js'));
const audio = fs.existsSync(path.join(root, 'assets/audio/mix.wav')) ? `<audio id="mix" data-start="0" data-duration="${DURATION}" data-track-index="90" data-volume="1" src="assets/audio/mix.wav"></audio>` : '';
fs.writeFileSync(path.join(root, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Win+V Panel Tweaks 1.7.0</title>
<script src="assets/gsap.min.js"></script>
<style>${read('src/film.css')}\n${read('assets/panels/panels.css')}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DURATION}" data-width="1920" data-height="1080" data-fps="60">
${scenes}
${audio}
</div>
<script>${read('src/timeline.js')}</script></body></html>`);
console.log('index.html', Math.round(fs.statSync(path.join(root, 'index.html')).size / 1024) + ' KB');
