// Another Me Somewhere · 列车数据：车厢尺寸、挂钩、开口、轮子和默认家具摆放。
// 坐标单位都是车厢图片自身的像素（assets/train/*.webp）。
// shell: 图片尺寸、底架下沿 bottom、左右挂钩 hookL/hookR；由 assets/train/train.json 生成。
// opening: 剖开的室内开口 [x0,y0,x1,y1]，家具只在这个范围内显示。
// cargo: 平板货车上的货物 [名称, 图片, 左边 x, 底边 y, 宽度]。
// wallRect: 后墙位置（只有咖啡车厢和邮政车厢有背景墙） [x0,y0,x1,y1]，背景墙贴在这里，盖住原来的墙面和窗户；wall: 默认背景墙（空表示用车厢原墙）。
// items: 默认家具 [文件名, 左边 x, 底边 y]；pets: 宠物 [种类, 动作, 左边 x, 底边 y, 缩放]。
const TRAIN_SHELLS={"locomotive":{"w":798,"h":471,"bottom":455.7,"hookL":[13.1,328.5],"hookR":[783.9,406.6]},"entertainment":{"w":817,"h":536,"bottom":511.2,"hookL":[13.9,458.9],"hookR":[802.9,460.4]},"living":{"w":816,"h":484,"bottom":457.9,"hookL":[2.3,406.3],"hookR":[802.3,406.9]},"bedroom":{"w":815,"h":486,"bottom":463.4,"hookL":[12.3,414.0],"hookR":[802.9,414.3]},"postal":{"w":813,"h":503,"bottom":477.7,"hookL":[11.7,431.6],"hookR":[801.2,430.4]},"observation":{"w":807,"h":422,"bottom":405.4,"hookL":[10.2,358.5],"hookR":[802.2,359.0]},"cafe":{"w":815,"h":518,"bottom":492.5,"hookL":[12.8,445.4],"hookR":[802.4,446.6]},"greenhouse":{"w":821,"h":459,"bottom":431.5,"hookL":[15.7,384.3],"hookR":[805.4,384.6]},"lab":{"w":812,"h":499,"bottom":476.1,"hookL":[12.2,409.7],"hookR":[790.3,409.7]},"aquarium":{"w": 814, "h": 400, "bottom": 380.0, "hookL": [9.6, 336.3], "hookR": [801.9, 336.3]},"flatbed":{"w":649,"h":128,"bottom":110.2,"hookL":[7.8,72.7],"hookR":[641.0,73.0]}};

// 挂车顺序（开发阶段全部挂上）。unlock: start 初始 / coins 后期金币解锁。
const TRAIN_ALL=['locomotive','bedroom','living','postal','observation','cafe','greenhouse','lab','entertainment','aquarium','flatbed'];
// V2.55.0：玩家可以在火车头菜单里调整车厢顺序、卸下车厢，存在 ams-train-order-v1，刷新后按新顺序编组；火车头固定在最前
const TRAIN_ORDER_KEY='ams-train-order-v1';
/* V2.59.69 车厢要买：一开始只有火车头、咖啡车厢、番茄钟平板车，其余在车厢商店（点火车头）用金币买，越往后越贵（js/cars.js）。
   拥有的车厢存 ams-cars-v1；老存档里已经付钱升级过的观景车厢算已拥有 */
const CARS_KEY='ams-cars-v1',CAR_START=['locomotive','cafe','flatbed'];
const OWNED_CARS=(()=>{try{const o=JSON.parse(localStorage.getItem(CARS_KEY));if(Array.isArray(o))return [...new Set([...CAR_START,...o.filter(k=>TRAIN_ALL.includes(k))])]}catch{}
 const own=[...CAR_START];try{if(JSON.parse(localStorage.getItem('ams-eco-v1')||'{}').up?.observation)own.push('observation')}catch{}try{localStorage.setItem(CARS_KEY,JSON.stringify(own))}catch{}return own})();
