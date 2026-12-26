'use strict';
// ---------- 직업별 스킬 ----------
// 전직 차수와 레벨만 되면 스킬 포인트(레벨업마다 1)로 아무거나 배우고 Lv10까지 강화. 강화 패시브만 그 스킬을 배운 뒤에. 첫 스킬만 처음부터 Lv1.
const SKMAX = 10, SKLV = [1, 6, 12, 18, 34, 34, 3, 15, 9, 34, 34, 70], SKMP = [6, 8, 10, 12, 16, 30], SKCD = [4, 6, 18, 8, 12, 40];
// 스킬마다 어느 차수의 것인지 (0 기본, 1~3차). 기본 7개, 나머지 차수는 10개씩. 12번부터는 갈래마다 다른 전직 스킬 (job.js·jobs2.js), 28번부터는 traits.js가 덧붙임
const SKT = [0, 0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 2, 2, 2, 2, 3, 3, 3, 1, 1, 1, 2, 2, 2, 3, 3, 3, 3], TIERN = ['기본', '1차', '2차', '3차'];
// 스킬 포인트는 Lv110까지만 +1. 모두 찍으려면 310점이 들어서 끝까지 키워도 절반쯤만 찍음 → 사람마다 다른 조합
const SPLV = 110, SKN = 37;  // SKN = 전직한 뒤의 스킬 수
const spAll = p => Math.min(p.lv, SPLV) - 1 + QUESTS.slice(0, p.q).filter(q => /스킬P/.test(q.rs || '')).length + HUNTS.filter((_, i) => p.bosses['h' + i]).length + SIDE.filter(q => p.sd?.[q.id] === -1 && /스킬P/.test(q.rs)).length;  // 지금까지 받았어야 할 양
const skMul = r => 1 + .12 * (r - 1);   // 강화 1당 피해·지속시간 +12%
const later = (t, f) => st.pend.push({t, f});
// f가 만든 효과와 예약에 주인(who: 'foe' 보스, 'bot' 로봇, 'wide' 넓은 2차 기술)을 적어 둠. draw()가 보스 것은 맨 위에, 로봇 것은 옅게 그림
const WIDE = 2, WIDEI = 21; let wide = 0;  // 갈래마다 두 번째 2차 기술(21번)은 보스가 아닌 적에게 피해 2배
function owned(who, f) {
  if (!who) return f();
  const A = FX, B = st.pend, i = A.length, j = B.length, w = wide; let r; wide = who === 'wide'; try { r = f(); } finally { wide = w; }
  for (let k = i; k < A.length; k++) A[k].who ??= who; for (let k = j; k < B.length; k++) B[k].who ??= who;
  return r;
}
const foes = (x, y, r) => En.filter(e => e.hp > 0 && hyp(e.x - x, e.y - y) < r + e.r);
const ringFx = (x, y, r, c, t = .4) => FX.push({k:'ring', x, y, r, c, t, max:t});
const area = (x, y, r, d, kb = 1, on) => { for (const e of foes(x, y, r)) { const L = hyp(e.x - x, e.y - y) || 1; hit(e, d(), (e.x - x) / L * kb, (e.y - y) / L * kb); if (on) on(e); } };
const shotAt = (a, v, d, o) => Sh.push({x:P.x, y:P.y - 3, vx:Math.cos(a) * v, vy:Math.sin(a) * v, d, l:.8, mine:1, hs:[], ...o});
const dash = (n, hop) => { const x = P.x, y = P.y, dx = (st.walk ? st.fx : st.ax) * 2, dy = (st.walk ? st.fy : st.ay) * 2; if (hop || air()) leapBy(dx, dy, n); else for (let k = 0; k < n && free(P.x + dx, P.y + dy, 4) && !linkAt(P.x + dx, P.y + dy); k++) { P.x += dx; P.y += dy; } return [x, y]; };
const cutFx = (e, s = .6, c = '#c090ff') => pix('cut', e.x, e.y - 8, {s, t:.42, c});
const strike = (e, d, c, drop) => { FX.push({k:'pillar', x:e.x, y:e.y, c, drop, t:.45, max:.45}); burst(e.x, e.y, c, 6, 80); hit(e, d, 0, 0); };

