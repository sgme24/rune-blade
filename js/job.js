'use strict';
// ---------- 전직 ----------
// P.jt = 마친 전직 (0~3차), P.jb = 갈래 (0·1). 1차는 고유 능력, 2차는 스킬 칸 4번째와 새 스킬, 3차는 새 궁극기.
// 전직 스킬은 P.sk 12~16번: 12 공격, 13·14 패시브, 15 궁극기, 16 패시브
const JLV = [34, 70, 100], isJob = (c, b) => P.jt > 0 && P.cls === c && P.jb === b;
const LEARN = {jt:2, lv:0, mp:18, cd:10, req:[]}, ULT = {jt:3, lv:0, mp:40, cd:45, req:[12]}, PV = (n, pk, v, jt = 2) => ({n, pk, v, jt, lv:0, max:jt > 2 ? 5 : 10, req:[jt > 2 ? 15 : 12], d:'패시브 (항상 적용)'});
const JOBS = {
  4: [
    {tn:['해석학자', '급수의 대가', '제타의 현자'], d:'같은 적을 이어서 때릴수록 피해가 커짐 (최대 +30%)', sk:[
      {...LEARN, ic:58, n:'테일러 전개', m:1.5, eq:'f(x) = Σ f⁽ⁿ⁾(0)xⁿ/n!', d:'항이 늘수록 커지는 7번의 폭발', f:c => JOBF.taylor(c)},
      PV('수렴 판정', 'crit', 1), PV('적분 상수', 'skd', 2),
      {...ULT, ic:59, n:'리만 제타', m:1.8, eq:'ζ(½ + it) = 0', d:'영점마다 터지고 끝에 대폭발(40배)', f:c => JOBF.zeta(c)}, PV('극한', 'atk', 4, 3)]},
    {tn:['위상수학자', '매듭의 대가', '클라인의 현자'], d:'스킬이 30% 확률로 적의 반대편에서 한 번 더 나감', sk:[
      {...LEARN, ic:60, n:'뫼비우스 띠', m:.9, eq:'χ = 0, 면은 하나', d:'한 면뿐인 띠가 돌며 12번 벰', f:c => JOBF.moebius(c)},
      PV('연속 함수', 'cd', -1.5), PV('동형 사상', 'skd', 2),
      {...ULT, ic:61, n:'클라인 병', m:1.6, eq:'K = P² # P²', d:'빨아들여 안팎을 뒤집음(40배)', f:c => JOBF.klein(c)}, PV('다양체', 'skd', 4, 3)]},
  ],
  5: [
    {tn:['상대론자', '시간의 대가', '시공의 지배자'], d:'쓰러질 피해를 받으면 3초 전으로 되감김 (60초마다). 느려진 적에게 피해 +15%', sk:[
      {...LEARN, ic:62, n:'쌍둥이 역설', m:1.9, eq:'Δτ = Δt·√(1 − v²/c²)', d:'빛처럼 오가는 또 하나의 나', f:c => JOBF.twin(c)},
      PV('고유 시간', 'cd', -1.5), PV('등가 원리', 'skd', 2),
      {...ULT, ic:63, n:'광원뿔', m:1.5, eq:'ds² = 0', d:'시간을 멈추고 빛으로 심판(40배)', f:c => JOBF.cone(c)}, PV('시공간', 'atk', 4, 3)]},
    {tn:['양자역학자', '확률의 대가', '다세계의 관측자'], d:'공격이 7% 확률로 방어를 터널링해 4배 피해', sk:[
      {...LEARN, ic:64, n:'슈뢰딩거의 상자', m:13, eq:'|ψ⟩ = (|0⟩ + |1⟩)/√2', d:'반은 대폭발, 반은 곧바로 다시 씀', f:c => JOBF.cat(c)},
      PV('불확정성', 'critD', 4), PV('파동함수', 'skd', 2),
      {...ULT, ic:65, n:'다세계 해석', m:3.2, eq:'|Ψ⟩ = Σ cₙ|n⟩', d:'여섯 세계의 내가 공격 뒤 붕괴(40배)', f:c => JOBF.worlds(c)}, PV('결맞음', 'skd', 4, 3)]},
  ],
};
for (const c in JOBS) for (const b of JOBS[c]) b.all = [...SKILLS[c], ...b.sk];
const jobN = p => p.jt ? JOBS[p.cls][p.jb].tn[p.jt - 1] : CLS[p.cls].n;
const jobReady = () => !!JOBS[P.cls] && P.jt < 3 && P.lv >= JLV[P.jt];
const jobHint = () => { if (jobReady()) later(2.3, () => msg(`${P.jt + 1}차 전직을 할 수 있다! 르네 마을의 전직관에게`)); };

