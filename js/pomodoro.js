// Another Me Somewhere · 辉光管番茄钟 + 今日小事。
// 状态保存在本机浏览器：ams-pomo-v1（计时）和 ams-today-v1（今日小事）。
(()=>{
 const stage=$('stage');
 const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
 const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const P_KEY='ams-pomo-v1',T_KEY='ams-today-v1';
 const pomo=Object.assign({mode:'focus',focus:25,rest:5,running:false,endAt:0,left:25*60e3,taskId:null,done:0},load(P_KEY,{}));
 const today=Object.assign({items:[],nextId:1},load(T_KEY,{}));
 const savePomo=()=>save(P_KEY,pomo),saveToday=()=>save(T_KEY,today);
 const total=()=>(pomo.mode==='focus'?pomo.focus:pomo.rest)*60e3;
 const remaining=()=>pomo.running?Math.max(0,pomo.endAt-Date.now()):pomo.left;
 const fmt=ms=>{const s=Math.ceil(ms/1000),m=Math.floor(s/60);return [String(Math.min(99,m)).padStart(2,'0'),String(s%60).padStart(2,'0')]};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

 // ---------- nixie digits (shared by the train clock and the popup) ----------
 const TUBES=[[104,129],[185,131],[291,141],[375,143]],COLON=[241,118,241,150];
 function nixieSVG(){
  return '<svg class="nixie-digits" viewBox="0 0 480 334" aria-hidden="true"><defs><filter id="nx-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'+
   TUBES.map(([x,y],i)=>'<text class="nx-d" data-i="'+i+'" x="'+x+'" y="'+y+'">0</text>').join('')+
   '<circle class="nx-c" cx="'+COLON[0]+'" cy="'+COLON[1]+'" r="4.5"/><circle class="nx-c" cx="'+COLON[2]+'" cy="'+COLON[3]+'" r="4.5"/></svg>';
 }
 const clocks=[];
 function mountClock(host){host.insertAdjacentHTML('beforeend',nixieSVG());const svg=host.lastElementChild;clocks.push({svg,digits:[...svg.querySelectorAll('.nx-d')],colon:[...svg.querySelectorAll('.nx-c')]});return svg}

 // train flatbed: swap to the blank clock and overlay live digits
 const flat=document.querySelector('.tcar-flatbed'),cargo=flat?.querySelector('.tcargo-clock');
 if(cargo){
  cargo.src='assets/train/nixie-clock-blank.webp';
  const wrap=document.createElement('div');wrap.className='nixie-wrap tcargo';
  Object.assign(wrap.style,{left:cargo.style.left,width:cargo.style.width,bottom:cargo.style.bottom});
  cargo.replaceWith(wrap);cargo.style.cssText='position:static;display:block;width:100%';cargo.className='';wrap.append(cargo);mountClock(wrap);
 }

 // ---------- popup ----------
 const box=document.createElement('div');box.className='carview pomo';box.hidden=true;
 box.innerHTML=`<div class="carview-card pomo-card" role="dialog" aria-modal="true" aria-labelledby="pomo-title">
  <div class="carview-head"><div class="pomo-tabs" role="tablist"><button role="tab" id="pomo-title" data-tab="focus" aria-selected="true">专注</button><button role="tab" data-tab="today" aria-selected="false">今日小事 <b class="pomo-count"></b></button></div><button type="button" class="carview-close" aria-label="关闭">✕</button></div>
  <section class="pomo-pane" data-pane="focus">
   <div class="pomo-clock"><img src="assets/train/nixie-clock-blank.webp" alt=""></div>
   <p class="pomo-state" aria-live="polite"></p>
   <p class="pomo-task"></p>
   <div class="pomo-modes" role="radiogroup" aria-label="模式"><button data-mode="focus" role="radio">专注</button><button data-mode="rest" role="radio">休息</button></div>
   <div class="pomo-ctrl"><button class="pomo-main" data-act="toggle">开始专注</button><button data-act="reset">重置</button><button data-act="skip">跳过</button></div>
   <div class="pomo-set"><label>专注 <input type="number" min="1" max="90" data-set="focus"> 分钟</label><label>休息 <input type="number" min="1" max="30" data-set="rest"> 分钟</label></div>
   <p class="pomo-note">专注结束时，列车会慢慢减速停站，休息时间开始；休息结束，列车重新出发。</p>
  </section>
  <section class="pomo-pane" data-pane="today" hidden>
   <form class="today-add"><input type="text" maxlength="60" placeholder="写下一件今天想做的小事" aria-label="新的小事"><button type="submit">添加</button></form>
   <ul class="today-list"></ul>
   <div class="today-foot"><span class="today-sum"></span><button type="button" data-act="clear">清除已完成</button></div>
  </section></div>`;
 stage.append(box);
 const q=s=>box.querySelector(s);
 const popClock=mountClock(q('.pomo-clock'));
 const stateEl=q('.pomo-state'),taskEl=q('.pomo-task'),mainBtn=q('.pomo-main'),list=q('.today-list'),sumEl=q('.today-sum'),countEl=q('.pomo-count');
 let lastFocus=null;

 function setTab(t){
  for(const b of box.querySelectorAll('[data-tab]'))b.setAttribute('aria-selected',String(b.dataset.tab===t));
  for(const p of box.querySelectorAll('.pomo-pane'))p.hidden=p.dataset.pane!==t;
  if(t==='today')q('.today-add input').focus();
 }
 function open(tab){lastFocus=document.activeElement;window.trainMotion?.unhover?.();box.hidden=false;requestAnimationFrame(()=>box.classList.add('on'));setTab(tab||'focus');renderAll();if(tab!=='today')mainBtn.focus()}
 function close(){box.classList.remove('on');setTimeout(()=>box.hidden=true,200);lastFocus?.focus?.()}
 q('.carview-close').onclick=close;
 box.addEventListener('click',e=>{if(e.target===box)close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)close()});
 box.querySelector('.pomo-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)setTab(b.dataset.tab)});

 // ---------- timer ----------
 let ticker=0;
 function start(){if(pomo.running)return;if(pomo.left<=0)pomo.left=total();pomo.endAt=Date.now()+pomo.left;pomo.running=true;savePomo();ensureTick();
  if(pomo.mode==='focus'&&trainMotion.getState().phase!=='running')trainMotion.targetSpeed(1);renderAll()}
 function pause(){if(!pomo.running)return;pomo.left=remaining();pomo.running=false;savePomo();renderAll()}
 function reset(){pomo.running=false;pomo.left=total();savePomo();renderAll()}
 function setMode(m,autostart){pomo.mode=m;pomo.running=false;pomo.left=total();savePomo();if(autostart)start();else renderAll()}
 function finish(){
  chime();
  if(pomo.mode==='focus'){
   pomo.done++;const t=today.items.find(t=>t.id===pomo.taskId);if(t){t.pomos=(t.pomos||0)+1;saveToday()}
   trainMotion.targetSpeed(0);toast('专注完成 · 列车慢慢停站，休息一下吧');setMode('rest',true);
  }else{
   trainMotion.targetSpeed(1);toast('休息结束 · 列车重新出发');setMode('focus',false);
  }
 }
 function ensureTick(){if(!ticker)ticker=setInterval(tick,250)}
 function tick(){if(pomo.running&&remaining()<=0){pomo.running=false;pomo.left=0;finish()}renderClock();if(!pomo.running){clearInterval(ticker);ticker=0}}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});

 // ---------- chime & toast ----------
 let ac=null;
 function chime(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const t=ac.currentTime;
  for(const [f,d] of [[784,0],[1047,.18]]){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.18,t+d+.02);g.gain.exponentialRampToValueAtTime(.001,t+d+1.2);o.connect(g).connect(ac.destination);o.start(t+d);o.stop(t+d+1.3)}}catch(e){}}
 const toastEl=document.createElement('div');toastEl.className='pomo-toast';toastEl.setAttribute('role','status');stage.append(toastEl);
 function toast(msg){toastEl.textContent=msg;toastEl.classList.add('on');clearTimeout(toastEl.t);toastEl.t=setTimeout(()=>toastEl.classList.remove('on'),4200)}

 // ---------- rendering ----------
 const side=document.querySelector('.side'),work=document.querySelector('.work');
 function renderClock(){
  const ms=remaining(),[m,s]=fmt(ms),txt=m+s,blink=pomo.running&&Math.floor(ms/500)%2===0;
  for(const c of clocks){c.digits.forEach((d,i)=>{if(d.textContent!==txt[i])d.textContent=txt[i]});c.colon.forEach(o=>o.style.opacity=pomo.running?(blink?.35:1):1);c.svg.classList.toggle('rest',pomo.mode==='rest')}
  if(side){side.querySelector('strong').textContent=m+':'+s;const bar=side.querySelector('.progressline i');if(bar)bar.style.width=(100*(1-ms/total())).toFixed(1)+'%'}
 }
 function renderAll(){
  renderClock();
  const label=pomo.mode==='focus'?'专注':'休息';
  stateEl.textContent=pomo.running?(pomo.mode==='focus'?'专注中 · 列车正在旅行':'休息中 · 列车停靠在站台'):(pomo.left<total()?label+'已暂停':'准备'+label);
  mainBtn.textContent=pomo.running?'暂停':(pomo.left<total()?'继续':'开始'+label);
  for(const b of box.querySelectorAll('[data-mode]'))b.setAttribute('aria-checked',String(b.dataset.mode===pomo.mode));
  q('[data-set="focus"]').value=pomo.focus;q('[data-set="rest"]').value=pomo.rest;
  const t=today.items.find(t=>t.id===pomo.taskId&&!t.done);
  taskEl.innerHTML=t?'正在专注：<b>'+esc(t.text)+'</b>':'<span class="muted">可以在“今日小事”里选一件来专注</span>';
  if(side){side.querySelectorAll('p')[0].textContent=pomo.running?(pomo.mode==='focus'?'远方的你 · 正在专注':'远方的你 · 停站休息'):'远方的你 · 正在旅行';side.querySelectorAll('p')[1].textContent=t?'正在做 · '+t.text:'今日小事 · 已完成 '+today.items.filter(t=>t.done).length+' 件'}
  renderToday();
 }
 function renderToday(){
  const items=today.items;
  list.innerHTML=items.length?items.map(t=>`<li data-id="${t.id}" class="${t.done?'done':''}${t.id===pomo.taskId&&!t.done?' current':''}"><label><input type="checkbox" ${t.done?'checked':''}><span>${esc(t.text)}</span></label>${t.pomos?`<em title="已完成的番茄">${'●'.repeat(Math.min(6,t.pomos))}${t.pomos>6?'+':''}</em>`:''}${t.done?'':`<button type="button" data-act="focus-on" aria-label="专注这件：${esc(t.text)}">专注这件</button>`}<button type="button" data-act="del" aria-label="删除：${esc(t.text)}">✕</button></li>`).join(''):'<li class="empty">还没有小事。写下一件，慢慢来。</li>';
  const done=items.filter(t=>t.done).length;sumEl.textContent=items.length?`已完成 ${done} / ${items.length}`:'';countEl.textContent=items.length?(items.length-done||''):'';
  if(work){const ps=work.querySelectorAll('p'),open=items.filter(t=>!t.done).slice(0,3);
   ps.forEach((p,i)=>{const t=open[i];p.innerHTML='<i></i> '+(t?esc(t.text):['写下今天的第一件小事','点平板车上的辉光钟','慢慢来'][i]);p.style.opacity=t?1:.55})}
 }
 box.addEventListener('click',e=>{
  const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act,li=a.closest('li'),id=li&&+li.dataset.id;
  if(act==='toggle')pomo.running?pause():start();
  else if(act==='reset')reset();
  else if(act==='skip'){pomo.running=false;pomo.mode==='focus'?setMode('rest',false):setMode('focus',false)}
  else if(act==='del'){today.items=today.items.filter(t=>t.id!==id);if(pomo.taskId===id)pomo.taskId=null;saveToday();savePomo();renderAll()}
  else if(act==='focus-on'){pomo.taskId=id;savePomo();if(pomo.mode!=='focus')setMode('focus',false);setTab('focus');start()}
  else if(act==='clear'){today.items=today.items.filter(t=>!t.done);saveToday();renderAll()}
 });
 box.querySelector('.pomo-modes').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b&&b.dataset.mode!==pomo.mode)setMode(b.dataset.mode,false)});
 box.addEventListener('change',e=>{
  const s=e.target.closest('[data-set]');
  if(s){const k=s.dataset.set,v=Math.round(clamp(+s.value||1,1,k==='focus'?90:30));pomo[k]=v;if(!pomo.running&&pomo.mode===(k==='focus'?'focus':'rest'))pomo.left=total();savePomo();renderAll();return}
  if(e.target.type==='checkbox'){const id=+e.target.closest('li').dataset.id,t=today.items.find(t=>t.id===id);if(t){t.done=e.target.checked;saveToday();renderAll()}}
 });
 q('.today-add').addEventListener('submit',e=>{e.preventDefault();const inp=q('.today-add input'),text=inp.value.trim();if(!text)return;today.items.push({id:today.nextId++,text,done:false,pomos:0});inp.value='';saveToday();renderAll()});
 if(work){work.style.cursor='pointer';work.title='打开今日小事';work.addEventListener('click',()=>open('today'))}
 if(side){side.style.cursor='pointer';side.title='打开番茄钟';side.addEventListener('click',()=>open('focus'))}

 window.openPomodoro=open;window.pomodoro={start,pause,reset,state:()=>({...pomo,remaining:remaining()}),today:()=>today.items};
 if(pomo.running){if(remaining()<=0){pomo.running=false;pomo.left=0;finish()}else ensureTick()}
 renderAll();
})();
