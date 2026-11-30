# Another Me Somewhere · Phase 0 技术架构审计

2026-11-30 · CORE-001 · 游戏 V2.9.0 · 总控审核通过，PR #2 已合并

审计基线为最新 main [f918a16](https://github.com/Sisyphe2620/Another-Me-Somewhere/commit/f918a16c0a7605dd9078ab76569f058a7055a84f)。唯一正式开发入口是 `sticker-lab-02.html`，文件 blob 为 `088fa15a60a9d1cb5cda652cfca01f95c9dd3868`。下文行号均以此基线为准。设计目标见 [GAME_DESIGN.md](../GAME_DESIGN.md)，视觉验收依据见 [ART_GUIDE.md](../ART_GUIDE.md)。

## 入口和运行依赖

| 入口或文件 | 基线中的实际关系 |
| --- | --- |
| [sticker-lab-02.html](../sticker-lab-02.html#L46) | 内嵌 CSS（L1–45）、DOM/SVG（L45）、经典脚本（L46–119）和内嵌模块（L120–189）。经典脚本立即构建 CSS 手账和列车。模块动态加载 jsDelivr 的 Three.js **0.160.1**（L123），纹理加载和初始化完成后接管手账渲染（L185）。页面无需构建、包管理器、后端或外部样式表。 |
| [index.html](../index.html#L131) | 旧游戏入口，内嵌 V0.5.3 界面和逻辑，末尾直接加载 `./book-v06.js?v=107-diorama-details`。 |
| [book-v06.js](../book-v06.js#L56) | 旧入口的兼容手账脚本，要求旧页面的 `frame/game/timer/todos` 等节点。打开手账时尝试动态加载 `./book-v07.js?v=107-diorama-details` 并调用 `mountJournal()`（L56）。脚本尾部另行动态加载 `./wallpaper-v106.js?v=106` 并应用旧存档壁纸（L255）。 |
| [book-v07.js](../book-v07.js#L2) | 旧入口的 Three.js 手账模块，静态导入同一壁纸模块；`mountJournal()` 再动态导入同一版本的 Three.js（L2–4）。复用旧游戏计时器、任务和旅程（L572、L625–631）。 |
| [wallpaper-v106.js](../wallpaper-v106.js#L1) | 旧入口程序化像素壁纸，生成并应用到旧桌面；不读取仓库 SVG 壁纸（L1–57）。 |
| [journal-3d-preview.html](../journal-3d-preview.html)、[sticker-popup-test.html](../sticker-popup-test.html) | 独立实验页，分别用于 CSS 3D 手账造型和弹出贴纸/列车。各自内嵌样式及脚本。 |
| `wallpaper-fuji-pixel.svg`、`wallpaper-ocean-pixel.svg` | 仓库内独立素材。核对上述四个 HTML 与三个 JS 的引用后，未发现加载。 |

正式页的加载链是 **HTML → 内嵌 DOM/CSS/JS → 可选的 Three.js CDN → WebGL 手账**。三个独立 JS 都不在这条链上。缺少 CDN、WebGL 或初始化纹理时，`mount().catch` 保留 CSS 手账并更新状态。L187 的 4.5 秒定时器只显示等待提示，仍允许晚到的 Three.js 接管。WebGL context lost 时切回 CSS 并保留书本状态（L185），当前未接入 context restored 后重新挂载。

正式页约 2.23 MB，包含壁纸 JPEG Data URL（L4）、封面和布纹（L16、L47–49）、`art` 内的 WebP 贴纸、列车、隧道与工具图标（L53–57）。页内路线、轮子、连杆和蒸汽模板位于 DOM SVG（L45），远近景 SVG 字符串各复制一份以便循环（L58–60）。封底、表盘、书签、纸面和章节页码由 Canvas 生成纹理（L149–153、L171–181）。书本侧边由 CSS 面片及 WebGL 圆角几何分别生成（L50–52、L129–147）。`clothTexture()` 的程序化织物函数（L135）在当前路径未调用，实际织物由 `JOURNAL_CLOTH_SRC` 加载（L136）。SVG 命名空间 URL 不产生外部请求。

## 代码位置、状态和耦合

| 领域 | 正式入口位置和行为 | 并行修改风险 |
| --- | --- | --- |
| 列车 | [L91–117](../sticker-lab-02.html#L91) 的 `trainMotion` 封装速度、目标、相位、积分距离和粒子池。暂停按钮调用 `targetSpeed(1-goal)`；`step` 梯形积分，`render` 用同一 `dist` 驱动视差、轨道、隧道、轮子和连杆；停止且粒子排空后结束 RAF。每帧时间差上限 0.1 秒（L113）。 | 车轮、轨道和环境共用距离基准，独立改相位会导致跳动。暂停按钮持有速度目标，未来自动停站须和手动暂停统一仲裁。状态中的“已停靠”是列车文案，正式页没有站台对齐、鸣笛或专注联动。 |
| 环境和壁纸 | [L3–11](../sticker-lab-02.html#L3) 的静态壁纸与列车层独立，远近 SVG 分别取列车距离（L58–60、L112），布局用 `resize()` 将 1440×900 舞台等比适配（L118）。 | 环境和列车同时改 L45、L112 或早期 CSS 动画覆盖容易冲突。没有可直接调用的天气、昼夜或壁纸切换接口。 |
| CSS 手账和开合 | [L12–44](../sticker-lab-02.html#L12)、[L47–56](../sticker-lab-02.html#L47)、[L87–90](../sticker-lab-02.html#L87)。`q/target/raf` 控制开合进度和目标，按钮、封面点击/Enter/空格及滑杆共用状态；`pose` 更新翻盖、搭扣、贴纸、可访问状态和 WebGL 姿态。 | DOM ID、CSS 层叠顺序、贴纸锚点同时服务备用模式及 3D。迁移时需同时验证两条路径。 |
| Three.js 手账 | [L120–185](../sticker-lab-02.html#L120)。透明画布、光源、投影和相机（L123–126）；页、封面、封底、书脊与独立五金（L129–175）。指南针组挂在 `left`，随 `hinge` 翻转（L142、L168、L185）；立体书签、独立翻页和贴纸（L176–185）。 | `mount` 直接读取经典脚本的 `q`、`chapters`、`assets`、`art`、`rise` 等，并为 `assets` 增写 3D 对象。调整书本结构、材质、交互或章节会碰到同一块初始化。 |
| 章节导航和事件 | [L63–88](../sticker-lab-02.html#L63) 的七章定义同时驱动 CSS 书签、键盘可达的章节按钮、WebGL Canvas 标签和贴纸选择。状态 `section/fold/turning/turnAngle/turnVisible/turnRaf` 驱动先收起、翻叶中点换章、再展开。开合动画、未完全展开和正在翻页时拒绝切章。舞台 `pointerdown/move/up/cancel` 管理指针捕获和拖动，3D 点击换算画布坐标后用射线选中书签（L118、L185）。 | 章节配置、两个渲染器、命中测试和键盘操作共用状态。拖动、书签点击、翻页锁及开合不能各自维护副本。 |
| 时钟、番茄钟与待办 | [L45](../sticker-lab-02.html#L45) 的 25:00、进度条与小事为静态展示。L118 的 `setInterval(clock, 30000)` 只更新顶栏本地时间。专注章是贴纸和文字占位（L53–55、L65–72）。 | 产品计时应独立于显示时钟与列车 RAF，避免后台标签或暂停导致倒计时漂移。旧版 `index.html` 的计时、任务和全局状态依赖其自身 DOM。 |
| 存档与公共状态 | 正式页无 localStorage、sessionStorage、IndexedDB 或远端写入，刷新重置会话。跨渲染器同步依靠共享词法状态、直接回调和 DOM 事件；没有独立事件总线。旧入口 `index.html` L88 使用 `faraway04`，`book-v07.js` L181–183 使用 `ams-journal-v10`，`book-v06.js` L255 读取后者的壁纸。 | 未来正式存档需独立命名和 schema，不能假定同源旧存档格式可直接沿用。 |

### JOURNAL-001 的定位证据

[L184](../sticker-lab-02.html#L184) 的 `floor` 是带 `ShadowMaterial({opacity:.23})` 的水平接收面，加入透明 Three.js 场景后可把书外阴影合成到壁纸上。书内 `plate/box` 的 cast/receiveShadow（L131、L133）与该接收面可独立控制。CSS 旧规则在 L2、L13 给部分元素外阴影，当前同选择器的 `.cover` 和 `.bookbase` 已由 L18、L29 覆写为 `box-shadow:none`。CSS 纸堆、装饰和书签仍有层次阴影，需检查计算样式和实际轮廓再决定是否修改。此处是源码定位，外投影观感与书内阴影保留须实拍验收。

## 启动与验收

从仓库根目录执行 `python3 -m http.server 3000 --bind 127.0.0.1`，打开 `http://127.0.0.1:3000/sticker-lab-02.html`。托管预览为 [正式 Pages 入口](https://sisyphe2620.github.io/Another-Me-Somewhere/sticker-lab-02.html)。3D 模式需要支持模块/动态导入的浏览器、可用 WebGL 及 CDN 连接；CSS 模式使用本页内嵌资源。

### 已执行

- 本轮将基线入口原样放入临时目录，Git blob 校验一致。默认命令沙箱拒绝绑定端口（`PermissionError: Operation not permitted`），首次 Chromium 启动也在 crashpad `setsockopt` 处退出。通过本轮命令的网络权限运行 `python3 -m http.server 3000 --bind 0.0.0.0 --directory /tmp/ams-core001`，本地入口返回 HTTP 200。
- 对 Pages 正式地址执行 `curl -fsSL`，返回 HTML 的 Git blob 与基线一致。对 jsDelivr 模块执行 `curl -fsSI` 返回 HTTP 200，响应含 CORS 允许头。此项验证了部署入口文件与 CDN HTTP 响应。
- Chromium 156 的常规 headless 启动记录了 NSS/TLS 握手错误（`net_error -202`）。页面控制台 L188 输出 `Three.js unavailable; CSS 3D fallback` 和 `TypeError: Failed to fetch dynamically imported module`。这是本轮云浏览器环境的观察结果。
- 在独立临时配置中运行 Chromium headless，使用 `--enable-unsafe-swiftshader --ignore-certificate-errors` 分别启用软件 WebGL 和绕过此环境的证书阻断。通过 DevTools Protocol 在 1440×900 等待状态切到 `Three.js + CSS 3D`，断言 canvas 存在、打开到 100%、通过可访问章节按钮依次切换七章并核对页码、合上到 0%。随后断言列车从运行到速度为零，再恢复运行，积分距离继续前进。脚本退出码为 0，未捕获页面 JavaScript 异常。
- 同一脚本禁用缓存并用 DevTools Protocol 阻断 jsDelivr，重载后断言 CSS 手账可见、可打开且能通过 DOM 书签切到地图章。控制台出现预期的动态导入失败警告，脚本退出码为 0。静态服务器另记录浏览器自动请求 `/favicon.ico` 返回 404，正式入口 HTTP 200。

### 手动验收清单

以下需要可视、真实输入或目标设备验证。脚本使用 DOM 点击和状态断言，未覆盖实际指针射线、键盘焦点或画面。

1. Chrome 和 Safari 从正式地址打开，确认 3D 模式。截取关闭、展开、半开、旋转与俯仰的基线画面。查看指南针随盖、封底布纹、连续圆角薄侧边、书脊闭合，以及壁纸投影和书内接触阴影。
2. 逐点七个立体书签并来回翻页，旋转后再次点击。核对章节名和正反页码，确认贴纸收起后再翻页、无穿模。用 Tab、Enter、空格测试键盘入口，测试拖动和触控取消，检查滑杆和视角复位。
3. 多次暂停和恢复列车，包括减速中反向操作。观察白边蒸汽、轮子、连杆、轨道与远近景是否连续。小屏横竖切换及降低动态效果分别重测。当前减少动态效果对列车抑制烟雾，对翻页缩短时长，仍需实测其余动态表现。
4. DevTools 阻断 Three.js 或关闭 WebGL，重载后复测 CSS 书签、开合、内外阴影和控制台。另行验证运行中 WebGL 丢失、旧版入口及独立原型。以上连同硬件 GPU 表现均留待验收。

## 后续阶段建议与回退

1. **先执行 JOURNAL-001 的最小修复。** 用同一浏览器、视口和书本姿态记录前后截图，在独立分支隔离 L184 的外部接收面，保留光源、阴影贴图和书内 mesh 的 cast/receiveShadow。只有 CSS 备用路径实际出现外投影时才调整对应规则。跑开合、七书签、旋转后点击、阴影、列车和备用路径回归。修复与模块迁移分别提交，以便单独回退。
2. **先建立可重复预览和回归再迁移。** 保持正式 URL、启动顺序和 CDN 版本，记录提交、预览模式、视口、DPR 和浏览器。后续把本地 HTTP、网络阻断、开合、页码、翻页边界和列车动画状态纳入可重跑的浏览器测试。用确定姿态与固定舞台尺寸做截图比较，人工观察连续运动；缓存、键鼠、触控和不同屏幕分别记录。旧入口单独做冒烟。若引入脚本工具或 CI，另列任务和依赖。
3. **逐个提取边界。** 先从 `trainMotion` 拆可单测的时间推进及状态转移，保留统一距离和 DOM 接线；再明确环境读取距离的接口。其后提取独立章节配置及唯一开合/选章控制器，CSS 和 Three.js 以显式参数共享状态。最后拆 Three.js 几何、材质、挑选与资源释放。每步只迁移一个有覆盖的边界，串行处理共享的 L45、L63–90、L118、L185。
4. **资产逐项迁移。** 先做素材清单，记录批准版本、hash、格式、尺寸、引用位置及 WebGL/CSS 使用者。按字节原样提取到仓库相对路径，验证 Pages 子路径、缓存与纹理加载失败路径；对封面、织物和透明贴纸逐项比图。以后再单独评估图像压缩或复用，避免和视觉改动混在同一 PR。
5. **产品状态单独设计。** 计时器先定义可注入时源、结束时间、手动/自动停靠的优先级及一次性完成事件，覆盖后台恢复和重复触发。存档另定义正式键、schema 版本、默认值、损坏/不可用时的行为以及迁移规则，保留旧版键。天气、音乐和收集功能使用显式状态接口逐步接入。

本次提交是审计及开发档案。JOURNAL-001 和后续迁移均待独立任务执行。审计 PR 若不采纳，关闭即可；若已合并，则 revert 审计提交（若 squash 合并则 revert 对应 squash 提交）。后续每项功能或模块迁移应可独立 revert，随后用同一基线清单确认正式入口和 Pages 内容。
