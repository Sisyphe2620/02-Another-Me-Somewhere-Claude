# AI 开发协作规则
## 开工前
- 先读本文件、DEV_PROGRESS.md、TODO.md、CHANGELOG.md，并按任务读取 GAME_DESIGN.md 和 ART_GUIDE.md。以最新源码和用户明确要求为准。
- 仓库 Sisyphe2620/02-Another-Me-Somewhere-Claude，main 分支；当前唯一开发目标 sticker-lab-02.html。预览：https://sisyphe2620.github.io/02-Another-Me-Somewhere-Claude/sticker-lab-02.html
- 仓库另有旧版游戏和独立模型原型，不得误改旧入口或覆盖无关文件。保留用户已确认的视觉与交互。
## 每个版本必须同步归档
1. 确认入口、最新版本、修改范围与待办。
2. 实现并检查代码、交互、视觉与回归；未实际验证的项目明确标注。
3. 同步更新游戏版本标识、DEV_PROGRESS.md（版本、状态、测试、下一步）、CHANGELOG.md（本版记录）、TODO.md（待办与完成情况）；设计或美术变化时更新 GAME_DESIGN.md / ART_GUIDE.md，规则变化时更新本文件。
4. 优先代码与文档同一提交；工具限制时可分开提交，但须在同一轮完成并核验。纯文档变更不升级游戏版本。
5. 汇报实际提交、正确预览入口、未验证事项及下一步。源码提交不代表 Pages 已部署。不得虚报完成。
## 文件结构（V2.9.3 起）
- `sticker-lab-02.html`：页面骨架（DOM 与内联 SVG），按顺序加载下面的文件。
- `css/game.css`：全部样式。图片路径相对本文件写作 `../assets/...`。
- `js/assets.js`：图片路径表；`js/journal.js`：CSS 手账、章节与翻页；`js/train.js`：列车运动；`js/controls.js`：视角拖动与缩放；`js/journal-3d.js`（module）：Three.js 手账。
- 经典脚本共享全局 `const/let`，顺序不可调换；module 最后执行并读取这些全局。
- `assets/`：图片素材，新增素材放这里，不再内嵌 base64。`assets/train` 车厢外壳与轮子（尺寸和挂钩数据见 train.json），`assets/furniture/<车厢>` 家具，`assets/pets` 宠物动作，`assets/ui` 书柜、书脊、游戏机界面，`assets/walls` 可替换背景墙（平视、铺满，代码按后墙矩形裁切）。
- `js/train-data.js`：车厢顺序、开口、轮子、默认家具与宠物摆放；`js/train.js` 读取它搭建列车；`js/car-view.js`：点击车厢后的内部视图；`css/train.css`：列车与内部视图样式。`trainLayout`（train-data.js）管理家具摆放，存储键 `ams-layout-v1`；`FURNITURE_CATALOG` 是全部家具目录。
- `js/pomodoro.js` + `css/pomodoro.css`：辉光管番茄钟与今日小事（弹窗、平板车实时数字、桌面两张卡片、列车停站联动），本机存储键 `ams-pomo-v1`（时长按秒 focusSec/restSec）、`ams-today-v1`（含当日贴纸 stickers）、`ams-pomo-log-v1`。V2.12.0 起为"专注台"大面板（左辉光管、右上小事卡片、右下专注记录）。
- `js/library.js` + `css/library.css`：娱乐室书柜和游戏机，存储键 `ams-library-v1`，PDF 存 IndexedDB `ams-files`。
- `js/fishing.js` + `css/fishing.css`：休息时钓鱼、鱼缸车厢、全屏看鱼，存储键 `ams-fish-v1`，鱼图在 `assets/fish/`。V2.59.9 起休息时的鱼竿打开旅行箱钓鱼场（`window.openFishCase`），钓鱼场通过 `amsFish.pick()/add()` 选鱼、入缸；旧站台钓鱼面板只作备用。
- `js/cafe.js` + `css/cafe.css`：咖啡车厢经营（菜单、整点结账、熟客、拉花），存储键 `ams-cafe-v1`，图在 `assets/cafe/`；`window.cafe.onFocusDone` 由 pomodoro.js 在专注结束时调用。
- `js/workshop.js`：站台小摊、温室车厢、实验室车厢，数据存在 `ams-cafe-v1`（inv/cars/plots/stall），食材与配方表在 cafe.js（`INGREDIENTS`、`LAB`）。
- `js/cups.js`：奇异咖啡杯收藏（`window.cupCollect`、`window.cupPerk`），数据在 `ams-cafe-v1`（cups/cup/focusCount）；咖啡杯展示墙 id `cup-display` 由 `window.cupWall` 用代码画隔板和杯子。
- `js/sfx.js`（在 train-data.js 之前加载）：合成音效 `window.sfx`、车轮声、音乐/音效两个开关（V2.59.70 起存 `ams-snd-v2` {mus,fx}，`sfx.musicOn()`/`sfx.fxOn()`；旧的 `ams-sfx-v1` 自动换算）；新玩法要出声就调 `window.sfx?.xxx()`。`js/bgm.js`：车厢背景音乐，按当前打开的面板自动切换（`window.carViewKey` 由 car-view.js 设置），预设在 `P` 表里。
- `js/me.js`：列车生活层——主角在可进入的车厢间走动（活动表 `ACTS`、选择逻辑 `choose()`），咖啡车厢乘客胸像坐在椅子上；主角正式图放 `assets/me/<pose>.webp` 并登记到 `ART`。
- `js/farm.js` + `css/farm.css`：玻璃沙盘蚂蚁农场（底部像素横条，俯视 4×30 格，`window.farm`），存储键 `ams-farm-v1`，像素素材 `assets/farm/`（由 tools 切图，32 像素一格），光之瓶接光小游戏、巨型树在 farm.js，站台收豆在 workshop.js（`STATION_WANT`、`BEAN_PRICE`）；品种表 `VARIETY`、饮品对应 `DRINK_BEAN`；cafe.js 结账时调 `farm.useBean(order)`。打开时 `#stage` 加 `farm-open`，列车缩小上移。
- `js/farm-hires.js`（farm.js 之前加载，V2.56.0）：农场/地下高清素材表 `FARM_HIRES` 和 `farmImg(n)`；高清图（4 倍像素）的 naturalWidth/Height 报成实际一半，农场画布 R=4、地下画布 S=4。重切素材用 `tools/hires_run.py` 包着原切图脚本跑。
- `js/colony.js`：精灵之家地下面板（`window.colony`），房间存在 `ams-farm-v1` 的 `col.rooms`（键 'c,r'），房间类型与加成在 farm.js 的 `ROOMS`、`colBonus()`，等级表 `HOME`。
- `js/goals.js` + `css/goals.css`：旅程目标卡（新手旅程、今日小目标、里程碑），存储键 `ams-goals-v1`；进度靠轮询各玩法存档算出，不改其他玩法代码。数值模拟脚本思路见 CHANGELOG V2.36.0（farm.js 暴露 `farm._dev` 供快进）。
- `js/dock.js` + `css/dock.css`（goals.js 之后加载）：右侧抽屉标签，把 `.work`、`.goals`、`.side` 三张卡片移进窗口右边的抽屉（舞台外、fixed，按舞台比例缩放）；还有手账抽屉（`#stage.book-away` 时手账隐藏，`window.journalShow`）、设置抽屉（语言、声音按钮）、点火车头暂停（隐藏的 #pause 仍由 train.js 管）。
- `js/desktop.js`（dock.js 之后）：望远镜换壁纸 `window.openWallpapers`、壁纸表 `WALLPAPERS`（存 ams-wallpaper-v1）；桌面版透明模式桥接 `window.amsDesktop`（desktop/preload.js 提供）。
- `js/economy.js`（help.js 之后，V2.59.54）：金币和豆子出口——深烘批次、明信片与家书、车站修缮、背景墙/列车涂装购买，存储键 `ams-eco-v1`，`window.amsEco`；其他玩法只通过钩子调用（cafe 结账 onSettle、小摊 stallExtra/capBonus/stallBonus、setupStation 的 stationImg）。
- `js/origin.js` + `css/origin.css`（economy.js 之后，V2.59.57）：原点站结局与新的旅程（二周目），状态在 `ams-eco-v1`（originDone/ending/cycle），`window.originStation.play()` 重看。
- `js/habits.js`（origin.js 之后，V2.59.61）：手账「习惯」章节的小习惯花园，存储键 `ams-habit-v1`，`window.habits`；盆栽图 `assets/habits/<植物>-0~4.webp`。
- `js/album.js`（habits.js 之后，V2.59.65）：手账「相册」章节的旅途相册，大站停稳自动拍拍立得，存储键 `ams-album-v1`，`window.album`。
- `js/rhythm.js`（album.js 之后，V2.59.66）：今日特色站 `window.amsFeature`（today/isToday）、夜里静音 `window.amsQuiet`（包了 window.sfx 的方法，body.ams-quiet 隐藏提示条）。
- `js/help.js`（desktop.js 之后，V2.57.0）：游戏说明 `H` 表与 `window.gameHelp`、面板右上角"？"、设置抽屉总说明；纸鹤指路读 goals.js 写的 `window.tutStep`（存 ams-guide-v1）。新玩法要在 `H`/`ORDER` 里补一节说明。
- `fishing-case.html` + `fishcase/`（V2.58.0）：旅行箱钓鱼场，ES module + three.js，用 `vendor/papercraft`（MIT，不要改动）的立体书工具；从 help.js 的 `openFishCase` 以 iframe 打开，关闭靠 postMessage 'fishcase-close'。素材在 `assets/fishcase/`（`tools/cut_fishcase.py` 从原图切），地面贴图里池塘的位置对应 scene.js 的 `POND`。
- 字体（V2.59.71）：英文数字用打字机字 "AMS Type"（assets/fonts/SpecialElite-latin.woff，unicode-range 只含拉丁），中文照旧。新写的 CSS font / canvas font 都把 "AMS Type" 放在最前面。
- `js/i18n.js`（在 sfx.js 之前加载）：多语言，全局 `LANGS`、`LANG`、`I18N`、`t(key,vars)`，右下角语言按钮，存储键 `ams-lang-v1`。新文字写成 `I18N.zh` / `I18N.en` 的条目再用 `t()` 取，不要再直接写死中文。目前已抽出：开场故事、旅程目标卡；其余界面待抽。
- `js/story.js` + `css/story.css`：开场故事（鹤婆婆、车票写名、纸片分身、旅人衣柜六个形象、三件礼物），存储键 `ams-story-v1`（name/form/done），`window.story.replay()` 重看；形象正式图放 `assets/me/<形象>/<动作>.webp` 后把形象名加进 `FORM_ART`，me.js 自动换图。
- `js/stall.js` + `css/stall.css`：手账「咖啡」章节的站外小摊（场景贴纸推进 journal.js 的 `assets`，带 `stall:true`；`rise` 被包了一层控制前后排立起；journal-3d.js 的 `api.retex` 换图、`api.pose` 每次同步小摊贴纸位置）。存储键 `ams-stall-v1`；`window.stall.holding()` 让 pomodoro.js 整点停站时多等；正式图放 `assets/stall/`。
- `js/cars.js`（rhythm.js 之后，V2.59.69）：车厢商店 `window.carShop`、收养猫狗 `window.petAdopt`。拥有的车厢 `OWNED_CARS`（train-data.js，存 ams-cars-v1，开局只有 locomotive/cafe/flatbed）；功能按车厢解锁：邮政车厢→明信片家书，鱼缸→不用水桶，起居室→收养，观景车厢→发现壁纸，温室→农场入口搬过去（之前在咖啡车厢）。`js/guide2.js`（stall.js 之后）：第一次玩的鹤婆婆对话气泡，存 ams-guide2-v1。
- 测试模式（V2.59.67）：设置抽屉开关，`journey.setTest(on)`/`journey.testing()`，旅途时间 20 倍速；按"天"算的玩法一律用 `amsDay(ts)`（测试模式下一圈 12 站算一天），不要再直接用本地日历。
- 旅途时间（V2.55.0）：`journey` / `journeyNow()` 在 train-data.js，到站、咖啡结账、小摊都按它算，不要再直接用 `new Date().getHours()` 判断车站。车厢顺序 `TRAIN_ORDER` 可能被玩家改过（ams-train-order-v1），全部车厢在 `TRAIN_ALL`；任何车厢都可能不存在（火车头除外），找车厢要判空。
- 列车对象是全局常量 `trainMotion`（不在 window 上），其他脚本直接写 `trainMotion`，不要写 `window.trainMotion`。
- 车站：整点大站 `HOUR_STATIONS` + `assets/stations/station-NN.webp`，招牌位置登记在 `STATION_SIGNS`（train-data.js，百分比 [左,上,宽,高]）；番茄钟小站 `SMALL_STATIONS` 用 `assets/train/station.webp`。
- 旧入口 `index.html`、`book-v06/07.js`、`wallpaper-v106.js` 与两个实验页保持原样。

