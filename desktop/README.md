# 桌面测试版（Electron 外壳）
- 打开程序时加载 GitHub Pages 上的最新预览页，网页推送后重开程序就是新版本，不用重新打包；需要联网。
- 存档存在程序自己的数据目录，和浏览器里的存档分开。
- 快捷键：F5 刷新，F11 全屏，F12 开发者工具。
- 打包：`.github/workflows/desktop-windows.yml` 在 desktop/ 有改动推送到 main 时自动运行，安装包发到 Releases 的 `desktop-latest`。
- 未签名：Windows 第一次运行会弹蓝色 SmartScreen 提示，点"更多信息 → 仍要运行"。
- 以后要做：离线版（把网页文件打进包里）、自定义图标、透明窗口/置顶、Mac 版、Steam 接入。
