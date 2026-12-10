// Another Me Somewhere · 钓鱼与鱼缸：休息时间在站台钓鱼，鱼放进鱼缸车厢；点鱼缸车厢全屏看鱼游。
// 本机存储：ams-fish-v1（钓到的鱼列表）。
(()=>{
 const stage=$('stage');
 // V2.59.38 全换成淡水鱼（文件名不变，存档兼容；海鲷→鳑鲏、飞鱼→马口鱼、灯笼鱼→霓虹灯鱼，稀有：梦幻斗鱼、霓虹凤尾鱼、雪纱鱼）
 // 12 站各一种鱼（按整点大站顺序），另有 4 种稀有鱼
 const FISH=[
  ['sakura-trout','樱花鳟'],['maple-carp','红叶鲫'],['koi','锦鲤'],['mushroom-catfish','斑点鲶'],['star-fish','星斑鱼'],['striped-perch','条纹鲈'],
  ['sea-bream','鳑鲏'],['arctic-char','红点鲑'],['ice-fish','冰鳞鱼'],['flying-fish','马口鱼'],['lantern-fish','霓虹灯鱼'],['cloud-goldfish','云朵金鱼']];
 const RARE=[['golden-koi','黄金锦鲤'],['rainbow-angel','梦幻斗鱼'],['star-ray','霓虹凤尾鱼'],['gem-puffer','雪纱鱼']];
 const INFO=Object.fromEntries([...FISH.map((f,i)=>[f[0],{name:f[1],rare:false,home:HOUR_STATIONS[i]}]),...RARE.map(f=>[f[0],{name:f[1],rare:true}])]);
 const KEY='ams-fish-v1';
 let caught=[];try{caught=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(caught))caught=[]}catch(e){caught=[]}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(caught))}catch(e){}};
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const fmtDate=t=>{const d=new Date(t);return (d.getMonth()+1)+' 月 '+d.getDate()+' 日'};

 // ---------- swimmers (shared by the train tank and the full-screen view) ----------
 function makeSwimmer(host,f,size,bounds){
  const el=document.createElement('img');el.src='assets/fish/'+f.type+'.webp';el.alt=INFO[f.type]?.name||'';el.draggable=false;el.className='swim'+(INFO[f.type]?.rare?' rare':'');el.style.width=size+'px';host.append(el);
  const b=bounds();const s={el,f,size,x:Math.random()*(b.w-size),y:b.h*.12+Math.random()*(b.h*.7-size*.5),vx:(Math.random()<.5?-1:1)*(18+Math.random()*22),vy:0,ty:0,phase:Math.random()*6,turn:0,bounds};
  s.ty=s.y;return s;
 }
 function stepSwimmers(list,dt,flee){
  for(const s of list){
   const b=s.bounds(),max=b.w-s.size;
   s.phase+=dt;
   if(Math.random()<dt*.15)s.ty=b.h*.1+Math.random()*(b.h*.72-s.size*.4);
   if(flee){const dx=s.x+s.size/2-flee.x,dy=s.y+s.size*.3-flee.y,d=Math.hypot(dx,dy);if(d<160){const k=(160-d)/160;s.vx+=Math.sign(dx||1)*k*260*dt;s.ty=clamp(s.y+Math.sign(dy||1)*120*k,b.h*.05,b.h*.85-s.size*.4)}}
   const sp=Math.abs(s.vx),base=flee?28:22;s.vx=Math.sign(s.vx)*(sp+(base-sp)*Math.min(1,dt*.8));
   s.x+=s.vx*dt;s.y+=(s.ty-s.y)*Math.min(1,dt*.6);
   if(s.x<0){s.x=0;s.vx=Math.abs(s.vx)}else if(s.x>max){s.x=max;s.vx=-Math.abs(s.vx)}
   const bob=Math.sin(s.phase*2.2)*3,tilt=clamp((s.ty-s.y)*.08,-8,8);
   s.el.style.transform='translate('+s.x.toFixed(1)+'px,'+(s.y+bob).toFixed(1)+'px) scaleX('+(s.vx<0?-1:1)+') rotate('+(s.vx<0?-tilt:tilt).toFixed(1)+'deg)';
  }
 }

 // train tank: show up to 8 newest fish
 const aqCar=trainMotion?.cars.find(c=>c.key==='aquarium'),tank=aqCar?.el.tank;
 let tankFish=[];
 function fillTank(){
  if(!tank)return;tank.innerHTML='';const W=tank.offsetWidth||576,H=tank.offsetHeight||190;
  tankFish=caught.slice(-8).map(f=>makeSwimmer(tank,f,INFO[f.type]?.rare?70:62,()=>({w:W,h:H})));
  stepSwimmers(tankFish,0);
 }

 // ---------- full-screen aquarium ----------
 const sea=document.createElement('div');sea.className='fishsea';sea.hidden=true;
 sea.innerHTML='<div class="fs-water" aria-hidden="true"></div><div class="fs-fish"></div><div class="fs-bar"><b>鱼缸</b><span class="fs-count"></span><span class="fs-tip">鼠标靠近鱼会躲开，点一条鱼看它的来历 · 点空白处或按 Esc 回去</span><button type="button" class="fs-lock" aria-pressed="false">🔒 锁定成动态桌面</button></div><button type="button" class="fs-unlock">🔓 解锁</button><div class="fs-card" hidden></div><p class="fs-empty" hidden>鱼缸里还没有鱼。<br>专注结束、列车停站休息时，点站台上的鱼竿去钓一条吧。</p>';
 stage.append(sea);
 const seaFish=sea.querySelector('.fs-fish'),card=sea.querySelector('.fs-card');
 let seaList=[],pointer=null,lastFocus=null;
 function openSea(){
  lastFocus=document.activeElement;trainMotion?.unhover?.();sea.hidden=false;requestAnimationFrame(()=>sea.classList.add('on'));
  seaFish.innerHTML='';card.hidden=true;const W=()=>({w:sea.clientWidth,h:sea.clientHeight});
  seaList=caught.slice(-60).map(f=>makeSwimmer(seaFish,f,INFO[f.type]?.rare?150:120,W));
  sea.querySelector('.fs-count').textContent='共 '+caught.length+' 条'+(caught.length>60?'（显示最近 60 条）':'')+' · '+new Set(caught.map(f=>f.type)).size+' / 16 种';
  sea.querySelector('.fs-empty').hidden=caught.length>0;
 }
 function closeSea(){unlock2.hidden=true;sea.classList.remove('on');setTimeout(()=>{sea.hidden=true;seaFish.innerHTML='';seaList=[]},250);lastFocus?.focus?.()}
 document.addEventListener('pointermove',e=>{if(sea.hidden)return;const r=sea.getBoundingClientRect(),k=r.width/sea.clientWidth;pointer={x:(e.clientX-r.left)/k,y:(e.clientY-r.top)/k}});
 sea.addEventListener('pointerleave',()=>pointer=null);
 /* V2.59.24：桌面版鱼缸动态壁纸窗口在桌面图标后面，收不到鼠标；主窗口（透明、鼠标会转发过来）把鼠标的屏幕坐标
    用 BroadcastChannel 发给壁纸窗口，壁纸窗口换算成自己的坐标，鱼照样会躲 */
 const fwChan='BroadcastChannel' in window?new BroadcastChannel('ams-fishwall'):null;let fwIdle=0;
 if(fwChan){
  if(document.documentElement.classList.contains('fishwall'))fwChan.onmessage=({data:d})=>{if(!d||sea.hidden)return;const cx=d.x-window.screenX,cy=d.y-window.screenY,r=sea.getBoundingClientRect(),k=r.width/sea.clientWidth;pointer={x:(cx-r.left)/k,y:(cy-r.top)/k};clearTimeout(fwIdle);fwIdle=setTimeout(()=>pointer=null,600)};
  else addEventListener('mousemove',e=>{if(window.fishWallOn)fwChan.postMessage({x:e.screenX,y:e.screenY})},{passive:true});
 }
 // V2.55.0 锁定：鱼一直在屏幕上游，点空白、按 Esc 都不会关；右上角小按钮解锁
 const setLock=on=>{
  // V2.57.0：桌面版透明模式（Windows）锁定时，把鱼缸做成真正的动态壁纸：另开一个窗口放到桌面图标后面，这边的鱼缸关掉
  const D=window.amsDesktop;if(on&&D?.transparent&&D.fishWall&&!document.documentElement.classList.contains('fishwall')){D.fishWall(true).then(r=>{if(r&&r.ok){closeSea();window.fishWallOn=true;fwBtn.hidden=false}else{sea.classList.add('locked');unlock2.hidden=false}});return}
  sea.classList.toggle('locked',on);sea.querySelector('.fs-lock').setAttribute('aria-pressed',on);if(!on)card.hidden=true;unlock2.hidden=!on};
 /* V2.59.11：锁定后鱼缸压到 z-index:1（在舞台和右侧抽屉下面），里面的解锁按钮被盖住点不到；另放一个在 body 最上层的解锁按钮 */
 /* V2.59.16：桌面版鱼缸变成动态壁纸后，主窗口底部正中放一个「关掉鱼缸壁纸」按钮（壁纸窗口在桌面图标后面，点不到它） */
 const fwBtn=document.createElement('button');fwBtn.type='button';fwBtn.className='fs-unlock2';fwBtn.textContent='🐟 关掉鱼缸壁纸';fwBtn.hidden=true;fwBtn.onclick=()=>{window.amsDesktop?.fishWall?.(false);window.fishWallOn=false;fwBtn.hidden=true;window.sfx?.click?.()};document.body.append(fwBtn);window.fishWallBtn=fwBtn;
 const unlock2=document.createElement('button');unlock2.type='button';unlock2.className='fs-unlock2';unlock2.textContent='🔓 解锁鱼缸';unlock2.hidden=true;unlock2.onclick=()=>{setLock(false);window.sfx?.click?.()};document.body.append(unlock2);
 sea.addEventListener('click',e=>{
  if(e.target.closest('.fs-lock')){setLock(true);window.sfx?.click?.();return}
  if(e.target.closest('.fs-unlock')){setLock(false);window.sfx?.click?.();return}
  const img=e.target.closest('.swim');
  if(img){const s=seaList.find(s=>s.el===img),i=INFO[s.f.type];
   card.innerHTML=`<img src="assets/fish/${s.f.type}.webp" alt=""><div><b>${esc(i.name)}</b>${i.rare?'<em>稀有</em>':''}<p>${fmtDate(s.f.at)} 钓于${esc(s.f.station||'旅途中')}</p>${i.home?`<small>常出没于 ${esc(i.home)} 附近</small>`:'<small>在任何车站都可能偶遇</small>'}</div>`;
   card.hidden=false;return}
  if(e.target.closest('.fs-card'))return;
  if(sea.classList.contains('locked')){card.hidden=true;return}
  closeSea();
 });
 document.addEventListener('keydown',e=>{if(e.key!=='Escape'||sea.hidden)return;if(sea.classList.contains('locked')){if(!document.documentElement.classList.contains('fishwall'))setLock(false)}else closeSea()});   /* V2.59.15：锁定时 Esc 解锁 */

 // ---------- fishing ----------
 const rod=document.createElement('button');rod.type='button';rod.className='fish-rod';rod.hidden=true;rod.setAttribute('aria-label','去钓鱼');
 rod.innerHTML='<img src="assets/ui/fish-rod.webp" alt=""><span>钓鱼</span>';stage.append(rod);
 const pond=document.createElement('div');pond.className='carview fish-pond';pond.hidden=true;
 pond.innerHTML=`<div class="fp-board" role="dialog" aria-modal="true" aria-labelledby="fp-title">
  <div class="pb-head"><h2 id="fp-title">站台钓鱼</h2><span class="pb-sub fp-where"></span><button type="button" class="carview-close" aria-label="关闭">✕</button></div>
  <div class="fp-water"><div class="fp-ripples"></div><img class="fp-rod" src="assets/ui/fish-rod.webp" alt=""><svg class="fp-line" viewBox="0 0 800 380" preserveAspectRatio="none"><path d=""/></svg><img class="fp-bobber" src="assets/ui/fish-bobber.webp" alt=""><span class="fp-bang">!</span><img class="fp-catch" alt=""></div>
  <p class="fp-msg" aria-live="polite"></p>
  <div class="fp-ctrl"><button type="button" class="fp-btn">抛竿</button><img class="fp-bucket" src="assets/ui/fish-bucket.webp" alt=""></div>
 </div>`;
 stage.append(pond);
 const P=s=>pond.querySelector(s),msg=P('.fp-msg'),btn=P('.fp-btn'),bob=P('.fp-bobber'),bang=P('.fp-bang'),catchImg=P('.fp-catch'),line=P('.fp-line path');
 let fstate='idle',biteT=0,missT=0,usedThisRest=false,lastPondFocus=null;
 const ROD_TIP=[250,52],BOB=[470,210];
 function setLine(dy=0){line.setAttribute('d',`M${ROD_TIP[0]} ${ROD_TIP[1]} Q ${(ROD_TIP[0]+BOB[0])/2} ${ROD_TIP[1]+130} ${BOB[0]} ${BOB[1]+dy}`)}
 function setState(s,text){fstate=s;pond.dataset.state=s;msg.textContent=text;
  btn.textContent={idle:'抛竿',waiting:'收竿',bite:'收竿！',caught:'放进鱼缸',missed:'再抛一次',done:'好的'}[s];}
 function openPond(){
  if(usedThisRest)return;lastPondFocus=document.activeElement;trainMotion?.unhover?.();
  P('.fp-where').textContent='在 '+currentStationName()+' 的站台边';
  pond.hidden=false;requestAnimationFrame(()=>pond.classList.add('on'));setState('idle','点“抛竿”把浮漂甩进水里，等它往下一沉，马上点“收竿”。');setLine();catchImg.hidden=true;bob.hidden=true;btn.focus();
 }
 function closePond(){clearTimeout(biteT);clearTimeout(missT);pond.classList.remove('on');setTimeout(()=>pond.hidden=true,200);lastPondFocus?.focus?.();
  if(fstate==='caught'||fstate==='done'){usedThisRest=true;rod.hidden=true}else if(fstate!=='idle')setState('idle','')}
 function currentStationName(){return trainMotion?.stationName?.()||HOUR_STATIONS[hourIndex()]+'附近'}
 function cast(){
  window.sfx?.splash();setState('waiting','浮漂落水了……耐心等一等。');bob.hidden=false;line.parentNode.style.opacity=1;
  biteT=setTimeout(()=>{window.sfx?.bloop();setState('bite','浮漂沉下去了！快收竿！');missT=setTimeout(()=>{window.sfx?.plop();setState('missed','鱼溜走了……再试一次吧。');bob.hidden=true},1600)},2200+Math.random()*4200);
 }
 function reel(){
  clearTimeout(biteT);clearTimeout(missT);
  if(fstate==='waiting'){window.sfx?.plop();setState('missed','收早了，鱼还没咬钩。再试一次吧。');bob.hidden=true;return}
  const rare=Math.random()<.08,type=rare?RARE[Math.floor(Math.random()*RARE.length)][0]:FISH[hourIndex()][0];
  const f={type,at:Date.now(),station:currentStationName()};caught.push(f);save();fillTank();setTimeout(()=>window.cupCollect?.onFish(),1200);
  catchImg.src='assets/fish/'+type+'.webp';catchImg.hidden=false;bob.hidden=true;
  window.sfx?.reel();setTimeout(()=>window.sfx?.sparkle(),250);setState('caught',(rare?'✨ 稀有！':'')+'钓到了一条'+INFO[type].name+'！它会住进鱼缸车厢。');
 }
 btn.onclick=()=>{({idle:cast,waiting:reel,bite:reel,missed:cast,caught:()=>{setState('done','');closePond()},done:closePond})[fstate]()};
 P('.carview-close').onclick=closePond;
 pond.addEventListener('click',e=>{if(e.target===pond)closePond()});
 P('.fp-water').addEventListener('click',()=>{if(fstate==='waiting'||fstate==='bite')reel();else if(fstate==='idle'||fstate==='missed')cast()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pond.hidden)closePond()});

 // 休息时间（列车在小站停靠）出现鱼竿；每次休息钓一次
 function syncRod(){
  const st=window.pomodoro?.state?.(),resting=st&&st.mode==='rest'&&st.running;
  if(!resting)usedThisRest=false;
  rod.hidden=!(resting&&!usedThisRest);
 }
 setInterval(syncRod,1000);syncRod();
 rod.onclick=()=>{if(usedThisRest)return;if(window.openFishCase)window.openFishCase();else openPond()};   /* V2.59.9：番茄钟休息钓鱼改用旅行箱钓鱼场 */

 // ---------- animation loop ----------
 let last=0;
 function frame(t){
  if(last&&!seaList.length&&fstate!=='waiting'&&fstate!=='bite'&&t-last<(trainMotion?.frameGap?.()||0)-4){requestAnimationFrame(frame);return}   /* V2.59.47：只有鱼缸里的鱼在游时跟列车同帧率 */
  const dt=last?Math.min(.05,(t-last)/1000):0;last=t;
  if(!reduce){if(tankFish.length)stepSwimmers(tankFish,dt);if(seaList.length)stepSwimmers(seaList,dt,pointer)}
  if(fstate==='waiting'||fstate==='bite'){const dy=fstate==='bite'?14+Math.sin(t/60)*4:Math.sin(t/420)*3;bob.style.transform='translate(-50%,'+dy.toFixed(1)+'px)';setLine(dy)}
  const busy=(!reduce&&((tankFish.length&&tank&&tank.isConnected&&tank.getClientRects().length)||seaList.length))||fstate==='waiting'||fstate==='bite';
  if(busy)requestAnimationFrame(frame);else setTimeout(()=>requestAnimationFrame(frame),300);   /* V2.59.47 省电：没鱼要动时每 0.3 秒看一眼，不再每帧跑 */
 }
 requestAnimationFrame(frame);
 fillTank();

 window.openAquarium=openSea;window.openFishing=openPond;
 // 鱼缸动态壁纸窗口（桌面版另开的那个窗口，地址带 ?fishwall=1）：只显示鱼缸
 if(/[?&]fishwall=1/.test(location.search)){document.documentElement.classList.add('fishwall');const go=()=>{openSea();sea.classList.add('locked')};if(document.readyState==='complete')setTimeout(go,300);else addEventListener('load',()=>setTimeout(go,300))}
 /* V2.59.69 没有鱼缸车厢时，钓到的鱼只能放进水桶：最多 3 条，满了只能换掉其中一条（ams-bucket-v1）。买了鱼缸车厢就照常放进鱼缸 */
 let bucket=[];try{bucket=JSON.parse(localStorage.getItem('ams-bucket-v1')||'[]')||[]}catch{}
 const hasTank=()=>typeof OWNED_CARS==='undefined'||OWNED_CARS.includes('aquarium');
 window.amsFish={caught:()=>caught,info:INFO,hasTank,bucket:()=>bucket.slice(),BUCKET:3,
  pick(){return Math.random()<.08?RARE[Math.floor(Math.random()*RARE.length)][0]:FISH[hourIndex()][0]},   /* 和原来站台钓鱼一样：本站的鱼，8% 稀有 */
  add(type,replace){if(!hasTank()){if(bucket.length<3)bucket.push(type);else if(replace>=0&&replace<3)bucket[replace]=type;else return;try{localStorage.setItem('ams-bucket-v1',JSON.stringify(bucket))}catch{}}
   caught.push({type,at:Date.now(),station:currentStationName()});save();fillTank();setTimeout(()=>window.cupCollect?.onFish(),1200);const st=window.pomodoro?.state?.();if(st&&st.mode==='rest'&&st.running){usedThisRest=true;rod.hidden=true}}};
})();
