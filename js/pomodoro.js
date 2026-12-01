// Another Me Somewhere · 专注台：辉光管番茄钟 + 今日小事 + 今天的专注记录。
// 本机存储：ams-pomo-v1（计时与设置）、ams-today-v1（今日小事）、ams-pomo-log-v1（专注记录）。
(()=>{
 const stage=$('stage');
 const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
 const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const P_KEY='ams-pomo-v1',T_KEY='ams-today-v1',L_KEY='ams-pomo-log-v1';
 const pomo=Object.assign({mode:'focus',focus:25,rest:5,running:false,endAt:0,left:25*60e3,taskId:null,autoNext:false,startedAt:0},load(P_KEY,{}));
 const today=Object.assign({items:[],nextId:1},load(T_KEY,{}));
 let log=load(L_KEY,[]);if(!Array.isArray(log))log=[];
 const savePomo=()=>save(P_KEY,pomo),saveToday=()=>save(T_KEY,today),saveLog=()=>save(L_KEY,log);
 const LIMIT={focus:[1,90],rest:[1,30]};
 const total=()=>pomo[pomo.mode]*60e3;
 const remaining=()=>pomo.running?Math.max(0,pomo.endAt-Date.now()):pomo.left;
 const fmt=ms=>{const s=Math.ceil(ms/1000),m=Math.floor(s/60);return [String(Math.min(99,m)).padStart(2,'0'),String(s%60).padStart(2,'0')]};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 const hhmm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};

 // ---------- nixie digits (train clock + desk clock share this) ----------
 const TUBES=[[104,129],[185,131],[291,141],[375,143]],COLON=[241,118,241,150];
 const nixieSVG=()=>'<svg class="nixie-digits" viewBox="0 0 480 334" aria-hidden="true"><defs><filter id="nx-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'+
  TUBES.map(([x,y],i)=>'<text class="nx-d" x="'+x+'" y="'+y+'">0</text>').join('')+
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
 const box=document.createElement('div');box.className='carview pomo';box.hidden=true;
 box.innerHTML=`<div class="pomo-board" role="dialog" aria-modal="true" aria-labelledby="pb-title">
  <div class="pb-stickers" aria-hidden="true"></div>
  <div class="pb-head"><h2 id="pb-title">专注台</h2><span class="pb-sub">Focus Desk · 远方的我</span><button type="button" class="carview-close" aria-label="关闭">✕</button></div>
  <div class="pb-grid">
   <section class="pb-card pb-clockcard" aria-label="辉光管番茄钟">
    <div class="pb-modes" role="radiogroup" aria-label="模式"><button data-mode="focus" role="radio">专注</button><button data-mode="rest" role="radio">休息</button></div>
    <div class="pb-clock">
     <img src="assets/train/nixie-clock-blank.webp" alt="" draggable="false">
     <div class="pb-adjust" aria-label="调整分钟">
      <button type="button" class="pb-tri up" data-step="5" aria-label="加 5 分钟"></button>
      <div class="pb-dial" tabindex="0" role="spinbutton" aria-label="分钟，滚动或上下拖动调整"></div>
      <button type="button" class="pb-tri down" data-step="-5" aria-label="减 5 分钟"></button>
     </div>
    </div>
    <p class="pb-hint"></p>
    <p class="pb-state" aria-live="polite"></p>
    <p class="pb-task"></p>
    <div class="pb-track" aria-hidden="true"><div class="pb-rail"><i class="pb-fill"></i></div><img class="pb-loco" src="assets/train/locomotive.webp" alt=""><span class="pb-flag">站</span></div>
    <div class="pb-ctrl"><button class="pb-main" data-act="toggle">开始专注</button><button data-act="reset">重置</button><button data-act="skip">跳过</button></div>
   </section>
   <div class="pb-right">
    <section class="pb-card pb-today" aria-label="今日小事">
     <div class="pb-row"><h3>今日小事</h3><button type="button" class="pb-addbtn" data-act="add" aria-label="添加一件小事" title="添加一件小事">＋</button><span class="pb-sum"></span></div>
     <form class="pb-addrow" hidden><input type="text" maxlength="40" placeholder="写一件小事，回车添加" aria-label="新的小事"><button type="submit">添加</button><button type="button" data-act="cancel-add">完成</button></form>
     <div class="pb-tickets"><div class="pb-fan"></div></div>
    </section>
    <section class="pb-card pb-log" aria-label="今天的专注记录">
     <div class="pb-row"><h3>今天的专注</h3><span class="pb-spacer"></span><button type="button" class="pb-link" data-act="clear">清除已完成的小事</button></div>
     <div class="pb-stats"></div>
     <div class="pb-table"></div>
    </section>
   </div>
  </div>
  <div class="pb-foot"><label class="pb-switch"><input type="checkbox" data-set="autoNext"><span></span>休息结束后自动开始下一轮</label><span class="pb-note">专注结束，列车会慢慢停站；休息结束，列车重新出发。</span></div>
 </div>`;
 stage.append(box);
 const q=s=>box.querySelector(s);
 mountClock(q('.pb-clock'));
 const stateEl=q('.pb-state'),taskEl=q('.pb-task'),mainBtn=q('.pb-main'),tickets=q('.pb-tickets'),sumEl=q('.pb-sum'),hintEl=q('.pb-hint'),
       fan=q('.pb-fan'),addRow=q('.pb-addrow'),fill=q('.pb-fill'),loco=q('.pb-loco'),stats=q('.pb-stats'),table=q('.pb-table'),dial=q('.pb-dial'),adjust=q('.pb-adjust');
 let lastFocus=null,adding=false;

 function open(){lastFocus=document.activeElement;window.trainMotion?.unhover?.();box.hidden=false;requestAnimationFrame(()=>{box.classList.add('on');layoutFan()});renderAll();mainBtn.focus()}
 function close(){box.classList.remove('on');setTimeout(()=>box.hidden=true,200);lastFocus?.focus?.()}
 q('.carview-close').onclick=close;
 box.addEventListener('click',e=>{if(e.target===box)close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)close()});

 // ---------- timer ----------
 let ticker=0;
 function start(){if(pomo.running)return;if(pomo.left<=0)pomo.left=total();if(pomo.left>=total())pomo.startedAt=Date.now();pomo.endAt=Date.now()+pomo.left;pomo.running=true;savePomo();ensureTick();
  if(pomo.mode==='focus'&&trainMotion.getState().phase!=='running')trainMotion.targetSpeed(1);renderAll()}
 function pause(){if(!pomo.running)return;pomo.left=remaining();pomo.running=false;savePomo();renderAll()}
 function reset(){pomo.running=false;pomo.left=total();savePomo();renderAll()}
 function setMode(m,autostart){pomo.mode=m;pomo.running=false;pomo.left=total();savePomo();if(autostart)start();else renderAll()}
 function finish(){
  chime();
  if(pomo.mode==='focus'){
   const t=today.items.find(t=>t.id===pomo.taskId);if(t){t.pomos=(t.pomos||0)+1;saveToday()}
   log.push({at:pomo.startedAt||Date.now()-pomo.focus*60e3,min:pomo.focus,task:t?t.text:''});log=log.slice(-500);saveLog();
   trainMotion.targetSpeed(0);toast('专注完成 · 列车慢慢停站，休息一下吧');setMode('rest',true);
  }else{
   trainMotion.targetSpeed(1);toast(pomo.autoNext?'休息结束 · 列车出发，下一轮开始':'休息结束 · 列车重新出发');setMode('focus',pomo.autoNext);
  }
 }
 function ensureTick(){if(!ticker)ticker=setInterval(tick,250)}
 function tick(){if(pomo.running&&remaining()<=0){pomo.running=false;pomo.left=0;finish()}renderClock();if(!pomo.running){clearInterval(ticker);ticker=0}}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});

 // ---------- adjusting minutes on the tubes ----------
 function nudge(step){
  if(pomo.running)return;const [lo,hi]=LIMIT[pomo.mode];
  pomo[pomo.mode]=Math.round(clamp(pomo[pomo.mode]+step,lo,hi));pomo.left=total();savePomo();renderAll();
  dial.classList.remove('bump');void dial.offsetWidth;dial.classList.add('bump');
 }
 q('.pb-clock').addEventListener('wheel',e=>{if(pomo.running||!e.target.closest('.pb-adjust'))return;e.preventDefault();nudge(e.deltaY<0?1:-1)},{passive:false});
 let drag=null;
 dial.addEventListener('pointerdown',e=>{if(pomo.running)return;drag={y:e.clientY,acc:0};dial.setPointerCapture(e.pointerId)});
 dial.addEventListener('pointermove',e=>{if(!drag)return;const k=q('.pb-clock').getBoundingClientRect().height/334,dy=(drag.y-e.clientY)/k;drag.y=e.clientY;drag.acc+=dy;
  while(drag.acc>=14){nudge(1);drag.acc-=14}while(drag.acc<=-14){nudge(-1);drag.acc+=14}});
 const endDrag=()=>drag=null;dial.addEventListener('pointerup',endDrag);dial.addEventListener('pointercancel',endDrag);
 dial.addEventListener('keydown',e=>{const s={ArrowUp:1,ArrowDown:-1,PageUp:5,PageDown:-5}[e.key];if(s){e.preventDefault();nudge(s)}});
 box.querySelectorAll('.pb-tri').forEach(b=>b.addEventListener('click',()=>nudge(+b.dataset.step)));

 // ---------- chime & toast ----------
 let ac=null;
 function chime(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const t=ac.currentTime;
  for(const [f,d] of [[784,0],[1047,.18]]){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.18,t+d+.02);g.gain.exponentialRampToValueAtTime(.001,t+d+1.2);o.connect(g).connect(ac.destination);o.start(t+d);o.stop(t+d+1.3)}}catch(e){}}
 const toastEl=document.createElement('div');toastEl.className='pomo-toast';toastEl.setAttribute('role','status');stage.append(toastEl);
 function toast(msg){toastEl.textContent=msg;toastEl.classList.add('on');clearTimeout(toastEl.t);toastEl.t=setTimeout(()=>toastEl.classList.remove('on'),4200)}

 // ---------- rendering ----------
 const side=document.querySelector('.side'),work=document.querySelector('.work');
 function renderClock(){
  const ms=remaining(),[m,s]=fmt(ms),txt=m+s,blink=pomo.running&&Math.floor(ms/500)%2===0,p=clamp(1-ms/total());
  for(const c of clocks){c.digits.forEach((d,i)=>{if(d.textContent!==txt[i])d.textContent=txt[i]});c.colon.forEach(o=>o.style.opacity=pomo.running&&blink?.35:1)}
  fill.style.width=(p*100).toFixed(2)+'%';loco.style.left='calc('+(p*100).toFixed(2)+'% - '+(p*54).toFixed(1)+'px)';
  if(side){side.querySelector('strong').textContent=m+':'+s;const bar=side.querySelector('.progressline i');if(bar)bar.style.width=(p*100).toFixed(1)+'%'}
 }
 function renderAll(){
  renderClock();
  const label=pomo.mode==='focus'?'专注':'休息',paused=!pomo.running&&pomo.left<total();
  stateEl.textContent=pomo.running?(pomo.mode==='focus'?'专注中 · 列车正在旅行':'休息中 · 列车停靠在站台'):(paused?label+'已暂停':'准备'+label+' · '+pomo[pomo.mode]+' 分钟');
  mainBtn.textContent=pomo.running?'暂停':(paused?'继续':'开始'+label);
  box.classList.toggle('pb-running',pomo.running);
  hintEl.textContent=pomo.running?'计时中，时间暂时不能调整':'在分钟管上滚动滚轮或上下拖动 ±1 分钟，点黄铜三角 ±5 分钟';
  dial.setAttribute('aria-valuenow',pomo[pomo.mode]);dial.setAttribute('aria-valuetext',pomo[pomo.mode]+' 分钟');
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
  fan.innerHTML=order.length?order.map((t,i)=>`<div class="pb-ticket c${t.id%5}${t.done?' done':''}${t.id===pomo.taskId&&!t.done?' current':''}" data-id="${t.id}" role="button" tabindex="0" aria-label="${esc(t.text)}${t.done?'，已完成':'，点击设为正在专注'}">
    <span class="pb-tno">No.${String(t.id).padStart(3,'0')}</span><p>${esc(t.text)}</p>
    <span class="pb-pomos">${t.pomos?'🍅'.repeat(Math.min(4,t.pomos))+(t.pomos>4?' ×'+t.pomos:''):'<i>还没有番茄</i>'}</span>
    <button type="button" class="pb-check" data-act="check" aria-label="${t.done?'改回未完成':'标记完成'}" aria-pressed="${t.done}">✓</button>
    <button type="button" class="pb-del" data-act="del" aria-label="删除">✕</button>${t.done?'<span class="pb-stamp">完成</span>':''}</div>`).join(''):'<p class="pb-empty">点标题旁边的 ＋，写下今天的第一件小事。</p>';
  layoutFan();
  addRow.hidden=!adding;
  if(adding)addRow.querySelector('input').focus();
  if(work){const ps=work.querySelectorAll('p'),open=items.filter(t=>!t.done).slice(0,3);
   ps.forEach((p,i)=>{const t=open[i];p.innerHTML='<i></i> '+(t?esc(t.text):['写下今天的第一件小事','点平板车上的辉光钟','慢慢来'][i]);p.style.opacity=t?1:.55})}
 }
 // fanned "hand of cards": each ticket shows at least ~55% of itself
 const CARD_W=150;
 function layoutFan(){
  const cards=[...fan.querySelectorAll('.pb-ticket')],n=cards.length;if(!n){fan.style.width='';return}
  const avail=tickets.clientWidth-44,step=n>1?Math.max(CARD_W*.4,Math.min(CARD_W*.8,(avail-CARD_W)/(n-1))):0;
  fan.style.width=(CARD_W+step*(n-1)+30)+'px';
  cards.forEach((c,i)=>{const mid=(n-1)/2,rot=n>1?(i-mid)*Math.min(3,10/n):0;
   c.style.left=(14+i*step)+'px';c.style.setProperty('--rot',rot.toFixed(2)+'deg');c.style.setProperty('--lift',(Math.abs(i-mid)*1.4).toFixed(1)+'px');c.style.zIndex=String(i+1)});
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
  const mins=rows.reduce((a,r)=>a+r.min,0);
  stats.innerHTML=`<div><b>${rows.length}</b><span>今日番茄</span></div><div><b>${mins}</b><span>专注分钟</span></div><div><b>${streak()}</b><span>连续天数</span></div>`;
  table.innerHTML=rows.length?'<div class="pb-tr pb-th"><span>开始</span><span>小事</span><span>时长</span></div>'+rows.slice().reverse().map(r=>`<div class="pb-tr"><span>${hhmm(r.at)}</span><span>${r.task?esc(r.task):'<i>自由专注</i>'}</span><span>${r.min} 分钟</span></div>`).join('')
   :'<p class="pb-empty">今天还没有完成的番茄。完成一轮专注后，会记在这里。</p>';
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
   else if(act==='check'&&t){t.done=!t.done;if(t.done&&pomo.taskId===id&&!pomo.running)pomo.taskId=null;saveToday();savePomo();renderAll()}
   else if(act==='del'&&t){today.items=today.items.filter(x=>x!==t);if(pomo.taskId===id)pomo.taskId=null;saveToday();savePomo();renderAll()}
   else if(act==='clear'){today.items=today.items.filter(t=>!t.done);saveToday();renderAll()}
   return;
  }
  if(card?.dataset.skip){delete card.dataset.skip;return}
  if(t&&!t.done){pomo.taskId=pomo.taskId===id?null:id;savePomo();renderAll()}
 });
 tickets.addEventListener('keydown',e=>{const c=e.target.closest('.pb-ticket[data-id]');if(c&&e.target===c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();c.click()}});
 addRow.addEventListener('submit',e=>{e.preventDefault();const inp=addRow.querySelector('input'),text=inp.value.trim();if(!text){adding=false;renderToday();return}
  const t={id:today.nextId++,text,done:false,pomos:0};today.items.push(t);if(!pomo.taskId)pomo.taskId=t.id;inp.value='';saveToday();savePomo();adding=true;renderAll()});
 addRow.addEventListener('keydown',e=>{if(e.key==='Escape'&&adding){e.stopPropagation();adding=false;renderToday()}});
 box.querySelector('.pb-modes').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b&&b.dataset.mode!==pomo.mode)setMode(b.dataset.mode,false)});
 box.addEventListener('change',e=>{if(e.target.dataset.set==='autoNext'){pomo.autoNext=e.target.checked;savePomo()}});
 if(work){work.style.cursor='pointer';work.title='打开专注台';work.addEventListener('click',open)}
 if(side){side.style.cursor='pointer';side.title='打开专注台';side.addEventListener('click',open)}

 window.openPomodoro=open;window.pomodoro={start,pause,reset,nudge,state:()=>({...pomo,remaining:remaining()}),today:()=>today.items,log:()=>log};
 if(pomo.running){if(remaining()<=0){pomo.running=false;pomo.left=0;finish()}else ensureTick()}
 renderAll();
})();
