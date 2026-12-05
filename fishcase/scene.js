// 远方的我 · 旅行箱钓鱼场（占位版，V2.58.0）
// 用 papercraft 技能（vendor/papercraft，MIT，xikhar/papercraft）的立体书做法搭的：打开的皮箱里，纸做的草地、池塘、栈桥、帐篷、
// 戴草帽的小人在栈桥上钓鱼；纸片打开时弹起，云影飘过，水面有波纹。现在全是代码画的纸片（占位），之后按这个镜头角度出贴纸素材换进来。
// 钓鱼：点池塘抛竿 → 等鱼咬钩（浮漂下沉）→ 赶紧点 → 鱼往哪边跑就往反方向压竿（← → / A D / 点画面左右两边）→ 拉满进度条就钓上来。
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, clusterLayout, platform } from 'papercraft/lib/paperkit-3d.js';
import * as EX from 'papercraft/examples/countryside.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js?v=02.58.3';

// 这个世界自己的配色：清新的黄绿草地、清透的湖蓝水；箱子是棕色皮革（参考手账封面的质感）
const C = {
  ground: '#c4cf8a', wash: '#b6c77a', washWarm: '#cdd690', water: '#4fb8b0', waterDeep: '#2f8f92', foam: '#eef6e6', rim: '#e9e2bf',
  leafA: '#7fae4a', leafB: '#5f9a46', leafC: '#a9c45a', pine: '#3f7a4a', bush: '#4f8f52', bushB: '#8fae55',
  hill: '#86a07f', hillB: '#a9b98f', trunk: '#74452a', stone: '#b7ad96', wood: '#a8683a', hay: '#dcb055', ink: '#3a2412',
  roof: '#c8513b', leather: '#7a4a2a', leatherD: '#5a341c', brass: '#c9a24a', lining: '#efe2c4', table: '#e6d7ba', tent: '#e8734f', tentB: '#f3e3c4',
};
const B = { x0: -24, x1: 24, z0: -17, z1: 13 };          // 箱子里的地面
const POND = { x: 0, z: -3, rx: 13.2, rz: 7.44 };   // V2.58.2：放大到 1.2 倍
const inPond = (x, z, k = 1) => ((x - POND.x) / (POND.rx * k)) ** 2 + ((z - POND.z) / (POND.rz * k)) ** 2 < 1;
const pondPts = (k) => Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2, w = 1 + 0.06 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 5); return [POND.x + Math.cos(a) * POND.rx * k * w, POND.z + Math.sin(a) * POND.rz * k * w]; });
const HERO_AT = [5, -0.6];                                // 栈桥尽头（伸进池塘里）
const H = createHarness({ ground: C.ground, view: { pitch: 52, dist: 105, target: [0, 1, -2] }, bounds: B, play: false, subject: HERO_AT, heroHeight: 3.6, autoOpen: false, transparent: true });
H.scene.background = new H.THREE.Color(C.leatherD);
// V2.58.1：箱子以外透明——最后一道调色里，没画到东西（深度=1）的像素输出全透明（预乘 alpha，颜色也清零）
// （补丁在 H.start() 之后打，见文件末尾）
// V2.58.1：点鼠标不再折倒世界（autoOpen:false）；打开时立起来一次，只有关闭时才倒下
H.cue(0.3, () => H.setOpen(true));
window.fcClose = () => { if (window.fcClosing) return; window.fcClosing = 1; try { H.setOpen(false); } catch {} setTimeout(() => (window.parent !== window ? parent.postMessage('fishcase-close', '*') : history.back()), 1600); };
const { walk, flags } = H;
let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

