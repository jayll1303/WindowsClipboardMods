// Draws the frozen panels alone for a pixel comparison with the live captures.
import fs from 'node:fs'; import path from 'node:path'; import puppeteer from 'puppeteer-core';
const root = path.resolve(import.meta.dirname, '..');
const chromeDir = path.join(process.env.USERPROFILE, '.cache/hyperframes/chrome/chrome-headless-shell');
const exe = fs.readdirSync(chromeDir).sort().reverse().map(d => path.join(chromeDir, d, 'chrome-headless-shell-win64/chrome-headless-shell.exe')).find(fs.existsSync);
const panels = JSON.parse(fs.readFileSync(path.join(root, 'assets/panels/panels.json'))), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(panels);
fs.mkdirSync(path.join(root, 'out/frozen'), { recursive: true });
const browser = await puppeteer.launch({ executablePath: exe, headless: 'shell', args: ['--allow-file-access-from-files', '--force-color-profile=srgb', '--font-render-hinting=none'] });
const page = await browser.newPage();
fs.writeFileSync(path.join(root, 'verify.html'), `<!doctype html><meta charset="utf-8"><style>${read('src/film.css')}${read('assets/panels/panels.css')}</style><body>${names.map(n => `<div class="page" id="v-${n}" style="display:none;position:absolute;left:0;top:0;overflow:hidden;width:${panels[n].width}px;height:${panels[n].height}px">${panels[n].html}</div>`).join('')}`);
await page.setViewport({ width: 540, height: 1400, deviceScaleFactor: 2 });
await page.goto('file:///' + path.join(root, 'verify.html').replace(/\\/g, '/')); await page.evaluate(() => document.fonts.ready);
for (const n of names) {
  await page.evaluate(n => { document.querySelectorAll('.page').forEach(p => { p.style.display = p.id === 'v-' + n ? '' : 'none'; }); }, n);
  await page.screenshot({ path: path.join(root, 'out/frozen', n + '.png'), clip: { x: 0, y: 0, width: panels[n].width, height: panels[n].height } });
}
await browser.close(); fs.unlinkSync(path.join(root, 'verify.html'));
