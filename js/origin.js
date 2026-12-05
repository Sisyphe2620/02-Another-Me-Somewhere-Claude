// Another Me Somewhere · 原点站结局与新的旅程（V2.59.57）
// 触发：12 张明信片都寄出、12 封家书都读过之后，列车下一次在整点大站停稳时，那一站变成"原点站"。
// 鹤婆婆让你选：回家和另一个你重聚（结局，之后照常玩，也可以随时开始新的旅程），或者继续往前走（直接开始新的旅程）。
// 新的旅程 = window.amsEco.newJourney()：明信片和家书重来一轮并换第二组家书，其余都保留。状态存在 ams-eco-v1（originDone、ending、cycle）。
(()=>{
 const eco=window.amsEco;if(!eco)return;const E=eco.state();
 Object.assign(I18N.zh,{
  'og.s1':'列车慢慢驶进一座没有站名的小站。<br>站台上的灯，和你出发那晚一模一样。',
  'og.s2':'"原点站到了。"<br>鹤婆婆提着灯，从站台那头走过来。',
  'og.s3':'"这一路，你寄了十二张明信片回家。<br>家里的你，一直替你好好地过着日子。"',
  'og.s4':'"今晚，你可以下车回家，和另一个你重聚；<br>也可以留在车上，继续往前走。"',
  'og.home':'回家，和另一个你重聚','og.go':'继续往前走',
  'og.h1':'你走下列车。站台尽头，一个纸做的身影正朝你挥手。',
  'og.h2':'两个你轻轻碰了碰手。纸片的你化成一阵暖暖的光，回到了你身上。',
  'og.h3':'第二天早上，书桌上多了一张车票。<br>背面写着：随时欢迎回来。',
  'og.end':'— 远方的我 · 完 —','og.endSub':'谢谢你陪远方号走完这一程。',
  'og.stay':'留在这里，继续看列车经过','og.again':'开始新的旅程',
  'og.g1':'"那就继续往前走吧。"<br>鹤婆婆眨了眨眼，把一张新车票放进你手里。',
  'og.g2':'"家里的你会继续等你的明信片。<br>这一次，换一些新的风景寄给她吧。"',
  'og.next':'点一下继续','og.newToast':'新的旅程开始了。明信片和家书重新来过，其余都留在车上。'});
 Object.assign(I18N.en,{
  'og.s1':'The train glides into a small station with no name.<br>The platform lights look just like the night you left.',
  'og.s2':'"This is Origin."<br>Granny Crane walks up the platform with her lantern.',
  'og.s3':'"You sent twelve postcards home on this journey.<br>The you back home has been living well for you all along."',
  'og.s4':'"Tonight you can step off and go home to the other you,<br>or stay aboard and keep going."',
  'og.home':'Go home to the other you','og.go':'Keep going',
  'og.h1':'You step off the train. At the end of the platform a paper figure waves to you.',
  'og.h2':'The two of you touch hands. The paper you turns into a warm glow and comes back to you.',
  'og.h3':'The next morning there is a ticket on your desk.<br>On the back: welcome back anytime.',
  'og.end':'— Another Me Somewhere · The End —','og.endSub':'Thank you for riding all the way.',
  'og.stay':'Stay and watch the train go by','og.again':'Start a new journey',
  'og.g1':'"Then keep going."<br>Granny Crane winks and puts a new ticket in your hand.',
  'og.g2':'"The you back home will keep waiting for your postcards.<br>Send some new views this time."',
  'og.next':'Tap to continue','og.newToast':'A new journey begins. Postcards and letters start over; everything else stays aboard.'});
 const el=document.createElement('div');el.className='og';el.hidden=true;document.body.append(el);
 let steps=[],k=0;
 const scene=(bg,img,txt)=>({bg,img,txt});
 function show(){const s=steps[k];if(!s)return;
  el.innerHTML=`<div class="og-bg" style="background-image:url(assets/story/${s.bg}.webp)"></div>${s.img?`<img class="og-crane" src="assets/story/${s.img}.webp" alt="">`:''}
   <div class="og-box"><p>${s.txt}</p>${s.choices?`<div class="og-ch">${s.choices.map(([l,f],i)=>`<button type="button" class="fp-btn" data-c="${i}">${l}</button>`).join('')}</div>`:`<small>${t('og.next')} ›</small>`}</div>`;
  el.querySelectorAll('[data-c]').forEach(b=>b.onclick=e=>{e.stopPropagation();s.choices[+b.dataset.c][1]()})}
 el.addEventListener('click',()=>{if(steps[k]?.choices)return;k++;if(k<steps.length)show();else close()});
 function close(){el.classList.remove('on');setTimeout(()=>{el.hidden=true;el.innerHTML=''},600)}
 function play(list){steps=list;k=0;el.hidden=false;requestAnimationFrame(()=>el.classList.add('on'));show();window.sfx?.sparkle?.()}
 const goNew=()=>{eco.newJourney();close();setTimeout(()=>window.cafe?.toast?.(t('og.newToast')),700)};
 function homeRoute(){E.ending='home';E.originDone=true;eco.save?.();
  play([scene('cg-farewell',null,t('og.h1')),scene('cg-farewell',null,t('og.h2')),scene('cg-ticket',null,t('og.h3')),
   {bg:'cg-night',txt:`<b class="og-end">${t('og.end')}</b><br>${t('og.endSub')}`,choices:[[t('og.stay'),close],[t('og.again'),goNew]]}])}
 function goRoute(){E.ending='go';E.originDone=true;
  play([scene('cg-night','crane-front-wink',t('og.g1')),{bg:'cg-night',img:'crane-front-ticket',txt:t('og.g2'),choices:[[t('og.again'),goNew]]}])}
 function origin(){
  play([scene('cg-night',null,t('og.s1')),scene('cg-night','crane-front-lamp',t('og.s2')),scene('cg-night','crane-front-talk',t('og.s3')),
   {bg:'cg-night',img:'crane-front-key',txt:t('og.s4'),choices:[[t('og.home'),homeRoute],[t('og.go'),goRoute]]}])}
 // 停稳在整点大站、明信片和家书都齐了，就是原点站
 setInterval(()=>{if(E.originDone||(E.cards||[]).length<12||(E.read||0)<12||!el.hidden||document.body.classList.contains('story-on'))return;
  const tm=typeof trainMotion!=='undefined'&&trainMotion;if(!tm||tm.stationKind?.()!=='big'||tm.getState().phase!=='stopped')return;
  E.originDone=true;eco.save?.();origin()},2000);
 window.originStation={play:origin,state:()=>({ending:E.ending,cycle:E.cycle||1})};
})();