// ---------- 갈래마다의 고유 능력 ----------
function jobMul(e) {  // 한 대마다의 피해 배수
  if (!P.jt) return 1;
  if (isJob(4, 0)) { e.ser = Math.min(20, e.serT > 0 ? e.ser + 1 : 0); e.serT = 3; return 1 + .015 * e.ser; }
  if (isJob(5, 0)) return e.slow > 0 ? 1.15 : 1;
  if (isJob(5, 1) && Math.random() < .07) { float(e.x, e.y - 34, '터널링!', '#80ffe0', 12); ringFx(e.x, e.y, 20, '#80ffe0', .3); return 4; }
  return 1;
}
// f를 q 자리에서 쓴 것처럼 실행. 그때 생긴 효과·예약은 pos를 적어 두고 끝까지 그 자리에서 계산
function from(q, f) {
  const p = P, {x, y} = p, A = FX, B = st.pend, i = A.length, j = B.length; [p.x, p.y] = q;
  try { f(); } finally { p.x = x; p.y = y; for (let k = i; k < A.length; k++) { A[k].pos = q; if (A[k].at === p) A[k].at = {x:q[0], y:q[1]}; } for (let k = j; k < B.length; k++) B[k].pos = q; }
}
const posed = (o, f) => o.pos ? from(o.pos, f) : f();
function echo(sk, c) {  // 위상수학자: 적을 사이에 둔 반대편에서 60%로 한 번 더
  if (!isJob(4, 1) || sk.buff || Math.random() > .3) return;
  later(.3, () => { const e = near2(0); if (!e) return; const q = [2 * e.x - P.x, 2 * e.y - P.y], {ax, ay} = st; pix('portal', q[0], q[1] + 4, {s:.6, t:1, lp:1}); float(q[0], q[1] - 26, '위상 이동!', '#c0a0ff', 9);
    st.ax = -ax; st.ay = -ay; from(q, () => sk.f({...c, x:q[0], y:q[1], a:c.a + Math.PI, d:m => c.d(m * .6)})); st.ax = ax; st.ay = ay; });
}
function tickHist(dt) {  // 상대론자: 3초 치 발자취
  if (!isJob(5, 0) || (st.histT -= dt) > 0) return; st.histT = .25; st.hist.push({x:P.x, y:P.y, hp:P.hp, m:mapN}); if (st.hist.length > 12) st.hist.shift();
}
function rewind() {
  if (!isJob(5, 0) || st.rwCd > 0) return false;
  const h = st.hist.find(h => h.m === mapN) || {x:P.x, y:P.y, hp:0}; FX.push({k:'trail', x:P.x, y:P.y, x2:h.x, y2:h.y, t:.5, max:.5});
  st.rwCd = 60; P.x = h.x; P.y = h.y; P.hp = Math.max(h.hp, stat().mhp * .5); st.inv = 2; st.flash = .3; pix('clock', P.x, P.y - 18, {s:1, t:1.4, flip:1}); for (const r of [70, 50, 30]) ringFx(P.x, P.y, r, '#ffd080', .6); float(P.x, P.y - 40, '시간 되감기!', '#ffe080', 12); sfx('boss'); return true;
}

// ---------- 전직 스킬 ----------
// ζ(½+it): 교대급수로 바꿔 빠르게 수렴시키는 Borwein 방법
const zeta = (() => {
  const n = 60, d = []; let s = 0, f = 1; for (let i = 0; i <= n; i++) { s += f; d.push(s); f *= 4 * (n + i) * (n - i) / ((2 * i + 1) * (2 * i + 2)); }  // d_k = n·Σ (n+i−1)!4^i / ((n−i)!(2i)!)
  return t => {
    let a = 0, b = 0; for (let k = 0; k < n; k++) { const m = (k & 1 ? -1 : 1) * (d[k] - d[n]) / Math.sqrt(k + 1), w = -t * Math.log(k + 1); a += m * Math.cos(w); b += m * Math.sin(w); }
    const r = Math.SQRT2, w = -t * Math.LN2, u = 1 - r * Math.cos(w), v = -r * Math.sin(w), q = -d[n] * (u * u + v * v); return [(a * u + b * v) / q, (b * u - a * v) / q];
  };
})();
const ZT = Array.from({length:501}, (_, i) => zeta(i / 10)), ZERO = [];  // t = 0~50의 자취와 그 사이의 영점들
for (let i = 1; i < 500; i++) { const m = ZT.slice(i - 1, i + 2).map(z => hyp(...z)); if (m[1] < m[0] && m[1] <= m[2] && m[1] < .12) ZERO.push(i / 10); }
const KLEIN = Array.from({length:25}, (_, i) => { const u = i * Math.PI / 24, a = Math.cos(u), b = Math.sin(u); return Array.from({length:11}, (_, j) => { const v = j * Math.PI / 5, q = Math.cos(v);  // 클라인 병의 면: [가로, 높이, 깊이]
  return [-2 / 15 * a * (3 * q - 30 * b + 90 * a ** 4 * b - 60 * a ** 6 * b + 5 * a * q * b), -1 / 15 * b * (3 * q - 3 * a * a * q - 48 * a ** 4 * q + 48 * a ** 6 * q - 60 * b + 5 * a * q * b - 5 * a ** 3 * q * b - 80 * a ** 5 * q * b + 80 * a ** 7 * q * b), 2 / 15 * Math.sin(v) * (3 + 5 * a * b)]; }); });
