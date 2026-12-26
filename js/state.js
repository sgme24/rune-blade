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
const newSt = () => ({fx:0, fy:1, walk:0, cd:0, ci:0, ciT:0, sw:0, inv:0, scd:Array(SKN).fill(0), awT:0, kspT:0, ivT:0, thT:0, agT:0, down:0, leeB:.15, jCd:0, jB:0, buff:0, guard:0, focus:0, swift:0, shield:0, shT:0, hits:0, hitT:0, dark:0, flash:0, ult:null, cam:0, ax:0, ay:1, aimT:0, drag:null, fade:0, atk:0, roll:0, rollCd:0, fly:0, bots:[], rx:0, ry:0, after:0, edge:0, prCd:0, r0:[0, 0], rwCd:0, hist:[], histT:0, dust:0, punch:0, kick:[0, 0],
  pend:[], tq:[], esc:null, wv:null, clr:0, toast:null, banner:null, talk:null, mini:0, tab:0, cur:0, spawn:0});

const tileAt = (x, y) => (MAPS[P.map].m[y / TS | 0] || '')[x / TS | 0];
const solid = (x, y) => { const t = tileAt(x, y); return !t || 'T~#ho'.includes(t); };
const free = (x, y, r) => ![[-r,-r], [r,-r], [-r,r], [r,r]].some(([a, b]) => solid(x + a, y + b));
const MAXLV = 150, need = (l = P.lv) => Math.round(l * 60 * (l > 110 ? 1 + (l - 110) * .04 : 1));  // 이야기를 따라가면 테마의 추천 레벨에 맞게
const msg = s => { st.toast = {s, t:2}; };
const float = (x, y, s, c, sz = 9) => Tx.push({x, y, s, c, sz, t:.7});
const say = (n, s) => { st.talk = {n, s, p:0}; mode = 'talk'; sfx('sel'); };
const prog = () => { const q = QUESTS[P.q]; return q ? qGot(q, P) : 0; };

