'use strict';
// ---------- 메뉴 창 ----------
// 나무 틀 + 양피지. 왼쪽 큰 판(232×160)과 오른쪽 설명 판(124)을 화면에 꽉 차게 키움. 폰 세로는 설명 판이 아래로 내려감. 목록의 내용은 play.js의 rows()
const WOOD = {tab:['#96604e', '#5e3930'], on:['#ffbe62', '#e2701a'], out:['#7b6150', '#4c3a2e'], line:'#2a1c16', edge:'#b0917680', in:'#33251d'}, INK = '#4b3226', PAPER = ['#fbf2de', '#ead8b6'];
const LISTN = 11;  // 퀘스트·설정 목록에 한 번에 보이는 줄
function ink(s, x, y, c = INK, sz = 8, al = 'left') { g.font = fontFor(sz); g.textAlign = al; g.fillStyle = c; g.fillText(s, x, y); }
function board(x, y, w, h) { rbox(x + .5, y + .5, w - 1, h - 1, 6, vgrad(y, h, ...WOOD.out), WOOD.line, 1.4); rbox(x + 2, y + 2, w - 4, h - 4, 4.5, null, WOOD.edge, .8); }
function paper(x, y, w, h) { rbox(x, y, w, h, 3.5, vgrad(y, h, ...PAPER), '#5d4230', 1); g.fillStyle = '#c8ab80'; for (const [a, b] of [[3, 3], [w - 3, 3], [3, h - 3], [w - 3, h - 3]]) { circ(x + a, y + b, .9); g.fill(); } }
function inkWrap(s, x, y, w, c, sz, max = 9) { g.font = fontFor(sz); const l = wrap(s, w); for (let i = 1; i < l.length; i++) { const m = /^[\s.,!?)%]+/.exec(l[i]); if (m) { l[i - 1] += m[0]; l[i] = l[i].slice(m[0].length); } } while (l.length && !l.at(-1)) l.pop(); l.length = Math.min(l.length, max); l.forEach((q, i) => ink(q, x, y + i * (sz + 2.5), c, sz)); return y + l.length * (sz + 2.5); }
const GOLDB = '#e8951c', REDB = '#b04a34', GREENB = '#4f8f34', BROWNB = '#80604c', DIMB = '#6b5a4e';

