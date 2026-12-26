'use strict';
// ---------- 진짜 3D 캐릭터: 뼈대가 든 모델(js/m3/*.js, tools/models.js가 만듦)을 필요할 때만 불러와 움직임 ----------
// 아직 못 불러온 동안이나 3D를 못 쓰는 기기에서는 예전 도트 그림이 그대로 나옴
const MD3 = new Map(), RIG3 = {M:'rigM', L:'rigL'};
function need3(n) {  // 다 불러왔으면 모델, 아니면 null
  const m = MD3.get(n); if (m) return m.ok ? m : null;
  MD3.set(n, {}); const s = document.createElement('script'); s.src = `js/m3/${n}.js`; s.onerror = () => setTimeout(() => MD3.delete(n), 5000); document.head.appendChild(s); return null;
}
const bn3 = n => n.replace(/\W/g, '_'), LOW3 = /^(root|hips|upperleg|lowerleg|foot|toes)/;
function clips3(h, b, at, B) {  // [길이, 장수, 트랙] → {이름: {L: 하체, U: 상체}}
  const C = {}; for (const [k, [d, n, T]] of Object.entries(h.C)) {
    const L = [], U = [], ts = Float32Array.from({length:n}, (_, i) => i / (n - 1) * d);
    for (const [j, kind, cnt, mul] of T) { const w = kind === 1 ? 4 : 3, v = new Float32Array(new Int16Array(b, at, cnt * w)); at += cnt * w * 2; for (let i = 0; i < v.length; i++) v[i] *= mul / 32767; const nm = bn3(B[j]); (LOW3.test(nm) ? L : U).push(new THREE[kind === 1 ? 'QuaternionKeyframeTrack' : 'VectorKeyframeTrack'](nm + ['.position', '.quaternion', '.scale'][kind], cnt > 1 ? ts : [0], v)); }
    C[k] = {d, L:new THREE.AnimationClip(k + 'L', d, L), U:new THREE.AnimationClip(k + 'U', d, U)};
  }
  return C;
}
function M3(name, h, b64, png) {
  const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  const m = {name, h, tex:new Map(), geo:new Map()}, b = u.buffer; MD3.set(name, m);
  if (h.names) { m.C = clips3(h, b, 0, h.names); m.ok = 1; return; }
  const n = h.n, lerp = (a, w, l, r) => Float32Array.from(a, (v, i) => l[i % w] + v / 65535 * (r[i % w] - l[i % w])); let o = 0; const cut = (T, c) => { const a = new T(b.slice(o, o + c * T.BYTES_PER_ELEMENT)); o += c * T.BYTES_PER_ELEMENT; return a; };
  const A = (a, w, q) => new THREE.BufferAttribute(a, w, q); m.A = {position:A(lerp(cut(Uint16Array, n * 3), 3, h.lo, h.hi), 3), uv:A(lerp(cut(Uint16Array, n * 2), 2, h.u0, h.u1), 2)}; m.ix = cut(Uint16Array, h.ni); m.A.normal = A(Float32Array.from(cut(Int8Array, n * 3), v => v / 127), 3);
  if (h.B.length) { m.A.skinIndex = A(cut(Uint8Array, n * 4), 4); m.A.skinWeight = A(cut(Uint8Array, n * 4), 4, true); m.C = clips3(h, b.slice(o), 0, h.B.map(q => q[0])); }
  const col = h.parts.some(p => p[3]); if (col) { const c = new Float32Array(n * 3).fill(1); for (const [, s0, k, q] of h.parts) if (q) for (let i = s0; i < s0 + k; i++) c.set(q, m.ix[i] * 3); m.A.color = A(c, 3); }
  if (!png) { m.ok = 1; return; } const im = new Image(); im.onload = () => { m.im = im; m.ok = 1; }; im.src = png;
}
// 색 바꾸기: [색상 돌림(도), 채도 배, 밝기 배, 이 색상부터, 까지, 이보다 어두운 색만] 또는 [물들일 색, 밝기 배] (캔버스 filter는 사파리에서 안 돼 직접 계산)
const HSL3 = {}, hue3 = (C, h) => { C.getHSL(HSL3); if (h.length === 2) { const v = clamp(HSL3.l * h[1], 0, 1); C.set(h[0]).convertLinearToSRGB(); return C.multiplyScalar(v); } const d = HSL3.h * 360; if (h[3] != null && (d < h[3] || d > h[4] || HSL3.s < .08) || HSL3.l > (h[5] ?? 1)) return C; return C.setHSL((HSL3.h + h[0] / 360 + 1) % 1, clamp(HSL3.s * h[1], 0, 1), clamp(HSL3.l * h[2], 0, 1)); };
function tex3d(m, hue) {
  const k = String(hue || ''); if (m.tex.has(k)) return m.tex.get(k); const N = m.im.width, c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d', {willReadFrequently:true}); q.drawImage(m.im, 0, 0, N, N);
  if (hue) { const I = q.getImageData(0, 0, N, N), d = I.data, C = new THREE.Color(); for (let i = 0; i < d.length; i += 4) { C.r = d[i] / 255; C.g = d[i + 1] / 255; C.b = d[i + 2] / 255; hue3(C, hue); d[i] = C.r * 255; d[i + 1] = C.g * 255; d[i + 2] = C.b * 255; } q.putImageData(I, 0, 0); }
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; m.tex.set(k, t); return t;
}
function geo3d(m, only, hue) {  // only: 쓸 부품 이름
  const k = String(only || '') + (m.A.color ? hue || '' : ''); if (m.geo.has(k)) return m.geo.get(k); const g3 = new THREE.BufferGeometry(); for (const a in m.A) g3.setAttribute(a, m.A[a]);
  if (hue && m.A.color) { const c = m.A.color.array.slice(), C = new THREE.Color(); for (let i = 0; i < c.length; i += 3) { C.setRGB(c[i], c[i + 1], c[i + 2]).convertLinearToSRGB(); hue3(C, hue).convertSRGBToLinear(); c.set([C.r, C.g, C.b], i); } g3.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  const P0 = m.h.parts.filter(p => !only || only.test(p[0])), ix = new Uint16Array(P0.reduce((a, p) => a + p[2], 0)); let o = 0; for (const p of P0) { ix.set(m.ix.subarray(p[1], p[1] + p[2]), o); o += p[2]; }
  g3.setIndex(new THREE.BufferAttribute(ix, 1)); m.geo.set(k, g3); return g3;
}
const mat3d = (m, hue) => { const map = m.im ? tex3d(m, hue) : null; return new THREE.MeshLambertMaterial({map, vertexColors:!!m.A.color, side:THREE.DoubleSide, emissive:map ? '#ffffff' : '#000000', emissiveMap:map, emissiveIntensity:.16}); };

// ---------- 배역 ----------
// p: 부품 [모델, 쓸 부품, 색], r·l: 오른손·왼손 물건 [모델, 크기, 색], h: 키(게임 좌표), own: 자기 동작을 가진 모델, atk: 공격 동작들, glow: 스스로 빛남, al: 비침, fly: 떠다님, add: 덧붙이는 것(puppet의 ADD3)
const BD3 = /_(Arm|Body|Chest|Leg)/, BC3 = /_(Arm|Body|Leg|Cape)/, HD3 = /_Head/, GRN = h => [h, 1, .8, 90, 175], RED = (h, s = 1, l = 1) => [h, s, l, 330, 360];
const COAT = (h, s = 1, l = 1) => ['vamp', BD3, [h, s, l, 300, 360]], DARK3 = (h, s, l) => ['driver', BD3, [h, s, l, 5, 45, .62]];
const HERO3D = {
  warrior:[[['wman', HD3], ['knight', BC3]], [['rogue', HD3], ['knight', BC3]]],
  warriora:[[['wman', HD3], ['barb', /_(Arm|Body|Leg|BearHat)/]], [['rogue', HD3], ['barb', /BearHat/], ['rogue', BC3, GRN(-125)]]],
  warriorb:[[['palh']], [['elf', HD3], ['pal', BC3]]],
  ninja:[[['ninja']], [['mage', HD3], ['ninja', BD3]]],
  ninjaa:[[['hood', null, GRN(130)]], [['rogue', null, GRN(130)]]],
  ninjab:[[['ninja', null, [205, 1, 1.1, 340, 360]]], [['mage', HD3], ['ninja', BD3, [205, 1, 1.1, 340, 360]]]],
  mage:[[['ranger', HD3], ['mage', /_(Arm|Body|Leg|Cape|Hat)/]], [['mage']]],
  magea:[[['ranger', HD3], ['mage', /_(Arm|Body|Leg|Cape|Hat)/, [115, 1.5, 1, 200, 340]]], [['mage', /_(Arm|Body|Leg|Cape|Hat|Head)/, [115, 1.5, 1, 200, 340]]]],
  mageb:[[['ranger', HD3], ['mage', /_(Arm|Body|Leg|Cape|Hat)/, [-50, 1.3, 1.45, 200, 340]]], [['mage', null, [-50, 1.3, 1.45, 200, 340]]]],
  ranger:[[['ranger']], [['rogue']]],
  rangera:[[['ranger', null, [150, 1, .8, 180, 230]]], [['rogue', null, GRN(75)]]],
  rangerb:[[['druid']], [['elf', /_(Head|Hat)/], ['rogue', BC3]]],
  euler:[[['driver', HD3], COAT(180, .8)], [['witch', /_(Head|Glasses)/], COAT(180, .8)]],
  eulera:[[['driver', HD3], COAT(225)], [['witch', /_(Head|Glasses)/], COAT(225)]],
  eulerb:[[['driver', HD3], COAT(285)], [['witch', /_(Head|Glasses)/], COAT(285)]],
  einstein:[[['ranger', HD3, [0, .08, 2.1, 0, 40, .48]], COAT(35, .6, 1.1)], [['necro', HD3], COAT(35, .6, 1.1)]],
  einsteina:[[['ranger', HD3, [0, .08, 2.1, 0, 40, .48]], COAT(45, 1, 1.7)], [['necro', HD3], COAT(45, 1, 1.7)]],
  einsteinb:[[['ranger', HD3, [0, .08, 2.1, 0, 40, .48]], COAT(150, .9, 1.1)], [['necro', HD3], COAT(150, .9, 1.1)]],
  engineer:[[['engi']], [['witch', HD3], ['engi', /_(Arm|Body|Leg|Backpack|Goggles)/]]],
  engineera:[[['engi', /_(Arm|Body|Leg|Backpack|Goggles|Head)/, [-25, 1.3, .8, 20, 60, .5]], ['knight', /Cape/]], [['witch', HD3], ['engi', /_(Arm|Body|Leg|Goggles)/, [-25, 1.3, .8, 20, 60, .5]], ['knight', /Cape/]]],
  engineerb:[[['engi', /_(Head|Goggles)/], ['bot1', BD3, [-40, 1.2, 1, 20, 60]]], [['witch', HD3], ['engi', /Goggles/], ['bot1', BD3, [-40, 1.2, 1, 20, 60]]]],
  chemist:[[['driver', /_(Head|Sunglasses)/], ['hiker', /_(Arm|Body|Leg|Backpack)/]], [['witch', /_(Head|Glasses)/], ['hiker', /_(Arm|Body|Leg|Backpack)/]]],
  chemista:[[['driver', /_(Head|Sunglasses)/], ['hiker', /_(Arm|Body|Leg|Backpack)/, [-32, 1, .9, 35, 60]]], [['witch', /_(Head|Glasses)/], ['hiker', /_(Arm|Body|Leg|Backpack)/, [-32, 1, .9, 35, 60]]]],
  chemistb:[[['driver', /_(Head|Sunglasses)/], ['witch', /Hat/, [95, 1, .8, 15, 60]], ['hiker', /_(Arm|Body|Leg|Backpack)/, [95, 1, .8, 35, 60]]], [['witch', /_(Head|Glasses)/], ['witch', /Hat/, [95, 1, .8, 15, 60]], ['hiker', /_(Arm|Body|Leg|Backpack)/, [95, 1, .8, 35, 60]]]],
  sunspot:[[['vamp', HD3], DARK3(0, .25, .4)], [['mage', HD3], DARK3(0, .25, .4)]],
  sunspota:[[['vamp', HD3], DARK3(-8, 1.3, .75), ['knight', /Cape/]], [['mage', HD3], DARK3(-8, 1.3, .75), ['knight', /Cape/]]],
  sunspotb:[[['vamp', HD3], DARK3(250, .8, .6), ['mage', /Cape/, [-30, 1, .8]]], [['mage', HD3], DARK3(250, .8, .6), ['mage', /Cape/, [-30, 1, .8]]]],
  folk:[[['hiker']], [['elf', /_(Head|Arm|Body|Leg)/]]], healer:[[['pal']], [['witch']]],
};
const ICE3 = [0, .9, 1], big3 = (o, h) => ({...o, h});
const MOB3 = {
  slime:{p:[['orc']], h:30, r:['w_axe', 1], atk:['heavy', 'chop', 'wide']}, mush:{p:[['druid', null, [75, .8, .6, 0, 45]]], h:27, atk:['punch', 'kick'], move:'shamble'},
  wolf:{p:[['wolf']], own:1, h:21}, swolf:{p:[['wolf', null, [0, .5, 1.7]]], own:1, h:22}, bat:{p:[['bat', null, [0, 1.4, 1.5]]], own:1, h:20, fly:10}, firebat:{p:[['bat', null, ['#ff6028', 2.6]]], own:1, h:21, fly:10, glow:'#ff5010'},
  pmush:{p:[['smini', null, [-60, 2.2, .7, 150, 260]]], h:26, atk:['punch', 'chop'], move:'shamble'}, spider:{p:[['spider', null, ['#9a78c0', 2.4]]], own:1, h:17}, ice:{p:[['tief', null, [205, .9, 1.25]]], h:27, atk:['punch', 'slash'], glow:'#1840a0'},
  scorp:{p:[['spider', null, ['#e8a050', 3.4]]], own:1, h:15, add:'sting'}, sslime:{p:[['wolf', null, ['#f0a848', 1.7]]], own:1, h:24, add:'manti'}, mummy:{p:[['wwolf', HD3, [0, .5, .35]], ['pal', BC3]], h:29, r:['w_scythe', 1], atk:['heavy', 'wide']},
  cslime:{p:[['orc', null, [150, .8, .8]]], h:34, r:['w_saxe', 1.2], atk:['heavy', 'kick', 'wide']}, skel:{p:[['swar']], h:27, r:['w_blade', 1], l:['w_shield', 1], atk:['slash', 'chop']},
  knight:{p:[['bknight']], rig:'L', h:32, r:['w_bsword', 1], atk:['heavy', 'slash']}, dknight:{p:[['bknight', null, [150, 1.5, .75]]], rig:'L', h:34, r:['w_bsword', 1, [150, 1.2, .9]], atk:['heavy', 'slam']}, eye:{p:[['wyvern', null, [200, .25, 2.2]]], own:1, h:26, fly:9},
  magma:{p:[['frost', null, [172, 1.8, .5]]], rig:'L', h:34, atk:['smash', 'punch'], glow:'#5c1400'}, golem:{p:[['sgolem', null, [150, 1.9, .62]]], rig:'L', h:38, r:['w_gaxe', 1], atk:['heavy', 'slam'], glow:'#380800'},
  bot:{p:[['bot2']], h:27, atk:['punch', 'shoot']}, exp:{p:[['mutant', null, [55, .7, .9]]], own:1, h:31}, goo:{fn:'slime', c:'#48e078', h:20}, nebula:{fn:'slime', c:'#8a70ff', h:23, star:1}, jelly:{fn:'jelly', c:'#40d8e0', h:28, fly:8}, wstar:{fn:'star', c:'#ff60d8', h:22, fly:12},
  griff:{p:[['wyvern', null, [45, .8, 4.2]]], own:1, h:28, fly:6}, shrike:{p:[['bat', null, ['#a8b8e8', 3]]], own:1, h:20, fly:14}, angel:{p:[['palh']], h:29, fly:9, r:['w_sword2', 1], add:'wings', atk:['heavy', 'wide']},
  shark:{p:[['shark']], own:1, h:13, fly:10}, mer:{p:[['knight', null, [155, 1.6, 1, 330, 360]]], h:28, r:['w_axe', 1, [0, 1, 1]], atk:['heavy', 'wide'], glow:'#104848'}, shade:{p:[['srogue', null, [-20, 1.5, .8]]], h:28, r:['w_scythe', 1], atk:['wide', 'heavy'], glow:'#1830c0', al:.8, fly:4},
  cdog:{p:[['wolf', null, ['#b87838', 1.7]]], own:1, h:23, add:'key'}, cdoll:{p:[['bknight', null, [180, .8, 1.2]]], rig:'L', h:33, r:['w_saxe', 1.3], atk:['slam', 'heavy'], add:'key'}, cblade:{p:[['knight', null, [150, 1, .8]]], h:29, r:['w_blade', 1.15], l:['w_shield', 1, ['#e0b050', 1.8]], atk:['slash', 'chop'], add:'key'},
  // 보스. z: 도트 그림 높이에 견준 키
  m0:{p:[['wolf', null, [0, .6, .8]]], own:1, z:.95}, m1:{p:[['snake', null, [-45, 1.2, .6]]], own:1, z:.95}, m2:{p:[['frost']], rig:'L', z:1.05, atk:['smash', 'slam'], glow:'#103050'}, m3:{p:[['dragon', null, [75, 1.5, .85]]], own:1, z:.75}, m4:{p:[['sgolem', null, [40, 1.5, .8]]], rig:'L', z:1.05, r:['w_gaxe', 1], atk:['heavy', 'slam'], glow:'#301060'},
  m5:{p:[['necro', null, [180, 1, 1.1, 200, 280]]], z:1.05, r:['w_sstaff', 1.1], atk:['shoot', 'summon'], mv:1}, m6:{p:[['wyvern', null, [18, 1.6, 2]]], own:1, z:.95, fly:4, glow:'#601000'}, m7:{p:[['mech']], own:1, z:1.05},
  kslime:{p:[['frost', null, [-95, 1.2, .55]]], rig:'L', z:1.05, atk:['smash', 'slam'], add:'moss'}, queen:{p:[['spider', null, ['#b04888', 2.2]]], own:1, z:.36, add:'rider'}, dragon:{p:[['dragon', null, [190, .9, 1.5]]], own:1, z:.95, glow:'#102848'}, eagle:{p:[['wyvern', null, [265, 1.6, 2.6]]], own:1, z:1.05, fly:9},
  lich:{p:[['smage']], z:1, r:['w_scythe', 1.2], atk:['wide', 'summon'], glow:'#301858', fly:5}, gazer:{fn:'eye', c:'#c04860', z:.8, fly:14}, fdragon:{p:[['dragon', null, [-12, 2.6, .95]]], own:1, z:.8, glow:'#500c00'}, mad:{p:[['engi', /_(Head|Goggles)/, [0, .1, 1.9, 5, 25]], ['vamp', BD3, [0, .05, 2.1, 300, 360]]], z:.85, l:['w_flask', 1.5], r:['w_sstaff', 1], atk:['summon', 'shoot', 'throw']},
  demon:{p:[['sgolem', null, [148, 1.9, .42]]], rig:'L', z:.95, r:['w_gaxe', 1.15], atk:['heavy', 'slam', 'smash'], glow:'#500800', add:'devil', fly:3},
  n0:{p:[['trex', null, ['#ffc050', 2.1]]], own:1, z:.72}, n1:{p:[['stego', null, ['#50d8c8', 2]]], own:1, z:.7}, n2:{p:[['bear', null, [225, 1.1, .9]]], rig:'L', z:1.05, r:['w_gaxe', 1], atk:['heavy', 'slam'], glow:'#281060'}, aurel:{p:[['dragon', null, [22, 2.6, 1.5]]], own:1, z:.85, glow:'#503000', add:'wings2'}, kraken:{fn:'kraken', c:'#2f9c94', z:.8},
  nebdr:{p:[['dragon', null, [255, 2.4, .95]]], own:1, z:.85, glow:'#2c10a0', add:'wings2'}, ab0:{p:[['bknight', null, [190, 2.6, 1.3]]], rig:'L', z:.9, r:['w_bsword', 1.1], atk:['heavy', 'slam', 'slash'], glow:'#402800'}, ab1:{p:[['skullg']], own:1, z:.95, fly:8, glow:'#1a1060'},
  ab2:{p:[['vamp', null, [-40, 1.2, 1, 300, 360]]], z:.9, r:['w_sstaff', 1.1], atk:['summon', 'shoot'], fly:8, glow:'#380828'}, ab9:{p:[['sgolem', null, [-175, 2.4, .8]]], rig:'L', z:.95, r:['w_gaxe', 1.1], atk:['slam', 'heavy', 'smash'], fly:5, glow:'#603000', add:'wings2'},
  void:{p:[['srogue', null, [35, 1.6, .8]]], z:.72, r:['w_scythe', 1.2], atk:['wide', 'summon'], fly:9, glow:'#4818a0', add:'orbit'},
  void1:{p:[['vamp', null, [-60, 1.3, .9, 300, 360]]], z:.72, r:['w_blade', 1.6], l:['w_blade', 1.6], atk:['dual', 'summon'], fly:9, glow:'#5818a0', add:'orbit'}, void2:{p:[['skullg', null, [20, 1.6, 1.4]]], own:1, z:.8, fly:12, glow:'#5020c0', add:'orbit'},
  n3:{p:[['srogue', null, [-60, 1.1, 1]]], z:.98, r:['w_scythe', 1.35, ['#ffd070', 2]], atk:['wide', 'heavy'], fly:5, glow:'#083028', add:'dial'}, count:{fn:'count', c:'#d8a048', z:.98, fly:6},
  inkw:{p:[['snake', null, [82, 2.4, .62, 90, 220]]], own:1, h:27, add:'ink', glow:'#141c58'}, shears:{fn:'shears', c:'#d02c40', h:27, fly:11}, mark:{p:[['bknight', null, [150, 2.3, 1.05, 180, 300]]], rig:'L', h:32, r:['w_bsword', 1, ['#c8d4f0', 1.5]], l:['w_shield', 1.35, ['#e0b050', 1.8]], atk:['slash', 'heavy'], add:'ribbon'},
  n4:{p:[['smage', /Head|Eye|Jaw|Skull/], ['smage', /Hat|Body|Arm|Leg|Cape/, ['#c42438', 1.75]]], z:.98, r:['w_sstaff', 1.25, ['#f0c050', 1.9]], atk:['shoot', 'summon', 'wide'], fly:5, add:'quills'}, binder:{fn:'binder', c:'#a8243c', z:1.02, fly:7},
  // 공학자의 로봇
  sold:{p:[['bot1', null, [0, 1.2, 1.2]]], h:22, atk:['shoot']}, guard:{p:[['bot2', null, [170, 1.2, 1.1, 20, 60]]], h:25, l:['w_shield', 1.5, [0, .3, 1.2]], atk:['punch']}, titan:{p:[['mech', null, [0, 1.2, 1.15]]], own:1, h:72}, drone:{fn:'drone', c:'#50c8ff', h:9}, tent:{fn:'tent', c:'#803868', h:62},
};
const foe3 = e => e.k === 'shade_' ? e.L3 ||= {...heroLook3(heroKey({...P, jt:1, jb:st.jx || 0}), HELD[P.cls]), z:1.5, glow:'#4020c0', al:.85} : MOB3[e.k === 'void' && e.form ? 'void' + e.form : e.k] || MOB3[e.k[0] === 'h' && HTHEME[+e.k.slice(1)]?.mob.at(-1)];
const HOLD3 = {sword:['w_sword2', .95], staff:['w_staff', 1], bow:['w_bow', 1], flask:['w_flask', 1]}, LOOK3 = new Map();
function heroLook3(k, w) {  // 'c_magea_f' → 배역
  const id = k + '|' + (w || ''); if (LOOK3.has(id)) return LOOK3.get(id); const [, n, s] = k.split('_'), p = (HERO3D[n] || HERO3D.folk)[s === 'f' ? 1 : 0], c = n.replace(/[ab]$/, ''), L = {p, h:26, hero:1};
  if (w === 'sword' && n.startsWith('ninja')) { L.r = ['w_dagger', 1.25]; L.l = ['w_dagger', 1.25]; L.atk = ['dual', 'slash', 'stab']; } else if (w === 'bow') { L.l = HOLD3.bow; L.atk = ['bow']; } else if (HOLD3[w]) { L.r = HOLD3[w]; L.atk = w === 'sword' ? ['heavy', 'wide', 'spin'] : w === 'flask' ? ['throw'] : ['shoot']; } else L.atk = ['punch', 'kick'];
  if (n === 'warriorb' && w) { L.r = ['w_sword', 1.15]; L.l = ['w_shield', 1.1]; L.atk = ['slash', 'chop', 'slash2']; } if (c === 'euler' || c === 'einstein') { if (w) { L.r = ['w_wand', 1.2]; L.l = ['w_book', 1]; } } LOOK3.set(id, L); return L;
}
MOB3.kai = {...heroLook3('c_ninjab_m', 'sword'), hero:0, z:.9, glow:'#101830'};  // 카이

// ---------- 코드로 빚는 것: 살 만한 모델이 없는 흐물흐물한 것과 덧붙이는 부품. 키 1을 기준으로 만듦 ----------
const lam3 = (mats, c, o) => { const m = new THREE.MeshLambertMaterial({color:c, emissive:c, emissiveIntensity:.18, side:THREE.DoubleSide, ...o}); mats.push(m); return m; };
const add3 = (P, geo, m, x = 0, y = 0, z = 0, s) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (s) o.scale.set(...s); P.add(o); return o; };
const SPH3 = () => add3.s ||= new THREE.SphereGeometry(1, 20, 14), CONE3 = () => add3.c ||= new THREE.ConeGeometry(1, 1, 7).translate(0, .5, 0), ICO3 = () => add3.i ||= new THREE.IcosahedronGeometry(1, 0);
const spike3 = (P, m, d, r, w, l) => { const o = add3(P, CONE3(), m, d[0] * r, d[1] * r, d[2] * r, [w, l, w]); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize()); return o; };
const chain3 = (P, m, n, len, w0, w1) => { const L = []; let q = P; for (let i = 0; i < n; i++) { const b = new THREE.Group(), a = w0 + (w1 - w0) * i / n, c = w0 + (w1 - w0) * (i + 1) / n; b.position.y = i ? len : 0; add3(b, new THREE.CylinderGeometry(c, a, len, 9).translate(0, len / 2, 0), m); add3(b, SPH3(), m, 0, len, 0, [c, c, c]); q.add(b); L.push(b); q = b; } return L; };  // 마디마다 휘는 촉수
const ball3 = n => Array.from({length:n}, (_, i) => { const y = 1 - (i + .5) * 2 / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
function wing3(P, mats, c, c2, w, h, feather) {  // 어깨에 다는 날개 한 쌍. 퍼덕임은 돌려주는 함수로
  const S = new THREE.Shape(); S.moveTo(0, 0); S.lineTo(w * .35, h * .55); S.lineTo(w, h * .42); const n = feather ? 7 : 4; for (let i = 0; i < n; i++) { const a = 1 - i / n, b = 1 - (i + 1) / n; S.quadraticCurveTo(w * (a - .5 / n), feather ? -h * (.5 - a * .35) : -h * .02, w * b, -h * (.45 + .1 * Math.sin(i * 2)) * (b * .6 + .4) + (b ? 0 : h * .3)); }
  const geo = new THREE.ShapeGeometry(S), m = lam3(mats, c), e = lam3(mats, c2), W = [];
  for (const d of [1, -1]) { const g0 = new THREE.Group(); g0.scale.x = d; add3(g0, geo, m); const bone = (a, b, r) => { const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], 0), o = add3(g0, CONE3(), e, a[0], a[1], 0, [r, v.length(), r]); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); }; bone([0, 0], [w * .35, h * .57], h * .05); bone([w * .33, h * .55], [w, h * .42], h * .04); if (!feather) for (const k of [.3, .62]) bone([w * .35, h * .55], [w * k, -h * .38], h * .02); P.add(g0); W.push([g0, d]); }
  return (t, k = 1) => { for (const [o, d] of W) o.rotation.y = d * (-.35 - .45 * Math.sin(t * 5) * k); };
}
const FN3 = {
  slime(B, L, mats) {
    const j = lam3(mats, L.c, {transparent:true, opacity:.72, emissiveIntensity:.35}), k = lam3(mats, shade(L.c, .35)), h = lam3(mats, '#ffffff', {emissiveIntensity:.7}), A = new THREE.Group(); B.add(A); add3(A, SPH3(), j, 0, .5, 0, [.72, .52, .68]); add3(A, SPH3(), j, 0, .16, 0, [.92, .18, .86]);
    const core = add3(A, ICO3(), k, 0, .46, 0, [.24, .24, .24]), bub = ball3(L.star ? 10 : 6).map((v, i) => add3(A, L.star ? ICO3() : SPH3(), L.star ? h : k, v[0] * .5, .5 + v[1] * .32, v[2] * .46, Array(3).fill(.035 + i % 3 * .02))); add3(A, SPH3(), h, -.26, .74, .34, [.11, .06, .05]);
    let t = Math.random() * 9; return (o, dt, pu) => { t += dt * (pu.v > 4 ? 9 : 4); const q = Math.sin(t) * (pu.v > 4 ? .16 : .06); A.scale.set(1 - q * .5, 1 + q, 1 - q * .5); core.rotation.set(t * .2, t * .3, 0); bub.forEach((b, i) => b.position.y += Math.sin(t * .7 + i) * .002); };
  },
  jelly(B, L, mats) {
    const d = lam3(mats, L.c, {transparent:true, opacity:.68, emissiveIntensity:.5}), c = lam3(mats, '#e8ffff', {emissiveIntensity:1}), r = lam3(mats, shade(L.c, .6), {emissiveIntensity:.4}), A = new THREE.Group(); B.add(A); A.position.y = .62;
    const dome = add3(A, new THREE.SphereGeometry(1, 22, 12, 0, 6.2832, 0, 1.75), d, 0, 0, 0, [.4, .38, .4]); add3(A, SPH3(), c, 0, .12, 0, [.13, .13, .13]); const T = Array.from({length:8}, (_, i) => { const a = i * .785, H = new THREE.Group(); H.position.set(Math.cos(a) * .27, -.04, Math.sin(a) * .27); H.rotation.x = Math.PI; A.add(H); return chain3(H, r, 5, .12, .03, .008); });
    let t = Math.random() * 9; return (o, dt) => { t += dt * 3; const q = Math.sin(t); dome.scale.set(.4 + q * .04, .38 - q * .05, .4 + q * .04); T.forEach((C, i) => C.forEach((b, j) => { b.rotation.x = Math.sin(t - j * .7 + i) * .22; b.rotation.z = Math.cos(t * .8 - j * .6 + i * 2) * .18; })); };
  },
  star(B, L, mats) {
    const m = lam3(mats, L.c, {emissiveIntensity:.55, flatShading:true}), c = lam3(mats, '#fff4ff', {emissiveIntensity:1}), A = new THREE.Group(); A.position.y = .5; B.add(A); add3(A, ICO3(), c, 0, 0, 0, [.2, .2, .2]); ball3(12).forEach((v, i) => spike3(A, m, v, .1, .1, i % 3 ? .3 : .46)); let t = Math.random() * 9; return (o, dt) => { t += dt; A.rotation.set(t * 1.3, t * 1.9, 0); };
  },
  eye(B, L, mats) {
    const T = tex3(paint3(256, 128, c => { c.fillStyle = '#efe2d2'; c.fillRect(0, 0, 256, 128); c.strokeStyle = '#b83040'; for (let i = 0; i < 46; i++) { c.lineWidth = 1 + hs(i, 1, 1) * 1.5; c.beginPath(); let x = hs(i, 2, 1) * 256, y = hs(i, 3, 1) * 128; c.moveTo(x, y); for (let k = 0; k < 4; k++) c.lineTo(x += hs(i, k, 5) * 26 - 13, y += hs(i, k, 6) * 18 - 9); c.stroke(); } for (const [r, q] of [[27, '#401008'], [24, '#e08a20'], [18, '#ffd860'], [13, '#d05810']]) { c.fillStyle = q; c.beginPath(); c.arc(64, 64, r, 0, 7); c.fill(); } c.fillStyle = '#100408'; c.beginPath(); c.ellipse?.(64, 64, 4.5, 18, 0, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(56, 54, 4, 0, 7); c.fill(); })), w = lam3(mats, '#ffffff', {map:T, emissiveMap:T, emissiveIntensity:.3}), k = lam3(mats, L.c), n = lam3(mats, '#e8d8b8'), s = lam3(mats, '#7c7f74', {flatShading:true}), A = new THREE.Group(); A.position.y = .52; B.add(A);
    add3(A, SPH3(), w, 0, 0, 0, [.36, .36, .36]); const lid = [1, -1].map(d => { const g0 = new THREE.Group(); A.add(g0); add3(g0, new THREE.SphereGeometry(.385, 24, 10, 0, 6.2832, 0, 1.25), k).rotation.x = d > 0 ? -.42 : Math.PI + .5; return g0; }); add3(A, new THREE.SphereGeometry(.38, 22, 14, Math.PI, Math.PI), k, 0, 0, 0);
    ball3(34).forEach(v => { if (v[2] < .35) spike3(A, n, v, .35, .035, .16); }); const T2 = Array.from({length:6}, (_, i) => { const H = new THREE.Group(), a = i * 1.047; H.position.set(Math.cos(a) * .16, -.3, Math.sin(a) * .16 - .05); H.rotation.x = Math.PI; A.add(H); return chain3(H, k, 5, .07, .035, .008); }), R = Array.from({length:7}, (_, i) => add3(A, ICO3(), s, 0, 0, 0, [.05 + i % 3 * .02, .07, .05]));
    let t = 0; return (o, dt) => { t += dt; A.rotation.x = .12 + Math.sin(t * 1.3) * .06; const b = o.wind ? .3 : Math.sin(t * .9) > .985 ? .7 : 0; lid[0].rotation.x = b; lid[1].rotation.x = -b; T2.forEach((C, i) => C.forEach((q, j) => { q.rotation.x = Math.sin(t * 2.4 - j * .6 + i) * .24; })); R.forEach((q, i) => { const a = t * .7 + i * .8976; q.position.set(Math.cos(a) * .62, Math.sin(a * 2) * .06 - .05, Math.sin(a) * .62); q.rotation.set(a, a * 2, 0); }); };
  },
  kraken(B, L, mats) {
    const m = lam3(mats, L.c), d = lam3(mats, shade(L.c, .55)), y = lam3(mats, '#ffd840', {emissiveIntensity:.9}), k = lam3(mats, '#081818'), A = new THREE.Group(); B.add(A);
    const P = [[0, 1], [.09, .97], [.19, .86], [.24, .72], [.23, .56], [.17, .44], [.19, .36], [.24, .24], [.26, .1], [.24, 0]].map(q => new THREE.Vector2(...q)); add3(A, new THREE.LatheGeometry(P, 22), m).rotation.x = -.12; for (const v of [-1, 1]) { add3(A, SPH3(), y, v * .14, .34, .18, [.055, .06, .04]); add3(A, SPH3(), k, v * .145, .34, .212, [.014, .045, .02]); const b = add3(A, SPH3(), d, v * .14, .4, .18, [.075, .025, .06]); b.rotation.z = v * .4; }
    ball3(26).forEach((v, i) => v[1] > -.2 && v[2] < .5 && add3(A, SPH3(), d, v[0] * .23, .7 + v[1] * .2, v[2] * .22, Array(3).fill(.02 + i % 3 * .008))); const T = Array.from({length:9}, (_, i) => { const a = i * .698 + .35, H = new THREE.Group(); H.position.set(Math.sin(a) * .2, .08, Math.cos(a) * .2); H.rotation.set(0, a, 0); A.add(H); const C = chain3(H, i % 2 ? m : d, 8, .115, .065, .012); return [C, i]; });
    let t = 0, w = 0; return (o, dt) => { t += dt * 1.6; w += ((o.wind ? 1 : 0) - w) * Math.min(1, dt * 6); A.position.y = Math.sin(t) * .02; for (const [C, i] of T) C.forEach((b, j) => { b.rotation.x = j ? (-.1 - j * .06) * (1 - w) + Math.sin(t * 1.4 - j * .7 + i * 1.9) * .2 - w * .02 : 1.25 - w * .85; b.rotation.z = Math.cos(t - j * .6 + i) * .13; }); };
  },
  tent(B, L, mats) { const m = lam3(mats, L.c), d = lam3(mats, '#e8a0c0'), C = chain3(B, m, 9, .12, .1, .015); C.forEach((b, i) => { for (const u of [-1, 1]) add3(b, SPH3(), d, u * .03, .06, .085 - i * .008, [.022, .022, .015]); }); let t = Math.random() * 9; return (o, dt) => { t += dt * 5; C.forEach((b, i) => { b.rotation.x = Math.sin(t - i * .5) * .2 + i * .03; b.rotation.z = Math.cos(t * .8 - i * .4) * .14; }); }; },
  count(B, L, mats) {  // 셈틀: 겹겹이 도는 톱니 고리 속의 외눈. 시계 추와 바늘 팔 넷, 셈을 찍어 내는 종이 띠
    const b = lam3(mats, L.c, {emissiveIntensity:.28}), d = lam3(mats, '#6c4428'), t2 = lam3(mats, '#38a090', {emissiveIntensity:.35}), e = lam3(mats, '#80fff0', {emissiveIntensity:1.1}), k = lam3(mats, '#101c20'), w = lam3(mats, '#fff6e0', {emissiveIntensity:.5}), A = new THREE.Group(); A.position.y = .56; B.add(A);
    const gear = (P, m, R, n, r) => { const S = geo3(), W = () => [1, 1, 1]; S.add(new THREE.TorusGeometry(R, r, 6, 40), 0, 0, W); for (let i = 0; i < n; i++) { const a = i / n * 6.2832; S.add(new THREE.BoxGeometry(r * 2.6, r * 2.6, r * 1.8).rotateZ(a).translate(Math.cos(a) * (R + r * 1.5), Math.sin(a) * (R + r * 1.5), 0), 0, 0, W); } return add3(P, S.done(), m); };  // 이를 한 덩어리로 묶어 가볍게
    add3(A, SPH3(), d, 0, 0, 0, [.2, .2, .2]); add3(A, new THREE.CylinderGeometry(.15, .17, .1, 20).rotateX(1.5708), b, 0, 0, .15); const eye = add3(A, SPH3(), e, 0, 0, .19, [.105, .105, .05]), pup = add3(A, SPH3(), k, 0, 0, .235, [.03, .07, .02]); for (let i = 0; i < 12; i++) { const a = i * .5236; add3(A, new THREE.BoxGeometry(.012, i % 3 ? .02 : .036, .02), w, Math.sin(a) * .13, Math.cos(a) * .13, .205).rotation.z = -a; }
    const G1 = gear(A, b, .29, 18, .017), G2 = gear(A, t2, .37, 24, .015), G3 = gear(A, b, .455, 30, .02), crown = gear(A, d, .13, 10, .022); crown.position.y = .23; crown.rotation.x = 1.5708; spike3(A, w, [0, 1, 0], .24, .025, .2);
    const rod = [-.09, 0, .09].map((x, i) => { add3(A, new THREE.CylinderGeometry(.006, .006, .3, 5), d, x, -.3, .03); return Array.from({length:4}, (_, j) => add3(A, SPH3(), [b, t2, w][i], x, -.2 - j * .05, .03, [.028, .02, .028])); });  // 주판알
    const pen = new THREE.Group(); pen.position.y = -.18; A.add(pen); add3(pen, new THREE.CylinderGeometry(.01, .01, .3, 6), b, 0, -.15, -.05); add3(pen, new THREE.CylinderGeometry(.075, .075, .03, 18).rotateX(1.5708), b, 0, -.32, -.05); add3(pen, new THREE.CylinderGeometry(.045, .045, .04, 14).rotateX(1.5708), e, 0, -.32, -.05);
    const arm = [[-1, .1], [1, .1], [-1, -.14], [1, -.14]].map(([s, y], i) => { const H = new THREE.Group(); H.position.set(s * .17, y, .02); H.rotation.z = -s * (y > 0 ? 1.15 : 1.9); A.add(H); const C = chain3(H, d, 3, .15, .03, .022); C.forEach(q => add3(q, SPH3(), b, 0, 0, 0, [.036, .036, .036])); spike3(C[2], i < 2 ? w : t2, [0, 1, 0], .15, .035, i < 2 ? .32 : .22); add3(C[2], new THREE.TorusGeometry(.04, .012, 5, 14), b, 0, .16, 0); return [C, s, i]; });
    const T0 = new THREE.Group(); T0.position.set(.1, -.12, .14); T0.rotation.z = 2.5; A.add(T0); const tape = []; let q0 = T0; for (let i = 0; i < 9; i++) { const o = new THREE.Group(); o.position.y = i ? .055 : 0; add3(o, new THREE.BoxGeometry(.06, .056, .004), w, 0, .028, 0); add3(o, new THREE.BoxGeometry(i % 2 ? .035 : .02, .01, .006), k, -.008, .028, 0); q0.add(o); tape.push(o); q0 = o; }
    let t = 0, u = 0, tk = 0; return (o, dt) => { t += dt; u += ((o.wind ? 1 : 0) - u) * Math.min(1, dt * 6); tk += dt * (1 + u * 5); const s = Math.floor(tk) + Math.min(1, (tk % 1) * 5);  // 초침처럼 똑딱 끊어서 돎
      G1.rotation.set(.5, s * .5236, 0); G2.rotation.set(1.1 + Math.sin(t * .4) * .2, 0, -s * .2618); G3.rotation.set(1.35, .25 * Math.sin(t * .5), s * .1309); crown.rotation.z = s * .6; pen.rotation.z = Math.sin(t * 3.1416) * .5; A.position.y = .56 + Math.sin(t * 1.3) * .015;
      eye.scale.setScalar(.105 + u * .02); eye.scale.z = .05; pup.rotation.z = -s * .5236; rod.forEach((R, i) => R.forEach((q, j) => { q.position.y = -.2 - j * .05 - ((s | 0) + i + j) % 3 * .02; }));
      for (const [C, d2, i] of arm) C.forEach((q, j) => { q.rotation.z = d2 * ((i < 2 ? -.35 : .3) + Math.sin(t * 1.6 + i * 1.3 - j * .5) * .16 + (j ? 0 : -u * .7)); q.rotation.x = Math.sin(t * 1.1 + i + j) * .12 + (i < 2 ? u * .5 : 0); });
      tape.forEach((q, i) => { q.rotation.x = .16 + Math.sin(t * 2 - i * .6) * .12; q.rotation.z = Math.sin(t * 1.4 - i * .5) * .1; }); };
  },
  shears(B, L, mats) {  // 재단 가위: 앞으로 뻗은 두 날이 턱처럼 벌어졌다 닫힘
    const s = lam3(mats, '#b8c4dc', {emissiveIntensity:.3}), e = lam3(mats, '#ffffff', {emissiveIntensity:.6}), r = lam3(mats, L.c, {emissiveIntensity:.35}), o0 = lam3(mats, '#f0c050', {emissiveIntensity:.5}), A = new THREE.Group(); A.position.set(0, .52, .02); A.rotation.x = 1.5708 - .5; B.add(A);
    const S = new THREE.Shape(); S.moveTo(-.07, -.06); S.lineTo(.2, -.03); S.lineTo(.21, .46); S.lineTo(.02, .98); S.lineTo(-.04, .84); const X = {depth:.08, bevelEnabled:false}, bl = new THREE.ExtrudeGeometry(S, X).translate(0, 0, -.04), E = new THREE.Shape(); E.moveTo(-.07, 0); E.lineTo(.0, 0); E.lineTo(.04, .74); E.lineTo(.02, .98); E.lineTo(-.04, .84); const eg = new THREE.ExtrudeGeometry(E, {depth:.095, bevelEnabled:false}).translate(0, 0, -.0475);
    const H = [1, -1].map(d => { const q = new THREE.Group(); q.scale.x = d; q.position.z = d * .034; A.add(q); add3(q, bl, s); add3(q, eg, e); add3(q, new THREE.BoxGeometry(.12, .3, .1), r, .06, -.18, 0).rotation.z = .3; const T = add3(q, new THREE.TorusGeometry(.17, .06, 7, 18), r, .17, -.46, 0); T.scale.y = 1.25; return q; });
    add3(A, new THREE.CylinderGeometry(.1, .1, .22, 12).rotateX(1.5708), o0); add3(A, ICO3(), lam3(mats, '#ff4030', {emissiveIntensity:1.2}), 0, 0, .12, [.06, .06, .06]);
    const R = [-.15, .15].map(x => { const o = new THREE.Group(); o.position.set(x, -.62, 0); o.rotation.z = Math.PI; A.add(o); let q = o; return Array.from({length:6}, (_, i) => { const b = new THREE.Group(); b.position.y = i ? .075 : 0; add3(b, new THREE.BoxGeometry(.05 - i * .004, .08, .012), r, 0, .04, 0); q.add(b); q = b; return b; }); });
    let t = Math.random() * 9, u = 0; return (o, dt, pu) => { t += dt * (pu.v > 6 ? 2.4 : 1); u += ((o.wind ? 1 : 0) - u) * Math.min(1, dt * 14); const a = .1 + Math.abs(Math.sin(t * 2.6)) ** 1.6 * .34 + u * .45; H[0].rotation.z = -a; H[1].rotation.z = a; A.rotation.y = Math.sin(t * 1.3) * .14; R.forEach((C, k) => C.forEach((b, i) => { b.rotation.x = Math.sin(t * 4 - i * .7 + k) * .28; })); };
  },
  binder(B, L, mats) {  // 하늘을 꿰맨 자: 날개처럼 펼쳐진 큰 책, 꿰맨 입의 가면, 바늘 든 팔 넷, 흩날리는 쪽들
    const c = lam3(mats, L.c, {emissiveIntensity:.25}), g1 = lam3(mats, '#f0b840', {emissiveIntensity:.45}), w = lam3(mats, '#f8ecd0', {emissiveIntensity:.3}), k = lam3(mats, '#181c38'), n = lam3(mats, '#28346c', {emissiveIntensity:.3}), e = lam3(mats, '#ff3838', {emissiveIntensity:1.3}), st1 = lam3(mats, '#dce8ff', {emissiveIntensity:.6}), th = lam3(mats, '#e82840', {emissiveIntensity:.9}), A = new THREE.Group(); A.position.y = .56; B.add(A);
    const box = (P, m, w0, h, d, x, y, z) => add3(P, new THREE.BoxGeometry(w0, h, d), m, x, y, z), wing = [1, -1].map(d => { const H = new THREE.Group(); H.position.z = -.1; H.scale.x = d; A.add(H); box(H, c, .5, .74, .035, .25, 0, 0); for (const [y, h] of [[.355, .03], [-.355, .03]]) box(H, g1, .5, h, .045, .25, y, 0); box(H, g1, .03, .74, .045, .49, 0, 0); for (const y of [.31, -.31]) box(H, g1, .1, .1, .05, .45, y, .002);
      const pg = Array.from({length:4}, (_, i) => { const q = new THREE.Group(); q.position.z = .022 + i * .012; H.add(q); box(q, w, .45 - i * .012, .67 - i * .012, .012, .225, 0, 0); if (i === 3) for (let j = 0; j < 9; j++) box(q, j === 2 || j === 6 ? th : n, .3 - (j * 7 % 4) * .03, .014, .006, .25, .25 - j * .06, .009); return q; }); return [H, pg, d]; });
    add3(A, new THREE.CylinderGeometry(.05, .05, .78, 10), g1, 0, 0, -.12); const hood = add3(A, SPH3(), k, 0, .05, .02, [.2, .31, .15]), F = new THREE.Group(); F.position.set(0, .03, .1); A.add(F); add3(F, new THREE.OctahedronGeometry(1, 2), w, 0, -.01, 0, [.115, .235, .08]); for (const s of [-1, 1]) { const y0 = add3(F, CONE3(), k, s * .012, .03, .066, [.032, .095, .02]); y0.rotation.z = -s * 1.12; const y1 = add3(F, CONE3(), e, s * .026, .037, .078, [.015, .062, .012]); y1.rotation.z = -s * 1.12; }
    box(F, k, .11, .012, .012, 0, -.1, .064); for (let i = 0; i < 6; i++) box(F, th, .008, .05, .012, -.045 + i * .018, -.1, .069).rotation.z = i % 2 ? .35 : -.35; for (let i = 0; i < 7; i++) { const a = (i - 3) * .3; spike3(A, i % 2 ? g1 : st1, [Math.sin(a), Math.cos(a), -.1], .24, .018, i === 3 ? .34 : .24); }
    const arm = [[-1, .16], [1, .16], [-1, -.16], [1, -.16]].map(([s, y], i) => { const H = new THREE.Group(); H.position.set(s * .13, y, .03); H.rotation.z = -s * (y > 0 ? 1.1 : 1.9); A.add(H); const C = chain3(H, n, 3, .16, .034, .022); C.forEach(q => add3(q, SPH3(), g1, 0, 0, 0, [.037, .037, .037])); add3(C[2], SPH3(), w, 0, .17, 0, [.036, .045, .03]); const N = new THREE.Group(); N.position.y = .19; N.rotation.z = s * (i < 2 ? .9 : -.5); C[2].add(N); add3(N, CONE3(), st1, 0, -.06, 0, [.016, .42, .016]); add3(N, new THREE.TorusGeometry(.02, .006, 5, 10), g1, 0, -.07, 0); let q = N; const T = Array.from({length:7}, (_, j) => { const b = new THREE.Group(); b.position.y = j ? -.055 : -.09; box(b, th, .008, .058, .008, 0, -.028, 0); q.add(b); q = b; return b; }); return [C, s, i, T]; });
    const rib = [-.09, 0, .09].map((x, i) => { let q = A; return Array.from({length:7}, (_, j) => { const b = new THREE.Group(); b.position.set(j ? 0 : x, j ? -.06 : -.36, j ? 0 : -.05); box(b, [th, g1, n][i], .045, .062, .008, 0, -.03, 0); q.add(b); q = b; return b; }); }), fl = Array.from({length:9}, () => box(A, w, .1, .13, .004, 0, 0, 0));
    let t = 0, u = 0; return (o, dt) => { t += dt; u += ((o.wind ? 1 : 0) - u) * Math.min(1, dt * 5); A.position.y = .56 + Math.sin(t * 1.4) * .018; F.rotation.z = Math.sin(t * .9) * .07; hood.rotation.z = F.rotation.z; const op = .5 + Math.sin(t * 1.4) * .13 - u * .42;
      for (const [H, pg, d] of wing) { H.rotation.y = -d * op; pg.forEach((q, i) => { q.rotation.y = -(i / 3) * (.12 + .08 * Math.sin(t * 2 + i) + u * .3) - (i === 2 ? Math.max(0, Math.sin(t * 1.1 + d)) ** 6 * 1.5 : 0); }); }
      for (const [C, s, i, T] of arm) { const m = Math.sin(t * 2.2 + i * 1.6); C.forEach((q, j) => { q.rotation.z = s * ((i < 2 ? -.3 : .32) + m * .13 + (j ? 0 : -u * .55)); q.rotation.x = Math.sin(t * 1.5 + i + j) * .12 + u * .35; }); T.forEach((b, j) => { b.rotation.x = Math.sin(t * 2.6 - j * .6 + i) * .16; b.rotation.z = Math.cos(t * 1.9 - j * .5 + i) * .16; }); }
      rib.forEach((R, i) => R.forEach((b, j) => { b.rotation.x = .08 + Math.sin(t * 2.2 - j * .6 + i) * .15; })); fl.forEach((q, i) => { const a = t * (.7 + u) + i * .698; q.position.set(Math.cos(a) * (.6 + (i % 3) * .05), -.1 + Math.sin(a * 1.7 + i) * .3, Math.sin(a) * .5); q.rotation.set(a * 1.3, a * 2, i); }); };
  },
  drone(B, L, mats) {
    const m = lam3(mats, '#e4ecf4'), k = lam3(mats, '#283440'), e = lam3(mats, L.c, {emissiveIntensity:1}), A = new THREE.Group(); A.position.y = .5; B.add(A); add3(A, SPH3(), m, 0, 0, 0, [.5, .28, .62]); add3(A, SPH3(), k, 0, .02, .34, [.3, .17, .34]); add3(A, SPH3(), e, 0, 0, .6, [.14, .09, .1]); const R = [];
    for (const u of [-1, 1]) for (const v of [-1, 1]) { const o = add3(A, new THREE.TorusGeometry(.3, .05, 6, 18), k, u * .78, .08, v * .5); o.rotation.x = 1.5708; add3(A, new THREE.BoxGeometry(.5, .06, .1), m, u * .5, .06, v * .4); R.push(add3(A, new THREE.BoxGeometry(.54, .02, .07), e, u * .78, .09, v * .5)); } let t = 0; return (o, dt) => { t += dt * 30; for (const r of R) r.rotation.y = t; A.rotation.z = Math.sin(t / 14) * .1; };
  },
};
// 모델에 덧붙이는 부품. in3: 키 1·발밑 0인 자리로 바꾼 묶음
const in3 = (B, pu) => { const A = new THREE.Group(); A.scale.setScalar(1 / pu.k); A.position.y = -pu.foot; B.add(A); return A; };
const ADD3 = {
  sting(B, L, mats, pu, c = '#c88848', H = [0, .62, -.7], n = .24) { const A = in3(B, pu), m = lam3(mats, c), k = lam3(mats, '#401810'), G = new THREE.Group(); G.position.set(...H); G.rotation.x = -.7; A.add(G); const C = chain3(G, m, 6, n, .11, .07); spike3(C[5], k, [0, 1, .5], .1, .07, .3); let t = 0; return (o, dt) => { t += dt * 3; C.forEach((b, i) => { b.rotation.x = i ? .42 + Math.sin(t + i * .4) * .05 + (o.now < pu.end ? .12 : 0) : 0; }); }; },
  manti(B, L, mats, pu) { const a = ADD3.sting(B, L, mats, pu, '#a86028', [0, .72, -.62], .16), A = in3(B, pu), W = new THREE.Group(); W.position.set(0, .78, .12); W.rotation.x = -.5; A.add(W); const f = wing3(W, mats, '#8a3424', '#5c2018', .9, .62); let t = 0; return (o, dt) => { a(o, dt); f(t += dt); }; },
  moss(B, L, mats, pu) { const m = lam3(mats, '#4c8a34', {flatShading:true}), y = lam3(mats, '#86b848', {flatShading:true}), b = pu.bones.chest || B; ball3(16).forEach((v, i) => v[1] > -.1 && add3(b, ICO3(), i % 3 ? m : y, v[0] * .75, .42 + v[1] * .4, v[2] * .45 - .15, Array(3).fill(.16 + i % 4 * .045))); return null; },
  wings(B, L, mats, pu) { const W = new THREE.Group(), b = pu.bones.chest || B; W.position.set(0, .15, -.32); b.add(W); const f = wing3(W, mats, '#d8d4e4', '#8c86a8', 1.5, 1.1, 1); let t = 0; return (o, dt) => f(t += dt); },
  wings2(B, L, mats, pu) { const d = L.p[0][0] === 'dragon', A = in3(B, pu), W = new THREE.Group(), c = L.p[0][2]?.[0] > 100 ? ['#5a38c8', '#2c1a70'] : ['#e8b040', '#8a5a18']; W.position.set(0, d ? .56 : .72, d ? .02 : -.22); W.rotation.x = d ? -.55 : 0; A.add(W); const f = wing3(W, mats, ...c, d ? 1.25 : .85, d ? .8 : .55, L.glow === '#503000'); let t = 0; return (o, dt) => f(t += dt * .6); },
  key(B, L, mats, pu) {  // 등에 꽂힌 태엽 감는 열쇠
    const A = in3(B, pu), m = lam3(mats, '#f0c060', {emissiveIntensity:.35}), H = new THREE.Group(), K = new THREE.Group(), own = L.own; H.position.set(0, own ? .8 : .56, own ? -.12 : -.2); H.rotation.x = own ? -.25 : -1.5; A.add(H); H.add(K);
    add3(K, new THREE.CylinderGeometry(.03, .03, .22, 7), m, 0, .11, 0); for (const s of [-1, 1]) add3(K, new THREE.TorusGeometry(.085, .028, 6, 14), m, s * .1, .27, 0); let t = 0; return (o, dt) => { t += dt * (pu.v > 6 || o.wind ? 9 : 2.2); K.rotation.y = t; };
  },
  dial(B, L, mats, pu) {  // 등 뒤에 뜬 시계판. 바늘이 실제로 돎
    const A = in3(B, pu), r = lam3(mats, '#ffd880', {emissiveIntensity:.8}), h = lam3(mats, '#a0fff0', {emissiveIntensity:1.1}), f = lam3(mats, '#10403c', {transparent:true, opacity:.45}), V = new THREE.Group(), H = new THREE.Group(); V.position.y = .74; H.position.z = -.26; A.add(V); V.add(H);
    add3(H, new THREE.CircleGeometry(.42, 36), f, 0, 0, -.01); add3(H, new THREE.TorusGeometry(.43, .022, 6, 48), r); add3(H, new THREE.TorusGeometry(.34, .008, 5, 40), r); for (let i = 0; i < 12; i++) { const a = i * .5236; add3(H, new THREE.BoxGeometry(i % 3 ? .02 : .034, i % 3 ? .05 : .085, .02), i % 3 ? r : h, Math.sin(a) * .385, Math.cos(a) * .385, 0).rotation.z = -a; }
    const N = [[.3, .022], [.2, .034]].map(([l, w]) => { const g0 = new THREE.Group(); H.add(g0); add3(g0, new THREE.BoxGeometry(w, l, .014), h, 0, l / 2, .02); return g0; }); let t = 0;
    return (o, dt) => { const w = pu.G.rotation.y; V.rotation.y = .6 * Math.sin(w) - w; t += dt * (o.wind ? 5 : 1); const s = Math.floor(t) + Math.min(1, (t % 1) * 6); N[0].rotation.z = -s * .5236; N[1].rotation.z = -t * .09; };
  },
  ink(B, L, mats, pu) {  // 몸에서 피어오르는 먹물 방울과 발밑의 먹 웅덩이
    const A = in3(B, pu), k = lam3(mats, '#10163c', {emissiveIntensity:.5}), e = lam3(mats, '#90a8ff', {emissiveIntensity:1}); add3(A, SPH3(), k, 0, .02, 0, [.42, .025, .38]); const Q = Array.from({length:9}, (_, i) => add3(A, SPH3(), i % 4 ? k : e, 0, 0, 0)); let t = Math.random() * 9;
    return (o, dt) => { t += dt; Q.forEach((q, i) => { const a = i * 2.4 + t * .6, u = (t * .5 + i * .37) % 1, r = .3 - u * .08; q.position.set(Math.cos(a) * r, u * 1.05, Math.sin(a) * r); q.scale.setScalar((.05 + i % 3 * .014) * Math.sin(u * 3.14)); }); };
  },
  ribbon(B, L, mats, pu) {  // 투구 뒤로 길게 늘어진 책갈피 끈
    const A = in3(B, pu), c = lam3(mats, '#f0b840', {emissiveIntensity:.4}), d = lam3(mats, '#3454b8', {emissiveIntensity:.4}), R = [-.1, .1].map((x, k) => { let q = A; return Array.from({length:9}, (_, i) => { const b = new THREE.Group(); b.position.set(i ? 0 : x, i ? -.095 : .82, i ? 0 : -.24); add3(b, new THREE.BoxGeometry(.13 - i * .004, .1, .012), k ? d : c, 0, -.048, 0); q.add(b); q = b; return b; }); }); let t = Math.random() * 9;
    return (o, dt) => { t += dt * (pu.v > 6 ? 2 : 1); const z = pu.v > 6 ? .16 : .06; R.forEach((C, k) => C.forEach((b, i) => { b.rotation.x = z + Math.sin(t * 3.4 - i * .6 + k) * .13; b.rotation.z = Math.sin(t * 2.1 - i * .5 + k * 2) * .07; })); };
  },
  quills(B, L, mats, pu) {  // 등 뒤에 부채처럼 펼친 깃펜 아홉 자루
    const A = in3(B, pu), r = lam3(mats, '#e83048', {emissiveIntensity:.5}), d = lam3(mats, '#7c1428', {emissiveIntensity:.4}), g1 = lam3(mats, '#ffd070', {emissiveIntensity:.8}), S = new THREE.Shape(); S.moveTo(0, .1); S.quadraticCurveTo(.1, .3, .075, .56); S.quadraticCurveTo(.05, .74, 0, .82); S.quadraticCurveTo(-.05, .7, -.065, .5); S.quadraticCurveTo(-.07, .28, 0, .1); const G1 = new THREE.ShapeGeometry(S), V = new THREE.Group(), H = new THREE.Group(); V.position.y = .62; H.position.z = -.3; A.add(V); V.add(H);
    const Q = Array.from({length:9}, (_, i) => { const q = new THREE.Group(); q.rotation.z = (i - 4) * .36; H.add(q); add3(q, G1, i % 2 ? d : r, 0, .12, 0); add3(q, CONE3(), g1, 0, .84, .006, [.012, -.86, .012]); return q; }); let t = 0;
    return (o, dt) => { const w = pu.G.rotation.y; V.rotation.y = .6 * Math.sin(w) - w; t += dt; Q.forEach((q, i) => { q.rotation.z = (i - 4) * (.34 + Math.sin(t * 1.6) * .02 + (o.wind ? .06 : 0)); q.position.set(Math.sin(-q.rotation.z) * .05 * Math.sin(t * 2 + i), Math.sin(t * 2.3 + i) * .02, 0); }); };
  },
  devil(B, L, mats, pu) { const W = new THREE.Group(), b = pu.bones.chest || B; W.position.set(0, .3, -.5); b.add(W); const f = wing3(W, mats, '#7a1420', '#28080c', 2.5, 1.7), e = lam3(mats, '#ff7a20', {emissiveIntensity:1}); const S = ball3(9).map(v => add3(b, ICO3(), e, 0, 0, 0, [.05, .08, .05])); let t = 0; return (o, dt) => { f(t += dt * .5); S.forEach((q, i) => { const a = t * 2 + i * .698, u = (t * .5 + i * .37) % 1; q.position.set(Math.cos(a) * 1.2, -1 + u * 3, Math.sin(a) * 1.1); q.scale.setScalar(.09 * (1 - u)); }); }; },
  rider(B, L, mats, pu) { const r = make3({p:[['necro', null, [60, 1.6, .9, 200, 290]]], h:1, r:null, atk:[]}), A = in3(B, pu); r.G.scale.setScalar(1.15); r.G.position.set(0, .62, -.1); A.add(r.G); mats.push(...r.mats); pu.sk.push(...r.sk); return (o, dt) => { play3(r, 'L', 'air'); play3(r, 'U', o.wind ? 'raise' : 'idle'); r.mix.update(dt); }; },
  eclipse(B, L, mats, pu) {  // 흑점의 별: 머리 뒤 일식 고리(옆을 봐도 화면 쪽으로 펴져 있음) + 다리 대신 떠도는 바윗조각
    const A = in3(B, pu), hot = L.hot, ring = lam3(mats, hot, {emissiveIntensity:1.3}), soft = lam3(mats, hot, {emissiveIntensity:1, transparent:true, opacity:.4}), rock = lam3(mats, '#2c2438', {flatShading:true}), core = lam3(mats, '#fff0d8', {emissiveIntensity:1.2});
    const V = new THREE.Group(), H = new THREE.Group(); V.position.y = .8; H.position.z = -.22; A.add(V); V.add(H); add3(H, new THREE.TorusGeometry(.42, .02, 6, 48), ring); add3(H, new THREE.TorusGeometry(.46, .045, 6, 48), soft); const R = Array.from({length:8}, (_, i) => { const a = i * Math.PI / 4; return spike3(H, ring, [Math.cos(a), Math.sin(a), 0], .48, .028, i % 2 ? .12 : .22); });
    add3(A, SPH3(), core, 0, .36, .16, [.045, .045, .03]); const Q = [0, 1, 2, 3, 4, 5].map(i => add3(A, ICO3(), i % 3 === 2 ? ring : rock, 0, 0, 0, Array(3).fill(.085 - i * .011))); let t = 0;
    return (o, dt) => { const w = pu.G.rotation.y; V.rotation.y = .6 * Math.sin(w) - w; t += dt; H.rotation.z = t * .35; Q.forEach((q, i) => { const a = t * 1.4 + i * 2.1; q.position.set(Math.cos(a) * (.13 - i * .015), .2 - i * .05 + Math.sin(t * 2 + i) * .012, Math.sin(a) * (.13 - i * .015)); q.rotation.set(t + i, t * .7, 0); }); };
  },
  orbit(B, L, mats, pu) { const A = in3(B, pu), R = lam3(mats, '#c8a0ff', {emissiveIntensity:.8, transparent:true, opacity:.75}), Q = ['#ff90d0', '#80c0ff', '#ffe090', '#a080ff'].map((c, i) => add3(A, SPH3(), lam3(mats, c, {emissiveIntensity:.6}), 0, 0, 0, Array(3).fill(.045 + i * .012))), r = [0, 1].map(i => add3(A, new THREE.TorusGeometry(.62 + i * .13, .008, 5, 60), R, 0, .5, 0)); let t = 0; return (o, dt) => { t += dt; r[0].rotation.set(1.3 + Math.sin(t * .5) * .2, t * .3, 0); r[1].rotation.set(1.8, -t * .25, .4); Q.forEach((q, i) => { const a = t * (1.1 - i * .14) + i * 1.9; q.position.set(Math.cos(a) * (.6 + i * .06), .5 + Math.sin(a * 1.3) * .16, Math.sin(a) * (.6 + i * .06)); }); }; },
};

// ---------- 인형 한 벌 ----------
const PUP3 = new Map(); let tick3 = 0;
const ready3 = L => { if (typeof THREE === 'undefined') return false; let ok = 1; const q = n => { if (!need3(n)) ok = 0; }; if (L.fn) return typeof THREE !== 'undefined'; for (const [n] of L.p) q(n); if (!L.own) q(RIG3[L.rig || 'M']); if (L.r) q(L.r[0]); if (L.l) q(L.l[0]); if (L.add === 'rider') { q('necro'); q('rigM'); } return ok; };
function make3(L) {  // G: 놓는 자리, B: 크기·발 높이를 맞춘 몸
  const G = new THREE.Group(), B = new THREE.Group(), mats = [], pu = {L, G, B, mats, cur:{}, act:{}, a:null, x:0, y:0, v:0, seen:0, n:0}; G.add(B); G.rotation.order = 'YXZ';
  if (L.fn) { pu.fn = FN3[L.fn](B, L, mats); } else {
    const m0 = MD3.get(L.p[0][0]), h = m0.h, bones = {}, bs = h.B.map(q => { const b = new THREE.Bone(); b.name = bn3(q[0]); bones[b.name] = b; b.position.set(q[2], q[3], q[4]); b.quaternion.set(q[5], q[6], q[7], q[8]); b.scale.set(q[9], q[10], q[11]); return b; });
    h.B.forEach((q, i) => (q[1] < 0 ? B : bs[q[1]]).add(bs[i])); pu.bones = bones; pu.sk = [];
    for (const [n, only, hue] of L.p) { const m = MD3.get(n), mt = mat3d(m, hue), o = new THREE.SkinnedMesh(geo3d(m, only, hue), mt), S = new THREE.Skeleton(m.h.B.map(q => bones[bn3(q[0])] || bs[0]), m.h.B.map((_, i) => new THREE.Matrix4().fromArray(m.h.ib, i * 16))); o.bind(S, new THREE.Matrix4()); mats.push(mt); pu.sk.push(S); B.add(o); }
    for (const [q, b] of [[L.r, 'handslot_r'], [L.l, 'handslot_l']]) if (q && bones[b]) { const m = MD3.get(q[0]), mt = mat3d(m, q[2]), o = new THREE.Mesh(geo3d(m, null, q[2]), mt); o.scale.setScalar(q[1]); bones[b].add(o); mats.push(mt); (pu.hold ||= []).push([mt, o]); }
    const k = L.own ? 1 / (h.bb[4] - h.bb[1]) : L.rig === 'L' ? 1 / 2.75 : 1 / 2.35; pu.k = k; pu.foot = L.own ? -h.bb[1] : 0; B.scale.setScalar(k); B.position.y = pu.foot * k;
    pu.C = L.own ? m0.C : MD3.get(RIG3[L.rig || 'M']).C; pu.mix = new THREE.AnimationMixer(B); if (L.add) pu.fn = ADD3[L.add](B, L, mats, pu);
  }
  if (L.glow) for (const m of mats) if (m.map) { m.emissiveMap = null; m.emissive.set(L.glow); m.emissiveIntensity = .4; }
  for (const m of mats) { if (L.al) { m.transparent = true; m.opacity = L.al; } m.userData.o = m.opacity; m.userData.e = m.emissive?.clone(); m.userData.i = m.emissiveIntensity; }
  G.traverse(o => { if (o.isMesh) { o.frustumCulled = false; if (!o.material.userData.ghost) o.castShadow = o.receiveShadow = true; } }); return pu;
}
function free3(pu) { pu.G.removeFromParent(); pu.mix?.stopAllAction(); for (const s of pu.sk || []) s.dispose(); for (const m of pu.mats) m.dispose(); }
function play3(pu, half, name, once, dur) {  // half: L 하체, U 상체
  const c = pu.C?.[name]; if (!c || pu.cur[half] === name && !once) return; const a = pu.mix.clipAction(c[half]); const old = pu.act[half]; old?.fadeOut(once ? .06 : .14); a.reset().setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = true; a.timeScale = once && dur ? c.d / dur : 1; a.enabled = true; a.setEffectiveWeight(1); if (old) a.fadeIn(once ? .05 : .14); a.play(); pu.act[half] = a; pu.cur[half] = once ? name + '!' : name;
}
// o: x, y 자리, h 띄운 높이, a 보는 방향, s 키, mv 되풀이 동작, rate 빠르기, one [동작, 고유 번호, 길이, 상체만], now, hurt, al, tx·tz 기울기, sx·sy 찌그러짐
function pose3(key, L, o) {
  let pu = PUP3.get(key); if (pu && pu.L !== L) { free3(pu); pu = null; } if (!pu) { if (!ready3(L)) return false; PUP3.set(key, pu = make3(L)); }
  const G = pu.G, dt = clamp((o.now - (pu.last ?? o.now)) / 1000, 0, .1), S = o.s; pu.last = o.now; pu.seen = tick3; if (o.sc !== G.parent) o.sc.add(G); G.visible = true;
  if (pu.a == null) pu.a = o.a; let da = (o.a - pu.a + 9.42478) % 6.283185 - 3.141593; pu.a += da * (dt ? 1 - Math.exp(-dt * (o.turn || 16)) : 0);
  G.position.set(o.x, o.h || 0, o.y); G.rotation.set(o.tx || 0, pu.a, o.tz || 0); G.scale.set(S * (o.sx || 1), S * (o.sy || 1), S * (o.sx || 1));
  if (pu.mix) {
    const one = o.one; if (one && one[1] !== pu.id && pu.C[one[0]]) { pu.id = one[1]; pu.end = o.now + one[2] * 1000; pu.half = one[3]; for (const q of one[3] ? ['U'] : ['L', 'U']) play3(pu, q, one[0], 1, one[2]); }
    const busy = o.now < pu.end; if (!busy || pu.half) play3(pu, 'L', o.mv); if (!busy) play3(pu, 'U', o.mv); for (const q of ['L', 'U']) if (pu.act[q] && !pu.cur[q].endsWith('!')) pu.act[q].timeScale = o.rate || 1; pu.mix.update(dt);
  }
  pu.fn?.(o, dt, pu);
  const f = o.hurt ? 1 : 0, al = o.al ?? 1; if (f !== pu.f || al !== pu.al || o.gl !== pu.gl) { pu.f = f; pu.al = al; pu.gl = o.gl; for (const m of pu.mats) { const u = m.userData; if (m.emissive) { m.emissive.copy(u.e); m.emissiveIntensity = u.i; if (f) { m.emissive.set('#ffffff'); m.emissiveIntensity = m.emissiveMap ? 1.5 : .6; } } m.transparent = u.o * al < 1; m.opacity = u.o * al; m.depthWrite = al > .3; } }
  return pu;
}
function sweep3() { for (const [k, p] of PUP3) if (p.seen !== tick3) { p.G.visible = false; if (p.seen < tick3 - 240) { free3(p); PUP3.delete(k); } } tick3++; }

// ---------- 게임의 캐릭터를 인형으로 ----------
const ang3 = (x, y) => Math.atan2(x, y);
const on3 = () => g === pen3;
function speed3(pu, x, y, dt) { if (dt > 0) { const v = hyp(x - pu.x, y - pu.y) / dt; pu.v += ((v > 400 ? 0 : v) - pu.v) * Math.min(1, dt * 10); } pu.x = x; pu.y = y; return pu.v; }
const tall3 = (e, L) => L.z ? Math.min(e.k === 'shade_' ? 70 : e.final ? 128 : 118, AT['b_' + e.k][3] * bossS(e) * STAND * L.z) : L.h * (e.boss ? bossS(e) * 1.05 : 1);  // 키. 머리가 화면 밖으로 나가지 않게 상한
function warm3(m) { for (const L of [...new Set([...Object.values(m.mobs || {}), m.boss?.k, ...En.map(e => e.k)])].map(k => k?.length && foe3({k})).concat(heroLook3(heroLook().k, heroLook().w))) if (L) ready3(L); }  // 맵에 들어올 때 미리 불러 둠
function mon3(e, now) {  // 몬스터·보스 한 마리. 그렸으면 true
  const L = foe3(e); if (!L || !on3()) return false; const still = halt > 0, pu = PUP3.get(e), t0 = pu?.last ?? now, S = tall3(e, L);
  if (pu && !still) speed3(pu, e.x, e.y, Math.min(.1, (now - t0) / 1000)); const v = pu?.v || 0, dx = e.hx ?? P.x - e.x, dy = still && pu ? 0 : P.y - e.y, ph = now / 1000 + (e.ph ??= Math.random() * 7), hq = still ? 0 : Math.max(0, 1 - (now - (e.hAt || -999)) / 220);
  const A = L.own ? ['atk', 'cast'].filter(k => pu?.C?.[k]) : L.atk || ['atk'], fast = v > 6, jump = e.jt > 0 ? Math.sin((1 - e.jt / .9) * Math.PI) * 73 : 0, al = Math.max(0, 1 - (now - (e.agAt || -999)) / 300), back = (e.kd || 0) * hq * hq, wind = e.cast > 0;
  if (pu && !still) {
    const go = (k, d) => { pu.ac = (pu.ac || 0) + 1; pu.one = [k, pu.ac, d]; }, atk = d => go(A[(pu.ac || 0) % A.length], d);
    if (wind && !(pu.pc > 0)) atk(Math.min(1.3, e.cast + .4)); else if (!e.boss && pu.pcd != null && e.cd > pu.pcd + .3) atk(.5); else if (!e.boss && !(now < pu.end) && now - (e.hAt || -999) < 60 && pu.C?.hit) go('hit', .3);
    pu.pc = e.cast; pu.pcd = e.cd;
  }
  const mv = !fast ? 'idle' : pu?.C?.[L.move] ? L.move : pu?.C?.run && (L.own || v > 26) ? 'run' : pu?.C?.walk ? 'walk' : 'idle';
  const got = pose3(e, L, {sc:W3.sc, x:e.x - (e.kx || 0) * back, y:e.y - (e.ky || 0) * back + 2, h:jump + (L.fly ? L.fly * (e.boss ? 1.4 : 1) + Math.sin(ph * 3) * 2 : 0) + Math.sin(al * Math.PI) * 14 + (e.boss ? 0 : Math.sin(hq * Math.PI) * 5), a:still && pu ? pu.a : !e.boss && e.fa != null && !(e.dash > 0) ? ang3(Math.cos(e.fa), Math.sin(e.fa)) : e.dash > 0 ? ang3(e.dvx, e.dvy) : ang3(dx, dy), turn:e.boss ? 7 : 12, s:S, mv, rate:mv === 'idle' ? 1 : clamp(v / (e.boss ? 45 : 30), .7, 2), one:pu?.one, now, wind,
    hurt:e.t > 0 || wind && !still && !e.aura && (now / 70 | 0) % 2, al:(e.ghost || e.psi > 0) ? .45 : 1, tx:e.dash > 0 ? .22 : e.open > 0 ? .2 : e.boss ? 0 : clamp(e.ky || 0, -1, 1) * hq * .45, tz:e.boss ? 0 : -clamp(e.kx || 0, -1, 1) * hq * .45, sx:1 + hq * (e.boss ? .025 : .2), sy:1 - hq * (e.boss ? .035 : .24)});
  return !!got;
}
function corpse3(f, now) {  // 쓰러지는 몸: 날아가며 넘어지고 땅으로 가라앉음
  const e = f.e, L = foe3(e), pu = L && on3() && PUP3.get(e); if (!pu) return false; const p = 1 - f.t / f.max, S = tall3(e, L), die = !!pu.C?.die, u = Math.max(0, p - .72) / .28;
  return !!pose3(e, L, {sc:W3.sc, x:f.X, y:f.Y, h:(e.boss ? 0 : 26 * Math.sin(Math.min(1, p * 1.6) * Math.PI)) - u * u * S * .5, a:pu.a, s:S * (1 - u * .3), mv:'idle', one:die ? ['die', 'die', f.max * .7] : null, now, tx:die ? 0 : -1.5 * Math.min(1, p * 2), hurt:p < .1 || e.boss && (now / 60 | 0) % 4 === 0});
}
function hero3(key, o, now) {  // o: drawHero에 넘기는 모습 + 몸놀림(st)
  const L = heroLook3(o.k, o.w), s = o.st, pu = PUP3.get(key), M = {sc:W3.sc, x:o.x, y:o.y, h:0, a:ang3(o.fx || 0, o.fy ?? 1), s:L.h * (o.s || 1), mv:o.walk ? 'run' : 'idle', rate:1.25, now, one:null, turn:22};
  if (s) {
    const near = near1(P.cls); if (pu) { if (s.atk > (pu.pa || 0) + .01) { pu.at = (pu.at || 0) + 1; pu.k1 = 0; } if (s.skAt && s.skAt !== pu.ps) { if (pu.ps != null || now - s.skAt < 200) { pu.at = (pu.at || 0) + 1; pu.k1 = 1; } pu.ps = s.skAt; } pu.pa = s.atk; if (pu.at) M.one = pu.k1 ? [near ? ['spin', 'heavy', 'wide'][pu.at % 3] : L.atk[0] === 'bow' ? 'bow' : pu.at % 2 ? 'raise' : 'shoot', pu.at, .42, o.walk] : [L.atk[pu.at % L.atk.length], pu.at, Math.max(.26, .24 + (near ? .06 : .1)), o.walk]; }
    const q = s.atk > 0 ? 1 - s.atk / .24 : 1, snap = s.atk > 0 ? Math.min(1, q * 6) * (1 - Math.max(0, q - .3) / .7) ** 2 : 0, hu = Math.max(0, 1 - (now - (s.hAt || -999)) / 260); M.x += (s.ax || 0) * snap * (near ? 9 : -3) + Math.sin(now / 18) * hu * 2; M.y += (s.ay || 0) * snap * (near ? 6 : -2);
    if (s.down > 0) { M.mv = 'lie'; M.one = null; } else if (s.roll > 0) { M.a = ang3(s.rx, s.ry); M.turn = 60; M.one = ['roll', 'r' + (pu ? pu.rl = pu.pr > 0 ? pu.rl : (pu.rl || 0) + 1 : 0), ROLL.t + .05]; } else if (air()) { M.mv = 'air'; M.h = s.fly > 0 ? Math.min(1, s.fly * 4, (1.6 - s.fly) * 5) * 30 : Math.min(1, s.awT * 3) * (14 + 3 * Math.sin(now / 300)); M.tx = o.walk ? .35 : 0; } else M.h = Math.max(0, o.cast || 0) * 6;
    if (pu) pu.pr = s.roll; M.hurt = hu > .55; M.al = s.inv > 0 && !(s.roll > 0) && (now / 60 | 0) % 2 ? .4 : 1;
  }
  const got = pose3(key, L, M); if (got && got.hold && o.w === 'sword') for (const [m] of got.hold) { const c = o.up >= 7 ? o.wc : '#ffffff', i = o.up >= 7 ? .5 + .25 * Math.sin(now / 120) : .16; m.emissive.set(c); m.userData.e = m.emissive.clone(); m.emissiveIntensity = m.userData.i = i; m.color.set(o.wt > 0 ? o.wc : '#ffffff').lerp(WHITE3 ||= new THREE.Color('#ffffff'), .45); }
  return !!got;
}
let WHITE3 = null;
const DEAD3 = {}, dead3L = hot => DEAD3[hot] ||= {p:[['palh', /_(Arm|Body|Head|Helmet)/, hot === '#b890ff' ? ['#8c6cff', 1.25] : [-8, .35, .22, 60, 320]]], h:1, r:null, atk:['punch'], hot, add:'eclipse', glow:hot === '#b890ff' ? '#1c0c38' : '#30140a'};
function star3(key, x, y, s, al, now, hot, a, one) {  // 흑점의 별. 그렸으면 true
  return !!(W3.on && pose3(key, dead3L(hot === '#b890ff' ? hot : '#ff9c4a'), {sc:W3.sc, x, y, h:(14 + Math.sin(now / 260) * 2.5) * s, a, s:76 * s, mv:'idle', one, now, al:Math.min(1, al), turn:20}));
}
const me3 = now => on3() && hero3(P, {...heroLook(), walk:st.walk, st, x:P.x, y:P.y}, now);
function bot3(b, now) {  // 공학자의 로봇
  const L = MOB3[b.k], pu = PUP3.get(b); if (!on3() || !L) return false; const T = b.k === 'titan' && titanPose(b.T); if (pu) { speed3(pu, b.x, b.y, Math.min(.1, (now - pu.last) / 1000)); const r = b.p ? Math.min(b.p.R, 0) : 0; if (T ? T[3] < -1 && !(pu.pr < -1) : r < -1.2 && !(pu.pr < -1.2)) { pu.ac = (pu.ac || 0) + 1; pu.one = [L.own ? 'atk' : L.atk[0], pu.ac, T ? .9 : .4]; } pu.pr = T ? T[3] : r; }
  const v = pu?.v || 0; return !!pose3(b, L, {sc:W3.sc, x:b.x, y:b.y, h:b.k === 'drone' ? 30 + Math.sin(now / 200 + b.a) * 3 : (T ? T[0] : b.h || 0) * STAND, a:b.k === 'drone' ? Math.sin(now / 900 + b.a) * .6 : ang3(b.fx || .01, T ? 1.2 : .5), s:L.h * (b.s || 1), mv:v > 6 ? 'run' : 'idle', rate:1.2, one:pu?.one, now, turn:12});
}

// ---------- 2D 화면(초상화·직업 고르기·잔상·보스전 윤곽선)에 쓰는 인형 사진 ----------
const SHOT3 = {map:new Map()};
function shot3(L, {a = 0, pitch = .25, face = 0, mv = 'idle', now = 0, live = 0, h = 1.35} = {}) {  // 투명 배경 정사각형 그림. live: 움직이는 장면이라 저장하지 않음
  if (W3.dead || !ready3(L)) return null; const id = live ? 0 : [a.toFixed(2), pitch, face, mv].join(), C = SHOT3.map.get(L) || SHOT3.map.set(L, {}).get(L); if (!live && C[id]) return C[id];
  if (!SHOT3.r) { try { SHOT3.r = new THREE.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true}); } catch { return null; } SHOT3.r.setSize(512, 512, false); const s = SHOT3.sc = new THREE.Scene(), d = new THREE.DirectionalLight('#fff0d8', 3); d.position.set(-2, 3, 4); s.add(d, new THREE.HemisphereLight('#d0e0ff', '#686058', 1.7)); SHOT3.cam = new THREE.OrthographicCamera(-.7, .7, .7, -.7, -20, 20); }
  const pu = C.pu ||= make3(L), s = SHOT3.sc, cam = SHOT3.cam, dt = live ? clamp((now - (pu.last || now)) / 1000, 0, .1) : 0; pu.last = now; s.add(pu.G); pu.G.rotation.y = a; if (pu.mix) { play3(pu, 'L', mv); play3(pu, 'U', mv); pu.mix.update(live ? dt : .4); } pu.fn?.({now}, dt, pu);
  const w = face ? .33 : h / 2, y = face ? .74 : .46; cam.left = -w; cam.right = w; cam.top = w; cam.bottom = -w; cam.updateProjectionMatrix(); cam.position.set(0, y + Math.sin(pitch), Math.cos(pitch)); cam.lookAt(0, y, 0); SHOT3.r.render(s, cam); s.remove(pu.G); if (live) return SHOT3.r.domElement;
  const c = paint3(160, 160, q => { q.imageSmoothingQuality = 'high'; q.drawImage(SHOT3.r.domElement, 0, 0, 160, 160); }); return C[id] = c;
}
function snap3(c, x, y, w, h = w) { const o = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.drawImage(c, x, y, w, h); g.imageSmoothingEnabled = o; }
function flat3(x, y, o) {  // 2D 화면에 주인공 한 장
  const L = heroLook3(o.k, o.w), s = o.s || 1, a = ang3(o.fx || 0, o.fy ?? 1), live = o.live, c = shot3(L, {a:live ? a + .35 : Math.round(a / .785) * .785, pitch:live ? .2 : .75, mv:o.walk ? 'run' : 'idle', live, now:performance.now()}); if (!c) return false;
  if (o.w || live) shadow(x, y + 3 * s, 6 * s); const w = 27 * s; snap3(c, x - w / 2, y + 5 * s - w * .845, w); return true;
}
function face3(k, x, y, s) { const c = shot3(heroLook3(k), {a:.25, pitch:.12, face:1}); if (!c) return false; snap3(c, x - s, y - 3 * s, 18 * s); return true; }
function cut3(c, n) {  // 보스전: 주인공만 따로 그려 2D 효과 위에 다시 얹음 (end3가 전체를 그리기 직전에 찍어 둠)
  const pu = PUP3.get(P); if (!pu || !pu.G.visible) return false; const r = W3.r, cam = W3.cam, bg = W3.sc.background, fog = W3.sc.fog, [X, Y, s] = proj3(P.x, P.y), k = W3.c.width / W3.w; for (const l of [W3.sun, W3.hemi, W3.flash, W3.torch]) l?.layers.enable(1);
  if (!pu.l1) { pu.l1 = 1; pu.G.traverse(o => o.layers.enable(1)); } W3.sc.background = null; r.shadowMap.autoUpdate = false; cam.layers.set(1); r.setClearColor(0, 0); r.render(W3.sc, cam); cam.layers.set(0); W3.sc.background = bg; r.shadowMap.autoUpdate = true;
  c.imageSmoothingEnabled = true; c.drawImage(W3.c, (X - 32 * s) * k, (Y - 42 * s) * k, 64 * s * k, 64 * s * k, 0, 0, n, n); return true;
}