const TRAIN_ORDER=(()=>{const own=k=>OWNED_CARS.includes(k);try{const o=JSON.parse(localStorage.getItem(TRAIN_ORDER_KEY));if(Array.isArray(o)&&o[0]==='locomotive'&&o.every(k=>TRAIN_ALL.includes(k)&&own(k))&&new Set(o).size===o.length)return o}catch{}return TRAIN_ALL.filter(own)})();

const TRAIN_CARS={
 locomotive:{name:'火车头',unlock:'start',
  wheels:[[.40,78,'big'],[.62,78,'big'],[.19,46,'small']],chimney:[190,22],rod:[0,1]},
 aquarium:{name:'鱼缸车厢',unlock:'start',tank:[158,112,734,302]},
 flatbed:{name:'平板货车',unlock:'start',wheels:[[.2,34,'small'],[.8,34,'small']],
  cargo:[['clock','train/nixie-clock.webp',81,56,488]]},
 bedroom:{name:'卧室',unlock:'start',opening:[145,125,665,380],
  items:[['rug',330,380],['curtains',316,262],['picture',545,245],['bookshelf',160,372],['plant',255,374],['bed',345,372],['nightstand',575,370]]},
 living:{name:'起居室',unlock:'start',opening:[139,125,674,402],
  items:[['rug',250,411],['floor-lamp',145,399],['sofa',210,391],['armchair',470,397],['cat-tree',585,399],['coffee-table',330,413],['pet-bowls',160,410],['pet-bed',560,406]],
  pets:[['cat','sleep',572,398,.38],['dog','lie',420,412,.38]]},
 postal:{name:'邮政车厢',unlock:'start',opening:[125,145,675,395],wallRect:[180,182,625,355],wall:'postal-letters',
  items:[['sorting-cabinet',140,386],['desk',395,386],['stool',352,390],['parcels',600,392],['mail-sack',132,398]]},
 observation:{name:'观景车厢',unlock:'start',opening:[130,92,690,340],
  items:[['floor-lamp',140,334],['plant',210,334],['sofa',250,334],['tea-table',470,336],['telescope',572,334]]},
 cafe:{name:'咖啡车厢',unlock:'start',opening:[125,137,680,414],wallRect:[190,191,619,369],wall:'cup-display',
  items:[['string-lights',265,200],['counter',135,406],['cake-display',325,410],['chair-left',470,406],['table',520,406],['chair-right',600,406]]},
 greenhouse:{name:'温室',unlock:'coins',opening:[148,125,680,345],
  items:[['hanging-basket',400,278],['plant-stand',155,338],['herb-planter',330,342],['veg-crate',470,344],['hydrangea',560,340]]},
 lab:{name:'实验室',unlock:'coins',opening:[144,180,674,400],
  items:[['workbench',150,392],['capsule-dome',392,392],['brass-machine',480,392],['stool',615,398]]},
 entertainment:{name:'娱乐室',unlock:'start',opening:[140,112,680,432],
  items:[['marquee-sign',515,232],['arcade',150,424],['tv-cart',265,424],['claw-machine',375,424],['library-shelf',480,424],['cushion-pile',300,438]]}
};

/* V2.59.56 车厢升级（大额花销）：观景车厢 → 双层观景车。economy.js 购买后写 ams-eco-v1 的 up 并刷新页面；
   这里在搭列车之前换掉外壳尺寸、图、开口和默认家具（tools/cut_observation2.py 切图，挂钩按原图的量法） */
const CAR_UPGRADES={observation:{name:'双层观景车',price:3000,img:'assets/train/observation-2.webp',
 shell:{w:944,h:626,bottom:595.4,woodTop:535.9,hookL:[16,536.2],hookR:[930.7,536.2]},opening:[167,150,765,514],
 items:[['sofa',185,308],['tea-table',420,310],['plant',525,308],['floor-lamp',175,507],['telescope',300,507],['cushion-round',430,509],['cushion-square',510,509]]}};
