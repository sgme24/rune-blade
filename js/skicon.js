'use strict';
// ---------- 스킬 아이콘: 부품 그림을 겹쳐 한 장씩 만듦 (96px, 한 번 그리면 계속 재사용) ----------
// ICO[번호] = '바탕색;부품 색 x y 크기 각도;…'. 좌표는 가운데가 0, 끝이 ±24
const RAMP = {r:['#ffd0c0', '#f04040', '#8c0c28'], o:['#fff0b0', '#ff9020', '#a83808'], y:['#fffde0', '#ffd030', '#b86c08'], g:['#eaffb8', '#58cc38', '#14682c'], t:['#e8fffc', '#38d0d8', '#0c6088'], b:['#e0f4ff', '#4c9cff', '#1c3ca8'], v:['#f4e0ff', '#a868ff', '#48189c'], p:['#ffe8f8', '#ff78c0', '#a01c70'], w:['#ffffff', '#cddaee', '#6f82a4'], k:['#8a80b0', '#3a3058', '#120c24'], n:['#ffdca8', '#b87438', '#583010']};
const GLY = {
  sword:(q, d) => { d.F('M-3.4 9V-15L0 -21L3.4 -15V9Z', q); d.L('M0 7V-15', '#ffffffb0', 1); d.F('M-9 8.5H9V12H-9Z', RAMP.y, 1.6); d.F('M-1.8 12H1.8V19H-1.8Z', RAMP.n, 1.6); d.B(0, 20, 2.4, RAMP.y); },
  dagger:(q, d) => { d.F('M-4 5L-3.4 -10L0 -19L4.4 -9L4 5Z', q); d.L('M-.6 3V-13', '#ffffffc0', 1.2); d.F('M-7 5H7V8.4H-7Z', RAMP.v, 1.6); d.F('M-1.8 8.4H1.8V17H-1.8Z', RAMP.k, 1.6); },
  axe:(q, d) => { d.F('M-1.8 -18H1.8V21H-1.8Z', RAMP.n); for (const s of [1, -1]) d.F(`M${s} -14Q${s * 10} -22 ${s * 16} -18Q${s * 19} -8 ${s * 14} 2Q${s * 8} -5 ${s} -4Z`, q); },
  hammer:(q, d) => { d.F('M-2 -6H2V21H-2Z', RAMP.n); d.F('M-15 -18H15V-4H-15Z', q); d.F('M-18 -20H-12V-2H-18ZM12 -20H18V-2H12Z', RAMP.y); },
  shield:(q, d) => { d.F('M0 -20Q9 -15 17 -16Q19 8 0 20Q-19 8 -17 -16Q-9 -15 0 -20Z', RAMP.w); d.F('M0 -15Q7 -11 13 -12Q14 6 0 15Q-14 6 -13 -12Q-7 -11 0 -15Z', q, 1); d.L('M-9 -8Q-9 2 -3 9', '#ffffff90', 2); },
  cross:(q, d) => d.F('M-4 -17H4V-7H13V1H4V17H-4V1H-13V-7H-4Z', q),
  fist:(q, d) => { d.F('M-9 5H9L11 20H-11Z', RAMP.k); d.F('M-13 -9Q-13 -16 -7 -16Q-3 -19 1 -17Q6 -19 9 -16Q14 -15 14 -8V2Q12 8 5 8H-6Q-13 7 -13 0Z', q); for (const x of [-6, 1, 8]) d.L(`M${x} -15V-6`, '#24101480', 1.6); d.F('M-14 -5Q-2 -8 3 -4Q4 1 -2 2L-13 3Z', q, 1.4); },
  boot:(q, d) => { d.F('M-8 -18H4V2Q6 6 14 7Q18 10 17 16H-9Z', q); d.F('M-10 -20H6V-13H-10Z', RAMP.y, 1.6); },
  arrow:(q, d) => { d.F('M-1.4 -8H1.4V16H-1.4Z', RAMP.n, 1.6); d.F('M0 -22L7 -8L0 -11L-7 -8Z', q); d.F('M0 12L6 9V17L0 21L-6 17V9Z', RAMP.r, 1.6); },
  bow:(q, d) => { d.L('M-8 -19L-8 19', '#ffffffd0', 1.2); d.S('M-8 -20Q18 -12 12 0Q18 12 -8 20', q, 4.2); },
  target:(q, d) => { d.S('M0 -14a14 14 0 1 0 .1 0', q, 3); d.S('M0 -6a6 6 0 1 0 .1 0', q, 2); for (let i = 0; i < 4; i++) d.S(['M0 -21V-10', 'M0 21V10', 'M-21 0H-10', 'M21 0H10'][i], q, 2.4); },
  eye:(q, d) => { d.F('M-21 0Q0 -20 21 0Q0 20 -21 0Z', RAMP.w); d.B(0, 0, 9.5, q); d.F('M0 -7Q3.4 0 0 7Q-3.4 0 0 -7Z', RAMP.k, .1); d.B(-3.4, -3.6, 1.8, RAMP.w, 0); },
  hawk:(q, d) => { d.F('M0 -4Q-8 -16 -22 -14Q-20 -8 -15 -6Q-18 -2 -13 0Q-14 4 -6 5L-4 14L0 10L4 14L6 5Q14 4 13 0Q18 -2 15 -6Q20 -8 22 -14Q8 -16 0 -4Z', q); d.F('M-4 -6Q0 -14 4 -6L0 3Z', RAMP.w, 1.2); d.F('M-1.6 -3H1.6L0 2Z', RAMP.y, .8); },
  wing:(q, d) => { for (const s of [1, -1]) d.F(`M${s * 2} 6Q${s * 8} -14 ${s * 23} -18Q${s * 22} -9 ${s * 18} -6Q${s * 19} 0 ${s * 13} 2Q${s * 13} 7 ${s * 2} 10Z`, q); },
  vine:(q, d) => { d.S('M-16 20Q-20 2 -4 2Q12 2 8 -8Q4 -16 -2 -10', q, 4); for (const [x, y, r] of [[-15, 6, -70], [3, 4, 120], [10, -6, 60], [-2, -14, -20]]) d.at(x, y, .55, r, () => GLY.leaf(q, d)); },
  leaf:(q, d) => { d.F('M0 16Q-14 4 0 -18Q14 4 0 16Z', q); d.L('M0 14V-10', '#ffffff80', 1.4); },
  tree:(q, d) => { d.F('M-4 20Q-3 8 -5 2H5Q3 8 5 20Z', RAMP.n); for (const [x, y, r] of [[-10, -2, 9], [10, -2, 9], [0, -10, 12]]) d.B(x, y, r, q); },
  paw:(q, d) => { d.F('M0 0Q11 2 10 12Q6 18 0 15Q-6 18 -10 12Q-11 2 0 0Z', q); for (const [x, y] of [[-13, -2], [-5, -11], [5, -11], [13, -2]]) d.B(x, y, 4.4, q); },
  trap:(q, d) => { d.F('M-20 6Q0 18 20 6L18 12Q0 24 -18 12Z', q); d.F('M-20 6L-17 -10L-12 4L-7 -12L-2 6L3 -12L8 5L13 -11L16 4L20 6Q0 16 -20 6Z', q); d.B(0, 12, 3, RAMP.r); },
  skull:(q, d) => { d.F('M0 -18Q17 -18 16 -2Q16 6 9 8V16H-9V8Q-16 6 -16 -2Q-17 -18 0 -18Z', q); d.B(-6.4, -2, 4.4, RAMP.k, 0); d.B(6.4, -2, 4.4, RAMP.k, 0); d.L('M-3 10V15M3 10V15', '#241030', 1.6); d.F('M0 3L2 7H-2Z', RAMP.k, .1); },
  hood:(q, d) => { d.F('M0 -20Q15 -16 14 2Q20 14 18 21H-18Q-20 14 -14 2Q-15 -16 0 -20Z', q); d.F('M0 -12Q10 -9 9 4Q0 11 -9 4Q-10 -9 0 -12Z', RAMP.k, .6); d.F('M-7 -3L-1.6 0L-6 2ZM7 -3L1.6 0L6 2Z', RAMP.y, .3); },
  mask:(q, d) => { d.F('M-16 -14Q0 -20 16 -14Q17 8 0 20Q-17 8 -16 -14Z', q); d.F('M-11 -5Q-6 -9 -2 -3Q-7 0 -11 -5ZM11 -5Q6 -9 2 -3Q7 0 11 -5Z', RAMP.k, .3); d.L('M-6 9Q0 14 6 9', '#a01c50', 2); },
  drop:(q, d) => { d.F('M0 -19Q14 0 12 8Q9 18 0 18Q-9 18 -12 8Q-14 0 0 -19Z', q); d.L('M-6 6Q-5 11 -1 13', '#ffffffc0', 2); },
  flame:(q, d) => { d.F('M2 -22Q4 -12 12 -6Q18 4 12 14Q6 21 0 21Q-10 21 -14 12Q-17 2 -9 -5Q-8 0 -4 1Q-8 -12 2 -22Z', q); d.F('M1 -6Q8 4 6 11Q3 17 -1 17Q-8 15 -7 8Q-4 9 -3 6Q-3 0 1 -6Z', RAMP.y, .1); },
  meteor:(q, d) => { d.F('M22 -22Q8 -18 -8 -4L4 10Q18 -4 22 -22Z', q); d.F('M16 -17Q2 -10 -6 0L0 6Q10 -4 16 -17Z', RAMP.y, .1); d.B(-6, 6, 11, RAMP.n); d.B(-9, 4, 2.4, RAMP.k, 0); d.B(-3, 11, 1.8, RAMP.k, 0); },
  ice:(q, d) => { d.F('M0 -22L7 -4L5 18H-5L-7 -4Z', q); d.L('M0 -18L-2 0V16', '#ffffffd0', 1.6); },
  gem:(q, d) => { d.F('M-9 -16H9L18 -5L0 19L-18 -5Z', q); d.L('M-18 -5H18M-9 -16L-6 -5L0 18L6 -5L9 -16', '#ffffff90', 1.2); },
  flake:(q, d) => { for (let i = 0; i < 6; i++) d.at(0, 0, 1, i * 60, () => d.S('M0 0V-19M0 -12L-5 -17M0 -12L5 -17', q, 2.4)); d.B(0, 0, 4, q); },
  bolt:(q, d) => d.F('M5 -22L-13 3H-2L-6 22L14 -5H2Z', q),
  sun:(q, d) => { for (let i = 0; i < 10; i++) d.at(0, 0, 1, i * 36, () => d.F('M-3.6 -12L0 -22L3.6 -12Z', q, 1.4)); d.B(0, 0, 12, q); },
  moon:(q, d) => d.F('M7 -19Q-16 -16 -14 3Q-11 21 12 17Q-3 10 -3 -2Q-3 -12 7 -19Z', q),
  star:(q, d) => d.F('M0 -20L5.6 -6.6L20 -5.6L9 3.6L12.4 18L0 10.2L-12.4 18L-9 3.6L-20 -5.6L-5.6 -6.6Z', q),
  burst:(q, d) => { let s = ''; for (let i = 0; i < 20; i++) { const a = i * .31416, r = i & 1 ? 9 : i % 4 ? 17 : 23; s += (i ? 'L' : 'M') + (Math.sin(a) * r).toFixed(1) + ' ' + (-Math.cos(a) * r).toFixed(1); } d.F(s + 'Z', q); d.B(0, 0, 6.5, RAMP.w, 0); },
  rays:(q, d) => { for (let i = 0; i < 12; i++) d.at(0, 0, 1, i * 30, () => d.L('M0 -9V-30', q[0] + '70', i & 1 ? 2 : 4.4)); },
  cloud:(q, d) => { d.F('M-14 14Q-23 12 -21 4Q-20 -3 -13 -3Q-12 -13 -2 -13Q6 -14 9 -7Q19 -8 21 2Q22 13 13 14Z', q); d.L('M-13 4Q-12 -5 -3 -6', '#ffffffa0', 2.4); },
  tornado:(q, d) => { for (const [y, w, x] of [[17, 4, 2], [10, 8, -1], [2, 12, 1], [-7, 16, -1], [-16, 20, 0]]) d.S(`M${x - w} ${y}Q${x} ${y + 6} ${x + w} ${y}`, q, 4.4); },
  slash:(q, d) => { d.F('M-16 15Q-20 -14 17 -19Q-6 -6 -4 12Q-9 17 -16 15Z', q); d.F('M-13 11Q-13 -8 9 -14Q-8 -4 -8 11Z', RAMP.w, .1); },
  speed:(q, d) => { for (const [y, a, b] of [[-14, -20, 6], [-5, -23, 14], [5, -18, 10], [14, -22, 4]]) d.F(`M${a} ${y}L${b} ${y - 2.4}L${b + 7} ${y}L${b} ${y + 2.4}Z`, q, 1.2); },
  crack:(q, d) => { d.F('M-3 -20L5 -9L-1 -4L10 4L3 9L7 21L-6 10L-1 5L-12 -4L-4 -9Z', q); d.F('M-22 6L-10 2L-12 9ZM22 -2L10 -6L12 1Z', q, 1.4); },
  rock:(q, d) => { d.F('M-13 10L-15 -4L-5 -15L9 -13L16 0L11 12Z', q); d.L('M-9 -4L-3 -10L6 -9', '#ffffff80', 2); },
  ripple:(q, d) => { for (const r of [20, 13, 6]) d.S(`M${-r} 0A${r} ${r * .42} 0 1 0 ${r} 0A${r} ${r * .42} 0 1 0 ${-r} 0`, q, 2.2); },
  ring:(q, d) => d.S('M0 -16a16 16 0 1 0 .1 0', q, 4),
  ball:(q, d) => { d.B(0, 0, 15, q); },
  bubble:(q, d) => { d.F('M0 -19a19 19 0 1 0 .1 0Z', [q[1] + '50', q[1] + '80', q[2] + 'b0'], 1.6); d.L('M-13 -5Q-10 -13 -2 -14.4', '#ffffff', 3); d.S('M0 -18a18 18 0 1 0 .1 0', q, 1.8); },
  demon:(q, d) => { d.F('M-12 -8L-20 -21L-6 -15H6L20 -21L12 -8Q15 8 6 15L0 20L-6 15Q-15 8 -12 -8Z', q); d.F('M-10 -5L-2 0L-9 3ZM10 -5L2 0L9 3Z', RAMP.y, .3); d.F('M-7 8H7L4 13L2 9L0 13L-2 9L-4 13Z', RAMP.w, .4); },
  heart:(q, d) => { d.F('M0 18Q-22 2 -18 -9Q-12 -20 0 -9Q12 -20 18 -9Q22 2 0 18Z', q); d.L('M-13 -5Q-12 -11 -7 -11', '#ffffffc0', 2.6); },
  crown:(q, d) => d.F('M-17 12L-20 -10L-9 0L0 -15L9 0L20 -10L17 12Z', q),
  volcano:(q, d) => { d.F('M-6 -4L-3 -21L1 -10L7 -20L6 -4Z', RAMP.o); d.F('M-22 19L-8 -5H8L22 19Z', q); d.F('M-8 -5H8L11 3L5 1L3 10L-2 2L-7 7Z', RAMP.o, .4); },
  net:(q, d) => { for (const r of [21, 14, 7]) d.S(Array.from({length:7}, (_, i) => (i ? 'L' : 'M') + (Math.sin(i * 1.0472) * r).toFixed(1) + ' ' + (-Math.cos(i * 1.0472) * r).toFixed(1)).join(''), q, 1.8); for (let i = 0; i < 6; i++) d.at(0, 0, 1, i * 60, () => d.S('M0 0V-22', q, 1.6)); },
  orbit:(q, d) => { for (const a of [0, 60, 120]) d.at(0, 0, 1, a, () => d.S('M-21 0A21 8 0 1 0 21 0A21 8 0 1 0 -21 0', q, 2)); },
  unit:(q, d) => { d.L('M-23 0H23M0 -23V23', '#ffffff90', 1.4); d.S('M0 -15a15 15 0 1 0 .1 0', q, 3); d.S('M0 0L10.6 -10.6', RAMP.p, 2.6); d.B(10.6, -10.6, 3.8, RAMP.p); },
  sine:(q, d) => d.S('M-22 0C-16 -22 -8 -22 -2 0S14 22 22 0', q, 3.8),
  square:(q, d) => d.S('M-22 9V-9H-8V9H7V-9H21V9', q, 3),
  spiral:(q, d) => d.S('M0 0Q4 -5 7 1Q7 9 -2 9Q-12 7 -11 -4Q-7 -16 6 -15Q20 -10 19 6Q15 21 -4 21', q, 3.6),
  vortex:(q, d) => { for (let i = 0; i < 4; i++) d.at(0, 0, 1, i * 90, () => d.F('M0 -3Q14 -8 12 -22Q24 -4 6 5Z', q, 1.6)); d.B(0, 0, 5.5, RAMP.w); },
  tangent:(q, d) => { d.S('M-20 17Q-6 -22 20 -12', RAMP.t, 3.2); d.F('M-23 5L20 -23L22 -20L-21 8Z', q, 1.6); d.B(-4.6, -5.4, 3.6, RAMP.r); },
  knot:(q, d) => { for (const a of [0, 120, 240]) d.at(0, 0, 1, a, () => d.S('M-9 6Q-15 -16 0 -19Q15 -16 7 2', q, 4)); },
  mobius:(q, d) => { d.F('M-22 0Q-16 -16 0 -2Q16 -16 22 0Q16 17 0 5Q-16 17 -22 0ZM-14 0Q-10 7 -4 1Q-10 -6 -14 0ZM14 0Q10 7 4 1Q10 -6 14 0Z', q); d.L('M-18 -2Q-13 -9 0 1.4Q13 13 19 2', '#ffffffb0', 1.8); },
  klein:(q, d) => { d.F('M-3 -20Q12 -20 12 -8Q12 0 15 6Q17 19 2 20Q-15 19 -13 6Q-11 -2 -4 -4Q3 -6 3 -11Q2 -13 -3 -12Q-8 -10 -7 0L-4 10L-9 11Q-18 -18 -3 -20Z', q); d.L('M10 4Q11 13 4 16', '#ffffffb0', 2.2); },
  bars:(q, d) => { [6, 13, 21, 29, 34].forEach((h, i) => d.F(`M${-20 + i * 8} 18V${18 - h}H${-13 + i * 8}V18Z`, q, 1.4)); d.S('M-21 12Q0 4 20 -20', RAMP.r, 2.6); },
  hopf:(q, d) => { d.S('M-7 -13a13 13 0 1 0 .1 0', q, 4.2); d.S('M7 -13a13 13 0 1 0 .1 0', RAMP.p, 4.2); d.S('M-2 -12Q6 -7 6 0', q, 4.2); },
  graph:(q, d) => { const v = [[0, -17], [16, -4], [10, 15], [-10, 15], [-16, -4]]; d.S(v.map(([x, y], i) => v.slice(i + 1).map(([a, b]) => `M${x} ${y}L${a} ${b}`).join('')).join(''), q, 1.5); v.forEach(([x, y]) => d.B(x, y, 4.6, q)); },
  walk:(q, d) => { d.S('M-19 13L-9 -9L-2 6L5 -15L11 3L20 -11', q, 2.4); [[-19, 13], [-9, -9], [-2, 6], [5, -15], [11, 3], [20, -11]].forEach(([x, y], i) => d.B(x, y, i > 4 ? 5.5 : 3, i > 4 ? RAMP.y : q)); },
  clock:(q, d) => { d.B(0, 0, 18, q); d.F('M0 -13a13 13 0 1 0 .1 0Z', RAMP.w, 1); d.L('M0 -9V0L7 4', '#241838', 2.6); for (let i = 0; i < 12; i++) d.at(0, 0, 1, i * 30, () => d.L('M0 -12V-10', '#584878', 1.4)); },
  hourglass:(q, d) => { d.F('M-10 -16H10Q9 -4 2 0Q9 4 10 16H-10Q-9 4 -2 0Q-9 -4 -10 -16Z', RAMP.w); d.F('M-7 -8H7Q5 -3 0 0Q-5 -3 -7 -8ZM-8 15Q-6 7 0 6Q6 7 8 15Z', q, .3); d.F('M-14 -21H14V-16H-14ZM-14 16H14V21H-14Z', RAMP.n, 1.6); },
  portal:(q, d) => { d.F('M0 -21Q15 -18 15 0Q15 18 0 21Q-15 18 -15 0Q-15 -18 0 -21Z', q); d.F('M0 -14Q8 -12 8 0Q8 12 0 14Q-8 12 -8 0Q-8 -12 0 -14Z', RAMP.k, .6); d.L('M4 -9Q-6 -7 -4 2Q0 7 4 2', q[0], 2); },
  grid:(q, d) => { for (let i = -2; i < 3; i++) { d.L(`M-23 ${i * 7 + 3}Q0 ${i * 7 + 14 - Math.abs(i) * 2} 23 ${i * 7 + 3}`, q[1], 1.6); d.L(`M${i * 10} -13Q${i * 5} 8 ${i * 11} 21`, q[1], 1.6); } d.B(0, -2, 9, RAMP.o); },
  cone:(q, d) => { d.F('M0 0L-15 -20Q0 -14 15 -20Z', q); d.F('M0 0L-15 20Q0 14 15 20Z', RAMP.b); d.B(0, 0, 3.4, RAMP.w); },
  squeeze:(q, d) => { d.F('M-4 0L-14 -9V-3.6H-23V3.6H-14V9ZM4 0L14 -9V-3.6H23V3.6H14V9Z', q); d.L('M-2 -18V18M2 -18V18', '#ffffff', 1.6); },
  lens:(q, d) => { d.S('M-22 -13Q0 -13 22 0Q0 13 -22 13', RAMP.y, 2.4); d.F('M0 -20Q11 0 0 20Q-11 0 0 -20Z', q); d.B(21, 0, 4, RAMP.w); },
  cat:(q, d) => { d.F('M-9 0L-11 -18L-4 -12H4L11 -18L9 0Z', RAMP.k); d.B(-4, -6, 2, RAMP.y, 0); d.B(4, -6, 2, RAMP.y, 0); d.F('M-18 0H18L15 20H-15Z', q); d.F('M-18 0L-23 -8L-9 -4L-6 0ZM18 0L23 -8L9 -4L6 0Z', q, 1.6); },
  slit:(q, d) => { d.F('M-6 -22H-1V-9H-6ZM-6 -4H-1V4H-6ZM-6 9H-1V22H-6Z', RAMP.w); d.S('M-23 -6H-9M-23 6H-9', RAMP.y, 2.2); [0, 7, 14, 21].forEach((y, i) => { for (const s of i ? [1, -1] : [1]) d.B(15, y * s, 4.4 - i, q, .8); }); },
  drone:(q, d) => { d.S('M-16 -9L16 -9', RAMP.k, 2.4); for (const s of [1, -1]) d.F(`M${s * 6} -12Q${s * 16} -18 ${s * 24} -12Q${s * 16} -9 ${s * 6} -12Z`, RAMP.w, 1.4); d.F('M-10 -8H10L14 2L6 12H-6L-14 2Z', q); d.B(0, 1, 5.4, RAMP.t); },
  robot:(q, d) => { d.F('M-1.4 -21H1.4V-14H-1.4Z', RAMP.w, 1.4); d.B(0, -21, 2.6, RAMP.r); d.F('M-14 -14H14V6H-14Z', q); d.F('M-10 -9H10V0H-10Z', RAMP.k, .6); d.B(-5, -4.6, 2.6, RAMP.t, 0); d.B(5, -4.6, 2.6, RAMP.t, 0); d.F('M-10 6H10L14 20H-14Z', q); },
  core:(q, d) => { d.B(0, 0, 18, RAMP.k); d.S('M0 -14a14 14 0 1 0 .1 0', RAMP.w, 2.6); for (let i = 0; i < 6; i++) d.at(0, 0, 1, i * 60, () => d.F('M-3 -13H3L1.6 -8H-1.6Z', RAMP.y, .8)); d.B(0, 0, 7.5, q); },
  missile:(q, d) => { d.F('M-4 12L0 23L4 12Z', RAMP.o); d.F('M0 -22Q7 -14 6 -4V12H-6V-4Q-7 -14 0 -22Z', RAMP.w); d.F('M0 -22Q6 -15 6 -8H-6Q-6 -15 0 -22Z', q, .6); d.F('M-6 4L-12 14L-6 12ZM6 4L12 14L6 12Z', q, 1.4); },
  ship:(q, d) => { d.F('M-23 -2L-10 -9H12L23 -3L14 6H-14Z', q); d.F('M-8 -9L-4 -16H6L10 -9Z', RAMP.w, 1.6); d.F('M-4 6H4L7 23H-7Z', RAMP.t, .8); for (const x of [-12, -4, 4, 12]) d.B(x, -1.6, 1.6, RAMP.y, 0); },
  flag:(q, d) => { d.F('M-13 -21H-9V21H-13Z', RAMP.n); d.F('M-9 -19Q2 -24 8 -17Q14 -12 21 -16V2Q13 6 7 1Q0 -4 -9 1Z', q); d.at(5, -8, .34, 0, () => GLY.star(RAMP.y, d)); },
  beam:(q, d) => { d.F('M-5 -30H5L7 30H-7Z', q, 1); d.F('M-2 -30H2L3 30H-3Z', RAMP.w, .1); },
  gauge:(q, d) => { d.F('M-20 12A20 20 0 1 1 20 12Z', RAMP.w); d.F('M12 -14A19 19 0 0 1 19 10L9 8Q9 0 5 -5Z', RAMP.r, .3); d.F('M-2 8L13 -9L3 11Z', q, 1.2); d.B(0, 9, 4, RAMP.k); },
  flask:(q, d) => { d.F('M-5 -20H5V-6L16 13Q18 20 11 20H-11Q-18 20 -16 13L-5 -6Z', ['#ffffff', '#dceaf4', '#98b4c8']); d.F('M-8 2H8L14 13Q15 18 10 18H-10Q-15 18 -14 13Z', q, .3); d.F('M-7 -23H7V-18H-7Z', RAMP.n, 1.4); d.B(-3, 11, 2.2, RAMP.w, 0); d.B(4, 7, 1.6, RAMP.w, 0); d.L('M-3 -14V-5', '#ffffff', 1.8); },
  hex:(q, d) => { d.S('M0 -19L16.5 -9.5V9.5L0 19L-16.5 9.5V-9.5Z', q, 3.4); d.S('M0 -12L10 -6V6', q, 2); },
  dust:(q, d) => [[-14, 10, 5], [-5, 14, 4], [5, 9, 6], [14, 14, 3.6], [-9, 0, 3.6], [2, -3, 4.4], [12, -2, 3], [-3, -13, 3], [8, -14, 2.4], [-15, -9, 2.2]].forEach(([x, y, r]) => d.B(x, y, r, q)),
  chain:(q, d) => { d.S('M-20 8L-10 -6L0 8L10 -6L20 8', q, 3); [[-20, 8], [-10, -6], [0, 8], [10, -6], [20, 8]].forEach(([x, y], i) => d.B(x, y, 5.4, i & 1 ? RAMP.r : q)); },
  tiles:(q, d) => { const c = [RAMP.r, RAMP.y, RAMP.b, RAMP.g, RAMP.p, q]; for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) if (y || !(x % 3)) d.F(`M${-20 + x * 10.4} ${-15 + y * 10.4}h8.6v8.6h-8.6Z`, c[(x * 2 + y) % 6], 1.2); },
  tnt:(q, d) => { d.S('M4 -12Q8 -21 15 -18', RAMP.n, 2); d.at(16, -18, .32, 0, () => GLY.burst(RAMP.y, d)); for (const x of [-9, 0, 9]) d.F(`M${x - 5} -12H${x + 5}V19H${x - 5}Z`, q); d.F('M-15 -1H15V8H-15Z', RAMP.w, 1); },
  bomb:(q, d) => { d.S('M6 -11Q10 -20 16 -17', RAMP.n, 2.2); d.at(17, -17, .3, 0, () => GLY.burst(RAMP.y, d)); d.B(0, 4, 15, q); d.L('M-9 0Q-7 -6 -1 -7', '#ffffffa0', 2.6); },
  mushroom:(q, d) => { d.F('M-5 0Q-3 10 -9 20H9Q3 10 5 0Z', q); d.F('M-18 0Q-24 -8 -14 -13Q-9 -23 2 -21Q14 -22 16 -12Q24 -7 17 0Q0 6 -18 0Z', q); d.L('M-13 -6Q-8 -15 1 -15', '#ffffffa0', 2.6); d.S('M-14 11Q0 16 14 11', RAMP.y, 2); },
  thermo:(q, d) => { d.F('M-5 -18Q0 -24 5 -18V4Q11 8 9 15Q6 21 0 21Q-6 21 -9 15Q-11 8 -5 4Z', RAMP.w); d.B(0, 13, 6, q, 0); d.F('M-2 -12H2V12H-2Z', q, .1); d.L('M9 -14H14M9 -6H14M9 2H14', '#ffffff', 1.8); },
  ingot:(q, d) => { d.F('M-20 8L-15 -4H1L6 8Z', q); d.F('M-6 8L-1 -4H15L20 8Z', q); d.F('M-13 -4L-8 -15H8L13 -4Z', q); },
  circle:(q, d) => { d.S('M0 -20a20 20 0 1 0 .1 0', q, 2.2); d.S('M0 -17L14.7 8.5H-14.7Z', q, 2); d.S('M0 17L14.7 -8.5H-14.7Z', q, 2); d.B(0, 0, 4.4, RAMP.w); },
  hole:(q, d) => { d.F('M-23 5Q-14 -8 0 -8Q14 -8 23 -5Q14 8 0 8Q-14 8 -23 5Z', q); d.B(0, 0, 11, ['#2a1440', '#0c0418', '#000000']); d.S('M-11 1A11 11 0 0 1 11 -1', RAMP.w, 1.4); },
  eclipse:(q, d) => { for (let i = 0; i < 12; i++) d.at(0, 0, 1, i * 30, () => d.F('M-4 -14L0 -23L4 -14Z', q, .4)); d.B(0, 0, 16, q, .4); d.B(1, 1, 13, ['#3a2058', '#140820', '#000000'], .4); },
  planet:(q, d) => { d.B(0, 0, 12, q); d.S('M-21 7Q-24 1 -11 -4M21 -7Q25 0 0 7Q-14 11 -21 7', RAMP.y, 2.8); },
  up:(q, d) => d.F('M0 -20L13 -5H5V19H-5V-5H-13Z', q),
};
const LET = /^=(.+)/;
const ICO = {
  0:'o;crack y 0 5 1.1;sword w 0 -7 .8 180', 1:'t;tornado w;slash y 2 0 .95 -20', 2:'n;rays y;shield y', 3:'o;burst y 0 10 .95;fist n 0 -5 .85 180', 4:'n;ripple o 0 12 1;crack o 0 2 .9;rock n -14 -11 .5;rock n 14 -13 .42', 5:'y;rays w;sword w -13 -3 .7 180;sword w 13 -3 .7 180;sword y 0 1 1.05 180',
  70:'r;slash r 0 0 1.15;slash w 5 4 .7 10;drop r 13 12 .42', 71:'r;slash r -2 -2 1;slash o 2 2 1 180;sword w 0 0 .8 45', 72:'r;flame o 0 -2 1.15;axe w 0 1 .9 25', 73:'r;sword w -13 3 .75 -62;sword w 13 3 .75 62;sword w -9 -6 .75 -28;sword w 9 -6 .75 28;demon r 0 5 .85', 74:'r;flame r 0 -2 1.15;heart p 0 7 .55',
  75:'b;shield b;cross y 0 -1 .55', 76:'y;ripple y 0 13 1.05;rays w 0 0 1;cross w 0 -3 .9', 77:'b;rays y;hammer y 0 0 .95 25', 78:'b;wing w 0 -6 1;sword y 0 2 1.05 180', 79:'b;shield y 0 4 .85;crown y 0 -15 .6',
  6:'v;speed p -2 0 1;dagger w 6 0 .95 90', 7:'g;dagger w -1 -1 1 40;drop g 13 9 .5;drop g -11 12 .36', 8:'k;hood k 0 1 1', 9:'v;rays p;dagger w 0 0 1.05 -45;dagger w 0 0 1.05 45;star p 0 -14 .4', 10:'k;cloud w -2 8 .95;bomb k 2 -4 .72', 11:'v;hood v -13 -3 .62;hood v 13 -3 .62;hood k 0 4 .85',
  80:'r;slash p -3 -3 1 180;dagger w 2 2 1.05 135', 81:'k;target r;skull w 0 1 .62', 82:'g;cloud g 0 5 1.1;skull w 0 -3 .72', 83:'k;moon y -3 -2 1;slash v 3 3 .9 160;star w 13 -12 .28', 84:'r;rays r;eye r 0 0 1.05',
  85:'p;dagger v -12 2 .82 -28;dagger p 12 2 .82 28;dagger w 0 -1 .98', 86:'p;ripple w 0 13 1;hood p -10 -2 .68;hood v 10 -2 .68', 87:'v;net v;hood k 0 1 .42', 88:'p;hood v -15 6 .46;hood v 15 6 .46;hood p -8 -7 .5;hood p 8 -7 .5;slash w 0 4 .9 20', 89:'p;orbit v;mask w 0 0 .82',
  12:'r;meteor o', 13:'b;ice t 0 0 1.1 45;flake w -11 -11 .38;flake w 12 12 .3', 14:'b;bubble b;star y 0 0 .5', 15:'v;bolt y -3 0 1;bolt w 13 -8 .42;bolt w -14 9 .38', 16:'t;flake w;flake t 14 -14 .32;flake t -15 13 .3', 17:'r;meteor o 9 -9 .5;meteor o -11 -7 .55;meteor r 3 7 .82',
  90:'r;flame r 0 -3 1.1;ball o 0 5 .62', 91:'r;tornado o;flame y 0 4 .55', 92:'o;volcano n', 93:'o;sun y', 94:'r;flame r;flame o -13 6 .55;flame o 13 6 .55', 95:'b;ice t -12 6 .68 -14;ice t 12 6 .68 14;ice w 0 0 1', 96:'t;gem t 0 0 1.15;hood k 0 -3 .32', 97:'b;tornado t;flake w 0 -2 .55', 98:'b;gem b 0 1 1.1;flake w 0 -1 .72', 99:'t;shield t;flake w 0 -1 .5',
  18:'g;beam g 0 0 1 45;arrow w 0 0 1 45', 19:'g;target y -7 7 .7;arrow w 6 -6 .85 225', 20:'o;rays y;eye y 0 0 1.05', 21:'o;burst o 0 11 .85;arrow w 0 -5 .85 180', 22:'g;vine g', 23:'b;rays y;bow y 2 0 1 ;arrow w 0 0 .95 90;star y 14 -13 .3',
  100:'g;target r;arrow w 0 0 .75 45', 101:'r;target y;burst r 0 0 .55', 102:'g;arrow w -12 -4 .7 180;arrow y 0 4 .8 180;arrow w 12 -6 .7 180', 103:'b;star y 0 -3 .85;arrow w 4 4 .8 215', 104:'t;rays w;eye g 0 0 1.05',
  105:'n;trap w', 106:'o;burst o 0 -7 .8;trap w 0 7 .85', 107:'g;hawk n 0 0 1.05', 108:'g;rays y;tree g', 109:'n;leaf g -12 -12 .55 -30;leaf g 13 -12 .5 35;paw o 0 4 .95',
  24:'b;unit y', 25:'v;square y;sine t', 26:'o;rays y;=e y 0 0 1.25', 27:'g;spiral y', 28:'t;vortex t', 29:'v;burst y 0 0 1.05;=0 v 0 0 .9',
  58:'b;ripple t 0 14 1;=Σ y 0 -1 1.1', 59:'v;beam y -15 0 .5;beam y 15 0 .5;=ζ w 0 0 1.25', 66:'b;tangent y', 130:'t;bars t', 131:'b;rays y;=∞ y 0 0 1.1',
  60:'v;mobius p', 61:'p;klein t', 67:'v;knot y 0 1 1', 132:'p;hopf t', 133:'v;graph y',
  30:'b;sine y -4 -6 .75 35;ball b 9 10 .55;bolt y 14 -10 .35', 31:'t;walk t', 32:'v;clock y', 33:'o;burst o 0 0 1.05;=E w 0 0 .8', 34:'v;portal v', 35:'k;grid v', 62:'b;clock y -8 5 .72;clock b 9 -6 .62', 63:'k;rays w;cone y', 68:'b;squeeze y', 134:'k;lens b', 135:'b;speed y -2 0 1;=c w 4 0 1.2', 64:'v;cat n', 65:'k;orbit p;ball b 0 0 .4;ball y -15 9 .28;ball g 15 9 .28;ball r 0 -18 .28', 69:'t;orbit t;ball r 0 0 .38', 136:'k;slit y', 137:'v;ripple p 0 0 1.1;=ψ w 0 0 1.15',
  36:'r;beam t 0 -8 1;fist r 0 4 .85', 37:'b;drone r', 38:'r;rays t;core t', 39:'b;robot b -4 0 .85;shield y 10 7 .62', 40:'o;missile r -9 3 .75 -20;missile r 9 -3 .85 20', 41:'n;robot w -13 -3 .56;robot w 13 -3 .56;robot r 0 4 .8',
  110:'o;target r 0 8 .85;missile y 0 -7 .7 180', 111:'r;burst o 0 7 .85;drone r 0 -6 .8', 112:'b;net y;bolt w 0 0 .75', 113:'k;ship w', 114:'r;flag r', 115:'r;flame o 0 12 .75 180;fist r 0 -5 .85', 116:'n;missile r -12 0 .72;missile r 12 0 .72;missile y 0 -3 .85', 117:'b;speed t -3 0 1;missile r 5 0 .85 90', 118:'t;beam t 0 0 1.3 90;core t 0 0 .8', 119:'r;gauge r 0 2 1',
  42:'g;flask g;drop g 16 12 .36', 43:'b;flask b -9 3 .7 -15;flask p 10 3 .7 15;flask t 0 -2 .8', 44:'y;hex y;star w 0 0 .5', 45:'n;dust w', 46:'t;chain t', 47:'b;tiles t', 120:'r;burst o 0 4 1;flask r 0 -1 .82 15', 121:'r;tnt r', 122:'o;flame o 2 0 1.1 70;flame y 7 1 .6 70', 123:'o;mushroom o', 124:'r;rays o;thermo r',
  125:'y;rays w;ingot y 0 3 1', 126:'v;flask y;ball g 0 9 .36;=·· k 0 7 .6', 127:'v;circle y', 128:'r;rays y;gem r', 129:'y;heart r 0 1 .9;ring y 0 0 1.2',
  138:'v;fist v -11 -6 .6 -20;fist p 12 -5 .6 20;fist o 0 5 .8', 139:'k;hole v 0 -6 .85;up p -11 14 .4 20;up p 11 14 .4 -20;up w 0 15 .45', 140:'o;eclipse o', 141:'r;burst y 0 0 1;fist o -13 0 .68 90;fist v 13 0 .68 -90', 142:'o;speed y 6 0 1;sun o -8 0 .7', 143:'k;rays v;hole o 0 0 1.05 -15',
  144:'o;flame o 0 -4 1.2;fist r 0 5 .75', 145:'o;rays w 0 0 1.2;fist w 0 1 .92', 146:'r;flame o -14 3 .5 -40;flame o 14 3 .5 40;flame y 0 -13 .55;ring o 0 4 .85', 147:'r;burst r 0 0 1.05;sun y 0 0 .62', 148:'o;rays w 0 0 1.2;sun w 0 0 .85',
  149:'v;up p -13 -2 .75 -20;up p 13 2 .75 160;ball k 0 0 .75', 150:'v;hole p 0 0 1.1 -22', 151:'k;star p 11 -11 .42;hole v -3 4 .85 15', 152:'v;rays w;clock v', 153:'v;up w -15 5 .4;up w 15 5 .4;planet v 0 -1 .85',
  154:'r;shield k 0 0 1.05;drop r 0 -1 .85', 155:'y;wing w 0 -2 1.05;cross y 0 3 .62', 156:'k;hood v 8 -5 .62;slash p -3 2 .9;hood k -6 5 .7', 157:'b;gem b -9 0 .75;gem t 9 0 .75;mask w 0 1 .5', 158:'r;rays o;hawk o 0 -1 1.05;flame y 0 9 .42', 159:'b;ice t -15 4 .62;ice t 15 4 .62;ice w -7 0 .8;ice w 8 0 .85;ripple w 0 16 .8',
  160:'g;leaf g -10 3 .85 -50;leaf g 10 3 .85 50;leaf g 0 7 .8;eye y 0 -6 .6', 161:'n;ring g 0 0 1.25;vine g 0 0 .85', 162:'b;ring t 0 0 1.3;=ε y -5 -1 .85;=δ w 9 1 .7', 163:'v;ball p 0 0 1.15;hopf t 0 0 .8', 164:'b;bubble y 0 0 1.05;clock y 0 0 .62', 165:'k;square t 0 -7 .95;sine p 0 8 .85',
  166:'o;hex o 0 0 1.15;drone r 0 0 .62', 167:'b;hex t 0 0 1.15;cross g 0 0 .72', 168:'r;burst o 0 0 1.1;shield k 0 0 .75', 169:'y;rays w;flask y 0 0 .95;heart r 0 9 .42', 170:'o;rays w 0 0 1.1;gem w 0 0 .95;sun o 0 -1 .42', 171:'k;bubble v 0 0 1.1;hole v 0 0 .68',
};
const PICO = {atk:'r;sword w 0 0 1 45', crit:'o;target y', hp:'r;heart r', def:'b;shield b', spd:'t;boot n -2 0 .9;speed w -10 6 .5', cd:'v;hourglass y', mp:'b;drop b', leech:'k;drop r -4 0 .95;heart p 11 9 .4', skd:'v;rays y;star y', critD:'r;burst o',
  boss:'r;demon r 0 0 .95;star y 13 -13 .34', last:'r;skull w 0 0 .95', gap:'r;target y;bolt w 0 0 .7', duel:'r;sword w 0 0 .95 45;sword y 0 0 .95 -45', edge:'r;ring y 0 0 1.15;slash w 0 0 .8', heavy:'r;gauge r 0 1 1', ult:'r;rays y;crown y', crush:'r;burst y;fist r 0 0 .7',
  mob:'g;paw n -7 -3 .62;paw n 8 5 .62;slash w 0 0 .8', boom:'g;bomb k 0 0 .95', kcd:'g;hourglass t 0 0 .9;up y 14 8 .5', crowd:'g;hood k -11 4 .55;hood k 11 4 .55;hood v 0 -2 .72', gold:'g;ingot y', kspd:'g;speed w -6 0 .9;boot n 4 1 .75', bolt:'g;bolt y -6 0 .85;bolt w 9 2 .62', basic:'g;slash w -3 -3 .9;slash y 5 5 .8', first:'g;arrow w -4 4 .9 45;star y 11 -11 .5',
  cut:'b;shield w 0 0 1;up r 0 1 .5 180', regen:'b;heart g 0 0 .9;ring g 0 0 1.2', klife:'b;skull w -6 -3 .62;heart r 8 7 .55', aegis:'b;bubble t;heart r 0 1 .5', roll:'b;spiral t;boot n 0 0 .6', mana:'b;drop b -6 0 .8;up w 11 0 .6 180', thorn:'b;burst r 0 0 1.05;shield b 0 0 .62', ward:'b;shield t 3 3 .85;star y -11 -11 .45', guts:'b;shield b -5 0 .8;sword w 8 0 .8 20', inv:'b;hood b 0 0 .95;ring w 0 0 1.2'};
