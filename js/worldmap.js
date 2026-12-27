'use strict';
// ---------- 지도 ----------
// M: 지금 테마의 맵이 어떻게 이어져 있는지 한눈에. 방의 자리는 maps.js의 LAY[테마].g, 선은 실제 문. 오른쪽은 할 일 목록 (누르면 화살표가 그쪽을 안내)
const ARW = {N:'↑', E:'→', S:'↓', W:'←'}, dirIn = (id, l) => dirOf(MAPS[id], l);
const EXTRA = {field:{village:[-1, 1]}, desert:{oasis:[-1, 1]}, lab:{castle:[5, 1]}, star:{void:[5, 2]}};  // 테마에 딸린 외톨이 맵
const ROOMS = Object.fromEntries(Object.entries(LAY).map(([t, {g}]) => [t, {...Object.fromEntries(Object.entries(g).map(([k, b]) => [t + k, b])), ...EXTRA[t]}]));
const mapTh = id => Object.keys(ROOMS).find(t => ROOMS[t][id]), WTH = Object.keys(LAY);
const doorName = (id, l) => l.to === id ? '별의 문' : (l.tm ? '시간의 문 · ' : '') + MAPS[l.to].name + (huntOn(MAPS[l.to]) ? ' (현상수배)' : recS(MAPS[l.to].boss?.k));
const doorOf = (m, x, y) => m.links.find(k => Math.abs(k.x - x) < 2 && Math.abs(k.y - y) < 2) || {x, y};  // 도착 자리 바로 옆의 문
const thOpen = t => t === mapTh(P.map) || P.hubs.includes(t);
function miniOf(m) {  // 타일당 1px로 한 번만 그려 두고 확대·축소
  if (m.mini) return m.mini; m.mini = document.createElement('canvas'); m.mini.width = m.w; m.mini.height = m.h; const c = m.mini.getContext('2d');
  m.m.forEach((r, j) => [...r].forEach((t, i) => { c.fillStyle = {h:'#b5402f', o:'#b5402f', '<':'#ff0', '>':'#ff0'}[t] || THC[tileOf(m)][{T:'G', '~':'w', '#':'r', '=':'p', n:'P'}[t] || 'g']; c.fillRect(i, j, 1, 1); })); return m.mini;
}
function openMap() {
  if (!mapTh(P.map)) { st.mini = !st.mini; return; }  // 탑·시험장은 방 하나뿐이라 작은 지도만
  mode = 'map'; st.mth = mapTh(P.map); st.cur = 0; sfx('sel');
}
const mapTodo = () => [...QUESTS[P.q] ? [[QUESTS[P.q], P]] : [], ...sideNow().map(q => [q, P.sd[q.id]])];
function mapKey(k) {
  const L = mapTodo(), T = WTH.filter(thOpen); sfx('sel');
  if (k === 'M' || k === 'N') { mode = 'play'; return; }
  if (k === 'L' || k === 'R') st.mth = T[(T.indexOf(st.mth) + (k === 'R' ? 1 : T.length - 1)) % T.length];
  if (k === 'U') st.cur = Math.max(0, st.cur - 1); if (k === 'D') st.cur = Math.min(L.length - 1, st.cur + 1);
  if (k === 'A' && L[st.cur]) pickQ(...L[st.cur]);
  if (k === 'Q') st.mini = !st.mini;
}
function pickQ(q, S) {  // 이 일을 안내받기. 다른 테마의 일이면 지도도 그쪽으로
  setTrk(S === P ? 'main' : q.id); const t = targets(q, S)[0], h = t && mapTh(t.m); if (h && thOpen(h)) st.mth = h;
}
function drawWorld(now) {
  const up = TOUCH === 1, W = up ? 240 : 368, H = up ? 318 : 206, k = Math.min(VW / W, VH / H); g.fillStyle = '#0c0806c8'; g.fillRect(0, 0, VW, VH); frame((VW - W * k) / 2, up ? 0 : (VH - H * k) / 2, k);
  const B = up ? {x:4, y:24, w:232, h:150} : {x:4, y:24, w:254, h:160}, R = up ? {x:4, y:178, w:232, h:118} : {x:262, y:24, w:102, h:160}, by = up ? 300 : 188, th = st.mth, G = ROOMS[th], T = WTH.filter(thOpen), base = MAPS[th].name.replace(/ 입구$/, '');
  if (T.length > 1) { mbtn('◀', 4, 5, 18, () => press('L'), BROWNB, 15); mbtn('▶', 126, 5, 18, () => press('R'), BROWNB, 15); } rbox(25, 4, 98, 17, 8, '#140d0a', '#ffb030', 1.2); tx(base, 74, 16, '#ffe6a0', 10, 'center');
  tx('빨간 점이 나 · 선이 문', W - 26, 16, '#c8b8a8', 7, 'right'); mbtn('X', W - 20, 5, 16, () => press('M'), REDB, 15); board(B.x, B.y, B.w, B.h); board(R.x, R.y, R.w, R.h);
  const V = Object.values(G), x0 = Math.min(...V.map(b => b[0])), y0 = Math.min(...V.map(b => b[1])), nx = Math.max(...V.map(b => b[0] + (b[2] || 1))) - x0, ny = Math.max(...V.map(b => b[1] + (b[3] || 1))) - y0;
  const cw = Math.min(62, (B.w - 12) / nx), ch = Math.min(46, (B.h - 12) / ny), ox = B.x + (B.w - cw * nx) / 2, oy = B.y + (B.h - ch * ny) / 2, box = id => { const [x, y, w = 1, h = 1] = G[id]; return [ox + (x - x0) * cw + 5, oy + (y - y0) * ch + 5, w * cw - 10, h * ch - 10]; };
  const pt = (id, x, y) => { const [X, Y, w, h] = box(id), m = MAPS[id]; return [X + clamp(x / (m.w - 1), 0, 1) * w, Y + clamp(y / (m.h - 1), 0, 1) * h]; };
  // 길: 화살표가 가리키는 곳까지 지나갈 문은 금빛
  const cur = guide(), Q = cur ? targets(...cur) : [], way = Q.length ? route(Q)?.p || [] : [], done = new Set();
  for (const id in G) for (const l of MAPS[id].links) {
    if (!G[l.to] || l.to === id) continue; const o = doorOf(MAPS[l.to], l.tx, l.ty), a = pt(id, l.x, l.y), b = pt(l.to, o.x, o.y), key = [a, b].map(String).sort().join('|'); if (done.has(key)) continue; done.add(key);
    const shut = linkShut(l), on = way.some(w => w === l || w === o), c = on ? '#ffd83a' : shut ? '#d84a3a' : l.tm ? '#b48cff' : '#f4e2c0';
    for (const [col, w] of [['#1c120c', on ? 5.5 : 4.5], [c, on ? 3 : 2.2]]) { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(l.tm && w < 4 ? [2.5, 2] : []); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.setLineDash([]); g.lineWidth = 1;
    if (shut) { const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; circ(x, y, 3.6); g.fillStyle = '#5a1810'; g.fill(); g.strokeStyle = '#ff9a80'; g.stroke(); tx('×', x, y + 2.7, '#fff', 7, 'center'); }
  }
  for (const id in G) {
    const [x, y, w, h] = box(id), m = MAPS[id], here = id === P.map, seen = here || P.ch[id] || m.safe || m.boss && P.bosses[m.boss.k];
    rbox(x - 1.5, y - 1.5, w + 3, h + 3, 4, here ? '#ffd83a' : m.boss ? '#a03a2c' : '#1c120c'); g.save(); g.beginPath(); g.roundRect(x, y, w, h, 3); g.clip(); const o = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(miniOf(m), x, y, w, h); g.imageSmoothingEnabled = o; g.fillStyle = seen ? '#10080460' : '#100804a0'; g.fillRect(x, y, w, h); g.restore();
    for (const l of m.links) if (!G[l.to]) { const [X, Y] = pt(id, l.x, l.y), d = dirIn(id, l); tx(ARW[d], X + (d === 'E' ? 4 : d === 'W' ? -4 : 0), Y + 3, linkShut(l) ? '#ff8a70' : '#8fd8ff', 9, 'center'); }
    const nm = m.name.replace(base + ' ', ''); g.font = fontFor(7); const L = g.measureText(nm).width > w - 1 ? nm.split(' ') : [nm]; L.forEach((s, i) => tx(s, x + w / 2, y + h / 2 + 3 + (i - (L.length - 1) / 2) * 8, m.boss ? P.bosses[m.boss.k] ? '#b8a898' : '#ffb0a0' : m.hb ? '#ffc890' : '#fff', 7, 'center'));
    if (m.boss) tx(P.bosses[m.boss.k] ? '격파' : '보스', x + w / 2, y - 1.5, P.bosses[m.boss.k] ? '#9fe89f' : '#ff8a70', 7, 'center');
  }
  // 할 일의 자리
  const L = mapTodo(); for (const [q, S] of [...L].reverse()) for (const t of targets(q, S)) if (G[t.m]) { const [X, Y, w, h] = box(t.m), [x, y] = t.x == null ? [X + w - 4, Y + 5] : pt(t.m, t.x / TS, t.y / TS), main = S === P; circ(x, y - 1 - Math.abs(Math.sin(now / 260)) * 1.5, 3.8); g.fillStyle = '#1c120c'; g.fill(); tx('!', x, y + 2 - Math.abs(Math.sin(now / 260)) * 1.5, main ? '#ffe040' : '#7ff0d0', 8, 'center'); }
  if (G[P.map]) { const [x, y] = pt(P.map, P.x / TS, P.y / TS), q = now / 700 % 1; g.globalAlpha = 1 - q; circ(x, y, 3 + q * 7); g.strokeStyle = '#ff4030'; g.lineWidth = 1.4; g.stroke(); g.globalAlpha = 1; g.lineWidth = 1; for (const [r, c] of [[3.4, '#fff'], [2.3, '#f02818']]) { circ(x, y, r); g.fillStyle = c; g.fill(); } }
  // 오른쪽: 할 일. 누르면 길 안내가 바뀜
  head(R, '할 일 (누르면 안내)'); let y = R.y + 23; const cw2 = R.w - 14; st.cur = clamp(st.cur, 0, Math.max(0, L.length - 1));
  L.slice(Math.max(0, st.cur - 3)).forEach(([q, S]) => {
    const h = 32, i = L.findIndex(e => e[0] === q), on = cur && cur[0] === q; if (y + h > R.y + R.h - 3) return; rbox(R.x + 7, y, cw2, h - 2, 3, on ? '#ffd890' : '#fbf2de', i === st.cur ? '#e08a20' : '#8d7c66', i === st.cur ? 1.6 : .8);
    ink(`${on ? '▸ ' : ''}${S === P ? '이야기' : '의뢰'}  ${S === P && !P.qa ? '' : `${qGot(q, S)}/${q.need}`}`, R.x + 11, y + 9, S === P ? '#a8540c' : '#1c7a68', 7); ink(q.n, R.x + 11, y + 18, INK, 8); g.font = fontFor(7); ink(wrap(placeS(q, S), cw2 - 8)[0], R.x + 11, y + 27, '#7c6350', 7);
    hot('todo' + i, R.x + 7, y, cw2, h - 2, () => { st.cur = i; press('A'); }); y += h;
  });
  mbtn(`작은 지도 ${st.mini ? '끄기' : '켜기'}`, W - 84, by - 1, 80, () => press('Q'), BROWNB, 14); tx(WS_HINT(), 6, by + 9, '#e8d8c0', 8);
}
const WS_HINT = () => TOUCH ? '금빛 길 = 지금 안내 중인 곳' : '금빛 길 = 안내 중인 곳 · A/D 다른 테마 · W/S 할 일 · J 안내받기';
