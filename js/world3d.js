'use strict';
// ---------- 입체 배경 (three.js): 땅·나무·절벽·물은 3D, 캐릭터는 도트 그림을 세운 판. 좌표는 게임 그대로 (x, 높이, y) ----------
// 테마별 분위기. sun·sky = [색, 세기], small = 빈터 장식, bush = 덤불 색, gr = 풀포기 양, torch = 주인공 주변만 밝은 어두운 곳, hot = 스스로 빛나는 물(용암)
const THEME3 = {
  field: {stone:['#6a5f7c', '#857a92', '#a79db2'], fog:'#b9d7a8', sun:['#fff0cc', 3.1], sky:['#bcd4ff', 1.15], gnd:'#5a6a48', small:'t_bush', bush:['#3f7a34', '#549238', '#76ae46'], gr:1, flower:1, beam:1, cloud:0.34, mote:['#a8d060', '#f0dc70', 16, -9, 2]},
  swamp: {stone:['#4c5638', '#66704a', '#838d5e'], fog:'#8d9874', near:.95, sun:['#eef2cc', 2.9], sky:['#bccab8', 1.45], gnd:'#4a5238', small:'t_bush', bush:['#4a5a2c', '#5f7034', '#7c8c44'], gr:1, cloud:0.25, mote:['#c8f070', '#90c050', 4, 3, 1.6]},
  snow:  {stone:['#7f95b8', '#a3b8d4', '#d4e2f2'], fog:'#dfe9f6', sun:['#fff6ea', 2.4], sky:['#c4d8ff', 1.25], gnd:'#a0b0d0', small:'t_mound', gr:.12, cloud:0.18, mote:['#ffffff', '#e8f2ff', 26, -24, 2]},
  desert:{stone:['#a8683c', '#c98450', '#e4a868'], fog:'#f3dca8', sun:['#fff0d0', 2.7], sky:['#ffe8c8', 1.05], gnd:'#b08850', small:'t_stone', gr:.12, beam:1, cloud:0.2, mote:['#fff0c0', '#e8c078', 95, -2, 1.3]},
  cave:  {stone:['#3c3650', '#544c6c', '#6e6488'], fog:'#171322', sun:['#90a0ff', .75], sky:['#7c8cd0', 1.05], gnd:'#302840', small:'t_shard', gr:0, torch:'#ffcf90', cloud:0, mote:['#8898e0', '#c8a0e8', 2, 3, 1.2]},
  ruins: {stone:['#6c6f62', '#8d9082', '#b4b6a6'], fog:'#c4d6bc', sun:['#fff4dc', 2.8], sky:['#c8dcf0', 1.1], gnd:'#6a7458', small:'t_bush', bush:['#4a6e40', '#628650', '#86a86a'], gr:.8, flower:1, beam:1, cloud:0.32, mote:['#c8dc90', '#f4ecc0', 13, -7, 1.8]},
  lava:  {stone:['#4a2a30', '#643c40', '#7e5050'], fog:'#46201c', sun:['#ffb488', 2.5], sky:['#e0a898', 1.7], gnd:'#702818', small:'t_pebble', gr:0, hot:1, cloud:0.2, mote:['#ffb040', '#ff6020', 9, 22, 1.8]},
  lab:   {stone:['#2c3e48', '#48606c', '#7c98a4'], fog:'#16282f', sun:['#d8f4ff', 2.1], sky:['#8cd0dc', 1.6], gnd:'#24504c', small:'t_flask', gr:0, hot:1, cloud:0, mote:['#60ffd0', '#80c0ff', 2, 8, 1.6]},
  castle:{stone:['#382c54', '#50407a', '#6c58a0'], fog:'#1e1430', sun:['#d0b4ff', 2.2], sky:['#a090e4', 1.7], gnd:'#48285c', small:'t_shardV', gr:0, hot:1, cloud:0.3, mote:['#c060ff', '#ff60a0', 5, 14, 1.8]},
  sky:   {stone:['#8490bc', '#b0bcdc', '#eef4ff'], fog:'#cfe4fa', sun:['#fff4d4', 3], sky:['#cfe4ff', 1.3], gnd:'#7c94a4', small:'t_puff', gr:.9, flower:1, hot:1, beam:1, cloud:.22, mote:['#ffffff', '#ffe9a0', 22, -4, 2]},
  sea:   {stone:['#1c4c68', '#34788c', '#70b8b8'], fog:'#125068', near:.9, sun:['#ecfaff', 2.5], sky:['#a0d4e8', 1.45], gnd:'#205068', small:'t_shell', gr:.1, beam:1, cloud:.42, mote:['#c0f8ff', '#80e0f0', 3, 20, 2.2]},
  clock: {stone:['#7a5240', '#a8764e', '#e4b470'], top:[1.05, .68, .56], roof:['t_roof3', 't_roof2', 't_roof'], fog:'#2c4a50', sun:['#ffe8c4', 3], sky:['#a8d4d8', 1.6], gnd:'#4c4a48', small:'t_cog', gr:0, hot:1, cloud:.2, mote:['#80f0d8', '#ffd890', 2, 6, 1.8]},
  book:  {stone:['#4a2c20', '#6e4430', '#9c6840'], top:[.5, .3, .2], shelf:1, hc:31, roof:['t_case', 't_case', 't_case'], out:'t_case', fog:'#241c3c', sun:['#fff0d4', 2.9], sky:['#d8d4ff', 1.35], gnd:'#6c5444', small:'t_tome', gr:0, hot:1, cloud:0, mote:['#ffe8a8', '#fff8e0', 2, 4, 1.6]},
  star:  {stone:['#2c2c5c', '#4c4a8c', '#8c86d0'], fog:'#100e2a', sun:['#ffe8d8', 2.6], sky:['#a098e8', 1.6], gnd:'#38307c', small:'t_shardS', gr:0, hot:1, cloud:.2, mote:['#fff0b0', '#b0a0ff', 1, 5, 2]},
};
const look3 = m => m.look ? m.look3 ||= {...THEME3[m.th], ...m.look} : THEME3[m.th];  // 맵 하나만 빛이 다를 때 (어제의 거리, 책 속 세상)
const LEAF3 = {t_pine:['#2c6136', '#38763a', '#4c9040'], t_round:['#3f7a34', '#549238', '#76ae46'], t_big:['#3f7a34', '#549238', '#76ae46'], t_snow:['#c2d2e6', '#e4edf8', '#ffffff'], t_snow2:['#5a8a48', '#dce8f4', '#ffffff'], t_gnarl:['#4c5a2a', '#63702f', '#84904a'], t_gild:['#b07820', '#e0ac38', '#ffe890'], t_blos:['#d080a0', '#f0b4cc', '#fff4f8'], t_maple:['#a82418', '#e04a24', '#ff9040'], t_maple2:['#c85414', '#f08a28', '#ffcc58']};
const W3 = {on:false, zoom:1, top:22, x:0, z:0, lx:0, lz:0, snap:1, dead:typeof matchMedia !== 'function' || typeof THREE === 'undefined', map:null};
const PITCH = .82, FOV = 28, STAND = 1 / Math.cos(PITCH);  // 내려다보는 각도(라디안). 세운 그림은 눌려 보이는 만큼 늘려 둠
const TIME3 = {value:0}, HERO3 = {value:null}, FOOT3 = {value:null}, CLOUD3 = {value:0};

