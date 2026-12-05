// Another Me Somewhere · 开场故事：远方号进站，列车长鹤婆婆下车，把列车交给你，
// 剪票钳一响、白光一闪，取出你真正的灵魂；灵魂复制体留在你原本的身体里，你的灵魂在旅人衣柜里挑一个形象住进去，收下三件礼物后出发。
// 第一次打开时自动播放（可跳过）；window.story.replay() 可重看。存储键 ams-story-v1：{done,name,form}。
// 正式美术到位前，鹤婆婆和六个形象用代码画的占位图；放 assets/story/ 的图后在 ART 里登记即可替换。
const STORY_FORMS=['cat','shiba','squirrel','raven','moon','latte'];
// 六个形象的主角动作图（assets/me/<形象>/<动作>.webp）：[宽, 高, 头部中心 x]，由 tools 切图脚本生成
const FORM_ART={"cat":{"stand":[147,300,70],"walk1":[159,297,70],"walk2":[157,297,72],"brew":[174,299,79],"water":[217,296,93],"tinker":[159,298,70],"sleep":[175,245,78],"look":[143,302,71],"pet":[195,253,105],"sort":[166,296,73],"read":[185,251,86]},"shiba":{"stand":[146,300,72],"walk1":[157,296,84],"walk2":[152,298,75],"brew":[207,299,81],"water":[229,292,91],"tinker":[230,270,107],"sleep":[188,230,105],"look":[143,294,69],"pet":[220,251,120],"sort":[167,298,75],"read":[199,241,100]},"squirrel":{"stand":[197,300,111],"walk1":[211,299,111],"walk2":[206,299,111],"brew":[240,295,114],"water":[251,293,113],"tinker":[257,269,116],"sleep":[231,243,125],"look":[199,315,111],"pet":[234,249,119],"sort":[218,300,110],"read":[234,241,125]},"raven":{"stand":[193,300,103],"walk1":[218,292,122],"walk2":[212,296,122],"brew":[235,300,108],"water":[263,298,105],"tinker":[273,285,112],"sleep":[265,267,122],"look":[233,297,99],"pet":[288,268,143],"sort":[204,300,99],"read":[273,263,130]},"moon":{"stand":[155,300,82],"walk1":[161,295,81],"walk2":[155,293,82],"brew":[222,288,79],"water":[236,290,80],"tinker":[237,260,87],"sleep":[193,241,84],"look":[200,295,79],"pet":[238,255,92],"sort":[164,287,79],"read":[200,245,84]},"latte":{"stand":[178,300,92],"walk1":[188,297,104],"walk2":[176,296,91],"brew":[227,298,93],"water":[235,290,99],"tinker":[214,291,93],"sleep":[204,259,107],"look":[165,295,86],"pet":[212,267,108],"sort":[179,296,93],"read":[223,274,109]}};
(()=>{
 const KEY='ams-story-v1',stage=$('stage');
 let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch{}S=S||{};
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 // ---------- 占位图 ----------
 const skin='#f6d6bd',line='#4a3020';
 const crane=(pose='stand')=>`<svg viewBox="0 0 90 130" width="90" height="130" aria-hidden="true">
  <ellipse cx="45" cy="126" rx="26" ry="4" fill="#0003"/>
  <path d="M22 70q-6 40 4 54h38q10-14 4-54Z" fill="#2f3f6a" stroke="${line}" stroke-width="2"/>
  <path d="M16 64q29 22 58 0l4 22q-33 16-66 0Z" fill="#fbfaf4" stroke="${line}" stroke-width="2"/>
  <path d="M20 84l6-8M30 88l4-9M44 90v-9M58 88l-4-9M70 84l-6-8" stroke="#d9d4c4" stroke-width="2"/>
  <circle cx="45" cy="46" r="22" fill="${skin}" stroke="${line}" stroke-width="2"/>
  <path d="M24 44q2-20 21-21q19 1 21 21q-6-10-21-10t-21 10Z" fill="#e6e6ee" stroke="${line}" stroke-width="1.6"/>
  <path d="M22 30h46l-4-12H26Z" fill="#2f3f6a" stroke="${line}" stroke-width="2"/><rect x="20" y="28" width="50" height="5" rx="2" fill="#24305a"/>
  <ellipse cx="45" cy="23" rx="4" ry="3" fill="#7a4a24" stroke="#e8c26a"/>
  <circle cx="37" cy="48" r="5" fill="none" stroke="${line}" stroke-width="1.4"/><circle cx="53" cy="48" r="5" fill="none" stroke="${line}" stroke-width="1.4"/>
  <circle cx="37" cy="48" r="1.6" fill="${line}"/><circle cx="53" cy="48" r="1.6" fill="${line}"/>
  <path d="M40 58q5 4 10 0" stroke="${line}" stroke-width="1.6" fill="none"/><circle cx="31" cy="55" r="3" fill="#f2a0a0" opacity=".6"/><circle cx="59" cy="55" r="3" fill="#f2a0a0" opacity=".6"/>
  <path d="M42 66h6l-3 5Z" fill="#c83a3a"/>
  ${pose==='lamp'?'<path d="M72 74v14" stroke="#7a5030" stroke-width="2"/><rect x="65" y="88" width="14" height="16" rx="4" fill="#ffe9a8" stroke="#a06a30" stroke-width="1.6"/><circle cx="72" cy="96" r="10" fill="#ffd56a" opacity=".35"/>':''}
  ${pose==='ticket'?'<rect x="58" y="70" width="26" height="14" rx="2" fill="#fbf2d8" stroke="#a07a40" stroke-width="1.4" transform="rotate(-10 71 77)"/>':''}
  ${pose==='key'?'<circle cx="70" cy="76" r="5" fill="none" stroke="#d0a040" stroke-width="2.4"/><path d="M74 79l8 8M79 84l3-2" stroke="#d0a040" stroke-width="2.4"/>':''}
  ${pose==='bow'?'<path d="M60 26q8-4 10 4" stroke="'+skin+'" stroke-width="6" stroke-linecap="round"/>':''}
 </svg>`;
 // 六个旅人形象：三个人 + 渡鸦兜帽客（看不清脸，只有两点白光眼睛）+ 月光精灵 + 拿铁杯头
 const humanFace=(hair)=>`<circle cx="50" cy="52" r="24" fill="${skin}" stroke="${line}" stroke-width="2"/><path d="M27 50q2-24 23-24t23 24q-8-12-23-12t-23 12Z" fill="${hair}"/>
  <circle cx="42" cy="56" r="2.6" fill="${line}"/><circle cx="58" cy="56" r="2.6" fill="${line}"/><circle cx="43" cy="55" r=".9" fill="#fff"/><circle cx="59" cy="55" r=".9" fill="#fff"/>
  <path d="M46 64q4 3 8 0" stroke="${line}" stroke-width="1.6" fill="none"/><circle cx="36" cy="62" r="3.4" fill="#f2a0a0" opacity=".55"/><circle cx="64" cy="62" r="3.4" fill="#f2a0a0" opacity=".55"/>`;
 const body=(c,c2)=>`<path d="M30 78q-4 24 4 34h32q8-10 4-34Z" fill="${c}" stroke="${line}" stroke-width="2"/><path d="M34 112h12v6H34ZM54 112h12v6H54Z" fill="${c2}" stroke="${line}" stroke-width="1.6"/>`;
 const FORM_SVG={
  cat:()=>body('#f0a050','#7a4a2a')+humanFace('#8a5a30')+`<path d="M26 44q24-20 48 0v-6q-24-16-48 0Z" fill="#f0903a" stroke="${line}" stroke-width="2"/><path d="M28 40l-2-16 14 10ZM72 40l2-16-14 10Z" fill="#f0903a" stroke="${line}" stroke-width="2"/><path d="M38 76h24" stroke="#f3ead0" stroke-width="5"/><circle cx="50" cy="80" r="3" fill="#e8c040" stroke="${line}"/>`,
  shiba:()=>body('#e0a868','#3a4a6a')+`<path d="M22 58q0-36 28-36t28 36q-4 14-28 14t-28-14Z" fill="#e0a868" stroke="${line}" stroke-width="2"/><path d="M28 32l-4-14 14 8ZM72 32l4-14-14 8Z" fill="#e0a868" stroke="${line}" stroke-width="2"/>`+humanFace('#2b2220'),
  squirrel:()=>`<path d="M66 108q30-10 18-50q-6-14-16-4q10 26-8 44Z" fill="#c0703a" stroke="${line}" stroke-width="2"/>`+body('#7a9a5a','#6a4a2a')+humanFace('#a0482a')+`<path d="M32 34l-2-14 10 8ZM68 34l2-14-10 8Z" fill="#c0703a" stroke="${line}" stroke-width="2"/><path d="M30 34q20-10 40 0" stroke="#5a3a20" stroke-width="3" fill="none"/>`,
  raven:()=>`<path d="M24 112q-6-46 10-70q16-22 32 0q16 24 10 70Z" fill="#2a2838" stroke="${line}" stroke-width="2"/><path d="M28 60q22-34 44 0q4 14-22 18q-26-4-22-18Z" fill="#141826"/><path d="M46 38l4-6 4 6Z" fill="#e0b040"/><path d="M28 104l6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6" stroke="#4a4660" stroke-width="2" fill="none"/>
   <circle class="st-eye" cx="42" cy="60" r="3.6" fill="#f6fbff"/><circle class="st-eye" cx="58" cy="60" r="3.6" fill="#f6fbff"/><circle cx="42" cy="60" r="8" fill="#cfe6ff" opacity=".18"/><circle cx="58" cy="60" r="8" fill="#cfe6ff" opacity=".18"/>`,
  moon:()=>body('#8a6040','#f0e6d0')+`<path d="M28 80q22 10 44 0" stroke="#6a4a30" stroke-width="3" fill="none"/><circle cx="50" cy="52" r="25" fill="#f6f4ea" stroke="#b8b4c8" stroke-width="2"/><circle cx="50" cy="52" r="30" fill="#fffbe0" opacity=".25"/>
   <circle cx="42" cy="54" r="2.6" fill="#3a3a52"/><circle cx="58" cy="54" r="2.6" fill="#3a3a52"/><path d="M46 62q4 3 8 0" stroke="#3a3a52" stroke-width="1.6" fill="none"/><path d="M36 60l1 2 2 0-1.6 1.4.6 2-2-1.2-2 1.2.6-2L34 62h2Z" fill="#e8c860"/><path d="M64 60l1 2 2 0-1.6 1.4.6 2-2-1.2-2 1.2.6-2L62 62h2Z" fill="#e8c860"/>
   <path d="M46 28q-6-12 2-14q2 8-2 14ZM54 28q6-12-2-14q-2 8 2 14Z" fill="#7cc35a" stroke="#4a7a30" stroke-width="1.2"/>`,
  latte:()=>body('#2a2a34','#e8c040')+`<path d="M30 80q20 12 40 0" fill="#f6f4ee" stroke="${line}" stroke-width="1.6"/><path d="M26 34h48l-4 40q-2 6-8 6H38q-6 0-8-6Z" fill="#f6efe2" stroke="${line}" stroke-width="2"/><path d="M74 44q12 0 10 12t-12 10" fill="none" stroke="${line}" stroke-width="3"/>
   <ellipse cx="50" cy="34" rx="24" ry="6" fill="#b07a4a" stroke="${line}" stroke-width="1.6"/><circle cx="43" cy="34" r="2" fill="#fff6e6"/><circle cx="57" cy="34" r="2" fill="#fff6e6"/><path d="M46 37q4 2 8 0" stroke="#fff6e6" stroke-width="1.4" fill="none"/>
   <path d="M50 26q-6-6 0-10t0-10" stroke="#ffffffcc" stroke-width="2.4" fill="none"/>`
 };
 const formSvg=(f,w=100)=>`<svg viewBox="0 0 100 124" width="${w}" height="${w*1.24}" aria-hidden="true">${FORM_SVG[f]()}</svg>`;
 // 正式美术（assets/story）：有图就用图，没有就用上面代码画的
 const A='assets/story/',CRANE={stand:'lamp',lamp:'lamp',ticket:'ticket',key:'key',bow:'bow',punch:'punch',watch:'watch',walk1:'walk1',walk2:'walk2'};
 const pre=['crane-front-lamp','crane-front-ticket','crane-front-key','crane-front-talk','crane-front-wink','crane-front-bow','crane-lamp','crane-walk1','crane-walk2','crane-ticket','crane-key','crane-bow','crane-punch','crane-watch','face-calm','face-smile','face-serious','face-wink','face-sad','item-ticket','item-stamp','item-key','item-bean','item-book','twin-rise','twin-rub','orb-s','orb-fly','cg-night2','cg-ticket','cg-farewell2','wardrobe'];
 const IMG={};const preload=()=>{if(preload.d)return;preload.d=1;pre.forEach(n=>{const i=new Image();i.src=A+n+'.webp';IMG[n]=i})};if(!S.done)preload();   /* V2.59.42：看过开场故事就不预载这批图，重看时再加载 */
 const ok=n=>IMG[n]&&IMG[n].complete&&IMG[n].naturalWidth;
 // 说话时用正面图（面向屏幕，像在跟玩家直接说话）；走路、剪票这些动作仍用侧面图
 const FRONT={wink:'wink',lamp:'lamp',stand:'talk',ticket:'ticket',key:'key',bow:'bow'};
 const craneHtml=(pose,talk)=>{const f=talk&&FRONT[pose]&&'crane-front-'+FRONT[pose];if(f&&ok(f))return `<img class="front" src="${A+f}.webp" alt="">`;const n='crane-'+(CRANE[pose]||'lamp');return ok(n)?`<img src="${A+n}.webp" alt="">`:crane(pose)};
 const faceHtml=f=>ok('face-'+f)?`<img src="${A}face-${f}.webp" alt="">`:crane('stand');
 const formHtml=(f,w)=>typeof FORM_ART!=='undefined'&&FORM_ART[f]?`<img src="assets/me/${f}/stand.webp" alt="" style="height:${w*1.2}px">`:formSvg(f,w);
 const twinSvg=`<svg viewBox="0 0 100 124" width="80" height="99" aria-hidden="true"><g fill="#fbf6e8" stroke="#c8bc9c" stroke-width="2">${body('#fbf6e8','#efe6cc').replace(/stroke="#4a3020"/g,'stroke="#c8bc9c"')}<circle cx="50" cy="52" r="24"/></g><path d="M40 20l20 104" stroke="#e8dfc4" stroke-width="1.2"/><circle cx="42" cy="54" r="2" fill="#8a7a5a"/><circle cx="58" cy="54" r="2" fill="#8a7a5a"/><path d="M45 63h10" stroke="#8a7a5a" stroke-width="1.6"/></svg>`;
 const GIFT0={key:'<svg viewBox="0 0 40 40" width="46" height="46"><circle cx="13" cy="20" r="8" fill="none" stroke="#c89a3a" stroke-width="4"/><path d="M21 20h15M30 20v6M35 20v5" stroke="#c89a3a" stroke-width="4"/></svg>',
  bean:'<svg viewBox="0 0 40 40" width="46" height="46"><circle cx="20" cy="20" r="16" fill="#ffd56a" opacity=".3"/><ellipse cx="20" cy="20" rx="9" ry="12" fill="#7a4a24" stroke="#ffd56a" stroke-width="2"/><path d="M20 9q-5 11 0 22" stroke="#ffd56a" stroke-width="2" fill="none"/></svg>',
  book:'<svg viewBox="0 0 40 40" width="46" height="46"><rect x="8" y="6" width="24" height="30" rx="3" fill="#2f6a64" stroke="#1c4440" stroke-width="2"/><path d="M28 6v30" stroke="#d8b060" stroke-width="2"/><rect x="12" y="12" width="12" height="6" rx="1" fill="#e8d8a8"/></svg>'};
 const GIFT=new Proxy(GIFT0,{get:(o,k)=>ok('item-'+k)?`<img src="${A}item-${k}.webp" alt="" style="height:58px">`:o[k]});
 // ---------- 台词 ----------
 Object.assign(I18N.zh,{
  'st.skip':'跳过','st.next':'继续','st.crane':'鹤婆婆','st.cap1':'某个很累的晚上，你又一次忘了抬头看看窗外。','st.cap2':'远处，传来一声汽笛。',
  'st.l1':'总算找到你了。你的车票寄出去好多年了，一直没人来取。','st.l2':'别紧张，我是远方号的列车长。不过今天，是我开的最后一班车了。',
  'st.l3':'上车之前，先在这里写下你的名字。','st.tk.title':'远方号 · 车票','st.tk.name':'乘客','st.tk.ph':'写下你的名字','st.tk.date':'出发','st.tk.to':'目的地','st.tk.far':'远方','st.tk.ok':'盖章',
  'st.l4':'{name}，好名字。这列车需要一个新车主。它不快，也不赶时间，只会一站一站地去那些你一直想去、却总说"以后再说"的地方。','st.l5':'我想把它交给你。',
  'st.l6b':'刚才那一下，我把你真正的灵魂取出来了。喏，就在我旁边。','st.c1':'可是明天还要上班……','st.c2':'我走了，谁来过日子？','st.l6':'放心，规矩我懂。','st.l7':'你的灵魂复制体已经留在你原本的身体里，它会替你上班、吃饭、按时睡觉。现在，真正的你，跟我一起乘上这趟列车，去梦想的远方吧。',
  'st.l8':'灵魂光着身子会被风吹散。挑一套喜欢的衣服，先住进去吧。','st.wd.title':'旅人衣柜','st.wd.pick':'就是它了',
  'st.l9':'很合身。最后，送你三样东西。','st.g1':'黄铜钥匙：从现在起，远方号归你了。','st.g2':'一颗发光的咖啡豆：这是你上车时多出来的一点热乎气。种下它，会长出第一只咖啡豆精灵。','st.g3':'一本空白手账：把路上看到的写下来，记得给家里的那个你寄明信片。',
  'st.l9c':'对了，我在车上留了一只纸鹤。你要是一时不知道该做什么，它会飞过去给你指个方向。','st.l10':'我在终点站等你。慢慢来，不着急。','st.end':'远方号 · 出发',
  'f.cat':'橘猫旅人','f.cat.d':'慵懒爱撒娇，空闲时趴在窗边打盹。','f.shiba':'柴犬旅人','f.shiba.d':'热情话多，乘客上车会摇尾巴挥手。','f.squirrel':'松鼠旅人','f.squirrel.d':'收集控，喜欢翻抽屉、数豆子。',
  'f.raven':'渡鸦兜帽客','f.raven.d':'看不清脸，只有两点白光眼睛。安静神秘，夜里坐在车顶看星星。','f.moon':'月光精灵','f.moon.d':'月白发光的脸，头顶两片小嫩芽。慢慢来本人，走过的地方会飘一点光尘。','f.latte':'拿铁杯旅人','f.latte.d':'头是一只拿铁杯，表情全靠拉花。开心时蒸汽冒成小爱心。'
 });
 Object.assign(I18N.en,{
  'st.skip':'Skip','st.next':'Next','st.crane':'Granny Crane','st.cap1':'On one of those tired nights, you forgot to look out of the window again.','st.cap2':'Far away, a train whistle.',
  'st.l1':'Finally, there you are. Your ticket was sent out years ago, and nobody ever came to collect it.','st.l2':'Don\'t worry, I\'m the conductor of the Somewhere Express. Though tonight is my very last run.',
  'st.l3':'Before you board, write your name here.','st.tk.title':'Somewhere Express · Ticket','st.tk.name':'Passenger','st.tk.ph':'Your name','st.tk.date':'Departs','st.tk.to':'Destination','st.tk.far':'Somewhere','st.tk.ok':'Stamp it',
  'st.l4':'{name}. A fine name. This train needs a new owner. It isn\'t fast and it never hurries. It only goes, stop by stop, to the places you always meant to visit "some other time".','st.l5':'I\'d like to leave it to you.',
  'st.l6b':'With that click, I lifted out your real soul. See? It\'s floating right beside me.','st.c1':'But I have work tomorrow…','st.c2':'If I leave, who will live my life?','st.l6':'Don\'t worry, I know the rules.','st.l7':'A copy of your soul has stayed behind in your own body. It will go to work, eat and sleep on time for you. Now, the real you: come aboard with me, and let\'s ride this train to the faraway place you\'ve dreamed of.',
  'st.l8':'A bare soul blows away in the wind. Pick some clothes you like and settle in for now.','st.wd.title':'The Travelers\' Wardrobe','st.wd.pick':'This one',
  'st.l9':'A perfect fit. Last of all, three gifts.','st.g1':'A brass key: from now on, the Somewhere Express is yours.','st.g2':'A glowing coffee bean: the bit of warmth left over when you boarded. Plant it and your first coffee sprite will grow.','st.g3':'A blank journal: write down what you see, and send postcards to the you back home.',
  'st.l9c':'Oh, and I left a paper crane on board. If you ever don\'t know what to do next, it will fly over and point the way.','st.l10':'I\'ll be waiting at the last stop. Take your time.','st.end':'Somewhere Express · Departing',
  'f.cat':'Tabby Traveler','f.cat.d':'Lazy and cuddly; naps by the window.','f.shiba':'Shiba Traveler','f.shiba.d':'Warm and chatty; waves at every new passenger.','f.squirrel':'Squirrel Traveler','f.squirrel.d':'A collector who loves drawers and counting beans.',
  'f.raven':'Raven Hood','f.raven.d':'No face to see, only two glowing white eyes. Quiet; watches the stars from the roof at night.','f.moon':'Moon Sprite','f.moon.d':'A softly glowing moon-white face and two tiny sprouts. Never in a hurry; leaves a little stardust behind.','f.latte':'Latte Traveler','f.latte.d':'A latte cup for a head; every mood is a new latte art. Steam turns into hearts when happy.'
 });
 // ---------- 舞台 ----------
 const el=document.createElement('div');el.className='story';el.hidden=true;stage.append(el);
 el.innerHTML=`<div class="st-night"></div><div class="st-cg"></div><p class="st-cap"></p><div class="st-crane"></div><div class="st-twin"></div><div class="st-orb"></div><div class="st-flash"></div>
  <div class="st-box" hidden><div class="st-face"></div><div class="st-txt"><b></b><p></p><div class="st-ch"></div></div><span class="st-more">▸</span><div class="st-me" aria-hidden="true"></div><div class="st-treasure" aria-hidden="true"></div></div>
  <div class="st-modal" hidden></div><button class="st-skip" type="button"></button>`;
 const q=s=>el.querySelector(s),box=q('.st-box'),cr=q('.st-crane'),modal=q('.st-modal');
 const cg=n=>{const c=q('.st-cg');if(n&&n!=='ticket')n+='2';if(!n||!ok('cg-'+n)){c.classList.remove('on');return}c.style.backgroundImage=`url(${A}cg-${n}.webp)`;c.classList.add('on')};
 let walkT=null;const walkTo=(x,ms)=>{if(!ok('crane-walk1')){cr.style.left=x+'px';return}let k=0;clearInterval(walkT);walkT=setInterval(()=>{cr.innerHTML=craneHtml(++k%2?'walk1':'walk2')},220);cr.style.transitionDuration=ms+'ms';cr.style.left=x+'px';setTimeout(()=>{clearInterval(walkT);cr.innerHTML=craneHtml('lamp')},ms)};
 const wait=ms=>new Promise(r=>setTimeout(r,reduce?Math.min(ms,200):ms));
 let typing=null,adv=null,skipped=false;
 // 选好形象后，对话框右边站着玩家选的那个形象，面朝鹤婆婆（原图朝右，翻转成朝左）
 const meShow=on=>{const m=q('.st-me');box.classList.toggle('has-me',!!on);m.innerHTML=on?formHtml(S.form||'cat',96):''};
 function locoX(){const L=document.querySelector('.tcar-locomotive');if(!L)return 180;const sr=stage.getBoundingClientRect(),k=sr.width/1440,r=L.getBoundingClientRect();return (r.right-sr.left)/k}
 function say(key,vars,pose,face='calm'){
  if(skipped)return Promise.resolve();
  box.hidden=false;q('.st-face').innerHTML=faceHtml(face);q('.st-txt b').textContent=t('st.crane');q('.st-ch').innerHTML='';if(pose)cr.innerHTML=craneHtml(face==='wink'&&ok('crane-front-wink')?'wink':pose,true);
  const full=t(key,vars),p=q('.st-txt p');let i=0;p.textContent='';clearInterval(typing);
  typing=setInterval(()=>{i+=2;p.textContent=full.slice(0,i);if(i>=full.length)clearInterval(typing)},reduce?1:28);
  window.sfx?.click?.();
  return new Promise(res=>{adv=()=>{if(p.textContent.length<full.length){clearInterval(typing);p.textContent=full;return}adv=null;res()}});
 }
 function choose(keys){box.hidden=false;const ch=q('.st-ch');ch.innerHTML=keys.map(k=>`<button data-c="${k}">${t(k)}</button>`).join('');
  return new Promise(res=>{ch.onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;ch.innerHTML='';res(b.dataset.c)}})}
 box.addEventListener('click',e=>{if(e.target.closest('button'))return;adv?.()});
 addEventListener('keydown',e=>{if(el.hidden||!adv)return;if(e.key==='Enter'||e.key===' '){if(document.activeElement?.tagName==='INPUT')return;e.preventDefault();adv()}});
 q('.st-skip').onclick=()=>{skipped=true;adv?.();finish(true)};
 function ticket(){return new Promise(res=>{const d=new Date(),ds=d.getFullYear()+'.'+(d.getMonth()+1)+'.'+d.getDate();
  const art=ok('item-ticket');modal.innerHTML=art?`<div class="st-ticket art"><label><small>${t('st.tk.name')}</small><input maxlength="16" placeholder="${t('st.tk.ph')}" value="${S.name||''}"></label><p class="st-tk-stub"><small>${t('st.tk.to')}</small><b>${t('st.tk.far')}</b><small>${t('st.tk.date')}</small><span>${(d.getMonth()+1)+'.'+d.getDate()}</span></p><img class="st-stamp-img" src="${A}item-stamp.webp" alt=""><button data-ok>${t('st.tk.ok')}</button></div>`:`<div class="st-ticket"><h3>${t('st.tk.title')}</h3><label>${t('st.tk.name')}<input maxlength="16" placeholder="${t('st.tk.ph')}" value="${S.name||''}"></label><p><span>${t('st.tk.date')}</span>${ds}</p><p><span>${t('st.tk.to')}</span>${t('st.tk.far')}</p><i class="st-stamp"></i><button data-ok>${t('st.tk.ok')}</button></div>`;
  modal.hidden=false;const inp=modal.querySelector('input');setTimeout(()=>inp.focus(),50);
  const go=()=>{const n=inp.value.trim()||(LANG.startsWith('zh')?'旅人':'Traveler');S.name=n;save();modal.querySelector('.st-ticket').classList.add('stamped');window.sfx?.pop?.();setTimeout(()=>{modal.hidden=true;res(n)},reduce?100:900)};
  modal.querySelector('[data-ok]').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter')go()}})}
 function wardrobe(){return new Promise(res=>{let cur=STORY_FORMS.indexOf(S.form);if(cur<0)cur=0;
  const draw=()=>{modal.innerHTML=`<div class="st-wd${ok('wardrobe')?' art':''}"${ok('wardrobe')?` style="background-image:url(${A}wardrobe.webp)"`:''}><h3>${t('st.wd.title')}</h3><div class="st-wd-row">${STORY_FORMS.map((f,i)=>`<button class="st-f ${i===cur?'on':''}" data-i="${i}">${formHtml(f,86)}<b>${t('f.'+f)}</b></button>`).join('')}</div><p class="st-wd-d">${t('f.'+STORY_FORMS[cur]+'.d')}</p><button class="st-go" data-pick>${t('st.wd.pick')}</button></div>`};
  draw();modal.hidden=false;
  modal.onclick=e=>{const b=e.target.closest('[data-i]');if(b){cur=+b.dataset.i;window.sfx?.click?.();draw();return}if(e.target.closest('[data-pick]')){S.form=STORY_FORMS[cur];save();modal.onclick=null;modal.hidden=true;res(S.form)}}})}
 async function run(){preload();
  skipped=false;meShow(false);el.hidden=false;document.body.classList.add('story-on');q('.st-skip').textContent=t('st.skip');
  requestAnimationFrame(()=>el.classList.add('dark'));
  const cap=q('.st-cap');cg('night');cap.textContent=t('st.cap1');cap.classList.add('on');await wait(3800);if(skipped)return;
  cap.textContent=t('st.cap2');try{trainMotion.whistle(2)}catch{}// V2.55.4：sfx 里没有 whistle，改用列车自己的汽笛（两声）await wait(1800);cg(null);
  // 等开场的铁轨和列车开进来，再让列车停下
  for(let k=0;k<120&&trainMotion.getState().speed<.98;k++)await wait(100);
  await wait(1200);if(skipped)return;cap.classList.remove('on');trainMotion.targetSpeed(0);await wait(3600);if(skipped)return;
  // 鹤婆婆从车头走下来
  const x0=locoX();cr.innerHTML=craneHtml('lamp');cr.style.left=(x0-30)+'px';cr.classList.add('in');await wait(300);walkTo(x0+150,1600);await wait(1700);if(skipped)return;
  cr.innerHTML=craneHtml('watch');await wait(900);
  await say('st.l1',null,'lamp','smile');await say('st.l2',null,'lamp','calm');await say('st.l3',null,'ticket','smile');if(skipped)return;
  box.hidden=true;cg('ticket');const name=await ticket();cg(null);if(skipped)return;
  await say('st.l4',{name},'lamp','calm');await say('st.l5',null,'key','smile');if(skipped)return;
  await choose(['st.c1','st.c2']);await say('st.l6',null,'lamp','wink');if(skipped)return;
  // 剪票钳"咔嗒"：整个屏幕白光一闪，光汇聚成一团灵魂，浮在鹤婆婆身边（不画玩家本人）
  box.hidden=true;cr.innerHTML=craneHtml('punch');window.sfx?.click?.();await wait(500);
  const fl=q('.st-flash');fl.classList.add('on');window.sfx?.sparkle?.();await wait(700);
  const orb=q('.st-orb');if(ok('orb-s'))orb.innerHTML=`<img src="${A}orb-s.webp" alt="">`;orb.style.left=(x0+268)+'px';orb.classList.add('on');
  fl.classList.remove('on');await wait(1400);if(skipped)return;
  await say('st.l6b',null,'lamp','smile');if(skipped)return;
  cg('farewell');await say('st.l7',null,'lamp','calm');cg(null);await say('st.l8',null,'lamp','smile');if(skipped)return;
  box.hidden=true;await wardrobe();if(skipped)return;meShow(true);
  if(ok('orb-fly'))orb.innerHTML=`<img src="${A}orb-fly.webp" alt="" style="transform:scaleX(-1)">`;orb.classList.add('fly');await wait(900);orb.classList.remove('on','fly');
  await say('st.l9',null,'lamp','smile');
  for(const [g,k] of [['key','st.g1'],['bean','st.g2'],['book','st.g3']]){const p=say(k,null,'key','smile');q('.st-treasure').innerHTML=`<span class="st-gift">${GIFT[g]}</span>`;window.sfx?.sparkle?.();await p;if(skipped)return}
  q('.st-treasure').innerHTML='';
  await say('st.l9c',null,'lamp','smile');if(skipped)return;// V2.57.0：交代纸鹤
  await say('st.l10',null,'bow','sad');if(skipped)return;
  box.hidden=true;cr.classList.add('out');cr.style.transform='scaleX(-1)';walkTo(-160,2200);await wait(2300);cr.style.transform='';
  finish(false);
 }
 function finish(fromSkip){
  if(el.hidden)return;S.done=1;if(!S.form)S.form='cat';save();clearInterval(typing);
  modal.hidden=true;box.hidden=true;meShow(false);q('.st-treasure').innerHTML='';cg(null);clearInterval(walkT);el.classList.remove('dark');q('.st-cap').textContent=t('st.end');q('.st-cap').classList.add('on');
  try{trainMotion.targetSpeed(1)}catch{}
  setTimeout(()=>{el.hidden=true;document.body.classList.remove('story-on');cr.className='st-crane';q('.st-twin').className='st-twin';q('.st-cap').classList.remove('on');window.goals?.render?.()},fromSkip?600:1800);
 }
 window.story={state:()=>S,replay:()=>{if(!el.hidden)return;run()},forms:STORY_FORMS,formSvg};
 if(!S.done)setTimeout(run,600);
})();
