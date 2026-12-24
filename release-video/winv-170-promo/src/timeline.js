/* 120 BPM: a beat is 0.5 s (30 frames), a bar 2 s. Times are film seconds. */
const tl = gsap.timeline({ paused: true });
const F = 1 / 60;
/* Moves start 3 frames before their beat, so the frame on the beat (the cut) already has its picture. */
const PRE = 3 * F;
const from = (el, at, a, b, d, ease) => tl.fromTo(el, a, { ...b, duration: d, ease: ease || 'expo.out' }, at > PRE ? at - PRE : at);
const show = (el, at) => tl.set(el, { display: 'block' }, at);
const hide = (el, at) => tl.set(el, { display: 'none' }, at);
/* Shows one state of a stack from each time on. */
const states = (id, list) => {
  const all = [...document.querySelectorAll('#' + id + '>.panel')];
  gsap.set(all, { display: 'none' });
  list.forEach(([name, at]) => {
    const next = document.querySelector('#' + id + '>.panel[data-s="' + name + '"]');
    if (!next) throw new Error(id + ' has no state ' + name);
    if (!at) { gsap.set(next, { display: 'block' }); return; }
    tl.set(all.filter(p => p !== next), { display: 'none' }, at); tl.set(next, { display: 'block' }, at);
  });
};
const press = (id, at, up) => { tl.fromTo('#' + id + ' b', { y: 0 }, { y: 20, duration: 3 * F, ease: 'power3.in' }, at - 2 * F); tl.to('#' + id + ' b', { y: 0, duration: .16, ease: 'back.out(2)' }, up || at + .1); };
const appear = (el, at) => { gsap.set(el, { opacity: 0 }); tl.set(el, { opacity: 1 }, at); };
const pop = (el, at, d) => { appear(el, at); from(el, at, { scale: .82 }, { scale: 1 }, d || .3, 'back.out(1.8)'); };
/* Words slide out from behind an edge; the wrapper is the word itself, clipped. */
const wipe = (el, at, dir, d) => { appear(el, at); from(el, at, { x: (dir || -1) * 160, clipPath: dir > 0 ? 'inset(-10% 100% -10% 0%)' : 'inset(-10% 0% -10% 100%)' }, { x: 0, clipPath: 'inset(-10% -5% -10% -5%)' }, d || .32); };
const rise = (el, at, d) => { appear(el, at); from(el, at, { y: 120, clipPath: 'inset(0% -5% 100% -5%)' }, { y: 0, clipPath: 'inset(-10% -5% -12% -5%)' }, d || .34); };

/* Hook: one sentence, four panels. */
from('#h1p', 0, { y: 90, scale: 1.09 }, { y: 0, scale: 1 }, .5);
from('#h1l', 0, { x: -26 }, { x: 0 }, .45);
appear('#h1r', .5); from('#h1r', .5, { x: 110 }, { x: 0 }, .3);
tl.to('#h1p', { scale: .955, duration: .3, ease: 'power2.in' }, 1.2);
[['#h2', 1.5], ['#h3', 2.5], ['#h4', 3.25]].forEach(([w, at]) => {
  gsap.set(w, { display: 'none' }); show(w, at);
  from(w, at, { clipPath: 'inset(96px 537px 0px 537px round 20px)' }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }, .22, 'power3.out');
  from(w + 'p', at, { scale: 1.1 }, { scale: 1 }, .32);
  from(w + 'l', at, { x: 90 }, { x: 0 }, .3); from(w + 'r', at, { x: -90 }, { x: 0 }, .3);
});
hide('#h1', 1.75); hide('#h2', 2.75); hide('#h3', 3.5);
tl.to('#h4', { scale: 1.12, duration: .2, ease: 'power3.in' }, 3.8);

/* Name. */
wipe('#n1', 4, 1, .26); wipe('#n2', 4.5, -1, .26); wipe('#n3', 5, 1, .26); pop('#n4', 5.5, .25);
tl.to('#n1,#n2,#n3,#n4', { y: -1080, duration: .3, ease: 'power3.in' }, 5.84);