try{const up=JSON.parse(localStorage.getItem('ams-eco-v1')||'{}').up||{};for(const k in up){const U=CAR_UPGRADES[k];if(!U||!TRAIN_CARS[k])continue;TRAIN_SHELLS[k]=U.shell;Object.assign(TRAIN_CARS[k],{img:U.img,opening:U.opening,items:U.items,name:U.name})}}catch(e){}

// 背景墙目录与玩家选择（保存在本机浏览器）。
const TRAIN_WALLS=[{id:'',name:'原墙'},{id:'cup-display',name:'咖啡杯展示墙'},{id:'cafe-shelves',name:'咖啡置物墙'},{id:'postal-letters',name:'邮局信件墙'},{id:'brick',name:'红砖墙'},{id:'floral',name:'花朵墙纸'},{id:'starry-books',name:'星空书墙'}];
const trainWalls=(()=>{
 const KEY='ams-walls-v1';let saved={};
 try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){saved={}}
 const listeners=[];
 return {
  get:key=>key in saved?saved[key]:(TRAIN_CARS[key].wall||''),
  set(key,id){saved[key]=id;try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}listeners.forEach(f=>f(key,id))},
  onChange:f=>listeners.push(f),
  // room: the .troom element whose top-left is opening[0..1]
  render(room,key){
   const cfg=TRAIN_CARS[key];room.querySelector('.twall')?.remove();
   const id=this.get(key);if(!id||!cfg.wallRect)return;
   const [x0,y0]=cfg.opening,[a,b,c,d]=cfg.wallRect,w=document.createElement('div');w.className='twall';
   w.style.backgroundImage='url(assets/walls/'+id+'.webp)';if(id==='cup-display'){w.classList.add('cupwall');window.cupWall?.(w)}
   Object.assign(w.style,{left:(a-x0)+'px',top:(b-y0)+'px',width:(c-a)+'px',height:(d-b)+'px'});room.prepend(w);
  }
 };
})();

// 家具目录（每节车厢切好的全部家具，摆放时可以跨车厢使用）
const FURNITURE_CATALOG={
 bedroom:['bed','bookshelf','curtains','nightstand','picture','plant','rug'],
 living:['sofa','armchair','coffee-table','rug','floor-lamp','pet-bed','cat-tree','pet-bowls'],
 postal:['sorting-cabinet','desk','mail-sack','stamp-board','stool','parcels'],
 observation:['sofa','tea-table','telescope','floor-lamp','plant','cushion-square','cushion-round'],
 cafe:['counter','wall-shelves','chalkboard','cake-display','table','chair-left','chair-right','string-lights'],
 greenhouse:['plant-stand','herb-planter','watering-can','hanging-basket','hydrangea','veg-crate'],
 lab:['workbench','crystal-shelf','brass-machine','capsule-dome','cauldron','stool'],
 entertainment:['arcade','tv-cart','library-shelf','claw-machine','gramophone','cushion-pile','marquee-sign']
};
const FURNITURE_NAMES={bed:'床',bookshelf:'书架',curtains:'窗帘',nightstand:'床头柜',picture:'挂画',plant:'绿植',rug:'地毯',sofa:'沙发',armchair:'扶手椅','coffee-table':'茶几','floor-lamp':'落地灯','pet-bed':'宠物窝','cat-tree':'猫爬架','pet-bowls':'食盆','sorting-cabinet':'分拣柜',desk:'书桌','mail-sack':'邮袋','stamp-board':'邮票板',stool:'小凳',parcels:'包裹','tea-table':'茶桌',telescope:'望远镜','cushion-square':'方靠垫','cushion-round':'圆靠垫',counter:'吧台','wall-shelves':'墙架',chalkboard:'小黑板','cake-display':'蛋糕柜',table:'小圆桌','chair-left':'椅子','chair-right':'椅子','string-lights':'串灯','plant-stand':'花架','herb-planter':'香草盆','watering-can':'水壶','hanging-basket':'吊篮',hydrangea:'绣球花','veg-crate':'菜筐',workbench:'工作台','crystal-shelf':'矿石架','brass-machine':'黄铜机器','capsule-dome':'胶囊罩',cauldron:'坩埚',arcade:'街机','tv-cart':'电视游戏机','library-shelf':'大书架','claw-machine':'抓娃娃机',gramophone:'留声机','cushion-pile':'坐垫堆','marquee-sign':'灯牌'};

