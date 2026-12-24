'use strict';
// ---------- 흑점: 죽은 별이 등 뒤에 떠서 대신 때림. 별은 다리 없는 바위 몸통 + 머리 자리의 일식 고리 + 따로 떠다니는 주먹 ----------
const scrA = (x, y, a) => { const p = S2(x, y), q = S2(x + Math.cos(a) * 10, y + Math.sin(a) * 10); return Math.atan2(q[1] - p[1], q[0] - p[0]); };  // 땅 위의 방향 → 화면 속 각도
const STAR = new Image(); STAR.src = STARPNG;  // 몸 4장(72x84) + 건틀릿(40x28), 세로로 불꽃·백열·보라
const hotI = c => c[1] !== 'f' ? 2 : parseInt(c.slice(5, 7), 16) > 96 ? 1 : 0, myHot = () => P.jt && P.jb ? '#b890ff' : P.jt > 1 ? '#ffc070' : '#ff9c4a';
function starFist(x, y, h, a, s = 1, al = 1, hot = '#ff9c4a', lit = .45) {  // 별의 건틀릿
  if (al <= 0) return; if (F3.on) return fist3(x, y, h, a, s, al, hot, lit); const [X, Y, k] = S2(x, y, h), r = scrA(x, y, a), z = s * k * .85; if (lit) glow(X, Y, 24 * z, hot, al * lit);
  g.save(); g.globalAlpha = Math.min(1, al); g.imageSmoothingEnabled = false; g.translate(X, Y); g.rotate(r); g.scale(z, Math.cos(r) < 0 ? -z : z); g.drawImage(STAR, 288, hotI(hot) * 84, 40, 28, -20, -14, 40, 28); g.restore();
}
// 빛줄기: pts의 끝(머리)으로 갈수록 굵고 하얗게 달아오름. both면 가운데가 가장 굵음
const ribbon = (pts, w, c, al = 1, both = 0) => {
  if (al <= 0) return; if (F3.on) return rib3(pts, w, c, al, both); const s = pts.map(p => S2(...p)), n = s.length - 1; g.save();
  for (const [from, v, col, a] of [[0, 1, c, .38], [both ? .12 : .3, .72, c, .7], [both ? .26 : .55, .38, '#fff6e4', .95]]) {
    const L = [], R = [], i0 = Math.floor(from * n), i1 = both ? n - i0 : n; if (i1 - i0 < 2) continue;
    for (let i = i0; i <= i1; i++) { const t = (i - i0) / (i1 - i0), q = both ? Math.sin(t * Math.PI) : t < .85 ? (t / .85) ** .8 : Math.sqrt(1 - ((t - .85) / .15) ** 2), A = s[Math.max(0, i - 1)], B = s[Math.min(n, i + 1)], l = hyp(B[0] - A[0], B[1] - A[1]) || 1, r = w * v * q * s[i][2] / 2, nx = -(B[1] - A[1]) / l * r, ny = (B[0] - A[0]) / l * r; L.push([s[i][0] + nx, s[i][1] + ny]); R.push([s[i][0] - nx, s[i][1] - ny]); }
    g.globalAlpha = clamp(al * a, 0, 1); g.fillStyle = col; g.beginPath(); for (const p of L.concat(R.reverse())) g.lineTo(...p); g.fill();
  }
  g.restore();
};
const path = (n, f) => Array.from({length:n + 1}, (_, i) => f(i / n));
// 소용돌이: 바깥 r1에서 안쪽 r0으로 감겨 드는 빛줄기 n개 (dir -1이면 밖으로 뿜어짐)
const inflow = (x, y, r0, r1, n, w, c, al, o, h = 8, turn = 1.5, dir = 1) => { for (let i = 0; i < n; i++) { const sh = hs(i, 4, 9), z = o + i * TAU / n; ribbon(path(12, t => { const u = dir > 0 ? 1 - t : t, r = r0 + (r1 - r0) * (.7 + .3 * sh) * u, q = z + (dir > 0 ? t : -t) * turn; return [x + Math.cos(q) * r, y + Math.sin(q) * r, h + sh * 5]; }), w * (.6 + sh * .6), i % 3 === 1 ? '#ffd890' : c, al); } };
const star4 = (x, y, h, r, c, al) => { const [X, Y, k] = S2(x, y, h); glow(X, Y, r * 1.6 * k, c, al); g.save(); g.globalAlpha = clamp(al, 0, 1); g.fillStyle = '#fff8ea'; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, l = (i & 1 ? .16 : i & 2 ? 1 : .7) * r * k; g.lineTo(X + Math.cos(q) * l, Y + Math.sin(q) * l); } g.fill(); g.restore(); };  // 네 갈래로 반짝이는 자국
function hole(x, y, h, r, al, now, hot = myHot()) {  // 블랙홀: 바닥에 누워 도는 빛 고리가 어둠을 감쌈. 뒤쪽 빛 → 어둠 → 앞쪽 빛 순서
  if (al <= 0) return; if (F3.on) { hole3(x, y, h, r * .8, al, now, hot); return inflow(x, y, r * .9, r * 2.6, 5, 4 * r / 14, hot, al * .8, now / 200, h, 2.2); }
  const [X, Y, k] = S2(x, y, h), R = r * k * .8;
  const half = o => { for (const [m, w, c] of [[2.3, 4, hot], [1.75, 5, hot], [1.3, 3, '#ffe8d0']]) ribbon(path(14, t => { const q = o + t * Math.PI; return [x + Math.cos(q) * r * m, y + Math.sin(q) * r * m, h]; }), w * r / 14, c, al * (.75 + .25 * Math.sin(now / 90 + m * 5)), 1); };
  glow(X, Y, r * 3 * k, hot, al * .6); half(Math.PI);
  const d = g.createRadialGradient(X, Y, 0, X, Y, R * 1.35); d.addColorStop(0, '#05020c'); d.addColorStop(.62, '#05020c'); d.addColorStop(1, 'rgba(5,2,12,0)');
  g.save(); g.globalAlpha = Math.min(1, al); g.fillStyle = d; g.beginPath(); g.arc(X, Y, R * 1.35, 0, TAU); g.fill();
  g.strokeStyle = hot; for (const [w, a] of [[.34, .25], [.16, .5]]) { g.globalAlpha = Math.min(1, al) * a; g.lineWidth = R * w; g.beginPath(); g.arc(X, Y, R, 0, TAU); g.stroke(); } g.restore();
  half(0); inflow(x, y, r * .9, r * 2.6, 5, 4 * r / 14, hot, al * .8, now / 200, h, 2.2);
}
const flare = (x, y, s, t = .9) => P.jt && P.jb ? pix('column', x, y - 2, {s:s * .55, t, c:'#b890ff'}) : pix('fpillar', x, y, {s, t});  // 불기둥. 특이점은 보랏빛 기둥
function deadStar(x, y, s, al, now, hot = '#ff9c4a', tilt = 0) {
  if (al <= 0) return; if (star3('dead' + hot, x, y, s, al, now, hot, 0)) return;
  const [X, Y, k] = S2(x, y, 0), z = s * k, b = 5 + Math.sin(now / 260) * 2;
  glow(X, Y - 46 * z, 44 * z, hot, al * .4);
  g.save(); g.globalAlpha = Math.min(1, al); g.imageSmoothingEnabled = false; g.translate(X, Y - (42 + b) * z); g.rotate(tilt); g.scale(z, z); g.drawImage(STAR, (now / 130 | 0) % 4 * 72, hotI(hot) * 84, 72, 84, -36, -42, 72, 84); g.restore();
}
// 별은 늘 등 뒤를 따라다님. stand = t초 동안 앞(a쪽 d만큼)으로 튀어나감, d가 0이면 제자리에서 커짐. gone = 더 큰 별이 나오는 동안 숨음
const stand = (t, s = .8, hot, a = 0, d = 0) => mathFx({lung:1, x:P.x, y:P.y, t, s, hot, a, d, c:'#ff9c4a', dr() {}}), gone = t => mathFx({lung:1, gone:1, x:P.x, y:P.y, t, c:'#ff9c4a', dr() {}});
function myStar(now) {
  const f = FX.findLast(f => f.lung && f.t > 0 && (f.by || null) === ally), o = st.star ||= {x:P.x, y:P.y, s:.7, al:0, n:now, l:[]}, dt = clamp((now - o.n) / 1000, 0, .1), side = (st.aimT > 0 ? st.ax : st.fx) < 0 ? 1 : -1, buff = st.buff > 0 || st.awT > 0;
  const X = f && f.d ? P.x + Math.cos(f.a) * f.d : P.x + side * 21, Y = f && f.d ? P.y + Math.sin(f.a) * f.d - 5 : P.y - 11, k = 1 - Math.exp(-dt * (f ? 30 : 9)), hot = f?.hot || myHot(), tilt = f && f.d ? clamp(Math.cos(f.a), -1, 1) * .22 : 0;
  if (hyp(X - o.x, Y - o.y) > 150) { o.x = X; o.y = Y; o.l = []; }
  o.n = now; o.x += (X - o.x) * k; o.y += (Y - o.y) * k; o.s += ((f?.s || (buff ? .82 : .7)) - o.s) * k; o.al += ((f?.gone ? 0 : f ? (bossOn() ? .75 : .95) : buff ? .95 : .85) - o.al) * k;
  if (o.al < .03) return;
  o.l.push([o.x, o.y]); if (o.l.length > 7) o.l.shift();
  const aim = f && f.d ? ang3(Math.cos(f.a), Math.sin(f.a)) : st.aimT > 0 ? ang3(st.ax, st.ay) : ang3(st.fx, st.fy);
  if (star3(o, o.x, o.y, o.s, o.al, now, hot, aim, f && !f.gone ? [f.d ? 'punch' : 'raise', f.d ? now / 170 | 0 : f, f.d ? .2 : .5] : null)) return;
  if (f && f.d) for (const i of [0, 3]) if (o.l[i]) deadStar(...o.l[i], o.s, o.al * (.16 + i * .05), now, hot, tilt);  // 튀어나갈 때의 잔상
  deadStar(o.x, o.y, o.s, o.al, now, hot, tilt);
  if (!f) for (const s of [-1, 1]) starFist(o.x + s * 21, o.y + 2, 19 + Math.sin(now / 260 + s) * 3, s > 0 ? .9 : 2.24, .5, o.al, hot, 0);  // 쉴 때는 두 주먹이 곁에 떠 있음
}
const stars = pals => [null, merc, ...pals].filter(a => a !== undefined && (a ? a.P : P).cls === 8 && !((a ? a.st : st).down > 0)).filter((a, i) => !i || a).map(by => ({k:'math', by, dr:(f, now) => myStar(now)}));
const flyFist = (x0, y0, x1, y1, t, s, h0 = 26, h1 = 9, hot = myHot(), al = 1) => mathFx({x:x1, y:y1, t:t + .1, c:hot, dr:f => {  // 꼬리에서 주먹으로 갈수록 하얗게 달아오르는 궤적 + 잔상
  const p = Math.min(1, (f.max - f.t) / t) ** 1.6, a = Math.atan2(y1 - y0, x1 - x0), at = q => [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, h0 + (h1 - h0) * q], A = Math.min(1, f.t * 12) * al;
  if (F3.on) { const T = path(6, t => at(Math.max(-.35, p - 1.1) * (1 - t) + p * t)).map(q => [q[0], q[2] + 1, q[1]]); for (const [v, c, z] of [[26, hot, .8], [11, '#fff0d0', 1]]) strip3(fb3('L'), T, t => v * s * t, fc3(c), al3(A * z, fc3(c)), 1, 0); } else {
  const [X0, Y0] = S2(...at(Math.max(-.35, p - 1.1))), [X1, Y1, k] = S2(...at(p)), L = hyp(X1 - X0, Y1 - Y0) || 1, w = 11 * s * k, nx = -(Y1 - Y0) / L * w, ny = (X1 - X0) / L * w;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = A;
  for (const [v, c] of [[1, hot], [.45, '#fff0d0']]) { const q = g.createLinearGradient(X0, Y0, X1, Y1); q.addColorStop(0, c + '00'); q.addColorStop(.6, c + '90'); q.addColorStop(1, c + 'f0'); g.fillStyle = q; g.beginPath(); g.moveTo(X0, Y0); g.lineTo(X1 + nx * v, Y1 + ny * v); g.lineTo(X1 - nx * v, Y1 - ny * v); g.fill(); }
  g.restore();
  }
  for (const [d, v] of [[.5, .15], [.32, .28], [.16, .45]]) if (p > d * .6) starFist(...at(p - d), a, s * (1 - d * .3), A * v, hot, 0);
  starFist(...at(p), a, s, A, hot);
}});
const pound = (x, y, s = .5) => { pix('spark', x, y - 6, {s, t:.3}); burst(x, y - 8, '#ffb060', 3, 90); sfx('swing'); };
function rush(c, n, gap, m, s, o = {}) {  // 별의 주먹이 번갈아 나가 앞을 두드림
  const reach = 34 + s * 14, F = o.from || 0;
  for (let i = 0; i < n; i++) later(.06 + i * gap, () => { const e = near2(0), on = e && hyp(e.x - P.x, e.y - P.y) < 78 + e.r, a = on ? Math.atan2(e.y - P.y, e.x - P.x) : c.a, d = on ? Math.max(8, hyp(e.x - P.x, e.y - P.y) - e.r * .5) : reach, k = (i & 1 ? 1 : -1) * (10 + i * 7 % 12), x = P.x + Math.cos(a) * d - Math.sin(a) * k * .4, y = P.y + Math.sin(a) * d + Math.cos(a) * k * .4;
    const [u, v] = F ? [x + Math.cos(a) * 46, y + Math.sin(a) * 46] : [P.x - Math.cos(a) * 12, P.y - Math.sin(a) * 12]; flyFist(u - Math.sin(a) * k * 1.6, v + Math.cos(a) * k * 1.6, x, y, o.v || .09, s, 26 + i % 3 * 5, 9, o.hot); if (o.v) for (const z of [-1, 1]) flyFist(u - Math.sin(a) * z * 26, v + Math.cos(a) * z * 26, x - Math.sin(a) * z * (9 + i % 3 * 4) - Math.cos(a) * 8, y + Math.cos(a) * z * (9 + i % 2 * 5) - Math.sin(a) * 8, o.v, s * .7, 16 + (i * 13 + z * 9) % 22, 12, o.hot, .5); later(.08, () => { pound(x, y, .5 * s); few = o.v && (F || i % 3) ? 1 : 0; area(x, y, 22 + 8 * s, () => c.d(m), .25, o.on); few = 0; o.hit?.(x, y, i); }); });
}
// 시간 정지: T초 동안 보스까지 모든 적이 멈춤. 그동안 준 피해는 쌓였다가 풀릴 때 X배로 한꺼번에 들어감 (combat.js의 haltEnd)
// 다른 사람이 20초 안에 멈췄다면 안 걸림 (여럿이 돌아가며 보스를 영영 묶지 못하게)
let hz = null;
function horizon(T, X = 1) {
  const now = performance.now(); if (hz && hz.m === mapN && hz.by !== ally && now - hz.t < 20000) return false;
  hz = {by:ally, t:now, m:mapN}; if (!(halt > 0)) { haltAt = waveAt = now; haltX = 1; } halt = Math.max(halt, T); haltX = Math.max(haltX, X); return true;
}
const haltUp = (r, evo) => (1 + .1 * skMul(r)) * boostOf(15) * (evo ? 1.1 : 1);  // 시간정지: 쌓인 피해에 곱하는 배수
const burstStar = (x, y, r, hot = '#ff9c4a') => { st.flash = .35; st.shake = .5; freeze = .1; sfx('boom'); pix('plasma', x, y - 6, {s:r / 70, t:1, c:hot}); for (let i = 0; i < 4; i++) ringFx(x, y, r * (1.1 - i * .22), i & 1 ? '#fff4dc' : hot, .6); };

