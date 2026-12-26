'use strict';
// ---------- 손맛: 피해 숫자와 바닥에 떨어지는 전리품 ----------
// 골드와 장비는 쓰러뜨린 순간 이미 P에 들어옴 (맵을 나가거나 창을 닫아도 잃지 않게). 바닥의 물건은 줍는 연출과 알림만 맡음
const LOOT = {coin:1, loot:1}, PULL = 46, WAIT = 5;  // PULL: 끌려오는 거리, WAIT: 안 주워도 날아오기까지 걸리는 시간(초)
function spill(k, x, y, v, o) {
  const a = Math.random() * 6.283, s = v * (.45 + Math.random() * .55);
  FX.push({k, x, y, X:x, Y:y, h:8, vx:Math.cos(a) * s, vy:Math.sin(a) * s * .7, vh:95 + Math.random() * 55, age:0, sp:0, spin:Math.random() * 6, own:P, t:1, max:1, ...o});
}
function dropGold(e, n) { const c = Math.min(n, e.boss ? 16 : 3), k = n < 30 ? 0 : n < 90 ? 1 : 2; for (let i = 0; i < c; i++) spill('coin', e.x, e.y, e.boss ? 85 : 42, {n:(n / c | 0) + (i < n % c ? 1 : 0), m:k}); }
const owed = () => FX.reduce((a, f) => a + (f.k === 'coin' && f.own === P ? f.n : 0), 0);  // 아직 바닥에 있는 골드: 화면의 골드는 주울 때 오름
let coinN = 0, coinAt = 0, goldTx = null;
function pick(f) {
  f.t = 0; if (f.own !== P) return;
  if (f.it) return gotItem(f.it);
  const now = performance.now(); coinN = now - coinAt < 700 ? Math.min(coinN + 1, 9) : 0; coinAt = now; sfx('coin');
  if (goldTx && goldTx.t > 0 && Tx.includes(goldTx)) { goldTx.n += f.n; goldTx.t = .8; } else { float(P.x, P.y - 24, '', '#ffe066', 10); goldTx = Tx.at(-1); goldTx.n = f.n; goldTx.t = .8; }
  goldTx.x = P.x; goldTx.y = P.y - 24; goldTx.s = `+${goldTx.n} 골드`;
}
function tickLoot(dt) {
  for (const f of FX) if (LOOT[f.k]) {
    f.age += dt; f.t = 1; const dx = P.x - f.X, dy = P.y - f.Y, d = hyp(dx, dy) || 1;
    if (!f.go) {
      if (f.vh || f.h > 0) {  // 튀어나와 두어 번 통통
        if (free(f.X + f.vx * dt, f.Y, 3)) f.X += f.vx * dt; if (free(f.X, f.Y + f.vy * dt, 3)) f.Y += f.vy * dt;
        f.vh -= 430 * dt; f.h += f.vh * dt; if (f.h <= 0) { f.h = 0; f.vh = f.vh < -45 ? f.vh * -.45 : 0; f.vx *= .5; f.vy *= .5; }
      }
      if (f.age > (f.it ? .75 : .55) && d < PULL || f.age > WAIT) f.go = 1;
      continue;
    }
    f.sp = Math.min(520, f.sp + 900 * dt); f.h += (9 - f.h) * Math.min(1, dt * 9);
    if (d < 7 + f.sp * dt) pick(f); else { f.X += dx / d * f.sp * dt; f.Y += dy / d * f.sp * dt; }
  }
}
const lootAll = () => { for (const f of FX) if (f.it && f.t > 0) pick(f); };  // 맵을 나갈 때 남은 장비 알림
const METALS = [['#ffd0a0', '#c87840', '#6a3414'], ['#ffffff', '#b8c4d4', '#4c5870'], ['#fff6b0', '#ffc420', '#8a5208']], COINC = [];
function coinArt(m) {
  if (COINC[m]) return COINC[m];
  const cv = document.createElement('canvas'); cv.width = cv.height = 48; const c = cv.getContext('2d'), [a, b, d] = METALS[m], o = (r, s) => { c.beginPath(); c.arc(24, 24, r, 0, 7); c.fillStyle = s; c.fill(); };
  o(23, d); o(19.5, b); o(14, d); o(12.5, b); c.fillStyle = a; c.beginPath(); c.moveTo(24, 14); c.lineTo(31, 24); c.lineTo(24, 34); c.lineTo(17, 24); c.fill(); c.strokeStyle = a; c.lineWidth = 3; c.beginPath(); c.arc(24, 24, 17, 3.4, 5); c.stroke();
  return COINC[m] = cv;
}
function drawLoot(f, x, y, now) {
  shadow(x, y - 1, f.it ? 6 : 3.5);
  if (f.k === 'coin') { const w = 7.5 * Math.max(.18, Math.abs(Math.cos(now / (f.h > 0 ? 70 : 260) + f.spin))); return g.drawImage(coinArt(f.m), x - w / 2, y - f.h - 5, w, 7.5); }
  const c = icol(f.it), G = f.it.g, up = f.h || f.go ? 0 : 2 + Math.sin(now / 260 + f.spin) * 1.6;
  if (G > 1) { glow(x, y - 22, 9 + G, c, .55 + .15 * Math.sin(now / 160), 3.2); glow(x, y + 2, 15 + G * 2, c, .5, .45); }  // 에픽부터 빛기둥
  g.drawImage(gearArt(f.it.slot, P.cls, f.it.t), x - 9, y - f.h - up - 14, 18, 18);
}