// 家具摆放（保存在本机浏览器）。每件：{src:'车厢/名字', x:左边, b:底边, flip:是否翻转}，坐标是车厢图片像素。
const trainLayout=(()=>{
 const KEY='ams-layout-v1';let saved={};
 try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){saved={}}
 const listeners=[];
 const defaults=key=>(TRAIN_CARS[key].items||[]).map(([name,x,b])=>({src:key+'/'+name,x,b,flip:false}));
 const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}};
 return {
  get:key=>(saved[key]||defaults(key)).map(o=>({...o})),
  isCustom:key=>!!saved[key],
  set(key,list){saved[key]=list.map(o=>({...o}));persist();listeners.forEach(f=>f(key))},
  reset(key){delete saved[key];persist();listeners.forEach(f=>f(key))},
  onChange:f=>listeners.push(f),
  // 在房间里重建家具（不动宠物和背景墙）；返回家具元素数组
  render(room,key){
   const [x0,,,y1]=TRAIN_CARS[key].opening;room.querySelectorAll('.tfurn:not(.tpet)').forEach(e=>e.remove());
   const firstPet=room.querySelector('.tpet');
   return this.get(key).map((o,i)=>{const f=document.createElement('img');f.src='assets/furniture/'+o.src+'.webp';f.alt='';f.draggable=false;f.className='tfurn'+(o.flip?' flip':'');f.dataset.item=o.src.split('/')[1];f.dataset.idx=i;
    f.style.left=(o.x-x0)+'px';f.style.bottom=(y1-o.b)+'px';room.insertBefore(f,firstPet);return f});
  }
 };
})();

// 12 个时段车站的招牌位置（图片宽高百分比 [左,上,宽,高]）。新车站图放进 assets/stations/station-NN.webp 后在这里登记，未登记的站用默认叠楼车站。
var STATION_SIGNS={"01a":{"main":[35.95,23.25,28.82,14.22]},"01b":{"main":[36.13,22.45,20.12,12.9],"w":1.432},"02a":{"main":[36.38,22.33,27.25,11.1],"next":[90.44,51.07,6.42,6.42]},"02b":{"main":[38.72,35.56,19.99,8.86],"next":[93.95,55.7,4.45,7.83],"w":1.363},"03a":{"main":[32.04,24.8,35.01,9.76]},"03b":{"main":[31.54,27.31,25.56,9.84],"w":1.37},"04a":{"main":[29.05,34.83,40.64,11.37]},"04b":{"main":[34.93,33.94,27.54,9.52],"w":1.476},"05a":{"main":[31.91,16.06,35.46,15.92]},"05b":{"main":[35.27,16.09,23.3,15.79],"w":1.522},"06a":{"main":[30.67,28.23,38.45,16.99]},"06b":{"main":[27.25,24.66,29.1,13.89],"w":1.321},"07a":{"main":[31.71,18.5,37.08,16.87],"next":[2.0,48.57,7.02,9.25]},"07b":{"main":[38.11,19.02,25.42,15.29],"next":[18.83,50.66,4.45,8.11],"w":1.459},"08a":{"main":[32.95,23.12,34.17,14.13],"next":[2.28,52.31,6.42,7.13]},"08b":{"main":[38.02,21.87,22.4,12.4],"w":1.525},"09a":{"main":[32.38,39.32,32.88,10.26]},"09b":{"main":[36.94,37.85,22.66,8.86],"w":1.451},"10a":{"main":[29.43,3.41,41.93,23.85]},"10b":{"main":[30.33,3.33,30.75,21.88],"w":1.364},"11a":{"main":[30.84,21.4,37.97,11.57],"next":[3.07,43.2,5.71,6.86]},"11b":{"main":[27.28,20.34,25.48,10.74],"next":[5.02,41.12,4.23,6.45],"w":1.49},"12a":{"main":[30.97,6.0,37.71,20.43]},"12b":{"main":[35.91,5.47,27.62,19.29],"w":1.365},"2":{"main":[35.22,58.1,29.33,6.15]},"3":{"main":[30.78,33.75,37.11,7.84]},"4":{"main":[27.67,51.25,44.22,9.58]},"5":{"main":[31.78,54.79,36.78,9.15]},"6":{"main":[29.44,48.75,41.11,10.28]},"7":{"main":[31.0,50.14,38.11,9.83]},"8":{"main":[31.44,37.35,37.33,10.87]},"9":{"main":[30.78,62.17,38.22,7.93]},"10":{"main":[31.0,60.28,37.67,7.36]},"11":{"main":[30.78,45.39,38.22,7.38]},"12":{"main":[28.56,49.86,43.0,9.58]}};

