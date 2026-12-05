// Another Me Somewhere · 精灵之家地下（右侧竖长剖面）：最上面一段天空，下面草皮截面，再往下是泥土。
// 从草皮下面第一间休息室开始，一间间往下、往两边挖，房间之间用小隧道相连；给每间房设定用途（休息室 / 办公室 / 活动室 / 储藏室），
// 同种房间挨着会连成大房间，加成更多。房间挖够了，地上的房子就能升级。存在 ams-farm-v1 的 col 字段里。
(()=>{
 const F=window.farm;if(!F)return;
 const st=()=>F.state(),stage=$('stage'),toast=m=>(window.cafe?.toast||console.log)(m);
 const CW=6,CH=14,RW=26,RH=16,GAP=0,PADX=3,SKY=30,TURF=8,TOP=SKY+TURF+2;
 const LW=PADX*2+CW*RW+(CW-1)*GAP,LH=TOP+CH*(RH+GAP)+4,S=4;// V2.56.0：4 倍分辨率配高清素材
 const key=(c,r)=>c+','+r;
 // 美术素材：墙面 cw0–4、房间家具 cr-*、剖面草皮/泥土、梯子、拱门、井架（没加载好就退回代码画的）
 const IM={};['cw0','cw1','cw2','cw3','cw4','cr-rest','cr-office','cr-play','cr-store','cl-turf','cl-dirt','cl-ladder','cl-arch','cl-frame','cr2-rest','cr2-office','cr2-play','cr2-store','cr2-empty','cl2-dirt','cl2-dirt2','cl2-turf','cl2-ladder','cl2-arch','cl2-shaft'].forEach(n=>{IM[n]=null;IM.__names=(IM.__names||[]).concat(n)});   /* V2.59.42：先只记名字，第一次打开地下时才加载 */
 const loadIM=()=>{if(IM.__loaded)return;IM.__loaded=1;for(const n of IM.__names)IM[n]=farmImg(n)};
 /* V2.59.43：打开农场后在后台空闲时预载地下素材，点精灵之家时已经下好；没打开农场就不下载 */
 {const st=document.getElementById('stage'),pre=()=>{if(IM.__loaded)return;(window.requestIdleCallback||((f)=>setTimeout(f,1200)))(loadIM)};
  if(st){if(st.classList.contains('farm-open'))pre();else{const mo=new MutationObserver(()=>{if(st.classList.contains('farm-open')){mo.disconnect();pre()}});mo.observe(st,{attributes:true,attributeFilter:['class']})}}}
 const ok=n=>IM[n]&&IM[n].complete&&IM[n].naturalWidth;let dirtPat=null;
 // 旧存档是 3 列：整体右移 1 列放进 6 列网格里
 {const C=st().col;if(!C.v2){const R={};for(const [k,t] of Object.entries(C.rooms)){const [c,r]=k.split(',').map(Number);R[(c+2)+','+r]=t}C.rooms=R;C.v2=1;F.save()}}
 const rooms=()=>st().col.rooms;
 const digCost=()=>{const n=Object.keys(rooms()).length;return Math.round(8+3*n+.35*n*n)};
 const canDig=(c,r)=>{if(c<0||c>=CW||r<0||r>=Math.min(CH,F.H().depth)||rooms()[key(c,r)])return false;return [[1,0],[-1,0],[0,1],[0,-1]].some(([dc,dr])=>rooms()[key(c+dc,r+dr)])};
 // 墙面材质跟着等级换：泥土树根 → 泥土树根 → 奶白墙木地板 → 砖墙铜管 → 石墙拱窗
 const WALL=[
  {bg:'#7a5030',bg2:'#6a4428',floor:'#5a3820',trim:'#9a6a3a',name:'泥土'},
  {bg:'#8a5a34',bg2:'#7a4e2c',floor:'#5e3a20',trim:'#b07a44',name:'树根'},
  {bg:'#f1e0c0',bg2:'#e6d0a8',floor:'#b07a44',trim:'#c48a4e',name:'奶白墙'},
  {bg:'#c07050',bg2:'#a85e42',floor:'#7a4a2a',trim:'#d0904a',name:'砖墙'},
  {bg:'#c8c0b0',bg2:'#b0a898',floor:'#8a7a68',trim:'#e0c070',name:'石墙'}
 ];
 Object.assign(I18N.zh,{'cl.close':'关闭'});Object.assign(I18N.en,{'cl.close':'Close'});
 // ---------- 面板 ----------
 const o=document.createElement('div');o.className='colony';o.hidden=true;o.setAttribute('role','region');o.setAttribute('aria-label','精灵之家地下');
 o.innerHTML=`<canvas width="${LW*S}" height="${LH*S}"></canvas>
  <div class="cl-head"><b data-name></b><span data-lv></span><i class="cl-sp"></i></div>
  <button class="cl-close" data-x type="button" aria-label="${t('cl.close')}" title="${t('cl.close')}">✕ ${t('cl.close')}</button>
  <div class="cl-info" data-info hidden></div>`;
 stage.append(o);
 const cv=o.querySelector('canvas'),g=cv.getContext('2d');g.imageSmoothingEnabled=false;
 const q=x=>o.querySelector(x);
 let sel=null,openOn=false,timer=null,t0=performance.now();
 const px=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const cellXY=(c,r)=>[PADX+c*(RW+GAP),TOP+r*(RH+GAP)];
 function drawRoomArt(c,r,type,lv,tt){
  const [x,y]=cellXY(c,r),R=rooms(),nb=(dc,dr)=>R[key(c+dc,r+dr)],edge='#3a2414';
  g.drawImage(IM['cw'+lv],x,y,RW,RH);
  const f='cr-'+type;if(ok(f)){const i=IM[f],w=i.naturalWidth/2;g.save();g.beginPath();g.rect(x,y,RW,RH);g.clip();g.drawImage(i,x+RW/2-w/2,y,w,RH);g.restore()}
  if(type==='office'&&Math.floor(tt*1.5)%3===0)px(x+RW/2-3,y+8,'#fff6b080',2,2);
  // 没邻居的一边画墙边，有邻居就打通
  if(!nb(0,-1))px(x,y,edge,RW,1);if(!nb(0,1))px(x,y+RH-1,edge,RW,1);
  if(!nb(-1,0))px(x,y,edge,1,RH);if(!nb(1,0))px(x+RW-1,y,edge,1,RH);
 }
 function ladder2(x,y0,y1){const i=IM['cl2-ladder'],w=i.naturalWidth/2,h=i.naturalHeight/2;g.save();g.beginPath();g.rect(x-1,y0,w+2,y1-y0);g.clip();for(let y=y1-h;y>y0-h;y-=h)g.drawImage(i,x,y,w,h);g.restore()}
 function drawLinks2(){const R=rooms();for(const k of Object.keys(R)){const [c,r]=k.split(',').map(Number),[x,y]=cellXY(c,r);
   if(R[key(c+1,r)]&&ok('cl2-arch')){const i=IM['cl2-arch'],w=i.naturalWidth/2,h=i.naturalHeight/2;g.drawImage(i,x+RW-w/2,y+RH-2-h,w,h)}
   if(R[key(c,r-1)]&&ok('cl2-ladder'))ladder2(x+RW-9,y-6,y+5)}}// 梯子只露在两间房交界处，靠右，不挡家具
 function drawLinks(){const R=rooms();
  for(const [k,t] of Object.entries(R)){const [c,r]=k.split(',').map(Number),[x,y]=cellXY(c,r);
   // 左右相邻但用途不同：中间一道拱门；同种房间直接连成一间
   const rt=R[key(c+1,r)];if(rt&&rt!==t&&ok('cl-arch')){const i=IM['cl-arch'],w=i.naturalWidth/2,h=i.naturalHeight/2;g.drawImage(i,x+RW-w/2,y+RH-1-h,w,h)}
   // 上下相邻：一架梯子从这间的地板通到上面那间
   if(R[key(c,r-1)]&&ok('cl-ladder'))ladder(x+RW-6,y-4,y+RH-2)}
 }
 function ladder(x,y0,y1){const i=IM['cl-ladder'],w=i.naturalWidth/2,h=i.naturalHeight/2;g.save();g.beginPath();g.rect(x-1,y0,w+2,y1-y0);g.clip();for(let y=y1-h;y>y0-h;y-=h)g.drawImage(i,x,y,w,h);g.restore()}
 // V2.46 地下第二版：每间房是一整块带土边的小洞（cr2-*），左右相邻画拱门、上下相邻画梯子
 const V2=()=>ok('cr2-rest')&&ok('cl2-dirt');
 function drawRoom2(c,r,type,tt){const [x,y]=cellXY(c,r),i=IM['cr2-'+type]||IM['cr2-empty'];g.drawImage(i,x,y,RW,RH);if(type==='office'&&Math.floor(tt*1.5)%3===0)px(x+RW*.72,y+6,'#fff6b080',2,2)}
 let dirtPat2=null;
 function drawRoom(c,r,type,lv,tt){if(V2()){drawRoom2(c,r,type,tt);return}
  if(ok('cw'+lv)){drawRoomArt(c,r,type,lv,tt);return}
  const [x,y]=cellXY(c,r),W=WALL[lv],R=rooms(),same=(dc,dr)=>R[key(c+dc,r+dr)];
  px(x,y,W.bg,RW,RH);for(let k=1;k<RW;k+=4)px(x+k,y+1,W.bg2,2,RH-4);
  if(lv>=3)for(let yy=y+2;yy<y+RH-4;yy+=3)for(let xx=x+((yy/3)%2?0:2);xx<x+RW;xx+=4)px(xx,yy,'#00000018',3,1);
  px(x,y+RH-3,W.floor,RW,3);px(x,y+RH-3,W.trim,RW,1);
  // 墙：没有邻居的那一边画墙，有邻居的一边打通成门洞/小路
  const wall='#4a2e18';
  if(!same(0,-1))px(x,y,wall,RW,1);else{px(x,y,wall,RW,1);px(x+RW/2-2,y,W.bg2,4,1)}
  if(!same(-1,0))px(x,y,wall,1,RH);else{px(x,y,wall,1,RH-8);px(x,y+RH-3,W.floor,1,3)}
  if(!same(1,0))px(x+RW-1,y,wall,1,RH);else{px(x+RW-1,y,wall,1,RH-8);px(x+RW-1,y+RH-3,W.floor,1,3)}
  if(same(0,1)){px(x+RW/2-2,y+RH-3,W.bg2,4,3);for(let k=0;k<3;k++)px(x+RW/2-2,y+RH-3+k,W.trim,4,.6)}
  if(same(0,-1))for(let k=0;k<RH-4;k+=3)px(x+RW/2-2,y+1+k,W.trim,4,.8);
  const cx=x+RW/2;
  if(type==='rest'){px(x+2,y+4,'#8a5a30',1,9);px(x+8,y+4,'#8a5a30',1,9);px(x+2,y+6,'#a06a38',7,1);px(x+3,y+5,'#8fb8e0',5,1);px(x+2,y+10,'#a06a38',7,1);px(x+3,y+9,'#e0a0b0',5,1);
   px(x+10,y+9,'#a06a38',6,1);px(x+11,y+8,'#b8d890',4,1);px(x+15,y+4,'#ffe08a',1,2)}
  if(type==='office'){px(x+2,y+9,'#a06a38',6,1);px(x+3,y+10,'#7a4a28',1,3);px(x+7,y+10,'#7a4a28',1,3);px(x+3,y+7,'#fff8e8',2,2);px(x+6,y+6,'#e0b860',2,1);px(x+6,y+7,'#5a5a5a',1,2);
   px(x+10,y+9,'#a06a38',6,1);px(x+11,y+10,'#7a4a28',1,3);px(x+15,y+10,'#7a4a28',1,3);px(x+12,y+3,'#c8a060',3,3);if(Math.floor(tt*2)%2)px(x+6,y+8,'#fff6b0')}
  if(type==='play'){for(let k=0;k<4;k++)px(x+2+k*4,y+2+(k%2),['#e05050','#f0c040','#60b0e0','#80c060'][k],2,1);px(x+3,y+RH-4,'#e08fa8',12,1);
   const bob=Math.abs(Math.sin(tt*3))*3;px(x+12,y+RH-6-bob,'#e05050',2,2);px(x+4,y+4,'#8a5a30',1,6);px(x+8,y+4,'#8a5a30',1,6);px(x+4+Math.round(Math.sin(tt*2)),y+10,'#a06a38',4,1)}
  if(type==='store'){for(const [dx,cc] of [[2,'#c8a070'],[7,'#b89060']]){px(x+dx,y+RH-8,cc,4,5);px(x+dx+1,y+RH-6,'#7a2e1e',1,1)}px(x+12,y+RH-9,'#a06a38',4,6);px(x+12,y+RH-7,'#7a4a28',4,1)}
 }
 function drawTunnel(){}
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
  const v2=V2()&&ok('cl2-turf'),art=v2||ok('cl-turf')&&ok('cl-dirt');
  if(art){if(dirtPat&&dirtPat.v2!==v2)dirtPat=null;if(!dirtPat){dirtPat=g.createPattern(IM[v2?'cl2-dirt':'cl-dirt'],'repeat');dirtPat.setTransform(new DOMMatrix().scale(.5/(IM[v2?'cl2-dirt':'cl-dirt']._k||1)));dirtPat.v2=v2;if(v2){dirtPat2=g.createPattern(IM['cl2-dirt2'],'repeat');dirtPat2.setTransform(new DOMMatrix().scale(.5/(IM['cl2-dirt2']._k||1)))}}}
  else{px(0,SKY,'#8a5c34',LW,TURF);px(0,SKY,grass,LW,3);for(let k=0;k<LW;k+=3)px(k,SKY-1,grass,1,1+(k%2))}
  const hn=F.H().img||('home'+lv);
  // 泥土
  if(art){g.save();g.translate(0,SKY+TURF);g.fillStyle=dirtPat;g.fillRect(0,0,LW,LH);if(v2&&dirtPat2){const yd=TOP+6*RH-(SKY+TURF);g.fillStyle=dirtPat2;g.fillRect(0,yd,LW,LH)}g.restore();// 第 6 层以下换深色泥土
   const i=IM[v2?'cl2-turf':'cl-turf'],w=i.naturalWidth/2,h=i.naturalHeight/2;for(let x=0;x<LW;x+=w-.5)g.drawImage(i,x,SKY+TURF+1-h,w,h);
   if(si===3){px(0,SKY-1,'#f4f8fb',LW,3);for(let k=0;k<LW;k+=5)px(k,SKY+2,'#f4f8fb',3,1)}else if(si===2){g.fillStyle='#d8a04a55';g.fillRect(0,SKY-3,LW,5)}}
  else{for(let y=SKY+TURF;y<LH;y+=2)for(let x=0;x<LW;x+=2){const n=((x*7919+y*104729)>>>0)%97;px(x,y,n<6?'#5a3820':n<50?'#7a4e2c':'#845632',2,2)}
  for(let k=0;k<6;k++){const x=(k*41)%LW,y=SKY+TURF+((k*67)%(LH-SKY-20));px(x,y,'#9a958a',3,2)}}
  // 能挖的范围之外更暗
  g.fillStyle='#00000055';const [,yd]=cellXY(0,depth);if(depth<CH)g.fillRect(0,yd-GAP/2,LW,LH);
  // 从草皮通到第一间房的竖井
  {const [x,y]=cellXY(2,0);if(v2&&ok('cl2-ladder')){const lx=x+RW/2-3;px(lx-1,SKY+TURF-2,'#3a2414',8,y-(SKY+TURF)+3);ladder2(lx,SKY+TURF-2,y+2);if(ok('cl2-shaft')){const i=IM['cl2-shaft'],w=i.naturalWidth/2,h=i.naturalHeight/2;g.drawImage(i,x+RW/2-w/2,SKY+TURF+1-h,w,h)}}else if(art&&ok('cl-ladder')){px(x+RW-7,SKY+2,'#2a1a0e',7,y-SKY);ladder(x+RW-6,SKY+1,y+RH-2)}else{px(x+RW/2-2,SKY+TURF-1,'#4a2e18',4,y-(SKY+TURF)+2);px(x+RW/2-2,SKY+TURF,'#7a5028',1,y-(SKY+TURF)+1)}}
  if(F.ok(hn)){const i=F.IMG[hn],h=Math.min(SKY+2,i.naturalHeight/2*.62),w=h*i.naturalWidth/i.naturalHeight;g.drawImage(i,LW/2-w/2,SKY+1-h,w,h)}
  // 隧道与房间
  for(const k of Object.keys(R)){const [c,r]=k.split(',').map(Number);if(R[key(c+1,r)])drawTunnel(c,r,c+1,r,lv);if(R[key(c,r+1)])drawTunnel(c,r,c,r+1,lv)}
  for(const [k,t] of Object.entries(R)){const [c,r]=k.split(',').map(Number);drawRoom(c,r,t,lv,tt);
   // 同种相邻：连成一间的提示
   const [x0,y0]=cellXY(c,r);if(!ok('cw'+lv))px(x0+1,y0+1,F.ROOMS[t].color,2,2)}
  if(V2())drawLinks2();else if(ok('cw'+lv))drawLinks();
  // 可以挖的格子：虚线框
  for(let r=0;r<depth;r++)for(let c=0;c<CW;c++)if(canDig(c,r)){const [x,y]=cellXY(c,r);g.strokeStyle=sel&&sel.c===c&&sel.r===r?'#fff':'#ffffff55';g.setLineDash([2,2]);g.lineWidth=1;g.strokeRect(x+1.5,y+1.5,RW-3,RH-3);g.setLineDash([]);px(x+RW/2-.5,y+RH/2-3,'#ffffff70',1,6);px(x+RW/2-3,y+RH/2-.5,'#ffffff70',6,1)}
  if(sel&&R[key(sel.c,sel.r)]){const [x,y]=cellXY(sel.c,sel.r);g.strokeStyle='#ffd24a';g.lineWidth=1;g.strokeRect(x-.5,y-.5,RW+1,RH+1)}
  // 小精灵：睡觉的在休息室床上，醒着的在办公室、活动室
  drawSprites(tt,night);
 }
 function drawSprites(tt,night){
  const ants=st().ants,R=rooms(),list=t=>Object.entries(R).filter(([,v])=>v===t).map(([k])=>k.split(',').map(Number));
  const sleepers=ants.filter(a=>a.sleep).length+(night?Math.ceil(ants.length/2):0),beds=list('rest'),offices=list('office'),plays=list('play');
  const spr=(n,x,y,flip,k=4)=>{if(!F.ok(n))return;const i=F.IMG[n],w=i.naturalWidth/k,h=i.naturalHeight/k;g.save();g.translate(x,0);if(flip)g.scale(-1,1);g.drawImage(i,-w/2,y-h,w,h);g.restore()};
  let k=0;
  for(const [c,r] of beds)for(const [dx,dy] of (ok('cw'+st().home.lv)?[[8,6.5],[8,12.5],[14.5,15]]:[[5,6],[5,10],[13,9]])){if(k>=Math.min(sleepers,ants.length))break;const [x,y]=cellXY(c,r);spr('sp-'+ants[k].role+'-z',x+dx,y+dy,false,ok('cw'+st().home.lv)?6:4);if(Math.floor(tt+k)%3===0)px(x+dx+3,y+dy-6,'#fff',2,1);k++}
  const awake=ants.slice(k);let j=0;
  for(const [c,r] of offices){if(j>=awake.length)break;const [x,y]=cellXY(c,r);const a=awake[j++];spr('sp-'+a.role+'-a',x+5,y+9-Math.abs(Math.sin(tt*6+j))*1,false);if(j<awake.length){const b=awake[j++];spr('sp-'+b.role+'-a',x+13,y+9,true)}}
  for(const [c,r] of plays){if(j>=awake.length)break;const [x,y]=cellXY(c,r),a=awake[j++],hop=Math.abs(Math.sin(tt*5+j))*4;spr('sp-'+a.role+(hop>2?'-b':'-a'),x+9+Math.sin(tt+j)*4,y+RH-3-hop,Math.cos(tt+j)<0)}
 }
 // ---------- 信息栏 ----------
 function info(){
  const s=st(),lv=s.home.lv,cur=F.HOME[lv],nx=F.HOME[lv+1],B=F.colBonus(),R=rooms(),nRooms=Object.keys(R).length;
  const canUp=nx&&nRooms>=nx.rooms&&F.beans()>=nx.cost.beans&&(window.cafe?.state()?.coins||0)>=nx.cost.coins&&s.gold>=(nx.cost.gold||0);
  q('[data-name]').textContent=cur.name;q('[data-lv]').innerHTML=`${lv+1} 级 · 🏠${nRooms} · 🐾${s.ants.length}/${F.capacity()}`+(canUp?' · <b class="cl-upflag" data-house>可升级!</b>':'');
  const box=q('[data-info]');if(!sel){box.hidden=true;return}
  let h='<button class="cl-x" data-close>✕</button>';
  if(sel.house){h+=`<p><b>${cur.name}</b> · ${lv+1} 级</p><p>${cur.desc}</p><div class="cl-stats"><span>🛏 采豆 +${Math.round((B.yield-1)*100)}%</span><span>🗂 速度 +${Math.round((B.speed-1)*100)}%</span><span>🎈 金豆 +${(B.gold*100).toFixed(1)}%</span>${B.sunCap?`<span>📦 收价 +${Math.round((B.sell-1)*100)}%</span>`:''}</div>`;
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
 function open(){if(openOn)return;loadIM();openOn=true;o.hidden=false;sel=null;info();requestAnimationFrame(()=>o.classList.add('on'));timer=setInterval(()=>{draw()},90);window.sfx?.open()}
 function close(){openOn=false;o.classList.remove('on');clearInterval(timer);setTimeout(()=>{if(!openOn)o.hidden=true},300)}
 // 农场收起时一起收起
 setInterval(()=>{if(openOn&&!F.isOpen())close()},500);
 // Esc 先收起地下面板，不连带关掉农场
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&openOn){close();e.stopImmediatePropagation()}},true);
 setInterval(()=>{if(openOn)info()},3000);
 window.colony={open,close,toggle:()=>openOn?close():open(),isOpen:()=>openOn};
})();
