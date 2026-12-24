// Fast stills without a render: node scripts/stills.mjs prefix scale time…
import fs from 'node:fs'; import path from 'node:path'; import puppeteer from 'puppeteer-core';
const root = path.resolve(import.meta.dirname, '..'), [prefix, scale, ...times] = process.argv.slice(2);
const chromeDir = path.join(process.env.USERPROFILE, '.cache/hyperframes/chrome/chrome-headless-shell');
const exe = fs.readdirSync(chromeDir).sort().reverse().map(d => path.join(chromeDir, d, 'chrome-headless-shell-win64/chrome-headless-shell.exe')).find(fs.existsSync);
const browser = await puppeteer.launch({ executablePath: exe, headless: 'shell', args: ['--allow-file-access-from-files', '--force-color-profile=srgb'] });
const page = await browser.newPage(); page.on('pageerror', e => console.log('PAGE ERROR', e.message)); page.on('requestfailed', r => console.log('FAILED', r.url().slice(0, 120)));
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: +scale });
await page.goto('file:///' + path.join(root, 'index.html').replace(/\\/g, '/')); await page.evaluate(() => document.fonts.ready);
fs.mkdirSync(path.join(root, 'out/s'), { recursive: true });
for (const t of times.map(Number)) {
  await page.evaluate(t => { document.querySelectorAll('.clip').forEach(c => { const s = +c.dataset.start; c.style.display = t >= s - 1e-6 && t < s + +c.dataset.duration - 1e-6 ? '' : 'none'; }); window.__timelines.main.seek(t, false); }, t);
  await page.screenshot({ path: path.join(root, 'out/s', prefix + t.toFixed(3).padStart(6, '0') + '.jpg'), type: 'jpeg', quality: 85 });
}
await browser.close();
