// 远方的我 · 旅行箱钓鱼场（占位版，V2.58.0）
// 用 papercraft 技能（vendor/papercraft，MIT，xikhar/papercraft）的立体书做法搭的：打开的皮箱里，纸做的草地、池塘、栈桥、帐篷、
// 戴草帽的小人在栈桥上钓鱼；纸片打开时弹起，云影飘过，水面有波纹。现在全是代码画的纸片（占位），之后按这个镜头角度出贴纸素材换进来。
// 钓鱼：点池塘抛竿 → 等鱼咬钩（浮漂下沉）→ 赶紧点 → 鱼往哪边跑就往反方向压竿（← → / A D / 点画面左右两边）→ 拉满进度条就钓上来。
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, clusterLayout, platform, imageCard } from 'papercraft/lib/paperkit-3d.js';
import * as EX from 'papercraft/examples/countryside.js';
import { createLife } from 'papercraft/lib/paper-life.js?v=02.59.74';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createHarness } from './harness.js?v=02.59.71';
import { ASSET_V, NAMES } from './assets.js?v=02.59.71';

// 这个世界自己的配色：清新的黄绿草地、清透的湖蓝水；箱子是棕色皮革（参考手账封面的质感）
const C = {
  ground: '#c4cf8a', wash: '#b6c77a', washWarm: '#cdd690', water: '#4fb8b0', waterDeep: '#2f8f92', foam: '#eef6e6', rim: '#e9e2bf',
  leafA: '#7fae4a', leafB: '#5f9a46', leafC: '#a9c45a', pine: '#3f7a4a', bush: '#4f8f52', bushB: '#8fae55',
  hill: '#86a07f', hillB: '#a9b98f', trunk: '#74452a', stone: '#b7ad96', wood: '#a8683a', hay: '#dcb055', ink: '#3a2412',
  roof: '#c8513b', leather: '#7a4a2a', leatherD: '#5a341c', brass: '#c9a24a', lining: '#efe2c4', table: '#e6d7ba', tent: '#e8734f', tentB: '#f3e3c4',
};
const B = { x0: -24, x1: 24, z0: -17, z1: 13 };          // 箱子里的地面
const POND = { x: -0.5, z: -3.9, rx: 12.3, rz: 10.2 };   // V2.59.0：按贴图 ground.webp 里池塘的位置量出来的
const inPond = (x, z, k = 1) => ((x - POND.x) / (POND.rx * k)) ** 2 + ((z - POND.z) / (POND.rz * k)) ** 2 < 1;
const pondPts = (k) => Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2, w = 1 + 0.06 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 5); return [POND.x + Math.cos(a) * POND.rx * k * w, POND.z + Math.sin(a) * POND.rz * k * w]; });
const HERO_AT = [-0.8, 1.4];   // V2.59.4：按用户标注的白框挪到池塘正前方                                 // 栈桥尽头（伸进池塘里）
const H = createHarness({ ground: C.ground, view: { pitch: 52, dist: 150, target: [0, 1, -3] }, bounds: B, play: false, subject: HERO_AT, heroHeight: 3.6, autoOpen: false, transparent: true,
  // V2.59.7：颜色还原成素材原色——纸张底色、灯光、调色都改成中性（原来是奶油纸色相乘 + 暖光 + 暖调，整体发黄）
  stock: '#ffffff', light: { key: '#ffffff', fill: '#f4f5f7', sky: '#ffffff', ground: '#d6d6d0', leak: '#5a4a44' },
  lens: { tint: [1, 1, 1], saturation: 1.0, greenDesat: 0, exposure: 0.95, contrast: 1.05, hazeAmount: 0, falloffTint: 0, shadowTint: '#2e2a30', vignette: 0 } });
H.scene.background = new H.THREE.Color(C.leatherD);
// V2.58.1：箱子以外透明——最后一道调色里，没画到东西（深度=1）的像素输出全透明（预乘 alpha，颜色也清零）
// （补丁在 H.start() 之后打，见文件末尾）
// V2.58.1：点鼠标不再折倒世界（autoOpen:false）；打开时立起来一次，只有关闭时才倒下
/* V2.59.19 开场：合着的箱子从透明淡入 → 箱盖打开 → 里面的纸片立起来 */
{ const cv = H.renderer.domElement; cv.style.opacity = '0'; cv.style.transition = 'opacity .9s ease';
  H.cue(0.15, () => { cv.style.opacity = '1'; }); H.cue(1.2, () => lidTo(LID_OPEN, 1.4)); H.cue(2.3, () => H.setOpen(true)); }
/* V2.59.9 关闭：倒下动画 0.9 秒后退出；单独打开（不在游戏里）时回到游戏页，不再靠 history.back()（新标签页里退不出去）；Esc 也能关 */
window.fcClose = () => { if (window.fcClosing) return; window.fcClosing = 1; document.querySelector('.fc-ui')?.remove(); try { H.setOpen(false); } catch {}
  setTimeout(() => lidTo(Math.PI / 2, 0.8), 450); setTimeout(() => { H.renderer.domElement.style.opacity = '0'; }, 1300);   /* V2.59.19：纸片倒下 → 合上箱盖 → 淡出 */
  setTimeout(() => { if (window.parent !== window) parent.postMessage('fishcase-close', '*'); else location.href = 'sticker-lab-02.html'; }, 2000); };
addEventListener('keydown', (e) => { if (e.key === 'Escape') window.fcClose(); });
const { walk, flags } = H;
let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

/* V2.59.25 办法二：地面用代码画（照农场的配色：橄榄绿草地、沙色岸、白水沫、青绿水、荷叶），GROUND_CODE=false 时回到 ground.webp。
   画成一张和 ground.webp 一样大小的画布塞进 IMG.ground，后面铺地面、认水面（倒影遮罩）的代码都不用改 */
const GROUND_CODE = true;
const LITE = /[?&]lite=1/.test(location.search) || (!/[?&]lite=0/.test(location.search) && (navigator.maxTouchPoints || 0) > 1);   /* V2.59.45：触屏设备（iPad 等）轻量模式 */
function codeGround() {
  const W = 1586, Hh = 992, c = document.createElement('canvas'); c.width = W; c.height = Hh; c.naturalWidth = W; c.naturalHeight = Hh; const x = c.getContext('2d');
  const sx = W / (B.x1 - B.x0), sz = Hh / (B.z1 - B.z0), px = (a) => (a - B.x0) * sx, pz = (b) => (b - B.z0) * sz; let r = 12345; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  x.fillStyle = '#64902a'; x.fillRect(0, 0, W, Hh);
  for (let i = 0; i < 260; i++) { const cx = rnd() * W, cy = rnd() * Hh, rr = 20 + rnd() * 70; x.fillStyle = rnd() < 0.5 ? 'rgba(124,158,40,.35)' : 'rgba(78,120,34,.32)'; x.beginPath(); x.ellipse(cx, cy, rr, rr * 0.6, rnd() * 3, 0, 7); x.fill(); }
  x.lineWidth = 2; for (let i = 0; i < 1400; i++) { const cx = rnd() * W, cy = rnd() * Hh; x.strokeStyle = rnd() < 0.5 ? '#86ac36' : '#4f7a26'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx - 3, cy - 7); x.moveTo(cx + 2, cy); x.lineTo(cx + 4, cy - 8); x.stroke(); }
  for (let i = 0; i < 140; i++) { x.fillStyle = ['#fff6e0', '#f6d24a', '#f2a0b4'][i % 3]; x.beginPath(); x.arc(rnd() * W, rnd() * Hh, 3, 0, 7); x.fill(); }
  const path = (k) => { x.beginPath(); pondPts(k).forEach(([a, b], i) => (i ? x.lineTo(px(a), pz(b)) : x.moveTo(px(a), pz(b)))); x.closePath(); };
  path(1.12); x.fillStyle = '#d9a866'; x.fill(); x.strokeStyle = '#b8844c'; x.lineWidth = 4; x.stroke();   /* 沙岸 */
  path(1.06); x.fillStyle = '#c99456'; x.fill();   /* 湿沙 */
  /* V2.59.35：之前用以池塘中心为圆心的径向渐变，中间那块深色看起来像一个不动的圆形阴影；
     改成先铺近岸的颜色，再按池塘自己的形状一圈圈往里叠深色、整体模糊，深浅跟着岸线走 */
  const cx = px(POND.x), cy = pz(POND.z);
  path(1.0); x.fillStyle = '#4f8a72'; x.fill();
  /* V2.59.49：对岸一带加深蓝（参考图）：先整片铺深蓝，再把池塘形状一层层往镜头这边错开、颜色逐层变回原水色，
     对岸留下一条中间宽、两头细的月牙形深水，边缘是 28 层的渐变，不靠 ctx.filter（iPad Safari 不一定支持） */
  { const DEEP = [38, 98, 128], BASE = [79, 138, 114], N = 28, shift = POND.rz * 2 * sz * 0.25;
    x.save(); path(1.0); x.clip(); x.fillStyle = `rgb(${DEEP})`; x.fillRect(0, 0, W, Hh);
    for (let i = 1; i <= N; i++) { const t = i / N, e = t * t * (3 - 2 * t), dy = shift * t;
      x.fillStyle = `rgb(${DEEP.map((d, j) => Math.round(d + (BASE[j] - d) * e))})`;
      x.beginPath(); pondPts(1.0).forEach(([a, b], k) => (k ? x.lineTo(px(a), pz(b) + dy) : x.moveTo(px(a), pz(b) + dy))); x.closePath(); x.fill(); }
    x.restore(); }
  /* V2.59.36：用户觉得深色过渡生硬，先去掉，整片同一个水色 */
  path(1.0); x.strokeStyle = 'rgba(236,240,222,.75)'; x.lineWidth = 6; x.stroke(); path(0.965); x.strokeStyle = 'rgba(190,215,195,.35)'; x.lineWidth = 5; x.stroke();   /* 水沫 */
  x.save(); path(0.93); x.clip(); x.strokeStyle = 'rgba(150,195,170,.4)'; x.lineWidth = 3;
  for (let i = 0; i < 70; i++) { const wx = cx + (rnd() - 0.5) * POND.rx * 2 * sx, wy = cy + (rnd() - 0.5) * POND.rz * 2 * sz, l = 18 + rnd() * 26; x.beginPath(); x.moveTo(wx - l, wy); x.quadraticCurveTo(wx, wy - 6, wx + l, wy); x.stroke(); }   /* 水波纹 */
  x.restore();
  for (const a of [0.5, 2.3, 3.9, 5.3]) { const lx = px(POND.x + Math.cos(a) * POND.rx * 0.8), ly = pz(POND.z + Math.sin(a) * POND.rz * 0.8); x.fillStyle = '#5f9a3a'; x.beginPath(); x.moveTo(lx, ly); x.arc(lx, ly, 16, a + 0.35, a + 0.35 + 5.6); x.closePath(); x.fill(); x.fillStyle = '#7cb648'; x.beginPath(); x.arc(lx - 3, ly - 3, 6, 0, 7); x.fill(); }   /* 荷叶 */
  return c; }

// V2.59.0 素材：用户出的贴纸图（tools/cut_fishcase.py 切好放在 assets/fishcase/）
const IMG = {};
/* V2.59.40：素材的缓存版本单独记（ASSET_V 和清单在 fishcase/assets.js），只有换图时才改 */
await Promise.all([...NAMES, ...(GROUND_CODE ? [] : ['ground'])].map((n) => {
  const im = new Image(); im.src = new URL('../assets/fishcase/' + n + '.webp?a=' + ASSET_V, import.meta.url).href; IMG[n] = im; return im.decode(); }));
if (GROUND_CODE) IMG.ground = codeGround();
H.printGround(({ g, X, Z }) => {
  const x0 = Math.min(X(B.x0), X(B.x1)), y0 = Math.min(Z(B.z0), Z(B.z1));
  g.drawImage(IMG.ground, x0, y0, Math.abs(X(B.x1) - X(B.x0)), Math.abs(Z(B.z1) - Z(B.z0)));
});