## 回归检查
- 四条底部书签（V2.59.60 去掉设置章、V2.59.65 去掉心情章）、开合、翻页、旋转后点击；书签、书页与书内贴纸不穿模。
- 指南针随封面翻转，封底布纹正常，封面及封底薄侧边沿圆角连续。
- 手账阴影不得投到桌面壁纸上，保留书内自阴影与立体层次。
- 列车渐进减速、启动、白边蒸汽、轮子和视差相位连续。
- 旧版入口、不同屏幕、触控、键盘、降低动态效果兼容。
本规则要求每次开发会话主动执行，不是已配置的后台任务或 CI。

## ChatGPT / Codex 任务交接
- 从 tasks/README.md 及任务指定的 docs/modules/README.md 入口读取范围。先检查最新 main 与任务分支的差异；实际源码优先于历史档案。
- 设计未确认时不得擅自决定美术或重写玩法。技术验证、Bug 修复和性能调查可直接执行；发现跨模块依赖须记录。
- 每个任务在独立分支开发，原则上一个 PR 对应一个任务。仅总控可依据用户明确授权合并 main；不改动旧实验入口，不使用强制推送。模块执行者遇到共享文件冲突应报告总控；总控可协调普通冲突。
- 开发完成在 PR 中列出修改文件、实际测试及结果、未验证事项、预览方式和回退方案；视觉任务尽量附真实截图。任务验收与代码完成是两个不同状态。
- 任务状态以 GitHub PR/验收结果为准；维护 tasks/README.md 和模块档案，纯文档变更不增加游戏版本。未实际执行的测试不得标为通过。

