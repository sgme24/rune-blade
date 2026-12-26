'use strict';
// ---------- 이야기 엔진 ----------
// 대본(chapters.js)을 읽어 퀘스트·사람·조사 지점을 만들고 진행을 맡음. 단계는 그 자리에서 끝나고 다음 이야기가 이어짐 (매번 보고하러 돌아가지 않음)
// 저장: P.q 지금 단계, P.ql 마지막으로 끝낸 단계의 id, P.qa 받았는지, P.qn 진행 수, P.qs 이미 조사한 지점(비트), P.sd {곁다리 id: {qn, qs} 또는 끝났으면 -1}, P.ch {맵:연 상자}
MON.kai = V('knight', {n:'카이', c:'#506080', sp:36, bs:1.5, scol:'#a0b8ff', aura:'#304060', rage:'아직이다. 더 보여 봐라!', pats:['charge', 'line', 'cross', 'charge', 'ring'], hp:Math.round(MON.m5.hp * 1.1), atk:MON.m5.atk + 6, xp:MON.m5.xp});
AT.b_kai = AT.m_dknight;
const SIDE = [];
CH.forEach((c, i) => {
  const j = i - 9, late = j >= 0, x = late ? Math.round((1000 + j * 300) * Math.min(1, 8 / c.q.length)) : 30 + i * 90, band = c.map ? 0 : bandOf(c.th);
  const pay = (q, side) => {
    const boss = q.t === 'boss' || q.t === 'duel', k = side ? 2 : q.sp || 1, g = side || boss ? late ? 3 : 2 : late ? 2 : 1, gear = !c.map && (side || q.sp), gold = late ? 2500 * (j + 1) * k : 120 * (i + 1) * k, sh = late ? 4 * k : 0, st3 = q.sp > 2 ? late ? 3 : 2 : 0;
    if (q.clear) return q.clear > 1 ? {rs:'100000골드, 스탯P+10', rw:() => { P.gold += 1e5; P.pts += 10; }} : {rs:'5000골드', rw:() => { P.gold += 5000; }};
    return {rs:[gear && `Lv${band * 10} ${GRADE[g].n} 장비`, `${gold}골드`, sh && `파편 ${sh}`, !side && q.sp && `스킬P+1${st3 ? ` 스탯P+${st3}` : ''}`].filter(Boolean).join(', '),
      rw:() => { P.gold += gold; P.shard += sh; if (!side && q.sp) { P.sp++; P.pts += st3; } if (gear) addBag(mkItem(needSlot(), band, g)); gainXp(x * k); }};
  };
  for (const q of c.q) QUESTS.push({need:q.at && /look|seq|race/.test(q.t) ? q.at.length : q.t === 'carry' ? q.at.length - 1 : 1, ...q, ch:i, th:c.th, ...pay(q)});
  for (const q of c.side) SIDE.push({need:q.t === 'carry' ? q.at.length - 1 : q.at ? q.at.length : 1, d:q.ask, ...q, ch:i, th:c.th, ...pay(q, 1)});
});
const QI = Object.fromEntries(QUESTS.map((q, i) => [q.id, i]));
for (const q of TOWERQ) { const k = q.need / 10; SIDE.push({...q, d:q.ask, ch:8, th:'castle', rs:`${4000 * k}골드, 파편 ${10 * k}${q.sp ? ', 스킬P+1 스탯P+3' : ', 스탯P+1'}`, rw:() => { P.gold += 4000 * k; P.shard += 10 * k; if (q.sp) { P.sp++; P.pts += 3; } else P.pts++; }}); }
// 이야기 순서를 건너뛰지 않게: 보스 방은 그 보스를 잡으라는 단계부터 열림 (이미 잡았으면 늘 열림)
for (const id in MAPS) for (const l of MAPS[id].links) { const b = l.x && MAPS[l.to].boss, q = b && (l.to === 'castle' ? QI.k2 : QI[QUESTS.find(q => q.t === 'boss' && q.mon === b.k)?.id]); if (q) Object.assign(l, {qg:q, qb:b.k}); }
const linkShut = l => l.gate && !P.bosses[l.gate] ? 1 : l.qg != null && P.q < l.qg && !P.bosses[l.qb] ? 2 : 0;
const curCh = () => CH[(QUESTS[P.q] || QUESTS.at(-1)).ch];

