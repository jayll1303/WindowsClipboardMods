// Loads the mod's real page script with Windows' own CSS (the page that
// tests/run-scaling-tests.ps1 -Owner writes), puts the panel in each state the
// film shows and freezes its DOM with computed styles, so the film draws the
// panel itself, sharp at any zoom. Usage: node scripts/capture-panels.mjs [name…]
import fs from 'node:fs'; import path from 'node:path'; import puppeteer from 'puppeteer-core';
const root = path.resolve(import.meta.dirname, '..');
const only = process.argv.slice(2);
const chromeDir = path.join(process.env.USERPROFILE, '.cache/hyperframes/chrome/chrome-headless-shell');
const exe = fs.readdirSync(chromeDir).sort().reverse().map(d => path.join(chromeDir, d, 'chrome-headless-shell-win64/chrome-headless-shell.exe')).find(fs.existsSync);
const image = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(root, 'assets/clip-image.svg')).toString('base64');

// Every clip is made up.
const IMG = { id: 'g-image', kind: 'image', label: 'Image' }, URL = { id: 'g-url', label: 'https://windhawk.net' },
  CMD = { id: 'g-cmd', label: 'git rebase --continue' }, HEX = { id: 'g-hex', label: '#FF5C35' },
  NOTE = { id: 'g-note', label: 'Standup moved to 10:30' }, FILE = { id: 'g-file', kind: 'file', label: 'Preview not available' },
  TRIP = { id: 'g-trip', label: 'Lands 18:40, gate B12' }, STAT = { id: 'g-stat', label: 'git status' },
  BUILD = { id: 'g-build', label: 'npm run build' }, LIST = { id: 'g-list', label: 'Oat milk, coffee, basil, two lemons' },
  NO = { id: 'g-label', label: 'Hi! Thanks so much for asking.\nI can’t take this on right now,\nbut please keep me in mind.', pinned: true },
  WIFI = { id: 'g-pin2', label: 'Guest table is under “Ollie”, 7 pm', pinned: true }, PIN3 = { id: 'g-pin3', label: 'docker compose up -d', pinned: true };
const LABEL = { 'g-label': 'Polite no' };
const mixed = [IMG, URL, CMD, HEX, NO, NOTE, FILE, TRIP, STAT, BUILD, LIST];
const typed = [NOTE, URL, CMD, HEX, TRIP, STAT, NO, LIST, BUILD];
const base = { hidden: ['gif', 'kaomoji'], keepScale: false, contentWidth: 360, contentHeight: 368, itemScale: 100, minItems: 1, maxItems: 0,
  minLines: 3, maxLines: 3, hideTabRow: false, theme: '', pinnedView: true, pinnedButton: true, clipboardSearch: false, quickPaste: true };
const search = { clipboardSearch: true };
const type = text => p => p.evaluate(t => { const i = document.querySelector('.winv-search-input'); i.value = t; i.dispatchEvent(new Event('input', { bubbles: true })); window.__winvPanelTweaks.runPassSync(); }, text);
const pinnedOn = p => p.evaluate(() => { const s = window.__winvPanelTweaks; s.pinnedOnly = true; s.runPassSync(); const r = [...document.querySelectorAll('li[ux-test-class]')].find(x => x.offsetHeight); r && r.focus(); s.runPassSync(); });
const focusRow = id => p => p.evaluate(i => { const r = document.querySelector(`li[data-clip="${i}"]`); r.focus(); window.__winvPanelTweaks.runPassSync(); }, id);
const blur = p => p.evaluate(() => { document.activeElement && document.activeElement.blur(); });
const menu = (id, edit) => p => p.evaluate((i, e) => {
  const row = document.querySelector(`li[data-clip="${i}"]`), icon = '<span class="clipboard-history-items-list-item-action-icon" style="font-family:Segoe Fluent Icons,Segoe MDL2 Assets">';
  const m = document.createElement('ul'); m.className = 'clipboard-history-items-list-item-actions-secondary-view js-tabstop-container';
  m.innerHTML = '<li role="cell" class="clipboard-history-items-list-item-action" tabindex="-1" aria-label="Paste as text">' + icon + '&#xE77F;</span></li><div class="clipboard-history-items-list-item-action-separator"></div><li role="cell" class="clipboard-history-items-list-item-action" tabindex="-1" aria-label="Delete">' + icon + '&#xE74D;</span></li>';
  row.appendChild(m); row.focus(); window.__winvPanelTweaks.runPassSync();
  if (e) { m.querySelector('.winv-preview-edit-cell').click(); window.__winvPanelTweaks.runPassSync(); }
}, id, edit);
const draft = text => p => p.evaluate(t => { const i = document.querySelector('.winv-preview-editor input, .winv-preview-editor textarea'); i.value = t; i.dispatchEvent(new Event('input', { bubbles: true })); }, text);
const off = { pinnedView: false, pinnedButton: false, quickPaste: false, hidden: [] };
const six = { hidden: ['recent', 'emoji', 'gif', 'kaomoji', 'symbol'], hideTabRow: true, keepScale: true, minItems: 6, maxItems: 6 };
const rows = (name, count) => Object.fromEntries(['g-image', 'g-url', 'g-cmd', 'g-hex', 'g-label', 'g-note', 'g-file'].slice(1, count).map((id, i) => [name + '-' + (i + 2), focusRow(id)]));
const LONG = ['Standup moved to 10:30', 'https://windhawk.net', 'Lands 18:40, gate B12', '#FF5C35', 'npm run build', 'Oat milk, coffee, basil, two lemons', 'See you at the usual place', 'Order no. 0000-1234', 'git status', '9 × 13 inch pan, 180 °C, 25 min', 'Can you resend the slides?', 'const total = items.length;', 'Bay 4, second row on the left', 'Happy birthday, legend!', 'git rebase --continue'].map((label, i) => ({ id: 'g-long' + i, label }));
const all = ['recent', 'emoji', 'gif', 'kaomoji', 'symbol'];

