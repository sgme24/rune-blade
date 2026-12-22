'use strict';
// ---------- 천재공학자: 함께 다니는 로봇과 기술 ----------
// 로봇은 st.bots에 있어 용병으로 불려 가도 그대로 동작함. 드론 3대 + 방패 로봇 1대까지, 배터리(b.t)가 다하면 사라짐
const BOTCAP = {drone:3, guard:1}, BOTT = 18;
const botOk = e => e && e.hp > 0 && !e.ghost && !(e.psi > 0) && (!e.boss || e.seen) && hyp(e.x - P.x, e.y - P.y) < 190 + e.r;
const botFoe = () => botOk(st.tgt) ? st.tgt : foes(P.x, P.y, 150).filter(botOk).sort((a, b) => hyp(a.x - P.x, a.y - P.y) - hyp(b.x - P.x, b.y - P.y))[0];  // 주인공이 마지막에 때린 적, 없으면 가까운 적
function botHit(e, d) {  // 로봇이 자주 때려도 화면이 멈칫거리거나 표적이 바뀌지 않게
  const z = freeze, {tgt, tgtT, punch, shake} = st; hit(e, Math.max(1, Math.round(d)), 0, 0); if (e.hp > 0) freeze = z;
  st.punch = punch; st.shake = shake; if (tgt !== e && tgt && tgt.hp > 0) { st.tgt = tgt; st.tgtT = tgtT; }
}
const laser = (b, e, d, w = 2) => {
  const h = b.k === 'drone' ? 26 : 14, l = [[b.x, b.y, h], [e.x, e.y, 10]]; b.fx = e.x - b.x; botHit(e, d); sfx('shot');
  mathFx({x:b.x, y:b.y, t:.16, c:'#ff9030', dr:f => { const q = f.t / f.max; line2(l, '#ff7010', w * 2.5 * q, q * .7); line2(l, '#fff0c0', w * q + .4, q); dot2(b.x, b.y, 8, '#ffb040', q); }});
};
function addBot(k, c, m, o) {  // 자리가 없으면 가장 오래된 것이 물러남
  const old = st.bots.filter(b => b.k === k && b.t > 0); if (old.length >= BOTCAP[k]) old[0].t = 0;
  const up = st.buff > 0 ? 1.3 : 1, a = c.a + (old.length - 1) * 1.2, b = {k, x:P.x + Math.cos(a) * 20, y:P.y + Math.sin(a) * 20, a, t:BOTT, cd:.3, fx:1, s:1, d:() => c.d(m) * (st.buff > 0 ? 1.3 : 1) / up, ...o};  // 과부하 중이면 로봇도 +30%
  st.bots.push(b); FX.push({k:'poof', x:b.x, y:b.y, t:.3, max:.3}); return b;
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
    if (b.cd <= 0 && foes(b.x, b.y, R).length) { b.cd = 1; b.hit = .2; ringFx(b.x, b.y, R + 6, '#ffb060', .3); for (const f of foes(b.x, b.y, R)) botHit(f, b.d()); }
    b.hit = Math.max(0, (b.hit || 0) - dt);
  });
  const out = st.bots.filter(b => b.t <= 0); if (out.length) { st.bots = st.bots.filter(b => b.t > 0); for (const b of out) botGone(b, e); }
}
function drawBot(b, cx, cy, now) {
  const x = b.x - cx, y = b.y - cy, flip = b.fx < 0; if (b.t < 3 && (now / 90 | 0) % 2) return;  // 배터리가 다 되어 가면 깜빡임
  if (b.k === 'drone') { const h = 22 + Math.sin(now / 200 + b.a) * 2; shadow(x, y, 4); glow(x, y - h + 8, 7 + Math.sin(now / 60) * 1.5, '#ff9030', .8); glow(x, y - h, 14, '#50c8ff', .35); return cel('r_drone', now / 260 % 2, x, y - h, {rot:Math.sin(now / 420 + b.a) * .07}); }  // 아래로 이온 분사, 둘레에 푸른 역장
  shadow(x, y, 7 * b.s);
  const lunge = (b.hit || 0) * 30 * (flip ? -1 : 1);
  if (b.k === 'guard') { glow(x + (flip ? -10 : 10) * b.s, y - 8 * b.s, 13 * b.s, b.blk > 0 ? '#ffffff' : '#40a0ff', b.blk > 0 ? .9 : .4); }
  cel(b.k === 'guard' ? 'r_guard' : 'r_sold', 0, x + lunge, y + 6 - (b.h || 0), {ay:1, flip, s:.85 * b.s, rot:b.walk ? Math.sin(now / 90) * .07 : 0, sy:1 + .03 * Math.sin(now / 200 + b.x)});
}
const ENGINEER = {
  palm(c, k = 1) { sfx('crit'); st.shake = .2; beam(P.x, P.y, c.a, 180, 13 * k, () => c.d(2.3 * k), '#ff9a30'); ringFx(P.x + Math.cos(c.a) * 12, P.y + Math.sin(c.a) * 12, 18, '#ffe0a0', .25); },
  drones(c) { for (let i = 0; i < 2; i++) addBot('drone', c, .32); },
  over(c) { st.buff = 10 * c.t; ringFx(P.x, P.y, 34, '#ffa040', .5); for (const b of st.bots) burst(b.x, b.y - 12, '#ffb040', 5, 60); },
  guard(c) { return addBot('guard', c, .75); },
  missiles(c, n, x = P.x, y = P.y) { for (let i = 0; i < n; i++) later(i * .05, () => { sfx('shot'); shotAt(c.a + (i & 1 ? 1 : -1) * (.7 + i * .2), 150, c.d(.75), {x, y:y - 3, l:1.8, boom:15, col:'#ffa040', f:seek(i, botFoe)}); }); },
  legion(c) {  // 병사 12대가 표적을 에워싸고 떨어져 번갈아 쏨. 표적이 쓰러지면 다음 적으로
    const m = mouse && mouseAim()?.e, [X, Y] = aimSpot(50, 150); let e = botOk(m) ? m : botFoe(), n = 1.35, j = 0;
    const p = e || {x:X, y:Y, r:8}, bots = Array.from({length:12}, (_, i) => ({k:'sold', t:9, x:0, y:0, h:200, s:.8, fx:0, q:i * .5236, in:.1 + i * .07}));
    mathFx({x:p.x, y:p.y, R:p.r, t:3.2, bots, c:'#ff9a30', u:(f, dt) => {
      if (!botOk(e)) e = botFoe(); const u = 1 - Math.exp(-dt * 6); if (e) { f.x += (e.x - f.x) * u; f.y += (e.y - f.y) * u; f.R = e.r; }
      for (const b of bots) {
        b.x = f.x + Math.cos(b.q) * (f.R + 30); b.y = f.y + Math.sin(b.q) * (f.R + 24); b.fx = f.x - b.x; const h = b.h;
        if ((b.in -= dt) <= 0) b.h = f.t < .3 ? b.h + 500 * dt : Math.max(0, b.h - 620 * dt);  // 떨어졌다가 끝나면 날아오름
        if (h > 0 && b.h <= 0) { FX.push({k:'poof', x:b.x, y:b.y, t:.3, max:.3}); if (e) botHit(e, c.d(.4)); }
      }
      if ((n -= dt) <= 0 && f.t > .35) { n = .09; const b = bots[j++ * 5 % 12]; if (e) laser(b, e, c.d(.9), 2.5); }
    }, dr() {}});
    if (!e) later(1.2, () => explode(X, Y, 40, c.d(3)));
  },
};
