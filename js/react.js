'use strict';
// ---------- 간파: 예고된 공격이 닿는 순간에 맞춰 구르면 보상 ----------
const PARRY = {win:.2, touch:.24, t:2.5, x:1.3, cd:3, cut:1.5, mp:.15};  // 판정 시간(터치는 조금 넉넉), 피해 배수와 지속, 다시 되기까지, 줄어드는 스킬 대기, 돌려받는 MP
function parry() {
  if (ally || st.prCd > 0 || !(st.roll > ROLL.t - (TOUCH ? PARRY.touch : PARRY.win))) return;
  const m = stat().mmp; st.prCd = PARRY.cd; st.edge = PARRY.t + (trX('edge') ? 1.5 : 0); if (trX('klife')) healP(.08); st.scd = st.scd.map(v => Math.max(0, v - PARRY.cut)); P.mp = Math.min(m, P.mp + m * PARRY.mp);
  freeze = Math.max(freeze, .1); sfx('parry'); float(P.x, P.y - 26, '간파!', '#ffe070', 14);
  owned('me', () => { ringFx(P.x, P.y, 34, '#ffe070', .4); ringFx(P.x, P.y, 20, '#ffffff', .3); burst(P.x, P.y - 6, '#ffe070', 12, 120); });
}
// 적의 공격 판정. at(x, y) = 그 자리에 있으면 맞는지. 맞을 자리에서 막 굴러 나온 것도 간파로 침
function foeHit(at, d) {
  if (at(P.x, P.y)) { if (st.inv <= 0) return hurtPlayer(Math.round(d)); parry(); }
  else if (st.roll > 0 && at(...st.r0)) parry();
}

// ---------- 보스의 빈틈: 큰 기술을 다 쓰고 나면 잠깐 지쳐서 멈추고, 그동안 더 아파함 ----------
const OPEN = {t:1.8, rage:1.4, x:1.35, cd:7};  // 길이, 분노했을 때 길이, 피해 배수, 다음 빈틈까지
const BIG = {  // 빈틈이 생기는 기술: 다 끝날 때까지 걸리는 시간 [평소, 분노]
  charge:[1.05, 1.05], jump:[1, 1], line:[1.35, 1.35], cross:[1.35, 1.35], spiral:[1.15, 1.75], interf:[1.8, 3.6], heat:[1.4, 1.4],
  lance:[1.2, 1.8], quake:[1, 2.4], pull:[2.4, 2.4], gaze:[3.6, 3.6], tents:[1.2, 1.2], beams:[1.9, 3.1], nova:[2.6, 2.6], dial:[2.2, 3.1], gears:[2.4, 3.5], fold:[3.1, 4.5], stitch:[2, 3.4], seal:[2, 3], lines:[2.3, 3.4],
};
function foeCast(e, n, R, o) {  // o: 이 기술 뒤에 빈틈이 생김 (방장이 정해 친구에게도 알림)
  PAT[n](e, R); if (!o) return;
  const t = BIG[n][R ? 1 : 0]; e.sc = Math.max(e.sc, t + .1);
  later(t, () => { if (e.hp <= 0 || e.psi > 0 || e.cast > 0 || e.jt > 0) return; e.open = e.openM = R ? OPEN.rage : OPEN.t; float(e.x, e.y - 40, '빈틈!', '#80f0ff', 14); sfx('item'); });
}

