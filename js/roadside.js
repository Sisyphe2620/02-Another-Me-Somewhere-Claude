// 路边景物（V2.47）：火车开动时路边经过的树、灌木、草丛、栅栏，偶尔路过道口信号灯、路标、小屋等
// 按"世界坐标"确定性生成，滚出屏幕就回收，不会出现固定周期的重复。train.js 每帧调用 window.roadside(dist)
// 图在 assets/roadside/（tools/slice_roadside.py 切图）；远处一层也只用树和灌木，避免和桌面壁纸里的山冲突
(()=>{
 const scene=document.querySelector('.railscene');if(!scene)return;
 const GROUND=96,FAR_K=1440/34/GROUND; // 和 train.js 一致：近处每单位距离 96px，远处更慢
 const P='assets/roadside/';
 const H=(k,s)=>{let x=Math.imul(k^0x9e3779b9,0x85ebca6b)^Math.imul(s+1,0xc2b2ae35);x^=x>>>15;x=Math.imul(x,0x2c1b3c6d);x^=x>>>12;return (x>>>0)/4294967296};
 const pick=(a,h)=>a[Math.floor(h*a.length)%a.length];
 const TREES=['tree0','tree1','tree2','tree3','tree4','tree0','tree1','tree2','tree3','tree5'];
 const BUSH=['bush0','bush1','bush2','bush3','bush4','bush5'],GRASS=['grass0','grass1','grass2','grass3','grass4','grass5'],FENCE=['fence0','fence1','fence2'];
 // 偶尔路过的小物件（铁轨前面，做得小一点，只挡住一点车轮）：[图, 高度px]
 const PROPS=[['crossing',62],['crossing',62],['signal',58],['milestone',28],['busstop',52],['lantern',38],['mailbox',38],['scarecrow',50],['cat',28],['sheep0',30],['sheep1',22],['sign',36]];
 // 车厢几乎占满整条，比车厢矮的东西放在铁轨后面会被挡住，所以：后面只放高树和电线杆/风车，矮的东西都放到铁轨前面
 const mk=(cls,z)=>{const d=document.createElement('div');d.className='rs-layer '+cls;d.style.zIndex=z;scene.insertBefore(d,scene.querySelector('.rail'));return d};
 const far=mk('rs-far',1),back=mk('rs-back',2),front=document.createElement('div');front.className='rs-layer rs-front';front.style.zIndex=7;scene.insertBefore(front,scene.querySelector('#near'));
 scene.classList.add('rs-on');
 const L=[
  {el:far,slot:40,k:FAR_K,gen:(k)=>{const h=H(k,1);if(h<.55)return[pick(TREES,H(k,2)),78+H(k,3)*34,48];return null}},
  {el:back,slot:62,k:1,gen:(k)=>{const h=H(k,1);
    if(H(k,9)<.03)return[H(k,10)<.5?'pole':'windmill',H(k,10)<.5?118:104,44];
    if(h<.42)return[pick(TREES,H(k,2)),116+H(k,3)*52,40+H(k,4)*6];return null}},
  {el:front,slot:70,k:1,gen:(k)=>{const h=H(k,1);
    if(H(k,9)<.045){const p=PROPS[Math.floor(H(k,10)*PROPS.length)];return[p[0],p[1],4,p[0]==='crossing']}
    if(h<.26)return[pick(GRASS,H(k,2)),18+H(k,3)*8,2+H(k,4)*6];
    if(h<.38)return[pick(BUSH,H(k,2)),26+H(k,3)*14,0+H(k,4)*5];
    if(h<.42)return[pick(FENCE,H(k,2)),22,4];return null}}
 ];
 L.forEach(l=>l.live=new Map());
 const VW=()=>scene.clientWidth||1440;
 function place(l,off,t){const w=VW(),k0=Math.floor((-off-220)/l.slot),k1=Math.ceil((-off+w+60)/l.slot),seen=new Set();
  for(let k=k0;k<=k1;k++){const g=l.gen(k);if(!g)continue;seen.add(k);let it=l.live.get(k);
   if(!it){const im=document.createElement('img');im.alt='';im.draggable=false;im.decoding='async';im.src=P+g[0]+'.webp';im.style.height=g[1].toFixed(0)+'px';im.style.bottom=g[2].toFixed(0)+'px';if(H(k,7)<.5&&!/crossing|signal|sign|busstop|milestone|mailbox|windmill|pole/.test(g[0]))im.dataset.flip=1;
    it={im,x:k*l.slot+H(k,5)*l.slot*.6,blink:g[3]};l.el.appendChild(im);l.live.set(k,it)}
   it.im.style.transform='translateX('+(it.x+off).toFixed(1)+'px)'+(it.im.dataset.flip?' scaleX(-1)':'');
   if(it.blink){const on=Math.floor(t*2.2)%2===0;const src=P+(on?'crossing-on':'crossing')+'.webp';if(it.on!==on){it.on=on;it.im.src=src}}}
  for(const [k,it] of l.live)if(!seen.has(k)){it.im.remove();l.live.delete(k)}}
 window.roadside=dist=>{const t=performance.now()/1000,o=dist*GROUND;for(const l of L)place(l,o*l.k,t)};
 // 道口信号灯停站时也要闪：火车停下时 train.js 不再逐帧调用，这里自己补一个慢刷新
 let lastD=0;const _rs=window.roadside;window.roadside=d=>{lastD=d;_rs(d)};setInterval(()=>{if(document.hidden)return;_rs(lastD)},450);
})();
