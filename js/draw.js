'use strict';
// ---------- 그리기 ----------
// UI는 도트가 아니라 매끈하게: 기기의 고딕 글꼴 + 둥근 상자 (도트는 캐릭터·맵·이펙트·아이콘만)
const fontFor = sz => `bold ${sz <= 7 ? 7.5 : sz <= 8 ? 8.5 : sz <= 10 ? 9.2 : sz <= 14 ? 12 : sz}px "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif`;
const rbox = (x, y, w, h, r, c, line, lw = .8) => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); if (c) { g.fillStyle = c; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); g.lineWidth = 1; } };
const vgrad = (y, h, a, b) => { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
function tx(s, x, y, c = '#fff', sz = 10, al = 'left') {  // 작은 글자는 그림자만: 테두리(strokeText)는 전투 중에 프레임을 깎아 먹음
  g.font = fontFor(sz); g.textAlign = al; g.fillStyle = '#050a14';
  if (sz > 14) { g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#060c18d0'; g.strokeText(s, x, y); g.lineWidth = 1; } else g.fillText(s, x + .7, y + .8);
  g.fillStyle = c; g.fillText(s, x, y);
}
function bar(x, y, w, h, f, c) { g.fillStyle = '#222'; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x, y, w * clamp(f, 0, 1), h); }
function circ(x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); }
// 마우스·손가락으로 누를 수 있는 곳: 그릴 때마다 새로 등록 (hx, hy = 지금 창의 왼쪽 위)
const HOTS = []; let hx = 0, hy = 0, ptr = null;
const frame = (x, y) => { hx = x; hy = y; g.translate(x, y); };
const hot = (n, x, y, w, h, f) => { HOTS.push({n, x:x + hx, y:y + hy, w, h, f}); };
const hotAt = (x, y) => HOTS.findLast(h => x >= h.x && y >= h.y && x < h.x + h.w && y < h.y + h.h);
function mbtn(n, x, y, w, f, c = '#2b6ea8', h = 13) {
  const on = ptr && ptr[0] >= x + hx && ptr[1] >= y + hy && ptr[0] < x + hx + w && ptr[1] < y + hy + h;
  rbox(x + .5, y + .5, w - 1, h - 1, 3.5, vgrad(y, h, shade(c, on ? 1.8 : 1.3), shade(c, on ? 1.3 : .85)), on ? '#ffffff' : '#9fdcffb0', .7); tx(n, x + w / 2, y + h - 3 + (h < 13), '#fff', 8, 'center'); hot(n, x, y, w, h, f);
}
const fullBtn = (x, y) => { if (!TOUCH && document.fullscreenEnabled) mbtn(document.fullscreenElement ? '창으로' : '전체화면', x, y, 44, fullTgl, '#123a5c'); };
function panel(x, y, w, h) { rbox(x + .5, y + .5, w - 1, h - 1, 6, vgrad(y, h, '#16365cf2', '#0a1c36f2'), '#7fd4ffc0'); }