// ---------- 사람 ----------
CH.forEach((c, i) => {
  const id = c.map ? c.map : c.th, m = MAPS[id], y = m.ey, L = NPCS[id] ||= [];
  if (!c.map) L.push({n:'리아', ...at(10, y - 1), s:'mage_f', idle:'기록은 제가 할게요. 앞만 보고 가세요!', on:() => curCh() === c && escQ()?.who !== '리아', talk:() => talkNpc('리아')});
  for (const [n, s, x, dy, idle, from, to] of c.npc) L.push({n, s, ...x < 0 ? at(11, y - 2) : at(x, y + dy), idle, on:() => !(escQ()?.who === n) && P.q >= (QI[from] ?? 0) && P.q <= (QI[to] ?? 1e9), talk:() => talkNpc(n)});
});
NPCS.village.push({n:'리아', ...at(17, 10), s:'mage_f', idle:'밤마다 하늘을 그려요. 빈 칸이 움직이는지 보려고요.', on:() => P.q > QI.k3 || !P.q, talk:() => talkNpc('리아')});
const npcOf = n => { for (const id of new Set([curCh().th, ...Object.keys(NPCS)])) if (NPCS[id]) for (const o of NPCS[id]) if (o.n === n && !MAPS[id].tower && (!o.on || o.on())) return {m:id, x:o.x, y:o.y, o}; return null; };

// ---------- 대화 ----------
function tell(s) { const L = s.split('|').map(l => { const i = l.indexOf(':'); return i > 0 && i < 12 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : ['', l.trim()]; }); st.tq = L.slice(1); say(...L[0]); }
function talkNext(skip) { const n = !skip && st.tq.shift(); if (n) say(...n); else { st.tq = []; mode = 'play'; } }

