// Another Me Somewhere · 游戏说明与纸鹤指路（V2.57.0）
// 1. 打开任意面板时右上角出现"？"，只讲当前这个玩法；设置抽屉里有"📖 游戏说明"，按车厢列出全部玩法。
// 2. 纸鹤：鹤婆婆下车前留下的（开场台词 st.l9c 交代过）。新手旅程没做完、玩家一阵子没动静时，
//    纸鹤从左上角飞到这一步要点的地方轻轻扇翅膀；点它看提示，可以"知道了"或"不用指路了"。
//    读 goals.js 写的 window.tutStep；设置存 ams-guide-v1 {off}
(()=>{
 const L=()=>LANG==='zh'?'zh':'en';
 const H={
  intro:{zh:['远方的我','列车会一直往前开，每到整点驶进一座大站。你在车上经营咖啡、种豆、钓鱼、收集杯子，也可以开番茄钟专注做自己的事。没有输赢，也不用一直盯着，偶尔回来看看就好。'],
   en:['Another Me Somewhere','The train keeps rolling and pulls into a big station every hour. Run the café, grow beans, fish and collect cups, or start a focus timer for your own work. No winning or losing, and no need to watch it all the time. Just drop by now and then.']},
  locomotive:{zh:['火车头','点火车头会翻开手账的地图章节，同时弹出几个按钮：停车/出发；加速（花当前金币的一成，15 分钟内两倍速，之后要等 15 分钟才能再加速）；调整车厢（拖动换顺序，点 ✕ 卸下）；车厢商店（用金币买新车厢，每买一节下一节更贵）。开局只有火车头、咖啡车厢和番茄钟平板车。'],
   en:['Locomotive','Tap the locomotive to open the journal\'s map chapter and a few buttons: Stop/Go; Speed up (costs a tenth of your coins, double speed for 15 minutes, then a 15-minute wait); Arrange cars (drag to reorder, tap ✕ to uncouple); Car shop (buy new cars with coins, each one costs more). You start with only the locomotive, café car and pomodoro flatbed.']},
  cafe:{zh:['咖啡车厢','整点到站时，车上的客人会结一次账，赚到的金币在这里看。菜单可以换饮品，每杯会用掉农场里对应的咖啡豆。熟客来多了会给你写信，拉花小游戏能让一杯咖啡卖得更好。'],
   en:['Café car','Every time the train reaches a station on the hour, passengers pay their bill. Change drinks on the menu; each cup uses the matching beans from the farm. Regulars start writing letters, and the latte-art game makes a cup sell better.']},
  greenhouse:{zh:['温室车厢','中间的玻璃沙盘就是咖啡农场，点它打开。旁边的花盆可以种香草和水果，给实验室当材料。'],
   en:['Greenhouse','The glass terrarium in the middle is the coffee farm. Tap it to open. The pots around it grow herbs and fruit for the lab.']},
  habits:{zh:['小习惯花园','手账「习惯」页：写下最多 6 件想每天坚持的小事，每件是一盆植物。当天做到了就在手账旁的卡片里点"浇水"，累计浇水天数让它发芽、长大、开花；断几天也不会枯。当天的习惯全部浇过水，咖啡车厢每次结账多 15 金币小费。'],en:['Little Habit Garden','Journal Habits page: write up to 6 small things you want to do daily; each is a potted plant. Tap "Water" in the card beside the book when you did it today. Total watered days make it sprout, grow and bloom; skipping days never kills it. Water all habits today and the café earns 15 extra coins in tips each hour.']},
  journey:{zh:['明信片、家书与原点站','第一次到某座整点大站时，停稳后点车站上的地图碎片收集它（手账「地图」页 1 星）；之后每次停靠可以点「升级车站」：2 星翻修一新，3 星加盖成两层。车站翻修后，可以在站台小摊买这站的明信片寄回家，"家里的你"会回一封家书（在小摊或邮政车厢的分拣柜里读）。家书隔天才到，一天最多一封。寄满 12 张、读完 12 封家书后，列车会停进原点站：可以回家和另一个你重聚，也可以继续往前走，开始新的旅程（明信片和家书重来，其余都保留）。'],en:['Postcards, letters and Origin','The first time you stop at an hourly station, tap the map piece on it to collect it (1 star on the journal Map page); on later stops tap "Upgrade station": 2 stars restored, 3 stars two floors. Once restored, buy its postcard at the stall and send it home; the you back home writes back (read letters at the stall or the postal car\'s sorting cabinet). Letters arrive the next day, at most one a day. After 12 postcards and 12 letters, the train stops at Origin: go home to the other you, or keep going on a new journey (postcards and letters start over, everything else stays).']},
  farm:{zh:['咖啡农场','咖啡豆精灵会自己种豆、浇水、收豆。你来规划：在规划里开垦耕地、选品种、摆装饰。收到的豆子供咖啡车厢用，也能在站台小摊卖掉。点小树桩屋（精灵之家）打开地下，挖房间给精灵住。四季会轮换，冬天会下雪。'],
   en:['Coffee farm','Bean sprites plant, water and harvest on their own. You plan: dig plots, pick varieties and place decorations. Beans feed the café or sell at the station stall. Tap the stump house to go underground and dig rooms for the sprites. Seasons turn, and it snows in winter.']},
  colony:{zh:['精灵之家地下','这里是精灵们住的地方。点空的泥土格挖新房间：卧室多住精灵，工作间加快干活，游戏室让它们开心，仓库多放豆子。精灵之家升级后能挖得更深。'],
   en:['Sprite burrow','This is where the sprites live. Tap an empty dirt cell to dig a room: bedrooms house more sprites, workshops speed up work, play rooms keep them happy, storerooms hold more beans. Upgrading the home lets you dig deeper.']},
  lab:{zh:['实验室车厢','把温室种的材料放进来按配方调制，能做出新饮品和小道具。'],en:['Lab','Mix greenhouse ingredients by recipe to invent new drinks and little items.']},
  aquarium:{zh:['鱼缸车厢','休息时可以钓鱼，钓到的鱼会放进鱼缸。点鱼缸全屏看鱼，点一条鱼看它的来历。点"锁定成动态桌面"，鱼会一直在背后游，不影响你点别的东西。'],
   en:['Aquarium','Fish during breaks and your catch goes into the tank. Open it full screen and tap a fish to read its story. "Lock as live desktop" keeps the fish swimming in the background while you use everything else.']},
  entertainment:{zh:['娱乐室车厢','书柜可以放你自己的 PDF 来读，游戏机里有小游戏。'],en:['Game room','Put your own PDFs on the bookshelf to read, and play mini games on the console.']},
  observation:{zh:['观景车厢','点望远镜换一片风景：选一张壁纸，桌面背景就换成它（桌面版的透明模式下会直接换成电脑壁纸）。'],
   en:['Observation car','Tap the telescope to change the view: pick a wallpaper for the desk (in the desktop app\'s transparent mode it becomes your computer wallpaper).']},
  postal:{zh:['邮政车厢','熟客和远方的另一个你寄来的信都收在这里。'],en:['Mail car','Letters from regulars and from the other you back home are kept here.']},
  bedroom:{zh:['卧室车厢','你在车上休息的地方。'],en:['Bedroom','Where you rest on the train.']},
  living:{zh:['起居室车厢','小猫小狗住在这里。用鼠标在它们身上来回摸，它们会蹭你的手。'],en:['Living room','The cat and dog live here. Stroke them with the mouse and they lean into your hand.']},
  flatbed:{zh:['番茄钟','平板车上的辉光管时钟就是番茄钟。开始专注后列车会停靠小站，专注完休息一会儿。今日小事可以记下今天要做的几件事。'],
   en:['Focus timer','The nixie clock on the flatbed is the focus timer. While you focus the train waits at a small stop, then you take a short break. Jot today\'s little tasks in the to-do list.']},
  journal:{zh:['手账','右边"手账"标签里点"取出手账"，手账会从画面中间出现。点书签翻章节，拖动或用两根杆转动视角。咖啡页里有站外小摊，到站时可以卖特产和豆子。'],
   en:['Journal','In the Journal tab, tap "Bring out the journal" and it appears in the middle. Tap bookmarks to change chapters; drag or use the two sliders to turn it. The coffee chapter has a station stall for selling specialties and beans.']},
  goals:{zh:['旅程目标','右边"目标"标签里：新手旅程一步步教你上手，今日小目标每天换，里程碑记下长期成就。完成都有金币或豆子奖励。'],
   en:['Journey goals','In the Goals tab: the starter journey walks you through the basics, daily goals change every day, and milestones track long-term progress. Each gives coins or beans.']},
 };
 const ORDER=['intro','locomotive','cafe','greenhouse','farm','colony','lab','aquarium','entertainment','observation','postal','journey','habits','bedroom','living','flatbed','journal','goals'];
 Object.assign(I18N.zh,{'hp.q':'这里怎么玩','hp.all':'📖 游戏说明','hp.close':'关闭','hp.guide':'🕊 纸鹤指路','hp.on':'开','hp.off':'关',
  'hp.fwOff':'🐟 关掉鱼缸动态壁纸','hp.fishcase':'🎣 旅行箱钓鱼（试玩）','gd.ok':'知道了','gd.stop':'不用指路了','gd.from':'纸鹤带来鹤婆婆的字条'});
 Object.assign(I18N.en,{'hp.q':'How this works','hp.all':'📖 How to play','hp.close':'Close','hp.guide':'🕊 Paper crane hints','hp.on':'On','hp.off':'Off',
  'hp.fwOff':'🐟 Turn off fish wallpaper','hp.fishcase':'🎣 Suitcase fishing (preview)','gd.ok':'Got it','gd.stop':'No more hints','gd.from':'A note from Grandma Crane'});
 const stageEl=document.getElementById('stage');
 // ---------- 说明卡 ----------
 const card=document.createElement('div');card.className='hp-card';card.hidden=true;document.body.append(card);
 function show(keys){card.innerHTML=`<div class="hp-in">${keys.map(k=>{const v=H[k]?.[L()];return v?`<h3>${v[0]}</h3><p>${v[1]}</p>`:''}).join('')}<button type="button" class="hp-x">${t('hp.close')}</button></div>`;card.hidden=false;card.querySelector('.hp-in').scrollTop=0}
 card.addEventListener('click',e=>{if(e.target===card||e.target.closest('.hp-x'))card.hidden=true});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!card.hidden){card.hidden=true;e.stopImmediatePropagation()}},true);
 window.gameHelp={show,all:()=>show(ORDER)};
 // V2.58.0 旅行箱钓鱼场（占位版，fishing-case.html，papercraft 立体书做法）：全屏 iframe 打开，页面里的 ✕ 发 fishcase-close 关掉
 /* V2.59.70 手账在桌上时：先合上手账、收走，再打开旅行箱，两个不再叠在一起 */
 let fcWait=false;
 function openFishCase(){if(document.querySelector('.fc-frame')||fcWait)return;const J=window.journalShow;
  if(J&&!J.away()){fcWait=true;const wasOpen=typeof q!=='undefined'&&q>.05;J.dismiss();setTimeout(()=>{fcWait=false;openFishCase()},wasOpen?1750:250);return}
  const f=document.createElement('iframe');f.className='fc-frame';f.src='fishing-case.html?v='+Date.now();f.title='旅行箱钓鱼';document.body.append(f);document.body.classList.add('fishcase-on')}
 const closeFC=()=>{document.querySelector('.fc-frame')?.remove();document.body.classList.remove('fishcase-on')};
 addEventListener('message',e=>{if(e.data==='fishcase-close')closeFC();else if(e.data&&e.data.fcClip){const f=document.querySelector('.fc-frame');if(f)f.style.clipPath=`path('${e.data.fcClip}')`}});   /* V2.59.25：只留箱子和按钮那块能点，其余点穿到火车、农场 */
 addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.fc-frame'))closeFC()});   /* 兜底：iframe 没反应时在外面按 Esc 也能关 */
 window.openFishCase=openFishCase;
 /* V2.59.44 番茄钟第一次开始（专注或休息）时，在后台空闲时预载旅行箱钓鱼场：图片、场景代码、three.js；之后打开钓鱼场直接用缓存 */
 window.prefetchFishCase=()=>{if(window.__fcPre)return;window.__fcPre=1;const V='02.59.71',U=p=>new URL(p,location.href).href;
  (window.requestIdleCallback||(f=>setTimeout(f,1500)))(async()=>{try{
   const m=await import(U('fishcase/assets.js?v='+V));for(const n of m.NAMES){const i=new Image();i.src=U('assets/fishcase/'+n+'.webp?a='+m.ASSET_V)}
   const T='https://cdn.jsdelivr.net/npm/three@0.187.0/';
   for(const u of ['fishcase/scene.js?v='+V,'fishcase/harness.js?v='+V,'vendor/papercraft/lib/paperkit-2d.js','vendor/papercraft/lib/paperkit-3d.js','vendor/papercraft/lib/paper-life.js?v=02.59.74','vendor/papercraft/lib/paper-motion.js','vendor/papercraft/lib/paper-sound.js','vendor/papercraft/lib/paper-music.js','vendor/papercraft/examples/countryside.js'])fetch(U(u)).catch(()=>{});
   for(const u of ['build/three.module.js','examples/jsm/geometries/RoundedBoxGeometry.js','examples/jsm/environments/RoomEnvironment.js'])fetch(T+u).catch(()=>{});
  }catch{}})};
 // ---------- 右上角"？"：有面板开着时出现，讲当前这个 ----------
 const q=document.createElement('button');q.type='button';q.className='hp-q';q.textContent='?';q.title=t('hp.q');q.setAttribute('aria-label',t('hp.q'));q.hidden=true;document.body.append(q);
 const ctx=()=>{const col=document.querySelector('.colony');if(col&&!col.hidden&&col.classList.contains('on'))return 'colony';
  if(stageEl.querySelector('.carview:not([hidden])'))return H[window.carViewKey]?window.carViewKey:'intro';
  if(stageEl.classList.contains('farm-open'))return 'farm';const fs=document.querySelector('.fishsea');if(fs&&!fs.hidden&&!fs.classList.contains('locked'))return 'aquarium';
  if(document.querySelector('.wp-pick:not([hidden])'))return 'observation';if(document.querySelector('.arrange:not([hidden])'))return 'locomotive';return null};
 q.onclick=()=>{const k=ctx();if(k)show([k])};
 setInterval(()=>{q.hidden=document.body.classList.contains('story-on')||!ctx()},400);
 // ---------- 设置抽屉：总说明、纸鹤开关 ----------
 let G={off:false};try{Object.assign(G,JSON.parse(localStorage.getItem('ams-guide-v1'))||{})}catch{}
 const saveG=()=>{try{localStorage.setItem('ams-guide-v1',JSON.stringify(G))}catch{}};
 const addSet=()=>{const st=document.querySelector('.dk-st');if(!st||st.querySelector('.hp-all'))return;
  const b=document.createElement('div');b.className='hp-set';b.innerHTML=`<button type="button" class="hp-all">${t('hp.all')}</button><button type="button" class="hp-gtog"></button>`+(window.amsDesktop?.fishWall?`<button type="button" class="hp-fw">${t('hp.fwOff')}</button>`:'');st.append(b);
  b.querySelector('.hp-fw')?.addEventListener('click',()=>{window.amsDesktop.fishWall(false);window.fishWallOn=false;if(window.fishWallBtn)window.fishWallBtn.hidden=true});
  {const fc=document.createElement('button');fc.type='button';fc.textContent=t('hp.fishcase');fc.onclick=openFishCase;b.append(fc)}
  const tg=b.querySelector('.hp-gtog'),upd=()=>tg.textContent=t('hp.guide')+' · '+(G.off?t('hp.off'):t('hp.on'));upd();
  b.querySelector('.hp-all').onclick=()=>show(ORDER);tg.onclick=()=>{G.off=!G.off;saveG();upd();if(G.off)crane.leave()}};
 addSet();setTimeout(addSet,800);
 // ---------- 纸鹤 ----------
 const IDLE=35000;let lastAct=Date.now();['pointerdown','keydown','wheel'].forEach(ev=>addEventListener(ev,()=>{lastAct=Date.now()},{passive:true,capture:true}));
 /* 纸鹤贴纸帧（V2.59.8，tools/cut_crane.py 切）：飞行时 up/mid/down 循环，停下用 rest，离开用 glide */
 const CF=['flap-up','flap-mid','flap-down','glide','rest'],FLAP=['flap-up','flap-mid','flap-down','flap-mid'];
 const SVG=CF.map(n=>`<img class="cf" data-f="${n}" src="assets/crane/${n}.webp?v=02.59.71" alt="" draggable="false" hidden>`).join('');
 const el=document.createElement('button');el.type='button';el.className='crane-guide';el.hidden=true;el.innerHTML=SVG;el.setAttribute('aria-label',t('gd.from'));document.body.append(el);
 const RM=matchMedia('(prefers-reduced-motion:reduce)');let fi=0,flapT=0,lastX=null;
 function frame(n){el.querySelectorAll('.cf').forEach(i=>{i.hidden=i.dataset.f!==n})}
 function mode(m){el.dataset.s=m;clearInterval(flapT);if(m==='fly'&&!RM.matches){fi=0;frame(FLAP[0]);flapT=setInterval(()=>{fi=(fi+1)%FLAP.length;frame(FLAP[fi])},110)}else frame(m==='leave'?'glide':'rest')}
 el.addEventListener('transitionend',e=>{if(e.propertyName==='transform'&&shown&&el.dataset.s==='fly')mode('rest')});
 const tip=document.createElement('div');tip.className='crane-tip';tip.hidden=true;document.body.append(tip);
 let target=null,shown=false,snooze=0;
 const visible=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight&&getComputedStyle(e).visibility!=='hidden'};
 function findTarget(s){const sels=(s.pulse||'').split(',').map(x=>x.trim()).filter(Boolean);
  if(['beans','colony','dig'].includes(s.k)){if(stageEl.classList.contains('farm-open'))sels.unshift('.farm');sels.push('.tcar-greenhouse')}
  for(const sel of sels){const e=[...document.querySelectorAll(sel)].find(visible);if(e)return e}
  return document.querySelector('.dk-goals .dk-tab')}
 function place(){if(!target||!shown)return;const r=target.getBoundingClientRect();const x=Math.min(innerWidth-70,Math.max(6,r.left+r.width/2-30)),y=Math.max(6,r.top-58);if(lastX!==null&&Math.abs(x-lastX)<2&&el.dataset.s)return;el.classList.toggle('flip',lastX!==null&&x<lastX-4);lastX=x;el.style.transform=`translate(${x}px,${y}px)`;mode(RM.matches?'rest':'fly')}
 const crane={come(s){target=findTarget(s);if(!target)return;if(!shown){el.hidden=false;el.style.transition='none';el.style.transform='translate(-80px,40px)';lastX=-80;el.dataset.s='';void el.offsetWidth;el.style.transition='';shown=true}place()},
  leave(){if(!shown)return;shown=false;tip.hidden=true;el.classList.remove('flip');mode('leave');lastX=null;el.style.transform=`translate(${innerWidth+40}px,-80px)`;setTimeout(()=>{if(!shown)el.hidden=true},1600)}};
 el.onclick=()=>{const s=window.tutStep;if(!s)return;tip.innerHTML=`<small>🕊 ${t('gd.from')}</small><b>${s.title}</b><p>${s.hint}</p><div><button type="button" data-g="ok">${t('gd.ok')}</button><button type="button" data-g="stop">${t('gd.stop')}</button></div>`;
  const r=el.getBoundingClientRect();tip.style.left=Math.min(innerWidth-270,Math.max(8,r.left-100))+'px';tip.style.top=Math.min(innerHeight-170,r.bottom+6)+'px';tip.hidden=false;window.sfx?.click?.()};
 tip.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;if(b.dataset.g==='stop'){G.off=true;saveG();document.querySelector('.hp-gtog')&&(document.querySelector('.hp-gtog').textContent=t('hp.guide')+' · '+t('hp.off'))}else snooze=Date.now()+90000;crane.leave()});
 let lastK=null;
 setInterval(()=>{const s=window.tutStep;
  if(G.off||!s||document.body.classList.contains('story-on')){crane.leave();return}
  if(s.k!==lastK){lastK=s.k;crane.leave();lastAct=Date.now()}
  if(!shown&&Date.now()-lastAct>IDLE&&Date.now()>snooze)crane.come(s);else if(shown){const nt=findTarget(s);if(nt!==target){target=nt}place()}
 },700);
 addEventListener('resize',place);
})();