// ---------- 장비 그림 (64×64 좌표) ----------
const METAL = [['#f6faff', '#93a2ba', '#465368'], ['#ffdcae', '#c07a40', '#643218'], ['#fff6bc', '#e6aa2a', '#7c4e08'], ['#dccfff', '#7e6cc0', '#33285e']], GEARC = {};
function gearArt(slot, cls, t) {
  const id = slot + (slot === 'weapon' ? cls : '') + t; if (GEARC[id]) return GEARC[id];
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), T = Math.min(2, t / 4 | 0), m = METAL[t % 4], C = SETS[t].c, col = [shade(C, 1.45), C, shade(C, .5)], wood = ['#c89058', '#8a5228', '#48260e'], OUT = '#24150f';
  c.scale(2, 2); c.lineJoin = c.lineCap = 'round';
  const F = (d, q, w = 2.6) => { const p = new Path2D(d), n = c.createLinearGradient(-20, -24, 24, 28); n.addColorStop(0, q[0]); n.addColorStop(.5, q[1]); n.addColorStop(1, q[2]); if (w) { c.strokeStyle = OUT; c.lineWidth = w * 2; c.stroke(p); } c.fillStyle = n; c.fill(p); };
  const S = (d, q, w) => { const p = new Path2D(d); c.strokeStyle = q; c.lineWidth = w; c.stroke(p); }, band = (d, q, w) => { S(d, OUT, w + 4.5); S(d, q[1], w); S(d, q[0], w * .3); };
  const orb = (x, y, r, q = col) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = OUT; c.lineWidth = 4.4; c.stroke(); const n = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); n.addColorStop(0, '#ffffff'); n.addColorStop(.35, q[0]); n.addColorStop(.75, q[1]); n.addColorStop(1, q[2]); c.fillStyle = n; c.fill(); };
  const gem = (x, y, r) => { F(`M${x} ${y - r}L${x + r * .8} ${y}L${x} ${y + r}L${x - r * .8} ${y}Z`, col, 1.8); S(`M${x - r * .35} ${y - r * .1}L${x} ${y - r * .6}`, '#ffffffd0', 1.4); };
  c.translate(32, 32); c.scale(.86, .86);
  const W = [
    () => { c.rotate(.785); F(T > 1 ? 'M-7 12L-10 -8L-6 -14L-7 -22L0 -36L7 -22L6 -14L10 -8L7 12Z' : 'M-6 12L-7 -21L0 -34L7 -21L6 12Z', m); S('M0 8V-24', T ? C : m[2], 2.4); S('M-4 8L-4.6 -19', '#ffffffc0', 1.4); F('M-2.6 16H2.6V30H-2.6Z', wood); F(['M-13 11H13V17H-13Z', 'M-17 7Q-8 12 0 11Q8 12 17 7L13 18H-13Z', 'M-20 0Q-13 12 0 10Q13 12 20 0L15 19H-15Z'][T], col); orb(0, 32, 3.6); if (T) gem(0, 14, 5); },
    () => { c.rotate(.785); F(T > 1 ? 'M-5 8L-9 -4L-5 -8Q-7 -20 5 -33Q10 -12 5 8Z' : 'M-5 8Q-8 -12 4 -30Q9 -10 5 8Z', m); S('M-2 4Q-3 -10 3 -22', '#ffffffc0', 1.6); F('M-2.8 12H2.8V25H-2.8Z', wood); F(T ? 'M-12 4Q-6 11 0 9Q6 11 12 4L9 15H-9Z' : 'M-9 8H9V13H-9Z', col); band('M0 26a4 4 0 1 0 .1 0', m, 2.4); if (T) gem(0, 11, 4); },
    () => { c.rotate(.785); F('M-2.4 34L-2 -10H2L2.4 34Z', wood); S('M-.6 30V-6', '#ffffff50', 1.2); if (T) F(T > 1 ? 'M0 -6Q-20 -8 -14 -34Q-10 -20 0 -14Q10 -20 14 -34Q20 -8 0 -6Z' : 'M0 -7Q-16 -10 -11 -30Q-9 -18 0 -14Q9 -18 11 -30Q16 -10 0 -7Z', m); else F('M-6 -8H6L4 -3H-4Z', m); orb(0, -20, T > 1 ? 8 : 7.5); for (const y of [4, 20]) F(`M-3.4 ${y}H3.4V${y + 4}H-3.4Z`, col, 1.6); },
    () => { c.rotate(-.785); S('M-10 -30L-10 30', '#fff8e0', 1.5); band('M-10 -30Q26 0 -10 30', T ? col : wood, T > 1 ? 6 : 5); if (T > 1) { F('M-10 -30Q-4 -40 8 -34Q0 -30 -4 -24Z', m); F('M-10 30Q-4 40 8 34Q0 30 -4 24Z', m); } F('M5 -7H11V7H5Z', T ? m : col); S('M-20 0H24', OUT, 4.6); S('M-20 0H24', '#d8a868', 2); F('M22 -5L33 0L22 5Z', m, 1.8); F('M-24 -4L-16 0L-24 4Z', col, 1.6); },
    () => { c.rotate(.26); S('M-19 20Q0 34 19 20', C, 2.4); F('M-2 -18L-15 27L-13 31L-9 28L4 -14Z', m); F('M2 -18L15 27L13 31L9 28L-4 -14Z', T ? col : m); S('M-7 6H7', OUT, 5); S('M-7 6H7', m[1], 2.2); F('M-3 -34H3V-22H-3Z', col); orb(0, -18, T > 1 ? 7 : 5.5); if (T > 1) { F('M-7 -20L-18 -28L-12 -14Z', m, 1.8); F('M7 -20L18 -28L12 -14Z', m, 1.8); } },
    () => { c.rotate(.785); F('M-6 -30Q0 -36 6 -30L6.4 8H-6.4Z', col); S('M-3 -27V4', '#ffffffa0', 1.8); F('M-6.4 8H6.4L4 17L0 33L-4 17Z', m); S('M0 17V28', OUT, 1.3); c.fillStyle = OUT; c.beginPath(); c.arc(0, 16, 1.6, 0, 7); c.fill(); F('M-7 3H7V8H-7Z', METAL[2], 1.6); if (T) { F('M-7 -14H7V-10H-7Z', METAL[2], 1.6); F('M6 -29H10V-12L7 -9Z', METAL[2], 1.6); } if (T > 1) gem(0, -20, 5); },
    () => { F('M-15 10L15 10L19 28H-19Z', T ? col : m); F('M-17 10V-10Q-17 -18 -9 -18V-22Q-9 -26 -5 -26H12Q17 -26 17 -20V8Q17 13 12 13H-12Q-17 13 -17 10Z', m); for (const x of [-6, 2, 10]) S(`M${x} -23V-10`, OUT, 1.8); F('M-19 -6Q-24 -6 -23 1Q-22 9 -13 9L-9 2Z', m, 2); orb(1, 1, T > 1 ? 8.5 : 7); if (T) S('M-14 21H14', '#fff6c0', 2.4); if (T > 1) { F('M17 -16L28 -22L21 -6Z', col, 1.8); F('M17 12L28 14L20 24Z', col, 1.8); } },
    () => { c.rotate(.2); F('M-5 -28H5V-12L18 13Q22 27 10 27H-10Q-22 27 -18 13L-5 -12Z', ['#ffffff', '#cfe4ee', '#8aa8ba']); F('M-11.5 2H11.5L17 13Q20 25 10 25H-10Q-20 25 -17 13Z', col, 0); S('M-11 2H11', '#ffffffb0', 1.6); for (const [x, y, r] of [[-5, 15, 3], [5, 10, 2], [3, 19, 2.4]]) { c.fillStyle = '#ffffffa0'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } F('M-6 -34H6V-26H-6Z', wood); S('M-11 14Q-8 4 -4 -6', '#ffffffd0', 2.2); if (T) F('M-8 -16H8V-11H-8Z', m, 1.8); if (T > 1) { F('M-8 -14Q-22 -22 -24 -6Q-16 -10 -9 -8Z', m, 1.8); F('M8 -14Q22 -22 24 -6Q16 -10 9 -8Z', m, 1.8); } },
    () => { const d = ['#7a6c94', '#3c3252', '#1a1428']; F('M-14 10H14L18 28H-18Z', d); F('M-17 8V-12Q-17 -20 -9 -20H10Q17 -20 17 -12V6Q17 12 11 12H-11Q-17 12 -17 8Z', d); F('M-19 -4Q-24 -4 -23 3Q-22 10 -13 10L-8 3Z', d, 2); for (const x of [-12, -4, 4, 12]) F(T ? `M${x - 4} -17L${x} ${-28 - T * 3}L${x + 4} -17Z` : `M${x - 3.6} -22H${x + 3.6}V-14H${x - 3.6}Z`, m, 1.8); orb(1, -1, T > 1 ? 8 : 6.5); S('M-13 20H13', C, 3); if (T > 1) S('M-15 25H15', m[0], 1.6); },
  ];
  ({weapon:W[cls],
    helm() { if (T > 1) for (const s of [1, -1]) { c.save(); c.scale(s, 1); F('M-16 -8Q-32 -12 -28 -30Q-20 -18 -10 -17Z', METAL[(t + 1) % 4]); c.restore(); } if (T === 1) F('M-4 -20Q2 -36 22 -30Q14 -26 10 -16Z', col); F('M-21 6Q-22 -22 0 -22Q22 -22 21 6V20L11 24L9 6H-9L-11 24L-21 20Z', m); S('M-14 -4Q-13 -15 -4 -17', '#ffffffc0', 2.4); F('M-22 -1H22V6H-22Z', col, 1.8); F('M-3 -23H3L2.4 14L0 18L-2.4 14Z', T ? METAL[2] : m, 1.8); if (T) gem(0, -8, 6); else orb(0, -24, 3); },
    armor() { F('M-14 -22L-6 -18Q0 -12 6 -18L14 -22L19 -12L17 20Q0 28 -17 20L-19 -12Z', m); F('M-11 -9Q0 -2 11 -9L10 13Q0 18 -10 13Z', col, 1.8); S('M0 -5V15', '#00000040', 2); S('M-8 -4V9', '#ffffff90', 1.8); for (const s of [1, -1]) { c.save(); c.scale(s, 1); F(T > 1 ? 'M11 -23L32 -28L28 -14L32 -8L18 -6Z' : T ? 'M11 -23Q28 -26 29 -8L18 -6Z' : 'M12 -22Q25 -21 25 -9L18 -7Z', T ? METAL[(t + 1) % 4] : m); c.restore(); } F('M-17 16Q0 24 17 16V21Q0 29 -17 21Z', wood, 1.8); if (T) gem(0, 1, T > 1 ? 8 : 6); else F('M-4 17H4V24H-4Z', METAL[2], 1.5); },
    boots() { for (const [x, y] of [[-12, -4], [4, 2]]) { c.save(); c.translate(x, y); if (T > 1) F('M-6 -8Q-22 -18 -20 -24Q-24 -8 -6 2Z', ['#ffffff', '#dfe8f8', '#90a0c0'], 1.8); F('M-8 -22H7V2Q9 8 18 10Q23 13 22 20H-9Z', T ? m : wood); F('M-10 -25H9V-17H-10Z', col, 2); S('M-4 -13V6', '#ffffff80', 2); F('M-10 18H23V23H-10Z', ['#8a6a50', '#4e3422', '#2a180c'], 1.6); if (T) gem(0, -8, 4.5); c.restore(); } },
    neck() { band('M-20 -28Q-19 0 0 8Q19 0 20 -28', T ? METAL[2] : m, 2.6); for (const [x, y] of [[-17.5, -12], [17.5, -12], [-10, 2], [10, 2]]) orb(x, y, T ? 3 : 2.2, T ? col : m); F(['M0 4L9 13L0 29L-9 13Z', 'M0 2L11 9L8 22L0 30L-8 22L-11 9Z', 'M0 0L5 7L15 6L10 15L13 25L0 31L-13 25L-10 15L-15 6L-5 7Z'][T], METAL[2]); T ? orb(0, 15, 7) : gem(0, 15, 8); },
    ring() { band('M0 -8a17 17 0 1 0 .1 0', T ? METAL[2] : m, 6.5); if (T > 1) for (const s of [1, -1]) { c.save(); c.scale(s, 1); F('M5 -10Q22 -8 24 -24Q14 -20 6 -20Z', m, 1.8); c.restore(); } F('M-9 -8L-12 -16H12L9 -8Z', T ? METAL[2] : m, 2); F(['M-8 -16L-5 -24H5L8 -16L0 -7Z', 'M-10 -18L-6 -27H6L10 -18L0 -7Z', 'M-11 -20L-7 -31H7L11 -20L0 -7Z'][T], col); S('M-5 -19L-2 -23H3', '#ffffffd0', 1.8); }}[slot])();
  return GEARC[id] = cv;
}
const smooth = (c, x, y, w) => { const o = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, x, y, w, w); g.imageSmoothingEnabled = o; };
const CELLC = [['#fbf4e6', '#ddcdb0'], ['#e4f3ff', '#9cc8f0'], ['#f2e4ff', '#c49af0'], ['#ffe9c8', '#f0a850'], ['#fffbd0', '#f0d040'], ['#ffe0e6', '#f07890']], CELLL = ['#8d7c66', '#3f7fc0', '#8d4fd0', '#d06a10', '#b89000', '#d02850'];  // 등급별 칸 바탕과 테두리
function gearCell(x, y, s, it, on, now, hint) {
  if (on) rbox(x - 2, y - 2, s + 4, s + 4, 5, '#ff9a1e', '#fff0b0', 1);
  rbox(x, y, s, s, 3.5, it ? vgrad(y, s, ...CELLC[it.g]) : vgrad(y, s, '#d9c8ae', '#c4b090'), it ? CELLL[it.g] : '#8f7a62', it ? 1.3 : .8);
  if (!it) { if (hint) { g.globalAlpha = .28; smooth(gearArt(hint, P.cls, 0), x + 2, y + 2, s - 4); g.globalAlpha = 1; } return; }
  if (it.g > 3) { const q = (now / 1800 + it.t * .17) % 1.6; if (q < 1) { g.save(); g.beginPath(); g.roundRect(x, y, s, s, 3.5); g.clip(); g.globalAlpha = .55; g.fillStyle = '#ffffff'; g.beginPath(); const X = x - s * .6 + q * s * 2; g.moveTo(X, y); g.lineTo(X + s * .3, y); g.lineTo(X + s * .1, y + s); g.lineTo(X - s * .2, y + s); g.fill(); g.restore(); g.globalAlpha = 1; } }
  smooth(gearArt(it.slot, P.cls, it.t), x + 1, y + 1, s - 2);
}

