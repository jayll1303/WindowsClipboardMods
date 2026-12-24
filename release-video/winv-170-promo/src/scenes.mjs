import fs from 'node:fs';
const panels = JSON.parse(fs.readFileSync(new URL('../assets/panels/panels.json', import.meta.url), 'utf8'));
export const DURATION = 50;
export const C = { ink: '#151515', stock: '#c6cad1', cmd: '#a5b4fc', cmdInk: '#151926', cpt: '#0060e8', trm: '#58f985', trmInk: '#010f0b', hot: '#ff5c35', sun: '#ffc93c', pink: '#ffa3c7' };

// The title row as the mod draws it (MakeTitleFrame), or Windows' own.
function title(p) {
  if (!p.title) {
    const ink = p.light ? '#1b1b1b' : '#fff', edge = p.light ? 'rgba(0,0,0,.2)' : 'rgba(255,255,255,.14)';
    return `<div class="pt" style="background:${p.light ? '#f3f3f3' : '#202020'};color:${ink}"><span style="left:14px;top:9px;font-size:12px;line-height:18px">Emoji and more<span class="ncap" style="margin-left:9px;border-color:${edge};"><svg viewBox="0 0 9 9" width="8" height="8" style="vertical-align:-1px"><path fill="currentColor" d="M0 0h4v4H0zM5 0h4v4H5zM0 5h4v4H0zM5 5h4v4H5z"/></svg></span><span class="ncap" style="border-color:${edge}">.</span></span><span style="right:14px;top:9px;font:10px/18px 'Segoe Fluent Icons'">&#xE8BB;</span></div>`;
  }
  const [style, ink, second, inset, text, note] = p.title.split('|');
  const framed = style === 'frame', caps = style === 'caps', size = style === 'plain' ? 12 : 14, top = framed ? 10 : 8;
  const font = framed ? 'Consolas' : "'Segoe UI'";
  const lines = framed ? [4, 8].map(i => `<span style="left:${i}px;right:${i}px;top:${i}px;bottom:0;border:1px solid ${ink};border-bottom:0"></span>`).join('') : '';
  const right = caps ? note.split('+').map(k => `<span class="cap" style="border-color:${second};color:${ink}">${k}</span>`).join('') : note;
  return `<div class="pt" style="background:${p.paint};color:${ink};font-family:${font};font-size:${size}px">${lines}<span style="left:${inset}px;top:${(32 + top - 20) / 2}px;font-weight:${caps ? 600 : 400}">${text}</span><span style="right:${inset}px;top:${(32 + top - 20) / 2}px;color:${framed ? ink : second}">${right}</span></div>`;
}
const panel = (name, extra = '') => {
  const p = panels[name]; if (!p) throw new Error('no panel ' + name);
  return `<div class="panel" data-s="${name}" style="width:${p.width}px;height:${p.height + 32}px;${extra}">${title(p)}<div class="page" style="width:${p.width}px;height:${p.height}px">${p.html}</div></div>`;
};
// A stack holds the states of one panel; the timeline shows one at a time.
const stack = (id, x, y, zoom, names, extra = '') => {
  const p = panels[names[0]];
  return `<div class="scale" style="left:${x}px;top:${y}px;transform:scale(${zoom})"><div class="stack" id="${id}" style="width:${p.width}px;height:${p.height + 32}px;${extra}">${names.map(n => panel(n)).join('')}</div></div>`;
};
const t = (id, x, y, size, text, extra = '', cls = '') => `<div class="t ${cls}" id="${id}" style="${x < 0 ? `right:${-x}px` : `left:${x}px`};top:${y}px;font-size:${size}px;${extra}">${text}</div>`;
const key = (id, x, y, w, label, cls = '') => `<div class="key ${cls}" id="${id}" style="left:${x}px;top:${y}px;width:${w}px"><i></i><b>${label}</b></div>`;
const clip = (id, start, end, body, bg = '') => `<div id="${id}" class="clip" data-start="${start}" data-duration="${+(end - start).toFixed(3)}" data-track-index="1" style="${bg ? 'background:' + bg : ''}">${body}</div>`;
const Z = 2.35, PX = (1920 - 360 * Z) / 2;