/* Lost in the list, then search. */
from('#lost-w', 6, { y: 1080 }, { y: 0 }, .24, 'power3.out');
rise('#l1', 6.12); rise('#l2', 7);
from('#lost-p', 6, { y: 260 }, { y: -900 }, 2, 'power1.inOut');
from('#type-p', 8, { scale: 1.06 }, { scale: 1 }, .3);
states('type-p', [['search-0', 0], ['search-1', 8.5], ['search-2', 8.75], ['search-3', 9]]);
rise('#y1', 8.02, .3); tl.set('#y1', { opacity: 0 }, 9.75); rise('#y2', 9.75, .26);
['kg', 'ki', 'kt'].forEach((k, i) => { pop('#' + k, 8.12 + i * .05, .25); press(k, 8.5 + i * .25); tl.set('#' + k, { opacity: 0 }, 9.75); });
pop('#ke', 9.8, .25); press('ke', 10.5, 11);
from('#p1', 10.5, { x: 500 }, { x: 0 }, .3); rise('#p2', 11, .3);
[10.95, 11.45].forEach(at => { tl.set('#caret', { opacity: 0 }, at); tl.set('#caret', { opacity: 1 }, at + .25); });

/* Quick-paste: the pasted color fills the frame. */
from('#quick-p', 12, { x: -240 }, { x: 0 }, .4);
rise('#q1', 12.05); pop('#ka', 12.15); press('ka', 12.5, 14);
tl.set('#q1', { opacity: 0 }, 13); rise('#q2', 13, .3); pop('#k4', 13, .22); press('k4', 13.5, 13.7);
tl.fromTo('#quick-cam', { scale: 1, transformOrigin: '420px 640px' }, { scale: 1.16, duration: .5, ease: 'power3.inOut' }, 13);
tl.fromTo('#flood', { clipPath: 'circle(0px at 300px 640px)' }, { clipPath: 'circle(1900px at 300px 640px)', duration: .42, ease: 'power2.in' }, 13.92);
from('#q3', 14.1, { scale: .7, transformOrigin: '0% 50%' }, { scale: 1 }, .4, 'back.out(1.3)'); rise('#q4', 14.6);

/* Pins and labels. */
from('#pins-p', 16, { y: 360 }, { y: 0 }, .38);
states('pins-p', [['pins-all', 0], ['pins-only', 16.75]]);
[['kw', 16.1], ['kl', 16.17], ['kv', 16.24]].forEach(([k, at]) => pop('#' + k, at, .22));
press('kw', 16.5, 16.9); press('kl', 16.62, 16.9); press('kv', 16.75, 16.9); rise('#i1', 16.75, .3);
from('#label-p', 17.75, { scale: .8, transformOrigin: '50% 30%' }, { scale: 1 }, .36); rise('#b1', 17.8, .3);
states('label-p', [['label-0', 0], ['label-edit', 18.25], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ['label-type-' + n, 18.375 + (n - 1) * .095]), ['label-done', 19.5]]);
tl.fromTo('#cursor', { x: 1500, y: 1100 }, { x: 1398, y: 560, duration: .42, ease: 'power3.out' }, 19); tl.to('#cursor', { scale: .82, duration: .05, transformOrigin: '20% 10%' }, 19.46); tl.to('#cursor', { scale: 1, duration: .12 }, 19.53);

/* Fit: half-beat changes. */
states('f1p', [['tabs-0', 0], ['tabs-1', 20.25], ['tabs-2', 20.5], ['tabs-3', 20.75]]);
from('#f1p', 20, { x: -200 }, { x: 0 }, .26); wipe('#f1t', 20, 1, .26);
gsap.set('#f2,#f3', { display: 'none' }); show('#f2', 21); show('#f3', 22);
wipe('#f2t', 21, -1, .26); tl.fromTo('#f2c', { height: 583 }, { height: 1032, duration: .3, ease: 'back.out(1.1)' }, 21.45);
wipe('#f3t', 22, -1, .26); states('f3p', [['small', 0], ['large', 22.25]]);
gsap.set('#f3w', { display: 'none' }); gsap.set('#f3w>.panel', { display: 'none' }); tl.set('#f3p>.panel', { display: 'none' }, 22.5); tl.set('#f3w,#f3w>.panel', { display: 'block' }, 22.5);
from('#f3p', 22.25, { scale: .95 }, { scale: 1 }, .2); from('#f3w', 22.5, { scaleX: .7 }, { scaleX: 1 }, .24);

/* The held moment before the drop. */
from('#held-p', 23, { x: 420, y: 300, scale: .7 }, { x: 0, y: 0, scale: 1 }, .24, 'power4.out');
wipe('#c1', 23.08, 1, .2); wipe('#c2', 23.08, -1, .2); tl.set('#c1,#c2', { opacity: 0 }, 23.5); appear('#c3', 23.5); appear('#c4', 23.5);

