'use strict';
// ---------- 상태 ----------
let mode = 'title', merc = null, ally = null, P = null, st = {tc:0, hc:0}, En = [], Sh = [], FX = [], Tx = [];
const keys = {};
// 저장 칸 4개. 1번 칸은 예전부터 쓰던 자리
const SAVEK = 'xion-save-v1', SLOTK = [SAVEK, SAVEK + '-2', SAVEK + '-3', SAVEK + '-4'];
const store = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
const SAVES = SLOTK.map(k => { try { const d = JSON.parse(localStorage.getItem(k)); return d && d.eq ? d : null; } catch (e) { return null; } });
let slot = (() => { try { return clamp(localStorage.getItem('xion-slot') | 0, 0, 3); } catch (e) { return 0; } })();  // 마지막으로 하던 칸
const save = () => { SAVES[slot] = P; store(SLOTK[slot], JSON.stringify(guest() ? {...P, map:P.home, x:0, y:0} : P)); store('xion-slot', slot); };
const titleSt = () => SAVES.some(d => d) ? {tc:slot, hc:0} : {pick:1, tc:0, hc:0};  // pick: 새 캐릭터의 직업 고르기
st = titleSt();
const newSt = () => ({fx:0, fy:1, walk:0, cd:0, ci:0, ciT:0, sw:0, inv:0, scd:Array(28).fill(0), awT:0, down:0, leeB:.15, jCd:0, jB:0, buff:0, guard:0, focus:0, swift:0, shield:0, shT:0, hits:0, hitT:0, dark:0, flash:0, ult:null, cam:0, ax:0, ay:1, aimT:0, drag:null, fade:0, atk:0, roll:0, rollCd:0, fly:0, bots:[], rx:0, ry:0, after:0, edge:0, prCd:0, r0:[0, 0], rwCd:0, hist:[], histT:0, dust:0, punch:0, kick:[0, 0],
  pend:[], toast:null, banner:null, talk:null, mini:0, tab:0, cur:0, spawn:0});

const tileAt = (x, y) => (MAPS[P.map].m[y / TS | 0] || '')[x / TS | 0];
const solid = (x, y) => { const t = tileAt(x, y); return !t || 'T~#ho'.includes(t); };
const free = (x, y, r) => ![[-r,-r], [r,-r], [-r,r], [r,r]].some(([a, b]) => solid(x + a, y + b));
const need = () => P.lv * 40;  // 테마마다 6레벨쯤 (퀘스트 3개 + 몬스터 30~40마리)
const msg = s => { st.toast = {s, t:2}; };
const float = (x, y, s, c, sz = 9) => Tx.push({x, y, s, c, sz, t:.7});
const say = (n, s) => { st.talk = {n, s, p:0}; mode = 'talk'; sfx('sel'); };
const prog = () => { const q = QUESTS[P.q]; return MON[q.mon].boss ? (P.bosses[q.mon] ? 1 : 0) : P.qn; };