const ICOC = {}, TRIM = [['#c8b8a0', '#5a4838'], ['#a8d8ff', '#2458a8'], ['#e8b8ff', '#6c28b0'], ['#fff0a0', '#c07810']];  // 차수별 테두리: 기본·1차 파랑·2차 보라·3차 금
function artPen(c, OUT = '#1c1026') {  // 외곽선 두른 그림 붓: F 면, S 굵은 선, L 맨 선, B 공, T 글자
  const lin = q => { const l = c.createLinearGradient(-8, -18, 8, 18); l.addColorStop(0, q[0]); l.addColorStop(.42, q[1]); l.addColorStop(1, q[2]); return l; };
  return {
    F(s, q, w = 2) { const p = new Path2D(s); c.strokeStyle = OUT; c.lineWidth = w * 2; c.stroke(p); c.fillStyle = lin(q); c.fill(p, 'evenodd'); },
    S(s, q, w, o = 3) { const p = new Path2D(s); c.strokeStyle = OUT; c.lineWidth = w + o; c.stroke(p); c.strokeStyle = q[1]; c.lineWidth = w; c.stroke(p); c.strokeStyle = q[0]; c.lineWidth = w * .36; c.stroke(p); },
    L(s, q, w) { c.strokeStyle = q; c.lineWidth = w; c.stroke(new Path2D(s)); },
    B(x, y, r, q, w = 2) { c.beginPath(); c.arc(x, y, r, 0, 7); if (w) { c.strokeStyle = OUT; c.lineWidth = w * 2; c.stroke(); } const l = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); l.addColorStop(0, q[0]); l.addColorStop(.6, q[1]); l.addColorStop(1, q[2]); c.fillStyle = l; c.fill(); },
    T(h, q) { c.font = 'italic 900 35px "Times New Roman", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = OUT; c.lineWidth = 6; c.strokeText(h, 0, 1); c.fillStyle = lin(q); c.fillText(h, 0, 1); },
    at(x, y, s, a, f) { c.save(); c.translate(x, y); c.rotate(a * Math.PI / 180); c.scale(s, s); f(); c.restore(); },
  };
}
function skArt(n, t = 0) {
  if (ICOC[n]) return ICOC[n];
  const cv = document.createElement('canvas'); cv.width = cv.height = 96; const c = cv.getContext('2d'), [bg, ...L] = (ICO[n] || PICO[n] || PICO.skd).split(';'), R = RAMP[bg];
  c.scale(2, 2); c.translate(24, 24); c.lineJoin = c.lineCap = 'round';
  const gr = c.createRadialGradient(-5, -7, 2, 0, 0, 34); gr.addColorStop(0, shade(R[1], 1.2)); gr.addColorStop(.55, shade(R[1], .62)); gr.addColorStop(1, shade(R[2], .55)); c.fillStyle = gr; c.fillRect(-24, -24, 48, 48);
  const d = artPen(c);
  for (const l of L) { const [k, q, x = 0, y = 0, s = 1, a = 0] = l.trim().split(' '), m = LET.exec(k); d.at(+x, +y, +s * .92, +a, () => {
    if (!m) return GLY[k](RAMP[q], d);
    d.T(m[1], RAMP[q]); }); }
  c.fillStyle = '#ffffff22'; c.beginPath(); c.moveTo(-24, -24); c.lineTo(24, -24); c.lineTo(24, -12); c.quadraticCurveTo(0, -4, -24, -10); c.fill();  // 윗면 광택
  if (typeof n === 'number') { const [a, b] = TRIM[t]; c.beginPath(); c.roundRect(-22.6, -22.6, 45.2, 45.2, 8); c.strokeStyle = b; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = a; c.lineWidth = 1.5; c.stroke(); if (t > 1) for (const [x, y] of [[-20, -20], [20, -20], [-20, 20], [20, 20]]) d.B(x, y, t > 2 ? 3 : 2.2, t > 2 ? RAMP.r : RAMP.v, .8); }
  return ICOC[n] = cv;
}
let ICOT = null;
function skTier(n) {  // 그림 번호 → 배우는 차수
  if (!ICOT) { ICOT = {}; SKILLS.forEach((l, c) => { for (let i = 0; i < 6; i++) ICOT[c * 6 + i] = SKT[i]; JOBS[c].forEach(j => j.all.forEach((k, i) => { if (i > 5 && k.ic > 0) ICOT[k.ic] = SKT[i]; })); }); }
  return ICOT[n] || 0;
}
const icon = (n, x, y, s = 24) => g.drawImage(skArt(n, skTier(n)), x, y, s, s);