H.printGround(({ g, ppu, X, Z, rnd, washes, torn, drifts }) => {
  washes([C.wash, C.wash, C.washWarm, C.wash, C.washWarm]);
  torn(pondPts(1.1), C.rim); torn(pondPts(1.0), C.water, 'rgba(250,250,235,0.35)'); torn(pondPts(0.62), P2.rgba(C.waterDeep, 0.55), 'rgba(0,0,0,0)');
  for (let k = 0; k < 110; k++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 0.88, x = POND.x + Math.cos(a) * POND.rx * r, z = POND.z + Math.sin(a) * POND.rz * r, l = (0.5 + rnd() * 0.9) * ppu;
    g.strokeStyle = P2.rgba(C.foam, 0.8); g.lineWidth = 0.1 * ppu; g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.quadraticCurveTo(X(x), Z(z) - 0.1 * ppu, X(x) + l / 2, Z(z)); g.stroke(); }
  for (let k = 0; k < 12; k++) { const a = rnd() * 6.283, r = 0.6 + rnd() * 0.28, x = POND.x + Math.cos(a) * POND.rx * r, z = POND.z + Math.sin(a) * POND.rz * r, rr = (0.4 + rnd() * 0.25) * ppu;
    g.fillStyle = '#5f9a4a'; g.beginPath(); g.moveTo(X(x), Z(z)); g.arc(X(x), Z(z), rr, a, a + 5.6); g.closePath(); g.fill();
    if (k % 3 === 0) { g.fillStyle = '#f6dbe0'; g.beginPath(); g.arc(X(x) + rr * 0.3, Z(z) - rr * 0.2, rr * 0.28, 0, 7); g.fill(); } }
  // 帐篷前的小空地（踩秃的草）
  torn(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 6.283; return [-15 + Math.cos(a) * 4.2, 6 + Math.sin(a) * 2.6]; }), P2.rgba('#d9cf98', 0.85));
  drifts((x, y) => {
    if (rnd() < 0.75) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#6f9a42' : '#93b552', 0.75); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5); g.stroke(); }
    else { g.fillStyle = rnd() < 0.5 ? '#fff4dc' : '#f2b13c'; for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 2.2, y + Math.sin(t) * 2.2, 1.6, 0, 7); g.fill(); } }
  });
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

