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
 // 铁轨后面只放灌木（树太干扰，V2.47.1），小草、栅栏和偶尔路过的小物件放在铁轨前面
 const mk=(cls,z)=>{const d=document.createElement('div');d.className='rs-layer '+cls;d.style.zIndex=z;scene.insertBefore(d,scene.querySelector('.rail'));return d};
 const far=mk('rs-far',1),back=mk('rs-back',2),front=document.createElement('div');front.className='rs-layer rs-front';front.style.zIndex=7;scene.insertBefore(front,scene.querySelector('#near'));
 scene.classList.add('rs-on');
 const L=[
  {el:far,slot:40,k:FAR_K,gen:()=>null},// 远处不放东西（V2.47.1 用户：树太干扰）
  {el:back,slot:54,k:1,gen:(k)=>{const h=H(k,1);if(h<.5)return[pick(BUSH,H(k,2)),23+H(k,3)*13,24+H(k,4)*4];return null}},// 铁轨后面只放小灌木（V2.47.2 缩到 0.5 倍：23-36px）
  {el:front,slot:70,k:1,gen:(k)=>{const h=H(k,1);
    if(H(k,9)<.045){const p=PROPS[Math.floor(H(k,10)*PROPS.length)];return[p[0],p[1],0,p[0]==='crossing']}
    if(h<.26)return[pick(GRASS,H(k,2)),18+H(k,3)*8,0];
    if(h<.36)return[pick(BUSH,H(k,2)),32+H(k,3)*18,0];// 火车前景灌木：时不时出现，32-50px（原后排灌木的 0.7 倍）；底边贴屏幕底，不能是负数，否则会被屏幕底裁掉
    if(h<.42)return[pick(FENCE,H(k,2)),22,0];return null}}
 ];
 L.forEach(l=>l.live=new Map());
 const VW=()=>L[0].el.clientWidth||scene.clientWidth||1440;// 路边层在宽屏时会往两边延伸（V2.52.0），按层的实际宽度生成
 function place(l,off,t){const w=VW(),k0=Math.floor((-off-220-w*.4)/l.slot),k1=Math.ceil((-off+w*1.4+60)/l.slot),seen=new Set();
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