// Each page: options and the steps after which the panel is frozen.
const pages = [
  { config: off, items: mixed, steps: { 'stock': null } },
  { config: { ...off }, light: true, items: mixed, steps: { 'stock-light': null } },
  { config: search, items: typed, steps: Object.fromEntries(['', 'g', 'gi', 'git', 'git r'].map((t, i) => ['search-' + i, type(t)])) },
  { config: {}, items: typed, steps: { 'badges': blur, 'badges-3': focusRow('g-cmd') } },
  { config: {}, items: [NOTE, CMD, NO, HEX, WIFI, URL, PIN3, STAT], labels: LABEL, steps: { 'pins-all': null, 'pins-only': pinnedOn } },
  { config: {}, items: [NO, CMD, NOTE, HEX], steps: { 'label-0': null, 'label-menu': menu('g-label'), 'label-edit': p => p.evaluate(() => { document.querySelector('.winv-preview-edit-cell').click(); window.__winvPanelTweaks.runPassSync(); }),
      ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ['label-type-' + n, draft('Polite no'.slice(0, n))])) } },
  { config: {}, items: [NO, CMD, NOTE, HEX], labels: LABEL, steps: { 'label-done': null } },
  ...[['gif', 'kaomoji'], ['gif', 'kaomoji', 'symbol'], ['gif', 'kaomoji', 'symbol', 'emoji'], all].map((hidden, i) => ({ config: { hidden, hideTabRow: i === 3 }, items: typed, steps: { ['tabs-' + i]: null } })),
  { config: { hidden: all, hideTabRow: true, keepScale: true, minItems: 3, maxItems: 3 }, items: typed, steps: { 'fit-3': null } },
  { config: { hidden: all, hideTabRow: true, keepScale: true, minItems: 6, maxItems: 6 }, items: typed, steps: { 'fit-6': null } },
  { config: { hidden: all, hideTabRow: true, keepScale: true }, width: 540, items: typed, steps: { 'wide': null } },
  { config: { itemScale: 60 }, items: typed, steps: { 'small': null } },
  { config: { itemScale: 140 }, items: typed, steps: { 'large': null } },
  ...['command', 'compact', 'terminal'].flatMap(theme => [
    { theme, config: search, items: mixed, labels: LABEL, steps: { [theme]: null, [theme + '-2']: focusRow('g-url'), [theme + '-3']: focusRow('g-cmd'), [theme + '-4']: focusRow('g-hex'), [theme + '-5']: focusRow('g-label'), [theme + '-search']: type('git'), [theme + '-pins']: async p => { await type('')(p); await pinnedOn(p); } } }]),
  ...['command', 'command-light'].map(name => ({ theme: 'command', light: name !== 'command', config: { ...search, ...six }, items: mixed, labels: LABEL, steps: { [name + '-tall']: null, ...(name === 'command' ? rows('command-tall', 5) : {}) } })),
  { theme: 'terminal', config: { ...search, ...six, minItems: 7, maxItems: 7 }, items: mixed, labels: LABEL, steps: { 'terminal-tall': null, ...rows('terminal-tall', 7) } },
  ...['command', 'compact', 'terminal'].map(theme => ({ theme, config: { ...search, ...six }, items: mixed, labels: LABEL, steps: { [theme + '-six']: null, [theme + '-six-1']: type('g'), [theme + '-six-2']: type('gi'), [theme + '-six-3']: type('git') } })),
  { config: { ...six, minItems: 15, maxItems: 15 }, items: LONG, steps: { 'long': null } },
].filter(p => !only.length || Object.keys(p.steps).some(k => only.includes(k)));

