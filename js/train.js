// Another Me Somewhere · 列车：分层车厢、程序轮子与连杆、蒸汽、视差、Dock 式悬停放大。
const trainMotion=(()=>{
 const farEl=$('far'),nearEl=$('near'),railEl=document.querySelector('.railscene .rail'),tunnelEl=$('tunnel'),button=$('pause'),label=document.querySelector('.journeylabel');
 const scene=document.querySelector('.railscene'),host=$('newtrain');
 const svgNS='http://www.w3.org/2000/svg',reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const mod=(v,n)=>((v%n)+n)%n;
 const STAGE_W=1440,MARGIN=48,WHEEL_LINE=24,GAP=14,MAX_ZOOM=2.0,GROUND=96,RAIL_TILE=133.5;// RAIL_TILE：铁轨图 assets/roadside/rail.webp 一块的显示宽度

 // ---------- build cars ----------
 const cars=TRAIN_ORDER.map(key=>{
  const shell=TRAIN_SHELLS[key],cfg=TRAIN_CARS[key],H=shell.bottom+44;
  const el=document.createElement('div');el.className='tcar tcar-'+key;el.dataset.car=key;
  el.style.width=shell.w+'px';el.style.height=H+'px';
  el.setAttribute('role','button');el.tabIndex=0;el.setAttribute('aria-label',key==='flatbed'?'辉光管番茄钟，点击打开':key==='aquarium'?'鱼缸车厢，点击全屏看鱼':cfg.name+'，点击进入');
  const img=document.createElement('img');img.className='tshell';img.src=cfg.img||'assets/train/'+key+'.webp';img.alt='';img.draggable=false;
  img.style.width=shell.w+'px';img.style.height=shell.h+'px';el.append(img);
  if(cfg.opening){
   const [x0,y0,x1,y1]=cfg.opening,room=document.createElement('div');room.className='troom';
   Object.assign(room.style,{left:x0+'px',top:y0+'px',width:(x1-x0)+'px',height:(y1-y0)+'px'});
   trainWalls.render(room,key);
   for(const [kind,pose,x,b,sc] of cfg.pets||[]){
    const p=document.createElement('img');p.src='assets/pets/'+kind+'-'+pose+'.webp';p.alt='';p.draggable=false;p.className='tfurn tpet';
    p.style.left=(x-x0)+'px';p.style.bottom=(y1-b)+'px';p.style.transform='scale('+sc+')';room.append(p);
   }
   trainLayout.render(room,key);el.append(room);el.room=room;
  }
  if(cfg.tank){const [a,b,c,d]=cfg.tank,tk=document.createElement('div');tk.className='ttank';Object.assign(tk.style,{left:a+'px',top:b+'px',width:(c-a)+'px',height:(d-b)+'px'});el.append(tk);el.tank=tk}
  for(const [name,src,x,b,w] of cfg.cargo||[]){
   const c=document.createElement('img');c.src='assets/'+src;c.alt='';c.draggable=false;c.className='tcargo tcargo-'+name;
   c.style.left=x+'px';c.style.width=w+'px';c.style.bottom=(H-b)+'px';el.append(c);
  }
  const wheels=(cfg.wheels||[[.17,40,'small'],[.30,40,'small'],[.70,40,'small'],[.83,40,'small']]).map(([fx,r,kind])=>{
   const w=document.createElement('img');w.src='assets/train/wheel-'+kind+'.webp';w.alt='';w.draggable=false;w.className='twheel';
   Object.assign(w.style,{left:(fx*shell.w-r)+'px',top:(H-2*r)+'px',width:2*r+'px',height:2*r+'px'});el.append(w);return {el:w,r,fx};
  });
  let rod=null,steam=null;
  if(cfg.rod){
   const [a,b]=cfg.rod.map(i=>wheels[i]);rod=document.createElement('div');rod.className='trod';
   Object.assign(rod.style,{left:(a.fx*shell.w)+'px',width:((b.fx-a.fx)*shell.w)+'px',top:(H-a.r-8)+'px'});el.append(rod);rod.r=a.r;
  }
  if(cfg.chimney){
   steam=document.createElementNS(svgNS,'svg');steam.setAttribute('class','tsteam');steam.setAttribute('viewBox','0 0 '+shell.w+' '+H);
   steam.innerHTML='<defs><g id="steam-cloud"><path d="M-16 4C-21-1-16-9-9-10C-9-18 3-21 8-12C16-16 23-8 19-2C27 6 15 15 8 11C2 18-10 15-12 9C-19 12-23 6-16 4Z" fill="#f4f1e9" stroke="#fff" stroke-width="4.3" stroke-linejoin="round"/><path d="M-12 5Q-6 10 1 7Q7 13 15 6M-8-7Q-3-13 3-10" fill="none" stroke="#d9d9d4" stroke-width="1.4" stroke-linecap="round" opacity=".85"/></g></defs><g class="steam-particles"></g>';
   el.append(steam);
  }
  host.append(el);
  return {key,el,shell,cfg,wheels,rod,steam,s:0,x:0,base:0};
 });

 trainLayout.onChange(key=>{const c=cars.find(c=>c.key===key);if(c?.el.room)trainLayout.render(c.el.room,key)});
 trainWalls.onChange(key=>{const c=cars.find(c=>c.key===key);if(c?.el.room)trainWalls.render(c.el.room,key)});

 // ---------- layout & Dock magnification ----------
 function chain(scales){
  const xs=[];let x=0;
  for(let i=0;i<cars.length;i++){
   if(i){const p=cars[i-1],c=cars[i];x+=p.shell.hookR[0]*scales[i-1]-c.shell.hookL[0]*scales[i]-GAP*(scales[i-1]+scales[i])/2}
   xs.push(x);
  }
  const last=cars.length-1;return {xs,width:xs[last]+cars[last].shell.w*scales[last]};
 }
 const unit=chain(cars.map(()=>1)).width;
 // widest the chain can get when fully magnified (at scale 1), so the base scale leaves room for the Dock effect
 const widest=(()=>{const b=chain(cars.map(()=>1)),sg=cars[2].shell.w*1.15;let w=0;
  for(let i=0;i<cars.length;i++){const m=b.xs[i]+cars[i].shell.w/2;w=Math.max(w,chain(cars.map((c,j)=>{const d=(b.xs[j]+c.shell.w/2-m)/sg;return 1+(MAX_ZOOM-1)*Math.exp(-d*d)})).width)}
  return w})();
 const s0=Math.min(.24,(STAGE_W-16)/widest,(STAGE_W-2*MARGIN)/unit);
 const baseLayout=chain(cars.map(()=>s0));
 const left0=(STAGE_W-baseLayout.width)/2;
 cars.forEach((c,i)=>{c.base=left0+baseLayout.xs[i]+c.shell.w*s0/2});
 const sigma=cars[2].shell.w*s0*1.15;
 let hover=0,hoverGoal=0,mx=0,focus=null,zoomRaf=0,zoomLast=0;

 function layout(){
  const scales=cars.map(c=>{const d=(mx-c.base)/sigma;return s0*(1+(MAX_ZOOM-1)*hover*Math.exp(-d*d))});
  const L=chain(scales),frac=clamp((mx-left0)/baseLayout.width);let left=left0-(L.width-baseLayout.width)*frac;
  if(L.width<=STAGE_W-16)left=Math.min(Math.max(left,8),STAGE_W-8-L.width);
  scene.style.zIndex=hover>.02?'30':'';
  cars.forEach((c,i)=>{
   c.s=scales[i];c.x=left+L.xs[i];
   c.el.style.transform='translate('+c.x.toFixed(2)+'px,0) scale('+c.s.toFixed(4)+')';
   c.el.style.zIndex=String(10+Math.round((c.s/s0-1)*20));
  });
 }
 function zoomFrame(now){
  zoomRaf=0;const dt=zoomLast?Math.min(.05,(now-zoomLast)/1000):.016;zoomLast=now;
  hover+=(hoverGoal-hover)*Math.min(1,dt*(reduce?60:9));
  if(Math.abs(hoverGoal-hover)<.002)hover=hoverGoal;
  layout();
  if(hover!==hoverGoal)zoomRaf=requestAnimationFrame(zoomFrame);else zoomLast=0;
 }
 function zoomTo(goal){hoverGoal=goal;if(!zoomRaf){zoomLast=0;zoomRaf=requestAnimationFrame(zoomFrame)}}
 function stageX(clientX){const r=scene.getBoundingClientRect();return (clientX-r.left)*STAGE_W/r.width}
 function inBand(e){
  const r=scene.getBoundingClientRect(),k=r.width/STAGE_W,y=r.bottom-e.clientY,x=stageX(e.clientX);
  const lo=cars[0].x-20,hi=cars[cars.length-1].x+cars[cars.length-1].shell.w*cars[cars.length-1].s+20;
  return y>=0&&y<=(WHEEL_LINE+(hover>.5?190:110))*k&&x>=lo&&x<=hi;
 }
 document.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return;
  if(intro)return;if(inBand(e)){mx=stageX(e.clientX);zoomTo(1);if(!zoomRaf)layout()}else if(hoverGoal)zoomTo(0);
 });
 document.addEventListener('pointerleave',()=>zoomTo(0));
 for(const c of cars){
  c.el.addEventListener('click',e=>{
   if(e.pointerType==='touch'||c.touchPending){ // touch: first tap magnifies, second tap enters
    if(focus!==c){focus=c;mx=c.base;zoomTo(1);return}
   }
   (c.key==='flatbed'?window.openPomodoro?.('focus'):c.key==='aquarium'?window.openAquarium?.():c.key==='cafe'&&window.openCafe?window.openCafe():c.key==='greenhouse'&&window.openCarView?window.openCarView('greenhouse'):c.key==='lab'&&window.openLab?window.openLab():window.openCarView?.(c.key));
  });
  c.el.addEventListener('pointerdown',e=>{c.touchPending=e.pointerType==='touch'});
  c.el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();(c.key==='flatbed'?window.openPomodoro?.('focus'):c.key==='aquarium'?window.openAquarium?.():c.key==='cafe'&&window.openCafe?window.openCafe():c.key==='greenhouse'&&window.openCarView?window.openCarView('greenhouse'):c.key==='lab'&&window.openLab?window.openLab():window.openCarView?.(c.key))}});
  c.el.addEventListener('focus',()=>{mx=c.base;zoomTo(1)});
  c.el.addEventListener('blur',()=>{if(!c.el.matches(':hover'))zoomTo(0)});
 }
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest('.tcar')){focus=null;zoomTo(0)}});

 // ---------- motion ----------
 const loco=cars[0],smokeRoot=loco.steam.querySelector('.steam-particles'),[chx,chy]=loco.cfg.chimney,K=5.5;
 // 开场仪式：铁轨从屏幕下方升起，列车从右边隧道驶入并滑到原位，同时窗外景色开始滚动。
 const INTRO_RISE=1.4,INTRO_DRIVE=6,INTRO_D=STAGE_W-left0+30;
 let intro=reduce?null:{t:0,px:INTRO_D,ground:0,puffT:0,whistled:false};
 if(intro){scene.style.transform='translateY(210px)';host.style.transform='translateX('+INTRO_D+'px)'}
 let tunnelCyc=null,tunnelAt=0;
 let speed=intro?0:1,dist=0,goal=1,phase='running',elapsed=0,from=1,duration=0,hold=0,burst=[],particles=[],regular=.7,last=0,handle=0;
 const pool=Array.from({length:18},()=>{const e=document.createElementNS(svgNS,'use');e.setAttribute('href','#steam-cloud');e.style.display='none';smokeRoot.append(e);return e});
 function puff(strength){if(reduce)return;const el=pool.find(e=>e.style.display==='none');if(!el)return;const i=particles.length;el.style.display='';particles.push({el,age:0,life:2.3+strength*.65,size:.36+strength*.18+(i%3)*.045,dx:19+strength*27,dy:26+strength*11,twist:(i%2?1:-1)*7})}
 function status(){button.textContent=goal===0?'继续列车':'暂停列车';button.setAttribute('aria-pressed',String(goal===0));const msg={running:'慢慢旅行',braking:'缓慢减速中…',stopped:'列车已停靠',starting:'列车启动中…'}[phase];label.textContent='● ON THE RAIL · '+msg+(stationDist!==null&&stationName&&phase!=='running'?' · '+stationName:'')}
 // 小车站：番茄钟专注结束时从左边驶入，与车头对齐后停下；出发后向右退出画面。
 let stationW=280;const stationEl=document.createElement('div');stationEl.className='tstation';stationEl.style.width=stationW+'px';
 // 叠楼车站（station-big.webp，900×714）：楼前大招牌写本站名，雨棚吊牌写下一站
 stationEl.innerHTML='<img class="st-img" src="assets/train/station-big.webp" alt="" draggable="false"><span class="st-main" style="left:8.89%;top:53.22%;width:44.00%;height:7.00%"></span><span class="st-next" style="left:64.44%;top:69.05%;width:13.78%;height:4.20%"></span>';
 scene.insertBefore(stationEl,host);
 // 汽笛：两音和弦 + 蒸汽噪声，进站开始减速时响一声
 let wac=null;
 function whistle(times=1){if(reduce||window.sfx?.muted())return;try{wac=wac||new (window.AudioContext||window.webkitAudioContext)();if(wac.state==='suspended')wac.resume();
  for(let k=0;k<times;k++){const t=wac.currentTime+k*1.05,len=times>1?.75:1.4,out=wac.createGain();out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(.09,t+.06);out.gain.setValueAtTime(.09,t+len-.35);out.gain.exponentialRampToValueAtTime(.001,t+len);out.connect(wac.destination);
   for(const f of [523,659,784]){const o=wac.createOscillator();o.type='triangle';o.frequency.setValueAtTime(f*.96,t);o.frequency.linearRampToValueAtTime(f,t+.1);o.connect(out);o.start(t);o.stop(t+len+.05)}
   const n=wac.createBuffer(1,Math.ceil(wac.sampleRate*len),wac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.35;const ns=wac.createBufferSource(),bp=wac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2400;bp.Q.value=.8;ns.buffer=n;ns.connect(bp).connect(out);ns.start(t)}}catch(e){}}
 let stationDist=null,pendingBrake=false,stationName='',stationKind='';
 // 两种车站：small 番茄钟途经的小站（station.webp）；big 整点大站（station-big.webp 或 assets/stations/station-NN.webp）
 const SMALL_SIGNS={main:[46.4,44.6,20,7.6],next:[84.2,42.5,10.9,5.3]},BIG_SIGNS={main:[8.89,53.22,44,7],next:[64.44,69.05,13.78,4.2]};
 function setupStation(opt){if(opt.kind==='big'&&opt.img){const v=window.amsEco?.stationImg?.(opt.name,opt.img);if(v){opt.img=v.img;opt.signKey=v.sign}}   /* V2.59.55：车站按修缮等级换图（简陋/翻新/两层） */
  const im=stationEl.querySelector('.st-img'),m=stationEl.querySelector('.st-main'),nx=stationEl.querySelector('.st-next');
  const place=u=>[[m,u.main],[nx,u.next]].forEach(([el,r])=>{if(!r){el.style.display='none';return}el.style.display='';Object.assign(el.style,{left:r[0]+'%',top:r[1]+'%',width:r[2]+'%',height:r[3]+'%'})});
  stationKind=opt.kind==='big'?'big':'small';stationEl.classList.toggle('small',stationKind==='small');
  if(stationKind==='small'){stationW=230;im.onerror=null;im.src='assets/train/station.webp';place(SMALL_SIGNS)}
  else{const SG=window.STATION_SIGNS||{},sg=opt.signKey?SG[opt.signKey]:SG[opt.id],use=sg&&opt.img?sg:BIG_SIGNS;stationW=Math.round(280*(sg&&opt.img&&sg.w||1));   /* V2.59.62：翻修扩建版更宽，按站名牌同大换算宽度 */
   im.onerror=()=>{im.onerror=null;im.src='assets/train/station-big.webp';place(BIG_SIGNS)};im.src=sg&&opt.img?opt.img:'assets/train/station-big.webp';place(use)}
  stationEl.style.width=stationW+'px';
  m.textContent=opt.name||'';nx.textContent=opt.next?'→ '+opt.next:'';stationName=opt.name||'';
 }
 const stationX=()=>cars[0].base-cars[0].shell.w*s0/2+70;
 function targetSpeed(v,opt){finishIntro();
  if(v===0&&opt?.station){ // 先保持速度让车站从画面左边外驶入，剩下刚好一段刹车距离时再开始减速
   setupStation(opt);
   if(speed<.02){stationDist=dist;goal=0;speed=0;phase='stopped';status();wake();return}
   stationDist=dist+Math.max(speed*3.1*speed/2,(stationX()+stationW+30)/GROUND);pendingBrake=true;label.textContent='● ON THE RAIL · 即将进站…';wake();return}
  pendingBrake=false;goal=v;from=speed;elapsed=0;hold=v===1&&speed<.06?.38:0;duration=(v===0?3.1:4.0)*Math.abs(v-speed);duration=Math.max(.18,duration);phase=v===0?'braking':'starting';if(v===1){burst=[0,.19,.41,.68];puff(1);burst.shift();if(from<.06)whistle(1)}else burst=[];status();wake()}
 function finishIntro(){if(!intro)return;intro=null;scene.style.transform='';speed=Math.max(speed,1);phase='running';status()}
 function stepIntro(dt){
  intro.t+=dt;const t=intro.t,rise=smooth(clamp(t/INTRO_RISE));scene.style.transform=rise<1?'translateY('+((1-rise)*210).toFixed(1)+'px)':'';
  const p=clamp((t-INTRO_RISE-.25)/INTRO_DRIVE),x=INTRO_D*(1-p)*(1-p);
  if(p>0&&!intro.whistled){intro.whistled=true;whistle(1);puff(1)}
  intro.ground+=intro.px-x;intro.px=x;speed=smooth(p);dist+=dt*speed;
  if(p>0){intro.puffT-=dt*(1+3*(1-p));if(intro.puffT<=0){puff(.5+.5*(1-p));intro.puffT+=.55}}
  label.textContent=p>0?'● ON THE RAIL · 列车驶来…':'● ON THE RAIL · 铺设铁轨…';
  if(p>=1)finishIntro();
 }
 function step(dt){
  if(intro){stepIntro(dt);for(const q of particles){q.age+=dt;let f=clamp(q.age/q.life);if(f>=1){q.el.style.display='none';continue}const o=Math.min(1,f*11)*(1-smooth((f-.58)/.42));q.el.setAttribute('transform','translate('+(chx+K*q.dx*f*f).toFixed(2)+' '+(chy-K*(q.dy*f+10*f*f)).toFixed(2)+') rotate('+(q.twist*f).toFixed(2)+') scale('+(K*q.size*(.58+1.1*f)).toFixed(3)+')');q.el.setAttribute('opacity',o.toFixed(3))}particles=particles.filter(q=>q.age<q.life);return}
  if(pendingBrake&&stationDist-dist<=speed*(3.1*speed)/2){pendingBrake=false;targetSpeed(0)}
  if(phase==='braking'||phase==='starting'){
    elapsed+=dt;
    if(phase==='starting'){while(burst.length&&elapsed>=burst[0]){burst.shift();puff(1)}}
    const f=clamp((elapsed-hold)/duration);const previous=speed;speed=from+(goal-from)*smooth(f);
    dist+=dt*(previous+speed)/2;
    if(f>=1){speed=goal;phase=goal?'running':'stopped';if(!goal&&stationDist!==null)stationDist=dist;status()}
  }else dist+=dt*speed;
  if(speed>.12){regular-=dt*speed;if(regular<=0){puff(.35+speed*.2);regular+=1.4}}
  for(const p of particles){p.age+=dt;let f=clamp(p.age/p.life);if(f>=1){p.el.style.display='none';continue}const opacity=Math.min(1,f*11)*(1-smooth((f-.58)/.42));p.el.setAttribute('transform','translate('+(chx+K*p.dx*f*f).toFixed(2)+' '+(chy-K*(p.dy*f+10*f*f)).toFixed(2)+') rotate('+(p.twist*f).toFixed(2)+') scale('+(K*p.size*(.58+1.1*f)).toFixed(3)+')');p.el.setAttribute('opacity',opacity.toFixed(3))}
  particles=particles.filter(p=>p.age<p.life);
 }
 function render(){
  if(stationDist!==null){const x=stationX()-(stationDist-dist)*GROUND;if(x>STAGE_W+40){stationDist=null;stationEl.style.display='none'}else{stationEl.style.display='block';stationEl.style.transform='translateX('+x.toFixed(1)+'px)'}}
  tunnelEl.style.opacity=stationDist!==null?'0':'';
  farEl.style.transform='translateX('+(-1440+mod(dist*1440/34,1440))+'px)';nearEl.style.transform='translateX('+(-1440+mod(dist*GROUND,1440))+'px)';{const rx=mod(dist*GROUND,RAIL_TILE);if(railEl.parentElement.classList.contains('rs-on'))railEl.style.setProperty('--rx',rx.toFixed(1)+'px');else railEl.style.backgroundPosition=rx+'px 0'}   /* V2.59.47：铁轨用 transform 平移，不再每帧重画 */window.roadside?.(dist);{const G=window.stageGap||0,span=1680+2*G,v=(dist+14)*GROUND,cyc=Math.floor(v/span);tunnelEl.style.transform='translateX('+(-225-G+mod(v,span))+'px)';
   // V2.55.0：隧道大约十分钟才出现一次，其余几圈藏起来
   if(cyc!==tunnelCyc){tunnelCyc=cyc;const now=Date.now(),show=now-tunnelAt>=600000;if(show)tunnelAt=now;tunnelEl.style.visibility=show?'':'hidden'}}
  host.style.transform=(intro?'translateX('+intro.px.toFixed(1)+'px) ':'')+'translateY('+(-.65*(1-Math.cos(dist*2*Math.PI/1.8))/2*speed)+'px)';
  for(const c of cars){
   for(const w of c.wheels){const deg=-((dist*GROUND+(intro?intro.ground:0))/(w.r*s0))*180/Math.PI;w.el.style.transform='rotate('+(deg%360).toFixed(2)+'deg)';w.deg=deg}
   if(c.rod){const a=c.wheels[0].deg*Math.PI/180,cr=c.rod.r*.5;c.rod.style.transform='translate('+(cr*Math.cos(a)).toFixed(2)+'px,'+(cr*Math.sin(a)).toFixed(2)+'px)'}
  }
 }
 /* V2.59.47 省电：平时 30 帧；2 分钟没操作且窗口不在前台时 12 帧；页面隐藏时浏览器本来就暂停 */
 let actAt=performance.now();for(const ev of ['pointermove','pointerdown','wheel','keydown','touchstart'])addEventListener(ev,()=>{actAt=performance.now()},{passive:true,capture:true});
 const frameGap=()=>performance.now()-actAt>120000&&!document.hasFocus()?1000/12:1000/30;
 function frame(now){handle=0;if(last&&now-last<frameGap()-4){handle=requestAnimationFrame(frame);return}const dt=last?Math.min(.1,Math.max(0,(now-last)/1000)):0;last=now;step(dt*.5*(journey.boosting()?1.8:1));render();/* V2.57.1：整体行驶速度降一半 */if(phase!=='stopped'||particles.length)handle=requestAnimationFrame(frame);else last=0}
 function wake(){if(!handle){last=0;handle=requestAnimationFrame(frame)}}
 button.onclick=()=>targetSpeed(1-goal);status();if(intro)label.textContent='● ON THE RAIL · 铺设铁轨…';layout();render();wake();
 return {whistle,stationName:()=>stationDist!==null?stationName:'',stationKind:()=>stationDist!==null?stationKind:'',getState:()=>({speed,dist,phase,particles:particles.length,hover,scales:cars.map(c=>+c.s.toFixed(3))}),targetSpeed,step,render,cars,hoverAt:x=>{mx=x;zoomTo(1)},unhover:()=>zoomTo(0),baseScale:s0,frameGap};
})();