function stat() {
  const it = SLOTS.filter(s => P.eq[s]).map(s => P.eq[s]);
  const sum = k => it.reduce((a, i) => a + val(i, k), 0);
  // 직업마다 주력 스탯(main)이 공격력을 올리고, 나머지 스탯은 다른 쪽으로 강해짐 (설명: statD)
  const mag = CLS[P.cls].main === 'spi', tank = P.cls === 0;
  let atk = Math.round(2 + (mag ? P.spi * 2 + P.str * .8 : P.str * 2) + (tank ? P.def * .6 : 0) + sum('atk'));
  if (st.buff > 0) atk = Math.round(atk * (P.cls === 4 ? Math.exp(.06 * Math.min(10, st.expo - st.buff)) : 1.3));  // 오일러는 e^0.06t로 점점 세짐
  atk = Math.round(atk * (1 + (pas('atk') + eng('atk')) / 100));
  const def = Math.round((P.def + sum('def')) * (1 + pas('def') / 100)); atk += Math.round(def * trV('guts') / 100);
  let mhp = 30 + P.lv * 6 + P.def * 3 + sum('hp');
  if (P.lv >= 5) mhp = Math.round(mhp * 1.2);  // 예전 공통 지속 스킬 몫을 기본 성장으로
  mhp = Math.round(mhp * (1 + (pas('hp') + eng('hp') + (trX('guts') ? 8 : 0)) / 100) * (P.cls === 6 ? .85 : 1));  // 천재공학자는 몸이 약한 대신 로봇이 막아 줌
  const crit = .12 + (mag ? P.str * .004 : 0) + (pas('crit') + eng('crit')) / 100 + (st.focus > 0 ? .4 : 0) + (trX('crush') ? .06 : 0), over = Math.max(0, crit - 1);  // 100%를 넘은 치명타 확률은 1%당 치명타 피해 1%로
  return {atk, pow:atk + P.spi * (mag ? .25 : 1), cdr:mag ? 1 : 1 / (1 + P.spi * .008), critD:1.8 + (mag ? P.str * .005 : 0) + (pas('critD') + eng('critD') + trV('crush')) / 100 + over, def, mhp, mmp:Math.round((40 + P.spi * 2 + P.lv * 3) * (1 + pas('mp') / 100)), spd:55 + pas('spd') + eng('spd') + sum('spd') + (P.cls === 1 ? 15 : 0) + (st.swift > 0 ? 15 : 0) + (st.kspT > 0 ? trV('kspd') : 0), crit:crit - over, over};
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

function oneWeapon() {  // 예전 세이브: 직업에 맞는 무기는 '무기'로, 안 쓰던 쪽은 같은 세트·강화의 투구로
  if (!('melee' in P.eq)) return;
  const own = CLS[P.cls].mode, to = s => s === own ? 'weapon' : s === 'melee' || s === 'ranged' ? 'helm' : s;
  const cv = it => !it || to(it.slot) === it.slot ? it : {...it, slot:to(it.slot)};
  P.eq = Object.fromEntries(Object.entries(P.eq).map(([s, it]) => [to(s), cv(it)])); P.bag = P.bag.map(cv); delete P.mode;
}
function newGame(ci, hair) {
  const c = CLS[ci];
  P = {cls:ci, hair, lv:1, xp:0, pts:0, str:c.str, def:c.def, spi:c.spi, hp:1, mp:1,
       eq:{weapon:null, helm:null, armor:null, boots:null, neck:null, ring:null}, bag:[], up:{}, pity:{},
       q:0, qa:0, qn:0, qs:0, ql:'', sd:{}, ch:{}, bossDead:0, bosses:{}, home:'village', hubs:[], v:3, lab:1, rs:0, qr:1, gold:0, tw:0, shard:0, rune:0, eng:{}, tr:1, jt:0, jb:0, map:'village', x:0, y:0};
  P.eq.weapon = mkItem('weapon', 0); P.eq.helm = mkItem('helm', 0); P.bag.push(mkItem('ring', 0));
  initSkills(P); st = newSt();
  const S = stat(); P.hp = S.mhp; P.mp = S.mmp;
  goHome('village');
  say('촌장', '어서 오시오, 모험가여! 마침 밤하늘에 큰일이 났다오. 광장의 나에게 다가와 ' + (TOUCH ? '공격 버튼으로 말을 걸어 주시오.' : `클릭이나 ${keyName('A')}키로 말을 걸어 주시오.\n(메뉴 Enter / 스킬 ${['1', '2', '3'].map(keyName).join('·')} / 구르기 ${keyName('E')})`));
}
function trialGame(ci, hair, late) {  // 체험용: Lv40, 스킬 전부 만렙, 망령 에픽 +8, 화염 신전까지 이동 가능
  newGame(ci, hair); const m = CLS[ci].main;
  if (late) {  // 전직 체험: Lv100, 해왕 레전드 +16. 1~3차 시험을 이어서 볼 수 있음
    Object.assign(P, {lv:100, sk:P.sk.map((_, i) => skMax(i)), sl:[0, 1, 5], sp:0, gold:1e6, shard:300, bossDead:1, tw:50, q:QI.y1, ql:'k3', qa:1, sd:{tw10:-1, tw30:-1, tw50:-1}}); P[m] += 130; P[m === 'spi' ? 'str' : 'spi'] += 120; for (const k of [...TBOSS, 'ab9', 'kai']) P.bosses[k] = 1;
    for (const s of SLOTS) { P.eq[s] = mkItem(s, 10, 3); P.up[s] = 16; } P.hubs = ['village', 'oasis', ...THEMES.map(t => t.id), 'sky']; const S = stat(); P.hp = S.mhp; P.mp = S.mmp; initSkills(P); P.sp = spAll(P); rest(); goHome('village'); mode = 'play'; return msg('전직 체험! 마을의 전직관에게 말을 걸어 보자');
  }
  P.lv = 40; P[m] += 62; P.def += 16; P.sk = P.sk.map((_, i) => SKT[i] < 2 ? skMax(i) : 0); P.sl = [0, 1, 5]; P.sp = 0; P.tr = 1; P.gold = 20000; for (const s of SLOTS) { P.eq[s] = mkItem(s, 4, 2); P.up[s] = 8; }
  Object.assign(P, {q:QI.l1, ql:'r8', qa:1}); for (const k of [...TBOSS.slice(0, 12), 'kai']) P.bosses[k] = 1;
  P.hubs = ['village', 'oasis', 'field', 'swamp', 'snow', 'desert', 'cave', 'ruins', 'lava']; const S = stat(); P.hp = S.mhp; P.mp = S.mmp; goHome('lava'); mode = 'play'; msg('체험 시작! 스킬 바꾸기: 메뉴 → 스킬');
}
const goHome = id => goMap(id, ...MAPS[id].spawn);
function goMap(id, tx, ty) { P.x = tx * TS + 8; P.y = ty * TS + 8; enterMap(id); }
let mapN = 0;  // 맵에 들어올 때마다 +1: 쓰러져 옮겨진 뒤 이전 맵의 계산이 이어지지 않게
function enterMap(id) {
  mapN++; halt = 0; lootAll();
  P.map = id; En = []; Sh = []; FX = []; Tx = []; st.pend = []; st.fade = .3;  // 이전 맵의 예약 공격이 따라오지 않게
  const m = MAPS[id]; merc = !net && !m.job && (m.tower || m.tier > 8) ? callMerc() : null; st.hb = st.wv = st.cy = null; endRace(); st.nmL = 0;
  if (m.spawn) { P.home = id; if (!P.hubs.includes(id)) P.hubs.push(id); }  // 거점: 쓰러지면 돌아오는 곳 + 빠른 이동 목록
  if (m.job) fillExam(m); else if (m.nm) fillNight(m); else if (m.tower) fillFloor(m);
  else if (!m.safe) {
    if (m.mobs && (!huntOn(m) || MON[m.hb].rule === 'hunt')) for (let i = 0; i < m.mobs.n; i++) spawnMob();
    if (huntOn(m)) startHunt(m);
    if (m.boss && !P.bosses[m.boss.k]) En.push(mkMon(m.boss.k, 1, m.boss.x * TS + 8, m.boss.y * TS + 8));
  }
  const q = jobHard(m) * 1.15; for (const e of En) if (e.boss) { e.hp = e.mh = Math.round(e.hp * q); e.atk = Math.round(e.atk * 1.1); }  // 빈틈과 간파로 유리해진 만큼 단단하게
  netMap(m); escEnter(m);
  save();
}
function mkMon(k, L, x, y) {
  const b = MON[k], f = 1 + .35 * (L - 1), hp = Math.round(b.hp * f);
  return {...b, k, L, x, y, hp, mh:hp, atk:b.atk + L, xp:b.xp + L * 2, t:0, cd:0, slow:0, open:0, oCd:3, acd:.5 + Math.random() * 2, brk:0, grd:0, sc:2, pi:0, r:b.boss ? 7 * b.scale : 7, wt:0, wx:0, wy:0, rx:0, corr:0};
}
const mobAt = (m, k, L, x, y) => { const e = mkMon(k, L, x, y), h = m.hard || 0; e.atk += 8 * h; e.hp = e.mh = Math.round(e.hp * (1 + .09 * h)); return e; };  // 뒤 테마의 졸개일수록 단단하게
function spawnMob() {
  const m = MAPS[P.map];
  for (let i = 0; i < 60; i++) {
    const tx = 1 + rnd(m.w - 2), ty = 1 + rnd(m.h - 2);
    if (!'.,'.includes(m.m[ty][tx])) continue;
    const x = tx * TS + 8, y = ty * TS + 8;
    if (hyp(x - P.x, y - P.y) < 135) continue;
    if (m.spawn && hyp(tx - m.spawn[0], ty - m.spawn[1]) < 9) continue;  // 야영지는 안전
    const [a, b] = m.mobs.L, L = Math.min(b, a + Math.round(tx / m.w * (b - a)) + rnd(2));  // 동쪽으로 갈수록 강해짐
    En.push(mobAt(m, m.mobs.a[rnd(m.mobs.a.length)], L, x, y));
    return;
  }
}