const source = fs.readFileSync(path.join(root, 'fixture/page.html'), 'utf8').replace(/\r\n/g, '\n');
const G = 'style="font-family:\'Segoe Fluent Icons\',\'Segoe MDL2 Assets\'"';
const tab = (id, glyph) => `<li role="none"><div class="navigation-menu-item" id="navigation-menu-item-container-${id}"><span class="navigation-menu-item-text" ${G}>&#x${glyph};</span></div></li>\n`;
function build(p) {
  const dark = '--foreground-primary-rest-color:#ffffff;--foreground-secondary-rest-color:#c5c5c5;--history-card-item-background:#2b2b2b;--history-card-item-content-floating-background:#2d2d2d;--history-card-item-border-color:rgba(255,255,255,.08);--search-box-background:#2d2d2d;--system-accent-color:#4cc2ff;--text-on-accent-color:#000000';
  const light = '--foreground-primary-rest-color:#1b1b1b;--foreground-secondary-rest-color:#5f5f5f;--history-card-item-background:#ffffff;--history-card-item-content-floating-background:#ffffff;--history-card-item-border-color:rgba(0,0,0,.06);--search-box-background:#ffffff;--system-accent-color:#005fb8;--text-on-accent-color:#ffffff';
  const g = { theme: p.theme || '', owner: 'new', config: { ...base, ...p.config, theme: p.theme || '' }, tokens: p.light ? light : dark, light: !!p.light, longClips: false, panelWidth: p.width || 360, items: p.items, labels: p.labels || {}, image };
  let s = source;
  const swap = (from, to) => { if (!(from instanceof RegExp ? from.test(s) : s.includes(from))) throw new Error('fixture changed: ' + from); s = s.replace(from, () => to); };
  swap(/window\.__winvGallery=\{[^\n]*?\};<\/script>/, `window.__winvGallery=${JSON.stringify(g)};</script>`);
  swap("if (gallery.longClips) items =", "items = gallery.items; sampleImage = function () { return gallery.image; }; if (gallery.longClips) items =");
  swap(/var galleryLabels = [^\n]*/, 'var galleryLabels = gallery.labels;');
  swap("li.className = 'expanded", "li.setAttribute('data-clip', entry.id); li.className = 'expanded");
  swap('lake-cabin.jpg', 'ridge-at-dusk.jpg'); swap('Project notes.docx', 'Trip budget.xlsx');
  swap(/<li role="none"><div class="navigation-menu-item" id="navigation-menu-item-container-favorites">[\s\S]*?<\/li>\n/, tab('recent', 'E728'));
  swap(/<li role="none"><div class="navigation-menu-item" id="navigation-menu-item-container-emoji">[\s\S]*?<\/li>\n/, tab('emoji', 'E76E') + tab('gif', 'F4A9') + tab('kaomoji', 'ED59') + tab('symbol', 'ED58'));
  swap('background:#202020;', p.light ? 'background:#f3f3f3;' : 'background:#202020;');
  return s;
}

