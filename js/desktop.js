// Another Me Somewhere · 换壁纸（观景车厢的望远镜）＋ 桌面版透明模式（V2.53.0）
// 壁纸表 WALLPAPERS：图放进 assets/ 后自动出现在选择面板里，没有图的显示"等图"。选择存 ams-wallpaper-v1。
// 桌面版（desktop/ 的 Electron 外壳）透明模式下：不显示游戏壁纸，直接透出电脑桌面；选壁纸会直接换电脑的桌面壁纸。
//   空白处鼠标要点穿到桌面，有东西的地方才能点：这里跟踪鼠标，告诉外壳切换 setIgnore。
(()=>{
 Object.assign(I18N.zh,{'wp.title':'望远镜 · 换一片风景','wp.hint':'选一张，桌面的风景就换成它。','wp.hintDesk':'选一张，会直接换成你电脑的桌面壁纸。','wp.fuji':'樱花富士','wp.coast':'海边小镇','wp.snow':'雪夜星空','wp.autumn':'秋日枫谷','wp.lavender':'薰衣草田','wp.firefly':'萤火虫之夜','wp.soon':'等图','wp.on':'正在用','wp.ok':'风景换好了','wp.fail':'没换成功：{e}','wp.close':'关闭'});
 Object.assign(I18N.en,{'wp.title':'Telescope · A New View','wp.hint':'Pick one and the desk scenery changes to it.','wp.hintDesk':'Pick one and it becomes your computer\'s desktop wallpaper.','wp.fuji':'Sakura & Fuji','wp.coast':'Seaside Town','wp.snow':'Snowy Starry Night','wp.autumn':'Autumn Maple Valley','wp.lavender':'Lavender Fields','wp.firefly':'Firefly Night','wp.soon':'Coming soon','wp.on':'In use','wp.ok':'New view set','wp.fail':'Could not change it: {e}','wp.close':'Close'});
 const WALLPAPERS=[['fuji','assets/wallpaper-fuji.jpg'],['coast','assets/wallpapers/wp-coast.jpg'],['snow','assets/wallpapers/wp-snow.jpg'],['autumn','assets/wallpapers/wp-autumn.jpg'],['lavender','assets/wallpapers/wp-lavender.jpg'],['firefly','assets/wallpapers/wp-firefly.jpg'],
  ['terrace','assets/wallpapers/wp-terrace.jpg'],['bamboo','assets/wallpapers/wp-bamboo.jpg'],['desert','assets/wallpapers/wp-desert.jpg'],['harbor','assets/wallpapers/wp-harbor.jpg'],['skyisle','assets/wallpapers/wp-skyisle.jpg'],['tulip','assets/wallpapers/wp-tulip.jpg']];
 /* V2.59.69 壁纸要"发现"：一开始只有樱花富士；有观景车厢后，游戏在前台累计开满 24 小时（后台不算；测试模式按 20 倍算）就发现一张新的，
    观景车厢上冒出提示气泡，点它打开望远镜：上面是新发现的那张，可以换上；下面是已经收集到的全部。进度存 ams-wpunlock-v1 */
 Object.assign(I18N.zh,{'wp.terrace':'茶山梯田','wp.bamboo':'竹林温泉','wp.desert':'沙漠绿洲','wp.harbor':'雨夜港口','wp.skyisle':'浮空岛屿','wp.tulip':'郁金香运河','wp.found':'新发现的风景','wp.use':'换成这张','wp.later':'先收着','wp.got':'已收集 {n} / {all}','wp.bubble':'进入一片未知的区域，美景就在眼前，快去一饱眼福吧'});
 Object.assign(I18N.en,{'wp.terrace':'Tea Terraces','wp.bamboo':'Bamboo Hot Spring','wp.desert':'Desert Oasis','wp.harbor':'Rainy Harbor Night','wp.skyisle':'Floating Isles','wp.tulip':'Tulip Canal','wp.found':'A newly discovered view','wp.use':'Use this one','wp.later':'Keep it for later','wp.got':'{n} / {all} collected','wp.bubble':'Entering an unknown land, a beautiful view lies ahead. Go take a look!'});
 let U={sec:0,got:['fuji'],pending:null};try{Object.assign(U,JSON.parse(localStorage.getItem('ams-wpunlock-v1')||'{}'))}catch{}
 try{if(!localStorage.getItem('ams-wpunlock-v1')&&localStorage.getItem('ams-cafe-v1'))U.got=WALLPAPERS.slice(0,6).map(w=>w[0])}catch{}   /* 老存档：原来那 6 张照旧能用，新的 6 张要发现 */
 const saveU=()=>{try{localStorage.setItem('ams-wpunlock-v1',JSON.stringify(U))}catch{}};
 const D=window.amsDesktop,clear=!!(D&&D.transparent),stageEl=document.getElementById('stage');
 const KEY='ams-wallpaper-v1';let cur='fuji';try{cur=localStorage.getItem(KEY)||'fuji'}catch{}
 if(!U.got.includes(cur)){U.got.push(cur);saveU()}
 const fileOf=k=>(WALLPAPERS.find(w=>w[0]===k)||WALLPAPERS[0])[1];
 const ok={};// 哪些图已经存在
 /* V2.59.42：启动时只加载当前用的那张壁纸；其他 5 张（约 2.7MB）等打开望远镜选壁纸时才加载 */
 const probe=k=>{if(k in ok||probe[k])return;probe[k]=1;const im=new Image();im.onload=()=>{ok[k]=true;if(k===cur)apply();if(!box.hidden)render()};im.onerror=()=>{ok[k]=false;if(k===cur&&k!=='fuji'){cur='fuji';apply()}if(!box.hidden)render()};im.src=fileOf(k)};
 probe(cur);
 function apply(){const wp=document.querySelector('.wallpaper');if(wp)wp.style.backgroundImage=`url("${fileOf(cur)}")`}
 // ---------- 透明桌面模式 ----------
 if(clear){
  document.documentElement.classList.add('desk-clear');
  let ign=true;const set=v=>{if(v!==ign){ign=v;D.setIgnore(v)}};
  const empty=el=>!el||el===document.documentElement||el===document.body||el===stageEl||el.classList?.contains('wallpaper')||el.classList?.contains('dock');
  addEventListener('mousemove',e=>set(empty(e.target)),{passive:true});
  addEventListener('mouseleave',()=>set(true));
  // 拖动中（按着鼠标）不切换，免得拖书拖到一半点穿
  addEventListener('mousedown',()=>set(false),true);
 }
 // ---------- 选择面板 ----------
 const box=document.createElement('div');box.className='wp-pick';box.hidden=true;stageEl.append(box);
 let fresh=null;
 function render(){box.innerHTML=`<div class="wp-card"><h3>🔭 ${t('wp.title')}</h3>`+(fresh?`<div class="wp-new"><small>✨ ${t('wp.found')}</small><img src="${fileOf(fresh)}" alt=""><b>${t('wp.'+fresh)}</b><p><button type="button" class="fp-btn" data-use="${fresh}">${t('wp.use')}</button> <button type="button" class="cf-mini" data-later>${t('wp.later')}</button></p></div>`:'')+`<p>${t(clear?'wp.hintDesk':'wp.hint')} · ${t('wp.got',{n:U.got.length,all:WALLPAPERS.length})}</p><div class="wp-scroll"><button type="button" class="wp-arrow" data-dir="-1" aria-label="←">‹</button><div class="wp-list">`+
  WALLPAPERS.filter(([k])=>U.got.includes(k)).map(([k,f])=>`<button type="button" class="wp-it${k===cur?' on':''}" data-k="${k}" ${ok[k]?'':'disabled'}>${ok[k]?`<img src="${f}" alt="">`:`<span class="wp-soon">${t('wp.soon')}</span>`}<b>${t('wp.'+k)}</b>${k===cur?`<em>${t('wp.on')}</em>`:''}</button>`).join('')+
  `</div><button type="button" class="wp-arrow" data-dir="1" aria-label="→">›</button></div><p class="wp-msg" aria-live="polite"></p><button type="button" class="wp-x" data-x>${t('wp.close')}</button></div>`}
 function openPick(){if(U.pending){fresh=U.pending;U.pending=null;saveU();bub.hidden=true}WALLPAPERS.forEach(([k])=>U.got.includes(k)&&probe(k));render();box.hidden=false;window.sfx?.open?.();const on=box.querySelector('.wp-it.on');on?.scrollIntoView({block:'nearest',inline:'center'})}
 function closePick(){box.hidden=true;fresh=null}
 // V2.56.3：横向滚动，左右箭头一次翻一屏；鼠标滚轮上下滚也换成左右滚
 box.addEventListener('wheel',e=>{const l=e.target.closest?.('.wp-list');if(l&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){l.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
 box.addEventListener('click',async e=>{
  if(e.target===box||e.target.closest('[data-x]')){closePick();return}
  const ar=e.target.closest('.wp-arrow');if(ar){const l=box.querySelector('.wp-list');l.scrollBy({left:+ar.dataset.dir*l.clientWidth*.9,behavior:'smooth'});return}
  if(e.target.closest('[data-later]')){fresh=null;render();return}
  const nu=e.target.closest('[data-use]');const b=nu?{dataset:{k:nu.dataset.use}}:e.target.closest('[data-k]');if(!b||b.disabled)return;if(nu)fresh=null;
  const sl=box.querySelector('.wp-list')?.scrollLeft||0;cur=b.dataset.k;try{localStorage.setItem(KEY,cur)}catch{}apply();window.sfx?.sparkle?.();render();{const l=box.querySelector('.wp-list');if(l){l.style.scrollBehavior='auto';l.scrollLeft=sl;l.style.scrollBehavior=''}}// V2.56.5：选完停在原来的位置
  const msg=box.querySelector('.wp-msg');
  if(clear&&D.setWallpaper){msg.textContent='…';const r=await D.setWallpaper(new URL(fileOf(cur),location.href).href);msg.textContent=r&&r.ok?t('wp.ok'):t('wp.fail',{e:r&&r.error||'?'})}
  else msg.textContent=t('wp.ok');
 });
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)closePick()});
 window.openWallpapers=openPick;
 /* ---------- 发现新壁纸：只在有观景车厢时计时，页面在前台才算 ---------- */
 const bub=document.createElement('button');bub.type='button';bub.className='wp-bubble';bub.hidden=!U.pending;bub.textContent=t('wp.bubble');document.body.append(bub);bub.addEventListener('click',()=>{window.sfx?.sparkle?.();openPick()});
 const hasObs=()=>typeof OWNED_CARS==='undefined'||OWNED_CARS.includes('observation');
 setInterval(()=>{if(!hasObs()||document.visibilityState!=='visible')return;U.sec+=60*(journey?.testing?.()?20:1);
  if(U.sec>=86400&&!U.pending){const next=WALLPAPERS.find(([k])=>!U.got.includes(k));if(next){U.sec-=86400;U.pending=next[0];U.got.push(next[0]);bub.hidden=false;window.sfx?.bell?.()}else U.sec=86400}saveU()},60000);
 setInterval(()=>{if(bub.hidden)return;const car=document.querySelector('.tcar-observation');if(!car){bub.style.display='none';return}bub.style.display='';const r=car.getBoundingClientRect();bub.style.left=Math.max(8,r.left+r.width/2-bub.offsetWidth/2)+'px';bub.style.top=Math.max(8,r.top-bub.offsetHeight-12)+'px'},500);
 apply();
})();