// ---------- 창 ----------
function drawMenu(S) {
  const now = performance.now(), up = TOUCH === 1, W = up ? 240 : 368, H = up ? 318 : 206, k = Math.min(VW / W, VH / H), X = (VW - W * k) / 2, Y = up ? 0 : (VH - H * k) / 2;
  g.fillStyle = '#0c0806b8'; g.fillRect(0, 0, VW, VH); frame(X, Y, k);
  const tw = (W - 26) / 5;
  TABS.forEach((t, i) => { const on = i === st.tab, x = 4 + i * tw; g.beginPath(); g.roundRect(x, on ? 3 : 5, tw - 2, on ? 20 : 17, [5, 5, 0, 0]); g.fillStyle = vgrad(3, 19, ...(on ? WOOD.on : WOOD.tab)); g.fill(); g.strokeStyle = WOOD.line; g.lineWidth = 1.2; g.stroke(); g.lineWidth = 1; tx(t, x + tw / 2 - 1, 17, on ? '#fff' : '#ecd0bc', 10, 'center'); hot(t, x, 2, tw - 1, 20, () => { st.tab = i; st.cur = st.top = 0; st.eng = null; st.toast = st.bind = null; sfx('sel'); }); });
  mbtn('X', W - 20, 5, 16, () => press('M'), REDB, 15);
  const R = {x:up ? 4 : 240, y:up ? 188 : 24, w:up ? 232 : 124, h:up ? 108 : 160}, by = up ? 299 : 187;
  board(4, 24, 232, 160); board(R.x, R.y, R.w, R.h);
  [tabStat, tabGear, tabSkill, tabList, tabList][st.tab](S, R, now);
  rbox(4, by, W - 8, 15, 7.5, '#1c1410f0', '#8d6d50');
  let x = 12; const coin = (c1, c2, v, f) => { f(x, by + 7.5, c1, c2); tx(v, x + 8, by + 10.8, '#fff2c8', 8); x += 16 + g.measureText(v).width; };
  coin('#ffe070', '#c88010', P.gold.toLocaleString(), (x, y, a, b) => { circ(x, y, 4.6); g.fillStyle = b; g.fill(); circ(x, y, 3.4); g.fillStyle = a; g.fill(); });
  const dia = (x, y, a, b) => { g.beginPath(); g.moveTo(x, y - 5.4); g.lineTo(x + 4, y); g.lineTo(x, y + 5.4); g.lineTo(x - 4, y); g.closePath(); g.fillStyle = b; g.fill(); g.beginPath(); g.moveTo(x, y - 5.4); g.lineTo(x + 1.6, y); g.lineTo(x, y + 5.4); g.lineTo(x - 4, y); g.fillStyle = a; g.fill(); };
  if (P.bossDead || P.shard) coin('#e0a8ff', '#8040d0', `파편 ${P.shard}`, dia); if (P.rune || st.eng) coin('#ffb0c8', '#d03868', `각인석 ${P.rune}`, dia);
  if (st.toast) tx(st.toast.s, W - 12, by + 10.8, '#b8ff9a', 8, 'right');
}
const head = (R, s) => { tx(s, R.x + 9, R.y + 15, '#fff4e0', 9); g.fillStyle = '#ffffff20'; g.fillRect(R.x + 7, R.y + 19, R.w - 14, 1); };
const pickRow = i => () => { st.cur = i; st.toast = st.bind = null; sfx('sel'); };
const key = s => TOUCH ? '' : ' ' + s;

