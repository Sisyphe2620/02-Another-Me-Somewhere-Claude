// Another Me Somewhere · CSS 手账：开合、章节书签、翻页。
document.getElementById("cover").style.backgroundImage="url("+JOURNAL_COVER_SRC+")";
(()=>{const cover=document.getElementById('cover'),base=document.getElementById('base'),edge=document.createElement('div');edge.className='lab-edge';cover.before(edge);
function rim(parent){const w=485,h=604,r=17,n=12,pts=[];for(const [cx,cy,start] of [[w-r,r,-90],[w-r,h-r,0],[r,h-r,90],[r,r,180]])for(let j=0;j<=n;j++){const a=(start+j*90/n)*Math.PI/180;pts.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}let u=0;for(let i=0;i<pts.length;i++){const [x,y]=pts[i],[xx,yy]=pts[(i+1)%pts.length],dx=xx-x,dy=yy-y,len=Math.hypot(dx,dy);if(len<.001)continue;const f=document.createElement('i');f.className='lab-facet';f.style.width=(len+.18)+'px';f.style.height='8px';f.style.transform='translate3d('+x+'px,'+y+'px,-8px) rotateZ('+Math.atan2(dy,dx)*180/Math.PI+'deg) rotateX(90deg)';f.style.backgroundPosition='0 0,'+(-u)+'px 0';parent.append(f);u+=len}}
rim(edge);rim(base);const rear=document.createElement('div');rear.className='lab-backface';rear.textContent='✧  Somewhere, the journey continues.';base.append(rear)})();
const $=id=>document.getElementById(id), stage=$('stage'), cssbook=$('cssbook'), slider=$('slider'), toggle=$('toggle'), pct=$('pct');
const assets=[{key:'clock',side:'left',x:28,y:25,w:232,h:164,delay:.03},{key:'garden',side:'left',x:246,y:64,w:212,h:149,delay:.08},{key:'cafe',side:'left',x:62,y:244,w:338,h:189,delay:.18},{key:'map',side:'right',x:31,y:50,w:405,h:190,delay:.06},{key:'camera',side:'right',x:21,y:263,w:216,h:147,delay:.15},{key:'music',side:'right',x:224,y:257,w:233,h:126,delay:.21}];
for(const a of assets){const card=document.createElement('div');card.className='card';Object.assign(card.style,{left:a.x+'px',top:a.y+'px',width:a.w+'px',height:a.h+'px'});const im=document.createElement('img');im.src=art[a.key];im.alt=a.key;const stand=document.createElement('div');stand.className='stand';card.append(stand,im);$(a.side).append(card);a.el=card}
document.querySelectorAll('.toolrow span').forEach((e,i)=>{const im=document.createElement('img');im.src=art['icon'+i];im.alt='';e.replaceChildren(im)});$('tunnel').src=art.tunnel;
const far='<svg viewBox="0 0 1440 135" preserveAspectRatio="none"><path d="M0 103 110 31l105 50 115-65 116 79 136-63 140 60 120-71 132 62 132-40 134 62 100-59v89H0z" fill="#91aea0"/><path d="M0 125 150 69l144 35 130-57 140 55 175-37 142 35 140-49 144 51 175-40v73H0z" fill="#789b86"/><g fill="#537c65"><path d="M100 120l29-68 29 68zm62 0 23-54 23 54zm410 0 30-78 30 78zm53 0 20-49 20 49zm450 0 28-62 28 62zm70 0 25-58 25 58z"/></g><g fill="#dec7a1"><rect x="310" y="83" width="41" height="36"/><rect x="355" y="98" width="36" height="26"/><rect x="880" y="90" width="49" height="35"/></g><g fill="#b48560"><path d="M305 84l26-22 26 22zm45 15 23-20 23 20zm525-8 29-23 29 23z"/></g></svg>';
const near='<svg viewBox="0 0 1440 85"><g fill="#638b6f" stroke="#e5e5c8" stroke-width="3" stroke-linejoin="round"><path d="M-10 85Q8 48 30 62q12-38 36-11 22-24 37 12 22-12 36 22z"/><path d="M350 85q13-26 30-17 14-36 35-12 21-14 38 29z"/><path d="M720 85q14-40 35-25 20-31 41 2 26-11 41 23z"/><path d="M1110 85q14-36 35-20 14-28 37-10 24-4 37 30z"/></g></svg>';
$('far').innerHTML=far+far;$('near').innerHTML=near+near;
let q=0,target=0,raf=0,paused=false,three=null,yaw=0,pitch=0,drag=null;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const popOrder={clock:0,garden:1,map:2,cafe:3,camera:4,music:5};
// Chapter indices stay stable for the deferred focus content.
const chapters=[
 {label:'专注',en:'FOCUS & NOTES',sub:'番茄钟 · 今日小事',icon:'◷',color:'#d7ad58',keys:['clock','garden']},
 {label:'习惯',en:'LITTLE HABITS',sub:'每日习惯 · 打卡',icon:'✿',color:'#9eb39a',keys:['garden']},
 {label:'心情',en:'MOOD & MUSIC',sub:'心情 · 壁纸 · 音乐',icon:'♫',color:'#ca8c79',keys:['music']},
 {label:'地图',en:'TRAVEL MAP',sub:'旅行地图 · 明信片',icon:'◇',color:'#92b4c0',keys:['map']},
 {label:'咖啡',en:'SLOW CAFE',sub:'咖啡馆 · 配方收藏',icon:'☕',color:'#d5ae65',keys:['cafe']},
 {label:'相册',en:'TRAVEL ALBUM',sub:'旅途照片 · 剪贴页',icon:'▣',color:'#c98f81',keys:['camera']},
 {label:'设置',en:'SETTINGS',sub:'显示 · 音量 · 存档',icon:'⚙',color:'#d9c6a2',keys:[]}
];
// The focus chapter remains registered at index 0 for its later migration.
const chapterBookmarks=[
 {chapter:1,color:'#914e44',edge:'#55302b',thread:'#e1ae75',length:1.04},
 {chapter:3,color:'#647762',edge:'#3a4c3c',thread:'#d1b084',length:1.10},
 {chapter:4,color:'#657a82',edge:'#394d54',thread:'#cbb393',length:1.00},
 {chapter:5,color:'#a47a49',edge:'#5b412d',thread:'#e3bf8b',length:1.13}
 /* V2.59.60 去掉「设置」、V2.59.65 去掉「心情」章节书签；chapters 数组留着保持序号不变 */
];
let section=chapterBookmarks[0].chapter,fold=1,turning=false,turnAngle=0,turnVisible=false,turnRaf=0;