// ---- 纸片（沿用 papercraft 示例里的画法做占位）----
// ---- 3. the pieces: silhouettes + layered prints (the countryside examples), a few drawn here with fromDrawing -----
// Proportions from the shipped frames: the hero ~8 % of the frame height, trees ~2-2.5x the hero, bushes and rocks
// ~0.5-0.9x the hero, houses ~1.7x. Each kind is a function returning [outline, print].
let rnd = P2.rng(101);                // one seeded stream per section: an edit in one section never reshuffles another
const D = P2.draw2, between = (a, b) => a + rnd() * (b - a);
// slotted crosses (trees, pines) are placed without a yaw: the harness turns them as the source game does
const tuft = (w, h, n) => P2.shape.mound(rnd, { w, h, lobes: n, depth: 0.42 }); // rounded blades: pointed ones read as combs
const dome = (w, h, n = 24) => { const p = [[-w / 2, 0], [w / 2, 0]]; for (let i = 1; i < n; i++) { const a = (i / n) * Math.PI; p.push([Math.cos(a) * w / 2, Math.sin(a) * h]); } return p; };
const mound = (w, h, lobes = 7, depth = 0.18) => P2.shape.mound(rnd, { w, h, lobes, depth }); // flat base: stands on its fold
const peak = (w, h, lean = 0.15) => { const p = [[w / 2, 0]]; for (let i = 1; i < 28; i++) { const t = i / 28, x = w / 2 - t * w, k = Math.min(1, Math.abs(x / (w / 2) - lean)); p.push([x, h * (1 - Math.pow(k, 1.7)) * (0.95 + 0.05 * Math.sin(t * 11))]); } p.push([-w / 2, 0]); return p; };
const stonePrint = (P) => { P.gradient(P2.shade(C.stone, 0.1), P2.shade(C.stone, -0.15), 0.4); P.marks('brick', { color: P2.shade(C.stone, -0.45), alpha: 0.55, size: 0.08 }); P.marks('dot', { color: P2.shade(C.stone, 0.4), alpha: 0.4, size: 0.03, density: 0.4 }); P.innerShade(P2.shade(C.stone, -0.6), { alpha: 0.4, blurPx: 8 }); };
const K = {
  tree: () => { const h = between(7, 9), w = h * between(0.76, 0.86); return [P2.roughen(EX.shape.tree(rnd, { w, h, lobes: 7 + Math.floor(rnd() * 3), canopy: 0.76, trunk: 0.26 }), rnd), EX.paintTree({ leaf: [C.leafA, C.leafB, C.leafC][Math.floor(rnd() * 3)], trunk: C.trunk, ink: C.ink }, { trunkTop: 0.24 })]; },
  pine: () => { const h = between(7.5, 10); return [P2.roughen(EX.shape.pine(rnd, { w: h * 0.6, h }), rnd), EX.paintPine({ leaf: C.pine, trunk: C.trunk, ink: C.ink })]; },
  shrub: () => { const w = between(4, 5); return [P2.roughen(mound(w, w * 0.62, 9, 0.12), rnd), EX.paintBush({ leaf: C.leafB }, { bands: 2 })]; },
  flowers: () => [P2.roughen(mound(6, 2.0, 11, 0.25), rnd), EX.paintBush({ leaf: '#6f8f5a' }, { bands: 0, flowers: true, motifs: false })],
  tuft: () => [tuft(3.4, 2.4, 7), EX.paintBush({ leaf: '#8f9c5c' }, { bands: 2, flowers: false, motifs: false })],
  reeds: () => [tuft(3.0, 3.6, 9), EX.paintBush({ leaf: '#7d8f4f' }, { bands: 1, flowers: false, motifs: false })],
  rock: () => { const w = between(3.6, 5); return [P2.roughen(mound(w, w * 0.55, 4, 0.1), rnd), EX.paintRock({ stone: C.stone, ink: C.ink })]; },
  mushroom: () => [EX.props.mushroom(between(2.0, 2.5)), EX.paintMushroom()],
  stump: () => [P2.fromDrawing((g) => { D.rect(g, -0.45, 0, 0.9, 0.9, 0.05); D.ell(g, 0, 0.9, 0.45, 0.14); D.rect(g, 0.4, 0.5, 0.35, 0.1); }, { w: 1.6, h: 1.1, name: 'stump' }).map(([x, y]) => [x * 1.8, y * 1.8]), EX.paintWood({ wood: '#8a5634' }, { planks: 1 })],
  fox: () => EX.critter.fox(2.2),
  cat: () => EX.critter.cat(1.9, { coat: rnd() < 0.5 ? '#d98a3e' : '#8f8172' }),
  duck: () => EX.critter.duck(1.6),
  hen: () => EX.critter.hen(1.5),
  bench: () => [EX.props.bench(2.0), EX.paintWood({ wood: C.wood })],
  sign: () => [EX.props.signpost(3.2), EX.paintWood({ wood: '#b9844f' }, { planks: 1 })],
  barrel: () => [EX.props.barrel(2.2), EX.paintWood({ wood: '#97552f' }, { planks: 4, vertical: true })],
  fence: () => [EX.shape.fence({ w: 5.4, h: 2.0, pickets: 6 }), EX.paintWood({ wood: '#b07a48' }, { planks: 1 })],
  hay: () => [P2.roughen(dome(3.4, 2.4), rnd), (P) => { P.gradient(P2.shade(C.hay, 0.15), P2.shade(C.hay, -0.18), 0.5); P.marks('hatch', { color: P2.shade(C.hay, -0.4), alpha: 0.4, size: 0.05, angle: 0.5 }); P.marks('hatch', { color: P2.shade(C.hay, 0.35), alpha: 0.35, size: 0.07, angle: -0.4 }); P.innerShade(P2.shade(C.hay, -0.6), { alpha: 0.4, blurPx: 8 }); }],
  well: () => [P2.fromDrawing((g) => { D.rect(g, -0.62, 0, 1.24, 0.62, 0.08); D.rect(g, -0.56, 0.5, 0.1, 0.8); D.rect(g, 0.46, 0.5, 0.1, 0.8); D.poly(g, [[-0.82, 1.2], [0, 1.62], [0.82, 1.2]]); }, { w: 1.7, h: 1.66, name: 'well' }),
    (P) => { const { box, g } = P; stonePrint(P); P.draw(() => { g.fillStyle = C.wood; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.37, box.w + 2, box.h * 0.36); g.fillStyle = C.roof; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.72, box.w + 2, box.h); }); P.marks('scallop', { color: P2.shade(C.roof, -0.35), alpha: 0.6, size: 0.1, region: { ...box, y0: box.y0 + box.h * 0.74 } }); }],
  lamp: () => [P2.fromDrawing((g) => { D.rect(g, -0.07, 0, 0.14, 2.3); D.rect(g, -0.22, 2.2, 0.44, 0.5, 0.06); D.poly(g, [[-0.3, 2.68], [0, 2.95], [0.3, 2.68]]); D.rect(g, -0.25, 0, 0.5, 0.14); }, { w: 0.7, h: 3.0, name: 'lamp' }),
    (P) => { const { box, g } = P; P.fill('#4a3424'); P.draw(() => { g.fillStyle = '#ffd27a'; g.fillRect(box.x0 + box.w * 0.25, box.y0 + box.h * 0.75, box.w * 0.5, box.h * 0.12); }); P.innerShade('#1e120a', { alpha: 0.4, blurPx: 4 }); }],
  boat: () => [P2.fromDrawing((g) => { D.poly(g, [[-0.95, 0.32], [0.95, 0.32], [0.62, 0], [-0.62, 0]]); D.rect(g, -0.04, 0.3, 0.08, 1.25); D.poly(g, [[0.0, 0.46], [0.0, 1.5], [0.72, 0.52]]); }, { w: 2.0, h: 1.6, name: 'boat' }), // the sail touches the mast
    (P) => { const { box, g } = P; P.fill('#f3e6c8'); P.marks('stripe', { color: '#c8452d', alpha: 0.55, size: 0.09 }); P.draw(() => { g.fillStyle = '#a8432e'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.2 + 1); g.fillStyle = P2.rgba('#f6ead2', 0.8); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.12, box.w + 2, box.h * 0.025); }); P.innerShade('#4a2410', { alpha: 0.35, blurPx: 6 }); }],
  hill: (k) => [P2.roughen(peak(10 - k * 1.6, 8 - k * 1.8), rnd), EX.paintHill({ ground: P2.shade(C.hill, -0.16 + k * 0.12), accent: '#f3e6c8', ink: C.ink })]   // stepped lighter toward the front,
};
// the shipped bush: a darker scalloped body card and, in front of it, a lighter inner card with the printed sprigs,
// berries and a grass fan at its foot (two cards on one hinge, a soft shadow between them)
function bushStack(x, z, { yaw = 0, scale = 1, sway = 0.6, parent = null, order = null } = {}) {
  const w = between(5.5, 7.5), col = rnd() < 0.55 ? C.bush : C.bushB, inner = P2.mix(col, col === C.bush ? '#efdcae' : '#f2b45a', 0.55);
  const node = layeredCard([
    { pts: P2.roughen(mound(w, w * 0.42, 6, 0.2), rnd), paint: EX.paintBush({ leaf: P2.shade(col, -0.1) }, { bands: 0, motifs: false, grass: false }) },
    { pts: P2.roughen(mound(w * 0.74, w * 0.3, 5, 0.14), rnd), paint: EX.paintBush({ leaf: inner, stem: P2.shade(col, -0.35) }, { bands: 0 }), z: 0.4 },
  ], H.cardOpts(x, z, scale, parent, RES));
  return popup(null, null, { node, height: w * 0.42, x, z, yaw, scale, sway, parent, order });
}
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
const free = (x, z, m = 0) => !inPond(x, z, 1.18 + m * 0.03) && x > B.x0 + 1.5 && x < B.x1 - 1.5 && z > B.z0 + 1.5 && z < B.z1 - 1 && keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);
const LIFE = { chimneys: [], flowers: [], floaters: [], creatures: [] };
const BEHAVIOUR = { hen: 'peck', fox: 'shy', cat: 'pet' };
// a group: 4-8 DIFFERENT pieces tight together (a door scene may be 2-3), biggest at the back; every member needs room
const BACK_TO_FRONT = ['bush', 'shrub', 'flowers', 'rock', 'fence', 'barrel', 'tuft', 'stump', 'mushroom', 'fox', 'cat', 'hen'];
function group(x, z, kinds, size = 1, ok = free) {
  const rank = (k) => { const i = BACK_TO_FRONT.indexOf(k); return i < 0 ? BACK_TO_FRONT.length : i; };
  kinds = kinds.slice().sort((a, b) => rank(a) - rank(b));
  clusterLayout(x, z, { n: kinds.length, size: size * 5.5, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
    if (!ok(c.x, c.z, 0.2)) return;
    if (kinds[i] === 'bush') { bushStack(c.x, c.z, { yaw: c.yaw, scale: c.scale * size }); return; }
    const [pts, paint] = K[kinds[i]]();
    const h = popup(pts, paint, { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * size, sway: ['shrub', 'tuft', 'reeds', 'flowers'].includes(kinds[i]) ? 0.6 : 0 });
    if (BEHAVIOUR[kinds[i]]) LIFE.creatures.push([h, BEHAVIOUR[kinds[i]]]);
    if (kinds[i] === 'flowers') LIFE.flowers.push([c.x, c.z]);
  });
}
const heroDoll = () => {
  const g = new H.THREE.Group(), body = new H.THREE.Group(); g.add(body);
  const PROFILE = -Math.PI / 2;                                       // a profile card: its +x points forward (+z)
  const T = 0.05, GAP = 0.03, SIDE = 0.01;                            // card thickness; air between layers; beside each other
  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 64, seed, back, folds: [], geomPts: cut });
    m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m); return m;   // named: clips() reports by name
  };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  // a profile card's z so its front edge (its outline's +x, which faces forward) stays a gap behind a front card at z0
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => {   // keep lo <= y (k 0: x) <= hi
    const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (ok(a)) out.push(a); if (ok(a) !== ok(b)) { const t = (v - a[k]) / (b[k] - a[k]); out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]); } });
    return out;
  }, pts);
  const plain = (c) => (P) => { P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.1), 0.5); P.felt(); P.innerShade(P2.shade(c, -0.5), { alpha: 0.25, blurPx: 8 }); };
  const jacket = '#2f6f8a', jacketSide = '#2a6178', collar = '#efe2c4', hat = '#d9a33a', trousers = '#3c5a3a', skin = '#f1d9b8', hair = '#9a5a2a';
  // the layers, front to back: hat (z 0.16), face (0.08), jacket and arms (0), legs (-0.16); the profiles behind them
  const Z = { hat: 0.16, face: 0.08, jacket: 0, legs: -0.16 };
  // the torso: the jacket front (collar, buttons, a pocket) with its side (a seam, a side pocket) behind it; a plain back
  const jacketFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(jacket); D.rect(gg, -0.38, 0, 0.76, 1.28, 0.22);
    gg.fillStyle = ink(collar); D.poly(gg, [[-0.26, 1.28], [0.26, 1.28], [0.1, 1.08], [-0.1, 1.08]]);
    gg.fillStyle = ink('#245a72', 'print'); D.rect(gg, -0.3, 0.18, 0.2, 0.2, 0.04); D.rect(gg, -0.38, 0.62, 0.76, 0.04);
    gg.fillStyle = ink('#e8c25a', 'print'); D.ell(gg, 0.04, 0.95, 0.035, 0.035); D.ell(gg, 0.04, 0.75, 0.035, 0.035); D.ell(gg, 0.04, 0.45, 0.035, 0.035);
  }, { w: 0.85, h: 1.3, name: 'jacket' });
  const jacketY = 0.78, jx = ext(jacketFront), jacketTop = jacketY + jx.y1;
  card(jacketFront, 301, { y: jacketY, z: Z.jacket, back: plain(P2.shade(jacket, -0.06)), name: 'jacket' });
  const jacketSidePiece = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(jacketSide); D.rect(gg, -0.24, 0, 0.48, 1.24, 0.18);
    gg.fillStyle = ink('#1f5064', 'print'); D.rect(gg, -0.02, 0.05, 0.04, 1.1); D.rect(gg, 0.06, 0.2, 0.14, 0.16, 0.03);
  }, { w: 0.55, h: 1.3, name: 'jacket side' });
  const TORSO = 0.32;                                                 // the torso's depth: its side card trimmed to it
  const jacketSideZ = behind(jacketSidePiece, Z.jacket), jacketBack = Z.jacket - T / 2 - GAP - TORSO;
  card(jacketSidePiece, 302, { y: 0.8, z: jacketSideZ, ry: PROFILE, name: 'jacket side', cut: band(jacketSidePiece[0], jacketBack - jacketSideZ, 9, 0) });
  // legs: a frontal + a profile card per leg, from hip pivots set apart (the legs never overlap each other, nor the
  // jacket's side card) and a layer behind the jacket, deeper than the jacket's hem moves through when they swing
  const legFront = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(trousers); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink('#4a2a18'); D.rect(gg, -0.12, 0, 0.24, 0.22, 0.07); }, { w: 0.3, h: 1.0, name: `leg ${i}` });
  const legSide = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(trousers, -0.08)); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink('#4a2a18'); D.rect(gg, -0.1, 0, 0.3, 0.22, 0.08); }, { w: 0.45, h: 1.0, name: `leg ${i} side` });
  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;                       // the inner edge clears the jacket's side card
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new H.THREE.Group(); hip.position.set(x, 0.95, Z.legs); body.add(hip);
    const side = legSide(i);
    card(legFront(i), 310 + i, { y: -0.97, parent: hip, name: `leg ${i}` });
    card(side, 320 + i, { y: -0.97, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg ${i} side` });
    return hip;
  });
  // the head: a face in front of the jacket (hair printed on its back), its profile behind it, trimmed to the band
  // between the collar and the hat's brim so it shares the centre plane with neither the jacket's side nor the hat's
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.38, 0.36, 0.38);
    gg.fillStyle = ink(hair, 'print'); D.rect(gg, -0.3, 0.5, 0.6, 0.12, 0.06);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, -0.12, 0.35, 0.04, 0.05); D.ell(gg, 0.12, 0.35, 0.04, 0.05);
    gg.fillStyle = ink('#c9845a', 'print'); for (const fx of [-0.2, -0.16, 0.16, 0.2]) D.ell(gg, fx, 0.25, 0.015, 0.015);
    gg.fillStyle = ink('#8a3a22', 'print'); D.rect(gg, -0.07, 0.17, 0.14, 0.03, 0.015);
  }, { w: 0.8, h: 0.8, name: 'face' });
  card(face, 304, { y: 1.88, z: Z.face, back: plain(hair), name: 'face' });
  const hatY = 2.42, headY = 1.86;
  const headSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(skin, -0.04)); D.ell(gg, 0, 0.38, 0.34, 0.38);
    gg.fillStyle = ink(hair); D.ell(gg, -0.12, 0.44, 0.24, 0.32);
    gg.fillStyle = ink('#e0b896', 'print'); D.ell(gg, 0.02, 0.36, 0.06, 0.08);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, 0.22, 0.35, 0.03, 0.045);
  }, { w: 0.75, h: 0.8, name: 'head side' });
  const headSideZ = behind(headSide, Z.face), headBack = headSideZ + ext(headSide).x0;   // the back of the head (hair)
  card(headSide, 305, { y: headY, z: headSideZ, ry: PROFILE, name: 'head side',
    cut: band(headSide[0], jacketTop + GAP - headY, hatY - GAP - headY) });
  // the knitted bobble hat: a frontal crown in front of the face, a profile crown behind it, a pompom on both
  const hatPiece = (c) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(c); D.rect(gg, -0.34, 0, 0.68, 0.36, 0.16);
    gg.fillStyle = ink(P2.shade(c, -0.22)); D.rect(gg, -0.35, 0, 0.7, 0.1, 0.04);
    gg.fillStyle = ink('#c8452d', 'print'); D.rect(gg, -0.34, 0.18, 0.68, 0.05);
    gg.fillStyle = ink('#f3e6c8'); D.ell(gg, 0, 0.42, 0.13, 0.12);
  }, { w: 0.75, h: 0.6, name: 'hat' });
  card(hatPiece(hat), 306, { y: hatY, z: Z.hat, name: 'hat' });
  const hatSide = hatPiece(P2.shade(hat, -0.06));
  card(hatSide, 307, { y: hatY, z: behind(hatSide, Z.face), ry: PROFILE, name: 'hat side' });
  // arms: a frontal + a profile card each, from shoulder pivots just outside the jacket (a swinging arm never sweeps
  // through the body); the right hand carries the watering can, hung just below the hand
  const armArt = (c, name) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.1, 0.14, 0.2, 0.66, 0.09); gg.fillStyle = ink(collar); D.rect(gg, -0.1, 0.12, 0.2, 0.09, 0.04); gg.fillStyle = ink(skin); D.ell(gg, 0, 0.08, 0.09, 0.08); }, { w: 0.3, h: 0.85, name });
  const shoulderX = jx.x1 + ext(armArt(jacket, 'arm')).x1 + SIDE;     // right against the jacket's edge, never over it
  const arms = [-shoulderX, shoulderX].map((x, i) => {
    const sh = new H.THREE.Group(); sh.position.set(x, 1.98, Z.jacket); body.add(sh);
    const side = armArt(jacketSide, `arm ${i} side`);
    card(armArt(jacket, `arm ${i}`), 330 + i, { y: -0.8, parent: sh, name: `arm ${i}` });
    card(side, 340 + i, { y: -0.8, z: behind(side, 0), ry: PROFILE, parent: sh, name: `arm ${i} side` });
    return sh;
  });
  const can = P2.drawnPiece((gg, ink) => {                           // the can, in profile: spout forward, a handle on top
    gg.fillStyle = ink('#9fb0b0'); D.rect(gg, -0.2, 0, 0.4, 0.36, 0.05); D.poly(gg, [[0.16, 0.12], [0.24, 0.16], [0.48, 0.44], [0.44, 0.48]]);
    gg.fillStyle = ink('#7c8c8c'); D.rect(gg, -0.12, 0.34, 0.24, 0.12, 0.04);
    gg.fillStyle = ink('#5f6d6d', 'print'); D.rect(gg, -0.2, 0.1, 0.4, 0.03); D.rect(gg, -0.2, 0.24, 0.4, 0.03);
  }, { w: 1.05, h: 0.55, name: 'watering can' });
  card(can, 350, { y: -0.8 - GAP - ext(can).y1, ry: PROFILE, parent: arms[1], name: 'watering can' });
  // the basket on the back: its side card right behind the torso's (a plane aside where it passes the head's profile),
  // its card behind both (seen from behind: the weave on its back); greens poke up at the shoulders
  const basket = (side) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink('#3f7a3a'); for (const [x, a] of [[-0.18, -0.3], [-0.02, 0.1], [0.14, 0.4]]) D.poly(gg, [[x - 0.05, 0.8], [x + 0.05, 0.8], [x + Math.sin(a) * 0.3 + 0.03, 1.32], [x + Math.sin(a) * 0.3 - 0.03, 1.32]]);
    gg.fillStyle = ink(side ? '#a67c40' : '#b58a4a'); D.rect(gg, side ? -0.22 : -0.32, 0, side ? 0.44 : 0.64, 0.86, 0.1);
    gg.fillStyle = ink('#8a6230', 'print'); for (let k = 0; k < 4; k++) D.rect(gg, side ? -0.22 : -0.32, 0.12 + k * 0.18, side ? 0.44 : 0.64, 0.05);
  }, { w: 0.75, h: 1.4, name: 'basket' });
  const basketSide = basket(true), bs = ext(basketSide), basketY = 0.96, DEPTH = 0.25;   // its depth: the side card trimmed
  const basketSideZ = jacketBack - GAP - bs.x1, basketZ = basketSideZ + bs.x1 - DEPTH - GAP - T / 2;
  card(basketSide, 361, { x: T + SIDE, y: basketY, z: basketSideZ, ry: PROFILE, name: 'basket side', cut: band(basketSide[0], bs.x1 - DEPTH, 9, 0) });
  card(basket(false), 360, { y: basketY, z: Math.min(basketZ, headBack - T / 2 - GAP), name: 'basket' });
  // the stride (motion.md section 8): the phase runs with the distance walked; in the stance a leg's angle is LINEAR in
  // distance, so the planted foot stays put; the swing eases forward; arms swing opposite the legs (the loaded arm
  // less); the body bobs twice per stride. Rotation only, never a scale.
  const legLen = 0.97 * 1.25, stepLen = 1.2, R = stepLen / (2 * legLen);
  const leg = (ph, gait) => { const u = (ph / Math.PI) % 2, A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
  g.userData.stride = (walked, gait) => {
    const ph = walked / stepLen * Math.PI, l0 = leg(ph, gait), l1 = leg(ph + Math.PI, gait);
    legs[0].rotation.x = -l0; legs[1].rotation.x = -l1;              // + forward = the foot toward +z
    arms[0].rotation.x = l0 * 0.7; arms[1].rotation.x = l1 * 0.7 * 0.3;   // opposite the leg on its side; the can arm swings less
    body.position.y = Math.abs(Math.sin(ph)) * 0.05 * gait;
  };
  return g;
};

// ---- 世界（V2.59.0 换成贴纸图）：栈桥、钓鱼的小人、帐篷篝火、四周的树丛和小物 ----
let ROD_TIP = null, setPose = () => {};
/* V2.59.40：同一张图只做一次纸片（imageCard 要逐像素处理图片，之前每棵树、每丛草都重做一遍，一百多次，是打开慢的主要原因），之后复制并按高度缩放 */
const CARD_CACHE = {}, CARD_H = 3;
const card = (n, height, o = {}) => { let node;
  if (o.card) node = imageCard(IMG[n], { height, paper: null /* V2.59.23：去掉纸纹凹凸 */, ...o.card });
  else { CARD_CACHE[n] ||= imageCard(IMG[n], { height: CARD_H, paper: null, maxPx: 640 }); node = CARD_CACHE[n].clone(); return popup(null, null, { ...o, node, height: CARD_H, scale: (o.scale || 1) * height / CARD_H }); }   /* popup 会用 scale 覆盖 node 的缩放，所以缩放交给它 */
  return popup(null, null, { node, height, ...o }); };
function buildWorld() {
  const T3 = H.THREE;
  // 栈桥：一块铺着木板贴图的厚板，从岸边（z≈9）伸进池塘到小人脚下，下面几根桩子
  const PW = 2.6, PL = 8.4, PY = 0.55, px = HERO_AT[0], pz = HERO_AT[1] + PL / 2 - 0.9;
  { /* V2.59.26：栈桥改成代码画的卡通木板（和贴纸树一个画风）：一块块颜色略不同的横木板、深色描边缝、亮边、钉子、外圈奶白描边 */
    const cw = 256, ch = Math.round(256 * PL / PW), dc = document.createElement('canvas'); dc.width = cw; dc.height = ch; const d2 = dc.getContext('2d'); let pr = 9; const prn = () => ((pr = (pr * 16807) % 2147483647) / 2147483647);
    d2.fillStyle = '#6b3f22'; d2.fillRect(0, 0, cw, ch); const PN = Math.max(6, Math.round(PL / 0.55)), ph = ch / PN;
    for (let i = 0; i < PN; i++) { const y = i * ph, jx = (prn() - 0.5) * 10; d2.fillStyle = ['#c98d52', '#d39a5c', '#bf834a', '#cf9456'][i % 4]; d2.beginPath(); d2.roundRect(10 + jx, y + 3, cw - 20, ph - 6, 6); d2.fill();
      d2.fillStyle = 'rgba(255,236,200,.45)'; d2.fillRect(16 + jx, y + 5, cw - 32, 3); d2.fillStyle = 'rgba(90,50,24,.35)'; d2.fillRect(24 + jx + prn() * 60, y + ph * 0.5, 40 + prn() * 50, 2);
      d2.fillStyle = '#5a341c'; for (const nx of [26, cw - 26]) { d2.beginPath(); d2.arc(nx + jx, y + ph / 2, 3.5, 0, 7); d2.fill(); } }
    d2.strokeStyle = '#fff6e6'; d2.lineWidth = 8; d2.strokeRect(4, 4, cw - 8, ch - 8);
    const deck = new T3.CanvasTexture(dc); deck.colorSpace = T3.SRGBColorSpace;
    const side = new T3.MeshLambertMaterial({ color: '#9a6236' }), top = new T3.MeshLambertMaterial({ map: deck });
    const pier = new T3.Group(), slab = new T3.Mesh(new T3.BoxGeometry(PW, 0.28, PL), [side, side, top, side, side, side]);
    slab.position.y = PY; slab.castShadow = slab.receiveShadow = true; pier.add(slab);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 0], [1, 0]]) { const post = new T3.Mesh(new T3.CylinderGeometry(0.24, 0.26, PY + 0.2, 10), new T3.MeshLambertMaterial({ color: '#7a4a28' }));   /* 粗一点的木桩 */ post.position.set(dx * (PW / 2 - 0.2), (PY - 0.2) / 2, dz * PL / 2 * 0.8 - 0.5 * dz); post.castShadow = true; pier.add(post); }
    pier.position.set(px, 0, pz); H.scene.add(pier); }
  mark(px, pz, 2.5); mark(px, pz + 3, 2.5);
  // 钓鱼的小人：三帧背影（拿竿 / 抛竿 / 收线），同一个脚底位置，只显示当前这一帧
  { const hero = new T3.Group(), K = 3.3 / IMG.fisher1.naturalHeight, frames = [];       // 每帧按同一个像素比例，保持原图里的大小关系
    for (const n of ['fisher1', 'fisher2', 'fisher3']) {
      const im = IMG[n], c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height; let fx = 0, fn = 0, tip = [0, 0], best = -1e9;
      for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) { if (d[(y * w + xx) * 4 + 3] < 200) continue; if (y > h * 0.92) { fx += xx; fn++; } const sc = xx + (h - y) * 0.5; if (sc > best) { best = sc; tip = [xx, y]; } }
      const H2 = h * K, W2 = w * K, foot = fn ? fx / fn / w : 0.5, node = imageCard(im, { height: H2, paper: null });
      node.position.x = (0.5 - foot) * W2; node.visible = !frames.length;
      hero.add(node); frames.push({ node, tip: [(tip[0] / w - foot) * W2, (1 - tip[1] / h) * H2 - 0.35] });   // 竿尖（白边往里收一点）
    }
    const inner = new T3.Group(); inner.add(hero); hero.position.y = PY + 0.14;
    popup(null, null, { node: inner, height: 3.4, x: HERO_AT[0], z: HERO_AT[1] });
    ROD_TIP = new T3.Object3D(); hero.add(ROD_TIP);
    let cur = -1; setPose = (k) => { if (k === cur) return; cur = k; frames.forEach((f, i) => (f.node.visible = i === k)); ROD_TIP.position.set(frames[k].tip[0], frames[k].tip[1], 0.1); };
    setPose(0); }
  // 露营：左下踩秃的空地上搭帐篷，旁边篝火、提灯
  const TENT = [18.6, -1.2];   /* V2.59.27：沙岸变宽后帐篷左边压到沙地，往右挪 */   // V2.59.5：再往前挪到那棵树前面（蓝框），看得见   // V2.59.4：挪到池塘右边（用户标注的黄框）
  card('tent', 4.2, { x: TENT[0], z: TENT[1], yaw: 0.2 }); mark(TENT[0], TENT[1], 4.5);
  card('fire', 1.7, { x: 18.2, z: 2.6 }); H.lamp(18.2, 1.2, 2.6, 0.9, 7); mark(18.2, 2.6, 1.8);   /* V2.59.44：篝火挪到帐篷正前方 */
  card('lantern', 3, { x: TENT[0] - 3.6, z: TENT[1] + 3.0 }); H.lamp(TENT[0] - 3, 2.2, TENT[1] + 3.0, 0.6, 6); mark(TENT[0] - 3.6, TENT[1] + 3.0, 1.4);   /* V2.59.27：提灯挪到帐篷左前方，避开前面那棵树 */   // 提灯挂在帐篷旁边
  card('sign', 1.9, { x: px + 2.6, z: pz + 3.4 }); mark(px + 2.6, pz + 3.4, 1.2);
  // 池边的芦苇（V2.59.4：按用户标注的位置，投到池塘边上）
  rnd = P2.rng(77);
  for (const [rx, rz] of [[-12.8, -10], [-14, -6.4], [-13.3, -2.3], [-12.6, 0.1], [7.2, -11.1], [9.5, -4], [9.8, -1.5], [-10.5, 3.5]]) {
    const ang = Math.atan2((rz - POND.z) / POND.rz, (rx - POND.x) / POND.rx), k = 1.02 + rnd() * 0.05, x = POND.x + Math.cos(ang) * POND.rx * k, z = POND.z + Math.sin(ang) * POND.rz * k;
    for (let j = 0; j < 2; j++) card('reed' + (1 + Math.floor(rnd() * 4)), (2 + rnd() * 0.6) * 1.5 /* V2.59.24 */, { x: x + (j ? 0.9 : 0) * Math.cos(ang + 1.6), z: z + (j ? 0.9 : 0) * Math.sin(ang + 1.6), yaw: (rnd() - 0.5) * 0.5, sway: 0.7 });
    mark(x, z, 1.2); }
  // 树沿着箱子边围一圈；空处放成组的灌木、花、蘑菇、石头
  // 树（V2.59.4：按用户画的红圈位置和大小，比之前大约 1.6 倍）；大灌木按蓝线
  rnd = P2.rng(202);
  /* V2.59.27：沙岸画到 1.12 倍池塘，树根离池塘中心不到 1.3 倍就沿径向往外推 */
  const offShore = (x, z, need = 1.3) => { const a = Math.atan2((z - POND.z) / POND.rz, (x - POND.x) / POND.rx), w = 1 + 0.06 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 5), k = Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz) / w;
    if (k >= need) return [x, z]; const f = need / k; return [POND.x + (x - POND.x) * f, Math.max(B.z0 + 0.9, POND.z + (z - POND.z) * f)]; };
  const TREES = [[-19.6, -13.4], [-14.4, -13.2], [-7.3, -14.0], [5.3, -12.0], [10.1, -13.8], [15.7, -11.0], [12.9, -8.4], [16.8, -8.2], [21.2, -2.6], [21.6, 9.6] /* V2.59.44：原 (20.1, 6.3) 挡住帐篷前的篝火 */, [15.2, 10.6], [-21.8, -9.2], [-16.3, -7.1], [-20.5, 5.5]];
  // V2.59.5：白圈处补三棵（黄 / 浅绿 / 深绿）；木平台左边加一丛大灌木
  for (const [x, z, n] of [[-18.6, -2.4, 'tree4'], [-15.9, 7.6, 'tree6'], [18.6, -14.8, 'tree3']]) { card(n, 7.8 + rnd() * 1.2, { x, z, sway: 0.5 }); mark(x, z, 2.6); }
  card('bush3', 2.6, { x: -8.8, z: 7.4, sway: 0.3 }); mark(-8.8, 7.4, 2.4);
  TREES.forEach(([x1, z1], i) => { const [x0, z] = offShore(x1, z1), x = Math.max(-18.8, Math.min(18.8, x0)); /* V2.59.7：树冠约 8 宽，离左右箱壁留够距离 */ mark(x, z, 2.6); if (i % 4 === 2) card('pine' + (1 + Math.floor(rnd() * 4)), 8.4 + rnd() * 1.2, { x, z, sway: 0.4 }); else card('tree' + (1 + Math.floor(rnd() * 8)), 7.8 + rnd() * 1.4, { x, z, sway: 0.5 }); });
  for (const [x, z, n] of [[-10.8, -12.6, 'bush3'], [-6.2, -15, 'bush9'], [11.6, -10, 'bush1']]) { card(n, 2.8, { x, z, sway: 0.3 }); mark(x, z, 2.4); }
  const SMALL = [['bushA', 1.7], ['bushB', 1.7], ['bushF', 1.7], ['flowers1', 1.3], ['flowers2', 1.3], ['grass', 1.2], ['mushroom', 1.2], ['rock1', 1.3], ['rock2', 0.9], ['stump', 1.2],
    ...Array.from({ length: 12 }, (_, i) => ['bush' + (i + 1), 1.4 + (i % 3) * 0.25])];
  for (let k = 0; k < 220; k++) {
    const x = B.x0 + 2 + rnd() * (B.x1 - B.x0 - 4), z = B.z0 + 2 + rnd() * (B.z1 - B.z0 - 3);
    if (!free(x, z, 1.1)) continue;
    const n = 1 + Math.floor(rnd() * 3);
    for (let j = 0; j < n; j++) { const [nm, h] = SMALL[Math.floor(rnd() * SMALL.length)]; const cx = x + (j - (n - 1) / 2) * 1.3, cz = z + (rnd() - 0.5) * 0.8; card(nm, h * (0.85 + rnd() * 0.3), { x: cx, z: cz, yaw: (rnd() - 0.5) * 0.4, sway: 0.3 }); if (nm.startsWith('flowers')) LIFE.flowers.push([cx, cz]); }
    mark(x, z, 2.6);
  }
}

// ---- 箱子（V2.59.0 换成贴图）：皮革箱壁、立在后面的箱盖（地图内衬）、黄铜包角、正面一条旅行贴纸 ----
let METAL_ENV = null;
function metalM(color, rough) { if (!METAL_ENV) { const pm = new H.THREE.PMREMGenerator(H.renderer); METAL_ENV = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); }
  return new H.THREE.MeshStandardMaterial({ color, metalness: 0.9, roughness: rough, envMap: METAL_ENV, envMapIntensity: 0.9 }); }
let LID_AT = null, LID_TR = null, LID = null, LIDM = null, lidA = Math.PI / 2, lidAnim = null;   /* lidA：箱盖角度，π/2 = 合上，LID_OPEN = 打开 */
const LID_OPEN = -0.75;
function lidTo(to, dur) { lidAnim = { from: lidA, to, t0: performance.now(), dur: dur * 1000 }; }
H.onStep(() => { if (window.__fcCloud) window.__fcCloud.uCloudK.value = 0.3 * Math.max(0, Math.min(1, (Math.PI / 2 - lidA) / (Math.PI / 2 - LID_OPEN)));   /* V2.59.31：箱盖合着没有云影，打开后才有 */
  if (lidAnim) { const k = Math.min(1, (performance.now() - lidAnim.t0) / lidAnim.dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; lidA = lidAnim.from + (lidAnim.to - lidAnim.from) * e; if (k >= 1) lidAnim = null; }
  if (LID) { LID.rotation.x = lidA; LID.updateMatrixWorld(true); LIDM.getWorldPosition(LID_AT); LID_TR.set(LIDM.userData.w / 2, LIDM.userData.h / 2, 0); LIDM.localToWorld(LID_TR); } });   /* LID_TR：箱盖右上角，关闭按钮跟着它 */
function buildCase() {
  const T3 = H.THREE, g = new T3.Group();
  const tx = (im, rx = 1, ry = 1) => { const t = new T3.Texture(im); t.colorSpace = T3.SRGBColorSpace; t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; return t; };
  const H0 = 4.2, Tk = 1.1, HW = 0.8 * (B.x1 - B.x0 + Tk * 2) * (484 / 2172) /* V2.59.20：下半箱高度改成原来的 4/5 */, BOT = H0 - 0.4 - HW;   // V2.59.3：箱壁高度按正面贴图的比例定，贴图不变形   // V2.59.1：箱体加厚到 2.5 倍，往下加（上沿不变，免得挡住箱子里的东西）
  const W = B.x1 - B.x0, D2 = B.z1 - B.z0, brass = metalM('#b8924c', 0.55);   /* V2.59.35：磨砂一点的旧铜 */
  /* V2.59.34 铜件改成真金属材质：MeshStandardMaterial（金属度 0.9）+ 一张"房间"环境反射图（只给铜件用，不影响纸片和皮革），有高光和反光 */
  /* V2.59.19：先去掉箱子的全部贴图，纯色测试开场动画和尺寸；贴图之后再做。
     V2.59.21：造型照用户给的参考图（黄色复古皮箱）：八个黄铜圆角包角、箱口一圈黄铜包边、前面皮提手 + 黄铜座、
     两个黄铜锁扣各连一条往下的皮带、箱盖前沿的锁扣座、后面铰链。颜色暂不跟参考图 */
  const CASE = '#c9a27a', CASE_IN = '#ead2b0';   /* V2.59.30：箱盖内侧四壁用内衬布的颜色 */
  /* V2.59.29 用户出的浅棕皮革（无缝方图）：按每个面的实际尺寸铺，约 10 个单位一块，不拉伸 */
  const leatherTex = tx(IMG['case-leather']), LT = 10;
  const lb = (w, h, d) => { const geo = new T3.BoxGeometry(w, h, d), uv = geo.attributes.uv; for (let i = 0; i < 24; i++) { const f = i >> 2, [a, b2] = f < 2 ? [d, h] : f < 4 ? [w, d] : [w, h]; uv.setXY(i, uv.getX(i) * a / LT, uv.getY(i) * b2 / LT); } return geo; };
  const outM = new T3.MeshLambertMaterial({ map: leatherTex }), inM = new T3.MeshLambertMaterial({ color: CASE_IN }), strapM = new T3.MeshLambertMaterial({ color: '#7a4a26' }), darkBrass = metalM('#7e5e2c', 0.62);
  const OW = W + Tk * 2, OD = D2 + Tk * 2, ZC = (B.z0 + B.z1) / 2, TOP = H0 - 0.4;
  const add = (geo, mat, x, y, z, parent = g) => { const m = new T3.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const rbox = (w, h, d, r = 0.4) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01));
  const leatherBox = () => Array(6).fill(outM);
  // 下半箱：四面壁 + 底
  add(lb(OW, HW, Tk), outM, 0, BOT + HW / 2, B.z0 - Tk / 2); add(lb(OW, HW, Tk), outM, 0, BOT + HW / 2, B.z1 + Tk / 2);
  add(lb(Tk, HW, D2), outM, B.x0 - Tk / 2, BOT + HW / 2, ZC); add(lb(Tk, HW, D2), outM, B.x1 + Tk / 2, BOT + HW / 2, ZC);
  add(lb(OW - 0.04, Tk, OD - 0.04), outM, 0, BOT + Tk / 2 + 0.02, ZC);   /* V2.59.31：底板缩进一点，不和箱壁外表面共面（之前边缘频闪） */
  // 箱口一圈黄铜包边（略凸出箱壁）
  { const bh = 0.42, bt = Tk + 0.2; add(new T3.BoxGeometry(OW + 0.2, bh, bt), brass, 0, TOP - bh / 2 + 0.03, B.z0 - Tk / 2); add(new T3.BoxGeometry(OW + 0.24, bh, bt), brass, 0, TOP - bh / 2 + 0.03, B.z1 + Tk / 2);
    add(new T3.BoxGeometry(bt + 0.02, bh - 0.01, OD - 0.02), brass, B.x0 - Tk / 2, TOP - bh / 2 + 0.025, ZC); add(new T3.BoxGeometry(bt + 0.02, bh - 0.01, OD - 0.02), brass, B.x1 + Tk / 2, TOP - bh / 2 + 0.025, ZC); }
  // 八个黄铜圆角包角（下半箱上下各四个）
  /* V2.59.22 包角：贴着外角的薄铜壳（只凸出箱面一点），三个外露面各有铆钉 */
  const rivet = new T3.SphereGeometry(0.16, 8, 6);
  const corner = (ox, oy, oz, sx, sy, sz, parent = g) => { const s0 = 2.5, h0 = 2.1, e = 0.14;   /* ox/oy/oz：外角点；sx/sy/sz：朝外的方向（±1） */
    add(rbox(s0, h0, s0, 0.5), brass, ox - sx * (s0 / 2 - e), oy - sy * (h0 / 2 - e), oz - sz * (s0 / 2 - e), parent);
    add(rivet, darkBrass, ox - sx * 1.1, oy - sy * 1.0, oz + sz * e, parent); add(rivet, darkBrass, ox + sx * e, oy - sy * 1.0, oz - sz * 1.1, parent); };
  for (const [ox, sx] of [[B.x0 - Tk, -1], [B.x1 + Tk, 1]]) for (const [oz, sz] of [[B.z0 - Tk, -1], [B.z1 + Tk, 1]]) { corner(ox, TOP, oz, sx, 1, sz); corner(ox, BOT, oz, sx, -1, sz); }
  // 箱盖：浅盒子（顶板 + 四面边），铰链在后沿；本地 y = 箱子前后方向，本地 -z = 盒子深度（合上时朝上）
  const LW = OW, lidH = OD, LD = Math.min(HW * 0.85, 7), PT = Tk * 0.8, lid = new T3.Group();
  lid.position.set(0, TOP + 0.06, B.z0 - Tk); lid.rotation.x = lidA;   /* 抬 0.06，合上时不和箱壁顶面重叠 */
  const part = (w, h, d, x, y, z, innerFace) => { const mats = Array(6).fill(outM); if (innerFace != null) mats[innerFace] = inM; return add(lb(w, h, d), mats, x, y, z, lid); };
  const lidM = part(LW, lidH, PT, 0, lidH / 2, -LD + PT / 2, 4);   /* 顶板，+z 面朝里 */
  part(LW, Tk, LD - PT, 0, Tk / 2, -(LD - PT) / 2, 2); part(LW, Tk, LD - PT, 0, lidH - Tk / 2, -(LD - PT) / 2, 3);
  part(Tk, lidH - Tk * 2, LD - PT, -LW / 2 + Tk / 2, lidH / 2, -(LD - PT) / 2, 0); part(Tk, lidH - Tk * 2, LD - PT, LW / 2 - Tk / 2, lidH / 2, -(LD - PT) / 2, 1);
  { const bh = 0.4, bt = Tk + 0.2; add(new T3.BoxGeometry(LW + 0.2, bt, bh), brass, 0, Tk / 2, -bh / 2 + 0.02, lid); add(new T3.BoxGeometry(LW + 0.24, bt, bh), brass, 0, lidH - Tk / 2, -bh / 2 + 0.02, lid);
    add(new T3.BoxGeometry(bt + 0.02, lidH - 0.02, bh - 0.01), brass, -LW / 2 + Tk / 2, lidH / 2, -bh / 2 + 0.025, lid); add(new T3.BoxGeometry(bt + 0.02, lidH - 0.02, bh - 0.01), brass, LW / 2 - Tk / 2, lidH / 2, -bh / 2 + 0.025, lid); }
  for (const [x, sx] of [[-LW / 2, -1], [LW / 2, 1]]) for (const [y, sy] of [[0, -1], [lidH, 1]]) { const s0 = 2.5, d0 = 2.1, e = 0.14;   /* 箱盖顶板四角的包角（本地 -z 是顶面） */
    add(rbox(s0, s0, d0, 0.5), brass, x - sx * (s0 / 2 - e), y - sy * (s0 / 2 - e), -LD - e + d0 / 2, lid); add(rivet, darkBrass, x - sx * 1.1, y + sy * e, -LD + 1.0, lid); add(rivet, darkBrass, x + sx * e, y - sy * 1.1, -LD + 1.0, lid); }
  { /* V2.59.30 箱盖里面贴用户出的内衬图（明信片、车票、干花……），铺在四面侧壁围出来的那块平板上；图 3:2、板约 1.6:1，上下各裁一点不变形 */
    const t = new T3.Texture(IMG['case-lining']); t.colorSpace = T3.SRGBColorSpace; const iw = LW - Tk * 2, ih = lidH - Tk * 2, ra = (iw / ih) / 1.5; t.repeat.set(1, 1 / ra); t.offset.set(0, (1 - 1 / ra) / 2); t.needsUpdate = true;
    const m = new T3.Mesh(new T3.PlaneGeometry(iw, ih), new T3.MeshLambertMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.position.set(0, lidH / 2, -LD + PT + 0.03); m.receiveShadow = true; lid.add(m); }
  g.add(lid);
  lidM.userData.w = LW; lidM.userData.h = lidH; LID = lid; LIDM = lidM; LID_AT = new T3.Vector3(); LID_TR = new T3.Vector3();   /* 收线转轮、关闭按钮跟着箱盖；箱盖会动，位置每帧算 */
  /* V2.59.29 旅行贴纸（用户出图，tools/cut_case_stickers.py 切）：前面 4 张、左右各 2 张（避开提手、锁扣、皮带、包角），箱盖顶 4 张（合上时看得到） */
  { const stick = (n, size, parent, x, y, z, rx, ry, rz) => { const im = IMG['case-st' + n], ar = im.naturalWidth / im.naturalHeight, w = ar >= 1 ? size : size * ar, h = ar >= 1 ? size / ar : size;
      const t = new T3.Texture(im); t.colorSpace = T3.SRGBColorSpace; t.needsUpdate = true;
      const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.receiveShadow = true; parent.add(m); };
    /* V2.59.32 照参考图贴满：40 张贴纸，每一面按"随机撒点 + 不压提手/锁扣/皮带/包角 + 允许互相压一点边"排；
       后放的贴得更靠外一点（0.006 一层），压在先放的上面 */
    let sr = 20261205; const srnd = () => ((sr = (sr * 16807) % 2147483647) / 2147483647); let pick = 0; const order = Array.from({ length: 40 }, (_, i) => i + 1).sort(() => srnd() - 0.5);
    const LX = W * 0.32;
    const fill = (u0, u1, v0, v1, holes, count, smin, smax, place) => { const done = [];
      for (let tries = 0; tries < 900 && done.length < count; tries++) { const sz = smin + srnd() * (smax - smin), r = sz * 0.42, u = u0 + r + srnd() * (u1 - u0 - 2 * r), v = v0 + r + srnd() * (v1 - v0 - 2 * r);
        if (holes.some(([a0, a1, b0, b1]) => u + r > a0 && u - r < a1 && v + r > b0 && v - r < b1)) continue;
        if (done.some((d) => Math.hypot(d.u - u, d.v - v) < (d.r + r) * 0.72)) continue;   /* 最多压 28% 的边 */
        done.push({ u, v, r }); place(order[pick++ % 40], sz, u, v, (srnd() - 0.5) * 0.4, done.length); } };
    const cornerHoles = (u0, u1, v0, v1, c = 2.7) => [[u0 - 1, u0 + c, v0 - 1, v0 + c], [u1 - c, u1 + 1, v0 - 1, v0 + c], [u0 - 1, u0 + c, v1 - c, v1 + 1], [u1 - c, u1 + 1, v1 - c, v1 + 1]];
    { const u0 = -OW / 2, u1 = OW / 2, v0 = BOT, v1 = TOP - 0.5, front = [];   /* 前面 */
      fill(u0, u1, v0, v1, [...cornerHoles(u0, u1, v0, v1), [-6, 6, TOP - 4.6, TOP + 1], [-LX - 1.4, -LX + 1.4, v0 - 1, v1 + 1], [LX - 1.4, LX + 1.4, v0 - 1, v1 + 1], [-LX - 1.6, -LX + 1.6, TOP - 3.4, TOP + 1], [LX - 1.6, LX + 1.6, TOP - 3.4, TOP + 1]], 9, 5, 8,   /* V2.59.41：贴纸放大、张数减少，和箱盖顶的大小差不太多 */
        (n, sz, u, v, r, k) => front.push([n, sz, u, v, r, k]));
      /* V2.59.70 最左边那张的下沿贴出了箱底：按贴纸实际高度（含歪的角度）把它往上挪，整张收在箱面里 */
      const L = front.reduce((m, f) => (!m || f[2] < m[2] ? f : m), null);
      if (L) { const im = IMG['case-st' + L[0]], ar = im.naturalWidth / im.naturalHeight, w = ar >= 1 ? L[1] : L[1] * ar, h = ar >= 1 ? L[1] / ar : L[1];
        const hh = 0.5 * (Math.abs(w * Math.sin(L[4])) + Math.abs(h * Math.cos(L[4]))); L[3] = Math.max(L[3], v0 + hh + 0.4); }
      for (const [n, sz, u, v, r, k] of front) stick(n, sz, g, u, v, B.z1 + Tk + 0.03 + k * 0.006, 0, 0, r); }
    for (const sd of [-1, 1]) { const u0 = B.z0 - Tk, u1 = B.z1 + Tk, v0 = BOT, v1 = TOP - 0.5;   /* 左右两面 */
      fill(u0, u1, v0, v1, cornerHoles(u0, u1, v0, v1), 5, 4.6, 7, (n, sz, u, v, r, k) => stick(n, sz, g, sd * (B.x1 + Tk + 0.03 + k * 0.006), v, u, 0, sd * Math.PI / 2, r)); }
    { const u0 = -LW / 2, u1 = LW / 2, v0 = 0, v1 = lidH;   /* 箱盖顶（合上时朝上） */
      /* V2.59.33：箱盖顶照用户给的旧皮箱照片排：14 张，大小、位置、歪的角度按照片量（u/v 是在这一面上的比例，v=0 在铰链那边=画面上方，sz 是占面宽的比例，deg 是歪的角度） */
      [[29, .14, .27, .26, -5], [13, .43, .22, .19, 10], [22, .63, .12, .15, 15], [40, .83, .19, .18, 6], [30, .16, .57, .2, -10], [35, .40, .49, .22, -15], [15, .62, .44, .16, 5],
       [16, .78, .36, .14, -5], [19, .92, .38, .13, 10], [34, .15, .86, .22, 0], [28, .40, .80, .14, -5], [24, .56, .77, .14, 10], [39, .73, .64, .17, -8], [18, .88, .63, .13, 15], [31, .86, .87, .19, -6]]   /* V2.59.41：右下角补一张 */
        .forEach(([n, u, v, sz, deg], k) => { const S = sz * LW, h = S * 0.62, m = 0.8;   /* V2.59.42：每张都收在箱盖面里，不会贴出边 */
          stick(n, S, lid, Math.max(-LW / 2 + S / 2 + m, Math.min(LW / 2 - S / 2 - m, (u - 0.5) * LW)), Math.max(h + m, Math.min(lidH - h - m, v * lidH)), -LD - 0.03 - k * 0.006, Math.PI, 0, deg * Math.PI / 180); }); }
    { const u0 = -LW / 2, u1 = LW / 2, v0 = -LD, v1 = 0;   /* 箱盖前沿那一条（合上时朝前） */
      fill(u0, u1, v0, v1, [...cornerHoles(u0, u1, v0, v1, 2.4), [-LX - 1.4, -LX + 1.4, -3, 1], [LX - 1.4, LX + 1.4, -3, 1]], 5, 3.6, Math.min(5.6, LD - 0.6), (n, sz, u, v, r, k) => stick(n, sz, lid, u, lidH + 0.03 + k * 0.006, v, -Math.PI / 2, 0, r)); } }
  /* V2.59.22 前面配件照参考图重做：
     提手 = 厚实的扁皮条，两端往上弯进黄铜椭圆环，环装在带铆钉的小铜座上，皮条两边一道浅色缝线；
     锁扣 = 竖着的圆角铜板 + 中间凸起的锁芯（钥匙孔）+ 上面一片翻起的铜扣舌；皮带从锁扣下面一直包到箱底，两边缝线，带一个铜扣环 */
  { const zf = B.z1 + Tk, LX = W * 0.32, stitchM = new T3.MeshLambertMaterial({ color: '#e8d2b0' }), keyM = new T3.MeshLambertMaterial({ color: '#3a2a14' });
    const yH = TOP - 2.7, HL = 4.8;   /* V2.59.23：提手放大 */
    const pts = [[-HL, 0.55, 0], [-HL + 0.5, -0.35, 0.45], [-1.6, -0.95, 0.75], [0, -1.05, 0.8], [1.6, -0.95, 0.75], [HL - 0.5, -0.35, 0.45], [HL, 0.55, 0]].map(([x, y, z]) => new T3.Vector3(x, y, z));
    const curve = new T3.CatmullRomCurve3(pts);
    const hm = add(new T3.TubeGeometry(curve, 48, 0.68, 12), strapM, 0, yH, zf + 0.45); hm.scale.set(1, 1.3, 0.75);   /* 扁一点的厚皮条 */
    const st = add(new T3.TubeGeometry(curve, 48, 0.08, 4), stitchM, 0, yH + 0.02, zf + 0.45 + 0.5); st.scale.set(0.97, 1.3, 0.75);   /* 正面一道缝线 */
    for (const sx of [-1, 1]) { const x = sx * (HL + 0.1);
      add(rbox(1.9, 2.1, 0.45, 0.3), brass, x, yH + 0.95, zf + 0.22); add(rivet, darkBrass, x - 0.55, yH + 1.6, zf + 0.46); add(rivet, darkBrass, x + 0.55, yH + 1.6, zf + 0.46);
      const ring = add(new T3.TorusGeometry(0.72, 0.22, 10, 20), brass, x, yH + 0.7, zf + 0.55); ring.rotation.y = Math.PI / 2; ring.scale.set(1, 1.25, 1); }
    for (const sx of [-LX, LX]) {
      const top = TOP - 3.0, sh = top - BOT + 0.3; add(rbox(1.7, sh, 0.24, 0.1), strapM, sx, top - sh / 2, zf + 0.12);   /* 皮带：锁扣下面到箱底再往里包一点 */
      for (const dx of [-0.65, 0.65]) add(new T3.BoxGeometry(0.06, sh - 0.4, 0.04), stitchM, sx + dx, top - sh / 2, zf + 0.26);
      add(rbox(1.7, 0.4, 1.4, 0.1), strapM, sx, BOT + 0.2, zf - 0.5);
      { const by = top - 1.6, bw = 2.1, bh2 = 1.0, t = 0.2; add(new T3.BoxGeometry(bw, t, t), brass, sx, by + bh2 / 2, zf + 0.33); add(new T3.BoxGeometry(bw, t, t), brass, sx, by - bh2 / 2, zf + 0.33); add(new T3.BoxGeometry(t, bh2 + t, t), brass, sx - bw / 2, by, zf + 0.33); add(new T3.BoxGeometry(t, bh2 + t, t), brass, sx + bw / 2, by, zf + 0.33); add(new T3.BoxGeometry(t * 0.8, bh2, t), brass, sx, by, zf + 0.36); }   /* 方形铜扣环（四条边 + 中间扣针），V2.59.23 修成正的方形 */
      add(rbox(2.3, 3.0, 0.4, 0.3), brass, sx, TOP - 1.7, zf + 0.2);   /* 锁扣底板 */
      add(rbox(1.3, 1.1, 0.35, 0.2), brass, sx, TOP - 2.1, zf + 0.5); add(new T3.BoxGeometry(0.18, 0.45, 0.1), keyM, sx, TOP - 2.1, zf + 0.7);   /* 锁芯 + 钥匙孔 */
      add(rbox(1.5, 1.3, 0.3, 0.25), brass, sx, TOP - 0.55, zf + 0.45); add(rivet, darkBrass, sx, TOP - 0.45, zf + 0.62);   /* 翻起的扣舌 */
      for (const dx of [-0.8, 0.8]) for (const dy of [-0.4, -2.9]) add(rivet, darkBrass, sx + dx, TOP + dy, zf + 0.42);
      add(rbox(2.0, 0.5, 1.6, 0.2), brass, sx, lidH + 0.22, -0.9, lid); add(rivet, darkBrass, sx, lidH + 0.47, -0.9, lid);   /* 箱盖前沿的锁扣座 */ }
    for (const sx of [-LX, LX]) { const m = add(new T3.CylinderGeometry(0.45, 0.45, 3, 12), brass, sx, TOP, B.z0 - Tk); m.rotation.z = Math.PI / 2; } }

  H.scene.add(g);
}

buildWorld(); buildCase();
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.94, 0.34], box: { w: 44, d: 28, h: 7 } });
  life.flock({ size: 4, height: 6, colors: ['#f6f1e6', '#e9e2d4'] });
  life.flyers({ count: 7, colors: ['#fff6e0', '#f6c64a', '#f2a0b4'], anchors: LIFE.flowers.slice(0, 7), roam: 1.4, bounds: [B.x0 + 1.2, B.x1 - 1.2, B.z0 + 1.2, B.z1 - 1.2] });   /* V2.59.74：蝴蝶不飞出箱壁 */
  life.puffs({ at: [[18.2, 1.6, 2.6]], perEmitter: 3, life: 4, rise: 0.4, size: [0.2, 0.4], colors: ['#f3e8d2', '#ece0c8'] });
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));

// ---- 水面的动态：几圈慢慢扩散的波纹 ----
const T3 = H.THREE;
const ripples = [];
/* V2.59.28 波纹：每处 4 圈细环，一圈接一圈从里往外扩（间隔 0.5 秒），外圈更淡；环做细、在水面上略压扁 */
const RING_GEO = new T3.RingGeometry(0.955, 1, 64);
for (let i = 0; i < 6; i++) { const rings = Array.from({ length: 4 }, () => { const m = new T3.Mesh(RING_GEO, new T3.MeshBasicMaterial({ color: '#eef6ea', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; H.scene.add(m); return m; }); ripples.push({ rings, t: Math.random() * 5, x: 0, z: 0 }); }
const placeRipple = (r) => { const a = Math.random() * 6.283, k = Math.sqrt(Math.random()) * 0.8; r.x = POND.x + Math.cos(a) * POND.rx * k; r.z = POND.z + Math.sin(a) * POND.rz * k; r.t = 0; };
ripples.forEach(placeRipple);

// V2.59.9 天上的云：同一组云形贴图，一份画在水面当倒影（蓝色水面），一份画成整片地面上的云影，两边一起往左飘
const CLOUD_V = 0.45;   /* 云每秒往左飘多少（世界单位） */
const cloudSprite = (seed, dark) => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); let r = seed;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const puffs = Array.from({ length: 7 }, (_, i) => [40 + i * 29 + rnd() * 10, 78 - Math.sin(i / 6 * Math.PI) * 26 - rnd() * 10, 22 + Math.sin(i / 6 * Math.PI) * 18 + rnd() * 8]);
  if (dark) { x.filter = 'blur(6px)'; x.fillStyle = '#fff'; for (const [px, py, pr] of puffs) { x.beginPath(); x.arc(px, py, pr, 0, 7); x.fill(); } x.fillRect(40, 70, 176, 30); return c; }
  /* V2.59.17：回到原来的柔边团云，但边缘收紧（中间实、外圈才淡出），不像雾也不像剪纸 */
  const puff = (px, py, pr, col, a0) => { const g = x.createRadialGradient(px, py, 0, px, py, pr); g.addColorStop(0, `rgba(${col},${a0})`); g.addColorStop(0.55, `rgba(${col},${a0 * 0.9})`); g.addColorStop(0.82, `rgba(${col},${a0 * 0.45})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.arc(px, py, pr, 0, 7); x.fill(); };
  for (const [px, py, pr] of puffs) puff(px, py + 6, pr * 1.1, '200,220,236', 0.5);   /* 底下淡蓝灰的暗面 */
  for (const [px, py, pr] of puffs) puff(px, py, pr * 1.05, '255,255,255', 0.85);
  for (const [px, py, pr] of puffs) puff(px - pr * 0.2, py - pr * 0.25, pr * 0.55, '255,255,255', 0.6);   /* 亮的顶 */
  return c; };