function freeze(name) {
  const drop = /^(animation|transition|cursor|perspective|will-change|-webkit-(locale|user|tap|app|font-smoothing|print)|user-select|(min-|max-)?(inline|block)-size|inset-|margin-(block|inline)|padding-(block|inline)|border-(block|inline|start|end)|overflow-(block|inline|anchor|clip)|overscroll|scroll|caret|speak|orphans|widows|contain|interactivity|touch|pointer|ime|zoom|unicode-bidi|text-size|d$|x$|y$|r$|cx$|cy$|rx$|ry$|timeline|view-|corner|page|break|offset|object-view|dynamic|reading|field|app-|math|ruby|quotes|image-rendering|appearance)/;
  const inherited = /^(color$|-webkit-text|font|line-height|letter-spacing|word|white-space|text-(align|indent|transform|rendering|shadow|wrap)|visibility|list-style|direction|tab-size|hyphens|overflow-wrap)/;
  const probe = document.createElement('iframe'); document.documentElement.appendChild(probe);
  const blank = probe.contentDocument.body.appendChild(probe.contentDocument.createElement('div'));
  const zero = {}; for (const k of probe.contentWindow.getComputedStyle(blank)) zero[k] = probe.contentWindow.getComputedStyle(blank).getPropertyValue(k);
  delete zero.width; delete zero.height;
  const styleOf = (cs, parent, extra, fits) => {
    const o = {};
    for (const k of cs) {
      if (drop.test(k) || k.startsWith('--')) continue;
      const v = cs.getPropertyValue(k);
      if (inherited.test(k) && parent ? v === parent.getPropertyValue(k) : v === zero[k]) continue;
      o[k] = v;
    }
    if (cs.display === 'inline') { delete o.width; delete o.height; }
    // Text that fits in the page must not gain an ellipsis or a break from rounding.
    if (fits) { delete o['text-overflow']; o['white-space'] = 'pre'; }
    delete o['flex-grow']; delete o['flex-shrink']; delete o['flex-basis'];
    if (o.width || o.height) o['flex-shrink'] = '0';
    if (o.position === 'fixed') o.position = 'absolute';
    for (const k of ['overflow-x', 'overflow-y']) if (/auto|scroll/.test(o[k] || '')) o[k] = 'hidden';
    if (!o.transform) delete o['transform-origin'];
    return Object.entries({ ...o, ...extra }).map(([k, v]) => k + ':' + v).join(';');
  };
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const q = s => s.replace(/"/g, '&quot;');
  const walk = (el, parent) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || ['SCRIPT', 'STYLE', 'IFRAME'].includes(el.tagName)) return '';
    const cls = String(el.className || '').split(/\s+/).filter(Boolean);
    let data = cls.length ? ` data-c="${q(cls.join(' '))}"` : '';
    if (el.dataset && el.dataset.clip) data += ` data-row="${el.dataset.clip}"`;
    if (el.tagName === 'IMG') return `<img src="assets/clip-image.svg" alt="" style="${q(styleOf(cs, parent, { display: cs.display === 'inline' ? 'inline-block' : cs.display, width: cs.width, height: cs.height }))}">`;
    if (el.tagName === 'INPUT') {
      // Terminal's placeholder is in its ink, the others are dimmed.
      const value = el.value, color = cs.color + (value || el.placeholder.endsWith('\u2588') ? '' : ';opacity:.6');
      return `<div data-c="input" style="${q(styleOf(cs, parent, { display: 'flex', 'align-items': 'center', 'white-space': 'pre' }))}"><span data-c="value" style="color:${color}">${esc(value || el.placeholder)}</span></div>`;
    }
    const pseudo = which => {
      const ps = getComputedStyle(el, '::' + which); let c = ps.content;
      if (!c || c === 'none' || c === 'normal' || ps.display === 'none') return '';
      c = c.replace(/attr\(([\w-]+)\)/g, (_, a) => JSON.stringify(el.getAttribute(a) || '')).replace(/" "/g, '').replace(/^"|"$/g, '').replace(/\\"/g, '"');
      return `<span data-c="${which}" style="${q(styleOf(ps, cs, { display: ps.display }))}">${esc(c)}</span>`;
    };
    const kids = [...el.childNodes].map(n => n.nodeType === 3 ? (n.nodeValue.trim() || /pre/.test(cs.whiteSpace) ? esc(n.nodeValue) : (n.nodeValue && cs.display === 'inline' ? ' ' : '')) : n.nodeType === 1 ? walk(n, cs) : '').join('');
    const range = document.createRange(); range.selectNodeContents(el);
    const texts = [...el.childNodes].filter(n => n.nodeType === 3 && n.nodeValue.trim());
    const fits = texts.length > 0 && el.scrollWidth <= el.clientWidth + 1 && new Set([...range.getClientRects()].map(b => Math.round(b.top / 6))).size === 1;
    return `<div${data} style="${q(styleOf(cs, parent, { display: cs.display, ...(el.tagName === 'BUTTON' && !/flex/.test(cs.display) ? { display: 'flex', 'align-items': 'center', 'justify-content': 'center' } : {}) }, fits))}">${pseudo('before')}${kids}${pseudo('after')}</div>`;
  };
  const html = walk(document.body, null);
  probe.remove();
  return { html, width: innerWidth, height: innerHeight };
}