const heroKey = p => 'c_' + ['warrior', 'ninja', 'mage', 'ranger', 'euler', 'einstein', 'engineer', 'chemist', 'sunspot'][p.cls] + (p.jt ? 'ab'[p.jb] : '') + (p.hair === '여' ? '_f' : '_m');
const HELD = ['sword', 'sword', 'staff', 'bow', 'staff', 'staff', 'palm', 'flask', 'palm'];
function drawWeapon(x, y, o, side, back, flip, s) {
  if (o.w === 'palm') { if (o.swing) { const L = hyp(o.fx, o.fy) || 1; glow(x + o.fx / L * 9 * s, y - 3 * s + o.fy / L * 5 * s, 10 * s, o.wc, 1 - o.p * .6); } return; }  // 손바닥에서 나가는 빛
  if (o.w === 'flask') { const l = flip || back ? -1 : 1, q = o.swing ? o.p : 0; return flaskAt(x + (l * 6 + o.fx * 6 * q) * s, y + (1 - 9 * Math.sin(q * 3.14)) * s, l * .2 + q * 2, o.wc, .75 * s); }
  const a = Math.atan2(o.fy, o.fx), sword = o.w === 'sword';
  let ang, px, py;
  if (o.w === 'bow') {
    ang = a - Math.PI / 2; px = x + Math.cos(a) * 5 * s; py = y - 3 * s + Math.sin(a) * 3 * s;
  } else if (o.swing) {  // 타수마다 다른 궤적
    const p = o.p, n = o.mo;
    ang = n === '베기' ? a - 1.4 + 2.8 * p : n === '강타' ? a - 2.2 + 2.6 * p * p : a;
    const off = n === '찌르기' ? 2 + 8 * Math.sin(p * Math.PI) : 0;
    px = x + Math.cos(ang) * off; py = y - 3 * s + Math.sin(ang) * off;
  } else {
    const l = flip || back; ang = -Math.PI / 2 + (l ? -1 : 1) * (o.big ? .6 : .35);
    px = x + (side ? (flip ? -3 : 3) : back ? -5 : 5) * s; py = y + (o.big ? 1 : -1) * s;
  }
  g.save(); g.translate(Math.round(px), Math.round(py));
  if (sword) {  // 그림의 날이 오른쪽 위(-45°)를 향함
    const [sx, sy, w, h] = AT.sword, k = s * (o.big ? 1 : .62) * (g === pen3 || bare && W3.on ? .74 : 1);  // 3D에서는 칼이 더 커 보여 줄임
     g.rotate(ang + Math.PI / 4);
    g.drawImage(ART, sx + o.wt * w, sy, w, h, -6 * k, -26 * k, w * k, h * k);
    if (o.up >= 7) glow(12 * k, -14 * k, 11 * k, o.wc, .35 + .2 * Math.sin(performance.now() / 120));  // +7부터 날에 도는 기운
  } else {
    const c = o.w === 'bow' ? spr(BOW, {h:o.wood, w:'#eeeeee'}) : spr(STAFF, {o:o.wc, O:'#ffffff', h:'#6b4423'}); g.rotate(ang + Math.PI / 2);
    g.drawImage(c, -c.width * s / 2, o.w === 'bow' ? -c.height * s / 2 : -c.height * s + 3 * s, c.width * s, c.height * s);
  }
  g.restore();
}
const headAt = (k, x, y, s) => face3(k, x, y, s) || cell(k, 1, 2, 16, 18, x, y, s, 0, 12);  // 얼굴만 (초상화)
function drawHero(x, y, o) {
  const s = o.s || 1, fx = o.fx || 0, fy = o.fy == null ? 1 : o.fy;
  const side = Math.abs(fx) > Math.abs(fy), back = !side && fy < 0, flip = side && fx < 0, wo = {...o, fx, fy};
  x = Math.round(x); y = Math.round(y);
  if (on3() ? hero3(o.who, {...o, x:pen3.x, y:pen3.y}, performance.now()) : flat3(x, y, o)) return on3() && shadow(x, y, 6 * s);
  shadow(x, y, 6 * s);
  if (o.w && back) drawWeapon(x, y, wo, side, back, flip, s);
  cell(o.k, o.walk ? [0, 1, 2, 1][(performance.now() / 110 | 0) % 4] : 1, back ? 0 : side ? (flip ? 3 : 1) : 2, 16, 18, x - 8 * s, y - 13 * s, s);
  if (o.w && !back) drawWeapon(x, y, wo, side, back, flip, s);
}
const CCOL = ['#ff9a30', '#a050ff', '#4a90ff', '#50e080', '#40e8d0', '#ffb040', '#ff8a30', '#a0f040', '#ff7040'];  // 직업별 기운 색
const heroLook = () => {
  const w = P.eq.weapon, held = HELD[P.cls];
  return {k:heroKey(P), fx:st.aimT > 0 ? st.ax : st.fx, fy:st.aimT > 0 ? st.ay : st.fy, w:held, wt:w ? w.t + 1 : 0, up:w ? w.up : 0, wc:held === 'sword' ? wcol() : w ? icol(w) : '#998877', wood:w && w.t >= 0 ? icol(w) : '#8a5a2e', big:P.cls === 0,
    swing:st.sw > 0 && held !== 'bow', mo:held === 'staff' ? '찌르기' : st.mo && st.mo.n, p:1 - st.sw / .15};
};
const SPRITE_FX = {corpse:1, coin:1, tent:1};
function drawSpriteFx(f, cx, cy, now) {  // 쓰러지는 몬스터·동전: 캐릭터처럼 세워서 그림
  const a = f.max - f.t, p = a / f.max, x = f.X - cx, y = f.Y - cy;
  if (f.k === 'coin') { const w = Math.abs(Math.cos(now / 70 + f.max * 20)) * 3 + 1; g.fillStyle = '#8a5a10'; g.fillRect(x - w / 2 - .7, y - f.h - 4.7, w + 1.4, 5.4); g.fillStyle = w > 2.4 ? '#ffe878' : '#ffc832'; g.fillRect(x - w / 2, y - f.h - 4, w, 4); return; }
  if (f.k === 'tent') { if (on3() && pose3(f, MOB3.tent, {sc:W3.sc, x:f.X, y:f.Y, a:f.x, s:MOB3.tent.h, sy:Math.max(.02, Math.min(1, p * 5, (1 - p) * 4)), now})) return; cel('f_tent', (now / 90 + f.x | 0) % 8, x, y + 6, {ay:1, s:.75, sy:Math.max(.02, Math.min(1, p * 5, (1 - p) * 4))}); return; }
  const e = f.e, fl = (P.x - e.x) > 0; if (corpse3(f, now)) return;
  if (e.boss) { const s = bossS(e), v = Math.max(.02, 1 - Math.max(0, p - .35) / .65); cel('b_' + e.k, e.form | 0, x + (rnd(5) - 2) * (1 - p), y + 8, {s, ay:1, sy:v, flip:!fl, w:(now / 60 | 0) % 3 === 0}); return; }
  const H = AT['m_' + e.k][3], s = p > .75 ? (1 - p) * 4 : 1; shadow(x, y + 1, 8 * s); cel('m_' + e.k, 0, x, y + 7 - H / 2 - 46 * Math.sin(p * 2.6) * (1 - p * .3), {ay:.5, s, rot:(f.vx < 0 ? -1 : 1) * p * 7, flip:fl, w:p < .15});
}
function moveFx(f) {  // 위 그림들의 지금 위치
  const p = 1 - f.t / f.max; if (f.k === 'corpse') { const a = f.max - f.t; f.X = f.x + f.vx * a; f.Y = f.y + f.vy * a; return; } if (f.k === 'tent') { f.X = f.x; f.Y = f.y; return; }
  const q = Math.max(0, p - .45) / .55, u = q * q, o = Math.min(1, p / .35); f.X = (f.x + f.dx * o) * (1 - u) + P.x * u; f.Y = (f.y + f.dy * o) * (1 - u) + P.y * u; f.h = Math.abs(Math.sin(Math.min(1, p / .45) * Math.PI * 1.5)) * 16 * (1 - p) + u * 8;
}
let lean = 0;
function drawPlayer(cx, cy, now) {
  // 몸놀림: 걸을 때 통통 튀며 기울고, 공격할 때 앞으로 내딛고, 맞으면 움찔하고, 서 있을 때 숨을 쉼
  const X0 = P.x - cx, Y0 = P.y - cy, q = st.atk > 0 ? 1 - st.atk / .24 : 1, snap = st.atk > 0 ? Math.min(1, q * 6) * (1 - Math.max(0, q - .3) / .7) ** 2 : 0, go = snap * (near1(P.cls) ? 9 : -4), ca = clamp((now - (st.skAt || -999)) / 420, 0, 1), cast = ca < 1 ? ca < .25 ? -Math.sin(ca * 6.283) : Math.sin((ca - .25) * 4.19) : 0, hu = Math.max(0, 1 - (now - (st.hAt || -999)) / 260), step = st.walk ? Math.abs(Math.sin(now / 110)) : 0;
  lean += ((st.walk ? st.fx * .16 : 0) + (st.atk > 0 ? st.ax * .22 * (near1(P.cls) ? 1 : -.5) : 0) + cast * .16 * (st.ax < 0 ? -1 : 1) - lean) * .25;
  const sy = 1 + (st.walk ? step * .07 - .03 : .025 * Math.sin(now / 380)) - hu * .18 + snap * (near1(P.cls) ? -.1 : .06) + cast * .2;  // cast: 웅크렸다가(-) 몸을 펴며(+) 내지름
  if (st.down > 0) { shadow(X0, Y0, 8); if (me3(now)) return; g.save(); g.translate(X0, Y0 + 1); g.rotate(1.57); cell(heroKey(P), 1, 2, 16, 18, -8, -13); g.restore(); return; }  // 쓰러짐
  if (st.roll > 0) {  // 몸을 말아 한 바퀴
    const p = 1 - st.roll / ROLL.t, dir = st.rx < -.1 ? -1 : 1;
    shadow(X0, Y0, 7); if (me3(now)) return; g.save(); g.translate(X0, Y0 - 3 - Math.sin(p * Math.PI) * 7); g.rotate(dir * p * 6.283); g.scale(1.05, .82); g.translate(0, 4);
    cell(heroKey(P), 1, Math.abs(st.rx) > .4 ? (st.rx < 0 ? 3 : 1) : st.ry < 0 ? 0 : 2, 16, 18, -8, -13); g.restore(); return;
  }
  g.save(); g.translate(X0 + st.ax * go + Math.sin(now / 18) * hu * 2, Y0 + st.ay * go * .6 + 5 - step * 2.5 - Math.min(1, st.fly * 4, (1.6 - st.fly) * 5) * 20 - (st.fly <= 0 && air() ? Math.min(1, st.awT * 3) * (9 + 2 * Math.sin(now / 300)) : 0) - Math.max(0, cast) * 5); g.rotate(lean); g.scale(2 - sy, sy); g.translate(0, -5);
  drawBody(P.x, P.y, now); g.restore();
}
function drawBody(cx, cy, now) {
  const x = P.x - cx, y = P.y - cy, up = !bare && (st.buff > 0 || st.focus > 0);
  if (up) { cel('f_mag', 1 + (now / 90 | 0) % 3, x, y + 2, {sy:.6}); glow(x, y - 4, 22 + 3 * Math.sin(now / 90), CCOL[P.cls], .55); }  // 강화 중: 발밑 마법진 + 타오르는 기운
  if (st.fly > 0) for (const k of [-3, 3]) glow(x + k, y + 8, 9 + 3 * Math.sin(now / 30), '#ff9030', .9);
  else if (st.inv > 0 && (now / 60 | 0) % 2 && !bare && !on3()) return;
  if (P.jt > 2 && !bare) { glow(x, y - 6, 19 + 2 * Math.sin(now / 300), CCOL[P.cls], .5); g.strokeStyle = CCOL[P.cls]; g.lineWidth = 1; for (let i = 0; i < 2; i++) { const q = (now / 1600 + i / 2) % 1; g.globalAlpha = 1 - q; g.beginPath(); g.ellipse(x, y + 4 - q * 20, 11 - q * 3, 4, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }  // 3차: 몸을 감고 오르는 오라
  drawHero(x, y, {...heroLook(), walk:st.walk, st, who:P}); if (bare) return;
  if (P.jt > 1) for (let i = 0; i < P.jt; i++) { const q = now / 700 + i * 6.283 / P.jt; glow(x + Math.cos(q) * 12, y - 4 + Math.sin(q) * 5, 3, i & 1 ? '#ffffff' : CCOL[P.cls], .9); }  // 2차부터 둘레를 도는 빛
  if (up) for (let i = 0; i < 6; i++) { const q = (now / 600 + i / 6) % 1; glow(x + Math.sin(i * 2.4 + now / 300) * 10, y + 4 - q * 30, 3, CCOL[P.cls], 1 - q); }
  if (st.shield > 0) { glow(x, y - 4, 20, '#3080ff', .5); g.strokeStyle = '#a0d8ffcc'; circ(x, y - 4, 16); g.stroke(); }
  if (st.drag) for (let i = 0; i < 3; i++) glow(x + st.drag[0] * (18 + i * 8), y - 3 + st.drag[1] * (18 + i * 8), 5 - i, '#ffe080', 1);  // 직접 겨눈 방향
  if (st.guard > 0) { g.strokeStyle = '#ffe080aa'; circ(x, y - 4, 14); g.stroke(); }
}
const bossS = e => { const k = AT['b_' + e.k]; return Math.min(5 / 3, WH * .78 / k[3], WW * .6 / k[2]) * (e.final ? 1.15 : e.bs || 1); };  // 폰의 낮은 화면에도 다 들어오게
function drawMon(e, cx, cy, now) {
  const still = halt > 0; if (still) now = haltAt; else e.hx = P.x - e.x;  // 시간 정지: 멈춘 순간의 자세와 방향 그대로
  const hq = still ? 0 : Math.max(0, 1 - (now - (e.hAt || -999)) / 220), x = Math.round(e.x - cx - (e.kx || 0) * (e.kd || 0) * hq * hq), y = Math.round(e.y - cy - (e.ky || 0) * (e.kd || 0) * hq * hq), hurt = e.t > 0 || (e.cast > 0 && !still && !e.aura && (now / 70 | 0) % 2);  // 피격·돌진 예고 시 하얗게 번쩍
  const dx = e.hx ?? P.x - e.x, dy = P.y - e.y, d = hyp(dx, dy) || 1, ph = now / 1000 + (e.ph ??= Math.random() * 7);
  const m3 = mon3(e, now);
  if (e.boss) {
    const k = AT['b_' + e.k], s = bossS(e);
    const lift = e.jt > 0 ? Math.sin((1 - e.jt / .9) * Math.PI) * 50 : e.fly ? 7 + Math.sin(ph * 4) * 4 : 0;
    shadow(x, y + 2, Math.min(44, k[2] * s * .3) * (lift > 12 ? .6 : 1));
    if (e.aura) glow(x, y - k[3] * s * .4, k[3] * s * .7, e.aura, .5);
    if (e.raged) glow(x, y - k[3] * s * .4, k[3] * s * .75, '#ff2010', .4 + .15 * Math.sin(now / 90));
    if (m3) return;
    if ((e.ghost || e.psi > 0) && ((now / 45 | 0) + (e.x | 0)) % 3 === 0) return;  // 중첩 상태: 있다 없다 함
    if (!still) { if (e.cast > 0) { e.wind = Math.min(1, (e.wind || 0) + .07); e.relAt = now; } else e.wind = 0; }
    const wu = e.wind, re = Math.max(0, 1 - (now - (e.relAt || -999)) / 380) ** 2 * (wu ? 0 : 1), sd = dx < 0 ? -1 : 1;
    const at = ['b_' + e.k, e.forms ? e.form | 0 : (now / (e.raged ? 80 : 130) | 0) % k[4], x + (e.cast > 0 && !still ? rnd(3) - 1 : 0) + sd * (re * 14 - wu * 6), y + 8 - lift + re * 3], o = {s, ay:1, sy:1 + .035 * Math.sin(ph * 3) - hq * .05 + (e.cast > 0 ? .025 * Math.sin(now / 45) : 0) - wu * .09 + re * .08, sx:1 + hq * .04 + wu * .06 - re * .04, flip:dx < 0, rot:(e.dash > 0 ? Math.sign(e.dvx) * .16 : 0) + (e.kx || 0) * hq * .05 + .012 * Math.sin(ph * 1.7) + sd * (re * .13 - wu * .08)};
    cel(...at, o); if (hurt) { g.globalAlpha = .4; cel(...at, {...o, w:1}); g.globalAlpha = 1; } return;  // 덩치가 커서 완전히 하얘지면 눈이 부심
  }
  const run = d < 70, lunge = e.cd > .6 ? Math.sin((.9 - e.cd) / .3 * Math.PI) * 15 : 0, al = Math.max(0, 1 - (now - (e.agAt || -999)) / 300), hop = (e.fly ? 9 + Math.sin(ph * 7) * 4 : Math.abs(Math.sin(ph * (run ? 11 : 6))) * (run ? 5 : 2)) + Math.sin(al * Math.PI) * 14;  // 한 장짜리 그림: 들썩임 + 덤벼들기
  shadow(x, y + 1, e.fly ? 7 : 10);
  if (!m3) cel('m_' + e.k, 0, x + dx / d * lunge, y + 7 - hop + dy / d * lunge, {ay:1, flip:dx > 0, rot:Math.sin(ph * (run ? 11 : 6)) * (run ? .09 : .05) + Math.sign(dx) * lunge * .015 + (e.kx || 0) * hq * .4, sy:1 + .05 * Math.sin(ph * (run ? 22 : 12)) - hq * .22, sx:1 + hq * .2, w:hurt});
  if (now - (e.agAt || -999) < 550) { const Y = y - 46 - hop * .5; g.fillStyle = '#2a0c10'; g.fillRect(x - 3, Y - 1, 6, 14); g.fillStyle = '#ff5a40'; g.fillRect(x - 2, Y, 4, 7); g.fillRect(x - 2, Y + 9, 4, 3); }  // 느낌표
  if (e.hp < e.mh) bar(x - 9, y - 30 - (e.fly ? 6 : 0), 18, 2, e.hp / e.mh, '#f44');
}
const star = (x, y, R, a, k = 1) => {  // 가시 돋친 별 섬광
  for (const [c, m] of [['#3a7cff', 1], ['#8fe0ff', .78], ['#ffffff', .5]]) {
    g.fillStyle = c; g.beginPath();
    for (let i = 0; i < 16; i++) { const q = a + i * Math.PI / 8, l = R * m * (i % 2 ? .3 : i % 4 ? .62 : 1) * k; g.lineTo(x + Math.cos(q) * l, y + Math.sin(q) * l); }
    g.fill();
  }
};
function rays(x, y, r, c, a, n, rot) {  // 사방으로 뻗는 빛살
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = clamp(a, 0, 1); g.fillStyle = c;
  for (let i = 0; i < n; i++) { const q = rot + i * 6.283 / n, l = r * (i % 2 ? .65 : 1); g.beginPath(); g.moveTo(x + Math.cos(q) * l, y + Math.sin(q) * l); g.lineTo(x + Math.cos(q + 1.57) * r * .06, y + Math.sin(q + 1.57) * r * .06); g.lineTo(x - Math.cos(q + 1.57) * r * .06, y - Math.sin(q + 1.57) * r * .06); g.fill(); }
  g.restore();
}
function drawCircle(f, cx, cy) {  // 시전 마법진: 바닥에 눕힌 육각별
  const p = 1 - f.t / f.max, R = f.r * Math.min(1, p * 5), a = Math.min(1, f.t / f.max * 2.5), q0 = p * 2.5;
  glow(f.x - cx, f.y - cy + 3, R * 1.3, f.c, a * .7, .5);
  g.save(); g.translate(f.x - cx, f.y - cy + 3); g.scale(1, .5); g.globalAlpha = a;
  for (const [c, w] of [[f.c, 3], ['#ffffff', 1]]) {
    g.strokeStyle = c; g.lineWidth = w; circ(0, 0, R); g.stroke(); circ(0, 0, R * .8); g.stroke();
    for (const o of [0, Math.PI]) { g.beginPath(); for (let i = 0; i < 4; i++) g.lineTo(Math.cos(q0 + o + i * 2.094) * R * .8, Math.sin(q0 + o + i * 2.094) * R * .8); g.stroke(); }
  }
  g.restore();
}
// 구운 이펙트(js/fxpng.js) 재생. o: s 배율, t 길이(초), c 물들일 색 (hue면 원래 색을 버리고 완전히 바꿈), a 진하기, at 따라다닐 대상, lp 반복 주기(초), rot 돌릴 각도
const FXIMG = FXPNG.map(s => Object.assign(new Image(), {src:s}));
const pix = (n, x, y, o) => FX.length < 220 && FX.push({k:'px', n, x, y, s:1, a:1, max:o.t, ...o});
const PIX = {  // 효과가 생기면 play.js가 한 번 불러 어울리는 그림을 얹음 (기존 효과보다 오래 남는 연기·불티까지)
  boom:f => pix('boom', f.x, f.y + 2, {s:clamp(f.r / 60, .32, 1), t:.85, a:.9}),
  spark:f => f.crit ? pix('crit', f.x, f.y + 14, {s:.6, t:.42, c:f.c, hue:1}) : pix('spark', f.x, f.y + 12, {s:.62, t:.26}),
  pillar:f => f.c !== '#c0ecff' && pix('smite', f.x, f.y + 3, {s:.5, t:.7, c:f.c}),
  bolt:f => pix('zap', f.x2, f.y2 - 4, {s:.55, t:.34}),
  poof:f => pix('poof', f.x, f.y + 4, {s:.42, t:.5}),
};
const FXTINT = new Map();
function drawPix(f, cx, cy) {
  if (f.at) { f.x = f.at.x; f.y = f.at.y + (f.dy ?? 3); }
  const [Y, w, h, n, ox, oy, per, no] = FXAT[f.n], p = 1 - f.t / f.max, i = f.lp ? ((f.max - f.t) / f.lp % 1) * n | 0 : Math.min(n - 1, p * n | 0); let im = FXIMG[no], top = Y;
  if (f.c) {
    const H = Math.ceil(2 * n / per) * h; im = FXTINT.get(f.n + f.c); top = 0;
    if (!im) { im = document.createElement('canvas'); im.width = per * w; im.height = H; const q = im.getContext('2d'), put = () => q.drawImage(FXIMG[no], 0, Y, per * w, H, 0, 0, per * w, H); put(); q.globalCompositeOperation = f.hue ? 'color' : 'multiply'; q.fillStyle = f.c; q.fillRect(0, 0, per * w, H); q.globalCompositeOperation = 'lighter'; q.globalAlpha = f.hue ? 0 : .12; put(); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; put(); FXTINT.set(f.n + f.c, im); }
  }
  g.save(); g.translate(f.x - cx, f.y - cy); if (f.rot != null) g.rotate(Math.atan2(Math.sin(f.rot) * (W3.on ? Math.sin(PITCH) : 1), Math.cos(f.rot))); else f.flip ??= rnd(2); g.scale((f.flip ? -1 : 1) * f.s, f.s); g.globalAlpha = f.a * (f.lp ? Math.min(1, f.t * 4, (f.max - f.t) * 6) : Math.min(1, (1 - p) * 4));
  for (const j of [i, i + n]) { if (j >= n) g.globalCompositeOperation = 'lighter'; g.drawImage(im, j % per * w, top + (j / per | 0) * h, w, h, -ox, -oy, w, h); }
  g.restore();
}
function drawFx(f, cx, cy) {
  if (f.k === 'px') return drawPix(f, cx, cy);
  const x = f.x - cx, y = f.y - cy, p = 1 - f.t / f.max, q = 1 - p, now = performance.now();
  if (SPRITE_FX[f.k]) return;
  if (f.k === 'dust') { const c = THC[MAPS[P.map].th]; g.globalAlpha = q * .55; for (const [o, r] of [[0, 3], [3, 2]]) disc(g, Math.round(x + f.vx * p + o), Math.round(y - p * 5 - o), Math.round(r * (.6 + p)), shade(c.p, 1.15)); g.globalAlpha = 1; return; }
  if (f.k === 'warn') {  // 보스 공격 예고: 붉은 원 + 어떤 효과 위에서도 보이는 굵은 테두리 + 차오르는 안쪽 원
    g.globalAlpha = (now / 80 | 0) % 2 ? .5 : .36; g.fillStyle = '#ff1818'; circ(x, y, f.r); g.fill();
    g.globalAlpha = 1; for (const [c, w] of [['#2a0008', 4], ['#ff5040', 2]]) { g.strokeStyle = c; g.lineWidth = w; circ(x, y, f.r); g.stroke(); }
    g.strokeStyle = '#fff0d0'; g.lineWidth = 1.5; circ(x, y, Math.max(1, f.r * p)); g.stroke(); return;
  }
  const fr = k => p * AT[k][4];
  if (f.k === 'bit') { const e = f.max - f.t; glow(x + f.vx * e, y + f.vy * e + (f.gy || 0) * e * e, f.r * (.4 + q), f.c, q * 1.4); }  // 불티
  if (f.k === 'slash') {  // 초승달 검기 (원본은 아래쪽을 향함)
    const a = Math.atan2(f.fy, f.fx), c = f.c || '#50a0ff';
    if (f.arc < -.5) {
      cel('f_circ', fr('f_circ'), x, y, {c, s:f.r / 20, rot:p * 5}); glow(x, y, f.r * 1.3, c, q * .7);
      for (const o of [0, 3.14]) for (let i = 0; i < 3; i++) crescent(x, y, a + o + p * 6.3 - i * .35, f.r * (1.05 - i * .06), f.r * .3, c, q * (1 - i * .3) + .1);
    } else {
      cel('f_slash', 1 + p * 4.9, x + Math.cos(a) * f.r * .45, y + Math.sin(a) * f.r * .45, {c, s:f.r / 24, rot:a - Math.PI / 2, flip:f.x & 1});
      for (let i = 0; i < 3; i++) crescent(x, y, a - .5 + p - i * .22, f.r * (1.08 - i * .08), f.r * .34, c, 1.1 * q * (1 - i * .3) + .1);
    }
  }
  if (f.k === 'spark') glow(x, y, f.crit ? 34 : 18, f.crit ? f.c || '#ffa030' : '#3080ff', q);
  if (f.k === 'wave') {  // 땅이 갈라지며 솟는 바위 + 틈새의 불빛
    const a = Math.atan2(f.fy, f.fx);
    for (let i = 1; i < (f.n || 5); i++) if (p * 5 > i - 1) for (const o of i > 1 ? [-.45, 0, .45] : [0]) { const X = x + Math.cos(a + o) * i * 14, Y = y + 6 + Math.sin(a + o) * i * 14; glow(X, Y - 4, 16, '#ff7010', q, .7); cel('f_spike', 1 + clamp(p * 9 - i, 0, 8), X, Y, {s:.75 + i * .08, ay:1}); }
  }
  if (f.k === 'trail') {  // 지나간 자리의 빛줄기 + 잔상
    const X = f.x2 - cx, Y = f.y2 - cy; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = q; g.lineCap = 'round';
    for (const [c, w] of [['#5a20d0', 12], ['#a060ff', 6], ['#ffffff', 2]]) { g.strokeStyle = c; g.lineWidth = w * q + .5; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); }
    g.restore(); g.globalAlpha = q * .55; for (const k of [.1, .5, .9]) drawHero(x + (X - x) * k, y + (Y - y) * k + (f.up || 0), {...heroLook(), fx:X - x, fy:Y - y, swing:1, p:.7, mo:'베기'}); g.globalAlpha = 1; glow(X, Y, 16, '#a060ff', q);
  }
  if (f.k === 'meteor') {
    glow(x, y, f.r * 1.2, '#ff4010', p * .8, .6); g.strokeStyle = '#ff8040'; circ(x, y, f.r); g.stroke(); circ(x, y, f.r * q); g.stroke();
    for (let i = 5; i >= 0; i--) { const u = Math.max(0, q + i * .05); glow(x + 44 * u, y - 130 * u, 20 - i * 2.4, i ? '#ff5010' : '#ffc040', 1 - i * .15); }
    cel('f_fire', now / 60 % 4, x + 44 * q, y - 130 * q, {s:2.6, rot:1.9});
  }
  if (f.k === 'boom') {  // 섬광 → 불덩이 → 충격파
    glow(x, y, f.r * (1.2 + p), '#ff6a18', q * 1.2); if (p < .35) { glow(x, y, f.r * 1.5, '#fff0c0', 1 - p * 2.8); rays(x, y, f.r * 2, '#ffd070', 1 - p * 2.8, 12, f.x % 3); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = q; g.strokeStyle = '#ffb060'; g.lineWidth = 4 * q; g.beginPath(); g.ellipse(x, y, f.r * (.5 + p), f.r * (.35 + p * .7), 0, 0, 7); g.stroke(); g.restore();
  }
  if (f.k === 'ring') { glow(x, y, f.r * p * 1.2, f.c, q * .6); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = q; for (const [c, w, k] of [[f.c, 7 * q, 1], ['#ffffff', 2 * q, 1], [f.c, 2, .8]]) { g.strokeStyle = c; g.lineWidth = w + .5; circ(x, y, f.r * p * k); g.stroke(); } g.restore(); }
  if (f.k === 'pillar') {
    if (f.c === '#c0ecff') { glow(x, y - 6, 18, '#60b0ff', q); cel('f_ice', 1 + p * 7.9, x, y + 4, {ay:1, s:1.3}); }  // 눈보라: 얼음 기둥
    else {  // 하늘에서 내리꽂히는 빛기둥
      const w = 15 * q + 1; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, q * 1.5);
      for (const [c, k] of [[f.c + '50', 1.5], [f.c + '90', .9], ['#ffffff', .35]]) { g.fillStyle = c; g.fillRect(x - w * k, y - WH, w * k * 2, WH + 2); g.beginPath(); g.ellipse(x, y + 2, w * k * 1.6, w * k * .6, 0, 0, 7); g.fill(); }
      g.restore(); glow(x, y, 30, f.c, q);
      if (f.drop) { const h = Math.max(0, 1 - p * 2.5) * 100; f.drop === 'sword' ? cel('sword', 4, x, y - 14 - h, {s:1.5, rot:Math.PI * .75}) : cel('f_arrow', 0, x, y - 6 - h, {s:1.6, rot:Math.PI / 2}); }
    }
  }
  if (f.k === 'bolt') {  // 지지직거리는 번개 두 가닥
    const X = f.x2 - cx, Y = f.y2 - cy; glow(X, Y, 26, '#4090ff', q * 1.3); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, q * 2);
    for (const j of [7, 14]) { const P2 = Array.from({length:7}, (_, i) => i % 6 ? [x + (X - x) * i / 6 + rnd(j) - j / 2, y + (Y - y) * i / 6 + rnd(j) - j / 2] : i ? [X, Y] : [x, y]);
      for (const [c, w] of j < 9 ? [['#3070ff', 7], [f.c, 3], ['#ffffff', 1.2]] : [['#5080ff', 1.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); P2.forEach(v => g.lineTo(...v)); g.stroke(); } }
    g.restore();
  }
  if (f.k === 'trap') { glow(x, y, 12, '#ff5030', .35 + .2 * Math.sin(now / 150), .6); g.globalAlpha = 1; g.fillStyle = '#1a1222'; g.fillRect(x - 5, y - 1, 10, 4); for (let k = 0; k < 4; k++) { g.fillStyle = '#c8ccd8'; g.fillRect(x - 4 + k * 2.5, y - 3 + (k % 2), 1, 4); } }
  g.globalAlpha = 1; g.lineWidth = 1;
}
function drawShot(s, cx, cy) {
  const x = s.x - cx, y = s.y - cy, rot = Math.atan2(s.vy, s.vx), t = performance.now() / 70 % 4, ux = Math.cos(rot), uy = Math.sin(rot);
  for (let i = 1; i < 5; i++) glow(x - ux * i * 5, y - uy * i * 5, 7 - i, s.col, .8 - i * .17);
  if (s.dg != null) { glow(x, y, 11, s.col, .9); return blit(DIG[s.dg], {a:'#ffffff', b:shade(s.col, 1.5), c:s.col}, x - 2.5, y - 3.5); }  // 오일러의 숫자탄
  if (s.fl) { glow(x, y, 9, s.col, .7); return flaskAt(x, y, t * 1.57, s.col, s.boom ? 1.2 : .85); }
  if (s.arrow) { const ice = s.col === '#a0e8ff'; return cel(ice ? 'f_isp' : P.cls === 1 ? 'f_kunai' : 'f_arrow', ice ? t : 0, x, y, {rot, s:ice ? 1.4 : 1}); }
  if (s.mine) return cel(s.boom ? 'f_fire' : 'f_orb', t, x, y, {rot:rot - (s.boom ? 0 : Math.PI / 2), s:s.big ? 1.6 : 1});
  glow(x, y, 12, s.col, .8); const X = Math.round(x), Y = Math.round(y); disc(g, X, Y, 7, '#1a0410'); disc(g, X, Y, 5, s.col); disc(g, X, Y, 2 + (t & 1), '#ffffff');  // 보스 탄: 색으로 구분
}
const icon = (n, x, y, c = g) => c.drawImage(ART, AT.icon[0] + n * 24, AT.icon[1], 24, 24, x, y, 24, 24);
const keyTx = (k, x, y) => { const n = keyName(String(k)); tx(n, x, y, '#ffe080', /[가-힣↑-↓]/.test(n) ? 8 : 7, 'center'); };
function drawHud(S, now) {
  const m = MAPS[P.map], SK = P.sl.map(i => mySkills()[i]);
  // 하단 HUD (엑시온 배치): 원형 초상화 · HP/MP 알약 라벨 바 · 맨 아래 Lv/EXP 줄 · 오른쪽 아래 스킬 슬롯
  const fbar = (x, y, w, h, f, c) => {
    rbox(x - .8, y - .8, w + 1.6, h + 1.6, h, '#0a1222'); rbox(x, y, w, h, h, '#2a3442'); const fw = w * clamp(f, 0, 1); if (fw > .5) rbox(x, y, fw, h, h, vgrad(y, h, shade(c, 1.4), shade(c, .85)));
  };
  const pill = (x, y, s, c) => {
    rbox(x, y + .3, 14, 8.4, 4.2, c, '#0a1222', .8); tx(s, x + 7, y + 7.2, '#ffffff', 7, 'center');
  };
  g.save(); g.translate(TOUCH === 2 ? VW - 150 >> 1 : 0, VH - 160);  // 폰 가로는 양쪽 버튼 사이
  rbox(24, 151, 109, 8.5, 4, '#0b1a2ecc');
  tx(`Lv.${P.lv}`, 30, 158, '#ffe080', 7); fbar(56, 154, 72, 2, P.xp / need(), '#f0c030');
  pill(28, 133, 'HP', '#c83838'); fbar(44, 135, 62, 5, P.hp / S.mhp, '#e03838'); tx(`${P.hp | 0}/${S.mhp}`, 109, 141, '#fff', 7);
  pill(28, 142, 'MP', '#2f6fc8'); fbar(44, 144, 62, 5, P.mp / S.mmp, now - (st.noMp || -999) < 500 && (now / 80 | 0) % 2 ? '#ff5050' : '#3a8ff0'); tx(`${P.mp | 0}/${S.mmp}`, 109, 150, '#9cf', 7);
  for (const [r, c] of [[13, '#0a1222'], [12, '#9fdcff'], [10.8, '#1d4a7a']]) { circ(14, 145, r); g.fillStyle = c; g.fill(); }
  headAt(heroKey(P), 6, 138, 1);
  g.restore();
  const x4 = (P.sl.length - 3) * 28; if (!TOUCH) { const x = VW - 100 - x4; rbox(x - 11, VH - 37, 20, 22, 5, st.rollCd > 0 ? '#3a4658' : '#2f8f6a', '#0a1222', 1.4); const h = 22 * (1 - st.rollCd / ROLL.cd); if (st.rollCd > 0) rbox(x - 11, VH - 15 - h, 20, h, 5, '#7fe0b0'); tx('회피', x - 1, VH - 22, '#fff', 8, 'center'); keyTx('E', x - 1, VH - 3); if (mode === 'play') mbtn('메뉴', 1, VH - 44, 27, () => press('M'), '#123a5c'); if (mode === 'play') fullBtn(30, VH - 44); }
  if (!TOUCH) SK.forEach((sk, i) => {  // 장착한 스킬 (폰은 터치 버튼이 대신함)
    const x = VW - 84 - x4 + i * 28, y = VH - 38, ok = P.sk[P.sl[i]] > 0;
    const ev = evolved(P.sl[i]); if (ev) glow(x + 12, y + 12, 22, '#ffd050', .5 + .2 * Math.sin(now / 200)); g.save(); g.beginPath(); g.roundRect(x, y, 24, 24, 5); g.clip();
    icon(icoOf(P.sl[i]), x, y); if (!ok) { g.fillStyle = '#000000b0'; g.fillRect(x, y, 24, 24); }
    if (st.scd[P.sl[i]] > 0) { g.fillStyle = '#000000b0'; g.fillRect(x, y, 24, Math.round(24 * st.scd[P.sl[i]] / sk.cd)); }
    else if (ok && P.mp < mpCost(P.sl[i])) { g.fillStyle = '#10309fa0'; g.fillRect(x, y, 24, 24); tx('MP', x + 12, y + 16, '#9cf', 9, 'center'); }
    g.restore(); rbox(x, y, 24, 24, 5, null, '#0a1222', 3); rbox(x, y, 24, 24, 5, null, ev ? '#ffe070' : ok ? '#9fdcff' : '#456', 1.4);
    keyTx(i + 1, x + 12, y + 35);
  });

  if (TOUCH === 2) { g.save(); g.translate(Math.round(62), 0); }
  const nw = Math.max(64, m.name.length * 9 + 12); rbox(-8, 1, nw + 8, 14.5, 6, '#0b1a2ed0', '#7fd4ff90');
  tx(m.name, 5, 12, '#fff', 9); tx(`${P.gold} 골드`, nw + 5, 12, '#ffe066', 8);
  const q = QUESTS[P.q]; if (q && P.qa && !st.mini) { const ok = prog() >= q.need; tx(ok ? `${q.n} 완료! 보고하고 보상 받기` : `${q.n} ${prog()}/${q.need}`, 4, 26, ok ? '#9f9' : '#ff8', 8); }
  if (st.hb && !st.mini && !st.toast) tx(huntS(), 4, 36, '#ffb060', 8);
  if (TOUCH === 2) g.restore();
  // 오른쪽 위 TARGET 창: 마지막으로 때린 적, 없으면 가까운 보스
  const b = En.find(e => e.boss);
  const tg = st.tgt && st.tgt.hp > 0 && now < st.tgtT ? st.tgt : b && hyp(b.x - P.x, b.y - P.y) < 140 ? b : null;
  g.save(); g.translate(VW - 240, TOUCH === 2 ? 24 : 0);  // 폰 가로는 메뉴 버튼 아래
  if (tg) {
    rbox(151, 1, 87.5, 26, 5, '#0d2440e8', '#7fd4ff90');
    tx('TARGET', 156, 9, '#8df', 7); tx(tg.boss ? 'BOSS' : `LV ${tg.L}`, 235, 9, '#fd4', 7, 'right');
    tx(tg.n, 195, 19, '#fff', tg.n.length > 8 ? 7 : 9, 'center'); fbar(156, 22, 79, 2, tg.hp / tg.mh, '#e03838');
  }
  if (st.hits >= 2) tx(`${st.hits} HIT!`, 234, 50, '#fd4', 12, 'right');
  g.restore();
  if (st.toast && mode !== 'net') tx(st.toast.s, VW / 2, 42, '#fff', 9, 'center');
  if (st.mini && mode !== 'fly') {
    const sc = Math.min(80 / m.w, 56 / m.h);
    g.fillStyle = '#000a'; g.fillRect(3, 12, m.w * sc + 2, m.h * sc + 2);
    if (!m.mini) {  // 타일당 1px로 한 번만 그려 두고 확대·축소
      m.mini = document.createElement('canvas'); m.mini.width = m.w; m.mini.height = m.h; const c = m.mini.getContext('2d');
      m.m.forEach((r, j) => [...r].forEach((t, i) => { c.fillStyle = {h:'#b5402f', o:'#b5402f', '<':'#ff0', '>':'#ff0'}[t] || THC[m.th][{T:'G', '~':'w', '#':'r', '=':'p', n:'P'}[t] || 'g']; c.fillRect(i, j, 1, 1); }));
    }
    g.drawImage(m.mini, 4, 13, m.w * sc, m.h * sc);
    for (const n of npcs()) { g.fillStyle = '#ff0'; g.fillRect(4 + n.x / TS * sc - 1, 13 + n.y / TS * sc - 1, 2, 2); }
    if (b) { g.fillStyle = '#f0f'; g.fillRect(4 + b.x / TS * sc - 1, 13 + b.y / TS * sc - 1, 3, 3); }
    if ((now / 250 | 0) % 2) { g.fillStyle = '#f22'; g.fillRect(4 + P.x / TS * sc - 1, 13 + P.y / TS * sc - 1, 3, 3); }
  }
}
function drawMenu(S) {
  frame(VW - 240 >> 1, VH - 160 >> 1);
  panel(8, 6, 224, 148);
  TABS.forEach((t, i) => { rbox(10 + i * 41, 8, 39, 13, 4, i === st.tab ? '#2f7cc0' : '#123a5c'); tx(t, 29 + i * 41, 18, i === st.tab ? '#fff' : '#8ab', 9, 'center'); hot(t, 10 + i * 41, 6, 41, 16, () => { st.tab = i; st.cur = 0; st.eng = null; st.toast = st.bind = null; sfx('sel'); }); });
  mbtn('X', 216, 8, 14, () => press('M'), '#7a3030', 13);
  if (st.tab === 2) return drawTree();
  tx(['Lv' + P.lv + '   남은 포인트: ' + P.pts, S.cnt.map((c, i) => c > 1 ? `${SETS[i].n} ${c}/6` : '').filter(x => x).join(' · ') || '세트 없음', st.eng ? `${SLOTN[st.eng]} 각인 · 하나만` : '', '퀘스트', TOUCH ? '설정' : '조작 키'][st.tab], 14, 32, '#8df', 8);
  const R = rows(), top = st.top = clamp(clamp(st.top || 0, st.cur - 7, st.cur), 0, Math.max(0, R.length - 8));
  R.slice(top, top + 8).forEach((r, j) => {
    const i = top + j, y = 46 + j * 11;
    if (i === st.cur) { rbox(12, y - 9, 216, 11.5, 4, '#3a8ad088'); }
    tx(r.s, 16, y, r.c || '#fff', 9); if (r.v) tx(r.v, 150, y, '#ffe080', 9, 'center'); if (r.e) tx(r.e, 226, y, '#ffb0ff', 8, 'right');
    hot('row' + i, 12, y - 9, 216, 11, () => { st.cur = i; st.toast = st.bind = null; st.tab === 4 || r.go ? press('A') : sfx('sel'); });
    if (r.plus) mbtn('+', 100, y - 9, 15, () => { st.cur = i; press('A'); }, undefined, 11);
  });
  if (st.tab === 0) [['ATK', S.atk], ['스킬', Math.round(S.pow)], ['DEF', S.def], ['HP', `${P.hp | 0}/${S.mhp}`], ['MP', `${P.mp | 0}/${S.mmp}`], ['SPD', S.spd], ['치명', `${Math.round(S.crit * 100)}%${S.over >= .005 ? `·피해+${Math.round(S.over * 100)}%` : ''}${S.cdr < 1 ? ` 쿨-${Math.round(100 - S.cdr * 100)}%` : ''}`], ['EXP', `${P.xp}/${need()}`]]
    .forEach(([a, b], i) => tx(`${a}  ${b}`, 140, 46 + i * 11, '#bdf', a === '치명' && S.over ? 8 : 9));
  if (top > 0) mbtn('▲', 217, 36, 12, () => wheelMenu(-1)); if (top < R.length - 8) mbtn('▼', 217, 117, 12, () => wheelMenu(1));
  const r = R[st.cur];
  rbox(12, 131, 216, 21, 4, '#0006');
  tx(st.toast ? st.toast.s : r ? r.d || (r.it ? itemD(r.it) + (upShard(r.it) && r.it.up < maxUp() ? ` · 강화 ${upCost(r.it)}골드` : '') : '') : '', 16, 139, st.toast ? '#9f9' : '#ff8', 8);
  const it = st.tab === 1 && r && r.it;
  if (st.tab === 1) tx((P.rune || st.eng ? `각인석 ${P.rune} · ` : '') + (P.bossDead ? `파편 ${P.shard} · ` : '') + `${P.gold} 골드`, 226, 32, '#ffe066', 8, 'right');
  const K = s => TOUCH ? '' : ' ' + s;
  if (st.tab === 1 && r && r.slot) mbtn('각인' + K('Q'), 149, 141, 78, () => press('Q'), '#7a3a8a');
  if (it) { mbtn((r.slot ? '해제' : '장착') + K('J'), 13, 141, 36, () => press('A')); mbtn(it.up < maxUp() ? upShard(it) ? `강화${K('K')} (파편 ${upShard(it)})` : `강화${K('K')} ${upCost(it)} (${RATE[it.up] * 100 | 0}%)` : '최대강화', 51, 141, 96, () => press('K'), '#2f7a50'); if (!r.slot) mbtn(`판매${K('Q')} ${price(it)}`, 149, 141, 78, () => press('Q'), '#8a5a20'); }
  else if (r && r.eng) mbtn(`새기기${K('J')} (각인석 ${r.eng})`, 13, 141, 110, () => press('A'), '#7a3a8a');
  else tx(st.tab === 0 ? '+ 를 누르면 포인트 투자' : st.tab === 4 ? st.bind ? '새 키나 마우스 버튼을 누르세요 (Esc: 취소)' : TOUCH ? '줄을 누르면 실행' : '줄을 누르고 새 키를 누르세요' : '', 16, 151, st.bind ? '#ffe080' : '#aaa', 8);
}
const LEAF = ['#d8502c', '#9458d8', '#3a88e0', '#4cae3c', '#2cb0a0', '#d89830', '#4870c8', '#74b030', '#b05030'], TW = 216, TH = 124, TV = 104;  // 직업별 잎 색, 나무 그림 크기, 보이는 높이
const LIMB = [[], [0], [0], [0], [18], [18], [0], [1], [2], [18], [18], [12], [18], [21], [11], [12], [24], [27], [0], [4], [5], [12], [12], [12], [15], [15], [15], [15]].map((l, i) => {  // 부모 칸에서 옆으로 뻗었다가 위로 휘는 가지: p(0~1) → 점
  if (!l.length) return null;
  const [x0, y0] = TPOS[l[0]], [x1, y1] = TPOS[i], bx = x0 + (x1 - x0) * .75, by = y0 + (y1 - y0) * .3;
  return p => [(1 - p) ** 2 * x0 + 2 * p * (1 - p) * bx + p * p * x1 + Math.sin(p * 8 + i) * 2 * Math.sin(p * 3.14), (1 - p) ** 2 * y0 + 2 * p * (1 - p) * by + p * p * y1];
});
let treeC = null, treeK = '';
function treeImg() {  // 찍은 만큼 가지에 물이 오르고 잎이 무성해지는 나무. 스킬을 찍을 때만 다시 그림
  const key = P.cls + ':' + P.sk, up = treeUp(); if (treeK === key) return treeC;
  treeK = key; treeC = treeC || document.createElement('canvas'); treeC.width = TW; treeC.height = TH + up;
  const c = treeC.getContext('2d'); c.translate(0, up); const wood = [], leaf = [], D = (x, y, r, col) => disc(c, Math.round(x), Math.round(y), r, col);
  const W0 = {18:9, 12:7, 15:5, 1:5, 2:5, 4:4, 5:4, 21:4, 11:4}, W1 = {18:7, 12:5, 15:4, 1:3, 2:3, 4:3, 5:3, 21:2, 11:2};
  const line = (f, a, b, on, n = 48) => { for (let k = 0; k <= n; k++) wood.push([...f(k / n), a + (b - a) * k / n, on]); };
  for (let k = 0; k <= 20; k++) wood.push([108 + Math.sin(k / 5), 114 - k * 2.6, 13 - k * .2, 1]);  // 밑동
  for (const [dx, s] of [[-42, .3], [-24, .1], [22, .15], [44, .35]]) line(p => [108 + dx * p, 102 + 14 * p + Math.sin(p * 3.1) * -6 * s], 6, 1, 1, 24);  // 뿌리
  LIMB.forEach((f, i) => {
    if (!f) return; const on = P.sk[i] > 0; line(f, W0[i] || 3, W1[i] || 1, on);
    for (let k = 0; k < 3; k++) {  // 잔가지
      const p = .42 + k * .2, [x, y] = f(p), [u, v] = f(p + .02), a = Math.atan2(v - y, u - x) + (k + i & 1 ? 1 : -1) * (.7 + hs(i, k, 1) * .5), L = 11 + hs(i, k, 2) * 9;
      line(q => [x + Math.cos(a) * L * q, y + Math.sin(a) * L * q - q * q * 4], 2, 0, on, 14);
      if (on) leaf.push([x + Math.cos(a) * L, y + Math.sin(a) * L - 4, 4 + hs(i, k, 3) * 3 | 0]);
    }
  });
  P.sk.forEach((v, i) => {  // 찍은 칸 둘레의 잎 뭉치: 레벨이 높을수록 무성
    if (!v || !i) return; const [x, y] = TPOS[i], n = 5 + Math.round(v / skMax(i) * 13), R = isAct(i) ? 19 : 14;
    for (let k = 0; k < n; k++) { const a = k * 2.4 + i, r = R * (.75 + hs(i, k, 4) * .55); leaf.push([x + Math.cos(a) * r, y + Math.sin(a) * r * .9, 4 + hs(i, k, 5) * 4 | 0]); }
  });
  c.fillStyle = '#1c2a1c'; c.fillRect(0, 116, TW, 8); for (let x = 0; x < TW; x += 3) { c.fillStyle = x % 2 ? '#35552c' : '#28431f'; c.fillRect(x, 115 - hs(x, 1, 1) * 4 | 0, 2, 9); }
  for (const [x, y, r] of wood) D(x, y, Math.round(r) + 1, '#140e14');
  for (const [x, y, r, on] of wood) D(x, y, Math.round(r), on ? '#7a4a2a' : '#454254');
  for (const [x, y, r, on] of wood) if (r > 1) { D(x - r * .35, y - r * .2, Math.round(r * .4), on ? '#a86e3c' : '#5c586c'); if ((x * 3 + y * 5 | 0) % 7 < 1) D(x + r * .4, y, Math.max(0, Math.round(r * .2)), on ? '#54301c' : '#322f3e'); }
  const col = LEAF[P.cls];
  for (const [x, y, r] of leaf) D(x, y, r + 1, shade(col, .28));
  for (const [x, y, r] of leaf) D(x, y, r, shade(col, .5));
  for (const [x, y, r] of leaf) D(x - 1, y - 2, r - 2, shade(col, .8));
  leaf.forEach(([x, y, r], i) => { for (let k = 0; k < r * 4; k++) {  // 공처럼 보이지 않게 잎사귀를 하나하나 흩뿌림: 위는 밝고 아래는 어둡게
    const a = hs(i, k, 6) * 6.28, d = r * Math.sqrt(hs(i, k, 7)) * 1.15, X = Math.cos(a) * d, Y = Math.sin(a) * d;
    c.fillStyle = shade(col, Y < -r * .3 ? 1.35 : Y < r * .35 ? 1 : .6); c.fillRect(Math.round(x + X), Math.round(y + Y), k & 1 ? 2 : 1, k & 1 ? 1 : 2);
  } });
  return treeC;
}
function drawTree() {
  const now = performance.now(), K = mySkills(), can = i => P.sp > 0 && P.sk[i] < skMax(i) && !skLock(i), Y0 = 22, up = treeUp(), H = TH + up;
  if (st.tcur !== st.cur || st.tyT == null) { st.tcur = st.cur; st.tyT = tierY(SKT[st.cur]); }  // 고른 칸을 따라 나무를 오르내림
  st.tyT = clamp(st.tyT, 0, H - TV); if (!(now - st.tseen < 300)) st.ty = 0; st.tseen = now; st.ty += (st.tyT - st.ty) * .1;  // 탭을 열면 꼭대기부터 훑어 내려옴
  const ty = Math.round(st.ty);
  g.save(); g.beginPath(); g.rect(12, Y0, TW, TV); g.clip(); g.fillStyle = '#0a1226'; g.fillRect(12, Y0, TW, TV);
  g.translate(12, Y0 - ty + up);
  for (let i = 0; i < 40; i++) { g.globalAlpha = .3 + .3 * Math.sin(now / 500 + i); g.fillStyle = '#9fc8ff'; g.fillRect(hs(i, 1, 1) * TW | 0, (hs(i, 2, 1) * H | 0) - up, 1, 1); } g.globalAlpha = 1;
  glow(108, 50 - 104 * SKT[st.cur], 130, LEAF[P.cls], .22 + .02 * P.sk.filter(v => v).length); g.drawImage(treeImg(), 0, -up);
  LIMB.forEach((f, i) => { if (f && P.sk[i]) glow(...f((now / 1600 + i * .3) % 1), 6, '#ffe890', .8); });  // 가지를 타고 오르는 기운
  K.forEach((k, i) => {
    const [x, y] = TPOS[i], lv = P.sk[i], M = skMax(i), s = P.sl.indexOf(i), open = can(i), fr = lv >= M ? '#ffe060' : lv ? '#e0a030' : open ? '#7fd4ff' : '#4a5468', big = isAct(i), sel = i === st.cur;
    if (open) glow(x, y, big ? 26 : 19, lv ? '#ffb030' : '#40a0ff', .45 + .3 * Math.sin(now / 200));
    if (isUlt(i) && lv) rays(x, y, 30, '#ffd860', .35, 12, now / 2500);
    if (big) { rbox(x - 14, y - 14, 28, 28, 6, '#0a1222', sel ? '#ffffff' : '#0a1222', 3); g.save(); g.beginPath(); g.roundRect(x - 12, y - 12, 24, 24, 5); g.clip(); icon(icoOf(i), x - 12, y - 12); g.restore(); rbox(x - 12.5, y - 12.5, 25, 25, 5, null, fr, 1.6); }
    else { circ(x, y, 11.5); g.fillStyle = '#0a1222'; g.fill(); g.strokeStyle = sel ? '#ffffff' : '#0a1222'; g.lineWidth = 3; g.stroke(); circ(x, y, 10.5); g.fillStyle = fr; g.fill(); g.lineWidth = 1; const sb = k.rb ? 0 : k.sb, n = sb != null ? icoOf(sb) : SKILLS.length * 6 + Object.keys(PASK).indexOf(k.pk); g.save(); circ(x, y, 9); g.clip(); g.drawImage(ART, AT.icon[0] + n * 24 + (sb != null ? 0 : 4), AT.icon[1] + (sb != null ? 0 : 4), sb != null ? 24 : 16, sb != null ? 24 : 16, x - 9, y - 9, 18, 18); g.restore(); if (sb != null) tx('▲', x + 8, y - 4, '#ffe060', 7, 'center'); }
    if (!lv) { const q = open ? '#0a183070' : '#0a1020c0'; rbox(x - (big ? 12 : 10), y - (big ? 12 : 10), big ? 24 : 20, big ? 24 : 20, big ? 5 : 10, q); }
    const t = lv || open ? `${lv}/${M}` : SKT[i] > P.jt ? `${SKT[i]}차` : SKT[i] ? '잠김' : `Lv${k.lv}`, ly = y + (big ? 16 : 13); rbox(x - 14, ly - 1, 28, 9.5, 4, '#0a1020c0');
    tx(t, x, ly + 7, lv >= M ? '#ffe060' : lv ? '#fff' : open ? '#7fd4ff' : '#8a94a8', 7, 'center');
    if (s >= 0 && lv) { circ(x + 12, y - 12, 5.5); g.fillStyle = '#d03838'; g.fill(); tx(s + 1, x + 12, y - 9.4, '#fff', 7, 'center'); }
    if (st.skT && st.skT.i === i) { const p = (now - st.skT.t) / 600; if (p < 1) { glow(x, y, 46 * p + 10, '#ffe080', 1 - p); rays(x, y, 38 * p + 8, '#fff0b0', 1 - p, 12, p); for (let j = 0; j < 8; j++) disc(g, Math.round(x + Math.cos(j * .8) * 50 * p), Math.round(y + Math.sin(j * .8) * 40 * p + 20 * p * p), 1, LEAF[P.cls]); } }
  });
  for (let i = 0; i < Math.min(10, P.sk.filter(v => v).length); i++) { const q = (now / 5000 + i * .37) % 1; g.fillStyle = i % 2 ? LEAF[P.cls] : shade(LEAF[P.cls], 1.4); g.globalAlpha = 1 - q * .5; g.fillRect(30 + i * 37 % 160 + Math.sin(q * 9 + i) * 8 | 0, (q * H | 0) - up, 2, 1); } g.globalAlpha = 1;  // 흩날리는 잎
  g.restore(); g.fillStyle = '#081020d0'; g.fillRect(12, Y0, TW, 14);
  TIERN.forEach((n, t) => { const on = SKT[st.cur] === t; mbtn(n, 13 + t * 30, 23, 29, () => tierGo(t), on ? '#c08020' : t > P.jt ? '#2a3442' : '#24527a', 12); }); tx(`남은 포인트 ${P.sp}`, 225, 33, P.sp ? '#ffe066' : '#9ab', 8, 'right');
  g.fillStyle = '#7fd4ff'; if (ty > 2) g.fillRect(117, Y0 + 9, 6, 1), g.fillRect(119, Y0 + 8, 2, 1); if (ty < H - TV - 2) g.fillRect(117, Y0 + TV - 2, 6, 1), g.fillRect(119, Y0 + TV - 1, 2, 1);
  const i = st.cur, k = K[i], no = skLock(i);
  mbtn('찍기', 14, 111, 28, () => press('A'), can(i) ? '#2f7a50' : '#3a4658'); mbtn('최대', 44, 111, 28, () => upMax(st.cur), can(i) ? '#2f7a50' : '#3a4658'); if (isAct(i) && P.sk[i]) for (let n = 1; n <= P.sl.length; n++) mbtn(`칸 ${n}`, 44 + n * 32, 111, 30, () => press(String(n)), P.sl[n - 1] === i ? '#c03030' : '#2b6ea8');
  rbox(12, 127, 216, 25, 4, '#0006');
  tx(`${evolved(i) ? '★ ' : ''}${skName(i)}  ${k.d}`, 16, 137, '#ff8', 8);
  if (isAct(i)) { const d = evoOf(i)[1], on = evolved(i); panel(8, 153, 224, 13); tx(on ? `★ 진화: ${d}` : `Lv10 ▸ ${d}`, 16, 163, on ? '#ffe070' : '#9ab', 8); }
  tx(st.toast ? st.toast.s : no ? `필요: ${no}` : (isUlt(i) ? '궁극기 · ' : '') + skDesc(i), 16, 149, st.toast ? '#9f9' : no ? '#f99' : '#cde', 8);
}
function wrap(s, w) {
  const out = []; let line = '';
  for (const ch of s) { if (ch === '\n') { out.push(line); line = ''; } else if (g.measureText(line + ch).width > w) { out.push(line); line = ch; } else line += ch; }
  return out.concat(line);
}
const FACE = {촌장:'folk_m', 장로:'healer_m', 여관주인:'folk_f', 이동술사:'healer_f', 안내인:'ranger_f', 전직관:'mage_m'};
function drawAim(now) {  // 조준 표시: 주인공 → 커서 점선, 커서 둘레의 빛나는 고리 (적 위에서는 빨강)
  const m = !TOUCH && ptr && mode === 'play' && !hotAt(...ptr) && mouseAim(); if (!m || !m.d) return;
  const [hx0, hy0] = S2(P.x, P.y, 8), k = WS / HS, X = hx0 * k, Y = hy0 * k, [x, y] = ptr, L = hyp(x - X, y - Y) || 1, c = m.e ? '#ff4040' : '#ffe040', R = (m.e ? 11 : 13) + Math.sin(now / 160) * 1.5;
  for (let r = 18; r < L - R - 3; r += 9) { const u = X + (x - X) / L * r, v = Y + (y - Y) / L * r; g.globalAlpha = .75; circ(u, v, 2); g.fillStyle = '#000'; g.fill(); circ(u, v, 1.3); g.fillStyle = c; g.fill(); }
  g.globalAlpha = 1; for (const [col, w] of [['#000000b0', 4], [c, 2]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x, y, R, 0, 6.283); g.stroke(); } g.lineWidth = 1;
}
function drawTalk(now) {
  hot('대화', 0, 0, VW, VH, () => press('A')); g.translate(VW - 240 >> 1, VH - 160);
  if (FACE[st.talk.n]) headAt('c_' + FACE[st.talk.n], 10, 47, 4);  // 대화창 위에 큰 얼굴
  panel(6, 104, 228, 50); panel(84, 95, 54, 13); tx(st.talk.n, 111, 105, '#ff8', 8, 'center');
  g.font = fontFor(9);
  const L = wrap(st.talk.s, 212); st.talk.more = L.length > st.talk.p + 3;  // 3줄이 넘으면 눌러서 다음 장
  L.slice(st.talk.p, st.talk.p + 3).forEach((l, i) => tx(l, 13, 118 + i * 12, '#fff', 9));
  if ((now / 300 | 0) % 2) tx('▼', 226, 151, '#8df', 7);
}
function drawTitle(now) {
  const m = MAPS.village;
  g.drawImage(mapImg(m), -Math.round((now / 40) % Math.max(1, m.w * TS - VW)), 0);
  g.fillStyle = '#081424c0'; g.fillRect(0, 0, VW, VH);
  const dm = shot3(MOB3.demon, {live:1, now, a:.2, pitch:-.05, h:1.7}); if (dm) snap3(dm, VW / 2 - VH * .72, VH * -.2, VH * 1.44); else cel('b_demon', 0, VW / 2, VH / 2 + 100 + Math.sin(now / 600) * 4, {s:VH / 125, ay:1}); g.fillStyle = '#08142490'; g.fillRect(0, 0, VW, VH);  // 뒤에 도사린 마왕
  tx('모델: Kay Lousberg · Quaternius 외 (CREDITS.txt)', VW / 2, VH - 5, '#789', 8, 'center');
  if (!TOUCH) { tx(`이동 WASD · 공격 왼쪽 클릭 · 구르기 ${keyName('E')} · 스킬 ${['1', '2', '3'].map(keyName).join(' ')} · 메뉴 Enter`, VW / 2, VH - 17, '#9ab', 8, 'center'); fullBtn(VW - 47, 3); }
  g.translate(VW - 240 >> 1, VH - 160 >> 1);
  tx('RUNE BLADE', 120, 34, '#7fd4ff', 28, 'center'); tx(invite ? `방 ${invite}에 초대받음: 캐릭터를 고르세요` : '피처폰 감성 액션 RPG', 120, 48, invite ? '#80e0c0' : '#fff', 9, 'center');
  hx = VW - 240 >> 1; hy = VH - 160 >> 1;
  const list = st.pick ? CLS.map(c => c.n) : SAVES.map((d, i) => `${i + 1}. ` + (d ? `${jobN(d)} Lv${d.lv}` : '새 캐릭터')), sel = st.pick ? null : SAVES[st.tc];
  const lh = list.length > 8 ? 10.5 : list.length > 7 ? 12 : 13; list.forEach((o, i) => { tx((st.tc === i ? '▶ ' : '   ') + o, 24, 71 + i * lh, st.tc === i ? '#ff8' : '#aaa', 10); hot('title' + i, 18, 61 + i * lh, 96, lh, () => { st.tc = i; st.del = null; sfx('sel'); }); });
  if (st.pick) {
    const c = CLS[st.tc];
    drawHero(170, 104, {k:heroKey({cls:st.tc, hair:HAIR[st.hc]}), fy:1, walk:1, w:HELD[st.tc], wc:'#ccccdd', wt:3, big:!st.tc, wood:'#a87038', s:3, live:1});
    tx(c.d, 170, 128, '#ccc', 8, 'center'); tx(`${HAIR[st.hc]}자 캐릭터`, 170, 141, '#8df', 8, 'center'); mbtn('◀', 124, 132, 13, () => press('L')); mbtn('▶', 203, 132, 13, () => press('R'));
  } else if (sel) { drawHero(170, 104, {k:heroKey(sel), fy:1, walk:1, s:3, live:1}); tx(`Lv${sel.lv} ${jobN(sel)}`, 170, 128, '#fff', 10, 'center'); tx(MAPS[sel.map]?.name || '', 170, 141, '#8df', 8, 'center'); }
  else tx('비어 있는 칸', 170, 104, '#9ab', 10, 'center');
  mbtn(st.pick ? '시작' : sel ? '이어하기' : '만들기', sel || st.pick && SAVES.some(d => d) ? 122 : 146, 146, 48, () => press('A'), '#2f7a50', 13);
  if (sel) { const sure = st.del === st.tc; mbtn(sure ? '정말 삭제?' : '삭제', 172, 146, 48, () => press('Q'), sure ? '#c02020' : '#5a3030', 13); }
  if (st.pick) { const J = JOBS[st.tc]; mbtn('체험 Lv40', J ? 116 : 140, 53, J ? 52 : 60, () => press('T'), '#8a5a20', 13); if (J) mbtn('전직 체험', 172, 53, 52, () => press('Y'), '#5a3a9a', 13); }
  if (st.pick && SAVES.some(d => d)) mbtn('뒤로', 172, 146, 48, () => press('Q'), '#3a4658', 13);
  tx(st.pick ? '새 캐릭터' : '저장 칸', 24, 58, '#8df', 8);
}
function drawTx(t, cx, cy) {
  if (typeof t.s !== 'number') return tx(t.s, t.x - cx, t.y - cy, t.c, t.sz, 'center');
  const k = t.sz >= 12 ? 2 : 1, s = String(t.s), pop = t.t > .6 ? (t.t - .6) * 40 : 0;  // 처음에 툭 튀어 오름
  s.split('').forEach((d, i) => blit(DIG[d], t.c === '#f44' ? DHURT : DPAL, t.x - cx - s.length * 3 * k + i * 6 * k, t.y - cy - 7 * k - pop, false, k));
}
function drawUlt(now) {  // 궁극기 이름 띠: 빠르게 흐르는 빛줄기 위로 큰 글씨
  if (!st.ult) return;
  const p = 1 - st.ult.t / .9, h = 30 * Math.min(1, p * 8, st.ult.t * 6), y = VH * .22, c = CCOL[P.cls];
  g.fillStyle = '#05020ec0'; g.fillRect(0, y - h / 2, VW, h); g.fillStyle = c; g.fillRect(0, y - h / 2, VW, 1); g.fillRect(0, y + h / 2, VW, 1);
  for (let i = 0; i < 14; i++) { g.globalAlpha = .5; g.fillRect(VW - ((now * (.5 + i % 4 * .2) + i * 97) % (VW + 80)), y - h / 2 + (i * 31 % 30) / 30 * h, 60, 1); } g.globalAlpha = 1;
  if (h > 24) tx(st.ult.n, VW / 2 - Math.max(0, .15 - p) * 900, y + 10, '#ffffff', 28, 'center');
}
function drawBanner(now) {  // 보스 등장 WARNING 띠
  if (!st.banner) return;
  const a = Math.min(1, st.banner.t * 3, (2.4 - st.banner.t) * 6); g.globalAlpha = Math.max(0, a);
  g.fillStyle = '#000000b0'; g.fillRect(0, 50, VW, 30);
  for (let x = -((now / 20 | 0) % 12); x < VW; x += 12) { g.fillStyle = '#c01818'; g.fillRect(x, 50, 6, 3); g.fillRect(x + 6, 77, 6, 3); }
  if ((now / 150 | 0) % 2 || st.banner.ok) tx(st.banner.ok ? 'CONGRATULATIONS!' : 'WARNING', VW / 2, 66, st.banner.ok ? '#ffe070' : '#ff4040', 12, 'center');
  tx(st.banner.s, VW / 2, 77, '#fff', 9, 'center'); g.globalAlpha = 1;
}
function drawPortal(l, cx, cy, now) {  // 맵 이동 포탈: 소용돌이치는 빛기둥. 보스에게 막혀 있으면 붉은색
  const x = l.x * TS + 8 - cx, y = l.y * TS + 10 - cy, shut = l.gate && !P.bosses[l.gate], c = shut ? '#ff4040' : '#50a8ff'; if (x < -40 || y < -50 || x > WW + 40 || y > WH + 50) return;
  glow(x, y - 10, 26, c, .7 + .2 * Math.sin(now / 200)); g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const q = (now / 1100 + i / 4) % 1; g.globalAlpha = 1 - q; g.strokeStyle = i & 1 ? '#ffffff' : c; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y - q * 26, 11 - q * 5, 4 - q * 2, 0, 0, 7); g.stroke(); }
  g.restore();
  for (let i = 0; i < 5; i++) { const q = (now / 900 + i * .2) % 1; glow(x + Math.sin(now / 250 + i * 2.5) * 9, y - q * 30, 2.5, '#ffffff', 1 - q); }
}
const bossOn = () => En.some(e => e.boss && e.seen && e.hp > 0), pad = () => document.createElement('canvas').getContext('2d'), veil = pad(), body = pad(), rim = pad();
let foeInk = 0;  // 보스 공격을 그리는 동안 1: 선에 어두운 테두리를 둘러 밝은 효과 위에서도 보임
function drawHalo(now) {  // 효과에 묻히지 않게 주인공을 맨 위에 한 번 더: 발밑 고리 + 밝은 윤곽선 + 몸
  const n = 64 * WS, l = lean, cut = W3.on && W3.cut === tick3, d = W3.on && !cut ? -2.3 : 0;  // d: 3D에서 세운 그림과 발 위치를 맞춤
  for (const c of cut ? [rim] : [body, rim]) { if (c.canvas.width !== n) c.canvas.width = c.canvas.height = n; else { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, n, n); } c.imageSmoothingEnabled = false; }
  if (!cut) { body.setTransform(WS, 0, 0, WS, 32 * WS, 42 * WS); const o = g; g = body; bare = 1; try { drawPlayer(P.x, P.y, now); } finally { g = o; bare = 0; lean = l; } }
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) rim.drawImage(body.canvas, x * WS, y * WS);
  rim.globalCompositeOperation = 'source-in'; rim.fillStyle = '#f4fcff'; rim.fillRect(0, 0, n, n); rim.globalCompositeOperation = 'source-over'; rim.drawImage(body.canvas, 0, 0);
  for (const [c, w] of [['#06222ec0', 3.5], ['#70e0ff', 1.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 4, 10, 6, 0, 0, 6.283); g.stroke(); } g.lineWidth = 1;
  g.globalAlpha = st.inv > 0 && (now / 60 | 0) % 2 ? .45 : 1; g.drawImage(rim.canvas, -32, -42 + d, 64, 64); g.globalAlpha = 1;
}
// 시간 정지: 멈출 때와 풀릴 때 화면이 주인공에게서 퍼지는 파동으로 한 번 일렁이고, 그사이 흑백 ↔ 컬러로 바뀜
const grayK = now => { const k = clamp((now - waveAt) / 450, 0, 1); return mode === 'title' ? 0 : halt > 0 ? k : 1 - k; };
const wav = document.createElement('canvas').getContext('2d'), WAVET = 900;
function drawWave(now, d3) {
  const q = (now - waveAt) / WAVET; if (!(q >= 0 && q < 1)) return;
  const c = g.canvas, w = c.width, h = c.height, v = wav.canvas, [x, y] = S2(P.x, P.y, 10), X = x * WS, Y = y * WS, R = hyp(w, h) * (1 - (1 - q) ** 2), D = h * .045, amp = .13 * (1 - q);
  if (v.width !== w || v.height !== h) { v.width = w; v.height = h; } if (d3) wav.drawImage(W3.c, 0, 0, w, h); else wav.clearRect(0, 0, w, h); wav.drawImage(c, 0, 0);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 12; i++) {  // 물결 고리마다 화면을 조금씩 늘였다 줄였다
    const r = R - i * D, k = 1 + amp * Math.sin(i * 1.05) * (1 - i / 12); if (r <= D) break;
    g.save(); g.beginPath(); g.arc(X, Y, r, 0, 7); g.arc(X, Y, r - D, 0, 7, true); g.clip('evenodd'); g.translate(X, Y); g.scale(k, k); g.drawImage(v, -X, -Y); g.restore();
  }
  g.globalAlpha = .5 * (1 - q); g.strokeStyle = '#ffffff'; for (const i of [0, 3, 6]) if (R > i * D) { g.lineWidth = h * .006; g.beginPath(); g.arc(X, Y, R - i * D, 0, 7); g.stroke(); }
  g.restore();
}
function draw(now) {
  if (!ART.complete) return;  // 그림을 읽는 동안
  if (W3.c) { const k = grayK(now), f = k ? `grayscale(${k.toFixed(2)}) contrast(${(1 + k * .15).toFixed(2)})` : ''; for (const c of [W3.c, g.canvas]) if (c.style.filter !== f) c.style.filter = f; }
  HOTS.length = hx = hy = 0; g.setTransform(HS, 0, 0, HS, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, VW, VH);
  if (mode === 'title') { hide3(); return drawTitle(now); }
  g.setTransform(WS, 0, 0, WS, 0, 0);
  const m = MAPS[P.map], S = stat(), cam = (p, v, n) => Math.round(n < v ? (n - v) / 2 : clamp(p - v / 2, 0, n - v));
  let cx = cam(P.x, WW, m.w * TS), cy = cam(P.y, WH, m.h * TS);
  // 보스전: 큰 보스의 머리까지 보이게 화면을 보스 쪽으로 천천히 옮김
  const B = En.find(e => e.boss && hyp(e.x - P.x, e.y - P.y) < 130), want = B ? clamp((B.y - AT['b_' + B.k][3] * bossS(B) * .55 - P.y) * .55, -WH * .32, WH * .2) : 0;
  st.cam += (want - st.cam) * .06; if (m.h * TS > WH) cy = Math.round(clamp(cy + st.cam, 0, m.h * TS - WH));
  view[0] = cx; view[1] = cy;
  const d3 = begin3(m, now), at = (x, y, f, flat) => d3 ? over3(x, y, f, flat) : f(cx, cy);
  const ents = [];
  if (d3) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.setTransform(WS, 0, 0, WS, 0, 0); }
  else { g.drawImage(mapImg(m), -cx, -cy); for (let j = Math.max(0, cy / TS | 0); j <= (cy + WH) / TS + 2 && j < m.h; j++) for (let i = Math.max(0, (cx / TS | 0) - 1); i <= (cx + WW) / TS + 1 && i < m.w; i++) {
    const t = m.m[j][i], X = i * TS - cx, Y = j * TS - cy;
    if (t === 'T') { const k = treeAt(m, i, j), jx = AT[k][2] > 16 ? 0 : (hs(i, j, 8) * 5 | 0) - 2; ents.push({y:j * TS + 13, f:() => cel(k, 0, X + 8 + jx, Y + 17, {ay:1})}); }
    if (t === '~') { g.fillStyle = THC[m.th].f + 'aa'; g.fillRect(X + ((now / 150 + i * 5) | 0) % 12, Y + 5 + (i + j) % 3 * 3, 3, 1); if ((now / 400 + i * 3 + j) % 5 < 1) g.fillRect(X + 4 + i % 7, Y + 9, 1, 1); }
  } }
  for (const l of m.links) at(l.x * TS + 8, l.y * TS + 10, (cx, cy) => drawPortal(l, cx, cy, now));
  if (!d3) for (const [k, x, y, w] of m.big || []) ents.push({y:y * TS + 13, f:() => cel(k, 0, (x + w / 2) * TS - cx, (y + 1) * TS - cy, {ay:1})});
  for (const e of En) if (Math.abs(e.x - P.x) < WW && Math.abs(e.y - P.y) < WH) ents.push({x:e.x, y:e.y, f:(cx, cy) => drawMon(e, cx, cy, now)});
  for (const n of npcs()) ents.push({x:n.x, y:n.y, f:(cx, cy) => drawHero(n.x - cx, n.y - cy, {k:'c_' + n.s, fy:1, who:n})});
  for (const f of FX) if (SPRITE_FX[f.k]) { moveFx(f); ents.push({x:f.X, y:f.Y, f:(cx, cy) => drawSpriteFx(f, cx, cy, now)}); }
  const pals = allies.filter(here); for (const l of [st.bots, merc && merc.st.bots, ...pals.map(a => a.st.bots), ...FX.map(f => f.bots)]) for (const b of l || []) ents.push({x:b.x, y:b.y, f:(cx, cy) => drawBot(b, cx, cy, now)});
  ents.push({x:P.x, y:P.y, f:(cx, cy) => drawPlayer(cx, cy, now)});
  for (const a of pals) ents.push({x:a.P.x, y:a.P.y, f:(cx, cy) => drawAlly(a, cx, cy, now)});
  if (merc) ents.push({x:merc.P.x, y:merc.P.y, f:(cx, cy) => drawMerc(cx, cy, now)});
  if (st.dark > 0 && !d3) { g.fillStyle = `rgba(4,2,20,${Math.min(.62, st.dark * 1.5)})`; g.fillRect(0, 0, WW, WH); }  // 궁극기: 세상이 어두워짐
  if (!d3 && grayK(now)) { g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = grayK(now); g.fillStyle = '#808080'; g.fillRect(0, 0, WW, WH); g.restore(); }
  const fight = bossOn(), old = f => f.k === 'math' ? by(f, () => f.dr(f, now)) : at(f.x, f.y, (cx, cy) => f.k === 'circle' ? drawCircle(f, cx, cy) : drawFx(f, cx, cy), FLAT3[f.k]), draws = f => d3 ? fx3(f, now, old) : old(f);
  const shots = s => { if (!d3) return at(s.x, s.y, (cx, cy) => by(s, () => drawShot(s, cx, cy))); F3.foe = s.mine ? 0 : 1; F3.base = g; g = penF; penF.t = [1, 0, 0, 1, 0, 0]; penF.globalAlpha = 1; F3.on = 1; try { by(s, () => shot3d(s, now)); } finally { g = F3.base; F3.on = 0; } };  // 3D 맵에서는 효과와 탄도 입체로
  if (!fight) for (const f of FX) if (f.k === 'circle') draws(f);
  ents.sort((a, b) => a.y - b.y).forEach(e => d3 ? stand3(e.x, e.y, e.f) : e.f(cx, cy));
  // 순서: 내 효과 → 보스의 예고·공격·탄 → 주인공. 보스전에서는 내 효과를 따로 모아 옅게 얹어 보스와 예고가 묻히지 않게 함
  stars(pals).forEach(draws);  // 별은 효과가 아니라 동료라 보스전에서도 옅게 하지 않음
  const mine = FX.filter(f => f.who !== 'foe' && (fight || f.k !== 'circle')), help = f => f.by || f.who === 'bot';
  if (fight) {
    const c = g2.canvas, v = veil.canvas, all = a => { veil.save(); veil.setTransform(1, 0, 0, 1, 0, 0); a(); veil.restore(); };
    if (v.width !== c.width || v.height !== c.height) { v.width = c.width; v.height = c.height; } else all(() => veil.clearRect(0, 0, v.width, v.height));
    veil.setTransform(WS, 0, 0, WS, 0, 0); g = veil;
    try {
      const h = mine.filter(help); F3.k = .38; F3.sk = .55; h.forEach(draws); F3.k = .85; F3.sk = .8;
      if (h.length) all(() => { veil.globalCompositeOperation = 'destination-in'; veil.fillStyle = '#0009'; veil.fillRect(0, 0, v.width, v.height); });
      Sh.forEach(s => s.mine && shots(s)); mine.forEach(f => help(f) || draws(f));
    } finally { g = g2; F3.k = F3.sk = 1; }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .5; g.drawImage(v, 0, 0); g.restore();
  } else { Sh.forEach(s => s.mine && shots(s)); mine.forEach(draws); }
  foeInk = 1; for (const f of FX) if (f.who === 'foe') draws(f); foeInk = 0;
  Sh.forEach(s => s.mine || shots(s));
  for (const e of En) { if (e.eq) drawEq(e, now); if (e.el || e.corr > 0) drawEl(e); drawFoe(e, now); }
  if (st.edge > 0) line2(arc2(P.x, P.y + 4, 15, -1.5708, -1.5708 + 6.2832 * st.edge / PARRY.t), '#ffd040', 4, .95);  // 간파: 남은 시간
  if (m.dark && !d3) {  // 동굴: 주인공 주변만 밝게
    const gr = g.createRadialGradient(P.x - cx, P.y - cy, 24, P.x - cx, P.y - cy, 120);
    if (gr) { gr.addColorStop(0, '#00000000'); gr.addColorStop(1, '#000000e6'); g.fillStyle = gr; g.fillRect(0, 0, WW, WH); }
  }
  if (d3) end3(mode === 'play' && (fight || halt > 0 || st.hitT > 0 || air()));
  if (d3) motes3(now);
  else if (m.part) for (let k = 0; k < 40; k++) {  // 눈송이·불티·반딧불
    const sp = 1 + k % 3, x = ((k * 53 + now / 40 * (k % 2 ? 1 : -.5) * sp) % WW + WW) % WW, y = ((k * 37 + now / 25 * sp * m.part[2]) % WH + WH) % WH;
    g.fillStyle = m.part[k % 2]; g.fillRect(x | 0, y | 0, sp > 2 ? 2 : 1, sp > 2 ? 2 : 1);
  }
  drawWave(now, d3);
  for (const t of Tx) at(t.x, t.y, (cx, cy) => drawTx(t, cx, cy));
  if (mode === 'play' && (fight || halt > 0 || st.hitT > 0 || air())) at(P.x, P.y, (cx, cy) => { g.save(); g.translate(P.x - cx, P.y - cy); drawHalo(now); g.restore(); });
  for (const l of m.links) if (hyp(l.x * TS + 8 - P.x, l.y * TS + 8 - P.y) < 60) { const [X, Y] = d3 ? proj3(l.x * TS + 8, l.y * TS) : [l.x * TS + 8 - cx, l.y * TS - cy], n = l.go ? `${P.fl + 1}층` : MAPS[l.to].name + (huntOn(MAPS[l.to]) ? ' (현상수배)' : ''), w = n.length * 5 + 4; tx(n, clamp(X, w, WW - w), clamp(Y - 24, 24, WH - 40), l.gate && !P.bosses[l.gate] ? '#ff9a9a' : '#bfe4ff', 8, 'center'); }  // 가까이 가면 어디로 가는지 표시
  const Q = QUESTS[P.q]; if (Q && (!P.qa || prog() >= Q.need)) for (const n of npcs()) if (/촌장|장로|안내인/.test(n.n)) at(n.x, n.y, (cx, cy) => tx(P.qa ? '보상!' : '!', n.x - cx, n.y - cy - 24 - Math.abs(Math.sin(now / 200)) * 3, P.qa ? '#9f9' : '#ffe040', P.qa ? 9 : 14, 'center'));
  if (jobReady()) for (const n of npcs()) if (n.on) at(n.x, n.y, (cx, cy) => tx('전직!', n.x - cx, n.y - cy - 24 - Math.abs(Math.sin(now / 200)) * 3, '#d0a0ff', 9, 'center'));
  for (const a of pals) at(a.P.x, a.P.y, (cx, cy) => drawAllyName(a, cx, cy));
  if (merc) at(merc.P.x, merc.P.y, (cx, cy) => tx(merc.n, merc.P.x - cx, merc.P.y - cy - 20, '#9fe8d0', 7, 'center'));
  const n = nearNpc(); if (n && mode === 'play') at(n.x, n.y, (cx, cy) => tx((TOUCH ? '공격' : keyName('A')) + ': 대화', n.x - cx, n.y - cy - 14, '#ff8', 8, 'center'));
  g.setTransform(HS, 0, 0, HS, 0, 0);
  if (st.fade > 0) { g.fillStyle = `rgba(0,0,0,${Math.min(1, st.fade * 4)})`; g.fillRect(0, 0, VW, VH); }
  if (st.flash > 0) { g.fillStyle = `rgba(255,250,230,${Math.min(fight ? .1 : .18, st.flash * .8)})`; g.fillRect(0, 0, VW, VH); }
  drawUlt(now); drawBanner(now);
  drawHud(S, now); drawAim(now);
  if (st.down > 0) tx(`${Math.ceil(st.down)}초 뒤 일어남`, VW / 2, VH / 2 - 26, '#ff9a9a', 12, 'center');
  if (mode === 'menu') drawMenu(S);
  if (mode === 'talk') drawTalk(now);
  if (mode === 'job') drawJob();
  if (mode === 'net') drawNet();
  if (mode === 'warp') {
    frame(VW - 240 >> 1, VH - 160 >> 1);
    panel(50, 4, 140, 150); mbtn('X', 174, 6, 14, () => press('M'), '#7a3030'); tx(st.nmL ? '악몽: 보스 선택' : '어디로 갈까요?', 120, 16, '#8df', 9, 'center');
    const WL = warpList(), w0 = clamp(st.cur - 6, 0, Math.max(0, WL.length - 12));  // 많으면 12줄씩
    if (w0) tx('▲', 180, 28, '#8df', 8); if (w0 + 12 < WL.length) tx('▼', 180, 148, '#8df', 8);
    WL.forEach((h, i) => { const y = 28 + (i - w0) * 10; if (i < w0 || i > w0 + 11) return; tx((i === st.cur ? '▶ ' : '   ') + h.s, 60, y, i === st.cur ? '#ff8' : h.c || '#ccc', 8); hot('hub' + i, 54, y - 9, 132, 10, () => { st.cur = i; press('A'); }); });
  }
  if (mode === 'clear') { hot('계속', 0, 0, VW, VH, () => press('A')); g.translate(VW - 240 >> 1, VH - 160 >> 1); panel(20, 50, 200, 60); tx('CONGRATULATIONS!', 120, 70, '#fc4', 12, 'center'); tx(P.bosses.void ? '삼켜졌던 별들이 하늘로 돌아갔다' : '마왕을 물리치고 세상에 평화가 찾아왔다', 120, 86, '#fff', 9, 'center'); tx(P.bosses.void ? '아스테라의 영웅이여, 고맙다!  J: 계속' : '이동술사에게 심연의 탑이 열렸다!  J: 계속', 120, 101, '#ff8', 8, 'center'); }
}