const CLOUDS = Array.from({ length: 6 }, (_, i) => ({ x: B.x0 + (i + Math.random() * 0.6) * (B.x1 - B.x0 + 24) / 6, z: B.z0 + 2 + Math.random() * (B.z1 - B.z0 - 4), w: 12 + Math.random() * 9, lit: cloudSprite(11 + i * 37), sh: cloudSprite(11 + i * 37, true) }));
const moveClouds = (dt) => { for (const c of CLOUDS) { c.x -= CLOUD_V * dt; if (c.x < B.x0 - 18) c.x += B.x1 - B.x0 + 36; } };
// 地面上的云影：一张盖满箱内地面的画布，水面、草地都会被扫过
let CLOUD_TEX = null;
const shadowLayer = (() => {
  const PPU = 10, W = (B.x1 - B.x0) * PPU, Hh = (B.z1 - B.z0) * PPU, c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d');
  const tex = new T3.CanvasTexture(c); CLOUD_TEX = tex;   /* V2.59.18：不再铺一张影子平面，改成每个材质按世界坐标采这张图（见 cloudify） */
  return () => { x.fillStyle = '#000'; x.fillRect(0, 0, W, Hh); x.globalCompositeOperation = 'lighter';
    for (const c of CLOUDS) { const cw = c.w * PPU, ch = cw / 2; x.drawImage(c.sh, (c.x + 6 - B.x0) * PPU - cw / 2, (c.z + 3 - B.z0) * PPU - ch / 2, cw, ch); }
    x.globalCompositeOperation = 'source-over';   /* alphaMap：黑 = 不遮，白 = 影子 */
    tex.needsUpdate = true; };
})();
// 水面：遮罩直接从地面贴图里认出水的像素（蓝绿色），所以倒影正好铺满整片水，左边不会被切掉
const refl = (() => {
  const im = IMG.ground, gw = 400, gh = Math.round(gw * im.naturalHeight / im.naturalWidth), gc = document.createElement('canvas'); gc.width = gw; gc.height = gh; const gx = gc.getContext('2d', { willReadFrequently: true }); gx.drawImage(im, 0, 0, gw, gh);
  const d = gx.getImageData(0, 0, gw, gh); let x0 = gw, x1 = 0, y0 = gh, y1 = 0;
  for (let i = 0; i < gw * gh; i++) { const r = d.data[i * 4], gg = d.data[i * 4 + 1], b = d.data[i * 4 + 2], w = b - r > 30 && b > 90; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 255; d.data[i * 4 + 3] = w ? 255 : 0;
    if (w) { const px = i % gw, py = (i / gw) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; } }
  gx.putImageData(d, 0, 0); x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(gw, x1 + 3); y1 = Math.min(gh, y1 + 3);
  const SC = 3, W = (x1 - x0) * SC, Hh = (y1 - y0) * SC, c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d');
  const tc = document.createElement('canvas'); tc.width = W; tc.height = Hh; const tx2 = tc.getContext('2d');   /* V2.59.26 倒影先画在这里 */
  let wr = 77; const wrnd = () => ((wr = (wr * 16807) % 2147483647) / 2147483647); const WAVES = Array.from({ length: 46 }, () => ({ x: wrnd() * W, y: wrnd() * Hh, l: 14 + wrnd() * 30, sp: 4 + wrnd() * 6, ph: wrnd() * 6 }));
  const wx = (px) => B.x0 + px / gw * (B.x1 - B.x0), wz = (py) => B.z0 + py / gh * (B.z1 - B.z0), ww = wx(x1) - wx(x0), wd = wz(y1) - wz(y0), ppu = W / ww;
  const tex = new T3.CanvasTexture(c); tex.colorSpace = T3.SRGBColorSpace;
  const m = new T3.Mesh(new T3.PlaneGeometry(ww, wd), new T3.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set((wx(x0) + wx(x1)) / 2, 0.04, (wz(y0) + wz(y1)) / 2); H.scene.add(m);
  const cx0 = wx(x0), cz0 = wz(y0);
  return (t) => { x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, Hh);
    const g = x.createLinearGradient(0, 0, 0, Hh); if (GROUND_CODE) { g.addColorStop(0, 'rgba(170,240,230,.16)'); g.addColorStop(1, 'rgba(20,120,120,.14)'); } else { g.addColorStop(0, 'rgba(120,196,240,.62)'); g.addColorStop(1, 'rgba(36,120,200,.6)'); } x.fillStyle = g; x.fillRect(0, 0, W, Hh);   /* 清亮的蓝 */
    tx2.clearRect(0, 0, W, Hh);
    for (const cl of CLOUDS) { const cw = cl.w * ppu, ch = cw / 2 * 1.15, px = (cl.x - cx0) * ppu, pz = (cl.z - cz0) * ppu;
      if (!cl.litB) { const b = document.createElement('canvas'); b.width = cl.lit.width; b.height = cl.lit.height; const bx = b.getContext('2d'); bx.filter = 'blur(3px)'; bx.drawImage(cl.lit, 0, 0); cl.litB = b; }   /* V2.59.45：模糊版只做一次 */
      tx2.save(); tx2.translate(px, pz); tx2.scale(1, -1); tx2.drawImage(cl.litB, -cw / 2, -ch / 2, cw, ch); tx2.restore(); }   /* 倒影上下翻过来，略拉长 */
    /* V2.59.26：一条条横带按水波左右错开、用 screen 提亮叠上去，云像映在水里而不是浮在水面上 */
    x.globalCompositeOperation = 'screen'; x.globalAlpha = 0.42;
    for (let yy = 0; yy < Hh; yy += 5) { const off = Math.sin(t * 1.7 + yy * 0.11) * 2.5 + Math.sin(t * 0.9 + yy * 0.037) * 1.5; x.drawImage(tc, 0, yy, W, 5, off, yy, W, 5); }
    /* 会动的水纹：亮的细弧 + 下面一道暗影，慢慢往右漂 */
    x.globalCompositeOperation = 'source-over'; x.lineWidth = 1.6;
    for (const w of WAVES) { const wx = (w.x + t * w.sp) % (W + 60) - 30, a = 0.18 + 0.14 * Math.sin(t * 1.3 + w.ph);
      x.globalAlpha = a; x.strokeStyle = '#dff0e4'; x.beginPath(); x.moveTo(wx - w.l, w.y); x.quadraticCurveTo(wx, w.y - 4, wx + w.l, w.y); x.stroke();
      x.globalAlpha = a * 0.7; x.strokeStyle = '#1f4642'; x.beginPath(); x.moveTo(wx - w.l * 0.8, w.y + 3); x.quadraticCurveTo(wx, w.y + 0.5, wx + w.l * 0.8, w.y + 3); x.stroke(); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(gc, x0, y0, x1 - x0, y1 - y0, 0, 0, W, Hh);
    tex.needsUpdate = true; };
})();
let layerN = 0;
H.onStep((t, dt) => { moveClouds(dt); layerN++; if (!LITE || (layerN & 1)) shadowLayer(); placeClose(); sendClip(); });   /* V2.59.45：触屏上画布层隔一帧更新 */
/* V2.59.25 箱子打开时火车和农场点不到：iframe 盖满整个屏幕。每 0.15 秒把箱子（含树、打开的箱盖）投到屏幕上的外框，
   加上提示条、转轮、鱼卡片、关闭按钮的位置，发给外面做 iframe 的 clip-path；剪掉的部分点击会穿到下面 */
let clipT = 0, clipLast = '';
function sendClip() { const now = performance.now(); if (now - clipT < 150 || window.parent === window || window.fcClosing) return; clipT = now;
  const cam = H.camera, v = new T3.Vector3(), r = H.renderer.domElement.getBoundingClientRect(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const put = (p) => { p.project(cam); const sx = r.left + (p.x + 1) / 2 * r.width, sy = r.top + (1 - p.y) / 2 * r.height; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); };
  for (const xx of [B.x0 - 3, B.x1 + 3]) for (const zz of [B.z0 - 3, B.z1 + 3]) for (const yy of [-10, 14]) put(v.set(xx, yy, zz));
  if (LID && LIDM) for (const xx of [-1, 1]) for (const yy of [0, 1]) put(LIDM.localToWorld(v.set(xx * LIDM.userData.w / 2, (yy - 0.5) * LIDM.userData.h, 0)));
  const rects = [[x0 - 10, y0 - 10, x1 + 10, y1 + 10]];
  for (const el of document.querySelectorAll('.fc-tip, .fc-reel, .fc-card, .fc-close')) { if (el.hidden || !el.offsetParent && el.className !== 'fc-close') continue; const b = el.getBoundingClientRect(); if (b.width && b.height) rects.push([b.left - 6, b.top - 6, b.right + 6, b.bottom + 6]); }
  const d = rects.map(([a, b, c2, e]) => `M${a | 0} ${b | 0}H${c2 | 0}V${e | 0}H${a | 0}Z`).join('');
  if (d !== clipLast) { clipLast = d; parent.postMessage({ fcClip: d }, '*'); } }
/* V2.59.24 云影落在所有东西上：V2.59.18 按材质改着色器没起作用，改成在最后一道调色（grade）里按每个像素的世界坐标 xz 采云影图，
   草地、水、树、栈桥、帐篷、小人一视同仁（补丁在文件末尾 grade 那里） */
window.__fcCloud = { uCloud: { value: CLOUD_TEX }, uCloudR: { value: new T3.Vector4(B.x0, B.z0, B.x1 - B.x0, B.z1 - B.z0) }, uCloudK: { value: 0.3 } };
/* V2.59.12：✕ 放在箱盖右上角（每帧按镜头投影，拖视角、缩放都跟着走） */
const closeBtn = document.querySelector('.fc-close');
function placeClose() { if (!LID_TR || !closeBtn) return; const v = LID_TR.clone().project(H.camera), r = H.renderer.domElement.getBoundingClientRect();
  const x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height;
  closeBtn.style.right = 'auto'; closeBtn.style.left = Math.min(innerWidth - 50, Math.max(6, x - 22)) + 'px'; closeBtn.style.top = Math.min(innerHeight - 50, Math.max(6, y - 22)) + 'px'; }

// ---- 钓鱼（占位玩法） ----
const ui = document.createElement('div'); ui.className = 'fc-ui'; document.body.append(ui);
ui.innerHTML = `<div class="fc-tip"></div><div class="fc-reel" hidden><svg viewBox="0 0 200 200"><circle class="fc-rb" cx="100" cy="100" r="92"/><circle class="fc-rp" cx="100" cy="100" r="92" pathLength="100"/><circle class="fc-rb" cx="100" cy="100" r="80"/><circle class="fc-rt" cx="100" cy="100" r="80" pathLength="100"/></svg><div class="fc-spool"><i class="fc-knob"></i></div><small>外圈收线 · 内圈张力</small></div><div class="fc-card" hidden></div>`;
const tipEl = ui.querySelector('.fc-tip'), prog = ui.querySelector('.fc-rp'), ten = ui.querySelector('.fc-rt'), reelEl = ui.querySelector('.fc-reel'), spool = ui.querySelector('.fc-spool'), cardEl = ui.querySelector('.fc-card');
const say = (s) => { tipEl.textContent = s; };
const bob = new T3.Group(); { const a = new T3.Mesh(new T3.SphereGeometry(0.28, 12, 10, 0, 6.283, 0, 1.6), new T3.MeshLambertMaterial({ color: '#e24a3a' })), b = new T3.Mesh(new T3.SphereGeometry(0.28, 12, 10, 0, 6.283, 1.6, 1.6), new T3.MeshLambertMaterial({ color: '#fbf4e2' })); bob.add(a, b); }
bob.visible = false; H.scene.add(bob);
const lineGeo = new T3.BufferGeometry().setFromPoints([new T3.Vector3(), new T3.Vector3()]), line = new T3.Line(lineGeo, new T3.LineBasicMaterial({ color: '#f4eee0' })); line.visible = false; H.scene.add(line);
const shadow = new T3.Mesh(new T3.CircleGeometry(1, 24), new T3.MeshBasicMaterial({ color: '#1d4f55', transparent: true, opacity: 0, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.scale.set(1.3, 0.55, 1); H.scene.add(shadow);
const FISH_IMG = { 小鲫鱼: 'striped-perch', 金鳟: 'arctic-char', 花斑鲤: 'koi', 咖啡鲶: 'mushroom-catfish', 星光鱼: 'star-fish' };
const FISH = [['小鲫鱼', '池塘里最常见的小鱼，银灰色，一受惊就钻进水草。'], ['金鳟', '鳞片在阳光下闪着金色，喜欢清凉的深水。'], ['花斑鲤', '身上有橘红色的花斑，慢悠悠地游，力气却很大。'], ['咖啡鲶', '颜色像一颗烘好的咖啡豆，总在栈桥下打盹。'], ['星光鱼', '只在晴天的池塘里出没，背上有一粒小小的光点。']];
// 在游戏里打开时，用游戏的鱼表（钓到的鱼会放进鱼缸车厢）
const GAME = (() => { try { return window.parent !== window && window.parent.amsFish ? window.parent.amsFish : null; } catch { return null; } })();
const pickFish = () => { if (GAME) { const ks = Object.keys(GAME.info).filter((k) => !GAME.info[k].rare || Math.random() < 0.15), k = GAME.pick ? GAME.pick() : ks[Math.floor(Math.random() * ks.length)]; return { key: k, img: k, rare: !!GAME.info[k].rare, name: GAME.info[k].name, desc: GAME.info[k].rare ? '稀有！池塘里难得一见。' : '' }; }
  const f = FISH[Math.floor(Math.random() * FISH.length)]; return { key: null, img: FISH_IMG[f[0]], rare: f[0] === '星光鱼', name: f[0], desc: f[1] }; };
/* V2.59.9：转轮（外圈收线、内圈张力）浮在箱盖上，看进度的时候也看得到钓鱼的动作 */
const placeReel = () => { if (!LID_AT) return; const v = LID_AT.clone().project(H.camera), r = H.renderer.domElement.getBoundingClientRect();
  const x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height; reelEl.style.left = Math.min(innerWidth - 95, Math.max(95, x)) + 'px'; reelEl.style.top = Math.min(innerHeight - 110, Math.max(95, y)) + 'px'; };
/* V2.59.8 转轮收线：手指/鼠标绕转轮中心转（两个方向都算），或滚鼠标滚轮；转得越快收得越快。
   鱼会交替"挣扎/累了"：挣扎时还猛转，张力涨满就断线；咬钩自动钓住，1.6 秒内不开始转鱼就跑 */
let rAng = 0, rAcc = 0, wAcc = 0, rp = null;
const spin = (d, wheel) => { if (S !== 'fight') return; rAng += d; if (wheel) wAcc += Math.abs(d); else rAcc += Math.abs(d); };
const reelAng = (e) => { const r = spool.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); return Math.hypot(dx, dy) < r.width * 0.12 ? null : Math.atan2(dy, dx); };
reelEl.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { reelEl.setPointerCapture(e.pointerId); } catch {} rp = { id: e.pointerId, a: reelAng(e) }; });
reelEl.addEventListener('pointermove', (e) => { if (!rp || e.pointerId !== rp.id) return; const a = reelAng(e); if (a === null) { rp.a = null; return; } if (rp.a !== null) { const d = ((a - rp.a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI; spin(d); } rp.a = a; });
const endReel = (e) => { if (rp && e.pointerId === rp.id) rp = null; }; reelEl.addEventListener('pointerup', endReel); reelEl.addEventListener('pointercancel', endReel);
addEventListener('wheel', (e) => { if (S !== 'fight') return; e.preventDefault(); const k = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 400 : 1; spin(Math.sign(e.deltaY || 1) * Math.min(Math.abs(e.deltaY * k), 100) / 100 * 0.9, true); }, { passive: false });
function lose(msg) { say(msg); S = 'idle'; reelEl.hidden = true; bob.visible = line.visible = false; shadow.material.opacity = 0; line.material.color.set('#f4eee0'); rp = null; }
function hook(at) { AUD.splash(0.6); const fish = pickFish(); fish.power = fish.rare ? 1.4 : 0.85 + Math.random() * 0.3;
  S = 'fight'; st = { at, prog: 0.12, ten: 0.1, v: 0, t: 0, pull: false, pt: 2.2, started: 0, fish, home: new T3.Vector3() }; rAcc = wAcc = 0;
  reelEl.hidden = false; reelEl.classList.remove('pull', 'hot'); placeReel(); say('咬钩了！快转动转轮收线'); }
let S = 'idle', st = {}, tmp = new T3.Vector3();
const raycaster = new T3.Raycaster(), plane = new T3.Plane(new T3.Vector3(0, 1, 0), -0.05);
function groundHit(e) { const r = H.renderer.domElement.getBoundingClientRect(); raycaster.setFromCamera(new T3.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), H.camera); const p = new T3.Vector3(); return raycaster.ray.intersectPlane(plane, p) ? p : null; }
cardEl.addEventListener('click', (e) => { const b = e.target.closest('[data-k],[data-r]'); if (!b || S !== 'done') return; const f = cardEl.fish, keep = b.dataset.k === 'keep';
  const bucket = !!(GAME && GAME.hasTank && !GAME.hasTank()), rep = b.dataset.r != null ? +b.dataset.r : -1;   /* V2.59.69 没有鱼缸车厢：放水桶，满 3 条只能换 */
  if (keep || rep >= 0) { try { if (GAME && f.key) GAME.add(f.key, rep); } catch {} } cardEl.hidden = true; reset();
  say(rep >= 0 ? `${f.name}换进了水桶，原来那条游回池塘了` : keep ? (GAME ? (bucket ? `${f.name}放进水桶了` : `${f.name}放进鱼缸车厢了`) : `${f.name}放进鱼缸了（试玩页不存档）`) : `${f.name}游回池塘里了`); });
function reset() { S = 'idle'; bob.visible = line.visible = false; shadow.material.opacity = 0; reelEl.hidden = true; line.material.color.set('#f4eee0'); say('点池塘里的任意一处，把鱼线抛过去'); }
/* V2.59.37 岸边的白浪：不时有一小段白色水沫沿着岸线从水里推上岸、再淡掉（几段同时、位置随机） */
const shoreLap = (() => { const ext = 1.25, ww = POND.rx * 2 * ext, dd = POND.rz * 2 * ext, PPU = 14, W = Math.round(ww * PPU), Hh = Math.round(dd * PPU), c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d');
  const tex = new T3.CanvasTexture(c); tex.colorSpace = T3.SRGBColorSpace; const m = new T3.Mesh(new T3.PlaneGeometry(ww, dd), new T3.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(POND.x, 0.055, POND.z); H.scene.add(m);
  const pts = (k) => pondPts(k).map(([a, b]) => [(a - POND.x + ww / 2) * PPU, (b - POND.z + dd / 2) * PPU]); const laps = []; let next = 0.5;
  return (dt) => { next -= dt; if (next <= 0) { laps.push({ i: Math.floor(Math.random() * 48), n: 4 + Math.floor(Math.random() * 7), t: 0, d: 1.6 + Math.random() * 1.2 }); next = 0.5 + Math.random() * 1.3; }
    x.clearRect(0, 0, W, Hh); x.lineCap = x.lineJoin = 'round';
    for (let j = laps.length - 1; j >= 0; j--) { const L = laps[j]; L.t += dt; const k = L.t / L.d; if (k >= 1) { laps.splice(j, 1); continue; }
      for (const [off, wid, al] of [[0, 3.2, 0.9], [-0.025, 1.6, 0.5]]) { const P = pts(0.955 + 0.06 * k + off); x.beginPath();
        for (let q = 0; q <= L.n; q++) { const [a, b] = P[(L.i + q) % 48]; q ? x.lineTo(a, b) : x.moveTo(a, b); }
        x.strokeStyle = `rgba(246,250,240,${al * Math.sin(Math.PI * k)})`; x.lineWidth = wid * (1.3 - 0.6 * k); x.stroke(); } }
    tex.needsUpdate = true; }; })();
/* V2.59.37 声音（WebAudio 合成，跟游戏的声音开关 ams-sfx-v1 走：all 有鸟叫环境声，sfx 只有动作声，off 全关）：
   林间鸟叫、抛竿甩线（风声 + 绕线轮哒哒）、浮漂落水（水花 + 咕咚）、咬钩小水声 */
const AUD = (() => { let ac = null, out = null;
  const mode = () => { try { return localStorage.getItem('ams-sfx-v1') || 'all'; } catch { return 'all'; } };
  const ctx = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0.55; out.connect(ac.destination); } catch { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; };
  addEventListener('pointerdown', ctx, { capture: true }); addEventListener('keydown', ctx, { capture: true });
  const noise = (dur) => { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; };
  const env = (g, t, a, peak, dec) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); };
  const ok = (amb) => { const m = mode(); return m !== 'off' && (!amb || m === 'all') && ctx() && ac.state === 'running' && !window.fcClosing; };
  function whoosh() { if (!ok()) return; const t = ac.currentTime, s = noise(0.7), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.Q.value = 1.4;
    f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(3000, t + 0.3); f.frequency.exponentialRampToValueAtTime(900, t + 0.6); env(g, t, 0.12, 0.45, 0.5); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + 0.7);
    for (let i = 0; i < 9; i++) { const o = ac.createOscillator(), gg = ac.createGain(), tt = t + 0.04 + i * 0.045 * (1 + i * 0.06); o.type = 'square'; o.frequency.value = 2200 + Math.random() * 300; env(gg, tt, 0.003, 0.04, 0.02); o.connect(gg).connect(out); o.start(tt); o.stop(tt + 0.04); } }
  function splash(big = 1) { if (!ok()) return; const t = ac.currentTime, s = noise(0.6), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(400, t + 0.5);
    env(g, t, 0.01, 0.5 * big, 0.45); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + 0.6);
    const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(520, t + 0.02); o.frequency.exponentialRampToValueAtTime(150, t + 0.18); env(og, t + 0.02, 0.01, 0.35 * big, 0.18); o.connect(og).connect(out); o.start(t); o.stop(t + 0.3); }
  function chirp() { const t0 = ac.currentTime, pan = ac.createStereoPanner ? ac.createStereoPanner() : null, g0 = ac.createGain(); g0.gain.value = 0.05 + Math.random() * 0.05; if (pan) { pan.pan.value = Math.random() * 1.6 - 0.8; g0.connect(pan).connect(out); } else g0.connect(out);
    const kind = Math.floor(Math.random() * 3), n = kind === 0 ? 2 + Math.floor(Math.random() * 3) : kind === 1 ? 4 + Math.floor(Math.random() * 4) : 2, base = 2400 + Math.random() * 1800;
    for (let i = 0; i < n; i++) { const t = t0 + i * (kind === 1 ? 0.09 : 0.17), o = ac.createOscillator(), g = ac.createGain(), d = kind === 2 ? 0.28 : 0.08 + Math.random() * 0.06; o.type = 'sine';
      const f0 = base * (kind === 2 ? 1 : 0.9 + Math.random() * 0.25); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(kind === 2 ? f0 * 0.7 : f0 * (1.2 + Math.random() * 0.3), t + d);
      env(g, t, 0.01, 1, d); o.connect(g).connect(g0); o.start(t); o.stop(t + d + 0.05); } }
  let birdT = 1;
  function tick(dt) { if (!ac || document.hidden || !ok(true)) return; birdT -= dt; if (birdT <= 0) { chirp(); if (Math.random() < 0.3) setTimeout(() => ok(true) && chirp(), 300 + Math.random() * 500); birdT = 1.8 + Math.random() * 4.5; } }
  return { whoosh, splash, tick }; })();
