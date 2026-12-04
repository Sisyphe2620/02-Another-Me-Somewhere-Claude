// Another Me Somewhere · 列车上的生活层："远方的我"在车厢之间走动做事，咖啡车厢里坐着当前的乘客。
// 不用点开面板，瞥一眼屏幕底部就能看到生活在发生。
(()=>{
 if(typeof trainMotion==='undefined')return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const cars=trainMotion.cars,byKey=k=>cars.find(c=>c.key===k);
 const WALKABLE=cars.filter(c=>c.cfg.opening).map(c=>c.key);
 const floorY=c=>c.cfg.opening[3]-7;
 const H=128,W=84,SPEED=46;// 主角高度（车厢像素）与走路速度（车厢像素/秒）
 // ---------- 动作：在哪节车厢、站在哪、什么姿势、头上冒什么 ----------
 const ACTS={
  brew:{car:'cafe',x:250,pose:'brew',face:-1,say:'☕',label:'在咖啡车厢做咖啡'},
  water:{car:'greenhouse',x:300,pose:'water',face:1,say:'💧',label:'在温室浇花'},
  tinker:{car:'lab',x:300,pose:'tinker',face:1,say:'⚙',label:'在实验室捣鼓'},
  sleep:{car:'bedroom',x:300,pose:'sleep',face:1,say:'z',label:'在卧室打盹'},
  look:{car:'observation',x:420,pose:'look',face:1,say:'☁',label:'在观景车厢看风景'},
  pet:{car:'living',x:330,pose:'pet',face:1,say:'♥',label:'在客厅陪猫狗'},
  sort:{car:'postal',x:300,pose:'sort',face:1,say:'✉',label:'在邮政车厢整理信件'},
  read:{car:'entertainment',x:330,pose:'read',face:1,say:'♪',label:'在娱乐室看书'},
  farm:{car:'greenhouse',x:372,pose:'pet',face:1,say:'☕',label:'在温室看玻璃沙盘里的咖啡小精灵'}
 };
 function choose(){
  const h=new Date().getHours(),cs=window.cafe?.state?.(),pm=window.pomodoro?.state?.(),w={};
  if(h>=23||h<6)return 'sleep';
  const riders=cs?.riders?.length||0;
  w.brew=riders?3:.4;
  if(cs?.cars?.greenhouse&&cs.plots?.some(Boolean))w.water=1.6;
  if(cs?.cars?.lab)w.tinker=.8;
  if(cs?.letters?.some(l=>!l.read))w.sort=2;else w.sort=.4;
  w.look=1;w.pet=1;w.read=.9;w.farm=1.1;w.sleep=h>=13&&h<15?.6:.15;
  if(pm?.running&&pm.mode==='focus'){w.brew+=3;w.look*=.3;w.pet*=.3}// 你专注时，"我"也在认真干活
  if(pm?.running&&pm.mode==='rest'){w.look+=1.5;w.pet+=1.5;w.read+=1;w.brew*=.4}
  for(const k of Object.keys(w))if(!WALKABLE.includes(ACTS[k].car))delete w[k];
  const ks=Object.keys(w),sum=ks.reduce((a,k)=>a+w[k],0);let r=Math.random()*sum;
  for(const k of ks){r-=w[k];if(r<=0)return k}return ks[0];
 }

 // ---------- 主角（占位：代码画的 Q 版旅人，出正式图后放 assets/me/<pose>.webp） ----------
 const POSES=['stand','walk1','walk2','brew','water','tinker','sleep','look','pet','sort','read'];
 // 正式图：姿势 → [图宽, 图高, 帽子中心 x]（像素，所有姿势同一比例，站姿高 300）
 const ART={stand:[188,300,95],walk1:[188,299,94],walk2:[188,307,94],brew:[228,301,91],water:[223,304,91],tinker:[222,308,91],sleep:[207,268,98],look:[181,302,88],pet:[208,272,113],sort:[183,301,91],read:[208,273,96]};
 const hasArt=ART;
 // 开场里选的旅人形象：有正式图（登记在 story.js 的 FORM_ART）就用 assets/me/<形象>/<动作>.webp，否则用现在的主角图
 const meForm=()=>{try{const v=JSON.parse(localStorage.getItem('ams-story-v1'))?.form;return v&&typeof FORM_ART!=='undefined'&&FORM_ART[v]?v:''}catch{return ''}};
 const mePath=p=>'assets/me/'+(meForm()?meForm()+'/':'')+p+'.webp',meDims=p=>(meForm()&&FORM_ART[meForm()][p])||ART[p];
 Object.keys(ART).forEach(p=>{const i=new Image();i.src='assets/me/'+p+'.webp'});
 function figure(pose){
  if(hasArt[pose]){const [w,h,ax]=meDims(pose),k=H/300;return `<img src="${mePath(pose)}" alt="" draggable="false" style="position:absolute;bottom:0;left:${(W/2-ax*k).toFixed(1)}px;width:${(w*k).toFixed(1)}px;height:${(h*k).toFixed(1)}px">`}
  const sit=pose==='sleep'||pose==='read',crouch=pose==='pet',step=pose==='walk1'?1:pose==='walk2'?-1:0;
  const by=crouch?22:sit?16:0;
  const legs=sit?'<path d="M30 104h26v10H30Z" fill="#6b4a32"/><rect x="50" y="104" width="22" height="9" rx="4" fill="#3b2a20"/>'
   :`<rect x="${32+step*4}" y="98" width="9" height="${24-by}" rx="4" fill="#6b4a32"/><rect x="${44-step*4}" y="98" width="9" height="${24-by}" rx="4" fill="#6b4a32"/><ellipse cx="${37+step*4}" cy="${122-by}" rx="7" ry="4" fill="#3b2a20"/><ellipse cx="${49-step*4}" cy="${122-by}" rx="7" ry="4" fill="#3b2a20"/>`;
  const props={brew:'<path d="M60 70h14l-2 12h-10Z" fill="#fbf6ec" stroke="#5b3c14" stroke-width="1.5"/><path d="M73 73q5 0 4 4t-5 3" fill="none" stroke="#5b3c14" stroke-width="1.5"/><path d="M64 66q2-4 0-7M69 66q2-4 0-7" stroke="#cbbfa9" stroke-width="1.5" fill="none"/>',
   water:'<path d="M58 74h16v12H58Z" fill="#8ab8a8" stroke="#3e5f55" stroke-width="1.5"/><path d="M74 76l10-6" stroke="#3e5f55" stroke-width="3"/><circle cx="86" cy="74" r="1.6" fill="#7cc4e8"/><circle cx="88" cy="79" r="1.4" fill="#7cc4e8"/>',
   tinker:'<path d="M62 64l14 14" stroke="#9a9a9a" stroke-width="4" stroke-linecap="round"/><circle cx="62" cy="64" r="4" fill="none" stroke="#9a9a9a" stroke-width="3"/>',
   sort:'<rect x="58" y="68" width="18" height="12" rx="1" fill="#fbf4e2" stroke="#8a6a3a"/><path d="M58 68l9 7 9-7" fill="none" stroke="#8a6a3a"/>',
   read:'<path d="M50 78h24v-14q-12-3-24 2Z" fill="#c8434f" stroke="#7a2a30"/><path d="M50 66q12-4 24-2" stroke="#fff" stroke-width="1.5" fill="none"/>',
   pet:'',look:'',sleep:''};
  const eyes=pose==='sleep'?'<path d="M33 46q3 2 6 0M45 46q3 2 6 0" stroke="#2b211c" stroke-width="2" fill="none"/>':pose==='look'?'<circle cx="38" cy="42" r="2.4" fill="#2b211c"/><circle cx="50" cy="42" r="2.4" fill="#2b211c"/>':'<circle cx="38" cy="46" r="2.6" fill="#2b211c"/><circle cx="50" cy="46" r="2.6" fill="#2b211c"/>';
  return `<svg viewBox="0 0 84 128" width="100%" height="100%" aria-hidden="true"><g transform="translate(0 ${by})">${legs}
   <path d="M24 100q0-34 20-34t20 34Z" fill="#d9a35a" stroke="#7a5430" stroke-width="2"/><path d="M28 72q16 8 32 0l2 8q-18 8-36 0Z" fill="#c8434f"/>
   <ellipse cx="44" cy="46" rx="21" ry="20" fill="#f6d6bd" stroke="#7a5430" stroke-width="1.5"/>
   <path d="M23 44q-2-24 21-25q23 1 21 25q-6-12-21-12t-21 12Z" fill="#c4643a" stroke="#7a3a20" stroke-width="1.5"/>
   <path d="M25 26l-4-14 12 7Z" fill="#c4643a" stroke="#7a3a20" stroke-width="1.5"/><path d="M63 26l4-14-12 7Z" fill="#c4643a" stroke="#7a3a20" stroke-width="1.5"/><path d="M25 24l-1.5-6 5 3Z" fill="#fff4e6"/><path d="M63 24l1.5-6-5 3Z" fill="#fff4e6"/>
   ${eyes}<ellipse cx="33" cy="53" rx="3.5" ry="2" fill="#f29a8e" opacity=".6"/><ellipse cx="55" cy="53" rx="3.5" ry="2" fill="#f29a8e" opacity=".6"/>
   <path d="M41 54q3 2 6 0" stroke="#7a4636" stroke-width="1.8" fill="none" stroke-linecap="round"/>${props[pose]||''}</g></svg>`;
 }
 const me=document.createElement('div');me.className='me-sprite';me.setAttribute('aria-hidden','true');
 me.innerHTML='<div class="me-body"></div><span class="me-bubble"></span>';
 const body=me.querySelector('.me-body'),bubble=me.querySelector('.me-bubble');
 Object.assign(me.style,{width:W+'px',height:H+'px'});
 let carKey='cafe',x=250,face=-1,target=null,act='brew',until=0,pose='',walkT=0,label='';
 function place(){
  const c=byKey(carKey);if(!c?.el.room)return;if(me.parentNode!==c.el.room)c.el.room.append(me);
  const [x0]=c.cfg.opening;me.style.left=(x-x0-W/2)+'px';me.style.bottom=(c.cfg.opening[3]-floorY(c))+'px';
  me.style.transform='scaleX('+face+')';bubble.style.transform='scaleX('+face+')';
 }
 function setPose(p){if(p===pose)return;pose=p;body.innerHTML=figure(p)}
 function go(a){act=a;const A=ACTS[a];target={car:A.car,x:A.x};label=A.label;bubble.textContent='';me.classList.remove('busy')}
 function arrive(){const A=ACTS[act];face=A.face;setPose(A.pose);bubble.textContent=A.say;me.classList.add('busy');until=performance.now()+(40+Math.random()*80)*1000;target=null}
 let last=performance.now();
 function tick(){
  const now=performance.now(),dt=Math.min(.2,(now-last)/1000);last=now;
  if(document.hidden)return;
  if(target){
   const order=WALKABLE,ci=order.indexOf(carKey),ti=order.indexOf(target.car);
   const c=byKey(carKey),[x0,,x1]=c.cfg.opening;
   let goal=ci===ti?target.x:(ti>ci?x1-30:x0+30);
   const d=goal-x,stepX=Math.sign(d)*Math.min(Math.abs(d),SPEED*dt);
   if(Math.abs(d)>1){x+=stepX;face=Math.sign(d)||face;walkT+=dt;setPose(reduce?'stand':(Math.floor(walkT*4)%2?'walk1':'walk2'))}
   else if(ci!==ti){// 走到车厢边，穿过连接处到下一节
    carKey=order[ci+(ti>ci?1:-1)];const n=byKey(carKey).cfg.opening;x=ti>ci?n[0]+30:n[2]-30;
   }else arrive();
   place();
  }else if(now>until)go(choose());
 }
 setInterval(tick,120);
 // 起始位置
 setTimeout(()=>{const a=choose();act=a;label=ACTS[a].label;carKey=ACTS[a].car;x=ACTS[a].x;place();arrive()},300);

 // ---------- 温室车厢正中的玻璃罩沙盘（占位，出图后换成贴纸） ----------
 {const gc=byKey('greenhouse');if(gc?.el.room){const [x0,,,y1]=gc.cfg.opening,b=document.createElement('div');b.className='gh-sandbox';b.style.left=(400-x0)+'px';b.style.bottom=(y1-344)+'px';
  b.innerHTML='<svg viewBox="0 0 90 70" width="90" height="70" aria-hidden="true"><rect x="6" y="58" width="78" height="10" rx="3" fill="#8a5c34" stroke="#5a3a1e" stroke-width="2"/><path d="M10 58V22Q10 6 45 6T80 22V58Z" fill="#dff3f7" fill-opacity=".55" stroke="#9cc9c0" stroke-width="2.5"/><path d="M12 58V40Q30 36 45 40T78 38V58Z" fill="#b8834a"/><path d="M12 46h66" stroke="#8c5f35" stroke-width="1.2" stroke-dasharray="3 3"/><path d="M20 40v-8M22 34l3-2M19 35l-3-2M40 39v-10M42 31l3-2M39 33l-3-2M60 38v-9M62 31l3-2M59 32l-3-2" stroke="#4f9a3a" stroke-width="2" stroke-linecap="round"/><circle cx="21" cy="31" r="1.6" fill="#d63a2e"/><circle cx="41" cy="29" r="1.6" fill="#d63a2e"/><circle cx="30" cy="51" r="1.4" fill="#3b2418"/><circle cx="52" cy="53" r="1.4" fill="#3b2418"/><path d="M18 14Q26 9 34 10" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>';gc.el.room.append(b);
  {const im=new Image();im.onload=()=>{const b2=gc.el.room.querySelector('.gh-sandbox');if(b2){b2.innerHTML='';im.style.width='120px';im.style.display='block';im.alt='';b2.append(im);b2.style.left=(400-x0-60)+'px'}};im.src='assets/greenhouse/sandbox.webp'}}}// V2.54.0：车厢外观里也用正式沙盘图
 // ---------- 咖啡车厢里坐着的乘客（用乘客胸像贴纸，坐在椅子上） ----------
 let sig='';
 function riders(){
  const c=byKey('cafe'),cs=window.cafe?.state?.();if(!c?.el.room||!cs)return;
  const list=cs.riders.slice(0,4),s=list.map(r=>r.id+(r.art?'a':'')+(r.wantsArt?'w':'')).join(',')+'|'+JSON.stringify(trainLayout.get('cafe').map(o=>[o.src,o.x,o.b]));
  if(s===sig)return;sig=s;
  c.el.room.querySelectorAll('.me-rider').forEach(e=>e.remove());
  const [x0,,,y1]=c.cfg.opening;
  const chairs=trainLayout.get('cafe').filter(o=>/chair|stool/.test(o.src)).sort((a,b)=>a.x-b.x);
  const seats=chairs.map(o=>({x:o.x+30,b:o.b-52,face:/left/.test(o.src)?1:-1}));
  // 椅子不够时，多出来的乘客站在蛋糕柜前
  const disp=trainLayout.get('cafe').find(o=>/cake/.test(o.src));if(disp)seats.push({x:disp.x+40,b:disp.b-6,face:1,stand:true},{x:disp.x+120,b:disp.b-6,face:-1,stand:true});
  list.forEach((r,i)=>{const st=seats[i];if(!st)return;
   const e=document.createElement('div');e.className='me-rider'+(st.stand?' stand':'');e.title=r.name;
   e.innerHTML=(window.cafe.face?window.cafe.face(r.look,st.stand?58:62):'')+(r.wantsArt&&!r.art?'<span class="me-bubble on">☕?</span>':r.favHit?'<span class="me-bubble on">♥</span>':'');
   e.style.left=(st.x-x0-31)+'px';e.style.bottom=(y1-st.b)+'px';e.style.transform='scaleX('+st.face+')';
   e.querySelectorAll('.me-bubble').forEach(b=>b.style.transform='scaleX('+st.face+')');
   c.el.room.append(e);
  });
  if(cs.riders.length>4){const e=document.createElement('div');e.className='me-rider more';e.textContent='+'+(cs.riders.length-4);e.style.left=(600-x0)+'px';e.style.bottom=(y1-300)+'px';c.el.room.append(e)}
 }
 setInterval(riders,1500);setTimeout(riders,400);
 trainLayout.onChange(k=>{if(k==='cafe'){sig='';setTimeout(()=>{riders();place()},50)}});
 window.me={state:()=>({car:carKey,x:Math.round(x),act,walking:!!target,label}),go:a=>{go(a)},ACTS};
})();