// ---- 世界：栈桥、小人、帐篷、篝火，然后四周填树和小物 ----
let HERO = null, ROD_TIP = null;
function buildWorld() {
  // 栈桥：从右下的岸边伸进池塘
  const JW = 2.4, JD = 7.2, JH = 0.55, jx = HERO_AT[0], jz = HERO_AT[1] + JD / 2 - 0.9;   // 从岸边（z≈6）伸到水里（z≈-1.5）
  const posts = (w, h) => P2.fromDrawing((gg) => { D.rect(gg, -w / 2, h - 0.16, w, 0.16); const n = Math.max(1, Math.round(w / 0.75)); for (let i = 0; i <= n; i++) D.rect(gg, -w / 2 + i * (w - 0.16) / n, 0, 0.16, h); }, { w: w + 0.1, h: h + 0.05, name: 'posts' });
  const wood = (n, vertical) => EX.paintWood({ wood: C.wood }, { planks: n, vertical });
  const jetty = platform({ w: JW, d: JD, h: JH, paper: H.paper, seed: 141, facePts: posts(JW, JH), supportPts: posts(JW * 0.9, JH).map(([px, py]) => [px, py - JH]),
    paints: { face: wood(1, true), deck: wood(Math.round(JD / 0.42), false), support: wood(1, true) }, print: H.cardOpts(jx, jz) });
  popup(null, null, { node: jetty, height: JH, x: jx, z: jz, level: true });
  mark(jx, jz, 3); mark(jx, jz + 3, 3);
  // 小人：站在栈桥尽头，背对镜头朝池塘
  const doll = heroDoll();
  HERO = popup(null, null, { node: doll, height: 3.1, x: HERO_AT[0], z: HERO_AT[1] - 0.2, yaw: Math.PI, sway: 0.15, scale: 1.25 });
  H.setHero(HERO, { stride: doll.userData.stride });
  // 鱼竿：一根细棍从手里斜着伸出去
  { const T3 = H.THREE, rod = new T3.Mesh(new T3.CylinderGeometry(0.035, 0.06, 5.2, 6), new T3.MeshLambertMaterial({ color: '#7a4a28' }));
    rod.position.set(0.55, 2.6, 1.9); rod.rotation.x = 0.95; doll.add(rod);
    ROD_TIP = new T3.Object3D(); ROD_TIP.position.set(0, 2.6, 0); rod.add(ROD_TIP); }
  // 帐篷：一张三角形的条纹纸片，前面一张门帘
  const tentPts = [[-4, 0], [4, 0], [0.4, 4.2], [-0.4, 4.2]];
  const tentPaint = (P) => { const { box, g } = P; P.fill(C.tent); P.draw(() => { g.fillStyle = C.tentB; for (let i = 0; i < 6; i += 2) g.fillRect(box.x0 + box.w * i / 6, box.y0 - 2, box.w / 6, box.h + 4); }); P.innerShade('#5a2410', { alpha: 0.35, blurPx: 10 }); };
  popup(tentPts, tentPaint, { x: -15, z: 4.6, yaw: 0.25 });
  popup([[-1.3, 0], [1.3, 0], [0, 2.6]], (P) => { P.fill('#5a2a18'); P.innerShade('#1e0a04', { alpha: 0.5, blurPx: 6 }); }, { x: -14.7, z: 5.2, yaw: 0.25, order: 1 });
  mark(-15, 5, 5);
  // 篝火和灯
  popup(P2.fromDrawing((gg) => { D.poly(gg, [[-0.5, 0], [0.5, 0], [0.25, 0.8], [0, 1.3], [-0.25, 0.8]]); D.rect(gg, -0.8, 0, 1.6, 0.25); }, { w: 1.8, h: 1.4, name: 'fire' }).map(([x, y]) => [x * 1.4, y * 1.4]),
    (P) => { const { box, g } = P; P.fill('#f2a43a'); P.draw(() => { g.fillStyle = '#e2552d'; g.fillRect(box.x0, box.y0, box.w, box.h * 0.45); g.fillStyle = '#7a4a28'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.82, box.w + 2, box.h); }); }, { x: -11, z: 8.2 });
  H.lamp(-11, 1.2, 8.2, 0.9, 7);
  popup(...K.lamp(), { x: -9.5, z: 4.2, scale: 1.1 }); mark(-11, 8, 2);
  // 池边的芦苇
  for (const [a, r] of [[2.4, 1.05], [2.9, 1.08], [3.6, 1.04], [4.2, 1.06], [5.5, 1.05], [0.3, 1.06], [0.9, 1.04]]) popup(...K.reeds(), { x: POND.x + Math.cos(a) * POND.rx * r, z: POND.z + Math.sin(a) * POND.rz * r, yaw: (rnd() - 0.5) * 0.6, sway: 0.7 });
  // 四周：树林沿箱子边，空处放成组的小东西
  rnd = P2.rng(202);
  const trees = [];
  for (let k = 0; k < 220 && trees.length < 22; k++) {
    const edge = rnd() < 0.7, x = edge ? (rnd() < 0.5 ? B.x0 + 2 + rnd() * 5 : B.x1 - 2 - rnd() * 5) : B.x0 + 2 + rnd() * (B.x1 - B.x0 - 4), z = edge ? B.z0 + 1.5 + rnd() * (B.z1 - B.z0 - 3) : B.z0 + 1.5 + rnd() * 4;
    if (!free(x, z, 1.5) || trees.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 4.4)) continue;
    trees.push([x, z]); mark(x, z, 1.6);
    if (rnd() < 0.35) popup(...K.pine(), { x, z, cross: true, sway: 0.5 }); else popup(...K.tree(), { x, z, cross: true, sway: 0.8 });
  }
  const DRESS = ['bush', 'shrub', 'rock', 'tuft', 'flowers', 'flowers', 'mushroom', 'stump'];
  for (let k = 0; k < 160; k++) {
    const x = B.x0 + 2 + rnd() * (B.x1 - B.x0 - 4), z = B.z0 + 2 + rnd() * (B.z1 - B.z0 - 3);
    if (!free(x, z, 1.2)) continue;
    const kinds = []; while (kinds.length < 3 + Math.floor(rnd() * 3)) { const kk = DRESS[Math.floor(rnd() * DRESS.length)]; if (!kinds.includes(kk)) kinds.push(kk); }
    group(x, z, kinds, 0.8); mark(x, z, 3.2);
  }
}