function cast(p) { AUD.whoosh(); S = 'cast'; st = { t: 0, to: p.clone(), from: new T3.Vector3() }; ROD_TIP.getWorldPosition(st.from); bob.visible = line.visible = true; say('等一等……看着浮漂'); }
H.renderer.domElement.addEventListener('pointerdown', (e) => {
  if (S === 'idle') { const p = groundHit(e); if (p && inPond(p.x, p.z, 0.9)) cast(p); else if (p) say('要抛进池塘里才行'); }

});
H.onStep((t, dt) => {
  setPose(S === 'cast' ? 1 : S === 'fight' ? 2 : 0); AUD.tick(dt); if (!LITE || !(layerN & 1)) { shoreLap(LITE ? dt * 2 : dt); refl(t); }
  for (const r of ripples) { r.t += dt; r.rings.forEach((m, j) => { const k = (r.t - j * 0.5) / 3.2; m.position.set(r.x, 0.06, r.z); if (k <= 0 || k >= 1) { m.material.opacity = 0; return; } const sc = 0.15 + k * (2.6 - j * 0.3); m.scale.set(sc, sc * 0.9, 1); m.material.opacity = (0.5 - j * 0.09) * Math.sin(k * Math.PI) * (1 - k * 0.4); }); if (r.t >= 5.4) placeRipple(r); }
  if (!ROD_TIP) return;
  const tipP = ROD_TIP.getWorldPosition(tmp.set(0, 0, 0)).clone();
  if (S === 'cast') { st.t += dt / 0.7; const k = Math.min(1, st.t); bob.position.lerpVectors(st.from, st.to, k); bob.position.y = (1 - k) * st.from.y + Math.sin(k * Math.PI) * 4 + 0.15 * k;
    if (k >= 1) { AUD.splash(1); S = 'wait'; st = { at: st.to, wait: 2 + Math.random() * 4, t: 0 }; shadow.position.set(st.at.x + 3, 0.05, st.at.z + 1.5); } }
  else if (S === 'wait') { st.t += dt; bob.position.set(st.at.x, 0.15 + Math.sin(t * 3) * 0.04, st.at.z); const k = Math.min(1, st.t / st.wait); shadow.material.opacity = 0.35 * k; shadow.position.lerp(new T3.Vector3(st.at.x, 0.05, st.at.z), dt * 0.8);
    if (st.t >= st.wait) hook(st.at); }
  else if (S === 'fight') {
    const w = (rAcc + Math.min(wAcc, 3.2 * 6.283 * dt)) / Math.max(dt, 1e-3); rAcc = wAcc = 0;   /* 滚轮每秒最多算 3.2 圈，触控板一推不会直接拉上来 */
    st.v += (Math.min(w / 6.283, 4) - st.v) * Math.min(1, dt * 6); spool.style.transform = `rotate(${rAng}rad)`;
    const P = st.fish.power; st.t += dt;
    if (!st.started) { if (st.v > 0.4) st.started = 1; else if (st.t > 1.6) { lose('没来得及收线，鱼跑掉了。再抛一次吧'); return; } }
    if (st.started) { st.pt -= dt; if (st.pt <= 0) { st.pull = !st.pull; st.pt = st.pull ? 0.9 + Math.random() * 1.1 * P : (2 + Math.random() * 2.2) / P; say(st.pull ? '鱼在挣扎！先停手，别把线扯断' : '鱼累了，快转！'); } }
    if (st.pull) { st.ten += ((0.12 * P + st.v * 0.32) - (st.v < 0.3 ? 0.45 : 0)) * dt; st.prog -= 0.04 * P * dt; }
    else { st.ten += (st.v > 3 ? 0.12 : -0.3) * dt; st.prog += (st.v * 0.085 / P - (st.started && st.v < 0.2 ? 0.03 : 0)) * dt; }
    st.ten = Math.max(0, st.ten); st.prog = Math.min(1, st.prog);
    prog.style.strokeDasharray = `${Math.max(0, st.prog) * 100} 100`; ten.style.strokeDasharray = `${Math.min(1, st.ten) * 100} 100`; ten.style.stroke = `hsl(${Math.round(110 * (1 - Math.min(1, st.ten)))} 70% 48%)`;
    reelEl.classList.toggle('pull', st.pull); reelEl.classList.toggle('hot', st.ten > 0.7); placeReel();
    line.material.color.setRGB(0.96, 0.93 - st.ten * 0.6, 0.88 - st.ten * 0.65);
    st.home.set(tipP.x, 0, tipP.z); const to = st.at.clone().lerp(st.home, Math.max(0, st.prog) * 0.75); if (st.pull) to.x += Math.sin(t * 9) * 0.35;
    if (inPond(to.x, to.z, 0.9)) bob.position.set(to.x, 0, to.z); bob.position.y = (st.pull ? -0.1 : 0.05) + Math.sin(t * 14) * 0.06; shadow.position.set(bob.position.x, 0.05, bob.position.z);
    if (st.ten >= 1) lose('线断了……鱼带着鱼钩跑了。再试一次');
    else if (st.prog <= 0 && st.t > 3) lose('鱼挣脱了，游回深水里。再试一次');
    else if (st.prog >= 1) { S = 'done'; reelEl.hidden = true; bob.visible = line.visible = false; shadow.material.opacity = 0; line.material.color.set('#f4eee0'); const f = st.fish;
      cardEl.innerHTML = `${f.img ? `<img src="assets/fish/${f.img}.webp?v=02.59.71" alt="">` : ''}<b>🎣 钓到了：${f.name}${f.rare ? '<em>稀有</em>' : ''}</b>${f.desc ? `<p>${f.desc}</p>` : ''}${(() => { const noTank = GAME && GAME.hasTank && !GAME.hasTank(); if (!noTank) return '<p>要放进鱼缸车厢吗？</p><div><button type="button" data-k="keep">放进鱼缸</button><button type="button" data-k="free">放回池塘</button></div>';
        const bk = GAME.bucket(); if (bk.length < 3) return `<p>还没有鱼缸车厢，只能先放进小水桶（${bk.length} / 3）。</p><div><button type="button" data-k="keep">放进水桶</button><button type="button" data-k="free">放回池塘</button></div>`;
        return `<p>水桶满了（3 / 3）。要换掉哪一条？买了鱼缸车厢就不用挤了。</p><div class="fc-bucket">${bk.map((k, i) => `<button type="button" data-r="${i}"><img src="assets/fish/${k}.webp?v=02.59.71" alt="">换掉${(GAME.info[k] && GAME.info[k].name) || k}</button>`).join('')}</div><div><button type="button" data-k="free">放回池塘</button></div>`; })()}`; cardEl.hidden = false; say(''); cardEl.fish = f; }
  }
  if (line.visible) { const a = lineGeo.attributes.position; a.setXYZ(0, tipP.x, tipP.y, tipP.z); a.setXYZ(1, bob.position.x, bob.position.y + 0.25, bob.position.z); a.needsUpdate = true; }
});

  reset();
}
H.start();
{ const g = window.__papercraft?.post?.grade; if (g) { g.fragmentShader = g.fragmentShader.replace('gl_FragColor = vec4( clamp( col, 0.0, 1.0 ), 1.0 );', 'float fcA = depth >= 0.99999 ? 0.0 : 1.0; gl_FragColor = vec4( clamp( col, 0.0, 1.0 ) * fcA, fcA );');
  const CU = window.__fcCloud; if (CU && g.fragmentShader.includes('vec3 wp = worldAt( vUv, depth );')) { Object.assign(g.uniforms, CU);   /* V2.59.24 云影 */
    g.fragmentShader = g.fragmentShader.replace('vec3 worldAt(', 'uniform sampler2D uCloud; uniform vec4 uCloudR; uniform float uCloudK;\nvec3 worldAt(')
      .replace('vec3 wp = worldAt( vUv, depth );', 'vec3 wp = worldAt( vUv, depth );\n  if ( depth < 0.99999 && wp.y < 16.0 ) { vec2 cuv = ( wp.xz - uCloudR.xy ) / uCloudR.zw; if ( cuv.x > 0.0 && cuv.x < 1.0 && cuv.y > 0.0 && cuv.y < 1.0 ) col *= 1.0 - uCloudK * texture2D( uCloud, vec2( cuv.x, 1.0 - cuv.y ) ).g; }'); } g.needsUpdate = true; } }
