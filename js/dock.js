// Another Me Somewhere · 右侧抽屉标签（V2.50.0）
// 把专注笔记、旅程目标、番茄钟三张卡片收进屏幕最右边的三个小标签，点标签从右边往左伸出来，标签和内容连在一起。
// 抽屉放在舞台外面、贴着浏览器窗口右边，按舞台同样的缩放比例缩放；车厢面板、农场、开场故事打开时自动收起隐藏。
(()=>{
 Object.assign(I18N.zh,{'dk.notes':'笔记','dk.goals':'目标','dk.pomo':'番茄钟','dk.aria':'侧边抽屉'});
 Object.assign(I18N.en,{'dk.notes':'Notes','dk.goals':'Goals','dk.pomo':'Focus','dk.aria':'Side drawers'});
 const stageEl=document.getElementById('stage');
 const dock=document.createElement('div');dock.className='dock';dock.setAttribute('role','region');dock.setAttribute('aria-label',t('dk.aria'));
 const ITEMS=[['notes','.work','📝',200],['goals','.goals','🧭',318],['pomo','.side','⏱',436]];
 const drawers=[];
 for(const [key,sel,icon,top] of ITEMS){
  const card=document.querySelector(sel);if(!card)continue;
  const d=document.createElement('div');d.className='dk dk-'+key;d.style.top=top+'px';
  d.innerHTML=`<button class="dk-tab" type="button" aria-expanded="false"><i>${icon}</i><span>${t('dk.'+key)}</span><b class="dk-time"></b></button><div class="dk-body"></div>`;
  d.querySelector('.dk-body').append(card);dock.append(d);drawers.push(d);
 }
 document.body.append(dock);
 const open=d=>{for(const x of drawers){const on=x===d&&!x.classList.contains('on');x.classList.toggle('on',on);x.querySelector('.dk-tab').setAttribute('aria-expanded',on)}};
 dock.addEventListener('click',e=>{const tab=e.target.closest('.dk-tab');if(tab){open(tab.closest('.dk'));window.sfx?.click?.()}});
 document.addEventListener('click',e=>{if(!dock.contains(e.target))drawers.forEach(x=>{x.classList.remove('on');x.querySelector('.dk-tab').setAttribute('aria-expanded','false')})});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawers.some(x=>x.classList.contains('on'))){open(null)}});
 // 跟着舞台缩放、贴窗口右边
 function place(){const r=stageEl.getBoundingClientRect(),k=r.height/900||1;dock.style.top=r.top+'px';dock.style.transform='scale('+k+')'}
 addEventListener('resize',place);setInterval(place,1000);place();requestAnimationFrame(place);
 // 有面板打开时收起隐藏
 const pomoTime=dock.querySelector('.dk-pomo .dk-time'),side=document.querySelector('.side strong');
 setInterval(()=>{
  const busy=document.body.classList.contains('story-on')||stageEl.classList.contains('farm-open')||!!stageEl.querySelector('.carview:not([hidden])');
  if(busy&&!dock.classList.contains('off'))open(null);dock.classList.toggle('off',busy);
  if(pomoTime&&side)pomoTime.textContent=side.textContent;
 },300);
})();
