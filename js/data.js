'use strict';
// ---------- 데이터 ----------
const CLS = [
  {n:'전사',   main:'str', str:5, def:4, spi:1, mode:'melee',  col:'#c33', d:'근접 · 단단한 방어력'},
  {n:'도적',   main:'str', str:4, def:2, spi:2, mode:'melee',  col:'#556', d:'근접 · 빠른 이동속도'},
  {n:'마법사', main:'spi', str:2, def:2, spi:6, mode:'ranged', col:'#63c', d:'원거리 · 강력한 스킬'},
  {n:'궁수',   main:'str', str:4, def:3, spi:3, mode:'ranged', col:'#3a5', d:'원거리 · 가장 긴 사거리'},
  {n:'오일러', main:'spi', str:2, def:2, spi:6, mode:'ranged', col:'#2ba', d:'원거리 · 공식대로 나가는 스킬'},
  {n:'아인슈타인', main:'spi', str:2, def:2, spi:6, mode:'ranged', col:'#e90', d:'원거리 · 시공간을 휘는 스킬'},
  {n:'천재공학자', main:'spi', str:2, def:1, spi:7, mode:'ranged', col:'#d72', d:'원거리 · 로봇을 거느림, 약한 몸'},
  {n:'화학자', main:'spi', str:2, def:2, spi:6, mode:'ranged', col:'#7b3', d:'원거리 · 시약을 섞어 반응 폭발'},
  {n:'흑점', main:'str', str:5, def:3, spi:2, mode:'melee', col:'#e73', d:'근접 · 죽은 별이 대신 때림'},
];
const near1 = c => CLS[c].mode === 'melee';  // 붙어서 싸우는 직업
const HAIR = ['남', '여'];  // 캐릭터 모습 (예전 세이브의 머리색 값은 '남'으로 취급)
const SLOTS = ['weapon', 'helm', 'armor', 'boots', 'neck', 'ring'];
const SLOTN = {weapon:'무기', helm:'투구', armor:'갑옷', boots:'신발', neck:'목걸이', ring:'반지'};
// 테마별 장비 한 세트씩 (t = 테마 번호, 시작 장비는 -1). s3/s6 = 3개/6개 효과, 6개 효과는 stat().six로 판정
const SETS = [
  {n:'숲지기', c:'#7fd858', s3:{hp:20},  d3:'HP +20',    d6:'HP가 계속 회복'},
  {n:'독거미', c:'#c088f0', s3:{atk:6},  d3:'공격력 +6',  d6:'타격 시 중독'},
  {n:'서리',   c:'#90dcff', s3:{def:8},  d3:'방어력 +8',  d6:'타격 시 둔화'},
  {n:'폭풍',   c:'#ffd84a', s3:{spd:10}, d3:'속도 +10',   d6:'치명타 +13%'},
  {n:'망령',   c:'#d0c0ff', s3:{hp:60},  d3:'HP +60',     d6:'피해의 3% 흡혈'},
  {n:'고대',   c:'#58e0c8', s3:{def:16}, d3:'방어력 +16', d6:'스킬 대기 -30%'},
  {n:'화룡',   c:'#ff8050', s3:{atk:25}, d3:'공격력 +25', d6:'타격 시 화상'},
  {n:'공명',   c:'#50f0ff', s3:{spd:12, atk:12}, d3:'속도 +12 · 공격 +12', d6:'25% 확률로 감전 추가 피해'},
  {n:'심연',   c:'#ff60d0', s3:{atk:30, hp:120}, d3:'공격 +30 · HP +120', d6:'25% 확률로 촉수 추가 피해, MP 회복'},  // 심연의 탑에서만
];
const icol = it => it.t < 0 ? '#cccccc' : SETS[it.t].c;
// 연타하면 1→4타로 이어지는 기본 공격 (고정)
const MOT = {
  melee: [
    {n:'베기',   r:22, arc:.2,  m:1,   cd:.22},
    {n:'베기',   r:22, arc:.2,  m:1,   cd:.22},
    {n:'찌르기', r:34, arc:.85, m:1.1, cd:.25},
    {n:'강타',   r:24, arc:.3,  m:1.7, cd:.45, kb:3},
  ],
  ranged: [
    {n:'단발',  m:1,   cd:.25, shots:[0]},
    {n:'단발',  m:1,   cd:.25, shots:[0]},
    {n:'3갈래', m:.6,  cd:.3,  shots:[-.3, 0, .3]},
    {n:'폭발',  m:1.3, cd:.45, shots:[0], boom:18, v:100},
  ],
};
const MON = {
  slime: {n:'오크 병사', c:'#5cd65c', hp:12,  atk:3,  sp:20, xp:6},
  bat:   {n:'흡혈박쥐',     c:'#8a4fb8', hp:9,   atk:4,  sp:36, xp:7, fly:1},
  wolf:  {n:'회색 늑대',    c:'#8c8ca0', hp:22,  atk:6,  sp:32, xp:12},
  skel:  {n:'해골병사',  c:'#eeeedd', hp:30,  atk:8,  sp:24, xp:16},
  scorp: {n:'사막 전갈', c:'#d0703a', hp:34,  atk:11, sp:30, xp:20},
  // 보스: pats = 번갈아 쓰는 패턴, HP 절반 이하에서 분노(패턴 가속·강화)
  demon: {n:'마왕',  c:'#c0304a', hp:1, atk:1, sp:32, xp:2000, boss:1, fly:1, scale:3, final:1, next:'동쪽 문으로 나가면 이동술사가 심연의 탑을 열어 준다', minion:'dknight', mL:44, scol:'#ff5010',
          pats:['ring', 'line', 'charge', 'rain', 'cross', 'summon', 'spiral', 'jump']},
  dragon:{n:'서리 드래곤', c:'#5a9ad0', hp:1400, atk:22, sp:30, xp:500, boss:1, fly:1, scale:2, scol:'#bfefff', pats:['breath', 'rain', 'charge', 'breath']},
};
Object.assign(MON, {
  ice:    {...MON.slime, n:'서리 악귀', c:'#8fd8ff', hp:20, atk:6,  xp:10},
  swolf:  {...MON.wolf,  n:'설원 야수',   c:'#e0e8f4', hp:30, atk:9,  xp:16},
  sslime: {...MON.slime, n:'만티코어', c:'#e0b060', hp:24, atk:8,  xp:14},
  mummy:  {...MON.skel,  n:'아누비스 병사',   c:'#e0c890', hp:40, atk:12, xp:22},
  cslime: {...MON.slime, n:'심층 트롤', c:'#9a6ad8', hp:30, atk:12, xp:22},
  firebat:{...MON.bat,   n:'화염 박쥐',   c:'#e04a20', hp:30, atk:15, xp:26},
  magma:  {...MON.slime, n:'화염 거인', c:'#ff7a20', hp:44, atk:17, xp:30},
  mush:   {n:'덩굴 괴인', c:'#e05040', hp:14, atk:3, sp:18, xp:8},
  spider: {n:'늪거미', c:'#6a5080', hp:20, atk:6, sp:38, xp:14},
  eye:    {n:'가고일', c:'#8a4a9a', hp:26, atk:11, sp:34, xp:24, fly:1},
  knight: {n:'죽음의 기사', c:'#8090a8', hp:42, atk:14, sp:24, xp:28},
  golem:  {n:'발록', c:'#6a4a48', hp:60, atk:18, sp:16, xp:40},
});
const V = (k, o) => ({...MON[k], boss:1, scale:2, hp:1, atk:1, sp:26, xp:1, ...o});  // 기존 몬스터를 보스로 (hp/atk는 아래에서 테마별로)
Object.assign(MON, {
  pmush:  {...MON.mush, n:'늪 시체', c:'#9a50c0', hp:18, atk:5, xp:12},
  dknight:{...MON.knight, n:'마왕 친위대', c:'#6a4a8a'},
  bot:    {n:'경비 로봇', c:'#d8dce8', hp:58, atk:19, sp:26, xp:36},
  goo:    {n:'배양액 슬라임', c:'#48e078', hp:50, atk:18, sp:20, xp:34},
  exp:    {n:'폭주 실험체', c:'#c07050', hp:74, atk:21, sp:24, xp:46},
  // 중간보스
  m0: V('wolf',   {n:'숲의 송곳니', c:'#70707c', sp:36, scol:'#dddddd', pats:['charge', 'charge', 'ring']}),
  m1: V('bat',    {n:'독안개 이무기', c:'#5a9040', scale:3, sp:34, scol:'#a0ff40', pats:['breath', 'ring', 'charge']}),
  m2: V('golem',  {n:'설산 거인', c:'#b8c8dc', scol:'#cfefff', pats:['jump', 'line', 'rain']}),
  m3: V('scorp',  {n:'협곡의 독룡', c:'#b04030', scale:3, scol:'#c0ff40', pats:['charge', 'breath', 'line']}),
  m4: V('golem',  {n:'심연의 사도', c:'#6a5aa0', scol:'#80f0ff', pats:['cross', 'spiral', 'jump']}),
  m5: V('knight', {n:'회랑의 사제', c:'#90a0b0', sp:32, scol:'#ffe080', pats:['charge', 'cross', 'line', 'charge']}),
  m6: V('golem',  {n:'용광로 비룡', scale:3, scol:'#ff9030', pats:['jump', 'rain', 'cross', 'ring']}),
  m7: V('golem',  {n:'코일 로봇 T-1', c:'#90b0c0', scol:'#80f0ff', pats:['lorentz', 'charge', 'lorentz', 'line']}),
  // 테마 보스
  kslime: V('slime', {n:'이끼 거신', c:'#3cc03c', scale:3, sp:22, crown:1, minion:'slime', mL:3, scol:'#88ff88', pats:['jump', 'ring', 'summon']}),
  queen:  V('spider', {n:'늪의 촉수 여왕', c:'#803060', scale:3, crown:1, minion:'spider', mL:9, scol:'#d0ff60', pats:['breath', 'summon', 'jump', 'spiral']}),
  eagle:  {n:'폭풍의 날개왕', c:'#4a3a7a', hp:1, atk:1, sp:38, xp:1, boss:1, fly:1, scale:3, scol:'#cc88ff', pats:['breath', 'charge', 'ring', 'rain', 'charge']},
  lich:   V('skel', {n:'망령 군주', c:'#c8c0e8', scale:3, sp:22, crown:1, minion:'skel', mL:27, scol:'#cc88ff', pats:['spiral', 'summon', 'rain', 'cross']}),
  gazer:  V('eye',  {n:'고대의 감시자', c:'#a04050', scale:3, minion:'eye', mL:33, scol:'#60e0ff', pats:['spiral', 'line', 'summon', 'cross', 'ring']}),
  fdragon:{...MON.dragon, n:'화룡', fly:0, c:'#c83820', scale:3, minion:'firebat', mL:39, scol:'#ff8020', pats:['breath', 'rain', 'charge', 'line', 'summon']},
  mad:    V('eye',  {n:'미친 과학자', c:'#dce8f0', scale:3, sp:24, scol:'#60ffd0', rage:'경계조건을 바꾸겠다!', pats:['heat', 'wave', 'interf', 'vortex', 'psi']}),  // 기술은 math.js
});
// 8테마: 입구 → 사냥터 sub[0] → 갈림길 sub[1] (샛길 sub[2]) → 중간보스맵 → 보스맵 → 다음 테마
const THEMES = [
  {id:'field',  name:'초록 숲',    mob:['slime', 'mush', 'wolf'], sub:['덩굴 오솔길', '늑대 갈림길', '늑대 소굴'],       mn:'야수의 언덕',     bn:'거신의 제단',     boss:'kslime'},
  {id:'swamp',  name:'안개 늪',    mob:['pmush', 'spider', 'bat'], sub:['거미줄 늪길', '안개 갈림길', '박쥐 동굴'],      mn:'독안개 굴',     bn:'촉수 여왕의 둥지', boss:'queen'},
  {id:'snow',   name:'백설 산맥',  mob:['swolf', 'ice'], sub:['눈보라 고갯길', '서리 갈림길', '악귀의 얼음굴'],                mn:'거인의 빙벽',   bn:'드래곤 봉우리',   boss:'dragon'},
  {id:'desert', name:'황금 사막',  mob:['scorp', 'sslime', 'mummy'], sub:['모래 언덕', '무덤 갈림길', '아누비스의 무덤'],    mn:'독룡 협곡',     bn:'폭풍의 둥지',     boss:'eagle'},
  {id:'cave',   name:'어둠의 동굴', mob:['cslime', 'skel', 'bat'], sub:['뼈 갱도', '메아리 갈림길', '박쥐 둥지'],      mn:'수정 갱도',     bn:'군주의 묘실',     boss:'lich'},
  {id:'ruins',  name:'고대 유적',  mob:['knight', 'eye'], sub:['무너진 회랑', '석상 갈림길', '가고일 둥지'],               mn:'수호자의 회랑', bn:'감시자의 제단',   boss:'gazer'},
  {id:'lava',   name:'화염 신전',  mob:['magma', 'firebat', 'golem'], sub:['용암 다리', '불꽃 갈림길', '발록의 굴'],   mn:'용광로',        bn:'화룡의 분화구',   boss:'fdragon'},
  {id:'lab',    name:'폐연구소',  mob:['bot', 'goo', 'exp'], sub:['배양실 복도', '수조 갈림길', '실험체 격리실'],     mn:'전자기 실험실',  bn:'미분방정식 강당', boss:'mad'},
];
THEMES.forEach((t, i) => {  // 예상 공격력에 맞춘 보스 체력 (중간보스 < 보스)
  const A = (43 + i * 22) * [1, 1.3, 1.6, 1.9, 2.2, 2.6, 2.9, 3.1][i];  // 뒤 테마로 갈수록 성큼 단단해짐
  t.mid = 'm' + i; t.L = [1 + i * 6, 6 + i * 6];
  Object.assign(MON[t.mid],  {hp:Math.round(A * (36 + i * 6) * 1.35), atk:20 + i * 17,  xp:40 + i * 110});
  Object.assign(MON[t.boss], {hp:Math.round(A * (68 + i * 17) * 1.35), atk:25 + i * 22, xp:80 + i * 220});
});
Object.assign(MON.demon, {hp:230 * 340 * 2.8, atk:195});

