'use strict';
// ---------- 용병 ----------
// 다른 저장 칸의 캐릭터가 심연의 탑에서 함께 싸움. 원본의 복사본이라 그 세이브는 바뀌지 않음
// 기술 코드가 모두 P·st를 보므로, 용병 차례에만 P·st를 용병 것으로 바꿔 끼움 (asMerc). 용병이 만든 탄·효과는 by 표시로 끝까지 용병 것
const MERC = .6;  // 용병이 주는 피해 비율
const mercOk = k => { const d = SAVES[k]; return k !== slot && !!d && d.v === 3 && !!d.sk && !('melee' in d.eq); };
const mercN = k => `${jobN(SAVES[k])} Lv${SAVES[k].lv}`;
function callMerc() {
  if (P.merc == null || !mercOk(P.merc)) return null;
  const d = SAVES[P.merc]; return {P:{...fixSk(gearFix({...d})), x:P.x, y:P.y, map:P.map, mp:1e9}, st:newSt(), n:mercN(P.merc), lean:0, wait:1, stuck:0};
}
function asMerc(f, M = merc) {  // ally: 지금 차례인 용병·친구
  if (!M || ally) return f();
  const p = P, s = st, m = mouse, z = freeze, i = FX.length, j = Sh.length; ally = M; M.on = [p, s]; M.killed = 0; P = M.P; st = M.st; mouse = null;
  try { f(); } finally {
    P = p; st = s; mouse = m; M.on = ally = null; if (!M.killed) freeze = z;  // 용병이 때릴 때는 화면이 멈칫하지 않게
    for (let k = i; k < FX.length; k++) FX[k].by = M; for (let k = j; k < Sh.length; k++) Sh[k].by = M;
  }
}
const by = (o, f) => o.by ? asMerc(f, o.by) : f();
function asPlayer(f) {  // 처치 보상·층 돌파는 주인공 몫
  const M = ally, q = P, t = st, on = M.on; [P, st] = on; M.on = ally = null; M.killed = 1;
  try { f(); } finally { P = q; st = t; M.on = on; ally = M; }
}
function mercAI(dt) {
  const L = P; asMerc(() => {
    tickSt(dt); const S = stat(), C = P.cls; P.hp = S.mhp; P.mp = Math.min(S.mmp, P.mp + dt * (1 + S.mmp * .008)); merc.wait -= dt;
    const D = o => hyp(o.x - P.x, o.y - P.y), e = En.filter(o => o.hp > 0 && !o.ghost && !(o.psi > 0) && (!o.boss || o.seen)).sort((a, b) => D(a) - D(b))[0];
    const gap = e ? e.r + (C < 2 ? 12 : C === 3 ? 90 : 60) : 24, x = P.x, y = P.y; let t = L, near = gap;
    if (e) {  // 주인공과 겹치지 않게 적의 옆쪽(약 100도 돌아간 곳)에 자리 잡음. 막힌 곳이면 반대쪽, 그것도 안 되면 곧장
      const a = Math.atan2(L.y - e.y, L.x - e.x), at = [1.75, -1.75].map(q => ({x:e.x + Math.cos(a + q) * gap * .85, y:e.y + Math.sin(a + q) * gap * .85})).filter(o => free(o.x, o.y, 5)).sort((a, b) => D(a) - D(b))[0];
      if (at) { t = at; near = st.walk ? 6 : 14; } else t = e;
    }
    const d = D(t) || 1;
    if (st.walk = d > near) {
      const sp = (S.spd + (e ? 0 : 20)) * (st.sw > 0 ? .5 : 1) * dt; st.fx = (t.x - x) / d; st.fy = (t.y - y) / d;
      if (free(x + st.fx * sp, y, 4)) P.x += st.fx * sp; if (free(P.x, y + st.fy * sp, 4)) P.y += st.fy * sp;
      merc.stuck = hyp(P.x - x, P.y - y) < sp * .3 ? merc.stuck + dt : 0;
    }
    if (D(L) > (e ? 230 : 110) || merc.stuck > 1) { FX.push({k:'poof', x:P.x, y:P.y, t:.3, max:.3}, {k:'poof', x:L.x, y:L.y, t:.3, max:.3}); P.x = L.x; P.y = L.y; merc.stuck = 0; }  // 멀어지거나 나무에 걸리면 곁으로
    if (e && D(e) < gap + 14) {
      const q = merc.wait > 0 ? -1 : P.sl.findIndex(i => P.sk[i] && st.scd[i] <= 0 && P.mp >= mpCost(i)); if (q >= 0) { merc.wait = 1.2; useSkill(q); }
      attack();
    }
  });
}
function drawMerc(cx, cy, now) { const l = lean; lean = merc.lean; asMerc(() => drawPlayer(cx, cy, now)); merc.lean = lean; lean = l; }
function nextMerc() {  // 없음 → 다른 칸 캐릭터들 → 없음
  const c = [null, ...SAVES.keys()].filter(k => k == null || mercOk(k)), i = c.indexOf(P.merc ?? null); P.merc = c[(i + 1) % c.length]; mode = 'warp'; save();
}
const mercRow = () => ({s:P.merc != null && mercOk(P.merc) ? `용병: ${mercN(P.merc)} ↻` : SAVES.some((_, k) => mercOk(k)) ? '용병: 없음 ↻' : '용병 (다른 캐릭터 필요)', c:'#80e0c0', f:nextMerc});
