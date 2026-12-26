'use strict';
// ---------- 수식대로 움직이는 기술: 미친 과학자·코일 로봇(보스)과 오일러·아인슈타인(직업) ----------
// FX에 u(f, dt)가 있으면 매 프레임 계산하고, dr(f, now)가 있으면 그 함수로 그림 (판정과 그림이 같은 식을 씀)
const S2 = (x, y, h = 0) => W3.on ? s2at(x, y, h) : [x - view[0], y - view[1] - h, 1];
const tile2 = (x, y, s, c, a) => { if (F3.on) return tiles3(x, y, s, c, a); const [X, Y, k] = S2(x, y), w = s * k, h = w * (W3.on ? Math.sin(PITCH) : 1); g.globalAlpha = clamp(a, 0, 1); g.fillStyle = c; g.fillRect(X - w / 2, Y - h / 2, w, h); g.globalAlpha = 1; };
const line2 = (pts, c, w, a = 1) => { if (F3.on) return lines3(pts, c, w, a); g.save(); g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y, h], i) => { const q = S2(x, y, h); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); if (foeInk) { g.globalAlpha = clamp(a, 0, 1) * .55; g.strokeStyle = '#12000c'; g.lineWidth = w + 3; g.stroke(); } g.globalCompositeOperation = 'lighter'; g.globalAlpha = clamp(a, 0, 1); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.restore(); };
const dot2 = (x, y, r, c, a = 1) => { if (F3.on && cel3() && r <= 32 && a > .4) return spc('orb', x, y, 12, r * .36, c, {a}); const [X, Y, k] = S2(x, y); glow(X, Y, r * k, c, a); };
const arc2 = (x, y, r, a0, a1, n = 36) => Array.from({length:n + 1}, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
const mathFx = o => FX.push({k:'math', max:o.t, ...o});
const zap = d => foeHit(() => true, d);
const eq = (e, s) => { e.eq = {s, t:performance.now()}; };
function drawEq(e, now) {  // 보스 머리 위 칠판
  if (!e.eq || now - e.eq.t > 2600) return;
  const h = AT['b_' + e.k][3] * bossS(e), [X, Y] = W3.on ? proj3(e.x, e.y, h * STAND) : [e.x - view[0], e.y - view[1] - h];
  g.font = fontFor(12); const w = g.measureText(e.eq.s).width + 12, x = clamp(X, w / 2 + 2, WW - w / 2 - 2), y = clamp(Y - 6, 26, WH - 60);
  g.fillStyle = '#8c6440'; g.fillRect(x - w / 2 - 1, y - 13, w + 2, 18); g.fillStyle = '#1e4438'; g.fillRect(x - w / 2, y - 12, w, 16); tx(e.eq.s, x, y, '#f0fff4', 12, 'center');
}

// ---------- 열전도: 점열원의 해 u = Σ exp(-r²/4αt) / t (여러 열원은 그냥 더함) ----------
const HEAT = ['#5a1a6a', '#a82850', '#e85a20', '#ffb020', '#fff4b0'], HOT = .12;  // HOT보다 뜨거운 곳만 다침 = 색칠된 곳
const heatAt = (f, x, y) => { const s = 1 + (f.max - f.t) / .41; let u = 0; for (const [a, b] of f.src) u += Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (576 * s)) / s; return u; };
function heat(e, src) {
  mathFx({x:src[0][0], y:src[0][1], t:3, c:'#ff7020', src, u:f => { if (e.hp <= 0) return f.t = 0; const v = heatAt(f, P.x, P.y); if (v > HOT) zap(e.atk * Math.min(1.2, .45 + v)); }, dr:f => {
    const x0 = Math.min(...src.map(s => s[0])) - 60, x1 = Math.max(...src.map(s => s[0])) + 60, y0 = Math.min(...src.map(s => s[1])) - 60, y1 = Math.max(...src.map(s => s[1])) + 60;
    for (let y = y0; y < y1; y += 8) for (let x = x0; x < x1; x += 8) { const v = heatAt(f, x + 4, y + 4); if (v > HOT) tile2(x + 4, y + 4, 8.3, HEAT[clamp(Math.log(v / HOT) * 2.2 | 0, 0, 4)], .5 + v * .35); }
  }}); sfx('boom');
}
// ---------- 파동: 파면의 점들이 속도 c로 나아가고 벽에서 한 번 반사 ----------
function ripple(e, x, y) {
  if (e.hp <= 0) return;
  const c = 95, ray = Array.from({length:80}, (_, i) => ({x, y, vx:Math.cos(i * Math.PI / 40) * c, vy:Math.sin(i * Math.PI / 40) * c, b:0}));
  const seg = f => { const out = []; ray.forEach((p, i) => { const q = ray[(i + 1) % 80]; if (p.b < 2 && p.b === q.b && hyp(p.x - q.x, p.y - q.y) < 34) out.push([p, q]); }); return out; };
  mathFx({x, y, t:3.4, c:'#60c0ff', u:(f, dt) => {
    if (e.hp <= 0) return f.t = 0;
    for (const p of ray) { const X = p.x + p.vx * dt, Y = p.y + p.vy * dt; if (solid(X, Y)) { if (p.b++) continue; const a = solid(X, p.y), b = solid(p.x, Y); if (a || !b) p.vx *= -1; if (b || !a) p.vy *= -1; } else if (p.b < 2) { p.x = X; p.y = Y; } }
    const s = seg().find(([p, q]) => segD(P.x, P.y, p.x, p.y, q.x, q.y) < 7); if (s) zap(e.atk * (s[0].b ? .5 : .85));
  }, dr:f => { const a = Math.min(1, f.t * 1.5); for (const [p, q] of seg()) { const L = [[p.x, p.y], [q.x, q.y]], k = p.b ? .55 : 1; line2(L, '#2860ff', 9, a * k * .5); line2(L, '#a0e8ff', 3, a * k); } }});
  sfx('skill');
}
// ---------- 간섭: 두 파원에서 온 거리의 차 → |cos(π(r₁-r₂)/λ + φ)|, 상쇄되는 줄은 안전 ----------
const LAM = 46, LOUD = .6, waveAmp = (f, x, y) => hyp(x - f.x, y - f.y) > 165 ? 0 : Math.abs(Math.cos(Math.PI * (hyp(x - f.a[0], y - f.a[1]) - hyp(x - f.b[0], y - f.b[1])) / LAM + f.ph));
function interf(e, a, ph) {
  if (e.hp <= 0) return;
  const X = -Math.sin(a) * 45, Y = Math.cos(a) * 45;
  mathFx({x:e.x, y:e.y, a:[e.x + X, e.y + Y], b:[e.x - X, e.y - Y], ph, t:1.75, c:'#c070ff', u:f => {
    if (e.hp <= 0) return f.t = 0;
    if (!f.go && f.t < .35) { f.go = 1; sfx('boom'); }
    if (f.t < .35 && f.t > .2 && waveAmp(f, P.x, P.y) > LOUD) zap(e.atk);
  }, dr:(f, now) => {
    const p = (f.max - f.t) / 1.4, on = f.t < .35;
    for (let y = -156; y <= 156; y += 12) for (let x = -156; x <= 156; x += 12) { const v = waveAmp(f, f.x + x, f.y + y); if (v > LOUD) tile2(f.x + x, f.y + y, on ? 11 : 4 + p * 6 * v, on ? '#ffffff' : '#c060ff', on ? f.t * 2.6 : .2 + p * .4); else if (v && !on) tile2(f.x + x, f.y + y, 3, '#60ffd0', .35 * p); }
    for (const [x, y] of [f.a, f.b]) { dot2(x, y, 14, '#ffffff', .8); if (!on) line2(arc2(x, y, (now / 12) % 60, 0, 6.283), '#e0a0ff', 1.5, 1 - (now / 12) % 60 / 60); }
  }});
}
// ---------- 소용돌이: v = Γ/2πr, 중심(core) 안쪽은 강체처럼 돌아 v ∝ r ----------
const CORE = 22, swirl = (f, x, y) => { const X = x - f.x, Y = y - f.y, r = hyp(X, Y) || 1, v = r > f.R ? 0 : f.G / Math.max(r, CORE) * Math.min(1, r / CORE); return [-Y / r * v * f.dir, X / r * v * f.dir, X / r, Y / r, r]; };
const drawSwirl = c => (f, now) => {
  const a = Math.min(1, f.t * 2, (f.max - f.t) * 4);
  for (let k = 0; k < 4; k++) line2(Array.from({length:16}, (_, i) => { const r = 5 + i * f.R / 17, q = k * 1.571 + f.dir * (now / 170 - 1.5 * Math.log(r)); return [f.x + Math.cos(q) * r, f.y + Math.sin(q) * r]; }), k & 1 ? '#ffffff' : c, k & 1 ? 1 : 4, a * .6);
  for (let i = 0; i < 14; i++) { const r = f.R * (1 - (now / 1500 + i * .27) % 1), q = i * 2.4 + f.dir * now / 40 * 6 / (r + 12); dot2(f.x + Math.cos(q) * r, f.y + Math.sin(q) * r, 4, c, a); }
  dot2(f.x, f.y, 20, c, a);
};
function vortex(e, x, y, dir, vx = 0, vy = 0) {
  if (e.hp > 0) mathFx({x, y, t:4, G:2300, R:110, dir, c:'#40e0ff', u:(f, dt) => {
    if (e.hp <= 0) return f.t = 0;
    f.x += vx * dt; f.y += vy * dt;
    const [a, b, nx, ny, r] = swirl(f, P.x, P.y);
    if (r < f.R && st.roll <= 0) { const X = P.x + (a - nx * 14) * dt, Y = P.y + (b - ny * 14) * dt; if (free(X, P.y, 4)) P.x = X; if (free(P.x, Y, 4)) P.y = Y; }  // 구르는 동안은 안 끌려감
    if (r < 13) zap(e.atk * .7);
    for (const s of Sh) if (!s.mine) { const [p, q] = swirl(f, s.x, s.y); s.x += p * dt; s.y += q * dt; }
  }, dr:drawSwirl('#40e0ff')});
}
// ---------- 중첩: 세 곳에 동시에 있다가, 맞는 순간 한 곳으로 정해짐 ----------
function split(e) {
  const m = MAPS[P.map], X = m.boss.x * TS + 8, Y = m.boss.y * TS + 8, o = Math.random() * 6.283, at = [0, 1, 2].map(k => [X + Math.cos(o + k * 2.094) * 80, Y + Math.sin(o + k * 2.094) * 80]);
  if (!at.every(([x, y]) => free(x, y, e.r))) return;
  at.forEach(([x, y], i) => { FX.push({k:'poof', x, y, t:.4, max:.4}); if (i) En.push({...mkMon(e.k, 1, x, y), hp:e.hp, mh:e.mh, seen:1, sum:1, ghost:e, raged:e.raged}); else { e.x = x; e.y = y; } });
  e.psi = 6; e.psiF = 1; eq(e, 'ψ = c₁φ₁ + c₂φ₂ + c₃φ₃');
}
const copies = e => En.filter(m => m.ghost === e);
function observe(e, stun = 1.3) {  // 관측: 맞은 자리에 정말 있었으면 그 보스를, 아니면 null을 돌려줌
  const b = e.ghost || e, all = [b, ...copies(b)], r = all[rnd(all.length)], x = r.x, y = r.y, yes = r === e;
  for (const c of all) { FX.push({k:'poof', x:c.x, y:c.y, t:.4, max:.4}); if (c !== b) c.hp = 0; }
  float(e.x, e.y - 40, yes ? '관측 성공!' : '여기엔 없었다!', yes ? '#80ffd0' : '#c0b0ff', 12);
  b.x = x; b.y = y; b.psi = 0; b.cast = stun; return yes ? b : null;
}
function psiAI(e, dt) {
  e.psi -= dt;
  if ((e.psiF -= dt) <= 0) { e.psiF = 1.7; for (const c of [e, ...copies(e)]) { const o = Math.random(); for (let i = 0; i < 7; i++) bshot({...c, atk:e.atk}, o + i * .898, 65, .4); } }
  if (e.psi <= 0) { for (const c of [e, ...copies(e)]) { const {x, y} = c; warn(x, y, 40, .8, () => e.hp > 0 && aoe(x, y, 40, e.atk)); } observe(e, .8); }  // 끝까지 안 보면 세 곳 모두 터짐
}
Object.assign(PAT, {
  heat:   (e, R) => {
    eq(e, '∂u/∂t = α∇²u'); const o = Math.random() * 6.283, src = [[P.x, P.y]]; if (R) for (const k of [0, 1]) src.push([P.x + Math.cos(o + k * 2.4) * 62, P.y + Math.sin(o + k * 2.4) * 62]);
    src.forEach(([x, y], i) => warn(x, y, 26, .8, () => i || e.hp <= 0 || heat(e, src)));
  },
  wave:   (e, R) => { eq(e, '∂²u/∂t² = c²∇²u'); e.cast = .6; for (const t of R ? [.6, 1.5] : [.6]) later(t, () => ripple(e, e.x, e.y)); },
  interf: (e, R) => { eq(e, 'u = sin(kr₁) + sin(kr₂)'); e.cast = 1.6; const a = Math.atan2(P.y - e.y, P.x - e.x); interf(e, a, 0); if (R) later(1.8, () => { e.cast = 1.6; interf(e, a, Math.PI / 2); }); },  // 분노: 위상이 반대로 뒤집힌 두 번째 파
  vortex: (e, R) => {
    eq(e, 'v = Γ / 2πr'); const a = Math.atan2(P.y - e.y, P.x - e.x), x = P.x - Math.cos(a) * 34, y = P.y - Math.sin(a) * 34, d = Math.random() < .5 ? 1 : -1;
    if (R) { for (const s of [1, -1]) { const X = x - Math.sin(a) * 42 * s, Y = y + Math.cos(a) * 42 * s; warn(X, Y, 16, .8, () => vortex(e, X, Y, s, Math.cos(a) * 14, Math.sin(a) * 14)); } later(1.6, () => PAT.wave(e, 0)); }  // 반대로 도는 한 쌍은 서로를 밀며 나아감 + 파동
    else warn(x, y, 16, .8, () => vortex(e, x, y, d));
    later(1.3, () => e.hp > 0 && PAT.ring(e, R));
  },
  psi:    e => { if (!(e.psi > 0)) split(e); },
  lorentz:(e, R) => {  // 자기장 속의 전하: 속도에 수직인 힘만 받아 원을 그리며 휨
    eq(e, 'F = q(v × B)'); for (const [n, w] of R ? [[14, 1.3], [14, -1.3]] : [[14, Math.random() < .5 ? 1.3 : -1.3]]) { const o = Math.random(); for (let i = 0; i < n; i++) { bshot(e, o + i * 6.283 / n, 105, .55); Sh.at(-1).f = (s, dt) => { const c = Math.cos(w * dt), q = Math.sin(w * dt); [s.vx, s.vy] = [s.vx * c - s.vy * q, s.vx * q + s.vy * c]; }; } }
  },
});