// f(c): c.d(배율) = 피해량, c.a = 공격 각도, c.t = 강화 배수 (지속시간용)
const SKILLS = [
  [ // 전사: 넓은 범위와 버티기
    {n:'대지 가르기', ic:'땅', m:3, d:'앞쪽 부채꼴 충격파', f:c => {
      FX.push({k:'wave', x:P.x, y:P.y, fx:st.ax, fy:st.ay, t:.35, max:.35});
      for (const e of foes(P.x, P.y, 50)) { const dx = e.x - P.x, dy = e.y - P.y, L = hyp(dx, dy) || 1; if (L < e.r || (dx * st.ax + dy * st.ay) / L > .35) hit(e, c.d(3), dx / L * 3, dy / L * 3); }
    }},
    {n:'회오리 베기', ic:'회', m:1.2, d:'움직이며 5번 회전 베기', f:c => { for (let i = 0; i < 5; i++) later(i * .15, () => { FX.push({k:'slash', x:P.x, y:P.y - 3, fx:Math.cos(i * 1.3), fy:Math.sin(i * 1.3), r:40, c:wcol(), arc:-1, big:1, t:.15, max:.15}); sfx('swing'); area(P.x, P.y, 32, () => c.d(1.2), .4); }); }},
    {n:'철벽의 외침', ic:'벽', buff:10, d:'공격 +30%, 받는 피해 -40%', f:c => { st.buff = st.guard = 10 * c.t; ringFx(P.x, P.y, 26, '#ffcc44', .5); }},
    {n:'도약 강타', ic:'도', m:5.5, d:'앞으로 뛰어들어 내려찍기, 벽·물도 넘음', f:c => { dash(30, 1); st.inv = Math.max(st.inv, .4); pix('slam', P.x, P.y + 4, {s:.55, t:1}); explode(P.x, P.y, 40, c.d(5.5)); }},
    {n:'대지진', ic:'진', m:2.2, d:'3번 퍼지는 지진, 적을 둔화', f:c => { const {x, y} = P; pix('slam', x, y + 4, {s:.8, t:1.3}); [32, 56, 80].forEach((r, i) => later(i * .25, () => { ringFx(x, y, r, '#ff9030', .5); for (let k = 0; k < 8; k++) FX.push({k:'wave', x:x + Math.cos(k * .785) * (r - 14), y:y + Math.sin(k * .785) * (r - 14), fx:Math.cos(k * .785), fy:Math.sin(k * .785), n:2, t:.4, max:.4}); ringFx(x, y, r - 8, '#ffe0a0'); sfx('boom'); area(x, y, r, () => c.d(2.2), 1, e => { e.slow = 3; }); })); }},
    {n:'천벌의 검', ic:'천', m:3, d:'하늘의 검 8자루 + 대폭발(6배)', f:c => {
      for (let i = 0; i < 8; i++) later(i * .12, () => { const t = foes(P.x, P.y, 120); if (t.length) strike(t[rnd(t.length)], c.d(3), '#ffe070', 'sword'); });
      later(1.1, () => { st.flash = .3; explode(P.x, P.y, 90, c.d(6)); });
    }},
  ],
  [ // 도적: 돌진, 독, 치명타
    {n:'그림자 질주', ic:'질', m:1.9, d:'돌진하며 베기, 잠깐 무적', f:c => { const [x, y] = dash(25); st.inv = Math.max(st.inv, .4); FX.push({k:'trail', x, y, x2:P.x, y2:P.y, t:.3, max:.3}); for (const e of En.slice()) if (e.hp > 0 && segD(e.x, e.y, x, y, P.x, P.y) < 12 + e.r) { cutFx(e); hit(e, c.d(1.9), st.ax, st.ay); } }},
    {n:'독 단검', ic:'독', m:.9, d:'독 묻은 단검 5개 투척', f:c => { for (let k = -2; k <= 2; k++) shotAt(c.a + k * .16, 190, c.d(.9), {arrow:1, col:'#a0ff50', on:e => { setDot(e, 4, c.d(.12), '#b0f040'); pix('acid', e.x, e.y + 4, {s:.45, t:1}); }}); }},
    {n:'그림자 숨기', ic:'숨', buff:5, d:'치명타 +40%. 처음 절반은 무적', f:c => { st.inv = Math.min(2.5 * c.t, st.scd[2] / 2); st.focus = 5 * c.t; pix('dark', P.x, P.y + 4, {s:.5, t:1.3}); FX.push({k:'poof', x:P.x, y:P.y, t:.4, max:.4}); ringFx(P.x, P.y, 20, '#a070ff'); }},
    {n:'난무', ic:'난', m:.7, d:'가까운 적 하나를 8번 연속 베기', f:c => { for (let i = 0; i < 8; i++) later(i * .07, () => { const e = foes(P.x, P.y, 60).sort((a, b) => hyp(a.x - P.x, a.y - P.y) - hyp(b.x - P.x, b.y - P.y))[0]; if (e) { const a = Math.random() * 7; if (i % 3 === 0) pix('flurry', e.x, e.y - 8, {s:.7, t:.5}); FX.push({k:'slash', x:e.x, y:e.y - 6, fx:Math.cos(a), fy:Math.sin(a), r:18, arc:.3, c:wcol(), t:.12, max:.12}); hit(e, c.d(.7), 0, 0); } }); }},
    {n:'연막 폭탄', ic:'폭', m:2, d:'앞쪽에 폭탄 3개, 적을 둔화', f:c => { const {x, y} = P, a = c.a; for (let i = 1; i < 4; i++) later(i * .15, () => { const X = x + Math.cos(a) * i * 26, Y = y + Math.sin(a) * i * 26; explode(X, Y, 28, c.d(2)); pix('smoke', X, Y + 6, {s:.45, t:1.8, a:.85}); for (const e of foes(X, Y, 28)) e.slow = 3; }); }},
    {n:'그림자 분신', ic:'분', m:1.6, d:'분신들이 무적으로 12번 난도질', f:c => { st.inv = Math.max(st.inv, 1.4); pix('hands', P.x, P.y + 4, {s:1.1, t:1.7}); for (let i = 0; i < 12; i++) later(i * .1, () => { const t = foes(P.x, P.y, 130); if (!t.length) return; const e = t[i % t.length], a = Math.random() * 7, X = Math.cos(a) * 26, Y = Math.sin(a) * 26; FX.push({k:'trail', x:e.x - X, y:e.y - 6 - Y, x2:e.x + X, y2:e.y - 6 + Y, up:6, t:.3, max:.3}); if (i % 2) cutFx(e); hit(e, c.d(1.6), 0, 0); }); }},
  ],
  [ // 마법사: 원소 광역
    {n:'메테오', ic:'운', m:2.6, d:'앞쪽 지점에 운석', f:c => meteor(P.x + st.ax * 40, P.y + st.ay * 40, 30, c.d(2.6))},
    {n:'얼음 창', ic:'빙', m:1.2, d:'관통하는 창 3개, 적을 둔화', f:c => { for (let k = -1; k <= 1; k++) shotAt(c.a + k * .14, 200, c.d(1.2), {pierce:1, arrow:1, col:'#a0e8ff', on:e => { e.slow = 3; pix('flake', e.x, e.y + 3, {s:.5, t:.9}); }}); }},
    {n:'마나 보호막', ic:'막', sh:40, d:'12초간 피해 흡수 (최대 HP 비율)', f:c => { st.shield = Math.round(stat().mhp * .4 * c.t); st.shT = 12; pix('dome', P.x, P.y, {s:.75, a:.75, t:12, lp:2.4, at:P, c:'#80c8ff', u:f => { if (st.shield <= 0) f.t = 0; }}); ringFx(P.x, P.y, 22, '#60b0ff', .5); }},
    {n:'연쇄 번개', ic:'번', m:1.1, d:'적 사이를 6번 튀는 번개', f:c => {
      let x = P.x, y = P.y - 8, last = null; pix('thunder', x, P.y + 3, {s:.5, t:.7, c:'#80c0ff'});
      for (let i = 0; i < 6; i++) later(i * .07, () => { const t = foes(x, y, 80).sort((a, b) => (a === last) - (b === last) || hyp(a.x - x, a.y - y) - hyp(b.x - x, b.y - y))[0]; if (!t) return; FX.push({k:'bolt', x, y, x2:t.x, y2:t.y - 6, c:'#a0d8ff', t:.22, max:.22}); x = t.x; y = t.y - 6; last = t; hit(t, c.d(1.1), 0, 0); });
    }},
    {n:'눈보라', ic:'눈', m:.6, d:'3초간 주변에 눈보라, 적을 둔화', f:c => { pix('nova', P.x, P.y, {s:.66, t:3.1, at:P}); for (let i = 0; i < 10; i++) later(i * .3, () => { ringFx(P.x, P.y, 70, '#d0f0ff', .3); for (let k = 0; k < 5; k++) FX.push({k:'pillar', x:P.x + rnd(120) - 60, y:P.y + rnd(100) - 50, c:'#c0ecff', t:.25, max:.25}); area(P.x, P.y, 68, () => c.d(.6), .2, e => { e.slow = 2; }); }); }},
    {n:'유성우', ic:'유', m:2, d:'주변에 운석 12개가 쏟아짐', f:c => { pix('column', P.x, P.y + 3, {s:.8, t:1.4, c:'#ff9050'}); for (let i = 0; i < 12; i++) later(i * .13, () => { const t = foes(P.x, P.y, 110), e = i % 3 < 2 && t[rnd(t.length)]; e ? meteor(e.x, e.y, 26, c.d(2)) : meteor(P.x + rnd(160) - 80, P.y + rnd(120) - 60, 26, c.d(2)); }); }},
  ],
  [ // 궁수: 가장 먼 사거리, 거리 벌리기 (내용은 evolve.js)
    {n:'관통 사격', ic:'관', m:2.4, d:'빛줄기 한 발. 뒤의 적일수록 아픔', f:c => ARCHER.pierce(c)},
    {n:'유도 화살', ic:'유', m:.8, d:'화살 6발이 휘어지며 적을 쫓음', f:c => ARCHER.homing(c)},
    {n:'매의 눈', ic:'매', buff:8, d:'매와 함께 사냥. 치명 +40% 속도 +15', f:c => ARCHER.hawk(c)},
    {n:'도약 폭격', ic:'도', m:3.4, d:'뒤로 뛰며 폭발 화살, 잠깐 무적, 벽·물도 넘음', f:c => ARCHER.leap(c)},
    {n:'가시덩굴', ic:'덩', m:.7, d:'3초간 적을 묶고 찌르는 덩굴', f:c => ARCHER.vines(c)},
    {n:'천공의 활', ic:'궁', m:1, d:'별의 활이 거대한 화살을 쏨(12배)', f:c => ARCHER.sky(c)},
  ],
  [ // 오일러: 공식이 그대로 공격 궤적이 됨 (계산은 math.js)
    {n:'오일러 공식', ic:'원', m:.6, eq:'e^iθ = cosθ + i·sinθ', d:'단위원을 도는 지름이 적을 훑음', f:c => EULER.spin(c)},
    {n:'푸리에 급수', ic:'급', m:.6, eq:'f(x) = Σ sin(nx)/n', d:'사인파 5개가 겹쳐 네모파로', f:c => EULER.fourier(c)},
    {n:'자연상수 e', ic:'지', buff:10, eq:'dy/dt = y', d:'공격력이 지수로 자람 (최대 82%)', f:c => EULER.exp(c)},
    {n:'로그 나선', ic:'나', m:.9, eq:'r = a·e^bθ', d:'나선으로 퍼지는 숫자 15개', f:c => EULER.spiral(c)},
    {n:'소용돌이', ic:'소', m:.5, eq:'v = Γ / 2πr', d:'3초간 적을 휘감아 모음', f:c => EULER.vortex(c)},
    {n:'오일러 항등식', ic:'영', m:1.1, eq:'e^iπ + 1 = 0', d:'반원 끝 -1에서 대폭발(8배)', f:c => EULER.identity(c)},
  ],
  [ // 아인슈타인: 빛과 시공간 (계산은 math.js)
    {n:'광전효과', ic:'광', m:.8, eq:'E = hν − φ', d:'빛알 3발, 맞은 곳에서 전자가 튐', f:c => EINSTEIN.photo(c)},
    {n:'브라운 운동', ic:'브', m:.7, eq:'⟨x²⟩ = 2Dt', d:'제멋대로 떠도는 입자 12개', f:c => EINSTEIN.brown(c)},
    {n:'시간 지연', ic:'시', buff:8, eq:'Δt′ = γΔt', d:'주변 적·탄이 느려짐, 공격 +30%', f:c => EINSTEIN.dilate(c)},
    {n:'질량-에너지', ic:'질', m:4, eq:'E = mc²', d:'작은 질량이 통째로 폭발', f:c => EINSTEIN.mc2(c)},
    {n:'웜홀', ic:'웜', m:.7, eq:'r² = b² + l²', d:'건너뛰며 양쪽 입구가 6번 타격', f:c => EINSTEIN.worm(c)},
    {n:'중력장', ic:'중', m:1.2, eq:'Gμν = 8πG/c⁴ · Tμν', d:'시공간을 휘어 모으고 중력파(7배)', f:c => EINSTEIN.gravity(c)},
  ],
  [ // 천재공학자: 로봇이 함께 싸우고 표적 하나에 화력을 모음 (내용은 engineer.js)
    {n:'손바닥 광선포', ic:'광', m:2.3, d:'앞으로 굵은 광선, 모두 꿰뚫음', f:c => ENGINEER.palm(c)},
    {n:'전투 드론', ic:'드', m:.32, d:'스스로 쏘는 드론 2대 (최대 3대)', f:c => ENGINEER.drones(c)},
    {n:'강화복 과부하', ic:'과', buff:10, d:'공격 +30%, 로봇도 더 빨라짐', f:c => ENGINEER.over(c)},
    {n:'방패 로봇', ic:'방', m:.75, d:'적 탄을 막고 졸개를 붙잡는 로봇', f:c => ENGINEER.guard(c)},
    {n:'유도 미사일', ic:'미', m:.75, d:'표적을 쫓아가 터지는 미사일 8발', f:c => ENGINEER.missiles(c, 8)},
    {n:'군단 소집', ic:'군', m:.9, d:'로봇 12대가 한 적을 집중 공격', f:c => ENGINEER.legion(c)},
  ],
  [ // 화학자: 산·염기·금속을 번갈아 묻히면 반응이 일어남 (내용은 chemist.js)
    {n:'염산 투척', ic:'산', m:2, eq:'HCl → H⁺ + Cl⁻', d:'산을 묻힘. 염기와 만나면 폭발', f:c => CHEM.acid(c)},
    {n:'강염기 플라스크', ic:'염', m:.9, eq:'NaOH → Na⁺ + OH⁻', d:'세 병. 염기를 묻히고 둔화', f:c => CHEM.base(c)},
    {n:'촉매', ic:'촉', buff:10, eq:'k = A·e^(−Eₐ/RT)', d:'공격 +30%, 반응 피해 +40%', f:c => CHEM.cat(c)},
    {n:'금속 분말', ic:'금', m:.65, eq:'Al → Al³⁺ + 3e⁻', d:'5번 뿜음. 산과 부식, 염기와 연쇄', f:c => CHEM.metal(c)},
    {n:'중합 반응', ic:'중', m:.75, eq:'n CH₂=CH₂ → (CH₂–CH₂)ₙ', d:'고분자 사슬로 적을 모아 묶음', f:c => CHEM.poly(c)},
    {n:'주기율표', ic:'주', m:.55, eq:'Z = 1, 2, 3 … 118', d:'원소가 쏟아진 뒤 대폭발(7배)', f:c => CHEM.table(c)},
  ],
  [ // 흑점: 등 뒤에 뜬 죽은 별이 대신 때림 (내용은 sunspot.js). ic = 아이콘 번호
    {n:'별의 연타', ic:138, m:.27, d:'별이 튀어나가 10번 난타 + 마지막 한 방', f:c => SUN.rush(c)},
    {n:'중력 낚기', ic:139, m:2.6, d:'앞쪽 적을 코앞으로 끌어옴, 둔화', f:c => SUN.pull(c)},
    {n:'일식', ic:140, buff:10, d:'공격 +30%, 별이 곁에서 함께 때림', f:c => SUN.eclipse(c)},
    {n:'별의 충돌', ic:141, m:5, d:'큰 주먹 둘이 양쪽에서 맞부딪침', f:c => SUN.clap(c)},
    {n:'태양풍', ic:142, m:.7, d:'몸에서 9번 퍼지는 바람, 둔화', f:c => SUN.wind(c)},
    {n:'사건의 지평선', ic:143, m:1.8, d:'보스까지 멈추고 10번 때린 뒤 폭발(7배)', f:c => SUN.horizon(c)},
  ],
];
// 패시브 (트리 6~11번 칸, Lv5까지): 종류 → [이름, 1레벨당 수치, 단위]
const PASK = {atk:['공격력', 3, '%'], crit:['치명타', 2, '%'], hp:['최대 HP', 4, '%'], def:['방어력', 5, '%'], spd:['속도', 2, ''], cd:['스킬 대기', -3, '%'], mp:['최대 MP', 8, '%'], leech:['피해 흡혈', .5, '%'], skd:['스킬 피해', 4, '%'], critD:['치명타 피해', 4, '%']};
[
  ['대검 숙련:atk', '투지:crit', '피의 칼날:leech', '파괴자:skd', '강철 피부:def', '거인의 체력:hp'],
  ['단검 숙련:atk', '급소 찌르기:crit', '날랜 발:spd', '암살자:skd', '질긴 목숨:hp', '빠른 손:cd'],
  ['마력 증폭:atk', '마력 폭주:crit', '원소 지배:skd', '빠른 영창:cd', '마나의 샘:mp', '마력 갑옷:def'],
  ['활 숙련:atk', '약점 간파:crit', '바람걸음:spd', '꿰뚫는 힘:skd', '사냥꾼의 체력:hp', '속사의 손:cd'],
  ['공리의 힘:atk', '수학적 직관:crit', '무한급수:mp', '미적분:skd', '위상 방패:def', '암산:cd'],
  ['광속 불변:atk', '사고 실험:crit', '우주 상수:mp', '통일장 이론:skd', '관성:def', '상대성:cd'],
  ['동력로 출력:atk', '조준 보정:crit', '예비 배터리:mp', '로봇 공학:skd', '합금 장갑:def', '빠른 재장전:cd'],
  ['고농도:atk', '정밀 계량:crit', '증류:mp', '반응 수율:skd', '실험복:def', '예비 시약:cd'],
  ['권갑 숙련:atk', '흑염:crit', '맥동:leech', '유성 난타:skd', '암흑 피부:def', '마주 선 별:hp'],
].forEach((l, c) => l.forEach(x => { const [n, pk] = x.split(':'); SKILLS[c].push({n, pk, d:'패시브 (항상 적용)'}); }));
// 연타 강화 (흑점): 스탯도 오르고 rb = 별의 연타 피해 +%, 끝까지(Lv10) 찍으면 rd 효과가 생김. 스탯은 레벨당 절반이라 Lv10이 다른 패시브의 Lv5와 같음
const RB = (k, v, rd) => Object.assign(k, {v, rb:5, rd, d:`Lv10: ${rd}`});
RB(SKILLS[8][9], 2, '연타 15번으로 늘어남'); RB(SKILLS[8][11], 2, '맞은편에서도 주먹이 쏟아짐');
// 직업 밸런스: 스킬마다의 피해 배수(액티브 6개) + 마지막은 진화했을 때 직업 전체에 더 곱하는 배수. 화면의 배율·"n배" 설명에도 같이 적용됨
const BAL = [
  [1, 1, 1, 1.1, 1.25, 1.15, 1.15],
  [1.25, 1, 1, 1.1, 1.4, 1.5, 1.1],
  [1, 1.3, 1, 1.1, 1.4, 1.5, 1.1],
  [1.15, 1.05, .75, 1.4, 1.4, 1.5, 1.1],
  [1, 1, 1, 1, 1, 1, 1],
  [1, .85, 1, 1.2, 1.4, 1.3, 1],
  [1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1],
];
const bal = (i, c = P.cls, evo = evolved(i)) => i > 5 ? mySkills()[i].q || 1 : BAL[c][i] * (evo ? BAL[c][6] : 1);
const times = (s, q) => s.replace(/(\d+)배/g, (_, n) => Math.round(n * q) + '배');
SKILLS.forEach((l, c) => l.forEach((k, i) => { if (i < 6) k.d = times(k.d, BAL[c][i]); }));
SKILLS.forEach(l => l.forEach((k, i) => Object.assign(k, {lv:SKLV[i], mp:SKMP[i], cd:SKCD[i]})));
const isAct = i => i < 6 || i > 11 && i < 25 && i % 3 === 0 || i === 28, isUlt = i => i === 5 || i === 15;  // 12번부터는 전직 스킬 (job.js)
const skMax = i => isAct(i) || mySkills()[i].sb != null || mySkills()[i].rb || mySkills()[i].tr ? SKMAX : 5;
const pas = k => mySkills().reduce((a, s, i) => s.pk === k ? a + (s.v || PASK[k][1]) * P.sk[i] : a, st && st.awT > 0 && P.jt > 2 && P.sk[24] ? (mySkills()[24].aw[k] || 0) * (evolved(24) ? 1.5 : 1) : 0);
const boostOf = i => 1 + (mySkills().reduce((a, s, j) => s.sb === i ? a + s.v * P.sk[j] : !i && s.rb ? a + s.rb * P.sk[j] : a, 0) + (isUlt(i) ? trV('ult') : 0)) / 100;  // '○○ 강화' 패시브와 궁극기 특기
function meteor(x, y, r, d) { FX.push({k:'meteor', x, y, r, t:.45, max:.45}); later(.45, () => { explode(x, y, r, d); pix('mete', x, y + 4, {s:r / 45, t:1.2}); }); }