// ---------- 진행 ----------
const main = () => P.qa ? QUESTS[P.q] : null, sideOn = () => SIDE.filter(q => P.sd[q.id] && P.sd[q.id] !== -1);
const trackS = q => q.who && P.sd[q.id] || P, active = () => [...main() ? [[main(), P]] : [], ...sideOn().map(q => [q, P.sd[q.id]])];
const qGot = (q, S) => q.t === 'boss' || q.t === 'duel' ? P.bosses[q.mon] ? 1 : 0 : q.t === 'tower' ? Math.min(q.need, P.tw) : S.qn;
const qDone = (q, S) => qGot(q, S) >= q.need;
function beginQ(pre = '') {
  const q = QUESTS[P.q]; if (!q) return pre && tell(pre); P.qa = 1; P.qn = P.qs = 0; if (q.hub && !P.hubs.includes(q.hub)) P.hubs.push(q.hub);
  if (q.t === 'esc') { const o = npcOf(q.who); if (!o || o.m === P.map && hyp(o.x - P.x, o.y - P.y) < 90) P.qs = 1; }  // 곁에 있으면 바로 따라나섬. 멀면 데리러 감
  const s = [pre, q.say].filter(Boolean).join('|'); if (s) tell(s); else msg(`새 이야기: ${q.n}`); save();
}
function finishQ() {
  const q = QUESTS[P.q]; P.q++; P.ql = q.id; P.qn = P.qs = P.qa = 0; q.rw(); sfx('lvl'); ringFx(P.x, P.y, 34, '#ffe070', .6);
  if (q.clear) { st.clr = q.clear; tell(q.fin); save(); } else beginQ(q.fin); msg(`[${q.n}] 완료! ${q.rs}`);
}
const calm = () => !(net && net.on) && !st.wv && !(st.down > 0) && !MAPS[P.map].tower && !En.some(e => e.boss && e.seen && e.hp > 0);
function tickStory(dt) {
  if (st.wv) tickWave(dt);
  if (st.rc) { const {q, S} = st.rc; if (qDone(q, S)) st.rc = null; else if ((st.rc.t -= dt) <= 0) { endRace(); sfx('hurt'); msg('시간이 다 됐다! 처음부터 다시'); save(); } }
  if (st.cy && qDone(st.cy.q, st.cy.S)) st.cy = null;
  const q = main(), e = escQ();
  if (e) {
    const f = st.esc ||= {x:P.x, y:P.y, fx:0, fy:1}, x = P.x - f.x, y = P.y - f.y, d = hyp(x, y) || 1; f.walk = d > 26; if (d > 150) { f.x = P.x; f.y = P.y; } else if (f.walk) { const v = Math.min(d - 24, stat().spd * 1.05 * dt); f.x += x / d * v; f.y += y / d * v; f.fx = x / d; f.fy = y / d; }
    const g = escAt(e); if (g && g.m === P.map && hyp(g.x - P.x, g.y - P.y) < 34 && calm()) P.qn = 1;
  } else st.esc = null;
  if ((st.qT = (st.qT || 0) - dt) > 0 || !calm()) return; st.qT = .5;
  if (st.clr) { mode = 'clear'; st.clrN = st.clr; st.clr = 0; }
  else if (!P.qa && P.q && QUESTS[P.q]) beginQ(); else if (q && qDone(q, P)) finishQ();
}
const endRace = () => { if (st.rc && !qDone(st.rc.q, st.rc.S)) st.rc.S.qn = st.rc.S.qs = 0; st.rc = null; };  // 다 못 하고 끝나면 처음부터
function questKill(e) {
  if (!P.qa && !P.q) { P.qa = 1; msg(`이야기 시작: ${QUESTS[0].n}`); }
  for (const [q, S] of active()) {
    if (q.mon !== e.k || S.qn >= q.need) continue;
    if (q.t === 'kill') S.qn++; else if (q.t === 'drop' && (Math.random() < .6 || (S.dry = (S.dry || 0) + 1) > 2)) { S.qn++; S.dry = 0; float(e.x, e.y - 30, `${q.item} ${S.qn}/${q.need}`, '#a0ffd0', 9); sfx('item'); } else continue;  // 세 번 잡으면 한 번은 꼭 나옴
    if (S !== P && S.qn >= q.need) msg(`의뢰 완료: ${q.n} · ${q.who}에게 돌아가자`);
  }
}
const sideOpen = q => !P.sd[q.id] && P.q > QI[q.af || CH[q.ch].q[0].id] && (!q.up || P.sd[q.up] === -1);
function talkNpc(who) {
  const q = QUESTS[P.q], n = npcs().find(n => n.n === who);
  if (q && !P.qa && (P.q || who === '촌장')) { beginQ(); if (mode === 'talk') return; }
  if (q && P.qa && q.t === 'talk' && q.who === who) return finishQ();
  if (q && P.qa && q.t === 'esc' && q.who === who && !P.qs) { P.qs = 1; save(); return say(who, `그럼 갈까요. ${q.d}`); }
  for (const s of SIDE) if (s.who === who && P.sd[s.id] && P.sd[s.id] !== -1 && qDone(s, P.sd[s.id])) { P.sd[s.id] = -1; s.rw(); sfx('lvl'); say(who, s.done); msg(`의뢰 [${s.n}] 완료! ${s.rs}`); return save(); }
  const o = SIDE.find(s => s.who === who && sideOpen(s)); if (o) { P.sd[o.id] = {qn:0, qs:0}; if (P.trk === 'main') P.trk = ''; tell(`${who}: ${o.ask}|: 의뢰 [${o.n}]을 맡았다. 갈 곳: ${placeS(o, P.sd[o.id])}\n보상: ${o.rs}`); return save(); }
  const w = SIDE.find(s => s.who === who && P.sd[s.id] && P.sd[s.id] !== -1); if (w) return say(who, `${w.n}: ${qGot(w, P.sd[w.id])}/${w.need}. ${placeS(w, P.sd[w.id])} 쪽을 봐 주세요.`);
  if (!q) return say(who, n?.idle || '카이가 아르센 님의 옛 방을 뒤지고 있다 하오. 네 번째 하늘의 책이 나오면 가장 먼저 알려 드리리다. 그동안 탑과 악몽에서 힘을 길러 두시오.');
  say(who, n?.idle || `지금 할 일은 [${q.n}]. ${q.d}${q.need > 1 ? ` (${prog()}/${q.need})` : ''}`);
}

