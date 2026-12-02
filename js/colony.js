// Another Me Somewhere · 精灵之家地下（右侧竖长剖面）：最上面一段天空，下面草皮截面，再往下是泥土。
// 从草皮下面第一间休息室开始，一间间往下、往两边挖，房间之间用小隧道相连；给每间房设定用途（休息室 / 办公室 / 活动室 / 储藏室），
// 同种房间挨着会连成大房间，加成更多。房间挖够了，地上的房子就能升级。存在 ams-farm-v1 的 col 字段里。
(()=>{
 const F=window.farm;if(!F)return;
 const st=()=>F.state(),stage=$('stage'),toast=m=>(window.cafe?.toast||console.log)(m);
 const CW=3,CH=8,RW=30,RH=22,GAP=6,PADX=6,SKY=30,TURF=8,TOP=SKY+TURF+4;
 const LW=PADX*2+CW*RW+(CW-1)*GAP,LH=TOP+CH*(RH+GAP)+4,S=2;
 const key=(c,r)=>c+','+r;
 const rooms=()=>st().col.rooms;
 const digCost=()=>Math.round(8+Object.keys(rooms()).length*7);
 const canDig=(c,r)=>{if(c<0||c>=CW||r<0||r>=Math.min(CH,F.H().depth)||rooms()[key(c,r)])return false;return [[1,0],[-1,0],[0,1],[0,-1]].some(([dc,dr])=>rooms()[key(c+dc,r+dr)])};
 // 墙面材质跟着等级换：泥土树根 → 泥土树根 → 奶白墙木地板 → 砖墙铜管 → 石墙拱窗
 const WALL=[
  {bg:'#7a5030',bg2:'#6a4428',floor:'#5a3820',trim:'#9a6a3a',name:'泥土'},
  {bg:'#8a5a34',bg2:'#7a4e2c',floor:'#5e3a20',trim:'#b07a44',name:'树根'},
  {bg:'#f1e0c0',bg2:'#e6d0a8',floor:'#b07a44',trim:'#c48a4e',name:'奶白墙'},
  {bg:'#c07050',bg2:'#a85e42',floor:'#7a4a2a',trim:'#d0904a',name:'砖墙'},
  {bg:'#c8c0b0',bg2:'#b0a898',floor:'#8a7a68',trim:'#e0c070',name:'石墙'}
 ];
 // ---------- 面板 ----------
 const o=document.createElement('div');o.className='colony';o.hidden=true;o.setAttribute('role','region');o.setAttribute('aria-label','精灵之家地下');
 o.innerHTML=`<canvas width="${LW*S}" height="${LH*S}"></canvas>
  <div class="cl-head"><b data-name></b><span data-lv></span><i class="cl-sp"></i><button data-x aria-label="收起">✕</button></div>
  <div class="cl-info" data-info hidden></div>`;
 stage.append(o);
 const cv=o.querySelector('canvas'),g=cv.getContext('2d');g.imageSmoothingEnabled=false;
 const q=x=>o.querySelector(x);
 let sel=null,openOn=false,timer=null,t0=performance.now();
 const px=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const cellXY=(c,r)=>[PADX+c*(RW+GAP),TOP+r*(RH+GAP)];
 function drawRoom(c,r,type,lv,tt){
  const [x,y]=cellXY(c,r),W=WALL[lv];
  px(x,y,W.bg,RW,RH);for(let k=0;k<RW;k+=6)px(x+k,y,W.bg2,3,RH-4);
  if(lv>=3)for(let yy=y+2;yy<y+RH-4;yy+=4)for(let xx=x+((yy/4)%2?0:3);xx<x+RW;xx+=6)px(xx,yy,'#00000018',5,1);
  if(lv<=1){px(x,y,'#4a2e18',RW,1);px(x+3,y,'#a87848',1,5);px(x+4,y+4,'#a87848',2,1);px(x+RW-6,y,'#a87848',1,4)}
  px(x,y+RH-4,W.floor,RW,4);px(x,y+RH-4,W.trim,RW,1);
  px(x,y,W.trim,1,RH);px(x+RW-1,y,W.trim,1,RH);
  if(type==='rest'){// 双层架子床
   for(const bx of [x+3,x+17]){px(bx,y+5,'#8a5a30',1,13);px(bx+9,y+5,'#8a5a30',1,13);px(bx,y+8,'#a06a38',10,2);px(bx+1,y+7,'#8fb8e0',8,1);px(bx,y+14,'#a06a38',10,2);px(bx+1,y+13,'#e0a0b0',8,1);px(bx+1,y+12,'#fff',2,1);px(bx+1,y+6,'#fff',2,1)}}
  if(type==='office'){// 小书桌、台灯、文件
   for(const bx of [x+3,x+17]){px(bx,y+12,'#a06a38',10,2);px(bx+1,y+14,'#7a4a28',1,4);px(bx+8,y+14,'#7a4a28',1,4);px(bx+1,y+10,'#fff8e8',3,2);px(bx+6,y+8,'#5a5a5a',1,4);px(bx+5,y+7,'#e0b860',3,2);if(Math.floor(tt*2+bx)%2)px(bx+6,y+9,'#fff6b0')}
   px(x+13,y+3,'#c8a060',4,5);px(x+14,y+4,'#fff',2,1)}
  if(type==='play'){// 地毯、小球、小秋千、彩旗
   px(x+4,y+RH-5,'#e08fa8',22,1);for(let k=0;k<5;k++)px(x+3+k*5,y+2+(k%2),['#e05050','#f0c040','#60b0e0','#80c060','#e08fa8'][k],3,2);
   const bob=Math.abs(Math.sin(tt*3))*4;px(x+21,y+RH-8-bob,'#e05050',3,3);px(x+22,y+RH-8-bob,'#fff');
   px(x+5,y+4,'#8a5a30',1,8);px(x+11,y+4,'#8a5a30',1,8);const sw=Math.round(Math.sin(tt*2)*2);px(x+6+sw,y+12,'#a06a38',5,1)}
  if(type==='store'){// 豆袋和箱子
   for(const [dx,cc] of [[3,'#c8a070'],[10,'#b89060'],[19,'#c8a070']]){px(x+dx,y+RH-11,cc,6,7);px(x+dx+1,y+RH-12,cc,4,1);px(x+dx+2,y+RH-8,'#7a2e1e',2,2)}px(x+14,y+RH-14,'#a06a38',4,10)}
 }
 function drawTunnel(c1,r1,c2,r2,lv){
  const [x1,y1]=cellXY(c1,r1),W=WALL[lv];
  if(r1===r2){const x=x1+RW,y=y1+RH-12;px(x,y,W.bg2,GAP,8);px(x,y+7,W.floor,GAP,1)}
  else{const x=x1+RW/2-4,y=y1+RH;px(x,y,W.bg2,8,GAP);for(let k=0;k<GAP;k+=2)px(x+2,y+k,W.trim,4,1)}
 }
 function draw(){
  const tt=(performance.now()-t0)/1000,lv=st().home.lv,si=F.seasonAt(Date.now()),night=F.nightNow(),R=rooms(),depth=Math.min(CH,F.H().depth);
  g.setTransform(S,0,0,S,0,0);g.imageSmoothingEnabled=false;
  // 天空
  const sky=night?['#1c2848','#34406a']:si===3?['#c8d6e6','#eaf0f6']:si===2?['#f0c890','#fbe8cc']:['#8cc8ec','#d4ecfa'];
  const gr=g.createLinearGradient(0,0,0,SKY);gr.addColorStop(0,sky[0]);gr.addColorStop(1,sky[1]);g.fillStyle=gr;g.fillRect(0,0,LW,SKY);
  if(night)for(let k=0;k<12;k++)px((k*37)%LW,(k*13)%(SKY-8)+2,'#fff8d0');else{px(LW-18,5,'#ffd24a',6,6);px(LW-17,4,'#ffd24a',4,8)}
  if(F.rainNow(Date.now())){g.fillStyle='#cfe6ffaa';for(let k=0;k<20;k++)g.fillRect((k*23+tt*30)%LW,(k*11+tt*90)%SKY,.5,3)}
  if(si===3)for(let k=0;k<14;k++)px((k*29+tt*8)%LW,(k*17+tt*14)%SKY,'#fff');
  // 草皮截面 + 地上的房子
  const grass=si===3?'#eef3f7':si===2?'#c9a24a':si===1?'#4f9a3a':'#7cc35a';
  px(0,SKY,LW,TURF,'#8a5c34');px(0,SKY,LW,3,grass);for(let k=0;k<LW;k+=3)px(k,SKY-1,grass,1,1+(k%2));
  const hn=F.H().img||('home'+lv);if(F.ok(hn)){const i=F.IMG[hn],h=Math.min(SKY+2,i.naturalHeight/2*.62),w=h*i.naturalWidth/i.naturalHeight;g.drawImage(i,LW/2-w/2,SKY+1-h,w,h)}
  // 泥土
  for(let y=SKY+TURF;y<LH;y+=2)for(let x=0;x<LW;x+=2){const n=((x*7919+y*104729)>>>0)%97;px(x,y,n<6?'#5a3820':n<50?'#7a4e2c':'#845632',2,2)}
  for(let k=0;k<6;k++){const x=(k*41)%LW,y=SKY+TURF+((k*67)%(LH-SKY-20));px(x,y,'#9a958a',3,2)}
  // 能挖的范围之外更暗
  g.fillStyle='#00000055';const [,yd]=cellXY(0,depth);if(depth<CH)g.fillRect(0,yd-GAP/2,LW,LH);
  // 从草皮通到第一间房的竖井
  {const [x,y]=cellXY(1,0);px(x+RW/2-3,SKY+TURF-2,'#4a2e18',6,y-(SKY+TURF)+2)}
  // 隧道与房间
  for(const k of Object.keys(R)){const [c,r]=k.split(',').map(Number);if(R[key(c+1,r)])drawTunnel(c,r,c+1,r,lv);if(R[key(c,r+1)])drawTunnel(c,r,c,r+1,lv)}
  for(const [k,t] of Object.entries(R)){const [c,r]=k.split(',').map(Number);drawRoom(c,r,t,lv,tt);
   // 同种相邻：连成一间的提示
   for(const [dc,dr] of [[1,0],[0,1]])if(R[key(c+dc,r+dr)]===t){const [x,y]=cellXY(c,r);if(dc)px(x+RW,y+RH-3,F.ROOMS[t].color,GAP,2);else px(x+RW/2-1,y+RH,F.ROOMS[t].color,2,GAP)}}
  // 可以挖的格子：虚线框
  for(let r=0;r<depth;r++)for(let c=0;c<CW;c++)if(canDig(c,r)){const [x,y]=cellXY(c,r);g.strokeStyle=sel&&sel.c===c&&sel.r===r?'#fff':'#ffffff55';g.setLineDash([2,2]);g.lineWidth=1;g.strokeRect(x+.5,y+.5,RW-1,RH-1);g.setLineDash([]);px(x+RW/2-1,y+RH/2-3,'#ffffff70',2,6);px(x+RW/2-3,y+RH/2-1,'#ffffff70',6,2)}
  if(sel&&R[key(sel.c,sel.r)]){const [x,y]=cellXY(sel.c,sel.r);g.strokeStyle='#ffd24a';g.lineWidth=1;g.strokeRect(x-.5,y-.5,RW+1,RH+1)}
  // 小精灵：睡觉的在休息室床上，醒着的在办公室、活动室
  drawSprites(tt,night);
 }
 function drawSprites(tt,night){
  const ants=st().ants,R=rooms(),list=t=>Object.entries(R).filter(([,v])=>v===t).map(([k])=>k.split(',').map(Number));
  const sleepers=ants.filter(a=>a.sleep).length+(night?Math.ceil(ants.length/2):0),beds=list('rest'),offices=list('office'),plays=list('play');
  const spr=(n,x,y,flip)=>{if(!F.ok(n))return;const i=F.IMG[n],w=i.naturalWidth/3,h=i.naturalHeight/3;g.save();g.translate(x,0);if(flip)g.scale(-1,1);g.drawImage(i,-w/2,y-h,w,h);g.restore()};
  let k=0;
  for(const [c,r] of beds)for(const [dx,dy] of [[8,8],[22,8],[8,14],[22,14]]){if(k>=Math.min(sleepers,ants.length))break;const [x,y]=cellXY(c,r);spr('sp-'+ants[k].role+'-z',x+dx,y+dy,false);if(Math.floor(tt+k)%3===0)px(x+dx+3,y+dy-6,'#fff',2,1);k++}
  const awake=ants.slice(k);let j=0;
  for(const [c,r] of offices){if(j>=awake.length)break;const [x,y]=cellXY(c,r);const a=awake[j++];spr('sp-'+a.role+'-a',x+8,y+12-Math.abs(Math.sin(tt*6+j))*1,false);if(j<awake.length){const b=awake[j++];spr('sp-'+b.role+'-a',x+22,y+12,true)}}
  for(const [c,r] of plays){if(j>=awake.length)break;const [x,y]=cellXY(c,r),a=awake[j++],hop=Math.abs(Math.sin(tt*5+j))*4;spr('sp-'+a.role+(hop>2?'-b':'-a'),x+10+Math.sin(tt+j)*4,y+RH-4-hop,Math.cos(tt+j)<0)}
 }
 // ---------- 信息栏 ----------
 function info(){
  const s=st(),lv=s.home.lv,cur=F.HOME[lv],nx=F.HOME[lv+1],B=F.colBonus(),R=rooms(),nRooms=Object.keys(R).length;
  const canUp=nx&&nRooms>=nx.rooms&&F.beans()>=nx.cost.beans&&(window.cafe?.state()?.coins||0)>=nx.cost.coins&&s.gold>=(nx.cost.gold||0);
  q('[data-name]').textContent=cur.name;q('[data-lv]').innerHTML=`${lv+1} 级 · 🏠${nRooms} · 🐾${s.ants.length}/${F.capacity()}`+(canUp?' · <b class="cl-upflag" data-house>可升级!</b>':'');
  const box=q('[data-info]');if(!sel){box.hidden=true;return}
  let h='<button class="cl-x" data-close>✕</button>';
  if(sel.house){h+=`<p><b>${cur.name}</b> · ${lv+1} 级</p><p>${cur.desc}</p><div class="cl-stats"><span>🛏 采豆 +${Math.round((B.yield-1)*100)}%</span><span>🗂 速度 +${Math.round((B.speed-1)*100)}%</span><span>🎈 金豆 +${Math.round(B.gold*100)}%</span>${B.sunCap?`<span>📦 收价 +${Math.round((B.sell-1)*100)}%</span>`:''}</div>`;
   if(nx){const c=nx.cost,coins=window.cafe?.state()?.coins||0;h+=`<div class="cl-up"><p>升级到 <b>${nx.name}</b>：${nx.desc}</p><p class="cl-need"><span class="${nRooms>=nx.rooms?'':'no'}">地下 ${nRooms}/${nx.rooms} 间房</span> · <span class="${F.beans()>=c.beans?'':'no'}">${c.beans} 豆</span> · <span class="${coins>=c.coins?'':'no'}">${c.coins} 金币</span>${c.gold?` · <span class="${s.gold>=c.gold?'':'no'}">${c.gold} 金豆</span>`:''}</p><button data-up class="cl-go" ${canUp?'':'disabled'}>升级房子</button></div>`}
   else h+='<p class="cl-tip">已经是最高级的咖啡庄园了。</p>'}
  else if(R[key(sel.c,sel.r)]){const t=R[key(sel.c,sel.r)];h+=`<p><b>${F.ROOMS[t].name}</b> · ${F.ROOMS[t].desc}</p><div class="cl-types">${Object.entries(F.ROOMS).map(([k,v])=>v.unlock&&lv<v.unlock?`<button disabled title="${F.HOME[v.unlock].name}解锁">🔒 ${v.name}</button>`:`<button data-type="${k}" class="${k===t?'on':''}" style="--c:${v.color}">${v.name}</button>`).join('')}</div><p class="cl-tip">同种房间挨着建会连成一间大房间，每多一个相邻同类加成 +25%。</p>`}
  else if(canDig(sel.c,sel.r))h+=`<p>往这里挖一间新房间？</p><button data-dig class="cl-go">挖开 · ${digCost()} 颗咖啡豆</button>`;
  else{box.hidden=true;return}
  box.innerHTML=h;box.hidden=false;
  // 弹窗贴着选中的格子
  const b=cv.getBoundingClientRect(),ob=o.getBoundingClientRect(),ky=b.height/LH,y=sel.house?SKY/2:cellXY(sel.c,sel.r)[1];
  box.style.top=Math.max(8,Math.min(ob.height-box.offsetHeight-8,y*ky-20))+'px';
 }
 cv.addEventListener('click',e=>{
  const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*LW/b.width,y=(e.clientY-b.top)*LH/b.height;
  const c=Math.floor((x-PADX)/(RW+GAP)),r=Math.floor((y-TOP)/(RH+GAP));
  sel=y<SKY+TURF?{house:true}:c>=0&&c<CW&&r>=0&&r<CH&&(rooms()[key(c,r)]||canDig(c,r))?{c,r}:null;window.sfx?.click?.();info();
 });
 o.addEventListener('click',e=>{
  if(e.target.closest('[data-x]')){close();return}
  if(e.target.closest('[data-close]')){sel=null;info();return}
  if(e.target.closest('[data-house]')){sel={house:true};info();return}
  const d=e.target.closest('[data-dig]');if(d&&sel&&canDig(sel.c,sel.r)){const k=digCost();if(!F.spendBeans(k)){toast('咖啡豆不够，需要 '+k+' 颗');return}rooms()[key(sel.c,sel.r)]='rest';window.sfx?.soil();F.save();toast('挖出了一间新房间，先当休息室，可以改用途');info();return}
  const t=e.target.closest('[data-type]');if(t&&sel){rooms()[key(sel.c,sel.r)]=t.dataset.type;window.sfx?.pop();F.save();info();return}
  if(e.target.closest('[data-up]')){if(F.upgradeHome()){info()}}
 });
 function open(){if(openOn)return;openOn=true;o.hidden=false;sel=null;info();requestAnimationFrame(()=>o.classList.add('on'));timer=setInterval(()=>{draw()},90);window.sfx?.open()}
 function close(){openOn=false;o.classList.remove('on');clearInterval(timer);setTimeout(()=>{if(!openOn)o.hidden=true},300)}
 // 农场收起时一起收起
 setInterval(()=>{if(openOn&&!F.isOpen())close()},500);
 setInterval(()=>{if(openOn)info()},3000);
 window.colony={open,close,toggle:()=>openOn?close():open(),isOpen:()=>openOn};
})();
