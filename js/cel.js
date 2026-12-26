'use strict';
// ---------- 또렷한 이펙트: 뿌연 빛 대신 외곽선 있는 그림 조각과 띠로 그림. 지금은 오일러만 (시범) ----------
const cel3 = () => F3.on && !F3.foe && P.cls === 4;
const EC = {t:'#22dcc8', y:'#ffc81e', p:'#ff4f9e', w:'#ffffff'};  // 오일러의 색: 청록·금·분홍
// 그림판 한 장에 회색으로 그려 두고, 그릴 때 어두운 곳은 짙은 색 · 중간은 그 색 · 밝은 곳은 흰색으로 물들임
const CELL = {}, CELW = 2048, CELH = 1536;
const CELD = {
  big:{
    sig(d, G) {
      d.S('M0 -22.4a22.4 22.4 0 1 0 .1 0', G, 1.1, .5); d.S('M0 -18.2a18.2 18.2 0 1 0 .1 0', G, .5, .5); d.S('M0 -12a12 12 0 1 0 .1 0', G, .8, .5);
      d.S('M-12 0H12M0 -12V12', G, .45, .5); d.S('M0 -12L10.4 6H-10.4ZM0 12L10.4 -6H-10.4Z', G, .6, .5);
      for (let i = 0; i < 8; i++) d.at(0, 0, 1, i * 45, () => d.at(0, -15.2, .16, 0, () => d.T('eiπ+1=0∞'[i], G)));
      for (let i = 0; i < 24; i++) d.at(0, 0, 1, i * 15, () => d.S(i % 6 ? 'M0 -21.4V-19.6' : 'M0 -21.6L1.6 -20.2L0 -18.8L-1.6 -20.2Z', G, .5, .5));
    },
    spir(d, G) { for (let k = 0; k < 3; k++) d.at(0, 0, 1, k * 120, () => d.F(inkP((t, s) => { const q = t * 5.2, r = 2.2 * Math.exp(.44 * q) + s * 3.4 * Math.sin(Math.PI * t) * (t + .2); return [Math.cos(q) * r, Math.sin(q) * r]; }), G, .5)); },
    swirl(d, G) { for (let k = 0; k < 6; k++) d.at(0, 0, 1, k * 60, () => d.F(inkP((t, s) => { const q = t * 2.3, r = 4 + 18.6 * t + s * (k & 1 ? 1.7 : 3) * Math.sin(Math.PI * t); return [Math.cos(q) * r, Math.sin(q) * r]; }), G, .5)); },
    ring(d, G) { d.S('M0 -21.6a21.6 21.6 0 1 0 .1 0', G, 1.7, 1); d.S('M0 -18.6a18.6 18.6 0 1 0 .1 0', G, .4, .4); },
  },
  small:{
    pop(d, G) { d.F(spikes(11, 22, 10), ['#909090', '#808080', '#707070'], 1); d.F(spikes(11, 14, 7), ['#ffffff', '#ffffff', '#e8e8e8'], .1); },
    star(d, G) { d.F(spikes(5, 21, 10.5), G, 1.7); d.L('M-3 -9L-9 -4', '#ffffff', 2.4); },
    spk(d, G) { d.F('M0 -22Q2.6 -2.6 22 0Q2.6 2.6 0 22Q-2.6 2.6 -22 0Q-2.6 -2.6 0 -22Z', G, 1.4); d.B(0, 0, 4, ['#ffffff', '#ffffff', '#ffffff'], 0); },
    puff(d, G) { d.F('M-9 15Q-20 15 -20 5Q-21 -4 -12 -6Q-10 -18 2 -17Q12 -17 13 -8Q21 -6 20 4Q19 15 9 15Q0 20 -9 15Z', ['#ffffff', '#f0f0f0', '#808080'], 1.6); },
    orb(d, G) { d.B(0, 0, 18, G, 1.8); d.B(-6, -7, 4.4, ['#ffffff', '#ffffff', '#ffffff'], 0); },
  },
};
const spikes = (n, R, r) => Array.from({length:n * 2}, (_, i) => { const a = i * Math.PI / n, q = i & 1 ? r : R * (n > 6 && i % 4 ? .78 : 1); return (i ? 'L' : 'M') + (Math.sin(a) * q).toFixed(2) + ' ' + (-Math.cos(a) * q).toFixed(2); }).join('') + 'Z';
const inkP = f => { const N = 40, l = []; for (let i = 0; i <= N; i++) l.push(f(i / N, 1)); for (let i = N; i >= 0; i--) l.push(f(i / N, -1)); return 'M' + l.map(p => p.map(v => v.toFixed(2)).join(' ')).join('L') + 'Z'; };
function celAtlas() {
  const cv = document.createElement('canvas'), G = ['#ffffff', '#949494', '#686868']; cv.width = CELW; cv.height = CELH; const c = cv.getContext('2d'); c.lineJoin = c.lineCap = 'round';
  const put = (n, x, y, s, f) => { c.save(); c.translate(x + s / 2, y + s / 2); c.scale(s / 50, s / 50); f(artPen(c, '#141414'), G); c.restore(); CELL[n] = [(x + 1) / CELW, 1 - (y + 1) / CELH, (x + s - 1) / CELW, 1 - (y + s - 1) / CELH]; };
  Object.entries(CELD.big).forEach(([n, f], i) => put(n, i * 512, 0, 512, f));
  const S = {...CELD.small}; for (const h of 'eiπ0123456789Σζ=+∞') S[h] = (d, G) => d.at(0, 0, 1.15, 0, () => d.T(h, G));
  Object.entries(S).forEach(([n, f], i) => put(n, i % 8 * 256, 512 + (i / 8 | 0) * 256, 256, f));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t;
}
function spc(n, x, y, h, r, c, {a = 1, rot = 0, flat = 0, sx = 1} = {}) {  // 그림 조각 하나. flat이면 땅에 눕힘
  if (!F3.on || !(r > .4)) return; const b = fb3('T'), [u0, v0, u1, v1] = CELL[n], C = fc3(c), A = al3(a, C) * (flat && F3.k < 1 ? .5 : 1), co = Math.cos(rot), si = Math.sin(rot); if (A <= .01) return;  // 보스전에서는 바닥 그림을 옅게: 예고가 잘 보이게
  const o = flat ? [x, h + 1.4, y] : add2([x, h, y], F3.D, 7), e = (s, t) => { s *= r * sx; t *= r; const u = s * co - t * si, v = s * si + t * co; return flat ? [o[0] + u, o[1], o[2] - v] : add2(add2(o, F3.R, u), F3.U, v); };
  quad3(b, [e(-1, 1), e(1, 1), e(1, -1), e(-1, -1)], C, A, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
}
const TAPER = {tail:t => t < .9 ? (t / .9) ** .8 : Math.sqrt(Math.max(0, 1 - ((t - .9) / .1) ** 2)), both:t => Math.sin(Math.PI * t) ** .6};
function celLine(P3, c, w, a, flat, tp) {  // 어두운 외곽선 → 색 → 밝은 심
  const b = fb3('D'), C = fc3(c), A = al3(a, C), T = TAPER[tp] || (() => 1), on = k => t => T(t) * k; if (a < .56 || c === '#ffffff' && w <= 2) return strip3(b, P3, on(w * .8 + .4), C, A, 0, flat);
  strip3(b, P3, on(w + 3), fc3(mix3(c, '#0c1030', .8)), A, 0, flat); strip3(b, P3, on(w + .4), C, A, 0, flat); strip3(b, P3, on(Math.max(.5, w * .36)), fc3(mix3(c, '#ffffff', .8)), A, 0, flat);
}
const rib = (pts, c, w, a = 1, tp = 'tail') => { if (!F3.on) return line2(pts, c, w * .5, a); const Q = pts.map(wp3); celLine(Q, c, w, a, Q.every(p => p[1] < 5), tp); };
const popIn = p => Math.min(1, .55 + out3(Math.min(1, p * 2.5)) * .5), GL = ['e', 'i', 'π', '1', '0', '+'];
function starsOut(f, p, x, y, h, R, n, size, cols, glyph) {  // 포물선으로 튀는 별과 글자
  for (let i = 0; i < n; i++) { const q = i * 6.2832 / n + rnd3(f, i, 7), d = R * (.5 + .7 * rnd3(f, i, 8)) * out3(p), s = size * (.6 + .6 * rnd3(f, i, 9)) * Math.min(1, (1 - p) * 2.4); spc(glyph && i % 3 === 0 ? GL[i / 3 % 6 | 0] : i & 1 ? 'star' : 'spk', x + Math.cos(q) * d, y + Math.sin(q) * d, Math.max(4, h + R * (.9 + .6 * rnd3(f, i, 10)) * 2.2 * p * (1 - p * 1.1)), s, cols[i % cols.length], {rot:p * 6 * (i & 1 ? 1 : -1) + i}); }
}
const CELP = {  // pix()로 부르던 큰 그림들
  plasma(f, p, R, c) { const {x, y} = f, m = c === '#ffffff' ? EC.y : c, z = R * .52; for (const [k, o] of [[1, 0], [.72, .1]]) { const v = clamp((p - o) / (1 - o), 0, 1); if (p >= o) spc('ring', x, y, 0, R * k * (.25 + .85 * out3(v)), k === 1 ? m : EC.w, {flat:1, a:Math.min(1, (1 - v) * 2.2), rot:v}); } if (p < .42) { spc('pop', x, y, 14, z * popIn(p / .42), m, {rot:f.x, a:Math.min(1, (.42 - p) * 9)}); } for (let i = 0; i < 5; i++) { const q = i * 1.257 + f.x, d = R * .55 * out3(p); spc('puff', x + Math.cos(q) * d, y + Math.sin(q) * d, 5 + p * 12, R * .2 * Math.min(1, p * 9) * (1 - p) ** .7, m, {a:.9}); } starsOut(f, p, x, y, 12, R, 9, R * .09 + 2.5, [m, EC.w, EC.y], 1); },
  mana(f, p, R, c, A, now) { const k = Math.min(1, p * 7); spc('sig', f.x, f.y, 0, R * .9 * out3(k), c, {flat:1, a:A * Math.min(1, (1 - p) * 3), rot:now / 900}); for (let i = 0; i < 7; i++) { const v = (p * 1.6 + i / 7) % 1, q = i * 2.4; spc(i % 3 ? 'spk' : GL[i / 3 | 0], f.x + Math.cos(q) * R * .6, f.y + Math.sin(q) * R * .6, 4 + v * R * .9, 5 * Math.sin(v * Math.PI) * Math.min(1, (1 - p) * 3), i & 1 ? c : EC.w); } },
  column(f, p, R, c, A, now) { const k = Math.min(1, (1 - p) * 3); spc('sig', f.x, f.y, 0, R * .75 * out3(Math.min(1, p * 5)), c, {flat:1, a:k, rot:-now / 700}); for (let i = 0; i < 3; i++) { const v = (p * 1.8 + i / 3) % 1; spc('ring', f.x, f.y, v * R * 1.5, R * (.55 - .25 * v), i & 1 ? EC.y : c, {flat:1, a:Math.min(1, (1 - v) * 2) * k}); } for (let i = 0; i < 8; i++) { const v = (p * 2 + i / 8) % 1, q = i * 2.4 + v * 3; spc(i & 1 ? 'spk' : GL[i / 2 % 6 | 0], f.x + Math.cos(q) * R * .5, f.y + Math.sin(q) * R * .5, v * R * 1.8, 6 * Math.sin(v * Math.PI) * k, i & 1 ? EC.w : c); } },
  implode(f, p, R, c, A, now) { const k = Math.min(1, p * 6, (1 - p) * 5); for (let i = 0; i < 12; i++) { const v = (now / 560 + rnd3(f, i, 1)) % 1, at = t => { const u = Math.min(1, v + t * .22), q = i * 2.4 + u * 2.2, r = R * (1 - u); return [f.x + Math.cos(q) * r, f.y + Math.sin(q) * r, 5 + 16 * u]; }; rib([0, .25, .5, .75, 1].map(at), i % 3 ? c : EC.w, 4 * k * Math.min(1, v * 5), A * k > .56 ? 1 : 0); if (i < 6) spc(GL[i], ...at(1), 5 * k * (1 - v * .5), EC.w); } },
  thrust(f, p, R, c) { spc('pop', f.x, f.y, 10, R * .42 * popIn(p), c, {rot:f.x, a:Math.min(1, (1 - p) * 3)}); },
  tornado() {},
  spark(f, p, R, c) { spc('pop', f.x, f.y, 10, R * .4 * popIn(p), f.c || EC.t, {rot:f.x, a:Math.min(1, (1 - p) * 3)}); },
  crit(f, p, R) { spc('pop', f.x, f.y, 10, R * .5 * popIn(p), EC.y, {rot:f.x, a:Math.min(1, (1 - p) * 3)}); starsOut(f, p, f.x, f.y, 10, R * .8, 5, 5, [EC.y, EC.p, EC.w]); },
};
const CELF = {  // 공통 효과
  ring(f) { const p = 1 - f.t / f.max; spc('ring', f.x, f.y, 0, f.r * 1.1 * out3(p), f.c, {flat:1, a:Math.min(1, (1 - p) * 2.4)}); },
  boom(f) { const p = 1 - f.t / f.max; spc('pop', f.x, f.y, 12, f.r * .72 * popIn(p), EC.y, {rot:f.x, a:Math.min(1, (1 - p) * 3)}); },
  spark(f) { const p = 1 - f.t / f.max; spc('pop', f.x, f.y, 11, (f.crit ? 23 : 14) * popIn(p), f.crit ? EC.y : EC.t, {rot:f.a * 2, a:Math.min(1, (1 - p) * 4)}); },
  bit(f) { const q = f.t / f.max, e = f.max - f.t, n = f.r * 97 | 0; spc(n % 4 ? n & 1 ? 'star' : 'spk' : GL[n % 6], f.x + f.vx * e, f.y + f.vy * e * .7, Math.max(2, 10 + 60 * e * (1 - e * 2.2)), (2 + f.r) * Math.min(1, q * 2.4), n % 3 ? f.c === '#60b0ff' ? EC.t : f.c === '#ffb040' || f.c === '#ff9030' ? EC.y : f.c : EC.w, {rot:e * 9 + n}); },
  circle(f) { const p = 1 - f.t / f.max; spc('sig', f.x, f.y + 3, 0, f.r * 1.05 * out3(Math.min(1, p * 4)), f.c, {flat:1, a:Math.min(1, (1 - p) * 3), rot:p * 2.5}); },
};
