'use strict';
// ---------- 흑점: 죽은 별이 등 뒤에 떠서 대신 때림. 별은 다리 없는 바위 몸통 + 머리 자리의 일식 고리 + 따로 떠다니는 주먹 ----------
const scrA = (x, y, a) => { const p = S2(x, y), q = S2(x + Math.cos(a) * 10, y + Math.sin(a) * 10); return Math.atan2(q[1] - p[1], q[0] - p[0]); };  // 땅 위의 방향 → 화면 속 각도
const polyF = (l, c) => { g.beginPath(); l.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = c; g.fill(); }, polyL = (l, c, w) => { g.beginPath(); l.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const ROCK = [[-15, -4], [-10, -9], [5, -10], [11, -8], [14, -3], [14, 4], [11, 8], [4, 10], [-9, 9], [-13, 5], [-10, 1]];
function starFist(x, y, h, a, s = 1, al = 1, hot = '#ff9c4a') {  // 손목이 부서진 검은 돌주먹. 금마다 빛이 샘
  if (al <= 0) return; const [X, Y, k] = S2(x, y, h), r = scrA(x, y, a), z = s * k; glow(X, Y, 25 * z, hot, al * .75);
  g.save(); g.globalAlpha = Math.min(1, al); g.translate(X, Y); g.rotate(r); g.scale(z, Math.cos(r) < 0 ? -z : z); g.lineJoin = 'round';
  polyF(ROCK, '#0d0914'); polyF([[-9, -8], [4, -9], [9, -7], [-6, -5]], '#453650'); polyL([...ROCK, ROCK[0]], hot, 1.3);
  for (const l of [[[5, -9], [6, -4], [13, -4]], [[6, -4], [5, 1], [14, 1]], [[5, 1], [6, 5], [12, 6]]]) polyL(l, hot, 1.1);
  polyL([[-14, -3], [-8, -2], [-5, -6], [0, -3]], '#fff4dc', 1.5); polyL([[-8, -2], [-4, 3], [1, 2], [3, 8]], '#fff4dc', 1.5); g.restore();
}
function eclipse(x, y, h, r, al, now, hot = '#ff9c4a') {  // 일식 고리: 검은 원반 둘레로 새는 빛
  const [X, Y, k] = S2(x, y, h), R = r * k; glow(X, Y, R * 3.2, hot, al); g.save(); g.globalAlpha = clamp(al, 0, 1); g.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const q = i * .4488 + now / 1900, l = R * (1.3 + .35 * Math.sin(now / 170 + i * 2.3)); polyL([[X + Math.cos(q) * R, Y + Math.sin(q) * R], [X + Math.cos(q + .16) * l, Y + Math.sin(q + .16) * l]], i & 1 ? hot : '#ffe4b0', 1.6 * k); }
  circ(X, Y, R); g.fillStyle = '#040208'; g.fill(); g.strokeStyle = '#fff8e8'; g.lineWidth = 1.8 * k; g.stroke(); g.restore();
}
function deadStar(x, y, s, al, now, hot = '#ff9c4a') {
  const b = 6 + Math.sin(now / 260) * 2, L = l => l.map(([u, h]) => [x + u * s, y, (h + b) * s]), body = L([[-2, 0], [3, 1], [9, 14], [19, 34], [16, 43], [6, 47], [-7, 47], [-17, 42], [-18, 33], [-8, 13]]);
  dot2(x, y, 24 * s, hot, al * .5); fill2(body, '#0d0914', al * .95); fill2(L([[-17, 42], [-7, 47], [6, 47], [16, 43], [0, 40]]), '#453650', al * .9); line2([...body, body[0]], hot, 1.5, al * .8);
  for (const l of [[[0, 41], [-3, 33], [3, 26], [0, 16], [2, 5]], [[-3, 33], [-11, 30], [-14, 37]], [[3, 26], [10, 31], [13, 39]]]) line2(L(l), hot, 4, al * .5), line2(L(l), '#fff4dc', 1.5, al);
  eclipse(x, y, (62 + b) * s, 9 * s, al, now, hot);
}
// 별은 늘 등 뒤를 따라다님. stand = t초 동안 앞(a쪽 d만큼)으로 튀어나감, d가 0이면 제자리에서 커짐. gone = 더 큰 별이 나오는 동안 숨음
const stand = (t, s = .8, hot, a = 0, d = 0) => mathFx({lung:1, x:P.x, y:P.y, t, s, hot, a, d, c:'#ff9c4a', dr() {}}), gone = t => mathFx({lung:1, gone:1, x:P.x, y:P.y, t, c:'#ff9c4a', dr() {}});
function myStar(now) {
  const f = FX.findLast(f => f.lung && f.t > 0 && (f.by || null) === ally), o = st.star ||= {x:P.x, y:P.y, s:.62, al:0, n:now, l:[]}, dt = clamp((now - o.n) / 1000, 0, .1), side = (st.aimT > 0 ? st.ax : st.fx) < 0 ? 1 : -1, buff = st.buff > 0;
  const X = f && f.d ? P.x + Math.cos(f.a) * f.d : P.x + side * 16, Y = f && f.d ? P.y + Math.sin(f.a) * f.d - 5 : P.y - 9, k = 1 - Math.exp(-dt * (f ? 30 : 9)), hot = f?.hot || (P.jt && P.jb ? '#b890ff' : P.jt > 1 ? '#ffc070' : '#ff9c4a');
  if (hyp(X - o.x, Y - o.y) > 150) { o.x = X; o.y = Y; o.l = []; }
  o.n = now; o.x += (X - o.x) * k; o.y += (Y - o.y) * k; o.s += ((f?.s || (buff ? .78 : .62)) - o.s) * k; o.al += ((f?.gone ? 0 : f ? .9 : buff ? .75 : .5) - o.al) * k;
  if (o.al < .03) return;
  o.l.push([o.x, o.y]); if (o.l.length > 7) o.l.shift();
  if (f && f.d) for (const i of [0, 3]) if (o.l[i]) deadStar(...o.l[i], o.s, o.al * (.16 + i * .05), now, hot);  // 튀어나갈 때의 잔상
  deadStar(o.x, o.y, o.s, o.al, now, hot);
  if (!f) for (const s of [-1, 1]) starFist(o.x + s * 15, o.y + 3, 24 + Math.sin(now / 260 + s) * 3, s > 0 ? -.4 : 3.5, .42, o.al, hot);  // 쉴 때는 두 주먹이 곁에 떠 있음
}
const stars = pals => [null, merc, ...pals].filter(a => a !== undefined && (a ? a.P : P).cls === 8 && !((a ? a.st : st).down > 0)).filter((a, i) => !i || a).map(by => ({k:'math', by, dr:(f, now) => myStar(now)}));
const flyFist = (x0, y0, x1, y1, t, s, h0 = 26, h1 = 9, hot) => mathFx({x:x1, y:y1, t:t + .1, c:'#ff9c4a', dr:f => {
  const p = Math.min(1, (f.max - f.t) / t) ** 1.6, a = Math.atan2(y1 - y0, x1 - x0), at = q => [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, h0 + (h1 - h0) * q]; line2([at(Math.max(0, p - .45)), at(p)], '#ff7a30', 15 * s, .4); line2([at(Math.max(0, p - .3)), at(p)], '#ffe8c0', 5 * s, .6); starFist(...at(p), a, s, Math.min(1, f.t * 12), hot); }});
