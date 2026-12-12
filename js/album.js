// Another Me Somewhere · 手账「相册」章节：旅途相册（V2.59.65）
// 列车每次在整点大站停稳，自动拍一张拍立得：按旅途时间画天色（清晨、白天、傍晚、夜里），前面是车站当时的样子（随修缮等级变），
// 下面手写站名和日期。手账左右两页各贴 3 张，像剪贴本一样歪着、贴纸胶带；手账旁边的小卡片翻页、看张数。
// 最多存 120 张（旧的自动挪出），存储键 ams-album-v1 {list:[{i,ts,lv,h}]}。
(()=>{
 const KEY='ams-album-v1',CH=chapters.findIndex(c=>c.label==='相册');if(CH<0)return;
 let S={list:[]};try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
 const MAX=120,PER=6;let page=0;
 Object.assign(I18N.zh,{'al.title':'旅途相册','al.empty':'还没有照片。列车在整点大站停稳时，会自动拍一张。','al.page':'第 {p} / {n} 页','al.count':'一共 {n} 张','al.hint':'每到一座整点大站停稳，就自动拍一张拍立得。','al.snap':'咔嚓！在{st}拍了一张照片','al.prev':'上一页','al.next':'下一页'});
 Object.assign(I18N.en,{'al.title':'Travel Album','al.empty':'No photos yet. The train takes one whenever it stops at an hourly station.','al.page':'Page {p} / {n}','al.count':'{n} photos','al.hint':'A polaroid is taken automatically at every hourly station stop.','al.snap':'Click! A photo at {st}','al.prev':'Previous','al.next':'Next'});

 // ---------- 自动拍照 ----------
 let lastKey='';
 setInterval(()=>{if(typeof trainMotion==='undefined'||trainMotion.stationKind?.()!=='big'||trainMotion.getState().phase!=='stopped')return;
  const i=HOUR_STATIONS.indexOf(trainMotion.stationName?.()||'');if(i<0)return;const key=(window.cafe?.hourKey?.()||'')+'#'+i;if(key===lastKey||S.last===key)return;lastKey=key;S.last=key;
  S.list.unshift({i,ts:Date.now(),lv:window.amsEco?.lv?.(i)??3,h:new Date(journeyNow()).getHours(),feat:!!window.amsFeature?.isToday?.(i)});if(S.list.length>MAX)S.list.length=MAX;page=0;save();
  window.sfx?.pop?.();setTimeout(()=>window.cafe?.toast?.(t('al.snap',{st:HOUR_STATIONS[i]})),2500);draw();render()},2000);

 // ---------- 手账里两页平铺的剪贴本 ----------
 {const old=assets.find(a=>a.key==='camera'&&!a.album);if(old){old.key='camera-ph';if(old.el)old.el.style.display='none'}}
 const pages=['left','right'].map(side=>{const c=document.createElement('canvas');c.width=880;c.height=820;const a={key:'camera',side,x:14,y:20,w:440,h:410,album:true,src:''};
  const card=document.createElement('div');card.className='card';Object.assign(card.style,{left:a.x+'px',top:a.y+'px',width:a.w+'px',height:a.h+'px'});const im=document.createElement('img');im.alt='';card.append(im);
  document.getElementById(side)?.append(card);a.el=card;a.img=im;a.cv=c;assets.push(a);return a});
 {const _rise=rise;rise=(a,p)=>a.album?0:_rise(a,p)}
 const NN=i=>String(i+1).padStart(2,'0'),VAR=['a','a','b',''];
 const imgs={};function photoImg(p){const v=VAR[p.lv]??'',src=v?'assets/stations/station-'+NN(p.i)+'-'+v+'.webp':'assets/stations/station-'+NN(p.i)+'.webp';
  if(!imgs[src]){const im=new Image();im.onload=()=>draw();im.onerror=()=>{if(v){const o=new Image();o.onload=()=>draw();o.src='assets/stations/station-'+NN(p.i)+'.webp';imgs[src]=o}};im.src=src;imgs[src]=im}return imgs[src]}
 const SKY=h=>h>=5&&h<8?['#f7c6b0','#fbe6c4']:h>=8&&h<17?['#8cc4ec','#d8eefa']:h>=17&&h<20?['#e98b5d','#f6c98a']:['#1d2a52','#3f4f86'];
 function polaroid(g,p,x,y,rot,seed){const W=360,H=330,ph=260;g.save();g.translate(x,y);g.rotate(rot);
  g.shadowColor='rgba(60,40,20,.3)';g.shadowBlur=10;g.shadowOffsetY=4;g.fillStyle=p.feat?'#f3d27a':'#fffdf7';g.fillRect(-W/2,-H/2,W,H);g.shadowColor='transparent';if(p.feat){g.strokeStyle='#b8862a';g.lineWidth=4;g.strokeRect(-W/2+5,-H/2+5,W-10,H-10);g.fillStyle='#b8862a';g.font='28px "AMS Type",serif';g.textAlign='center';g.textBaseline='middle';g.fillText('★',W/2-24,-H/2+24)}   /* V2.59.66 今日特色站的照片带金边 */
  const px=-W/2+16,py=-H/2+16,pw=W-32,phh=ph-24;const [a,b]=SKY(p.h);const gr=g.createLinearGradient(0,py,0,py+phh);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(px,py,pw,phh);
  if(p.h<5||p.h>=20){g.fillStyle='rgba(255,255,230,.9)';for(let k=0;k<14;k++){const r=(seed*31+k*97)%1000;g.fillRect(px+(r*7)%pw,py+(r*3)%(phh*.5),2,2)}}
  g.fillStyle='#8fb37a';g.fillRect(px,py+phh-26,pw,26);
  const im=photoImg(p);if(im&&im.complete&&im.naturalWidth){const s=Math.min(pw*.94/im.naturalWidth,(phh-14)/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;g.save();g.beginPath();g.rect(px,py,pw,phh);g.clip();g.drawImage(im,px+(pw-w)/2,py+phh-h-6,w,h);g.restore()}
  if(p.h<5||p.h>=20){g.fillStyle='rgba(20,30,70,.28)';g.fillRect(px,py,pw,phh)}
  g.strokeStyle='rgba(0,0,0,.08)';g.strokeRect(px,py,pw,phh);
  const d=new Date(p.ts);g.fillStyle='#4a3a28';g.font='600 26px "AMS Type","Songti SC",Georgia,serif';g.textAlign='left';g.textBaseline='alphabetic';g.fillText(HOUR_STATIONS[p.i],-W/2+20,H/2-22);
  g.font='20px "AMS Type",Georgia,serif';g.textAlign='right';g.fillStyle='#8a7350';g.fillText((d.getMonth()+1)+'/'+d.getDate()+' '+String(p.h).padStart(2,'0')+':00',W/2-18,H/2-22);
  g.fillStyle=['rgba(232,160,150,.75)','rgba(150,200,190,.75)','rgba(240,205,120,.75)'][seed%3];g.save();g.translate(0,-H/2);g.rotate(-rot*1.5+(seed%2?.12:-.1));g.fillRect(-55,-14,110,28);g.restore();
  g.restore()}
 let dt=0;function draw(){clearTimeout(dt);dt=setTimeout(()=>{const n=Math.max(1,Math.ceil(S.list.length/PER));if(page>=n)page=n-1;const L=S.list.slice(page*PER,page*PER+PER);
  pages.forEach((a,pi)=>{const g=a.cv.getContext('2d'),W=a.cv.width,H=a.cv.height;g.clearRect(0,0,W,H);
   if(pi===0){g.fillStyle='#5a4630';g.font='600 40px "AMS Type","Songti SC",Georgia,serif';g.textAlign='left';g.textBaseline='top';g.fillText(t('al.title'),24,8)}
   if(!L.length&&pi===1){g.fillStyle='#8a6a40';g.font='26px "AMS Type","Songti SC",Georgia,serif';g.textAlign='left';g.textBaseline='top';wrap(g,t('al.empty'),30,60,W-60,36)}
   const spots=pi===0?[[230,250],[640,330],[300,620]]:[[230,230],[640,300],[440,620]];
   L.slice(pi*3,pi*3+3).forEach((p,k)=>{const seed=(p.ts/1000|0)%997;polaroid(g,p,spots[k][0],spots[k][1],((seed%9)-4)*.025,seed)})});
  pages.forEach(a=>{const url=a.cv.toDataURL('image/png');a.src=url;a.img.src=url;if(three?.retex)three.retex(a,url)})},60)}
 function wrap(g,s,x,y,w,lh){let line='';for(const ch of s){if(g.measureText(line+ch).width>w){g.fillText(line,x,y);y+=lh;line=ch}else line+=ch}g.fillText(line,x,y)}
 draw();

 // ---------- 手账旁边的小卡片：翻页 ----------
 const bar=document.createElement('div');bar.className='sl-bar hb-bar';bar.hidden=true;document.getElementById('stage')?.append(bar);
 function render(){if(bar.hidden)return;const n=Math.max(1,Math.ceil(S.list.length/PER));
  bar.innerHTML=`<b class="sl-name">📷 ${t('al.title')}</b><p class="sl-info">${S.list.length?t('al.count',{n:S.list.length})+' · '+t('al.page',{p:page+1,n}):t('al.empty')}<br>${t('al.hint')}</p>`+
   (S.list.length>PER?`<div class="hb-add"><button class="cf-mini" data-p="-1" ${page?'':'disabled'}>‹ ${t('al.prev')}</button><button class="cf-mini" data-p="1" ${page<n-1?'':'disabled'}>${t('al.next')} ›</button></div>`:'')}
 bar.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;page=Math.max(0,page+ +b.dataset.p);window.sfx?.pop?.();render();draw()});
 let shown=false;setInterval(()=>{const show=section===CH&&q>.97;if(show!==shown){shown=show;bar.hidden=!show;if(show)render()}},300);
 window.album={state:()=>S,draw};
 document.fonts?.load('20px "AMS Type"').then(()=>draw()).catch(()=>{});/* V2.59.71 打字机字体载入后重画 */
})();
