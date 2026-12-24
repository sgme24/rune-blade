'use strict';
// ---------- 화학자: 산·염기·금속을 묻히고, 다른 시약이 닿으면 저절로 반응 ----------
// 적마다 e.el = 묻은 시약, e.rx = 다음 반응까지 쉬는 시간, e.corr = 부식(받는 피해 +20%) 남은 시간
const REAG = {acid:['H⁺', '#a0f040'], base:['OH⁻', '#50a8ff'], metal:['Al', '#ffc040']};
function flaskAt(x, y, rot, c, s = 1) {  // 플라스크 한 병 (손에 든 것과 던진 것)
  if (F3.on) { const A = F3.at; return flask3(A.x, A.y, A.h + 2, rot, c, s / A.k); }
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  for (const [k, X, Y, w, h] of [['#1a1222', -5, -3, 10, 7], ['#1a1222', -3, -8, 6, 6], ['#e8f4ff', -4, -2, 8, 5], ['#e8f4ff', -2, -7, 4, 6], [c, -4, 0, 8, 3], [c, -3, -1, 6, 1], ['#ffffff', -3, -1, 1, 3]]) { g.fillStyle = k; g.fillRect(X, Y, w, h); }
  g.restore();
}
function dope(e, k, c) {
  if (e.hp <= 0) return; const o = e.el;
  if (!o || o.k === k) { e.el = {k, t:6}; return; }
  if (e.rx > 0) return; e.el = null; e.rx = .6; REACT[[o.k, k].sort().join('-')](e, c, st.buff > 0 ? 1.4 : 1); if (isJob(7, 1)) { st.jB = 5; const S = stat(); P.hp = Math.min(S.mhp, P.hp + S.mhp * .03); }  // 촉매를 쓰는 동안 반응이 더 셈
}
const REACT = {
  'acid-base'(e, c, m) { float(e.x, e.y - 46, '중화 폭발!', '#ffffff', 12); pix('splash', e.x, e.y + 4, {s:.8, t:.8, c:'#c0ffe8'}); ringFx(e.x, e.y, 34, '#c0ffe8', .4); explode(e.x, e.y, 34, c.d(2.2 * m)); },
  'acid-metal'(e, c, m) { float(e.x, e.y - 46, '부식!', '#ffb050', 12); pix('acid', e.x, e.y + 4, {s:.6, t:1.2, c:'#ffc060'}); e.corr = 5; setDot(e, 5, c.d(.2 * m), '#ffb050'); hit(e, c.d(1.1 * m), 0, 0); },
  'base-metal'(e, c, m) {  // 수소가 옆의 적으로 번지며 차례로 터짐. 번진 적에게는 금속이 묻음
    float(e.x, e.y - 46, '수소 연쇄!', '#80d8ff', 12); let p = e; const t = foes(e.x, e.y, 90).filter(o => o !== e).sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y)).slice(0, 4);
    [e, ...t].forEach((o, i) => later(i * .09, () => { FX.push({k:'bolt', x:p.x, y:p.y - 8, x2:o.x, y2:o.y - 6, c:'#80d8ff', t:.2, max:.2}); p = o; if (o.hp <= 0) return; if (i) o.el ||= {k:'metal', t:6}; pix('plasma', o.x, o.y - 6, {s:.35, t:.5, c:'#80d8ff'}); hit(o, c.d((i ? 1.3 : 1.9) * m), 0, 0); }));
  },
};
function drawEl(e) {  // 발치의 시약 표시
  const l = [e.el && REAG[e.el.k], e.corr > 0 && ['부식', '#ff9040']].filter(v => v);
  l.forEach(([s, c], i) => { const [X, Y] = S2(e.x, e.y + 8), x = X + (i - (l.length - 1) / 2) * 24, y = Y + 4; g.fillStyle = '#1a1222'; g.fillRect(x - 11, y - 1, 22, 11); g.fillStyle = c; g.fillRect(x - 10, y, 20, 9); tx(s, x, y + 8, '#fff', 8, 'center'); });
}
const toss = (x, y, k, f, t = .3) => {  // 포물선으로 던져 떨어지면 f
  const X = P.x, Y = P.y, c = REAG[k][1]; sfx('shot');
  mathFx({x, y, t, c, dr:v => { const p = 1 - v.t / v.max, [a, b, s] = S2(X + (x - X) * p, Y + (y - Y) * p, 8 + Math.sin(p * Math.PI) * 34); flaskAt(a, b, p * 11, c, s * 1.2); }});
  later(t, () => { pix('splash', x, y + 4, {s:.65, t:.9, c}); burst(x, y, c, 8, 90); sfx('boom'); f(); });
};
const hexa = (x, y, r, a, h) => arc2(x, y, r, a, a + 6.283, 6).map(p => [...p, h]);
// 주기율표: 칸마다 [기호, 열, 행, 색]
const PTAB = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ').map((s, i) => {
  const [r, n] = i < 2 ? [0, i] : i < 10 ? [1, i - 2] : i < 18 ? [2, i - 10] : [3 + ((i - 18) / 18 | 0), (i - 18) % 18], c = i < 2 ? n * 17 : r < 3 && n > 1 ? n + 10 : n;
  return [s, c, r, c === 0 ? '#e85858' : c === 1 ? '#f09040' : c < 12 ? '#d8b840' : c < 16 ? '#58c070' : c === 16 ? '#40a0e8' : '#a070e8'];
});
const CHEM = {
  acid(c) { const [x, y] = aimSpot(60, 130); toss(x, y, 'acid', () => { pix('acid', x, y + 4, {s:.6, t:1.3}); area(x, y, 30, () => c.d(2), .5, e => { setDot(e, 4, c.d(.12), '#a0f040'); dope(e, 'acid', c); }); }); return [x, y]; },
  base(c) { const [x, y] = aimSpot(60, 130), u = -Math.sin(c.a) * 22, v = Math.cos(c.a) * 22; for (const k of [0, -1, 1]) later(Math.abs(k) * .1 + (k > 0) * .08, () => toss(x + u * k, y + v * k, 'base', () => area(x + u * k, y + v * k, 26, () => c.d(.9), .3, e => { e.slow = 2; dope(e, 'base', c); }))); },
  cat(c) {
    st.buff = 10 * c.t; pix('mana', P.x, P.y + 6, {s:.7, t:1, c:'#ffe080'}); ringFx(P.x, P.y, 30, '#ffe080', .5);
    mathFx({x:P.x, y:P.y, t:10 * c.t, c:'#ffe080', u:f => { f.x = P.x; f.y = P.y; if (st.buff <= 0) f.t = 0; }, dr:(f, now) => { const a = Math.min(1, f.t * 2) * .8; for (let i = 0; i < 3; i++) { const q = now / 700 + i * 2.094; line2(hexa(f.x + Math.cos(q) * 20, f.y + Math.sin(q) * 14, 5, q, 10), '#ffe080', 1.5, a); } }});
  },
  metal(c) {  // 앞쪽으로 뿜는 금속 가루. 다섯 번에 나눠 때림
    const a = c.a; mathFx({x:P.x, y:P.y, t:.9, c:'#ffc040', X:P.x, Y:P.y, dr:f => { const p = 1 - f.t / f.max; for (let i = 0; i < 46; i++) { const q = a + (hs(i, 1, 4) - .5) * 1.1, r = 12 + 84 * Math.min(1, p * 1.7) * (.25 + hs(i, 2, 4) * .75), [X, Y, k] = S2(f.X + Math.cos(q) * r, f.Y + Math.sin(q) * r, 6 + hs(i, 3, 4) * 14); g.globalAlpha = Math.min(1, f.t * 3); g.fillStyle = ['#ffffff', '#c8ccd8', '#ffc040', '#ffe8a0'][i % 4]; g.fillRect(X, Y, 2.2 * k, 2.2 * k); } g.globalAlpha = 1; }});
    for (let i = 0; i < 5; i++) later(i * .11, () => { for (const e of foes(P.x, P.y, 88)) { const x = e.x - P.x, y = e.y - P.y, L = hyp(x, y) || 1; if (L < e.r + 6 || (x * Math.cos(a) + y * Math.sin(a)) / L > .75) { hit(e, c.d(.65), x / L * .3, y / L * .3); dope(e, 'metal', c); } } });
  },
  poly(c) {  // 고분자 사슬: 졸개는 가운데로 끌려오고, 묶인 적 모두가 계속 다침
    const [x, y] = aimSpot(60, 130), R = 62; let n = .1; pix('gas', x, y + 14, {s:.55, t:3.2, lp:1.6, a:.7, c:'#60ffd0'});
    mathFx({x, y, t:3.3, c:'#60ffd0', u:(f, dt) => {
      for (const e of foes(x, y, R)) { e.slow = Math.max(e.slow, .3); if (!e.boss) { const X = x - e.x, Y = y - e.y, L = hyp(X, Y) || 1; if (L > 12) moveE(e, X / L * 45 * dt, Y / L * 45 * dt); } }
      if ((n -= dt) <= 0) { n = .4; area(x, y, R, () => c.d(.75), 0); }
    }, dr:(f, now) => {
      const a = Math.min(1, f.t * 3, (f.max - f.t) * 4), L = foes(x, y, R).slice(0, 8).map(e => [e.x, e.y]); for (let i = 0; i < 6; i++) L.push([x + Math.cos(i * 1.047 + now / 1600) * R * .85, y + Math.sin(i * 1.047 + now / 1600) * R * .85]);
      line2(hexa(x, y, 9, now / 500, 8), '#ffffff', 2, a);
      for (const [X, Y] of L) { const d = hyp(X - x, Y - y), m = Math.max(1, d / 14 | 0); for (let k = 1; k <= m; k++) { const p = k / m; line2(hexa(x + (X - x) * p, y + (Y - y) * p, 5.5, .5 + k, 8 + Math.sin(now / 150 + k) * 2), k & 1 ? '#60ffd0' : '#c0fff0', 1.5, a); } }
    }});
    return [x, y];
  },
  table(c, more = 0) {  // 칸이 원자번호 순서로 켜지고 → 원소가 하나씩 떨어져 반응을 일으키고 → 표 전체가 터짐
    const [x, y] = aimSpot(60, 130), W = 13, T = 2.9, at = ([, q, r]) => [x + (q - 8.5) * W, y + (r - 3) * W], R = 112; let n = 0, j = 0;
    mathFx({x, y, t:T + .4 + more, c:'#ffe080', hit:{}, u:(f, dt) => {
      const a = f.max - f.t;
      if (a > .8 && a < T - .2 && (n -= dt) <= 0) {
        n = .085; const l = foes(x, y, R), e = l[rnd(l.length)], i = j++ * 37 % 90, k = ['acid', 'base', 'metal'][j % 3]; f.hit[i] = a; if (!e) return;
        const [X, Y] = at(PTAB[i]), col = PTAB[i][3]; FX.push({k:'trail', x:X, y:Y - 20, x2:e.x, y2:e.y - 6, t:.2, max:.2}); burst(e.x, e.y - 8, col, 3, 80); hit(e, c.d(.55), 0, 0); dope(e, k, c);
      }
      if (a >= T && !f.go) { f.go = 1; st.flash = .35; st.shake = .6; freeze = .1; sfx('boom'); pix('plasma', x, y - 6, {s:1.7, t:1.1, c:'#ffe080'}); for (const [i, q] of ['#ff6060', '#ffe060', '#60e080', '#60b0ff'].entries()) ringFx(x, y, R * (1.1 - i * .2), q, .6); area(x, y, R, () => c.d(7), .6); }
    }, dr:f => {
      const a = f.max - f.t, end = Math.min(1, f.t * 2.5), n = Math.min(90, a / .7 * 90); g.textAlign = 'center';
      for (let i = 0; i < n; i++) { const [s, , , col] = PTAB[i], [u, v] = at(PTAB[i]), h = f.hit[i], on = h && a - h < .35, [X, Y, k] = S2(u, v, on ? 14 : 0); tile2(u, v, W - 1.5, on || f.go ? '#ffffff' : col, (h && !on ? .25 : .75) * end); g.globalAlpha = end; g.font = fontFor(7); g.fillStyle = '#101018'; g.fillText(s, X, Y + 3); }
      g.globalAlpha = 1;
    }});
    return [x, y, T];
  },
};