// 整点大站（1 点樱花坡 … 12 点云朵站）与番茄钟途经的小站
const HOUR_STATIONS=['樱花坡','枫叶镇','雾湖','蘑菇谷','星星岬','风车村','灯塔湾','苔原','雪松林','晴空岭','萤火渡','云朵站'];
const SMALL_STATIONS=['野菊','松果','小溪','苹果','竹林','石桥','萤草','蒲公英','木屋','风铃','栗子','云杉'];
// V2.55.0 旅途时间：平时等于现实时间；火车头"加速"15 分钟内按 2 倍走，旅途时间往前拨 15 分钟并一直累积。
// 到站、咖啡结账、站台小摊都按旅途时间算。存 ams-journey-v1 {off 已累积毫秒, bs 最近一次加速开始时刻}
const BOOST_MS=15*60e3,BOOST_CD=15*60e3,TEST_SPEED=20;
const journey=(()=>{let j={off:0,bs:0};try{Object.assign(j,JSON.parse(localStorage.getItem('ams-journey-v1'))||{})}catch{}
 const save=()=>{try{localStorage.setItem('ams-journey-v1',JSON.stringify(j))}catch{}};
 const offset=(t=Date.now())=>j.off+(j.bs?Math.max(0,Math.min(t-j.bs,BOOST_MS)):0);
 const boostLeft=(t=Date.now())=>j.bs?Math.max(0,j.bs+BOOST_MS-t):0;
 const readyIn=(t=Date.now())=>j.bs?Math.max(0,j.bs+BOOST_MS+BOOST_CD-t):0;
 /* V2.59.67 测试模式（设置抽屉开关）：旅途时间 20 倍速，3 分钟到一站；j.test={r:开启时的现实时刻,j:开启时的旅途时刻}。
    关掉时把当时的旅途时刻折算进 off，时间接着走不倒退 */
 const now=()=>j.test?j.test.j+(Date.now()-j.test.r)*TEST_SPEED:Date.now()+offset();
 const setTest=on=>{if(!!j.test===!!on)return;if(on){j.test={r:Date.now(),j:now()}}else{const n=now();j.test=null;j.off=n-Date.now();j.bs=0}save()};
 return {now,testing:()=>!!j.test,setTest,offset,boostLeft,readyIn,boosting:t=>boostLeft(t)>0,
  start(t=Date.now()){if(readyIn(t)>0)return false;j.off=offset(t);j.bs=t;save();return true}};
})();
const journeyNow=()=>journey.now();
// "一天"：正常按本地日历；测试模式下列车跑完一圈 12 站（12 个旅途小时，约 36 分钟）就算一天。家书、习惯、今日特色站都用它
const amsDay=(ts=journeyNow())=>journey.testing()?Math.floor(ts/(12*36e5)):Math.floor((ts-new Date(ts).getTimezoneOffset()*60000)/864e5);
const hourIndex=(d=new Date(journeyNow()))=>(d.getHours()+11)%12;