const SUN = {
  rush(c) {  // 별똥별처럼 쏟아지는 주먹 + 마지막 한 방. 9·11·17번 패시브를 Lv10까지 찍을 때마다 효과가 하나씩 붙음
    const M = i => P.sk[i] >= SKMAX, n = M(9) ? 15 : 10, gap = .042, T = .06 + n * gap, e = near2(0), D = e ? hyp(e.x - P.x, e.y - P.y) : 99, d = D < 78 + (e?.r || 0) ? Math.max(8, D - e.r - 12) : 26, a = d === 26 ? c.a : Math.atan2(e.y - P.y, e.x - P.x), B = P.jb ? '#a080ff' : '#ff7a30';
    stand(T + .3, .85, 0, a, d); ringFx(P.x, P.y, 30, '#ffe4b0', .25);
    rush(c, n, gap, .27, .85, {v:.1});
    if (M(11)) { ringFx(P.x + Math.cos(a) * (d + 60), P.y + Math.sin(a) * (d + 60), 26, '#fff4dc', .3); rush(c, n, gap, .09, .7, {v:.1, from:1}); }  // 맞은편에서도 쏟아짐
    later(T + .04, () => { const q = near2(0), on = q && hyp(q.x - P.x, q.y - P.y) < 95 + q.r, x = on ? q.x : P.x + Math.cos(a) * 48, y = on ? q.y : P.y + Math.sin(a) * 48; flyFist(P.x - Math.cos(a) * 18, P.y - Math.sin(a) * 18, x, y, .08, 1.5, 30, 10);
      later(.08, () => { st.shake = .2; sfx('boom'); pix('slam', x, y + 4, {s:.5, t:.8}); ringFx(x, y, 40, '#fff4dc', .35); area(x, y, 30, () => c.d(1.2), 2.2);
        if (M(17)) { if (P.jb) { pix('implode', x, y - 6, {s:1, t:.5, c:B}); } else pix('fpillar', x, y + 6, {s:.7, t:.9}); boom2(x, y, 68, c.d(1.3), B, 1); if (P.jb) for (const e of foes(x, y, 68)) e.slow = Math.max(e.slow || 0, 2); } }); });
  },
  pull(c) {  // 중력에 걸린 졸개는 코앞까지 끌려옴
    const a = c.a, l = foes(P.x, P.y, 125).filter(e => { const x = e.x - P.x, y = e.y - P.y, L = hyp(x, y) || 1; return L < e.r + 10 || (x * Math.cos(a) + y * Math.sin(a)) / L > .45; }), X = P.x + Math.cos(a) * 26, Y = P.y + Math.sin(a) * 26;
    const hot = myHot(); stand(.5, .85, 0, a, 14); pix('implode', X, Y - 6, {s:.8, t:.5, c:hot});
    mathFx({x:X, y:Y, t:.45, c:'#ff9c4a', u:(f, dt) => { for (const e of l) if (!e.boss && e.hp > 0) { const x = X - e.x, y = Y - e.y, L = hyp(x, y) || 1; if (L > e.r) moveE(e, x / L * Math.min(L, 290 * dt), y / L * Math.min(L, 290 * dt)); } }, dr:(f, now) => { const p = 1 - f.t / f.max, al = Math.min(1, f.t * 5);
      for (let i = 0; i < 11; i++) { const q = a + (i - 5) * .19, r = 126 * (1 - p) * (.65 + hs(i, 2, 8) * .5); ribbon(path(10, t => { const w = r * (1 - t * .75), z = q + (1 - t) * .35 * (i & 1 ? 1 : -1); return [X + Math.cos(z) * w, Y + Math.sin(z) * w, 6 + hs(i, 5, 1) * 14 * (1 - t)]; }), 5, i % 3 ? hot : '#ffd890', al); }
      hole(X, Y, 14, 5 + p * 8, al, now, hot); }});
    later(.36, () => { sfx('hit'); for (const e of l) if (e.hp > 0) { hit(e, c.d(2.6), 0, 0); e.slow = Math.max(e.slow || 0, 2); cutFx(e, .5, hot); } });
    later(.42, () => { ringFx(X, Y, 34, '#fff4dc', .3); burst(X, Y - 8, hot, 14, 120); });
  },
  eclipse(c) {  // 켜 둔 동안 별이 곁에 남아 함께 때림
    st.buff = 10 * c.t; for (const f of FX) if (f.ecl && !f.pos) f.t = 0; const hot = myHot(); stand(.5, 1.05); ringFx(P.x, P.y, 34, hot, .6); pix('nova', P.x, P.y, {s:.5, t:.6, c:hot}); let n = .4, k = 0;
    mathFx({ecl:1, x:P.x, y:P.y, t:10 * c.t, c:hot, dr:(f, now) => { const al = Math.min(.8, f.t * 2, (f.max - f.t) * 3); for (let i = 0; i < 2; i++) { const z = now / 330 + i * Math.PI; ribbon(path(10, t => { const q = z + t * 1.5; return [f.x + Math.cos(q) * 17, f.y + Math.sin(q) * 17, 7 + i * 5 + Math.sin(q * 2) * 3]; }), 4, hot, al); } }, u:(f, dt) => { f.x = P.x; f.y = P.y; if (st.buff <= 0) f.t = 0; if ((n -= dt) > 0) return; n = .7; const e = near2(0); if (!e || hyp(e.x - P.x, e.y - P.y) > 105 + e.r) return; k ^= 1; const {x, y} = e; flyFist(P.x + (k ? 14 : -14), P.y - 8, x, y, .12, .6, 34); later(.12, () => { pound(x, y, .4); area(x, y, 20, () => c.d(.55), .1); }); }});
  },
  clap(c, turn = 0, m = 5) {  // 양쪽에서 날아온 큰 주먹이 맞부딪침
    const [x, y] = aimSpot(45, 115), a = c.a + Math.PI / 2 + turn, X = Math.cos(a) * 74, Y = Math.sin(a) * 74; for (const s of [-1, 1]) flyFist(x + X * s, y + Y * s, x + X * s * .13, y + Y * s * .13, .28, 1.55, 18, 12);
    const hot = myHot(); later(.28, () => { st.shake = .3; pix('slam', x, y + 4, {s:.6, t:1}); pix('plasma', x, y - 8, {s:.7, t:.6, c:hot}); ringFx(x, y, 48, '#fff4dc', .4);
      mathFx({x, y, t:.32, c:hot, dr:f => { const p = 1 - f.t / f.max, al = f.t / f.max; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const r = (18 + i * 9) + 50 * p ** .6, m = c.a + (s > 0 ? 0 : Math.PI); ribbon(path(12, t => { const q = m + (t - .5) * (1.9 - i * .35); return [x + Math.cos(q) * r, y + Math.sin(q) * r, 8]; }), 8 - i * 2, i ? hot : '#ffe4b0', al, 1); } }});  // 양옆으로 밀려나는 초승달 충격파
      explode(x, y, 42, c.d(m)); }); return [x, y];
  },
  wind(c) {  // 몸에서 밖으로 퍼지는 태양풍
    const hot = myHot(); stand(.6, 1); field(P.x, P.y, 64, 9, .32, () => c.d(.7), hot, (f, now) => { const al = fd(f);
      for (let i = 0; i < 14; i++) { const v = (now / 620 + hs(i, 1, 6)) % 1, z = i * TAU / 14 + Math.floor(now / 620 + hs(i, 1, 6)) * 1.7, r = 12 + v * 58; ribbon(path(10, t => { const w = Math.max(6, r - (1 - t) * 30), q = z + w / 48; return [f.x + Math.cos(q) * w, f.y + Math.sin(q) * w, 5 + hs(i, 3, 3) * 12]; }), 6, i % 3 ? hot : '#ffd890', al * Math.sin(v * Math.PI) * .95); }
      for (let i = 0; i < 3; i++) { const q = now / 700 + i * TAU / 3; ribbon(path(16, t => [f.x + Math.cos(q + t * 1.7) * 64, f.y + Math.sin(q + t * 1.7) * 64, 3]), 5, hot, al * .6); } }, {mv:follow, on:slow(1.5), kb:.6, tick:(f, k) => { if (k % 3 === 1) ringFx(f.x, f.y, 60, hot, .4); burst(f.x + Math.cos(k) * 40, f.y + Math.sin(k) * 40, hot, 5, 90); }});
  },
  horizon(c) {  // 멈춘 동안의 주먹은 자국만 남고, 지평선이 무너질 때 한꺼번에 터짐
    const [x, y] = aimSpot(50, 120), T = 1.9, R = 112, M = [], hot = myHot(); horizon(T); gone(T + .1); sfx('boss');
    for (let i = 0; i < 10; i++) later(.3 + i * .14, () => { const l = foes(x, y, R), e = l[i % (l.length || 1)], q = i * 2.4, X = e ? e.x + Math.cos(q) * e.r * .5 : x + Math.cos(q) * 40, Y = e ? e.y + Math.sin(q) * e.r * .4 : y + Math.sin(q) * 40; flyFist(X + Math.cos(q) * 62, Y + Math.sin(q) * 46, X, Y, .11, 1.05, 30); later(.11, () => { M.push([X, Y]); sfx('hit'); }); });
    mathFx({x, y, t:T + .15, c:'#ffb060', u:f => { if (f.max - f.t < T || f.go) return; f.go = 1; const n = M.length; burstStar(x, y, R, hot); M.forEach(([X, Y]) => { pix('plasma', X, Y - 6, {s:.35, t:.5, c:hot}); }); area(x, y, R, () => c.d(1.8 * n), 0); area(x, y, R, () => c.d(7), .6); }, dr:(f, now) => {
      const a = f.max - f.t, r = R * Math.min(1, a * 5) * (f.t < .2 ? f.t * 5 : 1), al = Math.min(1, a * 6); fill2(arc2(x, y, r, 0, TAU, 44), '#040208', al * .5); fill2(arc2(x, y, r * .8, 0, TAU, 44), '#040208', al * .35);
      line2(arc2(x, y, r, 0, TAU, 52), '#fff4dc', 1.5, al); for (let i = 0; i < 4; i++) { const q = -now / 420 + i * TAU / 4; ribbon(path(18, t => [x + Math.cos(q + t * 1.4) * r, y + Math.sin(q + t * 1.4) * r, 2]), 9, i & 1 ? '#ffd890' : hot, al); }
      inflow(x, y, 22, r * .95, 9, 4, hot, al * .55, -now / 900, 4, 1.1);
      for (let i = 0; i < 24; i++) { const q = i * 2.4, w = r * (.3 + .65 * hs(i, 3, 5)); tile2(x + Math.cos(q) * w, y + Math.sin(q) * w, 1.6, '#fff4dc', al * (.4 + .4 * hs(i, 6, 2))); }
      deadStar(x, y - 8, .95 + .1 * Math.min(1, a), al * .9, now, hot); for (const [X, Y] of M) star4(X, Y, 10, 13 + Math.sin(now / 60 + X) * 2, hot, 1);
    }}); return [x, y];
  },
};
const SUNJ = {
  // ---- 초신성: 백열, 연타와 폭발 ----
  corona(c) { stand(.55, .85, 0, c.a, 12); for (const k of [-1, 1]) later(k > 0 ? .2 : .02, () => { const a = c.a, w = 42, at = q => [P.x + Math.cos(a + k * q) * w, P.y + Math.sin(a + k * q) * w], x0 = P.x, y0 = P.y; mathFx({x:x0, y:y0, t:.28, c:'#ff7a30', dr:f => { const p = Math.min(1, (f.max - f.t) / .16), q = -1.5 + p * 2.1, l = Array.from({length:9}, (_, i) => { const z = q - i * .2 * p; return [x0 + Math.cos(a + k * z) * w, y0 + Math.sin(a + k * z) * w, 12]; }), al = Math.min(1, f.t * 9); l.reverse(); ribbon(l, 26, '#ff5a20', al); ribbon(l.map(([u, v, h]) => [x0 + (u - x0) * 1.12, y0 + (v - y0) * 1.12, h + 5]), 9, '#ffb050', al * .8); l.reverse(); starFist(l[0][0], l[0][1], 12, a + k * (q + 1.57), 1.15, al, '#ffb060'); }});
      later(.12, () => { const [x, y] = at(0); pix('fpillar', x, y + 5, {s:.45, t:.7}); sfx('boom'); for (const e of foes(P.x, P.y, 62)) { const q = Math.atan2(e.y - P.y, e.x - P.x) - a; if (Math.cos(q) > -.2 || hyp(e.x - P.x, e.y - P.y) < e.r + 8) { hit(e, c.d(2.8), Math.cos(a) * .6, Math.sin(a) * .6); burst(e.x, e.y - 8, '#ffb060', 5, 90); } } }); });
    if (c.evo) later(.48, () => { for (let i = 1; i < 5; i++) later(i * .05, () => pix('fpillar', P.x + Math.cos(c.a) * i * 32, P.y + Math.sin(c.a) * i * 32 + 5, {s:.5, t:.8})); beam(P.x, P.y, c.a, 165, 18, () => c.d(2.8), '#ff7a30'); }); },
  barrage(c) { const n = c.evo ? 18 : 12; stand(.3 + n * .065, .95, '#ffd8a0', c.a, 16); rush(c, n, .065, .95, .95, {v:.1, hot:'#ffd8a0', hit:(x, y, i) => { if (i === n - 1) { st.shake = .2; pix('plasma', x, y - 6, {s:.7, t:.6, c:'#ffc070'}); ringFx(x, y, 40, '#fff4dc', .4); } }}); },
  loop(c) { const R = c.evo ? 78 : 60; field(P.x, P.y, R, c.evo ? 14 : 10, .26, () => c.d(1), '#ff7a30', (f, now) => { const al = fd(f); for (let i = 0; i < 4; i++) { const q = now / 420 + i * TAU / 4; ribbon(path(16, t => [f.x + Math.cos(q + t * 1.35) * R, f.y + Math.sin(q + t * 1.35) * R, 3 + Math.sin(now / 90 + i + t * 9) * 2]), 9, i & 1 ? '#ff9030' : '#ff4a18', al * .9); }
    for (let i = 0; i < 7; i++) { const q = i * TAU / 7 + now / 900, v = (now / 700 + hs(i, 2, 2)) % 1, w = .3 + .1 * hs(i, 1, 1), H = 30 + 20 * hs(i, 7, 3), A = al * Math.sin(v * Math.PI); for (const [m, W, C] of [[1, 8, '#ff4a18'], [.72, 5, '#ffa040']]) ribbon(path(14, t => { const u = Math.min(1, v * 1.7) * t, z = q + (u - .5) * w * 2 * m; return [f.x + Math.cos(z) * R * .92, f.y + Math.sin(z) * R * .92, Math.sin(u * Math.PI) * H * m]; }), W, C, A); } },  // 자기장을 따라 솟았다 되돌아오는 불의 고리
    {mv:follow, kb:.3, tick:(f, k) => { sfx('swing'); const q = k * 2.4; burst(f.x + Math.cos(q) * R * .8, f.y + Math.sin(q) * R * .8, '#ff8a3a', 4, 90); }, end:f => { if (c.evo) boom2(f.x, f.y, R, c.d(1.5), '#ff7a30', 1.1); }}); },
  laststar(c) { gone(3.1); const [x, y] = aimSpot(60, 130), R = 112; ult(c, x, y, R, '#ff9c4a', (f, now) => { const al = fd(f), T = f.max - f.t, s = .8 + Math.min(1, T / f.T) * .4, sh = T < f.T ? Math.sin(now / 24) * T : 0; sig(x, y, R, 12, 5, '#ff7a30', al * .35, now / 1500); for (let i = 0; i < 5; i++) { const q = now / 500 + i * TAU / 5; ribbon(path(16, t => [x + Math.cos(q + t * 1.15) * R, y + Math.sin(q + t * 1.15) * R, 3]), 9, i & 1 ? '#ffb050' : '#ff5a20', al); } if (!f.go) inflow(x, y, 16, R * .95, 10, 6, '#ff7a30', al * .8, now / 600, 6, 1.3); if (!f.go) deadStar(x + sh, y - 6, s, al, now, T > f.T * .6 ? '#ffd8a0' : '#ff9c4a'); else for (let i = 0; i < 12; i++) { const q = i * TAU / 12, w = Math.min(1, (T - f.T) * 2.4) * R; ribbon(path(8, t => [x + Math.cos(q) * w * (.25 + .75 * t), y + Math.sin(q) * w * (.25 + .75 * t), 20]), 13, '#ff8a30', al); starFist(x + Math.cos(q) * w, y + Math.sin(q) * w, 20, q, .75, al, '#ffd8a0'); } },
    {c2:'#ffe4b0', tick:(f, k) => { const l = foes(x, y, R), e = l[k % (l.length || 1)] || {x:x + Math.cos(k * 2.4) * 50, y:y + Math.sin(k * 2.4) * 40}; flyFist(x + (k & 1 ? 26 : -26), y - 6, e.x, e.y, .14, 1.35, 52); pound(e.x, e.y, .8); }, end:() => { pix('mete', x, y + 6, {s:1.5, t:1.2}); }}); return [x, y]; },
  // ---- 특이점: 무게와 느려지는 시간 ----
  tidal(c) { const e = near2(0), [x, y] = e && hyp(e.x - P.x, e.y - P.y) < 150 ? [e.x, e.y] : aimSpot(50, 120), go = (t, m, a) => later(t, () => { sfx('crit'); mathFx({x, y, t:.5, c:'#a080ff', dr:f => { const p = Math.min(1, (f.max - f.t) * 6), al = Math.min(1, f.t * 5), C = Math.cos(a), S = Math.sin(a); for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) ribbon(path(12, t => { const u = s * (1 - t * .96), w = i * 11 * (1 - p * .92 * (1 - u * u)); return [x + C * u * 78 - S * w, y + S * u * 78 + C * w, 9 + Math.abs(i)]; }), 5.5, i & 1 ? '#8060ff' : '#c0a0ff', al); hole(x, y, 12, 5 + p * 5, al, performance.now(), '#a080ff'); for (const s of [-1, 1]) starFist(x + C * s * 66 * p, y + S * s * 66 * p, 12, a + (s < 0 ? Math.PI : 0), .7, al, '#a080ff'); }}); ringFx(x, y, 44, '#c0a0ff', .35); area(x, y, 42, () => c.d(m), 0, slow(2)); }); go(.12, 5.6, c.a); if (c.evo) go(.5, 2.8, c.a + 1.57); return [x, y]; },
  disk(c) { const [x, y] = aimSpot(50, 120), R = c.evo ? 70 : 56; field(x, y, R, c.evo ? 14 : 10, .24, () => c.d(1), '#a080ff', (f, now) => { const al = fd(f); inflow(x, y, 16, R * 1.05, 9, 9, '#8a5cff', al * .9, now / 260, 7, 2.1); inflow(x, y, 14, R * .7, 6, 6, '#d0b0ff', al * .8, now / 170, 11, 1.9); hole(x, y, 14, 15 + Math.sin(now / 120), al, now, '#b890ff'); },
    {mv:(f, dt) => { if (dt) for (const e of foes(x, y, R + 15)) if (!e.boss) { const X = x - e.x, Y = y - e.y, L = hyp(X, Y) || 1; if (L > 12) moveE(e, X / L * 55 * dt - Y / L * 30 * dt, Y / L * 55 * dt + X / L * 30 * dt); } }, on:slow(1.2), tick:() => sfx('hit'), end:() => { if (c.evo) boom2(x, y, R, c.d(1.6), '#a080ff', 1.1); }}); return [x, y]; },
  drift(c) { const a = c.a, R = c.evo ? 50 : 38, n = c.evo ? 13 : 9; field(P.x + Math.cos(a) * 24, P.y + Math.sin(a) * 24, R, n, .25, () => c.d(1.05), '#8060ff', (f, now) => { const al = fd(f); inflow(f.x, f.y, 12, R * 1.1, 7, 7, '#8060ff', al * .9, now / 240, 9, 2); hole(f.x, f.y, 14, R * .3, al, now, '#a080ff'); },
    {mv:(f, dt) => { const e = near3(f.x, f.y), b = e ? Math.atan2(e.y - f.y, e.x - f.x) : a, v = e && hyp(e.x - f.x, e.y - f.y) < 8 ? 0 : 46; f.x += Math.cos(b) * v * dt; f.y += Math.sin(b) * v * dt; if (dt) for (const o of foes(f.x, f.y, R + 20)) if (!o.boss) { const X = f.x - o.x, Y = f.y - o.y, L = hyp(X, Y) || 1; if (L > 8) moveE(o, X / L * 65 * dt, Y / L * 65 * dt); } }, on:slow(1), tick:() => sfx('hit')}); },
  endtime() {
    if (!horizon(5, haltUp(P.sk[15], evolved(15)))) { st.scd[15] = 0; P.mp += mpCost(15); if (!ally) msg('친구가 방금 시간을 멈췄다. 잠시 뒤에 쓰자'); return; }
    st.dark = 0; stand(.8, 1.15); sfx('boss'); for (const r of [120, 80, 40]) ringFx(P.x, P.y, r, '#ffffff', .6);
  },
};