const pound = (x, y, s = .5) => { pix('spark', x, y - 6, {s, t:.3}); burst(x, y - 8, '#ffb060', 3, 90); sfx('swing'); };
function rush(c, n, gap, m, s, o = {}) {  // 별의 주먹이 번갈아 나가 앞을 두드림
  const reach = 34 + s * 14, F = o.from || 0;
  for (let i = 0; i < n; i++) later(.06 + i * gap, () => { const e = near2(0), on = e && hyp(e.x - P.x, e.y - P.y) < 78 + e.r, a = on ? Math.atan2(e.y - P.y, e.x - P.x) : c.a, d = on ? Math.max(8, hyp(e.x - P.x, e.y - P.y) - e.r * .5) : reach, k = (i & 1 ? 1 : -1) * (10 + i * 7 % 12), x = P.x + Math.cos(a) * d - Math.sin(a) * k * .4, y = P.y + Math.sin(a) * d + Math.cos(a) * k * .4;
    const [u, v] = F ? [x + Math.cos(a) * 46, y + Math.sin(a) * 46] : [P.x - Math.cos(a) * 12, P.y - Math.sin(a) * 12]; flyFist(u - Math.sin(a) * k * 1.6, v + Math.cos(a) * k * 1.6, x, y, o.v || .09, s, 26 + i % 3 * 5, 9, o.hot); later(.08, () => { pound(x, y, .5 * s); few = o.v && (F || i % 3) ? 1 : 0; area(x, y, 22 + 8 * s, () => c.d(m), .25, o.on); few = 0; o.hit?.(x, y, i); }); });
}
// 사건의 지평선: 안의 모든 것이 멈춤. 보스는 짧게, 12초 안에 다시 걸리지 않음
function horizon(x, y, R, T) {
  const l = foes(x, y, R), now = performance.now(); pin(l, T); for (const e of l) if (e.boss && !(now - e.hz < 12000)) { e.hz = now; e.cast = Math.max(e.cast || 0, 1.6); }
  st.gray = Math.max(st.gray, T);
  mathFx({x, y, t:T, c:'#ffb060', u:(f, dt) => { for (const s of Sh) if (!s.mine && hyp(s.x - x, s.y - y) < R) { s.x -= s.vx * dt; s.y -= s.vy * dt; s.l += dt; } }, dr() {}});
}
const burstStar = (x, y, r, hot = '#ff9c4a') => { st.flash = .35; st.shake = .5; freeze = .1; sfx('boom'); pix('plasma', x, y - 6, {s:r / 70, t:1, c:hot}); for (let i = 0; i < 4; i++) ringFx(x, y, r * (1.1 - i * .22), i & 1 ? '#fff4dc' : hot, .6); };