const browser = await puppeteer.launch({ executablePath: exe, headless: 'shell', args: ['--force-color-profile=srgb', '--font-render-hinting=none', '--hide-scrollbars'] });
const out = {}, css = new Map();
const short = html => html.replace(/ style="([^"]*)"/g, (_, s) => { if (!css.has(s)) css.set(s, 'pz-' + css.size.toString(36)); return ` class="${css.get(s)}"`; });
async function run(p) {
  const page = await browser.newPage(); const names = Object.keys(p.steps).join(',');
  page.on('pageerror', e => console.log(names, 'PAGE ERROR', e.message));
  await page.setViewport({ width: p.width || 360, height: 368, deviceScaleFactor: 2 });
  const file = path.join(root, 'fixture', Object.keys(p.steps)[0] + '.html'); fs.writeFileSync(file, build(p));
  await page.goto('file:///' + file.replace(/\\/g, '/'));
  // EdgeHTML's host reads the page's messages from a frame navigation and its
  // placeholder has a prefix; Chrome needs both in its own way.
  await page.evaluate(() => {
    const a = scalingAssets, from = "storeFrame().src = 'about:blank#winv-panel-tweaks.preview:' + encodeURIComponent(JSON.stringify({", at = a.script.indexOf(from);
    if (at < 0) throw new Error('message bridge changed');
    const end = a.script.indexOf('}));', at);
    a.script = a.script.slice(0, at) + '(function (m) { setTimeout(function () { window.__winvTestPreviewStoreMessage(m); }, 0); })(JSON.stringify({' + a.script.slice(at + from.length, end) + a.script.slice(end);
    a.script = a.script.split('::-ms-input-placeholder').join('::placeholder');
  });
  await page.evaluate(() => { window.__done = null; Promise.resolve(window.runPreviewTests()).then(r => { window.__done = r; }, e => { window.__done = { fatal: String(e.stack || e) }; }); });
  let r; const resize = async () => { const s = await page.evaluate(() => { const v = window.__winvHostResize || ''; window.__winvHostResize = ''; return v; }); if (s) { const [w, h] = s.split(',').map(Number); await page.setViewport({ width: w, height: h, deviceScaleFactor: 2 }); } };
  for (let i = 0; i < 600 && !(r = await page.evaluate(() => window.__done)); i++) { await resize(); await new Promise(r => setTimeout(r, 25)); }
  if (!r || r.fatal || r.errors.length) throw new Error(names + ': ' + JSON.stringify(r));
  for (const [name, step] of Object.entries(p.steps)) {
    if (step) { await step(page); await new Promise(r => setTimeout(r, 200)); }
    await page.evaluate(() => { document.querySelectorAll('.expanded-view-content').forEach(e => { e.scrollTop = 0; }); });
    const f = await page.evaluate(freeze, name);
    out[name] = { html: short(f.html), width: f.width, height: f.height, paint: r.owner.paint, title: r.owner.title, light: !!p.light };
    await page.screenshot({ path: path.join(root, 'out/live', name + '.png') });
  }
  await page.close(); fs.unlinkSync(file);
}
fs.mkdirSync(path.join(root, 'out/live'), { recursive: true });
const queue = [...pages]; await Promise.all([0, 1, 2, 3].map(async () => { for (let p; (p = queue.shift());) await run(p); }));
await browser.close();
const names = Object.keys(out).sort();
if (!only.length) {
  fs.writeFileSync(path.join(root, 'assets/panels/panels.json'), JSON.stringify(Object.fromEntries(names.map(n => [n, out[n]])), null, 1));
  fs.writeFileSync(path.join(root, 'assets/panels/panels.css'), [...css].map(([s, c]) => `.${c}{${s.replace(/&quot;/g, '"').replace(/&amp;/g, '&')}}`).join('\n'));
}
for (const n of names) console.log(n, out[n].width + 'x' + out[n].height, out[n].html.length, out[n].paint, out[n].title);
console.log(css.size, 'styles');