// ---------- 조사 지점 ----------
// 맵의 구석진 자리들을 서로 멀찍이 떨어지게 고름. [0]은 문에서 가장 먼 곳(보물상자)
const wallAt = (m, x, y) => { const t = (m.m[y] || '')[x]; return !t || 'T~#ho'.includes(t); };
function nooks(m) {
  if (m.pts) return m.pts; const wall = (x, y) => wallAt(m, x, y), l0 = m.links[0], q = [[l0.x, l0.y]], D = new Map([[l0.x + l0.y * 99, 0]]);
  for (const l of m.links.slice(1)) { q.push([l.x, l.y]); D.set(l.x + l.y * 99, 0); }
  for (const [x, y] of q) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = X + Y * 99; if (!wall(X, Y) && !D.has(k)) { D.set(k, D.get(x + y * 99) + 1); q.push([X, Y]); } }
  const C = q.filter(([x, y]) => D.get(x + y * 99) > 5 && [-1, 0, 1].every(a => [-1, 0, 1, 2].every(b => !wall(x + a, y + b))) && !(m.spawn && hyp(x - m.spawn[0], y - m.spawn[1]) < 9)), out = [];
  while (out.length < 7 && C.length) { let b, B = -1; for (const p of C) { const v = Math.min(out.length ? 1e9 : D.get(p[0] + p[1] * 99), ...out.map(o => hyp(o[0] - p[0], o[1] - p[1]))); if (v > B) { B = v; b = p; } } if (B < 4) break; out.push(b); }
  return m.pts = out.map(([x, y]) => at(x, y));
}
const spotOf = (q, i) => { const [k, n, as = k] = q.at[i], id = q.th + k, L = nooks(MAPS[q.th + as]); return {m:id, ...L[n % L.length]}; };
const hasChest = m => !!m.mobs && !m.hb && !m.tower && !P.ch[P.map];
let spotC = null;
function spots() {  // 지금 맵에서 살펴볼 수 있는 것들
  const key = [P.map, P.q, P.qa, P.qs, P.qn, JSON.stringify(P.sd), P.ch[P.map], !!st.wv, !!st.cy, En.some(e => e.k === 'kai')].join(); if (spotC && spotC.key === key) return spotC.L;
  const m = MAPS[P.map], L = [];
  for (const [q, S] of active()) if (/look|seq|wave|duel|race|find|carry/.test(q.t) && !qDone(q, S)) q.at.forEach((_, i) => { const src = q.t === 'carry' && !i, used = src ? !!st.cy : S.qs >> i & 1 || !!st.wv; if (used && !src && !/lamp|stone|fire|crystal|lever/.test(q.obj) || q.t === 'duel' && En.some(e => e.k === q.mon)) return; const p = spotOf(q, i); if (p.m === P.map) L.push({...p, n:src ? '불씨' : q.names ? q.names[i] : q.item || q.n, obj:src ? 'fire' : q.obj, lit:src, used, side:S !== P, f:() => useSpot(q, S, i, p)}); });
  if (hasChest(m) && nooks(m)[0]) L.push({...nooks(m)[0], m:P.map, n:'보물상자', obj:'chest', chest:1, f:openChest});
  spotC = {key, L}; return L;
}
const nearSpot = () => spots().find(s => !s.used && hyp(s.x - P.x, s.y - P.y) < 20);
function useSpot(q, S, i, p) {
  if (q.t === 'wave') { st.wv = {q, S, k:0, t:.5}; return msg('몰려온다! 자리를 지켜라'); }
  if (q.t === 'duel') { En = []; const e = mkMon(q.mon, 1, p.x + 60, p.y); if (!free(e.x, e.y, e.r)) { e.x = p.x; e.y = p.y; } e.seen = 1; En.push(e); sfx('boss'); st.banner = {s:e.n, t:2}; return; }
  if (q.t === 'seq' && i !== S.qn) { S.qn = S.qs = 0; sfx('hurt'); ambush(3); return msg('순서가 틀렸다! 처음부터 다시'); }
  if (q.t === 'find' && i !== q.ok) { sfx('hurt'); ambush(4); return msg(q.no); }
  if (q.t === 'carry') { if (!i) { st.cy = {q, S}; candle(); sfx('item'); return msg('촛대에 불씨를 옮겼다. 맞으면 꺼진다!'); } if (!st.cy) return msg('불씨가 없다. 모닥불에서 먼저 불을 옮기자'); }
  if (q.t === 'race' && !st.rc) { S.qn = S.qs = 0; st.rc = {q, S, t:q.sec}; st.banner = {h:'서둘러라!', s:`${q.sec}초`, t:1.2, ok:1}; }
  S.qs |= 1 << i; S.qn++; sfx('item'); ringFx(p.x, p.y, 22, '#ffe070', .5); float(p.x, p.y - 26, `${q.names ? q.names[i] : q.item} ${S.qn}/${q.need}`, '#ffe8a0', 9);
  if (S !== P && S.qn >= q.need) msg(`의뢰 완료: ${q.n} · ${q.who}에게 돌아가자`); st.qT = .7; save();
}
// 촛불 나르기: 들고 있는 동안 주인공을 따라다니는 불꽃. 맞으면 꺼지고, 이미 켠 등불은 그대로 남음
const candle = () => mathFx({x:P.x, y:P.y, t:9, max:9, c:'#ffb040', u:f => { f.t = st.cy ? 9 : 0; f.x = P.x; f.y = P.y; }, dr:(f, now) => { const x = P.x + 9, y = P.y, h = 15 + Math.sin(now / 160); line2([[x, y, h - 9], [x, y, h - 2]], '#fff4d8', 4, 1); line2([[x, y, h], [x + Math.sin(now / 90), y, h + 9]], '#ff9030', 7, 1); line2([[x, y, h], [x, y, h + 5]], '#fff0a0', 4, 1); }});
function snuff() { st.cy = null; FX.push({k:'poof', x:P.x + 9, y:P.y, t:.4, max:.4}); msg('촛불이 꺼졌다! 모닥불에서 다시 불을 옮기자'); }
// 끝없는 서가: 별의 문을 정해진 순서(m.loop)대로 건드리면 동쪽 문이 열림. 그 자리에 그대로 서 있고, 틀리면 별이 꺼짐. 한 번 풀면(P.mz) 늘 열려 있음. 이 문을 여기서 처리했으면 true
const DIRN = {N:'북', E:'동', S:'남', W:'서'}, dirOf = (m, l) => l.y === 0 ? 'N' : l.y === m.h - 1 ? 'S' : l.x ? 'E' : 'W';
function loopGo(l) {
  const m = MAPS[P.map], d = dirOf(m, l); if (d === 'W' || P.mz && d === 'E') return false;
  P.x += {W:6, E:-6}[d] || 0; P.y += {N:6, S:-6}[d] || 0; if (st.mzL === d) return true; st.mzL = d; if (P.mz) return true;  // 문 앞으로 밀어냄. 한 번 닿을 때 한 번만
  let s = (st.mz || '') + d; while (!m.loop.startsWith(s)) s = s.slice(1);
  if (s === m.loop) { if (linkShut(l)) return false; P.mz = 1; sfx('lvl'); st.banner = {h:'별이 모두 켜졌다', s:'동쪽 문이 열렸다', t:1.8, ok:1}; save(); return true; }
  st.banner = s.length > (st.mz || '').length ? {h:'책등의 별이 켜졌다', s:`${s.length} / ${m.loop.length}`, t:1.4, ok:1} : {h:'순서가 틀렸다', s:s ? '별이 하나만 남았다' : '별이 모두 꺼졌다', t:1.4}; st.mz = s; sfx(s ? 'item' : 'sel'); return true;
}
const loopS = m => '별의 문 순서: ' + [...m.loop].map((c, i) => i < (st.mz || '').length ? '★' : DIRN[c]).join(' → ');
function openChest() {
  const m = MAPS[P.map], [x, y] = [nooks(m)[0].x, nooks(m)[0].y], i = m.tier, late = i > 8, g = late ? 5000 * (i - 8) : 150 * (i + 1); P.ch[P.map] = 1; P.gold += g; dropGold({x, y, boss:1}, g); if (late) P.shard += 6;
  if (Math.random() < .5) addBag(dropItem(mapBand(m), 'mid'), {x, y}); sfx('item'); ringFx(x, y, 28, '#ffe070', .5); msg(`보물상자! ${g}골드${late ? ' · 파편 +6' : ''}`); save();
}
const CHESTS = Object.keys(MAPS).filter(k => MAPS[k].mobs && !/_s$/.test(k));

