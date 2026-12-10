// Another Me Somewhere · 玻璃沙盘咖啡小精灵农场：温室车厢里的玻璃罩沙盘，打开后屏幕底部升起一条像素风横条（约屏幕 1/5 高）。
// 俯视视角（参考 Rusty's Retirement）：整条都是农场——咖啡田、小路、蚁丘、露水井、豆仓、阳光棱镜。
// 你负责规划，咖啡小精灵自动播种、浇水、收豆。阳光是咖啡小精灵干活的能量。15 分钟换一个季节（一小时一年）。
// 存储键 ams-farm-v1。全部像素画用代码绘制。
(()=>{
 const KEY='ams-farm-v1',T=16,ROWS=6,COLS=45,LW=COLS*T,LH=ROWS*T,HEAD=28; // HEAD：横条上方留给高建筑探出去的空间
 const stage=$('stage');
 // ---------- 数据 ----------
 const SEASONS=[
  {name:'春',full:'春天',grow:1.35,sun:1,water:1,yield:2,gold:.001,grass:['#7cc35a','#6db04e','#8fd06a'],tip:'作物长得快'},
  {name:'夏',full:'夏天',grow:1,sun:2,water:1.8,yield:2,gold:.001,grass:['#5fae45','#4f9a3a','#74c255'],tip:'阳光翻倍，更费水'},
  {name:'秋',full:'秋天',grow:1,sun:1,water:1,yield:3,gold:.006,grass:['#b9a446','#a8923a','#cdb85a'],tip:'丰收，可能收到金豆'},
  {name:'冬',full:'冬天',grow:.22,sun:.4,water:.5,yield:2,gold:.001,grass:['#dfe8ee','#cfdbe4','#f4f8fb'],tip:'几乎不长，咖啡小精灵多在家'}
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
 const COST={'d-flowers':3,'d-bush':4,'d-tree':8,'d-rock':2,plot:6,path:1,prism:18,nest:30,well:20,silo:15,jar:25};
 const NAMES={stump:'小树桩',plot:'咖啡田',path:'小路',prism:'阳光棱镜',nest:'精灵小窝',well:'露水井','d-flowers':'花丛','d-bush':'灌木','d-tree':'小树','d-rock':'石头',silo:'豆仓',jar:'光之瓶',grass:'草地'};
 const TOOLS=['plot','path','prism','jar','well','silo','d-flowers','d-bush','d-tree','d-rock'];
// 咖啡童话装饰：x- 是立在格子上的（可高出格子），f- 是铺在地上的地块
const DECO_CATS=[['flower','魔法花'],['big','大植物'],['prop','小物件'],['floor','地面']];
const DECO={
 'x-cupflower':['拿铁杯花','flower',4],'x-foam':['奶泡蒲公英','flower',4],'x-bell':['星光风铃','flower',5,1],'x-caramel':['焦糖百合','flower',4],'x-cinnamon':['肉桂芦苇','flower',3],'x-sugarlav':['糖霜薰衣草','flower',4],'x-steamfern':['蒸汽蕨','flower',4],'x-moonsun':['月牙向日葵','flower',6,1],
 'x-hedge':['咖啡樱桃树篱','big',6],'x-teapot':['茶壶修剪树','big',12],'x-cherry':['灯笼樱桃丛','big',10,1],'x-willow':['蒸汽柳','big',12],'x-latteshroom':['拿铁蘑菇','big',9,1],'x-arch':['樱桃灯拱门','big',14,1],'x-bookstump':['故事书树桩','big',16,1],'x-swing':['花秋千','big',12,1],'x-arch2':['蔷薇小门','big',12],'x-wisteria':['紫藤花架','big',16],
 'x-mailbox':['咖啡豆邮筒','prop',5],'x-sugarrock':['方糖石堆','prop',3],'x-plaza0':['圆形石广场','prop',10],'x-plaza1':['方形石广场','prop',10],'x-plaza2':['六角石广场','prop',10],'x-plaza3':['小石台','prop',8],'x-curb':['石头路缘','prop',3],'x-lamp':['灯柱','prop',6,1],'x-sign2':['小吊牌','prop',5],'x-rope':['绳栏','prop',3],'x-bunting':['彩旗栏','prop',5],'x-logfence':['木栅栏','prop',3],'x-picket':['白栅栏','prop',4],'x-stonewall':['矮石墙','prop',4],'x-rail':['木栏杆','prop',3],'x-planter0':['长花箱','flower',6],'x-planter1':['花箱','flower',4],'x-planter2':['小花盆箱','flower',3],'x-kettle':['铜壶灯笼','prop',8,1],'x-sign':['悬浮豆路标','prop',7,1],'x-spoonmill':['茶匙风车','prop',10],'x-grinder':['磨豆水车','prop',12],'x-stools':['蘑菇小茶座','prop',8],'x-firefly':['萤火虫糖罐','prop',8,1],
 'f-grounds':['咖啡渣小径','floor',1],'f-pebble':['奶油卵石路','floor',2],'f-moss':['发光苔藓','floor',2],'f-cupcarpet':['小杯花草地','floor',2],'f-mosaic':['咖啡豆马赛克','floor',3],'f-stardust':['星尘草地','floor',2],'f-stone':['踏脚石小径','floor',2]};
const CUP_BEANS=2;   /* V2.59.54：一杯咖啡用 2 颗自家豆 */
const DECO_COIN=8,coinCost=k=>DECO[k]?DECO[k][2]*DECO_COIN:['d-flowers','d-bush','d-tree','d-rock'].includes(k)?COST[k]*DECO_COIN:0;   /* V2.59.54：装饰改用金币买，价格 = 原豆价 × 8 */
const FLOOR_FAST=['f-grounds','f-pebble','f-mosaic','f-stone'];
Object.entries(DECO).forEach(([k,d])=>{COST[k]=d[2];NAMES[k]=d[0]});
 // 光之瓶：玩家主动接光存进瓶里，有光时作物长得快 60%，并按田数慢慢消耗
 const LIGHT_PER_JAR=60,LIGHT_BOOST=1.6,LIGHT_DRAIN=1/30; // 每块在长的田每 30 秒耗 1 点光
 const lightCap=()=>countType('jar')*LIGHT_PER_JAR;
 /* V2.59.69 每个光之瓶各存各的光（st.jl，键 'c,r'，每瓶上限 LIGHT_PER_JAR）；st.light 仍是总和，给作物加速、慢慢耗掉。
    syncJars：拆掉的瓶子去掉；总光被作物用掉时各瓶按比例变少；老存档的总光平均分给各瓶 */
 function syncJars(){st.jl=st.jl||{};const ks=cellsOf('jar').map(p=>p.c+','+p.r);for(const k of Object.keys(st.jl))if(!ks.includes(k))delete st.jl[k];ks.forEach(k=>{if(st.jl[k]==null)st.jl[k]=0});
  let sum=ks.reduce((a,k)=>a+st.jl[k],0);const L=Math.min(st.light||0,ks.length*LIGHT_PER_JAR);
  if(sum>L+1e-6&&sum>0)ks.forEach(k=>st.jl[k]*=L/sum);else if(L>sum+1e-6){let extra=L-sum;for(const k of ks){const d=Math.min(extra,LIGHT_PER_JAR-st.jl[k]);st.jl[k]+=d;extra-=d}}
  st.light=ks.reduce((a,k)=>a+st.jl[k],0)}
 const ROLE={plant:'播种精灵',water:'浇水精灵',haul:'搬运精灵'};
 const DRY_SEC=200,TASK_SUN=1,ANT_SPEED=1.25,NEST_CAP=4;
 // 主建筑（精灵之家）：占 3×3 格，4 个等级
 // 精灵之家：5 级（小树桩→树桩大屋→蘑菇小屋→咖啡烘焙坊→咖啡庄园）。w×h 是占地；rooms 是升到这一级前地下要挖出的房间数；depth 是地下能挖几层
 const HOME=[
  {name:'小树桩',w:1,h:1,cap:3,depth:2,img:'nest',desc:'起步的小窝，能住 3 只小精灵'},
  {name:'树桩大屋',w:2,h:2,cap:5,depth:4,rooms:4,cost:{beans:80,coins:120},desc:'基础住 5 只；地下能挖到第 4 层'},
  {name:'蘑菇小屋',w:2,h:2,cap:7,depth:6,rooms:9,speed:1.1,cost:{beans:400,coins:600,gold:1},desc:'基础住 7 只；干活快 10%；地下能挖到第 6 层'},
  {name:'咖啡烘焙坊',w:3,h:2,cap:9,depth:9,rooms:16,speed:1.1,roast:true,cost:{beans:1500,coins:2000,gold:5},desc:'基础住 9 只；自动烘焙：自家豆供给咖啡加价 ×1.5、站台收价 ×1.3；地下能挖到第 9 层'},
  {name:'咖啡庄园',w:3,h:2,cap:12,depth:14,rooms:26,speed:1.2,roast:true,autosell:true,cost:{beans:5000,coins:6000,gold:15},desc:'基础住 12 只；干活快 20%；每个整点自动卖掉每种多出 30 颗的豆；地下能挖到第 14 层'}
 ];
 const H=()=>HOME[st.home?.lv||0];
 const homeW=()=>H().w,homeH=()=>H().h;
 const homeCells=()=>{const h=st.home;if(!h)return[];const o=[];for(let r=h.r;r<h.r+homeH();r++)for(let c=h.c;c<h.c+homeW();c++)o.push({c,r});return o};
 // 按当前等级重新标出主建筑占的格子；被占到的建筑按造价退还咖啡豆
 function markHome(){if(!st.home)return 0;let back=0;for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(st.g[r][c]==='home')st.g[r][c]='grass';
  for(const {c,r} of homeCells()){const v=st.g[r][c];if(COST[v])back+=COST[v];delete st.plots[c+','+r];st.g[r][c]='home'}if(back)st.bag.arabica=(st.bag.arabica||0)+back;return back}
 const homeDoor=()=>st.home?{c:st.home.c+Math.min(1,homeW()-1),r:st.home.r+homeH()-1}:null;
 const nests=()=>{const d=homeDoor();return d?[d]:[]};
 // ---------- 地下房间（精灵之家内部）的加成 ----------
 const ROOMS={
  rest:{name:'休息室',color:'#8fb8e0',desc:'多住 1 只；每间让小精灵一次收的豆多 4%'},
  office:{name:'办公室',color:'#e0b860',desc:'每间让小精灵走得快 3%'},
  play:{name:'活动室',color:'#e08fa8',desc:'每间让收到金豆的机会 +0.2%，阳光消耗少一点'},
  store:{name:'储藏室',color:'#a8c070',unlock:2,desc:'每间让站台收豆价 +2.5%，阳光上限 +10'}
 };
 function colBonus(){const R=st.col?.rooms||{},n={rest:0,office:0,play:0,store:0};
  for(const [k,t] of Object.entries(R)){if(!t||!n.hasOwnProperty(t))continue;const [c,r]=k.split(',').map(Number);let v=1;for(const [dc,dr] of [[1,0],[0,1],[-1,0],[0,-1]])if(R[(c+dc)+','+(r+dr)]===t)v+=.25;n[t]+=v}
  return {n,cap:Math.round(n.rest),yield:1+.04*n.rest,speed:1+.03*n.office,gold:.002*n.play,sunSave:Math.min(.4,.025*n.play),sell:1+.025*n.store,sunCap:Math.round(n.store*10)}}
 const capacity=()=>H().cap+colBonus().cap;
 const hatchCost=n=>Math.round(15+3*n*n);
 const expandCost=w=>40+(w-17)*12;
 function fresh(old){
  const g=[];for(let r=0;r<ROWS;r++)g.push(new Array(COLS).fill('grass'));
  const lo=14,hi=31;
  for(let c=lo;c<hi;c++)g[3][c]='path';for(let r=1;r<6;r++)g[r][18]='path';
  for(let c=20;c<26;c++){g[1][c]='plot';g[2][c]='plot'}
  g[1][14]='home';g[2][15]='path';g[2][16]='path';g[4][16]='well';g[4][20]='silo';g[1][28]='prism';g[2][17]='path';
  return {v:4,light:0,home:{c:14,r:1,lv:0,h2:1,l5:1},col:{v2:1,rooms:{'2,0':'rest'}},lo,hi,g,plots:{},bag:old?.bag||{arabica:10,robusta:0,cacao:0,geisha:0},seeds:old?.seeds||['arabica','robusta'],seed:old?.seed||'arabica',gold:old?.gold||0,sun:30,ants:(old?.ants||[{role:'plant'},{role:'water'},{role:'haul'}]).map(a=>({role:a.role})),lastAt:Date.now(),total:old?.total||0,hatching:null};
 }
 /* V2.59.69 新玩家：一开始整片都是森林（own 模式：哪些格子开垦了存在 st.own，'c,r' 为键），没有树桩、没有小精灵；
    咖啡精灵的引导一步步带玩家清出 2×2 空地、建树桩、水井、咖啡田（js 里 farmGuide）。老存档照旧按左右列（lo/hi）算 */
 function freshForest(){const g=[];for(let r=0;r<ROWS;r++)g.push(new Array(COLS).fill('grass'));
  return {v:4,light:0,own:{},home:null,col:{v2:1,rooms:{'2,0':'rest'}},lo:0,hi:COLS,g,plots:{},bag:{arabica:12,robusta:0,cacao:0,geisha:0},seeds:['arabica','robusta'],seed:'arabica',gold:0,sun:30,ants:[],total:0,tut:0}}
 let st;try{st=JSON.parse(localStorage.getItem(KEY))}catch{}
 if(!st)st=freshForest();
 if(st&&st.light==null)st.light=0;
 // 旧存档补上主建筑：放在最左边 3×3，原来占着的东西退还豆子
 // 主建筑从 3×3 改成 3×2：把最下面一行还给草地并铺一段路
 if(st&&st.home&&!st.home.h2){const {c,r}=st.home;for(let k=c;k<c+3;k++)if(st.g[r+2]?.[k]==='home')st.g[r+2][k]=k>c?'path':'grass';st.home.h2=1}
 if(st&&st.v===4&&!st.home){const c0=st.lo;let back=0;for(let r=0;r<2;r++)for(let c=c0;c<c0+3;c++){const v=st.g[r][c];if(COST[v])back+=COST[v];delete st.plots[c+','+r];st.g[r][c]='home'}st.home={c:c0,r:0,lv:0,h2:1};if(st.bag)st.bag.arabica=(st.bag.arabica||0)+back}
 if(!st||st.v!==4){if(st&&!st.bag)st.bag={arabica:st.beans||10,robusta:0,cacao:0,geisha:0};st=fresh(st)}
 // 改成 5 级：旧存档等级 +1；旧的精灵小窝合并进精灵之家，按造价退豆
 if(st.home&&!st.home.l5){st.home.lv=Math.min(4,st.home.lv+1);st.home.l5=1}
 if(!st.col)st.col={v2:1,rooms:{'2,0':'rest'}};
 {let back=0;for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(st.g[r][c]==='nest'){st.g[r][c]='grass';back+=30}if(back)st.bag.arabica=(st.bag.arabica||0)+back}
 markHome();
 const beans=()=>Object.values(st.bag).reduce((a,b)=>a+b,0);
 // 花豆：先用便宜的豆，瑰夏最后用
 function spend(k){if(beans()<k)return false;for(const v of ['robusta','arabica','cacao','geisha']){const d=Math.min(k,st.bag[v]);st.bag[v]-=d;k-=d;if(!k)break}return true}
 const save=()=>{st.lastAt=Date.now();try{localStorage.setItem(KEY,JSON.stringify({...st,ants:st.ants.map(a=>({role:a.role}))}))}catch{}};
 const pk=(c,r)=>c+','+r;
 const plot=(c,r)=>{const k=pk(c,r),p=st.plots[k]||(st.plots[k]={g:0,m:.6,planted:false,v:st.seed});p.v=p.v||'arabica';return p};
 const inside=(c,r)=>st.own?!!st.own[c+','+r]:c>=st.lo&&c<st.hi&&r>=0&&r<ROWS;
 /* 野地离开垦区多远（决定树有多密）：own 模式按离最近开垦格的格数算，结果按开垦格数缓存 */
 let wdSig='',wdMap=new Map();
 function wdist(c,r){if(!st.own)return c<st.lo?st.lo-c:c-st.hi+1;const ks=Object.keys(st.own);const sig=ks.length+'|'+ks.join(';').length;if(sig!==wdSig){wdSig=sig;wdMap=new Map()}const k=c+','+r;let d=wdMap.get(k);if(d==null){d=99;for(const q of ks){const [a,b]=q.split(',').map(Number);d=Math.min(d,Math.max(Math.abs(a-c),Math.abs(b-r)))}wdMap.set(k,d)}return d}
 function cellsOf(t){const o=[];for(let r=0;r<ROWS;r++)for(let c=st.lo;c<st.hi;c++)if(st.g[r][c]===t)o.push({c,r});return o}
 const countType=t=>cellsOf(t).length;
 const sunCap=()=>40+countType('prism')*30+colBonus().sunCap;

 // ---------- 寻路：田里所有格子都能走，小路快一倍，穿过田地慢一点 ----------
 const cost=(c,r)=>{const v=st.g[r][c];if(FLOOR_FAST.includes(v)||v.startsWith('x-plaza'))return .45;if(v.startsWith('f-'))return 1;if(v.startsWith('x-'))return DECO[v][1]==='flower'?2:4;if(v==='d-tree'||v==='d-rock')return 4;if(v==='d-bush')return 2.5;if(v==='home'){const d=homeDoor();return d&&d.c===c&&d.r===r?1:6}return v==='path'?.45:v==='plot'?1.25:1};
 // 寻路结果按"地图样子 + 起点"缓存：地图没变时同一个起点不用重算（离线快进时省很多时间）
 let pathSig='',pathMemo=new Map();
 function dijkstra(from){
  const sig=st.lo+'|'+st.hi+'|'+(st.home?.lv||0)+'|'+st.g.map(r=>r.join(',')).join(';');
  if(sig!==pathSig){pathSig=sig;pathMemo=new Map()}
  const mk=from.c+','+from.r;let m=pathMemo.get(mk);if(!m){m=dijkstra0(from);pathMemo.set(mk,m)}return m;
 }
 function dijkstra0(from){
  const N=COLS*ROWS,dist=new Float32Array(N).fill(1e9),prev=new Int16Array(N).fill(-1),done=new Uint8Array(N),id=(c,r)=>r*COLS+c;
  dist[id(from.c,from.r)]=0;
  for(;;){let u=-1,b=1e9;for(let i=0;i<N;i++)if(!done[i]&&dist[i]<b){b=dist[i];u=i}if(u<0)break;done[u]=1;
   const c=u%COLS,r=(u/COLS)|0;
   for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1]]){const nc=c+dc,nr=r+dr;if(!inside(nc,nr))continue;const v=id(nc,nr),w=(cost(c,r)+cost(nc,nr))/2;if(dist[u]+w<dist[v]){dist[v]=dist[u]+w;prev[v]=u}}}
  return {dist,route(t){const out=[];for(let v=id(t.c,t.r);v!==-1;v=prev[v])out.unshift({c:v%COLS,r:(v/COLS)|0});return out}};
 }
 function nearest(from,list){if(!list.length)return null;const d=dijkstra(from);let best=null,bl=1e9;for(const t of list){const x=d.dist[t.r*COLS+t.c];if(x<bl){bl=x;best=t}}return best&&bl<1e9?{t:best,p:d.route(best)}:null}

 // ---------- 咖啡小精灵 ----------
 const home=()=>nests()[0]||{c:st.lo,r:0};
 function initAnt(a,i){const h=home();Object.assign(a,{c:h.c,r:h.r,x:h.c*T+8+((i%3)-1)*3,y:h.r*T+10,step:0,path:null,job:null,carry:null,wait:Math.random()*2,sleep:false,dir:0});return a}
 st.ants.forEach(initAnt);
 const claimed=new Set();
 function assign(a){
  if(st.sun<TASK_SUN){a.sleep=true;const n=nearest(a,nests());a.job={kind:'rest'};a.path=n?n.p:null;a.step=0;a.wait=8;return}
  a.sleep=false;const plots=cellsOf('plot').filter(p=>!claimed.has(pk(p.c,p.r)));let job=null;
  if(a.role==='plant'){const n=nearest(a,plots.filter(p=>!plot(p.c,p.r).planted));if(n)job={kind:'plant',at:n.t,p:n.p}}
  if(a.role==='water'){const t=plots.filter(p=>{const q=plot(p.c,p.r);return q.planted&&q.g<1&&q.m<.45});if(t.length){const w=nearest(a,cellsOf('well'));if(w)job={kind:'fetch',at:w.t,p:w.p,next:t}}}
  if(a.role==='haul'){const n=nearest(a,plots.filter(p=>plot(p.c,p.r).planted&&plot(p.c,p.r).g>=1&&!plot(p.c,p.r).giant));if(n)job={kind:'harvest',at:n.t,p:n.p}}
  if(job){if(job.kind!=='fetch')claimed.add(pk(job.at.c,job.at.r));a.job=job;a.path=job.p;a.step=0;return}
  // 没事干：冬天回窝取暖，其他季节在附近溜达
  if(seasonAt(simNow)===3){const n=nearest(a,nests());a.job={kind:'rest'};a.path=n?n.p:null;a.step=0;a.wait=10+Math.random()*10;a.sleep=true;return}
  const c=Math.max(st.lo,Math.min(st.hi-1,a.c+Math.round((Math.random()-.5)*5))),r=Math.floor(Math.random()*ROWS);
  a.job={kind:'idle'};a.path=dijkstra(a).route({c,r});a.step=0;a.wait=2+Math.random()*4;
 }
 function arrive(a){
  const j=a.job;a.job=null;if(!j)return;
  if(j.kind==='plant'){claimed.delete(pk(j.at.c,j.at.r));const q=plot(j.at.c,j.at.r);if(st.g[j.at.r][j.at.c]==='plot'&&!q.planted){q.planted=true;q.g=0;q.m=Math.max(q.m,.6);st.sun-=TASK_SUN*(1-colBonus().sunSave)}a.wait=1.6;return}
  if(j.kind==='fetch'){a.carry='water';const n=nearest(a,j.next.filter(p=>!claimed.has(pk(p.c,p.r))&&plot(p.c,p.r).m<.45));if(n){claimed.add(pk(n.t.c,n.t.r));a.job={kind:'water',at:n.t};a.path=n.p;a.step=0;a.wait=1}else a.carry=null;return}
  if(j.kind==='water'){claimed.delete(pk(j.at.c,j.at.r));plot(j.at.c,j.at.r).m=1;a.carry=null;st.sun-=TASK_SUN*(1-colBonus().sunSave);a.wait=1.2;return}
  if(j.kind==='harvest'){claimed.delete(pk(j.at.c,j.at.r));const q=plot(j.at.c,j.at.r);if(q.planted&&q.g>=1){const S=SEASONS[seasonAt(simNow)],V=VARIETY[q.v];const B=colBonus();a.carry={beans:Math.max(1,Math.round(V.yield*(S.yield/2)*B.yield)),v:q.v,gold:Math.random()<S.gold+B.gold};q.planted=false;q.g=0;st.sun-=TASK_SUN*(1-colBonus().sunSave);const n=nearest(a,cellsOf('silo'));if(n){a.job={kind:'store'};a.path=n.p;a.step=0;a.wait=1.2}}return}
  if(j.kind==='store'){if(a.carry){st.bag[a.carry.v||'arabica']+=a.carry.beans;st.total+=a.carry.beans;if(a.carry.gold){st.gold++;if(!quiet){window.sfx?.sparkle();toast('秋收 · 收到一颗金色咖啡豆！')}}else if(!quiet&&open)window.sfx?.pop()}a.carry=null;a.wait=1;return}
 }
 // ---------- 模拟 ----------
 let simNow=Date.now(),quiet=false;
 // 天气：每个春天有一半机会下一阵小雨（2–4 分钟），按 15 分钟季节编号决定，所有人看到的一样
 function rainNow(t=simNow){const d=new Date(t),q=Math.floor(t/9e5);if(seasonAt(t)!==0)return false;const h=(q*2654435761>>>0)%100;if(h>=50)return false;const start=3+h%6,len=2+h%3,m=d.getMinutes()%15;return m>=start&&m<start+len}
 const nightNow=()=>{const h=new Date().getHours();return h>=19||h<6};
 function sim(dt){
  if(rainNow())for(const p of cellsOf('plot')){const q=plot(p.c,p.r);q.m=Math.min(1,q.m+dt/20)}
  const S=SEASONS[seasonAt(simNow)],BS=colBonus().speed;
  st.sun=Math.min(sunCap(),st.sun+dt*countType('prism')*S.sun/15);
  for(const p of cellsOf('plot')){const q=plot(p.c,p.r);if(!q.planted)continue;
   q.m=Math.max(0,q.m-dt/DRY_SEC*S.water);
   if(q.g<1){const boost=(st.light||0)>0?LIGHT_BOOST:1;q.g=Math.min(1,q.g+dt/(VARIETY[q.v].grow*60)*S.grow*boost*(q.m>0?1:.15));if(boost>1)st.light=Math.max(0,st.light-dt*LIGHT_DRAIN);
    if(q.g>=1&&!q.giant){const same=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dc,dr])=>{const cc=p.c+dc,rr=p.r+dr;return inside(cc,rr)&&st.g[rr][cc]==='plot'&&plot(cc,rr).v===q.v&&plot(cc,rr).planted}).length;if(same>=2&&Math.random()<.04){q.giant=8;if(!quiet&&open){window.sfx?.sparkle();toast('长出了一棵巨型'+VARIETY[q.v].name+'咖啡树！点它 8 下收获')}}}}}
  for(const a of st.ants){
   if(a.wait>0){a.wait-=dt;continue}
   if(!a.path||a.step>=a.path.length-1){if(a.job)arrive(a);else assign(a);continue}
   const nx=a.path[a.step+1],sp=ANT_SPEED*(H().speed||1)*BS*T*(st.g[a.r]?.[a.c]==='path'?2.1:1);
   const tx=nx.c*T+8,ty=nx.r*T+10,dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);
   if(d<=sp*dt){a.x=tx;a.y=ty;a.c=nx.c;a.r=nx.r;a.step++}else{a.x+=dx/d*sp*dt;a.y+=dy/d*sp*dt;a.dir=Math.abs(dx)>=Math.abs(dy)?(dx>0?0:2):(dy>0?1:3)}
  }
  if(st.hatching&&simNow>=st.hatching.at){const a=initAnt({role:st.hatching.role},st.ants.length);st.ants.push(a);if(!quiet){window.sfx?.sparkle();toast('新的'+ROLE[a.role]+'醒来了，加入了农场')}st.hatching=null;save()}
 }
 // 离开期间按秒快进（最多 8 小时），然后告诉你收了多少
 function catchUp(){
  const gap=Math.min(8*3600e3,Date.now()-(st.lastAt||Date.now()));if(gap<60e3)return;
  const before=beans(),beforeGold=st.gold;quiet=true;simNow=Date.now()-gap;
  for(let t=0;t<gap/1000;t+=1){simNow+=1000;sim(1)}
  quiet=false;simNow=Date.now();claimed.clear();st.ants.forEach(initAnt);save();
  const got=beans()-before;if(got>0)setTimeout(()=>toast('你不在的时候，沙盘里的咖啡小精灵收了 '+got+' 颗咖啡豆'+(st.gold>beforeGold?'，还有金豆！':'')),12000);
 }
 catchUp();

 // ---------- 画面 ----------
 const wrap=document.createElement('div');wrap.className='farm';wrap.hidden=true;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','玻璃沙盘咖啡小精灵农场');
 wrap.innerHTML=`<canvas width="${LW*2}" height="${(LH+HEAD)*2}"></canvas><div class="fm-hit"></div>
  <div class="fm-hud"><span class="fm-chip fm-season" data-season></span><span class="fm-chip" data-sun></span><span class="fm-chip" data-beans></span><span class="fm-chip" data-ants></span></div>
  <div class="fm-tools"><button data-mode="build">规划</button><button data-hatch>唤醒小精灵</button><button data-expand>扩建</button><button data-close aria-label="收起农场">收起</button></div>
  <div class="fm-palette" hidden></div><div class="fm-pop" hidden></div><div class="fm-tip" aria-live="polite"></div>`;
 stage.append(wrap);
 const cv=wrap.querySelector('canvas');let g=cv.getContext('2d');g.imageSmoothingEnabled=false;// g 用 let：两侧延伸画布（V2.54.0）临时借用同一套画图函数
 const q=s=>wrap.querySelector(s);
 // 像素素材（assets/farm，按 2 倍分辨率画：32 像素 = 一格）
 const IMG={};[...Object.keys(DECO),'home1','home2','home3','home4','soil','grass1','grass2','grass3','grass4','path','plot','wild','fence','nest','well','silo','prism','tree','bush','rock','flowers','jar0','jar1','jar2','jar-inside',...['sp','su','au','wi'].flatMap(z=>['tree-'+z,'bush-'+z,'g-'+z+'0','g-'+z+'1','gn-'+z,...[0,1,2,3,4].map(k=>'gp-'+z+k)]),...Array.from({length:12},(_,k)=>'tr'+k),...Array.from({length:13},(_,k)=>'ss'+k),...['sp','su','au','wi'].flatMap(z=>['pond0-'+z,'pond1-'+z]),...['d','w'].flatMap(t=>Array.from({length:9},(_,k)=>'soil-'+t+k)),...['arabica','robusta','cacao','geisha'].map(v=>v+'-h'),'edge','edge-au',...Array.from({length:35},(_,k)=>'snow'+k),'dock','lily0','lily1','lily2','lotus0','lotus1','reed0','reed1','ripple',...Array.from({length:23},(_,k)=>'bu'+k),...['rk','st','lg'].flatMap(p=>Array.from({length:7},(_,k)=>p+k)),...[['gw',16],['gl',12],['gt',10],['gx',10]].flatMap(([p,n])=>Array.from({length:n},(_,k)=>[p+k,p+k+'-au']).flat()).filter(n=>!/^g[lx].*-au$/.test(n)),...['arabica','robusta','cacao','geisha'].flatMap(v=>[0,1,2,3,4,5].map(k=>v+'-s'+k).concat([v+'-w0',v+'-w1'])),...['arabica','robusta','cacao','geisha'].flatMap(v=>[0,1,2,3].map(k=>v+'-'+k)),...['plant','water','haul'].flatMap(r=>['a','b','z'].map(f=>'sp-'+r+'-'+f))].concat(FARM_SNOW).forEach(n=>{IMG[n]=farmImg(n)});// V2.56.0：高清图走 farmImg（js/farm-hires.js）
 const ok=n=>IMG[n]&&IMG[n].complete&&IMG[n].naturalWidth;
 const SZ=['sp','su','au','wi'];
 // 以格子底边中点为锚点画一张图（逻辑坐标，图片按 2 倍分辨率）
 const spr=(n,cx,by,flip=false,k=1)=>{const i=IMG[n],w=i.naturalWidth/2*k,h=i.naturalHeight/2*k;if(flip){g.save();g.translate(cx,0);g.scale(-1,1);g.drawImage(i,-w/2,by-h,w,h);g.restore()}else g.drawImage(i,cx-w/2,by-h,w,h)};
 const noise=[];for(let i=0;i<8192;i++)noise.push(Math.random());
 const N=(a,b,c=0)=>noise[((a*73856093)^(b*19349663)^(c*83492791))&8191];
 const px=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)};
 let t0=performance.now(),particles=[],hover=null,tool=null,mode=null,dtab='flower';
 // 草地点缀（V2.41，tools/slice_grass2.py 切图）：gw 小草三叶草 16、gl 花 12、gt 花瓣落叶 10、gx 石头蘑菇树桩木头 10；gw/gt 带 -au 秋天版
 const G_PETAL=[0,1,2,3,4],G_LEAF=[5,6],G_BIGFLOWER=[9,10,11],G_SMALLX=[1,6,9],G_MUSH=[5,6],G_WILDX=[0,2,3,4,5,7,8];
 const pick=(c,r,k,list)=>list[(N(c,r,k)*list.length)|0];
 // 野地树木（tools/slice_trees.py）：tr0-4 绿色圆树（0/4 浅绿、1 中绿、2 深绿、3 薄荷）、tr5-7 秋色、tr8-11 松树
 const TREES={sp:[0,4,3,0,4,8,10,0,4,6],su:[1,2,1,3,8,9,11,1,2,5],au:[5,6,7,5,6,7,5,6,7,1,8],wi:[8,9,10,11]};// 春夏混少量橘黄树，秋天以橘黄树为主
 const treeKey=(c,r,si)=>ok('tr0')?'tr'+pick(c,r,13,TREES[SZ[si]]):null;
 // 灌木（tools/slice_props.py）bu0-22：0-4 小到大绿/开花，5 深绿 6 红果 7 灰绿 8 黄绿 9 橙，10-13 大号同色，14-17 树篱，18-22 灌木丛
 const BUSHES={sp:[0,1,2,4,7,11,15,19,21],su:[2,3,5,6,10,14,18,22,7],au:[8,9,12,13,16,17,20,9,13],wi:[5,10,14,22,3]};
 const bushKey=(c,r,si)=>ok('bu0')?'bu'+pick(c,r,14,BUSHES[SZ[si]]):null;
 // 野地小物：rk0-6 石头（小→大，3/6 带苔藓）、st0-6 树桩、lg0-6 木头（4 带蘑菇）
 const propKey=(c,r,si)=>{if(!ok('rk0'))return null;const n=N(c,r,15),i=(N(c,r,16)*7)|0;return n<.45?'rk'+i:n<.75?'st'+i:si===3&&i===4?'lg0':'lg'+i};
 const isProp=k=>/^(rk|st|lg|bu|tr)/.test(k)||k==='rock';
 function snowCap(k,cx,by,sc=1){if(!/^(tr|bu|rk|st|lg)/.test(k))return;const h=IMG[k].naturalHeight/2*sc,w=IMG[k].naturalWidth/2*sc;g.fillStyle='#f4f8fbe6';if(!k.startsWith('tr')){g.fillRect(cx-w*.3,by-h+.5,w*.6,1.5);return}
  const top=by-h;g.fillRect(cx-w*.08,top+h*.05,w*.16,2);g.fillStyle='#f4f8fbcc';g.fillRect(cx-w*.22,top+h*.36,w*.3,1.5);g.fillRect(cx+w*.02,top+h*.56,w*.24,1.5)}
 function weed(c,r,si,rate){if(!ok('gw0')||N(c,r,4)>=(si===3?rate*.3:rate))return null;const n=N(c,r,8),au=si===2;let k;
  if(si===3)k=ok('rk0')?'rk'+pick(c,r,10,[0,1,0]):'gx'+pick(c,r,10,[1,9,9]);// 冬天：只露出小石子
  else if(au)k=n<.5?'gw'+pick(c,r,10,[...Array(16).keys()])+'-au':n<.75?'gt'+pick(c,r,10,G_LEAF)+'-au':'gx'+pick(c,r,10,G_MUSH);
  else if(n<.5)k='gw'+pick(c,r,10,[...Array(16).keys()]);
  else if(n<.85){const i=pick(c,r,10,[...Array(12).keys()]);
   if(G_BIGFLOWER.includes(i)&&inside(c,r)&&[[c-1,r],[c+1,r],[c,r-1],[c,r+1]].some(([a,b])=>{const v=st.g[b]?.[a];return v&&v!=='grass'}))return null;// 大花丛不挤着建筑和小路
   k='gl'+i}
  else k=si===0?'gt'+pick(c,r,10,G_PETAL):ok('rk0')?pick(c,r,10,['rk0','rk1','gx6']):'gx'+pick(c,r,10,G_SMALLX);
  return ok(k)?k:null}
 // 深浅草坪：程序按平滑噪声画浅/深两档色块，像素台阶边；每季缓存一张离屏图（1 逻辑像素=1 美术像素）
 const TONES={sp:['#9dad39','#688133'],su:['#789c2b','#4f7429'],au:['#ea9338','#c1672d'],wi:['#7a9648','#5d7b42']},toneCache={};// 浅/深两档已往中间色靠一半，只做轻微起伏；秋天取自橘黄树、冬天草取自松树（tools/recolor_seasons.py），冬天这一层改画雪
 const hh=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)};
 const vn=(x,y)=>{const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);
  const a=hh(ix,iy),b=hh(ix+1,iy),c=hh(ix,iy+1),d=hh(ix+1,iy+1);return a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy};
 function toneLayer(si){const z=SZ[si];if(toneCache[z])return toneCache[z];
  const cv2=document.createElement('canvas');cv2.width=LW;cv2.height=LH;const x2=cv2.getContext('2d'),id=x2.createImageData(LW,LH),hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const [Lc,Dc]=TONES[z].map(hex);
  if(z==='wi'&&ok('snow0')&&ok('snow34')){// 冬天（V2.45）：用户的雪堆精灵图随机撒在草地上——大雪堆、中雪堆、小雪块、零星雪点（tools/slice_snow.py）
   x2.imageSmoothingEnabled=false;const put2=(k,cx,cy)=>{const i=IMG['snow'+k],w=i.naturalWidth/2,h=i.naturalHeight/2;x2.drawImage(i,Math.round(cx-w/2),Math.round(cy-h/2),w,h)};
   for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const n=N(c,r,90),cx=c*T+8+(N(c,r,91)-.5)*10,cy=r*T+8+(N(c,r,92)-.5)*8;
    if(n<.05)put2((N(c,r,93)*6)|0,cx,cy);else if(n<.13)put2(6+((N(c,r,93)*10)|0),cx,cy);else if(n<.30)put2(16+((N(c,r,93)*19)|0),cx,cy)}
   return toneCache[z]=cv2}
  if(z==='wi'){// 冬天（图未加载时的兜底）：程序画一滩一滩的雪
   const snow=new Uint8Array(LW*LH);for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){const f=.7*vn(x/34+5.3,y/19+1.9)+.3*vn(x/10+2.2,y/7+8.1),sm=vn(x/4.5+11,y/3.5+3);snow[y*LW+x]=f>.56||(f>.4&&sm>.78)?1:0}
   const S1=[240,245,248],S2=[221,232,240],SH=[188,206,220];
   for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){if(!snow[y*LW+x])continue;const below=y+1<LH&&!snow[(y+1)*LW+x],col=below?SH:vn(x/6+1,y/5+2)>.6?S2:S1,o=(y*LW+x)*4;id.data[o]=col[0];id.data[o+1]=col[1];id.data[o+2]=col[2];id.data[o+3]=255}
   x2.putImageData(id,0,0);if(IMG.snow0&&!IMG.snow0.complete)return cv2;return toneCache[z]=cv2}
  for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){const f=.75*vn(x/44+3.1,y/24+7.7)+.25*vn(x/13+1.3,y/8+4.2),col=f>.66?Lc:f<.31?Dc:null;if(!col)continue;const o=(y*LW+x)*4;id.data[o]=col[0];id.data[o+1]=col[1];id.data[o+2]=col[2];id.data[o+3]=255}
  x2.putImageData(id,0,0);return toneCache[z]=cv2}
 function grassTile(c,r,S,locked){const x0=c*T,y0=r*T;
  {const z=SZ[seasonAt(Date.now())];if(ok('gn-'+z)){g.drawImage(IMG['gn-'+z],x0,y0,T,T);return}}// V2.40：新草地纯色铺底，斑纹和小花另外撒
  if(ok('grass1')){const n=N(c,r,11),z=SZ[seasonAt(Date.now())],sk='g-'+z+(n<.7?'0':'1'),k=ok(sk)?sk:locked?'wild':n<.55?'grass2':n<.75?'grass1':n<.9?'grass3':'grass4';g.drawImage(IMG[k],x0,y0,T,T);if(locked){g.fillStyle=ok('g-sp0')?'#1d2a1840':'#1d2a1818';g.fillRect(x0,y0,T,T)}return}
  px(x0,y0,S.grass[0],T,T);
  for(let k=0;k<22;k++){const n=N(c,r,k),gx=x0+((N(c,r,k+40)*T)|0),gy=y0+((N(c,r,k+80)*T)|0);px(gx,gy,n<.5?S.grass[1]:S.grass[2])}
  for(let k=0;k<3;k++){if(N(c,r,k+120)<.55){const tx=x0+1+((N(c,r,k+130)*12)|0),ty=y0+3+((N(c,r,k+140)*11)|0);px(tx,ty,S.grass[1]);px(tx+1,ty-1,S.grass[1]);px(tx+1,ty-2,S.grass[2]);px(tx+2,ty,S.grass[1])}}
  if(!locked&&N(c,r,4)<.14){const fx=x0+2+((N(c,r,5)*11)|0),fy=y0+3+((N(c,r,6)*10)|0),fc=['#fff4f0','#ffd24a','#f6a6c0','#b9a6f0'][(N(c,r,7)*4)|0];px(fx-1,fy,fc);px(fx+1,fy,fc);px(fx,fy-1,fc);px(fx,fy+1,fc);px(fx,fy,'#ffe27a')}
  if(locked&&ok('tree'))return;
  if(locked){const d=N(c,r,9);
   if(d<.16){// 小树
    g.fillStyle='#00000030';g.fillRect(x0+3,y0+12,11,3);px(x0+7,y0+9,'#6b4426',2,5);
    const L=S.grass[1],H=S.grass[2];px(x0+3,y0+3,L,10,7);px(x0+4,y0+2,L,8,9);px(x0+5,y0+1,L,6,1);px(x0+5,y0+3,H,3,2);px(x0+3,y0+8,'#00000022',10,2);
    if(seasonAt(Date.now())===0)px(x0+9,y0+4,'#f6b6c8');if(seasonAt(Date.now())===3)px(x0+4,y0+2,'#fff',8,2)}
   else if(d<.26){px(x0+4,y0+9,'#9a958a',6,4);px(x0+5,y0+8,'#b3ada2',4,2);px(x0+5,y0+8,'#d6d0c4',2,1);g.fillStyle='#00000025';g.fillRect(x0+4,y0+13,7,1)}
   else if(d<.4){px(x0+3,y0+8,S.grass[1],8,5);px(x0+4,y0+7,S.grass[1],6,1);px(x0+5,y0+8,S.grass[2],2,1)}
   g.fillStyle='#1d2a1838';g.fillRect(x0,y0,T,T)}
 }
 // 沙土路（V2.42）：程序按小路格子画一整层——沙色路面＋小石子，路边一圈波浪草边和浅阴影，内外角都是圆的；路或季节变了才重画
 const SAND={base:[232,192,118],dark:[214,170,98],light:[243,214,156],rim:[190,146,82],peb:[203,184,150],pebHi:[236,226,204]};
 let pathCache=null,pathKey='';
 function pathLayer(si){const P=(cc,rr)=>rr>=0&&rr<ROWS&&cc>=0&&cc<COLS&&st.g[rr][cc]==='path'&&inside(cc,rr);
  let key=si+':';for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(P(c,r))key+=c+','+r+';';
  if(key===pathKey)return pathCache;pathKey=key;
  const cv2=pathCache||document.createElement('canvas');cv2.width=LW;cv2.height=LH;const x2=cv2.getContext('2d'),id=x2.createImageData(LW,LH),D=id.data;
  const fr=TONES[SZ[si]][1].match(/\w\w/g).map(h=>parseInt(h,16)),R=5;
  const put=(x,y,c)=>{const o=(y*LW+x)*4;D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255};
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(!P(c,r))continue;
   const u=P(c,r-1),dn=P(c,r+1),l=P(c-1,r),rt=P(c+1,r),ul=P(c-1,r-1),ur=P(c+1,r-1),dl=P(c-1,r+1),dr=P(c+1,r+1);
   for(let y=0;y<T;y++)for(let x=0;x<T;x++){const X=c*T+x,Y=r*T+y;let d=99;
    if(!u)d=Math.min(d,y);if(!dn)d=Math.min(d,T-1-y);if(!l)d=Math.min(d,x);if(!rt)d=Math.min(d,T-1-x);
    const cr=(ax,ay,outer)=>{const dx=Math.abs(x-ax),dy=Math.abs(y-ay);if(dx<R&&dy<R){const q=Math.hypot(R-dx,R-dy);d=Math.min(d,outer?R-q:q-R+.0)}};
    if(!u&&!l)cr(0,0,1);if(!u&&!rt)cr(T-1,0,1);if(!dn&&!l)cr(0,T-1,1);if(!dn&&!rt)cr(T-1,T-1,1);
    if(u&&l&&!ul)d=Math.min(d,Math.hypot(x,y)-1);if(u&&rt&&!ur)d=Math.min(d,Math.hypot(T-1-x,y)-1);if(dn&&l&&!dl)d=Math.min(d,Math.hypot(x,T-1-y)-1);if(dn&&rt&&!dr)d=Math.min(d,Math.hypot(T-1-x,T-1-y)-1);
    const w=1.2+1.6*vn(X/3.2+9,Y/3.2+2);
    if(d<w-.9)continue;// 草地本身露出来
    if(d<w){put(X,Y,fr);continue}// 草边描一道深色
    if(d<w+1){put(X,Y,SAND.rim);continue}// 路沿浅阴影
    const n=vn(X/5+4,Y/4+1);put(X,Y,n>.68?SAND.light:n<.3?SAND.dark:SAND.base)}
   for(let k=0;k<3;k++){if(N(c,r,30+k)>.55)continue;const px2=c*T+4+((N(c,r,33+k)*8)|0),py2=r*T+4+((N(c,r,36+k)*8)|0);const o=(py2*LW+px2)*4;if(!D[o+3])continue;put(px2,py2,SAND.peb);put(px2+1,py2,SAND.peb);put(px2,py2-1<0?py2:py2-1,SAND.pebHi)}}
  x2.putImageData(id,0,0);return pathCache=cv2}
 // 踏脚石小径：每格 2-3 块石头，位置按格子固定随机，越过格子边也没关系
 // 野地池塘（V2.42.1，纯装饰，tools/slice_pond.py）：左右野地够宽各放一个，池塘范围里不长树和石头
 function ponds(){const out=[];for(const [a,b] of [[0,st.lo],[st.hi,COLS]]){const w=b-a;if(w<3)continue;const big=w>=6,cw=big?4:2,c0=a+Math.floor((w-cw)/2)+(N(a,b,61)<.5||w-cw<2?0:1),r0=2+(N(a,b,62)<.5?0:1);out.push({k:big?'pond0':'pond1',c0,r0,cw,ch:2})}return out}
 const inPond=(c,r)=>ponds().some(p=>c>=p.c0-(p.k==='pond0'?0:0)&&c<p.c0+p.cw&&r>=p.r0-1&&r<p.r0+p.ch);
 function drawPonds(si,tt){const z=SZ[si];for(const p of ponds()){const k=p.k+'-'+z;if(!ok(k))continue;const i=IMG[k],w=i.naturalWidth/2,h=i.naturalHeight/2,cx=p.c0*T+p.cw*T/2,cy=p.r0*T+T*.5;
   g.drawImage(i,Math.round(cx-w/2),Math.round(cy-h/2),w,h);
   const big=p.k==='pond0',spots=big?[[-12,-2],[9,3],[-2,5],[14,-5]]:[[-6,-6],[7,4]];
   if(si!==3)spots.forEach(([dx,dy],j)=>{const n=N(p.c0,p.r0,70+j),lk=si<2&&n<.35?'lotus'+(j%2):'lily'+(j%3);if(!ok(lk))return;const li=IMG[lk],bob=Math.sin(tt*1.2+j*2)*.4;g.drawImage(li,Math.round(cx+dx-li.naturalWidth/4),Math.round(cy+dy-li.naturalHeight/4+bob),li.naturalWidth/2,li.naturalHeight/2)});
   if(si!==3&&ok('ripple')){const ph=(tt/3.2+N(p.c0,p.r0,75))%1,j=Math.floor(tt/3.2+N(p.c0,p.r0,75)),s2=spots[j%spots.length],ri=IMG.ripple,sc=.5+ph;g.globalAlpha=.75*(1-ph);g.drawImage(ri,cx+s2[0]*.6-ri.naturalWidth/4*sc,cy+s2[1]*.6-ri.naturalHeight/4*sc,ri.naturalWidth/2*sc,ri.naturalHeight/2*sc);g.globalAlpha=1}
   if(big&&ok('dock')){const di=IMG.dock,dw=di.naturalWidth/2,dh=di.naturalHeight/2;g.drawImage(di,Math.round(cx-w/2+6),Math.round(cy+h/2-dh-1),dw,dh)}
   if(si!==3)[['reed0',-w/2+4,h/2-2],['reed1',w/2-5,h/2-4]].forEach(([rk,dx,dy],j)=>{if(!big&&j)return;if(ok(rk)){const ri=IMG[rk];g.drawImage(ri,Math.round(cx+dx-ri.naturalWidth/4),Math.round(cy+dy-ri.naturalHeight/2),ri.naturalWidth/2,ri.naturalHeight/2)}})}}
 const treeP=dist=>Math.min(.82,.08+.16*(dist-1));// 野地长树的概率：紧挨围栏 8%，往外每格 +16%，最外侧约八成
 const FLAT=v=>v.startsWith('x-plaza')||v==='x-curb';// 平铺在地上的石头装饰：在地面层画，小精灵从上面走过
 function stoneTile(c,r){const n=2+(N(c,r,41)<.4?1:0),sl=[[2,4],[3,5,7],[5,7,9,10]];for(let k=0;k<n;k++){const pool=sl[Math.min(k,2)],i=IMG['ss'+pool[(N(c,r,42+k)*pool.length)|0]],w=i.naturalWidth/2,h=i.naturalHeight/2,cx=c*T+(k===0?5:k===1?11:7)+(N(c,r,45+k)*3|0),cy=r*T+(k===0?5:k===1?10:13)+(N(c,r,48+k)*2|0);g.drawImage(i,Math.round(cx-w/2),Math.round(cy-h/2),w,h)}}
 function pathTile(c,r){if(ok('gn-sp'))return;const x0=c*T,y0=r*T,P=(cc,rr)=>st.g[rr]?.[cc]==='path'&&inside(cc,rr);
  const u=P(c,r-1),d=P(c,r+1),l=P(c-1,r),rt=P(c+1,r),a=u?0:2,b=d?T:T-2,lx=l?0:2,rx=rt?T:T-2;
  if(ok('path')){g.drawImage(IMG.path,(lx/T)*IMG.path.naturalWidth,(a/T)*IMG.path.naturalHeight,(rx-lx)/T*IMG.path.naturalWidth,(b-a)/T*IMG.path.naturalHeight,x0+lx,y0+a,rx-lx,b-a);const e='#b49a6a';if(!u)px(x0+lx,y0+a,e,rx-lx,.5);if(!d)px(x0+lx,y0+b-.5,'#a3895a',rx-lx,.5);if(!l)px(x0+lx,y0+a,e,.5,b-a);if(!rt)px(x0+rx-.5,y0+a,'#a3895a',.5,b-a);return}
  px(x0+lx,y0+a,'#d9c79e',rx-lx,b-a);
  for(let k=0;k<7;k++){const sx=x0+lx+1+((N(c,r,10+k)*(rx-lx-3))|0),sy=y0+a+1+((N(c,r,20+k)*(b-a-3))|0);px(sx,sy,'#c2ad82',2,2);px(sx,sy,'#ece1c6')}
  const e='#b49a6a';if(!u)px(x0+lx,y0+a,e,rx-lx,1);if(!d)px(x0+lx,y0+b-1,'#a3895a',rx-lx,1);if(!l)px(x0+lx,y0+a,e,1,b-a);if(!rt)px(x0+rx-1,y0+a,'#a3895a',1,b-a);
 }
 function plotTile(c,r,si){const x0=c*T,y0=r*T,F=(cc,rr)=>st.g[rr]?.[cc]==='plot'&&inside(cc,rr);
  // V2.44 干湿耕地 9 宫格：每格拆成 4 个小角，按上下左右有没有田挑边/角/中间，任意形状的田都拼得上；浇过水的种植田换湿土
  if(ok('soil-d4')){const p=plot(c,r),set=p.planted&&p.m>.5?'soil-w':'soil-d';
   for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const ev=dy?!F(c,r+1):!F(c,r-1),eh=dx?!F(c+1,r):!F(c-1,r),i=IMG[set+((ev?(dy?2:0):1)*3+(eh?(dx?2:0):1))];g.drawImage(i,dx*16,dy*16,16,16,x0+dx*8,y0+dy*8,8,8)}
   if(si===3){g.fillStyle='#ffffffaa';for(let k=0;k<5;k++)g.fillRect(x0+2+((N(c,r,30+k)*11)|0),y0+2+((N(c,r,40+k)*11)|0),2,1)}return}
  if(ok('soil')){g.drawImage(IMG.soil,x0,y0,T,T);const p=plot(c,r);if(p.planted&&p.m<.2){g.fillStyle='#f0d8a050';g.fillRect(x0,y0,T,T)}if(p.planted&&p.m>.8){g.fillStyle='#5a301418';g.fillRect(x0,y0,T,T)}
   // 只在整片田的外圈画一道浅木边，田块之间不再有深色格线
   const W='#c48a4e',Wd='#8a5a30';if(!F(c,r-1)){px(x0,y0,W,T,1);px(x0,y0+1,'#e0b07a',T,.5)}if(!F(c,r+1)){px(x0,y0+T-1.5,W,T,1);px(x0,y0+T-.5,Wd,T,.5)}if(!F(c-1,r))px(x0,y0,W,1,T);if(!F(c+1,r)){px(x0+T-1,y0,W,.5,T);px(x0+T-.5,y0,Wd,.5,T)}if(si===3){g.fillStyle='#ffffffaa';for(let k=0;k<6;k++)g.fillRect(x0+2+((N(c,r,30+k)*11)|0),y0+2+((N(c,r,40+k)*11)|0),2,1)}return}
  px(x0,y0,'#6e4224',T,T);
  for(let k=0;k<4;k++){px(x0+1,y0+2+k*4,'#5a341c',T-2,1);px(x0+1,y0+3+k*4,'#8e5a32',T-2,1);px(x0+1,y0+4+k*4,'#7e4c2a',T-2,1)}
  const p=plot(c,r);if(p.planted&&p.m<.2)for(let k=0;k<4;k++)px(x0+2+((N(c,r,50+k)*11)|0),y0+2+k*3,'#c9a26b',3,1);
  if(p.planted&&p.m>.8){g.fillStyle='#2a14081f';g.fillRect(x0,y0,T,T)}
  const W='#a8763e',Wd='#7a5028';
  if(!F(c,r-1))px(x0,y0,W,T,1);if(!F(c,r+1)){px(x0,y0+T-2,W,T,1);px(x0,y0+T-1,Wd,T,1)}if(!F(c-1,r))px(x0,y0,W,1,T);if(!F(c+1,r))px(x0+T-1,y0,Wd,1,T);
  if(si===3)for(let k=0;k<7;k++)px(x0+1+((N(c,r,30+k)*13)|0),y0+1+((N(c,r,40+k)*13)|0),'#fff',2,1);
 }
 function plant(c,r,tt,si){const p=plot(c,r);if(!p.planted)return;const x0=c*T,y0=r*T,cx=x0+8,base=y0+12,V=VARIETY[p.v];
  if(p.giant){const n=ok(p.v+'-s5')?p.v+'-s5':p.v+'-3';if(ok(n)){const i=IMG[n],w=i.naturalWidth,h=i.naturalHeight;g.fillStyle='#00000035';g.beginPath();g.ellipse(cx,y0+T-1,10,3,0,0,7);g.fill();g.drawImage(i,cx-w/2,y0+T-h+1,w,h);px(cx-1,y0+T-h-2,'#fff6b0',2,2);g.fillStyle='#2b1a10cc';g.fillRect(cx-4,y0+T-h-9,9,6);g.fillStyle='#fff';g.font='5px monospace';g.fillText(String(p.giant),cx-1.5,y0+T-h-4.5)}return}
  {const k6=p.g>=1?5:p.g>.75?4:p.g>.5?3:p.g>.3?2:p.g>.12?1:0,V2=ok(p.v+'-h'),win=!V2&&si===3&&k6>=2&&k6<=4,n6=win?p.v+'-w'+(k6===2?0:1):p.v+'-s'+k6;
   if(ok(n6)&&V2){const kz=[1,1,.9,.8,.76,.72][k6];/* V2.59.14：成熟的咖啡树太大、挤成一排，按生长阶段缩小 */spr(n6,cx,y0+T-1,false,kz);if(si===3&&k6>=2){g.fillStyle='#f4f8fbdd';g.fillRect(cx-IMG[n6].naturalWidth/8*kz,y0+T-IMG[n6].naturalHeight/2*kz,IMG[n6].naturalWidth/4*kz,1.5)}if(k6===5&&Math.floor(tt*2+c+r)%7===0)px(cx+6,y0-2,'#fff6b0');return}
   if(ok(n6)){spr(n6,cx,y0+T-1,false,[1,1,1.15,1.3,1.3,1.3][k6]);if(si===3&&k6===5){g.fillStyle='#ffffffcc';g.fillRect(cx-5,y0+T-IMG[n6].naturalHeight/2,10,1)}if(k6===5&&Math.floor(tt*2+c+r)%7===0)px(cx+6,y0-2,'#fff6b0');return}}
  {const st2=p.g>=1?3:p.g>.6?2:p.g>.25?1:0,n=p.v+'-'+st2;if(ok(n)){spr(n,cx,y0+T-1);if(si===3&&st2>=2){g.fillStyle='#ffffffcc';g.fillRect(cx-4,y0+T-IMG[n].naturalHeight/2,8,1)}if(st2===3&&Math.floor(tt*2+c+r)%7===0)px(cx+5,y0+1,'#fff6b0');return}}
  const s=p.g>=1?3:p.g>.6?2:p.g>.25?1:0,sway=Math.round(Math.sin(tt*1.4+c+r)*.6),leaf=si===2?'#a8a03a':'#4f9a3a',lite=si===2?'#c9bb52':'#74c255',dark='#2f6e2a';
  if(s>=1){g.fillStyle='#00000026';g.fillRect(cx-4,base+1,9,2)}
  if(s===0){px(cx,base-2,lite,1,2);px(cx-1,base-3,lite);px(cx+1,base-3,lite);return}
  const h=s===1?6:10,w=s===1?3:5;
  px(cx,base-h+2,'#6b4426',1,h-2);
  for(let k=0;k<h;k+=2){const ww=Math.max(1,(w-Math.abs(k-h/2)/2)|0);px(cx-ww+sway,base-k-2,leaf,ww,2);px(cx+1+sway,base-k-2,dark,ww,2);px(cx-ww+sway,base-k-2,lite)}
  px(cx-1+sway,base-h-1,lite,3,1);
  if(s===3){if(V.pod){[[-4,-6],[3,-5]].forEach(([dx,dy])=>{px(cx+dx+sway,base+dy,V.color,2,4);px(cx+dx+sway,base+dy,V.light)})}
   else[[-3,-4],[2,-6],[-3,-8],[1,-3],[3,-9],[-1,-7]].forEach(([dx,dy])=>{px(cx+dx+sway,base+dy,V.color);if(dy<-6)px(cx+dx+sway,base+dy-1,V.light)})}
  if(p.v==='geisha'&&s>=2)px(cx-3+sway,base-h,'#fff');
  if(si===3)px(cx-2+sway,base-h-1,'#fff',5,1);
  if(s===3&&Math.floor(tt*2+c+r)%7===0)px(cx+4,base-h-2,'#fff6b0');
 }
 function drawJar(x0,y0,tt,si){
  const cx=x0+8,by=y0+T,f=Math.min(1,(st.jl?.[(x0/T)+','+(y0/T)]||0)/LIGHT_PER_JAR);   /* V2.59.69 每个瓶子显示自己的光 */
  {const n=f>=.95?'jar2':f>.05?'jar1':'jar0';if(ok(n)){g.fillStyle='#00000030';g.beginPath();g.ellipse(cx,by-1.5,7,2,0,0,7);g.fill();if(f>=.95){g.fillStyle=`rgba(255,214,110,${(.18+.1*Math.sin(tt*3)).toFixed(2)})`;g.beginPath();g.ellipse(cx,by-11,11,13,0,0,7);g.fill()}spr(n,cx,by);for(let k=0;k<2;k++){const yy=by-6-((tt*5+k*7)%14);if(f>.05)px(cx-3+k*5,yy,'#fff6c0')}if(si===3){g.fillStyle='#ffffffdd';g.fillRect(cx-3,by-IMG[n].naturalHeight/2,6,1)}return}}
  g.fillStyle='#00000030';g.beginPath();g.ellipse(cx,by-1.5,6.5,2,0,0,7);g.fill();
  // 瓶身
  g.fillStyle='#3a5a66';g.fillRect(cx-6,by-17,12,15);g.fillRect(cx-5,by-18,10,17);
  g.fillStyle='#d8f0f4';g.fillRect(cx-5,by-17,10,14);g.fillRect(cx-4,by-18,8,16);
  // 光
  const h=Math.round(13*f);if(h>0){g.fillStyle='#ffd24a';g.fillRect(cx-4,by-3-h,8,h);g.fillStyle='#fff2a8';g.fillRect(cx-4,by-3-h,8,1);g.fillRect(cx-3,by-3-h+2,1,Math.max(0,h-3))}
  for(let k=0;k<3;k++){const yy=by-5-((tt*6+k*5)%13);if(yy<by-3-h)px(cx-3+k*3,yy,'#fff6c0')}
  // 瓶颈和软木塞
  g.fillStyle='#3a5a66';g.fillRect(cx-3,by-21,6,4);g.fillStyle='#d8f0f4';g.fillRect(cx-2,by-20,4,3);
  g.fillStyle='#8a5c34';g.fillRect(cx-3,by-23,6,3);g.fillStyle='#b07a44';g.fillRect(cx-2,by-23,4,1);
  // 高光
  g.fillStyle='#ffffffb0';g.fillRect(cx-4,by-16,1,8);g.fillRect(cx-3,by-17,1,2);
  if(si===3){g.fillStyle='#ffffffdd';g.fillRect(cx-3,by-23,6,1)}
  if(f>=1&&Math.floor(tt*2)%2){px(cx+6,by-20,'#fff6b0');px(cx-7,by-14,'#fff6b0')}
 }
 const HOME_W=[18,32,38,47,58];let upAt=0;
 function drawHome(tt,si){
  const h=st.home,n=H().img||('home'+h.lv);if(!ok(n))return;const i=IMG[n],cx=(h.c+homeW()/2)*T,by=(h.r+homeH())*T+1;
  let w=HOME_W[h.lv],ht=w*i.naturalHeight/i.naturalWidth;if(ht>by+HEAD-1){ht=by+HEAD-1;w=ht*i.naturalWidth/i.naturalHeight}
  const k=performance.now()-upAt<900?1+.12*Math.sin((performance.now()-upAt)/900*Math.PI):1;w*=k;ht*=k;
  g.fillStyle='#00000030';g.beginPath();g.ellipse(cx,by-2,w*.48,3.5,0,0,7);g.fill();
  g.drawImage(i,cx-w/2,by-ht,w,ht);
  if(si===3){g.fillStyle='#ffffffcc';g.fillRect(cx-w*.3,by-ht+ht*.18,w*.6,1.5)}
  if(nightNow()&&Math.floor(tt*1.5)%2)px(cx+w*.25,by-ht*.45,'#fff6b040',2,2);
  if(performance.now()-upAt<1600)for(let k2=0;k2<10;k2++){const a=k2/10*6.28+tt*2,rr=w*.55*((performance.now()-upAt)/1600);px(cx+Math.cos(a)*rr,by-ht/2+Math.sin(a)*rr*.6,'#fff6b0',1.5,1.5)}
 }
 function building(v,c,r,tt,si){const x0=c*T,y0=r*T;
  if(v==='jar'){drawJar(x0,y0,tt,si);return}
  if(ok(v)){const K={well:1.25,silo:1.35,prism:1.3}[v]||1;g.fillStyle='#00000030';g.beginPath();g.ellipse(x0+8,y0+T-1.5,7.5,2.2,0,0,7);g.fill();spr(v,x0+8,y0+T,false,K);
   if(v==='nest'&&st.sun<TASK_SUN&&Math.floor(tt)%2)px(x0+13,y0-3,'#fff',2,1);
   if(v==='prism'){const gl=(Math.sin(tt*3+c)+1)/2;if(gl>.6){px(x0+2,y0-2,'#fff6b0');px(x0+14,y0+1,'#fff6b0')}}
   if(si===3){g.fillStyle='#ffffffcc';g.fillRect(x0+3,y0+T-IMG[v].naturalHeight/2,10,1)}return}
  if(v==='nest'){g.fillStyle='#00000030';g.fillRect(x0+1,y0+12,14,3);
   px(x0+3,y0+6,'#a8723e',10,7);for(let k=0;k<3;k++)px(x0+4+k*3,y0+6,'#8a5a30',1,7);
   px(x0+2,y0+4,'#c9955a',12,3);px(x0+4,y0+5,'#e6bd84',8,1);px(x0+6,y0+5,'#b07a44',4,1);
   px(x0+6,y0+9,'#3a2414',4,4);px(x0+7,y0+8,'#3a2414',2,1);px(x0+11,y0+8,'#ffe08a',1,1);if(si===3)px(x0+2,y0+4,'#fff',12,1);
   if(st.sun<TASK_SUN&&Math.floor(tt)%2)px(x0+11,y0+2,'#fff',2,1)}
  if(v==='well'){g.fillStyle='#00000030';g.fillRect(x0+2,y0+12,13,3);px(x0+2,y0+3,'#5f5a52',12,11);px(x0+1,y0+4,'#5f5a52',14,9);
   px(x0+3,y0+4,'#8f8a80',10,9);px(x0+2,y0+5,'#8f8a80',12,7);px(x0+4,y0+5,'#4aa3d9',8,7);px(x0+3,y0+6,'#4aa3d9',10,5);
   px(x0+5+Math.round(Math.sin(tt*2)*1.5),y0+7,'#bfe8ff',3,1);px(x0+3,y0+4,'#b3ada2',10,1);if(si===3)px(x0+4,y0+4,'#fff',8,1)}
  if(v==='silo'){g.fillStyle='#00000030';g.fillRect(x0+2,y0+13,13,2);px(x0+2,y0+5,'#5a3a1e',12,10);
   px(x0+3,y0+6,'#c98a4a',10,8);for(let k=0;k<4;k++)px(x0+3+k*3,y0+6,'#a96a32',1,8);
   for(let k=0;k<5;k++)px(x0+2+k,y0+5-k,si===3?'#f4f8fb':'#c8434f',13-2*k,1);px(x0+7,y0+10,'#5a3a1e',3,4);
   const n=Math.min(3,Math.ceil(beans()/30));for(let k=0;k<n;k++)px(x0+11+(k%2)*2-4*(k>1),y0+12-((k/2)|0)*2,'#d9c29a',2,2)}
  if(v==='prism'){g.fillStyle='#00000030';g.fillRect(x0+3,y0+12,11,2);px(x0+5,y0+11,'#8a8f99',7,2);
   const top=y0+1;for(let k=0;k<5;k++)px(x0+8-k,top+k,'#a8e6f0',k*2+1,1);for(let k=0;k<5;k++)px(x0+4+k,top+5+k,'#7fd0e0',9-2*k,1);
   px(x0+7,top+2,'#fff');const gl=(Math.sin(tt*3+c)+1)/2;if(gl>.6){px(x0+2,top+1,'#fff6b0');px(x0+14,top+3,'#fff6b0')}}
 }
 // 咖啡小精灵：圆滚滚、半透明的咖啡色软糖小团子，头顶一道咖啡豆的缝，走路一弹一弹。
 // 播种精灵头顶冒嫩芽，浇水精灵顶着水珠，搬运精灵举着咖啡豆。
 const ROLE_TINT={plant:['#8a5a34','#b07a48','#d9a978'],water:['#7a5a48','#a07c66','#d4b9a6'],haul:['#6e4228','#955a36','#c98a58']};
 /* V2.59.68 打开农场时小精灵欢呼：2.4 秒内醒着、原地错开蹦跳，蹦到高处头上冒小爱心 */
 let cheerT=0;const cheering=()=>performance.now()<cheerT,cheerHop=(a,tt)=>Math.abs(Math.sin(tt*10+a.x*.9+a.y*.5))*4.5;
 function cheerHeart(a,top,tt){if(Math.sin(tt*10+a.x*.9+a.y*.5)>.85){px(a.x-2,top-6,'#f08aa6',2,1);px(a.x+1,top-6,'#f08aa6',2,1);px(a.x-2,top-5,'#f08aa6',5,1);px(a.x-1,top-4,'#f08aa6',3,1);px(a.x,top-3,'#f08aa6',1,1)}}
 function ant(a,tt){
  {const ch=cheering(),moving=a.path&&a.step<a.path.length-1&&a.wait<=0,ph=tt*7+a.x*.7,f=ch?(Math.sin(tt*10+a.x*.9+a.y*.5)>0?'b':'a'):a.sleep||(!moving&&a.job&&a.job.kind==='rest')?'z':moving?(Math.sin(ph)>0?'b':'a'):'a',n='sp-'+a.role+'-'+f;
   if(ok(n)){const hop=ch?cheerHop(a,tt):moving?Math.abs(Math.sin(ph))*1.6:0;if(ch)cheerHeart(a,a.y-8-hop,tt);g.fillStyle='#00000030';g.beginPath();g.ellipse(a.x,a.y+3,5,1.2,0,0,7);g.fill();spr(n,a.x,a.y+3.5-hop,a.dir===2,.8);   /* V2.59.69 小精灵缩到 0.8 倍 */
    if(a.carry==='water'&&a.role!=='water'){px(a.x-1,a.y-8,'#5fb6e8',2,2)}else if(a.carry&&a.carry.beans){const by=a.y-10-hop;px(a.x-2,by,a.carry.gold?'#f2c230':'#7a2e1e',4,3);px(a.x-1,by,a.carry.gold?'#fff2b0':'#a94a2e')}return}}
  const moving=a.path&&a.step<a.path.length-1&&a.wait<=0,ph=tt*7+a.x*.7;
  const ch=cheering(),hop=ch?cheerHop(a,tt):moving?Math.abs(Math.sin(ph))*2.2:Math.abs(Math.sin(tt*2+a.x))*.6,squash=!ch&&moving&&Math.sin(ph)<.15?1:0;if(ch)cheerHeart(a,a.y-10-hop,tt);
  const [D,M,L]=ROLE_TINT[a.role]||ROLE_TINT.plant,x=Math.round(a.x),y=Math.round(a.y-hop),face=a.dir===2?-1:1;
  g.fillStyle='#00000030';g.fillRect(x-3,Math.round(a.y)+2,7,1);
  const w=7+squash,h=5-squash,x0=x-Math.floor(w/2),y0=y-h+2;
  px(x0+1,y0,M,w-2,1);px(x0,y0+1,M,w,h-2);px(x0+1,y0+h-1,D,w-2,1);px(x0,y0+h-2,D,1,1);px(x0+w-1,y0+h-2,D,1,1);
  px(x0+1,y0+1,L,2,1);px(x0+2,y0,L);                // 高光
  px(x,y0,D,1,2);                                     // 豆子中缝
  if(a.dir!==3){const ex=face>0?x+1:x-2;if(a.sleep){px(ex-1,y0+2,'#2b1a10',2,1);px(ex+2,y0+2,'#2b1a10',1,1)}else{px(ex-1,y0+2,'#fff8ec');px(ex+1,y0+2,'#fff8ec');px(ex-1+(face>0?0:0),y0+2,'#2b1a10');px(ex+1,y0+2,'#2b1a10')}
   px(ex-2,y0+3,'#f29a8e');px(ex+2,y0+3,'#f29a8e')}
  // 头顶的小东西
  if(a.role==='plant'&&!a.carry){px(x,y0-2,'#6fbf4a',1,2);px(x-1,y0-2,'#8fd06a');px(x+1,y0-3,'#6fbf4a')}
  if(a.carry==='water'){px(x-1,y0-3,'#5fb6e8',3,2);px(x,y0-4,'#5fb6e8');px(x-1,y0-3,'#c8ecff')}
  else if(a.carry&&a.carry.beans){px(x-2,y0-3,a.carry.gold?'#f2c230':'#7a2e1e',4,2);px(x-1,y0-3,a.carry.gold?'#fff2b0':'#a94a2e');px(x,y0-3,a.carry.gold?'#c99a20':'#5a1e12',1,2)}
  else if(a.role==='water')px(x,y0-1,'#8fd0f0');
  if(a.sleep&&Math.floor(tt+a.x)%2)px(x+3,y0-3,'#fff',2,1);
 }
 function deco(v,c,r,tt,si){if(!ok(v))return;const d=DECO[v],cx=c*T+8,by=r*T+T,i=IMG[v],h=i.naturalHeight/2;
  if(d[1]!=='flower'){g.fillStyle='#00000026';g.beginPath();g.ellipse(cx,by-1,Math.min(11,i.naturalWidth/4),2.2,0,0,7);g.fill()}
  if(d[3]&&nightNow()){const a=.26+.08*Math.sin(tt*2+c);const gr=g.createRadialGradient(cx,by-h*.6,1,cx,by-h*.6,14);gr.addColorStop(0,`rgba(255,224,140,${a.toFixed(2)})`);gr.addColorStop(1,'rgba(255,224,140,0)');g.fillStyle=gr;g.fillRect(cx-14,by-h*.6-14,28,28)}
  const sway=d[1]==='flower'?Math.round(Math.sin(tt*1.6+c*1.3+r)*.6):0;
  spr(v,cx+sway,by+1,v!=='x-sign'&&v!=='x-kettle'&&v!=='x-mailbox'&&N(c,r,5)<.5);
  if(si===3&&d[1]!=='flower'){g.fillStyle='#ffffffcc';g.fillRect(cx-5,by-h+1,10,1)}
  if(d[3]&&Math.floor(tt*1.5+c*3+r)%5===0)px(cx-5+((c*7+r*3)%10),by-h*.5-((tt*4)%6),'#fff6c0')
 }

 // 野地一格：树、灌木、小物件（离农场越远树越密）。主画面和两侧延伸画布共用
 function wildCell(c,r,si){const d=N(c,r,9),z=SZ[si],dist=wdist(c,r),pT=treeP(dist),pB=pT+.09,pP=pB+.05,pW=pP+.12;
    const k0=d<pT?'tree':d<pB?'bush':d<pP?(propKey(c,r,si)||(ok('gx0')?'gx'+pick(c,r,12,z==='wi'?[0,4,7,8]:G_WILDX):'rock')):d<pW?(weed(c,r,si,1)||(z!=='wi'?'flowers':null)):null,k=k0==='tree'&&treeKey(c,r,si)?treeKey(c,r,si):k0==='bush'&&bushKey(c,r,si)?bushKey(c,r,si):k0&&(k0==='tree'||k0==='bush')&&ok(k0+'-'+z)?k0+'-'+z:k0;if(!k)return;
    const isTree=k.startsWith('tr'),sc=isTree?1.4+N(c,r,19)*.3:k.startsWith('bu')?1.1:1,ox=isTree?Math.round((N(c,r,17)-.5)*8):0,oy=isTree?Math.round((N(c,r,18)-.5)*4):0,cx=c*T+8+ox,by=r*T+T+oy;
    if(isProp(k)&&!/^rk[01]$/.test(k)||k.startsWith('gx')&&G_WILDX.includes(+k.slice(2))){g.fillStyle='#00000028';g.beginPath();g.ellipse(cx,by-1,isTree?10:7,isTree?2.6:2,0,0,7);g.fill()}
    const sk=si===3&&ok(k+'-snow');spr(sk?k+'-snow':k,cx,by+(isTree?2:0),isTree&&N(c,r,20)<.5,sc);if(si===3&&!sk)snowCap(k,cx,by+2,sc);/* V2.56.1：冬天换成盖了厚雪的版本 */if(si===3&&!/^(tr|bu|rk|st|lg)/.test(k)&&(k==='rock'||k.startsWith('gx'))){g.fillStyle='#ffffffcc';g.fillRect(c*T+4,r*T+T-IMG[k].naturalHeight/2,8,1.5)}}
 // ---------- 宽屏两侧延伸（V2.55.1）：主画布本身往两边加宽 EX 列，草地、斑纹、压暗、树荫、底边、野地树都接着原来的画法往外画，交界处是连续的 ----------
 let EX=0;
 const R=4;// V2.56.0：画布 4 倍分辨率（高清素材 1:1）
 function fitWide(){const e=Math.ceil((window.stageGap||0)/(T*2))+1;if(e===EX)return;EX=e;cv.width=(LW+2*EX*T)*R;cv.height=(LH+HEAD)*R;cv.style.left=(-EX*T*2)+'px';cv.style.width='calc(100% + '+(EX*T*4)+'px)';g.imageSmoothingEnabled=false}
 function draw(){
  fitWide();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(R,0,0,R,EX*T*R,HEAD*R);g.imageSmoothingEnabled=false;
  const XL=-EX*T,XW=LW+2*EX*T;// 加宽后的左边界和总宽
  g.save();g.beginPath();g.rect(XL,-HEAD,XW,LH+HEAD);g.clip();
  const tt=(performance.now()-t0)/1000,si=seasonAt(Date.now()),S=SEASONS[si];
  if(fadeSi!==null&&fadeSi!==si&&cv.width&&cv.height){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);fadeFrom=c;fadeT=performance.now()}fadeSi=si;/* V2.59.13：换季时先存下旧季节最后一帧，画完新季节再盖上去慢慢淡出 */
  const NEWG=ok('gn-'+SZ[si]);
  for(let r=0;r<ROWS;r++)for(let c=-EX;c<COLS+EX;c++)grassTile(c,r,S,!inside(c,r));
  if(NEWG){const TL=toneLayer(si);g.drawImage(TL,0,0,LW,LH);if(EX){g.save();g.scale(-1,1);g.drawImage(TL,0,0,LW,LH);g.drawImage(TL,-2*LW,0,LW,LH);g.restore()}// 两边用镜像接上，交界处连续
  // 斑纹：只落在草地上（不压小路、田和地砖），锁住的区域一样撒
   const soft=(c,r)=>{const v=st.g[r]?.[c];return c>=0&&c<COLS&&r>=0&&r<ROWS&&(!inside(c,r)||v==='grass'||v==='home'||v.startsWith('d-')||v.startsWith('x-'))};
   for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(N(c,r,21)>.09)continue;if(!(soft(c,r)&&soft(c+1,r)&&soft(c,r+1)&&soft(c+1,r+1)))continue;
    const k='gp-'+SZ[si]+((N(c,r,22)*5)|0);if(!ok(k))continue;const i=IMG[k];g.globalAlpha=.55+N(c,r,23)*.3;g.drawImage(i,c*T+((N(c,r,24)*6)|0),r*T+((N(c,r,25)*6)|0),i.naturalWidth/2,i.naturalHeight/2);g.globalAlpha=1}
   drawPonds(si,tt);
   // 野地压暗：从围栏往外越来越深（参考图：树多的地方地面更深）
   for(const [x0,x1] of [[st.lo*T,0],[st.hi*T,LW]]){if(x0===x1)continue;const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,'rgba(29,42,24,.10)');gr.addColorStop(Math.min(1,4*T/Math.abs(x1-x0)),'rgba(29,42,24,.30)');gr.addColorStop(1,'rgba(29,42,24,.36)');g.fillStyle=gr;g.fillRect(Math.min(x0,x1),0,Math.abs(x1-x0),LH)}
   if(EX){g.fillStyle='rgba(29,42,24,.36)';g.fillRect(XL,0,EX*T,LH);g.fillRect(LW,0,EX*T,LH)}
   // 树荫：每棵野地树底下一团深色，树挤在一起的地方连成一片
   g.fillStyle='rgba(20,34,18,.16)';for(let r=0;r<ROWS;r++)for(let c=-EX;c<COLS+EX;c++){if(inside(c,r)||inPond(c,r))continue;const dist=wdist(c,r);if(N(c,r,9)>=treeP(dist))continue;g.beginPath();g.ellipse(c*T+8,r*T+T-3,13,7,0,0,7);g.fill()}}
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const v=st.g[r][c],lock=!inside(c,r);
   if(!lock&&v==='f-stone'&&ok('ss0')){stoneTile(c,r);if(si===3){g.fillStyle='#eef4fa30';g.fillRect(c*T,r*T,T,T)}}else if(!lock&&v.startsWith('f-')&&ok(v)){g.drawImage(IMG[v],c*T,r*T,T,T);if(si===3){g.fillStyle='#eef4fa30';g.fillRect(c*T,r*T,T,T)}}if(!lock&&v==='path')pathTile(c,r);if(!lock&&v==='plot')plotTile(c,r,si)}
  if(NEWG)g.drawImage(pathLayer(si),0,0,LW,LH);
  // 平铺的石头广场、路缘：画在小路之上、建筑之下
  for(let r=0;r<ROWS;r++)for(let c=st.lo;c<st.hi;c++){const v=st.g[r][c];if(!FLAT(v)||!ok(v))continue;const i=IMG[v],w=i.naturalWidth/2,h=i.naturalHeight/2;g.drawImage(i,Math.round(c*T+8-w/2),Math.round(r*T+8-h/2),w,h)}
  // 底边深橄榄绿（tools/slice_edge.py）：让草地像有一层厚度，压在地面上、作物和建筑下面
  if(ok('edge')){const e=si===2&&ok('edge-au')?IMG['edge-au']:IMG.edge,ew=e.naturalWidth/2,eh=e.naturalHeight/2;for(let x=-Math.ceil(EX*T/ew)*ew;x<LW+EX*T;x+=ew)g.drawImage(e,x,LH-eh,ew,eh)}
  // 围栏：沙盘可用范围的左右边
  // 季节色调
  const art=ok('g-sp0');if(si===2){g.fillStyle=art?'#e6a84a14':'#e6a84a40';g.fillRect(XL,0,XW,LH)}if(si===3){g.fillStyle=art?'#eef4fa08':'#eef4fa88';g.fillRect(XL,0,XW,LH)}if(si===1){g.fillStyle='#fff0a014';g.fillRect(XL,0,XW,LH)}
  for(const c of [st.lo,st.hi]){if(ok('fence'))for(let r=0;r<ROWS;r++)spr('fence',c*T,r*T+T+1);else{for(let y=1;y<LH;y+=8){px(c*T-1,y,'#7a5028',2,6);px(c*T-1,y,'#c9955a',1,1)}px(c*T,0,'#a8763e',1,LH)}}
  // 按行从上往下画：作物、建筑、咖啡小精灵（下面的会盖住上面的）
  const ants=[...st.ants].sort((a,b)=>a.y-b.y);let ai=0;
  for(let r=0;r<ROWS;r++){
   if(st.home&&r===st.home.r+homeH()-1)drawHome(tt,si);
   for(let c=st.lo;c<st.hi;c++){const v=st.g[r][c];if(v==='home')continue;if(v==='plot')plant(c,r,tt,si);else if(v.startsWith('f-'))continue;else if(v.startsWith('x-')){if(!FLAT(v))deco(v,c,r,tt,si)}else if(v.startsWith('d-')){const z=SZ[si],b=v.slice(2),k=b==='tree'&&treeKey(c,r,si)?treeKey(c,r,si):b==='bush'&&bushKey(c,r,si)?bushKey(c,r,si):b==='rock'&&ok('rk2')?'rk'+pick(c,r,16,[2,3,4]):(b==='tree'||b==='bush')&&ok(b+'-'+z)?b+'-'+z:b;if(b==='flowers'&&si===3){}else if(ok(k)){if(b!=='flowers'){g.fillStyle='#00000028';g.beginPath();g.ellipse(c*T+8,r*T+T-1,7,2,0,0,7);g.fill()}spr(k,c*T+8,r*T+T+(b==='tree'?2:0),N(c,r,3)<.5,b==='tree'?1.25:b==='bush'?1.15:1);if(si===3&&b!=='flowers')snowCap(k,c*T+8,r*T+T+(b==='tree'?2:0))}}else if(v!=='grass'&&v!=='path')building(v,c,r,tt,si);else if(v==='grass'){const k=weed(c,r,si,.12);if(k)spr(k,c*T+8,r*T+T-1,N(c,r,9)<.5);else if(!ok('gw0')&&si!==3&&ok('flowers')&&N(c,r,4)<.07)spr('flowers',c*T+8,r*T+T-1)}}
   // 野地：离农场越远树越密（靠近建筑和田地慢慢变成草地）；树放大并在格子里错开，前后叠在一起
   if(ok('tree'))for(let c=-EX;c<COLS+EX;c++){if(inside(c,r)||NEWG&&inPond(c,r))continue;wildCell(c,r,si)}
   while(ai<ants.length&&ants[ai].y<(r+1)*T)ant(ants[ai++],tt);
  }
  while(ai<ants.length)ant(ants[ai++],tt);
  // 天气与小动物
  const raining=rainNow(Date.now());
  if(raining){g.fillStyle='#3a5a8a22';g.fillRect(XL,0,XW,LH);g.fillStyle='#cfe6ff99';for(let k=0;k<70;k++){const x=(N(k,1,7)*LW+tt*40*(1+N(k,2,7)))%LW,y=(N(k,3,7)*LH+tt*120*(1+N(k,4,7)*.5))%LH;g.fillRect(x,y,.5,3)}
   if(Math.random()<.3){const p=cellsOf('plot');if(p.length){const c=p[(Math.random()*p.length)|0];particles.push({x:c.c*T+2+Math.random()*12,y:c.r*T+10,vy:0,c:'#cfe6ff',life:.4,ring:true})}}}
  // V2.54.0：去掉夜里整块压暗（只压到农场格子、没压到探出去的树，看着像蒙了一层灰）；夜里的灯光、萤火虫照旧
  if(si===1&&nightNow()){for(let k=0;k<18;k++){const x=st.lo*T+((N(k,5,9)*(st.hi-st.lo)*T+Math.sin(tt*.6+k)*12)%((st.hi-st.lo)*T)),y=6+N(k,6,9)*(LH-12)+Math.sin(tt*.9+k*2)*5,on=(Math.sin(tt*2+k*1.7)+1)/2;if(on>.3){g.fillStyle='#fff6a060';g.fillRect(x-2,y-2,5,5);px(x-.5,y-.5,'#fffbd0',2,2)}}}
  if(si===2&&!ok('g-au1'))for(let r=0;r<ROWS;r++)for(let c=st.lo;c<st.hi;c++){if(st.g[r][c]!=='grass'||N(c,r,77)>.22)continue;const x=c*T+3+N(c,r,78)*8,y=r*T+9+N(c,r,79)*4;px(x,y,'#c9532a',4,2);px(x+1,y-1,'#e07a2e',3,1);px(x+3,y+1,'#a8421e',2,1)}
  if(si===3||nightNow())for(const n of cellsOf('nest')){for(let k=0;k<3;k++){const ph=(tt*.5+k/3)%1;g.fillStyle=`rgba(240,240,236,${(.55*(1-ph)).toFixed(2)})`;g.fillRect(n.c*T+11+Math.sin(ph*6)*1.5,n.r*T-6-ph*12,2+ph*2,2+ph*2)}
   if(nightNow())px(n.c*T+10,n.r*T+5,'#ffd24a')}
  // 季节飘落物
  if(!raining&&Math.random()<.35&&particles.length<50)particles.push({x:Math.random()*LW,y:-2,vy:si===3?5:si===2?6:4,c:si===0?'#f6b6c8':si===2?(Math.random()<.5?'#e07a2e':'#c9532a'):si===3?'#ffffff':(Math.random()<.5?'#fff6b0':null)});
  particles=particles.filter(p=>p.c&&p.y<LH&&(p.life==null||p.life>0));for(const p of particles){if(p.ring){p.life-=.066;const r=(.4-p.life)*8;g.strokeStyle='#cfe6ffaa';g.lineWidth=.5;g.strokeRect(p.x-r,p.y-r/3,r*2,r*.66);continue}p.y+=p.vy/20;p.x+=Math.sin(tt*2+p.y*.3)*.25;px(p.x,p.y,p.c)}
  // 玻璃罩的反光
  g.fillStyle='#ffffff18';g.fillRect(0,0,LW,1);g.fillStyle='#ffffff0c';for(let k=0;k<5;k++)g.fillRect(60+k*150,0,1,LH);
  // V2.59.69 扩建模式：能开垦的森林格子亮起来
  if(mode==='expand'&&st.own){g.fillStyle='rgba(255,236,150,.32)';g.strokeStyle='#fff3c4';g.lineWidth=1;for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(canExpand(c,r)&&(ownN()>0||(c+r)%2===0)){g.fillRect(c*T+1,r*T+1,T-2,T-2);g.strokeRect(c*T+1.5,r*T+1.5,T-3,T-3)}}
  // 规划模式
  if(mode==='build'){g.fillStyle='#ffffff30';for(let c=st.lo;c<=st.hi;c++)g.fillRect(c*T,0,1,LH);for(let r=1;r<ROWS;r++)g.fillRect(st.lo*T,r*T,(st.hi-st.lo)*T,1);
   if(hover&&inside(hover.c,hover.r)){g.strokeStyle=canPlace(tool,hover.c,hover.r)?'#fff':'#ff6b5a';g.lineWidth=1;g.strokeRect(hover.c*T+.5,hover.r*T+.5,T-1,T-1)}}
  g.restore();
  if(fadeFrom){const k=(performance.now()-fadeT)/FADE_MS;if(k>=1||reduceFade)fadeFrom=null;else{g.setTransform(1,0,0,1,0,0);g.globalAlpha=(1-k)*(1-k)*(3-2*(1-k));g.drawImage(fadeFrom,0,0);g.globalAlpha=1}}
 }
 let fadeSi=null,fadeFrom=null,fadeT=0;const FADE_MS=2200,reduceFade=matchMedia('(prefers-reduced-motion:reduce)').matches;
 // ---------- HUD ----------
 function hud(){
  const si=seasonAt(Date.now()),S=SEASONS[si],now=new Date(),left=15*60-((now.getMinutes()%15)*60+now.getSeconds());
  q('[data-season]').innerHTML=`<b>${S.full}</b> ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}<small>${rainNow(Date.now())?'🌧 下小雨，田自动浇透了':si===1&&nightNow()?'夏夜 · 萤火虫出来了':S.tip}</small>`;
  q('[data-sun]').innerHTML=`☀ ${Math.floor(st.sun)}<small>/${sunCap()}</small>`+(lightCap()?` <span title="光之瓶：有光时作物长得快">✨ ${Math.floor(st.light||0)}<small>/${lightCap()}${st.light>0?' 加速中':''}</small></span>`:'');
  q('[data-beans]').innerHTML=Object.entries(st.bag).filter(([v,n])=>n>0||st.seeds.includes(v)).map(([v,n])=>`<span title="${VARIETY[v].name}"><i class="fm-bean" style="background:${VARIETY[v].color}"></i>${n}</span>`).join(' ')+(st.gold?` <span title="金豆"><i class="fm-bean gold"></i>${st.gold}</span>`:'');
  const busy=st.ants.filter(a=>a.job&&!['idle','rest'].includes(a.job.kind)).length;
  q('[data-ants]').innerHTML=`☕ ${st.ants.length}<small>${st.sun<1?'没阳光了，在窝里睡觉':busy+' 只在干活'}</small>${st.hatching?`<small>· 唤醒中 ${Math.max(0,Math.ceil((st.hatching.at-Date.now())/1000))}s</small>`:''}`;
 }
 // ---------- 规划 ----------
 function canPlace(t,c,r){
  if(inside(c,r)&&st.g[r][c]==='home')return false;
  if(!t||!inside(c,r))return false;const cur=st.g[r][c];
  if(t==='erase')return cur!=='grass';
  if(t==='seed')return cur==='plot'&&plot(c,r).v!==st.seed;
  if(t==='stump')return !st.home&&cur==='grass';
  return cur!==t;
 }
 function place(t,c,r){
  if(!canPlace(t,c,r))return;const cur=st.g[r][c];
  if(['nest','silo','well'].includes(cur)&&t!=='seed'&&countType(cur)<=1){toast('至少要留一个'+NAMES[cur]);return}
  if(t==='stump'){st.home={c,r,lv:0,h2:1,l5:1};markHome();tool=null;renderPal();window.sfx?.sparkle?.();toast('小树桩建好了！咖啡精灵有家了');if(!st.ants.length){st.ants.push({role:'plant'});initAnt(st.ants[0],0)}else st.ants.forEach(initAnt);save();hud();return}
  const free=st.own&&st.tut<1&&['well','plot'].includes(t)&&countType(t)===0;   /* 引导里第一口井、第一块田免费 */
  if(t==='erase'){st.g[r][c]='grass';delete st.plots[pk(c,r)];window.sfx?.soil()}
  else if(t==='seed'){const p=plot(c,r);p.v=st.seed;p.planted=false;p.g=0;window.sfx?.soil()}
  else{const k=free?0:COST[t],kc=free?0:coinCost(t),cs=window.cafe?.state();if(kc){if(!cs||cs.coins<kc){toast('金币不够，需要 '+kc+' 金币');return}cs.coins-=kc;window.cafe.save()}else if(!spend(k)){toast('咖啡豆不够，需要 '+k+' 颗');return}delete st.plots[pk(c,r)];st.g[r][c]=t;if(t==='plot')plot(c,r).v=st.seed;window.sfx?.soil()}
  claimed.clear();st.ants.forEach(a=>{if(a.job&&a.job.kind!=='store'){a.job=null;a.path=null;if(a.carry==='water')a.carry=null}});
  save();hud();
 }
 /* ---------- V2.59.69 own 模式扩建：第一次在森林里任意一处清出 2×2（免费），之后每次开垦紧挨空地的 1 格，越大越贵 ---------- */
 const ownN=()=>Object.keys(st.own||{}).length,cellCost=()=>Math.round(6+ownN()*.6);
 const canExpand=(c,r)=>c>=0&&c<COLS&&r>=0&&r<ROWS&&!st.own[c+','+r]&&(ownN()===0||[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>st.own[(c+a)+','+(r+b)]));
 function toggleExpand(){mode=mode==='expand'?null:'expand';tool=null;pal.hidden=true;q('[data-mode]')?.classList.remove('on');q('[data-expand]').classList.toggle('on',mode==='expand');
  q('.fm-tip').textContent=mode==='expand'?(ownN()?'点空地边上的森林，开垦 1 格（'+cellCost()+' 颗豆）。再点「扩建」结束':'点森林里任意一处，清出一块 2×2 的空地（这次免费）'):''}
 function expandAt(c,r){if(!canExpand(c,r))return;
  if(ownN()===0){const c0=Math.max(0,Math.min(COLS-2,c)),r0=Math.max(0,Math.min(ROWS-2,r));for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){st.own[(c0+a)+','+(r0+b)]=1;st.g[r0+b][c0+a]='grass'}}
  else{const k=cellCost();if(!spend(k)){toast('咖啡豆不够，需要 '+k+' 颗');return}st.own[c+','+r]=1;st.g[r][c]='grass'}
  window.sfx?.soil?.();window.sfx?.sparkle?.();claimed.clear();save();hud();if(ownN()===4&&st.tut<1)toggleExpand();else if(mode==='expand')q('.fm-tip').textContent='点空地边上的森林，开垦 1 格（'+cellCost()+' 颗豆）。再点「扩建」结束'}
 const pal=q('.fm-palette');
 function renderPal(){pal.innerHTML='<button type="button" class="fm-palx" aria-label="关闭规划" title="关闭">✕</button><div class="fm-seeds"><span>种子</span>'+Object.entries(VARIETY).map(([v,V])=>st.seeds.includes(v)?`<button data-seed="${v}" class="${st.seed===v?'on':''}" title="${V.tip}"><i class="fm-bean" style="background:${V.color}"></i>${V.name}<em>${V.grow}分</em></button>`:`<button data-unlock="${v}" title="${V.tip}">🔒 ${V.name}<em>${V.unlock.beans}豆${V.unlock.gold?'+'+V.unlock.gold+'金豆':''}</em></button>`).join('')+'</div><div class="fm-tlist">'+[...(st.own&&!st.home?['stump']:[]),...TOOLS,'seed','erase'].map(t=>`<button data-tool="${t}" class="${tool===t?'on':''}"><span class="fm-sw fm-sw-${t}"></span>${t==='erase'?'拆除':t==='seed'?'换种子':NAMES[t]}<em${coinCost(t)?' class="fm-coin"':''}>${coinCost(t)||COST[t]||''}</em></button>`).join('')+'</div><div class="fm-deco"><div class="fm-dtabs">'+DECO_CATS.map(([k,n])=>`<button data-dtab="${k}" class="${dtab===k?'on':''}">${n}</button>`).join('')+'</div><div class="fm-dlist">'+Object.entries(DECO).filter(([,d])=>d[1]===dtab).map(([k,d])=>`<button data-tool="${k}" class="${tool===k?'on':''}" title="${d[0]} · ${d[2]*DECO_COIN} 金币"><img src="assets/farm/${k}.png" alt=""><span>${d[0]}</span><em class="fm-coin">${d[2]*DECO_COIN}</em></button>`).join('')+'</div></div><p>先选种子，再点"咖啡田"开新田，或用"换种子"点已有的田；小路和拆除可以按住拖着画。咖啡小精灵走小路快一倍、穿过田地慢一点——把小窝、井、仓和田用小路连起来最省时间。</p>'}
 renderPal();
 pal.addEventListener('click',e=>{
  const sd=e.target.closest('[data-seed]');if(sd){st.seed=sd.dataset.seed;if(tool!=='plot')tool='seed';renderPal();return}
  const ul=e.target.closest('[data-unlock]');if(ul){const V=VARIETY[ul.dataset.unlock],u=V.unlock;if((u.gold||0)>st.gold){toast('需要 '+u.gold+' 颗金豆（秋天收获时偶尔出现）');return}if(!spend(u.beans)){toast('咖啡豆不够，需要 '+u.beans+' 颗');return}st.gold-=u.gold||0;st.seeds.push(ul.dataset.unlock);st.seed=ul.dataset.unlock;window.sfx?.sparkle();toast('解锁了新品种：'+V.name+' · '+V.tip);save();renderPal();return}
  const dt=e.target.closest('[data-dtab]');if(dt){dtab=dt.dataset.dtab;renderPal();return}
  const b=e.target.closest('[data-tool]');if(!b)return;tool=b.dataset.tool;renderPal()});
 const hit=wrap.querySelector('.fm-hit');
 function cell(e){const b=hit.getBoundingClientRect();return {c:Math.floor((e.clientX-b.left)*LW/b.width/T),r:Math.floor((e.clientY-b.top)*LH/b.height/T)}}
 let dragging=false;
 hit.addEventListener('pointerdown',e=>{const h=cell(e);if(mode==='expand'&&st.own){expandAt(h.c,h.r);return}if(mode==='build'&&tool){dragging=true;place(tool,h.c,h.r);return}
  if(!inside(h.c,h.r))return;const v=st.g[h.r][h.c];
  if(v==='jar'){openJar(h.c,h.r);return}
  if(v==='home'){window.colony?.toggle();return}
  if(v==='plot'){const p=plot(h.c,h.r);if(p.giant){p.giant--;window.sfx?.pop();if(p.giant<=0){const S=SEASONS[seasonAt(Date.now())],n=VARIETY[p.v].yield*4*(S.yield/2)|0;st.bag[p.v]+=n;st.total+=n;p.giant=0;p.planted=false;p.g=0;window.sfx?.sparkle();toast('巨型咖啡树收获 '+n+' 颗'+VARIETY[p.v].name+'！');save()}}}});
 addEventListener('pointerup',()=>dragging=false);
 hit.addEventListener('pointermove',e=>{const h=cell(e);hover=mode==='build'?h:null;if(dragging&&mode==='build'&&(tool==='path'||tool==='erase'||tool==='seed'||tool?.startsWith('f-')))place(tool,h.c,h.r);if(mode!=='build')showInfo(h)});
 hit.addEventListener('pointerleave',()=>{hover=null;q('.fm-tip').textContent=''});
 function showInfo(h){const tip=q('.fm-tip');hit.style.cursor=inside(h.c,h.r)&&(st.g[h.r][h.c]==='jar'||st.g[h.r][h.c]==='home'||(st.g[h.r][h.c]==='plot'&&plot(h.c,h.r).giant))?'pointer':'default';if(!inside(h.c,h.r)){tip.textContent=h.r>=0&&h.r<ROWS&&h.c>=0&&h.c<COLS?'还没开垦的荒地 · 点"扩建"':'';return}
  const v=st.g[h.r][h.c];let s=NAMES[v]||'';if(v==='plot'){const p=plot(h.c,h.r);s+=' · '+VARIETY[p.v].name+(p.planted?(p.g>=1?' · 熟了，等搬运蚁来收':' · '+Math.round(p.g*100)+'% · 水分 '+Math.round(p.m*100)+'%'):' · 空着，等播种蚁')}
  if(v==='silo')s+=' · '+(Object.entries(st.bag).filter(([,n])=>n).map(([k,n])=>VARIETY[k].name+' '+n).join('，')||'空的');if(v==='home')s=H().name+' · '+(st.home.lv+1)+' 级 · 住 '+st.ants.length+' / '+capacity()+' 只 · 点开看地下';if(v==='jar')s+=' · '+Math.floor(st.light||0)+' / '+lightCap()+' · 点开接光';if(v==='plot'&&plot(h.c,h.r).giant)s+=' · 巨型！点 '+plot(h.c,h.r).giant+' 下收获';if(v==='nest')s+=' · 住得下 '+countType('nest')*NEST_CAP+' 只';tip.textContent=s}
 // ---------- 孵化、扩建 ----------
 const pop=q('.fm-pop');
 function showHome(){
  const lv=st.home.lv,cur=HOME[lv],nx=HOME[lv+1],coins=window.cafe?.state()?.coins||0;
  const need=nx?.cost,okB=!need||beans()>=need.beans,okC=!need||coins>=need.coins,okG=!need||st.gold>=(need.gold||0);
  pop.innerHTML=`<b>${cur.name} · ${lv+1} 级</b><p>${cur.desc}</p>${nx?`<p>升级到 <b>${nx.name}</b>：${nx.desc}</p><p>需要 <span class="${okB?'':'fm-no'}">${need.beans} 颗咖啡豆</span> · <span class="${okC?'':'fm-no'}">${need.coins} 金币</span>${need.gold?` · <span class="${okG?'':'fm-no'}">${need.gold} 颗金豆</span>`:''}</p><button data-upgrade ${okB&&okC&&okG?'':'disabled'}>升级</button>`:'<p>已经是最高级的咖啡庄园了。</p>'}<button data-x>关闭</button>`;pop.hidden=false;
 }
 function showHatch(){
  const n=st.ants.length,cap=capacity(),k=hatchCost(n);
  pop.innerHTML=`<b>唤醒一只咖啡小精灵</b><p>${n} / ${cap} 只（每个小窝住 ${NEST_CAP} 只）· 需要 ${k} 颗咖啡豆 · 孵化 30 秒</p>${st.hatching?'<p>已经有一颗卵在孵了</p>':n>=cap?'<p>小窝住满了，先建一个新的精灵小窝</p>':Object.entries(ROLE).map(([r,nm])=>`<button data-role="${r}">${nm}</button>`).join('')}<button data-x>关闭</button>`;pop.hidden=false;
 }
 pop.addEventListener('click',e=>{const r=e.target.closest('[data-role]');if(r){const k=hatchCost(st.ants.length);if(!spend(k)){toast('咖啡豆不够，需要 '+k+' 颗');return}st.hatching={role:r.dataset.role,at:Date.now()+30e3};window.sfx?.pop();save();pop.hidden=true;hud();return}
  if(e.target.closest('[data-x]'))pop.hidden=true;
  if(e.target.closest('[data-upgrade]')){const nx=HOME[st.home.lv+1];if(!nx)return;const cs=window.cafe?.state();if(!cs||cs.coins<nx.cost.coins||st.gold<(nx.cost.gold||0)||!spend(nx.cost.beans))return;cs.coins-=nx.cost.coins;st.gold-=nx.cost.gold||0;st.home.lv++;const back=markHome();if(back)setTimeout(()=>toast('房子变大了，占到的建筑已拆掉，退还 '+back+' 颗咖啡豆'),1200);upAt=performance.now();window.cafe.save();window.sfx?.sparkle();setTimeout(()=>window.sfx?.bell(),300);toast('精灵之家升级成了'+nx.name+'！');st.ants.forEach(a=>{a.wait=Math.max(a.wait,.6)});save();pop.hidden=true;hud()}
  if(e.target.closest('[data-doexpand]')){const w=st.hi-st.lo,k=expandCost(w);if(!spend(k)){toast('咖啡豆不够，需要 '+k+' 颗');return}if(st.lo>0)st.lo--;if(st.hi<COLS)st.hi++;window.sfx?.sparkle();save();pop.hidden=true;hud()}});
 q('[data-hatch]').onclick=showHatch;
 q('[data-expand]').onclick=()=>{if(st.own){toggleExpand();return}const w=st.hi-st.lo;pop.innerHTML=w>=COLS?'<b>沙盘已经铺满了</b><button data-x>关闭</button>':`<b>扩建沙盘</b><p>左右各开垦 1 列（现在 ${w} 列，最多 ${COLS}）· 需要 ${expandCost(w)} 颗咖啡豆</p><button data-doexpand>扩建</button><button data-x>关闭</button>`;pop.hidden=false};
 pal.addEventListener('click',e=>{if(e.target.closest('.fm-palx')){mode=null;pal.hidden=true;q('[data-mode]').classList.remove('on')}});/* V2.57.2：规划面板右上角关闭按钮 */
 q('[data-mode]').onclick=e=>{mode=mode==='build'?null:'build';q('[data-expand]').classList.remove('on');q('.fm-tip').textContent='';pal.hidden=mode!=='build';e.target.classList.toggle('on',mode==='build');if(mode&&!tool)tool='plot';renderPal()};
 // ---------- 光之瓶：接光小游戏 ----------
 const jar=document.createElement('div');jar.className='fm-jar';jar.hidden=true;
 jar.innerHTML='<div class="fm-jarhead"><b>光之瓶</b><span data-jl></span><button data-jx aria-label="关闭">✕</button></div><div class="fm-jrow"><canvas width="224" height="280"></canvas><div class="fm-jbar" aria-hidden="true"><i></i></div></div><p>左右移动鼠标，让咖啡小精灵用碗接住落下的光。小心灰尘团和小甲虫，接到了光会漏掉一些！每个光之瓶要分别装满；瓶里有光时，咖啡树长得快 60%。</p>';
 wrap.append(jar);
 const jc=jar.querySelector('canvas'),jg=jc.getContext('2d');jg.imageSmoothingEnabled=false;
 let jarKey='',jarOn=false,jt=null,motes=[],bx=110,dx=110,jv=0,jface=1,jph=0,catchAt=0,combo=0,jlast=0,spawn=0;
 function openJar(c,r){if(!lightCap())return;syncJars();jarKey=c!=null?c+','+r:Object.keys(st.jl)[0];if(!jarKey)return;jarOn=true;jar.hidden=false;motes=[];combo=0;jlast=performance.now();window.sfx?.open();jt=setInterval(jarTick,33)}
 function closeJar(){jarOn=false;jar.hidden=true;clearInterval(jt)}
 jar.querySelector('[data-jx]').onclick=closeJar;
 jc.addEventListener('pointermove',e=>{const b=jc.getBoundingClientRect();bx=Math.max(30,Math.min(194,(e.clientX-b.left)*224/b.width))});
 addEventListener('keydown',e=>{if(!jarOn)return;if(e.key==='ArrowLeft')bx=Math.max(30,bx-14);if(e.key==='ArrowRight')bx=Math.min(194,bx+14);if(e.key==='Escape'){closeJar();e.stopImmediatePropagation()}},true);
 function jarTick(){
  syncJars();const now=performance.now(),dt=Math.min(.1,(now-jlast)/1000);jlast=now;const mine=()=>st.jl[jarKey]||0,full=mine()>=LIGHT_PER_JAR-.01;
  spawn-=dt;if(!full&&spawn<=0){spawn=.35+Math.random()*.5;const bad=Math.random()<.14+.12*mine()/LIGHT_PER_JAR;motes.push({x:70+Math.random()*84,y:22,vy:28+Math.random()*30,vx:(Math.random()-.5)*14,gold:!bad&&Math.random()<.08,bad:bad?(Math.random()<.5?'dust':'bug'):null})}   /* V2.59.69 也会掉灰尘团、小甲虫，越满越多 */
  const G=jg;G.clearRect(0,0,224,280);
  if(ok('jar-inside'))G.drawImage(IMG['jar-inside'],0,0,224,280);
  const f=Math.min(1,mine()/LIGHT_PER_JAR),lh=Math.round(200*f);jar.querySelector('.fm-jbar i').style.height=Math.round(f*100)+'%';
  if(lh){const gr=G.createLinearGradient(0,246-lh,0,246);gr.addColorStop(0,'#ffd24a00');gr.addColorStop(.25,'#ffd24a55');gr.addColorStop(1,'#ffc23088');G.fillStyle=gr;G.fillRect(8,246-lh,208,lh)}
  for(const m of motes){if(m.bad){m.y+=m.vy*dt;m.x+=m.vx*dt+Math.sin(now/250+m.y/15)*.5;if(m.bad==='dust'){G.fillStyle='#8a8378';G.fillRect(m.x-4,m.y-3,9,7);G.fillRect(m.x-3,m.y-4,7,9);G.fillStyle='#b5aea2';G.fillRect(m.x-2,m.y-2,4,3);G.fillStyle='#2b2622';G.fillRect(m.x-2,m.y,1,1);G.fillRect(m.x+1,m.y,1,1)}else{G.fillStyle='#2b2230';G.fillRect(m.x-3,m.y-3,7,6);G.fillStyle='#5b4a6a';G.fillRect(m.x-2,m.y-2,2,2);G.fillStyle='#2b2230';G.fillRect(m.x-5,m.y-1,2,1);G.fillRect(m.x+4,m.y-1,2,1);G.fillRect(m.x-5,m.y+2,2,1);G.fillRect(m.x+4,m.y+2,2,1);G.fillRect(m.x-1,m.y-5,1,2);G.fillRect(m.x+1,m.y-5,1,2)}continue}
   m.y+=m.vy*dt;m.x+=m.vx*dt+Math.sin(now/300+m.y/20)*.3;G.fillStyle=m.gold?'#ffb02060':'#ffe68060';G.fillRect(m.x-4,m.y-4,9,9);G.fillStyle=m.gold?'#ffb020':'#ffe680';G.fillRect(m.x-3,m.y-2,7,5);G.fillRect(m.x-2,m.y-3,5,7);G.fillStyle='#fffbe8';G.fillRect(m.x-1,m.y-1,3,3)}
  // 精灵和碗
  // 小精灵跟着鼠标追过去：跑起来换两帧、一蹦一蹦、身子往前倾，停下来轻轻呼吸，接到光时弹一下
  const prev=dx;dx+=(bx-dx)*Math.min(1,dt*10);jv=(dx-prev)/Math.max(dt,.001);const run=Math.abs(jv)>25;if(Math.abs(jv)>8)jface=jv>0?1:-1;jph+=dt*(run?14:3);
  const hop=run?Math.abs(Math.sin(jph))*7:Math.sin(jph)*1.2,sq=run?(Math.sin(jph)>0?.92:1.08):1+Math.sin(jph)*.03,pop=Math.max(0,1-(now-catchAt)/250),tilt=Math.max(-.25,Math.min(.25,jv/900));
  const FL=246,JS=.7,sp=IMG[run&&Math.sin(jph*.5)>0?'sp-plant-b':'sp-plant-a'],sh=(sp?.naturalHeight*2||40)*JS;   /* V2.59.69 小精灵缩到 0.7 倍，头顶的碗不变 */
  if(sp?.complete){const W=sp.naturalWidth*2*JS*(2-sq)*(1+pop*.15),Hh=sh*sq*(1+pop*.2);G.fillStyle='#00000030';G.beginPath();G.ellipse(dx,FL,22-hop,4,0,0,7);G.fill();
   G.save();G.translate(dx,FL+2-hop);G.rotate(tilt);G.scale(jface,1);G.drawImage(sp,-W/2,-Hh,W,Hh);G.restore();
   if(run&&Math.sin(jph)>.9)for(let k=0;k<3;k++){G.fillStyle='#d9c79e';G.fillRect(dx-jface*(14+k*5),FL-2-k,3,3)}}
  const BY=FL+2-sh*sq-6-hop-pop*6;G.fillStyle='#7a5028';G.fillRect(dx-17,BY,34,2);G.fillStyle='#c98a4a';G.fillRect(dx-16,BY+2,32,4);G.fillRect(dx-13,BY+6,26,3);G.fillStyle='#e6b070';G.fillRect(dx-14,BY+2,10,1);
  const BY2=248-(IMG['sp-plant-a']?.naturalHeight*2||40)*JS-6;motes=motes.filter(m=>{if(m.y>=BY2-4&&m.y<=BY2+6&&Math.abs(m.x-dx)<=17){catchAt=now;
   if(m.bad){st.jl[jarKey]=Math.max(0,mine()-4);st.light=Object.values(st.jl).reduce((a,b)=>a+b,0);combo=0;window.sfx?.poof?.();return false}   /* 接到灰尘团或小甲虫：这瓶的光漏掉 4 点 */
   const gain=m.gold?5:1;st.jl[jarKey]=Math.min(LIGHT_PER_JAR,mine()+gain);combo++;if(combo%5===0)st.jl[jarKey]=Math.min(LIGHT_PER_JAR,mine()+1);st.light=Object.values(st.jl).reduce((a,b)=>a+b,0);window.sfx?.[m.gold?'sparkle':'plop']?.();return false}if(m.y>FL){combo=0;return false}return true});
  jar.querySelector('[data-jl]').textContent=full?'✨ 这个瓶子装满了！去装别的瓶子吧':'✨ '+Math.floor(mine())+' / '+LIGHT_PER_JAR+(combo>=5?' · 连接 '+combo:'');
 }
 // ---------- 打开 / 收起 ----------
 let open=false,drawTimer=null;
 /* ---------- V2.59.69 咖啡精灵引导（对话气泡）：只对 own 模式（新玩家森林开局）生效，进度存 st.tut ----------
    第一阶段（第一次打开）：鹤婆婆的神奇咖啡豆 → 变成咖啡精灵 → 扩建清出 2×2 → 小树桩 → 露水井 → 咖啡田 → 种下咖啡树。
    第二阶段（之后某次打开、豆子够再开垦几格时）：继续扩建（每次 1 格）、豆仓/阳光棱镜/光之瓶的用处、点树桩进地下挖房间。 */
 const guide=document.createElement('div');guide.className='fm-guide';guide.hidden=true;wrap.append(guide);
 const spSrc=()=>IMG['sp-plant-a']?.src||'';
 const GA=[
  {say:'口袋里有什么在发光……是鹤婆婆给你的那颗神奇咖啡豆！',img:'assets/story/item-bean.webp',btn:'拿出来看看',go(){st.ants=[{role:'plant'}];initAnt(st.ants[0],0);cheerT=performance.now()+1800;window.sfx?.sparkle?.();window.sfx?.cheer?.()}},
  {say:'噗！咖啡豆变成了一只小精灵。「你好呀，我是咖啡精灵！这片森林以后就是我们的咖啡农场啦。」',btn:'你好！'},
  {say:'「先在森林里清出一块空地吧。点下面的「扩建」，再点森林里任意一处，就能清出 2×2 的空地（这次免费）。」',until:()=>ownN()>=4},
  {say:'「太棒了！先建一个小树桩——它是我们咖啡精灵的家，累了回来休息；以后还能从树桩往地下挖房间，住更多伙伴。点「规划」，选「小树桩」，放到空地上。」',until:()=>!!st.home},
  {say:'「再建一口露水井。咖啡田要浇水，井离田越近，我们打水跑得越快。在「规划」里选「露水井」放下吧（第一口免费）。」',until:()=>countType('well')>0},
  {say:'「最后开一块咖啡田。咖啡树种在田里，长大结果就能收咖啡豆——豆子能给咖啡车厢做咖啡，也能在站台卖钱。选「咖啡田」放下（第一块免费）。」',until:()=>countType('plot')>0},
  {say:'「我这就去把咖啡种子种下！你看着～」',until:()=>Object.values(st.plots).some(p=>p.planted)},
  {say:'「种好啦！咖啡树长大后我会把豆子收回家。下次来看看，豆子攒多了我再教你怎么把农场建得更大～」',btn:'好的',go(){st.tut=1;save()}}];
 const GB=[
  {say:'「欢迎回来！豆子攒了一些，可以继续扩建啦。点「扩建」，再点空地边上的森林，每次开 1 格。地越大，能种的田越多、收的豆越多。」',until:()=>ownN()>gb0},
  {say:'「再告诉你几样好东西：豆仓能多存豆子；阳光棱镜让我们有更多力气干活；光之瓶能收集阳光，让咖啡树长得更快。豆子够了就在「规划」里建吧。」',btn:'记住了'},
  {say:'「最后一个秘密：点一下小树桩，就能进到地下！在地下挖房间——休息室能多住伙伴，办公室让大家走得更快。试试看吧！」',btn:'好的',go(){st.tut=2;save()}}];
 let gSteps=null,gi=0,gb0=0;
 function gShow(){const s=gSteps?.[gi];if(!s){guide.hidden=true;gSteps=null;return}
  guide.innerHTML=`<img src="${s.img||spSrc()}" alt=""><p>${s.say}</p>${s.btn?`<button type="button" class="fp-btn">${s.btn}</button>`:''}`;guide.hidden=false;window.sfx?.pop?.();
  guide.querySelector('button')?.addEventListener('click',()=>{s.go?.();gi++;gShow()})}
 setInterval(()=>{if(!open||!gSteps)return;const s=gSteps[gi];if(s?.until&&s.until()){s.go?.();gi++;gShow()}},500);
 function gStart(){if(!st.own||gSteps)return;
  if(!st.tut){gSteps=GA;gi=st.ants.length?1:0;if(ownN()>=4)gi=3;if(st.home)gi=4;if(countType('well'))gi=5;if(countType('plot'))gi=6;setTimeout(gShow,900)}
  else if(st.tut===1&&beans()>=cellCost()+8){gSteps=GB;gi=0;gb0=ownN();setTimeout(gShow,900)}}
 function openFarm(){if(open)return;open=true;cheerT=performance.now()+2400;gStart();setTimeout(()=>window.sfx?.cheer?.(),350);wrap.hidden=false;stage.classList.add('farm-open');requestAnimationFrame(()=>wrap.classList.add('on'));hud();
  drawTimer=setInterval(()=>{draw();hud()},66);window.sfx?.open()}
 function closeFarm(){if(!open)return;open=false;guide.hidden=true;gSteps=null;closeJar();wrap.classList.remove('on');stage.classList.remove('farm-open');mode=null;pal.hidden=true;pop.hidden=true;q('[data-mode]').classList.remove('on');clearInterval(drawTimer);setTimeout(()=>{if(!open)wrap.hidden=true},350)}
 q('[data-close]').onclick=closeFarm;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open&&!document.querySelector('.carview:not([hidden])'))closeFarm()});
 // 专注开始时自动收起，不打扰
 let wasFocus=false;
 setInterval(()=>{const pm=window.pomodoro?.state?.(),f=!!(pm&&pm.running&&pm.mode==='focus');if(f&&!wasFocus&&open){closeFarm();toast('开始专注了，农场先收起来，咖啡小精灵会继续干活')}wasFocus=f},1000);
 // 模拟一直在跑（收起时也一样）
 let last=performance.now();
 setInterval(()=>{const now=performance.now(),dt=Math.min(1,(now-last)/1000);last=now;simNow=Date.now();sim(dt)},100);
 let lastHr=new Date().getHours();
 setInterval(()=>{const hr=new Date().getHours();if(hr===lastHr)return;lastHr=hr;if(!H().autosell)return;const P={arabica:3,robusta:2,cacao:4,geisha:9};let got=0,n=0;for(const v in st.bag){const x=st.bag[v]-30;if(x>0){st.bag[v]-=x;n+=x;got+=Math.round(x*P[v]*1.3)}}if(got&&window.cafe){window.cafe.state().coins+=got;window.cafe.save();window.cafe.render?.();toast('咖啡庄园把多出来的 '+n+' 颗豆子卖了 +'+got+' 金币')}save()},5000);
 setInterval(save,15000);addEventListener('beforeunload',save);
 function toast(msg){(window.cafe?.toast||console.log)(msg)}

 // 开发用：数值模拟脚本按秒快进、代替玩家操作（游戏里不调用）
 const _dev={fast(sec){quiet=true;for(let t=0;t<sec;t++){simNow+=1000;sim(1)}quiet=false},now:()=>simNow,place,spend,hatchCost,expandCost,sunCap,countType,cellsOf,inside,
  hatch(role){const k=hatchCost(st.ants.length);if(st.ants.length>=capacity()||st.hatching||!spend(k))return false;st.hatching={role,at:simNow+30e3};return true},
  expand(){const w=st.hi-st.lo,k=expandCost(w);if(w>=COLS||!spend(k))return false;if(st.lo>0)st.lo--;if(st.hi<COLS)st.hi++;return true}};
 window.farm={_dev,HOME,ROOMS,H,colBonus,capacity,spendBeans:spend,save,nightNow,rainNow,seasonAt,IMG,ok,upgradeHome(){const nx=HOME[st.home.lv+1];if(!nx)return false;const cs=window.cafe?.state();if(!cs||cs.coins<nx.cost.coins||st.gold<(nx.cost.gold||0)||Object.values(st.col.rooms).length<nx.rooms||!spend(nx.cost.beans))return false;cs.coins-=nx.cost.coins;st.gold-=nx.cost.gold||0;st.home.lv++;const back=markHome();if(back)setTimeout(()=>toast('房子变大了，占到的建筑已拆掉，退还 '+back+' 颗咖啡豆'),1200);upAt=performance.now();window.cafe.save();window.sfx?.sparkle();setTimeout(()=>window.sfx?.bell(),300);toast('精灵之家升级成了'+nx.name+'！');save();hud();return true},openJar,sell(v,n,price){if(st.bag[v]<n)return false;st.bag[v]-=n;save();return true},open:openFarm,close:closeFarm,isOpen:()=>open,state:()=>st,VARIETY,DRINK_BEAN,beans,
  // 咖啡车厢结账时调用：有对应的自家豆就用掉一颗，返回 {v,name,bonus}
  useBean(order){for(const v of DRINK_BEAN[order]||[])if(st.bag[v]>=CUP_BEANS){st.bag[v]-=CUP_BEANS;const R=H().roast;return {v,name:(R?'烘焙':'')+VARIETY[v].name,bonus:VARIETY[v].bonus*(R?1.5:1)}}return null},
  roastMult:()=>H().roast?1.3:1,home:()=>({...st.home,...H()}),
  beanFor(order){for(const v of DRINK_BEAN[order]||[])if(st.bag[v]>=CUP_BEANS)return VARIETY[v];return null},
  SEASONS,season:()=>SEASONS[seasonAt(Date.now())],reset(){st=fresh(st);st.ants.forEach(initAnt);save()}};
})();
