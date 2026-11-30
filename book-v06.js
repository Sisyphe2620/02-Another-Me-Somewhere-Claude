
(()=> {
'use strict';
const el=id=>document.getElementById(id);
const frame=el('frame'),game=el('game');
if(!frame||!game||!el('timer')||!el('todos')||el('amsBook'))return;
const style=document.createElement('style');style.textContent="\n#game .journal-panel{display:none!important}#game .toolbar{left:24px;right:24px}#game #train{left:220px;right:220px}\n#amsBook{position:absolute;z-index:8;left:0;top:0;width:1280px;height:406px;display:grid;place-items:center;pointer-events:none;isolation:isolate;font-family:Georgia,\"Microsoft YaHei\",sans-serif;color:#423b2a}\n#amsBook[hidden]{display:none}\n#amsBook .book-room{position:absolute;inset:0;background:linear-gradient(110deg,#172f2be8,#31483ed9 50%,#193229eb);border-bottom:1px solid #a58c5b80;box-shadow:0 10px 30px #152b2b40;pointer-events:auto}\n#amsBook .masthead{position:absolute;left:42px;top:24px;color:#f1dfb5;z-index:2;pointer-events:none}\n#amsBook .masthead b{font-size:21px;letter-spacing:-.4px;display:block}#amsBook .masthead small{font:9px Georgia,serif;letter-spacing:3px;color:#c6b486;display:block;margin-top:4px}\n#amsBook button{font-family:inherit;cursor:pointer}\n#amsBook .book-close{position:absolute;right:38px;top:22px;border:1px solid #cbb67b77;background:#233e35;color:#f1deb1;border-radius:2px;box-shadow:none;font-size:13px;padding:8px 14px;pointer-events:auto;z-index:10}\n#amsBook .book-close:hover{background:#3c5747}\n#amsBook .book-desk{width:900px;height:331px;position:absolute;left:190px;top:47px;perspective:1300px;pointer-events:auto;filter:drop-shadow(0 14px 10px #101b1a80)}\n#amsBook .book-cover{position:absolute;inset:8px -12px -12px;background:#49392a;border:2px solid #b39965;border-radius:7px 7px 12px 12px;box-shadow:0 5px #261e18,inset 0 0 0 4px #344b3c,inset 0 0 0 6px #a18c5e;transform:rotateX(7deg)}\n#amsBook .book-cover:after{content:'';position:absolute;left:48%;top:96%;width:22px;height:37px;background:#a64c35;clip-path:polygon(0 0,100% 0,100% 100%,50% 78%,0 100%);transform:rotate(-8deg)}\n#amsBook .page-block{position:absolute;inset:5px -4px -4px;background:repeating-linear-gradient(0deg,#a38c60 0 1px,#dfcda4 1px 3px);border:1px solid #9b8058;border-radius:9px 9px 5px 5px;box-shadow:0 5px 0 #a58c65}\n#amsBook .spread{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;border-radius:6px 6px 4px 4px;transform:rotateX(4deg);transform-style:preserve-3d}\n#amsBook .spread[hidden]{display:none}\n#amsBook .leaf{position:relative;overflow:visible;background-color:#f3e4bc;background-image:radial-gradient(ellipse at 16% 10%,#fff9dc80,transparent 50%),repeating-linear-gradient(101deg,#6e533609 0 1px,transparent 1px 5px);border:1px solid #bda679;border-radius:7px 3px 5px 6px;box-shadow:inset 0 -8px 12px #c6a87545}\n#amsBook .leaf:before{content:'';position:absolute;inset:9px;border:1px solid #ad986b66;pointer-events:none}\n#amsBook .leaf:first-child{background-image:linear-gradient(90deg,transparent 85%,#8b704242),radial-gradient(ellipse at 15% 10%,#fff8d6,transparent 70%),repeating-linear-gradient(101deg,#6e533609 0 1px,transparent 1px 5px)}\n#amsBook .leaf:last-child{background-image:linear-gradient(90deg,#8b704235,transparent 13%),radial-gradient(ellipse at 95% 10%,#fff8d6,transparent 70%),repeating-linear-gradient(101deg,#6e533609 0 1px,transparent 1px 5px)}\n#amsBook .gutter{position:absolute;top:2px;bottom:-1px;left:calc(50% - 3px);width:6px;background:linear-gradient(90deg,#6f583f55,#fff1be88,#57452e66);z-index:4;pointer-events:none}\n#amsBook .chapter{position:absolute;left:25px;top:19px;right:23px;line-height:1.15}\n#amsBook .chapter small{font:700 10px Georgia,serif;letter-spacing:2.5px;color:#92734a}\n#amsBook .chapter h2{font-size:29px;letter-spacing:3px;margin:5px 0 0;color:#354d3c;font-weight:700}\n#amsBook .chapter p{font-size:11px;color:#7b684c;margin:5px 0 0;letter-spacing:.4px}\n#amsBook .folio{position:absolute;bottom:11px;left:22px;right:22px;display:flex;justify-content:space-between;color:#9a8058;font:10px Georgia,serif;letter-spacing:1.2px;pointer-events:none}\n#amsBook .object{position:absolute;display:block;border:0;background:none;box-shadow:none;padding:0;transform-origin:center 90%;color:#385343;text-align:center;transition:transform .22s cubic-bezier(.2,.7,.25,1),filter .22s;outline-offset:4px}\n#amsBook .object:hover,#amsBook .object:focus-visible{transform:translateY(-7px) rotate(-1deg);filter:drop-shadow(0 5px 3px #6e523747)}\n#amsBook .object:active{transform:translateY(-2px)}\n#amsBook .object svg{display:block;width:100%;height:100%;overflow:visible}\n#amsBook .object .label{position:absolute;bottom:0;left:0;right:0;text-align:center;font-weight:bold;font-size:15px;color:#36513e;text-shadow:0 1px #fff0bd}\n#amsBook .object .sub{position:absolute;bottom:-15px;left:0;right:0;font-size:10px;color:#927653;letter-spacing:1px}\n#amsBook .timepiece{position:absolute;width:324px;height:218px;top:100px;left:54px;filter:drop-shadow(2px 6px 2px #79643b35)}\n#amsBook .timepiece>svg{width:100%;height:100%;display:block}\n#amsBook .clockDigits{position:absolute;left:90px;top:90px;width:142px;text-align:center;color:#ffdb92;font:700 43px/1.1 \"Courier New\",monospace;letter-spacing:1px;text-shadow:0 0 8px #d4994a77}\n#amsBook .clockDigits #timer{font:inherit;color:inherit}\n#amsBook .book-controls{position:absolute;left:102px;top:153px;display:flex;gap:9px}\n#amsBook .book-controls button{border:1px solid #5f4229;border-radius:3px;background:linear-gradient(#f5d290,#bc8b4c);box-shadow:0 3px #6c4a2c;color:#4d3a28;font-weight:bold;font-size:12px;min-width:64px;padding:5px 10px}\n#amsBook .book-controls button:active{transform:translateY(2px);box-shadow:0 1px #6c4a2c}\n#amsBook .clock-led-new{position:absolute;left:164px;top:77px;width:7px;height:7px;background:#735e43;border:1px solid #4a382b;border-radius:50%}\n#amsBook .clock-led-new.on{background:#f7c35d;box-shadow:0 0 8px #f6d27a}\n#amsBook .dailyNotebook{width:285px;height:207px;left:75px;top:75px;transform:rotate(-3deg)}\n#amsBook .dailyNotebook:hover{transform:translateY(-7px) rotate(-3deg)}\n#amsBook .daily-note{position:absolute;top:23px;left:32px;font-size:11px;color:#8a7050}\n#amsBook .task-summary{position:absolute;left:91px;top:131px;width:115px;text-align:left;color:#5d5a41;font-size:12px;line-height:1.5;pointer-events:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#amsBook .todo-sheet{position:absolute;inset:54px 26px 25px;background:#fff5d9;border:1px solid #ab8c60;box-shadow:3px 5px #c6ae7c,6px 8px 10px #705b3a44;padding:14px 16px;z-index:5;transform:rotate(-.4deg)}\n#amsBook .todo-sheet[hidden]{display:none}#amsBook .todo-sheet h3{font-size:17px;color:#3b5542;margin:0 0 6px}\n#amsBook .todo-sheet .todo{height:135px;overflow:auto;background:repeating-linear-gradient(0deg,transparent 0 21px,#a9906333 21px 22px);font-size:13px}\n#amsBook .todo-sheet .todo label{line-height:22px}#amsBook .todo-sheet .add{margin-top:5px}\n#amsBook .todo-sheet .add input{font-size:13px}#amsBook .todo-sheet .sheet-close{position:absolute;right:12px;top:9px;padding:2px 7px;box-shadow:none}\n#amsBook .cafe-object{left:24px;top:98px;width:199px;height:179px}\n#amsBook .map-object{left:239px;top:98px;width:186px;height:179px}\n#amsBook .journey-meta{position:absolute;left:26px;top:25px;right:25px;color:#40533e;display:flex;justify-content:space-between;align-items:center;font-size:12px;gap:8px}\n#amsBook .journey-meta #place{font-size:15px;display:block}#amsBook .journey-meta #next{font-size:10px;color:#8c704b;margin:4px 0}\n#amsBook .journey-meta .progress{width:150px;height:4px;background:#d2b98c;border-radius:0}#amsBook .journey-meta .progress i{background:#55704e}\n#amsBook .pocket{background:#e0c38c;padding:7px 10px;border:1px dashed #96794e;transform:rotate(2deg);color:#5b4b32;box-shadow:1px 2px #c2a36c;white-space:nowrap}\n#amsBook .post-object{left:43px;top:83px;width:143px;height:130px}\n#amsBook .letter-paper{position:absolute;top:63px;left:195px;width:224px;min-height:178px;padding:25px 15px 19px;background:linear-gradient(130deg,#fff1bd,#eed39a);color:#65533b;box-shadow:2px 4px #c4a66f,6px 8px 7px #6c53284d;transform:rotate(4deg);border:1px solid #c1a477;font-size:13px;line-height:1.6}\n#amsBook .letter-paper:before{content:'';position:absolute;top:-6px;left:80px;width:57px;height:15px;background:#b3945f99;transform:rotate(-9deg);clip-path:polygon(0 0,100% 0,96% 100%,3% 100%)}\n#amsBook .letter-paper .post{background:none;border:0;padding:0;overflow:visible;font-size:13px;line-height:1.65}\n#amsBook .letter-paper .signature{font-size:10px;text-align:right;font-style:italic;margin-top:7px;color:#8f674a}\n#amsBook .letter-paper .letter-title{font-size:10px;color:#9c774f;letter-spacing:2px;margin-bottom:5px}\n#amsBook .page-turn{position:absolute;top:0;bottom:0;left:50%;width:50%;z-index:9;transform-origin:left center;transform-style:preserve-3d;pointer-events:none;visibility:hidden}\n#amsBook .page-turn.go{visibility:visible;animation:amsFlip .9s cubic-bezier(.45,.03,.35,1) both}\n#amsBook .page-turn.back{left:0;transform-origin:right center}\n#amsBook .page-turn.back.go{animation-name:amsFlipBack}\n#amsBook .turn-side{position:absolute;inset:0;backface-visibility:hidden;background:linear-gradient(90deg,#a98c5d66,transparent 16%,#fff6d590 72%,#b1946570),#eddbac;border:1px solid #aa8d60;border-radius:4px;box-shadow:0 2px 12px #7f634533}\n#amsBook .turn-side.reverse{transform:rotateY(180deg);background:linear-gradient(90deg,#b1946560,transparent 25%,#fff1c5 85%,#93724755),#eddbac}\n#amsBook .turn-side:after{content:'';position:absolute;inset:11px;border:1px solid #ac91666b}\n@keyframes amsFlip{0%{transform:rotateY(0deg)}48%{transform:rotateY(-88deg) translateZ(15px)}100%{transform:rotateY(-180deg)}}\n@keyframes amsFlipBack{0%{transform:rotateY(0deg)}48%{transform:rotateY(88deg) translateZ(15px)}100%{transform:rotateY(180deg)}}\n#amsBook .nav-book{position:absolute;left:108px;right:108px;bottom:19px;display:flex;justify-content:space-between;align-items:center;pointer-events:none}\n#amsBook .nav-book button{pointer-events:auto;background:#e7d29c;border:1px solid #94784d;color:#3d5441;width:52px;height:43px;border-radius:2px;box-shadow:0 3px #94784d;font-size:22px}\n#amsBook .nav-book button:disabled{opacity:.35}#amsBook .chapter-tabs{position:absolute;right:43px;top:94px;display:grid;gap:8px;pointer-events:auto}\n#amsBook .chapter-tabs button{width:86px;padding:10px 5px;font-size:11px;background:#385447;border:1px solid #a68e5d;color:#ddc89a;box-shadow:0 2px #1c332b;border-radius:2px}\n#amsBook .chapter-tabs button[aria-current=true]{background:#d6b575;color:#3b4434}\n#amsBook .book-hint{position:absolute;bottom:9px;left:0;right:0;text-align:center;color:#d1bd90;font:10px Georgia,\"Microsoft YaHei\",serif;letter-spacing:1.4px;pointer-events:none}\n#amsBook .book-hint span{font-weight:bold;color:#f6e4b7}\n#amsBookLaunch{background:#385445!important;color:#fff0c7!important;border-color:#c6ab76!important;padding:5px 12px!important;font-weight:bold}\n@media(prefers-reduced-motion:reduce){#amsBook .page-turn.go{animation-duration:.01s}#amsBook .object{transition:none}}\n";document.head.append(style);style.textContent+="#amsBook .turn-side>.leaf{position:absolute;inset:0;overflow:hidden}#amsBook .turn-side>.leaf .object{filter:none}#amsBook .turn-side>.leaf button{opacity:1;cursor:default}#amsBook .turn-side>.leaf .todo-sheet{display:none}#amsBook .turn-side>.leaf:before{border-color:#ad986b55}#amsBook .turn-side:after{pointer-events:none}#amsBook .spread.pop-in .object,#amsBook .spread.pop-in .timepiece,#amsBook .spread.pop-in .letter-paper{animation:amsPaperRise .5s cubic-bezier(.19,.8,.32,1) both;transform-origin:50% 90%}#amsBook .spread.pop-in .map-object,#amsBook .spread.pop-in .letter-paper{animation-delay:.06s}@keyframes amsPaperRise{0%{transform:perspective(450px) rotateX(-70deg) scaleY(.5);opacity:.35}100%{opacity:1}}@media(prefers-reduced-motion:reduce){#amsBook .spread.pop-in .object,#amsBook .spread.pop-in .timepiece,#amsBook .spread.pop-in .letter-paper{animation:none}}";
const book=document.createElement('section');book.id='amsBook';book.setAttribute('aria-label','两种生活的立体旅行手账');book.innerHTML="<div class=\"book-room\"></div><header class=\"masthead\"><b>Another Me Somewhere</b><small>THE TWO LIVES JOURNAL</small></header><button type=\"button\" class=\"book-close\" id=\"amsCloseBook\">合上书 · 回到桌面</button><div class=\"book-desk\"><div class=\"book-cover\"></div><div class=\"page-block\"></div>\n<div class=\"spread\" id=\"amsDaily\"><div class=\"leaf\"><div class=\"chapter\"><small>CHAPTER 01 / THE HERE</small><h2>现实中的我</h2><p>留一点时间，给今天的自己。</p></div><div class=\"timepiece\"><svg viewBox=\"0 0 324 218\" aria-hidden=\"true\"><defs><linearGradient id=\"amsBrass\" x2=\".8\" y2=\"1\"><stop stop-color=\"#f9d996\"/><stop offset=\".42\" stop-color=\"#c79a55\"/><stop offset=\"1\" stop-color=\"#775338\"/></linearGradient><linearGradient id=\"amsRed\" x2=\".9\" y2=\"1\"><stop stop-color=\"#b86c50\"/><stop offset=\"1\" stop-color=\"#713e30\"/></linearGradient><linearGradient id=\"amsGlass\" x2=\"0\" y2=\"1\"><stop stop-color=\"#293e32\"/><stop offset=\"1\" stop-color=\"#111f1e\"/></linearGradient></defs><ellipse cx=\"164\" cy=\"204\" rx=\"133\" ry=\"10\" fill=\"#715c3b\" opacity=\".18\"/><path d=\"M42 92L64 78V42Q164 12 259 42L282 61V181L260 197H42Z\" fill=\"#503d2d\"/><path d=\"M42 76L63 54H260L282 65V181L260 197H42Z\" fill=\"url(#amsRed)\" stroke=\"#67432e\" stroke-width=\"3\"/><path d=\"M260 54L282 65V181L260 197Z\" fill=\"#673c2d\"/><rect x=\"42\" y=\"54\" width=\"218\" height=\"142\" rx=\"11\" fill=\"url(#amsRed)\" stroke=\"#67432e\" stroke-width=\"3\"/><rect x=\"52\" y=\"64\" width=\"198\" height=\"121\" rx=\"7\" fill=\"#a35d42\" stroke=\"#e0a36b\" stroke-width=\"2\"/><path d=\"M75 192v10h36v-10m84 0v10h36v-10\" fill=\"#5a4731\" stroke=\"#4e3927\" stroke-width=\"2\"/><path d=\"M123 53V38q0-14 14-14h50q14 0 14 14v15h-10V39q0-5-5-5h-48q-5 0-5 5v14z\" fill=\"url(#amsBrass)\" stroke=\"#77563b\" stroke-width=\"2\"/><path d=\"M77 86H239V145H77Z\" fill=\"url(#amsBrass)\" stroke=\"#6b4a2e\" stroke-width=\"2\"/><rect x=\"86\" y=\"89\" width=\"150\" height=\"54\" rx=\"5\" fill=\"url(#amsGlass)\" stroke=\"#edc77e\" stroke-width=\"2\"/><path d=\"M91 94H231\" stroke=\"#78917b\" opacity=\".4\"/><g fill=\"#e6bb78\" stroke=\"#795338\"><circle cx=\"62\" cy=\"75\" r=\"4\"/><circle cx=\"240\" cy=\"75\" r=\"4\"/><circle cx=\"62\" cy=\"174\" r=\"4\"/><circle cx=\"240\" cy=\"174\" r=\"4\"/></g><g stroke=\"#f6d190\" stroke-width=\"1.4\"><path d=\"M64 102v30m6-30v30m-6 7v8m6-8v8\"/></g><text x=\"151\" y=\"77\" text-anchor=\"middle\" font-family=\"Georgia\" font-size=\"9\" fill=\"#f0cc8c\" letter-spacing=\"2\">RAILWAY TIME</text><g transform=\"translate(244 14) rotate(9)\"><path d=\"M-15 21Q-37 4-21-10Q-4-25 7-13Q23-24 35-8Q49 13 28 29Q6 44-15 21Z\" fill=\"#b94e37\" stroke=\"#803e2e\" stroke-width=\"2\"/><path d=\"M7-13l-9-13 10 6 9-7-3 13 14 4-16 4-9 10-3-13-12-1Z\" fill=\"#536e3d\"/><path d=\"M-15-6q-10 6-6 15\" stroke=\"#f4ab70\" stroke-width=\"4\" stroke-linecap=\"round\" fill=\"none\"/></g><g transform=\"translate(13 125) rotate(-9)\"><circle cx=\"19\" cy=\"19\" r=\"17\" fill=\"url(#amsBrass)\" stroke=\"#7b5a37\" stroke-width=\"2\"/><circle cx=\"19\" cy=\"19\" r=\"12\" fill=\"#efe0b6\" stroke=\"#987b4f\"/><path d=\"M19 10v10l7 3\" stroke=\"#655039\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/></g></svg><div class=\"clock-led-new\"></div><div class=\"clockDigits\" id=\"amsTimerSlot\"></div><div class=\"book-controls\" id=\"amsClockControls\"><button type=\"button\" onclick=\"timerReset()\">重置</button></div></div><div class=\"folio\"><span>01 · FOCUS</span><span>专注时刻</span></div></div><div class=\"leaf\"><div class=\"daily-note\">TODAY'S LITTLE THINGS　<span id=\"amsDateSlot\"></span></div><button type=\"button\" class=\"object dailyNotebook\" id=\"amsTaskOpen\"><svg viewBox=\"0 0 285 207\" aria-hidden=\"true\"><ellipse cx=\"140\" cy=\"177\" rx=\"120\" ry=\"13\" fill=\"#775b39\" opacity=\".2\"/><path d=\"M25 32L218 20L256 42L249 168L65 188L25 166Z\" fill=\"#775938\"/><path d=\"M32 27L217 15L252 35L245 164L64 181L32 161Z\" fill=\"#55705a\" stroke=\"#3d533e\" stroke-width=\"2\"/><path d=\"M45 33L141 27L154 41L236 28L239 155L153 172L139 160L48 174Z\" fill=\"#c8b17e\" stroke=\"#a78e60\"/><path d=\"M44 26Q94 13 142 31L142 157Q94 142 47 164Z\" fill=\"#fff0c9\" stroke=\"#ac9163\"/><path d=\"M142 31Q186 6 235 21L239 151Q187 141 142 157Z\" fill=\"#f4e0b3\" stroke=\"#ac9163\"/><path d=\"M142 31V157\" stroke=\"#947c53\" stroke-width=\"2\"/><path d=\"M54 43L132 41M54 54L132 52M56 69L132 66M56 84L132 81M57 99L132 95M58 114L132 110M58 129L132 124\" stroke=\"#b7a27c\" stroke-width=\"1\"/><g fill=\"none\" stroke=\"#6c7952\" stroke-width=\"1.6\"><rect x=\"64\" y=\"55\" width=\"8\" height=\"8\"/><rect x=\"64\" y=\"74\" width=\"8\" height=\"8\"/><rect x=\"64\" y=\"93\" width=\"8\" height=\"8\"/><path d=\"M64 57l4 4 8-10\"/></g><path d=\"M152 46L220 32M154 58L222 45M155 70L224 57\" stroke=\"#c1aa7c\" stroke-width=\"1\"/><path d=\"M157 83L224 72V133L159 145Z\" fill=\"#e6c993\" stroke=\"#b19665\"/><path d=\"M177 115L187 97L198 110L209 91L221 118L161 131Z\" fill=\"#71865e\"/><circle cx=\"177\" cy=\"95\" r=\"7\" fill=\"#d7a34e\"/><path d=\"M185 145L185 180L196 172L207 176L204 141Z\" fill=\"#ab583e\"/><g transform=\"translate(17 144) rotate(-54)\"><rect x=\"0\" y=\"0\" width=\"112\" height=\"9\" fill=\"#ba8545\" stroke=\"#785b38\"/><path d=\"M112 0l17 4.5-17 4.5Z\" fill=\"#efd6a4\"/><path d=\"M124 3l5 1.5-5 1.5Z\" fill=\"#493f31\"/><rect width=\"8\" height=\"9\" fill=\"#a85c4b\"/></g></svg><span class=\"label\">今日小事</span><span class=\"sub\">打开我的待办笔记</span></button><div id=\"amsTaskSummary\" class=\"task-summary\" hidden></div><div class=\"todo-sheet\" id=\"amsTodoSheet\" hidden><button type=\"button\" class=\"sheet-close\" id=\"amsTaskClose\">收起 ×</button><h3>今日小事</h3><div id=\"amsTodoSlot\"></div></div><div class=\"folio\"><span>02 · NOTES</span><span id=\"amsTaskCount\">0 / 0</span></div></div></div>\n<div class=\"spread\" id=\"amsAway\" hidden><div class=\"leaf\"><div class=\"chapter\"><small>CHAPTER 02 / THE ELSEWHERE</small><h2>远方的我</h2><p>在另一个地方，替你慢慢旅行。</p></div><button type=\"button\" class=\"object cafe-object\" id=\"amsCafe\"><svg viewBox=\"0 0 199 179\" aria-hidden=\"true\"><ellipse cx=\"99\" cy=\"144\" rx=\"85\" ry=\"12\" fill=\"#846943\" opacity=\".2\"/><path d=\"M20 119L118 99L181 119L82 150Z\" fill=\"#a68b59\"/><path d=\"M20 116L118 96L181 116L82 146Z\" fill=\"#d0af72\"/><path d=\"M42 59L130 43V119L42 137Z\" fill=\"#c89a63\" stroke=\"#795b38\"/><path d=\"M130 43L158 61V124L130 119Z\" fill=\"#9d744b\" stroke=\"#795b38\"/><path d=\"M34 64L47 31L125 17L160 49L130 56Z\" fill=\"#3e5d49\" stroke=\"#2e4939\" stroke-width=\"2\"/><path d=\"M47 31L125 17L130 56L34 74Z\" fill=\"#54745a\"/><path d=\"M125 17L160 49L130 56Z\" fill=\"#344a39\"/><path d=\"M48 77L119 64L128 85L43 103Z\" fill=\"#a44f38\" stroke=\"#805039\"/><path d=\"M56 75L65 73L58 100L48 102M80 70L89 68L86 94L75 96M105 65L114 64L118 87L107 90\" fill=\"#f0d29a\"/><path d=\"M54 103L87 96V124L54 131Z\" fill=\"#4e6c59\" stroke=\"#775536\" stroke-width=\"2\"/><path d=\"M93 95L118 90V122L93 128Z\" fill=\"#8a5037\" stroke=\"#674831\"/><path d=\"M66 101v28m-12-14 33-7\" stroke=\"#ddc08b\" stroke-width=\"2\"/><rect x=\"73\" y=\"52\" width=\"42\" height=\"13\" rx=\"1\" transform=\"rotate(-10 73 52)\" fill=\"#ebd39d\" stroke=\"#886c44\"/><text x=\"94\" y=\"59\" text-anchor=\"middle\" font-size=\"8\" fill=\"#4b5940\" transform=\"rotate(-10 94 59)\">CAFÉ</text><g transform=\"translate(135 107)\"><ellipse cx=\"21\" cy=\"28\" rx=\"29\" ry=\"8\" fill=\"#f3dfb3\" stroke=\"#b59765\"/><path d=\"M0 2H38V15Q35 26 19 26Q3 26 0 15Z\" fill=\"#f2e1bb\" stroke=\"#957648\"/><ellipse cx=\"19\" cy=\"2\" rx=\"19\" ry=\"6\" fill=\"#80523a\" stroke=\"#e5c794\" stroke-width=\"3\"/><path d=\"M38 5q20-3 13 12q-3 5-13 2\" fill=\"none\" stroke=\"#e2cda0\" stroke-width=\"5\"/><path d=\"M13-6q-6-7 1-14m8 14q-6-9 1-19\" fill=\"none\" stroke=\"#fff4d1\" stroke-width=\"2\" stroke-linecap=\"round\"/></g></svg><span class=\"label\">移动咖啡馆</span><span class=\"sub\">经营 · 研发 · 升级</span></button><button type=\"button\" class=\"object map-object\" id=\"amsMap\"><svg viewBox=\"0 0 186 179\" aria-hidden=\"true\"><ellipse cx=\"90\" cy=\"145\" rx=\"80\" ry=\"9\" fill=\"#82673f\" opacity=\".2\"/><path d=\"M14 49L63 32L110 43L170 24L173 132L112 149L65 138L18 153Z\" fill=\"#a78d5e\"/><path d=\"M14 41L63 24L110 35L170 16L173 124L112 141L65 130L18 145Z\" fill=\"#f7e6ba\" stroke=\"#b39a68\"/><path d=\"M63 24L65 130L110 141L110 35Z\" fill=\"#e5ce9e\"/><path d=\"M22 81L48 60L62 73L82 62L110 84L128 70L164 76V113L113 130L65 119L24 132Z\" fill=\"#a5ad78\"/><path d=\"M22 108Q55 76 86 94T165 44\" fill=\"none\" stroke=\"#7da5a0\" stroke-width=\"9\"/><path d=\"M32 115Q52 88 77 93T117 67T158 43\" fill=\"none\" stroke=\"#9d563e\" stroke-width=\"2\" stroke-dasharray=\"5 4\"/><g fill=\"#a65038\" stroke=\"#f8e5b4\" stroke-width=\"2\"><circle cx=\"32\" cy=\"115\" r=\"5\"/><circle cx=\"77\" cy=\"93\" r=\"5\"/><circle cx=\"117\" cy=\"67\" r=\"5\"/><circle cx=\"158\" cy=\"43\" r=\"5\"/></g><g transform=\"translate(62 65)\"><path d=\"M-13 7L6-18L27 8Z\" fill=\"#5d795e\" stroke=\"#4d6650\"/><path d=\"M0-10L6-18L13-9L8-11L5-7Z\" fill=\"#f6ebca\"/></g><g transform=\"translate(122 97)\"><circle cx=\"25\" cy=\"25\" r=\"24\" fill=\"#b58c4e\" stroke=\"#735b36\" stroke-width=\"2\"/><circle cx=\"25\" cy=\"25\" r=\"19\" fill=\"#f7e7b9\" stroke=\"#8e7347\"/><path d=\"M25 7L31 25L25 43L19 25Z\" fill=\"#af503b\"/><path d=\"M7 25L25 19L43 25L25 31Z\" fill=\"#63816d\"/><circle cx=\"25\" cy=\"25\" r=\"3\" fill=\"#795b35\"/></g></svg><span class=\"label\">旅行手账</span><span class=\"sub\">路线 · 足迹 · 收藏</span></button><div class=\"folio\"><span>03 · JOURNEY</span><span>继续旅行 →</span></div></div><div class=\"leaf\"><div class=\"journey-meta\"><div id=\"amsRouteSlot\"></div><div class=\"pocket\">金币 <span id=\"amsCoinSlot\"></span>　豆 <span id=\"amsBeanSlot\"></span>　Lv.<span id=\"amsLevelSlot\"></span></div></div><button type=\"button\" class=\"object post-object\" id=\"amsPostOpen\"><svg viewBox=\"0 0 143 130\" aria-hidden=\"true\"><ellipse cx=\"71\" cy=\"112\" rx=\"60\" ry=\"8\" fill=\"#82643d\" opacity=\".2\"/><g transform=\"translate(4 12) rotate(-9 62 47)\"><rect x=\"4\" y=\"7\" width=\"113\" height=\"76\" fill=\"#b39563\"/><rect x=\"0\" y=\"0\" width=\"113\" height=\"76\" fill=\"#fff0c8\" stroke=\"#ad8c59\"/><rect x=\"6\" y=\"6\" width=\"101\" height=\"64\" fill=\"#7eaaa5\"/><circle cx=\"79\" cy=\"22\" r=\"12\" fill=\"#ebba65\"/><path d=\"M6 47L34 15L61 47L80 31L107 53V70H6Z\" fill=\"#536f5b\"/><path d=\"M26 24L34 15L43 25L35 22L31 28Z\" fill=\"#f0dcb0\"/><path d=\"M6 58Q44 48 107 60V70H6Z\" fill=\"#9eb5a0\"/></g><g transform=\"translate(23 42) rotate(7 55 36)\"><rect x=\"0\" y=\"0\" width=\"110\" height=\"68\" fill=\"#f4e1b5\" stroke=\"#ad8e5b\"/><path d=\"M0 0L55 36L110 0M0 68L39 30M110 68L71 30\" stroke=\"#b99c69\" fill=\"none\"/><path d=\"M0 0L55 40L110 0Z\" fill=\"#edcf98\" stroke=\"#b99c69\"/><circle cx=\"55\" cy=\"37\" r=\"10\" fill=\"#ab533d\" stroke=\"#7c3e31\"/><path d=\"M51 37h8m-4-4v8\" stroke=\"#e4b779\"/></g></svg><span class=\"label\">明信片</span><span class=\"sub\">来自远方的问候</span></button><div class=\"letter-paper\"><div class=\"letter-title\">A NOTE FROM FAR AWAY</div><div id=\"amsPostSlot\"></div><div class=\"signature\">— 远方的你</div></div><div class=\"folio\"><span>04 · LETTERS</span><span>POST / AMS</span></div></div></div>\n<div class=\"gutter\"></div><div class=\"page-turn\" id=\"amsTurn\"><div class=\"turn-side\"></div><div class=\"turn-side reverse\"></div></div></div><div class=\"chapter-tabs\"><button type=\"button\" id=\"amsTabDaily\" aria-current=\"true\">01<br>现实中的我</button><button type=\"button\" id=\"amsTabAway\" aria-current=\"false\">02<br>远方的我</button></div><div class=\"nav-book\"><button type=\"button\" id=\"amsPrev\" aria-label=\"上一章\" disabled>‹</button><button type=\"button\" id=\"amsNext\" aria-label=\"下一章\">›</button></div><div class=\"book-hint\"><span id=\"amsPageIndicator\">01 / 02</span>　·　点击书签或翻页箭头　·　每个物件都可以打开</div>";frame.insertBefore(book,el('modal'));
const move=(id,slot)=>{const a=el(id),b=el(slot);if(a&&b)b.append(a);};
move('timer','amsTimerSlot');el('amsClockControls').prepend(el('start'));
move('date','amsDateSlot');move('todos','amsTodoSlot');const add=game.querySelector('form.add');if(add)el('amsTodoSlot').append(add);
move('place','amsRouteSlot');move('next','amsRouteSlot');const pr=el('progress');if(pr)el('amsRouteSlot').append(pr.parentElement);
move('coins','amsCoinSlot');move('beans','amsBeanSlot');move('level','amsLevelSlot');move('post','amsPostSlot');
const launch=document.createElement('button');launch.type='button';launch.id='amsBookLaunch';launch.textContent='▤ 打开手账';game.querySelector('.toolbar .tools').prepend(launch);
let page=0,flipping=false,flipVersion=0;const daily=el('amsDaily'),away=el('amsAway'),turn=el('amsTurn'),sheet=el('amsTodoSheet');
function renderPage(){daily.hidden=page!==0;away.hidden=page!==1;el('amsTabDaily').setAttribute('aria-current',String(page===0));el('amsTabAway').setAttribute('aria-current',String(page===1));el('amsPrev').disabled=page===0||flipping;el('amsNext').disabled=page===1||flipping;el('amsPageIndicator').textContent=(page===0?'01':'02')+' / 02'}
function fillTurn(target){
const current=page===0?daily:away, dest=target===0?daily:away;
const fromLeaf=current.children[target===1?1:0], toLeaf=dest.children[target===1?0:1];
[ fromLeaf,toLeaf ].forEach((leaf,i)=>{
const copy=leaf.cloneNode(true);copy.setAttribute('aria-hidden','true');copy.inert=true;
copy.querySelectorAll('[id]').forEach(n=>{if(!n.closest('svg'))n.removeAttribute('id')});
copy.querySelectorAll('button,input').forEach(n=>{n.tabIndex=-1;n.disabled=true});
copy.querySelectorAll('form').forEach(n=>n.remove());
turn.children[i].replaceChildren(copy);
});
}
function clearTurn(){for(const side of turn.children)side.replaceChildren()}
function flip(target){if(target===page||flipping)return;flipping=true;const token=++flipVersion;sheet.hidden=true;el('amsTaskOpen').setAttribute('aria-expanded','false');el('amsPrev').disabled=el('amsNext').disabled=true;fillTurn(target);turn.className='page-turn'+(target===0?' back':'');void turn.offsetWidth;turn.classList.add('go');const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;setTimeout(()=>{if(token!==flipVersion)return;page=target;renderPage();const current=page===0?daily:away;current.classList.remove('pop-in');void current.offsetWidth;current.classList.add('pop-in')},reduce?0:440);setTimeout(()=>{if(token!==flipVersion)return;turn.className='page-turn';clearTurn();flipping=false;renderPage()},reduce?15:910)}
function openBook(){book.hidden=false;launch.setAttribute('aria-expanded','true');launch.textContent='▤ 合上手账'}
function closeBook(){book.hidden=true;launch.setAttribute('aria-expanded','false');launch.textContent='▤ 打开手账';sheet.hidden=true;el('amsTaskOpen').setAttribute('aria-expanded','false');if(flipping){++flipVersion;flipping=false;turn.className='page-turn';clearTurn();renderPage()}}
launch.onclick=()=>book.hidden?openBook():closeBook();el('amsCloseBook').onclick=closeBook;
el('amsPrev').onclick=()=>flip(0);el('amsNext').onclick=()=>flip(1);el('amsTabDaily').onclick=()=>flip(0);el('amsTabAway').onclick=()=>flip(1);
el('amsTaskOpen').setAttribute('aria-expanded','false');el('amsTaskOpen').onclick=()=>{sheet.hidden=false;el('amsTaskOpen').setAttribute('aria-expanded','true');el('task')?.focus()};el('amsTaskClose').onclick=()=>{sheet.hidden=true;el('amsTaskOpen').setAttribute('aria-expanded','false');el('amsTaskOpen').focus()};
el('amsCafe').onclick=()=>showCar('cafe');el('amsMap').onclick=()=>map();
el('amsPostOpen').onclick=()=>{modal('<h2>远方来信</h2><div id="amsLetterDetail"></div><button onclick="closeModal()">收好明信片</button>');const root=el('amsLetterDetail'),p=document.createElement('p'),pic=document.createElement('img');pic.src=A[places[S.place].scene];pic.alt=places[S.place].name;p.textContent=S.post;root.append(pic,p)};
function syncBook(){const done=S.todos.filter(t=>t.done).length;el('amsTaskCount').textContent=done+' / '+S.todos.length+' 件完成';book.querySelector('.clock-led-new').classList.toggle('on',!!timerEnd)}
const oldRender=renderTodos;renderTodos=function(){oldRender();syncBook()};const oldTimer=renderTimer;renderTimer=function(){oldTimer();syncBook()};
document.addEventListener('keydown',e=>{if(book.hidden||el('modal').classList.contains('open')||e.target.matches?.('input,textarea,button'))return;if(e.key==='ArrowRight'){e.preventDefault();flip(1)}if(e.key==='ArrowLeft'){e.preventDefault();flip(0)}});
const workBtn=frame.querySelector('.taskbar button');if(workBtn)workBtn.addEventListener('click',()=>{if(el('work').classList.contains('visible'))closeBook()});
document.title='Another Me Somewhere · 远方的我 · V0.6 立体手账';const version=frame.querySelector('.taskbar span:nth-of-type(2)');if(version)version.textContent='🚂 Another Me Somewhere · V0.6';
renderPage();syncBook();closeBook();
})();

