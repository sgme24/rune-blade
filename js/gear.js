'use strict';
// ---------- 장비 ----------
// it = {slot, t:레벨 구간(착용 레벨 = t × 10), g:등급}. 강화는 장비가 아니라 부위에 붙음: P.up = {부위:수치}. 등급마다 적용되는 한도가 다름
const GRADE = [
  {n:'노말',   c:'#d8dce4', x:1,   cap:5,  sh:0},
  {n:'레어',   c:'#6ab8ff', x:1.3, cap:8,  sh:0},
  {n:'에픽',   c:'#c890ff', x:1.7, cap:12, sh:1},
  {n:'레전드', c:'#ffa040', x:3,   cap:16, sh:3},
  {n:'유니크', c:'#ffe850', x:4,   cap:20, sh:8},
  {n:'미스틱', c:'#ff6080', x:5.4, cap:25, sh:20},
];
const DROP = {  // 등급별 확률(%)
  mob:[50, 34, 13.5, 2.4, .1, 0], mob2:[15, 45, 32, 7.5, .5, 0], mid:[0, 45, 43, 11, 1, 0], boss:[0, 15, 50.2, 28, 6.5, .3], hunt:[0, 0, 45, 35, 18, 2],
  floor:[0, 25, 45.5, 22, 7, .5], abyss:[0, 0, 32, 40, 25, 3], nm1:[0, 10, 46, 32, 11, 1], nm2:[0, 0, 42, 36, 20, 2], nm3:[0, 0, 24, 42, 29, 5], nm4:[0, 0, 10, 44, 38, 8], nm5:[0, 0, 0, 42, 45, 13],
};
const BAGMAX = 30, icol = it => GRADE[it.g].c, wearLv = it => it.t * 10, canWear = it => P.lv >= wearLv(it);
const gearB = t => 4 + 8 * t + t * t / 4;  // 노말 한 벌의 공격력. 나머지 능력치는 여기에 비례
const SLOTV = {weapon:{atk:.86}, helm:{def:.15, hp:.8}, armor:{def:.42, hp:.3}, boots:{def:.14}, neck:{hp:1.8}, ring:{atk:.14, def:.14}};
const WEAPONN = ['대검', '단검', '지팡이', '활', '컴퍼스', '만년필', '건틀릿', '플라스크', '권갑'];
function mkItem(slot, t, g = 0, cls = P.cls) {
  const o = {slot, t, g, name:`${SETS[t].n} ${{weapon:WEAPONN[cls], helm:'투구', armor:'갑옷', boots:'장화', neck:'목걸이', ring:'반지'}[slot]}`};
  for (const k in SLOTV[slot]) o[k] = Math.ceil(SLOTV[slot][k] * gearB(t) * GRADE[g].x);
  if (slot === 'boots') o.spd = 4 + g * 2;
  return o;
}
const upOf = it => Math.min(P.up[it.slot] || 0, GRADE[it.g].cap);  // 이 장비에 적용되는 강화
const val = (it, k) => (it[k] || 0) + (k === 'spd' ? 0 : Math.ceil((it[k] || 0) * .05 * upOf(it)));
const power = it => gearB(it.t) * GRADE[it.g].x * (1 + .05 * upOf(it)), better = it => !P.eq[it.slot] || power(it) > power(P.eq[it.slot]);
const nm = it => `${it.name}·${GRADE[it.g].n}${upOf(it) ? ` +${upOf(it)}` : ''}`;
const itemD = it => `Lv${wearLv(it)}${canWear(it) ? '' : '부터'} · ` + [['atk', '공'], ['def', '방'], ['hp', 'HP'], ['spd', '속도']].filter(([k]) => it[k]).map(([k, n]) => `${n}+${val(it, k)}`).join(' ') + ((P.up[it.slot] || 0) > upOf(it) ? ` · 부위 +${P.up[it.slot]} 중 +${upOf(it)} 적용` : '');

// 강화: +1마다 기본 능력치 5%. +5까지 100% 성공, 실패하면 재료만 잃고 다음 확률이 10%p 오름. +11부터는 심연의 파편도 듦
const RATE = [1, 1, 1, 1, 1, .8, .7, .6, .5, .45, .5, .5, .5, .5, .5, .35, .35, .35, .35, .35, .25, .25, .25, .25, .25];
const maxUp = it => Math.min(GRADE[it.g].cap, P.bossDead ? 25 : 10), upCost = u => 30 * (u + 1) ** 2, upShard = u => Math.max(0, u - 9) * 2;
const upRate = s => Math.min(1, RATE[P.up[s] || 0] + (P.pity[s] || 0) * .1);
function enhance(s) {
  const it = P.eq[s]; if (!it) return msg('이 부위에 장비를 껴야 강화할 수 있다');
  const u = P.up[s] || 0, c = upCost(u), sh = upShard(u);
  if (u >= GRADE[it.g].cap) return msg(`${GRADE[it.g].n}은 +${GRADE[it.g].cap}까지! 더 높은 등급을 끼면 이어서 강화할 수 있다`);
  if (u >= maxUp(it)) return msg('마왕을 쓰러뜨리면 +10 너머로 강화할 수 있다');
  if (P.gold < c) return msg(`골드가 부족하다! (${c} 필요)`);
  if (P.shard < sh) return msg(`심연의 파편이 부족하다! (${sh}개 필요 · 탑, 악몽, 에픽 이상 분해)`);
  const ok = Math.random() < upRate(s); P.gold -= c; P.shard -= sh;
  if (ok) { P.up[s] = u + 1; P.pity[s] = 0; msg(`강화 성공! ${SLOTN[s]} +${u + 1}`); sfx('lvl'); }
  else { P.pity[s] = (P.pity[s] || 0) + 1; msg(`강화 실패... 다음 성공 확률 ${Math.round(upRate(s) * 100)}%`); sfx('hurt'); }
  save();
}