// ---- 箱子：棕色皮革的四面箱壁、立在后面的箱盖（内衬）、黄铜包角、贴满旅行贴纸 ----
function buildCase() {
  const T3 = H.THREE, g = new T3.Group();
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; return t; };
  const leather = tex(256, 256, (x, w, h) => { x.fillStyle = C.leather; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '40,20,8' : '255,220,180'},${Math.random() * .07})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } x.strokeStyle = 'rgba(240,210,160,.35)'; x.setLineDash([6, 5]); x.lineWidth = 2; x.strokeRect(8, 8, w - 16, h - 16); });
  const mat = new T3.MeshLambertMaterial({ map: leather }), brass = new T3.MeshLambertMaterial({ color: C.brass });
  const H0 = 4.2, Tk = 1.1, W = B.x1 - B.x0, D2 = B.z1 - B.z0;
  const wall = (w, d, x, z) => { const m = new T3.Mesh(new T3.BoxGeometry(w, H0, d), mat); m.position.set(x, H0 / 2 - 0.4, z); m.castShadow = m.receiveShadow = true; g.add(m); };
  wall(W + Tk * 2, Tk, 0, B.z0 - Tk / 2); wall(W + Tk * 2, Tk, 0, B.z1 + Tk / 2); wall(Tk, D2, B.x0 - Tk / 2, (B.z0 + B.z1) / 2); wall(Tk, D2, B.x1 + Tk / 2, (B.z0 + B.z1) / 2);
  for (const [x, z] of [[B.x0 - Tk / 2, B.z0 - Tk / 2], [B.x1 + Tk / 2, B.z0 - Tk / 2], [B.x0 - Tk / 2, B.z1 + Tk / 2], [B.x1 + Tk / 2, B.z1 + Tk / 2]]) { const m = new T3.Mesh(new T3.BoxGeometry(Tk * 1.6, H0 * 0.5, Tk * 1.6), brass); m.position.set(x, H0 - 0.9, z); g.add(m); }
  // 箱盖：铰链在后壁上沿，往后仰 18°；朝里是奶油色地图内衬，朝外贴满贴纸
  const lidH = D2 * 0.85, lid = new T3.Group(); lid.position.set(0, H0 - 0.4, B.z0 - Tk); lid.rotation.x = -0.32;
  const lining = tex(512, 320, (x, w, h) => { x.fillStyle = C.lining; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(150,120,80,.25)'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, Math.random() * h); x.bezierCurveTo(w * .3, Math.random() * h, w * .6, Math.random() * h, w, Math.random() * h); x.stroke(); }
    const ST = ['#e8734f', '#4f8fb8', '#f2c14a', '#7ab36a', '#c76bb0', '#efe6cf'];   // 内侧也贴几张贴纸和照片
    for (let i = 0; i < 7; i++) { const sx = 30 + i * 68, sy = 40 + (i % 2) * 70; x.save(); x.translate(sx, sy); x.rotate((Math.random() - .5) * .3); x.fillStyle = '#fff'; x.fillRect(-28, -34, 56, 64); x.fillStyle = ST[i % 6]; x.fillRect(-23, -29, 46, 40); x.restore(); } });
  const lidM = new T3.Mesh(new T3.BoxGeometry(W + Tk * 2, lidH, Tk * 0.8), [mat, mat, mat, mat, new T3.MeshLambertMaterial({ map: lining }), mat]);
  lidM.position.set(0, lidH / 2, -Tk * 0.4); lidM.castShadow = true; lid.add(lidM); g.add(lid);
  // 前壁外侧的旅行贴纸（之后换成正式贴纸图）
  const stickers = tex(1024, 160, (x, w, h) => { const ST = ['#e8734f', '#4f8fb8', '#f2c14a', '#7ab36a', '#c76bb0', '#3f8f8a', '#d94f4f'];
    for (let i = 0; i < 12; i++) { const cx = 50 + i * 82 + Math.random() * 20, cy = 80 + (Math.random() - .5) * 40, r = 28 + Math.random() * 14; x.save(); x.translate(cx, cy); x.rotate((Math.random() - .5) * .6);
      x.fillStyle = '#fff'; if (i % 3 === 0) { x.beginPath(); x.arc(0, 0, r + 5, 0, 7); x.fill(); x.fillStyle = ST[i % 7]; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(0, 0, r * .45, 0, 7); x.fill(); }
      else { x.fillRect(-r - 5, -r * .7 - 5, r * 2 + 10, r * 1.4 + 10); x.fillStyle = ST[i % 7]; x.fillRect(-r, -r * .7, r * 2, r * 1.4); x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(-r * .6, -r * .2, r * 1.2, r * .4); } x.restore(); } });
  const front = new T3.Mesh(new T3.PlaneGeometry(W, H0 * 0.7), new T3.MeshLambertMaterial({ map: stickers, transparent: true }));
  front.position.set(0, H0 * 0.45, B.z1 + Tk + 0.02); g.add(front);
  H.scene.add(g);
}