const SUN = {
  rush(c) {  // 별똥별처럼 쏟아지는 주먹 + 마지막 한 방. 9·11·17번 패시브를 Lv10까지 찍을 때마다 효과가 하나씩 붙음
    const M = i => P.sk[i] >= SKMAX, n = M(9) ? 15 : 10, gap = .042, T = .06 + n * gap, e = near2(0), D = e ? hyp(e.x - P.x, e.y - P.y) : 99, d = D < 78 + (e?.r || 0) ? Math.max(8, D - e.r - 12) : 26, a = d === 26 ? c.a : Math.atan2(e.y - P.y, e.x - P.x), B = P.jb ? '#a080ff' : '#ff7a30';
    stand(T + .3, .85, '#ffc070', a, d); ringFx(P.x, P.y, 30, '#ffe4b0', .25);
    rush(c, n, gap, .27, .85, {v:.1});
    if (M(11)) { ringFx(P.x + Math.cos(a) * (d + 60), P.y + Math.sin(a) * (d + 60), 26, '#fff4dc', .3); rush(c, n, gap, .09, .7, {v:.1, from:1, hot:'#fff0c8'}); }  // 맞은편에서도 쏟아짐
    later(T + .04, () => { const q = near2(0), on = q && hyp(q.x - P.x, q.y - P.y) < 95 + q.r, x = on ? q.x : P.x + Math.cos(a) * 48, y = on ? q.y : P.y + Math.sin(a) * 48; flyFist(P.x - Math.cos(a) * 18, P.y - Math.sin(a) * 18, x, y, .08, 1.5, 30, 10, '#ffd890');
      later(.08, () => { st.shake = .2; sfx('boom'); pix('slam', x, y + 4, {s:.5, t:.8}); ringFx(x, y, 40, '#fff4dc', .35); area(x, y, 30, () => c.d(1.2), 2.2);
        if (M(17)) { if (P.jb) { pix('implode', x, y - 6, {s:1, t:.5, c:B}); } else pix('fpillar', x, y + 6, {s:.7, t:.9}); boom2(x, y, 68, c.d(1.3), B, 1); if (P.jb) for (const e of foes(x, y, 68)) e.slow = Math.max(e.slow || 0, 2); } }); });
  },
  pull(c) {  // 중력에 걸린 졸개는 코앞까지 끌려옴
    const a = c.a, l = foes(P.x, P.y, 125).filter(e => { const x = e.x - P.x, y = e.y - P.y, L = hyp(x, y) || 1; return L < e.r + 10 || (x * Math.cos(a) + y * Math.sin(a)) / L > .45; }), X = P.x + Math.cos(a) * 26, Y = P.y + Math.sin(a) * 26;
    pix('implode', X, Y - 6, {s:.8, t:.5, c:'#ff9c4a'});
    mathFx({x:X, y:Y, t:.45, c:'#ff9c4a', u:(f, dt) => { for (const e of l) if (!e.boss && e.hp > 0) { const x = X - e.x, y = Y - e.y, L = hyp(x, y) || 1; if (L > e.r) moveE(e, x / L * Math.min(L, 290 * dt), y / L * Math.min(L, 290 * dt)); } }, dr:(f, now) => { const p = 1 - f.t / f.max, al = Math.min(1, f.t * 5); for (let i = 0; i < 9; i++) { const q = a + (i - 4) * .2, r = 118 * (1 - p) * (.6 + hs(i, 2, 8) * .5); line2([[X + Math.cos(q) * r, Y + Math.sin(q) * r, 7], [X + Math.cos(q) * r * .55, Y + Math.sin(q) * r * .55, 7]], i & 1 ? '#ff9c4a' : '#fff4dc', 2.5, al); } eclipse(X, Y, 12, 6 + p * 7, al, now); }});
    later(.36, () => { sfx('hit'); for (const e of l) if (e.hp > 0) { hit(e, c.d(2.6), 0, 0); e.slow = Math.max(e.slow || 0, 2); cutFx(e, .5, '#ffb060'); } });
  },
  eclipse(c) {  // 켜 둔 동안 별이 곁에 남아 함께 때림
    st.buff = 10 * c.t; for (const f of FX) if (f.ecl && !f.pos) f.t = 0; ringFx(P.x, P.y, 34, '#ffb060', .6); pix('nova', P.x, P.y, {s:.5, t:.6, c:'#ff9c4a'}); let n = .4, k = 0;
    mathFx({ecl:1, x:P.x, y:P.y, t:10 * c.t, c:'#ff9c4a', dr() {}, u:(f, dt) => { f.x = P.x; f.y = P.y; if (st.buff <= 0) f.t = 0; if ((n -= dt) > 0) return; n = .7; const e = near2(0); if (!e || hyp(e.x - P.x, e.y - P.y) > 105 + e.r) return; k ^= 1; const {x, y} = e; flyFist(P.x + (k ? 14 : -14), P.y - 8, x, y, .12, .6, 34); later(.12, () => { pound(x, y, .4); area(x, y, 20, () => c.d(.55), .1); }); }});
  },
  clap(c, turn = 0, m = 5) {  // 양쪽에서 날아온 큰 주먹이 맞부딪침
    const [x, y] = aimSpot(45, 115), a = c.a + Math.PI / 2 + turn, X = Math.cos(a) * 74, Y = Math.sin(a) * 74; for (const s of [-1, 1]) flyFist(x + X * s, y + Y * s, x + X * s * .13, y + Y * s * .13, .28, 1.55, 18, 12);
    later(.28, () => { st.shake = .3; pix('slam', x, y + 4, {s:.6, t:1}); ringFx(x, y, 48, '#fff4dc', .4); explode(x, y, 42, c.d(m)); }); return [x, y];
  },
  wind(c) {  // 몸에서 밖으로 퍼지는 태양풍
    field(P.x, P.y, 64, 9, .32, () => c.d(.7), '#ff9c4a', (f, now) => { const al = fd(f); for (let i = 0; i < 18; i++) { const q = i * .349 + Math.sin(i * 7) * .1, r = (now / 8 + i * 31) % 66, u = r + 12; line2([0, 1, 2, 3].map(j => { const w = r + (u - r) * j / 3, z = q + w / 95; return [f.x + Math.cos(z) * w, f.y + Math.sin(z) * w, 5 + i % 3 * 4]; }), i % 3 ? '#ff8a3a' : '#fff0c8', 3, al * (1 - r / 72)); } line2(arc2(f.x, f.y, 64, 0, TAU, 40), '#ff9c4a', 2, al * .5); }, {mv:follow, on:slow(1.5), kb:.6, tick:(f, k) => { if (k % 3 === 1) ringFx(f.x, f.y, 60, '#ffcf90', .4); }});
  },
  horizon(c) {  // 멈춘 동안의 주먹은 자국만 남고, 지평선이 무너질 때 한꺼번에 터짐
    const [x, y] = aimSpot(50, 120), T = 1.9, R = 112, M = []; horizon(x, y, R, T); gone(T + .1); sfx('boss');
    for (let i = 0; i < 10; i++) later(.3 + i * .14, () => { const l = foes(x, y, R), e = l[i % (l.length || 1)], q = i * 2.4, X = e ? e.x + Math.cos(q) * e.r * .5 : x + Math.cos(q) * 40, Y = e ? e.y + Math.sin(q) * e.r * .4 : y + Math.sin(q) * 40; flyFist(X + Math.cos(q) * 62, Y + Math.sin(q) * 46, X, Y, .11, 1.05, 30); later(.11, () => { M.push([X, Y]); sfx('hit'); }); });
    mathFx({x, y, t:T + .15, c:'#ffb060', u:f => { if (f.max - f.t < T || f.go) return; f.go = 1; const n = M.length; burstStar(x, y, R); M.forEach(([X, Y]) => { pix('plasma', X, Y - 6, {s:.35, t:.5, c:'#ffb060'}); }); area(x, y, R, () => c.d(1.8 * n), 0); area(x, y, R, () => c.d(7), .6); }, dr:(f, now) => {
      const a = f.max - f.t, r = R * Math.min(1, a * 5) * (f.t < .2 ? f.t * 5 : 1), al = Math.min(1, a * 6); fill2(arc2(x, y, r, 0, TAU, 44), '#040208', al * .55); line2(arc2(x, y, r, 0, TAU, 52), '#fff4dc', 2.5, al); line2(arc2(x, y, r * 1.05, now / 500, now / 500 + 4.4, 40), '#ff8a3a', 7, al * .6);
      for (let i = 0; i < 24; i++) { const q = i * 2.4, w = r * (.3 + .65 * hs(i, 3, 5)); tile2(x + Math.cos(q) * w, y + Math.sin(q) * w, 2.5, '#fff4dc', al * .7); } deadStar(x, y - 34, 1.25, al * .85, now); for (const [X, Y] of M) { const [u, v, k] = S2(X, Y, 10); glow(u, v, 17 * k, '#ff7a30', 1); for (let i = 0; i < 3; i++) { const q = i * 1.05 + X; line2([[X - Math.cos(q) * 9, Y, 10 - Math.sin(q) * 9], [X + Math.cos(q) * 9, Y, 10 + Math.sin(q) * 9]], '#fff4dc', 1.8, 1); } }
    }}); return [x, y];
  },
};
const SUNJ = {
  // ---- 초신성: 백열, 연타와 폭발 ----
  corona(c) { stand(.6); for (const k of [-1, 1]) later(k > 0 ? .2 : .02, () => { const a = c.a, w = 42, at = q => [P.x + Math.cos(a + k * q) * w, P.y + Math.sin(a + k * q) * w], x0 = P.x, y0 = P.y; mathFx({x:x0, y:y0, t:.28, c:'#ff7a30', dr:f => { const p = Math.min(1, (f.max - f.t) / .16), q = -1.5 + p * 2.1, l = Array.from({length:9}, (_, i) => { const z = q - i * .11 * p; return [x0 + Math.cos(a + k * z) * w, y0 + Math.sin(a + k * z) * w, 12]; }), al = Math.min(1, f.t * 9); line2(l, '#ff5a20', 18, al * .5); line2(l, '#ffe4b0', 6, al * .8); starFist(l[0][0], l[0][1], 12, a + k * (q + 1.57), 1.15, al, '#ffb060'); }});
      later(.12, () => { const [x, y] = at(0); pix('fpillar', x, y + 5, {s:.45, t:.7}); sfx('boom'); for (const e of foes(P.x, P.y, 62)) { const q = Math.atan2(e.y - P.y, e.x - P.x) - a; if (Math.cos(q) > -.2 || hyp(e.x - P.x, e.y - P.y) < e.r + 8) { hit(e, c.d(2.8), Math.cos(a) * .6, Math.sin(a) * .6); burst(e.x, e.y - 8, '#ffb060', 5, 90); } } }); });
    if (c.evo) later(.48, () => { for (let i = 1; i < 5; i++) later(i * .05, () => pix('fpillar', P.x + Math.cos(c.a) * i * 32, P.y + Math.sin(c.a) * i * 32 + 5, {s:.5, t:.8})); beam(P.x, P.y, c.a, 165, 18, () => c.d(2.8), '#ff7a30'); }); },
  barrage(c) { const n = c.evo ? 18 : 12; stand(.3 + n * .065, .95, '#ffc070'); rush(c, n, .065, .95, .95, {hot:'#ffc070', hit:(x, y, i) => { if (i === n - 1) { st.shake = .2; pix('plasma', x, y - 6, {s:.7, t:.6, c:'#ffc070'}); ringFx(x, y, 40, '#fff4dc', .4); } }}); },
  loop(c) { const R = c.evo ? 78 : 60; field(P.x, P.y, R, c.evo ? 14 : 10, .26, () => c.d(1), '#ff7a30', (f, now) => { const al = fd(f); line2(arc2(f.x, f.y, R, 0, TAU, 40), '#ff5a20', 4, al * .7); for (let i = 0; i < 6; i++) { const q = i * TAU / 6 + now / 700, w = .34, H = 34 + 12 * Math.sin(now / 160 + i * 2), l = Array.from({length:13}, (_, j) => { const u = j / 12, z = q + (u - .5) * w * 2; return [f.x + Math.cos(z) * R * .9, f.y + Math.sin(z) * R * .9, Math.sin(u * Math.PI) * H]; }); line2(l, '#ff4a18', 9, al * .5); line2(l, '#ffd090', 3, al); } },  // 자기장을 따라 솟았다 되돌아오는 불의 고리
    {mv:follow, kb:.3, tick:(f, k) => { sfx('swing'); const q = k * 2.4; burst(f.x + Math.cos(q) * R * .8, f.y + Math.sin(q) * R * .8, '#ff8a3a', 4, 90); }, end:f => { if (c.evo) boom2(f.x, f.y, R, c.d(1.5), '#ff7a30', 1.1); }}); },
  laststar(c) { gone(3.1); const [x, y] = aimSpot(60, 130), R = 112; ult(c, x, y, R, '#ff9c4a', (f, now) => { const al = fd(f), T = f.max - f.t, s = 1 + Math.min(1, T / f.T) * .8, sh = T < f.T ? Math.sin(now / 24) * T : 0; sig(x, y, R, 12, 5, '#ff7a30', al, now / 1500); if (!f.go) deadStar(x + sh, y - 6, s, al, now, T > f.T * .6 ? '#ffd8a0' : '#ff9c4a'); else for (let i = 0; i < 12; i++) { const q = i * TAU / 12, w = Math.min(1, (T - f.T) * 2.4) * R; starFist(x + Math.cos(q) * w, y + Math.sin(q) * w, 20, q, .7, al, '#ffd8a0'); } },
    {c2:'#ffe4b0', tick:(f, k) => { const l = foes(x, y, R), e = l[k % (l.length || 1)] || {x:x + Math.cos(k * 2.4) * 50, y:y + Math.sin(k * 2.4) * 40}; flyFist(x + (k & 1 ? 26 : -26), y - 6, e.x, e.y, .14, 1.35, 52); pound(e.x, e.y, .8); }, end:() => { pix('mete', x, y + 6, {s:1.5, t:1.2}); }}); return [x, y]; },
  // ---- 특이점: 무게와 느려지는 시간 ----
  tidal(c) { const e = near2(0), [x, y] = e && hyp(e.x - P.x, e.y - P.y) < 150 ? [e.x, e.y] : aimSpot(50, 120), go = (t, m, a) => later(t, () => { sfx('crit'); mathFx({x, y, t:.5, c:'#a080ff', dr:f => { const p = Math.min(1, (f.max - f.t) * 6), al = Math.min(1, f.t * 5), C = Math.cos(a), S = Math.sin(a); for (let i = -3; i <= 3; i++) line2(Array.from({length:17}, (_, j) => { const u = j / 8 - 1, w = i * 9 * (1 - p * .85 * (1 - u * u)); return [x + C * u * 72 - S * w, y + S * u * 72 + C * w, 9]; }), i & 1 ? '#a080ff' : '#fff4dc', 2.5, al); for (const s of [-1, 1]) starFist(x + C * s * 66 * p, y + S * s * 66 * p, 12, a + (s < 0 ? Math.PI : 0), .7, al, '#a080ff'); }}); pix('implode', x, y - 6, {s:.7, t:.45, c:'#a080ff'}); area(x, y, 42, () => c.d(m), 0, slow(2)); }); go(.12, 5.6, c.a); if (c.evo) go(.5, 2.8, c.a + 1.57); return [x, y]; },
  disk(c) { const [x, y] = aimSpot(50, 120), R = c.evo ? 70 : 56; field(x, y, R, c.evo ? 14 : 10, .24, () => c.d(1), '#a080ff', (f, now) => { const al = fd(f); for (let i = 0; i < 5; i++) { const r = R * (.34 + i * .15), o = -now / (130 + i * 60) + i; line2(up(arc2(x, y, r, o, o + 4.4, 26), 12), ['#fff4dc', '#ffc070', '#ff7a40', '#c060ff', '#6040d0'][i], 6 - i * .5, al * .75); } eclipse(x, y, 13, 11, al, now, '#c090ff'); },
    {mv:(f, dt) => { if (dt) for (const e of foes(x, y, R + 15)) if (!e.boss) { const X = x - e.x, Y = y - e.y, L = hyp(X, Y) || 1; if (L > 12) moveE(e, X / L * 55 * dt - Y / L * 30 * dt, Y / L * 55 * dt + X / L * 30 * dt); } }, on:slow(1.2), tick:() => sfx('hit'), end:() => { if (c.evo) boom2(x, y, R, c.d(1.6), '#a080ff', 1.1); }}); return [x, y]; },
  drift(c) { const a = c.a, R = c.evo ? 50 : 38, n = c.evo ? 13 : 9; field(P.x + Math.cos(a) * 24, P.y + Math.sin(a) * 24, R, n, .25, () => c.d(1.05), '#8060ff', (f, now) => { const al = fd(f); for (let i = 0; i < 3; i++) line2(Array.from({length:16}, (_, j) => { const u = 10 + j * R / 15, z = i * 2.094 + now / 260 + 30 / u; return [f.x + Math.cos(z) * u, f.y + Math.sin(z) * u, 12]; }), '#a080ff', 3, al * .7); eclipse(f.x, f.y, 14, R * .36, al, now, '#a080ff'); },
    {mv:(f, dt) => { const e = near3(f.x, f.y), b = e ? Math.atan2(e.y - f.y, e.x - f.x) : a, v = e && hyp(e.x - f.x, e.y - f.y) < 8 ? 0 : 46; f.x += Math.cos(b) * v * dt; f.y += Math.sin(b) * v * dt; if (dt) for (const o of foes(f.x, f.y, R + 20)) if (!o.boss) { const X = f.x - o.x, Y = f.y - o.y, L = hyp(X, Y) || 1; if (L > 8) moveE(o, X / L * 65 * dt, Y / L * 65 * dt); } }, on:slow(1), tick:() => sfx('hit')}); },
  endtime(c) { const [x, y] = aimSpot(60, 130), R = 116; horizon(x, y, R, 3); ult(c, x, y, R, '#a080ff', (f, now) => { const al = fd(f), T = f.max - f.t, q = Math.min(1, T / f.T), r = R * (f.go ? 1 : 1 - q * .25); fill2(arc2(x, y, r, 0, TAU, 44), '#040208', al * .6); for (let i = 0; i < 7; i++) line2(arc2(x, y, r * (1 - (now / 2600 + i / 7) % 1), 0, TAU, 40), i & 1 ? '#a080ff' : '#ffc890', 2, al * .7); line2(arc2(x, y, r, 0, TAU, 50), '#fff4dc', 3, al); eclipse(x, y, 40, 14 + q * 18, al, now, '#c090ff'); for (let i = 0; i < 4; i++) { const z = i * TAU / 4 + now / 1500; starFist(x + Math.cos(z) * R * .7, y + Math.sin(z) * R * .7, 26, z + Math.PI, 1, al, '#c090ff'); } },
    {c2:'#ffc890', tick:(f, k) => { const l = foes(x, y, R), e = l[k % (l.length || 1)]; if (e) { const z = k * 2.4; flyFist(e.x + Math.cos(z) * 66, e.y + Math.sin(z) * 50, e.x, e.y, .12, 1.1, 30, 9, '#c090ff'); } }}); return [x, y]; },
};