/* V0.7 integration: one desktop sky, original transparent middle and foreground. */
(()=>{
 const frame=document.getElementById('frame'), book=document.getElementById('amsBook');
 if(!frame||!book)return;
 const css=document.createElement('style');
 css.textContent='#game{background:transparent!important;border-top:0!important;box-shadow:none!important}#game #land,#game #farLayer{display:none!important}#game.japan #middleLayer,#game.japan #nearLayer{display:block}#game.sea #middleLayer,#game.sea #nearLayer{display:none}';
 document.head.append(css);
 const setVersion=(suffix)=>{document.title='Another Me Somewhere · 远方的我 · V1.0.7 '+suffix;const version=frame.querySelector('.taskbar span:nth-of-type(2)');if(version)version.textContent='🚂 Another Me Somewhere · V1.0.7'};
 setVersion('透明景观');
 // Load the 3D prototype only when a book is needed, retaining the original working SVG UI if unavailable.
 let loading=false, loaded=false;
 async function load(){if(book.hidden||loaded||loading)return;loading=true;try{const {mountJournal}=await import('./book-v07.js?v=107-diorama-details');await mountJournal();loaded=true;setVersion('立体绘本')}catch(error){console.warn('3D journal unavailable; retaining V0.6 journal',error);setVersion('透明景观 · 兼容手账');}finally{loading=false}}
 load();
 const watch=new MutationObserver(()=>{if(!book.hidden&&!loaded&&!loading)load()});watch.observe(book,{attributes:true,attributeFilter:['hidden']});
})();

