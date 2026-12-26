'use strict';
// ---------- 또렷한 이펙트: 뿌연 빛 대신 외곽선 있는 그림 조각과 띠로 그림 ----------
const cel3 = () => F3.on && !F3.foe;
const GOLD3 = '#ffc81e', ECS = [  // 직업의 색 [주색 t, 둘째 y, 셋째 p], 마법진, 튀는 조각
  {t:'#ff8a1e', y:'#ffd028', p:'#ff3b3b', sig:'sig0', gl:['rock', 'gem', 'rock', 'star']},
  {t:'#a24bff', y:'#ff5fb0', p:'#54e07a', sig:'sig1', gl:['moon', 'petal', 'petal', 'moon']},
  {t:'#2f9bff', y:'#ffb01e', p:'#b05cff', sig:'sig2', gl:['flake', 'flame', 'zig', 'gem']},
  {t:'#3fd05a', y:'#ffd83a', p:'#ff8fb8', sig:'sig3', gl:['leaf', 'petal', 'leaf', 'leaf']},
  {t:'#22dcc8', y:'#ffc81e', p:'#ff4f9e', sig:'sig', gl:['e', 'i', 'π', '1', '0', '+']},
  {t:'#ffa41e', y:'#4fb4ff', p:'#b46cff', sig:'sig5', gl:['E', 'm', 'c', 'ψ']},
  {t:'#ff5a3c', y:'#3cd8ff', p:'#ffd21e', sig:'sig6', gl:['gear', 'hexn', 'gear', 'zig']},
  {t:'#8be02a', y:'#ff5fa8', p:'#3cd0e8', sig:'sig7', gl:['drop', 'hexn', 'orb', 'drop']},
  {t:'#ff9a2a', y:'#ffdc4a', p:'#a55cff', sig:'sig8', gl:['sunny', 'moon', 'star', 'moon']},
].map(k => ({...k, w:'#ffffff'})), VOID3 = {...ECS[8], t:'#a55cff', y:'#ff7ad0', p:'#6a7cff'}, EC = ECS[4], K3 = () => P.cls === 8 && P.jt && P.jb ? VOID3 : ECS[P.cls];
// 그림판 한 장에 회색으로 그려 두고, 그릴 때 어두운 곳은 짙은 색 · 중간은 그 색 · 밝은 곳은 흰색으로 물들임
const CELL = {}, CELW = 2048, CELH = 2560;
const CELD = {
  big:{
    sig(d, G) {
      d.S('M0 -22.4a22.4 22.4 0 1 0 .1 0', G, 1.1, .5); d.S('M0 -18.2a18.2 18.2 0 1 0 .1 0', G, .5, .5); d.S('M0 -12a12 12 0 1 0 .1 0', G, .8, .5);
      d.S('M-12 0H12M0 -12V12', G, .45, .5); d.S('M0 -12L10.4 6H-10.4ZM0 12L10.4 -6H-10.4Z', G, .6, .5);
      for (let i = 0; i < 8; i++) d.at(0, 0, 1, i * 45, () => d.at(0, -15.2, .16, 0, () => d.T('eiπ+1=0∞'[i], G)));
      for (let i = 0; i < 24; i++) d.at(0, 0, 1, i * 15, () => d.S(i % 6 ? 'M0 -21.4V-19.6' : 'M0 -21.6L1.6 -20.2L0 -18.8L-1.6 -20.2Z', G, .5, .5));
    },
    sig0:(d, G) => sigC(d, G, 8, 4, 'sword', 1.5, 8),   sig1:(d, G) => sigC(d, G, 6, 3, 'moon', .75, 6),   sig2:(d, G) => sigC(d, G, 6, 2, 'star', .5, 12, ['flake', 'flame', 'bolt', 'drop']),
    sig3:(d, G) => sigC(d, G, 8, 3, 'leaf', .8, 8, ['leaf']),   sig5:(d, G) => sigC(d, G, 12, 5, 'orbit', .55, 12, ['E', 'm', 'c', 'ψ']),   sig6:(d, G) => sigC(d, G, 6, 1, 'gear', .62, 6, ['hexn']),
    sig7:(d, G) => sigC(d, G, 6, 1, 'hex', .5, 6, ['drop', 'hexn']),   sig8:(d, G) => sigC(d, G, 10, 3, 'sun', .55, 10, ['moon']),
    spir(d, G) { for (let k = 0; k < 3; k++) d.at(0, 0, 1, k * 120, () => d.F(inkP((t, s) => { const q = t * 5.2, r = 2.2 * Math.exp(.44 * q) + s * 3.4 * Math.sin(Math.PI * t) * (t + .2); return [Math.cos(q) * r, Math.sin(q) * r]; }), G, .5)); },
    swirl(d, G) { for (let k = 0; k < 6; k++) d.at(0, 0, 1, k * 60, () => d.F(inkP((t, s) => { const q = t * 2.3, r = 4 + 18.6 * t + s * (k & 1 ? 1.7 : 3) * Math.sin(Math.PI * t); return [Math.cos(q) * r, Math.sin(q) * r]; }), G, .5)); },
    ring(d, G) { d.S('M0 -21.6a21.6 21.6 0 1 0 .1 0', G, 1.7, 1); d.S('M0 -18.6a18.6 18.6 0 1 0 .1 0', G, .4, .4); },
  },
  small:{
    rock:(d, G) => GLY.rock(G, d), gem:(d, G) => GLY.gem(G, d), moon:(d, G) => GLY.moon(G, d), flake:(d, G) => GLY.flake(G, d), flame:(d, G) => GLY.flame(G, d), zig:(d, G) => GLY.bolt(G, d), leaf:(d, G) => GLY.leaf(G, d), drop:(d, G) => GLY.drop(G, d), sunny:(d, G) => GLY.sun(G, d), skull:(d, G) => GLY.skull(G, d),
    petal(d, G) { d.F('M0 20Q-16 6 -9 -12Q-6 -18 0 -12Q6 -18 9 -12Q16 6 0 20Z', G, 1.5); d.L('M0 14V-4', '#ffffff', 1.6); },
    gear(d, G) { d.F(Array.from({length:32}, (_, i) => { const a = i * .19635, r = i % 4 < 2 ? 21 : 15; return (i ? 'L' : 'M') + (Math.sin(a) * r).toFixed(1) + ' ' + (-Math.cos(a) * r).toFixed(1); }).join('') + 'ZM0 -7a7 7 0 1 0 .1 0Z', G, 1.6); },
    hexn(d, G) { d.F('M0 -20L17.3 -10V10L0 20L-17.3 10V-10ZM0 -9L-7.8 -4.5V4.5L0 9L7.8 4.5V-4.5Z', G, 1.6); },
    pop(d, G) { d.F(spikes(11, 22, 10), ['#909090', '#808080', '#707070'], 1); d.F(spikes(11, 14, 7), ['#ffffff', '#ffffff', '#e8e8e8'], .1); },
    star(d, G) { d.F(spikes(5, 21, 10.5), G, 1.7); d.L('M-3 -9L-9 -4', '#ffffff', 2.4); },
    spk(d, G) { d.F('M0 -22Q2.6 -2.6 22 0Q2.6 2.6 0 22Q-2.6 2.6 -22 0Q-2.6 -2.6 0 -22Z', G, 1.4); d.B(0, 0, 4, ['#ffffff', '#ffffff', '#ffffff'], 0); },
    puff(d, G) { d.F('M-9 15Q-20 15 -20 5Q-21 -4 -12 -6Q-10 -18 2 -17Q12 -17 13 -8Q21 -6 20 4Q19 15 9 15Q0 20 -9 15Z', ['#e8e8e8', '#969696', '#606060'], 1.4); d.L('M-13 1Q-13 -4 -8 -4M-5 -9Q-3 -13 2 -13', '#ffffff', 2.4); },
    orb(d, G) { d.B(0, 0, 18, G, 1.8); d.B(-6, -7, 4.4, ['#ffffff', '#ffffff', '#ffffff'], 0); },
  },
};
// 직업별 마법진: 겹고리 + 별 모양 + 둘레의 표식 + 가운데 문양
function sigC(d, G, n, skip, mid, ms, marks, run) {
  const pt = (i, r) => { const a = i * 2 * Math.PI / n; return (Math.sin(a) * r).toFixed(2) + ' ' + (-Math.cos(a) * r).toFixed(2); }; d.S('M0 -22.4a22.4 22.4 0 1 0 .1 0', G, 1.1, .5); d.S('M0 -17.6a17.6 17.6 0 1 0 .1 0', G, .5, .5);
  for (let i = 0; i < n; i++) d.S(`M${pt(i, 17.4)}L${pt(i + skip, 17.4)}`, G, .6, .5);
  for (let i = 0; i < marks; i++) d.at(0, 0, 1, i * 360 / marks, () => run ? d.at(0, -20, .085, 0, () => (GLY[run[i % run.length]] || ((q, e) => (CELD.small[run[i % run.length]] || ((e, q) => e.T(run[i % run.length], q)))(e, q)))(G, d)) : d.F('M0 -22L1.8 -20L0 -18L-1.8 -20Z', G, .4));
  d.S('M0 -9.6a9.6 9.6 0 1 0 .1 0', G, .7, .5); d.at(0, 0, ms * .42, 0, () => (GLY[mid] || ((q, e) => CELD.small[mid](e, q)))(G, d));
}
const spikes = (n, R, r) => Array.from({length:n * 2}, (_, i) => { const a = i * Math.PI / n, q = i & 1 ? r : R * (n > 6 && i % 4 ? .78 : 1); return (i ? 'L' : 'M') + (Math.sin(a) * q).toFixed(2) + ' ' + (-Math.cos(a) * q).toFixed(2); }).join('') + 'Z';
const inkP = f => { const N = 40, l = []; for (let i = 0; i <= N; i++) l.push(f(i / N, 1)); for (let i = N; i >= 0; i--) l.push(f(i / N, -1)); return 'M' + l.map(p => p.map(v => v.toFixed(2)).join(' ')).join('L') + 'Z'; };
function celAtlas() {
  const cv = document.createElement('canvas'), G = ['#ffffff', '#949494', '#686868']; cv.width = CELW; cv.height = CELH; const c = cv.getContext('2d'); c.lineJoin = c.lineCap = 'round';
  const put = (n, x, y, s, f) => { c.save(); c.translate(x + s / 2, y + s / 2); c.scale(s / 50, s / 50); f(artPen(c, '#141414'), n.startsWith('sig') ? ['#bcbcbc', '#8a8a8a', '#707070'] : G); c.restore(); CELL[n] = [(x + 1) / CELW, 1 - (y + 1) / CELH, (x + s - 1) / CELW, 1 - (y + s - 1) / CELH]; };
  Object.entries(CELD.big).forEach(([n, f], i) => put(n, i % 4 * 512, (i / 4 | 0) * 512, 512, f));
  const S = {...CELD.small}; for (const h of 'eiπ0123456789=+Emcψ') S[h] = (d, G) => d.at(0, 0, 1.15, 0, () => d.T(h, G));
  Object.entries(S).forEach(([n, f], i) => put(n, i % 8 * 256, 1536 + (i / 8 | 0) * 256, 256, f));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t;
}
function spc(n, x, y, h, r, c, {a = 1, rot = 0, flat = 0, sx = 1} = {}) {  // 그림 조각 하나. flat이면 땅에 눕힘
  if (!F3.on || !(r > .4)) return; const b = fb3('T'), [u0, v0, u1, v1] = CELL[n], C = fc3(c), A = al3(a, C) * (F3.k < 1 ? flat ? .5 : n === 'puff' ? .6 : 1 : 1), co = Math.cos(rot), si = Math.sin(rot); if (A <= .01) return;  // 보스전에서는 바닥 그림을 옅게: 예고가 잘 보이게
  const o = flat ? [x, h + 1.4, y] : add2([x, h, y], F3.D, 7), e = (s, t) => { s *= r * sx; t *= r; const u = s * co - t * si, v = s * si + t * co; return flat ? [o[0] + u, o[1], o[2] - v] : add2(add2(o, F3.R, u), F3.U, v); };
  quad3(b, [e(-1, 1), e(1, 1), e(1, -1), e(-1, -1)], C, A, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
}
const TAPER = {lens:t => Math.sin(Math.PI * t) ** .4, tail:t => t < .9 ? (t / .9) ** .8 : Math.sqrt(Math.max(0, 1 - ((t - .9) / .1) ** 2)), both:t => Math.sin(Math.PI * t) ** .6};
function celLine(P3, c, w, a, flat, tp) {  // 어두운 외곽선 → 색 → 밝은 심
  if (!tp && P3.length === 2 && w >= 4) { const [p, q] = P3; P3 = Array.from({length:9}, (_, i) => p.map((v, j) => v + (q[j] - v) * i / 8)); tp = 'lens'; }  // 곧은 빛은 끝이 뾰족하게
  const b = fb3('D'), C = fc3(c), A = al3(a, C), T = TAPER[tp] || (() => 1), on = k => t => T(t) * k; if (a < .56 || c === '#ffffff' && w <= 2) return strip3(b, P3, on(w * .8 + .4), C, A, 0, flat);
  strip3(b, P3, on(w + 3), fc3(mix3(c, '#0c1030', .8)), A, 0, flat); strip3(b, P3, on(w + .4), C, A, 0, flat); strip3(b, P3, on(Math.max(.5, w * .28)), fc3(mix3(c, '#ffffff', .8)), A, 0, flat);
}
const rib = (pts, c, w, a = 1, tp = 'tail') => { if (!F3.on) return line2(pts, c, w * .5, a); const Q = pts.map(wp3); celLine(Q, c, w, a, Q.every(p => p[1] < 5), tp); };
const popIn = p => Math.min(1, .55 + out3(Math.min(1, p * 2.5)) * .5), GL = EC.gl;
function starsOut(f, p, x, y, h, R, n, size, cols, glyph) {  // 포물선으로 튀는 별과 글자
  for (let i = 0; i < n; i++) { const q = i * 6.2832 / n + rnd3(f, i, 7), d = R * (.5 + .7 * rnd3(f, i, 8)) * out3(p), s = size * (.6 + .6 * rnd3(f, i, 9)) * Math.min(1, (1 - p) * 2.4); spc(glyph && i % 3 === 0 ? K3().gl[(i / 3 | 0) % K3().gl.length] : i & 1 ? 'star' : 'spk', x + Math.cos(q) * d, y + Math.sin(q) * d, Math.max(4, h + R * (.9 + .6 * rnd3(f, i, 10)) * 2.2 * p * (1 - p * 1.1)), s, cols[i % cols.length], {rot:p * 6 * (i & 1 ? 1 : -1) + i}); }
}
const CELP = {  // pix()로 부르던 큰 그림들
  plasma(f, p, R, c) { const {x, y} = f, m = c === '#ffffff' ? K3().y : c, z = R * .52; for (const [k, o] of [[1, 0], [.72, .1]]) { const v = clamp((p - o) / (1 - o), 0, 1); if (p >= o) spc('ring', x, y, 0, R * k * (.25 + .85 * out3(v)), k === 1 ? m : K3().w, {flat:1, a:Math.min(1, (1 - v) * 2.2), rot:v}); } if (p < .42) { spc('pop', x, y, 14, z * popIn(p / .42), m, {rot:f.x, a:Math.min(1, (.42 - p) * 9)}); } for (let i = 0; i < 5; i++) { const q = i * 1.257 + f.x, d = R * .55 * out3(p); spc('puff', x + Math.cos(q) * d, y + Math.sin(q) * d, 5 + p * 12, R * .2 * Math.min(1, p * 9) * (1 - p) ** .7, m, {a:.9}); } starsOut(f, p, x, y, 12, R, 9, R * .09 + 2.5, [m, K3().w, K3().y], 1); },
  mana(f, p, R, c, A, now) { const k = Math.min(1, p * 7); spc(K3().sig, f.x, f.y, 0, R * .9 * out3(k), c, {flat:1, a:A * Math.min(1, (1 - p) * 3), rot:now / 900}); for (let i = 0; i < 7; i++) { const v = (p * 1.6 + i / 7) % 1, q = i * 2.4; spc(i % 3 ? 'spk' : K3().gl[(i / 3 | 0) % K3().gl.length], f.x + Math.cos(q) * R * .6, f.y + Math.sin(q) * R * .6, 4 + v * R * .9, 5 * Math.sin(v * Math.PI) * Math.min(1, (1 - p) * 3), i & 1 ? c : K3().w); } },
  column(f, p, R, c, A, now) { const k = Math.min(1, (1 - p) * 3); spc(K3().sig, f.x, f.y, 0, R * .75 * out3(Math.min(1, p * 5)), c, {flat:1, a:k, rot:-now / 700}); for (let i = 0; i < 3; i++) { const v = (p * 1.8 + i / 3) % 1; spc('ring', f.x, f.y, v * R * 1.5, R * (.55 - .25 * v), i & 1 ? K3().y : c, {flat:1, a:Math.min(1, (1 - v) * 2) * k}); } for (let i = 0; i < 8; i++) { const v = (p * 2 + i / 8) % 1, q = i * 2.4 + v * 3; spc(i & 1 ? 'spk' : K3().gl[(i / 2 | 0) % K3().gl.length], f.x + Math.cos(q) * R * .5, f.y + Math.sin(q) * R * .5, v * R * 1.8, 6 * Math.sin(v * Math.PI) * k, i & 1 ? K3().w : c); } },
  implode(f, p, R, c, A, now) { const k = Math.min(1, p * 6, (1 - p) * 5); for (let i = 0; i < 12; i++) { const v = (now / 560 + rnd3(f, i, 1)) % 1, at = t => { const u = Math.min(1, v + t * .22), q = i * 2.4 + u * 2.2, r = R * (1 - u); return [f.x + Math.cos(q) * r, f.y + Math.sin(q) * r, 5 + 16 * u]; }; rib([0, .25, .5, .75, 1].map(at), i % 3 ? c : K3().w, 4 * k * Math.min(1, v * 5), A * k > .56 ? 1 : 0); if (i < 6) spc(K3().gl[i % K3().gl.length], ...at(1), 5 * k * (1 - v * .5), K3().w); } },
  thrust(f, p, R, c, A, now) { if (P.cls !== 4) return PX3.thrust(f, p, R, c, A, now); spc('pop', f.x, f.y, 10, R * .42 * popIn(p), c, {rot:f.x, a:Math.min(1, (1 - p) * 3)}); },
  spark(f, p, R, c) { spc('pop', f.x, f.y, 10, R * .4 * popIn(p), f.c || K3().t, {rot:f.x, a:Math.min(1, (1 - p) * 3)}); },
  crit(f, p, R) { spc('pop', f.x, f.y, 10, R * .5 * popIn(p), f.c || GOLD3, {rot:f.x, a:Math.min(1, (1 - p) * 3)}); starsOut(f, p, f.x, f.y, 10, R * .8, 5, 5, [K3().y, K3().p, K3().w]); },
};
const CELF = {  // 공통 효과
  trail(f) { const q = f.t / f.max, L = hyp(f.x2 - f.x, f.y2 - f.y) || 1, nx = -(f.y2 - f.y) / L, ny = (f.x2 - f.x) / L; for (const [o, w, c] of [[-9, 3, K3().y], [8, 3, K3().p], [0, 9, K3().t]]) rib([.1 + (1 - q) * .5, .7, 1].map(t => [f.x + (f.x2 - f.x) * t + nx * o, f.y + (f.y2 - f.y) * t + ny * o, 10]), c, w * q, 1); for (const k of [.1, .5, .9]) ghost(f.x + (f.x2 - f.x) * k, f.y + (f.y2 - f.y) * k, f.x2 - f.x, f.y2 - f.y, q * .5); },
  ring(f) { const p = 1 - f.t / f.max; spc('ring', f.x, f.y, 0, f.r * 1.1 * out3(p), f.c, {flat:1, a:Math.min(1, (1 - p) * 2.4)}); },
  boom(f) { const p = 1 - f.t / f.max; spc('pop', f.x, f.y, 12, f.r * .72 * popIn(p), K3().y, {rot:f.x, a:Math.min(1, (1 - p) * 3)}); },
  spark(f) { const p = 1 - f.t / f.max; spc('pop', f.x, f.y, 11, (f.crit ? 23 : 14) * popIn(p), f.crit ? f.c || GOLD3 : K3().t, {rot:f.a * 2, a:Math.min(1, (1 - p) * 4)}); },
  bit(f) { const q = f.t / f.max, e = f.max - f.t, n = f.r * 97 | 0; spc(n % 4 ? n & 1 ? 'star' : 'spk' : K3().gl[n % K3().gl.length], f.x + f.vx * e, f.y + f.vy * e * .7, Math.max(2, 10 + 60 * e * (1 - e * 2.2)), (2 + f.r) * Math.min(1, q * 2.4), n % 3 ? f.c === '#60b0ff' ? K3().t : f.c === '#ffb040' || f.c === '#ff9030' ? K3().y : f.c : K3().w, {rot:e * 9 + n}); },
  circle(f) { const p = 1 - f.t / f.max; spc(K3().sig, f.x, f.y + 3, 0, f.r * 1.05 * out3(Math.min(1, p * 4)), f.c, {flat:1, a:Math.min(1, (1 - p) * 3), rot:p * 2.5}); },
};
const CFIRE = ['#fff0a0', '#ffd040', '#ff9c28', '#f8682a', '#d8b0a0', '#d8d0cc'];  // 끝에 까만 연기 대신 옅은 연기
const nearW = C => Math.min(C.r, C.g, C.b) > .72;
function celStrip(P3, w, C, A, flat) {  // 빛으로 그리던 띠도 외곽선 있는 띠로
  if (A <= .02) return; const b = fb3('D'), W = typeof w === 'function' ? w : () => w; A = Math.min(1, A * 1.35);
  if (!nearW(C) && A > .4) strip3(b, P3, t => { const v = W(t) * .62; return v > .3 ? v + 2.6 : 0; }, {r:C.r * .07, g:C.g * .07, b:C.b * .07 + .012}, A, 0, flat);
  strip3(b, P3, t => W(t) * .62, C, A, 0, flat);
}
function celArc(at, r, w, c, a, span) {  // 검기: 외곽선 → 색 → 흰 날
  const b = fb3('D'), n = 16; for (const [col, k, e] of [[mix3(c, '#0c1030', .8), 1, 1.5], [c, 1, 0], [mix3(c, '#ffffff', .85), .42, -.6]]) { const C = fc3(col), A = al3(Math.min(1, a * 1.3), C), S = span + (e > 0 ? .05 : 0); for (let i = 0; i < n; i++) { const [[q, m], [u, v]] = [i / n, (i + 1) / n].map(t => { const z = (t * 2 - 1) * S; return [z, Math.cos(z / S * 1.5708) * w * k]; }); quad3(b, [at(q, r + e, 0), at(u, r + e, 0), at(u, r - v - e, 0), at(q, r - m - e, 0)], C, A); } }
}