## 长期总控授权（2026-11-30，用户已明确同意）
- ChatGPT 总控中心负责项目管理、任务分配、PR 审核、普通冲突与重复开发协调、档案更新和发布状态核对；各模块窗口负责设计、美术、需求和验收协作；Codex 负责已移交任务的实际代码与测试。GitHub 为统一事实来源。
- 可无需逐次确认读取仓库、建立任务/独立分支、更新档案、审核 PR、处理普通冲突、关闭重复 PR（保留有价值成果及历史）、合并经过总控验收的小型 Bug 修复。总控须检查变更范围、测试证据、风险及最新 main，并报告真实结果。
- 重大功能更新、改变已确认美术/设计、重大重构、删除重要代码或素材、正式商业发布，均须用户明确确认；重大风险或不可解决冲突须停止并汇报。此授权不允许 Codex 或模块窗口自行合并。
- 单任务单执行者：移交 Codex 后，其他聊天窗口不得并行修改同一任务源码。执行前检查任务索引及开放 PR，认领任务，记录执行者、分支、依赖和状态；涉及共享文件的任务串行合并或由总控协调，禁止覆盖别人的档案。未经总控安排不重复开工。
- 代码通过、PR 合并、Pages 部署、用户视觉/设备验收分别记录；不得混同。不因完成小型修复而声称未验证项通过。长期规则以本文件为准，历史任务中要求确认的文字仍约束模块执行者；总控按授权执行。
