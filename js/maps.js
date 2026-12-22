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
};
const FLOWER = {field:['fl0', 'fl1', 'fl3', 'bush', 'bush'], swamp:['bush'], snow:['ball', 'wisp', 'wisp'], desert:['stone'], cave:['shard'], ruins:['fl3', 'bush'], lava:[], lab:[], castle:['shard'], sky:['fl0', 'fl3', 'bush'], sea:['stone'], star:['shard']};
const treeAt = (m, i, j) => { const L = TREES[m.th]; let r = hs(i, j, 3) * L.reduce((a, t) => a + t[1], 0); return (L.find(t => (r -= t[1]) < 0) || L[0])[0]; };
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
const PART = {snow:['#ffffff', '#ffffff', 1], lava:['#ffb040', '#ff6020', -1], swamp:['#b8e060', '#80a840', -.3], castle:['#c060ff', '#ff60a0', -1], lab:['#60ffd0', '#80c0ff', -.4], sky:['#ffffff', '#ffe8a0', .3], sea:['#a0f0ff', '#ffffff', -.6], star:['#fff0b0', '#c0a0ff', -.2]};  // 떠다니는 입자 (색2, 방향)
// links: 맵 가장자리 출입구 (왼쪽 끝이면 '<', 나머지는 '>'), gate = 그 보스를 잡아야 열림. spawn = 귀환 지점(거점)
const MAPS = {
  village:{name:'르네 마을', th:'field', m:town(VBIG, [12, 17, 5, 2]), big:VBIG, safe:1, spawn:[15, 13], links:[{x:31, y:11, to:'field', tx:1, ty:6}]},
  oasis:  {name:'오아시스 마을', th:'desert', m:town(OBIG, [11, 16, 6, 3]), big:OBIG, safe:1, spawn:[15, 13], ey:11, links:[]},
};
const arena = (id, name, seed, w, h, r, boss, floor) => ({name, th:id, dark:id === 'cave', part:PART[id], boss:{k:boss, x:w >> 1, y:h >> 1}, links:[], ey:h >> 1,
  m:genMap({seed, w, h, tr:.12, groves:4, path:[[1, h >> 1], [w - 1, h >> 1]], arena:[w >> 1, h >> 1, r], floor, wide:1})});
// 테마마다 작은 사냥터 4개: 입구(야영지) → 굽은 길 → 갈림길 → 중간보스, 갈림길 위쪽 샛길은 몬스터가 몰린 막다른 사냥터
const HUNT = (t, i, k, name, mob, L, n, o) => {
  const flip = i & 1 && k !== '_s', fy = y => flip ? o.h - 2 - y : y, path = o.path.map(([x, y]) => [x, y && fy(y)]);
  const walls = (o.walls || []).map(([y, ...r]) => [flip ? o.h - 2 - y : y, ...r]), th = t.id;
  MAPS[t.id + k] = {name, th, dark:th === 'cave', part:PART[th], mobs:{a:mob, L, n}, links:[], ey:path[0][1], ex:path.at(-1)[1], ...(k ? {} : {spawn:[3, path[0][1]], big:[[th === 'desert' ? 'h_e' : 'h_a', 4, path[0][1] - 4, 4, 2]]}),
    m:genMap({seed:1000 + i * 777 + n * 13 + o.w, tr:.05, fl:.14, groves:5, lakes:th === 'desert' ? 1 : 2, wide:1, ...o, path, walls, camp:k ? 0 : path[0][1]})};
};
const buildTheme = (t, i) => {
  const [a, b, c = a] = t.mob, l = t.L[0], z = t.mob.at(-1);
  HUNT(t, i, '', t.name + ' 입구', [a], [l, l + 1], 9, {w:36, h:20, path:[[1, 6], [22, 6], [22, 12], [35, 12]]});
  HUNT(t, i, '_1', t.sub[0], [a, b], [l + 1, l + 3], 13, {w:36, h:22, path:[[1, 5], [25, 5], [25, 10], [10, 10], [10, 16], [35, 16]], walls:[[7, 1, 34, 22, 29], [12, 1, 34, 7, 14]]});
  HUNT(t, i, '_2', t.sub[1], [b, c], [l + 3, l + 5], 13, {w:36, h:22, path:[[1, 14], [18, 14], [18, 0], [18, 14], [27, 14], [27, 10], [35, 10]]});
  HUNT(t, i, '_s', t.sub[2], [z], [l + 4, l + 5], 15, {w:30, h:20, path:[[15, 19], [15, 10]], arena:[15, 9, 6]});
  MAPS[t.id + '_m'] = arena(t.id, t.mn, 50 + i * 31, 30, 22, 8, t.mid);
  MAPS[t.id + '_b'] = arena(t.id, t.bn, 90 + i * 37, 38, 28, 11, t.boss, 'n');
  for (const k of ['', '_1', '_2', '_s', '_m', '_b']) MAPS[t.id + k].tier = i;
};
THEMES.forEach(buildTheme);
MAPS.castle = arena('castle', '마왕성', 4444, 46, 34, 14, 'demon', 'n'); MAPS.castle.tier = MAPS.castle.need = 7;
THEMES.forEach((t, i) => { for (const k of ['', '_1', '_2', '_s', '_m', '_b']) Object.assign(MAPS[t.id + k], {need:i - 1, hard:i}); });  // need: 권장 세트(바로 앞 테마), hard: 졸개가 세지는 정도
// 사냥터들 → 중간보스맵 → 보스맵 → 다음 테마 ... → 마왕성. 사막 앞에는 오아시스 마을이 끼어 있음
const join = (a, ya, b, yb, gate) => {
  MAPS[a].links.push({x:MAPS[a].m[0].length - 1, y:ya, to:b, tx:1, ty:yb, gate});
  MAPS[b].links.push({x:0, y:yb, to:a, tx:MAPS[a].m[0].length - 2, ty:ya});
};
MAPS.field.links.push({x:0, y:MAPS.field.ey, to:'village', tx:30, ty:11});
const linkTheme = (t, nx) => {
  const M = k => MAPS[t.id + k], line = ['', '_1', '_2', '_m'];
  for (let k = 0; k < 3; k++) join(t.id + line[k], M(line[k]).ex, t.id + line[k + 1], M(line[k + 1]).ey);
  M('_2').links.push({x:18, y:0, to:t.id + '_s', tx:15, ty:18}); M('_s').links.push({x:15, y:19, to:t.id + '_2', tx:18, ty:1});  // 샛길
  join(t.id + '_m', M('_m').ey, t.id + '_b', M('_b').ey, t.mid);
  join(t.id + '_b', M('_b').ey, nx, MAPS[nx].ey, t.boss);
};
THEMES.forEach((t, i) => linkTheme(t, i === THEMES.length - 1 ? 'castle' : i === 2 ? 'oasis' : THEMES[i + 1].id));
join('oasis', 11, 'desert', MAPS.desert.ey);
MAPS.castle.links.push({x:MAPS.castle.m[0].length - 1, y:MAPS.castle.ey, to:'village', tx:15, ty:13, gate:'demon'});  // 마왕을 잡으면 열리는 귀환 문
const sealMap = o => {  // 출구 표시를 찍고 크기를 적음
  for (const l of o.links) o.m[l.y] = o.m[l.y].slice(0, l.x) + (l.x ? '>' : '<') + o.m[l.y].slice(l.x + 1);
  o.w = o.m[0].length; o.h = o.m.length;
};
for (const k in MAPS) sealMap(MAPS[k]);
const mapImg = o => o.img || (o.img = renderMap(o.m, o.th));  // 맵이 많아 처음 들어갈 때만 그림
