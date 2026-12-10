// Another Me Somewhere · 车厢商店与宠物收养（V2.59.69）
// 车厢商店：点火车头 → 🛒 车厢商店。没有的车厢都列在这里，每节一段简短引导，价格按"已经买了几节"递增（越往后越贵）。
//   买下后写 ams-cars-v1（OWNED_CARS），接到现有编组的最后，刷新页面重新编组。
// 宠物收养：每经过 7 座整点大站，第 7 站的站台上会出现一只小猫或小狗，问要不要收养；
//   有起居室车厢才能收养（收养后在起居室里出现），没有就提示需要起居室车厢。存 ams-pets-v1 {stops,adopted:[]}。
(()=>{
 const PRICES=[150,300,500,800,1200,1800,2600,3600];
 const CAR_TXT={
  bedroom:{zh:'走了一天也累了吧？有一张小床，旅人就能在车上安心睡个好觉。',en:'Tired after a long day? With a little bed, the traveler can sleep soundly on board.'},
  living:{zh:'一个人的旅途太孤单？用这个起居室车厢来招待朋友，或者养一只小宠物陪伴你吧！',en:'Lonely on the road? Use this living room to welcome friends, or keep a little pet for company!'},
  postal:{zh:'想念家里的那个你？有了邮政车厢，就能在车站寄明信片回家，也能收到远方的来信。',en:'Missing the you back home? With a postal car you can send postcards home and receive letters from afar.'},
  observation:{zh:'透过大玻璃窗看风景，用望远镜把沿途的美景收集成桌面壁纸。',en:'Watch the scenery through big windows and collect beautiful views as wallpapers with the telescope.'},
  greenhouse:{zh:'种草莓、香草和柠檬，给咖啡和实验室准备新鲜食材。',en:'Grow strawberries, vanilla and lemons: fresh ingredients for coffee and the lab.'},
  lab:{zh:'把两样食材放在一起做实验，发现新的咖啡配方。',en:'Combine two ingredients in experiments and discover new coffee recipes.'},
  entertainment:{zh:'书柜和游戏机，旅途中放松一下，读读书、玩一局。',en:'A bookcase and a game console to relax on the journey.'},
  aquarium:{zh:'钓到的鱼不用再挤在小水桶里，把它们养进大鱼缸，天天看它们游。',en:'No more cramped bucket: keep the fish you catch in a big tank and watch them swim.'}};
 Object.assign(I18N.zh,{'cs.title':'车厢商店','cs.hint':'买下的车厢会接在列车最后面。买得越多，下一节越贵。','cs.buy':'买下 · {p} 金币','cs.poor':'金币不够，还差 {n}','cs.done':'{name}接上了！列车重新编组…','cs.none':'所有车厢都已经买齐了。','cs.close':'关闭',
  'pt.cat':'小奶猫','pt.dog':'小奶狗','pt.ask':'站台上有一只{p}一直跟着你，好像想一起去旅行。要收养它吗？','pt.yes':'收养它','pt.no':'下次吧','pt.noroom':'站台上有一只{p}一直跟着你……可惜列车上没有地方养它。买一节起居室车厢，下次遇到就能收养了。','pt.ok':'知道了','pt.got':'{p}住进了起居室车厢！'});
 Object.assign(I18N.en,{'cs.title':'Car Shop','cs.hint':'New cars are coupled at the back. The more you buy, the pricier the next one.','cs.buy':'Buy · {p} coins','cs.poor':'Not enough coins, {n} short','cs.done':'{name} coupled! Re-forming the train…','cs.none':'You own every car.','cs.close':'Close',
  'pt.cat':'kitten','pt.dog':'puppy','pt.ask':'A little {p} keeps following you on the platform, as if it wants to travel too. Adopt it?','pt.yes':'Adopt','pt.no':'Not now','pt.noroom':'A little {p} keeps following you… but there is no room for it on the train. Buy a living room car and you can adopt one next time.','pt.ok':'OK','pt.got':'The {p} moved into the living room car!'});
 const C=()=>window.cafe?.state?.(),toast=m=>window.cafe?.toast?.(m);
 const price=()=>PRICES[Math.min(PRICES.length-1,Math.max(0,OWNED_CARS.length-CAR_START.length))];
 // ---------- 车厢商店 ----------
 const shop=document.createElement('div');shop.className='arrange car-shop';shop.hidden=true;document.body.append(shop);
 function render(){const list=TRAIN_ALL.filter(k=>!OWNED_CARS.includes(k)),p=price(),coins=C()?.coins||0;
  shop.innerHTML=`<div class="ar-card"><h3>🛒 ${t('cs.title')}</h3><p>${t('cs.hint')}</p><div class="cs-list">${list.length?list.map(k=>`<div class="cs-item"><img src="assets/train/${k}.webp" alt=""><div><b>${TRAIN_CARS[k]?.name||k}</b><p>${CAR_TXT[k]?.[LANG]||CAR_TXT[k]?.en||''}</p><button type="button" class="fp-btn" data-buy="${k}" ${coins<p?'disabled':''}>${coins<p?t('cs.poor',{n:p-coins}):t('cs.buy',{p})}</button></div></div>`).join(''):`<p>${t('cs.none')}</p>`}</div>
   <div class="ar-btns"><button type="button" class="ar-cancel">${t('cs.close')}</button></div></div>`}
 shop.addEventListener('click',e=>{if(e.target===shop||e.target.closest('.ar-cancel')){shop.hidden=true;return}
  const b=e.target.closest('[data-buy]');if(!b||b.disabled)return;const k=b.dataset.buy,p=price(),s=C();if(!s||s.coins<p)return;
  s.coins-=p;window.cafe.save();window.sfx?.coin?.();window.sfx?.sparkle?.();OWNED_CARS.push(k);
  try{localStorage.setItem(CARS_KEY,JSON.stringify(OWNED_CARS));localStorage.setItem(TRAIN_ORDER_KEY,JSON.stringify([...TRAIN_ORDER,k]))}catch{}
  if(k==='greenhouse'||k==='lab'){s.cars=s.cars||{};s.cars[k]=1;window.cafe.save()}
  shop.hidden=true;toast(t('cs.done',{name:TRAIN_CARS[k]?.name||k}));setTimeout(()=>location.reload(),1600)});
 window.carShop={open(){render();shop.hidden=false},price,TEXT:CAR_TXT};

 // ---------- 宠物收养：每第 7 座大站 ----------
 let P={stops:0,adopted:[],last:''};try{Object.assign(P,JSON.parse(localStorage.getItem('ams-pets-v1')||'{}'))}catch{}
 const saveP=()=>{try{localStorage.setItem('ams-pets-v1',JSON.stringify(P))}catch{}};
 const pop=document.createElement('div');pop.className='eco-pop pet-pop';pop.hidden=true;document.body.append(pop);
 function ask(kind){const hasRoom=OWNED_CARS.includes('living'),p=t('pt.'+kind);window.sfx?.pop?.();
  pop.innerHTML=`<div class="cf-paper pet-card"><img src="assets/pets/${kind}-happy.webp" alt=""><p>${t(hasRoom?'pt.ask':'pt.noroom',{p})}</p><p>${hasRoom?`<button class="fp-btn" data-y>${t('pt.yes')}</button> <button class="cf-mini" data-n>${t('pt.no')}</button>`:`<button class="fp-btn" data-n>${t('pt.ok')}</button>`}</p></div>`;pop.hidden=false;
  pop.querySelector('[data-y]')?.addEventListener('click',()=>{if(!P.adopted.includes(kind))P.adopted.push(kind);saveP();pop.hidden=true;window.sfx?.sparkle?.();toast(t('pt.got',{p}))});
  pop.querySelector('[data-n]').addEventListener('click',()=>pop.hidden=true)}
 setInterval(()=>{if(typeof trainMotion==='undefined'||trainMotion.stationKind?.()!=='big'||trainMotion.getState().phase!=='stopped')return;
  const key=(window.cafe?.hourKey?.()||'')+'#'+(trainMotion.stationName?.()||'');if(P.last===key)return;P.last=key;P.stops++;saveP();
  if(P.stops%7)return;const left=['cat','dog'].filter(k=>!P.adopted.includes(k));if(!left.length)return;setTimeout(()=>ask(left[Math.random()*left.length|0]),4000)},2000);
 window.petAdopt={adopted:()=>P.adopted,ask,state:()=>P};
})();
