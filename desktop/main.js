// 远方的我 · 桌面测试版外壳
// 每次打开都加载 GitHub Pages 上的最新预览页：网页那边推送更新后，重开程序就是新版本，不用重新打包。
// 存档（localStorage）保存在本程序自己的数据目录，和浏览器里的存档互不相通。
const { app, BrowserWindow, Menu, shell, session } = require('electron');
const path = require('path');

const GAME_URL = 'https://sisyphe2620.github.io/02-Another-Me-Somewhere-Claude/sticker-lab-02.html';

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win = null;

function load() {
  // 加个时间参数，绕开 GitHub Pages 的缓存，保证拿到最新页面
  win.loadURL(GAME_URL + '?t=' + Date.now()).catch(() => {});
}

function create() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 800, minHeight: 560,
    title: '远方的我 · Another Me Somewhere',
    backgroundColor: '#edf0df',
    autoHideMenuBar: true,
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, spellcheck: false }
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });

  // 断网或加载失败时显示提示页，点按钮重试
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => {
    if (isMain && code !== -3) win.loadFile(path.join(__dirname, 'offline.html'));
  });
  // 提示页里的“重试”按钮会跳到 #retry
  win.webContents.on('did-navigate-in-page', (e, url) => { if (url.endsWith('#retry')) load(); });

  // 外部链接用系统浏览器打开
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });

  // 快捷键：F5 刷新、F11 全屏、F12 开发者工具
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F5') { load(); e.preventDefault(); }
    else if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (input.key === 'F12') { win.webContents.toggleDevTools(); e.preventDefault(); }
  });

  load();
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  // 清掉 HTTP 缓存（不影响存档），确保每次打开都是最新版本
  try { await session.defaultSession.clearCache(); } catch {}
  create();
});

app.on('window-all-closed', () => app.quit());