function tabStat(S, R, now) {
  const L = rows();
  rbox(10, 30, 92, 104, 5, vgrad(30, 104, '#5a86b8', '#2a3c5c'), WOOD.line, 1.2); glow(56, 84, 52, CCOL[P.cls], .55); g.fillStyle = '#00000030'; g.beginPath(); g.ellipse(56, 118, 26, 6, 0, 0, 7); g.fill();
  drawHero(56, 107, {...heroLook(), st:null, who:null, fx:0, fy:1, swing:0, walk:0, s:4, live:1});
  tx(`Lv.${P.lv}`, 14, 41, '#ffe080', 9); rbox(12, 121, 88, 11, 3, '#1c1410c0'); tx(jobN(P), 56, 129.5, '#fff', 8, 'center');
  [['HP', P.hp, S.mhp, '#e8492e'], ['MP', P.mp, S.mmp, '#2f86e0'], ['EXP', P.xp, need(), '#5cb82e']].forEach(([n, a, b, c], i) => { const y = 139 + i * 14; tx(n, 12, y + 7.5, '#ffe6c8', 7); rbox(32, y, 70, 9.5, 3, '#1c1410', '#8d6d50'); const w = 69 * clamp(a / b, 0, 1); if (w > 1) rbox(32.5, y + .5, w, 8.5, 2.5, vgrad(y, 9, shade(c, 1.5), shade(c, .8))); tx(`${a | 0}/${b}`, 67, y + 7.6, '#fff', 7, 'center'); });
  rbox(108, 30, 122, 17, 8.5, '#140d0a', '#ffb030', 1.4); tx('남은 포인트', 116, 41.8, '#ffc848', 8); tx(P.pts, 222, 42, P.pts ? '#fff' : '#a08c78', 9, 'right');
  L.slice(0, 3).forEach((r, i) => { const y = 53 + i * 23, on = st.cur === i, main = CLS[P.cls].main === ['str', 'def', 'spi'][i]; rbox(108, y, 122, 20, 4, on ? '#a8642c' : '#33251d', on ? '#ffd070' : '#1c120c'); tx(['공격력', '방어력', '정신력'][i] + (main ? ' ★' : ''), 114, y + 13.5, main ? '#ffcf60' : '#f4dcc4', 9); tx(P[['str', 'def', 'spi'][i]], r.plus ? 205 : 224, y + 13.8, '#fff', 10, 'right'); hot('row' + i, 108, y, 122, 20, pickRow(i)); if (r.plus) mbtn('+', 210, y + 2.5, 16, () => { st.cur = i; press('A'); }, GOLDB, 15); });
  paper(108, 124, 122, 54); const r = L[st.cur]; ink(['공격력', '방어력', '정신력', '스탯 초기화', '스킬 초기화'][st.cur], 114, 135, '#a0402c', 9); inkWrap(r.d, 114, 147, 111, INK, 8, 3);
  head(R, '캐릭터 정보');
  const T = [['공격력', S.atk], ['스킬 공격', Math.round(S.pow)], ['방어력', S.def], ['최대 HP', S.mhp], ['최대 MP', S.mmp], ['이동 속도', S.spd], ['치명타', `${Math.round(S.crit * 100)}%`], ['치명타 피해', `${Math.round(S.critD * 100)}%`], ...S.cdr < 1 ? [['스킬 대기', `-${Math.round(100 - S.cdr * 100)}%`]] : []], up = R.w > 200, bh = up ? 62 : 106;
  rbox(R.x + 7, R.y + 23, R.w - 14, bh, 4, '#33251d', '#1c120c');
  T.forEach(([a, b], i) => { const c = up ? i % 2 : 0, j = up ? i >> 1 : i, x = R.x + 12 + c * 110, y = R.y + 34 + j * 11.4; tx(a, x, y, '#ffb27a', 8); tx(b, x + (up ? 98 : R.w - 24), y, '#fff', 8, 'right'); });
  const y = R.y + R.h - (up ? 20 : 28);
  [3, 4].forEach(i => { const w = up ? 107 : R.w - 14, x = R.x + 7 + (up ? (i - 3) * 111 : 0), n = L[i].s; mbtn(n, x, y + (up ? 0 : (i - 3) * 13 - 1), w, () => { st.cur = i; st.toast = null; press('A'); }, st.cur === i ? GOLDB : BROWNB, 12.5); hot('row' + i, x, y + (up ? 0 : (i - 3) * 13 - 1), w, 12.5, () => { st.cur = i; st.toast = null; press('A'); }); });
}

