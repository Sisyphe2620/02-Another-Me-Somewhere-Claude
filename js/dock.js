// Another Me Somewhere · 右侧抽屉标签（V2.50.0 起）
// 屏幕最右边一列竖排小标签：手账、笔记、目标、番茄钟、设置。点标签，标签连着内容从右往左伸出来，一次只开一个。
// 抽屉放在舞台外面、贴浏览器窗口右边，按舞台同样比例缩放；开场故事、农场、车厢面板打开时自动收起隐藏。
// V2.51.0：手账一开始不在桌面上，在「手账」抽屉里点"取出手账"才从画面中央魔法般出现；抽屉里放开合、展开程度、左右/上下旋转杆、复位视角。
//          语言和声音按钮收进「设置」抽屉；去掉"暂停列车"按钮，改成点火车头暂停/继续。
(()=>{
 Object.assign(I18N.zh,{'dk.notes':'笔记','dk.goals':'目标','dk.pomo':'番茄钟','dk.book':'手账','dk.set':'设置','dk.aria':'侧边抽屉',
  'dk.summon':'✨ 取出手账','dk.dismiss':'收起手账','dk.yaw':'左右旋转','dk.pitch':'上下旋转','dk.lang':'语言','dk.sound':'声音',
  'dk.stop':'列车停一会儿','dk.go':'继续出发','dk.replay':'重看开场'});
 Object.assign(I18N.en,{'dk.notes':'Notes','dk.goals':'Goals','dk.pomo':'Focus','dk.book':'Journal','dk.set':'Settings','dk.aria':'Side drawers',
  'dk.summon':'✨ Bring out the journal','dk.dismiss':'Put it away','dk.yaw':'Turn left / right','dk.pitch':'Tilt up / down','dk.lang':'Language','dk.sound':'Sound',
  'dk.stop':'Taking a short stop','dk.go':'Off we go','dk.replay':'Replay intro'});
 const stageEl=document.getElementById('stage'),$id=id=>document.getElementById(id);
 const dock=document.createElement('div');dock.className='dock';dock.setAttribute('role','region');dock.setAttribute('aria-label',t('dk.aria'));
 // [键, 卡片选择器或 null, 图标, 顶部位置]
 const ITEMS=[['book',null,'📖',120],['notes','.work','📝',236],['goals','.goals','🧭',352],['pomo','.side','⏱',468],['set',null,'⚙',584]];
 const drawers=[];
 for(const [key,sel,icon,top] of ITEMS){
  const card=sel&&document.querySelector(sel);if(sel&&!card)continue;
  const d=document.createElement('div');d.className='dk dk-'+key;d.style.top=top+'px';
  d.innerHTML=`<button class="dk-tab" type="button" aria-expanded="false"><i>${icon}</i><span>${t('dk.'+key)}</span><b class="dk-time"></b></button><div class="dk-body"></div>`;
  d.querySelector('.dk-body').style.maxHeight=(880-top)+'px';if(card)d.querySelector('.dk-body').append(card);dock.append(d);drawers.push(d);
 }
 document.body.append(dock);
 const open=d=>{for(const x of drawers){const on=!!d&&x===d&&!x.classList.contains('on');x.classList.toggle('on',on);x.querySelector('.dk-tab').setAttribute('aria-expanded',on)}};
 dock.addEventListener('click',e=>{const tab=e.target.closest('.dk-tab');if(tab){open(tab.closest('.dk'));window.sfx?.click?.()}});
 document.addEventListener('click',e=>{if(!dock.contains(e.target)&&!e.target.closest?.('.bookzone'))drawers.forEach(x=>{x.classList.remove('on');x.querySelector('.dk-tab').setAttribute('aria-expanded','false')})});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawers.some(x=>x.classList.contains('on')))open(null)});
 function place(){const r=stageEl.getBoundingClientRect(),k=r.height/900||1;dock.style.top=r.top+'px';dock.style.transform='scale('+k+')';
  // 宽屏时舞台两边露出的宽度（舞台坐标），铁轨和路边景物按它往两边延伸
  const vw=document.documentElement.clientWidth||innerWidth,gap=Math.max(0,Math.ceil((vw/k-1440)/2));if(window.stageGap!==gap){window.stageGap=gap;stageEl.style.setProperty('--gap',gap+'px')}}
 // 标签按实际高度往下排，每个之间留一样的空隙（番茄钟标签带时间会更高）
 function stack(){let y=120;for(const d of drawers){const h=d.querySelector('.dk-tab').offsetHeight||104;if(d.style.top!==y+'px'){d.style.top=y+'px';d.querySelector('.dk-body').style.maxHeight=(880-y)+'px'}y+=h+14}}
 setInterval(stack,500);requestAnimationFrame(stack);
 addEventListener('resize',place);setInterval(place,1000);place();requestAnimationFrame(place);

 // ---------- 手账抽屉 ----------
 const bookBody=dock.querySelector('.dk-book .dk-body'),ctl=document.querySelector('.controls');
 if(bookBody){
  bookBody.innerHTML=`<div class="dk-bk"><button type="button" class="dk-summon"></button><div class="dk-ctl"></div>
   <div class="dk-pad"><label class="dk-v"><input type="range" class="dk-pitch" min="-90" max="90" value="0" aria-label="${t('dk.pitch')}"><span>${t('dk.pitch')}</span></label>
   <div class="dk-h"><input type="range" class="dk-yaw" min="-70" max="70" value="0" aria-label="${t('dk.yaw')}"><span>${t('dk.yaw')}</span></div></div></div>`;
  if(ctl)bookBody.querySelector('.dk-ctl').append(...ctl.childNodes);
  const sm=bookBody.querySelector('.dk-summon'),yawIn=bookBody.querySelector('.dk-yaw'),pitIn=bookBody.querySelector('.dk-pitch');
  // 手账一开始不在桌面上
  stageEl.classList.add('book-away');
  const fx=document.createElement('div');fx.className='bk-magic';fx.setAttribute('aria-hidden','true');stageEl.append(fx);
  const away=()=>stageEl.classList.contains('book-away');
  const sync=()=>{sm.textContent=away()?t('dk.summon'):t('dk.dismiss');bookBody.querySelector('.dk-ctl').classList.toggle('off',away());bookBody.querySelector('.dk-pad').classList.toggle('off',away())};
  function summon(){if(!away())return;
   fx.innerHTML='<i class="bk-ring"></i>'+Array.from({length:22},(_,i)=>{const a=i/22*Math.PI*2+Math.random()*.3,r=150+Math.random()*170;return `<b style="--dx:${(Math.cos(a)*r).toFixed(0)}px;--dy:${(Math.sin(a)*r*.7).toFixed(0)}px;--d:${(Math.random()*.25).toFixed(2)}s;--s:${(.6+Math.random()*.8).toFixed(2)}">✦</b>`}).join('');
   fx.classList.remove('on');void fx.offsetWidth;fx.classList.add('on');window.sfx?.sparkle?.();
   setTimeout(()=>{stageEl.classList.remove('book-away');sync()},180);setTimeout(()=>fx.classList.remove('on'),1800)}
  function dismiss(){if(away())return;const go=()=>{stageEl.classList.add('book-away');sync()};
   if(typeof q!=='undefined'&&q>.05&&typeof animate==='function'){animate(0);setTimeout(go,1600)}else go()}
  sm.onclick=()=>away()?summon():dismiss();sync();
  window.journalShow={summon,dismiss,away};
  // 旋转杆：横向控制左右旋转，竖向控制上下旋转；拖动书本时跟着更新
  const setView=()=>{try{yaw=+yawIn.value/100;pitch=-pitIn.value/100;view()}catch{}};
  yawIn.oninput=setView;pitIn.oninput=setView;
  setInterval(()=>{try{if(document.activeElement!==yawIn)yawIn.value=Math.round(yaw*100);if(document.activeElement!==pitIn)pitIn.value=Math.round(-pitch*100);
   if(away()&&q>.02)summon()}catch{}},250);
 }

 // ---------- 设置抽屉：语言、声音 ----------
 const setBody=dock.querySelector('.dk-set .dk-body');
 if(setBody){
  setBody.innerHTML=`<div class="dk-st"><p>${t('dk.lang')}</p><div class="dk-lang"></div><p>${t('dk.sound')}</p><div class="dk-snd"></div></div>`;
  const grab=()=>{const lb=document.querySelector('.lang-btn'),lm=document.querySelector('.lang-menu'),sb=document.querySelector('.sfx-btn');
   if(lb&&lb.parentNode!==setBody.querySelector('.dk-lang'))setBody.querySelector('.dk-lang').append(lb,...(lm?[lm]:[]));
   if(sb&&sb.parentNode!==setBody.querySelector('.dk-snd'))setBody.querySelector('.dk-snd').append(sb);
   return lb&&sb};
  if(!grab()){const iv=setInterval(()=>{if(grab())clearInterval(iv)},200);setTimeout(()=>clearInterval(iv),8000)}
  addEventListener('DOMContentLoaded',grab);
 }

 // ---------- 点火车头暂停 / 继续 ----------
 document.addEventListener('click',e=>{
  const loco=e.target.closest?.('.tcar-locomotive');if(!loco||document.body.classList.contains('story-on'))return;
  const pb=$id('pause');if(!pb)return;e.stopPropagation();e.preventDefault();pb.click();window.sfx?.click?.();
  const stopped=pb.getAttribute('aria-pressed')==='true';
  const s=document.createElement('span');s.className='loco-say';s.textContent=stopped?t('dk.stop'):t('dk.go');loco.append(s);setTimeout(()=>s.remove(),1600);
 },true);
 document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&document.activeElement?.classList.contains('tcar-locomotive')){e.preventDefault();e.stopPropagation();document.activeElement.click()}},true);

 // ---------- 左上角小按钮：重看开场（测试用） ----------
 const rp=document.createElement('button');rp.type='button';rp.className='replay-btn';rp.textContent='↺ '+t('dk.replay');rp.title=t('dk.replay');
 rp.onclick=()=>{open(null);window.story?.replay?.()};document.body.append(rp);
 // 版本号从右下角挪到这个按钮右边
 {const fn=document.querySelector('.footnote'),m=fn&&fn.textContent.match(/\d+\.\d+\.\d+/);if(m){const v=document.createElement('span');v.className='ver-tag';v.textContent='V'+m[0];document.body.append(v)}}

 // ---------- 有面板打开时收起隐藏；番茄钟标签显示时间 ----------
 const pomoTime=dock.querySelector('.dk-pomo .dk-time'),side=document.querySelector('.side strong');
 setInterval(()=>{
  const busy=document.body.classList.contains('story-on')||stageEl.classList.contains('farm-open')||!!stageEl.querySelector('.carview:not([hidden])');
  if(busy&&!dock.classList.contains('off'))open(null);dock.classList.toggle('off',busy);
  if(pomoTime&&side)pomoTime.textContent=side.textContent;
 },300);
})();
