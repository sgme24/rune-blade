'use strict';
// ---------- 갈래마다 고르는 스킬 9개 (P.sk 28~36번) ----------
// 28번 = 2차의 세 번째 기술 (버티기). 29~31 1차, 32·33 2차, 34~36 3차 = 특기: 보스용·사냥용·생존용 가운데 골라 찍음. Lv10이면 효과가 하나 더 생김
// 모두 찍으려면 310점이 들어서 끝까지 키워도 절반만 찍음
const TGN = {b:['보스', '#c03828'], h:['사냥', '#2c8a34'], s:['생존', '#2c62b0']};
const TRAIT = {  // 종류: [용도, 1레벨당 수치, 설명 (#에 수치가 들어감), Lv10 효과]
  boss:['b', 1.2, '보스에게 주는 피해 +#%', '보스에게 치명타 확률 +10%'],
  last:['b', 2, 'HP 35% 아래인 적에게 피해 +#%', 'HP 절반 아래부터 적용'],
  gap:['b', 4, '빈틈을 보인 적에게 피해 +#%', '빈틈 동안 스킬 대기시간이 두 배로 빨리 참'],
  duel:['b', 1.3, '곁에 적이 하나뿐이면 피해 +#%', '그때 받는 피해 -15%'],
  edge:['b', 3, '간파한 뒤의 피해 +#%', '간파 효과가 1.5초 더 감'],
  heavy:['b', 1.6, '스킬 피해 +#%, 대신 MP를 그 1.5배만큼 더 씀', '15% 확률로 MP가 들지 않음'],
  ult:['b', 3, '궁극기 피해 +#%', '궁극기 대기시간 -20%'],
  crush:['b', 2.5, '치명타 피해 +#%', '치명타 확률 +6%'],
  mob:['h', 3, '졸개에게 주는 피해 +#%', '졸개에게 치명타 확률 +20%'],
  boom:['h', .2, '쓰러진 졸개가 터져 둘레에 공격력의 #배 피해', '폭발이 1.5배 넓어짐'],
  kcd:['h', .05, '졸개를 쓰러뜨리면 모든 스킬 대기 -#초', '쓰러뜨릴 때 MP 3% 회복'],
  crowd:['h', .7, '곁의 적 하나마다 피해 +#% (다섯까지)', '여덟까지 셈'],
  gold:['h', 5, '몬스터 골드 +#%', '졸개가 장비를 떨어뜨릴 확률 두 배'],
  kspd:['h', 1.5, '졸개를 쓰러뜨리면 4초 동안 속도 +#', '그동안 피해 +20%'],
  bolt:['h', 6, '때릴 때 20% 확률로 옆의 적에게 피해의 #%가 튐', '둘에게 튐'],
  basic:['h', 6, '평타 피해 +#%', '네 번째 평타에 충격파'],
  first:['h', 3, 'HP 80% 위인 적에게 피해 +#%', '그때 치명타 확률 +25%'],
  cut:['s', 1, '받는 피해 -#%', 'HP 35% 아래면 15% 더 줄어듦'],
  regen:['s', .05, '1초마다 최대 HP의 #% 회복', 'HP 35% 아래면 세 배'],
  klife:['s', .25, '졸개를 쓰러뜨리면 HP #% 회복', '간파하면 HP 8% 회복'],
  aegis:['s', 2.5, 'HP 30% 아래가 되면 최대 HP의 #% 보호막 (45초마다)', '그때 2초 무적'],
  roll:['s', 2.5, '구르기 대기 -#%', '구를 때 무적이 0.15초 길어짐'],
  mana:['s', 2, '받는 피해의 #%를 MP로 대신 받음', 'MP가 절반 위면 피해 +6%'],
  thorn:['s', .4, '맞으면 둘레에 공격력의 #배로 되갚음 (1초마다)', '맞은 적이 2초 느려짐'],
  ward:['s', .3, '스킬을 쓸 때마다 최대 HP의 #% 보호막', '보호막이 있으면 피해 +6%'],
  guts:['s', 2.5, '방어력의 #%만큼 공격력이 오름', '최대 HP +8%'],
  inv:['s', .04, '맞은 뒤 무적이 #초 길어짐', '맞은 뒤 2초 동안 피해 +15%'],
};
// 갈래마다 [29번부터 36번까지의 '이름:종류', 28번 기술 (이름, 배율, 설명, 진화 이름, 진화 설명, 그림, 공식), {sh 보호막 %, hl 회복 %, gd 받는 피해 -40% 초}, 피해 보정]
const TBR = [
  ['숨통 끊기:last 피의 폭발:boom 적의 피:klife 찢는 칼날:crush 난전의 달인:crowd 아수라의 격노:ult 살육의 질주:kspd 죽지 않는 분노:aegis',
    ['피의 갑옷', .9, '둘레의 피를 빨아 보호막을 두름', '핏빛 용갑', '피를 다 빨면 갑옷이 터지듯 폭발', 'bloodmail'], {sh:12}, 1.25],
  ['정정당당:duel 어둠 정화:mob 빛의 응징:thorn 악을 꿰뚫는 눈:boss 축복받은 검:basic 심판의 때:gap 번지는 빛:boom 신앙의 갑옷:guts',
    ['수호의 날개', 1, '빛의 날개로 HP 회복, 받는 피해 -40%', '대천사의 날개', '날개를 접으며 빛이 폭발', 'wings'], {hl:9, gd:3}, 1.5],
  ['동맥 찌르기:crush 기습:first 그림자 구르기:roll 마무리 칼질:last 연속 암살:kcd 받아 찌르기:edge 소매치기:gold 잔영 회피:inv',
    ['허물벗기', 3, '뒤로 빠지고, 남긴 허물이 터짐', '세 겹 허물', '허물 두 개가 더 터짐', 'husk'], {sh:10}, 1.9],
  ['틈새의 환영:gap 번지는 환영:bolt 거울 껍질:ward 지나친 환술:heavy 바람 같은 걸음:kspd 만 개의 칼날:ult 군무:crowd 안개 걸음:roll',
    ['거울 방패', .75, '도는 거울이 막고 벰', '깨진 거울', '거울이 깨지며 조각이 사방으로', 'mirrors'], {sh:12}, 1.3],
  ['과열된 마력:heavy 옮겨붙는 불:boom 마나로 태우기:mana 거인 태우기:boss 들불:mob 폭염:crush 꺼지지 않는 불씨:kcd 온기:regen',
    ['불사조의 깃', 1, '불새가 날아오르며 HP 회복', '불사조', '재에서 한 번 더 타올라 폭발', 'phoenix'], {hl:12}, 1.1],
  ['얼어붙은 틈:gap 눈사태:crowd 얼음 살결:cut 고요한 결투:duel 서리 번짐:bolt 깨뜨리기:last 첫서리:first 얼음 고치:aegis',
    ['얼음 성벽', .85, '얼음벽이 솟아 밀어내고 보호막', '빙하 성벽', '벽이 깨지며 얼음 창 10개', 'icewall'], {sh:12}, 1.8],
  ['거물 사냥:boss 먼저 쏘기:first 물러나 쏘기:roll 한 점의 틈:gap 빠른 시위:basic 심장 맞히기:crush 다음 표적:kcd 바람 타기:inv',
    ['매복', 1.1, '풀숲에 숨어 저절로 쏨, 받는 피해 -40%', '숨은 사수', '10발로 늘어남', 'camo'], {sh:6, gd:3}],
  ['외나무다리:duel 사냥꾼의 몫:gold 사냥감 손질:klife 몰이의 끝:last 가시 씨앗:boom 짐승의 감:edge 무리 사냥:mob 숲의 숨결:regen',
    ['가시 울타리', .8, '가시 덩굴이 둘러 묶고 막음', '가시 요새', '덩굴이 한꺼번에 조여 폭발', 'thorns'], {sh:12}, 1.3],
  ['0으로 수렴:last 점화식:kcd 부분적분:mana 주요항:boss 무한합:crowd 영점 정리:ult 초깃값:first 유계 조건:ward',
    ['엡실론-델타', .85, '오차 띠가 좁아지며 적을 막음', '균등수렴', '띠가 0으로 줄며 폭발', 'epsdel', '|x−a| < δ ⇒ |f(x)−L| < ε'], {sh:12}, 1.6],
  ['높은 차원:heavy 연결 성분:bolt 지름길:roll 꼬임수:crush 덮개 공간:mob 구멍 세기:gap 터지는 매듭:boom 위상 불변:inv',
    ['뒤집힌 구면', .85, '안팎이 뒤집히는 구가 밀어냄', '구면 뒤집기', '다 뒤집히며 폭발', 'evert', 'S² ⟶ −S²'], {sh:12}, 1.7],
  ['동시성:edge 광속 접근:kspd 질량의 벽:cut 시공의 끝:ult 짧아진 시간:kcd 두 관측자:duel 앞선 시계:first 느린 노화:regen',
    ['시간 거품', .85, '거품 안의 적과 탄이 느려지고 HP 회복', '되감는 거품', '거품이 터지며 폭발', 'tbubble', 'dτ < dt'], {hl:10}],
  ['확률 증폭:crush 얽힘 전달:bolt 위치를 모름:inv 들뜬 상태:heavy 파동 붕괴:boom 관측의 끝:last 다체 문제:crowd 에너지 대여:mana',
    ['양자 장벽', .85, '확률 벽이 적을 튕겨 냄', '완전 반사', '벽이 터지며 폭발', 'qwall', 'T ≈ e^(−2κL)'], {sh:12}],
  ['집중 사격령:boss 고철 수집:gold 반격 포탑:thorn 최우선 표적:duel 소탕 작전:mob 총공격 명령:ult 신속 보급:kcd 중장갑 출력:guts',
    ['방어 진형', .85, '드론 여섯이 방벽을 펼침', '철벽 진형', '방벽이 바깥으로 터져 나감', 'phalanx'], {sh:12}, 1.8],
  ['반응 제어:edge 강화 장갑권:basic 비상 방벽:aegis 약점 분석:gap 추력 전개:kspd 출력 초과:heavy 방전 코일:bolt 충격 흡수:cut',
    ['나노 수리', .9, '나노 떼가 HP를 고치고 적을 지짐', '전신 재생', '남은 나노가 한꺼번에 방전', 'nano'], {sh:5, hl:8}, 1.3],
  ['과충전 화약:heavy 연쇄 기폭:boom 되받는 폭발:thorn 발파 계산:boss 밀집 폭파:crowd 파편탄:crush 넓은 화구:mob 전리품 약병:klife',
    ['반응 장갑', .9, '장갑판이 차례로 터져 막음', '이중 반응 장갑', '모든 판이 한꺼번에 폭발', 'reactive', 'C₃H₆N₆O₆'], {sh:7, gd:2.5}, 1.1],
  ['일대일 치환:duel 금 만들기:gold 생명의 물:regen 마지막 증류:last 촉매 회수:kcd 위대한 작업:ult 첫 반응:first 연금 방벽:ward',
    ['생명의 영약', .9, '금빛 약이 HP를 채우고 적을 태움', '황금 영약', '넘친 약이 금빛으로 폭발', 'elixir', 'Aqua vitæ'], {hl:13}, 1.6],
  ['흑점 찌르기:gap 두꺼운 주먹:basic 별의 식사:klife 압축된 불:crush 별 조각:boom 붕괴 직전:last 타오르는 무리:crowd 별의 갑옷:guts',
    ['백색왜성', .9, '몸을 단단한 별로 감싸 막음', '중성자별', '껍데기가 터져 나감', 'dwarf'], {sh:7, gd:2.5}, 1.4],
  ['궤도 고정:duel 삼키는 무리:mob 휘는 공간:cut 찰나의 인력:edge 끌리는 빛:bolt 끝없는 낙하:ult 미끄러지는 시공:kspd 마지막 지평:aegis',
    ['빛 없는 방', .85, '어둠이 탄을 삼키고 적을 끌어당김', '고요한 심연', '어둠이 오므라들며 폭발', 'darkroom'], {sh:12}, 1.25],
];
SKT.push(2, 1, 1, 1, 2, 2, 3, 3, 3);
const TRI = TBR.map(([names, act, w, q], n) => {
  const b = JOBS[n >> 1][n & 1], at = {}, k = {...jact({...LEARN, mp:18, cd:18}, act, 154 + n), w, q:q || 1};
  const l = names.match(/[^:]+:\w+/g).map((x, i) => { const [nm, tr] = x.trim().split(':'), T = TRAIT[tr]; at[tr] = 29 + i; return {n:nm, tr, lv:0, jt:SKT[29 + i], d:`Lv10: ${T[3]}`}; });
  b.sk.push(k, ...l); b.all.push(k, ...l); return at;
});
// 특기의 지금 수치(tr)와 Lv10 효과(trX). i = 스킬 번호가 없으면 그 갈래에 없는 특기
const trAt = k => P.jt ? P.sk[TRI[P.cls * 2 + P.jb][k]] || 0 : 0, trV = k => trAt(k) * TRAIT[k][1], trX = k => trAt(k) >= SKMAX;
const trS = (k, l) => { const f = n => +(TRAIT[k][1] * n).toFixed(2); return TRAIT[k][2].replace('#', l ? l < SKMAX ? `${f(l)}→${f(l + 1)}` : f(l) : f(1)); };
const crowdN = () => foes(P.x, P.y, 110).length;
function trMul(e) {  // 한 대마다의 피해 배수
  if (!P.jt) return 1;
  let m = e.boss ? trV('boss') : trV('mob');
  if (e.hp < e.mh * (trX('last') ? .5 : .35)) m += trV('last');
  if (e.open > 0) m += trV('gap'); if (st.edge > 0) m += trV('edge'); if (e.hp > e.mh * .8) m += trV('first');
  if (trAt('duel') && crowdN() < 2) m += trV('duel'); if (trAt('crowd')) m += trV('crowd') * Math.min(trX('crowd') ? 8 : 5, crowdN());
  if (st.kspT > 0 && trX('kspd')) m += 20; if (st.ivT > 0 && trX('inv')) m += 15; if (st.shield > 0 && trX('ward')) m += 6; if (trX('mana') && P.mp > stat().mmp / 2) m += 6;
  return 1 + m / 100;
}
const trCrit = e => P.jt ? (e.boss ? trX('boss') ? .1 : 0 : trX('mob') ? .2 : 0) + (trX('first') && e.hp > e.mh * .8 ? .25 : 0) : 0;
let hop = 0;  // 튄 번개가 또 튀지 않게
function trHit(e, d) {
  if (hop || !trAt('bolt') || Math.random() > .2) return;
  const l = foes(e.x, e.y, 80).filter(o => o !== e).slice(0, trX('bolt') ? 2 : 1); if (!l.length) return; hop = 1;
  try { for (const o of l) { FX.push({k:'bolt', x:e.x, y:e.y - 8, x2:o.x, y2:o.y - 6, c:CCOL[P.cls], t:.2, max:.2}); hit(o, d * trV('bolt') / 100, 0, 0); } } finally { hop = 0; }
}
function trKill(e) {  // 졸개를 쓰러뜨렸을 때
  if (!P.jt || e.boss) return;
  const S = stat(), {x, y} = e;
  if (trAt('kcd')) { st.scd = st.scd.map(v => Math.max(0, v - trV('kcd'))); if (trX('kcd')) P.mp = Math.min(S.mmp, P.mp + S.mmp * .03); }
  if (trAt('kspd')) st.kspT = 4;
  if (trAt('boom')) { const d = S.pow * trV('boom'), r = trX('boom') ? 54 : 36; later(.1, () => { pix('plasma', x, y - 6, {s:r / 60, t:.5, c:CCOL[P.cls]}); ringFx(x, y, r, CCOL[P.cls], .3); area(x, y, r, () => Math.round(d), .6); }); }
}
const healP = (n, c = '#7dff9a') => { const m = stat().mhp, h = Math.min(m - P.hp, m * n); if (h >= 1) { P.hp += h; float(P.x + 8, P.y - 16, `+${Math.round(h)}`, c, 8); } };
const addSh = (n, t, cap = 1) => { const m = stat().mhp; st.shield = Math.max(st.shield, Math.min(m * cap, st.shield + m * n)) | 0; st.shT = Math.max(st.shT, t); };
const trCut = () => P.jt ? 1 - (trV('cut') + (trX('cut') && P.hp < stat().mhp * .35 ? 15 : 0) + (trX('duel') && crowdN() < 2 ? 15 : 0)) / 100 : 1;  // 받는 피해 배수
function trMana(d) {  // 피해 일부를 MP로: HP 2%만큼을 MP 1%로 바꿈
  const S = stat(), n = Math.min(d * trV('mana') / 100, P.mp / S.mmp * S.mhp * 2); if (!(n > 0)) return d;
  P.mp -= n / S.mhp * S.mmp / 2; return Math.max(1, Math.round(d - n));
}
function trHurt() {  // 맞은 뒤
  if (!P.jt) return;
  if (trAt('inv')) { st.inv += trV('inv'); st.ivT = 2; }
  if (trAt('thorn') && !(st.thT > 0)) { st.thT = 1; const d = stat().pow * trV('thorn'); later(0, () => { ringFx(P.x, P.y, 56, CCOL[P.cls], .4); pix('nova', P.x, P.y, {s:.5, t:.5, c:CCOL[P.cls]}); area(P.x, P.y, 58, () => Math.round(d), 1, trX('thorn') ? slow(2) : 0); }); }
  if (trAt('aegis') && !(st.agT > 0) && P.hp > 0 && P.hp < stat().mhp * .3) { st.agT = 45; addSh(trV('aegis') / 100, 10); if (trX('aegis')) st.inv = Math.max(st.inv, 2); float(P.x, P.y - 34, mySkills()[TRI[P.cls * 2 + P.jb].aegis].n, '#a0d8ff', 10); ringFx(P.x, P.y, 34, '#a0d8ff', .5); sfx('item'); }
}
function trCast() { if (P.jt && trAt('ward')) addSh(trV('ward') / 100, 6, .25); }
function shock4() { const x = P.x + st.ax * 34, y = P.y + st.ay * 34, d = stat().atk * 1.6; ringFx(x, y, 40, wcol(), .35); pix('slam', x, y + 4, {s:.4, t:.6}); area(x, y, 42, () => Math.round(d), .8); }  // 평타 특기 Lv10

