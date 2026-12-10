// Another Me Somewhere · 专注台：辉光管番茄钟 + 今日小事 + 今天的专注（含每日奖励贴纸）。
// 本机存储：ams-pomo-v1（计时与设置）、ams-today-v1（今日小事与今日贴纸）、ams-pomo-log-v1（专注记录）。
(()=>{
 const stage=$('stage');
 const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
 const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const P_KEY='ams-pomo-v1',T_KEY='ams-today-v1',L_KEY='ams-pomo-log-v1';
 const saved=load(P_KEY,{});
 const pomo=Object.assign({mode:'focus',focusSec:25*60,restSec:5*60,running:false,endAt:0,left:25*60e3,taskId:null,autoNext:false,startedAt:0},saved);
 if(saved.focus&&!saved.focusSec){pomo.focusSec=saved.focus*60;pomo.restSec=(saved.rest||5)*60}delete pomo.focus;delete pomo.rest; // V2.12 存档迁移
 const today=Object.assign({items:[],nextId:1,stickers:{day:'',n:0}},load(T_KEY,{}));
 let log=load(L_KEY,[]);if(!Array.isArray(log))log=[];
 const savePomo=()=>save(P_KEY,pomo),saveToday=()=>save(T_KEY,today),saveLog=()=>save(L_KEY,log);
 const LIMIT={focus:[60,99*60+59],rest:[60,30*60]};
 const secKey=()=>pomo.mode==='focus'?'focusSec':'restSec';
 const total=()=>pomo[secKey()]*1000;
 const remaining=()=>pomo.running?Math.max(0,pomo.endAt-Date.now()):pomo.left;
 const fmt=ms=>{const s=Math.ceil(ms/1000),m=Math.floor(s/60);return [String(Math.min(99,m)).padStart(2,'0'),String(s%60).padStart(2,'0')]};
 const label=sec=>{const m=Math.floor(sec/60),s=sec%60;return s?m+' 分 '+s+' 秒':m+' 分钟'};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 const hhmm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};

 // 每日奖励贴纸：做完一件小事贴一张，第二天清空。图片在 assets/stickers/。
 const REWARDS=[['mushroom','🍄'],['leaf','🍁'],['ticket','🎫'],['stamp','📮'],['coffee','☕'],['paw','🐾'],['letter','✉️'],['daisy','🌼'],['star','⭐'],['compass','🧭']];
 const stickerCount=()=>today.stickers.day===dayKey(Date.now())?today.stickers.n:0;
 function addSticker(d){const k=dayKey(Date.now());if(today.stickers.day!==k)today.stickers={day:k,n:0};today.stickers.n=clamp(today.stickers.n+d,0,REWARDS.length)}

 // 沿途 12 个小站：按当前钟点决定停哪一站（1 点樱花坡 … 12 点云朵站）。
 // 图片 assets/stations/station-01…12.webp，还没有的那站先用默认叠楼车站。
 const smallIndex=()=>log.length%SMALL_STATIONS.length;
 // 整点：列车开进当钟点的大站，停一分钟再出发（休息停站时不打断）
 let lastHour=new Date(journeyNow()).getHours(),hourTimer=0;
 setInterval(()=>{const h=new Date(journeyNow()).getHours();if(h===lastHour)return;lastHour=h;
  if(pomo.mode==='rest'&&pomo.running)return;if(trainMotion.stationKind())return;if(trainMotion.getState().phase!=='running')return;
  const i=hourIndex();trainMotion.targetSpeed(0,{station:true,kind:'big',id:i+1,name:HOUR_STATIONS[i],next:HOUR_STATIONS[(i+1)%12],img:'assets/stations/station-'+String(i+1).padStart(2,'0')+'.webp'});
  trainMotion.whistle?.(2);toast(h+' 点整 · 列车驶入'+HOUR_STATIONS[i]);
  clearTimeout(hourTimer);hourTimer=setTimeout(function go(){if(pomo.mode==='rest'&&pomo.running)return;if(window.stall?.holding?.()){hourTimer=setTimeout(go,5000);return}if(trainMotion.getState().phase==='stopped')trainMotion.targetSpeed(1);else hourTimer=setTimeout(go,5000)},75000)},5000);

 // ---------- nixie digits ----------
 const TUBES=[[104,129],[185,131],[291,141],[375,143]],COLON=[241,118,241,150];
 const nixieSVG=()=>'<svg class="nixie-digits" viewBox="0 0 480 334" aria-hidden="true"><defs><filter id="nx-glow" x="-60%" y="-60%" width="220%" height="220%">'+
  '<feGaussianBlur in="SourceAlpha" stdDeviation="9" result="w"/><feFlood flood-color="#ff7a10" flood-opacity=".9"/><feComposite in2="w" operator="in" result="wide"/>'+
  '<feGaussianBlur in="SourceAlpha" stdDeviation="2.6" result="n"/><feFlood flood-color="#ffb347"/><feComposite in2="n" operator="in" result="near"/>'+
  '<feMerge><feMergeNode in="wide"/><feMergeNode in="wide"/><feMergeNode in="near"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'+
  TUBES.map(([x,y])=>'<text class="nx-d" x="'+x+'" y="'+y+'">0</text>').join('')+
  '<circle class="nx-c" cx="'+COLON[0]+'" cy="'+COLON[1]+'" r="4.5"/><circle class="nx-c" cx="'+COLON[2]+'" cy="'+COLON[3]+'" r="4.5"/></svg>';
 const clocks=[];
 function mountClock(host){host.insertAdjacentHTML('beforeend',nixieSVG());const svg=host.lastElementChild;clocks.push({digits:[...svg.querySelectorAll('.nx-d')],colon:[...svg.querySelectorAll('.nx-c')]});return svg}
 const flat=document.querySelector('.tcar-flatbed'),cargo=flat?.querySelector('.tcargo-clock');
 if(cargo){
  cargo.src='assets/train/nixie-clock-blank.webp';
  const wrap=document.createElement('div');wrap.className='nixie-wrap tcargo';
  Object.assign(wrap.style,{left:cargo.style.left,width:cargo.style.width,bottom:cargo.style.bottom});
  cargo.replaceWith(wrap);cargo.style.cssText='position:static;display:block;width:100%';cargo.className='';wrap.append(cargo);mountClock(wrap);
 }

 // ---------- the desk panel ----------
 const UNITS=[600,60,10,1],UNIT_NAME=['十分钟','分钟','十秒','秒'];
 const chev='<svg viewBox="0 0 24 14" aria-hidden="true"><path d="M3 11 12 3l9 8"/></svg>';
 const box=document.createElement('div');box.className='carview pomo';box.hidden=true;
 box.innerHTML=`<div class="pomo-board" role="dialog" aria-modal="true" aria-labelledby="pb-title">
  <div class="pb-stickers" aria-hidden="true"></div>
  <div class="pb-head"><h2 id="pb-title">专注台</h2><span class="pb-sub">Focus Desk · 远方的我</span><button type="button" class="carview-close" aria-label="关闭">✕</button></div>
  <div class="pb-grid">
   <section class="pb-card pb-clockcard" aria-label="辉光管番茄钟">
    <div class="pb-modes" role="radiogroup" aria-label="模式"><button data-mode="focus" role="radio">专注</button><button data-mode="rest" role="radio">休息</button></div>
    <div class="pb-clock">
     <img src="assets/train/nixie-clock-blank.webp" alt="" draggable="false">
     ${TUBES.map(([x],i)=>`<div class="pb-tube" data-i="${i}" style="left:${((x-38)/480*100).toFixed(2)}%">
       <button type="button" class="pb-chev up" data-tube="${i}" data-dir="1" aria-label="加一${UNIT_NAME[i]}">${chev}</button>
       <button type="button" class="pb-chev down" data-tube="${i}" data-dir="-1" aria-label="减一${UNIT_NAME[i]}">${chev}</button></div>`).join('')}
    </div>
    <p class="pb-hint"></p>
    <p class="pb-state" aria-live="polite"></p>
    <p class="pb-task"></p>
    <div class="pb-track" aria-hidden="true"><img class="pb-flag pb-station" src="assets/train/station.webp" alt=""><div class="pb-rail"><i class="pb-fill"></i></div><div class="pb-loco"></div></div>
    <div class="pb-ctrl"><button class="pb-main" data-act="toggle">开始专注</button><button data-act="reset">重置</button><button data-act="skip">跳过</button></div>
   </section>
   <div class="pb-right">
    <section class="pb-card pb-today" aria-label="今日小事">
     <div class="pb-row"><h3>今日小事</h3><button type="button" class="pb-addbtn" data-act="add" aria-label="添加一件小事" title="添加一件小事">＋</button><span class="pb-sum"></span></div>
     <form class="pb-addrow" hidden><input type="text" maxlength="40" placeholder="写一件小事，回车添加" aria-label="新的小事"><button type="submit">添加</button><button type="button" data-act="cancel-add">完成</button></form>
     <div class="pb-tickets"><div class="pb-fan"></div></div>
    </section>
    <section class="pb-card pb-log" aria-label="今天的专注">
     <div class="pb-row"><h3>今天的专注</h3><div class="pb-stats"></div></div>
     <div class="pb-reward"><div class="pb-rhead"><span>今日贴纸</span><b class="pb-rcount"></b><span class="pb-rtip">每做完一件小事得一张，明天重新收集</span></div><div class="pb-rgrid"></div></div>
     <div class="pb-table"></div>
     <button type="button" class="pb-link" data-act="clear">清除已完成的小事</button>
    </section>
   </div>
  </div>
  <div class="pb-foot"><label class="pb-switch"><input type="checkbox" data-set="autoNext"><span></span>休息结束后自动开始下一轮</label><span class="pb-note">专注结束，列车会慢慢停站；休息结束，列车重新出发。</span></div>
 </div>`;
 stage.append(box);
 const q=s=>box.querySelector(s);
 mountClock(q('.pb-clock'));
 // 进度条上的迷你火车头：车身 + 正圆轮子（和桌面列车同一套素材与轮位）
 const MINI_W=56;
 {const sh=TRAIN_SHELLS.locomotive,H=sh.bottom+44,k=MINI_W/sh.w,box2=q('.pb-loco');
  box2.style.width=MINI_W+'px';box2.style.height=(H*k).toFixed(1)+'px';
  box2.innerHTML='<img class="pb-mini-body" src="assets/train/locomotive.webp" alt="" style="width:100%">'+
   TRAIN_CARS.locomotive.wheels.map(([fx,r,kind])=>'<img class="pb-mini-wheel" src="assets/train/wheel-'+kind+'.webp" alt="" style="left:'+((fx*sh.w-r)*k).toFixed(1)+'px;top:'+((H-2*r)*k).toFixed(1)+'px;width:'+(2*r*k).toFixed(1)+'px">').join('');}
 const stateEl=q('.pb-state'),taskEl=q('.pb-task'),mainBtn=q('.pb-main'),tickets=q('.pb-tickets'),sumEl=q('.pb-sum'),hintEl=q('.pb-hint'),
       miniWheels=[],fan=q('.pb-fan'),addRow=q('.pb-addrow'),fill=q('.pb-fill'),loco=q('.pb-loco'),stats=q('.pb-stats'),table=q('.pb-table'),rgrid=q('.pb-rgrid'),rcount=q('.pb-rcount');
 let lastFocus=null,adding=false,lastStickers=-1;

 function open(){lastFocus=document.activeElement;trainMotion?.unhover?.();box.hidden=false;requestAnimationFrame(()=>{box.classList.add('on');layoutFan()});renderAll();mainBtn.focus()}
 function close(){box.classList.remove('on');setTimeout(()=>box.hidden=true,200);lastFocus?.focus?.()}
 q('.carview-close').onclick=close;
 box.addEventListener('click',e=>{if(e.target===box)close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)close()});

 // ---------- timer ----------
 let ticker=0;
 function start(){if(pomo.running)return;window.prefetchFishCase?.();   /* V2.59.44：第一次用番茄钟就在后台预载钓鱼场 */if(pomo.left<=0)pomo.left=total();if(pomo.left>=total())pomo.startedAt=Date.now();pomo.endAt=Date.now()+pomo.left;pomo.running=true;savePomo();ensureTick();
  if(pomo.mode==='focus'&&trainMotion.getState().phase!=='running')trainMotion.targetSpeed(1);renderAll()}
 function pause(){if(!pomo.running)return;pomo.left=remaining();pomo.running=false;savePomo();renderAll()}
 function reset(){pomo.running=false;pomo.left=total();savePomo();renderAll()}
 function setMode(m,autostart){pomo.mode=m;pomo.running=false;pomo.left=total();savePomo();if(autostart)start();else renderAll()}
 function finish(){
  if(pomo.mode==='focus'){trainMotion.whistle?.(3)}else chime();
  if(pomo.mode==='focus'){
   const t=today.items.find(t=>t.id===pomo.taskId);if(t){t.pomos=(t.pomos||0)+1;saveToday()}
   log.push({at:pomo.startedAt||Date.now()-pomo.focusSec*1e3,sec:pomo.focusSec,task:t?t.text:''});log=log.slice(-500);saveLog();
   {const i=(log.length-1)%SMALL_STATIONS.length,S=SMALL_STATIONS;trainMotion.targetSpeed(0,{station:true,kind:'small',name:S[i]+'站',next:S[(i+1)%S.length]})}window.cafe?.onFocusDone?.();toast('专注完成 · 列车在'+SMALL_STATIONS[(log.length-1)%SMALL_STATIONS.length]+'站停靠，休息一下吧');setMode('rest',true);
  }else{
   trainMotion.targetSpeed(1);toast(pomo.autoNext?'休息结束 · 列车出发，下一轮开始':'休息结束 · 列车重新出发');setMode('focus',pomo.autoNext);
  }
 }
 function ensureTick(){if(!ticker)ticker=setInterval(tick,250)}
 function tick(){if(pomo.running&&remaining()<=0){pomo.running=false;pomo.left=0;finish()}renderClock();if(!pomo.running){clearInterval(ticker);ticker=0}}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});

 // ---------- per-tube adjusting ----------
 function nudge(delta){
  if(pomo.running)return;const k=secKey(),[lo,hi]=LIMIT[pomo.mode];
  pomo[k]=clamp(pomo[k]+delta,lo,hi);pomo.left=total();savePomo();renderAll();
 }
 box.querySelectorAll('.pb-chev').forEach(b=>b.addEventListener('click',()=>{nudge(UNITS[+b.dataset.tube]*+b.dataset.dir);const t=b.closest('.pb-tube');t.classList.remove('bump');void t.offsetWidth;t.classList.add('bump')}));
 q('.pb-clock').addEventListener('wheel',e=>{const t=e.target.closest('.pb-tube');if(pomo.running||!t)return;e.preventDefault();nudge(UNITS[+t.dataset.i]*(e.deltaY<0?1:-1))},{passive:false});

 // ---------- chime & toast ----------
 let ac=null;
 function chime(){if(window.sfx?.muted())return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const t=ac.currentTime;
  for(const [f,d] of [[784,0],[1047,.18]]){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.18,t+d+.02);g.gain.exponentialRampToValueAtTime(.001,t+d+1.2);o.connect(g).connect(ac.destination);o.start(t+d);o.stop(t+d+1.3)}}catch(e){}}
 const toastEl=document.createElement('div');toastEl.className='pomo-toast';toastEl.setAttribute('role','status');stage.append(toastEl);
 function toast(msg){toastEl.textContent=msg;toastEl.classList.add('on');clearTimeout(toastEl.t);toastEl.t=setTimeout(()=>toastEl.classList.remove('on'),4200)}

 // ---------- rendering ----------
 const side=document.querySelector('.side'),work=document.querySelector('.work');
 function renderClock(){
  const ms=remaining(),[m,s]=fmt(ms),txt=m+s,blink=pomo.running&&Math.floor(ms/500)%2===0,p=clamp(1-ms/total());
  for(const c of clocks){c.digits.forEach((d,i)=>{if(d.textContent!==txt[i])d.textContent=txt[i]});c.colon.forEach(o=>o.style.opacity=pomo.running&&blink?.35:1)}
  // 小火车从右往左开向车站
  fill.style.width=(p*100).toFixed(2)+'%';loco.style.left='calc('+((1-p)*100).toFixed(2)+'% - '+((1-p)*MINI_W).toFixed(1)+'px)';
  {const deg=(p*total()/1000*24)%360;loco.querySelectorAll('.pb-mini-wheel').forEach(w=>w.style.transform='rotate(-'+deg.toFixed(1)+'deg)')}
  if(side){side.querySelector('strong').textContent=m+':'+s;const bar=side.querySelector('.progressline i');if(bar)bar.style.width=(p*100).toFixed(1)+'%'}
 }
 function renderAll(){
  renderClock();
  const mode=pomo.mode==='focus'?'专注':'休息',paused=!pomo.running&&pomo.left<total();
  stateEl.textContent=pomo.running?(pomo.mode==='focus'?'专注中 · 列车正在旅行':'休息中 · 列车停靠在站台'):(paused?mode+'已暂停':'准备'+mode+' · '+label(pomo[secKey()]));
  mainBtn.textContent=pomo.running?'暂停':(paused?'继续':'开始'+mode);
  box.classList.toggle('pb-running',pomo.running);
  hintEl.textContent=pomo.running?'计时中，时间暂时不能调整':'鼠标移到每根辉光管上，用上下箭头或滚轮调整这一位';
  for(const b of box.querySelectorAll('[data-mode]'))b.setAttribute('aria-checked',String(b.dataset.mode===pomo.mode));
  q('[data-set="autoNext"]').checked=!!pomo.autoNext;
  const t=today.items.find(t=>t.id===pomo.taskId&&!t.done);
  taskEl.innerHTML=t?'正在专注 · <b>'+esc(t.text)+'</b>':'<span class="muted">点右边的小事卡片，选一件来专注</span>';
  if(side){const ps=side.querySelectorAll('p');ps[0].textContent=pomo.running?(pomo.mode==='focus'?'远方的你 · 正在专注':'远方的你 · 停站休息'):'远方的你 · 正在旅行';ps[1].textContent=t?'正在做 · '+t.text:'今日小事 · 已完成 '+today.items.filter(t=>t.done).length+' 件'}
  renderToday();renderLog();
 }
 function renderToday(){
  const items=today.items,done=items.filter(t=>t.done).length;
  sumEl.textContent=items.length?`已完成 ${done} / ${items.length}`:'';
  const order=[...items.filter(t=>!t.done),...items.filter(t=>t.done)];
  fan.innerHTML=order.length?order.map(t=>`<div class="pb-ticket c${t.id%5}${t.done?' done':''}${t.id===pomo.taskId&&!t.done?' current':''}" data-id="${t.id}" role="button" tabindex="0" aria-label="${esc(t.text)}${t.done?'，已完成':'，点击设为正在专注'}">
    <span class="pb-tno">No.${String(t.id).padStart(3,'0')}</span><p>${esc(t.text)}</p>
    <span class="pb-pomos">${t.pomos?'🍅'.repeat(Math.min(3,t.pomos))+(t.pomos>3?'×'+t.pomos:''):'<i>还没有番茄</i>'}</span>
    <button type="button" class="pb-check" data-act="check" aria-label="${t.done?'改回未完成':'标记完成'}" aria-pressed="${t.done}">✓</button>
    <button type="button" class="pb-del" data-act="del" aria-label="删除">✕</button>${t.done?'<span class="pb-stamp">完成</span>':''}</div>`).join(''):'<p class="pb-empty">点标题旁边的 ＋，写下今天的第一件小事。</p>';
  layoutFan();
  addRow.hidden=!adding;
  if(adding)addRow.querySelector('input').focus();
  if(work){const ps=work.querySelectorAll('p'),open=items.filter(t=>!t.done).slice(0,3);
   ps.forEach((p,i)=>{const t=open[i];p.innerHTML='<i></i> '+(t?esc(t.text):['写下今天的第一件小事','点平板车上的辉光钟','慢慢来'][i]);p.style.opacity=t?1:.55})}
 }
 // 扑克牌式叠放：左边的压着右边的，每张至少露出一半多
 const CARD_W=150;
 function layoutFan(){
  const cards=[...fan.querySelectorAll('.pb-ticket')],n=cards.length;if(!n)return;
  const avail=tickets.clientWidth-44,step=n>1?Math.max(CARD_W*.4,Math.min(CARD_W*.8,(avail-CARD_W)/(n-1))):0;
  cards.forEach((c,i)=>{const mid=(n-1)/2,rot=n>1?(i-mid)*Math.min(3,10/n):0;
   c.style.left=(14+i*step)+'px';c.style.setProperty('--rot',rot.toFixed(2)+'deg');c.style.setProperty('--lift',(Math.abs(i-mid)*1.4).toFixed(1)+'px');c.style.zIndex=String(n-i)});
 }
 new ResizeObserver(()=>{if(!box.hidden)layoutFan()}).observe(tickets);
 let touchLift=null;
 fan.addEventListener('pointerdown',e=>{
  const c=e.target.closest('.pb-ticket');if(!c||e.pointerType!=='touch'||e.target.closest('button'))return;
  if(touchLift!==c){fan.querySelectorAll('.lifted').forEach(x=>x.classList.remove('lifted'));c.classList.add('lifted');touchLift=c;c.dataset.skip='1'}
 });
 function streak(){
  const days=new Set(log.map(r=>dayKey(r.at)));let n=0,d=new Date();
  if(!days.has(dayKey(d)))d.setDate(d.getDate()-1);
  while(days.has(dayKey(d))){n++;d.setDate(d.getDate()-1)}return n;
 }
 function renderLog(){
  const k=dayKey(Date.now()),rows=log.filter(r=>dayKey(r.at)===k);
  const mins=Math.round(rows.reduce((a,r)=>a+(r.sec||r.min*60||0),0)/60);
  stats.innerHTML=`<span><b>${rows.length}</b> 番茄</span><span><b>${mins}</b> 分钟</span><span><b>${streak()}</b> 天连续</span>`;
  const n=stickerCount();rcount.textContent=n+' / '+REWARDS.length;
  rgrid.innerHTML=REWARDS.map(([id,em],i)=>i<n?`<span class="pb-sticker s-${id}${i===n-1&&n>lastStickers&&lastStickers>=0?' new':''}" style="--r:${((i*37)%17-8)}deg" title="第 ${i+1} 张"><img src="assets/stickers/${id}.webp" alt="" draggable="false"></span>`:'<span class="pb-slot"></span>').join('');
  lastStickers=n;
  table.innerHTML=rows.length?rows.slice(-3).reverse().map(r=>`<div class="pb-tr"><span>${hhmm(r.at)}</span><span>${r.task?esc(r.task):'<i>自由专注</i>'}</span><span>${Math.round((r.sec||r.min*60)/60)} 分钟</span></div>`).join('')
   :'<p class="pb-empty">完成一轮专注后，会记在这里。</p>';
 }

 // ---------- events ----------
 box.addEventListener('click',e=>{
  const a=e.target.closest('[data-act]'),card=e.target.closest('.pb-ticket[data-id]');
  const id=card&&+card.dataset.id,t=id&&today.items.find(t=>t.id===id);
  if(a){const act=a.dataset.act;
   if(act==='toggle')pomo.running?pause():start();
   else if(act==='reset')reset();
   else if(act==='skip'){pomo.mode==='focus'?setMode('rest',false):setMode('focus',false)}
   else if(act==='add'){adding=!adding;renderToday()}
   else if(act==='cancel-add'){adding=false;renderToday()}
   else if(act==='check'&&t){t.done=!t.done;addSticker(t.done?1:-1);if(t.done&&pomo.taskId===id&&!pomo.running)pomo.taskId=null;saveToday();savePomo();renderAll();if(t.done)toast('完成一件小事 · 得到一张贴纸')}
   else if(act==='del'&&t){today.items=today.items.filter(x=>x!==t);if(pomo.taskId===id)pomo.taskId=null;saveToday();savePomo();renderAll()}
   else if(act==='clear'){today.items=today.items.filter(t=>!t.done);saveToday();renderAll()}
   return;
  }
  if(card?.dataset.skip){delete card.dataset.skip;return}
  if(t&&!t.done){pomo.taskId=pomo.taskId===id?null:id;savePomo();renderAll()}
 });
 fan.addEventListener('keydown',e=>{const c=e.target.closest('.pb-ticket[data-id]');if(c&&e.target===c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();c.click()}});
 addRow.addEventListener('submit',e=>{e.preventDefault();const inp=addRow.querySelector('input'),text=inp.value.trim();if(!text){adding=false;renderToday();return}
  const t={id:today.nextId++,text,done:false,pomos:0};today.items.push(t);if(!pomo.taskId)pomo.taskId=t.id;inp.value='';saveToday();savePomo();adding=true;renderAll()});
 addRow.addEventListener('keydown',e=>{if(e.key==='Escape'&&adding){e.stopPropagation();adding=false;renderToday()}});
 box.querySelector('.pb-modes').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b&&b.dataset.mode!==pomo.mode)setMode(b.dataset.mode,false)});
 box.addEventListener('change',e=>{if(e.target.dataset.set==='autoNext'){pomo.autoNext=e.target.checked;savePomo()}});
 if(work){work.style.cursor='pointer';work.title='打开专注台';work.addEventListener('click',open)}
 if(side){side.style.cursor='pointer';side.title='打开专注台';side.addEventListener('click',open)}
 /* V2.59.69 番茄钟抽屉里放一个看得见的"打开专注台"按钮，不只靠鼠标悬停提示 */
 if(side){Object.assign(I18N.zh,{'pm.openDesk':'打开专注台'});Object.assign(I18N.en,{'pm.openDesk':'Open focus desk'});
  const ob=document.createElement('button');ob.type='button';ob.className='pomo-open';ob.textContent=t('pm.openDesk');ob.addEventListener('click',e=>{e.stopPropagation();open()});side.append(ob)}

 window.openPomodoro=open;window.pomodoro={start,pause,reset,nudge,state:()=>({...pomo,remaining:remaining()}),today:()=>today.items,log:()=>log,stickers:stickerCount};
 if(pomo.running){if(remaining()<=0){pomo.running=false;pomo.left=0;finish()}else ensureTick()}
 renderAll();
})();
