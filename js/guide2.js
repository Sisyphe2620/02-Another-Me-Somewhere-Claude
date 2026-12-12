/* V2.59.69 第一次玩的对话气泡引导（鹤婆婆带你过一遍）
   设计：一次只说一件事；气泡指着要点的东西；玩家可以直接点那个东西前进，也可以点"下一步"；随时"跳过"。
   只讲开局就有的东西（手账、咖啡车厢、番茄钟、火车头/商店、右边标签），农场的事交给咖啡精灵在农场里讲，
   后面的细节交给"鹤婆婆的交接清单"（goals.js）。进度存 ams-guide2-v1 {i,done} */
(()=>{
 Object.assign(I18N.zh,{'g2.next':'下一步','g2.skip':'跳过引导','g2.start':'好，出发吧','g2.end':'知道了',
  'g2.0':'孩子，这列小火车从今天起归你啦。我带你认认路，很快的。',
  'g2.1':'这是你的旅行手账。点一下封面就能翻开，习惯、地图、咖啡馆记录、相册都在里面。',
  'g2.2':'这是咖啡车厢，你的流动咖啡馆。点进去给客人煮咖啡，就能赚到金币。里面还有通往咖啡农场的门，种豆子就靠它。',
  'g2.3':'这是番茄钟平板车。想专心做事的时候点它，专注 25 分钟，火车会带你跑得更远，还有奖励。',
  'g2.4':'这是火车头。点它看旅途地图，也能打开车厢商店。金币攒够了就买新车厢，火车会越来越长。',
  'g2.5':'右边这排标签随时能拉开：小目标、手账、便签、番茄钟、设置。每天的小目标完成了有奖励。',
  'g2.6':'就这些！接下来照着"鹤婆婆的交接清单"一步步来；找不到路就点屏幕角落的小纸鹤。一路顺风～'});
 Object.assign(I18N.en,{'g2.next':'Next','g2.skip':'Skip tour','g2.start':'Let\'s go','g2.end':'Got it',
  'g2.0':'Dear, this little train is yours from today. Let me show you around, it won\'t take long.',
  'g2.1':'This is your travel journal. Click the cover to open it: habits, the map, café records and the album are inside.',
  'g2.2':'This is the café car, your travelling café. Click it to brew for customers and earn coins. It also has the door to your coffee farm, where the beans grow.',
  'g2.3':'This is the pomodoro flatbed. Click it when you want to focus: 25 minutes of focus takes the train further and earns rewards.',
  'g2.4':'This is the locomotive. Click it for the journey map and the car shop. Save up coins to buy new cars and the train grows longer.',
  'g2.5':'The tabs on the right open any time: goals, journal, notes, pomodoro, settings. Finish the daily goals for rewards.',
  'g2.6':'That\'s it! Follow Granny Crane\'s handover list from here; if you get lost, click the little paper crane in the corner. Safe travels~'});
 const KEY='ams-guide2-v1';let S={i:0,done:false};try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch{}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
 if(S.done)return;
 const STEPS=[
  {btn:'g2.start'},
  {at:'#stage',spot:[.5,.42],until:()=>typeof q!=='undefined'&&q>.3,enter(){window.journalShow?.summon?.()}},/* V2.59.70 讲手账时先把手账取出来摆到桌上 */
  {at:'.tcar-cafe'},
  {at:'.tcar-flatbed'},
  {at:'.tcar-locomotive'},
  {at:'.dk-goals'},
  {btn:'g2.end'}
 ];
 /* V2.59.70 蜡笔描边滤镜：把边缘轻轻抖乱，像蜡笔画的 */
 document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="g2-crayon" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
 const box=document.createElement('div');box.className='g2';box.hidden=true;document.body.append(box);
 const dim=document.createElement('i');dim.className='g2-ring';dim.hidden=true;document.body.append(dim);
 let shownAt=0;
 function finish(){S.done=true;save();box.remove();dim.remove()}
 function next(){S.i++;save();if(S.i>=STEPS.length)return finish();render()}
 function render(){const s=STEPS[S.i];shownAt=performance.now();s.enter?.();
  box.innerHTML=`<img src="assets/crane/rest.webp" alt="" onerror="this.remove()"><div><p>${t('g2.'+S.i)}</p><div class="g2-b"><button type="button" class="fp-btn" data-n>${t(s.btn||'g2.next')}</button>${S.i<STEPS.length-1?`<button type="button" class="cf-mini" data-s>${t('g2.skip')}</button>`:''}</div></div>`;
  box.hidden=false;place();window.sfx?.pop?.()}
 function anchor(){const s=STEPS[S.i];if(!s?.at)return null;const el=document.querySelector(s.at);if(!el)return null;const r=el.getBoundingClientRect();if(!r.width)return null;
  if(s.spot)return {x:r.left+r.width*s.spot[0],y:r.top+r.height*s.spot[1],w:0,h:0};return {x:r.left+r.width/2,y:r.top,w:r.width,h:r.height,top:r.top,left:r.left}}
 function place(){if(box.hidden)return;const a=anchor(),W=innerWidth,H=innerHeight,bw=box.offsetWidth,bh=box.offsetHeight;
  if(!a){box.style.left=(W-bw)/2+'px';box.style.top=(H*.38-bh/2)+'px';box.dataset.tail='';dim.hidden=true;return}
  let x=Math.max(10,Math.min(W-bw-10,a.x-bw/2)),y=a.y-bh-18,tail='down';if(y<10){y=a.y+(a.h||0)+18;tail='up'}
  if(STEPS[S.i].at==='.dk-goals'){x=Math.max(10,(a.left||a.x)-bw-18);y=Math.max(10,(a.top||a.y)+(a.h||0)/2-bh/2);tail='right'}
  box.style.left=x+'px';box.style.top=y+'px';box.dataset.tail=tail;box.style.setProperty('--tx',Math.max(16,Math.min(bw-16,a.x-x))+'px');
  if(a.w){dim.hidden=false;Object.assign(dim.style,{left:a.left-6+'px',top:a.top-6+'px',width:a.w+12+'px',height:a.h+12+'px'})}else dim.hidden=true}
 box.addEventListener('click',e=>{if(e.target.closest('[data-n]'))next();else if(e.target.closest('[data-s]'))finish()});
 /* 直接点被指着的东西也算完成这一步（让它正常打开，引导往下走） */
 addEventListener('click',e=>{if(box.hidden||!box.isConnected)return;const s=STEPS[S.i];if(s?.at&&s.at!=='#stage'&&e.target.closest?.(s.at))setTimeout(next,60)},true);
 setInterval(()=>{if(!box.isConnected||box.hidden)return;const s=STEPS[S.i];if(s?.until&&performance.now()-shownAt>600&&s.until())return next();place()},400);
 addEventListener('resize',place);
 /* 等开场故事讲完、火车和手账都摆好再开始 */
 const wait=setInterval(()=>{const st=window.story?.state?.();if(st&&!st.done)return;if(document.querySelector('.story:not([hidden])'))return;clearInterval(wait);setTimeout(render,1800)},800);
 window.guide2={reset(){try{localStorage.removeItem(KEY)}catch{}}};
})();