// ---------- 28번 기술: 때리면서 지켜 줌 ----------
const warded = (w, t, evo) => { const q = t * (evo ? 1.25 : 1); return {sh:(w.sh || 0) * q, hl:(w.hl || 0) * q, gd:(w.gd || 0) * t}; };
const wardS = (w, t, evo) => { const v = warded(w, t, evo); return [v.sh && `보호막 ${Math.round(v.sh)}%`, v.hl && `회복 ${Math.round(v.hl)}%`, v.gd && `방어 ${v.gd.toFixed(1)}초`].filter(x => x).join(' · '); };
function guardOn(c) { const v = warded(mySkills()[28].w, c.t, c.evo); if (v.sh) addSh(v.sh / 100, 10, .6); if (v.hl) healP(v.hl / 100); if (v.gd) st.guard = Math.max(st.guard, v.gd); }
// 몸을 따라다니는 방패 그림: 보호막이 깨지거나 방어가 끝나면 사라짐
const cover = (col, dr) => { for (const f of FX) if (f.cov && !f.pos) f.t = 0; mathFx({cov:1, x:P.x, y:P.y, t:10, c:col, u:f => { follow(f); if (st.shield <= 0 && st.guard <= 0) f.t = Math.min(f.t, .15); }, dr:(f, now) => dr(f, now, Math.min(1, f.t * 5, (f.max - f.t) * 5) * .85)}); };
const round = (c, R, n, gap, col, dr, o = {}) => field(P.x, P.y, R, n, gap, () => c.d(mySkills()[28].m), col, dr, {w:.1, mv:follow, ...o, end:f => { if (c.evo) { boom2(P.x, P.y, R + 8, c.d(mySkills()[28].m * 2.6), col, 1); o.end2?.(f); } }});
const pane = (x, y, q, r, w, h0, h1) => { const X = x + Math.cos(q) * r, Y = y + Math.sin(q) * r, a = -Math.sin(q) * w, b = Math.cos(q) * w; return [[X - a, Y - b, h0], [X + a, Y + b, h0], [X + a, Y + b, h1], [X - a, Y - b, h1]]; };  // 바깥을 보고 선 판
Object.assign(J2, {
  bloodmail(c) { guardOn(c); const R = 64; round(c, R, 6, .16, '#ff3040', (f, now) => { const a = fd(f); line2(arc2(f.x, f.y, R * (1 - now / 420 % 1), 0, TAU, 32), '#ff3040', 4, a * .8); for (const e of foes(f.x, f.y, R).slice(0, 8)) { const L = Array.from({length:9}, (_, i) => { const p = i / 8, s = Math.sin(p * 9 - now / 60) * 6 * (1 - p); return [e.x + (f.x - e.x) * p + s, e.y + (f.y - e.y) * p, 10 + Math.sin(p * Math.PI) * 16]; }); line2(L, '#c01020', 7, a * .8); line2(L, '#ff9080', 2.5, a); } },
      {tick:() => sfx('hit'), on:e => { burst(e.x, e.y - 8, '#c01020', 3, 70); addSh(.004 * c.t, 10, .45); }});
    cover('#ff3040', (f, now, a) => { for (let i = 0; i < 5; i++) { const q = i * TAU / 5 + now / 700, X = f.x + Math.cos(q) * 17, Y = f.y + Math.sin(q) * 17, h = 4 + Math.sin(now / 200 + i) * 2, L = [[X, Y, h], [X - Math.sin(q) * 6, Y + Math.cos(q) * 6, h + 11], [X, Y, h + 24], [X + Math.sin(q) * 6, Y - Math.cos(q) * 6, h + 11]]; fill2(L, '#a01024', a); line2([...L, L[0]], '#ff8070', 1.8, a); } }); },
  wings(c) { guardOn(c); const R = 68; pix('column', P.x, P.y + 3, {s:.7, t:1, c:'#ffe890', at:P}); round(c, R, 6, .2, '#ffe080', (f, now) => { const a = fd(f); sig(f.x, f.y, R, 8, 3, '#ffd860', a * .8, now / 1500); line2(arc2(f.x, f.y, R * (now / 500 % 1), 0, TAU, 32), '#ffffff', 2.5, a * (1 - now / 500 % 1)); }, {on:slow(1)});
    cover('#ffe080', (f, now, a) => { const k = Math.min(1, (f.max - f.t) * 3), v = Math.sin(now / 260) * 4; for (const s of [-1, 1]) for (let i = 4; i >= 0; i--) { const X = f.x + s * (22 + i * 5) * k, h = 40 - i * 9 + v, L = [[f.x + s * 3, f.y - 5, 13], [X - s * 3, f.y - 6, h + 6], [X + s * 3, f.y - 6, h], [X - s * 9, f.y - 6, h - 7]]; fill2(L, i & 1 ? '#fff6d8' : '#ffe49a', a); line2([...L, L[0]], '#e0a030', 1.2, a); } }); },
  husk(c) { const x = P.x, y = P.y, d = st.walk ? [st.fx, st.fy] : [st.ax, st.ay], m = mySkills()[28].m; leapBy(-d[0] * 2, -d[1] * 2, 30); st.inv = Math.max(st.inv, .9); guardOn(c); FX.push({k:'trail', x, y, x2:P.x, y2:P.y, t:.3, max:.3}, {k:'poof', x:P.x, y:P.y, t:.3, max:.3}); sfx('swing');
    const go = (X, Y, t, q) => { mathFx({x:X, y:Y, t:t + .1, c:'#a050ff', dr:(f, now) => { const p = ph(f); ghost(X, Y, d[0], d[1], .85); line2(arc2(X, Y, 48 * (1 - p) + 8, 0, TAU, 28), '#a050ff', 3, p); for (let i = 0; i < 6; i++) dot2(X + Math.cos(i * 1.05 + now / 300) * 14, Y + Math.sin(i * 1.05 + now / 300) * 10, 8, '#6020b0', .7); }}); later(t, () => { pix('dark', X, Y + 6, {s:.8, t:.8}); pix('cut', X, Y - 8, {s:1.2, t:.5, c:'#c080ff'}); boom2(X, Y, 50, c.d(m * q), '#a050ff'); for (const e of foes(X, Y, 50)) slow(2)(e); }); };
    go(x, y, .5, 1); if (c.evo) { go(x - d[1] * 34, y + d[0] * 34, .75, .5); go(x + d[1] * 34, y - d[0] * 34, .95, .5); } },
  mirrors(c) { guardOn(c); const R = 48, N = c.evo ? 6 : 4, pn = (f, now, r, a) => { for (let i = 0; i < N; i++) { const q = i * TAU / N + now / 520, L = pane(f.x, f.y, q, r, 8, 3, 29); fill2(L, i & 1 ? '#7098e8' : '#a8c8ff', a * .8); line2([...L, L[0]], '#ffffff', 1.8, a); line2([L[0], L[2]], '#e8f4ff', 1.4, a * .8); } };
    field(P.x, P.y, R, 8, .15, () => c.d(.75), '#80b0ff', (f, now) => { const a = fd(f), q = now / 90; for (const s of [0, Math.PI]) line2(up(arc2(f.x, f.y, R, q + s, q + s + 1.8, 12), 12), '#80b0ff', 6, a * .8); }, {w:.1, mv:follow, tick:() => sfx('swing'), end:() => { if (c.evo) { sfx('crit'); for (let i = 0; i < 12; i++) shotAt(i * TAU / 12, 210, c.d(.75), {arrow:1, pierce:1, l:.6, col:'#a8d0ff'}); } }});
    cover('#80b0ff', (f, now, a) => pn(f, now, 21, a)); },
  phoenix(c) { guardOn(c); const R = 70; pix('fpillar', P.x, P.y + 5, {s:.9, t:.9}); round(c, R, 6, .24, '#ff7020', (f, now) => { const a = fd(f), T = f.max - f.t, h = 20 + Math.min(1, T * 1.4) * 34, v = Math.sin(now / 85) * 13; line2(arc2(f.x, f.y, R * (.7 + .3 * Math.sin(now / 90)), 0, TAU, 30), '#ff7020', 5, a * .7);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const X = f.x + s * (38 - i * 6), L = [[f.x + s * 4, f.y, h], [X, f.y - i * .5, h + 16 + v - i * 8], [X - s * 6, f.y - i * .5, h + 2 + v * .6 - i * 10], [f.x + s * 3, f.y, h - 6]]; fill2(L, ['#ffd050', '#ff9a28', '#ff6a18', '#e03810'][i], a); line2([L[0], L[1], L[2]], '#c02808', 1.6, a); } fill2([[f.x - 5, f.y + 1, h - 6], [f.x, f.y + 1, h + 14], [f.x + 5, f.y + 1, h - 6]], '#fff0a0', a); for (const s of [-1, 0, 1]) line2([[f.x, f.y, h - 5], [f.x + s * 6 + Math.sin(now / 120) * 3, f.y, h - 24]], s ? '#ff6a18' : '#ffd050', 3.5, a); },
      {on:e => setDot(e, 4, c.d(.12), '#ff9040'), tick:(f, k) => { const q = k * 2.4; pix('fpillar', f.x + Math.cos(q) * 40, f.y + Math.sin(q) * 34 + 5, {s:.45, t:.7}); }, end2:() => healP(.06 * c.t, '#ffc060')}); },
  icewall(c) { guardOn(c); const {x, y} = P, R = 54; sfx('hit'); pix('flake', x, y + 6, {s:1, t:.9}); field(x, y, R + 8, 5, .26, () => c.d(.85), '#80d0ff', f => { const T = f.max - f.t, a = fd(f); for (let i = 0; i < 12; i++) { const q = i * TAU / 12, k = clamp((T - (i % 3) * .06) * 7, 0, 1); icicle(x + Math.cos(q) * R, y + Math.sin(q) * R, (26 + hs(i, 3, 4) * 20) * k, 8, a); } line2(arc2(x, y, R + 6, 0, TAU, 32), '#c0f0ff', 2.5, a); }, {kb:2.4, on:slow(2), tail:.3, end:() => { if (c.evo) { sfx('crit'); ringFx(x, y, 70, '#c0f0ff', .4); for (let i = 0; i < 10; i++) shotAt(i * TAU / 10, 200, c.d(1), {x, y:y - 3, arrow:1, pierce:1, l:.7, col:'#a0e8ff', on:slow(2)}); } }});
    cover('#80d0ff', (f, now, a) => { for (let i = 0; i < 6; i++) { const q = i * TAU / 6 + now / 900; line2([...hexTile(f.x + Math.cos(q) * 19, f.y + Math.sin(q) * 19, 5, q)].map((p, j) => [p[0], p[1], 10 + (j % 3) * 4]), '#d8f8ff', 2, a); } icicle(f.x - 17, f.y + 4, 16, 3.5, a * .9); icicle(f.x + 17, f.y + 4, 16, 3.5, a * .9); }); },
  camo(c) { guardOn(c); const n = c.evo ? 10 : 6; pix('leaf', P.x, P.y + 4, {s:.9, t:.8}); each(P.x, P.y, 230, n, .22, (e, i) => { sfx('shot'); FX.push({k:'bolt', x:P.x, y:P.y - 10, x2:e.x, y2:e.y - 8, c:'#ffe880', t:.16, max:.16}); pix('crit', e.x, e.y - 8, {s:.5, t:.35, c:'#ffd040'}); hit(e, c.d(1.1), 0, 0); });
    cover('#a0d860', (f, now, a) => { for (let i = 0; i < 16; i++) { const q = i * 2.4, r = 9 + (i % 4) * 4, h = 28 - (i % 4) * 7 + Math.sin(now / 300 + i) * 1.5, X = f.x + Math.cos(q) * r, Y = f.y + Math.sin(q) * r, C = Math.cos(q + 1) * 5, S = Math.sin(q + 1) * 5, L = [[X - C, Y - S, h], [X, Y, h + 4], [X + C, Y + S, h], [X, Y, h - 4]]; fill2(L, ['#4c9a34', '#7cc04a', '#3a7a30', '#b8d858'][i % 4], a); } }); },
  thorns(c) { guardOn(c); const R = 56; pin(foes(P.x, P.y, R), 1.2); pix('roots', P.x, P.y + 6, {s:1, t:1.6}); round(c, R, 7, .2, '#70e050', (f, now) => { const a = fd(f), k = Math.min(1, (f.max - f.t) * 5); for (const [w, o, h] of [[5, 0, 9], [3.5, 1.6, 17]]) { const L = Array.from({length:37}, (_, i) => { const q = i * TAU / 36; return [f.x + Math.cos(q) * R * k, f.y + Math.sin(q) * R * k, h + Math.sin(q * 6 + o + now / 400) * 6]; }); line2(L, '#3a7a28', w + 2, a); line2(L, '#8ad850', w * .5, a); } for (let i = 0; i < 14; i++) { const q = i * TAU / 14, C = Math.cos(q), S = Math.sin(q); fill2([[f.x + C * (R - 2) * k - S * 4, f.y + S * (R - 2) * k + C * 4, 10], [f.x + C * (R - 2) * k + S * 4, f.y + S * (R - 2) * k - C * 4, 10], [f.x + C * (R + 15) * k, f.y + S * (R + 15) * k, 20]], '#d8e8a0', a); } }, {on:slow(1.5), tick:() => sfx('hit')});
    cover('#70e050', (f, now, a) => { for (const s of [1, -1]) line2(Array.from({length:22}, (_, i) => { const q = s * i * .5 + now / 900; return [f.x + Math.cos(q) * 15, f.y + Math.sin(q) * 15, 1 + i * 1.5]; }), s > 0 ? '#58b038' : '#2f6a24', 3.4, a); }); },
  epsdel(c) { guardOn(c); const R = 84; field(P.x, P.y, R, 6, .22, () => c.d(.85), '#60a0ff', (f, now) => { const a = fd(f), p = Math.min(1, (f.max - f.t) / 1.4), r = R - 46 * p, H = 34 - 18 * p; for (const h of [2, H]) line2(up(arc2(f.x, f.y, r, 0, TAU, 40), h), h > 2 ? '#ffe080' : '#60a0ff', 3.5, a); for (let i = 0; i < 20; i++) { const q = i * TAU / 20 + now / 1600; line2([[f.x + Math.cos(q) * r, f.y + Math.sin(q) * r, 2], [f.x + Math.cos(q) * r, f.y + Math.sin(q) * r, H]], i % 5 ? '#80b8ff' : '#ffffff', i % 5 ? 1.5 : 3, a * .9); } line2(Array.from({length:40}, (_, i) => { const u = (i / 39 - .5) * 2 * r; return [f.x + u, f.y, H / 2 + Math.sin(i * .6 + now / 90) * H * .45]; }), '#ff70b0', 2.5, a); label('ε', f.x + r + 8, f.y, H, '#ffe080', a, 14); label('δ', f.x, f.y + r + 6, 2, '#a0d0ff', a, 14); },
      {w:.1, mv:follow, kb:.6, r:f => R - 30 * Math.min(1, (f.max - f.t) / 1.4), on:slow(1), tick:() => sfx('hit'), end:() => { if (c.evo) boom2(P.x, P.y, 72, c.d(2.4), '#ffe080', 1); }});
    cover('#60a0ff', (f, now, a) => { for (const h of [4, 26]) line2(up(arc2(f.x, f.y, 18, 0, TAU, 24), h), h > 4 ? '#ffe080' : '#60a0ff', 2.4, a); line2(Array.from({length:25}, (_, i) => { const q = i * TAU / 24; return [f.x + Math.cos(q) * 18, f.y + Math.sin(q) * 18, 15 + Math.sin(q * 4 + now / 140) * 8]; }), '#ffffff', 1.8, a); }); },
  evert(c) { guardOn(c); const R = 60, ball = (x, y, r, t, a, w) => { for (let j = 0; j < 5; j++) { const th = (j + .5) / 5 * Math.PI, z = Math.cos(th) * Math.cos(t), s = Math.sin(th); line2(up(arc2(x, y, r * s * (1 + .25 * Math.sin(t * 2) * Math.cos(th * 3)), 0, TAU, 26), 14 + z * r * .5), (j & 1) ^ (Math.cos(t) < 0) ? '#b080ff' : '#60f0e0', w, a); } for (let i = 0; i < 6; i++) { const q = i * TAU / 6 + t * .4; line2(Array.from({length:9}, (_, k) => { const th = k / 8 * Math.PI, s = Math.sin(th) * r; return [x + Math.cos(q + Math.sin(t) * Math.cos(th)) * s, y + Math.sin(q + Math.sin(t) * Math.cos(th)) * s, 14 + Math.cos(th) * Math.cos(t) * r * .5]; }), '#ffffff', 1.4, a * .7); } };
    round(c, R, 6, .2, '#b080ff', (f, now) => { const T = f.max - f.t; ball(f.x, f.y, R * Math.min(1, T * 4), T * 2.4, fd(f), 3.2); }, {kb:1.6, tick:() => sfx('hit')});
    cover('#b080ff', (f, now, a) => ball(f.x, f.y, 19, now / 900, a * .9, 2)); },
  tbubble(c) { guardOn(c); const R = 78, n = c.evo ? 9 : 7; pix('clock', P.x, P.y - 18, {s:.9, t:1.6, flip:1}); field(P.x, P.y, R, n, .34, () => c.d(.85), '#ffe0a0', (f, now) => { const a = fd(f); for (let j = 0; j < 4; j++) line2(up(arc2(f.x, f.y, R * Math.cos(j * .42), 0, TAU, 36), R * .62 * Math.sin(j * .42)), j ? '#80c0ff' : '#ffe0a0', j ? 1.6 : 4, a * (1 - j * .18)); for (let i = 0; i < 12; i++) { const q = i * TAU / 12, C = Math.cos(q), S = Math.sin(q); line2([[f.x + C * R * .84, f.y + S * R * .84, 1], [f.x + C * R * .96, f.y + S * R * .96, 1]], '#ffffff', i % 3 ? 2 : 5, a); } for (const [w, l] of [[-260, .78], [-1700, .5]]) line2([[f.x, f.y, 2], [f.x + Math.cos(now / w) * R * l, f.y + Math.sin(now / w) * R * l, 2]], '#ffe0a0', 4, a); },
      {w:.1, on:slow(2.5), tick:() => sfx('hit'), end:f => { if (c.evo) boom2(f.x, f.y, R, c.d(2.4), '#ffe0a0', 1.1); }, mv:(f, dt) => { for (const s of Sh) if (!s.mine && hyp(s.x - f.x, s.y - f.y) < R) { s.x -= s.vx * dt * .7; s.y -= s.vy * dt * .7; s.l += dt * .7; } }}); },
  qwall(c) { guardOn(c); const R = 58; round(c, R, 6, .2, '#60ffe0', (f, now) => { const a = fd(f), k = Math.min(1, (f.max - f.t) * 6); for (let i = 0; i < 16; i++) { const L = pane(f.x, f.y, i * TAU / 16, R * k, 8, 0, 20 + (i & 1) * 9); fill2(L, i & 1 ? '#1c8c98' : '#2a5cb0', a * .7); line2([L[3], L[2]], '#60ffe0', 3, a); } line2(Array.from({length:91}, (_, i) => { const q = i * TAU / 90, r = R + 7 + 6 * Math.sin(q * 14 + now / 60); return [f.x + Math.cos(q) * r, f.y + Math.sin(q) * r, 10]; }), '#ff80c0', 3, a); line2(Array.from({length:61}, (_, i) => { const q = i * TAU / 60, r = R - 12 + 2 * Math.sin(q * 14 + now / 60); return [f.x + Math.cos(q) * r, f.y + Math.sin(q) * r, 8]; }), '#ffb0d8', 1.5, a * .7); }, {kb:2, tick:() => sfx('hit')});
    cover('#60ffe0', (f, now, a) => { line2(Array.from({length:49}, (_, i) => { const q = i * TAU / 48; return [f.x + Math.cos(q) * 18, f.y + Math.sin(q) * 18, 14 + 9 * Math.sin(q * 6 + now / 110)]; }), '#ff80c0', 2.4, a); for (const h of [2, 26]) line2(up(arc2(f.x, f.y, 18, 0, TAU, 8), h), '#60ffe0', 2.4, a); }); },
  phalanx(c) { guardOn(c); const R = 56, wall = (f, now, r, w, a, z = 0) => { for (let i = 0; i < 6; i++) { const q = i * TAU / 6 + now / 1500, L = [[-1, 0], [-.5, .5], [.5, .5], [1, 0], [.5, -.5], [-.5, -.5]].map(([u, v]) => [f.x + Math.cos(q) * r - Math.sin(q) * u * w, f.y + Math.sin(q) * r + Math.cos(q) * u * w, 15 + z + v * w * 1.5]); fill2(L, i & 1 ? '#ffb050' : '#ff8a28', a * .8); line2([...L, L[0]], '#ffe0b0', 2, a); } };
    round(c, R, 5, .24, '#ff9030', (f, now) => { const a = fd(f), T = f.max - f.t; wall(f, now, R * (c.evo && f.go ? 1 + (.35 - f.t) * 2 : Math.min(1, T * 5)), 17, a); for (let i = 0; i < 6; i++) { const q = (i + .5) * TAU / 6 + now / 1500, X = f.x + Math.cos(q) * R * .92, Y = f.y + Math.sin(q) * R * .92; fill2(arc2(X, Y, 6, now / 200, now / 200 + TAU, 5).map(p => [...p, 32]), '#58688a', a); dot2(X, Y, 9, '#ffb060', a); line2([[f.x, f.y, 16], [X, Y, 30]], '#ffb060', 1.4, a * .6); } }, {kb:1.4, tick:() => sfx('shot')});
    cover('#ff9030', (f, now, a) => wall(f, now, 20, 8, a)); },
  nano(c) { guardOn(c); const R = 58; pix('emp', P.x, P.y + 4, {s:.6, t:.8}); round(c, R, 6, .22, '#40d0ff', (f, now) => { const a = fd(f); for (let i = 0; i < 44; i++) { const u = (now / 900 + i / 44) % 1, q = i * 2.4 + u * 7, r = R * (1 - u) + 6; line2([[f.x + Math.cos(q) * r, f.y + Math.sin(q) * r, 2 + u * 26], [f.x + Math.cos(q - .12) * (r + 3), f.y + Math.sin(q - .12) * (r + 3), 2 + u * 24]], i % 3 ? '#40d0ff' : '#b0fff0', 3.4, a * (.4 + u * .6)); } line2(arc2(f.x, f.y, R, 0, TAU, 6), '#40d0ff', 3, a); line2(arc2(f.x, f.y, R * .8, now / 700, now / 700 + TAU, 6), '#ffffff', 1.5, a * .8); }, {on:slow(1), tick:(f, k) => { sfx('shot'); const l = foes(f.x, f.y, R), e = l[k % (l.length || 1)]; if (e) FX.push({k:'bolt', x:f.x, y:f.y - 10, x2:e.x, y2:e.y - 6, c:'#80f0ff', t:.18, max:.18}); }, end2:() => healP(.05 * c.t)});
    cover('#40d0ff', (f, now, a) => { for (let i = 0; i < 12; i++) { const q = i * TAU / 12 + now / 500, h = 14 + Math.sin(now / 260 + i * 1.3) * 12; line2([[f.x + Math.cos(q) * 16, f.y + Math.sin(q) * 16, h], [f.x + Math.cos(q - .3) * 16, f.y + Math.sin(q - .3) * 16, h]], i & 1 ? '#40d0ff' : '#e0ffff', 3, a); } }); },
  reactive(c) { guardOn(c); const N = 8, R = 50; let k = 0; const plate = (f, now, r, a, from = 0) => { for (let i = from; i < N; i++) { const L = pane(f.x, f.y, i * TAU / N + now / 1400, r, 7, 3, 24); fill2(L, i & 1 ? '#4a5060' : '#687084', a); line2([...L, L[0]], '#ff9a50', 1.8, a); } };
    field(P.x, P.y, R, N, .13, () => c.d(.9 * 6 / N), '#ff7030', (f, now) => plate(f, now, 30, fd(f), k), {w:.12, mv:follow, kb:.8, tick:f => { const q = k++ * TAU / N, X = f.x + Math.cos(q) * 38, Y = f.y + Math.sin(q) * 38; pix('mete', X, Y + 4, {s:.6, t:.7}); FX.push({k:'boom', x:X, y:Y, r:22, t:.3, max:.3}); sfx('boom'); }, end:() => { if (c.evo) { boom2(P.x, P.y, R + 14, c.d(2.4), '#ff7030', 1.2); pix('mete', P.x, P.y + 5, {s:1.3, t:1}); } }});
    cover('#ff7030', (f, now, a) => f.max - f.t > 1.1 && plate(f, now, 19, a)); },
  elixir(c) { guardOn(c); const R = 62; round(c, R, 6, .22, '#ffd040', (f, now) => { const a = fd(f), T = f.max - f.t; for (let j = 0; j < 3; j++) { const u = (T * 1.1 + j / 3) % 1; line2(arc2(f.x, f.y, R * u, 0, TAU, 32), j & 1 ? '#fff0a0' : '#ffc830', 5 * (1 - u) + 1, a * (1 - u * .6)); } fill2(arc2(f.x, f.y, R * .55 * Math.min(1, T * 3), 0, TAU, 28), '#ffb820', a * .35); const [X, Y, k] = S2(f.x, f.y, 58); flaskAt(X, Y, 2.5, '#ffd040', k * 1.7); for (let i = 0; i < 10; i++) { const h = 50 - (now / 9 + i * 5) % 50; line2([[f.x + Math.sin(i * 2) * 3, f.y, h], [f.x + Math.sin(i * 2) * 3, f.y, h + 6]], '#ffe880', 3.4, a); } for (let i = 0; i < 8; i++) { const h = (now / 24 + i * 9) % 40, q = i * 2.4; line2([[f.x + Math.cos(q) * 16 - 3, f.y + Math.sin(q) * 16, h], [f.x + Math.cos(q) * 16 + 3, f.y + Math.sin(q) * 16, h]], '#80ff90', 2.4, a); line2([[f.x + Math.cos(q) * 16, f.y + Math.sin(q) * 16, h - 3], [f.x + Math.cos(q) * 16, f.y + Math.sin(q) * 16, h + 3]], '#80ff90', 2.4, a); } }, {tick:() => sfx('hit'), end2:() => healP(.06 * c.t, '#ffe080')}); },
  dwarf(c) { guardOn(c); const R = 58, gem = (f, now, r, a, w) => { const V = [0, 1, 2, 3, 4, 5].map(i => { const q = i * TAU / 6 + now / 1100; return [f.x + Math.cos(q) * r, f.y + Math.sin(q) * r]; }), T = [f.x, f.y, 14 + r * .95], B = [f.x, f.y, 14 - Math.min(13, r * .9)]; for (let i = 0; i < 6; i++) { const p = [...V[i], 14 + (i & 1 ? r * .3 : -r * .1)], q = [...V[(i + 1) % 6], 14 + (i & 1 ? -r * .1 : r * .3)]; fill2([p, q, T], i & 1 ? '#fff4dc' : '#ffd8a0', a * .3); line2([T, p, q], '#ffffff', w, a); line2([B, p], '#ff9c4a', w, a); } };
    round(c, R, 6, .2, '#ffb060', (f, now) => { const a = fd(f), T = f.max - f.t; gem(f, now, 16 + 26 * Math.max(0, 1 - T * 2.2), a, 2.6); for (let i = 0; i < 3; i++) { const u = (T * 1.6 + i / 3) % 1; line2(arc2(f.x, f.y, R * u, 0, TAU, 30), i & 1 ? '#ffffff' : '#ff9c4a', 5 * (1 - u) + 1, a * (1 - u * .5)); } }, {kb:1, tick:() => sfx('hit'), on:e => setDot(e, 3, c.d(.1), '#ff9c4a')});
    cover('#ffb060', (f, now, a) => gem(f, now, 19, a, 1.8)); },
  darkroom(c) { guardOn(c); const R = 74; round(c, R, 7, .24, '#a080ff', (f, now) => { const a = fd(f), T = f.max - f.t, r = R * Math.min(1, T * 4) * (f.go ? Math.max(.1, f.t * 2.8) : 1); fill2(arc2(f.x, f.y, r, 0, TAU, 36), '#0c0418', a * .72); line2(arc2(f.x, f.y, r, 0, TAU, 40), '#a080ff', 4.5, a); for (let i = 0; i < 9; i++) { const u = (T * .9 + i / 9) % 1, q = i * 2.4 + u * 2.6; line2(arc2(f.x, f.y, r * (1 - u), q, q + .7, 7), i & 1 ? '#d0b8ff' : '#7048d8', 3, a * u); } },
      {kb:-1.2, on:slow(1.5), mv:f => { follow(f); for (const s of Sh) if (!s.mine && s.l > 0 && hyp(s.x - f.x, s.y - f.y) < R) { s.l = 0; ringFx(s.x, s.y, 7, '#a080ff', .2); } }, tick:() => sfx('hit')});
    cover('#a080ff', (f, now, a) => { for (let j = 0; j < 3; j++) { const q = now / 500 + j * 2.1; line2(up(arc2(f.x, f.y, 18, q, q + 3.6, 16), 6 + j * 9), j & 1 ? '#d0b8ff' : '#7048d8', 3.4, a); } }); },
});
