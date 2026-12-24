'use strict';
// ---------- 천재공학자: 함께 다니는 로봇과 기술 ----------
// 로봇은 st.bots에 있어 용병으로 불려 가도 그대로 동작함. 드론 3대 + 방패 로봇 1대까지, 배터리(b.t)가 다하면 사라짐
const BOTCAP = {drone:3, guard:1}, BOTT = 18;
const botOk = e => e && e.hp > 0 && En.includes(e) && !e.ghost && !(e.psi > 0) && (!e.boss || e.seen) && hyp(e.x - P.x, e.y - P.y) < 190 + e.r;
const botFoe = () => botOk(st.tgt) ? st.tgt : foes(P.x, P.y, 150).filter(botOk).sort((a, b) => hyp(a.x - P.x, a.y - P.y) - hyp(b.x - P.x, b.y - P.y))[0];  // 주인공이 마지막에 때린 적, 없으면 가까운 적
function botHit(e, d) {  // 로봇이 자주 때려도 화면이 멈칫거리거나 표적이 바뀌지 않게
  if (isJob(6, 0)) d *= 1.35; const z = freeze, {tgt, tgtT} = st; hit(e, Math.max(1, Math.round(d)), 0, 0); if (e.hp > 0) freeze = z;
  if (tgt !== e && tgt && tgt.hp > 0) { st.tgt = tgt; st.tgtT = tgtT; }
}
const laser = (b, e, d, w = 2) => {
  const h = b.k === 'drone' ? 26 : 14, l = [[b.x, b.y, h], [e.x, e.y, 10]]; b.fx = e.x - b.x; if (b.p) { b.p.R = -2; b.p.lean = -.25; } botHit(e, d); sfx('shot');
  mathFx({x:b.x, y:b.y, t:.16, c:'#ff9030', dr:f => { const q = f.t / f.max; line2(l, '#ff7010', w * 2.5 * q, q * .7); line2(l, '#fff0c0', w * q + .4, q); dot2(b.x, b.y, 8, '#ffb040', q); }});
};
function addBot(k, c, m, o) {  // 자리가 없으면 가장 오래된 것이 물러남
  const old = st.bots.filter(b => b.k === k && b.t > 0); if (old.length >= BOTCAP[k]) old[0].t = 0;
  const up = st.buff > 0 ? 1.3 : 1, a = c.a + (old.length - 1) * 1.2, b = {k, x:P.x + Math.cos(a) * 20, y:P.y + Math.sin(a) * 20, a, t:BOTT, cd:.3, fx:1, s:1, d:() => c.d(m) * (st.buff > 0 ? 1.3 : 1) / up, ...o};  // 과부하 중이면 로봇도 +30%
  st.bots.push(b); pix('warp', b.x, b.y + 3, {s:k === 'drone' ? .4 : .65, t:.6}); FX.push({k:'poof', x:b.x, y:b.y, t:.3, max:.3}); return b;
}
function botGone(b, e) {
  FX.push({k:'poof', x:b.x, y:b.y - 14, t:.3, max:.3}); if (!b.bomb || !e) return;
  FX.push({k:'trail', x:b.x, y:b.y - 14, x2:e.x, y2:e.y, t:.25, max:.25}); const d = b.bomb; later(.15, () => explode(e.x, e.y, 30, d()));  // 자폭
}
function tickBots(dt) {
  if (!st.bots.length) return;
  const e = botFoe(), D = e ? hyp(e.x - P.x, e.y - P.y) || 1 : 1;
  st.bots.forEach((b, i) => {
    b.t -= dt; b.cd -= dt * (st.buff > 0 ? 1.6 : 1); b.a += dt * 1.5;
    if (hyp(b.x - P.x, b.y - P.y) > 260) { b.x = P.x; b.y = P.y; }  // 맵을 옮기거나 멀어지면 곁으로
    if (b.k === 'drone') {
      const k = e ? Math.min(.6, 60 / D) : 0, q = b.a + i * 2.1, u = 1 - Math.exp(-dt * 5);
      b.x += (P.x + (e ? e.x - P.x : 0) * k + Math.cos(q) * 28 - b.x) * u; b.y += (P.y + (e ? e.y - P.y : 0) * k + Math.sin(q) * 18 - b.y) * u;
      if (e && b.cd <= 0) { b.cd = .7; laser(b, e, b.d()); }
      return;
    }
    // 방패 로봇: 적과 주인공 사이에 서서 탄을 막고, 둘레의 졸개를 붙잡고, 내려찍음
    const R = 22 * b.s, gap = e ? e.r + 12 : 0, X = (e ? e.x + (P.x - e.x) / D * gap : P.x - st.fx * 22) - b.x, Y = (e ? e.y + (P.y - e.y) / D * gap : P.y - st.fy * 22) - b.y, L = hyp(X, Y), sp = Math.min(L, 105 * dt);
    if (b.walk = L > 4) { if (free(b.x + X / L * sp, b.y, 4)) b.x += X / L * sp; if (free(b.x, b.y + Y / L * sp, 4)) b.y += Y / L * sp; if (e || Math.abs(X) > 2) b.fx = e ? e.x - b.x : X; }
    for (const s of Sh) if (!s.mine && s.l > 0 && hyp(s.x - b.x, s.y - b.y) < R) { s.l = 0; b.blk = .25; FX.push({k:'spark', x:s.x, y:s.y - 6, a:0, t:.15, max:.15}); }
    b.blk = Math.max(0, (b.blk || 0) - dt);
    for (const f of foes(b.x, b.y, R + 10)) if (!f.boss) { f.slow = Math.max(f.slow || 0, .3); f.cd = Math.max(f.cd, .2); }
    const near = foes(b.x, b.y, R).length; poseBot(b, dt, near && b.cd < .4 ? {R:-2.7, L:2.7, lean:-.25} : {w:b.walk ? 1 : 0, R:b.blk > 0 ? -1.2 : 0, lean:b.walk ? .1 : 0});  // 두 팔을 치켜들었다가 내려찍음
    if (b.cd <= 0 && near) { b.cd = 1; Object.assign(b.p, {R:-.3, L:.3, lean:.45, q:1}); ringFx(b.x, b.y, R + 6, '#ffb060', .3); for (const f of foes(b.x, b.y, R)) botHit(f, b.d()); }
  });
  const out = st.bots.filter(b => b.t <= 0); if (out.length) { st.bots = st.bots.filter(b => b.t > 0); for (const b of out) botGone(b, e); }
}
// 합체 거신병: 병사 그림을 머리·몸통·팔·허벅지·정강이로 나눠 관절마다 돌림
// 자세 한 줄: 시각, 높이, 무릎 굽힘, 몸 기울기, 앞팔, 뒷팔, 조각이 흩어진 정도, 가속(없으면 부드럽게)
const TITAN = [
  [0, 6, .3, 0, -.7, .7, 1], [.35, 8, .1, 0, -.3, .3, 0, 3], [.56, 20, .8, -.3, -2.7, .9, 0], [.63, 21, .85, -.34, -2.8, 1, 0],  // 합체, 주먹을 치켜듦
  [.75, 0, .9, .42, -.5, 1.4, 0, 2], [.83, 0, 1.25, .56, -.3, 1.7, 0], [1.1, 0, 1.15, .5, -.35, 1.5, 0],  // 내리꽂고 웅크림
  [1.42, 0, 0, -.12, .2, -.2, 0], [1.6, 0, .25, .02, -.1, .1, 0], [1.8, 0, .2, 0, 0, 0, 0],  // 일어섬
  [1.98, 0, 1, .2, .7, -.5, 0], [2.08, 14, 0, -.05, .1, -.1, 0, 2], [2.4, 340, .1, 0, .25, -.25, 0, 2],  // 도약
];
function titanPose(T) {
  const i = Math.max(1, TITAN.findIndex(k => k[0] >= T)), a = TITAN[T > 2.4 ? TITAN.length - 1 : i - 1], b = TITAN[T > 2.4 ? TITAN.length - 1 : i], u = clamp((T - a[0]) / (b[0] - a[0] || 1), 0, 1), k = b[7] ? u ** b[7] : u * u * (3 - 2 * u);
  return a.slice(1, 7).map((v, j) => v + (b[j + 1] - v) * k);
}
// 로봇 그림을 조각내어 관절마다 돌림. 조각 = [그림 x, y, 너비, 높이, 관절 x, y], 순서: 뒷다리·정강이, 앞다리·정강이, 뒷팔, 몸통, 머리, 앞팔
const RIG = {
  r_sold:  {hip:[16, 19], p:[[6, 18, 10, 8, 13, 19], [5, 25, 11, 7, 11, 25], [17, 18, 7, 8, 19, 19], [20, 25, 10, 7, 23, 25], [0, 6, 11, 13, 10, 9], [10, 6, 14, 15, 16, 19], [12, 0, 10, 8, 17, 8], [23, 6, 9, 17, 25, 9]]},
  r_guard: {hip:[16, 18], p:[[9, 16, 8, 8, 13, 17], [9, 23, 8, 8, 13, 23], [16, 16, 7, 8, 19, 17], [18, 23, 6, 7, 20, 23], [1, 3, 8, 25, 6, 6], [9, 4, 14, 14, 16, 18], [12, 0, 7, 6, 15, 6], [23, 3, 9, 27, 25, 6]]},
};
const FLY = [[-26, 18], 0, [26, 18], 0, [-34, -4], [0, 0], [0, -30], [34, -4]];  // 합체 전에 조각이 흩어져 있는 쪽
// o: h 높이, q 무릎 굽힘, lean 몸 기울기, R·L 앞팔·뒷팔 각도, w 걷는 정도, ph 걸음 위상, sep 흩어진 정도
function drawRig(key, x, y, s, flip, {h = 0, q, lean, R, L, w = 0, ph = 0, sep = 0, core}, now) {
  const [X, Y, , H] = AT[key], {hip:[hx, hy], p} = RIG[key], breath = Math.sin(now / 260 + ph) * .03, a = Math.sin(ph) * .55 * w, c = Math.cos(ph) * .7 * w;
  const part = (i, rot, [bx, by], sub) => { const [sx, sy, pw, ph, px, py] = p[i], [ox, oy] = FLY[i] || [0, 0]; g.save(); g.translate(px - bx + ox * sep, py - by + oy * sep); g.rotate(rot + sep * ox * .06); g.drawImage(ART, X + sx, Y + sy, pw, ph, sx - px, sy - py, pw, ph); sub?.(); g.restore(); };
  g.save(); g.translate(x, y + 6 - h); g.scale(flip ? -s : s, s);
  if (h > 0 && !sep) for (const k of [-5, 6]) glow(k, 1, 6 + Math.sin(now / 40 + k) * 1.5, '#ff9030', .9);
  g.translate(0, hy - H + 6.5 * (2 - Math.cos(q) - Math.cos(q * .7)) * (h > 0 ? .4 : 1) - Math.abs(c));  // 굽힌 만큼 골반이 내려가 발이 땅에 붙어 있음
  part(0, q + a, [hx, hy], () => part(1, -q * 1.7 + Math.max(0, c), p[0].slice(4)));
  part(2, -q - a, [hx, hy], () => part(3, q * 1.7 + Math.max(0, -c), p[2].slice(4)));
  g.rotate(lean + breath);
  part(4, L - a - breath, [hx, hy]); part(5, 0, [hx, hy]); if (core) glow(-.5, -7, 6 + Math.sin(now / 90), '#ff9030', .7);
  part(6, -lean * .6, [hx, hy]); part(7, R + a + breath, [hx, hy]);  // 머리는 몸이 숙여져도 앞을 봄
  g.restore();
}
function poseBot(b, dt, to) {  // 자세를 목표로 부드럽게 옮김. 쏘거나 내려찍을 때는 b.p를 바로 튕겨 놓고 돌아오게 함
  const p = b.p ||= {q:.2, lean:0, R:0, L:0, w:0, ph:b.x}, u = 1 - Math.exp(-dt * 13), t = {q:.12, lean:0, R:0, L:0, w:0, ...to};
  for (const k in t) p[k] += (t[k] - p[k]) * u; p.ph += dt * 11 * p.w;
}
function drawBot(b, cx, cy, now) {
  const x = b.x - cx, y = b.y - cy, flip = b.fx < 0, b3 = bot3(b, now);
  if (b.k === 'titan') { const [h, q, lean, R, L, sep] = titanPose(b.T); shadow(x, y, 22 * (1 - Math.min(.6, h / 200))); if (b3) return; return drawRig('r_sold', x, y, 2.5, flip, {h, q, lean, R, L, sep, core:1}, now); }
  if (b.t < 3 && (now / 90 | 0) % 2) return;  // 배터리가 다 되어 가면 깜빡임
  if (b.k === 'drone') { const h = 22 + Math.sin(now / 200 + b.a) * 2; shadow(x, y, 4); glow(x, y - h + 8, 7 + Math.sin(now / 60) * 1.5, '#ff9030', .8); glow(x, y - h, 14, '#50c8ff', .35); return b3 || cel('r_drone', now / 260 % 2, x, y - h, {rot:Math.sin(now / 420 + b.a) * .07}); }  // 아래로 이온 분사, 둘레에 푸른 역장
  shadow(x, y, 7 * b.s);
  if (b.k === 'guard') { glow(x + (flip ? -10 : 10) * b.s, y - 8 * b.s, 13 * b.s, b.blk > 0 ? '#ffffff' : '#40a0ff', b.blk > 0 ? .9 : .4); }
  if (b.p && !b3) drawRig(b.k === 'guard' ? 'r_guard' : 'r_sold', x, y, .85 * b.s, flip, {...b.p, h:b.h || 0}, now);
}
const ENGINEER = {
  palm(c, k = 1) { sfx('crit'); pix('thrust', P.x, P.y - 8, {s:1.4 * k, t:.45, rot:c.a, c:'#ffa040'}); beam(P.x, P.y, c.a, 180, 13 * k, () => c.d(2.3 * k), '#ff9a30'); ringFx(P.x + Math.cos(c.a) * 12, P.y + Math.sin(c.a) * 12, 18, '#ffe0a0', .25); },
  drones(c) { for (let i = 0; i < 2; i++) addBot('drone', c, .32); },
  over(c) { st.buff = 10 * c.t; pix('thunder', P.x, P.y + 3, {s:.7, t:.9, c:'#ffa040'}); ringFx(P.x, P.y, 34, '#ffa040', .5); for (const b of st.bots) burst(b.x, b.y - 12, '#ffb040', 5, 60); },
  guard(c) { return addBot('guard', c, .75); },
  missiles(c, n, x = P.x, y = P.y) { pix('smoke', x, y + 4, {s:.3, t:1, a:.7}); for (let i = 0; i < n; i++) later(i * .05, () => { sfx('shot'); shotAt(c.a + (i & 1 ? 1 : -1) * (.7 + i * .2), 150, c.d(.75), {x, y:y - 3, l:1.8, boom:15, col:'#ffa040', f:seek(i, botFoe)}); }); },
  legion(c) {  // 병사 12대가 표적을 에워싸고 떨어져 번갈아 쏨. 표적이 쓰러지면 다음 적으로
    const m = mouse && mouseAim()?.e, [X, Y] = aimSpot(50, 150); let e = botOk(m) ? m : botFoe(), n = 1.35, j = 0;
    const p = e || {x:X, y:Y, r:8}, bots = Array.from({length:12}, (_, i) => ({k:'sold', t:9, x:0, y:0, h:200, s:.8, fx:0, q:i * .5236, in:.1 + i * .07}));
    mathFx({x:p.x, y:p.y, R:p.r, t:3.2, bots, c:'#ff9a30', u:(f, dt) => {
      if (!botOk(e)) e = botFoe(); const u = 1 - Math.exp(-dt * 6); if (e) { f.x += (e.x - f.x) * u; f.y += (e.y - f.y) * u; f.R = e.r; }
      for (const b of bots) {
        b.x = f.x + Math.cos(b.q) * (f.R + 30); b.y = f.y + Math.sin(b.q) * (f.R + 24); b.fx = f.x - b.x; const h = b.h;
        if ((b.in -= dt) <= 0) b.h = f.t < .3 ? b.h + 500 * dt : Math.max(0, b.h - 620 * dt);  // 떨어졌다가 끝나면 날아오름
        poseBot(b, dt, b.h > 0 ? f.t < .3 ? {R:.2, L:-.2, q:0} : {R:-2.2, L:2, q:.6} : f.t < .45 ? {q:1, lean:.15} : e ? {R:-1.4, L:.3} : {});  // 팔 벌려 낙하 → 조준 → 웅크렸다 도약
        if (h > 0 && b.h <= 0) { Object.assign(b.p, {q:1.2, lean:.3}); FX.push({k:'poof', x:b.x, y:b.y, t:.3, max:.3}); if (e) botHit(e, c.d(.4)); }
      }
      if ((n -= dt) <= 0 && f.t > .35) { n = .09; const b = bots[j++ * 5 % 12]; if (e) laser(b, e, c.d(.9), 2.5); }
    }, dr() {}});
    pix('emp', p.x, p.y + 4, {s:.9, t:1.6}); if (!e) later(1.2, () => explode(X, Y, 40, c.d(3)));
  },
};
