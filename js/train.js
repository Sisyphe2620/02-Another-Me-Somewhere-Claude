// Another Me Somewhere · 列车：速度、加减速、视差、蒸汽。
const trainMotion=(()=>{
 const farEl=$('far'),nearEl=$('near'),railEl=document.querySelector('.railscene .rail'),trainEl=document.querySelector('.train-assembly'),tunnelEl=$('tunnel'),rod=document.querySelector('.drive-rod'),wheels=[...document.querySelectorAll('.spinwheel')],smokeRoot=$('steam-particles'),button=$('pause'),label=document.querySelector('.journeylabel');
 const svgNS='http://www.w3.org/2000/svg',reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const mod=(v,n)=>((v%n)+n)%n;
 let speed=1,dist=0,goal=1,phase='running',elapsed=0,from=1,duration=0,hold=0,burst=[],particles=[],regular=.7,last=0,handle=0;
 const pool=Array.from({length:18},()=>{const e=document.createElementNS(svgNS,'use');e.setAttribute('href','#steam-cloud');e.style.display='none';smokeRoot.append(e);return e});
 function puff(strength){if(reduce)return;const el=pool.find(e=>e.style.display==='none');if(!el)return;const i=particles.length;el.style.display='';particles.push({el,age:0,life:2.3+strength*.65,size:.36+strength*.18+(i%3)*.045,dx:19+strength*27,dy:26+strength*11,twist:(i%2?1:-1)*7})}
 function status(){button.textContent=goal===0?'继续列车':'暂停列车';button.setAttribute('aria-pressed',String(goal===0));const msg={running:'慢慢旅行',braking:'缓慢减速中…',stopped:'列车已停靠',starting:'列车启动中…'}[phase];label.textContent='● ON THE RAIL · '+msg}
 function targetSpeed(v){goal=v;from=speed;elapsed=0;hold=v===1&&speed<.06?.38:0;duration=(v===0?3.1:4.0)*Math.abs(v-speed);duration=Math.max(.18,duration);phase=v===0?'braking':'starting';if(v===1){burst=[0,.19,.41,.68];puff(1);burst.shift()}else burst=[];status();wake()}
 function step(dt){
  if(phase==='braking'||phase==='starting'){
    elapsed+=dt;
    if(phase==='starting'){while(burst.length&&elapsed>=burst[0]){burst.shift();puff(1)}}
    const f=clamp((elapsed-hold)/duration);const previous=speed;speed=from+(goal-from)*smooth(f);
    dist+=dt*(previous+speed)/2;
    if(f>=1){speed=goal;phase=goal?'running':'stopped';status()}
  }else dist+=dt*speed;
  if(speed>.12){regular-=dt*speed;if(regular<=0){puff(.35+speed*.2);regular+=1.4}}
  for(const p of particles){p.age+=dt;let f=clamp(p.age/p.life);if(f>=1){p.el.style.display='none';continue}const opacity=Math.min(1,f*11)*(1-smooth((f-.58)/.42));p.el.setAttribute('transform','translate('+(77+p.dx*f*f).toFixed(2)+' '+(18-p.dy*f-10*f*f).toFixed(2)+') rotate('+(p.twist*f).toFixed(2)+') scale('+(p.size*(.58+1.1*f)).toFixed(3)+')');p.el.setAttribute('opacity',opacity.toFixed(3))}
  particles=particles.filter(p=>p.age<p.life);
 }
 function render(){farEl.style.transform='translateX('+(-1440+mod(dist*1440/34,1440))+'px)';nearEl.style.transform='translateX('+(-1440+mod(dist*96,1440))+'px)';railEl.style.backgroundPosition=mod(dist*96,70)+'px 0';tunnelEl.style.transform='translateX('+(-225+mod((dist+14)*96,1680))+'px)';trainEl.style.transform='translateY('+(-.65*(1-Math.cos(dist*2*Math.PI/1.8))/2*speed)+'px)';for(const w of wheels){const t=parseFloat(w.style.getPropertyValue('--turn'))||1;w.style.transform='rotate('+(-mod(dist/t,1)*360)+'deg)'}const a=dist*2*Math.PI/1.069;rod.style.transform='translate('+(2*Math.cos(a))+'px,'+(-2*Math.sin(a))+'px)'}
 function frame(now){handle=0;const dt=last?Math.min(.1,Math.max(0,(now-last)/1000)):0;last=now;step(dt);render();if(phase!=='stopped'||particles.length)handle=requestAnimationFrame(frame);else last=0}
 function wake(){if(!handle){last=0;handle=requestAnimationFrame(frame)}}
 button.onclick=()=>targetSpeed(1-goal);status();render();wake();
 return {getState:()=>({speed,dist,phase,particles:particles.length}),targetSpeed,step,render};
})();