function stat() {
  const it = SLOTS.filter(s => P.eq[s]).map(s => P.eq[s]);
  const cnt = SETS.map((_, t) => SLOTS.filter(s => P.eq[s] && P.eq[s].t === t).length), on3 = SETS.filter((_, t) => cnt[t] >= 3);
  const sum = k => it.reduce((a, i) => a + val(i, k), 0) + on3.reduce((a, o) => a + (o.s3[k] || 0), 0);
  const six = cnt.indexOf(6);
  // 직업마다 주력 스탯(main)이 공격력을 올리고, 나머지 스탯은 다른 쪽으로 강해짐 (설명: statD)
  const mag = CLS[P.cls].main === 'spi', tank = P.cls === 0;
  let atk = Math.round(2 + (mag ? P.spi * 2 + P.str * .8 : P.str * 2) + (tank ? P.def * .6 : 0) + sum('atk'));
  if (st.buff > 0) atk = Math.round(atk * (P.cls === 4 ? Math.exp(.06 * Math.min(10, st.expo - st.buff)) : 1.3));  // 오일러는 e^0.06t로 점점 세짐
  atk = Math.round(atk * (1 + (pas('atk') + eng('atk')) / 100));
  const def = Math.round((P.def + sum('def')) * (1 + pas('def') / 100));
  let mhp = 30 + P.lv * 6 + P.def * 3 + sum('hp');
  if (P.lv >= 5) mhp = Math.round(mhp * 1.2);  // 예전 공통 지속 스킬 몫을 기본 성장으로
  mhp = Math.round(mhp * (1 + (pas('hp') + eng('hp')) / 100) * (P.cls === 6 ? .85 : 1));  // 천재공학자는 몸이 약한 대신 로봇이 막아 줌
  const crit = (six === 3 ? .25 : .12) + (mag ? P.str * .004 : 0) + (pas('crit') + eng('crit')) / 100 + (st.focus > 0 ? .4 : 0), over = Math.max(0, crit - 1);  // 100%를 넘은 치명타 확률은 1%당 치명타 피해 1%로
  return {atk, pow:atk + P.spi * (mag ? .25 : 1), cdr:mag ? 1 : 1 / (1 + P.spi * .008), critD:1.8 + (mag ? P.str * .005 : 0) + (pas('critD') + eng('critD')) / 100 + over, def, mhp, mmp:Math.round((40 + P.spi * 2 + P.lv * 3) * (1 + pas('mp') / 100)), spd:55 + pas('spd') + eng('spd') + sum('spd') + (P.cls === 1 ? 15 : 0) + (st.swift > 0 ? 15 : 0), cnt, six, crit:crit - over, over};
}

const statD = k => {
  const mag = CLS[P.cls].main === 'spi';
  if (k === 'str') return mag ? '1점: 공격 +0.8 · 치명 +0.4%, 피해 +0.5%' : '1점: 공격 +2 (평타와 스킬 모두)';
  if (k === 'def') return '1점: 방어 +1 · HP +3' + (P.cls ? '' : ' · 공격 +0.6');
  return mag ? '1점: 공격 +2 · 스킬 +0.25 · MP +2' : '1점: 스킬 +1 · 스킬 대기 감소 · MP +2';
};
const resetCost = () => P.rs ? P.lv * 20 : 0;  // 스탯 초기화: 처음 한 번은 무료
function resetStats() {
  const c = resetCost(), b = CLS[P.cls], n = ['str', 'def', 'spi'].reduce((a, k) => a + P[k] - b[k], 0);
  if (!n) return msg('아직 찍은 포인트가 없다');
  if (P.gold < c) return msg(`골드가 부족하다! (${c} 필요)`);
  if (st.rsOk !== 1) { msg(`한 번 더 누르면 ${n}점을 돌려받음`); st.rsOk = 1; return; }
  st.rsOk = 0; P.gold -= c; P.rs = 1; P.pts += n; for (const k of ['str', 'def', 'spi']) P[k] = b[k];
  const S = stat(); P.hp = Math.min(P.hp, S.mhp); P.mp = Math.min(P.mp, S.mmp); msg(`포인트 ${n}점을 돌려받았다!`); sfx('lvl'); save();
}