const CAT = S_('cat', ['b.....b..', 'bb...bb..', 'bbbbbbb..', 'bybbbyb..', 'bbbpbbb..', '.bbbbb..b', '.bbbbbb.b', '.bbbbbbbb', '.b.b.b.b.']);
const ghost = (x, y, fx, fy, a) => { const [X, Y, k] = S2(x, y); bare = 1; g.save(); g.globalAlpha = clamp(a, 0, 1); drawHero(X, Y, {k:heroKey(P), fx, fy, walk:1, s:k}); g.restore(); bare = 0; };
const label = (s, x, y, h, c, a, sz = 9) => { const [X, Y] = S2(x, y, h); g.globalAlpha = clamp(a, 0, 1); tx(s, X, Y, c, sz, 'center'); g.globalAlpha = 1; };
function finale(x, y, r, c, m, col) {  // 궁극기의 마지막 한 방
  st.flash = .35; st.shake = .6; freeze = .1; sfx('boom'); pix('plasma', x, y - 6, {s:1.7, t:1.1, c:col}); for (let i = 0; i < 4; i++) ringFx(x, y, r * (1.1 - i * .2), i & 1 ? '#ffffff' : col, .6); area(x, y, r, () => c.d(m), .5);
}
const JOBF = {
  taylor(c) {  // 0에서 편 sin x의 부분합: 항이 늘수록 진짜 곡선(흰 선)에 붙음
    const [x, y] = aimSpot(60, 130), sum = (u, n) => { let s = 0, q = u; for (let k = 0; k < n; k++) { s += q; q *= -u * u / ((2 * k + 2) * (2 * k + 3)); } return s; }, COL = ['#ff6070', '#ffa040', '#ffe050', '#80f060', '#40e8d0', '#60a0ff', '#e080ff'];
    for (let n = 0; n < 7; n++) later(.15 + n * .17, () => { const r = 24 + n * 6; ringFx(x, y, r, COL[n], .35); sfx(n < 6 ? 'hit' : 'boom'); if (n > 4) pix('plasma', x, y - 6, {s:.35 + n * .1, t:.6, c:COL[n]}); area(x, y, r, () => c.d(.6 + n * .3), n < 6 ? .1 : 1); });
    mathFx({x, y, t:1.75, c:'#ffe080', dr:f => {
      const T = f.max - f.t, a = Math.min(1, f.t * 3, T * 8), n = clamp((T - .1) / .17 | 0, 0, 6) + 1, at = N => Array.from({length:45}, (_, i) => { const u = (i / 44 - .5) * 14; return [x + u * 10, y - clamp(N ? sum(u, N) : Math.sin(u), -3, 3) * 17, 4]; });
      line2([[x - 74, y, 2], [x + 74, y, 2]], '#6080a0', 1, a * .7); line2([[x, y - 50, 2], [x, y + 50, 2]], '#6080a0', 1, a * .7); line2(at(0), '#ffffff', 1.5, a * .8);
      if (n > 1) line2(at(n - 1), COL[n - 2], 2, a * .4); line2(at(n), COL[n - 1], 8, a * .4); line2(at(n), COL[n - 1], 3, a); label(`n = ${n}`, x + 58, y - 34, 6, COL[n - 1], a, 12);
    }});
    return [x, y];
  },
  moebius(c) {  // 폭을 따라 반 바퀴 꼬인 띠. 가장자리는 두 바퀴를 돌아야 처음으로 오는 한 줄
    const [x, y] = aimSpot(60, 130), R = 48; let n = .1; pix('mana', x, y + 6, {s:.9, t:1, c:'#b080ff'});
    mathFx({x, y, t:3.5, c:'#b080ff', u:(f, dt) => { if ((n -= dt) <= 0 && f.t > .15) { n = .28; sfx('swing'); area(x, y, R + 18, () => c.d(.9), .1); } }, dr:(f, now) => {
      const a = Math.min(1, f.t * 3, (f.max - f.t) * 4), o = now / 900, at = (u, w) => { const r = R + w * Math.cos(u / 2 + o); return [x + r * Math.cos(u), y + r * Math.sin(u), 16 + w * Math.sin(u / 2 + o)]; };
      for (let i = 0; i < 36; i++) { const u = i * .1745; line2([at(u, -13), at(u, 13)], i % 6 < 3 ? '#6040d0' : '#40c0b0', 5, a * .45); }
      const e = Array.from({length:73}, (_, i) => at(i * .1745, 13)); line2(e, '#b080ff', 4, a * .7); line2(e, '#ffffff', 1.5, a);
      for (let i = 0; i < 4; i++) { const u = now / 260 + i * Math.PI, [X, Y, k] = S2(...at(u, 9)); glow(X, Y, 9 * k, i & 1 ? '#80ffe0' : '#ffe080', a); }  // 띠를 따라 도는 점들
    }});
    return [x, y];
  },
  twin(c) {  // 빛의 속도에 가깝게 네 번 오간 뒤 다시 만나며 폭발. 다가올 땐 푸르게, 멀어질 땐 붉게
    const {x, y} = P, [X, Y] = aimSpot(100, 150), L = hyp(X - x, Y - y) || 1, k = Math.max(1, 110 / L), ex = x + (X - x) * k, ey = y + (Y - y) * k, leg = .3; let n = -1;
    const at = T => { const q = T / leg, i = q | 0, p = i & 1 ? 1 - q + i : q - i; return [x + (ex - x) * p, y + (ey - y) * p, i & 1]; };
    mathFx({x, y, t:leg * 4 + .1, c:'#80c0ff', u:f => { const i = Math.min(3, (f.max - f.t) / leg | 0); if (i !== n) { n = i; sfx('swing'); FX.push({k:'trail', x, y, x2:ex, y2:ey, t:.3, max:.3}); for (const e of En.slice()) if (e.hp > 0 && segD(e.x, e.y, x, y, ex, ey) < 15 + e.r) { cutFx(e, .6, i & 1 ? '#6090ff' : '#ff7060'); hit(e, c.d(1.9), 0, 0); } } }, dr:f => {
      const T = Math.min(leg * 4 - .01, f.max - f.t); for (let i = 7; i >= 0; i--) { const t = T - i * .018; if (t < 0) continue; const [u, v, b] = at(t), s = b ? -1 : 1; if (i) dot2(u, v - 4, 13 - i, b ? '#4070ff' : '#ff5040', .55 - i * .06); ghost(u, v, (ex - x) * s, (ey - y) * s, i ? .4 - i * .045 : 1); }
      line2([[x, y, 6], [ex, ey, 6]], '#ffffff', 1, .3);
    }});
    later(leg * 4, () => { pix('clock', x, y - 18, {s:.7, t:1, flip:0}); pix('plasma', X, Y - 6, {s:.8, t:.8, c:'#80c0ff'}); explode(X, Y, 40, c.d(3)); });
  },
  cat(c) {  // 상자를 열 때까지는 살아 있으면서 죽어 있음
    const [x, y] = aimSpot(60, 130), dead = Math.random() < .5, T = 1.3; let n = .2;
    later(T, () => { sfx('boom'); ringFx(x, y, 60, dead ? '#ff60a0' : '#80ffe0', .5); float(x, y - 44, dead ? '|1⟩ 대폭발!' : '|0⟩ 살아 있다!', dead ? '#ff80b0' : '#80ffe0', 12); pix('plasma', x, y - 6, {s:dead ? 1.2 : .7, t:.9, c:dead ? '#ff60a0' : '#80ffe0'});
      explode(x, y, dead ? 58 : 44, c.d(dead ? 13 : 5)); if (!dead) { st.scd[12] = Math.min(st.scd[12], 1.5); P.mp = Math.min(stat().mmp, P.mp + stat().mmp * .1); } });
    mathFx({x, y, t:T + (dead ? .1 : 1), c:'#c080ff', u:(f, dt) => { if (f.max - f.t < T && (n -= dt) <= 0) { n = .28; area(x, y, 44, () => c.d(.5), 0); } }, dr:(f, now) => {
      const a = f.max - f.t, p = Math.min(1, a / T), sq = r => [[-r, -r], [r, -r], [r, r], [-r, r], [-r, -r]];
      if (a < T) {
        for (let i = 0; i < 40; i++) { const r = 44 * Math.sqrt(hs(i, 1, 8)), q = i * 2.4 + now / 700, v = .5 + .5 * Math.sin(r / 5 - now / 90); tile2(x + Math.cos(q) * r, y + Math.sin(q) * r, 5, i & 1 ? '#ff60a0' : '#60ffe0', v * .8); }  // |ψ|²
        const R = 15 + Math.sin(now / 40) * p * 2, H = 26 * Math.min(1, a * 6); for (const h of [0, H]) line2(sq(R).map(([u, v]) => [x + u, y + v, h]), '#ffe0a0', 2.5, 1); for (const [u, v] of sq(R).slice(1)) line2([[x + u, y + v, 0], [x + u, y + v, H]], '#ffe0a0', 2.5, 1); label('?', x, y, 14 + H * .3, '#ffffff', .6 + .4 * Math.sin(now / 60), 14);
      } else if (!dead) { const [X, Y, k] = S2(x, y, 10 + Math.sin(Math.min(1, (a - T) * 2) * Math.PI) * 26); g.globalAlpha = Math.min(1, f.t * 3); blit(CAT, {b:'#40384c', y:'#ffe060', p:'#ff90a0'}, X - 9 * k, Y - 9 * k, false, 2 * k); g.globalAlpha = 1; }
    }});
    return [x, y];
  },
  zeta(c) {  // 임계선을 따라 t가 0에서 50까지: 자취가 원점을 지날 때(영점)마다 폭발
    const [x, y] = aimSpot(60, 130), T = 2.8, K = 27, R = 120; let j = 0;
    mathFx({x, y, t:T + 1, c:'#ffd860', u:f => { const a = f.max - f.t, t = a / T * 50; while (j < ZERO.length && ZERO[j] <= t) { float(x + (j & 1 ? 30 : -30), y - 40, `t = ${ZERO[j].toFixed(1)}`, '#fff0a0', 9); ringFx(x, y, 50 + j * 7, j & 1 ? '#ffffff' : '#ffd860', .4); pix('plasma', x, y - 6, {s:.7, t:.5, c:j & 1 ? '#80c0ff' : '#ffd860'}); sfx('boom'); area(x, y, R - 10, () => c.d(1.8), .1); j++; }
      if (a >= T && !f.go) { f.go = 1; finale(x, y, R + 12, c, 40, '#ffd860'); } }, dr:(f, now) => {
      const a = f.max - f.t, n = Math.min(500, a / T * 500 | 0), al = Math.min(1, f.t * 1.6, a * 5), P0 = i => [x + ZT[i][0] * K, y - ZT[i][1] * K, 6];
      line2([[x - R, y], [x + R, y]], '#6080c0', 1, al * .7); line2([[x, y - R], [x, y + R]], '#6080c0', 1, al * .7); line2(arc2(x, y, R, 0, 6.283, 48), '#ffd860', 2, al * .5);
      for (let s = 0; s < n; s += 50) { const e = Math.min(n, s + 50), l = []; for (let i = s; i <= e; i += 2) l.push(P0(i)); if (l.length > 1) { const q = '#' + ['ff6070', 'ff9040', 'ffd040', 'c0f050', '60f080', '40f0d0', '50b0ff', '8080ff', 'c070ff', 'ff70d0'][s / 50]; line2(l, q, 5, al * .35); line2(l, q, 2, al); } }
      const [X, Y, k] = S2(...P0(n)); glow(X, Y, 13 * k, '#ffffff', al); dot2(x, y, 12 + 4 * Math.sin(now / 60), '#ffffff', al * .8); label(`ζ(½ + ${(n / 10).toFixed(1)}i)`, x, y - R, 8, '#fff0a0', al, 12);
    }});
    return [x, y];
  },
  klein(c) {  // 안과 밖이 이어진 병: 빨려 든 것이 어느새 바깥
    const [x, y] = aimSpot(60, 130), T = 3.1, R = 118; let n = .2; pix('implode', x, y - 6, {s:1.4, a:.7, t:3.2, c:'#a080ff'});
    mathFx({x, y, t:T + .8, c:'#a080ff', u:(f, dt) => { const a = f.max - f.t;
      if (a < T) { for (const e of foes(x, y, R)) if (!e.boss) { const X = x - e.x, Y = y - e.y, r = hyp(X, Y) || 1, q = Math.min(r, 95 * dt); moveE(e, X / r * q - Y / r * 40 * dt, Y / r * q + X / r * 40 * dt); } if ((n -= dt) <= 0) { n = .29; area(x, y, R, () => c.d(1.6), 0); } }
      else if (!f.go) { f.go = 1; finale(x, y, R + 14, c, 40, '#80ffe0'); } }, dr:(f, now) => {
      const a = f.max - f.t, inv = Math.max(0, a - T), k = 24 * Math.min(1, a * 2.5) * (1 + inv * 3.5), al = Math.min(1, f.t * 1.6) * (inv ? .6 : 1), o = now / 700, C = Math.cos(o), S = Math.sin(o), at = ([p, q, r]) => [x + (p * C - r * S) * k, y + (p * S + r * C) * k * .8, 4 + q * k];
      const c1 = inv ? '#ffe080' : '#a080ff', c2 = inv ? '#ffffff' : '#60f0e0'; for (let j = 0; j < 10; j++) line2(KLEIN.map(r => at(r[j])), j & 1 ? c1 : c2, 2, al * .75); for (let i = 1; i < 24; i += 2) line2(KLEIN[i].map(at), i & 2 ? c1 : c2, 1.5, al * .6);
      if (!inv) for (let i = 0; i < 5; i++) line2(Array.from({length:14}, (_, m) => { const r = 16 + m * 7.5, q = i * 1.2566 + now / 300 + 60 / (r + 10) * 2; return [x + Math.cos(q) * r, y + Math.sin(q) * r]; }), '#8060ff', 2, al * .5);
    }});
    return [x, y];
  },
  cone(c) {  // 시간을 멈춤: 미래와 과거의 빛원뿔 안에서 빛만 움직임
    const {x, y} = P, T = 2.9, R = 145; let n = .3; pix('clock', x, y - 20, {s:1.3, t:3, flip:1}); const t0 = foes(x, y, R); pin(t0, T); for (const e of t0) if (e.boss) e.cast = Math.max(e.cast || 0, 1.6);
    mathFx({x, y, t:T + .6, c:'#ffe0a0', u:(f, dt) => { const a = f.max - f.t;
      if (a < T) { for (const s of Sh) if (!s.mine && hyp(s.x - x, s.y - y) < R) { s.x -= s.vx * dt; s.y -= s.vy * dt; s.l += dt; } if ((n -= dt) <= 0) { n = .21; const l = foes(x, y, R); if (l.length) for (const e of l.slice(0, 6)) strike(e, c.d(1.5), '#fff0b0'); } }
      else if (!f.go) { f.go = 1; finale(x, y, R + 10, c, 40, '#ffe0a0'); const S = stat(); P.hp = Math.min(S.mhp, P.hp + S.mhp * .3); float(P.x, P.y - 24, '되감긴 생명', '#80ff90', 10); } }, dr:(f, now) => {
      const a = f.max - f.t, al = Math.min(1, f.t * 2, a * 4), H = 74, g0 = Math.min(1, a * 2);
      line2(arc2(x, y, R, 0, 6.283, 56), '#ffe0a0', 3, al * .7); for (let i = 0; i < 12; i++) { const q = i * .5236; line2([[x + Math.cos(q) * R * .9, y + Math.sin(q) * R * .9], [x + Math.cos(q) * R, y + Math.sin(q) * R]], '#fff0c0', i % 3 ? 2 : 5, al); }
      for (const [s, col] of [[1, '#ffd070'], [-1, '#70b0ff']]) { for (let i = 1; i < 6; i++) { const h = i / 5, r = 52 * h * g0; line2(arc2(x, y, r, 0, 6.283, 24).map(p => [...p, H / 2 + 8 + s * h * H / 2]), col, i > 4 ? 3 : 1.5, al * .8); } for (let i = 0; i < 8; i++) { const q = i * .7854 - now / 900; line2([[x, y, H / 2 + 8], [x + Math.cos(q) * 52 * g0, y + Math.sin(q) * 52 * g0, H / 2 + 8 + s * H / 2]], col, 1.5, al * .7); } }
      const hand = (q, r) => line2([[x, y], [x + Math.cos(q) * r, y + Math.sin(q) * r]], '#ffffff', 3, al * .6); hand(-now / 160, R * .8); hand(-now / 1900, R * .5);  // 거꾸로 도는 바늘
    }});
  },
  worlds(c) {  // 갈라진 여섯 세계의 나: 세계마다 다른 결과가 나오고, 마지막에 하나로 붕괴
    const [x, y] = aimSpot(60, 130), T = 2.7, R = 62, at = (i, o) => [x + Math.cos(i * 1.0472 + o) * R, y + Math.sin(i * 1.0472 + o) * R * .9], M = [1, 2, 3, 4, 6], B = Array(6).fill(-9);
    for (let i = 0; i < 6; i++) later(.35 + i * .36, () => { const m = M[rnd(5)], [u, v] = at(i, 0), e = near3(x, y) || {x, y}; B[i] = 1; FX.push({k:'bolt', x:u, y:v - 8, x2:e.x, y2:e.y - 6, c:'#80ffe0', t:.3, max:.3}); float(u, v - 26, `|${i + 1}⟩ ×${m}`, m > 4 ? '#ff80b0' : '#c0fff0', m > 4 ? 12 : 9); pix('plasma', e.x, e.y - 8, {s:.3 + m * .12, t:.6, c:m > 3 ? '#ff80c0' : '#60e0ff'}); explode(e.x, e.y, 30 + m * 5, c.d(m)); });
    mathFx({x, y, t:T + .5, c:'#80ffe0', u:f => { if (f.max - f.t >= T && !f.go) { f.go = 1; finale(x, y, 125, c, 40, '#80ffe0'); } }, dr:(f, now) => {
      const a = f.max - f.t, end = a > T, al = Math.min(1, a * 4) * (end ? f.t * 2 : 1), q = Math.max(0, a - T + .3) * 3, L = Array.from({length:7}, (_, i) => { const [u, v] = at(i % 6, 0); return [u + (x - u) * Math.min(1, q), v + (y - v) * Math.min(1, q), 6]; });
      line2(L, '#80ffe0', 2, al * .7); for (let i = 0; i < 6; i++) { line2([L[i], L[(i + 2) % 6]], '#c080ff', 1.5, al * .5); line2([L[i], [x, y, 6]], '#ff80c0', 1, al * .5); }
      for (let r = 0; r < 4; r++) line2(arc2(x, y, (now / 14 + r * 28) % 112, 0, 6.283, 30), '#6080ff', 1.5, al * (1 - (now / 14 + r * 28) % 112 / 112));
      if (!end) for (let i = 0; i < 6; i++) { const [u, v] = L[i]; dot2(u, v, 15, B[i] > 0 ? '#ff80c0' : '#60e0ff', al * .6); ghost(u, v, x - u, y - v, al * (.55 + .35 * Math.sin(now / 60 + i * 2))); }
    }});
    return [x, y];
  },
};
const near3 = (x, y) => foes(x, y, 110).sort((a, b) => hyp(a.x - x, a.y - y) - hyp(b.x - x, b.y - y))[0];