// ---------- 몰려오는 적 ----------
function ambush(n, o) {
  const m = MAPS[P.map], z = zoneAt(P.map, P.x, P.y); if (!m.mobs) return;
  for (let k = 0, t = 0; k < n && t < 200; t++) { const a = Math.random() * 6.283, r = 52 + Math.random() * 22 + t * .3, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r; if (!free(x, y, 7) || linkAt(x, y) || z && zoneAt(P.map, x, y) !== z) continue; k++; FX.push({k:'poof', x, y, t:.4, max:.4}); En.push(Object.assign(mobAt(m, m.mobs.a[k % m.mobs.a.length], m.mobs.L[1], x, y), {ag:1, wv:1}, o)); }
}
const WAVES = 3;
function tickWave(dt) {
  const w = st.wv, L = En.filter(e => e.wv && e.hp > 0);
  if (L.length) { if ((w.s = (w.s || 0) + dt) > 14) { w.s = 0; const far = L.filter(e => hyp(e.x - P.x, e.y - P.y) > 60); En = En.filter(e => !far.includes(e)); ambush(far.length); } return; }  // 벽에 걸려 못 오는 적은 다시 곁에서
  if ((w.t -= dt) > 0) return;
  if (w.k >= WAVES) { st.wv = null; w.S.qn = 1; st.qT = .8; sfx('lvl'); return msg('막아 냈다!'); }
  w.k++; w.t = 1; w.s = 0; ambush(3 + w.k); sfx('boss'); st.banner = {h:'몰려온다!', s:`${w.k}번째 무리`, t:1.2, ok:1};
}