// 장비 칸의 자리: 0~5 입은 것(왼쪽 투구·갑옷·신발, 오른쪽 무기·목걸이·반지), 그 뒤로 가방 10×3칸
const DOLL = [[128, 30], [12, 30], [12, 55], [12, 80], [128, 55], [128, 80]], bagRow = () => 6 + (junk().length ? 1 : 0);
const gearPos = i => i < 6 ? DOLL[i] : i < bagRow() ? [188, 106] : [12 + (i - bagRow()) % 10 * 21.6, 119 + ((i - bagRow()) / 10 | 0) * 21];
function gearNav(k) {  // 그 방향에서 가장 가까운 칸. 없으면 -1
  const [X, Y] = {U:[0, -1], D:[0, 1], L:[-1, 0], R:[1, 0]}[k], [x, y] = gearPos(st.cur); let b = -1, m = 1e9;
  for (let j = 0; j < rows().length; j++) { const [u, v] = gearPos(j), f = (u - x) * X + (v - y) * Y, s = Math.abs((u - x) * Y) + Math.abs((v - y) * X); if (j !== st.cur && f > 4 && (Y || s < 12) && f + s * 1.5 < m) { m = f + s * 1.5; b = j; } }
  return b;
}
function tabGear(S, R, now) {
  const L = rows(), sel = st.eng || (L[st.cur]?.slot), n0 = bagRow();
  rbox(41, 30, 82, 75, 5, vgrad(30, 75, '#f3dfb8', '#c89c68'), WOOD.line, 1.2); glow(82, 72, 40, '#ffffff', .5); g.fillStyle = '#00000028'; g.beginPath(); g.ellipse(82, 93, 20, 4.5, 0, 0, 7); g.fill();
  drawHero(82, 85, {...heroLook(), st:null, who:null, fx:0, fy:1, swing:0, walk:0, s:3.1, live:1});
  SLOTS.forEach((s, i) => { const [x, y] = DOLL[i], it = P.eq[s]; gearCell(x, y, 23, it, sel === s, now, s); if (it && upOf(it)) tx('+' + upOf(it), x + 22, y + 21.5, '#fff', 7, 'right'); if (P.eng[s]) { circ(x + 4, y + 4, 2.6); g.fillStyle = '#7a1c50'; g.fill(); circ(x + 4, y + 4, 1.8); g.fillStyle = '#ff90c8'; g.fill(); } hot('row' + i, x, y, 24, 24, () => { st.eng = null; pickRow(i)(); }); });
  const sum = k => SLOTS.reduce((a, s) => a + (P.eq[s] ? val(P.eq[s], k) : 0), 0); rbox(157, 30, 73, 75, 4, '#33251d', '#1c120c'); tx('장비 능력치', 193.5, 40, '#ffd9a8', 7, 'center');
  [['공격', 'atk'], ['방어', 'def'], ['HP', 'hp'], ['속도', 'spd']].forEach(([a, k], i) => { tx(a, 163, 55 + i * 14, '#ffb27a', 8); tx('+' + sum(k), 225, 55 + i * 14, '#fff', 8, 'right'); });
  tx(`가방 ${P.bag.length}/${BAGMAX}`, 12, 115, '#ffe6c8', 8);
  if (n0 > 6 && !st.eng) { const f = () => { st.cur = 6; st.toast = null; press('A'); }; mbtn(`레어 이하 팔기 ${junk().length}`, 146, 106.5, 84, f, st.cur === 6 ? GOLDB : BROWNB, 11.5); hot('row6', 146, 106.5, 84, 11.5, f); }
  for (let j = 0; j < BAGMAX; j++) { const it = P.bag[j], i = n0 + j, [x, y] = [12 + j % 10 * 21.6, 119 + (j / 10 | 0) * 21], on = !st.eng && st.cur === i; if (it || !on) gearCell(x, y, 19.4, it, on && it, now); if (!it) continue; if (!canWear(it)) { rbox(x, y, 19.4, 19.4, 3.5, '#20140ea0'); tx('Lv' + wearLv(it), x + 9.7, y + 13, '#ffb0a0', 7, 'center'); } else if (better(it)) { g.beginPath(); g.moveTo(x + 15, y + 1.5); g.lineTo(x + 19, y + 7); g.lineTo(x + 11, y + 7); g.closePath(); g.fillStyle = '#30b030'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = .8; g.stroke(); g.lineWidth = 1; } hot('row' + i, x, y, 21, 20.5, () => { if (!st.eng && st.cur === i) return press('A'); st.eng = null; st.cur = bagRow() + j; st.toast = null; sfx('sel'); }); }
  if (st.eng) return tabEng(R, L);
  head(R, '아이템 정보'); const r = L[st.cur], it = r && r.it, up = R.w > 200, x = R.x + 7, y = R.y + 23, w = R.w - 14, ph = R.h - (it ? r.slot && !up ? 56 : 41 : 30); paper(x, y, w, ph);
  if (!it) { inkWrap(r && r.slot ? `${SLOTN[r.slot]} 칸이 비어 있다. 가방에서 골라 끼자.` : r ? r.d : '', x + 6, y + 14, w - 12, INK, 8); return; }
  const G = CELLL[it.g], o = !r.slot && P.eq[it.slot]; gearCell(x + w - 35, y + 6, 29, it, 0, now);
  const kind = `${GRADE[it.g].n} · ${SLOTN[it.slot]}`, lvS = canWear(it) ? `착용 Lv${wearLv(it)}` : `Lv${wearLv(it)}부터 착용`; if (up) ink(it.name, x + 6, y + 13, G, 9); else it.name.split(' ').forEach((s, i) => ink(s, x + 6, y + 13 + i * 10.5, G, 9));
  ink(kind, x + 6, up ? y + 24 : y + 34, '#7c6350', 8); ink(lvS, up ? x + 74 : x + 6, up ? y + 24 : y + 45, canWear(it) ? '#7c6350' : '#d02818', 8);
  const ly = up ? y + 38 : y + 57, lx = up ? 2 : 1; [['공격력', 'atk'], ['방어력', 'def'], ['HP', 'hp'], ['속도', 'spd']].filter(([, k]) => it[k] || o && o[k]).forEach(([a, k], i) => { const v = val(it, k), d = o ? v - val(o, k) : r.slot ? 0 : v, X = x + 6 + i % lx * 88, Y = ly + (i / lx | 0) * 11; ink(`${a} +${v}`, X, Y, '#2c5c98', 8); if (d) ink(`${d > 0 ? '▲' : '▼'}${Math.abs(d)}`, X + (up ? 80 : w - 12), Y, d > 0 ? '#1f8a1f' : '#d02818', 8, 'right'); });
  const u = P.up[it.slot] || 0, e = r.slot && P.eng[it.slot], by = y + ph;
  ink(`강화 +${upOf(it)} / 한도 +${GRADE[it.g].cap}`, x + 6, by - (e && !up ? 15 : 5), u > upOf(it) ? '#b06010' : '#7c6350', 8); if (e) ink(`◆ ${ENG[it.slot][e[0]][0]} ${engS(ENG[it.slot][e[0]], e[1])}`, up ? x + w - 6 : x + 6, by - 5, '#b02878', 8, up ? 'right' : 'left');
  const b1 = by + 3, h2 = (w - 3) / 2;
  if (!r.slot) { mbtn('장착' + key('J'), x, b1, h2, () => press('A'), canWear(it) ? GOLDB : DIMB, 14); mbtn(GRADE[it.g].sh ? `분해${key('Q')}` : `판매${key('Q')}`, x + h2 + 3, b1, h2, () => press('Q'), REDB, 14); return; }
  const sh = upShard(u), ok = u < maxUp(it); mbtn(ok ? `강화${key('K')}  ${Math.round(upRate(it.slot) * 100)}%` : `강화 한도 +${maxUp(it)}`, x, b1, up ? 100 : w, () => press('K'), ok && P.gold >= upCost(u) && P.shard >= sh ? GREENB : DIMB, 14);
  const q2 = up ? [x + 103, b1, 56, x + 162] : [x, b1 + 15, h2, x + h2 + 3]; mbtn('해제' + key('J'), q2[0], q2[1], q2[2], () => press('A'), BROWNB, 14); mbtn('각인' + key('Q'), q2[3], q2[1], q2[2], () => press('Q'), '#9a3a78', 14);
  if (ok) ink(`비용 ${upCost(u).toLocaleString()}골드${sh ? ` · 파편 ${sh}` : ''}`, up ? x + w - 6 : x + 6, by - (up ? 16 : e ? 25 : 15), P.gold >= upCost(u) && P.shard >= sh ? '#5c4636' : '#d02818', 7, up ? 'right' : 'left');
}
function tabEng(R, L) {  // 각인 고르기
  head(R, `${SLOTN[st.eng]} 각인`); const x = R.x + 7, w = R.w - 14, up = R.w > 200, n = up ? 16 : 24; paper(x, R.y + 23, w, R.h - 45);
  L.slice(0, 3).forEach((r, i) => { const y = R.y + 27 + i * n, on = st.cur === i; rbox(x + 3, y, w - 6, n - 2, 3, on ? '#ffd890' : '#fff8', on ? '#e08a20' : '#c8ab80'); ink(up ? r.s : r.s.replace(/ \(Lv.*/, ''), x + 7, y + (up ? 10.5 : 10), r.s[0] === '◆' ? '#b02878' : INK, 8); if (!up) ink(r.d.split(' · ').at(-1), x + 17, y + 19, '#7c6350', 7); else ink(r.d.split(' · ').at(-1), x + w - 8, y + 10.5, '#7c6350', 8, 'right'); hot('row' + i, x, y, w, n, pickRow(i)); });
  const r = L[st.cur]; if (r && st.cur < 3) inkWrap(r.d.split(' · ')[0], x + 6, R.y + 27 + n * 3 + 9, w - 12, INK, 8, 2);
  const y = R.y + R.h - 19, h2 = (w - 3) / 2; mbtn(r.eng ? `새기기 (${r.eng}개)` : '최대', x, y, h2 + 10, () => st.cur < 3 && press('A'), r.eng && P.rune >= r.eng ? '#9a3a78' : DIMB, 14); const f = () => { st.cur = 3; press('A'); }; mbtn('뒤로', x + h2 + 13, y, h2 - 10, f, st.cur === 3 ? GOLDB : BROWNB, 14); hot('row3', x + h2 + 13, y, h2 - 10, 14, f);
}
// 스킬: 전직 차수마다 한 쪽, 다섯 줄 두 칸. 액티브, 강화, 패시브, 특기 순서로 세로로 채움
const tierL = t => { const K = mySkills(), o = i => isAct(i) ? 0 : K[i].sb != null ? 1 : K[i].tr ? 3 : 2; return K.map((_, i) => i).filter(i => SKT[i] === t).sort((a, b) => o(a) - o(b) || a - b); };
const tierGo = t => { const l = tierL(t); st.toast = null; sfx('sel'); if (l.length) st.cur = l[0]; else msg('전직하면 열린다'); };
const skNav = (k, i) => { const t = SKT[i], l = tierL(t), n = l.indexOf(i); if (k === 'U' || k === 'D') return l[n + (k === 'D' ? 1 : -1)] ?? -1; const R = k === 'R'; if (R ? n < 5 && l.length > 5 : n > 4) return l[Math.min(n + (R ? 5 : -5), l.length - 1)]; const m = tierL(t + (R ? 1 : -1)); return m[Math.min(n % 5 + (R ? 0 : 5), m.length - 1)] ?? -1; };
const skKind = i => isUlt(i) ? '궁극기' : isAct(i) ? '액티브' + (P.jt && i > 11 ? {12:' · 보스', [WIDEI]:' · 사냥', 28:' · 생존'}[i] || '' : '') : mySkills()[i].tr ? '특기 · ' + TGN[TRAIT[mySkills()[i].tr][0]][0] : mySkills()[i].sb != null ? '강화' : '패시브';
function skIcon(i, x, y, s) {  // 액티브는 네모, 지속은 둥근 그림
  const k = mySkills()[i], act = isAct(i), sb = act || k.rb ? null : k.sb; g.save(); g.beginPath(); act ? g.roundRect(x, y, s, s, s / 5) : g.arc(x + s / 2, y + s / 2, s / 2, 0, 7); g.fillStyle = '#0a1222'; g.fill(); g.clip();
  if (act || sb != null) icon(icoOf(act ? i : sb), x, y, s); else g.drawImage(skArt(k.pk || k.tr), x, y, s, s);
  g.restore(); if (sb != null) tx('▲', x + s - 1, y + 6, '#ffe060', 7, 'center');
}
function tabSkill(S, R) {
  const now = performance.now(), t = SKT[st.cur], L = tierL(t), K = mySkills(), can = i => P.sp > 0 && P.sk[i] < skMax(i) && !skLock(i);
  TIERN.forEach((n, j) => mbtn(n, 10 + j * 36, 28, 34, () => tierGo(j), j === t ? GOLDB : j > P.jt ? DIMB : BROWNB, 14)); tx(`남은 SP ${P.sp}`, 230, 38.5, P.sp ? '#ffe066' : '#d8c4b0', 9, 'right');
  paper(10, 45, 220, 135);
  L.forEach((i, j) => {
    const x = 12.5 + (j / 5 | 0) * 108.5, y = 47 + j % 5 * 26.4, lv = P.sk[i], M = skMax(i), no = skLock(i), s = P.sl.indexOf(i), ok = can(i), n = skName(i), tg = TGN[K[i].tr ? TRAIT[K[i].tr][0] : i === 28 ? 's' : i === 12 ? 'b' : i === WIDEI ? 'h' : 0];
    if (i === st.cur) rbox(x, y, 106.5, 25.4, 3.5, '#ffd070', '#e08a20'); else rbox(x, y, 106.5, 25.4, 3.5, '#0000000b');
    hot('sk' + i, x, y, 106.5, 26.4, pickRow(i));
    g.globalAlpha = lv ? 1 : no ? .4 : .75; skIcon(i, x + 2, y + 3, 19); g.globalAlpha = 1;
    if (s >= 0 && lv) { circ(x + 20, y + 4.6, 4.4); g.fillStyle = '#d03838'; g.fill(); ink(s + 1, x + 20, y + 7.3, '#fff', 7, 'center'); }
    ink((evolved(i) ? '★' : '') + n, x + 25, y + 9.6, no && !lv ? '#8a7866' : evolved(i) ? '#b05a00' : INK, n.length > 9 ? 7 : 8);
    ink(no && !lv ? no : skKind(i).replace(' · ', '·'), x + 25, y + 18, no && !lv ? '#b0604c' : tg ? tg[1] : '#7c6350', 7); if (!no || lv) ink(lv < M ? `${lv}/${M}` : 'MAX', x + 88, y + 18, lv < M ? INK : '#b05a00', 7, 'right');
    const f = Math.min(1, lv / M); rbox(x + 25, y + 20.3, 63, 3, 1.5, '#b89c78'); if (f) rbox(x + 25, y + 20.3, Math.max(3, 63 * f), 3, 1.5, vgrad(y + 20.3, 3, ...(f < 1 ? ['#ffc040', '#e07010'] : ['#ffe870', '#d09000'])));
    if (lv < M) mbtn('+', x + 90.5, y + 11.5, 14, () => { st.cur = i; st.rsOk = 0; upSkill(i); }, ok ? GREENB : '#a8967e', 12.5);
    if (st.skT && st.skT.i === i) { const p = (now - st.skT.t) / 600; if (p < 1) { glow(x + 11.5, y + 12.5, 30 * p + 10, '#ffe080', 1 - p); rays(x + 11.5, y + 12.5, 26 * p + 8, '#fff0b0', 1 - p, 12, p); } }
  });
  if (!P.jt && t) ink('나머지 스킬은 전직 갈래를 고르면 나온다', 120, 172, '#7c6350', 8, 'center');
  const i = st.cur, k = mySkills()[i], no = skLock(i);
  const up2 = R.w > 200, act = isAct(i), lv = P.sk[i], M = skMax(i), x = R.x + 7, w = R.w - 14, full = act && lv >= M && !up2, bh = act && lv && !up2 && !full ? 32 : 17, ph = R.h - 26 - bh;
  tx('스킬 정보', R.x + 9, R.y + 15, '#fff4e0', 9); paper(x, R.y + 21, w, ph);
  skIcon(i, x + w - 31, R.y + 27, 24);
  let y = inkWrap(`${evolved(i) ? '★ ' : ''}${skName(i)}`, x + 6, R.y + 33, w - 42, '#a0402c', 9, 2); if (up2 || y > R.y + 52 || !/ · /.test(skKind(i))) { if (y > R.y + 52) y = Math.max(y, R.y + 59); ink(`${skKind(i)} · Lv${lv}/${M}`, x + 6, y, '#7c6350', 8); } else { ink(skKind(i), x + 6, y, '#7c6350', 8); ink(`Lv${lv}/${M}`, x + 6, y += 10.5, '#7c6350', 8); } y = Math.max(y + 12, R.y + (up2 ? 56 : 62));
  if (k.tr) y = inkWrap(trS(k.tr, lv), x + 6, y, w - 12, '#2c5c98', 8, 4) + 2;
  if (up2) { ink(k.d, x + 6, y, k.tr ? lv < M ? '#7c6350' : '#b06010' : INK, 8); y += 11; } else y = inkWrap(k.d, x + 6, y, w - 12, k.tr ? lv < M ? '#7c6350' : '#b06010' : INK, 8, 4) + 2;
  if (no || !k.tr) y = inkWrap(no ? `필요: ${no}` : skDesc(i), x + 6, y, w - 12, no ? '#d02818' : '#2c5c98', 8, up2 ? 2 : 4) + 2;
  if (act && y < R.y + ph + 20) inkWrap((evolved(i) ? '★ 진화: ' : 'Lv10이면 ') + evoOf(i)[1], x + 6, y, w - 12, evolved(i) ? '#b06010' : '#7c6350', 8, Math.max(1, 1 + (R.y + 17 + ph - y) / 10.5 | 0));
  const by = R.y + R.h - bh - 2, h2 = up2 ? 36 : (w - 3) / 2; if (!full) { mbtn('찍기' + key('J'), x, by, h2, () => press('A'), can(i) ? GREENB : DIMB, 14); mbtn('최대', x + h2 + 3, by, h2, () => upMax(st.cur), can(i) ? GREENB : DIMB, 14); }  // 다 찍은 기술은 진화 설명이 들어갈 자리를 넓힘
  if (act && lv) { const x0 = up2 ? x + 78 : x, q = (w - x0 + x) / P.sl.length; for (let n = 1; n <= P.sl.length; n++) mbtn(`칸 ${n}`, x0 + (n - 1) * q, up2 || full ? by : by + 15, q - 1.5, () => press(String(n)), P.sl[n - 1] === i ? REDB : BROWNB, 14); }
}
function tabList(S, R) {  // 퀘스트·설정
  const L = rows(), top = st.top = clamp(clamp(st.top || 0, st.cur - LISTN + 1, st.cur), 0, Math.max(0, L.length - LISTN)), set = st.tab === 4;
  tx(set ? TOUCH ? '설정' : '설정 · 조작 키' : '퀘스트', 13, 39, '#fff4e0', 9); paper(10, 43, 220, 136);
  L.slice(top, top + LISTN).forEach((r, j) => {
    const i = top + j, y = 46 + j * 12, on = i === st.cur; if (on) rbox(13, y, 214, 11.4, 3, '#ffd070', '#e08a20'); else if (j % 2) rbox(13, y, 214, 11.4, 3, '#00000009');
    const c = r.c ? {'#ffe080':'#a8540c', '#c0a0ff':'#7038b8', '#d8a0ff':'#7038b8', '#ffb060':'#b84a10', '#7f9':'#2c8a34', '#9f9':'#2c8a34', '#ccc':'#7c6350', '#80e0c0':'#1c7a68'}[r.c] || INK : INK;
    ink(r.s, 18, y + 8.8, c, 8); if (r.v) { rbox(156, y + 1, 58, 9.4, 3, '#fffaf0', '#c8ab80'); ink(r.v, 185, y + 8.8, '#a0402c', 8, 'center'); }
    hot('row' + i, 13, y, 214, 12, () => { const again = i === st.cur; pickRow(i)(); if (set || again && r.act) press('A'); });
  });
  if (top > 0) mbtn('▲', 214, 30, 13, () => wheelMenu(-1), GOLDB, 12); if (top < L.length - LISTN) mbtn('▼', 199, 30, 13, () => wheelMenu(1), GOLDB, 12);
  head(R, set ? '도움말' : '자세히'); paper(R.x + 7, R.y + 23, R.w - 14, R.h - 30); const r = L[st.cur] || {s:''}, x = R.x + 13, w = R.w - 26; let y = inkWrap(r.s.trim(), x, R.y + 37, w, '#a0402c', 9, 3) + 3;
  y = inkWrap(set ? st.bind ? '새 키나 마우스 버튼을 누르세요. Esc는 취소.' : r.d || (r.v ? '줄을 누르고 새 키를 누르세요.' : '') : r.d || '', x, y, w, INK, 8, 6) + 5;
  const q = !set && r.q, got = q && qGot(q, r.S || P); if (q && (r.S || P.qa)) { rbox(x, y - 4, w, 8, 4, '#5d4230'); const f = clamp(got / q.need, 0, 1); if (f > .05) rbox(x + 1, y - 3, (w - 2) * f, 6, 3, vgrad(y - 3, 6, '#ffd060', '#e88018')); ink(f >= 1 ? '보상 받으러 가기' : `${got} / ${q.need}`, x + w / 2, y + 14, f >= 1 ? '#2c8a34' : INK, 8, 'center'); }
  if (!set && r.act) { const on = guide()?.[0] === q; mbtn(on ? '안내 중' : '길 안내 받기' + key('J'), R.x + 13, R.y + R.h - 24, R.w - 26, () => press('A'), on ? GREENB : GOLDB, 14); }
}