// V2.58.1：鼠标滚轮 / 双指缩放箱子（拉远=变小）；远处不加雾，免得箱子拉远后发白
{ const PC = window.__papercraft, v = PC?.view; if (PC?.post?.o && 'hazeAmount' in PC.post.o) PC.post.o.hazeAmount = 0;
  if (PC?.post?.o) { PC.post.o.maxBlur = 0; PC.post.o.taps = 1; if (LITE) PC.post.o.ao = 0; dispatchEvent(new Event('resize')); }   /* V2.59.46：景深模糊（远近虚化）所有设备都关掉，只剩一次全屏复制；触屏另外关接触阴影 */
  if (v) { const clamp = (d) => Math.max(55, Math.min(240, d));   /* V2.59.19：一打开拉远看全箱子（150），滚轮/双指可以拉近 */
    addEventListener('wheel', (e) => { e.preventDefault(); if (document.querySelector('.fc-reel:not([hidden])')) return; v.dist = clamp(v.dist * Math.exp(e.deltaY * 0.0012)); }, { passive: false });
    let pinch = 0; const tp = new Map();
    addEventListener('pointerdown', (e) => { tp.set(e.pointerId, [e.clientX, e.clientY]); });
    addEventListener('pointermove', (e) => { if (!tp.has(e.pointerId)) return; tp.set(e.pointerId, [e.clientX, e.clientY]); if (tp.size === 2) { const [a, b] = [...tp.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) v.dist = clamp(v.dist * pinch / d); pinch = d; } });
    addEventListener('pointerup', (e) => { tp.delete(e.pointerId); pinch = 0; }); addEventListener('pointercancel', (e) => { tp.delete(e.pointerId); pinch = 0; }); } }
