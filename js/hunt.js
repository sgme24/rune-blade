'use strict';
// ---------- 현상수배 ----------
// 테마마다 샛길(_s)에 한 번뿐인 우두머리. 규칙 4가지: hunt 졸개를 잡으면 등장, timer 제한 시간, twin 둘이 함께, guard 호위가 있는 동안 단단함
const HUNTS = [
  ['외눈 늑대왕', 'hunt', ['charge', 'jump', 'charge', 'ring'], '#c08040'], ['핏빛 박쥐 여제', 'timer', ['charge', 'spiral', 'ring'], '#d02040'], ['쌍둥이 서리귀', 'twin', ['jump', 'rain'], '#60c0ff'],
  ['모래폭풍의 아누비스', 'hunt', ['line', 'cross', 'charge'], '#e0b040'], ['묘지기 흡혈왕', 'guard', ['spiral', 'charge', 'breath'], '#9040e0'], ['잿빛 날개 가고일', 'timer', ['line', 'breath', 'charge'], '#60e0c0'],
  ['쇠사슬 발록', 'guard', ['jump', 'rain', 'cross'], '#ff5020'], ['실험체 제로', 'twin', ['charge', 'ring', 'jump'], '#60ff80'],
  ['날개 꺾인 대천사', 'hunt', ['line', 'beams', 'cross', 'charge'], '#ffe080'], ['산호 처형자', 'timer', ['charge', 'tide', 'jump'], '#40f0d0'], ['이름 없는 별', 'guard', ['stars', 'charge', 'lance'], '#b080ff'], ['멈춘 시간의 쌍둥이', 'twin', ['charge', 'echo', 'jump'], '#60e8d0'], ['이름이 지워진 기사', 'guard', ['charge', 'seal', 'lines'], '#ff6070'],
], HUNTN = 10, huntT = i => i > 7 ? 100 : 60;
const HTHEME = [...THEMES, ...THEMES2], HRULE = {hunt:`졸개 ${HUNTN}마리를 잡으면 나타남`, timer:'제한 시간 안에 토벌', twin:'둘을 모두 토벌', guard:'호위를 먼저 쓰러뜨리자'};
HUNTS.forEach(([n, rule, pats, c], i) => {
  const t = HTHEME[i], mob = t.mob.at(-1), a = MON[t.mid], b = MON[t.boss], k = 'h' + i;
  MON[k] = {...MON[mob], n, c, boss:1, scale:2, bs:1.8, sp:32, rule, pats, scol:c, aura:c, xp:a.xp, hp:Math.round(a.hp * {hunt:1.1, timer:.9, twin:.65, guard:.9}[rule] * (i > 7 ? 1 : i ? 2.2 : 1.6)), atk:Math.round((a.atk + b.atk) / 2)};
  AT['b_' + k] = AT['m_' + mob]; MAPS[t.id + '_s'].hb = k;  // 그림은 그 소굴의 졸개를 크게
});
for (const t of HTHEME) MON[t.boss].rec = t.L[1] + (t.L[1] < 80 ? 2 : 0);  // 보스 권장 레벨
MON.demon.rec = 53; MON.void.rec = 80; const recS = k => MON[k]?.rec && !P.bosses[k] ? ` · 권장 Lv${MON[k].rec}` : '';
const huntOn = m => m.hb && !P.bosses[m.hb];
function huntBoss(m) {
  const b = MON[m.hb], X = 15 * TS + 8, Y = 8 * TS + 8, add = (x, y) => En.push(Object.assign(mkMon(m.hb, 1, x, y), {hb:b.rule}));
  if (b.rule === 'twin') { add(X - 40, Y); add(X + 40, Y); } else add(X, Y);
  if (b.rule === 'guard') for (let i = 0; i < 4; i++) { const e = mkMon(m.mobs.a[0], m.mobs.L[1], X + Math.cos(i * 1.571 + .785) * 40, Y + Math.sin(i * 1.571 + .785) * 32), h = m.hard || 0; e.hp = e.mh = Math.round(e.hp * (1 + .09 * h) * 3); e.atk += 8 * h; e.grd = 1; En.push(e); }
}
function startHunt(m) {
  const i = +m.hb.slice(1), b = MON[m.hb]; st.hb = {k:m.hb, n:0, t:huntT(i)};
  if (b.rule !== 'hunt') huntBoss(m);
  later(.7, () => msg(`현상수배! ${b.n} · ${HRULE[b.rule]}`));
}
const guarded = e => e.hb === 'guard' && En.some(o => o.grd && o.hp > 0);
function huntKill() {  // 졸개를 충분히 잡으면 나머지는 달아나고 우두머리가 나옴
  const h = st.hb, m = MAPS[P.map]; if (MON[h.k].rule !== 'hunt' || h.n >= HUNTN || ++h.n < HUNTN) return;
  for (const e of En) if (e.hp > 0) FX.push({k:'poof', x:e.x, y:e.y, t:.4, max:.4}); En = En.filter(e => e.hp <= 0);
  sfx('boss'); later(.8, () => { huntBoss(m); pix('dark', 15 * TS + 8, 8 * TS + 12, {s:.8, t:1.3}); });
}
function tickHunt(dt) {
  const h = st.hb; if (MON[h.k].rule !== 'timer') return;
  const e = En.find(e => e.hb); if (!e || !e.seen || (h.t -= dt) > 0) return;
  FX.push({k:'poof', x:e.x, y:e.y, t:.5, max:.5}); En = En.filter(o => o !== e); st.hb = null; msg(`${e.n}이(가) 달아났다! 샛길에 다시 들어오면 또 나타난다`);
}
const huntS = () => { const h = st.hb, b = MON[h.k], g = En.filter(o => o.grd && o.hp > 0).length; return `현상수배 ${b.n}` + (b.rule === 'hunt' && h.n < HUNTN ? ` · 졸개 ${h.n}/${HUNTN}` : b.rule === 'timer' ? ` · ${Math.ceil(h.t)}초` : g ? ` · 호위 ${g}` : ''); };
function huntDone(e) {  // 보상은 한 번뿐
  const i = +e.k.slice(1), g = 200 * (i + 1) * (i > 7 ? 5 : 1), sh = i > 7 ? 30 : 0; st.hb = null; P.gold += g; P.shard += sh; P.sp++; P.pts++; P.rune++;
  msg(`${e.n} 토벌! ${g}골드${sh ? ` 파편 +${sh}` : ''} 스킬P+1 스탯P+1 각인석+1`);
}
const huntRows = () => { const l = HTHEME.map((t, i) => [t, MON['h' + i], P.bosses['h' + i], i]).filter(([t]) => P.hubs.includes(t.id)); return l.length ? [{s:`현상수배  ${HUNTS.filter((_, i) => P.bosses['h' + i]).length}/${HUNTS.length}`, c:'#ffb060', d:'사냥터 갈림길의 샛길에 숨은 우두머리. 스킬P·스탯P·각인석 +1'}, ...l.map(([t, b, ok]) => ({s:`  ${ok ? '✓' : '·'} ${t.sub[2]}: ${b.n}`, c:ok ? '#7f9' : '#ccc', d:ok ? '토벌 완료' : HRULE[b.rule]}))] : []; };