const mySkills = () => P.jt ? JOBS[P.cls][P.jb].all : SKILLS[P.cls], icoOf = i => mySkills()[i].ic > 0 ? mySkills()[i].ic : P.cls * 6 + i, mpCost = (i, r = P.sk[i] || 1) => Math.round(mySkills()[i].mp * (1 + .2 * (r - 1)) * (1 + (eng('mpc') + trV('heavy') * 1.5) / 100));  // 스킬 레벨만큼 세지고 MP도 더 듦 (Lv10이면 2.8배)
function useSkill(slot) {
  const i = P.sl[slot], sk = mySkills()[i], S = stat();
  if (!P.sk[i]) return msg(`${sk.n}: 메뉴 → 스킬에서 먼저 배우자`);
  if (st.scd[i] > 0 || st.roll > 0 || st.down > 0) return;
  if (P.mp < mpCost(i)) { st.noMp = performance.now(); return msg('MP가 부족하다! 평타를 맞히면 회복된다'); }
  const col = P.cls === 8 ? myHot() : CCOL[P.cls]; FX.push({k:'circle', x:P.x, y:P.y, r:isUlt(i) ? 60 : 26, c:col, t:isUlt(i) ? 1.4 : .6, max:isUlt(i) ? 1.4 : .6}); burst(P.x, P.y, col, isUlt(i) ? 24 : 8, 60, -50);
  if (isUlt(i)) { st.dark = 2; st.flash = .3; st.ult = {n:skName(i), t:.9}; }  // 궁극기 연출
  if (!(trX('heavy') && Math.random() < .15)) P.mp -= mpCost(i);
  st.skAt = performance.now(); st.scd[i] = sk.cd * S.cdr * (1 + (pas('cd') + eng('cd')) / 100) * (isUlt(i) && trX('ult') ? .8 : 1); sfx('skill'); trCast();
  const t = skMul(P.sk[i]), pow = S.pow * t * boostOf(i) * (1 + (pas('skd') + eng('skd') + trV('heavy')) / 100);
  const evo = evolved(i), c = {t, evo, x:P.x, y:P.y, a:aim(near1(P.cls) ? 70 : range()), d:m => Math.max(1, Math.round(pow * m * bal(i) * (.9 + Math.random() * .2)))};
  if (evo) { FX.push({k:'circle', x:P.x, y:P.y, r:isUlt(i) ? 84 : 42, c:'#ffe070', t:.8, max:.8}); ringFx(P.x, P.y, 48, '#fff0a0', .5); burst(P.x, P.y, '#ffe070', 14, 90, -60); float(P.x, P.y - (sk.eq ? 44 : 32), skName(i) + '!', '#ffe070', 12); }  // 진화한 기술은 금빛
  if (sk.eq) { float(P.x, P.y - 30, sk.eq, '#d0fff0', 12); Tx.at(-1).t = 1.4; }
  else if (!evo && !isUlt(i) && i > 1) float(P.x, P.y - 24, sk.n, '#ffe066', 9);
  netAct('s', i); owned(i === WIDEI && 'wide', () => sk.f(c)); if (evo && i < 6) EVO[P.cls][i][2](c); echo(sk, c); if (!sk.buff && !sk.sh) jobCast(c);
}
const skLock = i => P.sk[i] ? '' : [SKT[i] > P.jt && `${SKT[i]}차 전직`, P.lv < mySkills()[i].lv && `캐릭터 Lv${SKLV[i]}`, mySkills()[i].sb != null && !P.sk[mySkills()[i].sb] && `${mySkills()[mySkills()[i].sb].n} 배우기`].filter(x => x).join(', ');
function upSkill(i) {
  const k = mySkills()[i];
  const no = skLock(i); if (no) return msg(`필요: ${no}`);
  if (P.sk[i] >= skMax(i)) return msg('이미 최대 레벨이다');
  if (P.sp < 1) return msg('스킬 포인트가 없다 (Lv110까지 레벨업마다 +1)');
  P.sp--; P.sk[i]++; msg(P.sk[i] > 1 ? `${k.n} Lv${P.sk[i]}!` : `${k.n}을(를) 배웠다!`); st.skT = {i, t:performance.now()};
  if (evolved(i)) { msg(`${k.n} → ${skName(i)} 진화!`); st.flash = .3; sfx('crit'); }
  if (isAct(i) && P.sk[i] === 1 && !P.sl.includes(i)) { const s = P.sl.findIndex(x => !P.sk[x]); if (s >= 0) P.sl[s] = i; }  // 아직 못 배운 스킬이 든 칸이 있으면 바로 장착
  sfx('lvl'); save();
}
function upMax(i) {  // 찍을 수 있는 데까지 한 번에
  if (P.sp < 2 || skLock(i) || P.sk[i] >= skMax(i) - 1) return upSkill(i);
  if (!P.sk[i]) upSkill(i); const n = Math.min(P.sp, skMax(i) - P.sk[i]) - 1; if (n > 0) { P.sp -= n; P.sk[i] += n; } if (P.sp && P.sk[i] < skMax(i)) upSkill(i);
}
function setSlot(i, slot) {  // 이미 다른 칸에 있으면 서로 자리를 바꿈
  const k = mySkills()[i]; if (!isAct(i)) return msg('패시브는 장착하지 않아도 항상 적용된다'); if (!P.sk[i]) return msg('먼저 배워야 장착할 수 있다');
  const o = P.sl.indexOf(i); if (o >= 0) P.sl[o] = P.sl[slot];
  P.sl[slot] = i; msg(`${slot + 1}번 칸: ${k.n}`); save();
}
const skDesc = i => { const k = mySkills()[i], r = P.sk[i]; if (k.tr) return trS(k.tr, r); if (k.sb != null) return `${mySkills()[k.sb].n} 피해 +${k.v * (r || 1)}%${r && r < skMax(i) ? ` → +${k.v * (r + 1)}%` : ''}`; if (k.pk) { const [n, v0, u] = PASK[k.pk], v = k.v || v0, M = skMax(i), w = q => (v > 0 ? '+' : '') + +(v * q).toFixed(1) + u; return `${n} ${r ? w(r) : ''}${r && r < M ? ' → ' : ''}${r < M ? w(r + 1) : ''}${k.rb ? ` · 연타 +${k.rb * (r || 1)}%` : ''}`; } const f = q => i === 15 && !k.m ? `피해 x${haltUp(q, q >= SKMAX).toFixed(2)}` : k.m ? 'x' + +(k.m * skMul(q) * bal(i, P.cls, q >= SKMAX) * boostOf(i)).toFixed(2) : k.sh ? Math.round(k.sh * skMul(q)) + '%' : +(k.buff * skMul(q)).toFixed(1) + '초'; return `${f(r || 1)}${r && r < SKMAX ? ` → ${f(r + 1)}` : ''}${i === WIDEI ? ' (졸개 2배)' : k.w ? ' · ' + wardS(k.w, skMul(r || 1), r >= SKMAX) : ''} · MP${mpCost(i)}${r && r < SKMAX ? `→${mpCost(i, r + 1)}` : ''} · ${k.cd}초`; };
function resetSkills() {
  const c = P.lv * 20, n = P.sk.reduce((a, v) => a + v, 0) - 1;
  if (n < 1) return msg('아직 찍은 스킬이 없다');
  if (P.gold < c) return msg(`골드가 부족하다! (${c} 필요)`);
  if (st.rsOk !== 2) { msg(`한 번 더 누르면 스킬 ${n}점을 돌려받음`); st.rsOk = 2; return; }
  const sp = P.sp; st.rsOk = 0; P.gold -= c; initSkills(P); P.sp = sp + n; msg(`스킬 포인트 ${n}점을 돌려받았다!`); sfx('lvl'); save();
}
const initSkills = p => { p.sk = [1, ...Array(p.jt ? SKN - 1 : 11).fill(0)]; p.sp = Math.min(p.lv, SPLV) - 1; p.sl = [0, 1, 2, 3].slice(0, p.jt > 1 ? 4 : 3); };
