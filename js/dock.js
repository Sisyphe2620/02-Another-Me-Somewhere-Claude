// Another Me Somewhere · 右侧抽屉标签（V2.50.0 起）
// 屏幕最右边一列竖排小标签：手账、笔记、目标、番茄钟、设置。点标签，标签连着内容从右往左伸出来，一次只开一个。
// 抽屉放在舞台外面、贴浏览器窗口右边，按舞台同样比例缩放；开场故事、农场、车厢面板打开时自动收起隐藏。
// V2.51.0：手账一开始不在桌面上，在「手账」抽屉里点"取出手账"才从画面中央魔法般出现；抽屉里放开合、展开程度、左右/上下旋转杆、复位视角。
//          语言和声音按钮收进「设置」抽屉；去掉"暂停列车"按钮，改成点火车头暂停/继续。
(()=>{
 Object.assign(I18N.zh,{'dk.notes':'笔记','dk.goals':'小目标','dk.pomo':'番茄钟','dk.book':'手账','dk.set':'设置','dk.test':'测试模式','dk.reset':'🔄 重新体验开局（测试用）','dk.resetSure':'再点一次确认：农场、车厢、宠物、水桶和新手引导都会重来','dk.testOn':'测试模式：开（3 分钟一站）','dk.testOff':'测试模式：关（每小时一站）','dk.testd':'开着时旅途时间 20 倍速：3 分钟到一站，跑完一圈 12 站算一天（家书、习惯、特色站都按这个算）。','dk.aria':'侧边抽屉',
  'dk.summon':'✨ 取出手账','dk.dismiss':'收起手账','dk.yaw':'左右旋转','dk.pitch':'上下旋转','dk.lang':'语言','dk.sound':'声音',
  'dk.stop':'列车停一会儿','dk.go':'继续出发','dk.replay':'重看开场'});
 Object.assign(I18N.en,{'dk.notes':'Notes','dk.goals':'Goals','dk.pomo':'Focus','dk.book':'Journal','dk.set':'Settings','dk.test':'Test mode','dk.reset':'🔄 Replay the start (testing)','dk.resetSure':'Tap again to confirm: farm, cars, pets, bucket and tutorial restart','dk.testOn':'Test mode: ON (a stop every 3 min)','dk.testOff':'Test mode: OFF (a stop every hour)','dk.testd':'Journey time runs 20× faster: a station every 3 minutes, and one loop of 12 stations counts as a day (letters, habits, featured stop).','dk.aria':'Side drawers',
  'dk.summon':'✨ Bring out the journal','dk.dismiss':'Put it away','dk.yaw':'Turn left / right','dk.pitch':'Tilt up / down','dk.lang':'Language','dk.sound':'Sound',
  'dk.stop':'Taking a short stop','dk.go':'Off we go','dk.replay':'Replay intro'});
 const stageEl=document.getElementById('stage'),$id=id=>document.getElementById(id);
 const dock=document.createElement('div');dock.className='dock';dock.setAttribute('role','region');dock.setAttribute('aria-label',t('dk.aria'));
 // [键, 卡片选择器或 null, 图标, 顶部位置]
 const ITEMS=[['goals','.goals','🧭',120],['book',null,'📖',236],['notes','.work','📝',352],['pomo','.side','⏱',468],['set',null,'⚙',584]];   /* V2.59.69 小目标放第一个 */
 const drawers=[];
 for(const [key,sel,icon,top] of ITEMS){
  const card=sel&&document.querySelector(sel);if(sel&&!card)continue;
  const d=document.createElement('div');d.className='dk dk-'+key;d.style.top=top+'px';
  d.innerHTML=`<button class="dk-tab" type="button" aria-expanded="false"><i>${icon}</i><span>${t('dk.'+key)}</span><b class="dk-time"></b></button><div class="dk-body"></div>`;
  d.querySelector('.dk-body').style.maxHeight=(880-top)+'px';if(card)d.querySelector('.dk-body').append(card);dock.append(d);drawers.push(d);
 }
 document.body.append(dock);
 const open=d=>{for(const x of drawers){const on=!!d&&x===d&&!x.classList.contains('on');x.classList.toggle('on',on);x.querySelector('.dk-tab').setAttribute('aria-expanded',on)}};
 dock.addEventListener('click',e=>{const tab=e.target.closest('.dk-tab');if(tab){const d=tab.closest('.dk');open(d);window.sfx?.click?.();if(d.classList.contains('dk-book')&&d.classList.contains('on'))window.journalShow?.summon()}});   /* V2.59.69 点开手账标签就自动取出手账 */
 document.addEventListener('click',e=>{if(!dock.contains(e.target)&&!e.target.closest?.('.bookzone'))drawers.forEach(x=>{x.classList.remove('on');x.querySelector('.dk-tab').setAttribute('aria-expanded','false')})});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawers.some(x=>x.classList.contains('on')))open(null)});
 function place(){const r=stageEl.getBoundingClientRect(),k=r.height/900||1;dock.style.top=r.top+'px';dock.style.transform='scale('+k+')';
  // 宽屏时舞台两边露出的宽度（舞台坐标），铁轨和路边景物按它往两边延伸
  const vw=document.documentElement.clientWidth||innerWidth,gap=Math.max(0,Math.ceil((vw/k-1440)/2));if(window.stageGap!==gap){window.stageGap=gap;stageEl.style.setProperty('--gap',gap+'px')}}
 // 标签按实际高度往下排，每个之间留一样的空隙（番茄钟标签带时间会更高）
 function stack(){let y=120;for(const d of drawers){const h=d.querySelector('.dk-tab').offsetHeight||104;if(d.style.top!==y+'px'){d.style.top=y+'px';d.querySelector('.dk-body').style.maxHeight=(880-y)+'px'}y+=h+14}}
 setInterval(stack,500);requestAnimationFrame(stack);
 // V2.57.0：舞台上下有空（竖屏手机）时，上下各一条遮罩，弹窗打开时和舞台里的遮罩一起盖满屏幕
 const dimT=document.createElement('div'),dimB=document.createElement('div');dimT.className=dimB.className='edge-dim';document.body.append(dimT,dimB);
 function placeDim(){const r=stageEl.getBoundingClientRect();dimT.style.top='0';dimT.style.height=Math.max(0,r.top)+'px';dimB.style.top=r.bottom+'px';dimB.style.height=Math.max(0,innerHeight-r.bottom)+'px'}
 addEventListener('resize',place);setInterval(place,1000);place();requestAnimationFrame(place);addEventListener('resize',placeDim);placeDim();

 // ---------- 手账抽屉 ----------
 const bookBody=dock.querySelector('.dk-book .dk-body'),ctl=document.querySelector('.controls');
 if(bookBody){
  /* V2.59.69：去掉"取出手账""打开手账"按钮和展开程度条，只留两条旋转杆，加章节直达按钮 */
  bookBody.innerHTML=`<div class="dk-bk"><div class="dk-chs">${chapterBookmarks.map(b=>'<button type="button" data-ch="'+b.chapter+'">'+chapters[b.chapter].label+'</button>').join('')}</div>
   <div class="dk-pad"><label class="dk-v"><input type="range" class="dk-pitch" min="-90" max="90" value="0" aria-label="${t('dk.pitch')}"><span>${t('dk.pitch')}</span></label>
   <div class="dk-h"><input type="range" class="dk-yaw" min="-70" max="70" value="0" aria-label="${t('dk.yaw')}"><span>${t('dk.yaw')}</span></div></div></div>`;
  const yawIn=bookBody.querySelector('.dk-yaw'),pitIn=bookBody.querySelector('.dk-pitch');
  // 手账一开始不在桌面上
  stageEl.classList.add('book-away');
  const fx=document.createElement('div');fx.className='bk-magic';fx.setAttribute('aria-hidden','true');stageEl.append(fx);
  const away=()=>stageEl.classList.contains('book-away');
  const sync=()=>{bookBody.querySelector('.dk-pad').classList.toggle('off',away())};
  function summon(){if(!away())return;
   fx.innerHTML='<i class="bk-ring"></i>'+Array.from({length:22},(_,i)=>{const a=i/22*Math.PI*2+Math.random()*.3,r=150+Math.random()*170;return `<b style="--dx:${(Math.cos(a)*r).toFixed(0)}px;--dy:${(Math.sin(a)*r*.7).toFixed(0)}px;--d:${(Math.random()*.25).toFixed(2)}s;--s:${(.6+Math.random()*.8).toFixed(2)}">✦</b>`}).join('');
   fx.classList.remove('on');void fx.offsetWidth;fx.classList.add('on');window.sfx?.sparkle?.();
   setTimeout(()=>{stageEl.classList.remove('book-away');sync()},180);setTimeout(()=>fx.classList.remove('on'),1800)}
  function dismiss(){if(away())return;const go=()=>{stageEl.classList.add('book-away');sync()};
   if(typeof q!=='undefined'&&q>.05&&typeof animate==='function'){animate(0);setTimeout(go,1600)}else go()}
  sync();
  /* 章节直达：手账没取出就先取出，书合着就翻开到那一章，已经翻开就翻到那一章 */
  bookBody.querySelector('.dk-chs').addEventListener('click',e=>{const b=e.target.closest('[data-ch]');if(!b)return;const ch=+b.dataset.ch;window.sfx?.click?.();
   const go=()=>{try{activateBookmark(ch)}catch{}};if(away()){summon();setTimeout(go,500)}else go()});
  window.journalShow={summon,dismiss,away};
  // 旋转杆：横向控制左右旋转，竖向控制上下旋转；拖动书本时跟着更新
  const setView=()=>{try{yaw=+yawIn.value/100;pitch=-pitIn.value/100;view()}catch{}};
  yawIn.oninput=setView;pitIn.oninput=setView;
  setInterval(()=>{try{if(document.activeElement!==yawIn)yawIn.value=Math.round(yaw*100);if(document.activeElement!==pitIn)pitIn.value=Math.round(-pitch*100);
   if(away()&&q>.02)summon()}catch{}},250);
 }

 // ---------- 设置抽屉：语言、声音 ----------
 const setBody=dock.querySelector('.dk-set .dk-body');
 if(setBody){
  setBody.innerHTML=`<div class="dk-st"><p>${t('dk.lang')}</p><div class="dk-lang"></div><p>${t('dk.sound')}</p><div class="dk-snd"></div><p>${t('dk.test')}</p><button type="button" class="dk-test" aria-pressed="false"></button><small class="dk-testd">${t('dk.testd')}</small><button type="button" class="dk-test dk-reset">${t('dk.reset')}</button></div>`;
  /* V2.59.67 测试模式开关：旅途时间 20 倍速，3 分钟一站，一圈 12 站算一天 */
  {const b=setBody.querySelector('.dk-test'),sync=()=>{const on=journey.testing();b.textContent=on?t('dk.testOn'):t('dk.testOff');b.setAttribute('aria-pressed',on);b.classList.toggle('on',on)};sync();setBody.querySelector('.dk-reset').addEventListener('click',()=>{if(!setBody.querySelector('.dk-reset').dataset.sure){setBody.querySelector('.dk-reset').dataset.sure=1;setBody.querySelector('.dk-reset').textContent=t('dk.resetSure');return}['ams-farm-v1','ams-cars-v1','ams-train-order-v1','ams-pets-v1','ams-bucket-v1','ams-guide2-v1'].forEach(k=>{try{localStorage.removeItem(k)}catch{}});location.reload()});   /* V2.59.69 测试用：重新体验开局（农场、车厢、宠物、水桶、新手引导） */
  b.addEventListener('click',()=>{journey.setTest(!journey.testing());sync();window.cafe?.toast?.(journey.testing()?t('dk.testOn'):t('dk.testOff'))})}
  const grab=()=>{const lb=document.querySelector('.lang-btn'),lm=document.querySelector('.lang-menu'),sb=document.querySelector('.sfx-btn');
   if(lb&&lb.parentNode!==setBody.querySelector('.dk-lang'))setBody.querySelector('.dk-lang').append(lb,...(lm?[lm]:[]));
   if(sb&&sb.parentNode!==setBody.querySelector('.dk-snd'))setBody.querySelector('.dk-snd').append(sb);
   return lb&&sb};
  if(!grab()){const iv=setInterval(()=>{if(grab())clearInterval(iv)},200);setTimeout(()=>clearInterval(iv),8000)}
  addEventListener('DOMContentLoaded',grab);
 }

 // ---------- 点火车头：停车 / 加速 / 调整车厢（V2.55.0） ----------
 Object.assign(I18N.zh,{'lm.stop':'停车','lm.go':'出发','lm.boost':'加速 · {c} 金币','lm.boosting':'加速中 {m}','lm.cool':'加速冷却 {m}','lm.poor':'金币不够（要 {c}）','lm.arrange':'调整车厢','lm.shop':'车厢商店',
  'lm.boosted':'⚡ 列车加速！15 分钟内两倍速，下一站会提前到','ar.title':'调整车厢','ar.hint':'拖动车厢换位置，点 ✕ 卸下。火车头固定在最前面。','ar.lib':'车厢库（卸下的车厢）','ar.empty':'没有卸下的车厢','ar.add':'＋ 装上','ar.done':'完成，重新编组','ar.cancel':'取消'});
 Object.assign(I18N.en,{'lm.stop':'Stop','lm.go':'Go','lm.boost':'Speed up · {c} coins','lm.boosting':'Boosting {m}','lm.cool':'Cooling down {m}','lm.poor':'Not enough coins ({c})','lm.arrange':'Arrange cars','lm.shop':'Car shop',
  'lm.boosted':'⚡ Full steam! Double speed for 15 min, the next stop comes sooner','ar.title':'Arrange Cars','ar.hint':'Drag cars to reorder, tap ✕ to uncouple. The locomotive stays in front.','ar.lib':'Depot (uncoupled cars)','ar.empty':'No cars in the depot','ar.add':'+ Couple','ar.done':'Done, re-form the train','ar.cancel':'Cancel'});
 const mmss=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
 const coins=()=>window.cafe?.state?.()?.coins||0,boostCost=()=>Math.max(20,Math.round(coins()*.1));
 const lm=document.createElement('div');lm.className='loco-menu';lm.hidden=true;document.body.append(lm);
 function lmRender(){const pb=$id('pause'),stopped=pb?.getAttribute('aria-pressed')==='true',bl=journey.boostLeft(),rd=journey.readyIn(),c=boostCost();
  const bTxt=bl>0?t('lm.boosting',{m:mmss(bl)}):rd>0?t('lm.cool',{m:mmss(rd)}):coins()<c?t('lm.poor',{c}):t('lm.boost',{c});
  lm.innerHTML=`<button type="button" data-a="stop">${stopped?'▶ '+t('lm.go'):'⏸ '+t('lm.stop')}</button><button type="button" data-a="boost" ${bl>0||rd>0||coins()<c?'disabled':''}>⚡ ${bTxt}</button><button type="button" data-a="arrange">🔧 ${t('lm.arrange')}</button><button type="button" data-a="shop">🛒 ${t('lm.shop')}</button>`}
 function lmOpen(loco){lmRender();lm.hidden=false;const r=loco.getBoundingClientRect();lm.style.left=Math.max(8,r.left+r.width/2-lm.offsetWidth/2)+'px';lm.style.top=Math.max(8,r.top-lm.offsetHeight-10)+'px'}
 setInterval(()=>{if(!lm.hidden)lmRender();const L=document.querySelector('.tcar-locomotive');L?.classList.toggle('boosting',journey.boosting())},1000);
 function say(loco,txt){const s=document.createElement('span');s.className='loco-say';s.textContent=txt;loco.append(s);setTimeout(()=>s.remove(),2200)}
 lm.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,loco=document.querySelector('.tcar-locomotive');window.sfx?.click?.();
  if(a==='stop'){const pb=$id('pause');pb?.click();const stopped=pb?.getAttribute('aria-pressed')==='true';if(loco)say(loco,stopped?t('dk.stop'):t('dk.go'));lm.hidden=true}
  else if(a==='boost'){const c=boostCost(),st=window.cafe?.state?.();if(!st||st.coins<c||!journey.start())return;st.coins-=c;window.cafe.save?.();window.cafe.render?.();window.sfx?.buy?.();if(loco)say(loco,t('lm.boosted'));lm.hidden=true}
  else if(a==='arrange'){lm.hidden=true;arrangeOpen()}
  else if(a==='shop'){lm.hidden=true;window.carShop?.open()}});
 document.addEventListener('click',e=>{
  const loco=e.target.closest?.('.tcar-locomotive');
  if(!loco){if(!lm.hidden&&!lm.contains(e.target))lm.hidden=true;return}
  if(document.body.classList.contains('story-on'))return;
  e.stopPropagation();e.preventDefault();window.sfx?.click?.();if(lm.hidden){lmOpen(loco);openMap()}else lm.hidden=true;
 },true);
 document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&document.activeElement?.classList.contains('tcar-locomotive')){e.preventDefault();e.stopPropagation();document.activeElement.click()}
  if(e.key==='Escape')lm.hidden=true},true);

 /* V2.59.69 点火车头同时翻开手账的「地图」章节（第 3 章）：手账没取出就先取出，合着就翻开 */
 function openMap(){const go=()=>{try{if(section===3&&q>.97)return;if(q>.97)selectChapter(3);else activateBookmark(3)}catch{}};
  if(window.journalShow?.away?.()){window.journalShow.summon();setTimeout(go,500)}else go()}
 // ---------- 调整车厢面板 ----------
 const ar=document.createElement('div');ar.className='arrange';ar.hidden=true;document.body.append(ar);
 let order=[];
 const card=k=>`<div class="ar-car${k==='locomotive'?' fixed':''}" data-k="${k}"><img src="assets/train/${k}.webp" alt="" draggable="false"><b>${TRAIN_CARS[k]?.name||k}</b>${k==='locomotive'?'':'<button type="button" class="ar-x" aria-label="✕">✕</button>'}</div>`;
 function arRender(){const lib=TRAIN_ALL.filter(k=>!order.includes(k)&&OWNED_CARS.includes(k));
  ar.innerHTML=`<div class="ar-card"><h3>🔧 ${t('ar.title')}</h3><p>${t('ar.hint')}</p><div class="ar-row">${order.map(card).join('')}</div>
   <h4>${t('ar.lib')}</h4><div class="ar-lib">${lib.length?lib.map(k=>`<div class="ar-car lib" data-k="${k}"><img src="assets/train/${k}.webp" alt="" draggable="false"><b>${TRAIN_CARS[k]?.name||k}</b><button type="button" class="ar-add">${t('ar.add')}</button></div>`).join(''):`<span class="ar-none">${t('ar.empty')}</span>`}</div>
   <div class="ar-btns"><button type="button" class="ar-cancel">${t('ar.cancel')}</button><button type="button" class="ar-done">${t('ar.done')}</button></div></div>`}
 function arrangeOpen(){order=[...TRAIN_ORDER];arRender();ar.hidden=false}
 ar.addEventListener('click',e=>{
  if(e.target===ar||e.target.closest('.ar-cancel')){ar.hidden=true;return}
  if(e.target.closest('.ar-done')){ar.hidden=true;if(order.join()!==TRAIN_ORDER.join()){try{localStorage.setItem(TRAIN_ORDER_KEY,JSON.stringify(order))}catch{}location.reload()}return}
  const x=e.target.closest('.ar-x');if(x){const k=x.closest('.ar-car').dataset.k;order=order.filter(o=>o!==k);arRender();return}
  const a=e.target.closest('.ar-add');if(a){order.push(a.closest('.ar-car').dataset.k);arRender()}
 });
 // 拖动换位置
 let drag=null;
 ar.addEventListener('pointerdown',e=>{const c=e.target.closest('.ar-row .ar-car');if(!c||c.classList.contains('fixed')||e.target.closest('button'))return;
  drag={k:c.dataset.k,el:c};c.classList.add('dragging');c.setPointerCapture?.(e.pointerId);e.preventDefault()});
 ar.addEventListener('pointermove',e=>{if(!drag)return;const row=ar.querySelector('.ar-row');
  const over=[...row.children].find(el=>{const r=el.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right});
  if(!over||over===drag.el||over.classList.contains('fixed'))return;const r=over.getBoundingClientRect(),after=e.clientX>r.left+r.width/2;
  row.insertBefore(drag.el,after?over.nextSibling:over);order=[...row.children].map(el=>el.dataset.k)});
 const endDrag=()=>{if(!drag)return;drag.el.classList.remove('dragging');drag=null};
 ar.addEventListener('pointerup',endDrag);ar.addEventListener('pointercancel',endDrag);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!ar.hidden)ar.hidden=true});

 // ---------- 左上角小按钮：重看开场（测试用） ----------
 const rp=document.createElement('button');rp.type='button';rp.className='replay-btn';rp.textContent='↺ '+t('dk.replay');rp.title=t('dk.replay');
 rp.onclick=()=>{open(null);window.story?.replay?.()};document.body.append(rp);
 // 版本号从右下角挪到这个按钮右边
 {const fn=document.querySelector('.footnote'),m=fn&&fn.textContent.match(/\d+\.\d+\.\d+/);if(m){const v=document.createElement('span');v.className='ver-tag';v.textContent='V'+m[0];document.body.append(v)}}

 // ---------- 有面板打开时收起隐藏；番茄钟标签显示时间 ----------
 const pomoTime=dock.querySelector('.dk-pomo .dk-time'),side=document.querySelector('.side strong');
 setInterval(()=>{
  const col=document.querySelector('.colony');// V2.55.8：农场打开时标签照样显示，只有精灵之家地下面板打开时才藏起来
  const busy=document.body.classList.contains('story-on')||!!(col&&!col.hidden&&col.classList.contains('on'))||!!stageEl.querySelector('.carview:not([hidden])');
  if(busy&&!dock.classList.contains('off'))open(null);dock.classList.toggle('off',busy);
  {const fs=document.querySelector('.fishsea');const dim=document.body.classList.contains('story-on')||!!stageEl.querySelector('.carview:not([hidden])')||!!document.querySelector('.wp-pick:not([hidden])')||!!(fs&&!fs.hidden&&!fs.classList.contains('locked'));dimT.classList.toggle('on',dim);dimB.classList.toggle('on',dim);if(dim)placeDim()}
  if(pomoTime&&side)pomoTime.textContent=side.textContent;
 },300);
})();