// ---------- 오일러 ----------
// 나아간 거리 q에서 옆으로 A·sin(kq + φ)만큼 벗어나는 탄
const sinePath = (A, k, ph = 0) => { let x0, y0, q = 0; return (s, dt) => { const v = hyp(s.vx, s.vy), ux = s.vx / v, uy = s.vy / v; if (x0 == null) { x0 = s.x - s.vx * dt; y0 = s.y - s.vy * dt; } q += v * dt; const o = A * Math.min(1, q / 20) * Math.sin(k * q + ph); s.x = x0 + ux * q - uy * o; s.y = y0 + uy * q + ux * o; }; };
const E_DIG = '271828182845904523536'; let eDig = 0;
const digit = () => +E_DIG[eDig++ % E_DIG.length];  // 기본 공격은 e의 숫자들
const zeroUp = c => mathFx({x:P.x, y:P.y, t:.8, u:f => { f.x = P.x; f.y = P.y; }, dr:f => { const p = 1 - f.t / f.max, k = p < .15 ? 1.7 - p * 4.6 : 1 + (p - .15) * .15, a = Math.min(1, f.t * 5), o = 17 * k; for (const [h, s] of [['=', -1], ['0', 1]]) { const [u, , v] = add2([f.x, 0, f.y], F3.R, o * s); spc(h, u, v, 58, 22 * k, c, {a}); } }});  // 화면에 찍히는 '= 0'
const EULER = {
  spin(c) {  // e^iθ = cosθ + i·sinθ: 단위원을 도는 점과 그 반대편 점을 잇는 지름이 적을 훑음
    const seen = new Map(), at = f => { const r = (c.R || 58) * Math.min(1, (f.max - f.t) * 6); return [Math.cos(f.th) * r, Math.sin(f.th) * r, r]; };
    mathFx({x:P.x, y:P.y, t:1.75, th:c.a, c:'#40e8d0', u:(f, dt) => {
      f.x = P.x; f.y = P.y; f.th += dt * (c.w || 7.2); const [X, Y] = at(f), t = f.max - f.t;
      for (const e of En.slice()) if (e.hp > 0 && !(seen.get(e) > t) && segD(e.x, e.y, P.x - X, P.y - Y, P.x + X, P.y + Y) < e.r + 5) { seen.set(e, t + .34); const L = hyp(e.x - P.x, e.y - P.y) || 1; hit(e, c.d(.6), (e.x - P.x) / L * .5, (e.y - P.y) / L * .5); }
    }, dr:f => {
      const [X, Y, r] = at(f), a = Math.min(1, f.t * 3), D = c.w < 0 ? -1 : 1, [c1, c2] = c.R ? [EC.p, EC.y] : [EC.t, EC.y]; spc('sig', f.x, f.y, 0, r * 1.08, c1, {flat:1, a:a * .8, rot:-f.th * .2});
      line2([[f.x, f.y, 5], [f.x + X, f.y, 5]], EC.p, 1.5, a); line2([[f.x + X, f.y, 5], [f.x + X, f.y + Y, 5]], '#4c9cff', 1.5, a);  // cosθ, sinθ
      for (const s of [1, -1]) { rib(arc2(f.x, f.y, r * .95, f.th + (s < 0 ? Math.PI : 0) - 1.7 * D, f.th + (s < 0 ? Math.PI : 0), 16).map(p => [...p, 9]), s > 0 ? c1 : c2, 13, a); rib([[f.x, f.y, 9], [f.x + X * s * .5, f.y + Y * s * .5, 9], [f.x + X * s, f.y + Y * s, 9]], c2, 5, a); spc('star', f.x + X * s, f.y + Y * s, 11, 10, s > 0 ? c2 : c1, {a, rot:f.th * 2}); }
    }});
  },
  fourier(c) {  // Σ sin((2n-1)x)/(2n-1): 다섯 사인파와, 그 합이 만드는 네모파
    const N = [1, 3, 5, 7, 9], A = 24, K = .045, {x, y} = P, ux = Math.cos(c.a), uy = Math.sin(c.a); pix('thrust', x, y - 8, {s:1, t:.45, rot:c.a, c:'#ffe080'});
    N.forEach((n, i) => shotAt(c.a, 170, c.d(.6), {pierce:1, l:1, col:['#ff4f6e', '#ffa01e', '#4fdc50', '#2fa8ff', '#b060ff'][i], dg:n, f:sinePath(A / n, K * n)}));
    mathFx({x, y, t:1, c:'#ffe080', dr:f => { const q = (f.max - f.t) * 170; const at = s => { const o = A * Math.min(1, s / 20) * N.reduce((a, n) => a + Math.sin(K * n * s) / n, 0); return [x + ux * s - uy * o, y - 3 + uy * s + ux * o, 8]; }; rib(Array.from({length:60}, (_, i) => at(q * (i / 59 * .75 + .25))), EC.y, 7, Math.min(1, f.t * 4)); spc('star', ...at(q), 11, EC.y, {rot:q / 14, a:Math.min(1, f.t * 4)}); }});
  },
  exp(c) { st.buff = st.expo = 10 * c.t; pix('column', P.x, P.y + 3, {s:.7, t:1.3, c:'#40ffd0', at:P}); ringFx(P.x, P.y, 26, '#40e8d0', .5);
    mathFx({x:P.x, y:P.y, t:.95, u:f => { f.x = P.x; f.y = P.y; }, dr:f => { const p = 1 - f.t / f.max, z = Math.exp(3 * Math.min(1, p * 1.5)) / 20.1; if (p < .8) spc('e', f.x, f.y, 34 + 10 * z, 6 + 17 * z, EC.y, {rot:.12 * Math.sin(p * 40) * z}); else { const v = (p - .8) * 5; spc('pop', f.x, f.y, 44, 26 * popIn(v), EC.y, {a:Math.min(1, (1 - v) * 3)}); } for (let i = 0; i < 4; i++) rib(Array.from({length:14}, (_, j) => { const u = Math.max(0, p * 1.5 - .5) + j / 13 * .5, q = i * 1.571 + u * 5, r = 24 - 8 * u; return [f.x + Math.cos(q) * r, f.y + Math.sin(q) * r, Math.exp(3.6 * Math.min(1, u)) * 1.7]; }), i & 1 ? EC.y : EC.t, 5 * Math.min(1, (1 - p) * 4)); }}); },  // 공격력이 e^0.06t로 자람 (stat)
  spiral(c) {  // 로그 나선 r = a·e^bθ
    const {x, y} = P, D = c.dir || 1; for (let w = 0; w < 3; w++) later(w * .13, () => { sfx('shot'); for (let k = 0; k < 5; k++) { let t = 0; const o = c.a + k * 1.2566; shotAt(o, 100, c.d(.9), {pierce:1, l:1.35, col:D < 0 ? EC.y : k & 1 ? EC.t : EC.p, dg:digit(), f:(s, dt) => { t += dt; const q = 4.4 * t, r = 9 * Math.exp(.42 * q); s.x = x + Math.cos(o + q * D) * r; s.y = y + Math.sin(o + q * D) * r; }}); } });
    mathFx({x, y, t:1.5, c:'#ff80e0', dr:f => { const m = Math.min(5.9, (f.max - f.t) * 4.4); spc('spir', x, y, 0, 40 * out3(Math.min(1, m / 2)), D < 0 ? EC.y : EC.p, {flat:1, sx:D, rot:-m * .8 * D, a:Math.min(1, f.t * 3)}); for (let k = 0; k < 5; k++) rib(Array.from({length:22}, (_, i) => { const q = Math.max(0, m - 2.4) + Math.min(m, 2.4) * i / 21, r = 9 * Math.exp(.42 * q); return [x + Math.cos(c.a + k * 1.2566 + q * D) * r, y + Math.sin(c.a + k * 1.2566 + q * D) * r, 7]; }), D < 0 ? EC.y : k & 1 ? EC.t : EC.p, 6 * Math.min(1, f.t * 3)); }});
  },
  vortex(c) {  // 적을 휘감아 모으는 소용돌이 (보스는 끌려오지 않고 피해만)
    const e = foes(P.x, P.y, 120).sort((a, b) => hyp(a.x - P.x, a.y - P.y) - hyp(b.x - P.x, b.y - P.y))[0], D = e && !st.drag && !mouse ? hyp(e.x - P.x, e.y - P.y) : 55; let n = 0; if (!W3.on) pix('tornado', P.x + st.ax * D, P.y + st.ay * D + 4, {s:.75, a:.85, t:3.1, lp:.9});
    mathFx({x:P.x + st.ax * D, y:P.y + st.ay * D, t:3.1, G:3000, R:78, dir:1, c:'#40ffd0', u:(f, dt) => {
      for (const e of foes(f.x, f.y, f.R)) if (!e.boss) { const [a, b, nx, ny, r] = swirl(f, e.x, e.y); moveE(e, (a - nx * Math.min(60, r * 3)) * dt, (b - ny * Math.min(60, r * 3)) * dt); }
      if ((n -= dt) <= 0) { n = .3; area(f.x, f.y, f.R - 14, () => c.d(.5), 0); }
    }, dr:(f, now) => {
      if (!F3.on) return drawSwirl('#40ffd0')(f, now); const a = Math.min(1, f.t * 3), k = out3(Math.min(1, (f.max - f.t) * 3)) * Math.min(1, f.t * 4);
      for (const [h, r, v, col] of [[0, 1, 330, EC.t], [9, .72, 230, '#5ab4ff'], [20, .46, 160, EC.t], [32, .26, 110, EC.y]]) spc('swirl', f.x, f.y, h, f.R * r * k, col, {flat:1, sx:-1, rot:-now / v, a:a * (h ? .95 : .8)});
      for (let i = 0; i < 9; i++) { const v = (now / 1100 + i / 9) % 1, q = i * 2.4 + v * 7, r = f.R * (1 - v) * k; spc(i % 3 ? 'spk' : GL[i / 3 | 0], f.x + Math.cos(q) * r, f.y + Math.sin(q) * r, 6 + v * 34, 7 * Math.sin(v * Math.PI) + 1, i & 1 ? EC.y : EC.w, {a}); }
    }});
  },
  identity(c) {  // e^iπ + 1 = 0: 반원을 돌아 -1에 닿는 순간, 1을 더해 모두 0으로
    const R = 115, T = 1.35; let n = 0; pix('implode', P.x, P.y - 6, {s:1.3, t:2.05, c:'#ffd860', at:P, dy:-9});
    mathFx({x:P.x, y:P.y, t:1.9, c:'#fff0a0', u:(f, dt) => {
      const a = f.max - f.t; f.x = P.x; f.y = P.y;
      if (a < T) { if ((n -= dt) <= 0) { n = .135; area(P.x, P.y, R, () => c.d(1.1), 0); } }
      else if (!f.go) { f.go = 1; st.flash = .18; freeze = .1; sfx('boom'); pix('plasma', P.x, P.y - 6, {s:1.5, t:1, c:EC.y}); for (let i = 0; i < 3; i++) ringFx(P.x, P.y, R * (1.2 - i * .3), [EC.p, EC.w, EC.t][i], .6); area(P.x, P.y, R + 12, () => c.d(8), .5); if (W3.on) zeroUp(EC.y); else float(P.x, P.y - 44, '= 0', '#ffffff', 28); }
    }, dr:(f, now) => {
      const p = Math.min(1, (f.max - f.t) / T), th = -Math.PI * p, a = Math.min(1, f.t * 2.5); const X = f.x + Math.cos(th) * R, Y = f.y + Math.sin(th) * R, go = 1 - Math.max(0, p - .85) * 6.6;
      spc('sig', f.x, f.y, 0, R * 1.1 * out3(Math.min(1, p * 4)), EC.t, {flat:1, a:a * .85, rot:now / 1600}); spc('sig', f.x, f.y, 0, R * .5, EC.p, {flat:1, a:a * .7, rot:-now / 900});
      if (f.t < f.max - T) return;
      rib(arc2(f.x, f.y, R, 0, th, 40).map(p => [...p, 9]), EC.y, 14, a); rib([[f.x, f.y, 9], [(f.x + X) / 2, (f.y + Y) / 2, 9], [X, Y, 9]], EC.p, 6, a); spc('star', X, Y, 12, 15, EC.y, {a, rot:now / 90});
      ['e', 'i', 'π', '+', '1'].forEach((h, i) => { const q = i * 1.2566 + now / 700, r = R * .62 * go; spc(h, f.x + Math.cos(q) * r, f.y + Math.sin(q) * r, 16 + 26 * (1 - go), 13, [EC.y, EC.p, EC.t, EC.w, EC.y][i], {a}); });  // 마지막에 한 점으로 모임
    }});
  },
};

