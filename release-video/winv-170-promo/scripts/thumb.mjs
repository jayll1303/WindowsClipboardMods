// Draws the 1280x720 YouTube thumbnail from the built page's own panels: node scripts/thumb.mjs
import fs from 'node:fs'; import path from 'node:path'; import puppeteer from 'puppeteer-core';
const root = path.resolve(import.meta.dirname, '..');
const chromeDir = path.join(process.env.USERPROFILE, '.cache/hyperframes/chrome/chrome-headless-shell');
const exe = fs.readdirSync(chromeDir).sort().reverse().map(d => path.join(chromeDir, d, 'chrome-headless-shell-win64/chrome-headless-shell.exe')).find(fs.existsSync);
const browser = await puppeteer.launch({ executablePath: exe, headless: 'shell', args: ['--allow-file-access-from-files', '--force-color-profile=srgb'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
await page.goto('file:///' + path.join(root, 'index.html').replace(/\\/g, '/')); await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => {
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:9999;overflow:hidden;font-family:Archivo;background:#a5b4fc';
  const slab = (x, w, bg, name, px, scale) => {
    const s = document.createElement('div'); s.style.cssText = `position:absolute;left:${x}px;width:${w}px;top:0;bottom:0;overflow:hidden;background:${bg}`;
    const h = document.createElement('div'); h.className = 'scale'; h.style.cssText = `left:${px}px;top:206px;transform:scale(${scale})`;
    const p = document.querySelector(`.panel[data-s="${name}"]`).cloneNode(true); p.style.display = 'block'; h.append(p); s.append(h); box.append(s);
  };
  slab(0, 427, '#a5b4fc', 'command-six', 8, 1.14); slab(427, 426, '#0060e8', 'compact', 8, 1.14); slab(853, 427, '#58f985', 'terminal-six', 8, 1.14);
  for (const [x, text, ink] of [[22, 'This', '#151926'], [447, 'is still', '#fff'], [872, 'Win+V.', '#010f0b']]) {
    const t = document.createElement('div'); t.className = 't'; t.textContent = text; t.style.cssText = `left:${x}px;top:52px;font-size:124px;color:${ink}`; box.append(t);
  }
  document.body.append(box);
});
fs.mkdirSync(path.join(root, 'out'), { recursive: true });
await page.screenshot({ path: path.join(root, 'out/thumbnail.png') });
await browser.close();