/* Command. */
states('m1p', [['command-tall', 0], ['command-tall-2', 24.5], ['command-tall-3', 24.75]]);
from('#m1', 24, { clipPath: 'inset(131px 580px 105px 580px round 18px)' }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }, .2, 'power3.out');
from('#m1p', 24, { x: -530, scale: 1.1 }, { x: 0, scale: 1 }, .42); wipe('#m1t', 24.02, 1, .3); rise('#m1s', 24.25, .3);
gsap.set('#m2', { display: 'none' }); show('#m2', 25);
[0, 1, 2, 3].forEach(i => { appear('#k' + i + 't', 26 + i * .5); if (i < 3) tl.set('#k' + i + 't', { opacity: 0 }, 26.5 + i * .5); from('#k' + i + 't', 26 + i * .5, { y: 160 }, { y: 0 }, .24); });
states('kinds-p', [['command-tall', 0], ['command-tall-2', 26.5], ['command-tall-3', 27], ['command-tall-4', 27.5]]);
/* Row centers in the panel, measured in the captures, brought to y 280. */
const rowY = i => (280 - (161.75 + i * 49) * 5) / 5;
gsap.set('#kinds-p', { y: rowY(0) });
[1, 2, 3].forEach(i => tl.to('#kinds-p', { y: rowY(i), duration: .2, ease: 'power4.out' }, 26 + i * .5));

/* Compact. */
from('#compact-p', 28, { x: -500 }, { x: 0 }, .36); wipe('#o1', 28, -1, .28); rise('#o2', 28.4, .3);
states('compact-p', [['compact', 0], ['compact-2', 28.75], ['compact-3', 29], ['compact-4', 29.25]]);
from('#v1', 29.5, { x: -960 }, { x: 0 }, .26); from('#v2', 29.5, { x: 960 }, { x: 0 }, .26);
appear('#v1t', 29.75); from('#v1t', 29.75, { y: 60 }, { y: 0 }, .25); appear('#v2t', 30.5); from('#v2t', 30.5, { scale: 1.25, transformOrigin: '0% 50%' }, { scale: 1 }, .3);
from('#v2p', 30.5, { scale: 1.05 }, { scale: 1 }, .3);

/* Terminal. */
states('terminal-p', [1, 2, 3, 4, 5, 6].map(n => ['terminal-tall' + (n > 1 ? '-' + n : ''), n === 1 ? 0 : 32 + n * .2]));
from('#terminal-p', 32, { y: 1000 }, { y: 0 }, .32); wipe('#r1', 32, 1, .28); rise('#r2', 32.4, .3);
states('r-p', [1, 2, 3, 4, 5, 6, 7].map(n => ['terminal-tall' + (n > 1 ? '-' + n : ''), n === 1 ? 0 : 33.5 + (n - 1) * .25]));
gsap.set('#r-p', { y: 350 / 5 - 135 });
[1, 2, 3, 4, 5, 6].forEach(i => tl.to('#r-p', { y: 350 / 5 - 135 - i * 39, duration: .12, ease: 'power3.out' }, 33.5 + i * .25)); rise('#r3', 33.55, .3);

/* Pick one: eighth notes. */
gsap.set('#x1,#x2', { display: 'none' });
for (let i = 1; i < 8; i++) [0, 1, 2].forEach(k => tl.set('#x' + k, { display: k === i % 3 ? 'block' : 'none' }, 36 + i * .25));
from('#x0p', 36, { scale: 1.12 }, { scale: 1 }, .24);
[0, 1, 2].forEach(i => {
  from('#e' + i, 38 + i * .08, { y: i % 2 ? -1080 : 1080 }, { y: 0 }, .3);
  const n = ['command', 'compact', 'terminal'][i];
  states('e' + i + 'p', [[n + '-six', 0], [n + '-six-1', 38.75], [n + '-six-2', 39], [n + '-six-3', 39.25]]);
});

/* Settings. */
rise('#u1', 40, .3); rise('#u2', 40.25, .3); from('#list', 40, { y: 1000 }, { y: -1110 }, 2.2, 'power1.inOut');
from('#opt', 42, { y: 1080 }, { y: 0 }, .28); rise('#u3', 42.1, .3); rise('#u4', 42.5, .3);

/* End card. */
pop('#ew', 44, .22); press('ew', 44.25, 44.62); pop('#ep', 44.25, .2); pop('#ev', 44.25, .22); press('ev', 44.5, 44.62);
wipe('#z1', 44.75, 1, .32); rise('#z2', 45.75, .3); rise('#z3', 46.25, .3);
['#ep3', '#ep2', '#ep1'].forEach((p, i) => from(p, 45 + i * .12, { y: 1000 }, { y: 0 }, .6));
window.__timelines = window.__timelines || {}; window.__timelines.main = tl;