/* V0.8 compact miniature train: recompose original painted artwork at its
   native scale. The full-size artwork A.* remains unchanged for inspection. */
(()=>{
  const frame=document.getElementById('frame'), game=document.getElementById('game');
  if(!frame||!game||!document.getElementById('train'))return;
  const specs={
    engine:{w:900,h:261,body:[[0,286],[390,684]],engine:true},
    view:{w:1086,h:335,body:[[0,112],[258,707],[976,1086]],floor:286,ends:296},
    cafe:{w:1086,h:335,body:[[0,110],[378,705],[852,973],[976,1086]],floor:286,ends:296},
    bed:{w:900,h:274,body:[[0,95],[350,630],[805,900]],floor:235,ends:245}
  };
  const make=async(key,spec)=>{
    const source=new Image();
    // Keep a stable copy of the original embedded illustration for the miniature.
    source.src=A[key];
    if(source.decode)await source.decode();
    else if(!source.complete)await new Promise((resolve,reject)=>{source.onload=resolve;source.onerror=reject});
    if(!source.naturalWidth||!source.naturalHeight)throw Error('Missing '+key+' illustration');
    if(Math.abs(source.naturalWidth/source.naturalHeight-spec.w/spec.h)>.12)throw Error('Unexpected illustration ratio for '+key);
    const sx=source.naturalWidth/spec.w,sy=source.naturalHeight/spec.h;
    const width=spec.body.reduce((n,p)=>n+p[1]-p[0],0), height=spec.h;
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
    const draw=(a,b,y,h,x)=>ctx.drawImage(source,a*sx,y*sy,(b-a)*sx,h*sy,x,y,b-a,h);
    let dx=0;
    if(spec.engine){
      for(const [a,b] of spec.body){draw(a,b,0,height,dx);dx+=b-a}
      // A small rear coupling replaces the discarded coal tender.
      ctx.fillStyle='#40352d';ctx.fillRect(width-7,201,7,9);
    }else{
      // Remove excess room modules rather than scaling the chairs, bed or barista.
      // Retain both complete original bogies, and shorten only the straight chassis.
      for(const [a,b] of spec.body){draw(a,b,0,spec.floor,dx);dx+=b-a}
      const end=Math.min(spec.ends,Math.floor((width-26)/2));
      draw(0,end,spec.floor,height-spec.floor,0);
      const middle=width-2*end;
      if(middle>0)draw(Math.floor((spec.w-middle)/2),Math.floor((spec.w-middle)/2)+middle,spec.floor,height-spec.floor,end);
      draw(spec.w-end,spec.w,spec.floor,height-spec.floor,width-end);
      // Narrow timber trims conceal the room-module joints, like structural posts.
      let seam=0;
      for(let i=0;i<spec.body.length-1;i++){
        seam+=spec.body[i][1]-spec.body[i][0];
        if(i===0||i===spec.body.length-2||key==='cafe'){
          const top=key==='bed'?50:58, bottom=spec.floor-8;
          const g=ctx.createLinearGradient(seam-3,0,seam+4,0);
          g.addColorStop(0,'#69472c');g.addColorStop(.38,'#bc8850');g.addColorStop(1,'#5b3b26');
          ctx.fillStyle=g;ctx.fillRect(seam-3,top,7,bottom-top);
        }
      }
    }
    if(spec.engine){
      // Remove only near-white exterior matte connected to transparency or the lower edge.
      const im=ctx.getImageData(0,0,width,height),p=im.data, top=Math.floor(height*.76);
      const seen=new Uint8Array(width*height),queue=[];
      function offer(x,y){if(x<0||x>=width||y<top||y>=height)return;
        const i=y*width+x,k=i*4;if(seen[i])return;seen[i]=1;
        const hi=Math.max(p[k],p[k+1],p[k+2]),lo=Math.min(p[k],p[k+1],p[k+2]);
        if(p[k+3]<12||(lo>=231&&hi-lo<=19)){queue.push(i);p[k+3]=0}
      }
      for(let x=0;x<width;x++)offer(x,height-1);
      for(let y=top;y<height;y++){offer(0,y);offer(width-1,y);for(let x=1;x<width-1;x++)if(p[(y*width+x)*4+3]===0)offer(x,y)}
      for(let j=0;j<queue.length;j++){const i=queue[j],x=i%width,y=Math.floor(i/width);offer(x-1,y);offer(x+1,y);offer(x,y-1);offer(x,y+1)}
      ctx.putImageData(im,0,0);
    }
    return {key,src:canvas.toDataURL('image/png'),ratio:width/height};
  };
  const css=document.createElement('style');
  css.textContent=`
  #game #train.miniature{left:220px;right:220px;bottom:76px;height:145px;gap:5px;align-items:flex-end}
  #frame #game #train.miniature>.engine,#frame #game #train.miniature>.car{flex:var(--mini-ratio) 1 0!important;aspect-ratio:var(--mini-ratio)!important;width:auto;height:auto;min-width:0;max-width:none;position:relative}
  #game #train.miniature>.engine>img,#game #train.miniature>.car>img:not(#cat){display:block;width:100%;height:auto;object-fit:contain;object-position:bottom;filter:drop-shadow(0 3px 1px #27332f55)}
  #game #train.miniature>.engine .steam{left:25%;top:5%}
  #game #train.miniature>.view .window{left:22%;top:18%;width:60%;height:45%}
  #game #train.miniature>.cafe .window,#game #train.miniature>.bed .window{display:none}
  #game #train.miniature>.cafe .steam{left:49%;top:49%}
  #game #train.miniature>.view .steam{left:43%;top:56%}
  #game #train.miniature #cat{width:19%;bottom:20%}
  #game #train.miniature .tag{top:-19px;font-size:11px;background:#5d4533e8}
  #game #train.miniature>.car:before{left:-6px;bottom:12%;width:10px;height:4px;border-radius:2px;background:#514235}
  #game #train.miniature>.car:hover>img:not(#cat){filter:brightness(1.06) drop-shadow(0 3px 1px #27332f55)}
  #frame.bedDark #game #train.miniature>.bed>img{filter:brightness(.52) saturate(.78)}
  /* One shared desktop background; do not reintroduce a second sky. */
  #game{background:transparent!important;border-top:0!important;box-shadow:none!important}
  #game #land,#game #farLayer{display:none!important}
  `;
  document.head.append(css);
  const train=document.getElementById('train');
  Promise.all(Object.entries(specs).map(([key,spec])=>make(key,spec))).then(results=>{
    for(const item of results){
      const img=document.getElementById(item.key);
      img.src=item.src;img.parentElement.style.setProperty('--mini-ratio',String(item.ratio));
    }
    train.classList.add('miniature');
    // Guard against the optional bedroom image loader replacing the mini artwork.
    const bed=document.getElementById('bed'),miniBed=results.find(r=>r.key==='bed').src;
    new MutationObserver(()=>{if(bed.getAttribute('src')!==miniBed)bed.src=miniBed}).observe(bed,{attributes:true,attributeFilter:['src']});
    document.title='Another Me Somewhere · 远方的我 · 迷你列车';
  }).catch(error=>console.warn('Compact train unavailable; original illustrations retained',error));
})();

