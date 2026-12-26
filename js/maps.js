'use strict';
// ---------- 맵 ----------
// 마을: 풀밭에 길·광장·연못을 깔고 건물과 소품(big)을 올림. big = [그림, 왼쪽 칸, 바닥 칸, 막는 폭, 막는 높이]
function town(big, pond) {
  const m = Array.from({length:22}, (_, y) => Array.from({length:32}, (_, x) => x < 2 || y < 2 || x > 29 || y > 19 ? 'T' : hs(x, y, 5) < .1 ? ',' : '.'));
  const box = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) m[j][i] = c; };
  box(0, 11, 32, 2, '='); box(0, 12, 2, 1, 'T'); box(30, 12, 2, 1, 'T'); box(...pond, '~');
  for (const [, x, y, w, h] of big) if (h > 1) box(x + 1, y + 1, 1, y < 11 ? 11 - y : 1, '=');
  box(10, 9, 12, 6, 'n');
  for (const [, x, y, w, h] of big) box(x, y - h + 1, w, h, h > 1 ? 'h' : 'o');
  return m.map(r => r.join(''));
}
const hs = (i, j, k) => (Math.imul(i * 7919 + j * 104729 + k * 31337, 2654435761) >>> 0) % 10007 / 10007;
const VBIG = [['h_a', 5, 6, 4, 3], ['h_c', 14, 6, 4, 3], ['h_b', 23, 6, 4, 3], ['h_d', 4, 17, 3, 3], ['h_a', 23, 17, 4, 3], ['p_stat', 15, 11, 2, 1], ['p_stall', 18, 16, 3, 1], ['p_barrel', 9, 6, 1, 1], ['p_pot', 27, 6, 1, 1], ['p_crate', 8, 17, 1, 1], ['p_barrel', 7, 17, 1, 1]];
const OBIG = [['h_f', 5, 6, 3, 3], ['h_g', 14, 6, 3, 3], ['h_e', 23, 6, 4, 3], ['h_e', 4, 17, 4, 3], ['h_f', 23, 17, 3, 3], ['p_well', 15, 11, 2, 1], ['p_stall2', 18, 16, 2, 1], ['p_pot', 9, 6, 1, 1], ['p_pot', 27, 6, 1, 1], ['p_lion', 11, 6, 2, 1], ['p_lion', 19, 6, 2, 1]];
// 시드 고정 절차 생성: 숲·호수·절벽(틈 = 통로)·길·보스 광장
function genMap(o) {
  const {w, h} = o, tr = o.tr ?? .07, fl = o.fl ?? .16; let s = o.seed;
  const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const m = [], ok = (x, y) => x > 0 && y > 0 && x < w - 1 && y < h - 1;
  for (let y = 0; y < h; y++) { const row = []; for (let x = 0; x < w; x++) { const v = r(); row.push(!ok(x, y) ? 'T' : v < tr ? 'T' : v < fl ? ',' : '.'); } m.push(row); }
  const blob = (n, ch, r0, r1, p) => { for (let k = 0; k < n; k++) { const cx = r() * w, cy = r() * h, rx = r0 + r() * r1, ry = rx * .7; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 && r() < p) m[y][x] = ch; } };
  blob(o.groves || 0, 'T', 2, 3, .6); blob(o.lakes || 0, '~', 2.5, 3, 1); blob(o.groves ? o.groves + 4 >> 1 : 0, '=', 2, 2.5, 1);  // 마지막은 흙 얼룩
  for (const [y, x0, x1, g0, g1] of o.walls || []) for (let x = x0; x <= x1; x++) if (x < g0 || x > g1) m[y][x] = m[y + 1][x] = '#';
  const pts = o.path;
  for (let k = 0; k < pts.length - 1; k++) {
    let [x, y] = pts[k]; const [x2, y2] = pts[k + 1];
    while (x !== x2 || y !== y2) { m[y][x] = '='; if (o.wide && ok(x + 1, y + 1)) m[y + 1][x] = m[y][x + 1] = m[y + 1][x + 1] = '='; x += Math.sign(x2 - x); y += Math.sign(y2 - y); }
    m[y][x] = '=';
  }
  if (o.arena) { const [ax, ay, ar] = o.arena; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (hyp(x - ax, y - ay) < ar) m[y][x] = o.floor || '='; }
  if (o.camp) {  // 입구 야영지: 공터 + 오두막
    const cy = o.camp;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < 13; x++) if (hyp(x - 5, y - cy) < 7 && m[y][x] !== '=') m[y][x] = (x + y * 3) % 7 ? '.' : ',';
    for (let x = 4; x < 8; x++) m[cy - 5][x] = m[cy - 4][x] = 'h';
  }
  return m.map(r => r.join(''));
}
// 테마별 나무·바위 [그림, 비중]
const TREES = {
  field:  [['t_pine', 6], ['t_round', 3], ['t_big', 1]], swamp: [['t_gnarl', 5], ['t_bare', 3], ['t_pine', 1]], snow: [['t_snow', 5], ['t_snow2', 3], ['t_ice', 2]],
  desert: [['t_palm', 4], ['t_rockT', 3], ['t_crag', 3]], cave: [['t_spikeV', 5], ['t_ore', 2], ['t_cryst', 1], ['t_cryst2', 1]], ruins: [['t_pillar', 2], ['t_pillar2', 2], ['t_round', 4], ['t_rockG', 2]],
  lava:   [['t_spike', 6], ['t_bare', 2], ['t_rockG2', 1]], lab:    [['t_vat', 4], ['t_rack', 4], ['t_coil', 2], ['t_board', 2]], castle: [['t_spikeV', 5], ['t_bareV', 4], ['t_pillar', 1]],
  sky:    [['t_gild', 5], ['t_blos', 4], ['t_marb', 1]], sea: [['t_coral', 4], ['t_coral2', 3], ['t_kelp', 4]], star: [['t_starc', 4], ['t_obel', 2], ['t_orb', 2], ['t_cryst2', 2], ['t_cryst', 1], ['t_spikeV', 1]],
  clock:  [['t_gear', 4], ['t_pipe', 3], ['t_clockp', 2]], book: [['t_stack', 5], ['t_candle', 3], ['t_globe', 1]],
};
for (const [k, s] of [['gear', 'rockG'], ['pipe', 'rack'], ['clockp', 'obel'], ['lampp', 'pillar'], ['cog', 'starc'], ['stack', 'rockG'], ['candle', 'pillar'], ['globe', 'orb'], ['case', 'rack'], ['tome', 'rockG'], ['maple', 'round'], ['maple2', 'big'], ['bamboo', 'kelp'], ['lantern', 'pillar']]) AT['t_' + k] = AT['t_' + s];  // 3D로만 만든 장식. 2D로 돌아갈 때는 비슷한 그림을 씀
const FLOWER = {field:['fl0', 'fl1', 'fl3', 'bush', 'bush'], swamp:['bush'], snow:['ball', 'wisp', 'wisp'], desert:['stone'], cave:['shard'], ruins:['fl3', 'bush'], lava:[], lab:[], castle:['shard'], sky:['fl0', 'fl3', 'bush'], sea:['stone'], star:['shard'], clock:['stone'], book:['stone'], leaf:['bush'], ink:['stone']};
const tileOf = m => m.look?.tile || m.th;  // 바닥 타일. 맵 하나만 다른 땅일 때 (책 속 세상)
const treeAt = (m, i, j) => { const L = m.look?.trees || TREES[m.th]; let r = hs(i, j, 3) * L.reduce((a, t) => a + t[1], 0); return (L.find(t => (r -= t[1]) < 0) || L[0])[0]; };
function renderMap(m, th) {  // 바닥만 그림. 나무·건물은 캐릭터와 앞뒤가 맞게 draw()에서 매번 그림
  const W = m[0].length, H = m.length, cv = document.createElement('canvas'); cv.width = W * TS; cv.height = H * TS;
  const c = cv.getContext('2d'), at = (i, j) => (m[clamp(j, 0, H - 1)] || '')[clamp(i, 0, W - 1)];
  const bit = (k, sx, sy, w, h, X, Y) => c.drawImage(ART, AT[k][0] + sx, AT[k][1] + sy, w, h, X, Y, w, h);
  // 8x8 네 조각으로 나눠 이웃에 맞는 모서리를 고름 (3x3 조각 + 안쪽 모서리 4칸)
  const auto = (k, i, j, same, inner) => {
    const L = same(at(i - 1, j)), R = same(at(i + 1, j)), U = same(at(i, j - 1)), D = same(at(i, j + 1));
    for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
      const x = dx > 0 ? 8 : 0, y = dy > 0 ? 8 : 0;
      let tx = L && R ? 1 : L ? 2 : R ? 0 : dx + 1, ty = U && D ? 1 : U ? 2 : D ? 0 : dy + 1;
      if (inner && (dx > 0 ? R : L) && (dy > 0 ? D : U) && !same(at(i + dx, j + dy))) { tx = dx > 0 ? 10 : 9; ty = dy > 0 ? 3 : 2; }
      bit(k, tx * 16 + x, ty * 16 + y, 8, 8, i * TS + x, j * TS + y);
    }
  };
  const road = t => '=<>n'.includes(t);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const t = at(i, j), X = i * TS, Y = j * TS, r = hs(i, j, 1);
    if ('=<>'.includes(t)) auto('road_' + th, i, j, road, 1);
    else if (t === '~') auto('lake_' + th, i, j, q => q === '~', 1);
    else if (t === 'n') auto('cob_' + th, i, j, road);
    else if (t === '#') {  // 절벽: 윗면 + 아래 줄은 돌벽
      const ty = at(i, j + 1) !== '#' ? 2 : at(i, j - 1) !== '#' ? 0 : 1;
      for (const dx of [-1, 1]) bit('cliff_' + th, 16 + (at(i + dx, j) === '#' ? 1 : dx + 1) * 16 + (dx > 0 ? 8 : 0), ty * 16, 8, 16, X + (dx > 0 ? 8 : 0), Y);
    } else {
      bit('lawn_' + th, r < .48 ? 16 * (1 + (r * 8.3 | 0)) : 0, 0, 16, 16, X, Y);
      const F = FLOWER[th]; if (t === ',' && F.length && hs(i, j, 2) < .45) bit(F[hs(i, j, 4) * F.length | 0], 0, 0, 16, 16, X, Y);
    }
    if (at(i, j - 1) === '#' && t !== '#') { c.fillStyle = '#00000030'; c.fillRect(X, Y, 16, 4); }  // 절벽 그림자
  }
  return cv;
}
const PART = {snow:['#ffffff', '#ffffff', 1], lava:['#ffb040', '#ff6020', -1], swamp:['#b8e060', '#80a840', -.3], castle:['#c060ff', '#ff60a0', -1], lab:['#60ffd0', '#80c0ff', -.4], sky:['#ffffff', '#ffe8a0', .3], sea:['#a0f0ff', '#ffffff', -.6], star:['#fff0b0', '#c0a0ff', -.2], clock:['#ffd890', '#80f0d8', -.3], book:['#ffe0a0', '#ffffff', -.2]};  // 떠다니는 입자 (색2, 방향)
// links: 맵 가장자리 출입구 (왼쪽 끝이면 '<', 나머지는 '>'), gate = 그 보스를 잡아야 열림. spawn = 귀환 지점(거점)
const MAPS = {
  village:{name:'르네 마을', th:'field', m:town(VBIG, [12, 17, 5, 2]), big:VBIG, safe:1, spawn:[15, 13], links:[{x:31, y:11, to:'field', tx:1, ty:6}]},
  oasis:  {name:'오아시스 마을', th:'desert', m:town(OBIG, [11, 16, 6, 3]), big:OBIG, safe:1, spawn:[15, 13], ey:11, links:[]},
};
// ---------- 테마마다 다른 땅 ----------
// carve: 바탕(물·바위·숲)을 채워 놓고 방(nodes)과 길(edges)을 파냄. 방 = [x, y, 반지름], 길 = [방, 방]. 출입구는 가까운 방까지 길을 냄
// 네 구역으로 막힌 거리. J = 이어진 구역 짝. 막힌 곳은 같은 자리의 다른 시간으로 건너가야 함 (구역 가운데 = 문 자리 0·3·6·9)
const street = J => (a, b, c, d) => { const N = [], E = []; for (let k = 0; k < 4; k++) { const x = Math.round((k * .3 + .05) * (c - 2)) + 2, y = (b + d) / 2; N.push([x, b + 4, 3.4], [x, y, 4.6], [x, d - 4, 3.4]); E.push([k * 3, k * 3 + 1], [k * 3 + 1, k * 3 + 2]); } for (const [p, q] of J) E.push([p * 3 + 1, q * 3 + 1], [p * 3 + (p ? 0 : 2), q * 3 + (p ? 0 : 2)]); return [N, E]; };
const SHAPE = {  // 방 배치. (x0, y0, x1, y1) 안에서
  hub:   (a, b, c, d) => { const x = (a + c) / 2, y = (b + d) / 2; return [[[x, y, 6], [a + 3, b + 3, 3.5], [c - 3, b + 3, 3.5], [a + 3, d - 3, 3.5], [c - 3, d - 3, 3.5]], [[0, 1], [0, 2], [0, 3], [0, 4]]]; },
  ring:  (a, b, c, d) => { const n = 8, x = (a + c) / 2, y = (b + d) / 2, N = Array.from({length:n}, (_, i) => [x + Math.cos(i * .7854) * ((c - a) / 2 - 3), y + Math.sin(i * .7854) * ((d - b) / 2 - 3), i % 2 ? 2.8 : 3.8]); return [N, N.map((_, i) => [i, (i + 1) % n])]; },
  zig:   (a, b, c, d) => { const n = Math.round((d - b) / 8), N = []; for (let i = 0; i <= n; i++) { const y = d - 3 - i * (d - b - 6) / n, L = [[a + 3, y, 3.4], [(a + c) / 2, y, 2.6], [c - 3, y, 3.4]]; N.push(...i % 2 ? L.reverse() : L); } return [N, N.slice(1).map((_, i) => [i, i + 1])]; },  // 아래에서 위로 오르는 구불길
  fork:  (a, b, c, d) => { const y = (b + d) / 2, x = (a + c) / 2, q = (c - a) / 4; return [[[a + 3, y, 3.6], [x - q, b + 3.5, 3.6], [x + q, b + 3.5, 3.2], [x - q, d - 3.5, 3.2], [x + q, d - 3.5, 3.8], [c - 3, y, 3.6]], [[0, 1], [1, 2], [2, 5], [0, 3], [3, 4], [4, 5]]]; },
  grid:  (a, b, c, d, r) => { const nx = Math.max(2, Math.round((c - a) / 10)), ny = Math.max(2, Math.round((d - b) / 9)), N = [], E = [], seen = new Set([0]), id = (i, j) => j * nx + i; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) N.push([a + (i + .5) * (c - a) / nx, b + (j + .5) * (d - b) / ny, 3 + r() * .9]);
    const all = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (i + 1 < nx) all.push([id(i, j), id(i + 1, j), r()]); if (j + 1 < ny) all.push([id(i, j), id(i, j + 1), r()]); } all.sort((p, q) => p[2] - q[2]);
    while (seen.size < N.length) { const e = all.find(([p, q]) => seen.has(p) !== seen.has(q)); E.push(e); seen.add(e[0]); seen.add(e[1]); } return [N, [...E, ...all.filter(e => !E.includes(e)).slice(0, 2)]]; },  // 미로: 모든 방이 이어진 나무 + 지름길 둘
  isles: (a, b, c, d, r) => { const N = [], E = []; for (let k = 0; k < 400 && N.length < 9; k++) { const p = [a + 3 + r() * (c - a - 6), b + 3 + r() * (d - b - 6), 2.6 + r() * 1.6]; if (N.every(q => hyp(q[0] - p[0], q[1] - p[1]) > q[2] + p[2] + 1.5)) N.push(p); }
    const D = (i, j) => hyp(N[i][0] - N[j][0], N[i][1] - N[j][1]), seen = [0]; while (seen.length < N.length) { let m = [1e9]; for (const i of seen) N.forEach((_, j) => { if (!seen.includes(j) && D(i, j) < m[0]) m = [D(i, j), i, j]; }); E.push([m[1], m[2]]); seen.push(m[2]); }
    N.forEach((_, i) => { const j = N.map((_, j) => j).filter(j => j !== i && !E.some(([p, q]) => p === i && q === j || p === j && q === i)).sort((p, q) => D(i, p) - D(i, q))[0]; if (i % 3 === 0 && j != null) E.push([i, j]); }); return [N, E]; },
  spiral:(a, b, c, d) => { const x = (a + c) / 2, y = (b + d) / 2, N = [[a + 3, b + 3, 3], [c - 3, b + 3, 3], [c - 3, d - 3, 3], [a + 3, d - 3, 3], [a + 3, y + 1, 2.4], [x, y, 4.6]]; return [N, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]]; },  // 빙 돌아 한가운데로
  cross: (a, b, c, d) => { const x = (a + c) / 2, y = (b + d) / 2; return [[[x, y, 4.6], [a + 3, y, 3.4], [c - 3, y, 3.4], [x, b + 3, 3.4], [x, d - 3, 3.4]], [[0, 1], [0, 2], [0, 3], [0, 4]]]; },
  star:  (a, b, c, d) => { const x = (a + c) / 2, y = (b + d) / 2, N = Array.from({length:5}, (_, i) => [x + Math.sin(i * 1.2566) * ((c - a) / 2 - 3), y - Math.cos(i * 1.2566) * ((d - b) / 2 - 3), 3.4]); return [N, [[0, 2], [2, 4], [4, 1], [1, 3], [3, 0]]]; },  // 별자리
  comb:  (a, b, c, d) => { const y = (b + d) / 2, N = [], E = []; for (let i = 0; i < 4; i++) { const x = a + 4 + i * (c - a - 8) / 3; N.push([x, y, 2.6], [x, i % 2 ? b + 4 : d - 4, 3.6]); E.push([i * 2, i * 2 + 1]); if (i) E.push([i * 2 - 2, i * 2]); } return [N, E]; },  // 큰길 양쪽의 골목들
  dial:  (a, b, c, d) => { const x = (a + c) / 2, y = (b + d) / 2, N = [[x, y, 5.4]], E = []; for (let i = 0; i < 12; i++) { N.push([x + Math.sin(i * .5236) * ((c - a) / 2 - 3), y - Math.cos(i * .5236) * ((d - b) / 2 - 3), i % 3 ? 2.2 : 3.2]); E.push([i + 1, (i + 1) % 12 + 1]); if (i % 3 === 0) E.push([0, i + 1]); } return [N, E, 1]; },  // 시계판: 숫자 열둘과 바늘 네 개. 1 = 둥글게
  stacks:(a, b, c, d) => { const N = [[(a + c) / 2, (b + d) / 2, 6]], E = [[0, 5], [0, 6]]; for (let i = 0; i < 5; i++) { const x = a + 3.5 + i * (c - a - 7) / 4, k = i * 2 + 1; N.push([x, b + 3, 3], [x, d - 3, 3]); if (i !== 2) E.push([k, k + 1]); if (i) E.push([k - 2, k], [k - 1, k + 1]); } return [N, E]; },  // 책장 사이 통로 넷과 한가운데 열람석
  maze:  (a, b, c, d) => { const N = [], E = []; for (let k = 0; k < 9; k++) { const i = k % 3, j = k / 3 | 0; N.push([a + 4 + i * (c - a - 8) / 2, b + 4 + j * (d - b - 8) / 2, k === 4 ? 4.4 : 3.2]); if (i) E.push([k - 1, k]); if (j) E.push([k - 3, k]); } return [N, E]; },  // 어디서 봐도 똑같은 아홉 칸
  now:   street([[1, 2]]), past: street([[0, 1], [2, 3]]),
  dunes: (a, b, c, d, r) => { const N = []; for (let x = a + 5; x < c - 2; x += 8) N.push([x, b + 6 + r() * (d - b - 12), 6.2]); return [N, N.slice(1).map((_, i) => [i, i + 1])]; },
};
// 테마의 바탕: bg 막힌 곳, rect 네모난 방, tr 방 안의 나무, w 길 옆 여유, pave 돌로 포장한 길, lake 한가운데 빈 곳은 호수
const GROUND = {field:{bg:'T', tr:.05, w:1}, swamp:{bg:'~', tr:.08, w:0}, snow:{bg:'#', tr:.05, w:1}, desert:{bg:'#', tr:.05, w:1}, cave:{bg:'#', tr:.04, w:.5}, ruins:{bg:'#', rect:1, tr:.03, w:0}, lava:{bg:'~', tr:.04, w:0}, lab:{bg:'#', rect:1, tr:.05, w:0}, sky:{bg:'~', tr:.06, w:0}, sea:{bg:'~', tr:.08, w:1}, star:{bg:'~', tr:.05, w:0}, clock:{bg:'#', rect:1, tr:.05, w:0, pave:1}, book:{bg:'#', rect:1, tr:.06, w:0, pave:1}, castle:{bg:'#', rect:1, tr:.03, w:0}};
function carve({w, h, seed, shape, th, land, ports, camp}) {
  let s = seed; const r = () => (s = s * 16807 % 2147483647) / 2147483647, G = land || GROUND[th], m = Array.from({length:h}, (_, y) => Array.from({length:w}, (_, x) => x && y && x < w - 1 && y < h - 1 ? G.bg : 'T'));
  const ok = (x, y) => x > 0 && y > 0 && x < w - 1 && y < h - 1, put = (x, y, c) => { if (ok(x, y) && m[y][x] !== '=') m[y][x] = c; }, dirt = () => r() < .2 ? ',' : '.';
  r(); const [N0, E0, round] = SHAPE[shape](camp ? 13 : 1, 1, w - 2, h - 2, r), N = [...N0], E = [...E0], rect = G.rect && !round; for (const n of N) { n[0] = Math.round(n[0]); n[1] = Math.round(n[1]); }
  if (camp) { N.push([5, camp, 5.6]); const k = N.length - 1, j = nearN(N.slice(0, -1), 5, camp); E.push([k, j]); }
  for (const p of ports) { const j = nearN(N, p.x, p.y); N.push([clamp(p.x, 1, w - 2), clamp(p.y, 1, h - 2), 0]); E.push([N.length - 1, j]); }
  for (const [x, y, q] of N) for (let j = Math.floor(y - q); j <= y + q; j++) for (let i = Math.floor(x - q); i <= x + q; i++) if (rect || hyp(i - x, j - y) < q + (G.w && r() < .4 ? .8 : .1)) put(i, j, r() < G.tr && q > 3 && !(camp && hyp(i - 5, j - camp) < 8) ? 'T' : dirt());
  for (const [i, j] of E) {
    let [x, y] = N[i]; const [X, Y] = N[j], q = G.w; let side = r() < .5;
    for (let k = 0; k < 200; k++) {
      for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (ok(x + u, y + v)) m[y + v][x + u] = '=';
      if (q) for (let v = -1; v < 3; v++) for (let u = -1; u < 3; u++) if ((m[y + v] || '')[x + u] === G.bg && r() < q) put(x + u, y + v, dirt());
      if (x === X && y === Y) break;
      if (rect) { if (side ? x !== X : y === Y) x += Math.sign(X - x); else y += Math.sign(Y - y); } else { x += Math.sign(X - x); y += Math.sign(Y - y); }
    }
  }
  if (G.lake) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (m[y][x] === G.bg && hyp((x - w / 2) / w, (y - h / 2) / h) < G.lake) m[y][x] = '~';
  if (camp) for (let x = 4; x < 8; x++) m[camp - 5][x] = m[camp - 4][x] = 'h';
  for (const p of ports) m[p.y][p.x] = '=';
  return m.map(r => G.pave ? r.join('').replaceAll('=', 'n') : r.join(''));
}
const nearN = (N, x, y) => N.reduce((b, n, i) => hyp(n[0] - x, n[1] - y) < hyp(N[b][0] - x, N[b][1] - y) ? i : b, 0);
// 테마마다 맵 [모양, 너비, 높이, 몬스터 수, 레벨 차이, 그 맵만의 것(look = 빛과 나무)]. 첫 맵은 야영지, _s는 현상수배 소굴, _m → _b는 우두머리 길
// g = 지도 위의 자리 [칸, 줄, 너비, 높이] (_b는 _m의 오른쪽). e = 이어진 문 '맵:방향+자리(0~9)'. 문은 늘 마주 보게: 북쪽으로 나가면 다음 맵의 남쪽, 동쪽으로 나가면 서쪽 (test/tests.js가 확인)
// 세 번째 말: 보스 이름 = 그 보스를 잡아야 열리는 지름길, t = 시간의 문 (같은 자리의 다른 시간)
const LAY = {
  field: {g:{'':[0, 1], _1:[1, 1], _2:[2, 1], _3:[1, 2, 2], _s:[2, 0], _m:[3, 1]}, m:{_1:['ring', 38, 26, 13, 1], _2:['hub', 36, 28, 13, 3], _3:['fork', 40, 24, 11, 2]}, e:[':E _1:W', '_1:E _2:W', '_1:S _3:N1', '_2:S _3:N8', '_2:N _s:S', '_2:E _m:W']},  // 숲길 아래로 난 샛길이 두 숲을 이음
  swamp: {g:{'':[0, 0], _1:[1, 0], _3:[0, 1], _2:[1, 1], _s:[0, 2], _m:[2, 1]}, m:{'':['isles', 40, 26, 9, 0], _1:['isles', 38, 28, 13, 1], _3:['ring', 34, 28, 12, 2], _2:['isles', 38, 30, 13, 3]}, e:[':E2 _1:W', ':S7 _3:N', '_1:S _2:N', '_3:E _2:W', '_3:S _s:N', '_2:E _m:W']},  // 섬과 다리, 갈라졌다 만나는 두 길
  snow:  {g:{'':[1, 2, 2], _1:[1, 1], _3:[1, 0], _2:[2, 0], _s:[0, 1], _m:[3, 0]}, m:{'':['fork', 38, 24, 9, 0], _1:['zig', 26, 44, 14, 1], _3:['zig', 26, 42, 14, 2], _2:['ring', 34, 28, 12, 3]}, e:[':N3 _1:S', '_1:N _3:S', '_3:E _2:W', '_2:S :N8', '_1:W _s:E', '_2:E _m:W']},     // 위로 위로 오르는 산길, 정상에서 곧장 내려오는 지름길
  desert:{g:{'':[0, 1, 1, 2], _1:[0, 0], _2:[0, 3], _3:[1, 1], _s:[1, 3], _m:[1, 2]}, m:{'':['dunes', 42, 28, 10, 0], _1:['grid', 34, 28, 13, 1], _2:['grid', 36, 28, 13, 3], _3:['cross', 34, 28, 11, 2]}, e:[':N7 _1:S', ':S7 _2:N', ':E2 _3:W', '_2:E _s:W', ':E7 _m:W']},                   // 넓은 사막 하나에 무덤 입구 셋
  cave:  {g:{'':[0, 1], _1:[1, 1], _3:[2, 1], _2:[1, 0, 2], _s:[0, 0], _m:[3, 1]}, m:{'':['cross', 40, 26, 9, 0], _1:['grid', 38, 30, 14, 1], _2:['spiral', 38, 30, 13, 3], _3:['grid', 36, 32, 13, 2]}, e:[':E _1:W', '_1:N _2:S1', '_1:E _3:W', '_3:N _2:S8', '_2:W _s:E', '_3:E _m:W']},    // 서로 이어진 굴 미로
  ruins: {g:{'':[0, 2, 2], _1:[0, 1], _3:[1, 1], _2:[0, 0, 2], _s:[2, 0], _m:[2, 2]}, m:{'':['hub', 42, 28, 9, 0], _1:['grid', 36, 26, 13, 1], _2:['ring', 38, 30, 13, 3], _3:['grid', 32, 32, 12, 2]}, e:[':N2 _1:S', '_1:N _2:S1', '_2:S8 _3:N', '_3:S :N7', '_2:E _s:W', ':E _m:W']},        // 올라갔다 안뜰로 되돌아오는 회랑
  lava:  {g:{'':[1, 0, 2], _1:[1, 1], _3:[1, 2], _2:[2, 2], _s:[0, 2], _m:[3, 2]}, m:{'':['isles', 40, 26, 9, 0], _1:['zig', 30, 34, 13, 1], _3:['ring', 36, 28, 12, 2], _2:['isles', 38, 32, 14, 3]}, e:[':S3 _1:N', '_1:S _3:N', '_3:E _2:W', '_2:N :S8', '_3:W _s:E', '_2:E _m:W']},       // 아래로 내려가는 용암 다리, 바닥에서 올라오는 지름길
  lab:   {g:{'':[0, 1], _1:[1, 1], _4:[2, 1], _2:[1, 0, 2], _3:[1, 2, 2], _s:[0, 0], _m:[3, 1]}, m:{'':['fork', 40, 24, 9, 0], _1:['cross', 36, 30, 13, 1], _2:['grid', 40, 26, 13, 3], _3:['grid', 40, 26, 13, 2], _4:['ring', 30, 26, 10, 3]}, e:[':E _1:W', '_1:N _2:S1', '_1:S _3:N1', '_2:S8 _4:N', '_3:N8 _4:S', '_2:W _s:E', '_4:E _m:W']},  // 중앙 홀에서 위아래 연구동으로 갈라졌다 안쪽에서 만남
  sky:   {g:{'':[1, 1], _1:[1, 0], _3:[1, 2], _2:[2, 0, 1, 3], _s:[0, 2], _m:[3, 1]}, m:{'':['isles', 40, 28, 10, 0], _1:['star', 36, 30, 12, 1], _2:['isles', 36, 42, 15, 3], _3:['hub', 36, 28, 12, 2]}, e:[':N _1:S', ':E _2:W', ':S _3:N', '_1:E _2:W1', '_3:E _2:W8', '_3:W _s:E', '_2:E _m:W']},  // 떠 있는 섬들: 세 길이 모두 큰 섬으로
  sea:   {g:{'':[0, 0], _1:[1, 0], _3:[1, 1], _2:[0, 2, 2], _s:[2, 1], _m:[2, 2]}, m:{'':['ring', 42, 26, 10, 0], _1:['spiral', 36, 32, 13, 1], _3:['zig', 30, 38, 13, 2], _2:['spiral', 38, 34, 13, 3]}, e:[':E _1:W', '_1:S _3:N', '_3:S _2:N8', '_2:N1 :S', '_3:E _s:W', '_2:E _m:W']},        // 소용돌이를 따라 가라앉는 길
  star:  {g:{'':[0, 2], _1:[0, 1], _2:[1, 1, 2], _4:[1, 2], _3:[2, 2], _s:[1, 0], _m:[3, 2]}, m:{'':['star', 42, 28, 10, 0], _1:['star', 34, 30, 12, 1], _2:['ring', 38, 30, 13, 2], _3:['hub', 34, 30, 13, 3], _4:['star', 34, 30, 12, 2]}, e:[':N _1:S', '_1:E _2:W', '_2:S1 _4:N', '_2:S8 _3:N', ':E _4:W', '_4:E _3:W', '_2:N2 _s:S', '_3:E _m:W']},  // 다섯 별이 이어진 별자리
  clock: {g:{'':[0, 1, 1, 2], _1:[1, 1], _3:[1, 0], _2:[2, 1, 1, 2], _s:[2, 0], _m:[3, 1]}, m:{'':['comb', 44, 26, 10, 0], _1:['now', 50, 30, 14, 1], _3:['past', 50, 30, 14, 2, {look:{fog:'#f0d29c', sun:['#ffdca0', 3.1], sky:['#ffe4c0', 1.35], gnd:'#9a7040', flower:1, beam:1, cloud:.2, mote:['#ffe9a0', '#ffb860', 14, -6, 2.2], trees:[['t_gild', 7], ['t_lampp', 2], ['t_clockp', 1]]}}], _2:['dial', 42, 36, 14, 3]},
    e:[':E2 _1:W', '_1:N0 _3:N0 t', '_3:S3 _1:S3 t', '_1:N6 _3:N6 t', '_3:S9 _1:S9 t', '_1:E _2:W2', '_2:N _s:S', ':E8 _2:W8 n3', '_2:E _m:W']},  // 같은 거리의 오늘과 어제. 막힌 곳은 시간의 문으로 건너감
  book:  {g:{'':[0, 1], _1:[1, 1], _3:[1, 0], _4:[1, 2], _2:[2, 1], _s:[2, 2], _m:[3, 1]}, m:{'':['fork', 42, 26, 10, 0], _1:['stacks', 48, 32, 14, 1], _2:['maze', 38, 32, 11, 3, {loop:'NESE'}],
    _3:['ring', 44, 34, 14, 2, {land:{bg:'T', tr:.05, w:1, lake:.27}, part:['#f06030', '#f0b040', .4], look:{tile:'leaf', wild:.24, stone:['#8a5a44', '#b07c58', '#dcae7c'], fog:'#f6dcae', sun:['#fff0d0', 3], sky:['#ffe8d0', 1.15], gnd:'#a8703c', small:'t_bush', bush:['#a82c1c', '#d85028', '#f4943c'], gr:.7, flower:1, hot:0, beam:1, cloud:.3, roof:0, shelf:0, hc:24, top:0, out:0, mote:['#f0582c', '#f8b040', 14, -9, 2.8], trees:[['t_maple', 6], ['t_maple2', 2], ['t_gild', 2]]}}],
    _4:['isles', 44, 34, 14, 2, {land:{bg:'~', tr:.08, w:.5}, part:['#ffe080', '#a0b0ff', -.2], look:{tile:'ink', stone:['#3a4070', '#6870a0', '#a8b0d8'], fog:'#0c1030', torch:'#ffd090', sun:['#98a4ff', .85], sky:['#8c98f0', 1.1], gnd:'#20264c', small:'t_reed', gr:0, hot:1, beam:0, cloud:0, roof:0, shelf:0, hc:24, top:0, out:0, mote:['#ffe080', '#90a0ff', 2, 5, 2.2], trees:[['t_bamboo', 6], ['t_lantern', 2]]}}]},
    e:[':E _1:W', '_1:N2 _3:S', '_1:S7 _4:N', '_1:E _2:W', '_2:N _2:S', '_4:E _s:W', '_2:E _m:W']},  // 열람실의 책을 펼치면 책 속 세상(_3 단풍, _4 먹빛 밤). _2의 북쪽·남쪽 문은 어디로도 안 가는 별의 문: loop 순서대로 건드리면 동쪽 문이 열림 (story.js loopGo)
};
for (const k in LAY) { const g = LAY[k].g; g._b = [g._m[0] + 1, g._m[1]]; }
const arena = (id, name, seed, w, h, r, boss, floor) => {
  const m = genMap({seed, w, h, tr:.12, groves:4, path:[[1, h >> 1], [w - 1, h >> 1]], arena:[w >> 1, h >> 1, r], floor, wide:1}).map(l => [...l]), G = GROUND[id];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (G.bg !== 'T' && hyp(x - (w >> 1), (y - (h >> 1)) * (G.rect ? 1 : 1.05)) > r + 1.6 && Math.abs(y - (h >> 1) - .5) > 2) m[y][x] = G.bg;  // 방 둘레도 테마대로 (숲·물·바위)
  return {name, th:id, dark:id === 'cave', part:PART[id], boss:{k:boss, x:w >> 1, y:h >> 1}, links:[], ey:h >> 1, m:m.map(l => l.join(''))};
};
const buildTheme = (t, i) => {
  const {m:M, e} = LAY[t.id], l = t.L[0], up = d => l + Math.round(d * (t.L[1] - l) / 5), [a, b, c = a] = t.mob, th = t.id, name = {'':t.name + ' 입구', _1:t.sub[0], _2:t.sub[1], _s:t.sub[2], ...t.more}, size = {'':[36, 20], _s:[30, 20], _m:[30, 22], _b:[38, 28]}, P0 = {}; let den;
  for (const k in M) size[k] = M[k].slice(1, 3);
  const doors = e.map(s => s.split(' ').map((p, i) => { if (i > 1) return p; const [k, d] = p.split(':'), [w, h] = size[k], q = (+(d[1] ?? 4.5) + .5) / 10; if (k === '_m') return {k, x:0, y:h >> 1, tx:1, ty:h >> 1}; if (k === '_s') { const o = {N:[15, 0, 15, 1], S:[15, 19, 15, 18], W:[0, 9, 1, 9], E:[29, 9, 28, 9]}[d]; den = o.slice(0, 2); return {k, x:o[0], y:o[1], tx:o[2], ty:o[3]}; } if (!M[k]) return {k, x:w - 1, y:12, tx:w - 2, ty:12};
    const x = Math.round(q * (w - 4)) + 2, y = Math.round(q * (h - 4)) + 2, o = {k, ...{W:{x:0, y, tx:1, ty:y}, E:{x:w - 1, y, tx:w - 2, ty:y}, N:{x, y:0, tx:x, ty:1}, S:{x, y:h - 1, tx:x, ty:h - 2}}[d[0]]}; (P0[k] ||= []).push(o); return o; }));
  const add = (k, m, mob, L, n, o) => { MAPS[th + k] = {name:name[k], th, dark:th === 'cave', part:PART[th], mobs:{a:mob, L, n}, links:[], m, tier:i, hard:i > 8 ? undefined : i, ...o}; };
  const camp = y => ({ey:y, spawn:[3, y], big:[[th === 'desert' ? 'h_e' : 'h_a', 4, y - 4, 4, 2]]});
  if (!M['']) add('', genMap({seed:1000 + i * 777 + 9 * 13 + 36, w:36, h:20, tr:.05, fl:.14, groves:5, lakes:2, wide:1, path:[[1, 6], [22, 6], [22, 12], [35, 12]], camp:6}), [a], [l, l + 1], 9, camp(6));  // 첫 숲 입구는 탁 트인 풀밭
  for (const k in M) { const [shape, w, h, n, d, own] = M[k], y = h >> 1, first = k === ''; add(k, carve({w, h, shape, th, land:own?.land, seed:4000 + i * 911 + k.charCodeAt(1) * 37 || 77 + i * 911, ports:[...P0[k] || [], ...first ? [{x:0, y}] : []], camp:first ? y : 0}), first ? [a] : d > 2 ? [b, c] : d > 1 ? [...new Set([a, b, c])] : [a, b], [up(d), up(Math.min(5, d + 2))], n, {...first ? camp(y) : {ey:y}, ...own}); }
  add('_s', genMap({seed:1000 + i * 777 + 15 * 13 + 30, w:30, h:20, tr:.05, fl:.14, groves:5, lakes:2, wide:1, path:[den, [15, 9]], arena:[15, 9, 6]}), [t.mob.at(-1)], [up(4), up(5)], 15, {});
  MAPS[th + '_m'] = {...arena(th, t.mn, 50 + i * 31, 30, 22, 8, t.mid), tier:i, hard:i > 8 ? undefined : i};
  MAPS[th + '_b'] = {...arena(th, t.bn, 90 + i * 37, 38, 28, 11, t.boss, 'n'), tier:i, hard:i > 8 ? undefined : i};
  for (const [p, q, o] of doors) { const tm = o === 't', gate = tm ? undefined : o; MAPS[th + p.k].links.push({x:p.x, y:p.y, to:th + q.k, tx:q.tx, ty:q.ty, gate, tm}); MAPS[th + q.k].links.push({x:q.x, y:q.y, to:th + p.k, tx:p.tx, ty:p.ty, gate, tm}); }
};
THEMES.forEach(buildTheme);
MAPS.castle = arena('castle', '마왕성', 4444, 46, 34, 14, 'demon', 'n'); MAPS.castle.tier = 7;
const join = (a, ya, b, yb, gate) => {
  MAPS[a].links.push({x:MAPS[a].m[0].length - 1, y:ya, to:b, tx:1, ty:yb, gate});
  MAPS[b].links.push({x:0, y:yb, to:a, tx:MAPS[a].m[0].length - 2, ty:ya});
};
MAPS.field.links.unshift({x:0, y:MAPS.field.ey, to:'village', tx:30, ty:11});
const linkTheme = (t, nx) => { join(t.id + '_m', MAPS[t.id + '_m'].ey, t.id + '_b', MAPS[t.id + '_b'].ey, t.mid); join(t.id + '_b', MAPS[t.id + '_b'].ey, nx, MAPS[nx].ey, t.boss); };  // 중간보스맵 → 보스맵 → 다음 테마
THEMES.forEach((t, i) => linkTheme(t, i === THEMES.length - 1 ? 'castle' : i === 2 ? 'oasis' : THEMES[i + 1].id));
join('oasis', 11, 'desert', MAPS.desert.ey);
const sealMap = o => {  // 출구 표시를 찍고 크기를 적음
  if (tileOf(o) === 'book') o.m = o.m.map(r => r.replaceAll('=', 'n'));  // 서고 안의 길은 모두 카펫
  for (const l of o.links) o.m[l.y] = o.m[l.y].slice(0, l.x) + (l.x ? '>' : '<') + o.m[l.y].slice(l.x + 1);
  o.w = o.m[0].length; o.h = o.m.length;
};
for (const k in MAPS) sealMap(MAPS[k]);
const mapImg = o => o.img || (o.img = renderMap(o.m, tileOf(o)));  // 맵이 많아 처음 들어갈 때만 그림