function makeLeatherGrain(){
 const grain=document.createElement('canvas');
 grain.width=128;grain.height=352;
 const ctx=grain.getContext('2d'),pixels=ctx.createImageData(grain.width,grain.height);
 let seed=741;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<pixels.data.length;i+=4){
  const shade=222+Math.floor(random()*33);
  pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=shade;pixels.data[i+3]=255;
 }
 ctx.putImageData(pixels,0,0);
 for(let i=0;i<3700;i++){
  const x=random()*grain.width,y=random()*grain.height,r=.45+random()*1.9;
  ctx.strokeStyle=i%3?'#493f352c':'#ffffff80';
  ctx.lineWidth=.55;
  ctx.beginPath();ctx.ellipse(x,y,r,r*(.4+random()*.45),random()*Math.PI,.35,Math.PI*1.62);ctx.stroke();
 }
 return grain;
}

function paintBookmark(bookmark,grain){
 const canvas=document.createElement('canvas');
 canvas.width=grain.width;canvas.height=grain.height;
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 ctx.fillStyle=bookmark.color;ctx.fillRect(0,0,w,h);
 ctx.globalCompositeOperation='multiply';ctx.drawImage(grain,0,0);ctx.globalCompositeOperation='source-over';
 const finish=ctx.createLinearGradient(0,0,w,0);
 for(const [at,color] of [[0,'#342114a0'],[.025,'#34211465'],[.06,'#ffe4b52c'],
  [.14,'#ffe4b501'],[.83,'#38221408'],[.95,'#ffe3b422'],[1,'#342114a0']])finish.addColorStop(at,color);
 ctx.fillStyle=finish;ctx.fillRect(0,0,w,h);
 for(const x of [12,w-12]){
  ctx.strokeStyle='#3d281755';ctx.lineWidth=2.5;
  ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();
  for(let y=12;y<h-9;y+=15){
   ctx.fillStyle='#3220157a';ctx.beginPath();ctx.arc(x,y,2.5,0,Math.PI*2);ctx.moveTo(x+3.1,y+8);ctx.arc(x+.6,y+8,2.5,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle=bookmark.thread;ctx.lineWidth=3.45;ctx.lineCap='round';
   ctx.beginPath();ctx.moveTo(x-.45,y);ctx.lineTo(x+.6,y+8);ctx.stroke();
  }
 }
 return canvas;
}
const bookmarkGrain=makeLeatherGrain();
const bookmarkRoot=document.querySelector('.chapter-bookmarks');
const access=document.createElement('div');
access.className='chapter-access';access.setAttribute('role','group');access.setAttribute('aria-label','章节导航');
access.hidden=true;$('zone').append(access);

function buildBookmarkButton(root,bookmark){
 const button=document.createElement('button');
 button.type='button';button.dataset.chapter=bookmark.chapter;
 button.setAttribute('aria-label',chapters[bookmark.chapter].sub);
 button.addEventListener('pointerdown',event=>event.stopPropagation());
 button.addEventListener('click',()=>activateBookmark(bookmark.chapter));
 root.append(button);
 return button;
}

for(const bookmark of chapterBookmarks){
 bookmark.texture=paintBookmark(bookmark,bookmarkGrain);
 const button=buildBookmarkButton(bookmarkRoot,bookmark);
 button.style.setProperty('--leather','url('+bookmark.texture.toDataURL()+')');
 button.style.setProperty('--edge',bookmark.edge);
 button.style.setProperty('--length',Math.round(bookmark.length*100)+'px');
 const keyButton=buildBookmarkButton(access,bookmark);
 keyButton.addEventListener('focus',()=>{
  if(keyButton.matches(':focus-visible'))three?.focusBookmark(bookmark.chapter);
 });
 keyButton.addEventListener('blur',()=>three?.focusBookmark(-1));
}
const bookmarkButtons=[...bookmarkRoot.children,...access.children];

function activateBookmark(i){
 if(turning||raf)return;
 if(q<.05){
  section=i;syncChapter();animate(1);
 }else if(q>=.98){
  selectChapter(i);
 }
}
const headings=['left','right'].map(id=>{const h=document.createElement('div');h.className='chapter-heading';$(id).append(h);return h});
/* V2.59.70 翻开后皮扣挂在右边（钉在封底右缘），合上时才是封面上那条 */
const beltR=document.createElement('div');beltR.className='leatherbelt belt-r';beltR.innerHTML='<i class="buckle"></i>';cssbook.append(beltR);
const leaf=document.createElement('div');leaf.className='turn-leaf';leaf.innerHTML='<i></i><i></i>';cssbook.append(leaf);
function inChapter(a){return chapters[section].keys.includes(a.key)}
function chapterNumber(index){return chapterBookmarks.findIndex(bookmark=>bookmark.chapter===index)+1}
function syncChapter(){
 const chapter=chapters[section],number=chapterNumber(section);
 headings[0].innerHTML=chapter.en+'<small>'+chapter.sub+'</small>';
 headings[1].innerHTML='CHAPTER '+String(number).padStart(2,'0')+'<small>Another Me Somewhere</small>';
 document.querySelector('#left .pageNum').textContent=String(number*2-1).padStart(2,'0');
 document.querySelector('#right .pageNum').textContent=String(number*2).padStart(2,'0');
 $('chapter-notice').textContent=chapter.sub+' · 点击书签翻页 · 拖动改变视角';
 for(const button of bookmarkButtons)button.setAttribute('aria-current',String(+button.dataset.chapter===section));
 if(three)three.chapter(section);
}
function selectChapter(i){if(i===section||turning||q<.98||raf)return;turning=true;const old=section,forward=i>old;const start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const duration=reduced?120:1450;$('toggle').disabled=slider.disabled=true;let swapped=false;
function tick(now){const f=clamp((now-start)/duration);if(f<.24){fold=1-smooth(f/.24);turnVisible=false}else if(f<.76){fold=0;turnVisible=true;const k=smooth((f-.24)/.52);turnAngle=Math.PI*(forward?k:1-k);if(k>=.5&&!swapped){section=i;swapped=true;syncChapter()}}else{if(!swapped){section=i;swapped=true;syncChapter()}turnVisible=false;fold=smooth((f-.76)/.24)}
pose(q);if(f<1)turnRaf=requestAnimationFrame(tick);else{turnRaf=0;turning=false;fold=1;turnVisible=false;$('toggle').disabled=slider.disabled=false;pose(q)}}turnRaf=requestAnimationFrame(tick)}
syncChapter();
function rise(a,p){if(!inChapter(a))return 0;const start=.60+popOrder[a.key]*.053;const order=chapters[section].keys.indexOf(a.key);return smooth((p-start)/.135)*smooth(clamp((fold-order*.16)/(1-order*.16)))}
function pose(p){q=clamp(p);cssbook.style.setProperty('--shift',(-237.5*(1-q))+'px');cssbook.style.setProperty('--hinge',180*(1-smooth((q-.16)/.84))+'deg');cssbook.classList.toggle('belt-open',q>=.16);cssbook.style.setProperty('--clasp',(-115*smooth(q/.16))+'deg');$('base').style.left=(50*(1-q)-1)+'%';for(const a of assets){let k=rise(a,q);a.el.style.setProperty('--rise',-90*k+'deg');a.el.style.setProperty('--upright',k);a.el.style.visibility=!inChapter(a)||(a.side==='left'&&q<.51)?'hidden':'visible'}leaf.style.display=turnVisible?'block':'none';leaf.style.transform='translateZ(8px) rotateY('+(-turnAngle*180/Math.PI)+'deg)';for(const b of bookmarkButtons)b.setAttribute('aria-disabled',String((q>=.05&&q<.98)||turning));for(const child of $('left').querySelectorAll('.path,.pageNum,.chapter-heading'))child.style.visibility=q<.51?'hidden':'visible';$('cover').style.pointerEvents=q<.08?'auto':'none';$('cover').tabIndex=q<.05?0:-1;slider.value=Math.round(q*100);pct.textContent=Math.round(q*100)+'%';toggle.textContent=q>.5?'合上手账':'打开手账';toggle.setAttribute('aria-expanded',String(q>.5));if(three)three.pose(q)}
function animate(end){if(turning)return;cancelAnimationFrame(raf);target=end;let start=performance.now(),old=q,duration=Math.max(150,(end>old?2600:2200)*Math.abs(end-old));function tick(t){let f=clamp((t-start)/duration);pose(old+(end-old)*smooth(f));if(f<1)raf=requestAnimationFrame(tick);else raf=0}raf=requestAnimationFrame(tick)}
toggle.onclick=()=>animate(raf?1-target:q>.5?0:1);$('cover').onclick=()=>animate(1);$('cover').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();animate(1)}};slider.oninput=()=>{cancelAnimationFrame(raf);raf=0;pose(+slider.value/100);target=q};/* The same distance integral drives all motion. Never reset phase on pause. */