/* V0.9 focus station — a little rest stop for the real-life focus clock. */
(()=>{
 const game=$('game'),train=$('train'),frame=$('frame');if(!game||!train)return;
 const css=document.createElement('style');css.textContent=`
 #game #train,#game #train.miniature{scale:.8;transform-origin:50% 100%;bottom:56px}
 #game #rails{top:220px}#game #bridge{top:227px;height:51px}
 #game #middleLayer{display:none!important}
 #game #nearLayer{height:46px;background-size:950px 46px}
 #amsFocusStation{position:absolute;z-index:1;left:0;top:65px;width:820px;height:162px;pointer-events:none;will-change:transform;display:none}
 #amsFocusStation svg{display:block;width:100%;height:100%;overflow:visible}
 #game.focus-station-night #amsFocusStation{filter:brightness(.85)}
 #frame.night #amsFocusStation{filter:brightness(.68) saturate(.82)}
 #game.focus-stopped #train{animation-play-state:paused!important}
 #game.focus-stopped #train .engine .steam{opacity:0;animation:none}
 #amsStationGo{background:#3e6453;color:#fff0cd;border-color:#b7a16b;font-weight:bold}
 #amsStationGo[hidden]{display:none}
 #amsWhistlePuffs{position:absolute;left:23%;top:6%;width:12px;height:12px;pointer-events:none;z-index:8}
 #amsWhistlePuffs i{position:absolute;left:0;top:0;width:22px;height:17px;background:radial-gradient(ellipse at 35% 40%,#fffdf0 15%,#efe3c9 65%,#c5c1b1 100%);border-radius:50%;opacity:0;filter:blur(.7px)}
 #amsWhistlePuffs.blow i{animation:amsWhistlePuff 2.2s ease-out both;animation-delay:var(--delay)}
 @keyframes amsWhistlePuff{0%{opacity:0;transform:translate(0,0) scale(.45)}12%{opacity:.95}55%{opacity:.8}100%{opacity:0;transform:translate(38px,-58px) scale(2.5)}}
 @media(prefers-reduced-motion:reduce){#amsWhistlePuffs.blow i{animation:none;opacity:0}}
 `;document.head.append(css);
 const station=document.createElement('div');station.id='amsFocusStation';station.setAttribute('aria-hidden','true');
 station.innerHTML=`<svg viewBox="0 0 820 162" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">
 <defs><pattern id="amsStationPlanks" width="29" height="9" patternUnits="userSpaceOnUse"><path d="M0 0H29V9H0Z" fill="#aa8059"/><path d="M0 8H29M0 0V9" stroke="#735440" stroke-width="1"/><path d="M3 2H22" stroke="#c49b6a" stroke-width="1"/></pattern><pattern id="amsStationTiles" width="18" height="8" patternUnits="userSpaceOnUse"><path d="M0 0H18V8H0Z" fill="#3e5c4f"/><path d="M0 7H18M9 0V7" stroke="#293f36"/><path d="M2 1H15" stroke="#66816a"/></pattern><linearGradient id="amsStationWindow" x2="0" y2="1"><stop stop-color="#ffd68a"/><stop offset="1" stop-color="#c48343"/></linearGradient></defs>
 <path d="M7 141H813V157H7Z" fill="#59453d"/><path d="M0 137H820V144H0Z" fill="#d2ae7f"/><path d="M8 146H812V151H8Z" fill="#aa8868"/><path d="M13 154H807" stroke="#443932" stroke-width="3"/>
 <path d="M32 59H180V137H32Z" fill="#79523b" stroke="#4c3d33" stroke-width="2"/><path d="M38 63H174V135H38Z" fill="url(#amsStationPlanks)"/><path d="M17 60L51 34H161L194 60Z" fill="url(#amsStationTiles)" stroke="#2a3e34" stroke-width="3"/><path d="M18 60H194V65H18Z" fill="#6b4b34"/><path d="M72 86H108V137H72Z" fill="#4d6854" stroke="#4c392b" stroke-width="3"/><path d="M77 90H103V111H77Z" fill="url(#amsStationWindow)"/><path d="M130 86H161V111H130Z" fill="url(#amsStationWindow)" stroke="#684a35" stroke-width="3"/><path d="M145 87V111M130 98H161" stroke="#795336" stroke-width="2"/>
 <path d="M188 66H779V72H188Z" fill="#694b37"/><path d="M174 61L194 36H761L794 61V66H174Z" fill="url(#amsStationTiles)" stroke="#2b4137" stroke-width="3"/><path d="M181 65H787V69H181Z" fill="#c1a272"/>
 <g fill="#72543b" stroke="#493a31" stroke-width="2"><path d="M201 70H210V137H201Z"/><path d="M368 70H377V137H368Z"/><path d="M546 70H555V137H546Z"/><path d="M765 70H774V137H765Z"/></g>
 <g fill="#f6cc80" stroke="#77583b" stroke-width="2"><path d="M222 75H235V91H222Z"/><path d="M391 75H404V91H391Z"/><path d="M568 75H581V91H568Z"/><path d="M740 75H753V91H740Z"/></g>
 <path d="M409 0H571V28H409Z" fill="#344d40" stroke="#bfa374" stroke-width="3"/><path d="M419 28V36M561 28V36" stroke="#72523c" stroke-width="4"/>
 <text x="490" y="13" text-anchor="middle" fill="#f6e2b6" font-family="Georgia, Microsoft YaHei, sans-serif" font-size="11" font-weight="bold">小憩站</text><text x="490" y="23" text-anchor="middle" fill="#e0c395" font-family="Georgia,serif" font-size="7" letter-spacing="2">A LITTLE REST</text>
 <g stroke="#503d30" stroke-width="2"><path d="M285 118H343V125H285ZM290 125V137M338 125V137" fill="#ad8050"/><path d="M650 118H708V125H650ZM655 125V137M703 125V137" fill="#ad8050"/></g>
 <g fill="#b97749"><path d="M14 126H26L24 137H16Z"/><path d="M794 126H806L804 137H796Z"/></g><g fill="#62885b"><path d="M20 127L10 117L18 119L20 109L23 120L30 116Z"/><path d="M800 127L790 117L798 119L800 109L803 120L810 116Z"/></g>
 </svg>`;
 game.insertBefore(station,$('bridge'));
 const go=document.createElement('button');go.id='amsStationGo';go.type='button';go.textContent='继续旅行';go.hidden=true;game.querySelector('.toolbar .tools').prepend(go);
 const puffs=document.createElement('div');puffs.id='amsWhistlePuffs';for(let i=0;i<4;i++){const p=document.createElement('i');p.style.setProperty('--delay',(i*.28)+'s');puffs.append(p)}train.querySelector('.engine').append(puffs);
 const approachSeconds=18, stationX=(1280-820)/2, startX=-840;
 let state='travel', previousEnd=0, raf=0, departAt=0, credit=0, restSale=0, sound=null, audioReady=false, lastPuff=0, progress=0;
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function audioUnlock(){try{if(!sound){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;sound=new AC()}if(sound.state==='suspended')sound.resume().catch(()=>{});audioReady=true}catch(e){}}
 function whistle(){if(!audioReady||!sound||sound.state!=='running')return;
  try{const now=sound.currentTime;for(const [offset,duration] of [[.04,.62],[.82,.46]]){
   const t=now+offset, gain=sound.createGain();gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.095,t+.09);gain.gain.setValueAtTime(.075,t+duration-.12);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);gain.connect(sound.destination);
   for(const [freq,amp] of [[392,1],[493,.32],[587,.22]]){const o=sound.createOscillator(),g=sound.createGain();o.type='sine';o.frequency.setValueAtTime(freq*.96,t);o.frequency.linearRampToValueAtTime(freq,t+.15);o.frequency.linearRampToValueAtTime(freq*.95,t+duration);g.gain.value=amp;o.connect(g);g.connect(gain);o.start(t);o.stop(t+duration+.015)}
  }}catch(e){console.warn('Whistle unavailable',e)}}
 function puff(){puffs.classList.remove('blow');void puffs.offsetWidth;puffs.classList.add('blow');lastPuff=performance.now()}
 function setSpeed(v){for(const a of game.getAnimations({subtree:true})){if(['rails','bridge','mid4','near4','far4','windowmove','ride'].includes(a.animationName)){if(Math.abs(a.playbackRate-v)>.015||v===0&&a.playbackRate!==0)a.playbackRate=v}}}
 function position(x){station.style.transform='translateX('+x+'px)'}
 function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick)}
 function tick(t){raf=0;if(document.hidden)return;
  if(state==='approach'){
   const p=Math.max(0,Math.min(1,1-(timerEnd-Date.now())/(approachSeconds*1000)));progress=p;
   position(startX+(stationX-startX)*(1-(1-p)*(1-p)));
   setSpeed(Math.max(0,1-p));if(timerEnd&&p<1)schedule();
  }else if(state==='stopped'){
   position(stationX);setSpeed(0);
  }else if(state==='depart'){
   const p=Math.min(1,(t-departAt)/5000);position(stationX+(1280+30-stationX)*p*p);setSpeed(Math.min(1,p*2));
   if(p>=1){station.style.display='none';state='travel';setSpeed(1)}else schedule();
  }
 }
 function approach(){if(state==='approach')return;state='approach';station.style.display='block';position(startX);progress=0;schedule()}
 function stop(){state='stopped';station.style.display='block';position(stationX);progress=1;setSpeed(0);game.classList.add('focus-stopped');go.hidden=false;restSale=0;
  notify('专注完成 · 小憩站到了 · 休息一下吧');whistle();puff();save();
 }
 function depart(){if(state!=='stopped')return;audioUnlock();game.classList.remove('focus-stopped');go.hidden=true;state='depart';departAt=performance.now();credit=0;puffs.classList.remove('blow');notify('列车出发 · 下一段旅程');schedule()}
 function cancelApproach(){if(state==='approach'){state='travel';station.style.display='none';setSpeed(1);progress=0;credit=0}}
 go.onclick=depart;
 const oldToggle=timerToggle;timerToggle=function(){audioUnlock();const was=timerEnd;oldToggle();if(timerEnd&&!was){if(state==='stopped')depart();previousEnd=timerEnd;if(timerEnd-Date.now()<=approachSeconds*1000)approach()}else if(was&&!timerEnd){previousEnd=0;cancelApproach()}};
 const oldReset=timerReset;timerReset=function(){previousEnd=0;cancelApproach();oldReset()};
 const oldRender=renderTimer;renderTimer=function(){oldRender();if(timerEnd){previousEnd=timerEnd;if(timerEnd-Date.now()<=approachSeconds*1000)approach()}else if(previousEnd&&seconds===0){previousEnd=0;stop()}
  if(state==='stopped'){setSpeed(0);if(!paused&&performance.now()-lastPuff>12000)puff()}
 };
 const oldAdvance=advance;advance=function(n,quiet=false){
  if(n!==1||quiet)return oldAdvance(n,quiet);
  if(state==='stopped'){
   // Station rest pauses the route, but the little café can still serve customers.
   if(++restSale>=12){restSale=0;if(S.beans>0){S.beans--;S.coins+=3+S.level+S.recipes.length;S.sold++;refresh()}}save();return;
  }
  if(state==='approach'||state==='depart'){credit+=state==='approach'?Math.max(0,1-progress):Math.min(1,(performance.now()-departAt)/2500);if(credit<1){save();return}credit-=1}
  return oldAdvance(n,quiet);
 };
 const oldPause=pause;pause=function(){oldPause();if(state==='stopped'){setSpeed(0)}else if(state==='approach'||state==='depart')schedule()};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(state==='approach'||state==='depart')schedule();if(state==='stopped')setSpeed(0)}});
 // Keep the version visible even when the async 3D book loader completes.
 const version=frame.querySelector('.taskbar span:nth-of-type(2)');if(version){const show=()=>{if(!version.textContent.includes('V1.0.7'))version.textContent='🚂 Another Me Somewhere · V1.0.7'};show();new MutationObserver(show).observe(version,{childList:true,characterData:true,subtree:true})}
})();

