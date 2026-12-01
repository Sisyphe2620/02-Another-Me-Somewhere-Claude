// Another Me Somewhere · 车厢内部视图：点击车厢后放大显示，可撸猫撸狗。
(()=>{
 const stage=$('stage');
 const overlay=document.createElement('div');overlay.className='carview';overlay.hidden=true;
 overlay.innerHTML='<div class="carview-card" role="dialog" aria-modal="true" aria-labelledby="carview-title"><div class="carview-head"><h2 id="carview-title"></h2><button type="button" class="carview-close" aria-label="关闭">✕</button></div><div class="carview-body"><div class="carview-car"></div></div><div class="carview-walls" hidden><span class="wl-label">背景墙</span><div class="wl-list" role="radiogroup" aria-label="背景墙"></div></div><p class="carview-tip" aria-live="polite"></p></div>';
 stage.append(overlay);
 const title=overlay.querySelector('h2'),body=overlay.querySelector('.carview-car'),tip=overlay.querySelector('.carview-tip'),closeBtn=overlay.querySelector('.carview-close');
 const SOON={clock:'辉光管番茄钟：下一步就做，点它会弹出计时窗口。',notebook:'今日小事：下一步就做，点它会打开任务清单。','library-shelf':'书柜：以后每本书都能绑定网址或 PDF。','tv-cart':'游戏机：以后每张游戏卡都能存一个网页游戏。',arcade:'街机：以后可以放你喜欢的网页小游戏。'};
 const TIPS={living:'把鼠标放在小猫小狗身上轻轻来回移动，就能撸它们。',flatbed:'平板货车载着辉光管时钟，点它就是番茄钟。'};
 let pets=[],lastFocus=null,curKey=null,curRoom=null;
 const wallsBar=overlay.querySelector('.carview-walls'),wallList=overlay.querySelector('.wl-list');
 function renderWallPicker(key){
  const cfg=TRAIN_CARS[key];wallsBar.hidden=!cfg.wallRect;if(!cfg.wallRect)return;
  const cur=trainWalls.get(key);
  wallList.innerHTML=TRAIN_WALLS.map(w=>'<button type="button" role="radio" class="wl-item" data-wall="'+w.id+'" aria-checked="'+(w.id===cur)+'"><i'+(w.id?' style="background-image:url(assets/walls/'+w.id+'.webp)"':' class="wl-none"')+'></i><span>'+w.name+'</span></button>').join('');
 }
 wallList.addEventListener('click',e=>{const b=e.target.closest('[data-wall]');if(!b||!curKey)return;trainWalls.set(curKey,b.dataset.wall);if(curRoom)trainWalls.render(curRoom,curKey);renderWallPicker(curKey)});

 function build(key){
  const shell=TRAIN_SHELLS[key],cfg=TRAIN_CARS[key],H=shell.bottom+44;
  const extra=Math.max(0,...(cfg.cargo||[]).map(([,,,b,w])=>w*334/480-b+10));
  const fit=Math.min(1.12,1080/shell.w,540/(H+extra));
  body.innerHTML='';body.style.width=shell.w*fit+'px';body.style.height=(H+extra)*fit+'px';
  const car=document.createElement('div');car.className='cv-car';car.style.width=shell.w+'px';car.style.height=H+'px';car.style.transform='scale('+fit+')';
  car.style.top=extra*fit+'px';
  const img=document.createElement('img');img.src='assets/train/'+key+'.webp';img.alt='';img.style.width=shell.w+'px';car.append(img);
  if(cfg.opening){
   const [x0,y0,x1,y1]=cfg.opening,room=document.createElement('div');room.className='troom';
   Object.assign(room.style,{left:x0+'px',top:y0+'px',width:(x1-x0)+'px',height:(y1-y0)+'px'});
   trainWalls.render(room,key);
   for(const [name,x,b] of cfg.items||[]){
    const f=document.createElement('img');f.src='assets/furniture/'+key+'/'+name+'.webp';f.alt='';f.draggable=false;f.className='tfurn';f.dataset.item=name;
    f.style.left=(x-x0)+'px';f.style.bottom=(y1-b)+'px';room.append(f);
   }
   pets=(cfg.pets||[]).map(([kind,pose,x,b,sc])=>{
    const p=document.createElement('img');p.src='assets/pets/'+kind+'-'+pose+'.webp';p.alt=kind==='cat'?'小奶猫':'小奶狗';p.draggable=false;p.className='tfurn tpet cv-pet';
    p.style.left=(x-x0)+'px';p.style.bottom=(y1-b)+'px';p.style.transform='scale('+sc+')';room.append(p);
    return {el:p,kind,idle:pose,state:'idle',timer:0,lastHeart:0,room};
   });
   car.append(room);curRoom=room;
  }else{pets=[];curRoom=null}
  for(const [name,src,x,b,w] of cfg.cargo||[]){
   const c=document.createElement('img');c.src='assets/'+src;c.alt='辉光管时钟';c.draggable=false;c.className='tcargo cv-click';c.dataset.item=name;
   c.style.left=x+'px';c.style.width=w+'px';c.style.bottom=(H-b)+'px';car.append(c);
  }
  body.append(car);
  curKey=key;renderWallPicker(key);
  title.textContent=cfg.name;tip.textContent=TIPS[key]||'家具以后可以自由替换和摆放。';
  for(const el of car.querySelectorAll('[data-item]'))if(SOON[el.dataset.item]){el.classList.add('cv-click');el.tabIndex=0;el.setAttribute('role','button')}
 }
 function setPose(p,pose){const src='assets/pets/'+p.kind+'-'+pose+'.webp';if(!p.el.src.endsWith(src))p.el.src=src}
 function heart(p,e){
  const now=performance.now();if(now-p.lastHeart<260)return;p.lastHeart=now;
  const h=document.createElement('span');h.className='cv-heart';h.textContent=Math.random()<.5?'♥':'♡';
  const r=p.room.getBoundingClientRect(),k=r.width/p.room.offsetWidth;
  h.style.left=((e.clientX-r.left)/k)+'px';h.style.top=((e.clientY-r.top)/k-20)+'px';p.room.append(h);setTimeout(()=>h.remove(),1100);
 }
 function pet(p,e){
  clearTimeout(p.timer);p.state='petted';setPose(p,'petted');p.el.classList.add('purr');heart(p,e);
  p.timer=setTimeout(()=>{p.state='happy';setPose(p,'happy');p.el.classList.remove('purr');p.timer=setTimeout(()=>{p.state='idle';setPose(p,p.idle)},1600)},700);
 }
 body.addEventListener('pointermove',e=>{const p=pets.find(p=>p.el===e.target);if(p)pet(p,e)});
 body.addEventListener('click',e=>{
  const p=pets.find(p=>p.el===e.target);if(p){pet(p,e);return}
  const it=e.target.closest('[data-item]');if(it?.dataset.item==='clock'){close();window.openPomodoro?.('focus');return}if(it&&SOON[it.dataset.item])tip.textContent=SOON[it.dataset.item];
 });
 body.addEventListener('keydown',e=>{const it=e.target.closest('[data-item]');if(it&&(e.key==='Enter'||e.key===' ')&&SOON[it.dataset.item]){e.preventDefault();tip.textContent=SOON[it.dataset.item]}});
 function open(key){lastFocus=document.activeElement;trainMotion.unhover?.();build(key);overlay.hidden=false;requestAnimationFrame(()=>overlay.classList.add('on'));closeBtn.focus()}
 function close(){overlay.classList.remove('on');pets.forEach(p=>clearTimeout(p.timer));setTimeout(()=>{overlay.hidden=true;body.innerHTML=''},200);lastFocus?.focus?.()}
 closeBtn.onclick=close;
 overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.hidden)close()});
 window.openCarView=open;window.closeCarView=close;
})();
