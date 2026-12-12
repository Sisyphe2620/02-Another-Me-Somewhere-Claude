// Another Me Somewhere · 满级后的金币和豆子出口（V2.59.54）
// 深烘批次（咖啡面板）、明信片与家书、车站修缮（站台小摊面板里）、背景墙与列车涂装的购买记录。
// 存储键 ams-eco-v1。其他玩法只通过 window.amsEco 的几个钩子接进来：
//   cafe.js 结账 onSettle(st)；workshop.js 小摊 stallExtra(body,i)、capBonus(i)、stallBonus(i)；
//   train.js setupStation 用 stationImg(id,img)；car-view.js 用 wallOwned/buyWall/liveries/setLivery。
(()=>{
 const KEY='ams-eco-v1';let E={};try{E=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){E={}}
 E.roast=E.roast||null;E.cards=E.cards||[];E.read=E.read||0;E.reno=E.reno||{};E.walls=E.walls||[];E.liv=E.liv||[''];E.livery=E.livery||'';
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(E))}catch(e){}};
 const C=()=>window.cafe?.state(),F=()=>window.farm,toast=m=>window.cafe?.toast?.(m),hourMs=3600e3;
 const coins=n=>{const s=C();if(!s||s.coins<n){toast(t('eco.noCoin',{n:n-(s?.coins||0)}));return false}s.coins-=n;window.cafe.save();return true};
 const beans=n=>{const f=F();if(!f||f.beans()<n){toast(t('eco.noBean',{n}));return false}f.spendBeans(n);f.save?.();return true};

 Object.assign(I18N.zh,{'eco.noCoin':'金币不够，还差 {n}','eco.noBean':'咖啡豆不够，需要 {n} 颗',
  'eco.roast':'深烘批次','eco.roastDesc':'用 {b} 颗咖啡豆慢慢深烘 {h} 小时，烘出 {n} 杯深烘特调。烘好后每到一站，会有一位熟客专门来喝一杯（{p} 金币）。',
  'eco.roastGo':'开始深烘（{b} 颗豆）','eco.roasting':'正在深烘…还要 {m} 分钟','eco.roastLeft':'深烘特调还剩 {n} 杯，每站来一位熟客','eco.roastCome':'有位熟客专程来喝深烘特调 +{p}',
  'eco.post':'明信片','eco.postDesc':'买一张{st}的明信片寄回家，"家里的你"会回信。','eco.postBuy':'买下寄回家（{p} 金币）','eco.postSent':'这一站的明信片已经寄过了','eco.postAll':'已寄出 {n} / 12 张',
  'eco.letterNew':'收到一封家书','eco.cycle':'第 {n} 段旅程','eco.letters':'读家书','eco.lettersTitle':'家里的你寄来的信','eco.noLetter':'还没有家书。在车站买明信片寄回家吧。',
  'eco.reno':'车站修缮','eco.renoStage':'第 {s} / 2 阶段 · {name}','eco.renoNeed':'还需 {c} 金币、{b} 颗豆','eco.renoGiveC':'投 {n} 金币','eco.renoGiveB':'投 {n} 颗豆',
  'eco.renoDone':'{st}修缮完成！','eco.renoAll':'这座车站已经修好了，谢谢你。','eco.renoR1':'奖励：车站翻修一新，这站多收 20 颗豆、特产多买 2 份','eco.renoR2':'奖励：车站加盖成两层，还多卖一种特产',
  'eco.second':'修缮谢礼 · 另一种特产','eco.buyOne':'买一份（{p} 金币）',
  'eco.wallBuy':'买下这面墙（{p} 金币）','eco.livery':'列车涂装','eco.livBuy':'{p} 金币'});
 Object.assign(I18N.en,{'eco.noCoin':'Not enough coins, {n} short','eco.noBean':'Not enough beans, need {n}',
  'eco.roast':'Dark roast batch','eco.roastDesc':'Slow-roast {b} beans for {h} hours to make {n} cups of dark roast. Once ready, a regular comes by at every station just for a cup ({p} coins).',
  'eco.roastGo':'Start roasting ({b} beans)','eco.roasting':'Roasting… {m} min left','eco.roastLeft':'{n} cups of dark roast left, one regular per station','eco.roastCome':'A regular came for the dark roast +{p}',
  'eco.post':'Postcard','eco.postDesc':'Buy a postcard of {st} and send it home. The you back home will write back.','eco.postBuy':'Buy and send home ({p} coins)','eco.postSent':'Already sent a postcard from this station','eco.postAll':'{n} / 12 sent',
  'eco.letterNew':'A letter from home','eco.cycle':'Journey {n}','eco.letters':'Letters from home','eco.lettersTitle':'From the you back home','eco.noLetter':'No letters yet. Send a postcard home from a station.',
  'eco.reno':'Station restoration','eco.renoStage':'Stage {s} / 2 · {name}','eco.renoNeed':'Still needs {c} coins and {b} beans','eco.renoGiveC':'Give {n} coins','eco.renoGiveB':'Give {n} beans',
  'eco.renoDone':'{st} restoration done!','eco.renoAll':'This station is fully restored. Thank you.','eco.renoR1':'Reward: a restored station, 20 more beans bought here, 2 more specialties each stop','eco.renoR2':'Reward: a second floor and a second specialty',
  'eco.second':'Thank-you gift · another specialty','eco.buyOne':'Buy one ({p} coins)',
  'eco.wallBuy':'Buy this wall ({p} coins)','eco.livery':'Train livery','eco.livBuy':'{p} coins'});

 // ---------- 深烘批次 ----------
 const ROAST={beans:150,hours:4,cups:8,pay:45};
 function onSettle(){if(!E.roast||Date.now()<E.roast.until||E.roast.cups<=0)return 0;E.roast.cups--;if(!E.roast.cups)E.roast=null;save();setTimeout(()=>toast(t('eco.roastCome',{p:ROAST.pay})),1200);return ROAST.pay}
 function roastCard(){
  const r=E.roast;let inner;
  if(r&&Date.now()<r.until)inner=`<p class="ws-meta">${t('eco.roasting',{m:Math.ceil((r.until-Date.now())/60000)})}</p>`;
  else if(r)inner=`<p class="ws-meta">${t('eco.roastLeft',{n:r.cups})}</p>`;
  else inner=`<button class="fp-btn" data-roast>${t('eco.roastGo',{b:ROAST.beans})}</button>`;
  return `<h3>☕ ${t('eco.roast')}</h3><p>${t('eco.roastDesc',{b:ROAST.beans,h:ROAST.hours,n:ROAST.cups,p:ROAST.pay})}</p>${inner}`}
 setInterval(()=>{const regs=document.querySelector('[data-regs]');if(!regs||!regs.offsetParent)return;const card=regs.closest('.pb-card');if(!card)return;
  let el=card.parentNode.querySelector('.eco-roast');if(!el){el=document.createElement('div');el.className='pb-card eco-roast';card.before(el);el.addEventListener('click',e=>{if(!e.target.closest('[data-roast]')||E.roast)return;if(!beans(ROAST.beans))return;window.sfx?.pop();E.roast={until:Date.now()+ROAST.hours*hourMs,cups:ROAST.cups};save();el.innerHTML=roastCard()})}
  const h=roastCard();if(el._h!==h){el._h=h;el.innerHTML=h}},1000);

 // ---------- 明信片与家书 ----------
 const CARD_PRICE=60;
 const HOME={zh:[
  '你走的那天晚上，我在你的桌子前醒过来。键盘还是热的，咖啡已经凉了。我替你把明天的事写进了本子里。别担心，我会好好过的。',
  '今天替你上班。同事说你最近好像精神了点。我没告诉他们，其实是你在很远的地方看风景。',
  '收到你的明信片啦，我把它贴在冰箱上。早上开冰箱门的时候，像是你在跟我说早安。',
  '我学会做你常吃的那碗面了，但总觉得少了点什么。大概是少了一个在旁边说"好香"的人。',
  '下雨了。我撑着你的伞走回家，路上的灯一盏一盏亮起来。你那边下雨了吗？',
  '妈妈打电话来，问你最近好不好。我说很好，在努力生活。这句话我是替两个人说的。',
  '你寄来的明信片越来越多了，冰箱门贴不下，我把它们移到了墙上，排成一条长长的铁路。',
  '周末我去了你一直说要去、却没去成的那家书店。我买了一本书，留着等你回来一起看。',
  '有时候我会忘记自己是纸做的。直到风吹进窗子，我轻轻晃了一下，才想起来。',
  '今天看到一列火车从桥上开过去，我挥了挥手。不知道你是不是在上面。',
  '我把你的房间整理好了，被子晒过太阳，窗台上的植物也长高了。随时可以回来。',
  '听说列车的终点叫原点站。到了那里，你可以选择回家，也可以继续往前走。不管你选哪一个，我都在这里。'],
 en:[
  'The night you left, I woke up at your desk. The keyboard was still warm and the coffee had gone cold. I wrote tomorrow\'s things in your notebook. Don\'t worry, I\'ll take good care of things.',
  'Went to work for you today. A coworker said you seem brighter lately. I didn\'t tell them you\'re far away, looking at the view.',
  'Your postcard arrived. I stuck it on the fridge. Opening the door in the morning feels like you saying good morning.',
  'I learned to make the noodles you always eat, but something is missing. Maybe someone beside me saying "smells good".',
  'It rained. I walked home under your umbrella while the street lamps came on one by one. Is it raining where you are?',
  'Mom called and asked how you\'re doing. I said fine, working hard at living. I said it for both of us.',
  'So many postcards now that the fridge is full. I moved them to the wall, lined up like a long railway.',
  'On the weekend I went to the bookshop you kept meaning to visit. I bought a book to read together when you\'re back.',
  'Sometimes I forget I\'m made of paper. Then a breeze comes through the window, I sway a little, and remember.',
  'Saw a train cross the bridge today and waved. I wonder if you were on it.',
  'I tidied your room, aired the quilt in the sun, and the plant on the sill grew taller. Come back anytime.',
  'They say the last stop is called Origin. There you can choose to come home or keep going. Whichever you choose, I\'ll be here.']};
 /* V2.59.57 二周目（新的旅程）用第二组家书：回过家、又出发之后，两个你之间的信 */
 const HOME2={zh:[
  '你又出发了。这次我没在书桌前醒来，而是在站台上目送你。原来送别的人是这种心情。',
  '我把你上一趟寄回来的明信片收进了一个铁盒子。新的明信片，我想贴在门后面。',
  '今天我第一次自己去看了海。不是替你，是我自己想去。你不会生气吧？',
  '我开始在你的本子上写自己的事了。用的是另一种颜色的笔，这样我们分得清。',
  '楼下的猫认得我了。它大概分不清我们两个。我觉得这样也挺好。',
  '你那边的咖啡还是那么香吗？我学会用手冲壶了，手还是会抖，但冲出来的味道越来越像你。',
  '雨季过去了。阳台上那盆植物开了一朵小花，我拍了照片，夹在这封信里。',
  '有时候我想，也许我们本来就是同一个人，只是一个负责出发，一个负责等。',
  '昨晚梦见了远方号。车窗里有灯光，我站在铁轨边，听见你在车上笑。',
  '我把你的房间又打扫了一遍。被子是新晒的，枕头边放着你喜欢的那本书。',
  '鹤婆婆来信了，说你最近过得很好。她的字好漂亮，像一排小小的脚印。',
  '原点站的灯又亮了。这次不管你回不回来，我都不会再担心了。因为我知道，你一直在路上，也一直在家里。'],
 en:[
  'You set off again. This time I didn\'t wake at the desk, I saw you off from the platform. So this is what it feels like to be the one waving.',
  'I put the postcards from your last trip in a tin box. The new ones will go on the back of the door.',
  'I went to see the sea today. Not for you, for me. You won\'t mind, will you?',
  'I started writing my own days in your notebook, in a different colored pen so we can tell them apart.',
  'The cat downstairs knows me now. It probably can\'t tell us apart. I think that\'s fine.',
  'Is the coffee still good out there? I learned the pour-over kettle. My hand still shakes, but it tastes more like yours.',
  'The rainy season is over. The plant on the balcony opened a little flower. I took a photo and slipped it in this letter.',
  'Sometimes I think we were always one person: one who leaves, and one who waits.',
  'Last night I dreamed of the train. Lights in the windows, me by the tracks, and you laughing inside.',
  'I cleaned your room again. Fresh-aired quilt, and the book you like beside the pillow.',
  'Granny Crane wrote to me. She says you\'re doing well. Her handwriting is lovely, like a row of tiny footprints.',
  'The lights at Origin are on again. Whether you come home or not, I won\'t worry anymore. You\'re always on the road, and always home.']};
 const letters=()=>{const H=(E.cycle||1)>1?HOME2:HOME;return H[LANG]||(String(LANG).startsWith('zh')?H.zh:H.en)};
 /* V2.59.58 用户要求（方案 1+2 + 地图碎片）：
    · 车站等级 lv：0 没有碎片；1 收集到地图碎片（简陋小站，1 星）；2 翻修一新（2 星）；3 两层车站（3 星）。
    · 第一次停稳时点车站上的「地图碎片」才收集到，错过就等下次轮到这站；收集后要到下一次停靠才能升级，每次停靠最多升一级，也要亲手点车站上的「升级」。
    · 车站翻修（lv≥2）后才卖明信片；寄出的明信片隔天才有回信，一天最多来一封家书。 */
 Object.assign(I18N.zh,{'eco.frag':'地图碎片','eco.fragGot':'收集到{st}的地图碎片！在手账「地图」页能看到','eco.upTok':'升级车站','eco.upTitle':'升级{st}',
  'eco.upCost':'需要 {c} 金币、{b} 颗咖啡豆','eco.upGo':'升级','eco.upLater':'下次再说','eco.upNext':'下次停靠就能看到新样子',
  'eco.postLock':'这座车站翻修一新之后，才有明信片卖。','eco.postCar':'要先有邮政车厢，才能寄明信片、收远方的来信。点火车头打开车厢商店购买。','eco.renoStars':'车站等级','eco.renoHint0':'停靠时点车站上的「地图碎片」收集它，之后才能修缮。','eco.renoHint':'停靠时点车站上的「升级车站」，每次停靠最多升一级。','eco.renoMax':'这座车站已经修到最好了，谢谢你。',
  'eco.wait':'家书在路上，明天才到','mp.title':'旅行地图','mp.hint':'到每座整点大站，停稳时点车站上的地图碎片收集它。集齐 12 片，就是远方号的整条路线。','mp.got':'已收集 {n} / 12','mp.stars':'★ 越多，车站修得越好：一星收集、二星翻修、三星加盖两层'});
 Object.assign(I18N.en,{'eco.frag':'Map piece','eco.fragGot':'Got the map piece of {st}! See the Map page in your journal','eco.upTok':'Upgrade station','eco.upTitle':'Upgrade {st}',
  'eco.upCost':'Needs {c} coins and {b} beans','eco.upGo':'Upgrade','eco.upLater':'Later','eco.upNext':'You\'ll see the new look next stop',
  'eco.postLock':'Postcards are sold once this station is restored.','eco.postCar':'You need a postal car to send postcards and receive letters. Tap the locomotive to open the car shop.','eco.renoStars':'Station level','eco.renoHint0':'Tap the map piece on the station when stopped to collect it; then you can restore it.','eco.renoHint':'Tap "Upgrade station" on the station when stopped, one level per stop.','eco.renoMax':'This station is fully restored. Thank you.',
  'eco.wait':'A letter is on its way, arriving tomorrow','mp.title':'Travel Map','mp.hint':'At each hourly station, tap the map piece on the station while stopped. Collect all 12 to see the whole route.','mp.got':'{n} / 12 collected','mp.stars':'More ★ means a better station: 1 collected, 2 restored, 3 two floors'});
 E.sentAt=E.sentAt||{};E.cards.forEach(i=>{if(!E.sentAt[i])E.sentAt[i]=Date.now()});
 const DAY=ts=>amsDay(ts);
 function availCount(){let prev=-1e9,n=0;const today=DAY(journeyNow());for(const i of E.cards){const d=Math.max(DAY(E.sentAt[i]||0)+1,prev+1);if(d>today)break;prev=d;n++}return n}
 setInterval(()=>{if(!OWNED_CARS.includes('postal'))return;const n=availCount();if(n>(E.noti||0)){E.noti=n;save();window.sfx?.sparkle?.();toast(t('eco.letterNew'))}},5000);
 function openLetters(){
  let o=document.querySelector('.eco-pop');if(!o){o=document.createElement('div');o.className='eco-pop';document.body.append(o);o.addEventListener('click',e=>{if(e.target===o||e.target.closest('.carview-close'))o.hidden=true})}
  const n=availCount(),L=letters().slice(0,n);E.read=n;E.noti=Math.max(E.noti||0,n);save();
  o.innerHTML=`<div class="cf-paper"><button class="carview-close" aria-label="✕">✕</button><h3>${t('eco.lettersTitle')}${(E.cycle||1)>1?' · '+t('eco.cycle',{n:E.cycle}):''}</h3>${L.length?L.map((s,i)=>`<p><b>${i+1}.</b> ${s}</p>`).join(''):`<p>${t('eco.noLetter')}</p>`}${E.cards.length>n?`<p class="ws-meta">✉ ${t('eco.wait')}</p>`:''}</div>`;o.hidden=false}
 addEventListener('keydown',e=>{const o=document.querySelector('.eco-pop');if(e.key==='Escape'&&o&&!o.hidden)o.hidden=true});
 function sendCard(i){if(!OWNED_CARS.includes('postal')||E.cards.includes(i)||lv(i)<2||!coins(CARD_PRICE))return false;window.sfx?.buy();E.cards.push(i);E.sentAt[i]=journeyNow();save();toast(t('eco.wait'));return true}

 // ---------- 车站等级：地图碎片 + 修缮 ----------
 const UPS=[null,null,{c:600,b:150},{c:2000,b:500}];   /* 升到 2 级、3 级的花费 */
 const R=i=>{const r=E.reno[i]||(E.reno[i]={lv:0});if(r.lv==null)r.lv=r.s>0?Math.min(3,r.s+1):0;return r};
 const lv=i=>R(i).lv;
 const capBonus=i=>lv(i)>=2?20:0,stallBonus=i=>lv(i)>=2?2:0;
 // 车站图：0、1 级 station-NN-a.webp（简陋），2 级 -b（翻新），3 级原图。图没放进来就用原图；招牌位置登记在 STATION_SIGNS 'NNa'/'NNb'
 const NN=i=>String(i+1).padStart(2,'0'),VAR=['a','a','b',''],vOK={};
 function preloadV(i,v){const k=i+v;if(k in vOK)return;vOK[k]=false;const im=new Image();im.onload=()=>{vOK[k]=true;drawMap()};im.src='assets/stations/station-'+NN(i)+'-'+v+'.webp'}
 HOUR_STATIONS.forEach((_,i)=>{const v=VAR[lv(i)];if(v)preloadV(i,v)});
 const imgOf=i=>{const v=VAR[lv(i)];return v&&vOK[i+v]?'assets/stations/station-'+NN(i)+'-'+v+'.webp':'assets/stations/station-'+NN(i)+'.webp'};
 function stationImg(name,img){const i=HOUR_STATIONS.indexOf(name);if(i<0||!img)return null;const v=VAR[lv(i)];if(v)preloadV(i,v);
  return v&&vOK[i+v]?{img:'assets/stations/station-'+NN(i)+'-'+v+'.webp',sign:NN(i)+v}:null}
 const visitKey=i=>(window.cafe?.hourKey?.()||'')+'#'+i;
 // 停稳在大站时，车站左上角浮一个小按钮：没碎片→「地图碎片」；有碎片、这次停靠还没动过、没满级→「升级车站」
 const tok=document.createElement('button');tok.type='button';tok.className='eco-tok';tok.hidden=true;document.querySelector('.railscene')?.append(tok);
 function curStation(){if(typeof trainMotion==='undefined'||trainMotion.stationKind?.()!=='big'||trainMotion.getState().phase!=='stopped')return -1;return HOUR_STATIONS.indexOf(trainMotion.stationName?.()||'')}
 setInterval(()=>{const i=curStation();let kind='';if(i>=0){const r=R(i);if(r.lv===0)kind='frag';else if(r.lv<3&&r.visit!==visitKey(i))kind='up'}
  if(!kind){tok.hidden=true;tok.dataset.k='';return}
  if(tok.dataset.k!==kind+i){tok.dataset.k=kind+i;tok.dataset.i=i;tok.className='eco-tok eco-tok-'+kind;tok.innerHTML=kind==='frag'?'<i>🗺</i><span>'+t('eco.frag')+'</span>':'<i>🔨</i><span>'+t('eco.upTok')+'</span>';tok.hidden=false;tok.classList.add('pop')}
  const sc=document.querySelector('.railscene'),se=document.querySelector('.tstation');if(sc&&se){const A=sc.getBoundingClientRect(),S=se.getBoundingClientRect(),k=A.width/sc.offsetWidth||1;tok.style.left=Math.round((S.left-A.left+S.width*.12)/k)+'px';tok.style.bottom=Math.round((A.bottom-S.top)/k-30)+'px'}},700);
 tok.addEventListener('click',()=>{const i=+tok.dataset.i,r=R(i);if(curStation()!==i)return;
  if(r.lv===0){r.lv=1;r.visit=visitKey(i);save();window.sfx?.sparkle?.();toast(t('eco.fragGot',{st:HOUR_STATIONS[i]}));tok.hidden=true;tok.dataset.k='';drawMap();return}
  if(r.lv>=3||r.visit===visitKey(i))return;const U=UPS[r.lv+1];
  let o=document.querySelector('.eco-pop');if(!o){o=document.createElement('div');o.className='eco-pop';document.body.append(o);o.addEventListener('click',e=>{if(e.target===o||e.target.closest('.carview-close'))o.hidden=true})}
  o.innerHTML=`<div class="cf-paper eco-upbox"><button class="carview-close" aria-label="✕">✕</button><h3>${t('eco.upTitle',{st:HOUR_STATIONS[i]})}</h3><p class="eco-stars">${stars(r.lv)} → ${stars(r.lv+1)}</p><p>${t('eco.renoR'+(r.lv-1+1))}</p><p class="ws-meta">${t('eco.upCost',{c:U.c,b:U.b})}</p><p><button class="fp-btn" data-go>${t('eco.upGo')}</button> <button class="cf-mini" data-no>${t('eco.upLater')}</button></p></div>`;o.hidden=false;
  o.querySelector('[data-no]').onclick=()=>o.hidden=true;
  o.querySelector('[data-go]').onclick=()=>{if(curStation()!==i||R(i).visit===visitKey(i)){o.hidden=true;return}const s=C(),f=F();
   if(!s||s.coins<U.c){toast(t('eco.noCoin',{n:U.c-(s?.coins||0)}));return}if(!f||f.beans()<U.b){toast(t('eco.noBean',{n:U.b}));return}
   s.coins-=U.c;window.cafe.save();f.spendBeans(U.b);f.save?.();r.lv++;r.visit=visitKey(i);save();preloadV(i,VAR[r.lv]||'b');window.sfx?.sparkle?.();
   o.hidden=true;toast(t('eco.renoDone',{st:HOUR_STATIONS[i]})+' '+t('eco.upNext'));tok.hidden=true;tok.dataset.k='';drawMap()}});
 const stars=n=>'★'.repeat(Math.max(0,n))+'☆'.repeat(Math.max(0,3-n));

 // ---------- 手账「地图」页：12 片撕开的地图碎片，左页 1–6 站、右页 7–12 站 ----------
 const pages=[];
 {const old=assets.find(a=>a.key==='map');if(old){old.key='map-ph';if(old.el)old.el.style.display='none'}
  for(const side of ['left','right']){const c=document.createElement('canvas');c.width=880;c.height=820;
   const a={key:'map',side,x:14,y:20,w:440,h:410,mapPage:true,src:''};const card=document.createElement('div');card.className='card';Object.assign(card.style,{left:a.x+'px',top:a.y+'px',width:a.w+'px',height:a.h+'px'});
   const im=document.createElement('img');im.alt='';card.append(im);document.getElementById(side)?.append(card);a.el=card;a.img=im;a.cv=c;assets.push(a);pages.push(a)}
  const _rise=rise;rise=(a,p)=>a.mapPage?0:_rise(a,p)}
 const thumbs={};const thumb=i=>{const src=imgOf(i);if(!thumbs[src]){const im=new Image();im.onload=()=>drawMap();im.src=src;thumbs[src]=im}return thumbs[src]};
 let mapT=0;function drawMap(){clearTimeout(mapT);mapT=setTimeout(drawMapNow,60)}
 function drawMapNow(){const got=HOUR_STATIONS.filter((_,i)=>lv(i)>0).length;
  pages.forEach((a,pi)=>{const c=a.cv,g=c.getContext('2d'),W=c.width,H=c.height;g.clearRect(0,0,W,H);
   g.fillStyle='#5a4630';g.textAlign='left';g.textBaseline='top';
   if(pi===0){g.font='600 44px "AMS Type","Songti SC",Georgia,serif';g.fillText(t('mp.title'),24,10);g.font='26px "AMS Type","Songti SC",Georgia,serif';g.fillStyle='#8a6a40';g.fillText(t('mp.got',{n:got}),26,64)}
   else{g.font='22px "AMS Type","Songti SC",Georgia,serif';g.fillStyle='#8a6a40';wrap(g,got?t('mp.stars'):t('mp.hint'),24,18,W-48,30)}
   for(let k=0;k<6;k++){const i=pi*6+k,cx=k%2,cy=k>>1,x=24+cx*424,y=118+cy*232,w=408,h=218;piece(g,i,x,y,w,h)}});
  pages.forEach(a=>{const url=a.cv.toDataURL('image/png');a.src=url;a.img.src=url;if(typeof three!=='undefined'&&three?.retex)three.retex(a,url)})}
 function wrap(g,s,x,y,w,lh){let line='';for(const ch of s){if(g.measureText(line+ch).width>w){g.fillText(line,x,y);y+=lh;line=ch}else line+=ch}g.fillText(line,x,y)}
 function piece(g,i,x,y,w,h){const L=lv(i);let r=i*977+13;const rnd=()=>((r=(r*16807)%2147483647)/2147483647);
  const pts=[];const N=9,jag=()=>(rnd()-.5)*12;for(let k=0;k<=N;k++)pts.push([x+w*k/N,y+jag()]);for(let k=1;k<=N;k++)pts.push([x+w+jag(),y+h*k/N]);for(let k=N-1;k>=0;k--)pts.push([x+w*k/N,y+h+jag()]);for(let k=N-1;k>0;k--)pts.push([x+jag(),y+h*k/N]);
  g.beginPath();pts.forEach(([px,py],k)=>k?g.lineTo(px,py):g.moveTo(px,py));g.closePath();
  if(!L){g.setLineDash([10,8]);g.strokeStyle='#b8a27c';g.lineWidth=3;g.stroke();g.setLineDash([]);g.fillStyle='#b8a27c';g.font='600 64px "AMS Type",Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',x+w/2,y+h/2-14);g.font='24px "AMS Type","Songti SC",Georgia,serif';g.fillText((i+1)+' : 00',x+w/2,y+h/2+40);g.textAlign='left';g.textBaseline='top';return}
  g.save();g.shadowColor='rgba(60,40,20,.25)';g.shadowBlur=8;g.shadowOffsetY=3;g.fillStyle='#f3e4c2';g.fill();g.restore();g.strokeStyle='#b58f5a';g.lineWidth=2.5;g.stroke();
  g.save();g.clip();g.strokeStyle='rgba(150,120,80,.35)';g.lineWidth=2;g.setLineDash([6,8]);g.beginPath();g.moveTo(x,y+h*.75);g.bezierCurveTo(x+w*.3,y+h*.55,x+w*.6,y+h*.95,x+w,y+h*.7);g.stroke();g.setLineDash([]);
   const im=thumb(i);if(im.complete&&im.naturalWidth){const bw=w-40,bh=h-74,s=Math.min(bw/im.naturalWidth,bh/im.naturalHeight),iw=im.naturalWidth*s,ih=im.naturalHeight*s;g.drawImage(im,x+(w-iw)/2,y+12+(bh-ih)/2,iw,ih)}g.restore();
  g.fillStyle='#5a4630';g.font='600 26px "AMS Type","Songti SC",Georgia,serif';g.textAlign='left';g.textBaseline='alphabetic';g.fillText(HOUR_STATIONS[i],x+18,y+h-18);
  g.textAlign='right';g.font='32px "AMS Type",Georgia,serif';for(let k=0;k<3;k++){g.fillStyle=k<L?'#e0a63a':'rgba(0,0,0,0)';g.strokeStyle='#b07a2a';g.lineWidth=1.5;const sx=x+w-20-(2-k)*34;g.fillText('★',sx,y+h-16);g.strokeText('★',sx,y+h-16)}
  g.textAlign='left';g.textBaseline='top'}
 drawMap();

 // ---------- 小摊面板里加的几块 ----------
 function stallExtra(body,i){
  const ING=window.cafe.INGREDIENTS,stn=HOUR_STATIONS[i],L=lv(i);
  let h='';
  if(L>=3){const id=Object.keys(ING).find(k=>ING[k].from===(i+6)%12);if(id){const g=ING[id];h+=`<div class="pb-card ws-stallcard">${window.cafe.ingSvg(id,90)}<div><h3>${t('eco.second')}：${g.name}</h3><p>${g.desc}</p><button class="fp-btn" data-eco2="${id}">${t('eco.buyOne',{p:g.price})}</button></div></div>`}}
  h+=`<div class="pb-card eco-post"><div class="eco-card"><img src="${imgOf(i)}" alt=""><span>${stn}</span></div><div><h3>✉ ${t('eco.post')} <small>${t('eco.postAll',{n:E.cards.length})}</small></h3>`+
   (!OWNED_CARS.includes('postal')?`<p>${t('eco.postCar')}</p>`:L<2?`<p>${t('eco.postLock')}</p>`:`<p>${t('eco.postDesc',{st:stn})}</p>${E.cards.includes(i)?`<p class="ws-meta">${t('eco.postSent')}</p>`:`<button class="fp-btn" data-ecocard>${t('eco.postBuy',{p:CARD_PRICE})}</button>`}`)+` <button class="cf-mini" data-ecoletters>${t('eco.letters')}</button></div></div>`;
  h+=`<div class="pb-card eco-reno"><h3>🛠 ${t('eco.renoStars')} <span class="eco-stars">${stars(L)}</span></h3><p class="ws-meta">${L===0?t('eco.renoHint0'):L<3?t('eco.renoHint')+' '+t('eco.upCost',{c:UPS[L+1]?.c||0,b:UPS[L+1]?.b||0}):t('eco.renoMax')}</p></div>`;
  body.insertAdjacentHTML('beforeend',h);
  const rerender=()=>window.amsEco._stall?.render?.();
  body.querySelector('[data-ecocard]')?.addEventListener('click',()=>{if(sendCard(i))rerender()});
  body.querySelector('[data-ecoletters]')?.addEventListener('click',openLetters);
  body.querySelector('[data-eco2]')?.addEventListener('click',e=>{const id=e.target.dataset.eco2,g=ING[id];if(!coins(g.price))return;const s=C();s.inv[id]=(s.inv[id]||0)+1;window.cafe.save();window.sfx?.buy();toast('+1 '+g.name)});
 }

 // ---------- 背景墙、列车涂装 ----------
 const WALL_PRICE=120,LIV_PRICE=400;
 const LIVERIES=[{id:'',zh:'原色',en:'Original',f:''},{id:'cherry',zh:'樱桃红',en:'Cherry',f:'hue-rotate(160deg) saturate(1.25)'},{id:'forest',zh:'森林绿',en:'Forest',f:'hue-rotate(-45deg) saturate(1.1)'},
  {id:'night',zh:'午夜蓝',en:'Midnight',f:'hue-rotate(35deg) brightness(.82) saturate(1.2)'},{id:'caramel',zh:'焦糖棕',en:'Caramel',f:'sepia(.55) hue-rotate(-15deg) saturate(1.3)'},{id:'plum',zh:'梅子紫',en:'Plum',f:'hue-rotate(95deg) saturate(1.1)'}];
 const wallOwned=(key,id)=>!id||id===(TRAIN_CARS[key]?.wall||'')||E.walls.includes(id);
 function buyWall(id){if(E.walls.includes(id))return true;if(!coins(WALL_PRICE))return false;window.sfx?.buy();E.walls.push(id);save();return true}
 // 涂装只染车厢外壳：上面再叠一张加了滤镜的外壳图，用 clip-path（evenodd）把车厢开口、鱼缸挖掉，里面的房间保持原色
 function applyLivery(){const L=LIVERIES.find(l=>l.id===E.livery)||LIVERIES[0];
  document.querySelectorAll('.tcar').forEach(el=>{let ov=el.querySelector('.tshell-liv');const key=el.dataset.car,base=el.querySelector('.tshell');if(!base)return;
   if(!L.f){ov?.remove();return}
   if(!ov){ov=base.cloneNode();ov.className='tshell tshell-liv';base.after(ov);const cfg=TRAIN_CARS[key]||{},hole=cfg.opening||cfg.tank,w=parseFloat(base.style.width),h=parseFloat(base.style.height);
    if(hole){const [a,b,c,d]=hole;ov.style.clipPath=`polygon(evenodd,0 0,${w}px 0,${w}px ${h}px,0 ${h}px,0 0,${a}px ${b}px,${c}px ${b}px,${c}px ${d}px,${a}px ${d}px,${a}px ${b}px)`}}
   ov.style.filter=L.f})}
 function setLivery(id){if(!E.liv.includes(id)){if(!coins(LIV_PRICE))return false;window.sfx?.buy();E.liv.push(id)}E.livery=id;save();applyLivery();return true}
 setTimeout(applyLivery,300);

 // ---------- 车厢升级（CAR_UPGRADES 在 train-data.js）：在对应车厢里放一个升级按钮，买下后刷新页面重搭列车 ----------
 E.up=E.up||{};
 Object.assign(I18N.zh,{'eco.upBtn':'升级成{name}（{p} 金币）','eco.upDone':'{name}改装好了，列车重新编组…'});
 Object.assign(I18N.en,{'eco.upBtn':'Upgrade to {name} ({p} coins)','eco.upDone':'{name} is ready. Re-coupling the train…'});
 setInterval(()=>{const key=window.carViewKey,ov=document.querySelector('.carview');if(!ov)return;let b=ov.querySelector('.eco-up');
  const U=typeof CAR_UPGRADES!=='undefined'&&CAR_UPGRADES[key],show=U&&!E.up[key]&&!ov.hidden;
  if(!show){b?.remove();return}if(b&&b.dataset.k===key)return;b?.remove();
  b=document.createElement('button');b.type='button';b.className='fp-btn eco-up';b.dataset.k=key;b.textContent=t('eco.upBtn',{name:U.name,p:U.price});
  b.onclick=()=>{if(!coins(U.price))return;window.sfx?.sparkle?.();E.up[key]=1;save();try{trainLayout.reset(key)}catch(e){}toast(t('eco.upDone',{name:U.name}));setTimeout(()=>location.reload(),1600)};
  (ov.querySelector('.carview-tip')||ov).before(b)},600);
 /* 新的旅程（二周目）：明信片和家书重来一轮、换第二组家书；金币、豆子、收藏、车站和列车都保留 */
 function newJourney(){E.cycle=(E.cycle||1)+1;E.cards=[];E.sentAt={};E.read=0;E.noti=0;E.originDone=false;save()}
 window.amsEco={save,newJourney,availCount,lv,drawMap,onSettle,stallExtra,capBonus,stallBonus,stationImg,openLetters,wallOwned,buyWall,WALL_PRICE,LIVERIES,LIV_PRICE,livOwned:id=>E.liv.includes(id),livery:()=>E.livery,setLivery,applyLivery,state:()=>E,_stall:null};
 window.openHomeLetters=openLetters;
})();