// 판매와 분해: 에픽부터는 심연의 파편도 나옴
const price = it => 5 * (it.t + 1) * 2 ** it.g;
function sell(i) {
  const it = P.bag.splice(i, 1)[0], sh = GRADE[it.g].sh; P.gold += price(it); P.shard += sh;
  msg(`${it.name} ${sh ? '분해' : '판매'} +${price(it)} 골드${sh ? ` · 파편 +${sh}` : ''}`); sfx('item'); save();
}
const junk = () => P.bag.filter(it => it.g < 2 && !better(it));  // 지금 낀 것보다 나은 레어는 남김
function sellJunk() {
  const l = junk(), g = l.reduce((a, it) => a + price(it), 0); P.bag = P.bag.filter(it => !l.includes(it)); P.gold += g; msg(`${l.length}개 판매 +${g} 골드`); sfx('item'); save();
}
function addBag(it, at) {  // at: 이걸 떨군 적. 있으면 바닥에 떨어졌다가 주울 때 알림
  P.bag.push(it); P.bag.sort((a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot) || power(b) - power(a));
  if (P.bag.length > BAGMAX) {  // 가득 차면 가장 싼 장비를 자동으로 정리
    const w = P.bag.reduce((a, b) => price(b) < price(a) ? b : a); sell(P.bag.indexOf(w)); if (w === it) return;
  }
  if (at) spill('loot', at.x, at.y, at.boss ? 45 : 26, {it}); else gotItem(it);
}
function gotItem(it) {
  float(P.x, P.y - 34, nm(it), icol(it)); Tx.at(-1).t = 1.1; sfx('item'); if (it.g > 2) { later(.2, () => sfx('lvl')); msg(`${GRADE[it.g].n} 획득! ${it.name}`); }
}
function rollG(src) { let r = Math.random() * 100; const w = DROP[src]; for (let g = 5; g > 0; g--) if ((r -= w[g]) < 0) return g; return w[0] ? 0 : 1; }
// 가장 약한 부위 우선 (보스와 퀘스트)
const needSlot = () => { const best = s => Math.max(0, ...[P.eq[s], ...P.bag].filter(i => i && i.slot === s).map(i => gearB(i.t) * GRADE[i.g].x)), l = SLOTS.map(best), m = Math.min(...l), w = SLOTS.filter((_, i) => l[i] === m); return w[rnd(w.length)]; };
const dropItem = (t, src, slot = needSlot()) => mkItem(slot, clamp(t, 0, SETS.length - 1), rollG(src));
// 보스가 떨구는 레벨 구간
const bandOf = id => [...THEMES, ...THEMES2].find(t => t.id === id).L[1] / 10 | 0, mapBand = m => m === MAPS.castle ? 5 : m === MAPS.void ? 8 : bandOf(m.th);
const floorBand = f => [5, 5, 6, 7, 8][(f - 1) / 10 | 0] + (f > 45 ? 1 : 0);
const nightBand = (k, l) => { const i = NBOSS.indexOf(k) - TBOSS.length; return (i < 0 ? [5, 6, 8, 12, 14] : [9, 10, 11, 13, 14])[l - 1]; };

// 테마 세트 시절(~2026-12)의 저장: 장비마다 붙던 강화를 부위로 옮기고, 강화와 세트 효과까지 친 예전 세기보다 약해지지 않는 등급으로 바꿈
function gearFix(d) {
  if (d.up) { d.pity ||= {}; for (const it of [...SLOTS.map(s => d.eq[s]), ...d.bag]) if (it && SETS[it.t]) Object.assign(it, mkItem(it.slot, it.t, it.g, d.cls)); return d; }  // 저장에 박힌 수치는 지금 배율로 다시 계산
  const all = [...SLOTS.map(s => d.eq[s]), ...d.bag].filter(Boolean), cap = Math.min(SETS.length - 1, d.lv / 10 | 0), up = {}; let sh = 0;
  for (const it of all) up[it.slot] = Math.max(up[it.slot] || 0, it.up || 0);
  for (const s in up) { for (let u = 25; u < up[s]; u++) sh += u - 9; up[s] = Math.min(25, up[s]); }
  const cv = it => {
    if (!it) return null; const u = it.up || 0, old = (14 + 7 * it.t) * (1 + .08 * (u + 2 * Math.max(0, u - 20))) * (it.t < 0 ? 1 : 1.25);
    const nat = Math.min(cap, it.t < 0 ? 0 : [1, 1, 2, 3, 3, 4, 4, 5, 8, 9, 10, 11][it.t]), f = (t, g) => gearB(t) * GRADE[g].x * (1 + .05 * Math.min(up[it.slot], GRADE[g].cap));
    for (let t = nat; t <= cap; t++) for (let g = 0; g < 6; g++) if (it.t < 0 || f(t, g) >= old) return mkItem(it.slot, t, g, d.cls);
    return mkItem(it.slot, cap, 5, d.cls);
  };
  d.eq = Object.fromEntries(SLOTS.map(s => [s, cv(d.eq[s])])); d.bag = d.bag.map(cv); d.up = up; d.pity = {}; d.shard = (d.shard || 0) + sh; d.gf = 1;
  return d;
}
