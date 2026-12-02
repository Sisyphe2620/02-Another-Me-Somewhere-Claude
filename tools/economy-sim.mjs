// 数值模拟：node tools/economy-sim.mjs 200（需本地起 http.server 8803 并装好 playwright）
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const HOURS=+process.argv[2]||2;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='log'&&m.text().startsWith('SIM'))console.log(m.text())});
await p.route('**/cdn.jsdelivr.net/**',r=>r.abort());await p.clock.install({time:new Date('2026-12-02T09:00:00')});
await p.goto('http://127.0.0.1:8803/sticker-lab-02.html',{waitUntil:'load'});await p.evaluate(()=>localStorage.clear());await p.reload({waitUntil:'load'});await p.waitForTimeout(6000);
await p.clock.pauseAt(new Date('2026-12-02T09:10:00'));
await p.evaluate(()=>{window.__log=[];window.__t0=farm._dev.now()});
const t0=Date.now();
for(let h=0;h<HOURS;h++){
 await p.evaluate(h=>{const F=farm,D=F._dev,s=F.state(),C=cafe,log=(m)=>__log.push([(D.now()-__t0)/36e5,m]);
  const key=(c,r)=>c+','+r;
  for(let m=0;m<60;m++){D.fast(60);
   const beans=()=>Object.values(s.bag).reduce((a,b)=>a+b,0),coins=()=>C.state().coins;
   // 升级房子
   if(F.upgradeHome())log('房子升到 '+(s.home.lv+1)+' 级 '+F.HOME[s.home.lv].name);
   // 挖房间（够下一级要求为止，再多挖一些到 depth）
   const nx=F.HOME[s.home.lv+1],R=s.col.rooms,nR=Object.keys(R).length,dc=Math.round(8+3*nR+.35*nR*nR);
   if((nx?nR<nx.rooms:nR<30)&&beans()>=dc+15){const depth=Math.min(14,F.H().depth);let best=null;
    for(let r=0;r<depth;r++)for(let c=0;c<6;c++){if(R[key(c,r)])continue;if(![[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>R[key(c+a,r+b)]))continue;const sc=r*10+Math.abs(c-2);if(!best||sc<best.sc)best={c,r,sc}}
    if(best&&D.spend(dc)){const n={rest:0,office:0,play:0,store:0};Object.values(R).forEach(t=>n[t]++);const t=n.rest<=n.office?'rest':(s.home.lv>=2&&n.store<n.play)?'store':n.office<=n.play?'office':'play';R[key(best.c,best.r)]=t;log('挖房间 #'+(nR+1)+' '+t)}}
   // 孵化
   const cnt=r=>s.ants.filter(a=>a.role===r).length,want={plant:1,water:1,haul:1.6};
   if(!s.hatching&&s.ants.length<F.capacity()&&beans()>=D.hatchCost(s.ants.length)+10){const role=Object.keys(want).sort((a,b)=>cnt(a)/want[a]-cnt(b)/want[b])[0];if(D.hatch(role))log('孵化 '+role+' → '+(s.ants.length+1)+' 只')}
   // 田
   const plots=D.countType('plot');
   if(plots<s.ants.length*3&&beans()>=6+10){let best=null;const silo=D.cellsOf('silo')[0];for(let r=0;r<6;r++)for(let c=s.lo;c<s.hi;c++){if(s.g[r][c]!=='grass'||r===3)continue;const d=Math.abs(c-silo.c)+Math.abs(r-silo.r);if(!best||d<best.d)best={c,r,d}}
    if(best){D.place('plot',best.c,best.r)}else if(beans()>=D.expandCost(s.hi-s.lo)+10&&D.expand()){for(let r=0;r<6;r++){if(r===3){s.g[r][s.lo]='path';s.g[r][s.hi-1]='path'}}log('扩建到 '+(s.hi-s.lo)+' 列')}}
   // 棱镜
   if(s.sun<2&&D.countType('prism')<1+plots/8&&beans()>=18+10){let c0=null;for(let c=s.hi-1;c>=s.lo&&!c0;c--)for(const r of [0,5])if(s.g[r][c]==='grass'){c0={c,r};break}if(c0){D.place('prism',c0.c,c0.r);log('建棱镜 → '+D.countType('prism'))}}
   // 解锁品种
   if(!s.seeds.includes('cacao')&&beans()>=40+40){D.spend(40);s.seeds.push('cacao');log('解锁可可')}
   if(!s.seeds.includes('geisha')&&s.gold>=1&&beans()>=80+40){D.spend(80);s.gold--;s.seeds.push('geisha');log('解锁瑰夏')}
  }
  C.settle('x');C.board(h%12);
  // 到站卖豆：上限 60 + 5×储藏室，先卖本站想要的，留 30 颗
  {const P={arabica:1.5,robusta:1,cacao:2,geisha:4},W=['arabica','robusta','geisha','cacao','geisha','arabica','robusta','cacao','arabica','geisha','cacao','robusta'][h%12];let cap=40+5*Object.values(s.col.rooms).filter(t=>t==='store').length;const nx2=F.HOME[s.home.lv+1],keep=nx2?nx2.cost.beans:0;const tot=Object.values(s.bag).reduce((a,b)=>a+b,0);if(tot<=keep)cap=0;else cap=Math.min(cap,tot-keep);
   for(const v of [W,'geisha','cacao','arabica','robusta']){const n=Math.max(0,Math.min(cap,s.bag[v]));if(!n)continue;s.bag[v]-=n;cap-=n;C.state().coins+=Math.round(P[v]*(v===W?2:1)*F.roastMult()*F.colBonus().sell*n)}}
  __log.push([(D.now()-__t0)/36e5,'HOUR beans='+Object.values(s.bag).reduce((a,b)=>a+b,0)+' coins='+C.state().coins+' ants='+s.ants.length+' plots='+D.countType('plot')+' sun='+Math.round(s.sun)+'/'+D.sunCap()+' gold='+s.gold+' total='+s.total+' lv='+(s.home.lv+1)+' rooms='+Object.keys(s.col.rooms).length]);
 },h);
}
const L=await p.evaluate(()=>__log);
for(const [t,m] of L)console.log(t.toFixed(2).padStart(6),m);
console.log('wall',((Date.now()-t0)/1000).toFixed(1),'s',errs);await b.close();