const hook = clip('hook', 0, 4, [
  ['h1', C.stock, C.ink, 'This<br>is', 'Win<br>+V.', 'stock'],
  ['h2', C.cmd, C.cmdInk, 'So<br>is', 'this.', 'command-tall'],
  ['h3', C.cpt, '#fff', 'And', 'this.', 'compact'],
  ['h4', C.trm, C.trmInk, 'And', 'this.', 'terminal-tall'],
].map(([id, bg, ink, l, r, p]) => `<div class="world" id="${id}" style="background:${bg};color:${ink}">${t(id + 'l', -(1920 - PX + 44), 330, 204, l, '', 'r')}${t(id + 'r', 1920 - PX + 44, 330, 204, r)}${stack(id + 'p', PX, 96, Z, [p])}</div>`).join(''));

const name = clip('name', 4, 6.3, `${t('n1', 70, 40, 372, 'Win+V')}${t('n2', 70, 372, 372, 'Panel')}${t('n3', 70, 704, 372, 'Tweaks')}${t('n4', -76, 60, 190, '1.7.0', 'color:#fff')}`, C.hot);

const lost = clip('lost', 6, 8, `<div class="fill" id="lost-w" style="background:${C.sun}">${t('l1', 80, 290, 160, 'You<br>copied it.')}${t('l2', 80, 590, 160, 'Somewhere.', '')}${stack('lost-p', 1130, 60, 2, ['long'])}</div>`);
const type = clip('type', 8, 10.5, `${t('y1', 80, 150, 270, 'Just<br>type.')}${t('y2', 80, 150, 270, 'Hit<br>Enter.')}
${key('kg', 84, 740, 190, 'G')}${key('ki', 298, 740, 190, 'I')}${key('kt', 512, 740, 190, 'T')}${key('ke', 84, 740, 420, 'Enter')}
${stack('type-p', 850, -60, 2.8, ['search-0', 'search-1', 'search-2', 'search-3'])}`, C.sun);
const pasted = clip('pasted', 10.5, 12, `<div class="t mono" id="p1" style="left:90px;top:400px;font-size:148px;color:${C.sun}">git rebase --continue<span id="caret" style="display:inline-block;width:12px;height:140px;margin-left:12px;vertical-align:-22px;background:#fff"></span></div>${t('p2', 96, 610, 74, 'Enter pastes the first match.', 'color:#fff', 'sub')}`, C.ink);

const quick = clip('quick', 12, 16, `<div class="fill" id="quick-cam">${stack('quick-p', 120, 30, 1.68, ['fit-6'])}</div>
${t('q1', 860, 130, 250, 'Hold Alt.')}${t('q2', 860, 130, 250, 'Press 4.')}
${key('ka', 868, 700, 330, 'Alt')}${key('k4', 1230, 700, 200, '4')}
<div class="fill" id="flood" style="background:${C.hot}">${t('q3', 64, 330, 420, '#FF5C35', 'color:#fff')}${t('q4', 84, 770, 80, 'Pasted when you let go. Works for Alt+1 to Alt+9.', '', 'sub')}</div>`, '#fff');

const pins = clip('pins', 16, 17.75, `${stack('pins-p', 1010, 60, 2.4, ['pins-all', 'pins-only'])}
${key('kw', 84, 90, 250, 'Win')}${key('kl', 362, 90, 230, 'Alt')}${key('kv', 620, 90, 190, 'V')}${t('i1', 80, 440, 190, 'Only<br>your pins.')}`, C.pink);
const label = clip('label', 17.75, 20, `${stack('label-p', 790, -40, 3, ['label-0', 'label-edit', ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => 'label-type-' + n), 'label-done'])}${t('b1', 80, 320, 225, 'Name<br>them.')}
<svg id="cursor" viewBox="0 0 24 24" style="position:absolute;left:0;top:0;width:110px;height:110px"><path d="M4 2v18l4.6-4.4 3 7 3.2-1.4-3-6.8H18z" fill="#fff" stroke="#151515" stroke-width="1.3" stroke-linejoin="round"/></svg>`, C.pink);