// ---------- 졸개의 행동 ----------
// rush 줄을 긋고 돌진, slam 원을 그리고 내려찍기, guard 앞을 막는 방패 (뒤에서 치거나, 세 번 막게 해 깨거나, 찌르러 나올 때 노림). 없으면 그냥 쫓아옴
// 보스가 부른 졸개는 예전처럼 쫓아오기만 함: 보스의 예고와 섞이지 않게
const MOBA = {
  rush:{near:26, far:72, wait:.65, v:200, t:.38, rest:1, x:1.25}, slam:{near:0, far:30, wait:.8, r:22, rest:1, x:1.35}, guard:{near:0, far:36, wait:.6, v:170, t:.18, rest:1.2, x:1.2},
};
for (const [a, l] of Object.entries({
  rush:'wolf swolf spider bat scorp sslime eye firebat shrike shark wstar cdog inkw shears', slam:'slime ice cslime magma golem exp griff nebula cdoll', guard:'skel mummy knight dknight bot angel mer shade cblade mark',
})) for (const k of l.split(' ')) MON[k].act = a;
const GUARD = 3, turn = (a, b, m) => a + clamp((b - a + 9.42478) % 6.283185 - 3.141593, -m, m);
const shielded = e => e.act === 'guard' && !e.sum && !(e.brk > 0 || e.cast > 0 || e.dash > 0 || e.rest > 0);
function guardHit(e) {  // 방패병이 맞을 때의 피해 배수
  if (e.boss || e.act !== 'guard' || e.sum || e.fa == null) return 1;
  const a = Math.atan2(P.y - e.y, P.x - e.x) - e.fa; if (Math.cos(a) < -.2) return 1.3;
  if (!shielded(e) || Math.cos(a) < .3) return 1;
  if (++e.grd < GUARD) { float(e.x, e.y - 26, '막음', '#a0c8ff', 8); return .4; }
  e.grd = 0; e.brk = 3; e.rest = 1.2; float(e.x, e.y - 28, '방패가 깨졌다!', '#ffe070', 10); ringFx(e.x, e.y, 20, '#a0c8ff'); sfx('crit'); return 1;
}
function mobAI(e, T, d, dt) {  // true면 이번 프레임은 여기서 움직임까지 정함
  const A = !e.boss && !e.sum && MOBA[e.act]; if (!A) return false;
  const a = Math.atan2(T.y - e.y, T.x - e.x), hurt = r => foeHit((x, y) => hyp(x - e.x, y - e.y) < r, e.atk * A.x);
  e.fa = e.cast > 0 || e.dash > 0 || e.rest > 0 ? e.fa : turn(e.fa ?? a, a, e.act === 'guard' ? 1.9 * dt : 7); e.brk -= dt;
  if (e.cast > 0) {
    if ((e.cast -= dt) > 0) return true;
    if (A.v) { e.dash = A.t; e.dvx = Math.cos(e.fa) * A.v; e.dvy = Math.sin(e.fa) * A.v; } else { const {x, y} = e.sp0; e.rest = A.rest; aoe(x, y, A.r, e.atk * A.x); }
    return true;
  }
  if (e.dash > 0) { moveE(e, e.dvx * dt, e.dvy * dt); if ((e.dash -= dt) <= 0) e.rest = A.rest; hurt(e.r + 6); return true; }
  if (e.rest > 0) { e.rest -= dt; return true; }
  if ((e.acd -= dt) > 0 || !e.ag || d < A.near || d > A.far || En.filter(o => !o.boss && (o.cast > 0 || o.dash > 0)).length > 1) return false;  // 한꺼번에 둘까지만
  e.acd = 3 + Math.random() * 2; e.cast = A.wait; const u = f => { if (e.hp <= 0) f.t = 0; };
  if (A.r) { e.sp0 = {x:e.x, y:e.y}; FX.push({k:'warn', x:e.x, y:e.y, r:A.r, t:A.wait, max:A.wait, u, own:e}); }
  else { const {x, y} = e, L = A.v * A.t + e.r, c = Math.cos(a), s = Math.sin(a), w = e.r + 2; e.fa = a;
    mathFx({x, y, t:A.wait, c:'#ff4040', u, own:e, dr:f => { const p = 1 - f.t / f.max, at = (l, o) => [x + c * l - s * o, y + s * l + c * o]; line2([at(4, w), at(L, w), at(L + 8, 0), at(L, -w), at(4, -w)], '#ff4040', 2.5, .9); line2([at(4, 0), at(4 + (L - 4) * p, 0)], '#ff8060', w * 1.6, .55); }}); }
  return true;
}
function drawFoe(e, now) {  // 빈틈(머리 위를 도는 별)과 방패(앞쪽 푸른 활)
  if (e.hp <= 0) return;
  if (e.boss && e.open > 0) {
    const [X, Y] = S2(e.x, e.y, Math.min(W3.on ? 118 : 90, AT['b_' + e.k][3] * bossS(e) * (W3.on ? STAND : 1)) * .8), a = Math.min(1, e.open * 4);
    for (let i = 0; i < 4; i++) { const q = now / 260 + i * 1.5708, x = X + Math.cos(q) * 22, y = Math.max(30, Y) + Math.sin(q) * 7; glow(x, y, 9, '#ffe070', a * .7); g.globalAlpha = a; tx('★', x, y + 4, '#ffe070', 11, 'center'); g.globalAlpha = 1; }
    line2(arc2(e.x, e.y, e.r + 14, -1.5708, -1.5708 + 6.2832 * e.open / e.openM), '#80f0ff', 3, .9);
  } else if (shielded(e) && e.fa != null) line2(arc2(e.x, e.y, e.r + 7, e.fa - .95, e.fa + .95, 10), ['#8fc0ff', '#ffd080', '#ff9060'][e.grd] || '#8fc0ff', 3.5, .9);
}
