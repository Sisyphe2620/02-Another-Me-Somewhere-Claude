// 旅行箱钓鱼场的图片清单（scene.js 加载、help.js 的 prefetchFishCase 预载都用它）。换图时把 ASSET_V +1。
export const ASSET_V = 1;
export const NAMES = ['case-lining', 'case-leather', ...Array.from({ length: 40 }, (_, i) => 'case-st' + (i + 1)), 'tent', 'fire', 'lantern', 'fisher1', 'fisher2', 'fisher3', 'sign', 'stump', 'mushroom', 'grass', 'flowers1', 'flowers2', 'rock1', 'rock2', 'bushA', 'bushB', 'bushF', ...[1, 2, 3, 4].map((i) => 'reed' + i), ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tree' + i), ...[1, 2, 3, 4].map((i) => 'pine' + i), ...Array.from({ length: 12 }, (_, i) => 'bush' + (i + 1))];