const fit = clip('fit', 20, 23, `
<div class="world" id="f1" style="background:${C.hot}">${stack('f1p', 90, 60, 3.1, ['tabs-0', 'tabs-1', 'tabs-2', 'tabs-3'])}${t('f1t', 1260, 360, 200, 'Fewer<br>tabs.', 'color:#fff')}</div>
<div class="world" id="f2" style="background:#fff">${t('f2t', 80, 330, 250, 'More<br>clips.')}<div id="f2c" class="stack" style="left:1090px;top:24px;width:612px;height:1056px;overflow:hidden;border-radius:14px">${stack('f2p', 0, 0, 1.7, ['fit-6'])}</div></div>
<div class="world" id="f3" style="background:${C.sun}">${t('f3t', 80, 330, 250, 'Any<br>size.')}${stack('f3p', 830, 130, 2, ['small', 'large'])}${stack('f3w', 780, 130, 2, ['wide'])}</div>`, C.hot);
const held = clip('held', 23, 24, `${t('c1', -(1920 - 580 + 34), 420, 160, 'Dead', '', 'r')}${t('c2', 1920 - 580 + 34, 420, 160, 'center.')}${t('c3', -(1920 - 580 + 34), 420, 175, 'New<br>in', '', 'r')}${t('c4', 1920 - 580 + 34, 420, 175, '1.7.0')}${stack('held-p', 580, 131, 2.1111, ['tabs-3'])}`, C.stock);

const command = clip('command', 24, 26, `
<div class="world" id="m1" style="background:${C.cmd};color:${C.cmdInk}">${t('m1t', 70, 120, 200, 'Command')}${t('m1s', 84, 400, 84, 'Built for<br>the keyboard.', '', 'sub')}${stack('m1p', 1110, 40, 2.13, ['command-tall', 'command-tall-2', 'command-tall-3'])}</div>
<div class="world" id="m2" style="background:#fff;color:${C.cmdInk}">${t('m2t', 70, 120, 200, 'Command')}${t('m2s', 84, 400, 84, 'Dark or light,<br>like Windows.', '', 'sub')}${stack('m2p', 1110, 40, 2.13, ['command-light-tall'])}</div>`, C.stock);
const rowsC = [['Images.', 'command-tall'], ['Links.', 'command-tall-2'], ['Commands.', 'command-tall-3'], ['Colors.', 'command-tall-4']];
const kinds = clip('kinds', 26, 28, `<div class="fill" style="height:560px;background:#151926">${stack('kinds-p', 60, 0, 5, rowsC.map(r => r[1]))}</div>${rowsC.map(([w], i) => t('k' + i + 't', 70, 660, 318, w)).join('')}`, C.cmd);

const compact = clip('compact', 28, 29.5, `${t('o1', -70, 120, 200, 'Compact', '', 'r')}${t('o2', -78, 350, 84, 'One line per clip.', '', 'sub r')}${stack('compact-p', 70, 80, 2.3, ['compact', 'compact-2', 'compact-3', 'compact-4', 'compact-5'])}`, C.cpt).replace('style="background:' + C.cpt, 'style="color:#fff;background:' + C.cpt);
const versus = clip('versus', 29.5, 32, `<div class="world" id="v1" style="right:960px;background:${C.stock}">${t('v1t', 116, 56, 140, 'Windows: 3')}${stack('v1p', 120, 222, 2, ['stock'])}</div>
<div class="world" id="v2" style="left:960px;background:${C.cpt};color:#fff">${t('v2t', 116, 56, 140, 'Compact: 9')}${stack('v2p', 120, 222, 2, ['compact'])}</div>`, C.cpt);

const terminal = clip('terminal', 32, 33.5, `${t('r1', 70, 120, 232, 'Terminal')}${t('r2', 84, 400, 84, 'Green on black.<br>Always.', '', 'sub')}${stack('terminal-p', 1090, 60, 2.2, ['terminal-tall', 'terminal-tall-2', 'terminal-tall-3', 'terminal-tall-4', 'terminal-tall-5', 'terminal-tall-6', 'terminal-tall-7'])}`, C.trm).replace('style="background:', `style="color:${C.trmInk};background:`);
const prompt = clip('prompt', 33.5, 36, `<div class="fill" id="r-cam">${stack('r-p', 60, 0, 5, ['terminal-tall', 'terminal-tall-2', 'terminal-tall-3', 'terminal-tall-4', 'terminal-tall-5', 'terminal-tall-6', 'terminal-tall-7'])}</div><div class="world" style="top:700px;background:${C.trm};color:${C.trmInk}">${t('r3', 70, 86, 236, 'A code for every kind.', 'font-size:178px')}</div>`, C.trmInk);

