// 给网页用的一小组桌面功能：当前模式、点穿开关、换电脑桌面壁纸
const { contextBridge, ipcRenderer } = require('electron');
let mode = 'window';
try { mode = ipcRenderer.sendSync('ams-mode'); } catch {}
contextBridge.exposeInMainWorld('amsDesktop', {
  mode,
  transparent: mode === 'clear',
  setIgnore: (ignore) => ipcRenderer.send('ams-ignore', !!ignore),
  setWallpaper: (url) => ipcRenderer.invoke('ams-wallpaper', String(url)),
  // 鱼缸动态壁纸：Windows 上把一个只显示鱼缸的窗口塞到桌面图标后面
  fishWall: process.platform === 'win32' ? (on) => ipcRenderer.invoke('ams-fishwall', !!on) : null
});