// 피해 숫자: 같은 적에게 이어서 맞으면 위로 한 줄씩 쌓임. 한 적에 최대 NLINE줄이라 화면을 덮지 않음
const NLINE = 5, NUMC = new Map(), NSTY = {n:['#fffbe0', '#ffd23a', '#f07810', '#3a1604'], c:['#fff4c0', '#ff8a30', '#e01848', '#4a0418'], v:['#ffffff', '#d890ff', '#7a28e8', '#22063c'], p:['#ffe0e8', '#ff6a78', '#b81038', '#38040e'], a:['#f4fffa', '#9fe8d0', '#38a088', '#082c24']};
function number(e, d, crit, sty) {
  const now = performance.now(), old = now - (e.nAt || -1e9) > 550; e.nAt = now; e.nI = old ? 0 : (e.nI + 1) % NLINE;
  const s = e.x < P.x ? -1 : 1; if (old) e.nX = e.boss ? s * (e.r + 10) : 0;  // 보스는 몸을 가리지 않게 내 반대쪽에
  Tx = Tx.filter(t => t.e !== e || t.i !== e.nI);
  Tx.push({x:e.x + e.nX + rnd(5) - 2, y:e.y - (e.boss ? 26 : 22) - e.nI * 11.5, s:d, sty, crit, sz:crit ? 14 : 10.5, e, i:e.nI, t:.8, max:.8});
}
function digitArt(d, sty) {
  const id = d + sty; let cv = NUMC.get(id); if (cv) return cv;
  cv = document.createElement('canvas'); cv.width = 56; cv.height = 72; const c = cv.getContext('2d'), [a, b, k, o] = NSTY[sty], n = c.createLinearGradient(0, 12, 0, 62);
  n.addColorStop(0, a); n.addColorStop(.45, b); n.addColorStop(1, k); c.font = '900 60px "Arial Black", "Arial Rounded MT Bold", system-ui, sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round';
  c.strokeStyle = o; c.lineWidth = 13; c.strokeText(d, 28, 58, 42); c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.strokeText(d, 28, 58, 42); c.fillStyle = n; c.fillText(d, 28, 58, 42);
  NUMC.set(id, cv); return cv;
}
function drawNum(t, x, y) {
  const s = String(t.s), a = t.max - t.t, pop = a < .12 ? 1 + (1 - a / .12) * (t.crit ? .9 : .5) : 1, h = t.sz * 1.2 * pop, w = h * 56 / 72, step = w * .74, b = g.globalAlpha;
  g.globalAlpha = b * Math.min(1, t.t * 5); if (t.crit) star2(x, y - h * .45, h * (1 + Math.min(1, a * 9) * .35), t.sty);
  for (let i = 0; i < s.length; i++) g.drawImage(digitArt(s[i], t.sty), x + (i - (s.length - 1) / 2) * step - w / 2, y - h + (i & 1 ? .8 : -.4), w, h);
  g.globalAlpha = b;
}
function star2(x, y, r, sty) {  // 치명타 뒤의 뾰족한 별
  g.fillStyle = NSTY[sty][1] + '70'; g.beginPath(); for (let i = 0; i < 20; i++) { const q = i * .31416, R = i & 1 ? r * .55 : r * (i % 4 ? .95 : 1.25); g.lineTo(x + Math.cos(q) * R * 1.35, y + Math.sin(q) * R); } g.fill();
}