const QUESTS = THEMES.flatMap((t, i) => {
  const x = 30 + i * 90, gift = k => ({
    rs:`${SETS[i].n} 장비${k > 2 ? '+3' : ''}, ${120 * (i + 1) * k}골드, 스킬P+1${k > 2 ? ' 스탯P+2' : ''}`,
    rw:() => { const it = mkItem(needSlot(i), i); if (k > 2) { it.up = 3; P.pts += 2; } P.sp++; addBag(it); P.gold += 120 * (i + 1) * k; gainXp(x * k); }});
  return [
    {n:`${MON[t.mob[0]].n} 사냥`, mon:t.mob[0], need:6, d:`${t.name}의 ${MON[t.mob[0]].n} 6마리를 처치하라.`, ...gift(2)},
    {n:MON[t.mid].n,  mon:t.mid,  need:1, d:`${t.name} 동쪽 끝 '${t.mn}'의 ${MON[t.mid].n} 토벌.`, ...gift(2)},
    {n:MON[t.boss].n, mon:t.boss, need:1, d:`'${t.bn}'에 사는 ${t.name}의 지배자 ${MON[t.boss].n} 토벌.`, ...gift(3)},
  ];
}).concat({n:'마왕 토벌', mon:'demon', need:1, d:'여덟 땅 너머 마왕성의 마왕을 쓰러뜨려라.', rw:() => { mode = 'clear'; }});