// ---------- 동행 ----------
const escQ = () => { const q = main(); return q && q.t === 'esc' && P.qs ? q : null; };
const escAt = q => q.back ? npcOf(q.back) : spotOf(q, 0);
function escEnter(m) { st.esc = null; if (escQ() && m.mobs && !/^$/.test(P.map.replace(m.th, ''))) later(1, () => { if (escQ()) { ambush(3); msg(`${escQ().who}을(를) 노리고 나타났다!`); } }); }

// ---------- 길 안내 ----------
// 한 맵 안에서도 벽으로 나뉘어 걸어서는 못 가는 구역이 있음 (오늘의 거리). 칸마다 구역 번호, 벽은 0
const zoneAt = (id, x, y) => {
  const m = MAPS[id], Z = m.zn ||= (() => { const z = new Uint8Array(m.w * m.h); let n = 0; for (let i = 0; i < z.length; i++) if (!z[i] && !wallAt(m, i % m.w, i / m.w | 0)) { z[i] = ++n; const q = [i]; for (const k of q) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = k % m.w + a, Y = (k / m.w | 0) + b, j = Y * m.w + X; if (X >= 0 && X < m.w && !z[j] && !wallAt(m, X, Y)) { z[j] = n; q.push(j); } } } return z; })();
  return Z[(y / TS | 0) * m.w + (x / TS | 0)] || 0;
};
function route(T, all) {  // 지금 자리에서 T([{m, x, y}]) 중 가장 가까운 곳까지: {m 도착 맵, l 다음에 지날 문, p 지날 문 모두}. all이면 이야기로 닫힌 문도 못 지남
  const z0 = zoneAt(P.map, P.x, P.y) || 1, from = new Map([[P.map + '|' + z0, null]]), Q = [[P.map, z0]];
  for (const [id, z] of Q) {
    if (T.some(t => t.m === id && (t.x == null || zoneAt(id, t.x, t.y) === z))) { let k = id + '|' + z, l = null; const p = []; while (from.get(k)) { [k, l] = from.get(k); p.unshift(l); } return {m:id, l, p}; }
    for (const l of MAPS[id].links) { const s = linkShut(l), w = zoneAt(l.to, l.tx * TS, l.ty * TS), k = l.to + '|' + w; if (from.has(k) || MAPS[l.to].tower || s === 1 || all && s || zoneAt(id, l.x * TS, l.y * TS) !== z) continue; from.set(k, [id + '|' + z, l]); Q.push([l.to, w]); }
  }
  return null;
}
const hubOf = id => { const t = id.split('_')[0]; return t === 'castle' ? 'lab' : t === 'void' ? 'star' : t; };
let goalC = null;
function goal() {  // 다음에 갈 곳: {x, y, s}. 이 맵에서 바로 할 일이면 s만
  const now = performance.now(), key = P.map + P.q + P.qa + P.qs + P.qn + !!st.cy + (st.mz || '') + P.trk + P.pri + JSON.stringify(P.sd); if (goalC && goalC.key === key && now - goalC.at < 400) return goalC.v;
  const G = guide(), side = G && G[1] !== P, v = G && goalOf(...G); goalC = {key, at:now, v:v ? {...v, q:G[0], S:G[1], side} : side && QUESTS[P.q] ? goalOf(QUESTS[P.q], P) : null}; return goalC.v;
}
// 어느 일을 안내할지: 퀘스트 창이나 지도에서 고른 것(P.trk) > 설정의 우선순위(P.pri 0 = 이야기 먼저, 나머지 = 이 테마에서 맡은 의뢰 먼저) > 이야기
const sideNow = () => sideOn().filter(q => q.t !== 'tower');
function guide() {
  const L = sideNow(), q = L.find(q => q.id === P.trk) || P.trk !== 'main' && P.pri !== 0 && L.find(q => q.th === MAPS[P.map].th);
  return q ? [q, P.sd[q.id]] : QUESTS[P.q] ? [QUESTS[P.q], P] : null;
}
const setTrk = id => { P.trk = id; const G = guide(); msg(G ? `길 안내: ${G[0].n}` : '안내할 일이 없다'); save(); };
function targets(q, S) {  // 그 일을 하러 갈 곳들 [{m, x, y}]. 다 한 의뢰는 맡긴 사람
  let T;
  if (S !== P && qDone(q, S)) T = [npcOf(q.who)];
  else if (S === P && !P.qa) T = P.q ? [] : [npcOf('촌장')];
  else if (q.t === 'talk') T = [npcOf(q.who)];
  else if (q.t === 'boss') T = [{m:Object.keys(MAPS).find(k => !MAPS[k].tower && MAPS[k].boss?.k === q.mon)}];
  else if (/kill|drop/.test(q.t)) { const A = Object.keys(MAPS).filter(k => MAPS[k].th === q.th && MAPS[k].mobs?.a.includes(q.mon)), B = A.filter(k => !/_s$/.test(k)); T = (B.length ? B : A).map(m => ({m})); }
  else if (q.t === 'esc') T = [S.qs ? escAt(q) : npcOf(q.who)];
  else T = !q.at ? [] : q.at.map((_, i) => ({...spotOf(q, i), i})).filter(p => q.t === 'carry' ? st.cy ? p.i && !(S.qs >> p.i & 1) : !p.i : !(S.qs >> p.i & 1));
  return T.filter(Boolean);
}
function placeS(q, S) {  // 어디로 가야 하는지 맵 이름으로
  const T = targets(q, S), N = [...new Set(T.map(t => MAPS[t.m].name))], h = T[0] && hubOf(T[0].m); if (!N.length) return q.t === 'tower' ? '심연의 탑' : '';
  return (S !== P && qDone(q, S) ? `${q.who}에게 보고 · ` : h !== hubOf(P.map) && MAPS[h] && !N[0].startsWith(MAPS[h].name.replace(/ 입구$/, '')) ? MAPS[h].name.replace(/ 입구$/, '') + ' · ' : '') + N.slice(0, 3).join(', ');
}
function goalOf(q, S) {
  const m = MAPS[P.map], T = m.tower ? [] : targets(q, S); if (!T.length) return null;
  const R = route(T), here = R && !R.l ? T.filter(t => t.m === P.map && (t.x == null || zoneAt(t.m, t.x, t.y) === zoneAt(P.map, P.x, P.y))) : []; if (here.length) { if (/seq|find/.test(q.t) || here[0].x == null) return {s:q.t === 'seq' ? '이 맵에서 순서대로 살펴보자' : q.t === 'find' ? '이 맵에서 하나를 골라 살펴보자' : '이 근처에 있다'}; const p = here.sort((a, b) => hyp(a.x - P.x, a.y - P.y) - hyp(b.x - P.x, b.y - P.y))[0]; return {x:p.x, y:p.y, s:'이 맵 안'}; }
  const h = hubOf(R ? R.m : T[0].m), w = npcs().find(n => n.n === '이동술사');
  if (hubOf(P.map) !== h && P.hubs.includes(h) && MAPS[h].name) { if (w) return {x:w.x, y:w.y, s:`이동술사에게 부탁해 ${MAPS[h].name}(으)로`}; if (!R) return {s:`거점의 이동술사를 통해 ${MAPS[h].name}(으)로`}; }
  if (!R || !R.l) return null; const l = R.l; if (m.loop && !P.mz && l.x) { const d = m.loop[(st.mz || '').length], k = m.links.find(k => dirOf(m, k) === d); return {x:k.x * TS + 8, y:k.y * TS + 8, s:loopS(m)}; } return {x:l.x * TS + 8, y:l.y * TS + 8, s:`${{N:'↑ 북쪽', E:'→ 동쪽', S:'↓ 남쪽', W:'← 서쪽'}[dirOf(m, l)]} 문 · ${MAPS[l.to].name}`};
}
function drawGoal(now) {  // 발밑에서 다음 목적지를 가리키는 화살표
  const G = mode === 'play' && !bossOn() && !st.wv && goal(); if (!G || G.x == null) return; const dx = G.x - P.x, dy = G.y - P.y, d = hyp(dx, dy); if (d < 34) return;
  const c = dx / d, s = dy / d, r = 25 + Math.sin(now / 220) * 2.5, p = (a, b) => S2(P.x + c * a - s * b, P.y + 3 + s * a + c * b, 1), L = [p(r + 11, 0), p(r, 7), p(r + 3, 0), p(r, -7)];
  g.save(); g.globalAlpha = .9; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 2.5; g.strokeStyle = '#3a2408'; g.stroke(); g.fillStyle = G.side ? '#6ff0c8' : '#ffd83a'; g.fill(); g.restore();
}
const npcMark = n => {  // 머리 위 표시
  const q = QUESTS[P.q]; if (q && (!P.qa && !P.q && n.n === '촌장' || P.qa && (q.t === 'talk' || q.t === 'esc' && !P.qs) && q.who === n.n)) return ['!', '#ffe040', 14];
  const S = SIDE.filter(s => s.who === n.n); if (S.some(s => P.sd[s.id] && P.sd[s.id] !== -1 && qDone(s, P.sd[s.id]))) return ['보상!', '#9f9', 9]; return S.some(sideOpen) ? ['의뢰', '#8fd8ff', 9] : null;
};
const storyRows = () => {  // 퀘스트 탭
  const q = QUESTS[P.q], S = sideOn(), on = guide()?.[0], mk = x => x === on ? '▸ ' : '', all = SIDE.filter(s => P.sd[s.id] === -1).length, c = CHESTS.filter(k => P.ch[k]).length;
  return [q ? {s:`${mk(q)}${q.n}  ${P.qa ? `${prog()}/${q.need}` : ''}`, d:P.qa ? q.d : '촌장에게 말을 걸어 보자', q, act:() => setTrk('main')} : {s:'이야기는 계속된다...', d:'카이가 아르센이 빌려 간 네 번째 하늘의 책을 찾는 중이다. 그동안 심연의 탑과 악몽에서 힘을 기르자.'}, ...q && P.qa && q.rs ? [{s:`보상: ${q.rs}`, c:'#ffe080', d:q.rs}] : [],
    ...S.map(s => ({s:`${mk(s)}의뢰 ${s.n}  ${qGot(s, P.sd[s.id])}/${s.need}`, c:'#80e0c0', d:`갈 곳: ${placeS(s, P.sd[s.id])}\n${s.who}: ${s.ask}\n보상: ${s.rs}`, q:s, S:P.sd[s.id], act:s.t === 'tower' ? null : () => setTrk(s.id)})), {s:`끝낸 의뢰 ${all}/${SIDE.length} · 보물상자 ${c}/${CHESTS.length}`, c:'#ccc', d:'의뢰는 테마 입구의 사람들이 맡긴다. 보물상자는 사냥터마다 하나씩, 길에서 가장 먼 구석에 있다.'}];
};
function questFix(p) {  // 예전 저장: 테마마다 퀘스트가 3개뿐이던 시절의 번호를 새 단계로
  p.sd ||= {}; p.ch ||= {}; p.qs |= 0;
  if (p.ql != null) { p.q = p.ql ? QI[p.ql] + 1 || 0 : 0; return p; }
  const o = p.q | 0, go = id => QI[id], step = (i, r) => { const L = CH[i].q, a = L.findIndex(q => q.sp), b = L.findIndex(q => q.t === 'boss'); return go(L[0].id) + (r ? r > 1 ? b + 1 : a + 1 : 0); };
  p.q = o < 24 ? step(o / 3 | 0, o % 3) : o === 24 ? go('k1') : o === 25 ? go('y1') : o < 35 ? step(9 + ((o - 26) / 3 | 0), (o - 26) % 3) : o === 35 ? go('v1') : go('v3');
  if (o > 25) p.sd.tw10 = p.sd.tw30 = p.sd.tw50 = -1; p.ql = p.q ? QUESTS[p.q - 1].id : ''; p.qn = p.qs = 0; p.qa = p.q ? 0 : p.qa; return p;
}