// ---------- 악몽 재도전 ----------
// 마왕을 잡은 뒤, 이미 쓰러뜨린 보스를 ★1~5로 다시. 탑처럼 져도 잃는 것이 없고 용병과 함께 감. P.nm = {보스:깬 별}, P.nl = 지금 별
const NBOSS = [...TBOSS, ...THEMES2.flatMap(t => [t.mid, t.boss]), 'void'];
for (const k of NBOSS) {
  const m = MAPS[Object.keys(MAPS).find(id => MAPS[id].boss?.k === k && !MAPS[id].tower)];
  MAPS['nm_' + k] = {...m, tower:1, nm:k, links:[{x:0, y:m.ey, to:'village', tx:19, ty:13}, {x:m.w - 1, y:m.ey, to:'village', gate:'nm', tx:19, ty:13}]};
}
// 별마다 [체력(천), 공격력]. 권장 레벨: 1부 보스 52·66·82·120·140, 2부 보스 95·105·115·130·145. 2부는 보스마다 단단함이 달라 배율(N2)을 곱함
const NM1 = [[240, 210], [480, 290], [680, 400], [4200, 850], [7000, 1080]], NM2 = [[850, 560], [1300, 640], [1700, 720], [3000, 900], [5000, 1150]], N2 = {n0:.6, n1:.7, n2:.8, aurel:.95, kraken:1.05, nebdr:1.2, n3:1.25, count:1.4, n4:1.5, binder:1.6, void:1.6};
const nmS = (k, l) => { const p = NBOSS.indexOf(k) >= TBOSS.length, [h, a] = (p ? NM2 : NM1)[l - 1], q = N2[k] || 1; return {hp:Math.round(h * 1000 * (p ? q : 1)), atk:Math.round(a * (p ? .85 + q * .15 : 1)), xp:p ? 2500 + 1000 * l : [1260, 2220, 3300, 5000, 6500][l - 1], gold:(p ? 15000 : 3000) * l * (l > 3 ? 2 : 1), shard:(p ? 15 : 8) * l}; };
const NMOD = [['광폭', []], ['신속', ['quake', 'lance']], ['악몽', ['quake', 'tents', 'gaps']], ['멸망', ['quake', 'lance', 'gaze']], ['종말', ['gaze', 'tents', 'gaps', 'lance']]];  // 별마다 붙는 성질과 새로 배우는 기술
function enterNight(k) { P.nl = Math.min(NMOD.length, (P.nm?.[k] || 0) + 1); goMap('nm_' + k, 1, MAPS['nm_' + k].ey); }
function fillNight(m) {
  const l = P.nl, s = nmS(m.nm, l), e = mkMon(m.nm, 1, m.boss.x * TS + 8, m.boss.y * TS + 8), [mod, more] = NMOD[l - 1]; st.scd.fill(0); P.bosses.nm = 0; m.name = `악몽 ${'★'.repeat(l)}`;
  En.push(Object.assign(e, {hp:s.hp, mh:s.hp, atk:s.atk, xp:s.xp, n:`[${mod}] ${e.n}`, pats:[...e.pats, ...more.filter(p => !e.pats.includes(p))], aura:e.aura || '#a02060'}, l !== 2 && {frenzy:1}, l > 1 && {sp:e.sp * 1.25, quick:l > 3 ? .7 : .8}));
}
function clearNight(e) {
  const k = MAPS[P.map].nm, l = P.nl, s = nmS(k, l), first = (P.nm?.[k] || 0) < l, q = first ? 1 : .5, sh = Math.round(s.shard * q), gd = s.gold * q;
  P.bosses.nm = 1; P.nm = {...P.nm, [k]:Math.max(P.nm?.[k] || 0, l)}; P.gold += gd; dropGold(e, gd); P.shard += sh; const rn = first || l > 2 ? 1 : 0, pt = first && l > 2 ? l - 2 : 0; P.rune += rn; P.pts += pt;
  const it = dropItem(nightBand(k, l), 'nm' + l); addBag(it, e); rest(); msg(`악몽 ${'★'.repeat(l)} 돌파! ${nm(it)} · 파편 +${sh}${rn ? ' · 각인석 +1' : ''}${pt ? ` · 스탯P+${pt}` : ''}`);
}
const nmStar = k => { const n = P.nm?.[k] || 0; return '★'.repeat(n) + '☆'.repeat(NMOD.length - n); };
const nmList = () => NBOSS.filter(k => P.bosses[k]).map(k => ({s:`${nmStar(k)} ${MON[k].n}`, c:P.nm?.[k] >= NMOD.length ? '#ffe070' : '#ff9ac0', f:() => enterNight(k)}));
const nmRow = () => ({s:'악몽 재도전', c:'#ff9ac0', f:() => { mode = 'warp'; st.nmL = 1; st.cur = 0; }});
