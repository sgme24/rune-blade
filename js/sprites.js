'use strict';
// ---------- 스프라이트 (문자 = 팔레트 키, '.' = 투명) ----------
const S_ = (id, rows) => (rows.id = id, rows);
const BOW   = S_('bow',   ["hh..",".wh.",".w.h",".w.h",".w.h",".w.h",".w.h",".wh.","hh.."]);
const STAFF = S_('staff', [".ooo.","oOooo","ooooo",".ooo.","..h..","..h..","..h..","..h..","..h..","..h..","..h.."]);
// 엑시온식 큰 데미지 숫자: 위→아래 노랑→주황 그라데이션 + 외곽선
const DIG = [
  [".###.","##.##","##.##","##.##","##.##","##.##",".###."], [".##..","###..",".##..",".##..",".##..",".##..","####."],
  [".###.","##.##","...##","..##.",".##..","##...","#####"], ["####.","...##","...##",".###.","...##","...##","####."],
  ["...##","..###",".#.##","#..##","#####","...##","...##"], ["#####","##...","####.","...##","...##","##.##",".###."],
  [".###.","##...","####.","##.##","##.##","##.##",".###."], ["#####","...##","..##.","..##.",".##..",".##..",".##.."],
  [".###.","##.##","##.##",".###.","##.##","##.##",".###."], [".###.","##.##","##.##",".####","...##","...##",".###."],
].map((r, n) => S_('dg' + n, r.map((s, j) => s.replace(/#/g, 'abbbbcc'[j]))));
const DPAL = {a:'#fffbd0', b:'#ffd23a', c:'#ff8c1a'}, DHURT = {a:'#ffd8d8', b:'#ff5050', c:'#b81818'};

const hex6 = c => { let h = c.slice(1); if (h.length === 3) h = [...h].map(x => x + x).join(''); return parseInt(h, 16); };
const shade = (c, f) => { const n = hex6(c), m = v => clamp(Math.round(v * f), 0, 255); return '#' + ((1 << 24) | m(n >> 16 & 255) << 16 | m(n >> 8 & 255) << 8 | m(n & 255)).toString(16).slice(1); };
// 스프라이트를 한 번만 그려 캐시: 바깥쪽 1px에 자동 외곽선
const CACHE = new Map();
function spr(rows, pal, flip = false) {
  const key = rows.id + (flip ? '~' : '') + Object.values(pal).join();
  let c = CACHE.get(key); if (c) return c;
  const w = rows[0].length, h = rows.length, ch = (i, j) => i >= 0 && j >= 0 && i < w && j < h ? rows[j][flip ? w - 1 - i : i] : '.';
  c = document.createElement('canvas'); c.width = w + 2; c.height = h + 2;
  const x = c.getContext('2d');
  for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
    const k = ch(i, j);
    if (k !== '.') { x.fillStyle = pal.all || pal[k] || '#f0f'; x.fillRect(i + 1, j + 1, 1, 1); }
    else if (ch(i - 1, j) !== '.' || ch(i + 1, j) !== '.' || ch(i, j - 1) !== '.' || ch(i, j + 1) !== '.') { x.fillStyle = '#1a1222'; x.fillRect(i + 1, j + 1, 1, 1); }
  }
  CACHE.set(key, c); return c;
}
function blit(rows, pal, x, y, flip = false, s = 1, sy = 1) {
  const c = spr(rows, pal, flip);
  g.drawImage(c, Math.round(x) - s, Math.round(y) - s, c.width * s, Math.round(c.height * s * sy));
}
function disc(c, cx, cy, r, col) {
  if (c === penF) return c.ball(cx, cy, r, col);
  c.fillStyle = col;
  for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy) + .3); c.fillRect(cx - w, cy + dy, w * 2 + 1, 1); }
}
// 빛: 더하기 합성이라 겹칠수록 하얗게 타오름
const GLOW = new Map();
let bare = 0;  // 1이면 그림자·빛 없이 몸만 그림 (주인공 윤곽선용)
function glow(x, y, r, c, a = 1, sy = 1) {
  if (bare) return; if (g === penF) return glowF(x, y, r, c, a);
  let k = GLOW.get(c);
  if (!k) {
    k = document.createElement('canvas'); k.width = k.height = 64; const q = k.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, c); gr.addColorStop(.35, c + '88'); gr.addColorStop(1, c + '00'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); GLOW.set(c, k);
  }
  const o = g.globalCompositeOperation, b = g.globalAlpha; g.globalCompositeOperation = 'lighter'; g.globalAlpha = clamp(a, 0, 1);
  g.drawImage(k, x - r, y - r * sy, r * 2, r * 2 * sy); g.globalCompositeOperation = o; g.globalAlpha = b;
}
// 초승달 검기: a 방향으로 볼록, 반지름 r, 두께 w
function crescent(x, y, a, r, w, c, al = 1) {
  g.save();
  for (const [col, k, m] of [[c, 1, .6], [shade(c, 1.4), .55, .7], ['#ffffff', .2, .9]]) {  // 색이 하얗게 날아가지 않게 보통 합성
    g.globalAlpha = clamp(al * m, 0, 1); const q = 1.25, D = 2 * (r - w * k) - r * Math.cos(q);
    g.fillStyle = col; g.beginPath(); g.arc(x, y, r, a - q, a + q); g.quadraticCurveTo(x + Math.cos(a) * D, y + Math.sin(a) * D, x + Math.cos(a - q) * r, y + Math.sin(a - q) * r); g.fill();
  }
  g.restore();
}
function shadow(x, y, w) { if (bare) return; if (g === pen3) return pen3.blob(x, w); const h = Math.max(2, Math.round(w * .32)); g.fillStyle = '#0000004d'; for (let j = -h; j < h; j++) { const q = Math.round(w * Math.sqrt(1 - ((j + .5) / h) ** 2)); g.fillRect(Math.round(x) - q, Math.round(y) + 4 + j, q * 2, 1); } }

