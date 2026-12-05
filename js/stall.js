// Another Me Somewhere · 手账「咖啡」页：站外小摊。
// 列车停在整点大站时，翻到手账咖啡页就能开张：右页平铺一块俯视的小地面，树、摊位、桌椅、过客像立体书一样立起来。
// 过客是代码画的符号小人（部件随机拼装）；点单出现在手账下方的小摊栏里，点一下递咖啡收钱。摊位 5 级可升级。
// 正式美术放 assets/stall/<名字>.webp，没有就用这里代码画的占位图。存储键 ams-stall-v1。
(()=>{
 const KEY='ams-stall-v1',CH=chapters.findIndex(c=>c.keys.includes('cafe'));if(CH<0)return;
 let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch{}S=Object.assign({lv:0,total:0,sold:{},earned:0},S||{});
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
 const LV=[
  {k:'bike',queue:1,menu:1,tables:0,mult:1,cost:0},{k:'tricycle',queue:2,menu:3,tables:1,mult:1.15,cost:300},
  {k:'teapot',queue:2,menu:3,tables:2,mult:1.3,cost:900},{k:'beetle',queue:3,menu:5,tables:2,mult:1.45,cost:2500},
  {k:'balloon',queue:4,menu:6,tables:3,mult:1.6,cost:6000,gold:3}];
 Object.assign(I18N.zh,{'sl.title':'站外小摊','sl.lv.bike':'自行车咖啡','sl.lv.tricycle':'大咖啡杯三轮车','sl.lv.teapot':'茶壶小木屋拖车','sl.lv.beetle':'甲虫老爷车','sl.lv.balloon':'热气球咖啡馆',
  'sl.open':'营业中 · {s}','sl.openBtn':'在{st}开张','sl.closed':'列车停在整点大站时才能开张。下一站：{h} 点 {st}','sl.wait':'等客人来…','sl.close':'收摊','sl.up':'升级成{n} · {c}','sl.max':'已经是最好的摊位了',
  'sl.sold':'这站卖出 {n} 杯 · 一共 {t} 杯','sl.serve':'递给 TA','sl.left':'客人等不及走了','sl.got':'+{c} 金币','sl.done':'收摊啦，这一站卖出 {n} 杯','sl.noCoins':'金币不够','sl.upDone':'摊位升级成{n}！',
  'sl.scene.lake':'湖边一角','sl.scene.sakura':'樱花道口','sl.note':'站外小摊','sl.noteLv':'第 {n} 级 · {name}','sl.noteMenu':'今日菜单','sl.noteNext':'下一级：{n}'});
 Object.assign(I18N.en,{'sl.title':'Pop-up Stall','sl.lv.bike':'Coffee Bicycle','sl.lv.tricycle':'Big-Cup Tricycle','sl.lv.teapot':'Teapot Cabin Cart','sl.lv.beetle':'Beetle Café Car','sl.lv.balloon':'Balloon Café',
  'sl.open':'Open · {s}','sl.openBtn':'Open at {st}','sl.closed':'You can open when the train stops at an hourly station. Next: {st} at {h}:00','sl.wait':'Waiting for customers…','sl.close':'Close','sl.up':'Upgrade to {n} · {c}','sl.max':'Best stall reached',
  'sl.sold':'{n} cups here · {t} in total','sl.serve':'Serve','sl.left':'A customer gave up waiting','sl.got':'+{c} coins','sl.done':'Closed. {n} cups sold at this stop','sl.noCoins':'Not enough coins','sl.upDone':'Your stall is now a {n}!',
  'sl.scene.lake':'Lakeside Corner','sl.scene.sakura':'Sakura Crossing','sl.note':'Pop-up Stall','sl.noteLv':'Level {n} · {name}','sl.noteMenu':'Today\'s menu','sl.noteNext':'Next: {n}'});
 // ---------- 占位图（代码画，正式图到了自动替换）----------
 const cv=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const g=c.getContext('2d');g.scale(2,2);g.lineJoin=g.lineCap='round';fn(g,w,h);return c.toDataURL()};
 const OUT='#4a3020';
 // 先描一圈白色贴纸边，再画本体
 const sticker=(g,draw)=>{g.save();g.strokeStyle='#fff';g.lineWidth=9;g.fillStyle='#fff';draw(true);g.restore();g.save();g.strokeStyle=OUT;g.lineWidth=1.6;draw(false);g.restore()};
 const blob=(g,x,y,r,c,edge)=>{g.beginPath();g.arc(x,y,r,0,7);if(edge){g.fill();g.stroke()}else{g.fillStyle=c;g.fill();g.stroke()}};
 const rect=(g,x,y,w,h,c,edge,r=4)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(edge){g.fill();g.stroke()}else{g.fillStyle=c;g.fill();g.stroke()}};
 const PH={
  'g-lake':(g,w,h)=>{g.fillStyle='#efe3c4';g.beginPath();g.roundRect(4,4,w-8,h-8,26);g.fill();g.fillStyle='#9cc47a';g.beginPath();g.roundRect(14,14,w-28,h-28,22);g.fill();
   g.fillStyle='#7ab0c8';g.beginPath();g.moveTo(14,h*.55);g.bezierCurveTo(w*.3,h*.5,w*.48,h*.72,w*.44,h-14);g.lineTo(36,h-14);g.quadraticCurveTo(14,h-14,14,h-36);g.fill();
   g.strokeStyle='#cfe6ee';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();g.arc(w*.12+i*22,h*.72+(i%2)*20,7,3.6,5.8);g.stroke()}
   g.fillStyle='#b88a5a';for(let i=0;i<4;i++)g.fillRect(w*.3+i*9,h*.66,7,h*.18);
   g.strokeStyle='#d8bf8a';g.lineWidth=10;g.beginPath();g.moveTo(w*.52,h-14);g.bezierCurveTo(w*.6,h*.6,w*.85,h*.55,w-14,h*.3);g.stroke();
   for(let i=0;i<40;i++){g.fillStyle=['#fff6d0','#f2b8c8','#c8d8ff'][i%3];g.beginPath();g.arc(30+((i*67)%(w-60)),30+((i*41)%(h*.45)),2,0,7);g.fill()}},
  'g-sakura':(g,w,h)=>{g.fillStyle='#efe3c4';g.beginPath();g.roundRect(4,4,w-8,h-8,26);g.fill();g.fillStyle='#c9c4bc';g.beginPath();g.roundRect(14,14,w-28,h-28,22);g.fill();
   g.fillStyle='#e8d6b8';g.fillRect(14,14,w*.38,h-28);g.fillStyle='#a8c890';g.beginPath();g.roundRect(18,18,w*.3,h*.28,14);g.fill();
   g.save();g.translate(w*.55,h*.5);g.rotate(-.5);g.fillStyle='#9a8a7a';g.fillRect(-w,-16,w*2,32);g.fillStyle='#7a5a3a';for(let x=-w;x<w;x+=12)g.fillRect(x,-20,6,40);g.fillStyle='#8a8a92';g.fillRect(-w,-12,w*2,3);g.fillRect(-w,9,w*2,3);g.restore();
   g.fillStyle='#fff';for(let i=0;i<6;i++)g.fillRect(w*.62+i*14,h*.76,8,h*.16);
   for(let i=0;i<70;i++){g.fillStyle=i%2?'#f6c2d0':'#fbd8e2';g.beginPath();g.ellipse(24+((i*53)%(w-48)),24+((i*37)%(h-48)),2.6,1.6,i,0,7);g.fill()}},
  tree:(g,w,h)=>sticker(g,e=>{rect(g,w*.44,h*.55,w*.12,h*.42,'#8a5a34',e,3);blob(g,w*.5,h*.38,w*.32,'#6fae5a',e);blob(g,w*.3,h*.48,w*.2,'#7cbc62',e);blob(g,w*.7,h*.46,w*.2,'#62a04e',e)}),
  bush:(g,w,h)=>sticker(g,e=>{blob(g,w*.35,h*.6,h*.3,'#6fae5a',e);blob(g,w*.62,h*.55,h*.34,'#7cbc62',e);if(!e)for(let i=0;i<6;i++)blob(g,w*.3+i*8,h*.45+(i%2)*10,4,'#8fb0e8',false)}),
  reeds:(g,w,h)=>sticker(g,e=>{for(let i=0;i<5;i++){g.beginPath();g.moveTo(w*.2+i*w*.15,h);g.lineTo(w*.25+i*w*.13,h*.2);if(e)g.stroke();else{g.strokeStyle='#6a9a4a';g.lineWidth=3;g.stroke();g.lineWidth=1.6;g.strokeStyle=OUT}rect(g,w*.22+i*w*.13,h*.18,5,14,'#8a5a30',e,2)}}),
  boat:(g,w,h)=>sticker(g,e=>{g.beginPath();g.moveTo(4,h*.35);g.lineTo(w-4,h*.35);g.quadraticCurveTo(w*.8,h-4,w*.5,h-4);g.quadraticCurveTo(w*.2,h-4,4,h*.35);if(e){g.fill();g.stroke()}else{g.fillStyle='#c08850';g.fill();g.stroke()}}),
  bench:(g,w,h)=>sticker(g,e=>{rect(g,4,h*.2,w-8,h*.22,'#b07a48',e);rect(g,4,h*.5,w-8,h*.16,'#b07a48',e);rect(g,10,h*.6,6,h*.38,'#5a4a3a',e,2);rect(g,w-16,h*.6,6,h*.38,'#5a4a3a',e,2)}),
  lamp:(g,w,h)=>sticker(g,e=>{rect(g,w*.42,h*.2,w*.16,h*.78,'#3a3a4a',e,3);rect(g,w*.22,h*.06,w*.56,h*.16,'#ffe9a0',e,6);blob(g,w*.5,h*.42,w*.22,'#e88aa0',e)}),
  ducks:(g,w,h)=>sticker(g,e=>{blob(g,w*.3,h*.6,h*.3,'#fff6d8',e);blob(g,w*.42,h*.36,h*.16,'#6a9a5a',e);blob(g,w*.72,h*.66,h*.26,'#fff6d8',e)}),
  sign:(g,w,h)=>sticker(g,e=>{rect(g,w*.44,h*.3,w*.12,h*.68,'#8a5a34',e,2);rect(g,4,h*.06,w-8,h*.34,'#d8b07a',e,4);if(!e){g.fillStyle='#7a4a24';g.beginPath();g.roundRect(w*.36,h*.14,w*.28,h*.18,3);g.fill()}}),
  sakura:(g,w,h)=>sticker(g,e=>{rect(g,w*.45,h*.5,w*.1,h*.48,'#7a4a34',e,3);blob(g,w*.5,h*.34,w*.3,'#f6b8c8',e);blob(g,w*.26,h*.42,w*.2,'#f8c8d6',e);blob(g,w*.74,h*.4,w*.21,'#f2a8bc',e)}),
  gate:(g,w,h)=>sticker(g,e=>{rect(g,w*.2,h*.1,w*.14,h*.88,'#f4f0e6',e,2);rect(g,4,h*.12,w*.5,h*.18,'#3a3a3a',e,6);if(!e){blob(g,w*.14,h*.21,5,'#e84a3a',false);blob(g,w*.42,h*.21,5,'#e84a3a',false)}rect(g,w*.3,h*.62,w*.66,h*.08,'#f2d23a',e,2)}),
  vending:(g,w,h)=>sticker(g,e=>{rect(g,4,4,w-8,h-8,'#f4f4f0',e,6);if(!e)for(let r=0;r<3;r++)for(let c=0;c<4;c++)rect(g,10+c*(w-20)/4,12+r*16,(w-28)/4,12,['#e84a3a','#4a8ae8','#f2c23a','#5ab86a'][(r+c)%4],false,2)}),
  postbox:(g,w,h)=>sticker(g,e=>{rect(g,w*.36,h*.6,w*.28,h*.38,'#3a3a3a',e,2);rect(g,w*.12,h*.06,w*.76,h*.6,'#d8382c',e,w*.38)}),
  pole:(g,w,h)=>sticker(g,e=>{rect(g,w*.4,4,w*.2,h-8,'#9a7a5a',e,2);rect(g,w*.12,h*.18,w*.76,6,'#7a5a3a',e,2);rect(g,w*.2,h*.3,w*.6,h*.14,'#8a8a92',e,3)}),
  bicycle:(g,w,h)=>sticker(g,e=>{blob(g,w*.22,h*.66,h*.3,'#e8e4dc',e);blob(g,w*.78,h*.66,h*.3,'#e8e4dc',e);if(!e){g.strokeStyle='#4a8ab8';g.lineWidth=3;g.beginPath();g.moveTo(w*.22,h*.66);g.lineTo(w*.45,h*.36);g.lineTo(w*.78,h*.66);g.moveTo(w*.45,h*.36);g.lineTo(w*.7,h*.3);g.stroke()}rect(g,w*.7,h*.12,w*.22,h*.2,'#c89a5a',e,3)}),
  tram:(g,w,h)=>sticker(g,e=>{rect(g,4,h*.14,w-8,h*.78,'#4a8a6a',e,10);rect(g,4,h*.56,w-8,h*.36,'#f2ead2',e,6);if(!e)for(let i=0;i<4;i++)rect(g,14+i*(w-28)/4,h*.24,(w-40)/4,h*.26,'#fff2c0',false,3)}),
  lantern:(g,w,h)=>sticker(g,e=>{rect(g,w*.3,h*.55,w*.4,h*.43,'#a8a49a',e,2);rect(g,w*.14,h*.3,w*.72,h*.3,'#c8c4b8',e,4);rect(g,w*.08,h*.08,w*.84,h*.22,'#9a968a',e,8)}),
  table:(g,w,h)=>sticker(g,e=>{blob(g,w*.5,h*.3,w*.3,'#f2e6c8',e);rect(g,w*.46,h*.3,w*.08,h*.66,'#5a4a3a',e,2);rect(g,4,h*.45,w*.18,h*.5,'#c08a5a',e,3);rect(g,w-4-w*.18,h*.45,w*.18,h*.5,'#c08a5a',e,3)}),
  // 五级摊位（占位）
  bike:(g,w,h)=>sticker(g,e=>{blob(g,w*.2,h*.72,h*.24,'#efe8dc',e);blob(g,w*.8,h*.72,h*.24,'#efe8dc',e);rect(g,w*.08,h*.22,w*.4,h*.38,'#c8964a',e,10);rect(g,w*.58,h*.3,w*.3,h*.22,'#d8b07a',e,6);if(!e){g.strokeStyle='#4a6a8a';g.lineWidth=3;g.beginPath();g.moveTo(w*.2,h*.72);g.lineTo(w*.5,h*.56);g.lineTo(w*.8,h*.72);g.stroke();for(let i=0;i<4;i++)blob(g,w*.62+i*8,h*.24,3,'#fff',false)}}),
  tricycle:(g,w,h)=>sticker(g,e=>{blob(g,w*.15,h*.8,h*.17,'#efe8dc',e);blob(g,w*.62,h*.8,h*.17,'#efe8dc',e);blob(g,w*.88,h*.8,h*.17,'#efe8dc',e);g.beginPath();g.moveTo(w*.04,h*.36);g.lineTo(w*.72,h*.36);g.quadraticCurveTo(w*.66,h*.8,w*.38,h*.78);g.quadraticCurveTo(w*.1,h*.8,w*.04,h*.36);if(e){g.fill();g.stroke()}else{g.fillStyle='#f6efe2';g.fill();g.stroke()}g.beginPath();g.moveTo(w*.38,h*.3);g.lineTo(w*.38,h*.06);if(!e)g.stroke();g.beginPath();g.arc(w*.38,h*.12,w*.22,Math.PI,0);if(e){g.fill();g.stroke()}else{g.fillStyle='#e8a0a0';g.fill();g.stroke()}}),
  teapot:(g,w,h)=>sticker(g,e=>{rect(g,4,h*.74,w-8,h*.1,'#9a6a3a',e,2);blob(g,w*.18,h*.9,h*.08,'#5a4a3a',e);blob(g,w*.82,h*.9,h*.08,'#5a4a3a',e);blob(g,w*.48,h*.48,h*.3,'#e8d4b0',e);rect(g,w*.78,h*.2,w*.08,h*.3,'#a87a4a',e,3);g.beginPath();g.arc(w*.48,h*.3,h*.22,Math.PI,0);if(e){g.fill();g.stroke()}else{g.fillStyle='#b05a3a';g.fill();g.stroke()}if(!e){blob(g,w*.48,h*.48,7,'#ffe9a0',false);rect(g,w*.3,h*.56,w*.36,h*.12,'#7a4a24',false,2)}}),
  beetle:(g,w,h)=>sticker(g,e=>{g.beginPath();g.ellipse(w*.5,h*.6,w*.44,h*.3,0,Math.PI,0);g.lineTo(w*.94,h*.74);g.lineTo(w*.06,h*.74);g.closePath();if(e){g.fill();g.stroke()}else{g.fillStyle='#7ab0a0';g.fill();g.stroke()}blob(g,w*.24,h*.78,h*.12,'#e8c88a',e);blob(g,w*.76,h*.78,h*.12,'#e8c88a',e);g.beginPath();g.ellipse(w*.5,h*.16,w*.16,h*.1,0,0,7);if(e){g.fill();g.stroke()}else{g.fillStyle='#7a4a24';g.fill();g.stroke()}if(!e)rect(g,w*.3,h*.42,w*.18,h*.14,'#fff2c0',false,4)}),
  balloon:(g,w,h)=>sticker(g,e=>{blob(g,w*.5,h*.3,w*.3,'#f2e2c8',e);if(!e){g.fillStyle='#b07a4a';g.beginPath();g.moveTo(w*.5,h*.38);g.bezierCurveTo(w*.36,h*.24,w*.42,h*.16,w*.5,h*.24);g.bezierCurveTo(w*.58,h*.16,w*.64,h*.24,w*.5,h*.38);g.fill();g.beginPath();g.moveTo(w*.3,h*.5);g.lineTo(w*.38,h*.68);g.moveTo(w*.7,h*.5);g.lineTo(w*.62,h*.68);g.stroke()}rect(g,w*.32,h*.66,w*.36,h*.3,'#c89a5a',e,4)}),
 };
 const SIZE={};
 const ph=(name,w,h)=>{SIZE[name]=[w,h];return cv(w,h,PH[name])};
 // ---------- 场景布局（右页，单位：页面像素）----------
 // row：0 后排 1 中排 2 前排；x/y 是贴纸左上角，y+h 是它立在纸面上的那条线
 // 横跨左右两页（整个跨页宽 970，左页 0–485，右页 485–970；y 是从书页上边往下量）。地面一张宽图，左右两页各铺一半。
 // 贴纸不要跨过中缝。场景里的东西用 [名字, 底边中心 x, 底边 y, 高, row]，宽度按图的比例算；row：0 后排 1 中排 2 前排
 const GUT=485;
 const ART={"table":[420,342],"stool":[296,328],"parasol":[397,420],"chalkboard":[387,375],"flowercrate":[420,384],"milkcan":[252,394],"beansack":[420,256],"lightpost":[420,280],"sakura":[417,457],"gate":[385,451],"vending":[319,408],"postbox":[310,424],"pole":[325,471],"bicycle":[409,319],"tram":[426,442],"lantern":[299,441],"tree":[398,477],"bush":[355,290],"boat":[358,273],"bench":[390,295],"lamp":[300,470],"sign":[325,432],"ducks":[421,295],"reeds":[340,414],"stall-bike":[720,641],"stall-tricycle":[720,556],"stall-teapot":[720,573],"stall-beetle":[720,498],"stall-balloon":[620,720],"g-sakura":[1800,911],"g-lake":[1800,799]}; // assets/stall 里已有的正式图和它们的尺寸（切图脚本生成）
 // 构图：大、中、小三层错落。
 // 小摊位（自行车、三轮、茶壶拖车）：一棵大树是最高的一层，摊位在树下当中间层，周围摆小道具。
 // 大摊位（甲虫车、热气球）：摊位自己是最大的主体，大树退到左页后面当背景，其他东西比它小。
 // 坐标：整个跨页宽 970（左页 0–485，右页 485–970），y 从书页上边往下量；[名字, 底边中心 x, 底边 y, 高, row]
 const SCENES={
  sakura:{ground:[24,40,922],
   anchor:{small:['sakura',735,214,410],big:['sakura',140,232,300]},
   items:[['tram',175,362,180,1],['gate',392,264,160,0],['lantern',80,486,90,2],['postbox',430,494,104,2],['pole',470,190,170,0]],
   props:[['chalkboard',866,358,88,2],['flowercrate',566,252,62,1],['beansack',836,376,52,2],['milkcan',905,252,62,1],['vending',930,196,140,0]],
   stall:{small:[728,344],big:[728,360]},me:[598,348,118],tables:[[580,470,84],[880,476,84],[730,490,84]],walk:{y:372,door:930,q:640}},
  lake:{ground:[24,58,922],
   anchor:{small:['tree',742,232,400],big:['tree',150,244,320]},
   items:[['bush',318,166,100,0],['sign',430,262,110,1],['reeds',66,306,120,1],['boat',130,444,78,2],['ducks',340,458,70,2],['lightpost',470,346,100,1]],
   props:[['chalkboard',872,382,88,2],['flowercrate',592,250,60,1],['beansack',842,398,52,2],['lamp',910,256,170,0]],
   stall:{small:[730,362],big:[730,372]},me:[608,366,118],tables:[[590,452,84],[880,454,84],[740,468,84]],walk:{y:362,door:930,q:640}}};
 const STALL_H=[250,268,290,330,430];
 const BIG=lv=>lv>=3;
 // ---------- 在手账里建贴纸 ----------
 const made=[];
 function mk(key,src,x,y,w,h,row,flat,side){
  if(!side){side=x+w/2<GUT?'left':'right';if(side==='right')x-=GUT}
  const a={key,side,x,y,w,h,src,row,flat,stall:true};
  const card=document.createElement('div');card.className='card sl-card';Object.assign(card.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  const im=document.createElement('img');im.src=src;im.alt='';card.append(im);$(side).append(card);a.el=card;a.img=im;assets.push(a);made.push(a);return a}
 function setSrc(a,src){a.src=src;a.img.src=src;if(three?.retex)three.retex(a,src)}
 // 接地阴影：平躺在纸面上的一块柔和椭圆
 const SHADOW=cv(100,30,(g,w,h)=>{const r=g.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2);r.addColorStop(0,'rgba(60,40,20,.38)');r.addColorStop(1,'rgba(60,40,20,0)');g.save();g.scale(1,h/w);g.fillStyle=r;g.beginPath();g.arc(w/2,w/2,w/2,0,7);g.fill();g.restore()});
 // 放一张立起来的贴纸（带影子）：有正式图就按图的比例定宽，没有就用占位图。返回 [贴纸, 影子]
 function put(key,art,cx,bottom,h,row,phName,phAr=1,src){const d=ART[art],ar=src?phAr:d?d[0]/d[1]:phAr,w=Math.round(h*ar);
  const sw=Math.round(w*.8),sh=Math.max(12,Math.round(sw*.22)),sd=mk(key+'-sh',SHADOW,Math.round(cx-sw/2),bottom-sh*.6,sw,sh,0,true);
  const a=mk(key,src||(d?'assets/stall/'+art+'.webp':ph(phName,w,h)),Math.round(cx-w/2),bottom-h,w,h,row,false);a.shadow=sd;return a}
 const both=a=>[a.key,a.shadow.key];
 const byScene={},stalls={},tables={},anchors={},mes={};
 for(const [sk,sc] of Object.entries(SCENES)){const keys=[];
  const [gx,gy,gw]=sc.ground,gd=ART['g-'+sk],gh=Math.round(gd?gw*gd[1]/gd[0]:420),gsrc=gd?'assets/stall/g-'+sk+'.webp':ph('g-'+sk,gw,gh);
  const gl=mk('sl-'+sk+'-gl',gsrc,gx,gy,GUT-gx,gh,0,true,'left'),gr=mk('sl-'+sk+'-gr',gsrc,0,gy,gx+gw-GUT,gh,0,true,'right');
  // 一张宽图分给两页：左页显示左半，右页显示右半
  const lf=(GUT-gx)/gw;gl.crop=[0,lf];gr.crop=[lf,1];for(const a of [gl,gr]){a.el.classList.add('sl-half');a.img.style.width=(100/(a.crop[1]-a.crop[0]))+'%';a.img.style.marginLeft=(-a.crop[0]/(a.crop[1]-a.crop[0])*100)+'%'}
  keys.push(gl.key,gr.key);
  for(const [n,cx,b,h,row] of [...sc.items,...sc.props])keys.push(...both(put('sl-'+sk+'-'+n,n,cx,b,h,row,n in PH?n:'sign')));
  anchors[sk]={};for(const z of ['small','big']){const [n,cx,b,h]=sc.anchor[z];anchors[sk][z]=put('sl-'+sk+'-anchor-'+z,n,cx,b,h,0,n)}
  stalls[sk]=LV.map((L,i)=>{const [cx,b]=sc.stall[BIG(i)?'big':'small'];return put('sl-'+sk+'-stall'+i,'stall-'+L.k,cx,b,STALL_H[i],1,L.k,.95)});
  tables[sk]=sc.tables.map(([cx,b,h],i)=>put('sl-'+sk+'-table'+i,['table','parasol','table'][i],cx,b,h,2,'table'));
  // 你自己：开场选的形象，站在柜台前做咖啡
  const form=(()=>{try{return JSON.parse(localStorage.getItem('ams-story-v1'))?.form}catch{}})(),fd=typeof FORM_ART!=='undefined'&&FORM_ART[form]?.brew;
  if(fd){const [cx,b,h]=sc.me;mes[sk]=put('sl-'+sk+'-me','',cx,b,h,2,'',fd[0]/fd[1],'assets/me/'+form+'/brew.webp')}
  byScene[sk]=keys}
 // ---------- 符号小人 ----------
 const SKIN=['#f3dcc6','#e8c4a0','#c89a74','#9a6a4a'],CLOTH=['#e88a6a','#6aa0d8','#f2c45a','#8ac07a','#b48ad8','#f2a0b8','#5a6a8a','#d8d0c0','#c86a5a','#4a9a9a'];
 const HAT=['none','beanie','cap','beret','bucket','bow','none'],ACC=['none','scarf','bag','umbrella','dog','book','none','balloon'];
 function personSrc(seed){let k=seed;const r=n=>{k=(k*1103515245+12345)>>>0;return k%n};
  const skin=SKIN[r(4)],cl=CLOTH[r(10)],c2=CLOTH[r(10)],hat=HAT[r(7)],acc=ACC[r(8)],tall=.9+r(3)*.08,eyes=r(3)>0;
  return cv(46,70,(g,w,h)=>{const bx=w*.5,hy=h*(.3-(tall-.9)),by=h*.94;
   const shape=e=>{
    if(acc==='balloon'){g.beginPath();g.moveTo(bx+10,hy+14);g.lineTo(bx+14,6);if(!e)g.stroke();blob(g,bx+14,10,7,c2,e)}
    if(acc==='umbrella'){g.beginPath();g.moveTo(bx-12,hy+16);g.lineTo(bx-12,hy-12);if(!e)g.stroke();g.beginPath();g.arc(bx-12,hy-10,12,Math.PI,0);if(e){g.fill();g.stroke()}else{g.fillStyle=c2;g.fill();g.stroke()}}
    rect(g,bx-9,hy+9,18,by-hy-9,cl,e,9);
    blob(g,bx,hy,10,skin,e);
    if(hat==='beanie'){g.beginPath();g.arc(bx,hy-2,10.5,Math.PI,0);if(e){g.fill();g.stroke()}else{g.fillStyle=c2;g.fill();g.stroke()}blob(g,bx,hy-13,3,c2,e)}
    if(hat==='cap'){g.beginPath();g.arc(bx,hy-2,10.5,Math.PI,0);g.lineTo(bx+16,hy-2);if(e){g.fill();g.stroke()}else{g.fillStyle=c2;g.fill();g.stroke()}}
    if(hat==='beret'){g.beginPath();g.ellipse(bx-2,hy-8,12,5,-.2,0,7);if(e){g.fill();g.stroke()}else{g.fillStyle=c2;g.fill();g.stroke()}}
    if(hat==='bucket'){rect(g,bx-8,hy-15,16,8,c2,e,3);rect(g,bx-13,hy-8,26,4,c2,e,2)}
    if(hat==='bow'){blob(g,bx+6,hy-9,4,c2,e);blob(g,bx+12,hy-9,4,c2,e)}
    if(acc==='scarf')rect(g,bx-10,hy+8,20,6,c2,e,3);
    if(acc==='bag')rect(g,bx+5,hy+22,9,10,'#a8784a',e,2);
    if(acc==='book')rect(g,bx+4,hy+18,9,12,c2,e,1);
    if(acc==='dog'){blob(g,bx+16,by-5,5,'#e8c08a',e);blob(g,bx+20,by-10,3.4,'#e8c08a',e)}
   };
   g.save();g.strokeStyle='#fff';g.lineWidth=7;g.fillStyle='#fff';shape(true);g.restore();g.strokeStyle=OUT;g.lineWidth=1.4;shape(false);
   if(eyes){g.fillStyle=OUT;g.beginPath();g.arc(bx+2,hy+1,1.2,0,7);g.arc(bx+6,hy+1,1.2,0,7);g.fill()}})}
 let WALK_Y=372,DOOR_X=940-GUT,QX=640-GUT;const setWalk=sk=>{const W=SCENES[sk].walk;WALK_Y=W.y;DOOR_X=W.door-GUT;QX=W.q-GUT;for(const w of walkers)if(w.state==='off'){w.x=DOOR_X;w.y=WALK_Y}};
 const walkers=[0,1,2,3].map(i=>{const a=mk('sl-w'+i,personSrc(i+1),DOOR_X,WALK_Y,56,86,2,false,'right');a.slot=i;a.state='off';return a});
 // ---------- 章节内容 ----------
 const sceneOf=()=>{const id=+(S.at?.id||nowStation().id);return id%2===0?'lake':'sakura'}; // 樱花坡=1 → 樱花道口；雾湖=3 先轮流，之后每站一套
 function nowStation(){const h=new Date(journeyNow()).getHours(),i=((h+11)%12);return {id:i+1,name:HOUR_STATIONS[i]}}
 function keys(){const sc=sceneOf();setWalk(sc);const z=BIG(S.lv)?'big':'small',k=[...byScene[sc],...both(stalls[sc][S.lv]),...both(anchors[sc][z])];if(mes[sc])k.push(...both(mes[sc]));for(let i=0;i<LV[S.lv].tables;i++)k.push(...both(tables[sc][i]));for(const w of walkers)if(w.state!=='off')k.push(w.key);return k}
 const baseKeys=chapters[CH].keys.slice();
 function refresh(){chapters[CH].keys=keys();if(typeof pose==='function')pose(q);renderBar()}
 // 立起的顺序：后排先，前排后；平铺的地面和便签一直平躺
 const oldRise=rise;
 rise=(a,p)=>{if(!a.stall)return oldRise(a,p);if(!inChapter(a)||a.flat)return 0;if(a.slot!=null)return smooth((p-.9)/.1)*smooth(fold);
  const start=.62+a.row*.08;return smooth((p-start)/.14)*smooth(clamp((fold-a.row*.12)/(1-a.row*.12)))};
 // ---------- 营业 ----------
 const menuIds=()=>{const m=(cafe.state().menu||['latte']).slice();for(const id of ['latte','americano','cocoa','matcha','mocha','cappuccino'])if(!m.includes(id)&&cafe.RECIPES[id])m.push(id);return m.slice(0,LV[S.lv].menu)};
 const price=id=>Math.round((cafe.RECIPES[id]?.price||10)*LV[S.lv].mult);
 const atBig=()=>trainMotion.stationKind?.()==='big'&&trainMotion.getState().phase==='stopped';
 let open=false,openedAt=0,lastSpawn=0,seed=Date.now()%9973,orders=[],soldHere=0;
 const HOLD=4*60e3;
 function startShop(){if(open)return;open=true;openedAt=Date.now();soldHere=0;const st=nowStation();S.at={id:st.id,name:trainMotion.stationName?.()||st.name};save();refresh();renderBar();window.sfx?.pop?.()}
 function closeShop(msg=true){if(!open)return;open=false;for(const w of walkers)leave(w,false);if(msg)cafe.toast(t('sl.done',{n:soldHere}));save();renderBar()}
 function spawn(){const free=walkers.find(w=>w.state==='off');if(!free)return;const inLine=walkers.filter(w=>w.state==='in'||w.state==='wait').length;if(inLine>=LV[S.lv].queue)return;
  seed=(seed*48271)%2147483647;setSrc(free,personSrc(seed));free.state='in';free.x=DOOR_X;free.tx=QX+inLine*54;free.until=0;const m=menuIds();free.order=m[seed%m.length];refresh()}
 function leave(w,angry){if(w.state==='off')return;w.state='out';w.tx=DOOR_X+30;orders=orders.filter(o=>o!==w);if(angry)cafe.toast(t('sl.left'));renderBar()}
 function serve(w){if(w.state!=='wait')return;const id=w.order,bean=window.farm?.useBean?.(id),c=Math.round(price(id)*(bean?1+bean.bonus:1));
  cafe.state().coins+=c;cafe.save();cafe.render?.();S.total++;soldHere++;const sid=S.at?.id||0;S.sold[sid]=(S.sold[sid]||0)+1;S.earned+=c;save();window.sfx?.coin?.();cafe.toast(t('sl.got',{c})+' · '+(cafe.RECIPES[id]?.name||''));leave(w,false)}
 // ---------- 小摊栏（手账下方） ----------
 const bar=document.createElement('div');bar.className='sl-bar';bar.hidden=true;$('stage').append(bar);
 function renderBar(){const show=section===CH&&q>.97;bar.hidden=!show;if(!show)return;const L=LV[S.lv],nx=LV[S.lv+1];
  let mid='';
  if(open){const left=Math.max(0,HOLD-(Date.now()-openedAt)),s=Math.ceil(left/1000);const wait=walkers.filter(w=>w.state==='wait');
   mid=`<span class="sl-st">${t('sl.open',{s:Math.floor(s/60)+':'+String(s%60).padStart(2,'0')})}</span><div class="sl-orders">${wait.length?wait.map(w=>`<button data-serve="${w.slot}"><img src="assets/cafe/m-${w.order}.webp" alt=""><b>${price(w.order)}</b><em>${t('sl.serve')}</em><i style="--p:${Math.max(0,1-(Date.now()-w.until)/30000)}"></i></button>`).join(''):`<em class="sl-wait">${t('sl.wait')}</em>`}</div><button class="sl-close" data-close>${t('sl.close')}</button>`}
  else if(atBig())mid=`<button class="sl-open" data-open>☕ ${t('sl.openBtn',{st:trainMotion.stationName()||nowStation().name})}</button>`;
  else{const h=(new Date(journeyNow()).getHours()+1)%24,i=(h+11)%12;mid=`<span class="sl-st">${t('sl.closed',{h,st:HOUR_STATIONS[i]})}</span>`}
  const up=nx?`<button class="sl-up" data-up ${cafe.state().coins>=nx.cost&&(!nx.gold||(farm.state().gold||0)>=nx.gold)?'':'disabled'}>${t('sl.up',{n:t('sl.lv.'+nx.k),c:nx.cost+'🪙'+(nx.gold?' + '+nx.gold+'✦':'')})}</button>`:`<span class="sl-max">${t('sl.max')}</span>`;
  const info=`<p class="sl-info">${t('sl.scene.'+sceneOf())} · ${S.at?.name||nowStation().name}<br>${t('sl.noteMenu')}：${menuIds().map(id=>(cafe.RECIPES[id]?.name||id)+' '+price(id)).join(' · ')}<br>${t('sl.sold',{n:S.sold[S.at?.id]||0,t:S.total})}</p>`;
  bar.innerHTML=`<b class="sl-name">${t('sl.title')} · ${t('sl.lv.'+L.k)}</b>${info}${mid}${up}`}
 bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.open!=null)startShop();else if(b.dataset.close!=null)closeShop();else if(b.dataset.serve!=null)serve(walkers[+b.dataset.serve]);
  else if(b.dataset.up!=null){const nx=LV[S.lv+1];if(!nx)return;if(cafe.state().coins<nx.cost||(nx.gold&&(farm.state().gold||0)<nx.gold)){cafe.toast(t('sl.noCoins'));return}
   cafe.state().coins-=nx.cost;cafe.save();if(nx.gold){farm.state().gold-=nx.gold;farm.save()}S.lv++;save();cafe.toast(t('sl.upDone',{n:t('sl.lv.'+nx.k)}));window.sfx?.sparkle?.();refresh();cafe.render?.()}renderBar()});
 // ---------- 每帧：过客走路 ----------
 let last=performance.now(),barT=0;
 function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;let moved=false;
  if(open){if(!atBig()&&Date.now()-openedAt>15e3&&trainMotion.getState().phase==='running')closeShop();else if(Date.now()-openedAt>HOLD)closeShop();
   else if(now-lastSpawn>(4500+((seed>>3)%4000))&&section===CH){lastSpawn=now;spawn()}}
  for(const w of walkers){if(w.state==='off')continue;const sp=60*dt,dx=w.tx-w.x;
   if(Math.abs(dx)>1){w.x+=Math.sign(dx)*Math.min(Math.abs(dx),sp);w.bob=Math.abs(Math.sin(now/120+w.slot))*3;moved=true}
   else{w.bob=0;if(w.state==='in'){w.state='wait';w.until=Date.now();orders.push(w);renderBar()}else if(w.state==='out'){w.state='off';refresh()}}
   if(w.state==='wait'&&Date.now()-w.until>30000)leave(w,true);
   w.el.style.left=w.x+'px';w.el.style.top=(w.y-w.bob)+'px'}
  // 排队的人往前挪
  const line=walkers.filter(w=>w.state==='wait'||w.state==='in').sort((a,b)=>a.x-b.x);line.forEach((w,i)=>{w.tx=QX+i*54});
  if(moved&&three)three.pose(q);
  if(now-barT>500){barT=now;renderBar()}
  if(open||walkers.some(w=>w.state!=='off'))requestAnimationFrame(frame);else setTimeout(()=>requestAnimationFrame(frame),500)}   /* V2.59.47 省电：小摊没开、没人走动时每 0.5 秒看一眼 */
 // 列车整点停站时，小摊开着就让列车多等一会儿（pomodoro.js 读 window.stall.holding）
 window.stall={state:()=>S,holding:()=>open&&Date.now()-openedAt<HOLD,open:startShop,close:closeShop,_dev:{spawn,serve,walkers,refresh}};
 refresh();requestAnimationFrame(frame);
})();
