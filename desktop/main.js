// 远方的我 · 桌面版外壳（0.2.0）
// 两种模式（托盘菜单切换，记在 userData/settings.json）：
//  · 透明桌面（默认）：无边框透明窗口铺满屏幕工作区，没有游戏壁纸，直接看到你自己的电脑桌面；
//    空白处鼠标点穿到桌面，有东西的地方才能点（网页里的 js/desktop.js 跟踪鼠标告诉这里切换）。
//  · 窗口：普通窗口最大化，带游戏自己的壁纸（0.1.0 的样子）。
// 每次打开都加载 GitHub Pages 上的最新预览页，需要联网。存档在本程序自己的数据目录。
// 观景车厢望远镜换壁纸时，透明模式下会直接换电脑桌面壁纸（ams-wallpaper）。
const { app, BrowserWindow, Menu, Tray, shell, session, screen, ipcMain, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');

const GAME_URL = 'https://sisyphe2620.github.io/02-Another-Me-Somewhere-Claude/sticker-lab-02.html';
if (!app.requestSingleInstanceLock()) { app.quit(); }

const cfgFile = () => path.join(app.getPath('userData'), 'settings.json');
let cfg = { mode: 'clear', top: false };
try { cfg = Object.assign(cfg, JSON.parse(fs.readFileSync(cfgFile(), 'utf8'))); } catch {}
const saveCfg = () => { try { fs.writeFileSync(cfgFile(), JSON.stringify(cfg)); } catch {} };

let win = null, tray = null;
const clear = () => cfg.mode === 'clear';

function load() { win.loadURL(GAME_URL + '?t=' + Date.now()).catch(() => {}); }

function create() {
  const common = {
    title: '远方的我 · Another Me Somewhere',
    icon: path.join(__dirname, 'icon.png'),
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, spellcheck: false, autoplayPolicy: 'no-user-gesture-required' }
  };
  if (clear()) {
    const wa = screen.getPrimaryDisplay().workArea;
    win = new BrowserWindow({ ...common, x: wa.x, y: wa.y, width: wa.width, height: wa.height,
      frame: false, transparent: true, backgroundColor: '#00000000', hasShadow: false, resizable: false,
      maximizable: false, fullscreenable: false, alwaysOnTop: !!cfg.top });
    win.setIgnoreMouseEvents(true, { forward: true });
    win.once('ready-to-show', () => win.showInactive());
  } else {
    win = new BrowserWindow({ ...common, width: 1440, height: 900, minWidth: 800, minHeight: 560,
      backgroundColor: '#edf0df', autoHideMenuBar: true, alwaysOnTop: !!cfg.top });
    win.once('ready-to-show', () => { win.maximize(); win.show(); });
  }

  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => {
    if (isMain && code !== -3) { if (clear()) win.setIgnoreMouseEvents(false); win.loadFile(path.join(__dirname, 'offline.html')); }
  });
  win.webContents.on('did-navigate-in-page', (e, url) => { if (url.endsWith('#retry')) load(); });
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F5') { load(); e.preventDefault(); }
    else if (input.key === 'F11' && !clear()) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (input.key === 'F12') { win.webContents.toggleDevTools({ mode: 'detach' }); e.preventDefault(); }
  });
  load();
}

function relaunch() { saveCfg(); app.relaunch(); app.exit(0); }

function buildTray() {
  const img = nativeImage.createFromPath(path.join(__dirname, 'icon.png')).resize({ width: 16, height: 16 });
  tray = new Tray(img);
  tray.setToolTip('远方的我 · Another Me Somewhere');
  const menu = () => Menu.buildFromTemplate([
    { label: '显示 / 隐藏', click: () => { if (win.isVisible()) win.hide(); else { clear() ? win.showInactive() : win.show(); } } },
    { type: 'separator' },
    { label: '透明桌面模式', type: 'radio', checked: clear(), click: () => { if (!clear()) { cfg.mode = 'clear'; relaunch(); } } },
    { label: '窗口模式（带游戏壁纸）', type: 'radio', checked: !clear(), click: () => { if (clear()) { cfg.mode = 'window'; relaunch(); } } },
    { label: '总在最上层', type: 'checkbox', checked: !!cfg.top, click: (it) => { cfg.top = it.checked; saveCfg(); win.setAlwaysOnTop(cfg.top); } },
    { type: 'separator' },
    { label: '刷新（拿最新版本）', click: () => load() },
    { label: '退出', click: () => app.quit() }
  ]);
  tray.setContextMenu(menu());
  tray.on('click', () => { if (win.isVisible()) { win.focus(); } else { win.show(); } });
}

// ---- 网页那边的请求 ----
ipcMain.on('ams-mode', e => { e.returnValue = cfg.mode; });
ipcMain.on('ams-ignore', (e, ignore) => { if (win && clear()) win.setIgnoreMouseEvents(!!ignore, { forward: true }); });
ipcMain.handle('ams-wallpaper', async (e, url) => {
  try {
    if (!/^https:\/\/sisyphe2620\.github\.io\//i.test(url)) throw new Error('bad url');
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const ext = (url.split('?')[0].match(/\.(jpe?g|png|webp)$/i) || [, 'jpg'])[1];
    const file = path.join(app.getPath('userData'), 'wallpaper-' + Date.now() + '.' + ext);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    // 删掉旧的壁纸缓存
    for (const f of fs.readdirSync(app.getPath('userData'))) if (/^wallpaper-\d+\./.test(f) && path.join(app.getPath('userData'), f) !== file) { try { fs.unlinkSync(path.join(app.getPath('userData'), f)); } catch {} }
    await setDesktopWallpaper(file);
    return { ok: true };
  } catch (err) { return { ok: false, error: String(err && err.message || err) }; }
});

function setDesktopWallpaper(file) {
  return new Promise((resolve, reject) => {
    if (process.platform === 'win32') {
      const ps = `Add-Type -TypeDefinition 'using System.Runtime.InteropServices; public class W { [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int SystemParametersInfo(int a, int b, string c, int d); }'; ` +
        `Set-ItemProperty -Path 'HKCU:\\Control Panel\\Desktop' -Name WallpaperStyle -Value 10; Set-ItemProperty -Path 'HKCU:\\Control Panel\\Desktop' -Name TileWallpaper -Value 0; ` +
        `[W]::SystemParametersInfo(20, 0, $env:AMS_WP, 3) | Out-Null`;
      execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', ps],
        { env: { ...process.env, AMS_WP: file }, windowsHide: true }, err => err ? reject(err) : resolve());
    } else if (process.platform === 'darwin') {
      execFile('osascript', ['-e', 'on run argv', '-e', 'tell application "System Events" to tell every desktop to set picture to (item 1 of argv)', '-e', 'end run', file],
        err => err ? reject(err) : resolve());
    } else reject(new Error('unsupported platform'));
  });
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.show(); } });
app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  try { await session.defaultSession.clearCache(); } catch {}
  create();
  buildTray();
});
app.on('window-all-closed', () => app.quit());
