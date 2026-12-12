// Another Me Somewhere · 音效：全部用 Web Audio 现场合成（不需要音频文件）。
// V2.59.70 起音乐和音效分开开关：snd={mus,fx}，存储键 ams-snd-v2（旧的 ams-sfx-v1 all/sfx/off 自动换算）。车轮声算音效。
(()=>{
 const KEY='ams-snd-v2';let snd={mus:true,fx:true};
 try{const v=JSON.parse(localStorage.getItem(KEY));if(v)snd={mus:!!v.mus,fx:!!v.fx};else{const old=localStorage.getItem('ams-sfx-v1');if(old==='sfx')snd={mus:false,fx:true};else if(old==='off')snd={mus:false,fx:false}}}catch{}
 /* 兼容旧接口：all=两个都开，sfx=只有音效，music=只有音乐，off=全关 */
 const modeOf=()=>snd.mus&&snd.fx?'all':snd.fx?'sfx':snd.mus?'music':'off';
 let ac=null,master=null,noiseBuf=null;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function ctx(){
  if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.55;master.connect(ac.destination);
   noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{return null}}
  if(ac.state==='suspended')ac.resume();return ac;
 }
 // 浏览器要求用户先有一次点击才允许出声
 addEventListener('pointerdown',()=>ctx(),{once:true,capture:true});
 const on=()=>snd.fx;
 function tone(f,dur,{type='sine',gain=.15,at=0,to=null,attack=.005}={}){
  const c=ctx();if(!c||!on())return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(master);o.start(t);o.stop(t+dur+.05);
 }
 function noise(dur,{freq=1000,q=1,type='bandpass',gain=.15,at=0,to=null,attack=.005}={}){
  const c=ctx();if(!c||!on())return null;const t=c.currentTime+at,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
  s.buffer=noiseBuf;s.loop=true;f.type=type;f.frequency.setValueAtTime(freq,t);if(to)f.frequency.exponentialRampToValueAtTime(to,t+dur);f.Q.value=q;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f).connect(g).connect(master);s.start(t);s.stop(t+dur+.05);return {s,f,g};
 }
 const S={
  click(){tone(1500,.05,{type:'triangle',gain:.06,to:900});noise(.03,{freq:3500,gain:.03,type:'highpass'})},
  coin(){tone(1318,.09,{type:'triangle',gain:.12});tone(1976,.35,{type:'triangle',gain:.12,at:.08})},
  buy(){tone(988,.08,{type:'triangle',gain:.1});tone(1318,.25,{type:'triangle',gain:.1,at:.07})},
  bell(){[1568,2093].forEach((f,i)=>tone(f,1.2,{gain:.08,at:i*.12}));tone(3136,.6,{gain:.03,at:.12})},
  sparkle(){[1047,1319,1568,2093,2637].forEach((f,i)=>tone(f,.35,{gain:.07,at:i*.06}))},
  /* V2.59.68 咖啡豆小精灵欢呼：一串错开的、往上滑的小"啾啾"声，最后一声高高的"哇～" */
  cheer(){[0,.08,.17,.23,.33,.41,.52,.6].forEach((at,i)=>{const f=1250+((i*373)%650);tone(f,.08,{type:'triangle',gain:.045,at,to:f*1.7,attack:.004});tone(f*2,.05,{type:'sine',gain:.012,at:at+.01})});tone(1900,.32,{type:'sine',gain:.035,at:.72,to:2700})},
  poof(){noise(.6,{freq:2400,to:180,type:'lowpass',gain:.22,attack:.02});tone(160,.3,{gain:.06,to:70})},
  pop(){tone(420,.12,{gain:.16,to:950});noise(.05,{freq:2500,gain:.05})},
  soil(){noise(.22,{freq:380,type:'lowpass',gain:.25,attack:.01});tone(110,.15,{gain:.08,to:70})},
  splash(){noise(.5,{freq:1800,to:500,q:.7,gain:.25,attack:.01});noise(.25,{freq:5000,type:'highpass',gain:.06,at:.03})},
  bloop(){tone(320,.18,{gain:.16,to:140})},
  reel(){for(let i=0;i<7;i++)noise(.03,{freq:4200,gain:.05,at:i*.045,type:'highpass'})},
  paper(){noise(.12,{freq:4000,type:'highpass',gain:.06,attack:.02});noise(.16,{freq:3000,type:'highpass',gain:.05,at:.13,attack:.03})},
  clink(){tone(2637,.7,{gain:.07});tone(3520,.5,{gain:.05,at:.01});tone(5274,.25,{gain:.025,at:.01})},
  plop(){tone(520,.1,{gain:.08,to:300})},
  open(){noise(.18,{freq:600,to:1800,gain:.05,attack:.05})}
 };
 // 拉花倒奶：按住时持续的"沙沙"声
 let pourNode=null;
 S.pourStart=()=>{const c=ctx();if(!c||!on()||pourNode)return;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=noiseBuf;s.loop=true;f.type='bandpass';f.frequency.value=900;f.Q.value=.8;g.gain.value=0;g.gain.linearRampToValueAtTime(.09,c.currentTime+.08);s.connect(f).connect(g).connect(master);s.start();pourNode={s,f,g}};
 S.pourMove=v=>{if(pourNode&&ac)pourNode.f.frequency.setTargetAtTime(700+Math.min(1,v)*1400,ac.currentTime,.05)};
 S.pourStop=()=>{if(!pourNode||!ac)return;const p=pourNode;pourNode=null;p.g.gain.setTargetAtTime(0,ac.currentTime,.06);p.s.stop(ac.currentTime+.4)};

 // ---------- 车轮声：哐当—哐当，速度越快越密 ----------
 let clackT=0,lastNow=performance.now();
 function clack(at,soft){noise(.09,{freq:420,type:'lowpass',gain:soft?.05:.08,at,attack:.003});tone(95,.08,{gain:soft?.025:.04,at,to:60})}
 setInterval(()=>{
  const now=performance.now(),dt=(now-lastNow)/1000;lastNow=now;
  if(!snd.fx||!ac||ac.state!=='running'||document.hidden||typeof trainMotion==='undefined')return;
  const v=trainMotion.getState().speed;if(v<.08){clackT=0;return}
  clackT-=dt*v;if(clackT<=0){clack(0,false);clack(.13/Math.max(.4,v),true);clackT+=1.25}
 },50);

 // ---------- 声音开关：音乐、音效两个按钮并排（V2.59.70） ----------
 if(typeof I18N!=='undefined'){Object.assign(I18N.zh,{'snd.mus':'🎵 音乐','snd.fx':'🔔 音效','snd.on':'开','snd.off':'关'});Object.assign(I18N.en,{'snd.mus':'🎵 Music','snd.fx':'🔔 Sound FX','snd.on':'on','snd.off':'off'})}
 const tt=(k,d)=>typeof t==='function'?t(k):d;
 const btn=document.createElement('span');btn.className='sfx-btn snd-pair';
 btn.innerHTML='<button type="button" class="trainctl" data-snd="mus"></button><button type="button" class="trainctl" data-snd="fx"></button>';
 const sync=()=>{btn.querySelectorAll('[data-snd]').forEach(b=>{const k=b.dataset.snd,v=snd[k];b.textContent=tt('snd.'+k,k==='mus'?'🎵 音乐':'🔔 音效')+' · '+tt(v?'snd.on':'snd.off',v?'开':'关');b.setAttribute('aria-pressed',v);b.classList.toggle('off',!v)})};sync();
 btn.addEventListener('click',e=>{const b=e.target.closest('[data-snd]');if(!b)return;snd[b.dataset.snd]=!snd[b.dataset.snd];try{localStorage.setItem(KEY,JSON.stringify(snd))}catch{}sync();ctx();if(snd.fx)S.click()});
 addEventListener('DOMContentLoaded',()=>document.querySelector('.railscene')?.append(btn));
 if(document.readyState!=='loading')document.querySelector('.railscene')?.append(btn);

 // ---------- 通用按钮点击声 ----------
 document.addEventListener('click',e=>{
  const b=e.target.closest('button,[role="button"]');if(!b||btn.contains(b)||b.disabled)return;
  if(b.matches('[data-buy],[data-buycup],[data-mix],[data-harvest],[data-plant],[data-ldone],[data-unlock]'))return;// 这些有专门的声音
  S.click();
 },true);

 window.sfx={...S,muted:()=>!snd.fx,mode:modeOf,musicOn:()=>snd.mus,fxOn:()=>snd.fx,quiet:reduce,ctx,out:()=>master};
})();
