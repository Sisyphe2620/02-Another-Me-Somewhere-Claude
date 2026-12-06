// Another Me Somewhere · 车站小摊（整点大站特产）、温室车厢（种植）、实验室车厢（两样食材合成新配方）。
(()=>{
 const C=window.cafe;if(!C)return;
 const {INGREDIENTS:ING,LAB,ingSvg,cupSvg,toast}=C,RECIPES=C.RECIPES,stage=$('stage');
 const st=()=>C.state(),save=()=>{C.save();C.render()};
 const UNLOCK={greenhouse:300,lab:500},STALL_MAX=3,HARVEST=2;
 // 测试阶段：所有车厢一开始就有，不再显示解锁按钮（以后改成在车站买车厢，买了才出现在桌面上）
 const TEST_ALL_CARS=true;
 const add=(id,n=1)=>{const s=st();s.inv[id]=(s.inv[id]||0)+n};
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function overlay(cls,title,sub){
  const o=document.createElement('div');o.className='carview lib-overlay '+cls;o.hidden=true;
  o.innerHTML=`<div class="lib-board ws-board" role="dialog" aria-modal="true" aria-label="${title}"><div class="pb-head"><h2>${title}</h2><span class="pb-sub">${sub}</span><span class="cf-coins" data-coins></span><button class="cf-mini" data-decor>布置车厢</button><button class="carview-close" aria-label="关闭">✕</button></div><div data-body></div></div>`;
  stage.append(o);let last=null;
  const api={el:o,body:o.querySelector('[data-body]'),open(){last=document.activeElement;trainMotion?.unhover?.();o.hidden=false;api.render();requestAnimationFrame(()=>o.classList.add('on'));o.querySelector('.carview-close').focus()},
   close(){o.classList.remove('on');setTimeout(()=>o.hidden=true,200);last?.focus?.()},render(){}};
  o.querySelector('.carview-close').onclick=()=>api.close();o.addEventListener('click',e=>{if(e.target===o)api.close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!o.hidden)api.close()});
  return api;
 }
 const coins=o=>o.el.querySelector('[data-coins]').innerHTML='<i></i>'+st().coins;
 function lockedView(api,key,name,desc){
  const price=UNLOCK[key];
  api.body.innerHTML=`<div class="pb-card ws-lock"><h3>${name}还没开放</h3><p>${desc}</p><button class="fp-btn" data-unlock>${price} 金币解锁</button><p class="cf-empty">金币来自咖啡车厢：每到整点，乘客下车结账。</p></div>`;
  api.body.querySelector('[data-unlock]').onclick=()=>{const s=st();if(s.coins<price){toast('金币不够，还差 '+(price-s.coins));return}window.sfx?.coin();window.sfx?.sparkle();s.coins-=price;s.cars[key]=true;save();toast(name+'解锁了！');api.render()};
 }

 // ---------- 车站小摊：整点大站停靠时出现 ----------
 /* V2.59.52：去掉"站台小摊"招牌，改成停稳后从车站冒出一个对话气泡，点气泡打开小摊 */
 Object.assign(I18N.zh,{'ws.b0':'{st}到了～<br>站台上有<b>{ing}</b>，下车逛逛？','ws.b1':'<b>{ing}</b>只有{st}买得到，<br>趁停车去看看吧！','ws.b2':'停靠{st}。<br>今天高价收<b>{bean}</b>，顺便带份{ing}？','ws.bcup':'{st}到了！<br>摊上今天有只<b>古董杯</b>，快去看看～','ws.bgo':'去看看 ›'});
 Object.assign(I18N.en,{'ws.b0':'Now at {st}~<br>They sell <b>{ing}</b> here. Hop off?','ws.b1':'<b>{ing}</b> is only sold at {st}.<br>Take a look while we stop!','ws.b2':'Stopping at {st}.<br>Good prices for <b>{bean}</b> today, and some {ing}?','ws.bcup':'Now at {st}!<br>There\'s an <b>antique cup</b> at the stall today~','ws.bgo':'Take a look ›'});
 const stallBtn=document.createElement('button');stallBtn.className='ws-bubble';stallBtn.type='button';stallBtn.hidden=true;let bubbleAt='';
 document.querySelector('.railscene').append(stallBtn);
 const stall=overlay('ws-stall','站台小摊','');stall.el.querySelector('[data-decor]').remove();
 const stationIdx=()=>{const n=trainMotion?.stationName?.()||'';return HOUR_STATIONS.indexOf(n)};
 const stallKey=()=>C.hourKey()+'#'+stationIdx();
 function stallItem(){const i=stationIdx();return Object.keys(ING).find(k=>ING[k].from===i)}
 stall.render=()=>{
  coins(stall);const id=stallItem(),s=st();if(!id){stall.body.innerHTML='<p class="cf-empty">列车已经出发了。</p>';return}
  const g=ING[id];if(s.stall.key!==stallKey())s.stall={key:stallKey(),n:0};
  const MAXN=STALL_MAX+(window.amsEco?.stallBonus?.(g.from)||0),left=MAXN-s.stall.n,uses=LAB.filter(r=>r[0]===id||r[1]===id).length;
  stall.el.querySelector('.pb-sub').textContent=HOUR_STATIONS[g.from]+' · 本地特产';
  const gp=Math.round(g.price*(window.amsFeature?.isToday?.(g.from)?.7:1));   /* V2.59.66 今日特色站特产七折 */
  stall.body.innerHTML=`<div class="pb-card ws-stallcard">${ingSvg(id,120)}<div><h3>${g.name}</h3><p>${g.desc}</p><p class="ws-meta">每份 ${gp} 金币${gp<g.price?'（'+(window.amsFeature?.label?.()||'')+' 七折）':''} · 这一站还能买 ${left} 份 · 实验室里能用在 ${uses} 种配方</p><p class="ws-meta">你有 ${s.inv[id]||0} 份</p><button class="fp-btn" data-buy ${left?'':'disabled'}>${left?'买一份':'今天这站买完了'}</button></div></div>`;
  const cup=window.cupCollect?.stallCup(g.from,stallKey());
  if(cup)stall.body.insertAdjacentHTML('beforeend',`<div class="pb-card ws-stallcard ws-cupdeal">${window.cupCollect.cupImg(cup.id,96)}<div><h3>今天摊上有一只古董杯：${cup.name}</h3><p>${cup.desc}</p><p class="ws-meta">${cup.price} 金币 · 效果：${window.cupCollect.PERKS[cup.perk]} · 错过要等下次碰运气</p><button class="fp-btn" data-buycup="${cup.id}">买下这只杯子</button></div></div>`),stall.body.querySelector('[data-buycup]').onclick=e=>{if(window.cupCollect.buyCup(e.target.dataset.buycup))stall.render()};
  beanTrade(g.from);
  if(window.amsEco){window.amsEco._stall=stall;window.amsEco.stallExtra(stall.body,g.from)}   /* V2.59.54：明信片、车站修缮 */
  stall.body.querySelector('[data-buy]').onclick=()=>{const s=st();if(s.coins<gp){toast('金币不够，还差 '+(gp-s.coins));return}if(s.stall.n>=STALL_MAX+(window.amsEco?.stallBonus?.(g.from)||0))return;window.sfx?.buy();s.coins-=gp;s.stall.n++;add(id);save();stall.render();toast('买到一份'+g.name)};
 };
 // ---------- 站台收豆：每座站高价收一种豆，其他按普通价；也可以用豆子换这一站的特产 ----------
 const BEAN_PRICE={arabica:1.5,robusta:1,cacao:2,geisha:4};
 const STATION_WANT=['arabica','robusta','geisha','cacao','geisha','arabica','robusta','cacao','arabica','geisha','cacao','robusta'];
 const SWAP_COST=10;
 // 每一站收豆有上限：40 颗，地下每间储藏室多收 5 颗（让卖豆成为每小时到站的小仪式，而不是一次清仓）
 const buyCap=()=>40+(window.amsEco?.capBonus?.(stationIdx())||0)+5*Object.values(window.farm?.state()?.col?.rooms||{}).filter(t=>t==='store').length;
 function beanTrade(i){
  const F=window.farm;if(!F)return;const fs=F.state(),want=STATION_WANT[i],V=F.VARIETY,s=st();
  s.stall.swap=s.stall.swap||0;s.stall.sold=s.stall.sold||0;const left=Math.max(0,buyCap()-s.stall.sold);
  const rows=Object.keys(BEAN_PRICE).map(v=>{const n=fs.bag[v]||0,pr=Math.round(BEAN_PRICE[v]*(v===want?2:1)*(F.roastMult?.()||1)*(F.colBonus?.().sell||1)*10)/10;
   return `<div class="ws-bean${v===want?' want':''}"><i class="fm-bean" style="background:${V[v].color}"></i><b>${V[v].name}</b><span>有 ${n} 颗 · 每颗 ${pr} 金币${v===want?' · 本站高价收':''}</span><button class="cf-mini" data-sell="${v}" ${n>=5&&left>=5?'':'disabled'}>卖 5 颗 +${Math.round(pr*5)}</button><button class="cf-mini" data-sellall="${v}" ${n&&left?'':'disabled'}>卖 ${Math.min(n,left)||''} 颗</button></div>`}).join('');
  const id=Object.keys(ING).find(k=>ING[k].from===i),sw=2-s.stall.swap;
  stall.body.insertAdjacentHTML('beforeend',`<div class="pb-card ws-beans"><h3>站台收豆 <small>${HOUR_STATIONS[i]}最想要${V[want].name} · 这一站还收 ${left} 颗</small></h3>${rows}
   <p class="ws-meta">也可以用 ${SWAP_COST} 颗任意咖啡豆换一份${ING[id].name}（这一站还能换 ${sw} 次）</p><button class="fp-btn" data-swap ${sw>0&&F.beans()>=SWAP_COST?'':'disabled'}>用豆子换${ING[id].name}</button></div>`);
  stall.body.querySelectorAll('[data-sell],[data-sellall]').forEach(b=>b.onclick=()=>{const v=b.dataset.sell||b.dataset.sellall,n=Math.min(b.dataset.sell?5:fs.bag[v],Math.max(0,buyCap()-st().stall.sold)),pr=Math.round(BEAN_PRICE[v]*(v===want?2:1)*(F.roastMult?.()||1)*(F.colBonus?.().sell||1)*10)/10;if(!n||!F.sell(v,n))return;st().stall.sold=(st().stall.sold||0)+n;const got=Math.round(pr*n);st().coins+=got;window.sfx?.coin();save();stall.render();toast('卖掉 '+n+' 颗'+V[v].name+' +'+got+' 金币')});
  const sb=stall.body.querySelector('[data-swap]');sb.onclick=()=>{if(st().stall.swap>=2)return;let k=SWAP_COST;for(const v of ['robusta','arabica','cacao','geisha']){const d=Math.min(k,fs.bag[v]);if(d)F.sell(v,d);k-=d;if(!k)break}if(k)return;st().stall.swap++;add(id);window.sfx?.buy();save();stall.render();toast('换到一份'+ING[id].name)};
 }
 stallBtn.onclick=()=>stall.open();
 function fillBubble(){const i=stationIdx(),id=stallItem();if(!id)return;const stn=HOUR_STATIONS[i],ing=ING[id].name,bean=window.farm?.VARIETY?.[STATION_WANT[i]]?.name||'',cup=window.cupCollect?.stallCup?.(i,stallKey());
  const k=cup&&!window.cupCollect.has(cup.id)?'ws.bcup':'ws.b'+(bean?i%3:i%2);
  stallBtn.innerHTML='<span class="ws-btxt">'+(window.amsFeature?.isToday?.(i)?'<b>'+window.amsFeature.label()+'</b><br>':'')+t(k,{st:stn,ing,bean})+'</span><span class="ws-bgo">'+t('ws.bgo')+'</span>';stallBtn.setAttribute('aria-label',stallBtn.textContent);
  const sc=document.querySelector('.railscene'),se=document.querySelector('.tstation');if(!sc||!se)return;const R=sc.getBoundingClientRect(),S=se.getBoundingClientRect(),k2=R.width/sc.offsetWidth||1;
  stallBtn.style.left=Math.round((S.left-R.left+S.width*.55)/k2)+'px';stallBtn.style.bottom=Math.round((R.bottom-S.top)/k2-24)+'px'}
 setInterval(()=>{const show=trainMotion?.stationKind?.()==='big'&&stationIdx()>=0&&trainMotion.getState().phase==='stopped',key=show?stallKey():'';
  if(show&&key!==bubbleAt){bubbleAt=key;fillBubble();stallBtn.hidden=false;stallBtn.classList.remove('pop');void stallBtn.offsetWidth;stallBtn.classList.add('pop')}
  if(!show){bubbleAt='';stallBtn.hidden=true}if(!show&&!stall.el.hidden)stall.close()},1000);

 // ---------- 温室 ----------
 const CROPS=Object.keys(ING).filter(k=>ING[k].crop);
 const gh=overlay('ws-green','温室车厢','种香草和水果，挂机慢慢长');
 gh.el.querySelector('[data-decor]').onclick=()=>{gh.close();setTimeout(()=>window.openCarView?.('greenhouse'),220)};
 const left=p=>Math.max(0,p.at+ING[p.crop].crop*36e5-Date.now());
 const fmt=ms=>{const m=Math.ceil(ms/6e4);return m>=60?Math.floor(m/60)+' 小时 '+(m%60?m%60+' 分':''):m+' 分钟'};
 gh.render=()=>{
  coins(gh);const s=st();if(TEST_ALL_CARS){s.cars.greenhouse=1;s.cars.lab=1}const farmBtn='';if(!s.cars.greenhouse){lockedView(gh,'greenhouse','温室车厢','解锁后有 3 个花盆，可以种草莓、香草荚、柠檬、薰衣草。关掉程序也会继续长。');gh.body.insertAdjacentHTML('afterbegin','<div class="ws-farmrow">'+farmBtn+'<span>温室正中的玻璃罩沙盘：规划咖啡田，让咖啡小精灵种豆、浇水、收获。</span></div>');return}
  gh.body.innerHTML='<div class="ws-farmrow">'+farmBtn+'<span>温室正中的玻璃罩沙盘：规划咖啡田，让咖啡小精灵种豆、浇水、收获。</span></div><div class="ws-pots">'+s.plots.map((p,k)=>{
   if(!p)return `<div class="pb-card ws-pot"><img class="ws-potimg" src="assets/cafe/ui-pot.webp" alt=""><h3>空花盆</h3><div class="ws-seeds">${CROPS.map(c=>`<button class="cf-pick" data-plant="${k}:${c}">${ingSvg(c,34)}<span>${ING[c].name}</span><em>${ING[c].crop} 小时</em></button>`).join('')}</div></div>`;
   const ms=left(p),done=!ms,f=1-ms/(ING[p.crop].crop*36e5);
   return `<div class="pb-card ws-pot${done?' ripe':''}"><div class="ws-plant" style="--g:${done?1:Math.max(.35,f).toFixed(2)}">${done?ingSvg(p.crop,96):'<img src="assets/cafe/ui-sprout.webp" alt="" style="width:84px">'}</div><img class="ws-potimg sm" src="assets/cafe/ui-pot.webp" alt=""><h3>${ING[p.crop].name}</h3>${done?`<button class="fp-btn" data-harvest="${k}">收获 ×${HARVEST}</button>`:`<div class="ws-bar"><i style="width:${(f*100).toFixed(1)}%"></i></div><p class="ws-meta">还要 ${fmt(ms)}</p>`}</div>`}).join('')+'</div>';
 };
 gh.el.addEventListener('click',e=>{
  if(e.target.closest('[data-farm]')){gh.close();setTimeout(()=>window.farm?.open(),220);return}
  const pl=e.target.closest('[data-plant]');if(pl){const [k,c]=pl.dataset.plant.split(':');window.sfx?.soil();st().plots[+k]={crop:c,at:Date.now()};save();gh.render();return}
  const hv=e.target.closest('[data-harvest]');if(hv){const k=+hv.dataset.harvest,p=st().plots[k];window.sfx?.pop();add(p.crop,HARVEST);st().plots[k]=null;save();gh.render();toast('收获了 '+HARVEST+' 份'+ING[p.crop].name)}
 });
 setInterval(()=>{if(!gh.el.hidden)gh.render()},20000);

 // ---------- 实验室 ----------
 const lab=overlay('ws-lab','实验室车厢','两样食材放进烧瓶，看看能做出什么');
 lab.el.querySelector('[data-decor]').onclick=()=>{lab.close();setTimeout(()=>window.openCarView?.('lab'),220)};
 let pick=[];
 lab.render=()=>{
  coins(lab);const s=st();if(TEST_ALL_CARS)s.cars.lab=1;if(!s.cars.lab){lockedView(lab,'lab','实验室车厢','解锁后可以把两样食材放在一起实验，发现 12 种新配方，加进咖啡车厢的菜单。');return}
  pick=pick.filter(id=>(s.inv[id]||0)>(pick.filter(x=>x===id).length-1));
  const inv=Object.entries(s.inv).filter(([,n])=>n>0);
  const slot=k=>pick[k]?`<button class="ws-flask full" data-unpick="${k}">${ingSvg(pick[k],64)}<span>${ING[pick[k]].name}</span></button>`:`<div class="ws-flask"><span>放一样食材</span></div>`;
  const found=LAB.filter(r=>s.unlocked.includes(r[2])).length;
  lab.body.innerHTML=`<div class="ws-labgrid"><div class="pb-card"><h3>实验台</h3><div class="ws-bench">${slot(0)}<b>+</b>${slot(1)}</div><button class="fp-btn" data-mix ${pick.length===2?'':'disabled'}>开始实验</button><div class="ws-result" data-result></div>
   <h3 style="margin-top:16px">食材柜</h3><div class="cf-inv ws-inv">${inv.length?inv.map(([id,n])=>`<button data-pick="${id}" title="${ING[id].name}">${ingSvg(id,40)}<b>${n}</b></button>`).join(''):'<p class="cf-empty">没有食材。整点停站去站台小摊买，或者在温室种。</p>'}</div></div>
   <div class="pb-card"><h3>配方本 <small>${found} / ${LAB.length}</small></h3><div class="ws-book">${LAB.map(r=>s.unlocked.includes(r[2])?`<div class="ws-recipe got">${cupSvg(r[2],40)}<div><b>${RECIPES[r[2]].name}</b><small>${ING[r[0]].name} + ${ING[r[1]].name} · ${RECIPES[r[2]].price} 金币</small></div></div>`:`<div class="ws-recipe"><span class="ws-q">?</span><div><b>？？？</b><small>${r[3]}</small></div></div>`).join('')}</div></div></div>`;
 };
 lab.el.addEventListener('click',e=>{
  const s=st();
  const pk=e.target.closest('[data-pick]');if(pk){const id=pk.dataset.pick;if(pick.length<2&&(s.inv[id]||0)>pick.filter(x=>x===id).length){pick.push(id);lab.render()}return}
  const up=e.target.closest('[data-unpick]');if(up){pick.splice(+up.dataset.unpick,1);lab.render();return}
  if(e.target.closest('[data-mix]')&&pick.length===2){
   const [a,b]=pick,r=LAB.find(r=>(r[0]===a&&r[1]===b)||(r[0]===b&&r[1]===a));
   if(!r){window.sfx?.poof();pick=[];lab.render();const got=window.cupCollect?.onLabFail();lab.body.querySelector('[data-result]').innerHTML=got?'<p class="ws-fail">噗——彩色的烟散开，台子上多了一只歪歪的烧瓶杯！</p>':'<p class="ws-fail">噗——冒出一小团彩色的烟。这两样好像不太搭，食材没有用掉。</p>';return}
   window.sfx?.pop();setTimeout(()=>window.sfx?.sparkle(),150);const isNew=!s.unlocked.includes(r[2]);s.inv[a]--;s.inv[b]--;pick=[];
   if(isNew)s.unlocked.push(r[2]);else s.coins+=Math.round(RECIPES[r[2]].price*1.5);
   save();lab.render();
   lab.body.querySelector('[data-result]').innerHTML=`<div class="ws-win">${cupSvg(r[2],72)}<p>${isNew?'发现新配方：<b>'+RECIPES[r[2]].name+'</b>！已加进咖啡车厢可选菜单。':'又做了一份'+RECIPES[r[2]].name+'，卖给了路过的乘客 +'+Math.round(RECIPES[r[2]].price*1.5)+' 金币。'}</p></div>`;
   if(isNew)toast('发现新配方：'+RECIPES[r[2]].name);
  }
 });

 window.openGreenhouse=()=>gh.open();window.openLab=()=>lab.open();window.openStall=()=>stall.open();
 window.workshop={add,gh,lab,stall,CROPS};
})();