const pick = clip('pick', 36, 38, [['command', C.cmd, C.cmdInk], ['compact', C.cpt, '#fff'], ['terminal', C.trm, C.trmInk]].map(([n, bg, ink], i) => `<div class="world" id="x${i}" style="background:${bg};color:${ink}">${t(`x${i}l`, -(1920 - PX + 34), 420, 214, 'Pick', '', 'r')}${t(`x${i}r`, 1920 - PX + 34, 420, 214, 'one.')}${stack(`x${i}p`, PX, 96, Z, [n + '-tall'].map(k => k === 'compact-tall' ? 'compact' : k))}</div>`).join(''));
const three = clip('three', 38, 40, [['command', C.cmd, C.cmdInk, 'Same'], ['compact', C.cpt, '#fff', 'handy'], ['terminal', C.trm, C.trmInk, 'tricks.']].map(([n, bg, ink, a], i) => `<div class="world" id="e${i}" style="left:${i * 640}px;right:${1280 - i * 640}px;background:${bg};color:${ink}">${t(`e${i}t`, 46, 60, 190, a)}${stack(`e${i}p`, 41, 290, 1.55, ['', '-1', '-2', '-3'].map(s => n + '-six' + s))}</div>`).join(''), C.cpt);

// Names and choices as the mod's settings page lists them.
const settings = [['Clipboard theme', 'Terminal'], ['Panel position', 'Center'], ['Panel width (%)', '150'], ['Minimum visible items', '3'], ['Maximum visible items', '9'], ['Minimum text lines', '1'], ['Maximum text lines', '5'], ['Scale content with the panel', 'On'], ['Clipboard item size (%)', '140'], ['Hide “Emoji” tab', 'On'], ['Hide “GIF” tab', 'On'], ['Hide “Kaomoji” tab', 'On'], ['Hide “Symbols” tab', 'On'], ['Hide “Most recently used” tab', 'On'], ['Pinned button', 'On'], ['Shortcut', 'Win+Alt+V'], ['Clipboard search box', 'On'], ['Quick-paste with Alt+1 to Alt+9', 'On']];
const tune = clip('tune', 40, 44, `${t('u1', 70, 60, 520, '19', 'font-size:640px')}${t('u2', 90, 690, 190, 'settings.')}<div id="list" style="position:absolute;left:930px;right:80px;top:0">${settings.map(([a, b]) => `<div class="set"><span>${a}</span><span>${b}</span></div>`).join('')}</div>
<div class="fill" id="opt" style="background:${C.ink};color:#fff">${t('u3', 80, 210, 210, 'Even Incognito<br>copies.', '')}${t('u4', 90, 700, 80, 'Chrome and Edge. Off until you turn it on.', `color:${C.sun}`, 'sub')}</div>`, '#fff');

const end = clip('end', 44, DURATION, `${key('ew', 84, 96, 440, 'Win')}${t('ep', 552, 96, 230, '+')}${key('ev', 716, 96, 260, 'V')}${t('z1', 74, 385, 232, 'Panel<br>Tweaks')}
${t('z2', 84, 845, 78, 'Free. Find it in Windhawk.', 'color:#fff', 'sub')}${t('z3', 84, 940, 60, 'windhawk.net', '', 'sub')}
<div class="fill" id="end-ps">${stack('ep1', 1090, 200, 1.75, ['command-tall'])}${stack('ep2', 1310, 400, 1.75, ['compact'])}${stack('ep3', 1530, 600, 1.75, ['terminal-tall'])}</div>`, C.hot);

export const scenes = [hook, name, lost, type, pasted, quick, pins, label, fit, held, command, kinds, compact, versus, terminal, prompt, pick, three, tune, end].join('\n');
