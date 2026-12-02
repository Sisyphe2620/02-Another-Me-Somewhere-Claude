// Another Me Somewhere · 奇异咖啡杯收藏：20 只杯子，来自站台小摊、熟客来信、钓鱼、专注次数、实验室意外；可选一只"今日用杯"，各有一个小效果。
(()=>{
 const C=window.cafe;if(!C)return;
 const st=()=>C.state(),{toast}=C,stage=$('stage');
 // perk：tip 全部小费 +8%；art 想要拉花的客人更多；aff 熟客每次好感 +1；focus 专注客人小费 ×3
 const PERKS={tip:'所有小费 +8%',art:'想要拉花的客人更多',aff:'熟客每次来好感多 +1',focus:'专注时段客人小费 ×3'};
 const CUPS=[
  ['sakura-cup','樱花杯','倒进热饮，杯壁上的樱花会一片片飘下来。','stall',0,'tip','#f3a6b8',90],
  ['maple-cup','枫叶木杯','整片枫叶卷成的木杯，闻起来有糖浆味。','stall',1,'aff','#c8742c',80],
  ['mist-cup','雾湖杯','杯口一直冒着一小团雾，怎么吹都吹不散。','stall',2,'art','#cfe3ea',100],
  ['mushroom-cup','蘑菇杯','杯盖是一朵红点蘑菇，掀开时会"噗"一声。','stall',3,'tip','#d9534f',90],
  ['starry-cup','星空杯','天黑以后，杯子里会映出星座。','stall',4,'focus','#3b4a7a',140],
  ['windmill-cup','风车杯','杯柄是一架小风车，喝的时候会慢慢转。','stall',5,'art','#e8d8b0',100],
  ['lighthouse-cup','灯塔杯','高高的灯塔形杯子，杯顶的小灯会一闪一闪。','stall',6,'aff','#e9c25a',120],
  ['moss-cup','苔藓石杯','一块石头凿的杯子，外面长着软软的苔藓。','stall',7,'tip','#7c9a6a',80],
  ['ice-cup','冰晶杯','永远不会化的冰做的杯子，热饮放进去也不会冷。','stall',8,'focus','#bfe3f2',150],
  ['balloon-cup','热气球杯','蓝天渐变的杯子，杯柄上拴着一只小热气球。','stall',9,'art','#8fc3e6',110],
  ['firefly-cup','萤火虫灯笼杯','杯子里住着一只萤火虫，晚上帮你照亮桌面。','stall',10,'focus','#f5d76e',130],
  ['cloud-cup','云朵杯','软绵绵的云朵杯，捏一下会回弹。','stall',11,'tip','#efe9f6',100],
  ['bunny-cup','兔耳杯','小樱亲手画的兔子杯，杯柄是两只长耳朵。','regular','xiaoying','art','#f6c6d0'],
  ['otter-cup','水獭杯','老周用湖边木头刻的杯子，杯柄是一只木雕小水獭。','regular','laozhou','aff','#a07a52'],
  ['duck-cup','小黄鸭杯','阿灯送的，倒热水时鸭嘴会"嘎"一声。','regular','adeng','tip','#f2c230'],
  ['shipwreck-cup','沉船古董杯','从水里钓上来的古董杯，上面还粘着一个小贝壳。','fish',null,'aff','#5f7f8c'],
  ['fishbowl-cup','鱼缸杯','透明的双层杯，夹层里游着一条小小的鱼。','fish',null,'art','#a9d6e8'],
  ['nixie-cup','辉光管杯','累计专注 10 次的纪念杯，杯壁上的数字会发橙光。','focus',10,'focus','#e0763a'],
  ['hourglass-cup','沙漏杯','累计专注 50 次的纪念杯，喝一口，沙子就流一点。','focus',50,'focus','#d8b27a'],
  ['flask-cup','歪烧瓶杯','实验室一次失败的实验"噗"地变出来的杯子，歪歪的。','lab',null,'tip','#9cc9c0']
 ].map(([id,name,desc,src,arg,perk,color,price])=>({id,name,desc,src,arg,perk,color,price}));
 const BY=Object.fromEntries(CUPS.map(c=>[c.id,c]));
 // 已有正式图的杯子（assets/cafe/c-<id>.webp），其余用代码画的占位图
 ['moss-cup','ice-cup','balloon-cup','firefly-cup','cloud-cup','bunny-cup','duck-cup','shipwreck-cup','fishbowl-cup','hourglass-cup','flask-cup'].forEach(id=>BY[id].img=true);
 const s0=st();s0.cups=s0.cups||[];s0.cup=s0.cup||null;s0.focusCount=s0.focusCount||0;
 const has=id=>st().cups.includes(id);
 const hint=c=>c.src==='stall'?HOUR_STATIONS[c.arg]+'的站台小摊偶尔会卖':c.src==='regular'?C.REGULARS[c.arg].name+'好感到 6 时随信寄来':c.src==='fish'?'钓鱼时偶尔会钓上来':c.src==='focus'?'累计专注 '+c.arg+' 次':'实验室实验失败时偶尔会变出来';
 function cupImg(id,size=48){
  const c=BY[id];if(!c)return'';
  if(c.img)return `<img class="cf-dish" src="assets/cafe/c-${id}.webp" alt="" draggable="false" style="width:${size}px;height:${size}px">`;
  return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true"><path d="M36 20q9 0 9 7t-10 7" fill="none" stroke="${c.color}" stroke-width="4"/><path d="M8 15h30l-4 25q-1 4-5 4H17q-4 0-5-4Z" fill="${c.color}" stroke="#5b3c14" stroke-width="1.5"/><ellipse cx="23" cy="15" rx="15" ry="4" fill="#fff8ec" stroke="#5b3c14" stroke-width="1.5"/><circle cx="23" cy="29" r="5" fill="#fff8" /><text x="23" y="31.6" font-size="7" text-anchor="middle" fill="#5b3c14" font-family="sans-serif">${c.name[0]}</text></svg>`;
 }
 function grant(id,why){
  const s=st();if(!BY[id]||has(id))return false;s.cups.push(id);if(!s.cup)s.cup=id;C.save();C.render();
  setTimeout(()=>toast((why?why+' · ':'')+'收集到奇异咖啡杯：'+BY[id].name),why?0:200);render();try{trainWalls.set('cafe',trainWalls.get('cafe'))}catch{}return true;
 }
 // ---------- 效果（cafe.js 读取） ----------
 window.cupPerk=()=>{const c=BY[st().cup];return c?c.perk:null};
 // ---------- 各种来源 ----------
 const onFish=()=>{if(Math.random()<.06){const left=['shipwreck-cup','fishbowl-cup'].filter(id=>!has(id));if(left.length)grant(left[Math.floor(Math.random()*left.length)],'鱼线上挂着一只杯子')}};
 const onFocus=()=>{const s=st();s.focusCount++;C.save();CUPS.filter(c=>c.src==='focus'&&s.focusCount>=c.arg).forEach(c=>grant(c.id,'专注满 '+c.arg+' 次'))};
 const onLabFail=()=>{if(Math.random()<.12)return grant('flask-cup','实验室冒烟之后');return false};
 const onLetter=(regId,idx)=>{if(idx!==1)return;const c=CUPS.find(c=>c.src==='regular'&&c.arg===regId);if(c)grant(c.id,C.REGULARS[regId].name+'寄来了包裹')};
 // 站台小摊：每次大站停靠 35% 概率摆出这站的杯子（同一小时同一站结果固定）
 function stallCup(stationIdx,key){
  const c=CUPS.find(c=>c.src==='stall'&&c.arg===stationIdx);if(!c||has(c.id))return null;
  let h=0;for(const ch of key)h=(h*31+ch.charCodeAt(0))>>>0;return (h%100)<35?c:null;
 }
 function buyCup(id){const c=BY[id],s=st();if(!c||has(id))return;if(s.coins<c.price){toast('金币不够，还差 '+(c.price-s.coins));return false}s.coins-=c.price;grant(id,'在站台小摊买下');return true}

 // ---------- 收藏柜 ----------
 const o=document.createElement('div');o.className='carview lib-overlay cups-overlay';o.hidden=true;
 o.innerHTML=`<div class="lib-board ws-board cups-board" role="dialog" aria-modal="true" aria-label="奇异咖啡杯收藏"><div class="pb-head"><h2>奇异咖啡杯</h2><span class="pb-sub" data-sub></span><button class="carview-close" aria-label="关闭">✕</button></div><div class="cups-shelf" data-shelf></div><div class="pb-card cups-detail" data-detail></div></div>`;
 stage.append(o);const q=x=>o.querySelector(x);let sel=null,last=null;
 function render(){
  if(o.hidden)return;const s=st();
  q('[data-sub]').textContent='已收集 '+s.cups.length+' / '+CUPS.length+(s.cup?' · 今日用杯：'+BY[s.cup].name:'');
  q('[data-shelf]').innerHTML=CUPS.map(c=>{const got=has(c.id);return `<button class="cups-slot${got?' got':''}${s.cup===c.id?' on':''}${sel===c.id?' sel':''}" data-cup="${c.id}" aria-label="${got?c.name:'未收集'}">${got?cupImg(c.id,64):'<span class="cups-q">?</span>'}<small>${got?c.name:'？？？'}</small></button>`}).join('');
  const c=BY[sel];
  q('[data-detail]').innerHTML=!c?'<p class="cf-empty">点一只杯子看看。选一只当"今日用杯"，它会带来一个小效果。</p>':has(c.id)?`<div class="cups-big">${cupImg(c.id,110)}</div><div><h3>${c.name}</h3><p>${c.desc}</p><p class="ws-meta">效果：${PERKS[c.perk]}</p>${s.cup===c.id?'<p class="ws-meta">✔ 正在使用</p>':`<button class="fp-btn" data-use="${c.id}">今天用这只</button>`}</div>`:`<div class="cups-big"><span class="cups-q big">?</span></div><div><h3>还没收集到</h3><p class="ws-meta">线索：${hint(c)}</p></div>`;
 }
 o.addEventListener('click',e=>{
  if(e.target===o){close();return}
  const b=e.target.closest('[data-cup]');if(b){sel=b.dataset.cup;render();return}
  const u=e.target.closest('[data-use]');if(u){st().cup=u.dataset.use;C.save();C.render();render();refreshWall();toast('今日用杯：'+BY[st().cup].name)}
 });
 function open(){last=document.activeElement;o.hidden=false;sel=st().cup;render();requestAnimationFrame(()=>o.classList.add('on'));q('.carview-close').focus()}
 function close(){o.classList.remove('on');setTimeout(()=>o.hidden=true,200);last?.focus?.()}
 q('.carview-close').onclick=close;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!o.hidden){e.stopImmediatePropagation();close()}},true);

 // ---------- 咖啡车厢后墙：收集到的杯子摆在三层隔板上 ----------
 const SHELF_Y=[.3,.58],PER=10;
 window.cupWall=w=>{
  w.innerHTML='';const s=st();
  SHELF_Y.forEach(y=>{const p=document.createElement('i');p.className='cs-plank';p.style.top=(y*100)+'%';w.append(p)});
  s.cups.forEach((id,k)=>{const row=Math.floor(k/PER);if(row>=SHELF_Y.length)return;const col=k%PER;
   const el=document.createElement('span');el.className='cs-cup'+(s.cup===id?' today':'');el.title=BY[id].name;
   el.style.left=(6+col*(88/(PER-1)))+'%';el.style.top=(SHELF_Y[row]*100)+'%';el.innerHTML=cupImg(id,34);w.append(el)});
 };
 const refreshWall=()=>{try{trainWalls.set('cafe',trainWalls.get('cafe'))}catch{}};
 window.openCups=open;
 window.cupCollect={CUPS,BY,PERKS,grant,has,cupImg,hint,onFish,onFocus,onLabFail,onLetter,stallCup,buyCup,open};
})();
