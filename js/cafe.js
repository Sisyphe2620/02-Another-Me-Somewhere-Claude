// Another Me Somewhere · 咖啡车厢经营：小黑板菜单、整点上客与到站结账、专注特别客人、熟客好感与来信、拉花小游戏。
(()=>{
 const KEY='ams-cafe-v1',stage=$('stage');
 const RECIPES={
  latte:{name:'热拿铁',price:12,cup:'#c79a6c',art:true},
  americano:{name:'美式咖啡',price:10,cup:'#4a2e1e'},
  cocoa:{name:'热可可',price:11,cup:'#7a4630',art:true},
  matcha:{name:'抹茶拿铁',price:14,cup:'#9cbf6e',art:true},
  cinnamon:{name:'肉桂卷',price:13,dessert:true,cup:'#d39455'},
  strawcake:{name:'草莓蛋糕',price:15,dessert:true,cup:'#f0a0ae'},
  sakura:{name:'樱花拿铁',price:18,cup:'#f2b8c6',art:true,secret:true},
  mint:{name:'雾湖薄荷茶',price:16,cup:'#a9d6c2',secret:true},
  seasalt:{name:'海盐焦糖拿铁',price:18,cup:'#d6a46a',art:true,secret:true}
 };
 const BASE=['latte','americano','cocoa','matcha','cinnamon','strawcake'];
 // 熟客：每人对应一座整点大站（HOUR_STATIONS 的序号），好感 3/6/10 来信，6 时附赠独家配方。
 const REGULARS={
  xiaoying:{name:'小樱',role:'美术生',station:0,fav:'strawcake',gift:'sakura',look:{img:'xiaoying',skin:'#f6d6bd',hair:'#3b2a2a',style:2,top:'#f3a6b8',acc:'beret'},
   letters:['今天在樱花坡写生，画到一半花瓣落满了画板。谢谢你的草莓蛋糕，酸酸甜甜的，像春天。','老师说我的画"太安静"。可是我觉得安静也很好呀。下次想画你的咖啡车厢，可以吗？','附上一张樱花拿铁的做法——我外婆的秘方。把春天装进杯子里，送给总在路上的你。'] },
  laozhou:{name:'老周',role:'雾湖船夫',station:2,fav:'americano',gift:'mint',look:{img:'laozhou',skin:'#e3b994',hair:'#8d8d8d',style:1,top:'#5f7f8c',acc:'cap'},
   letters:['雾湖今早的雾特别浓，撑船的时候只听得见水声。一杯黑咖啡，刚刚好。','年轻时我也想坐火车去远方，后来就留在湖上了。替我多看看风景。','湖边长着野薄荷，煮水泡开，雾天喝最舒服。配方写在背面了。'] },
  adeng:{name:'阿灯',role:'灯塔守护人',station:6,fav:'cocoa',gift:'seasalt',look:{img:'adeng',skin:'#c99573',hair:'#2a2a33',style:0,top:'#e9c25a',acc:'scarf'},
   letters:['灯塔的灯每晚亮到天亮，我就在旁边看书。热可可让守夜变得很短。','今晚海上有船回港，我对它闪了三下灯。那是"欢迎回家"的意思。','海盐焦糖——海风和甜味放在一起。你的列车经过时，我也给你闪三下灯。'] }
 };
 const ROLES=[['背包客','#7c9a6a','backpacker'],['摄影师','#5b6f8a','photographer'],['邮差','#3f6b8f','mail'],['园丁','#8aa45a','gardener'],['作家','#8a6a8f','writer'],['音乐家','#c07a52','musician'],['上班族','#5d6670','office'],['老奶奶','#b48aa0','grandma'],['厨师','#e8e2d6','chef'],['学生','#6f8fb8','student'],['画家','#d08a6a','painter'],['旅行家','#a08060','traveler']];
 const SKINS=['#f6d6bd','#eec4a2','#e3b994','#c99573','#a8724f'],HAIRS=['#2b2220','#5a3a26','#a0683a','#d8b26a','#8d8d8d','#3b2a2a'],ACCS=['','','glasses','cap','scarf','beret'];
 const ART_TIP=.5,FAV_TIP=.5,BASE_TIP=.1,FOCUS_MULT=2,MAX_OFFLINE=8,SLOT_COST=120;

 const hourKey=(d=new Date())=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()+'T'+d.getHours();
 let st;try{st=JSON.parse(localStorage.getItem(KEY))}catch{}
 if(!st||!st.menu)st={coins:0,slots:3,menu:['latte','americano','strawcake'],unlocked:[...BASE],aff:{},letters:[],riders:[],ledger:[],lastHour:null,lastAt:0,seq:0};
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
 const rnd=a=>a[Math.floor(Math.random()*a.length)];
 const toast=msg=>{let t=document.querySelector('.pomo-toast');if(!t){t=document.createElement('div');t.className='pomo-toast';stage.append(t)}t.textContent=msg;t.classList.add('on');clearTimeout(t.t);t.t=setTimeout(()=>t.classList.remove('on'),4600)};

 // ---------- Q 版人物（占位，等正式贴纸图） ----------
 function face(look,size=84){
  if(look.img)return `<img src="assets/cafe/p-${look.img}.webp" alt="" draggable="false" style="width:${size}px">`;
  const {skin,hair,style,top,acc}=look;
  const hairs=['<path d="M20 40Q20 14 42 13Q64 14 64 40Q60 26 42 24Q24 26 20 40Z" fill="H"/>',
   '<path d="M21 38Q22 16 42 15Q62 16 63 38Q56 28 42 27Q28 28 21 38Z" fill="H"/>',
   '<path d="M18 52Q14 14 42 12Q70 14 66 52Q64 34 60 28Q48 32 30 26Q22 34 18 52Z" fill="H"/>',
   '<path d="M19 40Q20 14 42 13Q64 14 65 40Q58 22 42 22Q34 30 19 40Z" fill="H"/><circle cx="64" cy="28" r="7" fill="H"/>'];
  const accs={glasses:'<g fill="none" stroke="#3a2c22" stroke-width="2"><circle cx="34" cy="44" r="6"/><circle cx="50" cy="44" r="6"/><path d="M40 44h4"/></g>',
   cap:'<path d="M19 30Q22 12 42 12Q62 12 65 30Z" fill="#4f6b74"/><path d="M60 29Q74 30 76 34L62 33Z" fill="#3e575f"/>',
   scarf:'<path d="M24 66Q42 74 60 66L62 74Q42 82 22 74Z" fill="#d9534f"/><path d="M52 72l6 12 6-3-5-11Z" fill="#c0413d"/>',
   beret:'<ellipse cx="40" cy="16" rx="22" ry="8" fill="#c8434f"/><circle cx="40" cy="8" r="3" fill="#c8434f"/>'};
  return `<svg viewBox="0 0 84 96" width="${size}" height="${size*96/84}" aria-hidden="true"><path d="M14 96Q14 70 42 68Q70 70 70 96Z" fill="${top}"/><path d="M34 62h16v10q-8 5-16 0Z" fill="${skin}"/><ellipse cx="42" cy="42" rx="23" ry="24" fill="${skin}"/>${hairs[style%4].replace(/H/g,hair)}<circle cx="34" cy="45" r="2.6" fill="#2b211c"/><circle cx="50" cy="45" r="2.6" fill="#2b211c"/><ellipse cx="29" cy="52" rx="4" ry="2.4" fill="#f29a8e" opacity=".55"/><ellipse cx="55" cy="52" rx="4" ry="2.4" fill="#f29a8e" opacity=".55"/><path d="M38 54q4 3 8 0" stroke="#7a4636" stroke-width="2" fill="none" stroke-linecap="round"/>${acc?accs[acc]||'':''}</svg>`;
 }
 function cupSvg(id,size=40){
  const r=RECIPES[id];if(!r)return'';
  return `<img class="cf-dish" src="assets/cafe/m-${id}.webp" alt="" draggable="false" style="width:${size}px;height:${size}px">`;
  if(r.dessert)return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true"><ellipse cx="20" cy="33" rx="16" ry="4" fill="#fff" stroke="#d7c6a6"/><path d="M8 30V20l24-6v16Z" fill="${r.cup}" stroke="#8a5a34" stroke-width="1.2"/><path d="M8 20l24-6" stroke="#fff" stroke-width="3"/>${id==='strawcake'?'<circle cx="24" cy="12" r="4" fill="#e2384d"/>':''}</svg>`;
  return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true"><path d="M30 17q7 0 7 6t-8 6" fill="none" stroke="#e8dcc6" stroke-width="3"/><path d="M7 14h24l-3 20q-1 3-4 3H14q-3 0-4-3Z" fill="#fbf6ec" stroke="#d7c6a6"/><ellipse cx="19" cy="14" rx="12" ry="3.2" fill="${r.cup}"/>${r.art?'<path d="M15 14q4-3 8 0q-4 2-8 0Z" fill="#fff8ec" opacity=".85"/>':''}<path d="M14 9q2-3 0-6M20 9q2-3 0-6M26 9q2-3 0-6" stroke="#cbbfa9" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>`;
 }

 // ---------- 经营逻辑 ----------
 function makeRider(stationIdx,opts={}){
  const reg=opts.regular?REGULARS[opts.regular]:null;
  let look,name,role;
  if(reg){look=reg.look;name=reg.name;role=reg.role}
  else{const [r,top,img]=rnd(ROLES);role=r;name=r;look={img,skin:rnd(SKINS),hair:role==='老奶奶'?'#d9d4cc':rnd(HAIRS),style:Math.floor(Math.random()*4),top,acc:rnd(ACCS)}}
  if(opts.focus){name='专注时段客人';role='和你一起安静工作的人'}
  const fav=reg?reg.fav:rnd(st.unlocked);
  const onMenu=st.menu.includes(fav),order=onMenu?fav:rnd(st.menu);
  const wantsArt=!!RECIPES[order].art&&(reg?true:Math.random()<.3);
  return {id:++st.seq,name,role,look,fav,order,favHit:onMenu,regular:opts.regular||null,focus:!!opts.focus,wantsArt,art:null,station:stationIdx,at:Date.now()};
 }
 const riderPay=r=>{const p=RECIPES[r.order].price;let tip=p*(r.favHit?FAV_TIP:BASE_TIP)+(r.art?p*ART_TIP:0);if(r.focus)tip*=FOCUS_MULT;return Math.round(p+tip)};
 function settle(stationName){
  if(!st.riders.length)return 0;
  let total=0;for(const r of st.riders){total+=riderPay(r);if(r.regular)bumpAff(r.regular,1+(r.favHit?1:0)+(r.art?2:0))}
  st.coins+=total;st.ledger.unshift({at:Date.now(),station:stationName,n:st.riders.length,total});st.ledger.length=Math.min(st.ledger.length,12);
  st.riders=[];return total;
 }
 function board(i){
  const n=2+Math.floor(Math.random()*3),list=[];
  const reg=Object.keys(REGULARS).find(k=>REGULARS[k].station===i);
  if(reg)list.push(makeRider(i,{regular:reg}));
  while(list.length<n)list.push(makeRider(i));
  st.riders.push(...list);return list.length;
 }
 function bumpAff(id,d){
  const before=st.aff[id]||0,after=before+d;st.aff[id]=after;
  [3,6,10].forEach((th,idx)=>{if(before<th&&after>=th&&!st.letters.some(l=>l.id===id&&l.idx===idx)){
   st.letters.push({id,idx,at:Date.now(),read:false});
   const g=REGULARS[id].gift;if(idx===2&&g&&!st.unlocked.includes(g))st.unlocked.push(g);
  }});
 }
 // 每到整点：车上乘客在这一站下车结账，新乘客上车
 function onHour(silent){
  const i=hourIndex(),name=HOUR_STATIONS[i];
  const total=settle(name),n=board(i);
  st.lastHour=hourKey();st.lastAt=Date.now();save();render();
  if(!silent)toast((total?'咖啡车厢到站结账 +'+total+' 金币 · ':'')+n+' 位乘客在'+name+'上车');
 }
 // 离开期间：按小时补算，最多 8 小时
 function catchUp(){
  if(!st.lastHour){onHour(true);return}
  if(st.lastHour===hourKey())return;
  const hours=Math.min(MAX_OFFLINE,Math.max(1,Math.round((Date.now()-st.lastAt)/36e5)));
  let sum=0,people=0;
  for(let k=hours;k>=1;k--){const d=new Date(Date.now()-(k-1)*36e5),i=(d.getHours()+11)%12;people+=st.riders.length;sum+=settle(HOUR_STATIONS[i]);if(k>1)board(i)}
  const n=board(hourIndex());st.lastHour=hourKey();st.lastAt=Date.now();save();
  setTimeout(()=>toast('你不在的时候咖啡车厢营业了 '+hours+' 小时 · '+people+' 位客人 · +'+sum+' 金币'),9000);
 }
 function onFocusDone(){
  const r=makeRider(hourIndex(),{focus:true});st.riders.push(r);save();render();
  setTimeout(()=>toast('一位专注时段客人上了车 · 小费加倍'),4800);
 }

 // ---------- 面板 ----------
 const o=document.createElement('div');o.className='carview lib-overlay cafe-overlay';o.hidden=true;
 o.innerHTML=`<div class="lib-board cafe-board" role="dialog" aria-modal="true" aria-label="咖啡车厢经营">
  <div class="pb-head"><h2>咖啡车厢</h2><span class="pb-sub" data-sub></span><span class="cf-coins" data-coins></span><button class="cf-mini" data-decor>布置车厢</button><button class="carview-close" aria-label="关闭">✕</button></div>
  <div class="cf-grid">
   <div class="cf-left"><div class="cf-chalk"><h3>今日菜单</h3><div class="cf-slots" data-slots></div><p class="cf-chalk-tip">点一格换菜 · 菜单对上客人喜好会多给小费</p></div>
    <div class="pb-card cf-picker" data-picker hidden></div>
    <div class="pb-card cf-ledger"><h3>账本</h3><div data-ledger></div></div></div>
   <div class="cf-right"><div class="pb-card"><h3>车上的乘客 <small data-next></small></h3><div class="cf-riders" data-riders></div></div>
    <div class="pb-card"><h3>熟客</h3><div class="cf-regs" data-regs></div></div></div>
  </div></div>`;
 stage.append(o);
 const q=s=>o.querySelector(s);let lastFocus=null,pickSlot=-1;
 function open(){lastFocus=document.activeElement;trainMotion?.unhover?.();o.hidden=false;render();requestAnimationFrame(()=>o.classList.add('on'));q('.carview-close').focus()}
 function close(){o.classList.remove('on');setTimeout(()=>o.hidden=true,200);pickSlot=-1;lastFocus?.focus?.()}
 q('.carview-close').onclick=close;o.addEventListener('click',e=>{if(e.target===o)close()});
 q('[data-decor]').onclick=()=>{close();setTimeout(()=>window.openCarView?.('cafe'),220)};
 document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!lat.hidden){closeLatte();return}if(!lt.hidden){lt.hidden=true;return}if(!o.hidden)close()});
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function render(){
  if(o.hidden&&!o.classList.contains('on')){badge();return}
  const i=hourIndex();
  q('[data-sub]').textContent='正在开往 '+HOUR_STATIONS[(i+1)%12];
  q('[data-coins]').innerHTML='<i></i>'+st.coins;
  q('[data-next]').textContent='· 到'+HOUR_STATIONS[(i+1)%12]+'结账';
  let s='';for(let k=0;k<st.slots;k++){const id=st.menu[k];s+=`<button class="cf-slot${pickSlot===k?' sel':''}" data-slot="${k}">${id?cupSvg(id,58)+'<b>'+RECIPES[id].name+'</b><em>'+RECIPES[id].price+'</em>':'<b>空</b>'}</button>`}
  if(st.slots<5)s+=`<button class="cf-slot add" data-buyslot>＋ 加一格<em>${SLOT_COST} 金币</em></button>`;
  q('[data-slots]').innerHTML=s;
  const pk=q('[data-picker]');pk.hidden=pickSlot<0;
  if(pickSlot>=0)pk.innerHTML='<h3>换成…</h3><div class="cf-picks">'+st.unlocked.map(id=>`<button class="cf-pick" data-pick="${id}" ${st.menu.includes(id)?'disabled':''}>${cupSvg(id,44)}<span>${RECIPES[id].name}</span><em>${RECIPES[id].price}</em></button>`).join('')+'</div>';
  q('[data-riders]').innerHTML=st.riders.length?st.riders.map(r=>`<div class="cf-rider${r.regular?' reg':''}${r.focus?' focus':''}">
   <div class="cf-face">${face(r.look,66)}</div><div class="cf-rinfo"><b>${esc(r.name)}</b><small>${esc(r.regular?REGULARS[r.regular].role:r.role)}</small>
   <span class="cf-order">${cupSvg(r.order,30)}${RECIPES[r.order].name}${r.favHit?' <i title="点到了最爱">♥</i>':''}</span></div>
   ${r.art?`<img class="cf-art" src="${r.art}" alt="你做的拉花">`:r.wantsArt?`<button class="cf-artbtn" data-art="${r.id}">想要拉花</button>`:''}
   <span class="cf-pay">+${riderPay(r)}</span></div>`).join(''):'<p class="cf-empty">车厢里还没有客人。整点到站时会有乘客上车。</p>';
  q('[data-ledger]').innerHTML=st.ledger.length?st.ledger.slice(0,5).map(l=>{const d=new Date(l.at);return `<p><span>${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')} ${esc(l.station)}</span><span>${l.n} 位</span><b>+${l.total}</b></p>`}).join(''):'<p class="cf-empty">还没有结过账。</p>';
  q('[data-regs]').innerHTML=Object.entries(REGULARS).map(([id,r])=>{const a=st.aff[id]||0,ls=st.letters.filter(l=>l.id===id),unread=ls.some(l=>!l.read);
   return `<div class="cf-reg"><div class="cf-face sm">${face(r.look,44)}</div><div><b>${r.name}</b><small>${r.role} · ${HOUR_STATIONS[r.station]} · 爱点${RECIPES[r.fav].name}</small><div class="cf-hearts">${[0,1,2,3,4,5,6,7,8,9].map(k=>`<i class="${k<a?'on':''}"></i>`).join('')}</div></div>${ls.length?`<button class="cf-mini${unread?' new':''}" data-letters="${id}">信 ${ls.length}</button>`:''}</div>`}).join('');
  badge();
 }
 o.addEventListener('click',e=>{
  const sl=e.target.closest('[data-slot]');if(sl){pickSlot=pickSlot===+sl.dataset.slot?-1:+sl.dataset.slot;render();return}
  const pk=e.target.closest('[data-pick]');if(pk&&pickSlot>=0){st.menu[pickSlot]=pk.dataset.pick;pickSlot=-1;save();render();return}
  if(e.target.closest('[data-buyslot]')){if(st.coins<SLOT_COST){toast('金币不够，还差 '+(SLOT_COST-st.coins));return}st.coins-=SLOT_COST;st.slots++;pickSlot=st.slots-1;save();render();return}
  const ab=e.target.closest('[data-art]');if(ab){openLatte(+ab.dataset.art);return}
  const lb=e.target.closest('[data-letters]');if(lb)showLetters(lb.dataset.letters);
 });
 // 来信
 const lt=document.createElement('div');lt.className='cf-letter';lt.hidden=true;o.append(lt);
 function showLetters(id){
  const r=REGULARS[id],ls=st.letters.filter(l=>l.id===id).sort((a,b)=>a.idx-b.idx);ls.forEach(l=>l.read=true);save();render();
  lt.innerHTML=`<div class="cf-paper"><button class="carview-close" aria-label="关闭">✕</button><h3>${r.name}的来信</h3>${ls.map(l=>`<p>${r.letters[l.idx]}</p>${l.idx===2&&r.gift?`<p class="cf-gift">获得独家配方：${RECIPES[r.gift].name}（已加入可选菜单）</p>`:''}`).join('<hr>')}<p class="cf-sign">—— ${r.name}</p></div>`;
  lt.hidden=false;lt.querySelector('.carview-close').onclick=()=>lt.hidden=true;lt.querySelector('.carview-close').focus();
 }

 // ---------- 拉花 ----------
 const lat=document.createElement('div');lat.className='cf-latte';lat.hidden=true;
 lat.innerHTML=`<div class="cf-lcard"><h3 data-lt></h3><p class="cf-ltip">按住拖动倒奶：慢一点出大奶泡，快一点拉出细线。画成什么样都可以。</p><canvas width="560" height="560"></canvas><div class="cf-lbtns"><button class="cf-mini" data-lreset>重来</button><button class="fp-btn" data-ldone>端给客人</button></div></div>`;
 o.append(lat);
 const cv=lat.querySelector('canvas'),cx=cv.getContext('2d');let artRider=null,pouring=false,lastPt=null,lastT=0,strokes=0;
 const cupImg=new Image();cupImg.src='assets/cafe/cup-top.webp';cupImg.onload=()=>{if(!lat.hidden)drawCup()};
 const C=560,CUP={x:.4838,y:.4838,r:.26};let CX=280,CY=280,CR=146;
 function drawCup(){
  if(cupImg.complete&&cupImg.naturalWidth){const h=C*cupImg.naturalHeight/cupImg.naturalWidth,oy=(C-h)/2;cx.clearRect(0,0,C,C);cx.drawImage(cupImg,0,oy,C,h);CX=CUP.x*C;CY=oy+CUP.y*h;CR=CUP.r*C;
   const id=artRider?.order;if(id&&id!=='latte'&&id!=='seasalt'){cx.save();cx.globalCompositeOperation='color';cx.fillStyle=RECIPES[id].cup;cx.beginPath();cx.arc(CX,CY,CR,0,7);cx.fill();cx.restore()}return}
  const c=cx;c.clearRect(0,0,440,440);
  c.fillStyle='#efe6d6';c.beginPath();c.arc(220,220,210,0,7);c.fill();c.strokeStyle='#d8c8ad';c.lineWidth=3;c.stroke();
  c.fillStyle='#fbf8f1';c.beginPath();c.arc(220,220,180,0,7);c.fill();
  const r=RECIPES[artRider?.order]||RECIPES.latte,g=c.createRadialGradient(205,200,20,220,220,160);
  g.addColorStop(0,shade(r.cup,18));g.addColorStop(.7,r.cup);g.addColorStop(1,shade(r.cup,-28));
  c.fillStyle=g;c.beginPath();c.arc(220,220,160,0,7);c.fill();
 }
 function shade(hex,p){const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,v+p));return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
 function pt(e){const b=cv.getBoundingClientRect();return {x:(e.clientX-b.left)*C/b.width,y:(e.clientY-b.top)*C/b.height}}
 function pour(p,now){
  const d=lastPt?Math.hypot(p.x-lastPt.x,p.y-lastPt.y):0,dt=Math.max(1,now-lastT),v=d/dt;
  const rad=Math.max(3,Math.min(24,20-v*13)),steps=Math.max(1,Math.ceil(d/3));
  cx.save();cx.beginPath();cx.arc(CX,CY,CR,0,7);cx.clip();
  for(let k=0;k<steps;k++){const t=(k+1)/steps,x=lastPt?lastPt.x+(p.x-lastPt.x)*t:p.x,y=lastPt?lastPt.y+(p.y-lastPt.y)*t:p.y;
   const g=cx.createRadialGradient(x,y,rad*.2,x,y,rad);g.addColorStop(0,'rgba(255,250,240,.95)');g.addColorStop(.75,'rgba(255,248,236,.8)');g.addColorStop(1,'rgba(255,248,236,0)');
   cx.fillStyle=g;cx.beginPath();cx.arc(x,y,rad,0,7);cx.fill()}
  cx.restore();lastPt=p;lastT=now;strokes++;
 }
 cv.addEventListener('pointerdown',e=>{pouring=true;cv.setPointerCapture(e.pointerId);lastPt=null;pour(pt(e),performance.now());e.preventDefault()});
 cv.addEventListener('pointermove',e=>{if(pouring)pour(pt(e),performance.now())});
 const stop=()=>{pouring=false;lastPt=null};cv.addEventListener('pointerup',stop);cv.addEventListener('pointercancel',stop);
 function openLatte(id){artRider=st.riders.find(r=>r.id===id);if(!artRider)return;strokes=0;lat.querySelector('[data-lt]').textContent='给'+artRider.name+'做一杯'+RECIPES[artRider.order].name;drawCup();lat.hidden=false;lat.querySelector('[data-ldone]').focus()}
 function closeLatte(){lat.hidden=true;artRider=null}
 lat.querySelector('[data-lreset]').onclick=()=>{strokes=0;drawCup()};
 lat.querySelector('[data-ldone]').onclick=()=>{
  if(!artRider)return;if(!strokes){toast('先倒一点奶泡吧');return}
  const sm=document.createElement('canvas');sm.width=sm.height=120;sm.getContext('2d').drawImage(cv,CX-CR-6,CY-CR-6,2*CR+12,2*CR+12,0,0,120,120);
  artRider.art=sm.toDataURL('image/webp',.8);const name=artRider.name;save();closeLatte();render();toast(name+'很喜欢这杯拉花 · 小费 +50%');
 };

 // ---------- 车厢上的人数小牌 ----------
 let badgeEl=null;
 function badge(){
  const car=(typeof trainMotion!=='undefined'?trainMotion:null)?.cars.find(c=>c.key==='cafe');if(!car)return;
  if(!badgeEl){badgeEl=document.createElement('span');badgeEl.className='cafe-badge';car.el.append(badgeEl)}
  const n=st.riders.length,art=st.riders.some(r=>r.wantsArt&&!r.art),mail=st.letters.some(l=>!l.read);
  badgeEl.textContent=n?(mail?'✉ ':'')+n+' 位客人'+(art?' · ☕':''):(mail?'✉':'');badgeEl.hidden=!n&&!mail;
 }

 // ---------- 启动 ----------
 catchUp();
 setInterval(()=>{if(st.lastHour!==hourKey())onHour(false)},5000);
 render();
 window.openCafe=open;
 window.cafe={state:()=>st,onHour,onFocusDone,settle,board,face,RECIPES,REGULARS,open,openLatte};
})();