if (flags.TEST) { const doll = heroDoll(); H.setHero(popup(null, null, { node: doll, height: 3.1, x: 2, z: -4, sway: 0.2, scale: 1.25 }), { stride: doll.userData.stride }); }
else { buildWorld(); buildCase(); }
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.94, 0.34], box: { w: 44, d: 28, h: 7 } });
  life.flock({ size: 4, height: 6, colors: ['#f6f1e6', '#e9e2d4'] });
  life.flyers({ count: 7, colors: ['#fff6e0', '#f6c64a', '#f2a0b4'], anchors: LIFE.flowers.slice(0, 7), roam: 1.4 });
  life.puffs({ at: [[-11, 1.4, 8.2]], perEmitter: 3, life: 4, rise: 0.4, size: [0.2, 0.4], colors: ['#f3e8d2', '#ece0c8'] });
  life.cloudShadows({ count: 6, size: [18, 30], alpha: 0.2, speed: 0.45 });   // V2.58.3：云影更大更明显
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));

// ---- 水面的动态：几圈慢慢扩散的波纹 ----
const T3 = H.THREE;
const ripples = [];
for (let i = 0; i < 7; i++) { const m = new T3.Mesh(new T3.RingGeometry(0.85, 1, 40), new T3.MeshBasicMaterial({ color: '#eef8f0', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; H.scene.add(m); ripples.push({ m, t: Math.random() * 4, x: 0, z: 0 }); }
const placeRipple = (r) => { const a = Math.random() * 6.283, k = Math.sqrt(Math.random()) * 0.8; r.x = POND.x + Math.cos(a) * POND.rx * k; r.z = POND.z + Math.sin(a) * POND.rz * k; r.t = 0; };
ripples.forEach(placeRipple);

// V2.58.3 水面的云朵倒影：池塘形状里一层淡白云，慢慢飘、跟着水波轻轻晃
const refl = (() => {
  const TW = 512, TH = 256, tile = document.createElement('canvas'); tile.width = TW; tile.height = TH;
  { const x = tile.getContext('2d'); for (let i = 0; i < 9; i++) { const cx = Math.random() * TW, cy = 40 + Math.random() * (TH - 80), r = 30 + Math.random() * 50;
      for (const dx of [-TW, 0, TW]) for (let k = 0; k < 5; k++) { const px = cx + dx + (k - 2) * r * 0.45, py = cy + Math.sin(k * 1.7) * r * 0.18, rr = r * (0.55 + 0.3 * Math.sin(k + i));
        const g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.6, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill(); } } }
  const W = 384, Hh = Math.round(W * POND.rz / POND.rx), c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d');
  const tex = new T3.CanvasTexture(c); tex.colorSpace = T3.SRGBColorSpace;
  const m = new T3.Mesh(new T3.PlaneGeometry(POND.rx * 2.2, POND.rz * 2.2), new T3.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.42, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(POND.x, 0.04, POND.z); H.scene.add(m);
  const pts = pondPts(0.96).map(([px, pz]) => [(px - POND.x) / (POND.rx * 2.2) * W + W / 2, (pz - POND.z) / (POND.rz * 2.2) * Hh + Hh / 2]);
  return (t) => { x.clearRect(0, 0, W, Hh); x.save(); x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.clip();
    const off = (t * 6) % TW, wob = Math.sin(t * 1.3) * 2;
    for (let yy = 0; yy < Hh; yy += 8) { const sx = (off + Math.sin(t * 2 + yy * 0.09) * 3 + TW) % TW, sy = (yy / Hh) * TH;   // 一条条横带错开一点 = 水波晃动
      x.drawImage(tile, sx, sy, Math.min(TW - sx, W), TH / Hh * 8, 0, yy + wob * 0, Math.min(TW - sx, W), 8); if (TW - sx < W) x.drawImage(tile, 0, sy, W - (TW - sx), TH / Hh * 8, TW - sx, yy, W - (TW - sx), 8); }
    x.restore(); tex.needsUpdate = true; };
})();

// ---- 钓鱼（占位玩法） ----
const ui = document.createElement('div'); ui.className = 'fc-ui'; document.body.append(ui);
ui.innerHTML = `<div class="fc-tip"></div><div class="fc-meter" hidden><div class="fc-prog"><i></i></div><div class="fc-ten"><i></i></div><div class="fc-dir"></div></div><div class="fc-card" hidden></div>`;
const tipEl = ui.querySelector('.fc-tip'), meter = ui.querySelector('.fc-meter'), prog = ui.querySelector('.fc-prog i'), ten = ui.querySelector('.fc-ten i'), dirEl = ui.querySelector('.fc-dir'), cardEl = ui.querySelector('.fc-card');
const say = (s) => { tipEl.textContent = s; };
const bob = new T3.Group(); { const a = new T3.Mesh(new T3.SphereGeometry(0.28, 12, 10, 0, 6.283, 0, 1.6), new T3.MeshLambertMaterial({ color: '#e24a3a' })), b = new T3.Mesh(new T3.SphereGeometry(0.28, 12, 10, 0, 6.283, 1.6, 1.6), new T3.MeshLambertMaterial({ color: '#fbf4e2' })); bob.add(a, b); }
bob.visible = false; H.scene.add(bob);
const lineGeo = new T3.BufferGeometry().setFromPoints([new T3.Vector3(), new T3.Vector3()]), line = new T3.Line(lineGeo, new T3.LineBasicMaterial({ color: '#f4eee0' })); line.visible = false; H.scene.add(line);
const shadow = new T3.Mesh(new T3.CircleGeometry(1, 24), new T3.MeshBasicMaterial({ color: '#1d4f55', transparent: true, opacity: 0, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.scale.set(1.3, 0.55, 1); H.scene.add(shadow);
const FISH = [['小鲫鱼', '池塘里最常见的小鱼，银灰色，一受惊就钻进水草。'], ['金鳟', '鳞片在阳光下闪着金色，喜欢清凉的深水。'], ['花斑鲤', '身上有橘红色的花斑，慢悠悠地游，力气却很大。'], ['咖啡鲶', '颜色像一颗烘好的咖啡豆，总在栈桥下打盹。'], ['星光鱼', '只在晴天的池塘里出没，背上有一粒小小的光点。']];
// 在游戏里打开时，用游戏的鱼表（钓到的鱼会放进鱼缸车厢）
const GAME = (() => { try { return window.parent !== window && window.parent.amsFish ? window.parent.amsFish : null; } catch { return null; } })();
const pickFish = () => { if (GAME) { const ks = Object.keys(GAME.info).filter((k) => !GAME.info[k].rare || Math.random() < 0.15), k = ks[Math.floor(Math.random() * ks.length)]; return { key: k, name: GAME.info[k].name, desc: GAME.info[k].rare ? '稀有！池塘里难得一见。' : '已经放进鱼缸车厢了。' }; }
  const f = FISH[Math.floor(Math.random() * FISH.length)]; return { key: null, name: f[0], desc: f[1] }; };
let S = 'idle', st = {}, tmp = new T3.Vector3();
const raycaster = new T3.Raycaster(), plane = new T3.Plane(new T3.Vector3(0, 1, 0), -0.05);
function groundHit(e) { const r = H.renderer.domElement.getBoundingClientRect(); raycaster.setFromCamera(new T3.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), H.camera); const p = new T3.Vector3(); return raycaster.ray.intersectPlane(plane, p) ? p : null; }
function reset() { S = 'idle'; bob.visible = line.visible = false; shadow.material.opacity = 0; meter.hidden = true; say('点池塘里的任意一处，把鱼线抛过去'); }
function cast(p) { S = 'cast'; st = { t: 0, to: p.clone(), from: new T3.Vector3() }; ROD_TIP.getWorldPosition(st.from); bob.visible = line.visible = true; say('等一等……看着浮漂'); }
H.renderer.domElement.addEventListener('pointerdown', (e) => {
  if (S === 'idle') { const p = groundHit(e); if (p && inPond(p.x, p.z, 0.9)) cast(p); else if (p) say('要抛进池塘里才行'); }
  else if (S === 'bite') { S = 'fight'; st = { prog: 0.15, ten: 0.2, dir: Math.random() < .5 ? -1 : 1, nt: 1 + Math.random() * 1.5, hold: 0, fish: pickFish() }; meter.hidden = false; say('鱼上钩了！它往哪边跑，就往反方向压竿'); }
  else if (S === 'fight') { const r = H.renderer.domElement.getBoundingClientRect(); st.hold = e.clientX < r.left + r.width / 2 ? -1 : 1; st.holdT = 0.35; }
  else if (S === 'done') { cardEl.hidden = true; reset(); }
});
addEventListener('keydown', (e) => { if (S !== 'fight') return; if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { st.hold = -1; st.holdT = 0.35; } if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { st.hold = 1; st.holdT = 0.35; } });
H.onStep((t, dt) => {
  refl(t);
  for (const r of ripples) { r.t += dt; const k = r.t / 4; r.m.position.set(r.x, 0.06, r.z); r.m.scale.setScalar(0.3 + k * 2.4); r.m.material.opacity = k < 1 ? 0.45 * (1 - k) : 0; if (k >= 1.3) placeRipple(r); }
  if (!ROD_TIP) return;
  const tipP = ROD_TIP.getWorldPosition(tmp.set(0, 0, 0)).clone();
  if (S === 'cast') { st.t += dt / 0.7; const k = Math.min(1, st.t); bob.position.lerpVectors(st.from, st.to, k); bob.position.y = (1 - k) * st.from.y + Math.sin(k * Math.PI) * 4 + 0.15 * k;
    if (k >= 1) { S = 'wait'; st = { at: st.to, wait: 2 + Math.random() * 4, t: 0 }; shadow.position.set(st.at.x + 3, 0.05, st.at.z + 1.5); } }
  else if (S === 'wait') { st.t += dt; bob.position.set(st.at.x, 0.15 + Math.sin(t * 3) * 0.04, st.at.z); const k = Math.min(1, st.t / st.wait); shadow.material.opacity = 0.35 * k; shadow.position.lerp(new T3.Vector3(st.at.x, 0.05, st.at.z), dt * 0.8);
    if (st.t >= st.wait) { S = 'bite'; st.bt = 0; say('！咬钩了，快点一下'); } }
  else if (S === 'bite') { st.bt += dt; bob.position.y = -0.15 + Math.sin(t * 20) * 0.08; if (st.bt > 1.4) { say('慢了一步，鱼跑掉了。再抛一次吧'); S = 'idle'; bob.visible = line.visible = false; shadow.material.opacity = 0; } }
  else if (S === 'fight') {
    st.nt -= dt; if (st.nt <= 0) { st.dir = -st.dir; st.nt = 1 + Math.random() * 1.6; }
    st.holdT -= dt; const holding = st.holdT > 0 ? st.hold : 0, good = holding === -st.dir, bad = holding === st.dir;
    st.prog += (good ? 0.32 : -0.05) * dt; st.ten += (bad ? 0.55 : good ? -0.1 : 0.12) * dt;
    if (bad && !st.warned) { say('按错了！鱼缓过来一点，往反方向压竿'); st.warned = 1; } if (good) st.warned = 0;
    st.prog = Math.max(0, st.prog); st.ten = Math.max(0, st.ten); prog.style.width = Math.min(100, st.prog * 100) + '%'; ten.style.width = Math.min(100, st.ten * 100) + '%';
    dirEl.textContent = st.dir < 0 ? '◀ 鱼往左跑' : '鱼往右跑 ▶'; dirEl.className = 'fc-dir ' + (st.dir < 0 ? 'l' : 'r');
    const cx = bob.position.x + st.dir * dt * 1.2; if (inPond(cx, bob.position.z, 0.85)) bob.position.x = cx; bob.position.y = 0.05 + Math.sin(t * 14) * 0.06; shadow.position.set(bob.position.x, 0.05, bob.position.z);
    if (st.ten >= 1) { say('线断了……鱼带着鱼钩跑了。再试一次'); S = 'idle'; meter.hidden = true; bob.visible = line.visible = false; shadow.material.opacity = 0; }
    else if (st.prog >= 1) { S = 'done'; meter.hidden = true; bob.visible = line.visible = false; shadow.material.opacity = 0; const f = st.fish;
      cardEl.innerHTML = `<b>🎣 钓到了：${f.name}</b><p>${f.desc}</p><small>点一下继续</small>`; cardEl.hidden = false; say('');
      try { if (GAME && f.key) GAME.add(f.key); } catch {} }
  }
  if (line.visible) { const a = lineGeo.attributes.position; a.setXYZ(0, tipP.x, tipP.y, tipP.z); a.setXYZ(1, bob.position.x, bob.position.y + 0.25, bob.position.z); a.needsUpdate = true; }
});

  reset();
}
H.start();
{ const g = window.__papercraft?.post?.grade; if (g) { g.fragmentShader = g.fragmentShader.replace('gl_FragColor = vec4( clamp( col, 0.0, 1.0 ), 1.0 );', 'float fcA = depth >= 0.99999 ? 0.0 : 1.0; gl_FragColor = vec4( clamp( col, 0.0, 1.0 ) * fcA, fcA );'); g.needsUpdate = true; } }
// V2.58.1：鼠标滚轮 / 双指缩放箱子（拉远=变小）；远处不加雾，免得箱子拉远后发白
{ const PC = window.__papercraft, v = PC?.view; if (PC?.post?.o && 'hazeAmount' in PC.post.o) PC.post.o.hazeAmount = 0;
  if (v) { const clamp = (d) => Math.max(55, Math.min(200, d));
    addEventListener('wheel', (e) => { e.preventDefault(); v.dist = clamp(v.dist * Math.exp(e.deltaY * 0.0012)); }, { passive: false });
    let pinch = 0; const tp = new Map();
    addEventListener('pointerdown', (e) => { tp.set(e.pointerId, [e.clientX, e.clientY]); });
    addEventListener('pointermove', (e) => { if (!tp.has(e.pointerId)) return; tp.set(e.pointerId, [e.clientX, e.clientY]); if (tp.size === 2) { const [a, b] = [...tp.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) v.dist = clamp(v.dist * pinch / d); pinch = d; } });
    addEventListener('pointerup', (e) => { tp.delete(e.pointerId); pinch = 0; }); addEventListener('pointercancel', (e) => { tp.delete(e.pointerId); pinch = 0; }); } }