// ---------- 아인슈타인 ----------
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(Math.random() * 6.283);
function aimSpot(near, r) {  // 조준한 쪽의 r 이내 지점. 자동 조준이면 가장 가까운 적의 자리
  const e = !st.drag && !mouse && foes(P.x, P.y, r).sort((a, b) => hyp(a.x - P.x, a.y - P.y) - hyp(b.x - P.x, b.y - P.y))[0], D = e ? hyp(e.x - P.x, e.y - P.y) : near;
  return [P.x + st.ax * D, P.y + st.ay * D];
}
const EINSTEIN = {
  photo(c) {  // 빛알이 맞은 곳에서 전자가 튀어나옴
    for (const k of [-1, 0, 1]) shotAt(c.a + k * .13, 240, c.d(.8), {pierce:1, big:1, col:['#ff80ff', '#a080ff', '#60c0ff'][k + 1], f:sinePath(5, .3, k), on:e => {
      for (let i = 0; i < 2; i++) { const a = c.a + (Math.random() - .5) * 2.6; Sh.push({x:e.x, y:e.y - 3, vx:Math.cos(a) * 170, vy:Math.sin(a) * 170, d:c.d(.4), l:.45, mine:1, hs:[e], col:'#60ffff'}); }
      burst(e.x, e.y - 6, '#80ffff', 5, 90); pix('plasma', e.x, e.y - 8, {s:.3, t:.5, c:'#c080ff'});
    }});
  },
  brown(c) {  // 브라운 운동: 매 순간 표준편차 √(2D·dt)만큼 무작위로 밀림
    for (let i = 0; i < 12; i++) shotAt(c.a + gauss() * .3, 55, c.d(.7), {pierce:1, l:1.9, col:['#ffd060', '#ff9040', '#fff0c0'][i % 3], f:(s, dt) => { const q = Math.sqrt(1400 * dt); s.x += gauss() * q; s.y += gauss() * q; }, on:e => pix('firew', e.x, e.y - 8, {s:.22, t:.5, c:'#ffc060'})});
  },
  dilate(c) {  // 시간 지연: 원 안의 적과 적 탄만 느리게 흐름
    const R = 95; st.buff = 8 * c.t; pix('clock', P.x, P.y - 18, {s:.8, t:2.6, flip:0});
    mathFx({x:P.x, y:P.y, t:8 * c.t, c:'#ffc060', u:(f, dt) => {
      f.x = P.x; f.y = P.y; for (const e of foes(P.x, P.y, R)) e.slow = Math.max(e.slow, .1);
      for (const s of Sh) if (!s.mine && hyp(s.x - P.x, s.y - P.y) < R) { s.x -= s.vx * dt * .55; s.y -= s.vy * dt * .55; }
    }, dr:(f, now) => {
      const a = Math.min(1, f.t, (f.max - f.t) * 4) * .55, hand = (q, r) => line2([[f.x, f.y], [f.x + Math.cos(q) * r, f.y + Math.sin(q) * r]], '#fff0c0', 2, a);
      line2(arc2(f.x, f.y, R, 0, 6.283, 48), '#ffb040', 2, a); for (let i = 0; i < 12; i++) { const q = i * .5236; line2([[f.x + Math.cos(q) * R * .88, f.y + Math.sin(q) * R * .88], [f.x + Math.cos(q) * R, f.y + Math.sin(q) * R]], '#ffe0a0', i % 3 ? 1.5 : 4, a); }
      hand(now / 1400, R * .78); hand(now / 16800, R * .5);
    }});
  },
  mc2(c) {  // 질량이 줄어드는 만큼 밝아지다가 통째로 에너지로
    const [x, y] = aimSpot(50, 110); pix('implode', x, y - 6, {s:.6, t:.82, c:'#ffc060'});
    mathFx({x, y, t:.55, c:'#fff0a0', dr:(f, now) => { const m = f.t / f.max; dot2(x, y, 14 + 34 * (1 - m), '#ffb040', 1 - m * .6); line2(arc2(x, y, 46 * m + 4, 0, 6.283), '#ffffff', 2, 1 - m); const [X, Y, k] = S2(x, y, 8); disc(g, Math.round(X), Math.round(Y), Math.max(1, Math.round(6 * m * k)), '#ffffff'); }});
    later(.55, () => { st.flash = Math.max(st.flash, .15); ringFx(x, y, 60, '#fff0a0', .5); pix('plasma', x, y - 6, {s:.9, t:.9, c:'#ffe080'}); explode(x, y, 46, c.d(4)); });
  },
  worm(c) {  // 아인슈타인-로젠 다리: 목의 반지름 r² = b² + l²
    const [x, y] = dash(45), X = P.x, Y = P.y, L = hyp(X - x, Y - y) || 1, nx = (y - Y) / L, ny = (X - x) / L; let n = 0; st.inv = Math.max(st.inv, .5); for (const [u, v] of [[x, y], [X, Y]]) pix('portal', u, v + 4, {s:.75, t:1.55, lp:1.2});
    mathFx({x, y, t:1.55, c:'#a060ff', u:(f, dt) => { if ((n -= dt) <= 0) { n = .26; for (const e of new Set([...foes(x, y, 40), ...foes(X, Y, 40)])) hit(e, c.d(.7), 0, 0); } }, dr:(f, now) => {
      const a = Math.min(1, f.t * 2.5);
      for (let k = -3; k <= 3; k++) line2(Array.from({length:17}, (_, i) => { const l = i / 8 - 1, w = k * 5 * Math.sqrt(.12 + l * l); return [(x + X) / 2 + (X - x) / 2 * l + nx * w, (y + Y) / 2 + (Y - y) / 2 * l + ny * w, 26 * (1 - l * l)]; }), k & 1 ? '#6080ff' : '#c080ff', 1.5, a * .8);
      for (const [u, v] of [[x, y], [X, Y]]) for (let k = 0; k < 4; k++) { const r = 40 - (now / 14 + k * 10) % 40; line2(arc2(u, v, r, 0, 6.283, 24), k & 1 ? '#ffffff' : '#a060ff', 2, a * r / 40); }
    }});
  },
  gravity(c) {  // 질량이 자라며 시공간이 꺼지고, 마지막에 중력파가 퍼져 나감
    const [x, y] = aimSpot(60, 130), R = 165, T = 2.7; let n = .3; pix('implode', x, y - 6, {s:1.7, a:.8, t:4.1, c:'#80c0ff'});
    mathFx({x, y, t:T + 1, M:0, c:'#ff9040', u:(f, dt) => {
      const a = f.max - f.t;
      if (a < T) {
        f.M = Math.min(1, a / .8);
        for (const e of foes(x, y, R)) if (!e.boss) { const X = e.x - x, Y = e.y - y, r = hyp(X, Y) || 1, v = Math.min(120, 6000 / (r + 25)) * f.M, q = Math.min(r, v * dt); moveE(e, -X / r * q - Y / r * v * .4 * dt, -Y / r * q + X / r * v * .4 * dt); }  // 가까울수록 세게, 휘돌며 떨어짐
        for (const s of Sh) if (!s.mine) { const X = s.x - x, Y = s.y - y, r = hyp(X, Y) || 1; if (r > R) continue; if (r < 20) { s.l = 0; continue; } s.vx -= X / r * 260 * f.M * dt; s.vy -= Y / r * 260 * f.M * dt; }  // 적 탄도 빨려 들어감
        if ((n -= dt) <= 0) { n = .3; area(x, y, R, () => c.d(1.2), 0); }
      } else {
        f.M = Math.max(0, 1 - (a - T) * 3);
        if (!f.go) { f.go = 1; st.flash = .35; freeze = .1; sfx('boom'); pix('plasma', x, y - 6, {s:1.9, t:1.1, c:'#80c0ff'}); for (let i = 0; i < 4; i++) ringFx(x, y, R * (1.15 - i * .22), i & 1 ? '#ffffff' : '#80c0ff', .7); area(x, y, R + 15, () => c.d(7), .6); }
      }
    }, dr:(f, now) => {
      const a = f.max - f.t, al = Math.min(1, a * 3, f.t * 2), wave = a > T ? (a - T) * 260 : -99;
      const bend = (X, Y) => { const r = hyp(X, Y), rim = Math.max(0, 1 - (r / R) ** 2), s = 1 - f.M * .4 * Math.exp(-r / 55), q = r - wave; return [x + X * s, y + Y * s, -f.M * 1500 / Math.sqrt(r * r + 500) * rim + (wave > 0 ? 16 * Math.exp(-((q / 34) ** 2)) * Math.cos(q * .16) : 0)]; };
      for (let k = -7; k <= 7; k++) { const u = k * 22, w = Math.sqrt(R * R - u * u), N = wave > 0 ? 24 : 12, L = Array.from({length:N * 2 + 1}, (_, i) => w * (i / N - 1)), c1 = Math.abs(k) < 2 ? '#ffb060' : '#50a0ff'; line2(L.map(v => bend(u, v)), c1, 1.5, al * .7); line2(L.map(v => bend(v, u)), c1, 1.5, al * .7); }  // 휘어진 시공간
      line2(arc2(x, y, R, 0, 6.283, 60), '#80c0ff', 2, al * .6);
      if (f.M <= 0) return;
      for (let i = 0; i < 20; i++) { const r = 20 + (R - 30) * (1 - (now / 1300 + i * .37) % 1), q = i * 2.4 + 240 / (r + 12) + now / 900, [X, Y, h] = bend(Math.cos(q) * r, Math.sin(q) * r), [u, v, k] = S2(X, Y, h + 6); glow(u, v, 4 * k, i & 1 ? '#ffd080' : '#80c0ff', al); }  // 떨어지는 빛
      if (F3.on) return hole3(x, y, 58, 21 * f.M, 1, now, '#ff9040');
      const [X, Y, k] = S2(x, y, 58), r = 21 * f.M * k, disk = (p, q) => { for (const [m, w, col] of [[2.5, 6, '#ff6020'], [2.1, 5, '#ffa040'], [1.7, 3, '#fff0c0']]) { g.strokeStyle = col; g.lineWidth = w * f.M; g.beginPath(); g.ellipse(X, Y, r * m, r * m * .3, -.2, p, q); g.stroke(); } };
      glow(X, Y, r * 4, '#ff8030', .8 * f.M); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75; disk(Math.PI, 6.283); g.restore();
      g.fillStyle = '#000'; g.beginPath(); g.ellipse(X, Y, r, r, 0, 0, 6.283); g.fill();
      g.save(); g.strokeStyle = '#ffe0a0'; g.lineWidth = 2; g.beginPath(); g.ellipse(X, Y, r * 1.12, r * 1.12, 0, 0, 6.283); g.stroke(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .85; disk(0, Math.PI); g.restore();  // 블랙홀과 강착원반
    }});
  },
};
