// Another Me Somewhere · 手账「习惯」章节：小习惯花园（V2.59.61）
// 每个习惯是一盆植物（最多 6 个，名字玩家自己写）。当天做到了就点"浇水"；累计浇水天数让植物长大：
// 种子 0 天 → 发芽 1 天 → 小苗 3 天 → 花苞 7 天 → 开花 14 天。断了不会枯，只是暂停生长（不惩罚）。
// 手账里：左右两页各一块平铺的花圃底图 + 3 盆立起来的盆栽贴纸；操作在手账旁边的小卡片里（照小摊栏的做法）。
// 当天的习惯全部浇过水，咖啡车厢每次整点结账多 15 金币小费（economy.js onSettle 里加）。
// 存储键 ams-habit-v1 {list:[{id,name,plant,days,last}]}。盆栽正式图放 assets/habits/<plant>-<0..4>.webp，没有就用代码画的占位。
(()=>{
 const KEY='ams-habit-v1',CH=chapters.findIndex(c=>c.label==='习惯');if(CH<0)return;
 let S={list:[]};try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
 const DAY=(ts=journeyNow())=>amsDay(ts);
 /* V2.59.63 用户要求植物更奇异：六种幻想植物；长到开花时花盆也换成华丽的（正式图里画，占位图画成金边彩釉盆） */
 const PLANTS=[{id:'starlamp',zh:'星灯草',en:'Star Lantern',c:'#ffd76a',d:'#c9902a',pot:'#2f3f72'},{id:'teacup',zh:'茶杯百合',en:'Teacup Lily',c:'#f7f4ee',d:'#5d86c4',pot:'#e9f0fb'},{id:'cloud',zh:'云朵棉',en:'Cloud Cotton',c:'#ffffff',d:'#9cc0e6',pot:'#bcd8f2'},
  {id:'moonbell',zh:'月铃兰',en:'Moon Bell',c:'#eef3ff',d:'#9aa8d8',pot:'#f3eee4'},{id:'gear',zh:'发条花',en:'Clockwork Bloom',c:'#e0b04a',d:'#8a5a1e',pot:'#c99a3c'},{id:'crane',zh:'纸鹤树',en:'Paper Crane Tree',c:'#f6b7b2',d:'#c76b6b',pot:'#a83a32'}];
 const STAGE_DAYS=[0,1,3,7,14],stageOf=h=>STAGE_DAYS.reduce((s,d,i)=>h.days>=d?i:s,0),MAX=6;
 Object.assign(I18N.zh,{'hb.title':'小习惯花园','hb.hint':'每天做到了，就在旁边的卡片里给它浇水。浇得越多长得越大，断几天也不会枯。','hb.add':'添加习惯','hb.ph':'比如：喝 8 杯水','hb.water':'浇水','hb.done':'今天浇过了','hb.days':'累计 {n} 天','hb.del':'删除',
  'hb.empty':'还没有习惯。写一件想每天坚持的小事吧。','hb.all':'今天的习惯都完成了！咖啡车厢的熟客心情很好，会多给小费。','hb.full':'最多 6 盆','hb.stage0':'种子','hb.stage1':'发芽','hb.stage2':'小苗','hb.stage3':'花苞','hb.stage4':'开花','hb.tip':'习惯小费 +{n}','hb.bloom':'{name}开花了！'});
 Object.assign(I18N.en,{'hb.title':'Little Habit Garden','hb.hint':'When you do it today, water its pot in the card beside the book. The more you water, the bigger it grows; skipping days never kills it.','hb.add':'Add habit','hb.ph':'e.g. Drink 8 glasses of water','hb.water':'Water','hb.done':'Watered today','hb.days':'{n} days total','hb.del':'Delete',
  'hb.empty':'No habits yet. Write one small thing you want to do every day.','hb.all':'All habits done today! The café regulars are in a good mood and tip a little more.','hb.full':'6 pots at most','hb.stage0':'Seed','hb.stage1':'Sprout','hb.stage2':'Seedling','hb.stage3':'Bud','hb.stage4':'Bloom','hb.tip':'Habit tips +{n}','hb.bloom':'{name} is in bloom!'});
 const pname=p=>PLANTS[p]?.[LANG]||PLANTS[p]?.en;
 const allDone=()=>S.list.length>0&&S.list.every(h=>h.last===DAY());

 // ---------- 手账里的贴纸：两块平铺花圃 + 6 盆立起来的盆栽 ----------
 {const old=assets.find(a=>a.key==='garden'&&!a.habit);if(old){old.key='garden-ph';if(old.el)old.el.style.display='none'}}
 const mkAsset=(side,x,y,w,h,cw,ch,flat)=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;const a={key:'garden',side,x,y,w,h,habit:true,hbFlat:flat,src:''};
  const card=document.createElement('div');card.className='card';Object.assign(card.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});const im=document.createElement('img');im.alt='';card.append(im);
  document.getElementById(side)?.append(card);a.el=card;a.img=im;a.cv=c;assets.push(a);return a};
 const beds=['left','right'].map(s=>mkAsset(s,14,20,440,410,880,820,true));
 const pots=[];for(let k=0;k<MAX;k++){const side=k<3?'left':'right',j=k%3;pots.push(mkAsset(side,36+j*140,206,120,170,240,340,false))}
 {const _rise=rise;rise=(a,p)=>a.hbFlat?0:_rise(a,p)}
 const art={};const img=(p,st)=>{const src='assets/habits/'+PLANTS[p].id+'-'+st+'.webp';if(!(src in art)){art[src]=null;const im=new Image();im.onload=()=>{art[src]=im;draw()};im.src=src}return art[src]};
 function drawBed(a,pi){const g=a.cv.getContext('2d'),W=a.cv.width,H=a.cv.height;g.clearRect(0,0,W,H);
  g.fillStyle='#8a6b45';g.beginPath();g.roundRect(30,560,W-60,200,40);g.fill();g.fillStyle='#6e5234';for(let i=0;i<40;i++){g.beginPath();g.arc(60+((i*137)%(W-120)),590+((i*71)%150),5,0,7);g.fill()}
  g.fillStyle='#7aa35a';for(let i=0;i<18;i++){const x=50+i*45;g.beginPath();g.moveTo(x,566);g.quadraticCurveTo(x+8,536,x+16,566);g.fill()}
  g.fillStyle='#5a4630';g.textBaseline='top';g.textAlign='left';
  /* V2.59.70 文字整体下移到页眉（章节英文名/CHAPTER）下面，不再叠在一起 */
  if(pi===0){g.font='600 44px "AMS Type","Songti SC",Georgia,serif';g.fillText(t('hb.title'),24,118);g.font='24px "AMS Type","Songti SC",Georgia,serif';g.fillStyle='#8a6a40';wrap(g,S.list.length?(allDone()?t('hb.all'):t('hb.hint')):t('hb.empty'),26,176,W-52,32)}
  else{g.font='24px "AMS Type","Songti SC",Georgia,serif';g.fillStyle='#8a6a40';wrap(g,t('hb.hint'),26,118,W-52,32)}}
 function wrap(g,s,x,y,w,lh){let line='';for(const ch of s){if(g.measureText(line+ch).width>w){g.fillText(line,x,y);y+=lh;line=ch}else line+=ch}g.fillText(line,x,y)}
 function drawPot(a,h){const g=a.cv.getContext('2d'),W=a.cv.width,H=a.cv.height;g.clearRect(0,0,W,H);
  if(!h){g.globalAlpha=.45;pot(g,W,H);g.globalAlpha=1;g.fillStyle='#8a6a40';g.font='600 60px "AMS Type",Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('+',W/2,H-110);return}
  const st=stageOf(h),P=PLANTS[h.plant]||PLANTS[0],im=img(h.plant,st);
  if(im){const s=Math.min(W/im.naturalWidth,(H-40)/im.naturalHeight),w=im.naturalWidth*s,hh=im.naturalHeight*s;g.drawImage(im,(W-w)/2,H-40-hh,w,hh)}
  else{pot(g,W,H,st===4?P:null);plant(g,W,H,st,P)}
  g.fillStyle='#fffaf0';g.strokeStyle='#8a6a40';g.lineWidth=2;g.beginPath();g.roundRect(10,H-36,W-20,32,10);g.fill();g.stroke();
  g.fillStyle='#5a4630';g.font='600 20px "AMS Type","Songti SC",Georgia,serif';g.textAlign='center';g.textBaseline='middle';let n=h.name;while(g.measureText(n).width>W-30&&n.length>1)n=n.slice(0,-1);g.fillText(n===h.name?n:n+'…',W/2,H-20);
  if(h.last===DAY()){g.font='26px "AMS Type",serif';g.fillText('💧',W-26,26)}}
 function pot(g,W,H,fancy){const top=H-150;g.fillStyle=fancy?fancy.pot:'#c9774a';g.strokeStyle='#6b3f22';g.lineWidth=4;g.beginPath();g.moveTo(W*.22,top);g.lineTo(W*.78,top);g.lineTo(W*.7,H-44);g.lineTo(W*.3,H-44);g.closePath();g.fill();g.stroke();
  g.fillStyle=fancy?'#e2b84a':'#d98a5c';g.beginPath();g.roundRect(W*.18,top-18,W*.64,26,8);g.fill();g.stroke();if(fancy){g.strokeStyle='#e2b84a';g.lineWidth=5;g.beginPath();g.moveTo(W*.25,top+40);g.lineTo(W*.75,top+40);g.stroke();g.fillStyle='#ffe9a0';for(const x of [.36,.5,.64]){g.beginPath();g.arc(W*x,top+70,6,0,7);g.fill()}}g.fillStyle='#5b3d26';g.beginPath();g.ellipse(W/2,top-14,W*.28,8,0,0,7);g.fill()}
 function plant(g,W,H,st,P){const base=H-168,cx=W/2;g.lineCap='round';g.strokeStyle='#4f7d3a';g.fillStyle='#6fa64c';
  if(st===0){g.fillStyle='#7a5434';g.beginPath();g.ellipse(cx,base+2,10,7,0,0,7);g.fill();return}
  const hgt=[0,30,80,130,150][st];g.lineWidth=6;g.beginPath();g.moveTo(cx,base);g.lineTo(cx,base-hgt);g.stroke();
  const leaf=(y,dir,s)=>{g.beginPath();g.ellipse(cx+dir*s*.7,y,s,s*.45,dir*-.5,0,7);g.fill();g.stroke()};g.lineWidth=2;
  leaf(base-hgt*.35,-1,st>=2?22:14);leaf(base-hgt*.35-6,1,st>=2?22:14);if(st>=2){leaf(base-hgt*.7,-1,18);leaf(base-hgt*.72,1,18)}
  const fy=base-hgt;if(st===3){g.fillStyle=P.c;g.strokeStyle=P.d;g.beginPath();g.ellipse(cx,fy-8,12,18,0,0,7);g.fill();g.stroke()}
  if(st===4){g.fillStyle=P.c;g.strokeStyle=P.d;g.lineWidth=2;for(let k=0;k<8;k++){const an=k*Math.PI/4;g.beginPath();g.ellipse(cx+Math.cos(an)*20,fy+Math.sin(an)*20,14,9,an,0,7);g.fill();g.stroke()}g.fillStyle=P.d;g.beginPath();g.arc(cx,fy,12,0,7);g.fill()}}
 let dt=0;function draw(){clearTimeout(dt);dt=setTimeout(()=>{beds.forEach(drawBed);pots.forEach((a,k)=>drawPot(a,S.list[k]));
  [...beds,...pots].forEach(a=>{const url=a.cv.toDataURL('image/png');a.src=url;a.img.src=url;if(three?.retex)three.retex(a,url)})},50)}
 draw();

 // ---------- 手账旁边的小卡片：打卡、添加、删除 ----------
 const bar=document.createElement('div');bar.className='sl-bar hb-bar';bar.hidden=true;document.getElementById('stage')?.append(bar);
 let shown=false,hash='';
 function render(){const L=S.list,today=DAY();
  const rows=L.map((h,k)=>{const st=stageOf(h);return `<div class="hb-row"><span class="hb-n"><b>${esc(h.name)}</b><small>${pname(h.plant)} · ${t('hb.stage'+st)} · ${t('hb.days',{n:h.days})}</small></span>${h.last===today?`<em class="hb-ok">✓ ${t('hb.done')}</em>`:`<button class="fp-btn" data-w="${k}">💧 ${t('hb.water')}</button>`}<button class="cf-mini hb-x" data-d="${k}" aria-label="${t('hb.del')}">✕</button></div>`}).join('');
  bar.innerHTML=`<b class="sl-name">🌱 ${t('hb.title')}</b>${rows||`<p class="sl-info">${t('hb.empty')}</p>`}${allDone()?`<p class="sl-info">${t('hb.all')}</p>`:''}`+
   (L.length<MAX?`<form class="hb-add"><input maxlength="16" placeholder="${t('hb.ph')}" aria-label="${t('hb.add')}"><button class="cf-mini">${t('hb.add')}</button></form>`:`<p class="sl-info">${t('hb.full')}</p>`)}
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
 bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.w!=null){const h=S.list[+b.dataset.w];if(!h||h.last===DAY())return;const before=stageOf(h);h.last=DAY();h.days++;save();window.sfx?.pop?.();
   if(stageOf(h)===4&&before<4){window.sfx?.sparkle?.();window.cafe?.toast?.(t('hb.bloom',{name:h.name}))}render();draw()}
  else if(b.dataset.d!=null){S.list.splice(+b.dataset.d,1);save();render();draw()}});
 bar.addEventListener('submit',e=>{e.preventDefault();const inp=bar.querySelector('input'),name=inp.value.trim();if(!name||S.list.length>=MAX)return;
  const used=S.list.map(h=>h.plant),plant=[0,1,2,3,4,5].find(p=>!used.includes(p))??0;S.list.push({id:Date.now(),name,plant,days:0,last:-1});save();render();draw()});
 // 只在翻到习惯页、书完全打开时显示；跨天时重画（水滴消失）
 let day=DAY();setInterval(()=>{const show=section===CH&&q>.97;if(show!==shown){shown=show;bar.hidden=!show;if(show)render()}if(DAY()!==day){day=DAY();render();draw()}},300);
 window.habits={tip:()=>allDone()?15:0,state:()=>S,draw};
 document.fonts?.load('20px "AMS Type"').then(()=>draw()).catch(()=>{});/* V2.59.71 打字机字体载入后重画 */
})();
