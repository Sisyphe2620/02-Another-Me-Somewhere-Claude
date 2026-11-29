/* V1.0.6 · original procedural pixel landscapes; no remote assets. */
export function makeWallpaper(name){
 const themes={
 '晴日花园':{sky:['#789fbd','#c6d8c4','#f4dba1'],far:'#86a49a',mid:'#70977f',near:'#496e58',ground:'#6e9459',leaf:['#375b45','#547c4c','#81a35e'],water:'#8db4b0',light:'#fff0b6',kind:'garden'},
 '静谧湖边':{sky:['#667f9b','#b5ccd1','#efdcb6'],far:'#819aab',mid:'#5b8292',near:'#365e68',ground:'#587e69',leaf:['#294e4e','#416a5d','#72907b'],water:'#6a9ea8',light:'#f9dfaa',kind:'lake'},
 '雨夜车窗':{sky:['#171f39','#283c51','#4c6470'],far:'#384f61',mid:'#294353',near:'#1b3540',ground:'#344d48',leaf:['#1d3440','#304c4d','#536565'],water:'#486775',light:'#e7ba75',kind:'rain'},
 '温暖夕阳':{sky:['#8c779d','#e3a19a','#f5c17c'],far:'#a88d9c',mid:'#8c8889',near:'#695e65',ground:'#8b795b',leaf:['#63554e','#9d694e','#d4a264'],water:'#ba9393',light:'#ffedb0',kind:'sunset'},
 '清晨山野':{sky:['#7d9bb4','#c0d7d5','#f7edc2'],far:'#99b0b8',mid:'#75988c',near:'#4c766d',ground:'#668b60',leaf:['#365b50','#577e61','#90a77b'],water:'#8db7b6',light:'#fff4c8',kind:'mountain'}
 };
 const t=themes[name];if(!t)return null;
 const cv=document.createElement('canvas');cv.width=640;cv.height=360;const c=cv.getContext('2d');
 c.imageSmoothingEnabled=false;
 let seed=8183+Object.keys(themes).indexOf(name)*7919;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const int=(a,b)=>a+Math.floor(rand()*(b-a+1));
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const mix=(a,b,p)=>{let v=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));const A=v(a),B=v(b);return '#'+A.map((x,i)=>Math.round(x+(B[i]-x)*p).toString(16).padStart(2,'0')).join('')};
 function disc(x,y,r,col){for(let dy=-r;dy<=r;dy++){let w=Math.floor(Math.sqrt(r*r-dy*dy));rect(x-w,y+dy,2*w+1,1,col)}}
 function ridge(base,amp,freq,color,offset){for(let x=0;x<640;x+=2){let h=Math.round(base-amp*(.42+.29*Math.sin(x*freq+offset)+.19*Math.sin(x*freq*2.3+offset)+.10*Math.sin(x*freq*5.7)));rect(x,h,2,360-h,color)}}
 for(let y=0;y<230;y+=3){let p=y/230;rect(0,y,640,3,p<.55?mix(t.sky[0],t.sky[1],p/.55):mix(t.sky[1],t.sky[2],(p-.55)/.45))}
 const night=t.kind==='rain';
 if(!night){const sx=t.kind==='sunset'?470:490,sy=t.kind==='sunset'?133:78;disc(sx,sy,23,mix(t.light,t.sky[2],.38));disc(sx,sy,19,t.light)}
 else for(let i=0;i<70;i++)rect(int(0,639),int(5,120),1,1,'#879aa7');
 function cloud(x,y,w){const col=mix(t.sky[1],t.light,night?.06:.40);for(let i=0;i<6;i++){let ox=Math.round(x+i*w/7),oy=y+int(-3,4);rect(ox,oy,w/4,3,col);rect(ox+3,oy-3,w/5,3,col)}}
 for(let i=0;i<11;i++)cloud(int(-30,610),int(22,125),int(25,95));
 ridge(213,t.kind==='mountain'?114:72,.015,t.far,1);
 if(t.kind==='mountain'){
   for(let x=0;x<640;x+=2){let peak=197-115*(.42+.29*Math.sin(x*.015+1)+.19*Math.sin(x*.0345+1)+.10*Math.sin(x*.0855));if(peak<125)rect(x,peak,2,Math.max(1,(125-peak)*.55), '#e9e9d9')}
 }
 ridge(231,61,.021,t.mid,3);ridge(247,40,.032,t.near,6);
 const lake=t.kind==='lake'||night;
 if(lake){rect(0,233,640,127,t.water);for(let y=233;y<360;y+=4){rect(0,y,640,4,mix(t.water,t.near,(y-233)/320));for(let j=0;j<5;j++){let x=int(0,630);rect(x,y,int(5,36),1,mix(t.water,t.light,.15+rand()*.23))}}}
 else{rect(0,238,640,122,t.ground);for(let y=238;y<360;y+=3)rect(0,y,640,3,mix(t.ground,t.near,(y-238)/180))}
 function pine(x,y,h,col){let w=Math.max(4,Math.floor(h*.24));rect(x-1,y-h,3,h,'#514e43');for(let i=0;i<3;i++){let top=y-h+i*h*.23,len=Math.round(h*.52);for(let j=0;j<len;j+=2){let ww=Math.max(1,Math.round(w*(j/len)*(.65+i*.25)));rect(x-ww,top+j,2*ww+1,2,col)}}}
 for(let i=0;i<62;i++)pine(int(0,639),int(235,250),int(11,39),mix(t.near,t.leaf[0],rand()*.65));
 if(lake){for(let x=0;x<640;x+=2){let y=329-10*Math.sin(x*.021)-9*Math.sin(x*.043);rect(x,y,2,360-y,t.ground)}}
 else{
   // A curved ochre trail narrows into the distance, made of pixel steps.
   for(let y=240;y<360;y++){let p=(y-240)/120,x=325+Math.sin(p*2.2)*80-p*55,w=2+p*p*93;rect(x-w,y,w*2,1,mix('#c6ac7d',t.sky[2],.13));if(y%4===0)rect(x-w,y,3,1,'#a38d66')}
 }
 function tree(x,y,h){rect(x-3,y-h+8,6,h-8,night?'#38434a':'#6c5745');rect(x+1,y-h+11,2,h-13,'#91745a');for(let j=0;j<35;j++){let a=rand()*Math.PI*2,r=Math.sqrt(rand()),dx=Math.cos(a)*h*.31*r,dy=Math.sin(a)*h*.30*r;disc(Math.round(x+dx),Math.round(y-h*.73+dy),int(5,Math.max(6,Math.floor(h*.16))),t.leaf[j%3])}}
 for(const [x,y,h] of [[15,351,88],[55,309,49],[99,323,61],[580,341,72],[626,356,100],[542,304,38]]){if(t.kind==='mountain'||night)pine(x,y,h,t.leaf[0]);else tree(x,y,h)}
 function cottage(x,y){rect(x,y-25,47,25,night?'#56646a':'#e1c7a2');for(let k=0;k<18;k++)rect(x-5+k,y-26-k,57-k*2,1,night?'#34444e':'#9c6953');rect(x+29,y-21,9,21,'#796252');rect(x+7,y-19,10,9,t.light);rect(x+11,y-19,1,9,'#7e6a56');rect(x+7,y-15,10,1,'#7e6a56');rect(x+37,y-42,5,15,'#806f5d')}
 if(t.kind==='garden'||t.kind==='sunset'||t.kind==='mountain')cottage(126,259);else cottage(101,240);
 for(let i=0;i<340;i++){let x=int(0,639),y=int(lake?337:258,359);if(!lake&&Math.abs(x-(325+Math.sin((y-240)/120*2.2)*80-(y-240)/120*55))<10+Math.pow((y-240)/120,2)*95)continue;rect(x,y,int(1,3),1,t.leaf[int(0,2)]);if(i%9===0&&!night){rect(x,y-2,1,2,t.leaf[0]);rect(x-1,y-4,3,2,[t.light,'#d99b90','#f0d49b'][i%3])}}
 if(night){for(let i=0;i<210;i++){let x=int(0,639),y=int(0,359);for(let j=0;j<int(3,7);j++)rect(x-j,y+j,1,1,mix(t.sky[1],'#a9c1ca',.36))}}
 return cv;
}
const cache=new Map();
export function getWallpaper(name){if(!cache.has(name)){const cv=makeWallpaper(name);if(cv)cache.set(name,cv.toDataURL('image/png'))}return cache.get(name)||''}
export function applyWallpaper(name){
 const root=document.getElementById('frame'),wall=document.getElementById('wallpaper');if(!root||!wall)return;
 const src=getWallpaper(name);
 if(src){wall.style.backgroundImage='url("'+src+'")';wall.style.filter='none';wall.style.imageRendering='pixelated'}
 else {wall.style.removeProperty('background-image');wall.style.removeProperty('filter');wall.style.removeProperty('image-rendering')}
}
