// Another Me Somewhere · 旅程目标：桌面左侧一张小卡片。
// 1) 新手旅程：前 10 分钟一步步带你走一遍咖啡车厢 → 沙盘农场 → 精灵之家地下 → 专注；
// 2) 今日小目标：每天 3 个，按精灵之家等级调整数量，全完成再送一颗金豆；
// 3) 里程碑：长期目标清单，领取小奖励。
// 进度全部靠读取各玩法的存档算出来（不改其他玩法的代码），存储键 ams-goals-v1。
(()=>{
 const KEY='ams-goals-v1',stage=$('stage');
 Object.assign(I18N.zh,{"gl.coins": "{n} 金币", "gl.beans": "{n} 颗豆", "gl.gold": "{n} 颗金豆", "gl.claimed": "已领取", "gl.claim": "领取 {r}", "gl.msTitle": "旅程里程碑", "gl.close": "关闭", "gl.msToast": "里程碑 · {t}  +{r}", "gl.tutToast": "新手旅程 · {t} ✓  +{r}", "gl.tutHead": "鹤婆婆的交接清单", "gl.reward": "完成奖励 {r}", "gl.skip": "跳过引导", "gl.dayToast": "今日小目标 · {t} ✓  +{r}", "gl.allToast": "今天 3 个小目标都完成了！送你一颗金豆", "gl.today": "TODAY · 今日小目标", "gl.each": "每个 +{r}", "gl.allDone": " · 全完成 ✓", "gl.allBonus": " · 全完成再送 1 颗金豆", "gl.ms": "里程碑 {a}/{b}", "gl.msOpen": "{n} 个可领", "gl.aria": "旅程目标", "tut.cafe": "点开咖啡车厢", "tut.cafe.h": "列车上挂着\"几位客人\"小牌子的那节。看看菜单，乘客每到整点下车结账。", "tut.farm": "打开玻璃沙盘农场", "tut.farm.h": "点咖啡车厢，再点\"🌱 咖啡农场\"走进鹤婆婆留下的那片森林（买了温室车厢后，入口会搬到温室里）", "tut.plot": "开一块新的咖啡田", "tut.plot.h": "不用温室车厢也能种。先点咖啡车厢里的\"🌱 咖啡农场\"进农场（买了温室后入口在温室里），再跟着咖啡精灵：点\"扩建\"清出空地，在\"规划\"里建小树桩、露水井，最后放一块咖啡田。", "tut.shop": "看看车厢商店", "tut.shop.h": "点列车最前面的火车头，在弹出的菜单里点\"🛒 车厢商店\"。金币攒够了就能买新车厢，比如温室、邮政、起居室。", "tut.beans": "等小精灵收第一批豆", "tut.beans.h": "阿拉比卡大约 5 分钟熟。可以先去做别的，小精灵会自己播种、浇水、收豆。", "tut.colony": "看看精灵之家的地下", "tut.colony.h": "在农场里点左边的小树桩屋，右边会升起地下剖面。", "tut.dig": "挖一间新房间", "tut.dig.h": "点虚线格子挖开，再给它选个用途。挖够房间，房子就能升级。", "tut.focus": "开一次专注", "tut.focus.h": "点列车最后的辉光管时钟开始专注。专注时，家里的那个你也在认真干活。", "gp.beans": "收 {n} 颗咖啡豆", "gp.earned": "咖啡车厢赚 {n} 金币", "gp.served": "招待 {n} 位乘客", "gp.focus": "完成 1 次专注", "gp.light": "用光之瓶接 {n} 点光", "gp.sold": "在站台卖 {n} 颗豆", "gp.dig": "挖 1 间地下房间", "gp.deco": "在农场摆 {n} 件装饰", "gp.fish": "钓 1 条鱼", "gp.stall": "在站外小摊卖出 {n} 杯", "ms.beans100": "收获 100 颗咖啡豆", "ms.beans1k": "收获 1000 颗咖啡豆", "ms.beans10k": "收获 10000 颗咖啡豆", "ms.lv2": "精灵之家升到树桩大屋", "ms.lv3": "精灵之家升到蘑菇小屋", "ms.lv4": "精灵之家升到咖啡烘焙坊", "ms.lv5": "精灵之家升到咖啡庄园", "ms.rooms10": "地下挖出 10 间房", "ms.rooms25": "地下挖出 25 间房", "ms.ants10": "有 10 只咖啡小精灵", "ms.seeds4": "解锁全部 4 种咖啡豆", "ms.deco10": "农场摆满 10 件装饰", "ms.wide": "沙盘扩建到 25 列", "ms.served50": "招待 50 位乘客", "ms.served300": "招待 300 位乘客", "ms.cups5": "收藏 5 只咖啡杯", "ms.cups20": "收藏全部 20 只咖啡杯", "ms.letter": "收到第一封熟客来信", "ms.fish10": "钓到 10 条鱼", "ms.focus20": "完成 20 次专注"});
 Object.assign(I18N.en,{"gl.coins": "{n} coins", "gl.beans": "{n} beans", "gl.gold": "{n} gold beans", "gl.claimed": "Claimed", "gl.claim": "Claim {r}", "gl.msTitle": "Journey Milestones", "gl.close": "Close", "gl.msToast": "Milestone · {t}  +{r}", "gl.tutToast": "First journey · {t} ✓  +{r}", "gl.tutHead": "Granny Crane's handover list", "gl.reward": "Reward: {r}", "gl.skip": "Skip guide", "gl.dayToast": "Today · {t} ✓  +{r}", "gl.allToast": "All 3 goals done today! Here's a gold bean.", "gl.today": "TODAY · Small goals", "gl.each": "Each +{r}", "gl.allDone": " · All done ✓", "gl.allBonus": " · All 3 = 1 gold bean", "gl.ms": "Milestones {a}/{b}", "gl.msOpen": "{n} to claim", "gl.aria": "Journey goals", "tut.cafe": "Open the café car", "tut.cafe.h": "The car with the little \"guests\" sign. Check the menu; passengers pay when they get off on the hour.", "tut.farm": "Open the glass sandbox farm", "tut.farm.h": "Click the café car, then \"🌱 Coffee farm\" to step into the forest Granny Crane left you (after you buy the greenhouse car, the entrance moves there)", "tut.plot": "Make a new coffee field", "tut.plot.h": "No greenhouse needed. Open the farm with \"🌱 Coffee farm\" in the café car (it moves to the greenhouse once you buy one), then follow the coffee sprite: \"Expand\" to clear land, build a stump home and a dew well under \"Plan\", then place a coffee plot.", "tut.shop": "Visit the car shop", "tut.shop.h": "Click the locomotive at the front of the train, then \"🛒 Car shop\" in its menu. Save up coins to buy new cars such as the greenhouse, postal car or living room.", "tut.beans": "Wait for the first harvest", "tut.beans.h": "Arabica ripens in about 5 minutes. Go do something else; the sprites plant, water and harvest on their own.", "tut.colony": "Peek under the Sprite House", "tut.colony.h": "Click the little stump house on the farm; the underground cross-section rises on the right.", "tut.dig": "Dig a new room", "tut.dig.h": "Click a dashed cell to dig, then choose what the room is for. Enough rooms lets the house grow.", "tut.focus": "Start a focus session", "tut.focus.h": "Click the nixie-tube clock at the end of the train. While you focus, the you back home works hard too.", "gp.beans": "Harvest {n} coffee beans", "gp.earned": "Earn {n} coins in the café", "gp.served": "Serve {n} passengers", "gp.focus": "Finish 1 focus session", "gp.light": "Catch {n} light in the Light Jar", "gp.sold": "Sell {n} beans at a station", "gp.dig": "Dig 1 underground room", "gp.deco": "Place {n} decorations", "gp.fish": "Catch 1 fish", "gp.stall": "Sell {n} cups at the pop-up stall", "ms.beans100": "Harvest 100 coffee beans", "ms.beans1k": "Harvest 1,000 coffee beans", "ms.beans10k": "Harvest 10,000 coffee beans", "ms.lv2": "Grow the Sprite House into a Big Stump", "ms.lv3": "Grow the Sprite House into a Mushroom Cottage", "ms.lv4": "Grow the Sprite House into a Roastery", "ms.lv5": "Grow the Sprite House into a Coffee Manor", "ms.rooms10": "Dig 10 underground rooms", "ms.rooms25": "Dig 25 underground rooms", "ms.ants10": "Have 10 coffee sprites", "ms.seeds4": "Unlock all 4 coffee varieties", "ms.deco10": "Place 10 decorations", "ms.wide": "Expand the sandbox to 25 columns", "ms.served50": "Serve 50 passengers", "ms.served300": "Serve 300 passengers", "ms.cups5": "Collect 5 cups", "ms.cups20": "Collect all 20 cups", "ms.letter": "Receive a first letter from a regular", "ms.fish10": "Catch 10 fish", "ms.focus20": "Finish 20 focus sessions"});

 const C=()=>window.cafe,F=()=>window.farm;
 if(!C()||!F())return;
 let G;try{G=JSON.parse(localStorage.getItem(KEY))}catch{}
 if(!G)G={tut:0,tutBase:null,flags:{},acc:{earned:0,served:0,light:0,sold:0},last:null,day:null,ms:{}};
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G))}catch{}};
 const toast=m=>(C().toast||console.log)(m);
 // ---------- 读取进度 ----------
 const fishN=()=>{try{return (JSON.parse(localStorage.getItem('ams-fish-v1')||'[]')||[]).length}catch{return 0}};
 function raw(){const cs=C().state(),fs=F().state();let deco=0,plots=0;
  for(const row of fs.g)for(const v of row){if(v.startsWith('x-')||v.startsWith('f-')||v.startsWith('d-'))deco++;if(v==='plot')plots++}
  return {coins:cs.coins,ledgerAt:cs.ledger?.[0]?.at||0,stallKey:cs.stall?.key||'',stallSold:cs.stall?.sold||0,light:fs.light||0,
   beans:fs.total||0,focus:cs.focusCount||0,rooms:Object.keys(fs.col?.rooms||{}).length,lv:fs.home?.lv||0,ants:fs.ants.length,deco,plots,
   seeds:fs.seeds.length,stall:(window.stall?.state?.().total)||0,cups:(cs.cups||[]).length,letters:(cs.letters||[]).length,fish:fishN(),width:fs.hi-fs.lo,gold:fs.gold||0}}
 // 累计型数据（金币赚了多少、招待多少人、接了多少光、卖了多少豆）：每次轮询比较上一次
 function track(){const r=raw(),L=G.last,cs=C().state();
  if(L){if(r.coins>L.coins)G.acc.earned+=r.coins-L.coins;
   if(r.ledgerAt>L.ledgerAt)for(const e of cs.ledger||[])if(e.at>L.ledgerAt)G.acc.served+=e.n||0;
   if(r.light>L.light+.5)G.acc.light+=r.light-L.light;
   if(r.stallKey===L.stallKey){if(r.stallSold>L.stallSold)G.acc.sold+=r.stallSold-L.stallSold}else G.acc.sold+=r.stallSold}
  G.last=r;
  if(F().isOpen())G.flags.farm=1;if(window.colony?.isOpen())G.flags.colony=1;const shopEl=document.querySelector('.car-shop');if(shopEl&&!shopEl.hidden)G.flags.shop=1;
  const pm=window.pomodoro?.state?.();if(pm&&pm.running&&pm.mode==='focus')G.flags.focusStart=1;
  return {...r,...G.acc}}
 const oc=window.openCafe;if(oc)window.openCafe=(...a)=>{G.flags.cafe=1;save();return oc(...a)};
 // 发奖励：金币进咖啡车厢，豆子进豆仓，金豆进农场
 function give(rw){const cs=C().state(),fs=F().state();
  if(rw.coins){cs.coins+=rw.coins;C().save()}
  if(rw.beans){fs.bag.arabica=(fs.bag.arabica||0)+rw.beans}
  if(rw.gold)fs.gold=(fs.gold||0)+rw.gold;
  if(rw.beans||rw.gold)F().save();
  if(G.last)G.last.coins=cs.coins; // 奖励的金币不算"赚到的"
  window.sfx?.coin?.();C().render?.()}
 const rwText=rw=>[rw.coins&&t('gl.coins',{n:rw.coins}),rw.beans&&t('gl.beans',{n:rw.beans}),rw.gold&&t('gl.gold',{n:rw.gold})].filter(Boolean).join(' + ');
 // ---------- 新手旅程 ----------
 const TUT=[
  {k:'cafe',pulse:'.tcar-cafe',ok:s=>G.flags.cafe,rw:{coins:20}},
  {k:'shop',pulse:'.tcar-locomotive,.loco-menu [data-a=shop]',ok:s=>G.flags.shop,rw:{coins:20}},/* V2.59.70 告诉玩家车厢在哪买 */
  {k:'farm',pulse:'.tcar-greenhouse,.ws-farmbtn,.cafe-farm-btn',ok:s=>G.flags.farm,rw:{beans:10}},
  {k:'plot',pulse:()=>F().isOpen()?'.fm-tools [data-expand],.fm-tools [data-mode=build]':(typeof OWNED_CARS!=='undefined'&&OWNED_CARS.includes('greenhouse')?'.tcar-greenhouse':'.tcar-cafe,.cafe-farm-btn'),ok:(s,b)=>s.plots>b.plots,rw:{beans:10}},
  {k:'beans',ok:(s,b)=>s.beans>=b.beans+2,rw:{coins:15}},
  {k:'colony',ok:s=>G.flags.colony,rw:{beans:10}},
  {k:'dig',ok:(s,b)=>s.rooms>b.rooms,rw:{beans:15}},
  {k:'focus',pulse:'.tcar-flatbed',ok:(s,b)=>G.flags.focusStart||s.focus>b.focus,rw:{coins:30}}
 ];
 // ---------- 今日小目标 ----------
 const N=(lv,a)=>a[Math.min(lv,a.length-1)];
 const POOL={
  beans:{t:n=>t('gp.beans',{n}),n:lv=>N(lv,[30,80,160,320,600]),k:'beans'},
  earned:{t:n=>t('gp.earned',{n}),n:lv=>N(lv,[60,140,300,600,1000]),k:'earned'},
  served:{t:n=>t('gp.served',{n}),n:lv=>8+lv*3,k:'served'},
  focus:{t:()=>t('gp.focus'),n:()=>1,k:'focus'},
  light:{t:n=>t('gp.light',{n}),n:lv=>20+lv*10,k:'light',avail:s=>F().state().g.some(r=>r.includes('jar'))},
  sold:{t:n=>t('gp.sold',{n}),n:lv=>15+lv*8,k:'sold',avail:s=>s.beans>=30},
  dig:{t:()=>t('gp.dig'),n:()=>1,k:'rooms',avail:s=>s.rooms<30},
  deco:{t:n=>t('gp.deco',{n}),n:()=>2,k:'deco'},
  stall:{t:n=>t('gp.stall',{n}),n:lv=>5+lv*3,k:'stall'},
  fish:{t:()=>t('gp.fish'),n:()=>1,k:'fish',avail:s=>s.focus>=1}
 };
 const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
 function newDay(s){const lv=s.lv,ids=Object.keys(POOL).filter(k=>!POOL[k].avail||POOL[k].avail(s));
  let seed=[...dayKey()].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);const pick=[];
  while(pick.length<3&&ids.length){seed=(seed*1103515245+12345)>>>0;pick.push(ids.splice(seed%ids.length,1)[0])}
  G.day={key:dayKey(),bonus:false,list:pick.map(id=>({id,n:POOL[id].n(lv),base:s[POOL[id].k]||0,done:false})),rw:{coins:30+30*lv,beans:10+10*lv}};save()}
 // ---------- 里程碑 ----------
 const MS=[
  ['beans100',s=>s.beans>=100,{coins:50}],['beans1k',s=>s.beans>=1000,{coins:200}],['beans10k',s=>s.beans>=1e4,{gold:3}],
  ['lv2',s=>s.lv>=1,{beans:30}],['lv3',s=>s.lv>=2,{beans:100}],['lv4',s=>s.lv>=3,{gold:2}],['lv5',s=>s.lv>=4,{gold:5}],
  ['rooms10',s=>s.rooms>=10,{coins:120}],['rooms25',s=>s.rooms>=25,{gold:2}],
  ['ants10',s=>s.ants>=10,{beans:80}],['seeds4',s=>s.seeds>=4,{coins:150}],
  ['deco10',s=>s.deco>=10,{beans:60}],['wide',s=>s.width>=25,{coins:150}],
  ['served50',s=>s.served>=50,{coins:100}],['served300',s=>s.served>=300,{gold:2}],
  ['cups5',s=>s.cups>=5,{coins:100}],['cups20',s=>s.cups>=20,{gold:5}],
  ['letter',s=>s.letters>=1,{coins:60}],['fish10',s=>s.fish>=10,{coins:100}],['focus20',s=>s.focus>=20,{gold:2}]
 ];
 // ---------- 卡片 ----------
 const el=document.createElement('section');el.className='goals';el.setAttribute('aria-label',t('gl.aria'));stage.append(el);
 const pop=document.createElement('div');pop.className='gl-pop';pop.hidden=true;stage.append(pop);
 let pulsed=[];
 function setPulse(sel){pulsed.forEach(e=>e.classList.remove('gl-pulse'));pulsed=sel?[...document.querySelectorAll(sel)]:[];pulsed.forEach(e=>e.classList.add('gl-pulse'))}
 function render(){if(document.body.classList.contains('story-on')){setPulse(null);return}const s=track();
  if(G.tut<TUT.length){const T=TUT[G.tut];if(!G.tutBase){G.tutBase=s;save()}
   if(T.ok(s,G.tutBase)){give(T.rw);toast(t('gl.tutToast',{t:t('tut.'+T.k),r:rwText(T.rw)}));G.tut++;G.tutBase=null;save();return render()}
   const pz=typeof T.pulse==='function'?T.pulse():T.pulse;setPulse(pz);window.tutStep={k:T.k,pulse:pz||'',title:t('tut.'+T.k),hint:t('tut.'+T.k+'.h')};// V2.57.0：纸鹤指路读这里
   el.innerHTML=`<small>${t('gl.tutHead')} · ${G.tut+1}/${TUT.length}</small><h3>${t('tut.'+T.k)}</h3><p class="gl-hint">${t('tut.'+T.k+'.h')}</p><div class="gl-steps">${TUT.map((_,i)=>`<i class="${i<G.tut?'d':i===G.tut?'c':''}"></i>`).join('')}</div><p class="gl-rw">${t('gl.reward',{r:rwText(T.rw)})}</p><button class="gl-skip" data-skip>${t('gl.skip')}</button>`;return}
  setPulse(null);window.tutStep=null;
  if(!G.day||G.day.key!==dayKey())newDay(s);
  const D=G.day;let all=true;
  const rows=D.list.map((g,i)=>{const P=POOL[g.id],v=Math.max(0,(s[P.k]||0)-g.base),done=g.done||v>=g.n;if(done&&!g.done){g.done=true;give(D.rw);toast(t('gl.dayToast',{t:P.t(g.n),r:rwText(D.rw)}));save()}if(!done)all=false;
   return `<li class="${done?'ok':''}"><span>${P.t(g.n)}</span><b>${done?'✓':Math.min(g.n,Math.floor(v))+'/'+g.n}</b><em style="--p:${Math.min(1,v/g.n)}"></em></li>`}).join('');
  if(all&&!D.bonus){D.bonus=true;give({gold:1});toast(t('gl.allToast'));save()}
  const msOpen=MS.filter(([id,ok])=>ok(s)&&!G.ms[id]).length,msDone=Object.keys(G.ms).length;
  el.innerHTML=`<small>${t('gl.today')}</small><ul>${rows}</ul><p class="gl-rw">${t('gl.each',{r:rwText(D.rw)})}${D.bonus?t('gl.allDone'):t('gl.allBonus')}</p><button class="gl-ms" data-ms>${t('gl.ms',{a:msDone,b:MS.length})}${msOpen?` · <b>${t('gl.msOpen',{n:msOpen})}</b>`:''}</button>`;
  if(!pop.hidden)renderMs(s);
 }
 function renderMs(s=track()){
  pop.innerHTML=`<div class="gl-pophead"><b>${t('gl.msTitle')}</b><button data-x aria-label="${t('gl.close')}">✕</button></div><ul>${MS.map(([id,ok,rw])=>{const got=G.ms[id],can=!got&&ok(s);return `<li class="${got?'got':can?'can':''}"><span>${t('ms.'+id)}</span>${got?`<em>${t('gl.claimed')}</em>`:can?`<button data-claim="${id}">${t('gl.claim',{r:rwText(rw)})}</button>`:`<em>${rwText(rw)}</em>`}</li>`}).join('')}</ul>`;pop.hidden=false}
 el.addEventListener('click',e=>{
  if(e.target.closest('[data-skip]')){G.tut=TUT.length;setPulse(null);save();render();return}
  if(e.target.closest('[data-ms]')){window.sfx?.click?.();if(pop.hidden)renderMs();else pop.hidden=true}});
 pop.addEventListener('click',e=>{
  if(e.target.closest('[data-x]')){pop.hidden=true;return}
  const b=e.target.closest('[data-claim]');if(b){const m=MS.find(x=>x[0]===b.dataset.claim),s=track();if(m&&!G.ms[m[0]]&&m[1](s)){G.ms[m[0]]=Date.now();give(m[2]);toast(t('gl.msToast',{t:t('ms.'+m[0]),r:rwText(m[2])}));save();renderMs(s);render()}}});
 setTimeout(render,1500);setInterval(()=>{render();save()},2000);
 window.goals={state:()=>G,render,reset(){localStorage.removeItem(KEY);location.reload()}};
})();
