// Another Me Somewhere · 车厢背景音乐：打开哪节车厢就放哪节的曲子，全部用 Web Audio 现场生成（不需要音频文件）。
// 只在声音模式为"音乐+音效"时播放；切换场景时淡入淡出。
(()=>{
 const S=window.sfx;if(!S)return;
 const mf=m=>440*Math.pow(2,(m-69)/12);
 // 和弦用 MIDI 音高写；pat 是 16 步的节奏型（一小节）
 const P={
  locomotive:{name:'蒸汽车头',bpm:96,bars:1,chords:[[50,53,57],[46,50,53],[41,45,48],[48,52,55]],pad:'warm',bass:{pat:[0,4,8,12],wave:'triangle'},perc:{pat:[0,2,4,6,8,10,12,14],kind:'chug'},lead:{wave:'triangle',oct:12,prob:.35,steps:[0,6,8,14],decay:.6}},
  bedroom:{name:'卧室摇篮曲',bpm:62,bars:1,chords:[[60,64,67],[57,60,64],[53,57,60],[55,59,62]],pad:'soft',arp:{pat:[0,4,8,12],seq:[0,1,2,1],oct:12,ins:'musicbox'},extra:{kind:'twinkle',prob:.3}},
  living:{name:'客厅午后',bpm:78,bars:1,chords:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],pad:'soft',comp:{pat:[0,6,10],ins:'epiano'},bass:{pat:[0,8],wave:'sine'},lead:{wave:'sine',oct:12,prob:.3,steps:[2,4,12,14],decay:.8}},
  postal:{name:'邮政车厢',bpm:112,bars:1,chords:[[55,59,62],[60,64,67],[62,66,69],[55,59,62]],arp:{pat:[0,2,4,6,8,10,12,14],seq:[0,2,1,2,0,2,1,2],oct:12,ins:'pizz'},bass:{pat:[0,8],wave:'triangle'},perc:{pat:[4,12],kind:'tick'}},
  observation:{name:'观景车厢',bpm:58,bars:2,chords:[[57,61,64,68],[59,63,66,69],[57,61,64,68],[54,57,61,64]],pad:'air',extra:{kind:'sparkle',prob:.45},lead:{wave:'sine',oct:24,prob:.2,steps:[0,8],decay:1.6}},
  cafe:{name:'咖啡馆波萨诺瓦',bpm:92,bars:1,chords:[[50,53,57,60,64],[43,53,57,59,64],[48,52,55,59,62],[45,52,55,58,61]],comp:{pat:[0,3,6,10,13],ins:'epiano'},bass:{pat:[0,6,8,14],wave:'sine',fifth:[6,14]},perc:{pat:[0,2,4,6,8,10,12,14],kind:'brush'},lead:{wave:'sine',oct:12,prob:.28,steps:[2,5,9,12],decay:.7}},
  greenhouse:{name:'温室雨后',bpm:84,bars:1,chords:[[52,56,59],[57,61,64],[59,63,66],[49,52,56]],arp:{pat:[0,3,6,8,11,14],seq:[0,1,2,1,0,2],oct:12,ins:'marimba'},bass:{pat:[0],wave:'sine'},extra:{kind:'chirp',prob:.35}},
  lab:{name:'实验室',bpm:100,bars:1,chords:[[57,60,64],[53,57,60],[50,53,57],[52,56,59]],arp:{pat:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],seq:[0,1,2,3,2,1,0,1,2,3,2,1,0,1,2,1],oct:12,ins:'glass'},bass:{pat:[0,8],wave:'triangle'},extra:{kind:'bubble',prob:.6}},
  entertainment:{name:'娱乐室',bpm:74,bars:1,chords:[[48,52,55,59],[45,48,52,55],[50,53,57,60],[43,47,50,53]],comp:{pat:[0,7,10],ins:'epiano'},bass:{pat:[0,10],wave:'sine'},perc:{pat:[4,12],kind:'snap'},extra:{kind:'crackle',prob:1}},
  arcade:{name:'游戏机',bpm:132,bars:1,chords:[[60,64,67],[55,59,62],[57,60,64],[53,57,60]],arp:{pat:[0,2,4,6,8,10,12,14],seq:[0,1,2,3,2,1,0,2],oct:12,ins:'chip'},bass:{pat:[0,4,8,12],wave:'triangle'},perc:{pat:[2,6,10,14],kind:'hat'}},
  aquarium:{name:'鱼缸水下',bpm:54,bars:2,chords:[[51,55,58,62],[56,60,63,67]],pad:'water',extra:{kind:'bubble',prob:.8},lead:{wave:'sine',oct:12,prob:.25,steps:[0,6,10],decay:1.4}},
  flatbed:{name:'专注台',bpm:70,bars:1,chords:[[57,60,64,67],[53,57,60,64],[48,52,55,59],[55,59,62,65]],pad:'soft',comp:{pat:[0,10],ins:'epiano'},bass:{pat:[0],wave:'sine'},perc:{pat:[0,4,8,12],kind:'clock'},lead:{wave:'sine',oct:12,prob:.18,steps:[0,8],decay:1.2}}
 };
 const SCALE=[0,2,4,7,9];// 旋律用五声音阶，随便怎么走都好听
 let cur=null,bus=null,timer=null,step=0,next=0,lastMel=72,crackle=null;
 const A=()=>S.ctx();
 function env(g,t,a,peak,dur){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur)}
 function osc(c,type,f,t,dur,peak,{a=.005,to=bus,detune=0,filter=null}={}){
  const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;o.detune.value=detune;env(g,t,a,peak,dur);
  if(filter){const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=filter;o.connect(fl).connect(g)}else o.connect(g);g.connect(to);o.start(t);o.stop(t+dur+.05);
 }
 function noise(c,t,dur,peak,freq,type='highpass',q=1){
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=noiseBuf(c);s.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=q;env(g,t,.002,peak,dur);s.connect(f).connect(g).connect(bus);s.start(t);s.stop(t+dur+.05);
 }
 let nb=null;function noiseBuf(c){if(!nb){nb=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return nb}
 const INS={
  musicbox:(c,f,t)=>{osc(c,'sine',f,t,1.4,.09);osc(c,'sine',f*4,t,.35,.025)},
  pizz:(c,f,t)=>osc(c,'triangle',f,t,.25,.09,{filter:2400}),
  epiano:(c,f,t,d=.9)=>{osc(c,'sine',f,t,d,.06);osc(c,'sine',f*2,t,d*.4,.018);osc(c,'triangle',f,t,.08,.02)},
  marimba:(c,f,t)=>{osc(c,'sine',f,t,.45,.1);osc(c,'sine',f*4,t,.08,.03)},
  glass:(c,f,t)=>osc(c,'sine',f,t,.22,.05,{filter:3000}),
  chip:(c,f,t)=>osc(c,'square',f,t,.12,.035,{filter:3500})
 };
 function pad(c,p,notes,t,dur){
  const kind=p.pad,peak={warm:.035,soft:.03,air:.028,water:.032}[kind]||.03,cut={warm:900,soft:1400,air:3200,water:700}[kind]||1200;
  notes.forEach(n=>[-6,6].forEach(dt=>osc(c,kind==='air'?'sine':'triangle',mf(n),t,dur+.6,peak/notes.length*2.2,{a:dur*.35,detune:dt,filter:cut})));
 }
 function extra(c,kind,t){
  if(kind==='bubble'){const f=500+Math.random()*700;const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.2,t+.08);env(g,t,.003,.05,.1);o.connect(g).connect(bus);o.start(t);o.stop(t+.15)}
  else if(kind==='chirp'){for(let i=0;i<2+Math.random()*3;i++){const tt=t+i*.09,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(2800,tt);o.frequency.exponentialRampToValueAtTime(4200,tt+.05);env(g,tt,.003,.018,.07);o.connect(g).connect(bus);o.start(tt);o.stop(tt+.1)}}
  else if(kind==='sparkle'||kind==='twinkle'){const base=kind==='sparkle'?84:79;[0,4,7].forEach((d,i)=>osc(c,'sine',mf(base+d+SCALE[Math.floor(Math.random()*5)]),t+i*.12,.6,.02))}
  else if(kind==='crackle'){for(let i=0;i<6;i++)if(Math.random()<.5)noise(c,t+Math.random()*1.5,.01,.012,3000)}
 }
 function perc(c,kind,t){
  if(kind==='chug')noise(c,t,.09,.03,600,'bandpass',1.2);
  else if(kind==='tick'||kind==='clock')noise(c,t,.03,kind==='clock'?.025:.03,kind==='clock'?5000:3500);
  else if(kind==='brush')noise(c,t,.12,.014,4500);
  else if(kind==='hat')noise(c,t,.04,.02,7000);
  else if(kind==='snap')noise(c,t,.06,.03,1800,'bandpass',2);
 }
 function schedule(p,i,t){
  const c=A(),s=i%16,bar=Math.floor(i/16),ch=p.chords[Math.floor(bar/p.bars)%p.chords.length],stepDur=60/p.bpm/4;
  if(p.pad&&s===0&&bar%p.bars===0)pad(c,p,ch,t,stepDur*16*p.bars);
  if(p.bass&&p.bass.pat.includes(s)){const root=ch[0]-12+(p.bass.fifth?.includes(s)?7:0);osc(c,p.bass.wave,mf(root),t,stepDur*3.5,.08,{filter:600})}
  if(p.arp&&p.arp.pat.includes(s)){const k=p.arp.seq[p.arp.pat.indexOf(s)%p.arp.seq.length];INS[p.arp.ins](c,mf(ch[k%ch.length]+p.arp.oct+(k>=ch.length?12:0)),t)}
  if(p.comp&&p.comp.pat.includes(s))ch.slice(1).forEach((n,j)=>INS[p.comp.ins](c,mf(n+12),t+j*.012,stepDur*3));
  if(p.perc&&p.perc.pat.includes(s))perc(c,p.perc.kind,t);
  if(p.lead&&p.lead.steps.includes(s)&&Math.random()<p.lead.prob){
   const root=ch[0]%12,cands=[];for(let o=60;o<=84;o+=12)SCALE.forEach(d=>cands.push(o+(root+d)%12));
   const near=cands.filter(n=>Math.abs(n-lastMel)<=5);lastMel=(near.length?near:cands)[Math.floor(Math.random()*(near.length||cands.length))];
   osc(c,p.lead.wave,mf(lastMel+p.lead.oct-12),t,p.lead.decay,.05,{a:.02,filter:2600});
  }
  if(p.extra&&s===0&&Math.random()<p.extra.prob)extra(c,p.extra.kind,t+Math.random()*stepDur*8);
 }
 function start(key){
  const c=A();if(!c||c.state!=='running')return false;const p=P[key];if(!p)return false;
  stop();cur=key;bus=c.createGain();bus.gain.setValueAtTime(0,c.currentTime);bus.gain.linearRampToValueAtTime(1.5,c.currentTime+1.6);bus.connect(S.out());
  step=0;next=c.currentTime+.08;const b=bus;
  timer=setInterval(()=>{if(bus!==b)return;const p=P[cur];while(next<c.currentTime+.35){schedule(p,step,next);next+=60/p.bpm/4;step++}},90);
  return true;
 }
 function stop(){
  if(!bus)return;const c=A(),b=bus;clearInterval(timer);timer=null;bus=null;cur=null;
  try{b.gain.cancelScheduledValues(c.currentTime);b.gain.setValueAtTime(b.gain.value,c.currentTime);b.gain.linearRampToValueAtTime(0,c.currentTime+1.2);setTimeout(()=>b.disconnect(),1400)}catch{}
 }
 // ---------- 看现在打开的是哪个场景 ----------
 const vis=sel=>{const e=document.querySelector(sel);return e&&!e.hidden};
 function scene(){
  if(vis('.fishsea'))return'aquarium';
  if(vis('.fish-pond'))return'aquarium';
  if(vis('.cafe-overlay')||vis('.cups-overlay'))return'cafe';
  if(vis('.ws-green'))return'greenhouse';
  if(vis('.ws-lab'))return'lab';
  if(vis('.pomo'))return'flatbed';
  const lib=[...document.querySelectorAll('.lib-overlay')].find(o=>!o.hidden);
  if(lib?.querySelector('#ar-title'))return'arcade';
  if(lib?.querySelector('#lb-title'))return'entertainment';
  const cv=[...document.querySelectorAll('.carview')].find(o=>!o.hidden&&o.querySelector('#carview-title'));
  if(cv&&window.carViewKey)return P[window.carViewKey]?window.carViewKey:null;
  if(document.querySelector('.farm.on'))return'greenhouse';
  return null;
 }
 setInterval(()=>{
  const want=(S.musicOn?S.musicOn():S.mode()==='all')&&!document.hidden?scene():null;
  if(want===cur)return;
  if(!want){stop();return}
  start(want);
 },400);
 window.bgm={presets:P,current:()=>cur,start,stop};
})();