// ---------- 그림 묶음(atlas) ----------
const ART = new Image(); ART.src = ATLAS;  // 파일을 그냥 더블클릭해서 열어도 3D가 쓸 수 있게 그림을 js에 담아 둠
let whiteArt = null;  // 피격 번쩍임용 하얀 실루엣
function white() {
  if (whiteArt) return whiteArt;
  whiteArt = document.createElement('canvas'); whiteArt.width = ART.width; whiteArt.height = ART.height;
  const c = whiteArt.getContext('2d'); c.drawImage(ART, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, ART.width, ART.height);
  return whiteArt;
}
const TINT = new Map();  // 회색 그림을 색 c로 물들인 사본
function tint(k, c) {
  let t = TINT.get(k + c); if (t) return t;
  const [x, y, w, h, n] = AT[k]; t = document.createElement('canvas'); t.width = w * n; t.height = h; const q = t.getContext('2d'), put = () => q.drawImage(ART, x, y, w * n, h, 0, 0, w * n, h);
  put(); q.globalCompositeOperation = 'multiply'; q.fillStyle = c; q.fillRect(0, 0, w * n, h); q.globalCompositeOperation = 'destination-in'; put();
  TINT.set(k + c, t); return t;
}
// 가로 프레임 i를 (x, y) 중심에. o: s 배율, rot 회전, ay 세로 기준(0 위 ~ 1 아래), flip, w 하얗게, c 물들일 색
function cel(k, i, x, y, o = {}) {
  const [sx, sy, w, h, n] = AT[k], s = o.s || 1;
  g.save(); g.translate(Math.round(x), Math.round(y)); if (o.rot) g.rotate(o.rot); if (o.flip) g.scale(-1, 1);
  g.drawImage(o.c ? tint(k, o.c) : o.w ? white() : ART, (o.c ? 0 : sx) + clamp(i | 0, 0, n - 1) * w, o.c ? 0 : sy, w, h, -w * s * (o.sx || 1) / 2, -h * s * (o.sy || 1) * (o.ay ?? .5), w * s * (o.sx || 1), h * s * (o.sy || 1));
  g.restore();
}
// 걷기 시트의 한 칸 (칸 크기 w×h)
const cell = (k, col, row, w, h, x, y, s = 1, wh = 0, ch = h) => g.drawImage(wh ? white() : ART, AT[k][0] + col * w, AT[k][1] + row * h, w, ch, Math.round(x), Math.round(y), w * s, ch * s);
