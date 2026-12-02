// Another Me Somewhere · 玻璃沙盘蚂蚁农场：温室车厢里的玻璃罩沙盘，打开后屏幕底部升起一条像素风横条。
// 剖面视角：上面是地表（咖啡田、小路、阳光棱镜），下面是地下（隧道、蚁舍、露水井、豆仓）。
// 你负责规划，蚂蚁自动播种、浇水、收豆。阳光是蚂蚁干活的能量。15 分钟换一个季节（一小时一年）。
// 存储键 ams-farm-v1。全部像素画用代码绘制。
(()=>{
 const KEY='ams-farm-v1',T=16,ROWS=3,VIEW=30,SCALE=3,LW=VIEW*T,LH=64,GROUND=26;
 const stage=$('stage');
 // ---------- 数据 ----------
 const SEASONS=[
  {name:'春',full:'春天',grow:1.35,sun:1,water:1,yield:2,gold:.01,sky:['#bfe4f7','#e9f6ff'],grass:'#7cc35a',tip:'作物长得快'},
  {name:'夏',full:'夏天',grow:1,sun:2,water:1.8,yield:2,gold:.01,sky:['#7fc8f2','#d4f0ff'],grass:'#5fae45',tip:'阳光翻倍，更费水'},
  {name:'秋',full:'秋天',grow:1,sun:1,water:1,yield:3,gold:.05,sky:['#f3c98e','#fbe9cf'],grass:'#c9a24a',tip:'丰收，可能收到金豆'},
  {name:'冬',full:'冬天',grow:.22,sun:.4,water:.5,yield:2,gold:.01,sky:['#b9c6d6','#e8eef5'],grass:'#eef3f7',tip:'几乎不长，蚂蚁多在家'}
 ];
 const seasonAt=t=>Math.floor(new Date(t).getMinutes()/15)%4;
 // 咖啡豆品种：grow 成熟分钟、yield 每次收几颗、bonus 供给咖啡车厢时的加价、unlock 解锁花费（豆 / 金豆）
 const VARIETY={
  arabica:{name:'阿拉比卡',grow:5,yield:2,color:'#d63a2e',light:'#f06a5a',bonus:.3,tip:'香气平衡，做拿铁最好'},
  robusta:{name:'罗布斯塔',grow:3,yield:3,color:'#7a2236',light:'#a8445a',bonus:.25,tip:'长得快、味道浓，适合美式'},
  cacao:{name:'可可',grow:7,yield:2,color:'#e0a028',light:'#f6cf5a',bonus:.3,pod:true,unlock:{beans:40},tip:'可可豆荚，供热可可'},
  geisha:{name:'瑰夏',grow:10,yield:2,color:'#f08a2a',light:'#ffd08a',bonus:.6,unlock:{beans:80,gold:1},tip:'稀有花香豆，高级咖啡加价最多'}
 };
 // 咖啡车厢的饮品优先用哪种自家豆（按顺序找有库存的）
 const DRINK_BEAN={latte:['geisha','arabica'],americano:['robusta','arabica'],seasalt:['arabica','geisha'],'maple-latte':['geisha','arabica'],sakura:['arabica'],cocoa:['cacao'],'cloud-cocoa':['cacao']};
 const COST={plot:6,path:1,prism:18,tunnel:2,nest:30,well:20,silo:15};
 const NAMES={plot:'咖啡田',path:'小路',prism:'阳光棱镜',tunnel:'隧道',nest:'蚁舍',well:'露水井',silo:'豆仓',grass:'草地',soil:'土'};
 const SURF=['plot','path','prism'],UNDER=['tunnel','nest','well','silo'];
 const ROLE={plant:'播种蚁',water:'浇水蚁',haul:'搬运蚁'};
 const GROW_MIN=5,DRY_SEC=200,TASK_SUN=1,ANT_SPEED=1.3,NEST_CAP=4,MAX_COLS=30;
 const hatchCost=n=>Math.round(12+6*n*n/3);
 const expandCost=c=>40+(c-14)*15;
 function fresh(){
  const cols=14,g=[];
  for(let r=0;r<ROWS;r++){g.push([]);for(let c=0;c<cols;c++)g[r].push(r===0?'grass':'soil')}
  [1,2,3].forEach(c=>g[0][c]='path');[5,6,7,8,9].forEach(c=>g[0][c]='plot');g[0][11]='prism';[4,10].forEach(c=>g[0][c]='path');
  g[1][2]='tunnel';g[1][3]='well';g[2][2]='nest';g[2][3]='tunnel';g[2][4]='silo';
  return {v:2,cols,g,plots:{},bag:{arabica:10,robusta:0,cacao:0,geisha:0},seeds:['arabica','robusta'],seed:'arabica',gold:0,sun:30,ants:[{role:'plant'},{role:'water'},{role:'haul'}],lastAt:Date.now(),total:0,hatching:null};
 }
 let st;try{st=JSON.parse(localStorage.getItem(KEY))}catch{}
 if(!st||!st.g)st=fresh();
 if(!st.bag){st.bag={arabica:st.beans||0,robusta:0,cacao:0,geisha:0};st.seeds=['arabica','robusta'];st.seed='arabica'}delete st.beans;
 const beans=()=>Object.values(st.bag).reduce((a,b)=>a+b,0);
 // 花豆：先用产量高的便宜豆，瑰夏最后用
 function spend(k){if(beans()<k)return false;for(const v of ['robusta','arabica','cacao','geisha']){const d=Math.min(k,st.bag[v]);st.bag[v]-=d;k-=d;if(!k)break}return true}
 const save=()=>{st.lastAt=Date.now();try{localStorage.setItem(KEY,JSON.stringify({...st,ants:st.ants.map(a=>({role:a.role}))}))}catch{}};
 const plotKey=(c)=>'p'+c;
 const plot=c=>{const p=st.plots[plotKey(c)]||(st.plots[plotKey(c)]={g:0,m:.6,planted:false});p.v=p.v||'arabica';return p};
 const sunCap=()=>40+countType('prism')*30;
 function countType(t){let n=0;for(const row of st.g)for(const v of row)if(v===t)n++;return n}

 // ---------- 寻路：地表都能走（小路快），地下只有挖开的格子能走 ----------
 const walk=(c,r)=>c>=0&&c<st.cols&&r>=0&&r<ROWS&&(r===0||st.g[r][c]!=='soil');
 const cost=(c,r)=>r===0?(st.g[0][c]==='path'?.45:1):1.1;
 function path(from,to){
  const N=st.cols*ROWS,dist=new Array(N).fill(1e9),prev=new Array(N).fill(-1),id=(c,r)=>r*st.cols+c,done=new Array(N).fill(false);
  const s=id(from.c,from.r),e=id(to.c,to.r);dist[s]=0;
  for(;;){let u=-1,b=1e9;for(let i=0;i<N;i++)if(!done[i]&&dist[i]<b){b=dist[i];u=i}if(u<0||u===e)break;done[u]=true;
   const c=u%st.cols,r=Math.floor(u/st.cols);
   for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1]]){const nc=c+dc,nr=r+dr;if(!walk(nc,nr)||!walk(c,r))continue;
    const v=id(nc,nr),w=(cost(c,r)+cost(nc,nr))/2;if(dist[u]+w<dist[v]){dist[v]=dist[u]+w;prev[v]=u}}}
  if(dist[e]>=1e9)return null;const out=[];for(let v=e;v!==-1;v=prev[v])out.unshift({c:v%st.cols,r:Math.floor(v/st.cols)});return out;
 }
 const cellsOf=t=>{const o=[];st.g.forEach((row,r)=>row.forEach((v,c)=>{if(v===t)o.push({c,r})}));return o};
 function nearest(from,list){let best=null,bl=1e9;for(const t of list){const p=path(from,t);if(p&&p.length<bl){bl=p.length;best={t,p}}}return best}

 // ---------- 蚂蚁 ----------
 function home(){const n=cellsOf('nest');return n[0]||{c:0,r:0}}
 function initAnt(a,i){const h=home();Object.assign(a,{c:h.c,r:h.r,x:h.c*T+4+(i%3)*3,step:0,path:null,job:null,carry:null,wait:0,sleep:false,face:1});return a}
 st.ants.forEach(initAnt);
 const claimed=new Set();
 function assign(a){
  const nestCells=cellsOf('nest'),sun=st.sun;
  if(sun<TASK_SUN){a.sleep=true;goTo(a,nestCells,{kind:'rest'});return}
  a.sleep=false;const plots=cellsOf('plot').filter(p=>!claimed.has(p.c));
  let job=null;
  if(a.role==='plant'){const t=plots.filter(p=>!plot(p.c).planted);if(t.length){const n=nearest(a,t);if(n)job={kind:'plant',at:n.t,p:n.p}}}
  if(a.role==='water'){const t=plots.filter(p=>{const q=plot(p.c);return q.planted&&q.g<1&&q.m<.45});if(t.length){const w=nearest(a,cellsOf('well'));if(w)job={kind:'fetch',at:w.t,p:w.p,next:t}}}
  if(a.role==='haul'){const t=plots.filter(p=>plot(p.c).planted&&plot(p.c).g>=1);if(t.length){const n=nearest(a,t);if(n)job={kind:'harvest',at:n.t,p:n.p}}}
  if(job){if(job.kind!=='fetch')claimed.add(job.at.c);a.job=job;a.path=job.p;a.step=0;return}
  // 没事干：在附近溜达，或回窝
  if(Math.random()<.5){const n=nearest(a,nestCells);if(n){a.job={kind:'idle'};a.path=n.p;a.step=0;a.wait=3+Math.random()*4;return}}
  const c=Math.max(0,Math.min(st.cols-1,a.c+Math.round((Math.random()-.5)*6)));const p=path(a,{c,r:0});a.job={kind:'idle'};a.path=p||[{c:a.c,r:a.r}];a.step=0;a.wait=2+Math.random()*3;
 }
 function goTo(a,list,job){const n=nearest(a,list);a.job=job;a.path=n?n.p:[{c:a.c,r:a.r}];a.step=0;a.wait=6}
 function arrive(a){
  const j=a.job;if(!j){return}
  if(j.kind==='plant'){claimed.delete(j.at.c);const q=plot(j.at.c);if(st.g[0][j.at.c]==='plot'&&!q.planted){q.planted=true;q.g=0;q.m=Math.max(q.m,.6);st.sun-=TASK_SUN}a.wait=1.6;a.job=null;return}
  if(j.kind==='fetch'){a.carry='water';const t=j.next.filter(p=>!claimed.has(p.c)&&plot(p.c).m<.45);const n=nearest(a,t);if(n){claimed.add(n.t.c);a.job={kind:'water',at:n.t};a.path=n.p;a.step=0;a.wait=1}else{a.carry=null;a.job=null}return}
  if(j.kind==='water'){claimed.delete(j.at.c);const q=plot(j.at.c);q.m=1;a.carry=null;st.sun-=TASK_SUN;a.wait=1.2;a.job=null;return}
  if(j.kind==='harvest'){claimed.delete(j.at.c);const q=plot(j.at.c);if(q.planted&&q.g>=1){const S=SEASONS[seasonAt(simNow)],V=VARIETY[q.v];a.carry={beans:Math.round(V.yield*(S.yield/2)),v:q.v,gold:Math.random()<S.gold};q.planted=false;q.g=0;st.sun-=TASK_SUN;const n=nearest(a,cellsOf('silo'));if(n){a.job={kind:'store'};a.path=n.p;a.step=0;a.wait=1.2;return}}a.job=null;return}
  if(j.kind==='store'){if(a.carry){st.bag[a.carry.v||'arabica']+=a.carry.beans;st.total+=a.carry.beans;if(a.carry.gold){st.gold++;if(!quiet){window.sfx?.sparkle();toast('秋收 · 收到一颗金色咖啡豆！')}}else if(!quiet&&open)window.sfx?.pop()}a.carry=null;a.wait=1;a.job=null;return}
  a.job=null;
 }
 // ---------- 模拟 ----------
 let simNow=Date.now(),quiet=false;
 function sim(dt){
  const S=SEASONS[seasonAt(simNow)];
  st.sun=Math.min(sunCap(),st.sun+dt*countType('prism')*S.sun/15);
  for(const p of cellsOf('plot')){const q=plot(p.c);if(!q.planted)continue;
   q.m=Math.max(0,q.m-dt/DRY_SEC*S.water);
   if(q.g<1)q.g=Math.min(1,q.g+dt/(VARIETY[q.v].grow*60)*S.grow*(q.m>0?1:.15));}
  for(const a of st.ants){
   if(a.wait>0){a.wait-=dt;continue}
   if(!a.path||a.step>=a.path.length-1){if(a.job&&a.path)arrive(a);if(!a.job&&a.wait<=0)assign(a);if(a.path&&a.step>=a.path.length-1&&a.job&&a.job.kind!=='idle'&&a.job.kind!=='rest')arrive(a);continue}
   const nx=a.path[a.step+1],sp=ANT_SPEED*T*(a.r===0&&st.g[0][a.c]==='path'?2.1:1)*(a.sleep?.8:1);
   const tx=nx.c*T+6;
   if(nx.r!==a.r){a.vy=(a.vy||0)+dt*sp;if(a.vy>=T){a.vy=0;a.r=nx.r;a.c=nx.c;a.step++}a.x+=(tx-a.x)*Math.min(1,dt*6)}
   else{const d=tx-a.x;a.face=Math.sign(d)||a.face;if(Math.abs(d)<=sp*dt){a.x=tx;a.c=nx.c;a.step++}else a.x+=Math.sign(d)*sp*dt}
  }
  // 孵化
  if(st.hatching&&simNow>=st.hatching.at){const a=initAnt({role:st.hatching.role},st.ants.length);st.ants.push(a);if(!quiet){window.sfx?.sparkle();toast('新的'+ROLE[a.role]+'孵出来了')}st.hatching=null;save()}
 }
 // 离开期间按秒快进（最多 8 小时），然后告诉你收了多少
 function catchUp(){
  const gap=Math.min(8*3600e3,Date.now()-(st.lastAt||Date.now()));if(gap<60e3)return;
  const before=beans(),beforeGold=st.gold;quiet=true;simNow=Date.now()-gap;
  for(let t=0;t<gap/1000;t+=1){simNow+=1000;sim(1)}
  quiet=false;simNow=Date.now();claimed.clear();st.ants.forEach(initAnt);save();
  const got=beans()-before;if(got>0)setTimeout(()=>toast('你不在的时候，沙盘里的蚂蚁收了 '+got+' 颗咖啡豆'+(st.gold>beforeGold?'，还有金豆！':'')),12000);
 }
 catchUp();

 // ---------- 画面 ----------
 const wrap=document.createElement('div');wrap.className='farm';wrap.hidden=true;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','玻璃沙盘蚂蚁农场');
 wrap.innerHTML=`<canvas width="${LW}" height="${LH}"></canvas>
  <div class="fm-hud"><span class="fm-chip fm-season" data-season></span><span class="fm-chip" data-sun></span><span class="fm-chip" data-beans></span><span class="fm-chip" data-ants></span></div>
  <div class="fm-tools"><button data-mode="build">规划</button><button data-hatch>孵化蚂蚁</button><button data-expand>扩建</button><button data-close aria-label="收起农场">收起</button></div>
  <div class="fm-palette" hidden></div><div class="fm-pop" hidden></div><div class="fm-tip" aria-live="polite"></div>`;
 stage.append(wrap);
 const cv=wrap.querySelector('canvas'),g=cv.getContext('2d');g.imageSmoothingEnabled=false;
 const q=s=>wrap.querySelector(s);
 const ox=()=>Math.floor((VIEW-st.cols)/2)*T;// 沙盘在横条里居中
 // 预生成土壤噪点
 const noise=[];for(let i=0;i<4096;i++)noise.push(Math.random());
 const px=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)};
 let t0=performance.now(),particles=[],hover=null,tool=null,mode=null;
 function draw(){
  const now=performance.now(),tt=(now-t0)/1000,S=SEASONS[seasonAt(Date.now())],X=ox(),W=st.cols*T;
  // 背景：温室里的木台
  const bg=g.createLinearGradient(0,0,0,LH);bg.addColorStop(0,'#f1e3c4');bg.addColorStop(1,'#d9c296');g.fillStyle=bg;g.fillRect(0,0,LW,LH);
  for(let x=0;x<LW;x+=24)px(x,0,'#e6d4ad',1,LH);
  // 天空
  const sk=g.createLinearGradient(0,0,0,GROUND);sk.addColorStop(0,S.sky[0]);sk.addColorStop(1,S.sky[1]);g.fillStyle=sk;g.fillRect(X,2,W,GROUND-2);
  const m=new Date().getMinutes()%15+new Date().getSeconds()/60,sx=X+6+(W-12)*(m/15),sy=12-Math.sin(m/15*Math.PI)*7;
  if(S.full!=='冬天'||1){g.fillStyle=seasonAt(Date.now())===3?'#f4f1e6':'#ffd24a';g.fillRect(sx-2,sy-2,5,5);px(sx-1,sy-3,g.fillStyle,3,1);px(sx-1,sy+3,g.fillStyle,3,1);px(sx-3,sy-1,g.fillStyle,1,3);px(sx+3,sy-1,g.fillStyle,1,3)}
  // 季节粒子
  const si=seasonAt(Date.now());if(Math.random()<.25&&particles.length<40)particles.push({x:X+Math.random()*W,y:2,vx:(Math.random()-.5)*4,vy:si===3?6:si===2?7:5,c:si===0?'#f6b6c8':si===2?(Math.random()<.5?'#e07a2e':'#c9532a'):si===3?'#ffffff':null});
  particles=particles.filter(p=>p.c&&p.y<GROUND);for(const p of particles){p.y+=p.vy/20;p.x+=p.vx/20+Math.sin(tt*2+p.y)*.1;px(p.x,p.y,p.c)}
  // 地下土层
  for(let r=1;r<ROWS;r++)for(let c=0;c<st.cols;c++){const x0=X+c*T,y0=16+r*T;
   for(let yy=0;yy<T;yy++)for(let xx=0;xx<T;xx+=2){const n=noise[((c*31+r*7)*T+yy*T+xx)&4095];g.fillStyle=n<.08?'#6e4a2c':n<.5?(r===1?'#a0703f':'#8c5f35'):(r===1?'#a8783f':'#94653a');g.fillRect(x0+xx,y0+yy,2,1)}
   const v=st.g[r][c];if(v!=='soil')drawRoom(v,x0,y0,tt);}
  // 地表
  for(let c=0;c<st.cols;c++){const x0=X+c*T,v=st.g[0][c];
   for(let xx=0;xx<T;xx++){px(x0+xx,GROUND,S.grass);px(x0+xx,GROUND+1,noise[(c*T+xx)&4095]<.5?S.grass:'#8a5c34');for(let yy=GROUND+2;yy<32;yy++)px(x0+xx,yy,noise[(c*97+xx*13+yy)&4095]<.4?'#9a6a3a':'#a8783f')}
   if(si===3)for(let xx=0;xx<T;xx+=3)px(x0+xx,GROUND-1,'#fff');
   if(v==='path')for(let k=0;k<4;k++){px(x0+1+k*4,GROUND,'#c9c2b4',3,2);px(x0+1+k*4,GROUND,'#e4ded2',2,1)}
   if(v==='plot')drawPlot(c,x0,tt,si);
   if(v==='prism')drawPrism(x0,tt);
  }
  // 蚂蚁
  for(const a of st.ants){const y=a.r===0?GROUND-2:16+a.r*T+T-4,x=X+a.x;
   const leg=Math.floor(tt*10+a.x)%2&&!a.wait&&a.path&&a.step<a.path.length-1;
   g.save();g.translate(x+2,0);g.scale(a.face<0?-1:1,1);
   px(-2,y,'#3b2418',2,2);px(0,y,'#4a2c1c',1,1);px(1,y-1,'#3b2418',2,2);px(3,y-1,'#2b1a10');
   px(-2,y+2,'#2b1a10');px(leg?1:0,y+2,'#2b1a10');px(2,y+1,'#2b1a10');
   g.restore();
   if(a.carry==='water'){px(x+1,y-3,'#5fb6e8',2,2);px(x+1,y-3,'#c8ecff')}
   else if(a.carry&&a.carry.beans){px(x,y-3,a.carry.gold?'#f2c230':'#7a2e1e',3,2);px(x+1,y-3,a.carry.gold?'#fff2b0':'#a94a2e')}
   else if(a.job&&a.job.kind==='plant')px(x+1,y-2,'#6fbf4a');
   if(a.sleep&&a.r>0&&Math.floor(tt)%2)px(x+4,y-5,'#fff',2,1);
  }
  // 玻璃罩
  g.fillStyle='#ffffff55';g.fillRect(X-2,1,2,LH-1);g.fillRect(X+W,1,2,LH-1);g.fillRect(X-2,1,W+4,1);
  g.fillStyle='#ffffff30';for(let k=0;k<3;k++)g.fillRect(X+8+k*5,4+k,1,10);
  g.fillStyle='#8a5c34';g.fillRect(X-4,LH-2,W+8,2);
  // 规划模式：网格与悬停
  if(mode==='build'){g.strokeStyle='#ffffff55';g.lineWidth=1;for(let c=0;c<=st.cols;c++){g.beginPath();g.moveTo(X+c*T+.5,16);g.lineTo(X+c*T+.5,LH);g.stroke()}
   for(let r=0;r<=ROWS;r++){g.beginPath();g.moveTo(X,16+r*T+.5);g.lineTo(X+W,16+r*T+.5);g.stroke()}
   if(hover){const ok=canPlace(tool,hover.c,hover.r);g.strokeStyle=ok?'#fff':'#ff6b5a';g.strokeRect(X+hover.c*T+.5,16+hover.r*T+.5,T-1,T-1)}}
 }
 function drawRoom(v,x0,y0,tt){
  g.fillStyle='#4a2e1a';g.fillRect(x0+1,y0+2,T-2,T-3);g.fillRect(x0+2,y0+1,T-4,T-1);
  if(v==='nest'){px(x0+2,y0+T-4,'#7caa4a',T-4,2);const n=Math.min(6,st.ants.length);for(let k=0;k<n;k++)px(x0+3+k*2,y0+T-6,'#f3eee2',1,2)}
  if(v==='well'){const lvl=y0+7+Math.sin(tt*2)*.6;g.fillStyle='#4aa3d9';g.fillRect(x0+2,lvl,T-4,y0+T-2-lvl);px(x0+3,lvl,'#bfe8ff',4,1)}
  if(v==='silo'){const h=Math.min(T-4,Math.ceil(beans()/12));for(let k=0;k<h;k++)px(x0+3+(k%2),y0+T-3-k,'#7a2e1e',T-6-(k%2)*2,1);if(st.gold)px(x0+T-5,y0+T-4,'#f2c230',2,2)}
 }
 function drawPlot(c,x0,tt,si){
  for(let xx=1;xx<T-1;xx+=3)px(x0+xx,GROUND+1,'#6b4426',2,1);
  const qq=plot(c);if(!qq.planted)return;
  const s=qq.g>=1?3:qq.g>.6?2:qq.g>.25?1:0,cx=x0+7,sway=Math.round(Math.sin(tt*1.5+c)*.6);
  if(qq.m<.2)px(x0+2,GROUND+2,'#c9a26b',T-4,1);// 干裂
  const leaf=si===2?'#b9a03a':'#4f9a3a',dark='#3a7a2e';
  if(s===0){px(cx,GROUND-2,'#6fbf4a',1,2);px(cx-1,GROUND-3,'#6fbf4a')}
  if(s>=1){const h=s===1?5:9;px(cx,GROUND-h,'#6b4426',1,h);for(let k=2;k<h;k+=2){px(cx-2+sway,GROUND-k-1,leaf,2,1);px(cx+1+sway,GROUND-k-2,dark,2,1)}px(cx-1+sway,GROUND-h-1,leaf,3,1)}
  const V=VARIETY[qq.v];
  if(s===3){if(V.pod){[[-3,-6],[2,-5]].forEach(([dx,dy])=>{px(cx+dx+sway,GROUND+dy,V.color,2,3);px(cx+dx+sway,GROUND+dy,V.light)})}else[[-2,-4],[2,-6],[-2,-7],[1,-3],[2,-8]].forEach(([dx,dy])=>{px(cx+dx+sway,GROUND+dy,V.color,1,1)})}
  if(s===2&&!V.pod)px(cx+1+sway,GROUND-5,'#9fd06a');
  if(qq.v==='geisha'&&s>=1)px(cx-3+sway,GROUND-(s===1?4:8),'#fff');
  if(si===3&&s>=1)px(cx-1+sway,GROUND-(s===1?6:10),'#fff',3,1);
  if(s===3&&Math.floor(tt*2+c)%6===0)px(cx+3,GROUND-11,'#fff6b0');
 }
 function drawPrism(x0,tt){const cx=x0+8;for(let k=0;k<8;k++)px(cx-Math.floor(k/2),GROUND-1-k,'#a8e6f0',1+Math.floor(k/2)*2,1);px(cx,GROUND-8,'#ffffff');
  const glow=(Math.sin(tt*3)+1)/2;if(glow>.6){px(cx-5,GROUND-10,'#fff6b0');px(cx+5,GROUND-9,'#fff6b0')}px(x0+5,GROUND,'#8a8f99',6,1)}
 // ---------- HUD ----------
 function hud(){
  const si=seasonAt(Date.now()),S=SEASONS[si],left=15*60-((new Date().getMinutes()%15)*60+new Date().getSeconds());
  q('[data-season]').innerHTML=`<b>${S.full}</b> ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}<small>${S.tip}</small>`;
  q('[data-sun]').innerHTML=`☀ ${Math.floor(st.sun)}<small>/${sunCap()}</small>`;
  q('[data-beans]').innerHTML=Object.entries(st.bag).filter(([v,n])=>n>0||st.seeds.includes(v)).map(([v,n])=>`<span title="${VARIETY[v].name}"><i class="fm-bean" style="background:${VARIETY[v].color}"></i>${n}</span>`).join(' ')+(st.gold?` <span title="金豆"><i class="fm-bean gold"></i>${st.gold}</span>`:'');
  const busy=st.ants.filter(a=>a.job&&!['idle','rest'].includes(a.job.kind)).length;
  q('[data-ants]').innerHTML=`🐜 ${st.ants.length}<small>${st.sun<1?'没阳光了，在窝里睡觉':busy+' 只在干活'}</small>${st.hatching?`<small>· 孵化中 ${Math.max(0,Math.ceil((st.hatching.at-Date.now())/1000))}s</small>`:''}`;
 }
 // ---------- 规划 ----------
 function canPlace(t,c,r){
  if(!t||c<0||c>=st.cols||r<0||r>=ROWS)return false;const cur=st.g[r][c];
  if(t==='erase')return r===0?cur!=='grass':cur!=='soil';
  if(t==='seed')return r===0&&cur==='plot'&&plot(c).v!==st.seed;
  if(SURF.includes(t))return r===0&&cur!==t;
  if(UNDER.includes(t))return r>0&&cur!==t;return false;
 }
 function place(t,c,r){
  if(!canPlace(t,c,r))return;const cur=st.g[r][c];
  if(t==='erase'){if((cur==='nest'&&countType('nest')<=1)||(cur==='silo'&&countType('silo')<=1)||(cur==='well'&&countType('well')<=1)){toast('至少要留一个'+NAMES[cur]);return}st.g[r][c]=r===0?'grass':'soil';if(cur==='plot')delete st.plots[plotKey(c)];window.sfx?.soil()}
  else if(t==='seed'){const p=plot(c);if(p.v===st.seed)return;p.v=st.seed;p.planted=false;p.g=0;window.sfx?.soil()}
  else{const k=COST[t];if(!spend(k)){toast('咖啡豆不够，需要 '+k+' 颗');return}if(cur==='plot')delete st.plots[plotKey(c)];st.g[r][c]=t;if(t==='plot')plot(c).v=st.seed;window.sfx?.soil()}
  claimed.clear();st.ants.forEach(a=>{if(a.job&&a.job.kind!=='store'){a.job=null;a.path=null;a.carry=a.carry&&a.carry.beans?a.carry:null}const h=home();if(!walk(a.c,a.r)){a.c=h.c;a.r=h.r;a.x=h.c*T+6}});
  save();hud();
 }
 const pal=q('.fm-palette');
 function renderPal(){pal.innerHTML='<div class="fm-seeds"><span>种子</span>'+Object.entries(VARIETY).map(([v,V])=>st.seeds.includes(v)?`<button data-seed="${v}" class="${st.seed===v?'on':''}" title="${V.tip}"><i class="fm-bean" style="background:${V.color}"></i>${V.name}<em>${V.grow}分</em></button>`:`<button data-unlock="${v}" title="${V.tip}">🔒 ${V.name}<em>${V.unlock.beans}豆${V.unlock.gold?'+'+V.unlock.gold+'金豆':''}</em></button>`).join('')+'</div><div class="fm-tlist">'+[...SURF,'seed',...UNDER,'erase'].map(t=>`<button data-tool="${t}" class="${tool===t?'on':''}"><span class="fm-sw fm-sw-${t}"></span>${t==='erase'?'拆除':t==='seed'?'换种子':NAMES[t]}<em>${COST[t]||''}</em></button>`).join('')+'</div><p>先选种子，再点"咖啡田"开新田，或用"换种子"点已有的田。地下只有挖开的格子能走，小路走得快。</p>'}
 renderPal();
 pal.addEventListener('click',e=>{
  const sd=e.target.closest('[data-seed]');if(sd){st.seed=sd.dataset.seed;if(tool!=='plot')tool='seed';renderPal();return}
  const ul=e.target.closest('[data-unlock]');if(ul){const V=VARIETY[ul.dataset.unlock],u=V.unlock;if((u.gold||0)>st.gold){toast('需要 '+u.gold+' 颗金豆（秋天收获时偶尔出现）');return}if(!spend(u.beans)){toast('咖啡豆不够，需要 '+u.beans+' 颗');return}st.gold-=u.gold||0;st.seeds.push(ul.dataset.unlock);st.seed=ul.dataset.unlock;window.sfx?.sparkle();toast('解锁了新品种：'+V.name+' · '+V.tip);save();renderPal();return}
  const b=e.target.closest('[data-tool]');if(!b)return;tool=b.dataset.tool;renderPal()});
 function cell(e){const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*LW/b.width-ox(),y=(e.clientY-b.top)*LH/b.height-16;return {c:Math.floor(x/T),r:Math.floor(y/T)}}
 cv.addEventListener('pointermove',e=>{hover=mode==='build'?cell(e):null;if(mode!=='build'){const h=cell(e);showInfo(h,e)}});
 cv.addEventListener('pointerleave',()=>{hover=null;q('.fm-tip').textContent=''});
 cv.addEventListener('click',e=>{if(mode==='build'&&tool){const h=cell(e);place(tool,h.c,h.r)}});
 function showInfo(h){const tip=q('.fm-tip');if(h.c<0||h.c>=st.cols||h.r<0||h.r>=ROWS){tip.textContent='';return}
  const v=st.g[h.r][h.c];let s=NAMES[v]||'';if(v==='plot'){const p=plot(h.c);s+=' · '+VARIETY[p.v].name+(p.planted?(p.g>=1?' · 熟了，等搬运蚁来收':' · '+Math.round(p.g*100)+'% · 水分 '+Math.round(p.m*100)+'%'):' · 空着，等播种蚁')}
  if(v==='silo')s+=' · '+(Object.entries(st.bag).filter(([,n])=>n).map(([v,n])=>VARIETY[v].name+' '+n).join('，')||'空的');if(v==='nest')s+=' · 住得下 '+countType('nest')*NEST_CAP+' 只';tip.textContent=s}
 // ---------- 孵化、扩建 ----------
 const pop=q('.fm-pop');
 function showHatch(){
  const n=st.ants.length,cap=countType('nest')*NEST_CAP,k=hatchCost(n);
  pop.innerHTML=`<b>孵化一只蚂蚁</b><p>${n} / ${cap} 只（每个蚁舍住 ${NEST_CAP} 只）· 需要 ${k} 颗咖啡豆 · 孵化 30 秒</p>${st.hatching?'<p>已经有一颗卵在孵了</p>':n>=cap?'<p>蚁舍住满了，先在地下建一个新蚁舍</p>':Object.entries(ROLE).map(([r,nm])=>`<button data-role="${r}">${nm}</button>`).join('')}<button data-x>关闭</button>`;pop.hidden=false;
 }
 pop.addEventListener('click',e=>{const r=e.target.closest('[data-role]');if(r){const k=hatchCost(st.ants.length);if(!spend(k)){toast('咖啡豆不够，需要 '+k+' 颗');return}st.hatching={role:r.dataset.role,at:Date.now()+30e3};window.sfx?.pop();save();pop.hidden=true;hud();return}
  if(e.target.closest('[data-x]'))pop.hidden=true;
  if(e.target.closest('[data-doexpand]')){const k=expandCost(st.cols);if(!spend(k)){toast('咖啡豆不够，需要 '+k+' 颗');return}st.g.forEach((row,r)=>row.push(r===0?'grass':'soil',r===0?'grass':'soil'));st.cols+=2;window.sfx?.sparkle();save();pop.hidden=true;hud()}});
 q('[data-hatch]').onclick=showHatch;
 q('[data-expand]').onclick=()=>{pop.innerHTML=st.cols>=MAX_COLS?'<b>沙盘已经最大了</b><button data-x>关闭</button>':`<b>扩建沙盘</b><p>向右加宽 2 格（现在 ${st.cols} 格，最多 ${MAX_COLS}）· 需要 ${expandCost(st.cols)} 颗咖啡豆</p><button data-doexpand>扩建</button><button data-x>关闭</button>`;pop.hidden=false};
 q('[data-mode]').onclick=e=>{mode=mode==='build'?null:'build';pal.hidden=mode!=='build';e.target.classList.toggle('on',mode==='build');if(mode&&!tool)tool='plot';renderPal()};
 // ---------- 打开 / 收起 ----------
 let open=false,drawTimer=null;
 function openFarm(){if(open)return;open=true;wrap.hidden=false;stage.classList.add('farm-open');requestAnimationFrame(()=>wrap.classList.add('on'));hud();
  drawTimer=setInterval(()=>{draw();hud()},66);window.sfx?.open()}
 function closeFarm(){if(!open)return;open=false;wrap.classList.remove('on');stage.classList.remove('farm-open');mode=null;pal.hidden=true;pop.hidden=true;q('[data-mode]').classList.remove('on');clearInterval(drawTimer);setTimeout(()=>{if(!open)wrap.hidden=true},350)}
 q('[data-close]').onclick=closeFarm;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open&&!document.querySelector('.carview:not([hidden])'))closeFarm()});
 // 专注开始时自动收起，不打扰
 let wasFocus=false;
 setInterval(()=>{const pm=window.pomodoro?.state?.(),f=!!(pm&&pm.running&&pm.mode==='focus');if(f&&!wasFocus&&open){closeFarm();toast('开始专注了，农场先收起来，蚂蚁会继续干活')}wasFocus=f},1000);
 // 模拟一直在跑（收起时也一样）
 let last=performance.now();
 setInterval(()=>{const now=performance.now(),dt=Math.min(1,(now-last)/1000);last=now;simNow=Date.now();sim(dt)},100);
 setInterval(save,15000);addEventListener('beforeunload',save);
 function toast(msg){(window.cafe?.toast||console.log)(msg)}

 // ---------- 咖啡车厢联动：自家豆 ----------
 window.farm={open:openFarm,close:closeFarm,isOpen:()=>open,state:()=>st,VARIETY,DRINK_BEAN,beans,
  // 咖啡车厢结账时调用：有对应的自家豆就用掉一颗，返回 {v,name,bonus}
  useBean(order){for(const v of DRINK_BEAN[order]||[])if(st.bag[v]>0){st.bag[v]--;return {v,name:VARIETY[v].name,bonus:VARIETY[v].bonus}}return null},
  beanFor(order){for(const v of DRINK_BEAN[order]||[])if(st.bag[v]>0)return VARIETY[v];return null},
  SEASONS,season:()=>SEASONS[seasonAt(Date.now())],reset(){st=fresh();st.ants.forEach(initAnt);save()}};
})();