const FACE3 = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); };  // 뒤집힌 판도 앞면과 똑같이 빛을 받게
const rng3 = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const tex3 = (img, rep) => { const t = new THREE.CanvasTexture(img); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const paint3 = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
// 재질 하나로 바람에 흔들림(sway)과 주인공을 가리는 부분 비쳐 보이기(xray)를 처리
function mat3(o, {sway = 0, xray = 0, push = 0} = {}) {  // push: 주인공이 지나가면 눕는 풀
  const m = new THREE.MeshLambertMaterial(o);
  m.onBeforeCompile = s => {
    s.uniforms.uT = TIME3; s.uniforms.uH = HERO3; s.uniforms.uF = FOOT3; s.uniforms.uC = CLOUD3;
    s.vertexShader = 'uniform float uT;\nuniform vec2 uF;\nvarying float vWZ;\nvarying float vWX;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      ${sway ? `float sp = position.x + position.z;
      #ifdef USE_INSTANCING
        sp += instanceMatrix[3][0] * .7 + instanceMatrix[3][2];
      #endif
      transformed.x += sin(uT * 1.7 + sp * .06) * (1. + .9 * sin(uT * .5 + sp * .012)) * max(0., position.y) * ${sway.toFixed(3)};` : ''}
      ${push ? `vec2 pd = position.xz - uF; float pl = max(.01, length(pd)); transformed.xz += pd / pl * max(0., 1. - pl / 17.) * max(0., position.y) * 1.1; transformed.y *= 1. - .5 * max(0., 1. - pl / 17.);` : ''}
      vec4 wz = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        wz = instanceMatrix * wz;
      #endif
      vWZ = wz.z; vWX = wz.x;`);
    FACE3(s);
    // 구름 그림자가 땅 위로 흘러감
    s.fragmentShader = 'uniform float uT;\nuniform float uC;\nvarying float vWZ;\nvarying float vWX;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float cs = sin(vWX * .012 - uT * .22 + 1.6 * sin(vWZ * .011 + uT * .06)) * sin(vWZ * .017 + vWX * .004 - uT * .1);
      diffuseColor.rgb *= 1. - uC * smoothstep(.1, .5, cs);`);
    if (xray) s.fragmentShader = 'uniform vec4 uH;\n' + s.fragmentShader.replace('void main() {', `void main() {
      if (vWZ > uH.z + 4. && distance(gl_FragCoord.xy, uH.xy) < uH.w && mod(floor(gl_FragCoord.x * .5) + floor(gl_FragCoord.y * .5), 2.) < 1.) discard;`);
  };
  m.customProgramCacheKey = () => sway + ',' + xray + ',' + push;
  return m;
}
// 삼각형 모으개: 사각형을 쌓아 한 덩어리 모양으로
function geo3() {
  const p = [], n = [], u = [], c = [], ix = [];
  return {
    quad(P, N, U, C = [1, 1, 1]) { const b = p.length / 3; P.forEach((v, i) => { p.push(...v); n.push(...(N[0].length ? N[i] : N)); u.push(...U[i]); c.push(...(C[0].length ? C[i] : C)); }); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); },
    add(g, u0, v0, col) { const b = p.length / 3, P = g.attributes.position, N = g.attributes.normal, T = g.attributes.uv;  // u0가 null이면 도형의 uv를 그대로
      for (let i = 0; i < P.count; i++) { p.push(P.getX(i), P.getY(i), P.getZ(i)); n.push(N.getX(i), N.getY(i), N.getZ(i)); u0 === null ? u.push(T.getX(i), T.getY(i)) : u.push(u0, v0); c.push(...col(P.getY(i))); } if (g.index) for (const i of g.index.array) ix.push(b + i); else for (let i = 0; i < P.count; i++) ix.push(b + i); },
    done() { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(ix); return g; },
  };
}
const leafTex = (cols, seed) => paint3(24, 16, c => {  // 왼쪽 16칸: 잎 뭉치, 오른쪽 8칸: 나무껍질. 캐릭터와 도트 크기가 비슷하게 작게 그림
  const r = rng3(seed);
  for (let k = 0; k < 90; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * 6.2, x = 8 + Math.cos(a) * d | 0, y = 8 + Math.sin(a) * d | 0; c.fillStyle = cols[k < 60 ? 0 : y > 9 ? 0 : k < 80 ? 1 : 2]; c.fillRect(x - 1, y, 3, 2); }  // 위쪽만 밝은 큼직한 잎 덩이
  for (let x = 0; x < 8; x++) for (let y = 0; y < 16; y++) { c.fillStyle = ['#4a3222', '#5e4029', '#745236'][(hs(x, y >> 2, 7) * 3) | 0]; c.fillRect(16 + x, y, 1, 1); }
});
const LEAFUV = [[.02, .02], [.65, .02], [.65, .98], [.02, .98]];
// 둥근 나무·덤불의 잎 덩어리 [x, 높이, z, 반지름]: 일부러 좌우가 다르게
const BOOK3 = ['#b8303c', '#2c50a8', '#2c7c5c', '#d89830', '#6c3c98', '#e4d0a4', '#8c2848', '#1c6c88'];  // 책 표지 색
const CROWN = {
  t_round:[[1, 33, -1, 9], [-8, 27, 1, 8], [8, 25, 3, 9], [-2, 23, 8, 7], [3, 26, -8, 8], [-11, 21, -5, 5], [13, 20, -2, 5]],
  t_big:[[-3, 53, 0, 12], [9, 47, 4, 11], [-14, 42, 3, 11], [16, 37, -2, 10], [2, 39, 12, 11], [-7, 36, -11, 11], [-21, 34, -3, 7], [12, 33, 12, 8]],
  t_gnarl:[[0, 30, 0, 10], [-11, 25, 2, 9], [11, 26, -1, 9], [1, 25, 10, 9], [-2, 26, -10, 8], [17, 21, 4, 5], [-17, 20, -4, 5]],
  t_gild:[[1, 35, -1, 9], [-9, 29, 1, 8], [9, 27, 3, 9], [-2, 24, 9, 7], [3, 28, -8, 8], [13, 22, -3, 5]],
  t_blos:[[-2, 32, 0, 10], [9, 29, 2, 8], [-11, 26, 2, 7], [2, 25, 9, 8], [0, 27, -9, 8], [-14, 21, -3, 5]],
  t_bush:[[-3, 3, 0, 5], [4, 2.5, 1, 4.5], [0, 5, -2, 4]],
};
CROWN.t_maple = CROWN.t_round; CROWN.t_maple2 = CROWN.t_big;
// 잎이 없는 것들: 바위·수정·기둥·고목. 각진 면마다 빛을 받게 하고, 아래는 lo 위는 hi 색
function rockGeo(kind) {
  const G = geo3(), r = rng3([...kind].reduce((a, c) => a * 31 + c.charCodeAt(0) & 65535, 7) + 1), C = c => new THREE.Color(c), jag = (g, a) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const h = k => hs(p.getX(i) * 9 | 0, p.getY(i) * 9 + p.getZ(i) * 77 | 0, k) - .5; p.setXYZ(i, p.getX(i) + h(1) * a, p.getY(i) + h(2) * a, p.getZ(i) + h(3) * a); } return g; };
  const part = (g, lo, hi, H, b = 1) => { if (g.index) g = g.toNonIndexed(); g.computeVertexNormals(); const a = C(lo), z = C(hi), v = (.88 + r() * .24) * b; G.add(g, null, 0, y => { const q = a.clone().lerp(z, clamp(y / H, 0, 1)); return [q.r * v, q.g * v, q.b * v]; }); };
  const ico = (R, x, y, z, sy = 1, j = 2.4) => jag(new THREE.IcosahedronGeometry(R, 1), j).scale(1, sy, 1).translate(x, y, z);
  const spike = (x, z, R, h, lean, lo, hi, H, b, n = 5) => part(new THREE.ConeGeometry(R, h, n).translate(0, h / 2, 0).rotateY(r() * 6).rotateZ(-lean * x * .05).rotateX(lean * z * .05).translate(x, -1, z), lo, hi, H, b);
  const cyl = (a, b, h, y, lo, hi, H, n = 9, x = 0) => part(new THREE.CylinderGeometry(a, b, h, n).translate(x, y, 0), lo, hi, H);
  const gem = (x, y, z, R, h, c0, c1, tilt) => part(new THREE.OctahedronGeometry(R, 0).scale(1, h / R, 1).translate(0, h * .6, 0).rotateZ(-tilt * x * .07).rotateX(tilt * z * .07).translate(x, y, z), c0, c1, y + h * 1.5, 1.35);
  const cluster = (n, R, h, c0, c1) => { gem(0, 0, 0, R, h, c0, c1, 0); for (let k = 0; k < n; k++) { const a = k / n * 6.283 + r(), d = R * 1.5; gem(Math.cos(a) * d, -1, Math.sin(a) * d, R * .65, h * (.4 + r() * .35), c0, c1, 1.6); } };
  const bare = (lo, hi) => { const go = (x, y, z, dx, dy, dz, L, R, n) => { const v = new THREE.Vector3(dx, dy, dz).normalize(), g = new THREE.CylinderGeometry(R * .55, R, L, n ? 5 : 3, 1, true).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v)).translate(x, y, z); part(g, lo, hi, 36); if (n) for (let k = 0, m = n > 2 ? 4 : 2, o = r() * 6; k < m; k++) { const a = o + k * 6.283 / m + r(); go(x + v.x * L * .93, y + v.y * L * .93, z + v.z * L * .93, v.x * .6 + Math.cos(a) * .8, v.y * .7 + .35, v.z * .6 + Math.sin(a) * .8, L * (.62 + r() * .2), R * .56, n - 1); } }; go(0, 0, 0, .08, 1, .05, 14, 4, 3); for (let k = 0; k < 4; k++) { const a = k * 1.57 + r(); go(Math.cos(a) * 2, 2.5, Math.sin(a) * 2, Math.cos(a), -.35, Math.sin(a), 7, 1.7, 0); } };
  ({
    t_bare:() => bare('#4a2c28', '#96543c'), t_bareV:() => bare('#2c1e44', '#6a4a96'),
    t_crag:() => { part(ico(10, -2, 7, 0, .95), '#9c5c38', '#e6b070', 26); part(ico(7, 7, 5, 4, .9), '#9c5c38', '#dca060', 22); part(ico(7, -1, 17, -2, 1), '#b87848', '#ecbc80', 26); },
    t_rockT:() => { cyl(9.5, 11.5, 7, 3.5, '#8c4c34', '#b87048', 9, 9); cyl(9, 10, 6, 10, '#a86040', '#cc8a58', 14, 9); part(new THREE.CylinderGeometry(7.6, 9.6, 5, 9).translate(.6, 15.5, 0), '#c88654', '#e8b880', 18); },
    t_rockG:() => { part(ico(9.5, -1, 6, 0, .95), '#565e50', '#a2aa98', 24); part(ico(6, 8, 4, 4, .9), '#565e50', '#959e8a', 18); part(ico(6.5, -2, 16, -1, 1), '#747c6c', '#bcc4b2', 24); },
    t_rockG2:() => { part(ico(11, 0, 9, 0, 1), '#4c5048', '#98a090', 21); part(ico(5, 9, 3, 5, .9), '#4c5048', '#80887a', 14); },
    t_spike:() => { for (const [x, z, R, h] of [[0, 0, 6, 34], [-6, 2, 5, 24], [6, -1, 5, 27], [3, 6, 4.5, 17], [-4, -5, 4.5, 21], [-8, 6, 3.5, 11], [9, 5, 3.5, 13]]) spike(x, z, R, h, .9, '#38282c', '#7e7470', 34); },
    t_spikeV:() => { for (const [x, z, R, h] of [[0, 0, 6, 38], [-6, 2, 5, 26], [6, -1, 5, 30], [3, 6, 4.5, 18], [-4, -5, 4.5, 23], [-8, 6, 3.5, 11], [9, 5, 3.5, 14]]) spike(x, z, R, h, .9, '#2c2444', '#7468a8', 38); },
    t_ore:() => { part(ico(10, 0, 7, 0, .95), '#2c4c60', '#5c94a8', 20); part(ico(6, 7, 4, 4, .9), '#2c4c60', '#4c8498', 16); for (const [x, y, z] of [[-4, 13, 5], [4, 14, 3], [0, 9, 9], [8, 7, 8], [-8, 8, 4], [0, 16, -2]]) part(new THREE.OctahedronGeometry(2.4).scale(1, 1.4, 1).translate(x, y, z), '#e860a0', '#ffa8d4', 18, 1.5); },
    t_cryst:() => cluster(5, 3.6, 15, '#2c80a8', '#a8f0ff'), t_cryst2:() => cluster(5, 3.6, 15, '#b03c80', '#ffb8e0'), t_shard:() => cluster(3, 1.6, 6, '#6a9c28', '#e4f47c'), t_shardV:() => cluster(3, 1.6, 6, '#7c3cc0', '#f0a8ff'),
    t_ice:() => { part(ico(11, 0, 7, 0, .9, 1.4), '#2c6c88', '#8cd0e8', 15); part(ico(10, 0, 11, -.5, .75, 1.4), '#c4dcf0', '#ffffff', 16); },
    t_mound:() => { part(ico(5, 0, 1, 0, .7, 1), '#b0c4dc', '#ffffff', 5); part(ico(3, 5, .6, 2, .7, .8), '#b0c4dc', '#ffffff', 4); }, t_stone:() => { part(ico(4, 0, 1.5, 0, .75, 1.6), '#a8683c', '#e4b47c', 5); part(ico(2.4, 5, 1, 2, .8, 1), '#a8683c', '#d8a068', 4); }, t_pebble:() => { part(ico(3.6, 0, 1.2, 0, .8, 1.6), '#3c2428', '#80585a', 5); part(ico(2.2, 4, 1, 3, .8, 1), '#3c2428', '#74504e', 4); },
    t_coil:() => { cyl(9, 10, 6, 3, '#2c3e48', '#6c8894', 8, 8); cyl(4.4, 5, 32, 21, '#5a3018', '#8c4c24', 38, 9); for (let k = 0; k < 9; k++) part(new THREE.CylinderGeometry(5.9, 5.9, 1.7, 10).translate(0, 8 + k * 3.3, 0), '#d8803c', '#ffb070', 38); part(new THREE.TorusGeometry(8.5, 3.2, 6, 14).rotateX(1.57).translate(0, 40, 0), '#7cc8d8', '#e8ffff', 44, 1.25); part(new THREE.IcosahedronGeometry(3.4, 0).translate(0, 45, 0), '#80f0ff', '#ffffff', 48, 1.6); },
    t_vat:() => { cyl(10.5, 11.5, 7, 3.5, '#24343c', '#6c8894', 9, 10); cyl(9, 9, 26, 20, '#128a70', '#50ffc8', 34, 12); part(ico(4.4, 1, 19, 6.2, 1.5, 1.6), '#0c5c4c', '#1c8c74', 26); for (const [a, y] of [[.4, 26], [1.1, 15], [2, 29], [2.7, 21], [1.5, 31]]) part(new THREE.IcosahedronGeometry(1.1, 0).translate(Math.cos(a) * 8.8, y, Math.sin(a) * 8.8), '#d0fff0', '#ffffff', 30, 1.4); cyl(10.5, 10.5, 5, 35, '#48606c', '#a0bcc8', 38, 10); cyl(3, 3, 5, 40, '#48606c', '#8fa3ac', 43, 7); },
    t_rack:() => { part(new THREE.BoxGeometry(19, 38, 13).translate(0, 19, 0), '#141e26', '#34485a', 38); for (let y = 0; y < 6; y++) { part(new THREE.BoxGeometry(16, 4.2, 1).translate(0, 6 + y * 5.8, 6.8), '#0c1418', '#1c2c36', 40); for (let k = 0; k < 5; k++) { const c = ['#40ffb8', '#ff6050', '#60c0ff'][(hs(k, y, 5) * 3) | 0]; part(new THREE.BoxGeometry(1.7, 1.7, .8).translate(-6 + k * 2.9, 6 + y * 5.8, 7.6), c, c, 40, 1.5); } } },
    t_board:() => { for (const x of [-11, 11]) part(new THREE.BoxGeometry(2, 34, 2).translate(x, 17, -1), '#5a3c24', '#9c7048', 34); part(new THREE.BoxGeometry(28, 19, 1.6).translate(0, 23, 0), '#8c6440', '#b08858', 34); part(new THREE.BoxGeometry(25, 16, 1).translate(0, 23, .8), '#1c4034', '#2c5c4c', 34); for (const [x, y, w] of [[-6, 28, 9], [4, 28, 5], [-3, 24.5, 15], [-7, 21, 7], [4, 21, 9], [-2, 17.5, 10]]) part(new THREE.BoxGeometry(w, 1.1, .5).translate(x, y, 1.6), '#e8fff4', '#ffffff', 34, 1.2); },
    t_flask:() => { part(new THREE.ConeGeometry(4, 6.5, 8).translate(0, 3.2, 0), '#20c890', '#a0ffe0', 7, 1.3); cyl(1.1, 1.1, 5, 7, '#a0c0c8', '#e0f8ff', 9, 6); },
    t_pillar:() => { const a = '#8c7468', b = '#dcc4ac'; part(new THREE.BoxGeometry(15, 5, 15).translate(0, 2.5, 0), a, b, 50); cyl(6.6, 7.2, 4, 7, a, b, 50); cyl(4.8, 5.4, 34, 25, '#a08478', '#ccb09c', 46, 10); cyl(7, 5.4, 4, 43, a, b, 44); part(new THREE.BoxGeometry(15, 4, 15).translate(0, 47, 0), a, '#ecd8b8', 46); },
    t_pillar2:() => { const a = '#8c7468', b = '#dcc4ac'; part(new THREE.BoxGeometry(15, 5, 15).translate(0, 2.5, 0), a, b, 40); cyl(6.6, 7.2, 4, 7, a, b, 40); cyl(4.9, 5.4, 15, 16, '#a08478', '#ccb09c', 34, 10); part(jag(new THREE.CylinderGeometry(3.4, 4.9, 6, 10), 2).rotateZ(.3).translate(-.6, 26, 0), '#a08478', '#dcc4ac', 30); part(new THREE.CylinderGeometry(4.8, 4.8, 9, 9).rotateZ(1.57).rotateY(.6).translate(9, 4, 8), a, b, 16); },
    // 2부: 대리석 기둥·구름 / 산호·해초·조개 / 별 수정·흑요석 비석·고리 행성
    t_marb:() => { const a = '#9ca8cc', b = '#ffffff'; part(new THREE.BoxGeometry(15, 5, 15).translate(0, 2.5, 0), a, b, 30); cyl(6.6, 7.2, 4, 7, '#c09040', '#ffe090', 9); cyl(4.8, 5.4, 34, 25, '#b4c0dc', '#ffffff', 40, 10); cyl(7, 5.4, 4, 43, '#c09040', '#ffe8a0', 46); part(new THREE.BoxGeometry(15, 4, 15).translate(0, 47, 0), a, b, 46); },
    t_puff:() => { for (const [x, y, z, R] of [[0, 3, 0, 5], [6, 2, 1, 3.6], [-6, 2, 1, 3.8], [1, 2, 5, 3.4]]) part(ico(R, x, y, z, .75, .8), '#c8d8f4', '#ffffff', 5, 1.1); },
    t_coral:() => bare('#f04870', '#ffd0b8'), t_coral2:() => { for (let k = 0; k < 9; k++) { const a = k * .7 + r(), d = k ? 4 + r() * 5 : 0, h = 14 + r() * 20, x = Math.cos(a) * d, z = Math.sin(a) * d; part(new THREE.CylinderGeometry(3.4, 1.8, h, 8, 1).translate(0, h / 2, 0).rotateZ(-x * .03).rotateX(z * .03).translate(x, 0, z), '#6c3098', '#e8a0ff', 30); part(new THREE.TorusGeometry(3, 1, 5, 9).rotateX(1.57).translate(0, h, 0).rotateZ(-x * .03).rotateX(z * .03).translate(x, 0, z), '#ffc0f0', '#fff0ff', 34, 1.2); } },
    t_kelp:() => { for (let k = 0; k < 9; k++) { const a = k * 2.4, d = 2 + k * .8, h = 26 + r() * 20, x = Math.cos(a) * d, z = Math.sin(a) * d, w = 1.7; let px = x, py = 0; for (let q = 0; q < 6; q++) { const nx = x + Math.sin(q * 1.3 + k) * 3, ny = h * (q + 1) / 6, c = C('#187048').lerp(C('#a8f080'), (q + 1) / 6), l = [c.r, c.g, c.b]; for (const o of [0, 1.57]) { const ox = Math.cos(o + a) * w, oz = Math.sin(o + a) * w; G.quad([[px - ox, py, z - oz], [px + ox, py, z + oz], [nx + ox, ny, z + oz], [nx - ox, ny, z - oz]], [0, .7, .7], [[0, 0], [1, 0], [1, 1], [0, 1]], l); } px = nx; py = ny; } } },
    t_shell:() => { part(new THREE.SphereGeometry(4, 8, 4, 0, 6.283, 0, 1.57).scale(1, .7, .8), '#d88c80', '#fff0e0', 3); part(new THREE.ConeGeometry(2, 5, 6).rotateZ(1.2).translate(6, 1.6, 2), '#e0b070', '#fff4d8', 4); },
    t_starc:() => { for (const [x, y, z, R, h, t] of [[0, 9, 0, 5.5, 17, 0], [-9, 3, 3, 3.6, 10, 1], [9, 4, 1, 3.4, 11, 1], [2, 2, 8, 3, 8, 1], [-3, 2, -7, 3, 9, 1]]) gem(x, y, z, R, h, x ? '#5838c8' : '#7048f0', x ? '#c8b0ff' : '#fff0ff', t); },
    t_shardS:() => cluster(3, 1.5, 5, '#6040d0', '#fff0b0'),
    t_obel:() => { part(new THREE.BoxGeometry(17, 4, 17).translate(0, 2, 0), '#1c1c3c', '#5450a0', 6); part(new THREE.CylinderGeometry(3.4, 6.4, 42, 4).rotateY(.785).translate(0, 25, 0), '#181838', '#4c48a0', 46); part(new THREE.ConeGeometry(3.6, 7, 4).rotateY(.785).translate(0, 49.5, 0), '#ffe090', '#ffffff', 52, 1.4); for (let k = 0; k < 5; k++) part(new THREE.BoxGeometry(4, 1.4, .8).translate((k % 2) * 1.4 - .7, 12 + k * 6.5, 4.9 - k * .42), '#c0a0ff', '#fff0ff', 40, 1.6); },
    t_orb:() => { cyl(3, 6, 8, 4, '#26264c', '#6c68b0', 9, 7); part(new THREE.IcosahedronGeometry(9, 1).translate(0, 25, 0), '#4c30b0', '#ffb8e0', 34, 1.15); for (const [t, q] of [[.5, '#ffe0a0'], [-.9, '#a0c8ff']]) part(new THREE.TorusGeometry(15, .9, 5, 22).rotateX(1.57 + t).rotateZ(t * .6).translate(0, 25, 0), q, '#ffffff', 60, 1.3); },
    // 태엽 도시: 반쯤 묻힌 톱니바퀴·증기관·시계 기둥·가로등·작은 톱니
    t_gear:() => { const gear = (R, n, w, x, y, z, a, b, c, d) => { const M4 = g0 => g0.rotateY(b).translate(x, y, z), S = new THREE.Shape(); for (let i = 0; i < n * 4; i++) { const q = (i + .5) * 6.2832 / (n * 4) + a, u = i % 4 < 2 ? R : R * .82; S[i ? 'lineTo' : 'moveTo'](Math.cos(q) * u, Math.sin(q) * u); } for (let i = 0; i < 5; i++) { const H = new THREE.Path(), q = i * 1.2566 + a; for (let k = 0; k < 6; k++) H[k ? 'lineTo' : 'moveTo'](Math.cos(q) * R * .47 + Math.cos(k * 1.0472) * R * .18, Math.sin(q) * R * .47 + Math.sin(k * 1.0472) * R * .18); S.holes.push(H); } part(M4(new THREE.ExtrudeGeometry(S, {depth:w, bevelEnabled:false}).translate(0, 0, -w / 2)), c, d, y + R); part(M4(new THREE.CylinderGeometry(R * .2, R * .2, w * 2, 8).rotateX(1.5708)), '#6c4a30', '#ffe0a0', y + R); };
      gear(15, 12, 4, 0, 9, 0, .1, .35, '#6a4428', '#e0a850'); gear(8, 9, 3, 11, 5, 7, .4, -.5, '#2c5c58', '#70c8b4'); },
    t_pipe:() => { for (const [x, z, h, R] of [[-6, 0, 34, 3.4], [2, -3, 26, 3], [8, 2, 18, 2.6]]) { part(new THREE.CylinderGeometry(R, R, h, 8, 1, true).translate(x, h / 2, z), '#7a3c24', '#e08850', 36); for (const y of [5, h * .55, h - 1]) part(new THREE.CylinderGeometry(R + 1.2, R + 1.2, 2.4, 8).translate(x, y, z), '#8c6030', '#ffd078', 36); } part(new THREE.CylinderGeometry(2.2, 2.2, 15, 8).rotateZ(1.5708).translate(1, 12, 0), '#7a3c24', '#d07c48', 36); part(new THREE.TorusGeometry(4, 1, 4, 9).translate(-6, 20, 5), '#1c7c70', '#70f0d8', 26, 1.2); part(new THREE.SphereGeometry(3.6, 9, 6).translate(2, 27, -3), '#8c6030', '#ffe0a0', 32); },
    t_clockp:() => { part(new THREE.BoxGeometry(12, 5, 12).translate(0, 2.5, 0), '#4c3430', '#9c7450', 8); part(new THREE.BoxGeometry(7, 26, 7).translate(0, 18, 0), '#5c3c30', '#a87048', 32); part(new THREE.BoxGeometry(3.4, 14, .8).translate(0, 19, 3.7), '#281c20', '#483430', 30); part(new THREE.CylinderGeometry(1.8, 1.8, .8, 10).rotateX(1.5708).translate(.8, 14, 4.2), '#e0a040', '#ffe8a0', 20, 1.3); part(new THREE.CylinderGeometry(8.6, 8.6, 6, 18).rotateX(1.5708).translate(0, 38, 0), '#7c5030', '#f0c060', 46); part(new THREE.CylinderGeometry(7, 7, 7, 18).rotateX(1.5708).translate(0, 38, 0), '#e8e0c8', '#ffffff', 44, 1.15); for (const [a, l] of [[.5, 5], [2.4, 3.6]]) part(new THREE.BoxGeometry(1.1, l, .6).translate(0, l / 2, 0).rotateZ(-a).translate(0, 38, 3.8), '#282028', '#282028', 44); part(new THREE.ConeGeometry(5, 6, 4).rotateY(.785).translate(0, 49, 0), '#1c6860', '#58c4b0', 52); },
    t_lampp:() => { cyl(4.4, 5.4, 4, 2, '#3c3440', '#7c6c70', 5, 8); cyl(1.3, 1.9, 32, 19, '#40343c', '#8c7470', 36, 7); part(new THREE.BoxGeometry(17, 1.4, 1.4).translate(0, 32, 0), '#5c4c50', '#a08880', 36); for (const x of [-7.4, 7.4]) { part(new THREE.SphereGeometry(3.6, 9, 7).translate(x, 27, 0), '#ffc050', '#fff4c0', 31, 1.5); part(new THREE.ConeGeometry(4, 3, 8).translate(x, 31, 0), '#5c4c50', '#a08880', 36); } for (const [x, c] of [[-4, '#e05848'], [0, '#f0c040'], [4, '#40b8a0']]) part(new THREE.ConeGeometry(1.8, 4.4, 3).rotateX(3.1416).translate(x, 29, 0), c, c, 36, 1.2); },
    ...Object.fromEntries([['t_roof', '#2a7c72', '#6cd0bc'], ['t_roof2', '#9c4c30', '#f0a068'], ['t_roof3', '#4c5c84', '#a0b8e0']].map(([k, lo, hi], n) => [k, () => {  // 집 지붕: 박공·굴뚝·불 켜진 창
      part(new THREE.BoxGeometry(34, 9, 26).translate(0, 4, 0), '#8c6c50', '#ecd0a0', 10); part(new THREE.CylinderGeometry(17.5, 17.5, 40, 3, 1).rotateZ(1.5708).scale(1, .72, .98).translate(0, 14, 0), lo, hi, 27); part(new THREE.BoxGeometry(41, 1.8, 2.6).translate(0, 26, 0), '#c08c40', '#ffe090', 27);
      part(new THREE.BoxGeometry(5, 13, 5).translate(n ? -11 : 10, 24, 5), '#7a5240', '#d09868', 32); part(new THREE.BoxGeometry(6.4, 2, 6.4).translate(n ? -11 : 10, 31, 5), '#5c4038', '#a8764e', 32); for (const x of [-10, 0, 10]) for (const z of [-13.2, 13.2]) part(new THREE.BoxGeometry(5, 5, .8).translate(x, 5, z), '#ffc860', '#fff0b0', 10, 1.4);
      if (n === 1) { part(new THREE.CylinderGeometry(5, 5, 3, 14).rotateX(1.5708).translate(0, 17, 11), '#c08c40', '#ffe090', 22); part(new THREE.CylinderGeometry(3.8, 3.8, 3.6, 14).rotateX(1.5708).translate(0, 17, 11), '#fff4dc', '#ffffff', 22, 1.2); part(new THREE.BoxGeometry(.9, 3, .6).translate(0, 18.3, 13), '#282028', '#282028', 22); part(new THREE.BoxGeometry(2.4, .9, .6).translate(1, 17, 13), '#282028', '#282028', 22); }
    }])),
    // 접힌 서고: 책장·책 더미·촛대·천구의·펼친 책 / 먹빛 밤: 대나무·홍등·갈대
    t_case:() => { const box = (w, h, d, x, y, z, a, b, H = 44, q = 1) => part(new THREE.BoxGeometry(w, h, d).translate(x, y, z), a, b, H, q); for (const x of [-15, 15]) box(2.4, 44, 13, x, 22, 0, '#4a2c20', '#8a5638'); for (const y of [1.5, 15, 28.5, 42]) box(31, 2.4, 13, 0, y, 0, '#5c3828', '#a06c44'); box(34, 2.6, 14, 0, 44.6, 0, '#5c3828', '#b07a4c'); box(35, 1.4, 15, 0, 44, 0, '#a87830', '#ffd070'); box(28, 42, 2, 0, 22, 0, '#241410', '#38201a');
      for (let j = 0; j < 3; j++) for (let x = -13.6, k = 0; x < 11.5; k++) { const w = 2.6 + r() * 3, h = 8 + r() * 3.6, c = BOOK3[(r() * BOOK3.length) | 0]; if (k !== 4 || j !== 1) box(w - .3, h, 11.4 + r(), x + w / 2, 2.8 + j * 13.5 + h / 2, 0, c, c, 44, 1.05); x += w; } },
    t_stack:() => { let y = 0; for (let k = 0; k < 7; k++) { const w = 21 - k * 1.7 + r() * 3, h = 3.6 + r() * 1.8, d = w * .74, a = (r() - .5) * 1.1, x = (r() - .5) * 3, z = (r() - .5) * 2, c = BOOK3[(k * 3 + 1) % 8], put = (g0, lo, hi, q) => part(g0.rotateY(a).translate(x, y + h / 2, z), lo, hi, 34, q); put(new THREE.BoxGeometry(w - 1.4, h - 1.2, d - .8).translate(.9, 0, 0), '#d8c498', '#fff4d8', 1); for (const s of [-1, 1]) put(new THREE.BoxGeometry(w, .9, d).translate(0, s * (h / 2 - .45), 0), c, c, 1.1); put(new THREE.BoxGeometry(1, h, d).translate(-w / 2 + .5, 0, 0), c, c, 1.25); y += h; }
      const B = (t, x) => part(new THREE.BoxGeometry(8, 1, 10).rotateZ(t).translate(x, y + 1.6, 0), '#e8d8b0', '#ffffff', y + 3, 1.1); B(.28, 3.8); B(-.28, -3.8); },
    t_candle:() => { cyl(6, 7.4, 3, 1.5, '#8a5a20', '#ffd070', 5, 8); cyl(1.5, 2.2, 28, 16, '#a87028', '#ffe090', 32, 7); for (const [x, z, y] of [[0, 0, 32], [-9, 0, 27], [9, 0, 27], [0, 8, 26]]) { if (x || z) part(new THREE.TorusGeometry(4.5, .9, 5, 8, 3.1416).rotateZ(3.1416).rotateY(z ? -1.5708 : 0).translate(x / 2, y - .5, z / 2), '#a87028', '#ffd880', 32); part(new THREE.CylinderGeometry(3, 1.8, 1.8, 8).translate(x, y, z), '#a87028', '#ffe090', 32); part(new THREE.CylinderGeometry(1.7, 1.9, 8, 7).translate(x, y + 5, z), '#e8dcc0', '#fffaf0', 38); part(new THREE.ConeGeometry(1.5, 5, 6).translate(x, y + 11.6, z), '#ff9a30', '#fff4b0', y + 13, 1.7); } },
    t_globe:() => { cyl(7, 9, 4, 2, '#5c3828', '#a06c44', 6, 8); cyl(1.6, 2.4, 12, 9, '#a87028', '#ffe090', 18, 7); part(new THREE.IcosahedronGeometry(8.6, 1).translate(0, 25, 0), '#1c3c90', '#70b0ff', 34); for (const [a, b] of [[.4, .2], [1.9, -.5]]) part(new THREE.TorusGeometry(12, .9, 5, 20).rotateX(a).rotateZ(b).translate(0, 25, 0), '#b87c28', '#ffe89c', 38, 1.2); for (const [x, y, z] of [[4, 30, 6], [-5, 27, 6.4], [1, 22, 8.6], [-6, 21, -5], [7, 24, -4]]) part(new THREE.OctahedronGeometry(1.2).translate(x, y, z), '#ffe890', '#ffffff', 34, 1.5); },
    t_tome:() => { part(new THREE.BoxGeometry(15, .9, 10).translate(0, .5, 0), '#a02c38', '#c84850', 2); for (const s of [-1, 1]) part(new THREE.BoxGeometry(6.8, 1.6, 9).rotateZ(s * -.16).translate(s * 3.5, 1.7, 0), '#e4d4ac', '#fffaf0', 3, 1.05); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) part(new THREE.BoxGeometry(4.4, .3, .7).rotateZ(s * -.16).translate(s * 3.5, 2.7, -2.6 + k * 2.4), '#5868a0', '#5868a0', 3); },
    t_bamboo:() => { for (let k = 0; k < 7; k++) { const a = k * 2.4, d = 1 + k * 1.3, h = 34 + r() * 18, x = Math.cos(a) * d, z = Math.sin(a) * d, L = g0 => g0.rotateZ(-x * .012).rotateX(z * .012).translate(x, 0, z); part(L(new THREE.CylinderGeometry(1.1, 1.5, h, 5, 1, true).translate(0, h / 2, 0)), '#24306c', '#8ca0f8', 50); for (let j = 1; j < 4; j++) part(L(new THREE.CylinderGeometry(1.8, 1.8, .9, 5).translate(0, h * j / 4, 0)), '#6070c8', '#c8d4ff', 50); for (let j = 0; j < 4; j++) { const q = j * 1.7 + k; part(L(new THREE.ConeGeometry(1.7, 13, 3).scale(1, 1, .3).translate(0, 6, 0).rotateZ(-1.9).rotateY(q).translate(0, h * (.62 + j * .12), 0)), '#3c50b0', '#a8b8ff', 50); } } },
    t_lantern:() => { cyl(4, 5, 3, 1.5, '#1c2040', '#4c5488', 4, 7); cyl(1.2, 1.7, 36, 19, '#1c2040', '#5c64a0', 38, 6); part(new THREE.BoxGeometry(22, 1.6, 1.6).translate(0, 36, 0), '#2c3264', '#7078b8', 38); for (const x of [-8.6, 8.6]) { part(new THREE.CylinderGeometry(.3, .3, 4, 4).translate(x, 34, 0), '#f0bc48', '#f0bc48', 38); part(new THREE.SphereGeometry(4.6, 9, 7).scale(1, 1.15, 1).translate(x, 27.5, 0), '#e02820', '#ff9048', 34, 1.6); for (const y of [22.4, 32.6]) part(new THREE.CylinderGeometry(2.6, 2.6, 1.4, 8).translate(x, y, 0), '#f0bc48', '#ffe898', 34, 1.2); part(new THREE.ConeGeometry(.9, 6, 4).rotateX(3.1416).translate(x, 19, 0), '#f0bc48', '#ff6040', 24, 1.2); } },
    t_reed:() => { for (let k = 0; k < 7; k++) { const a = k * .9, h = 7 + r() * 6; part(new THREE.ConeGeometry(.9, h, 3).translate(0, h / 2, 0).rotateZ(-Math.cos(a) * .35).rotateX(Math.sin(a) * .35).translate(Math.cos(a) * 2, 0, Math.sin(a) * 2), '#2c3880', '#a0b0ff', 11); } },
    t_cog:() => { for (const [x, z, R, c] of [[0, 0, 3.6, '#e0a850'], [5, 3, 2.2, '#70c8b4']]) { part(new THREE.CylinderGeometry(R, R, 1.6, 8).translate(x, 1, z), '#7c5030', c, 2); for (let k = 0; k < 8; k++) part(new THREE.BoxGeometry(R * .7, 1.4, R * .4).rotateY(k * .785).translate(x + Math.cos(k * .785) * R * 1.05, 1, z - Math.sin(k * .785) * R * 1.05), '#7c5030', c, 2); part(new THREE.CylinderGeometry(R * .35, R * .35, 2.2, 6).translate(x, 1.2, z), '#3c2c28', '#5c4438', 3); } },
    t_palm:() => { let x = 0; for (let k = 0; k < 7; k++) { x += k * .28; cyl(2.2 - k * .1, 3 - k * .12, 5.4, 2.6 + k * 5, k % 2 ? '#8c5434' : '#a4683c', k % 2 ? '#a4683c' : '#bc8048', 36, 7, x); }
      for (let k = 0; k < 9; k++) { const a = k * 6.283 / 9 + r() * .4, c = Math.cos(a), q = Math.sin(a), col = v => { const t = C(k % 3 ? '#4c9438' : '#86b43c'); return [t.r * v, t.g * v, t.b * v]; }; let px = x, py = 36, pz = 0, w = 1.4; for (const [d, h, ww, v] of [[7, 3, 4.4, 1.15], [7, -2, 4, 1], [6, -6.5, .4, .8]]) { const X = px + c * d, Y = py + h, Z = pz + q * d; for (const o of [-1, 1]) G.quad([[px, py, pz], [X, Y, Z], [X - q * ww * o, Y - 2, Z + c * ww * o], [px - q * w * o, py - (d === 7 && h === 3 ? 0 : 2), pz + c * w * o]], [c * .3, .9, q * .3], [[0, 0], [1, 0], [1, 1], [0, 1]], col(o > 0 ? v : v * .82)); px = X; py = Y; pz = Z; w = ww; } }
      for (const a of [1, 3, 5]) part(ico(2, x + Math.cos(a) * 3, 33.5, Math.sin(a) * 3, 1, .5), '#6c3c24', '#8c5434', 36); },
  })[kind]();
  return G.done();
}
let NOISE3 = null; const noise3 = () => NOISE3 ||= tex3(paint3(16, 16, c => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = 214 + (hs(x >> 1, y, 8) * 3 | 0) * 20; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x, y, 1, 1); } }), 1);
function treeGeo(kind) {
  const G = geo3(), pine = 't_pine t_snow t_snow2'.includes(kind), r = rng3({t_round:23, t_big:37, t_bush:51, t_gnarl:67}[kind] || 11), V = (...a) => new THREE.Vector3(...a), up = V(0, 1, 0), big = kind === 't_big' || kind === 't_maple2', H = big ? 64 : pine ? 52 : kind === 't_bush' ? 9 : 42;
  const leaf = (pos, nor, s) => {  // 바깥을 보는 잎 뭉치 한 장
    const a = V().crossVectors(up, nor).normalize(), b = V().crossVectors(nor, a), q = r() * 6.283, A = a.clone().multiplyScalar(Math.cos(q)).addScaledVector(b, Math.sin(q)), B = a.multiplyScalar(-Math.sin(q)).addScaledVector(b, Math.cos(q));
    const l = nor.clone().addScaledVector(up, .35).normalize(), sh = .62 + .45 * clamp(pos.y / H, 0, 1);
    G.quad([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const v = pos.clone().addScaledVector(A, i * s).addScaledVector(B, j * s); return [v.x, v.y, v.z]; }), [l.x, l.y, l.z], LEAFUV, [sh, sh, sh]);
  };
  const th = big ? 34 : 20; if (kind !== 't_bush') G.add(new THREE.CylinderGeometry(big ? 3 : 1.8, big ? 4.6 : 2.8, th, 7).translate(0, th / 2, 0), .84, .5, () => [1, 1, 1]);
  if (kind === 't_gnarl') for (let k = 0; k < 6; k++) { const a = k * 1.05; G.add(new THREE.ConeGeometry(1.7, 11, 5).rotateZ(-1.95).translate(5, 2.2, 0).rotateY(a), .84, .5, () => [1.1, .85, .8]); }  // 드러난 뿌리
  if (pine) for (let t = 0; t < 4; t++) {
    const y0 = 9 + t * 10, R = 14 - t * 3, h = 17;
    G.add(new THREE.ConeGeometry(R * .85, h * .72, 8).translate(0, y0 + h * .36, 0), .33, .5, y => { const s = .35 + .4 * y / H; return [s, s, s]; });
    for (let k = 0, n = 11 - t * 2; k < n; k++) { const a = (k + r() * .5) / n * 6.283, d = V(Math.cos(a) * .85, .55, Math.sin(a) * .85).normalize(); leaf(V(Math.cos(a) * R * .72, y0 + 3 + r() * 2, Math.sin(a) * R * .72), d, 5.2 - t * .5); }
    if (t === 3) for (let k = 0; k < 4; k++) leaf(V(Math.cos(k * 1.57) * 1.6, y0 + 10, Math.sin(k * 1.57) * 1.6), V(Math.cos(k * 1.57), .3, Math.sin(k * 1.57)).normalize(), 3.6);
  } else for (const [x, y, z, R] of CROWN[kind]) {
    G.add(new THREE.IcosahedronGeometry(R * .8, kind === 't_gnarl' ? 0 : 1).scale(1, .85, 1).translate(x, y, z), .33, .5, y => { const s = .4 + .35 * y / H; return [s, s, s]; });
    for (let k = 0, n = 9 + R * .9 | 0; k < n; k++) { const Y = 1 - (k + .5) / n * 1.6, q = Math.sqrt(Math.max(0, 1 - Y * Y)), a = k * 2.4 + r() * .8, d = V(Math.cos(a) * q, Y, Math.sin(a) * q); leaf(V(x, y, z).add(V(d.x, d.y * .85, d.z).multiplyScalar(R * (.72 + r() * .3))), d, R * (.5 + r() * .22)); }
  }
  return G.done();
}
const TREE3 = {}, tree3 = k => TREE3[k] ||= k === 't_bush' || LEAF3[k] ? treeGeo(k) : rockGeo(k);  // 처음 쓸 때 만들어 계속 재사용
function init3() {
  const c = document.createElement('canvas'), r = W3.r = new THREE.WebGLRenderer({canvas:c, antialias:true, alpha:true, powerPreference:'high-performance'});
  c.style.cssText = 'position:absolute;display:none;border-radius:4px'; g2.canvas.before(c); W3.c = c;
  const v = W3.tone = document.createElement('div'); v.style.cssText = 'position:absolute;display:none;pointer-events:none;border-radius:4px'; c.after(v);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  W3.cam = new THREE.PerspectiveCamera(FOV, 1, 60, 2400); HERO3.value = new THREE.Vector4(); FOOT3.value = new THREE.Vector2(); W3.v = new THREE.Vector3(); W3.batch = new Map();
}
function build3(m) {
  const T = look3(m), sc = new THREE.Scene(), W = m.w * TS, H = m.h * TS, at = (i, j) => (m.m[j] || '')[i], HC = T.hc || 24, own = [], tx = (...a) => { const t = tex3(...a); own.push(t); return t; };
  const mesh = (geo, mat, cast, recv) => { const o = new THREE.Mesh(geo, mat); o.castShadow = cast; o.receiveShadow = recv; sc.add(o); own.push(geo, mat); return o; };
  sc.background = new THREE.Color(T.fog); sc.fog = new THREE.Fog(T.fog, 300, 900);
  W3.tone.style.background = 'radial-gradient(ellipse at 50% 45%,transparent 52%,#0a143088 125%)' + (T.beam ? ',linear-gradient(118deg,#ffe9a840,#ffe9a800 38%)' : '');
  sc.add(W3.hemi = new THREE.HemisphereLight(T.sky[0], T.gnd, T.sky[1])); sc.add(W3.flash = new THREE.PointLight('#fff', 0, 170, 0)); W3.snap = 1; W3.torch = null; if (T.torch) sc.add(W3.torch = new THREE.PointLight(T.torch, 2.6, 210, 0));
  const s = W3.sun = new THREE.DirectionalLight(T.sun[0], T.sun[1]); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -.0008; s.shadow.normalBias = .6;
  Object.assign(s.shadow.camera, {left:-300, right:300, top:300, bottom:-300, near:10, far:900}); sc.add(s, s.target);
  // 땅: 기존 바닥 그림을 그대로 입히고 물 자리는 움푹하게
  const img = tx(renderMap(m.m.map(r => r.replace(/no+/g, q => 'n'.repeat(q.length)).replace(/[,#Tho]/g, '.').replace(/~/g, '=')), tileOf(m))), wet = (i, j) => [[0, 0], [-1, 0], [0, -1], [-1, -1]].every(([a, b]) => at(i + a, j + b) === '~') ? -9 : 0;
  const shore = (i, j) => wet(i, j) ? [.3, .55, 1.3] : [1, 1, 1];  // 깊은 곳은 푸르게
  const G = geo3(), up = [0, 1, 0], uv = (x, z) => [x / W, z / H];
  for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const Q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]]; G.quad(Q.map(([a, b]) => [a * TS, wet(a, b), b * TS]), up, Q.map(([a, b]) => uv(a * TS, b * TS)), Q.map(([a, b]) => shore(a, b))); }
  const land = mat3({map:img, vertexColors:true}); mesh(G.done(), land, false, true);
  // 맵 바깥: 위와 옆은 언덕으로 솟아 골짜기처럼 보이게, 카메라 쪽(아래)은 평평하게
  const lawn = tx(paint3(64, 16, c => c.drawImage(ART, AT['lawn_' + tileOf(m)][0], AT['lawn_' + tileOf(m)][1], 64, 16, 0, 0, 64, 16)), 1), O = geo3(), M = 16;
  const hill = (i, j) => { const d = Math.max(-i, i - m.w, (-j) * 1.2, 0); return j > m.h ? 0 : d <= 0 ? 0 : Math.min(70, d * 6) * (.7 + .6 * hs(i >> 1, j >> 1, 9)); };
  for (let j = -M; j < m.h + M; j++) for (let i = -M; i < m.w + M; i++) if (i < 0 || j < 0 || i >= m.w || j >= m.h) {
    const Q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]], P = Q.map(([a, b]) => [a * TS, hill(a, b), b * TS]), a = new THREE.Vector3().subVectors(new THREE.Vector3(...P[1]), new THREE.Vector3(...P[0])).cross(new THREE.Vector3().subVectors(new THREE.Vector3(...P[2]), new THREE.Vector3(...P[0]))).normalize();
    G.k = (hs(i, j, 1) * 4 | 0) / 4; O.quad(P, [a.x, a.y, a.z], [[G.k, 0], [G.k, 1], [G.k + .25, 1], [G.k + .25, 0]]);
  }
  mesh(O.done(), mat3({map:lawn, vertexColors:true}), false, true);
  // 물결
  if (m.m.some(r => r.includes('~'))) {
    const t = W3.wave = tx(paint3(64, 64, c => { c.fillStyle = THC[tileOf(m)].w; c.fillRect(0, 0, 64, 64); for (let k = 0; k < 46; k++) { c.fillStyle = k % 3 ? THC[tileOf(m)].W : THC[tileOf(m)].f; c.fillRect(hs(k, 1, 2) * 58 | 0, hs(k, 5, 2) * 64 | 0, 3 + k % 5, 1); } }), 1); t.repeat.set(W / 64, H / 64);
    mesh(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2).translate(W / 2, -2.5, H / 2), T.hot ? new THREE.MeshBasicMaterial({map:t}) : mat3({map:t, transparent:true, opacity:.7}), false, true);
  } else W3.wave = null;
  // 절벽: 풀이 덮인 돌벽
  const C = geo3(), K = geo3(), [r0, r1, r2] = T.stone;
  for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) if (at(i, j) === '#') {
    const x = i * TS, z = j * TS, X = x + TS, Z = z + TS, bump = (a, b) => HC + (T.shelf ? 0 : hs(a, b, 6) * 5 | 0);
    const Q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]]; C.quad(Q.map(([a, b]) => [a * TS, bump(a, b), b * TS]), up, Q.map(([a, b]) => uv(a * TS, b * TS)), T.top || [1.08, 1.08, 1.08]);
    for (const [di, dj, a, b, n] of [[0, 1, [x, Z], [X, Z], [0, 0, 1]], [0, -1, [X, z], [x, z], [0, 0, -1]], [1, 0, [X, Z], [X, z], [1, 0, 0]], [-1, 0, [x, z], [x, Z], [-1, 0, 0]]]) if (at(i + di, j + dj) !== '#') {
      const ha = bump(a[0] / TS, a[1] / TS), hb = bump(b[0] / TS, b[1] / TS), u0 = (di ? j : i) / 2;
      K.quad([[a[0] + n[0] * 3, 0, a[1] + n[2] * 3], [b[0] + n[0] * 3, 0, b[1] + n[2] * 3], [b[0], hb, b[1]], [a[0], ha, a[1]]], n, [[u0, 1], [u0 + .5, 1], [u0 + .5, 1 - hb / 32], [u0, 1 - ha / 32]], [[.8, .8, .8], [.8, .8, .8], [1.3, 1.3, 1.3], [1.3, 1.3, 1.3]]);
    }
  }
  const rock = tx(paint3(32, 32, c => {
    if (T.shelf) {  // 벽이 통째로 책장: 두 단에 책등이 빼곡
      c.fillStyle = r0; c.fillRect(0, 0, 32, 32); c.fillStyle = '#f0bc48'; c.fillRect(0, 2, 32, 1); c.fillStyle = r2; c.fillRect(0, 3, 32, 1);
      for (const y of [17, 30]) { for (let x = 1, k = 0; x < 31; k++) { const w = 2 + hs(k, y, 1) * 3 | 0, h = 8 + hs(k, y, 2) * 4 | 0, b = BOOK3[hs(k, y, 3) * BOOK3.length | 0]; c.fillStyle = b; c.fillRect(x, y - h, Math.min(w, 31 - x), h); c.fillStyle = shade(b, 1.35); c.fillRect(x, y - h, 1, h); c.fillStyle = '#f8d880'; c.fillRect(x, y - h + 2, Math.min(w, 31 - x), 1); x += w + (hs(k, y, 4) < .2 ? 1 : 0); } c.fillStyle = r2; c.fillRect(0, y, 32, 1); c.fillStyle = r1; c.fillRect(0, y + 1, 32, 1); }
      return;
    }
    const pt = Array.from({length:15}, (_, k) => [hs(k, 1, 3) * 32, hs(k, 2, 3) * 32]), near = (x, y) => pt.map(([a, b], k) => { const u = Math.abs(x - a), v = Math.abs(y - b); return [hyp(Math.min(u, 32 - u), Math.min(v, 32 - v) * 1.3), k]; }).sort((a, b) => a[0] - b[0]);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {  // 불규칙한 바위: 가장 가까운 점끼리 한 덩이, 경계는 어둡게, 윗면은 밝게
      const [a, b] = near(x, y), edge = b[0] - a[0] < 1.6, lit = near(x, (y + 30) % 32)[0][1] !== a[1];
      c.fillStyle = edge ? shade(r0, .7) : lit ? r2 : hs(a[1], 4, 4) < .5 ? r0 : r1; c.fillRect(x, y, 1, 1);
    }
    c.fillStyle = THC[tileOf(m)].G; for (let x = 0; x < 32; x++) c.fillRect(x, 0, 1, 10 + hs(x, 3, 3) * 4 | 0);
  }), 1);
  if (m.m.some(r => r.includes('#'))) { mesh(C.done(), mat3({map:img, vertexColors:true}, {xray:1}), true, true); mesh(K.done(), mat3({map:rock, vertexColors:true}, {xray:1}), true, true); }
  // 나무: 게임 맵의 나무 칸 + 맵 바깥 숲
  const list = {}, d = new THREE.Object3D();
  for (let j = -M + 1; j < m.h + 7; j++) for (let i = -M + 1; i < m.w + M - 1; i++) {
    const out = i < 0 || j < 0 || i >= m.w || j >= m.h;
    const bush = !out && (at(i, j) === ',' && hs(i, j, 2) < .2 || at(i, j) === '~' && ![[0, 0], [1, 0], [0, 1], [1, 1]].some(([a, b]) => wet(i + a, j + b)));  // 물이 안 차는 좁은 물 칸은 막힌 곳이라 덤불로 표시
    if (!bush) if (out ? hs(i, j, 12) > (T.wild || .42) || m.links.some(l => Math.abs(l.y - j) < 2 && l.x % (m.w - 1) === 0 || Math.abs(l.x - i) < 2 && l.y % (m.h - 1) === 0) : at(i, j) !== 'T') continue;
    if (out && T.out && (i % 2 || j % 3)) continue; const edge = T.out && (out || i === 0 || j === 0 || i === m.w - 1 || j === m.h - 1); if (edge && !out && (i % 2 || j % (m.h - 1) && j % 3)) continue;  // 바깥까지 줄지어 늘어선 책장
    const k = bush ? T.small : edge ? T.out : treeAt(m, i, j), s = edge ? 1 : .8 + hs(i, j, 13) * .4; d.position.set(i * TS + 8 + (hs(i, j, 8) - .5) * 5, (out ? hill(i, j) : 0) - 1, j * TS + 9); d.rotation.y = edge ? 0 : k === 't_rack' || k === 't_board' ? (hs(i, j, 14) - .5) * .9 : hs(i, j, 14) * 6.283; d.scale.set(s, s * (.9 + hs(i, j, 15) * .25), s); d.updateMatrix(); (list[k] ||= []).push(d.matrix.clone());
  }
  // 책장은 높아서, 바로 뒤에 길이 있으면 사람을 가리므로 올리지 않음
  if (T.roof) for (let j = 2; j < m.h - 2; j += 3) for (let i = 2 + (j / 3 | 0) % 2; i < m.w - 2; i += 3) {  // 벽 위에 지붕을 얹어 집들이 늘어선 도시로
    if ([-1, 0, 1].some(a => [-1, 0, 1].some(b => at(i + a, j + b) !== '#')) || T.shelf && [2, 3, 4].some(b => j >= b && !'#T'.includes(at(i, j - b)))) continue; const q = hs(i, j, 17), s = .88 + hs(i, j, 18) * .3; d.position.set(i * TS + 8, HC - 1, j * TS + 8); d.rotation.y = q < .5 || T.shelf ? 0 : 1.5708; d.scale.set(s, s, s); d.updateMatrix(); (list[T.roof[q * 10 % 1 < .3 ? 0 : q * 10 % 1 < .65 ? 1 : 2]] ||= []).push(d.matrix.clone());
  }
  Object.entries(list).forEach(([k, L], n) => {
    const leaf = k === 't_bush' ? T.bush : LEAF3[k], mt = leaf ? mat3({map:tx(leafTex(leaf, 5 + n)), alphaTest:.5, vertexColors:true}, {sway:.03, xray:1}) : mat3({map:noise3(), vertexColors:true, side:k === 't_palm' || k === 't_kelp' ? THREE.DoubleSide : THREE.FrontSide}, {sway:k === 't_palm' ? .035 : k === 't_kelp' ? .09 : 0, xray:1}), o = new THREE.InstancedMesh(tree3(k), mt, L.length); own.push(mt, o);
    L.forEach((M4, q) => { o.setMatrixAt(q, M4); const v = .88 + hs(q, n, 16) * .24; o.setColorAt(q, new THREE.Color(v * 1.02, v, v * .9)); }); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; sc.add(o);
  });
  const bloom = tx(paint3(30, 12, c => ['#ffffff', '#ffd23e', '#e86a8a'].forEach((q, i) => {  // 옆에서 본 꽃 3종 (칸 10×12)
    const x = i * 10, p = (col, ...a) => { c.fillStyle = col; for (const [u, v, w, h] of a) c.fillRect(x + u, v, w, h); };
    p('#3c7a34', [5, 5, 1, 7], [3, 8, 2, 1], [2, 7, 1, 1], [6, 9, 2, 1], [8, 8, 1, 1]); p(shade(q, .78), [2, 3, 7, 2], [4, 5, 3, 1]); p(q, [2, 2, 2, 2], [7, 2, 2, 2], [4, 1, 3, 3]); p('#c98a1e', [5, 3, 1, 1]);
  })));
  // 꽃과 풀포기
  const F = geo3(), B = geo3(), stand = (S, x, z, w, h, U, c, y0) => { for (const q of [.6, -.6]) { const a = Math.cos(q) * w / 2, b = Math.sin(q) * w / 2; S.quad([[x - a, y0, z - b], [x + a, y0, z + b], [x + a, y0 + h, z + b], [x - a, y0 + h, z - b]], up, U, c); } };
  for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) {
    const t = at(i, j), top = t === '#' ? HC + 1 : 0; if (t !== '.' && t !== ',' && !top) continue;
    if (T.flower && t === ',' && hs(i, j, 2) >= .2 && hs(i, j, 2) < .5) for (let k = 0, q = hs(i, j, 4) * 3 | 0; k < 3; k++) { const x = (i + .2 + hs(i, j, 70 + k) * .6) * TS, z = (j + .2 + hs(i, j, 74 + k) * .6) * TS, h = 8 + hs(i, j, 78 + k) * 3; F.quad([[x - 4, 0, z], [x + 4, 0, z], [x + 4, h, z], [x - 4, h, z]], up, [[q / 3, 1], [q / 3 + 1 / 3, 1], [q / 3 + 1 / 3, 0], [q / 3, 0]]); }
    for (let k = 0; k < 3; k++) if (hs(i, j, 20 + k) < .42 * T.gr) { const v = .8 + hs(i, j, 30 + k) * .35; stand(B, (i + hs(i, j, 40 + k)) * TS, (j + hs(i, j, 50 + k)) * TS, 9, 5 + hs(i, j, 60 + k) * 4, [[0, 1], [1, 1], [1, 0], [0, 0]], [[v * .75, v * .75, v * .7], [v * .75, v * .75, v * .7], [v * 1.2, v * 1.2, v], [v * 1.2, v * 1.2, v]], top); }
  }
  mesh(F.done(), mat3({map:bloom, alphaTest:.5, vertexColors:true, side:THREE.DoubleSide}, {sway:.05, push:1}), true, false);
  mesh(B.done(), mat3({map:tx(paint3(16, 8, c => { for (let x = 1; x < 15; x += 2) { const h = 3 + hs(x, 1, 1) * 5 | 0; c.fillStyle = x % 4 > 1 ? THC[tileOf(m)].g : THC[tileOf(m)].G; c.fillRect(x, 8 - h, 1, h); c.fillRect(x + (x < 8 ? -1 : 1), 8 - h, 1, 2); } })), alphaTest:.5, vertexColors:true, side:THREE.DoubleSide}, {sway:.1, push:1}), false, true);
  build3big(m, mesh, tx);
  W3.sc = sc; W3.map = m; W3.own = own; for (const b of W3.batch.values()) sc.add(b.o);
}

// ---------- 건물과 소품: 2D 그림의 색과 생김새를 따라 입체로. big = [그림, 왼쪽 칸, 바닥 칸, 막는 폭, 막는 높이] ----------
const HOUSE3 = {  // 초가집·기와집: [지붕 어두운색, 중간, 밝은색, 용마루, 기둥, 벽]
  h_a:['#c2502c', '#e07038', '#f39a4a', '#ecd09a', '#c8622e', '#dcc088'], h_b:['#a82840', '#d23c48', '#ec7a40', '#ec7a40', '#c03444', '#ecd09a'],
};
const HOUSET = {snow:['#b4c8e0', '#e2ebf6', '#ffffff', '#f4f8ff', '#a85a38', '#dcc088'], lab:['#34505c', '#4c6c7a', '#7c9cac', '#a8c4d0', '#40586a', '#90b0bc'], sky:['#4870c0', '#6898e8', '#a0c8ff', '#ffe090', '#c8a050', '#f8f4ec'], sea:['#a83c60', '#d86080', '#ffa0a0', '#ffd8c0', '#30788c', '#a0d8d0'], star:['#282460', '#403c90', '#6c64c8', '#ffe0a0', '#50489c', '#8c84c8'], clock:['#1c6860', '#2c9084', '#58c4b0', '#ffd880', '#8a5a34', '#d8b888'], book:['#8c2434', '#c03c48', '#e87868', '#ffd880', '#6e4430', '#f0e0c0']};  // 테마마다 다른 지붕·벽 색
function build3big(m, mesh, tx) {
  if (!m.big) return;
  const S = geo3(), box = (w, h, d, x, y, z, c) => put(new THREE.BoxGeometry(w, h, d), x, y, z, c);  // S: 단색 부품을 한 덩어리로
  const put = (g, x, y, z, c, flat) => { const q = new THREE.Color(c); if (flat) { if (g.index) g = g.toNonIndexed(); g.computeVertexNormals(); } S.add(g.translate(x, y, z), null, 0, () => [q.r, q.g, q.b]); };
  const solid = (tex, f, one) => { const N = geo3(); f(N); mesh(N.done(), mat3({map:tx(tex), vertexColors:true, side:one ? THREE.FrontSide : THREE.DoubleSide}, {xray:1}), true, true); };
  for (const [k, bx, by, w, d] of m.big) {
    const x = bx * TS, W = w * TS, z1 = (by + 1) * TS - 2, z0 = z1 - Math.min(d, 3) * TS + 6, zc = (z0 + z1) / 2, xc = x + W / 2;
    if (HOUSE3[k]) {
      const [c0, c1, c2, cap, post, wall] = HOUSET[m.th] || HOUSE3[k], a = x + 3, b = x + W - 3, h = 28, top = h + 8 + (z1 - z0) * .42, o = 4, n = new THREE.Vector3(0, zc - z0 + o, top - h + 2).normalize();
      solid(paint3(64, 64, c => {  // 위 절반 지붕, 아래 절반 벽
        c.fillStyle = c1; c.fillRect(0, 0, 64, 32);
        for (let y = 0; y < 8; y++) for (let q = 0; q < 17; q++) { const X = q * 4 - y % 2 * 2, v = hs(q, y, 2); if (k === 'h_b') { c.fillStyle = v < .3 ? c2 : c0; c.fillRect(X, y * 4 + 3, 3, 1); c.fillRect(X + 3, y * 4 + 1, 1, 2); } else { c.fillStyle = v < .4 ? c0 : v < .7 ? c2 : c1; c.fillRect(X, y * 4 + (v * 3 | 0), 1, 3); c.fillRect(X + 2, y * 4 + 2, 1, 2); } }
        c.fillStyle = c0; c.fillRect(0, 30, 64, 2); c.fillStyle = post; c.fillRect(0, 32, 64, 32);
        for (const [X, V] of [[4, 10], [36, 12], [51, 9]]) { c.fillStyle = shade(wall, .8); c.fillRect(X, 38, V, 18); c.fillStyle = wall; c.fillRect(X + 1, 39, V - 2, 16); c.fillStyle = shade(wall, .85); c.fillRect(X + (V >> 1), 39, 1, 16); }
        c.fillStyle = shade(post, .5); c.fillRect(17, 40, 16, 24); c.fillStyle = '#14181c'; c.fillRect(19, 42, 12, 22); c.fillStyle = shade(post, .7); c.fillRect(0, 32, 64, 3); c.fillRect(0, 61, 17, 3); c.fillRect(33, 61, 31, 3);
      }), N => {
        N.quad([[a, 0, z1], [b, 0, z1], [b, h, z1], [a, h, z1]], [0, 0, 1], [[0, 1], [1, 1], [1, .5], [0, .5]]);
        for (const [q, s] of [[a, -1], [b, 1]]) { N.quad([[q, 0, z0], [q, 0, z1], [q, h, z1], [q, h, z0]], [s, 0, 0], [[.5, 1], [1, 1], [1, .5], [.5, .5]]); N.quad([[q, h, z0], [q, h, z1], [q, top - 1, zc], [q, top - 1, zc]], [s, 0, 0], [[.52, .92], [.56, .92], [.56, .9], [.52, .9]]); }
        for (const [z, s] of [[z1 + o, 1], [z0 - o, -1]]) N.quad([[a - o, h - 2, z], [b + o, h - 2, z], [b + o, top, zc], [a - o, top, zc]], [0, n.y, n.z * s], [[0, .5], [1, .5], [1, 0], [0, 0]]);
      });
      box(b - a + o * 2 + 2, 4, 6, xc, top, zc, cap); for (const q of [a - o, b + o]) box(5, 7, 7, q, top + 1, zc, shade(cap, 1.12)); box(b - a + o * 2, 2.5, 2.5, xc, h - 2, z1 + o, c0);
    } else if (k === 'h_c') {  // 목조 회관: 앞이 박공인 높은 A자 지붕
      const a = x + 3, b = x + W - 3, h = 24, top = 72, o = 5, sl = new THREE.Vector3(top - h, (b - a) / 2 + o, 0).normalize();
      solid(paint3(64, 128, c => {  // 위 절반 지붕 널판, 아래 절반 앞면
        for (let y = 0; y < 128; y++) { c.fillStyle = y % 6 === 5 ? '#5c3228' : ['#8a5038', '#96593e', '#7f4834'][hs(y / 6 | 0, 1, 5) * 3 | 0]; c.fillRect(0, y, 64, 1); } for (let q = 0; q < 30; q++) { c.fillStyle = '#6a3c2e'; c.fillRect(hs(q, 1, 1) * 60 | 0, hs(q, 2, 1) * 128 | 0, 4, 1); }
        c.fillStyle = '#b07a4c'; c.fillRect(0, 102, 64, 3); for (const q of [0, 14, 33, 60]) c.fillRect(q, 104, 4, 24); c.fillStyle = '#14181c'; c.fillRect(18, 108, 15, 20);
        for (const [X, Y] of [[24, 88], [34, 88], [44, 109]]) { c.fillStyle = '#5c3228'; c.fillRect(X, Y, 8, 10); c.fillStyle = '#f0dc9c'; c.fillRect(X + 1, Y + 1, 6, 8); c.fillStyle = '#5c3228'; c.fillRect(X + 2, Y + 3, 4, 1); c.fillRect(X + 2, Y + 6, 4, 1); }
      }), N => {
        const V = y => 1 - y / 72 * .5, U = q => (q - a) / (b - a);
        for (const [z, s] of [[z1, 1], [z0, -1]]) { N.quad([[a, 0, z], [b, 0, z], [b, h, z], [a, h, z]], [0, 0, s], [[0, s > 0 ? 1 : .3], [1, s > 0 ? 1 : .3], [1, s > 0 ? V(h) : 0], [0, s > 0 ? V(h) : 0]]); N.quad([[a, h, z], [b, h, z], [xc, top - 1, z], [xc, top - 1, z]], [0, 0, s], [[0, V(h)], [1, V(h)], [.5, .51], [.5, .51]]); }
        for (const [q, s] of [[a, -1], [b, 1]]) { N.quad([[q, 0, z0], [q, 0, z1], [q, h, z1], [q, h, z0]], [s, 0, 0], [[0, .3], [1, .3], [1, 0], [0, 0]]); const e = q + s * o, y = h - 6; N.quad([[e, y, z0 - o], [e, y, z1 + o], [xc, top, z1 + o], [xc, top, z0 - o]], [sl.x * s, sl.y, 0], [[0, .5], [1, .5], [1, 0], [0, 0]]); }
      });
      for (const s of [-1, 1]) { const dx = (b - a) / 2 + o, dy = top - h + 6, L = hyp(dx, dy); for (const z of [z1 + o, z0 - o]) put(new THREE.BoxGeometry(L + 3, 4, 3).rotateZ(-s * Math.atan2(dy, dx)), xc + s * dx / 2, h - 6 + dy / 2, z, '#b07a4c'); }
      box(6, 5, z1 - z0 + o * 2 + 6, xc, top + 1, zc, '#b88452'); box(3, 3, 9, x + 25, 27, z1 + 3, '#b07a4c');
    } else if (k === 'h_d') {  // 흙집: 배가 부른 둥근 벽에 기와 얹은 납작한 지붕
      const g = new THREE.LatheGeometry([[24, 0], [25, 8], [24, 18], [20, 27], [19, 34], [21, 37], [21, 40], [17, 40]].map(q => new THREE.Vector2(...q)), 18).rotateY(Math.PI).translate(xc, 0, zc + 1), t = tx(paint3(128, 40, c => {
        c.fillStyle = '#d8b680'; c.fillRect(0, 0, 128, 40); for (let q = 0; q < 90; q++) { c.fillStyle = q % 2 ? '#c89f6c' : '#e6ca98'; c.fillRect(hs(q, 1, 6) * 126 | 0, hs(q, 2, 6) * 40 | 0, 3, 1); } c.fillStyle = '#f0dcae'; c.fillRect(0, 0, 128, 5);
        for (let q = 0; q < 14; q++) { c.fillStyle = '#8c3c24'; c.fillRect(q * 9 + 3, 10, 5, 5); c.fillStyle = '#ea6a34'; c.fillRect(q * 9 + 4, 11, 3, 3); }
        c.fillStyle = '#a8784a'; c.fillRect(55, 20, 18, 20); c.fillStyle = '#14181c'; c.fillRect(57, 22, 14, 18); c.fillStyle = '#c04a28'; c.fillRect(77, 25, 6, 6); c.fillStyle = '#f4b060'; c.fillRect(45, 24, 6, 7); c.fillStyle = '#ea8a3c'; c.fillRect(47, 26, 2, 3);
      }));
      const uv = g.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setY(q, 1 - uv.getY(q)); mesh(g, mat3({map:t, side:THREE.DoubleSide}, {xray:1}), true, true);
      put(new THREE.CylinderGeometry(19, 19, 2, 18), xc, 37, zc + 1, '#c85a30', 1); for (let q = -2; q < 3; q++) box(4, 3, Math.sqrt(17 * 17 - q * q * 49) * 2, xc + q * 7, 38, zc + 1, '#ee7a3e'); box(24, 8, 4, xc, 25, zc + 26, '#d8552c'); box(20, 1, 1, xc, 26, zc + 28.5, '#f4b060');
    } else if (k === 'h_f' || k === 'h_g') {  // 오아시스 돔 집·돔 탑
      const h = k === 'h_g' ? 50 : 22, z = zc + 1, t = tx(paint3(128, 64, c => {
        c.fillStyle = '#efe4dc'; c.fillRect(0, 0, 128, 64); for (let q = 0; q < 70; q++) { c.fillStyle = q % 2 ? '#e2c898' : '#fbf4f0'; c.fillRect(hs(q, 1, 6) * 124 | 0, hs(q, 2, 6) * 64 | 0, 4, 1); }
        const dh = Math.round(64 * 17 / h); c.fillStyle = '#c0784c'; c.fillRect(55, 64 - dh, 18, dh); c.fillStyle = '#14181c'; c.fillRect(57, 66 - dh, 14, dh); for (const [X, Y] of h > 30 ? [[42, 26], [78, 16]] : [[42, 24], [80, 24]]) { const v = Math.round(64 * 8 / h); c.fillStyle = '#d8b070'; c.fillRect(X, Y, 7, v); c.fillStyle = '#b85c38'; c.fillRect(X + 1, Y + 1, 5, v - 2); c.fillStyle = '#14181c'; c.fillRect(X + 3, Y + 2, 2, v - 4); }
      })), g = new THREE.LatheGeometry([[22, 0], [21, h * .5], [20, h]].map(q => new THREE.Vector2(...q)), 16).rotateY(Math.PI).translate(xc, 0, z), uv = g.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setY(q, 1 - uv.getY(q)); mesh(g, mat3({map:t, side:THREE.DoubleSide}, {xray:1}), true, true);
      put(new THREE.CylinderGeometry(23, 21, 3, 16), xc, h, z, '#fbf4f0', 1); const D = [[23, 0], [24, 5], [21, 13], [14, 20], [6, 24], [2, 28], [0, 33]].map(q => new THREE.Vector2(...q)); put(new THREE.LatheGeometry(D.slice(0, 3), 16), xc, h + 1, z, '#7aa034', 1); put(new THREE.LatheGeometry(D.slice(2), 16), xc, h + 1, z, '#a8bc40', 1); for (let q = 0; q < 12; q++) { const a = q * .5236; put(new THREE.ConeGeometry(2, 5, 4).rotateX(Math.PI), xc + Math.sin(a) * 22.5, h - 3, z + Math.cos(a) * 22.5, '#ffffff'); }
    } else if (k === 'h_e') {  // 흙벽돌 집: 난간 두른 나무 옥상
      const h = 27, D = z1 - z0, w3 = W - 8; put(new THREE.CylinderGeometry(w3 / 2 / Math.SQRT1_2 * .94, w3 / 2 / Math.SQRT1_2, h, 4).rotateY(Math.PI / 4).scale(1, 1, D / w3), xc, h / 2, zc, '#e0c48c', 1); const a = w3 * .47, b = D * .47;
      box(a * 2 - 4, 1, b * 2 - 4, xc, h + .6, zc, '#b86c48'); for (let q = -3; q < 4; q++) box(a * 2 - 4, .5, .8, xc, h + 1.3, zc + q * b / 4, '#8c4c34'); for (const v of [-1, 1]) { box(a * 2 + 3, 5, 3.5, xc, h + 1.5, zc + v * b, '#f4ece4'); box(3.5, 5, b * 2, xc + v * a, h + 1.5, zc, '#f4ece4'); for (const u of [-1, 1]) box(6, 8, 6, xc + v * a, h + 2.5, zc + u * b, '#ffffff'); } box(10, 1, 8, xc + 10, h + 1.6, zc, '#40362c');
      box(17, 18, 3, x + 24, 9, z1, '#c0784c'); box(13, 16, 1, x + 24, 8, z1 + 1.6, '#14181c'); box(9, 7, 2, x + 43, 14, z1 - .6, '#8c4c34'); box(7, 5, 1, x + 43, 14, z1 + .5, '#20303a'); for (let q = 0; q < 9; q++) box(5, 2, .8, x + 8 + hs(q, 1, 9) * (W - 18), 4 + hs(q, 2, 9) * 18, z1 - .6, '#c8a468');
    } else if (k === 'p_well') { const z = z1 - 9, b = '#e8d0a0'; for (const v of [-1, 1]) { box(30, 9, 4, xc, 4.5, z + v * 9, b); box(4, 9, 16, xc + v * 13, 4.5, z, b); box(31, 2, 5, xc, 10, z + v * 9, '#fbf4f0'); box(5, 2, 16, xc + v * 13, 10, z, '#fbf4f0'); } box(24, 1, 15, xc, 7, z, '#5cd0ec'); box(8, .4, 1, xc - 3, 7.7, z + 2, '#e8fcff'); box(6, .4, 1, xc + 5, 7.7, z - 3, '#e8fcff');
    } else if (k === 'p_stall2') {  // 색색 천을 덮은 노점
      const z = z1 - 7; for (const v of [-1, 1]) for (const u of [-1, 1]) box(2.5, 24, 2.5, xc + v * 13, 12, z + u * 7, '#a05c38'); box(27, 2, 12, xc, 9, z, '#b87848'); ['#40b8d8', '#f0c060', '#d83848', '#d83848'].forEach((c, q) => { put(new THREE.BoxGeometry(8, 1.4, 20).rotateX(.3), xc - 12 + q * 8, 25 - q % 2, z, c); box(8, 4, 1, xc - 12 + q * 8, 20.5 - q % 2, z + 10, c); }); ['#d8a850', '#5cc0d8', '#e07048'].forEach((c, q) => put(new THREE.IcosahedronGeometry(2.4, 0), xc - 8 + q * 8, 12, z + 1, c, 1));
    } else if (k === 'p_lion') {  // 사자 석상
      const z = z1 - 8, w3 = '#f2ece8', e = '#dccab0', ico = (R, sx, sy, sz) => new THREE.IcosahedronGeometry(R, 1).scale(sx, sy, sz); box(26, 7, 17, xc, 3.5, z, '#e0c48c'); box(28, 2, 19, xc, 7.5, z, '#f0dcb0'); put(ico(8, 1.1, 1.15, .8), xc, 17, z - 2, e, 1); put(ico(9.5, 1.05, 1.05, .75), xc, 29, z - 1, e, 1); put(ico(6, 1, 1, .9), xc, 29, z + 4, w3, 1); box(5, 3.5, 3, xc, 26.5, z + 9, w3); box(2.4, 1.4, 1, xc, 28.6, z + 10, '#6c5648');
      for (const v of [-1, 1]) { put(ico(2.4, 1, 1, .6), xc + v * 7, 37, z, w3, 1); box(5, 13, 5, xc + v * 5.5, 14, z + 4, w3); box(6, 3.5, 7, xc + v * 5.5, 10, z + 6, '#ffffff'); box(1.6, 1.2, .8, xc + v * 2.6, 31, z + 9, '#4c4038'); }
    } else if (k === 'p_stat') {  // 광장의 수호 석상과 푸른 구슬
      const z = z1 - 6, ico = (R, sx, sy, sz) => new THREE.IcosahedronGeometry(R, 1).scale(sx, sy, sz);
      box(31, 5, 17, xc, 2.5, z, '#5f7468'); box(26, 4, 14, xc, 7, z, '#789082'); put(ico(10, 1.15, .8, .75), xc, 15, z - 1, '#62786a', 1); put(ico(6.5, 1, 1.1, 1), xc, 27, z - 1, '#74897a', 1); put(ico(2.6, 1, 1, 1), xc, 33.5, z - 1, '#62786a', 1);
      for (const s of [-1, 1]) { put(ico(4.5, 1, 1.3, 1), xc + s * 10, 18, z, '#74897a', 1); put(ico(4.5, 1.7, .7, 1), xc + s * 7, 11, z + 4, '#6b8073', 1); } box(6, 1, 1, xc, 27, z + 5.4, '#3c4c44'); put(ico(3.6, 1, 1, 1), xc, 15, z + 7.5, '#7ad8ff', 1); put(ico(1.4, 1, 1, 1), xc - 1, 17, z + 10, '#ffffff');
    } else if (k === 'p_stall') {  // 노점: 천막 + 물건 놓인 탁자
      const a = x + 3, b = x + W - 3, z = z1 - 14; for (const q of [a, b]) { box(3, 25, 3, q, 12.5, z1, '#8c4a2e'); box(3, 32, 3, q, 16, z, '#8c4a2e'); } box(b - a, 2, 12, xc, 11, z1 - 6, '#a86a40'); box(b - a - 2, 10, 9, xc, 5, z1 - 6, '#7c4630');
      for (let q = 0; q < 6; q++) { const v = (b - a + 6) / 6, u = a - 3 + v * (q + .5), c = q % 2 ? '#d8552c' : '#f0d8a0'; put(new THREE.BoxGeometry(v, 1.6, 23).rotateX(.36), u, 30, z1 - 6, c); box(v, 4, 1, u, 24.4 - q % 2, z1 + 5, c); }
      ['#d23c48', '#f0b040', '#5fae42', '#8f6ad0', '#ea8a3c'].forEach((c, q) => put(new THREE.IcosahedronGeometry(2.6, 0), a + 7 + q * 7, 14, z1 - 4 - q % 2 * 3, c, 1));
    } else if (k === 'p_crate') { box(13, 11, 11, xc, 5.5, z1 - 6, '#9a5a34'); box(14, 2.5, 12, xc, 11, z1 - 6, '#c07c46'); for (const q of [-5.5, 5.5]) box(2, 11, 12, xc + q, 5.5, z1 - 6, '#6c3c28'); box(3, 4, 1, xc, 9, z1 + .4, '#f0c850'); }
    else { const pot = k === 'p_pot', g = new THREE.LatheGeometry((pot ? [[4, 0], [7, 4], [7, 8], [4, 12], [5, 14], [3.5, 14], [3, 11], [0, 11]] : [[5.5, 0], [7, 4], [7, 9], [5.8, 13], [5, 13], [5, 11.5], [0, 11.5]]).map(q => new THREE.Vector2(...q)), 10); put(g, xc, 0, z1 - 6, pot ? '#c8703c' : '#a0603a', 1); if (!pot) for (const y of [3, 10]) put(new THREE.CylinderGeometry(7.2, 7.2, 1.4, 10, 1, true), xc, y, z1 - 6, '#5a3428'); }
  }
  mesh(S.done(), mat3({map:noise3(), vertexColors:true, side:THREE.DoubleSide}, {xray:1}), true, true);
}

// ---------- 도트 그림 세우기: drawMon·drawHero가 g에 그리는 그림을 가로채 3D 판으로 바꿈 ----------
// 새까만 외곽선은 3D 안에서 스티커처럼 보여서, 바로 옆 색을 어둡게 한 색으로 바꾼 사본을 씀
const softLine = im => paint3(im.width, im.height, c => {
  c.drawImage(im, 0, 0); const W = im.width, H = im.height, I = c.getImageData(0, 0, W, H), d = I.data, o = d.slice(), dk = i => o[i] + o[i + 1] + o[i + 2] < 150;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (o[i + 3] < 128 || !dk(i)) continue;
    let R = 0, G = 0, B = 0, n = 0, edge = 0;
    for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const X = x + u, Y = y + v, q = (Y * W + X) * 4; if (X < 0 || Y < 0 || X >= W || Y >= H || o[q + 3] < 128) edge = 1; else if (!dk(q)) { R += o[q]; G += o[q + 1]; B += o[q + 2]; n++; } }
    if (edge) { const f = n ? .42 / n : 0; d[i] = 14 + R * f; d[i + 1] = 12 + G * f; d[i + 2] = 20 + B * f; }
  }
  c.putImageData(I, 0, 0);
});
const STEX = new Map(), spriteTex = im => { if (!STEX.has(im)) STEX.set(im, tex3(im === ART ? softLine(im) : im)); return STEX.get(im); };
const BLOB = paint3(32, 32, c => { const q = c.createRadialGradient?.(16, 16, 2, 16, 16, 16); if (q?.addColorStop) { q.addColorStop(0, '#0a1420b8'); q.addColorStop(.6, '#0a142070'); q.addColorStop(1, '#0a142000'); c.fillStyle = q; c.fillRect(0, 0, 32, 32); } });
const pen3 = {
  t:[1, 0, 0, 1, 0, 0], q:[], globalAlpha:1, globalCompositeOperation:'source-over', fillStyle:'#fff', x:0, y:0, n:0, canvas:g.canvas,
  save() { this.q.push([this.t.slice(), this.globalAlpha, this.globalCompositeOperation]); },
  restore() { [this.t, this.globalAlpha, this.globalCompositeOperation] = this.q.pop(); },
  mul(a, b, c, d, e, f) { const [A, B, C, D, E, F] = this.t; this.t = [A * a + C * b, B * a + D * b, A * c + C * d, B * c + D * d, A * e + C * f + E, B * e + D * f + F]; },
  translate(x, y) { this.mul(1, 0, 0, 1, x, y); }, scale(x, y) { this.mul(x, 0, 0, y, 0, 0); }, rotate(a) { const c = Math.cos(a), s = Math.sin(a); this.mul(c, s, -s, c, 0, 0); },
  beginPath() {}, arc() {}, ellipse() {}, moveTo() {}, lineTo() {}, stroke() {}, fill() {},
  blob(x, w) {  // 발밑 그늘: 땅에 붙어 보이게
    let m = W3.batch.get(BLOB); if (!m) W3.batch.set(BLOB, m = batch3(BLOB, 0, 1)); if (m.n >= 120) return; m.o.renderOrder = 5; const X = this.x + x, Z = this.y + 4, r = w * 1.35;
    [[-1, -1], [-1, 1], [1, 1], [1, -1]].forEach(([a, b], i) => { const k = m.n * 4 + i; m.p.setXYZ(k, X + a * r, .5, Z + b * r * .6); m.u.setXY(k, (a + 1) / 2, (b + 1) / 2); m.c.setXYZW(k, 1, 1, 1, 1); }); m.n++;
  },
  fillRect(x, y, w, h) { this.drawImage(dot3(this.fillStyle), 0, 0, 1, 1, x, y, w, h); },
  drawImage(im, ...a) {
    const [sx, sy, sw, sh, dx, dy, dw, dh] = a.length > 4 ? a : [0, 0, im.width, im.height, ...a], add = this.globalCompositeOperation === 'lighter';
    let m = W3.batch.get(im); if (!m) W3.batch.set(im, m = batch3(im, add));
    if (m.n >= m.N) return; if (!m.n) m.o.renderOrder = 10 + W3.ord++;
    const [A, B, C, D, E, F] = this.t, z = this.y + 5 + this.n++ * .03, W = im.width, H = im.height, al = clamp(this.globalAlpha, 0, 1);
    [[0, 0], [0, 1], [1, 1], [1, 0]].forEach(([u, v], i) => {
      const X = dx + dw * u, Y = dy + dh * v, k = m.n * 4 + i;
      const up = (6 - (B * X + D * Y + F)) * STAND, l = add ? 1 : .8 + .3 * clamp(up / 26, 0, 1);  // 발치는 살짝 어둡게
      m.p.setXYZ(k, this.x + A * X + C * Y + E, up, z); m.u.setXY(k, (sx + sw * u) / W, (sy + sh * v) / H); m.c.setXYZW(k, l, l, l, al); if (!add) m.f.setXYZ(k, this.x, 0, this.y + 5);
    });
    m.n++;
  },
};
const DOT3 = new Map(), dot3 = c => { if (!DOT3.has(c)) DOT3.set(c, paint3(1, 1, q => { q.fillStyle = c; q.fillRect(0, 0, 1, 1); })); return DOT3.get(c); };
function batch3(im, add, flat) {
  const N = im === ART ? 400 : 120, geo = new THREE.BufferGeometry(), A = (n) => new THREE.BufferAttribute(new Float32Array(N * 4 * n), n).setUsage(THREE.DynamicDrawUsage), p = A(3), u = A(2), c = A(4), f = A(3), ix = [];
  for (let i = 0; i < N; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  geo.setAttribute('position', p); geo.setAttribute('uv', u); geo.setAttribute('color', c); geo.setAttribute('foot', f); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 12).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); geo.setIndex(ix);
  const lit = !add && !flat, m = new THREE[lit ? 'MeshLambertMaterial' : 'MeshBasicMaterial']({map:spriteTex(im), vertexColors:true, side:THREE.DoubleSide, fog:false, ...(lit ? {alphaTest:.4, emissive:'#ffffff', emissiveMap:spriteTex(im), emissiveIntensity:.16} : {transparent:true, depthWrite:false, ...(add ? {blending:THREE.AdditiveBlending} : {})})});
  // 카메라 쪽으로 조금 당긴 깊이를 써서 발끝이나 휘두른 칼이 땅에 묻히지 않게
  // 햇빛·그늘은 발이 닿은 곳을 기준으로 그림 전체에 한 번에 받음 (제 그림자에 얼룩지지 않게 해 쪽으로 10만큼 띄워서 잼)
  if (!flat) m.onBeforeCompile = s => { if (lit) FACE3(s); if (lit) s.vertexShader = 'attribute vec3 foot;\n' + s.vertexShader.replace('#include <shadowmap_vertex>', 'worldPosition = vec4(foot + vec3(-5.3, 8., 3.1), 1.);\n#include <shadowmap_vertex>'); s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 nq = projectionMatrix * vec4(mvPosition.xyz * (1. - 11. / -mvPosition.z), 1.); gl_Position.z = nq.z / nq.w * gl_Position.w;'); };
  const o = new THREE.Mesh(geo, m); o.frustumCulled = false; o.castShadow = o.receiveShadow = lit; W3.sc.add(o);
  return {o, p, u, c, f, N, n:0};
}
// 게임 좌표 ↔ 화면(g 좌표)
function proj3(x, y, h = 0) { const v = W3.v.set(x, h, y).applyMatrix4(W3.cam.matrixWorldInverse), d = -v.z; v.applyMatrix4(W3.cam.projectionMatrix); return [(v.x + 1) / 2 * W3.w, (1 - v.y) / 2 * W3.h, W3.dist / d]; }
function ground3(sx, sy, h = 0) { const v = W3.v.set(sx / W3.w * 2 - 1, 1 - sy / W3.h * 2, .5).unproject(W3.cam), c = W3.cam.position, k = (h - c.y) / (v.y - c.y); return [c.x + (v.x - c.x) * k, c.z + (v.z - c.z) * k]; }
const hide3 = () => { if (W3.on) { W3.on = false; W3.c.style.display = W3.tone.style.display = 'none'; g.canvas.style.background = ''; } };
function begin3(m, now) {  // 이 맵을 3D로 그릴 수 있으면 카메라를 맞추고 true
  if (W3.dead) { hide3(); return false; }
  try {
    if (!W3.r) init3();
    if (W3.map !== m) { for (const o of W3.own || []) o.dispose(); if (W3.sc) for (const b of W3.batch.values()) W3.sc.remove(b.o); W3.sun?.dispose(); build3(m); warm3(m); }
  } catch (e) { console.warn('3D를 쓸 수 없어 2D로 그립니다', e); hide3(); W3.dead = true; return false; }
  const T3 = look3(m), c = g.canvas, w = c.width, h = c.height, cam = W3.cam;
  if (!W3.on) { W3.on = true; W3.c.style.display = W3.tone.style.display = 'block'; c.style.background = 'transparent'; c.style.position = 'relative'; }
  for (const {style:s} of [W3.c, W3.tone]) { s.left = c.offsetLeft + 'px'; s.top = c.offsetTop + 'px'; s.width = c.style.width; s.height = c.style.height; }
  const k = Math.min(1, Math.sqrt(2.2e6 / (w * h))), rw = Math.round(w * k), rh = Math.round(h * k);  // 화소가 많은 폰은 3D만 살짝 낮춰 그림
  if (W3.c.width !== rw || W3.c.height !== rh) W3.r.setSize(rw, rh, false);
  W3.w = w / WS; W3.h = h / WS; W3.dist = W3.h / 2 / Math.tan(FOV * Math.PI / 360);
  const B = En.find(e => e.boss && hyp(e.x - P.x, e.y - P.y) < 150), far = B ? clamp(W3.zoom * (1 + ((B.eq ? 46 : 22) - W3.top) / W3.h), 1.2, B.eq ? 2.4 : 2) : 1, D = W3.dist * (W3.zoom += (far - W3.zoom) * .05) * (1 - .055 * st.punch);  // 보스 앞에서는 머리 끝(W3.top)이 화면에 들어올 때까지 물러남
  const mid = (p, v, n, a) => n < v ? n / 2 : clamp(p, v / 2 - a, n - v / 2 + a);
  // 카메라: 가는 쪽을 조금 앞서 보며 부드럽게 따라가고, 타격 순간 살짝 밀리며 당겨짐
  const dt = clamp((now - (W3.last || now)) / 1000, 0, .1), ease = v => W3.snap ? 1 : 1 - Math.exp(-dt * v), hold = st.aimT > 0; W3.last = now;
  W3.lx += ((hold ? st.ax * 9 : st.walk ? st.fx * 24 : 0) - W3.lx) * ease(3); W3.lz += ((hold ? st.ay * 6 : st.walk ? st.fy * 15 : 0) - W3.lz) * ease(3);
  const gx = mid(P.x + W3.lx, W3.w, m.w * TS, 24), gz = mid(P.y - 6 + st.cam + W3.lz, W3.h, m.h * TS, 20); W3.x += (gx - W3.x) * ease(9); W3.z += (gz - W3.z) * ease(9); W3.snap = 0;
  st.punch *= Math.exp(-dt * 9); st.kick = st.kick.map(v => v * Math.exp(-dt * 12)); const X = W3.x + st.kick[0], Z = W3.z + st.kick[1];
  cam.aspect = w / h; cam.updateProjectionMatrix(); cam.position.set(X, Math.sin(PITCH) * D, Z + Math.cos(PITCH) * D); cam.lookAt(X, 0, Z); cam.rotateZ(-W3.lx * .0007); cam.updateMatrixWorld();
  W3.top = B ? proj3(B.x, B.y, AT['b_' + B.k][3] * bossS(B) * STAND)[1] : 22;
  W3.sc.fog.near = D * (T3.near || 1.25); W3.sc.fog.far = D * 3;
  const lx = Math.round(X / 32) * 32, lz = Math.round(Z / 32) * 32; W3.sun.target.position.set(lx, 0, lz); W3.sun.position.set(lx - 220, 330, lz + 130);
  const dark = 1 - Math.min(bossOn() ? .35 : .7, st.dark * 1.6); W3.sun.intensity = T3.sun[1] * dark; W3.hemi.intensity = T3.sky[1] * dark; if (W3.torch) { W3.torch.position.set(P.x, 46, P.y + 14); W3.torch.intensity = st.cy ? 4.6 : 2.6; W3.torch.distance = st.cy ? 330 : 210; }  // 궁극기: 세상만 어두워짐
  TIME3.value = now / 1000 % 3600; if (W3.wave) W3.wave.offset.set(now / 9000 % 1, Math.sin(now / 1900) * .05);
  const [hx, hy] = proj3(P.x, P.y, 12); HERO3.value.set(hx / W3.w * rw, (1 - hy / W3.h) * rh, P.y, 34 * WS * k);
  FOOT3.value.set(P.x, P.y + 4); CLOUD3.value = T3.cloud;
  let lit = null, lv = 0; for (const f of FX) { const v = (LIGHT3[f.k] || 0) * f.t / f.max * (f.k === 'spark' && !f.crit ? .35 : 1); if (v > lv) { lv = v; lit = f; } }  // 가장 밝은 효과 하나가 주변을 실제로 비춤
  W3.flash.intensity = lv; if (lit) { W3.flash.color.set((lit.c || '#ff9a40').slice(0, 7)); W3.flash.position.set(lit.x2 ?? lit.x, 26, (lit.y2 ?? lit.y) + 10); }
  props3(now); W3.ord = 0; for (const b of W3.batch.values()) b.n = 0; fxBegin3();
  return true;
}
const LIGHT3 = {math:2.2, boom:6, pillar:5, bolt:6, meteor:4, slash:1.6, spark:2.2, ring:2.5, trail:3, circle:2};
function motes3(now) {  // 나뭇잎·눈·모래·불티: 화면이 아니라 세계에 떠 있어 카메라가 움직이면 스쳐 지나감
  const [a, b, vx, vy, sz] = look3(W3.map).mote, t = now / 1000, W = 460, H = 330, wrap = (v, n) => (v % n + n) % n;
  for (let k = 0; k < 46; k++) { const f = .6 + hs(k, 3, 1) * .8, x = wrap(hs(k, 1, 1) * W + t * vx * f + Math.sin(t * 1.3 + k) * 9 - W3.x, W) + W3.x - W / 2, z = wrap(hs(k, 2, 1) * H + t * 4 * f - W3.z, H) + W3.z - H / 2, y = wrap(hs(k, 4, 1) * 90 + t * vy * f, 90), [X, Y, s] = proj3(x, z, y), w = sz * s * (vx > 50 ? 5 : 1), e = Math.min(1, y / 12, (90 - y) / 12);
    g.globalAlpha = Math.max(0, e) * .85; g.fillStyle = k % 2 ? a : b; g.fillRect(X, Y, w * (vx > 50 || vy > 0 ? 1 : .5 + Math.abs(Math.sin(t * 3 + k)) * .8), sz * s * (vx > 50 ? .6 : 1)); }
  g.globalAlpha = 1;
}
function stand3(x, y, f) { pen3.x = x; pen3.y = y; pen3.n = 0; g = pen3; try { f(x, y); } finally { g = g2; } }
const FLAT3 = {warn:1, slash:1, ring:1, wave:1, trail:1, bolt:1};  // 땅에 눕는 효과는 시점만큼 납작하게
function over3(x, y, f, flat) { const [X, Y, s] = proj3(x, y); g.save(); g.translate(X, Y); g.scale(s, s * (flat ? Math.sin(PITCH) : 1)); f(x, y); g.restore(); }
function end3(cut) {  // cut: 주인공만 따로 찍어 둘지
  sweep3(); fxEnd3();
  for (const b of W3.batch.values()) { b.o.visible = b.n > 0; b.o.geometry.setDrawRange(0, b.n * 6); if (b.n) b.p.needsUpdate = b.u.needsUpdate = b.c.needsUpdate = b.f.needsUpdate = true; }
  if (cut) { const n = 64 * WS; if (body.canvas.width !== n) body.canvas.width = body.canvas.height = n; body.setTransform(1, 0, 0, 1, 0, 0); body.clearRect(0, 0, n, n); if (cut3(body, n)) W3.cut = tick3; }
  W3.r.render(W3.sc, W3.cam);
}
// ---------- 이야기 소품: 상자·등불·비석처럼 살펴볼 수 있는 물건 ----------
const PROPG = {};
function propGeo(k, on) {  // on: 이미 켰거나 조사한 것
  const id = k + (on ? 1 : 0); if (PROPG[id]) return PROPG[id]; const S = geo3(), put = (g, x, y, z, c) => { const q = new THREE.Color(c); g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); S.add(g.translate(x, y, z), null, 0, () => [q.r, q.g, q.b]); };
  const box = (w, h, d, x, y, z, c, r = 0) => put(new THREE.BoxGeometry(w, h, d).rotateZ(r), x, y, z, c), rod = (a, b, h, x, y, z, c, n = 8) => put(new THREE.CylinderGeometry(a, b, h, n), x, y, z, c), gem = (r, x, y, z, c, sy = 1) => put(new THREE.IcosahedronGeometry(r, 0).scale(1, sy, 1), x, y, z, c);
  const MK = {
    chest:() => { box(17, 8, 11, 0, 4, 0, '#8a4a24'); put(new THREE.CylinderGeometry(5.6, 5.6, 17, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), 0, 8, 0, '#a85c2c'); for (const x of [-7, 7]) { box(2, 9, 12, x, 4.5, 0, '#f0c040'); box(2, 3, 11.6, x, 12, 0, '#f0c040'); } box(17.6, 1.6, 12, 0, 8, 0, '#f0c040'); box(4, 5, 1.6, 0, 7.6, 6, '#fff0a0'); box(1.2, 2, .6, 0, 7, 7, '#40240c'); },
    crate:() => { box(14, 9, 11, -2, 4.5, 0, '#9a5a34', .12); box(15, 2, 12, -3, 9.6, 0, '#c07c46', .12); box(9, 6, 8, 9, 3, 5, '#a86a40', -.3); box(12, 1.5, 3, 4, 1, 9, '#c89058', .05); gem(3, 5, 9, 4, '#f0e0b0', .5); },
    lamp:() => { box(10, 3, 10, 0, 1.5, 0, '#707a8c'); rod(1.6, 2.2, 15, 0, 10, 0, '#4a5468'); box(9, 1.6, 9, 0, 17, 0, '#5a6478'); gem(4.6, 0, 22, 0, on ? '#ffe868' : '#3a4050'); if (on) gem(2.6, 0, 22, 3, '#fffbe0'); put(new THREE.ConeGeometry(7, 5, 4).rotateY(.785), 0, 28.5, 0, '#4a5468'); for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) box(1, 9, 1, x, 21.5, z, '#4a5468'); },
    stone:() => { box(18, 4, 12, 0, 2, 0, '#7c8494'); box(13, 23, 6, 0, 14, 0, '#a4acba'); box(9, 3, 5.6, 0, 27, 0, '#a4acba'); const c = on ? '#ffe070' : '#50d8f0'; box(1.6, 12, .6, 0, 16, 3.3, c); box(7, 1.6, .6, 0, 19, 3.3, c); box(5, 1.6, .6, 0, 13, 3.3, c); },
    bag:() => { gem(6.5, 0, 5, 0, '#b07a48', .85); gem(4, 0, 10, 0, '#c89058', .8); box(6, 1.6, 6, 0, 9.4, 0, '#e8d0a0'); box(4, 4, 1.4, 1, 5, 5.6, '#7c4a28'); box(7, 1.6, 5, 7, 1, 4, '#d8c8a8', .1); },
    fire:() => { for (let i = 0; i < 5; i++) { const a = i * 1.257; put(new THREE.BoxGeometry(13, 2.6, 2.6).rotateY(a), Math.cos(a) * 1.5, 1.6 + i * .4, -Math.sin(a) * 1.5, i % 2 ? '#6a3c22' : '#8a5230'); gem(2.6, Math.cos(a) * 9, 1.4, Math.sin(a) * 9, '#8a90a0'); } gem(2.4, 0, 3.6, 0, '#ff5020'); if (on) for (const [r, h, y, c] of [[6, 15, 9, '#ff6020'], [4, 11, 8, '#ffb030'], [2, 7, 7, '#fff0a0']]) put(new THREE.ConeGeometry(r, h, 6), 0, y, 0, c); },
    herb:() => { for (let i = 0; i < 6; i++) { const a = i * 1.047; put(new THREE.ConeGeometry(2, 9, 4).rotateZ(-Math.cos(a) * .7).rotateX(Math.sin(a) * .7), Math.cos(a) * 3, 4, Math.sin(a) * 3, i % 2 ? '#3aa04a' : '#5cc860'); } for (const [x, y, z] of [[0, 11, 0], [-4, 8, 2], [4, 8.5, 1]]) { gem(2.8, x, y, z, '#fff2a0', .7); gem(1.2, x, y + 1.2, z + 1, '#ffb030'); } },
    crystal:() => { const c = on ? '#ffe070' : '#58d8ff'; for (const [x, z, h, r] of [[0, 0, 22, 4], [-6, 2, 13, 3], [6, 1, 15, 3], [2, 5, 9, 2.4]]) { rod(r, r * .8, h * .7, x, h * .35, z, c, 6); put(new THREE.ConeGeometry(r, h * .35, 6), x, h * .87, z, '#e0fcff'); } gem(6, 0, 1, 0, '#606880', .5); },
    lever:() => { box(16, 20, 7, 0, 10, 0, '#5a6884'); box(13, 9, 1, 0, 14, 3.8, on ? '#50ff90' : '#283048'); for (const x of [-4, 0, 4]) box(2.4, 1.4, .8, x, 14 + x / 3, 4.5, on ? '#e0ffe8' : '#48587c'); box(2, 8, 2, 3, 6, 5, '#d0d8e8', on ? -.6 : .6); gem(2.2, on ? 5.4 : .6, 10, 5, on ? '#50ff90' : '#ff5040'); },
    tome:() => { box(12, 2, 10, 0, 1, 0, '#5c3828'); rod(2, 2.8, 15, 0, 9, 0, '#8a5638'); box(16, 2, 12, 0, 17, 0, '#a06c44'); box(15, 1, 11, 0, 18.6, 0, '#b02c3c'); for (const s of [-1, 1]) { box(7, 1.8, 10, s * 3.6, 20, 0, '#fff4dc', -s * .16); for (const z of [-3, 0, 3]) box(4.6, .4, .8, s * 3.6, 21.1, z, '#5060a0', -s * .16); } box(1.4, .6, 13, 0, 20.6, 1.4, '#f0c040'); },
    sword:() => { gem(8, 0, 2, 0, '#707a8c', .45); box(3.4, 20, 1.2, 0, 13, 0, '#c8d4ec'); box(1, 19, 1.5, 0, 13, 0, '#7088c0'); box(12, 2.4, 2.4, 0, 23, 0, '#38406a'); box(2.2, 7, 2.2, 0, 27.5, 0, '#282038'); gem(2, 0, 32, 0, '#90a8ff'); },
  };
  (MK[k] || MK.crate)(); return PROPG[id] = S.done();
}
function props3(now) {
  const L = spots(); W3.pm ||= mat3({vertexColors:true});
  if (W3.pl !== L || W3.ps !== W3.sc) { for (const o of W3.po || []) o.removeFromParent(); W3.pl = L; W3.ps = W3.sc; W3.po = L.filter(s => !s.obj.startsWith('npc:')).map(s => { const o = new THREE.Mesh(propGeo(s.obj, s.used || s.lit), W3.pm); o.castShadow = o.receiveShadow = true; o.position.set(s.x, 0, s.y); o.userData.s = s; W3.sc.add(o); return o; }); }
  for (const o of W3.po) { const s = o.userData.s; o.position.y = s.used ? 0 : Math.max(0, Math.sin(now / 300 + s.x)) * 1.2; }  // 살펴볼 수 있는 것은 살짝 들썩임
}