function mkItem(slot, t, cls = P.cls) {
  const k = t < 0 ? 1 : 2, L = 6 * (t + 1), base = {weapon:['대검','단검','지팡이','활','컴퍼스','만년필','건틀릿','플라스크','권갑'][cls], helm:'투구', armor:'갑옷', boots:'장화', neck:'목걸이', ring:'반지'}[slot];
  return {slot, t, up:0, name:(t < 0 ? '낡은 ' : SETS[t].n + ' ') + base,
    ...{weapon:{atk:(near1(cls) ? 3 : 2) * k + L}, helm:{def:k + (t + 1), hp:5 * k + L}, armor:{def:2 * k + (L >> 1), hp:5 * k}, boots:{def:k + (t + 1), spd:4 * k}, neck:{hp:10 * k + L * 2}, ring:{atk:k * (t + 2) >> 1, def:k * (t + 2) >> 1}}[slot]};
}
// 강화: +1마다 기본 능력치 8%, +21부터는 24% (속도 제외). +5까지 100% 성공, 이후 실패하면 골드만 잃음
// 마왕을 잡으면 한도 없음: 11부터는 심연의 파편이 더 들고 반드시 성공, 21부터는 골드가 가파르게 비싸짐
const maxUp = () => P.bossDead ? Infinity : 10, upShard = it => Math.max(0, it.up - 9), RATE = [1, 1, 1, 1, 1, .8, .6, .5, .4, .3];
const val = (it, k) => (it[k] || 0) + (k === 'spd' ? 0 : Math.ceil((it[k] || 0) * .08 * (it.up + 2 * Math.max(0, it.up - 20))));
const nm = it => it.name + (it.up ? ` +${it.up}` : '');
const upUnit = it => Math.max(4, 14 * (it.t + 1)), upCost = it => upUnit(it) * (it.up + 1) * Math.max(1, it.up - 18);
const worth = it => 5 * (it.t + 2) + (upUnit(it) * it.up * (it.up + 1) >> 2);  // 기본 + 강화비 절반
const price = it => worth(it) - (upUnit(it) * (it.inh || 0) * ((it.inh || 0) + 1) >> 2);  // 판매가: 공짜로 이어받은 강화는 뺌
function dropItem(t, slot = needSlot(t)) {  // 심연부터의 장비는 지금 낀 장비의 강화를 이어받음
  const it = mkItem(slot, t); if (t >= 8) it.up = P.eq[slot]?.up || 0; if (it.up) it.inh = it.up; return it;
}

const needSlot = t => { const own = SLOTS.map(s => P.eq[s]).concat(P.bag), no = SLOTS.filter(s => !own.some(i => i && i.t === t && i.slot === s)); return no.length ? no[rnd(no.length)] : SLOTS[rnd(6)]; };  // 아직 없는 부위 우선
function enhance(it) {
  if (it.up >= maxUp()) return msg('마왕을 쓰러뜨리면 +10 너머로 강화할 수 있다');
  const c = upCost(it); if (P.gold < c) return msg(`골드가 부족하다! (${c} 필요)`);
  const sh = upShard(it); if (P.shard < sh) return msg(`심연의 파편이 부족하다! (${sh}개 필요 · 심연의 탑)`);
  P.gold -= c; P.shard -= sh;
  if (sh || Math.random() < RATE[it.up]) { it.up++; msg(`강화 성공! ${nm(it)}`); sfx('lvl'); } else { msg('강화 실패... 장비는 무사하다'); sfx('hurt'); }
  save();
}
function sell(i) { const it = P.bag.splice(i, 1)[0]; P.gold += price(it); msg(`${nm(it)} 판매 +${price(it)} 골드`); sfx('item'); save(); }
const itemD = it => [['atk','공'], ['def','방'], ['hp','HP'], ['spd','속도']].filter(([k]) => it[k]).map(([k, n]) => `${n}+${val(it, k)}`).join(' ') + (it.t >= 0 ? ` [${SETS[it.t].n} 세트]` : '');
function addBag(it) {
  P.bag.push(it);
  if (P.bag.length > 16) {  // 가득 차면 가장 싼 장비를 자동 판매 (퀘스트 보상이 사라지지 않게)
    const w = P.bag.reduce((a, b) => worth(b) < worth(a) ? b : a); sell(P.bag.indexOf(w)); if (w === it) return;
  }
  float(P.x, P.y - 22, it.name, icol(it)); sfx('item');
}

