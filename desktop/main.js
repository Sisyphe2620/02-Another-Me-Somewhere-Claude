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

let win = null, tray = null, fishWin = null;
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
    // 0.3.1：先藏着，等网页加载完再显示；页面一开始就强制透明，避免刚打开时黑一阵
    win.webContents.on('dom-ready', () => { win.webContents.insertCSS('html,body{background:transparent!important}.wallpaper{display:none!important}').catch(() => {}); });
    let shown = false;
    // 0.3.2：窗口始终贴着任务栏上沿（工作区），换显示器、改缩放、任务栏挪位置时重新对齐
    const fitWork = () => { if (!win || win.isDestroyed()) return; const d = screen.getDisplayMatching(win.getBounds()), w = d.workArea, b = win.getBounds();
      if (b.x !== w.x || b.y !== w.y || b.width !== w.width || b.height !== w.height) win.setBounds({ x: w.x, y: w.y, width: w.width, height: w.height }); };
    screen.on('display-metrics-changed', fitWork); screen.on('display-added', fitWork); screen.on('display-removed', fitWork);
    setInterval(fitWork, 3000);
    const reveal = () => { if (shown || !win) return; shown = true; win.showInactive(); fitWork(); setTimeout(fitWork, 500); };
    win.webContents.once('did-finish-load', () => setTimeout(reveal, 400));
    setTimeout(reveal, 15000);  // 网太慢也不至于一直不出现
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

let buildTrayMenu = () => {};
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
    ...(fishWin ? [{ label: '关掉鱼缸动态壁纸', click: () => fishWall(false) }] : []),
    { label: '刷新（拿最新版本）', click: () => load() },
    { label: '退出', click: () => app.quit() }
  ]);
  buildTrayMenu = () => tray.setContextMenu(menu());
  buildTrayMenu();
  tray.on('click', () => { if (win.isVisible()) { win.focus(); } else { win.show(); } });
}

// ---- 鱼缸动态壁纸（仅 Windows）：另开一个只显示鱼缸的窗口，塞到桌面图标后面（WorkerW），图标留在鱼缸前面 ----
function pinBehindIcons(hwnd) {
  return new Promise((resolve, reject) => {
    const ps = `Add-Type -TypeDefinition @'
using System; using System.Runtime.InteropServices;
public class AmsW {
  [DllImport("user32.dll", SetLastError=true)] public static extern IntPtr FindWindow(string c, string n);
  [DllImport("user32.dll", SetLastError=true)] public static extern IntPtr FindWindowEx(IntPtr p, IntPtr a, string c, string n);
  [DllImport("user32.dll")] public static extern IntPtr SendMessageTimeout(IntPtr h, uint m, IntPtr w, IntPtr l, uint f, uint t, out IntPtr r);
  [DllImport("user32.dll")] public static extern IntPtr SetParent(IntPtr c, IntPtr p);
  public delegate bool EP(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EP cb, IntPtr l);
  public static IntPtr Host() {
    IntPtr pm = FindWindow("Progman", null); IntPtr r;
    SendMessageTimeout(pm, 0x052C, new IntPtr(0xD), new IntPtr(0x1), 0, 1000, out r);
    SendMessageTimeout(pm, 0x052C, IntPtr.Zero, IntPtr.Zero, 0, 1000, out r);
    IntPtr ww = IntPtr.Zero;
    EnumWindows((h, l) => { if (FindWindowEx(h, IntPtr.Zero, "SHELLDLL_DefView", null) != IntPtr.Zero) { IntPtr n = FindWindowEx(IntPtr.Zero, h, "WorkerW", null); if (n != IntPtr.Zero) ww = n; } return true; }, IntPtr.Zero);
    if (ww == IntPtr.Zero) ww = FindWindowEx(pm, IntPtr.Zero, "WorkerW", null);  // Windows 11 24H2 起 WorkerW 在 Progman 里面
    if (ww == IntPtr.Zero) ww = pm;
    return ww;
  }
}
'@; [AmsW]::SetParent([IntPtr][long]$env:AMS_HWND, [AmsW]::Host()) | Out-Null`;
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', ps],
      { env: { ...process.env, AMS_HWND: String(hwnd) }, windowsHide: true }, err => err ? reject(err) : resolve());
  });
}
async function fishWall(on) {
  if (process.platform !== 'win32') return { ok: false, error: 'only windows' };
  if (!on) { if (fishWin) { fishWin.destroy(); fishWin = null; } buildTrayMenu(); return { ok: true }; }
  if (fishWin) return { ok: true };
  const b = screen.getPrimaryDisplay().bounds;
  fishWin = new BrowserWindow({ x: 0, y: 0, width: b.width, height: b.height, frame: false, skipTaskbar: true, focusable: false, show: false,
    resizable: false, backgroundColor: '#0b2a3a', webPreferences: { contextIsolation: true, nodeIntegration: false, backgroundThrottling: false } });
  fishWin.webContents.setAudioMuted(true);
  fishWin.on('closed', () => { fishWin = null; });
  await fishWin.loadURL(GAME_URL + '?fishwall=1&t=' + Date.now()).catch(() => {});
  try {
    const buf = fishWin.getNativeWindowHandle();
    const hwnd = buf.length >= 8 ? buf.readBigUInt64LE(0) : BigInt(buf.readUInt32LE(0));
    fishWin.showInactive();
    await pinBehindIcons(hwnd);
    fishWin.setBounds({ x: 0, y: 0, width: b.width, height: b.height });
    buildTrayMenu();
    return { ok: true };
  } catch (err) { if (fishWin) fishWin.destroy(); fishWin = null; return { ok: false, error: String(err && err.message || err) }; }
}
ipcMain.handle('ams-fishwall', (e, on) => fishWall(!!on));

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