// ---------- 전직 시험 ----------
MAPS.job = {...MAPS.star_b, tower:1, job:1, links:[{x:0, y:MAPS.star_b.ey, to:'village', tx:15, ty:13}, {x:MAPS.star_b.w - 1, y:MAPS.star_b.ey, to:'village', gate:'job', tx:15, ty:13}]};
MON.shade_ = V('skel', {n:'그림자', scale:2, bs:1.7, sp:34, aura:'#4020a0'});
const shadeArt = k => { const [x, y] = AT[k]; AT.b_shade_ = [x, y + 36, 16, 18, 3]; }; shadeArt('c_eulera_m');  // 주인공 그림의 앞모습 세 칸
const EXAM = [{hp:80000, atk:125, pats:0}, {hp:450000, atk:255, pats:1}, {hp:1500000, atk:440, pats:2}];
const SHADE = {4:[['ring', 'lorentz', 'charge'], ['heat', 'lorentz', 'wave', 'charge'], ['heat', 'interf', 'wave', 'vortex', 'orbit']], 5:[['charge', 'spiral', 'ring'], ['interf', 'blink', 'spiral', 'pull'], ['pull', 'interf', 'blink', 'gaps', 'stars']]};
function enterExam(b) { st.jx = b; goMap('job', 1, MAPS.job.ey); }
function fillExam(m) {
  const t = P.jt, s = EXAM[t], b = st.jx || 0; m.name = `${t + 1}차 전직 시험`; P.bosses.job = 0; st.scd.fill(0); shadeArt(heroKey({...P, jt:1, jb:b}));
  const e = mkMon('shade_', 1, m.boss.x * TS + 8, m.boss.y * TS + 8); En.push(Object.assign(e, {hp:s.hp, mh:s.hp, atk:s.atk, xp:P.lv * 10, n:`${JOBS[P.cls][b].tn[t]}의 그림자`, pats:SHADE[P.cls][t], scol:CCOL[P.cls]}, t > 1 && {frenzy:1}));
}
// 스탯으로 바꿨던 스킬 포인트: 지금까지 받았어야 할 양과의 차이
const spOwed = () => { const got = P.lv - 1 + QUESTS.slice(0, P.q).filter(q => /스킬P/.test(q.rs || '')).length + HUNTS.filter((_, i) => P.bosses['h' + i]).length; return Math.max(0, got - P.sp - P.sk.reduce((a, v) => a + v, 0) + 1); };
const fixSk = p => { p.sk = Array.from({length:p.jt ? 17 : 12}, (_, i) => p.sk[i] || 0); return p; };
function promote(b) {
  const back = P.jt === 1 ? spOwed() : 0; P.jb = b; P.jt++; fixSk(P); P.sp += back; if (P.jt === 2) P.sl.push([0, 1, 2, 3, 4, 5].find(i => P.sk[i] && !P.sl.includes(i)) ?? 3);
  return back;
}
function passExam() {
  const b = st.jx || 0, back = promote(b), J = JOBS[P.cls][b]; P.bosses.job = 1; st.flash = .5; for (const r of [100, 70, 40]) ringFx(P.x, P.y, r, CCOL[P.cls], .9); pix('column', P.x, P.y + 3, {s:1, t:1.6, c:CCOL[P.cls], at:P}); burst(P.x, P.y, '#ffe070', 30, 110, -50); sfx('lvl');
  st.banner = {s:`${P.jt}차 전직! ${jobN(P)}`, t:2.4, ok:1}; rest();
  later(2.6, () => { goHome('village'); say('전직관', `축하하오, ${jobN(P)}여! ` + [`이제 그대의 힘은 이러하오. ${J.d}. 다음 시험은 Lv${JLV[1]}에 열리오.`, `스킬 칸이 네 개로 늘고, 스킬트리 위에 새 가지가 자랐소. 첫 스킬은 [${J.sk[0].n}]이오.${back ? ` 예전에 스탯으로 바꾼 스킬 포인트 ${back}점도 돌려주겠소. 스탯은 그대로요.` : ''}`, `마지막 가지에 새 궁극기 [${J.sk[3].n}]이(가) 열렸소. 더 가르칠 것이 없구려!`][P.jt - 1]); });
}
const swapCost = () => P.lv * 200;
function swapJob() {  // 다른 갈래로: 전직 스킬에 쓴 포인트는 모두 돌려받음
  const c = swapCost(); if (P.gold < c) return msg(`골드가 부족하다! (${c} 필요)`);
  if (st.rsOk !== 3) { st.rsOk = 3; return msg('한 번 더 누르면 갈래를 바꿈 (전직 스킬P는 돌려받음)'); }
  st.rsOk = 0; P.gold -= c; P.jb ^= 1; P.sp += P.sk.slice(12).reduce((a, v) => a + v, 0); P.sk.fill(0, 12);
  P.sl = P.sl.filter(i => i < 12); for (const i of [0, 1, 2, 3, 4, 5]) if (P.sl.length < (P.jt > 1 ? 4 : 3) && !P.sl.includes(i)) P.sl.push(i);
  msg(`${jobN(P)}(으)로 갈래를 바꿨다!`); sfx('lvl'); save();
}
function jobTalk() { mode = 'job'; st.cur = P.jb || 0; st.rsOk = 0; st.toast = null; sfx('sel'); }
const jobAct = () => P.jt && st.cur !== P.jb ? [`갈래 바꾸기 (${swapCost()}골드)`, swapJob] : P.jt > 2 ? ['모든 전직을 마쳤다', () => {}, 1] : P.lv < JLV[P.jt] ? [`${P.jt + 1}차 전직은 Lv${JLV[P.jt]}부터`, () => {}, 1] : [`${P.jt + 1}차 시험 보기`, () => { mode = 'play'; enterExam(st.cur); }];
function jobKey(k) {
  if (k === 'M' || k === 'Q') { mode = 'play'; return; }
  if ('LR'.includes(k)) { st.cur ^= 1; st.rsOk = 0; st.toast = null; sfx('sel'); }
  if (k === 'A') jobAct()[1]();
}
function drawJob() {
  frame(VW - 240 >> 1, VH - 160 >> 1); panel(6, 4, 228, 152); mbtn('X', 218, 6, 14, () => press('M'), '#7a3030');
  tx(P.jt ? `${P.jt}차 ${jobN(P)}` : '1차 전직: 갈래를 고르세요', 120, 16, '#8df', 9, 'center');
  JOBS[P.cls].forEach((J, i) => {
    const x = 11 + i * 110, on = st.cur === i, mine = !P.jt || P.jb === i; g.fillStyle = on ? '#ffe060' : '#3a5a7a'; g.fillRect(x, 21, 108, 112); g.fillStyle = on ? '#1c3c64' : '#0c2036'; g.fillRect(x + 1, 22, 106, 110); hot('갈래' + i, x, 21, 108, 112, () => { if (st.cur !== i) jobKey('R'); });
    g.globalAlpha = mine ? 1 : .5; drawHero(x + 20, 50, {k:heroKey({...P, jt:1, jb:i}), fy:1, walk:on, s:1.5}); tx(J.tn[Math.max(0, P.jt - 1)], x + 40, 40, '#ffe080', 10); tx(mine && P.jt ? '지금 갈래' : ' ', x + 40, 52, '#8f8', 8);
    g.font = fontFor(8) + ', "Malgun Gothic", sans-serif'; wrap(J.d, 98).slice(0, 5).forEach((l, n) => tx(l.trim(), x + 5, 70 + n * 11, '#fff', 8));
    tx(`2차 ${J.sk[0].n}`, x + 5, 117, P.jt > 1 && mine ? '#9f9' : '#9cd', 8); tx(`3차 ${J.sk[3].n}`, x + 5, 128, P.jt > 2 && mine ? '#9f9' : '#9cd', 8); g.globalAlpha = 1;
  });
  const [s, f, off] = jobAct(); mbtn(s, 60, 137, 120, f, off ? '#3a4658' : '#2f7a50', 15); if (st.toast) { g.fillStyle = '#000c'; g.fillRect(12, 60, 216, 16); tx(st.toast.s, 120, 71, '#9f9', 8, 'center'); }
}
NPCS.village.push({n:'전직관', ...at(12, 12), s:'mage_m', talk:jobTalk, on:() => !!JOBS[P.cls]});
// 전직한 만큼 단단해지는 보스: 새 스킬에 맞춰 탑 후반과 신대륙만
const jobHard = m => m.job ? 1 : P.jt > 1 && (m.tier > 8 || m.tower && !m.nm && P.fl > 36) ? 1.5 : 1;