/* V1.0.7 — share the desktop sky; keep ground-level scenery and train motion. */
(()=>{const css=document.createElement('style');css.textContent='#game{background:transparent!important;background-image:none!important;border-top:0!important;box-shadow:none!important}#game #land,#game #farLayer{display:none!important}#game:before,#game:after{background:none!important;box-shadow:none!important}#amsBook.ams-real3d{z-index:20!important;overflow:visible!important}';document.head.append(css)})();

/* Restore the wallpaper before the user opens the book. Preserve the original travel-driven wallpaper when no preference is set. */
import('./wallpaper-v106.js?v=106').then(({applyWallpaper})=>{let saved='';try{saved=JSON.parse(localStorage.getItem('ams-journal-v10')||'{}').wallpaper||''}catch{}applyWallpaper(saved)}).catch(error=>console.warn('Wallpaper unavailable; retaining travel background',error));

/* V2.8.3 shell integration: keep the original live journal and use the approved
   CSS 3D shell for the closed view and cover animations. */
(()=>{
 const frame=document.getElementById('frame'),book=document.getElementById('amsBook'),launch=document.getElementById('amsBookLaunch'),close=document.getElementById('amsCloseBook');
 if(!frame||!book||!launch||!close)return;
 const nativeOpen=launch.onclick,nativeClose=close.onclick;
 if(typeof nativeOpen!=='function'||typeof nativeClose!=='function')return;
 let phase='desktop',ready=false,observer=null,watchdog=0;
 const shell=document.createElement('section');shell.id='amsJournalShell';shell.hidden=true;shell.setAttribute('aria-label','旅行手账封面');
 const style=document.createElement('style');style.textContent='#amsJournalShell{position:absolute;inset:0 0 36px;z-index:25;background:linear-gradient(180deg,#142b27ce,#233f32aa 62%,#142b2740);opacity:1;transition:opacity .22s;pointer-events:auto}#amsJournalShell[hidden]{display:none!important}#amsJournalShell iframe{position:absolute;inset:0;border:0;width:100%;height:100%;background:transparent}#amsShellExit{position:absolute;right:38px;top:22px;z-index:2;background:#233e35;color:#f1deb1;border:1px solid #cbb67b77;border-radius:3px;padding:8px 14px}#amsShellLoading{position:absolute;top:46%;left:0;right:0;text-align:center;color:#fff0c7;font-size:16px;pointer-events:none}';
 document.head.append(style);
 const view=document.createElement('iframe');view.title='V2.8.3 旅行手账模型';view.setAttribute('allow','autoplay');
 const exit=document.createElement('button');exit.id='amsShellExit';exit.type='button';exit.textContent='返回桌面';
 const loading=document.createElement('div');loading.id='amsShellLoading';loading.textContent='正在打开旅行手账…';
 shell.append(view,loading,exit);frame.append(shell);
 function stopWatch(){clearTimeout(watchdog);watchdog=0}
 function releaseShell(){stopWatch();observer?.disconnect();observer=null;ready=false;view.removeAttribute('src');shell.hidden=true;loading.hidden=false;}
 function showInterior(){stopWatch();phase='interior';if(book.hidden)nativeOpen.call(launch);shell.hidden=true;try{view.contentWindow?.postMessage({type:'ams-shell-visible',visible:false},location.origin)}catch{}}
 function desktop(){stopWatch();phase='desktop';if(!book.hidden)nativeClose.call(close);releaseShell();launch.focus({preventScroll:true});}
 function fallback(){releaseShell();showInterior()}
 function ensureShell(){if(!view.hasAttribute('src'))view.src='./journal-3d-preview.html?v=283';}
 function showShell(){shell.hidden=false;loading.hidden=ready;try{view.contentWindow?.dispatchEvent(new view.contentWindow.Event('resize'))}catch{}}
 function shellStatus(){
   const status=view.contentDocument?.getElementById('status')?.textContent;
   if(status==='已打开'&&phase==='cover'){phase='handoff';setTimeout(()=>{if(phase==='handoff')showInterior()},120)}
   if(status==='已扣合'&&phase==='closing'){desktop()}
 }
 view.addEventListener('load',()=>{
   if(phase==='desktop'||!view.hasAttribute('src'))return;
   try{
    const doc=view.contentDocument,status=doc?.getElementById('status'),toggle=doc?.getElementById('toggle');
    if(!status||!toggle){fallback();return}
    const css=doc.createElement('style');css.textContent='html,body{background:transparent!important}header,.label{display:none!important}.hint{color:#f1dfb5!important}.toolbar{background:#f9efdce8!important}.ground{opacity:.8}';doc.head.append(css);
    observer?.disconnect();observer=new MutationObserver(shellStatus);observer.observe(status,{childList:true,characterData:true,subtree:true});ready=true;loading.hidden=true;stopWatch();
    if(phase==='closing'){if(status.textContent==='已打开')toggle.click();else desktop()}
   }catch(e){console.warn('Journal shell unavailable',e);fallback()}
 });
 function openCover(){if(phase!=='desktop')return;phase='cover';showShell();ensureShell();watchdog=setTimeout(()=>{if(phase==='cover'&&!ready)fallback()},6500)}
 function closeInterior(){if(phase!=='interior'){desktop();return}if(!ready){desktop();return}phase='closing';showShell();if(!book.hidden)nativeClose.call(close);try{const status=view.contentDocument.getElementById('status'),toggle=view.contentDocument.getElementById('toggle');if(status.textContent==='已打开')toggle.click();else {desktop();return}watchdog=setTimeout(()=>{if(phase==='closing')desktop()},2500)}catch{desktop()}}
 launch.onclick=()=>{if(phase==='desktop')openCover();else if(phase==='interior')closeInterior();else desktop()};
 close.onclick=closeInterior;exit.onclick=desktop;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.getElementById('modal')?.classList.contains('open')){if(phase==='interior')closeInterior();else if(phase!=='desktop')desktop()}});
 new MutationObserver(()=>{if(book.hidden&&phase==='interior'){phase='desktop';releaseShell()}}).observe(book,{attributes:true,attributeFilter:['hidden']});
})();
