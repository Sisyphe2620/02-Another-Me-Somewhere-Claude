// Another Me Somewhere · 视角拖动、点击书签、舞台缩放。
function view(){cssbook.style.setProperty('--tilt',(48+pitch*28)+'deg');cssbook.style.setProperty('--roll',(-2+yaw*28)+'deg');if(three)three.view(yaw,pitch)}$('reset').onclick=()=>{yaw=pitch=0;view()};const zone=$('zone');
zone.addEventListener('pointerdown',event=>{
 if(drag||!event.isPrimary||event.button!==0)return;
 event.preventDefault();
 drag={id:event.pointerId,x:event.clientX,y:event.clientY,yaw,pitch,moved:false};
 zone.setPointerCapture(event.pointerId);
});
zone.addEventListener('pointermove',event=>{
 if(!drag||event.pointerId!==drag.id)return;
 const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
 if(Math.hypot(dx,dy)>5)drag.moved=true;
 if(drag.moved){yaw=clamp(drag.yaw+dx/500,-.7,.7);pitch=clamp(drag.pitch+dy/350,-.9,.9);view()}
});
zone.addEventListener('pointerup',event=>{
 if(!drag||event.pointerId!==drag.id)return;
 const click=!drag.moved&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<=5;
 drag=null;
 if(!click)return;
 const chapter=three&&(q<.05||q>=.98)&&!turning&&!raf?three.pick(event.clientX,event.clientY):-1;
 if(chapter<0&&three&&q>=.98&&!turning&&!raf&&three.hitClasp?.(event.clientX,event.clientY)){animate(0);return}// 打开时点右边的皮革扣合上手账
 if(chapter>=0)activateBookmark(chapter);
 else if(q<.05)animate(1);
});
function cancelDrag(event){if(drag?.id===event.pointerId)drag=null}
zone.addEventListener('pointercancel',cancelDrag);
zone.addEventListener('lostpointercapture',cancelDrag);
function resize(){const w=document.documentElement.clientWidth||innerWidth,h=document.documentElement.clientHeight||innerHeight;stage.style.setProperty('--fit',String(Math.max(.01,Math.min(w/1440,h/900))));}addEventListener('resize',resize);addEventListener('orientationchange',resize);if(window.visualViewport)window.visualViewport.addEventListener('resize',resize);if(window.ResizeObserver)new ResizeObserver(resize).observe(document.documentElement);resize();pose(0);function clock(){$('clock').textContent=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}clock();setInterval(clock,30000);
