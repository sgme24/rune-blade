'use strict';
// ---------- 심연의 탑 ----------
// 마왕을 잡은 뒤의 도전. 50층이 마지막이고, 깨면 새 대륙(part2.js)이 열림. 한 층 = 보스 하나 (기존 보스 17종과 보스방을 그대로 씀)
// P.fl = 지금 층, P.tw = 깬 최고 층, P.shard = 심연의 파편 (+11부터의 강화 재료), P.bosses.tw = 이 층을 깼는지 (다음 층 문)
const TBOSS = THEMES.flatMap(t => [t.mid, t.boss]).concat('demon');
[...THEMES.map(t => t.id + '_b'), 'castle'].forEach((k, i) => {
  const m = MAPS[k];
  MAPS['tw' + i] = {...m, tower:1, links:[{x:0, y:m.ey, to:'village', tx:19, ty:13}, {x:m.w - 1, y:m.ey, to:'village', gate:'tw', go:1}]};
});
// 10층마다 탑의 주인들이 돌아가며 나옴
Object.assign(MON, {
  ab0: V('knight', {n:'심연의 파수꾼', c:'#e0b040', scale:3, sp:30, scol:'#ffd870', aura:'#c08020', rage:'여기서 돌아가라!', pats:['lance', 'quake', 'charge', 'lance', 'cross', 'quake']}),
  ab1: V('eye',    {n:'그림자 포식자', c:'#8078f0', scale:3, sp:34, scol:'#90a0ff', aura:'#4050ff', rage:'네 그림자는 내 것이다', pats:['blink', 'tents', 'breath', 'blink', 'spiral', 'tents']}),
  ab9: V('eye',    {n:'심연의 대군주', c:'#e0a040', scale:3, sp:26, scol:'#ffb040', aura:'#d06010', rage:'이 탑의 끝은... 시작일 뿐이다', pats:['gaze', 'quake', 'gaps', 'pull', 'lance', 'tents', 'blink']}),  // 마지막 층
  ab2: V('eye',    {n:'심연의 군주',   c:'#e050b0', scale:3, sp:22, scol:'#ff70d0', aura:'#c020a0', rage:'심연이 너를 들여다본다', pats:['gaze', 'gaps', 'tents', 'pull', 'gaps']}),
});
const TOP = 50, abyss = f => f % 10 === 0, floorK = f => f === TOP ? 'ab9' : abyss(f) ? 'ab' + (f / 10 - 1) % 3 : TBOSS[(f - 1) % TBOSS.length];
const tent = (x, y) => FX.push({k:'tent', x, y, t:.7, max:.7});
// 빛줄기: wait초 동안 가는 줄로 예고한 뒤 on초 동안 다침. 각도는 w(라디안/초)로 돎
function gazeBeam(e, a, wait, on, w = 0, L = 230, from = e) {
  const {x, y} = from, end = f => { const q = a + w * Math.max(0, f.max - f.t - wait); return [x + Math.cos(q) * L, y + Math.sin(q) * L]; };
  mathFx({x, y, t:wait + on, c:e.scol, u:f => {
    if (e.hp <= 0) return f.t = 0; if (f.t > on) return;
    if (!f.go) { f.go = 1; sfx('boom'); }
    if (segD(P.x, P.y, x, y, ...end(f)) < 9) zap(e.atk);
  }, dr:f => { const l = [[x, y], end(f)], p = 1 - (f.t - on) / wait; if (f.t > on) { line2(l, '#ff4040', 2 + p * 3, .3 + p * .5); return; } const q = Math.min(1, f.t * 6); line2(l, e.scol, 16, q * .7); line2(l, '#ffffff', 6, q); }});
}
Object.assign(PAT, {
  lance: (e, R) => { e.cast = R ? 1.7 : 1.1; const n = R ? 3 : 2; for (let i = 0; i < n; i++) later(i * .4, () => { if (e.hp <= 0) return; const a = Math.atan2(P.y - e.y, P.x - e.x); for (const o of R ? [-.4, 0, .4] : [0]) gazeBeam(e, a + o, .65, .2); }); },  // 창끝의 빛: 겨눈 자리에서 벗어나면 안전
  quake: (e, R) => { e.cast = .8; warn(e.x, e.y, 24, .7, () => { for (let i = 0; i < (R ? 3 : 1); i++) later(i * .7, () => shock(e)); }); },
  blink: (e, R) => { for (let i = 0; i < (R ? 3 : 1); i++) later(i * .95, () => {  // 등 뒤로 순간이동해 덮침
    if (e.hp <= 0) return; const T = foeT(e), a = Math.atan2(T.y - e.y, T.x - e.x), at = [[Math.cos(a) * 26, Math.sin(a) * 26], [0, 0]].map(([p, q]) => [T.x + p, T.y + q]).find(([p, q]) => free(p, q, e.r)); FX.push({k:'poof', x:e.x, y:e.y, t:.4, max:.4});
    if (at) [e.x, e.y] = at; e.cast = .8; const {x, y} = e; FX.push({k:'poof', x, y, t:.4, max:.4}); warn(x, y, 40, .75, () => { if (e.hp > 0) { aoe(x, y, 40, e.atk); tent(x - 20, y); tent(x + 20, y); } }); }); },
  tents: (e, R) => {  // 발밑과 둘레에서 솟는 촉수
    const n = R ? 9 : 5, o = Math.random() * 6.283, L = [[P.x, P.y]]; for (let i = 0; i < n; i++) L.push([P.x + Math.cos(o + i * 6.283 / n) * 46, P.y + Math.sin(o + i * 6.283 / n) * 46]);
    L.forEach(([x, y], i) => free(x, y, 3) && warn(x, y, 14, .8 + (i ? .25 : 0), () => { if (e.hp > 0) { tent(x, y); aoe(x, y, 14, e.atk); } }));
  },
  gaze:  (e, R) => { e.cast = 3.6; const w = Math.random() < .5 ? .5 : -.5, a = Math.atan2(P.y - e.y, P.x - e.x) - w, n = R ? 4 : 2; for (let i = 0; i < n; i++) gazeBeam(e, a + i * 6.283 / n, .9, 2.6, w); },  // 천천히 도는 눈빛
  gaps:  (e, R) => { for (let k = 0; k < (R ? 4 : 3); k++) later(k * .7, () => { if (e.hp <= 0) return; const a = Math.atan2(P.y - e.y, P.x - e.x) + (Math.random() - .5) * 1.6; for (let i = 4; i < 29; i++) bshot(e, a + i * 6.283 / 32, 80, .5); }); },  // 한쪽이 빈 탄막 고리
  pull:  (e, R) => {
    e.cast = 2.4; const {x, y} = e, r = R ? 84 : 70, v = R ? 34 : 26; warn(x, y, r, 2.2, () => e.hp > 0 && aoe(x, y, r, e.atk * 1.3));
    mathFx({x, y, t:2.2, G:900, R:150, dir:1, c:'#ff60d0', u:(f, dt) => { if (e.hp <= 0) return f.t = 0; const X = x - P.x, Y = y - P.y, d = hyp(X, Y); if (d < 12 || d > 170 || st.roll > 0) return; const p = P.x + X / d * v * dt, q = P.y + Y / d * v * dt; if (free(p, P.y, 4)) P.x = p; if (free(P.x, q, 4)) P.y = q; }, dr:drawSwirl('#ff60d0')});
  },
});
function shock(e) {  // 퍼지는 충격파: 구르면 통과
  if (e.hp <= 0) return; const {x, y} = e, rad = f => 12 + (f.max - f.t) * 105; sfx('boom');
  mathFx({x, y, t:1.6, c:e.scol, u:f => { if (e.hp <= 0) return f.t = 0; if (Math.abs(hyp(P.x - x, P.y - y) - rad(f)) < 7) zap(e.atk * .9); }, dr:f => { const l = arc2(x, y, rad(f), 0, 6.283), a = Math.min(1, f.t * 3); line2(l, '#ff8020', 10, a * .6); line2(l, '#fff0b0', 3, a); }});
}
const floorS = f => ({hp:Math.round(42000 * 1.055 ** (f - 1)), atk:Math.round(165 * 1.022 ** (f - 1)), xp:900 + f * 60, gold:1500 + f * 150, shard:3 + (f / 5 | 0)});
function enterFloor(f) { if (f > TOP) return goHome('sky'); P.fl = f; const i = abyss(f) ? 8 : (f - 1) % TBOSS.length >> 1; goMap('tw' + i, 1, MAPS['tw' + i].ey); }
function fillFloor(m) {  // 짝수 층은 신속·광폭, 5로 끝나는 층은 보스 둘, 10의 배수 층은 탑의 주인
  const f = P.fl, s = floorS(f), k = floorK(f), X = m.boss.x * TS + 8, Y = m.boss.y * TS + 8, twin = f % 10 === 5 && k !== 'mad', mod = abyss(f) ? '' : twin ? '쌍둥이' : f % 4 === 2 ? '신속' : f % 4 === 0 ? '광폭' : '';
  st.scd.fill(0);  // 층마다 모든 스킬이 준비된 채 시작
  P.bosses.tw = 0; m.name = `심연의 탑 ${f}층`;
  const add = (k, y, q, xp) => { const e = mkMon(k, 1, X, y), hp = Math.round(s.hp * q);
    En.push(Object.assign(e, {hp, mh:hp, atk:s.atk, xp, n:(mod ? `[${mod}] ` : '') + e.n}, mod === '신속' && {sp:e.sp * 1.4, quick:.75}, mod === '광폭' && {frenzy:1})); };
  add(k, twin ? Y - 40 : Y, twin ? .6 : abyss(f) ? 1.15 : 1, s.xp);
  if (twin) { const o = floorK(f + 3); add(o === 'mad' ? 'lich' : o, Y + 40, .6, 0); }
}
function clearFloor(e) {
  for (let k = 0; k < 5; k++) later(k * .12, () => { FX.push({k:'boom', x:e.x + rnd(40) - 20, y:e.y - rnd(30), r:16, t:.35, max:.35}); sfx('boom'); });
  st.shake = .5; freeze = .25;
  if (En.some(o => o.boss && !o.ghost && o.hp > 0)) return msg('하나 남았다!');
  En = En.filter(o => !o.sum);
  if (MAPS[P.map].job) return passExam();
  if (MAPS[P.map].nm) return clearNight();
  const s = floorS(P.fl), end = P.fl === TOP, ab = abyss(P.fl), sh = s.shard * (ab ? 2 : 1); P.bosses.tw = 1; if (end) P.bosses.ab9 = 1; P.tw = Math.max(P.tw, P.fl); P.gold += s.gold; P.shard += sh;
  const t = ab || P.fl > 10 && Math.random() < .25 ? 8 : 7, it = dropItem(t);
  addBag(it); rest(); msg(`${P.fl}층 돌파! 파편 +${sh} · ${t === 8 ? nm(it) + ' 획득!' : s.gold + '골드'} · 동쪽 문${end ? ' 너머에 새 대륙이 보인다!' : '이 열렸다'}`);
}
// 이동술사 목록: 가 본 거점 + 탑 (막히면 5층 아래부터 다시 올라 파편을 모을 수 있음)
const warpList = () => st.nmL ? nmList() : (P.tw >= TOP && !P.hubs.includes('sky') ? [{s:'새 대륙 아스테라로!', c:'#80ffd0', f:() => goHome('sky')}] : []).concat(P.hubs.map(h => ({s:MAPS[h].name, f:() => goHome(h)}))).concat(P.bossDead ? nmRow() : []).concat(P.bossDead ? [Math.min(TOP, P.tw + 1)].concat(P.tw > 5 ? Math.min(TOP, P.tw) - 4 : []).map((f, i) => ({s:`심연의 탑 ${f}층${i ? '부터 다시' : P.tw < TOP ? ' 도전' : ' 다시'}`, c:'#d8a0ff', f:() => enterFloor(f)})).concat(mercRow()) : []);
