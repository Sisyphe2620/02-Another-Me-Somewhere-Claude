// Another Me Somewhere · 车厢内部视图：放大显示车厢；撸猫撸狗、宠物走动；摆放家具（拖动、翻转、收起、从家具箱添加）。
(()=>{
 const stage=$('stage');
 const overlay=document.createElement('div');overlay.className='carview';overlay.hidden=true;
 overlay.innerHTML='<div class="carview-card" role="dialog" aria-modal="true" aria-labelledby="carview-title"><div class="carview-head"><h2 id="carview-title"></h2><button type="button" class="cv-edit" aria-pressed="false">摆放家具</button><button type="button" class="carview-close" aria-label="关闭">✕</button></div>'+
  '<div class="carview-body"><div class="carview-car"></div></div>'+
  '<div class="cv-tools" hidden><span class="cv-sel">点选或拖动家具</span><button type="button" data-tool="flip">翻转</button><button type="button" data-tool="front">放到最前</button><button type="button" data-tool="back">放到最后</button><button type="button" data-tool="remove">收起</button><span class="cv-sp"></span><button type="button" data-tool="reset">恢复默认</button></div>'+
  '<div class="cv-tray" hidden><div class="cv-tabs" role="tablist"></div><div class="cv-items"></div></div>'+
  '<div class="carview-walls" hidden><span class="wl-label">背景墙</span><div class="wl-list" role="radiogroup" aria-label="背景墙"></div></div><div class="carview-walls carview-liv" hidden><span class="wl-label"></span><div class="wl-list lv-list" role="radiogroup"></div></div><p class="carview-tip" aria-live="polite"></p></div>';
 stage.append(overlay);
 const q=s=>overlay.querySelector(s);
 const title=q('h2'),body=q('.carview-car'),tip=q('.carview-tip'),closeBtn=q('.carview-close'),editBtn=q('.cv-edit'),tools=q('.cv-tools'),tray=q('.cv-tray'),tabs=q('.cv-tabs'),trayItems=q('.cv-items'),selLabel=q('.cv-sel');
 const SOON={'sorting-cabinet':'家书','stamp-board':'家书','library-shelf':'书柜','tv-cart':'游戏机',arcade:'街机',telescope:'望远镜'},OPENERS={telescope:()=>window.openWallpapers?.(),'library-shelf':()=>window.openLibrary?.(),'tv-cart':()=>window.openArcade?.(),arcade:()=>window.openArcade?.(),chalkboard:()=>window.openCafe?.(),'sorting-cabinet':()=>window.openHomeLetters?.(),'stamp-board':()=>window.openHomeLetters?.(),counter:()=>window.openCafe?.()};
 const TIPS={entertainment:'点大书架打开书柜，点电视游戏机或街机打开游戏机。',locomotive:'火车头：锅炉烧得正旺，驾驶室里有仪表、操纵杆和司机座椅。',living:'把鼠标放在小猫小狗身上轻轻来回移动，就能撸它们。',flatbed:'平板货车载着辉光管时钟，点它就是番茄钟。'};
 const ROOM_NAMES={bedroom:'卧室',living:'起居室',postal:'邮政',observation:'观景',cafe:'咖啡',greenhouse:'温室',lab:'实验室',entertainment:'娱乐室'};
 let pets=[],lastFocus=null,curKey=null,curRoom=null,fit=1,editing=false,layout=[],sel=-1,trayTab=null;

 // ---------- background wall picker ----------
 const wallsBar=q('.carview-walls'),wallList=q('.wl-list');
 function renderWallPicker(key){
  const cfg=TRAIN_CARS[key];wallsBar.hidden=!cfg.wallRect;if(!cfg.wallRect)return;
  const cur=trainWalls.get(key);
  const E=window.amsEco;wallList.innerHTML=TRAIN_WALLS.map(w=>{const own=!E||E.wallOwned(key,w.id);return '<button type="button" role="radio" class="wl-item'+(own?'':' wl-lock')+'" data-wall="'+w.id+'" aria-checked="'+(w.id===cur)+'"><i'+(w.id?' style="background-image:url(assets/walls/'+w.id+'.webp)"':' class="wl-none"')+'></i><span>'+w.name+(own?'':' · '+E.WALL_PRICE+'💰')+'</span></button>'}).join('');   /* V2.59.54：没买过的墙标价，点一下买下 */
 }
 wallList.addEventListener('click',e=>{const b=e.target.closest('[data-wall]');if(!b||!curKey)return;if(window.amsEco&&!window.amsEco.wallOwned(curKey,b.dataset.wall)&&!window.amsEco.buyWall(b.dataset.wall))return;trainWalls.set(curKey,b.dataset.wall);if(curRoom)trainWalls.render(curRoom,curKey);renderWallPicker(curKey)});

 // ---------- build ----------
 function build(key){
  const shell=TRAIN_SHELLS[key],cfg=TRAIN_CARS[key],H=shell.bottom+44;
  const extra=Math.max(0,...(cfg.cargo||[]).map(([,,,b,w])=>w*334/480-b+10));
  fit=Math.min(1.12,1080/shell.w,520/(H+extra));
  body.innerHTML='';body.style.width=shell.w*fit+'px';body.style.height=(H+extra)*fit+'px';
  const car=document.createElement('div');car.className='cv-car';car.style.width=shell.w+'px';car.style.height=H+'px';car.style.transform='scale('+fit+')';
  car.style.top=extra*fit+'px';
  const img=document.createElement('img');img.src=cfg.img||'assets/train/'+key+'.webp';img.alt='';img.style.width=shell.w+'px';car.append(img);
  stopPets();
  if(cfg.opening){
   const [x0,y0,x1,y1]=cfg.opening,room=document.createElement('div');room.className='troom';
   Object.assign(room.style,{left:x0+'px',top:y0+'px',width:(x1-x0)+'px',height:(y1-y0)+'px'});
   trainWalls.render(room,key);
   pets=(cfg.pets||[]).filter(([kind])=>(window.petAdopt?.adopted?.()||[]).includes(kind)).map(([kind,pose,x,b,sc])=>{   /* V2.59.69 只显示收养了的猫狗 */
    const p=document.createElement('img');p.src='assets/pets/'+kind+'-'+pose+'.webp';p.alt=kind==='cat'?'小奶猫':'小奶狗';p.draggable=false;p.className='tfurn tpet cv-pet';
    p.style.left=(x-x0)+'px';p.style.bottom=(y1-b)+'px';room.append(p);
    const pt={el:p,kind,idle:pose,state:'idle',timer:0,walkT:0,lastHeart:0,room,sc,x:x-x0,flip:false,home:x-x0,bedB:y1-b,floorB:y1-Math.max(b,411)};applyPetTransform(pt);return pt;
   });
   curRoom=room;curKey=key;layout=trainLayout.get(key);drawFurniture();
   car.append(room);
   // 温室：车厢正中央放一只玻璃沙盘贴纸，点一下打开沙盘农场；右下一个小按钮打开花盆
   /* V2.59.69 开局没有温室车厢：咖啡农场的入口先放在咖啡车厢里（鹤婆婆的神奇咖啡豆种在这里），买了温室车厢后搬过去 */
   if(key==='cafe'&&typeof OWNED_CARS!=='undefined'&&!OWNED_CARS.includes('greenhouse')){const fb=document.createElement('button');fb.className='gh-pots-btn cafe-farm-btn';fb.type='button';fb.textContent='🌱 咖啡农场';fb.onclick=()=>{close();setTimeout(()=>window.farm?.open?.(),220)};room.append(fb)}
   if(key==='greenhouse'){const [gx0,gy0,gx1,gy1]=cfg.opening,W=gx1-gx0,sb=document.createElement('button');sb.className='gh-sandbox-big';sb.type='button';sb.setAttribute('aria-label','打开玻璃沙盘农场');
    const im=new Image();im.alt='';im.draggable=false;im.onerror=()=>{im.remove();sb.innerHTML=document.querySelector('.gh-sandbox')?.innerHTML||'☕'};im.src='assets/greenhouse/sandbox.webp';sb.append(im);
    sb.style.left=(W/2-170)+'px';sb.style.bottom='4px';sb.onclick=()=>{close();setTimeout(()=>window.farm?.open?.(),220)};room.append(sb);
    const pots=document.createElement('button');pots.className='gh-pots-btn';pots.type='button';pots.textContent='🌱 花盆';pots.onclick=()=>{close();setTimeout(()=>window.openGreenhouse?.(),220)};room.append(pots)}
  }else{pets=[];curRoom=null;layout=[]}
  for(const [name,src,x,b,w] of cfg.cargo||[]){
   const c=document.createElement('img');c.src='assets/'+src;c.alt='辉光管时钟';c.draggable=false;c.className='tcargo cv-click';c.dataset.item=name;c.tabIndex=0;c.setAttribute('role','button');
   c.style.left=x+'px';c.style.width=w+'px';c.style.bottom=(H-b)+'px';car.append(c);
  }
  // 轮子和连杆：和桌面列车同一套轮位
  const wheels=(cfg.wheels||[[.17,40,'small'],[.30,40,'small'],[.70,40,'small'],[.83,40,'small']]).map(([fx,r,kind])=>{
   const w=document.createElement('img');w.src='assets/train/wheel-'+kind+'.webp';w.alt='';w.draggable=false;w.className='twheel';
   Object.assign(w.style,{left:(fx*shell.w-r)+'px',top:(H-2*r)+'px',width:2*r+'px',height:2*r+'px'});car.append(w);return {fx,r}});
  if(cfg.rod){const [a,b]=cfg.rod.map(i=>wheels[i]),rod=document.createElement('div');rod.className='trod';
   Object.assign(rod.style,{left:(a.fx*shell.w)+'px',width:((b.fx-a.fx)*shell.w)+'px',top:(H-a.r-8)+'px'});car.append(rod)}
  body.append(car);
  curKey=key;renderWallPicker(key);
  title.textContent=cfg.name;tip.textContent=TIPS[key]||'点右上角“摆放家具”，可以拖动、翻转、收起家具，或从家具箱里添加。';
  editBtn.hidden=!cfg.opening;setEditing(false);
 }
 function drawFurniture(){
  const els=trainLayout.render(curRoom,curKey);layout=trainLayout.get(curKey);
  els.forEach((f,i)=>{if(SOON[f.dataset.item]&&!editing){f.classList.add('cv-click');f.tabIndex=0;f.setAttribute('role','button')}});
 }
 const saveLayout=()=>{trainLayout.set(curKey,layout);drawFurniture()};

 // ---------- edit mode ----------
 const livBar=q('.carview-liv'),livList=q('.lv-list');
 function renderLiv(){const E=window.amsEco;if(!E)return;livBar.querySelector('.wl-label').textContent=t('eco.livery');livList.innerHTML=E.LIVERIES.map(l=>{const own=E.livOwned(l.id);return '<button type="button" role="radio" class="wl-item'+(own?'':' wl-lock')+'" data-liv="'+l.id+'" aria-checked="'+(E.livery()===l.id)+'"><i style="background:#5f7f7c;filter:'+(l.f||'none')+'"></i><span>'+(l[LANG]||l.en)+(own?'':' · '+E.LIV_PRICE+'💰')+'</span></button>'}).join('')}
 livList.addEventListener('click',e=>{const b=e.target.closest('[data-liv]');if(b&&window.amsEco?.setLivery(b.dataset.liv))renderLiv()});
 function setEditing(on){
  editing=on;sel=-1;editBtn.setAttribute('aria-pressed',String(on));editBtn.textContent=on?'完成摆放':'摆放家具';
  overlay.classList.toggle('cv-editing',on);tools.hidden=!on;tray.hidden=!on;livBar.hidden=!on||!window.amsEco;if(on)renderLiv();
  if(curRoom){drawFurniture();if(on)stopPets();else pets.forEach(schedulePetWalk)}
  if(on){trayTab=trayTab&&FURNITURE_CATALOG[trayTab]?trayTab:(FURNITURE_CATALOG[curKey]?curKey:'bedroom');renderTray();updateTools()}
 }
 editBtn.onclick=()=>setEditing(!editing);
 function updateTools(){
  const o=layout[sel];selLabel.textContent=o?'已选中：'+(FURNITURE_NAMES[o.src.split('/')[1]]||o.src):'点选或拖动家具';
  tools.querySelectorAll('[data-tool]').forEach(b=>{if(b.dataset.tool!=='reset')b.disabled=!o});
 }
 /* V2.59.54：从家具盒加家具要花金币（默认摆好的不收钱） */
 const BIG_FURN=['bed','sofa','counter','arcade','library-shelf','sorting-cabinet','workbench','plant-stand','claw-machine','cake-display','cat-tree','wall-shelves'],furnPrice=n=>BIG_FURN.includes(n)?90:40;
 function renderTray(){
  tabs.innerHTML=Object.keys(FURNITURE_CATALOG).map(k=>'<button type="button" role="tab" data-tab="'+k+'" aria-selected="'+(k===trayTab)+'">'+ROOM_NAMES[k]+'</button>').join('');
  trayItems.innerHTML=FURNITURE_CATALOG[trayTab].map(n=>'<button type="button" class="cv-piece" data-src="'+trayTab+'/'+n+'" title="添加'+(FURNITURE_NAMES[n]||n)+'"><img src="assets/furniture/'+trayTab+'/'+n+'.webp" alt=""><span>'+(FURNITURE_NAMES[n]||n)+'</span><em class="cv-price">'+furnPrice(n)+'💰</em></button>').join('');
 }
 tabs.addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b){trayTab=b.dataset.tab;renderTray()}});
 trayItems.addEventListener('click',e=>{
  const b=e.target.closest('[data-src]');if(!b||!curRoom)return;
  {const pr=furnPrice(b.dataset.src.split('/')[1]),cs=window.cafe?.state();if(cs){if(cs.coins<pr){tip.textContent='金币不够，还差 '+(pr-cs.coins);return}cs.coins-=pr;window.cafe.save();window.sfx?.buy?.()}}
  const [x0,,x1,y1]=TRAIN_CARS[curKey].opening,img=b.querySelector('img'),w=img.naturalWidth||120;
  layout.push({src:b.dataset.src,x:Math.round((x0+x1)/2-w/2),b:y1-12,flip:false});sel=layout.length-1;saveLayout();updateTools();
  tip.textContent='已添加，拖动它放到想要的位置。';
 });
 tools.addEventListener('click',e=>{
  const t=e.target.closest('[data-tool]')?.dataset.tool;if(!t)return;
  if(t==='reset'){trainLayout.reset(curKey);sel=-1;layout=trainLayout.get(curKey);drawFurniture();updateTools();tip.textContent='已恢复这节车厢的默认摆放。';return}
  const o=layout[sel];if(!o)return;
  if(t==='flip')o.flip=!o.flip;
  else if(t==='front'){layout.splice(sel,1);layout.push(o);sel=layout.length-1}
  else if(t==='back'){layout.splice(sel,1);layout.unshift(o);sel=0}
  else if(t==='remove'){layout.splice(sel,1);sel=-1;tip.textContent='已收起，可以从下面的家具箱再拿出来。'}
  saveLayout();updateTools();
 });
 // drag furniture
 let drag=null;
 body.addEventListener('pointerdown',e=>{
  if(!editing)return;const f=e.target.closest('.tfurn:not(.tpet)');if(!f)return;
  e.preventDefault();sel=+f.dataset.idx;const o=layout[sel];drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,ox:o.x,ob:o.b,el:f,moved:false};
  body.setPointerCapture(e.pointerId);f.classList.add('cv-lifted');updateTools();
 });
 body.addEventListener('pointermove',e=>{
  if(drag&&e.pointerId===drag.id){
   const [x0,y0,x1,y1]=TRAIN_CARS[curKey].opening,o=layout[sel],w=drag.el.offsetWidth,h=drag.el.offsetHeight;
   o.x=Math.round(clamp(drag.ox+(e.clientX-drag.sx)/fit,x0-w*.5,x1-w*.5));o.b=Math.round(clamp(drag.ob+(e.clientY-drag.sy)/fit,y0+h*.4,y1+20));
   drag.el.style.left=(o.x-x0)+'px';drag.el.style.bottom=(y1-o.b)+'px';drag.moved=true;return;
  }
  if(!editing){const p=pets.find(p=>p.el===e.target);if(p)pet(p,e)}
 });
 const endDrag=e=>{if(drag&&e.pointerId===drag.id){drag.el.classList.remove('cv-lifted');if(drag.moved)saveLayout();drag=null}};
 body.addEventListener('pointerup',endDrag);body.addEventListener('pointercancel',endDrag);
 overlay.addEventListener('keydown',e=>{
  if(!editing||sel<0||e.target.closest('input'))return;const o=layout[sel],d={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,-6],ArrowDown:[0,6]}[e.key];if(!d)return;
  e.preventDefault();o.x+=d[0];o.b+=d[1];saveLayout();
 });

 // ---------- pets: petting + wandering ----------
 function applyPetTransform(p){
  const w=p.el.naturalWidth||p.el.offsetWidth||200;p.el.style.left=p.x+'px';
  p.el.style.transform=p.flip?'translateX('+(w*p.sc)+'px) scale('+(-p.sc)+','+p.sc+')':'scale('+p.sc+')';
 }
 function setPose(p,pose){const src='assets/pets/'+p.kind+'-'+pose+'.webp';if(!p.el.src.endsWith(src))p.el.src=src;
  // V2.55.0：只有在自己窝上睡/趴着时才垫高到垫子的高度，走路、被摸、在别处休息都踩在地板上
  if(p.bedB!=null){const onBed=pose===p.idle&&p.state!=='walking'&&Math.abs(p.x-p.home)<24;p.el.style.bottom=(onBed?p.bedB:p.floorB)+'px'}}
 function stopPets(){pets.forEach(p=>{clearTimeout(p.timer);clearTimeout(p.walkT);clearInterval(p.anim);freezeWalk(p)})}
 function freezeWalk(p){
  if(p.state!=='walking')return;
  const cur=parseFloat(getComputedStyle(p.el).left)||p.x;p.el.style.transition='none';p.x=Math.round(cur);applyPetTransform(p);p.state='idle';setPose(p,p.idle);
 }
 function schedulePetWalk(p){
  clearTimeout(p.walkT);if(editing||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  p.walkT=setTimeout(()=>{
   if(editing||overlay.hidden||p.state!=='idle'){schedulePetWalk(p);return}
   const roomW=p.room.offsetWidth,w=(p.el.naturalWidth||200)*p.sc,target=p.x!==p.home&&Math.random()<.45?p.home:Math.round(Math.random()*(roomW-w-10)+5),dist=Math.abs(target-p.x);// 有时走回自己的窝
   if(dist<40){schedulePetWalk(p);return}
   p.state='walking';setPose(p,'walk');p.flip=target>p.x;const dur=dist/55;
   applyPetTransform(p);void p.el.offsetWidth;p.el.style.transition='left '+dur.toFixed(2)+'s linear';p.x=target;applyPetTransform(p);
   p.walkT=setTimeout(()=>{p.el.style.transition='none';if(p.state==='walking'){p.state='idle';setPose(p,p.idle)}schedulePetWalk(p)},dur*1000+60);
  },3500+Math.random()*4500);
 }
 function heart(p,e){
  const now=performance.now();if(now-p.lastHeart<260)return;p.lastHeart=now;
  const h=document.createElement('span');h.className='cv-heart';h.textContent=Math.random()<.5?'♥':'♡';
  const r=p.room.getBoundingClientRect(),k=r.width/p.room.offsetWidth;
  h.style.left=((e.clientX-r.left)/k)+'px';h.style.top=((e.clientY-r.top)/k-20)+'px';p.room.append(h);setTimeout(()=>h.remove(),1100);
 }
 /* V2.59.51 撸猫撸狗动画帧：猫被摸时循环 PET-C1 六帧（cat-pet1..6）；狗先用 petted 跟手歪头，连续摸 2.2 秒以上翻肚皮（dog-belly1..6：1-3 翻过去，4/5 来回蹬腿，停手放 6 坐起来） */
 const CAT_SEQ=[1,2,3,2,4,5,6,5],PRE={},RM=matchMedia('(prefers-reduced-motion: reduce)');
 function preloadPet(kind){if(PRE[kind])return;PRE[kind]=1;const n=kind==='cat'?'cat-pet':'dog-belly';for(let i=1;i<=6;i++){const im=new Image();im.src='assets/pets/'+n+i+'.webp'}}
 function endPet(p){clearInterval(p.anim);p.anim=0;p.el.classList.remove('purr');p.el.style.rotate='';
  const done=()=>{p.state='happy';setPose(p,'happy');p.timer=setTimeout(()=>{p.state='idle';setPose(p,p.idle);schedulePetWalk(p)},1600)};
  if(p.belly){p.belly=false;setPose(p,'belly6');p.timer=setTimeout(done,700)}else done()}
 function pet(p,e){
  clearTimeout(p.walkT);freezeWalk(p);clearTimeout(p.timer);heart(p,e);const now=performance.now();
  if(p.state!=='petted'){p.state='petted';p.petSince=now;p.fi=0;p.belly=false;preloadPet(p.kind);p.el.classList.add('purr');
   if(p.kind==='cat'){setPose(p,'pet1');if(!RM.matches)p.anim=setInterval(()=>{p.fi=(p.fi+1)%CAT_SEQ.length;setPose(p,'pet'+CAT_SEQ[p.fi])},220)}else setPose(p,'petted')}
  if(p.kind!=='cat'&&!p.belly){
   if(now-p.petSince>2200&&!RM.matches){p.belly=true;p.el.style.rotate='';p.fi=0;setPose(p,'belly1');p.anim=setInterval(()=>{p.fi++;setPose(p,'belly'+(p.fi<3?p.fi+1:4+(p.fi-3)%2))},260)}
   else{const r=p.el.getBoundingClientRect(),rel=Math.max(-.5,Math.min(.5,(e.clientX-r.left)/r.width-.5))*(p.flip?-1:1);p.el.style.rotate=(-rel*9).toFixed(1)+'deg'}}   /* 跟着手的位置歪头 */
  p.timer=setTimeout(()=>endPet(p),700);
 }

 // ---------- clicks, open/close ----------
 body.addEventListener('click',e=>{
  if(editing)return;
  const p=pets.find(p=>p.el===e.target);if(p){pet(p,e);return}
  const it=e.target.closest('[data-item]');if(it?.dataset.item==='clock'){close();window.openPomodoro?.('focus');return}if(it&&OPENERS[it.dataset.item]){close();OPENERS[it.dataset.item]()}
 });
 body.addEventListener('keydown',e=>{if(editing)return;const it=e.target.closest('[data-item]');if(!it||!(e.key==='Enter'||e.key===' '))return;e.preventDefault();if(it.dataset.item==='clock'){close();window.openPomodoro?.('focus')}else if(OPENERS[it.dataset.item]){close();OPENERS[it.dataset.item]()}});
 function open(key){window.carViewKey=key;lastFocus=document.activeElement;trainMotion.unhover?.();build(key);overlay.hidden=false;requestAnimationFrame(()=>overlay.classList.add('on'));closeBtn.focus()}
 function close(){overlay.classList.remove('on');stopPets();editing=false;overlay.classList.remove('cv-editing');setTimeout(()=>{overlay.hidden=true;body.innerHTML='';pets=[]},200);lastFocus?.focus?.()}
 closeBtn.onclick=close;
 overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.hidden)close()});
 window.openCarView=open;window.closeCarView=close;
})();