function oneWeapon() {  // 예전 세이브: 직업에 맞는 무기는 '무기'로, 안 쓰던 쪽은 같은 세트·강화의 투구로
  if (!('melee' in P.eq)) return;
  const own = CLS[P.cls].mode, to = s => s === own ? 'weapon' : s === 'melee' || s === 'ranged' ? 'helm' : s;
  const cv = it => !it || to(it.slot) === it.slot ? it : it.t == null ? {...it, slot:to(it.slot)} : {...mkItem(to(it.slot), it.t), up:it.up || 0};
  P.eq = Object.fromEntries(Object.entries(P.eq).map(([s, it]) => [to(s), cv(it)])); P.bag = P.bag.map(cv); delete P.mode;
}
function newGame(ci, hair) {
  const c = CLS[ci];
  P = {cls:ci, hair, lv:1, xp:0, pts:0, str:c.str, def:c.def, spi:c.spi, hp:1, mp:1,
       eq:{weapon:null, helm:null, armor:null, boots:null, neck:null, ring:null}, bag:[],
       q:0, qa:0, qn:0, bossDead:0, bosses:{}, home:'village', hubs:[], v:3, lab:1, rs:0, qr:1, gold:0, tw:0, shard:0, rune:0, eng:{}, tr:1, jt:0, jb:0, map:'village', x:0, y:0};
  P.eq.weapon = mkItem('weapon', -1); P.eq.helm = mkItem('helm', -1); P.bag.push(mkItem('ring', -1));
  initSkills(P); st = newSt();
  const S = stat(); P.hp = S.mhp; P.mp = S.mmp;
  goHome('village');
  say('촌장', '어서 오시오, 모험가여! 세상 곳곳에서 마물의 우두머리들이 깨어나 큰일이오. 광장의 나에게 다가와 ' + (TOUCH ? '공격 버튼으로 말을 걸어 주시오.' : `클릭이나 ${keyName('A')}키로 말을 걸어 주시오.\n(메뉴 Enter / 스킬 ${['1', '2', '3'].map(keyName).join('·')} / 구르기 ${keyName('E')})`));
}
function trialGame(ci, hair, late) {  // 체험용: Lv40, 스킬 전부 만렙, 유적 장비 +8, 화염 신전까지 이동 가능
  newGame(ci, hair); const m = CLS[ci].main;
  if (late) {  // 전직 체험: Lv100, 천공 장비 +20. 1~3차 시험을 이어서 볼 수 있음
    Object.assign(P, {lv:100, sk:P.sk.map((_, i) => skMax(i)), sl:[0, 1, 5], sp:0, gold:1e6, shard:300, bossDead:1, tw:50, q:25}); P[m] += 130; P[m === 'spi' ? 'str' : 'spi'] += 120; for (const k of [...TBOSS, 'ab9']) P.bosses[k] = 1;
    for (const s of SLOTS) P.eq[s] = {...mkItem(s, 9), up:20}; P.hubs = ['village', 'oasis', ...THEMES.map(t => t.id), 'sky']; const S = stat(); P.hp = S.mhp; P.mp = S.mmp; initSkills(P); P.sp = spAll(P); rest(); goHome('village'); mode = 'play'; return msg('전직 체험! 마을의 전직관에게 말을 걸어 보자');
  }
  P.lv = 40; P[m] += 62; P.def += 16; P.sk = P.sk.map((_, i) => SKT[i] < 2 ? skMax(i) : 0); P.sl = [0, 1, 5]; P.sp = 0; P.tr = 1; P.gold = 20000; for (const s of SLOTS) P.eq[s] = {...mkItem(s, 5), up:8};
  P.hubs = ['village', 'oasis', 'field', 'swamp', 'snow', 'desert', 'cave', 'ruins', 'lava']; const S = stat(); P.hp = S.mhp; P.mp = S.mmp; goHome('ruins'); mode = 'play'; msg('체험 시작! 스킬 바꾸기: 메뉴 → 스킬');
}
const goHome = id => goMap(id, ...MAPS[id].spawn);
function goMap(id, tx, ty) { P.x = tx * TS + 8; P.y = ty * TS + 8; enterMap(id); }
// 장비 등급: 1부에서 권장 세트보다 평균 몇 단계 낡았는지 (0~3). 한 단계마다 주는 피해 -20%, 받는 피해 +30%
const gearLack = () => { const m = MAPS[P.map]; return m.tower || m.need == null ? 0 : clamp(m.need - SLOTS.reduce((a, s) => a + (P.eq[s] ? P.eq[s].t : -1), 0) / 6, 0, 3); };
let mapN = 0;  // 맵에 들어올 때마다 +1: 쓰러져 옮겨진 뒤 이전 맵의 계산이 이어지지 않게
function enterMap(id) {
  mapN++; halt = 0;
  P.map = id; En = []; Sh = []; FX = []; Tx = []; st.pend = []; st.fade = .3;  // 이전 맵의 예약 공격이 따라오지 않게
  const m = MAPS[id]; merc = !net && !m.job && (m.tower || m.tier > 8) ? callMerc() : null; st.hb = null; st.nmL = 0;
  if (m.spawn) { P.home = id; if (!P.hubs.includes(id)) { P.hubs.push(id); if (m.intro) say('안내인', m.intro); } }  // 거점: 쓰러지면 돌아오는 곳 + 빠른 이동 목록
  if (m.job) fillExam(m); else if (m.nm) fillNight(m); else if (m.tower) fillFloor(m);
  else if (!m.safe) {
    if (m.mobs && (!huntOn(m) || MON[m.hb].rule === 'hunt')) for (let i = 0; i < m.mobs.n; i++) spawnMob();
    if (huntOn(m)) startHunt(m);
    if (m.boss && !P.bosses[m.boss.k]) En.push(mkMon(m.boss.k, 1, m.boss.x * TS + 8, m.boss.y * TS + 8));
    const q = gearLack(); if (q >= .5) st.pend.push({t:.6, f:() => msg(`${SETS[m.need].n} 세트 권장! 주는 피해 -${Math.round(q * 20)}% 받는 피해 +${Math.round(q * 30)}%`)});
  }
  const q = jobHard(m) * 1.15; for (const e of En) if (e.boss) { e.hp = e.mh = Math.round(e.hp * q); e.atk = Math.round(e.atk * 1.1); }  // 빈틈과 간파로 유리해진 만큼 단단하게
  netMap(m);
  save();
}
function mkMon(k, L, x, y) {
  const b = MON[k], f = 1 + .35 * (L - 1), hp = Math.round(b.hp * f);
  return {...b, k, L, x, y, hp, mh:hp, atk:b.atk + L, xp:b.xp + L * 2, t:0, cd:0, slow:0, open:0, oCd:3, acd:.5 + Math.random() * 2, brk:0, grd:0, sc:2, pi:0, r:b.boss ? 7 * b.scale : 7, wt:0, wx:0, wy:0, rx:0, corr:0};
}
function spawnMob() {
  const m = MAPS[P.map];
  for (let i = 0; i < 60; i++) {
    const tx = 1 + rnd(m.w - 2), ty = 1 + rnd(m.h - 2);
    if (!'.,'.includes(m.m[ty][tx])) continue;
    const x = tx * TS + 8, y = ty * TS + 8;
    if (hyp(x - P.x, y - P.y) < 135) continue;
    if (m.spawn && hyp(tx - m.spawn[0], ty - m.spawn[1]) < 9) continue;  // 야영지는 안전
    const [a, b] = m.mobs.L, L = Math.min(b, a + Math.round(tx / m.w * (b - a)) + rnd(2));  // 동쪽으로 갈수록 강해짐
    const e = mkMon(m.mobs.a[rnd(m.mobs.a.length)], L, x, y), h = m.hard || 0; e.atk += 8 * h; e.hp = e.mh = Math.round(e.hp * (1 + .09 * h)); En.push(e);
    return;
  }
}
