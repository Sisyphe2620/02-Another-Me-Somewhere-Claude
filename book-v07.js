/* V0.7: real-time low-poly pop-up journal, with V0.6 fallback. */
export async function mountJournal(){
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
 const el=id=>document.getElementById(id), book=el('amsBook'), desk=book.querySelector('.book-desk');
 if(!book||!desk)return;
 const host=document.createElement('div');host.id='ams3D';host.style.cssText='position:absolute;left:110px;top:0;width:1060px;height:406px;pointer-events:auto;z-index:1';
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(1060,406);renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
 host.append(renderer.domElement);renderer.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none';
 const scene=new T.Scene(), cam=new T.PerspectiveCamera(24,1060/406,.1,60);
 cam.position.set(1.15,10.2,13.5);cam.lookAt(0,.75,0);
 // Orbit the camera around the actual book rather than distorting the canvas.
 const focus=new T.Vector3(0,.75,0), home=new T.Spherical().setFromVector3(cam.position.clone().sub(focus));
 const orbit=new T.Spherical(), offset=new T.Vector3(), rad=Math.PI/180;
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 let yaw=0,pitch=0,zoom=1,returning=false,lastOrbit=0,gesture=null;
 const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function applyOrbit(){
   orbit.set(home.radius,home.phi+pitch,home.theta+yaw);
   cam.position.copy(offset.setFromSpherical(orbit).add(focus));
   cam.lookAt(focus);
   // Small framing allowance at the extremes prevents the paper edge being clipped.
   cam.fov=24+3.5*Math.max(Math.abs(yaw)/(40*rad),Math.abs(pitch)/(10*rad));
   cam.zoom=zoom;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 }
 function resetOrbit(resetZoom=false){
   if(resetZoom)zoom=1;
   returning=!reduceMotion()&&(Math.abs(yaw)+Math.abs(pitch)>.0005);
   lastOrbit=0;if(!returning){yaw=0;pitch=0}
   applyOrbit();request();
 }
 function animateOrbit(t){
   if(!returning)return;
   const dt=lastOrbit?Math.min(50,t-lastOrbit):16;lastOrbit=t;
   const damping=Math.exp(-dt/135);yaw*=damping;pitch*=damping;
   if(Math.abs(yaw)+Math.abs(pitch)<.0006){yaw=pitch=0;returning=false}
   applyOrbit();if(returning)request();
 }
 scene.add(new T.HemisphereLight(0xfff2d4,0x697e70,2.1));
 const sun=new T.DirectionalLight(0xffe3b0,3.1);sun.position.set(-6,11,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:.5,far:28});sun.shadow.bias=-.0005;sun.shadow.normalBias=.025;scene.add(sun);
 const colors={paper:0xf1dfac,edge:0xc3a773,cover:0x344e40,brass:0xc5a062,red:0xa84c37,wood:0x895b3d,cream:0xf2d9a0,green:0x67835b,ink:0x38483d};
 const mat=(c)=>new T.MeshStandardMaterial({color:c,roughness:.82,flatShading:true});
 const mesh=(g,c,p,x=0,y=0,z=0)=>{let m=new T.Mesh(g,typeof c==='number'?mat(c):c);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
 const box=(p,w,h,d,c,x=0,y=0,z=0)=>mesh(new T.BoxGeometry(w,h,d),c,p,x,y,z);
 const cyl=(p,r1,r2,h,c,x=0,y=0,z=0,n=10)=>mesh(new T.CylinderGeometry(r1,r2,h,n),c,p,x,y,z);
 const ico=(p,r,c,x,y,z)=>mesh(new T.IcosahedronGeometry(r,0),c,p,x,y,z);
 const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
 const label=(p,lines,w,h,x,y,z,opts={})=>{
   const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;
   const ctx=canvas.getContext('2d'), tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide,depthWrite:false}));m.position.set(x,y,z);if(opts.flat){m.rotation.x=-Math.PI/2;m.position.y+=.065}p.add(m);
   function draw(words){ctx.clearRect(0,0,768,256);if(opts.bg){ctx.fillStyle=opts.bg;ctx.fillRect(0,0,768,256)}ctx.fillStyle=opts.color||'#425342';ctx.textAlign='center';ctx.textBaseline='middle';const rows=Array.isArray(words)?words:[words];rows.forEach((l,i)=>{ctx.font=(opts.bold?'bold ':'')+(opts.size|| (rows.length>1?60:100))+'px '+(opts.font||'Georgia, Microsoft YaHei, sans-serif');ctx.fillText(l,384,256*(i+.5)/rows.length,730)});tex.needsUpdate=true}
   draw(lines);return {mesh:m,draw};
 };
 // Horizontal book: rounded-looking stacked signatures, curved top pages, binding and ribbon.
 const base=group(scene);
 box(base,13.3,.15,6.8,0x5a392c,0,-.26,0);
 box(base,13.22,.14,6.72,colors.cover,0,-.16,0);
 for(let i=0;i<12;i++){const y=-.06+i*.021;box(base,6.35,.022,6.35,i%3===0?0xc3ab80:0xe1c899,-3.22,y,0);box(base,6.35,.022,6.35,i%3===0?0xc3ab80:0xe1c899,3.22,y,0)}
 function pageSurface(side){
   const g=new T.PlaneGeometry(6.36,6.34,30,12);g.rotateX(-Math.PI/2);const a=g.attributes.position;
   for(let i=0;i<a.count;i++){let x=a.getX(i);let u=(x+3.18)/6.36;if(side<0)u=1-u;a.setY(i,.19+.12*Math.sin(u*Math.PI)+.025*Math.sin(a.getZ(i)*.7))}
   g.computeVertexNormals();const m=mesh(g,colors.paper,base,side*3.22,0,0);m.castShadow=false;return m;
 }
 pageSurface(-1);pageSurface(1);box(base,.07,.055,6.34,0x9a8059,0,.195,0);
 const ribbon=box(base,.35,.045,1.05,colors.red,.32,.01,3.65);ribbon.rotation.y=.12;
 // Printed page margins, rendered onto the surface rather than UI boxes.
 for(const side of [-1,1]){
   for(const z of [-2.94,2.94])box(base,5.8,.012,.025,0xc5ae7d,side*3.22,.27,z);
   for(const x of [side*.35,side*6.08])box(base,.025,.012,5.88,0xc5ae7d,x,.25,0);
 }
 const daily=group(scene), away=group(scene), objects=[];
 function hit(g,action,title){g.userData.action=action;g.userData.title=title;objects.push(g);return g}
 const deskTop=(p,w,d,x,z)=>box(p,w,.09,d,0xd8bc85,x,.34,z);
 function tree(p,x,z,scale=1){const g=group(p,x,.32,z);g.scale.setScalar(scale);cyl(g,.085,.14,.8,colors.wood,0,.4,0);ico(g,.48,0x668056,0,1.05,0);ico(g,.35,0x91a36a,.22,1.35,.03);ico(g,.32,0x78915b,-.25,1.23,-.03);return g}
 function plant(p,x,z){const g=group(p,x,.33,z);cyl(g,.36,.25,.49,0xb66d47,0,.245,0);cyl(g,.38,.38,.08,0xd18d60,0,.49,0);cyl(g,.31,.31,.03,0x6a5035,0,.54,0);cyl(g,.025,.03,.82,0x54784b,0,.94,0);for(let i=0;i<5;i++){const a=i*2.4;let leaf=ico(g,.19,0x678b4e,Math.cos(a)*.23,.7+i*.14,Math.sin(a)*.23);leaf.scale.set(1.6,.4,.8);leaf.rotation.y=-a}ico(g,.17,0xc95539,.2,1.04,.2);ico(g,.14,0xc95539,-.21,.85,-.11);return g}
 function mug(p,x,z){const g=group(p,x,.34,z);cyl(g,.36,.30,.04,colors.cream,0,.02,0);cyl(g,.24,.19,.37,0xf0e3bc,0,.22,0);cyl(g,.20,.20,.018,0x5c3927,0,.413,0);const h=mesh(new T.TorusGeometry(.145,.045,6,14),0xf0e3bc,g,.25,.25,0);h.rotation.y=0;return g}
 // Chapter one: tiny working desk with a real mechanical clock, notebook and accessories.
 label(daily,['现实中的我','A LITTLE TIME FOR ME'],4.8,.75,-3.3,.31,-2.57,{flat:true,size:66,bold:true});
 label(daily,['今日小事','TODAY’S LITTLE THINGS'],4.8,.75,3.24,.31,2.48,{flat:true,size:60,bold:true});
 deskTop(daily,4.5,2.85,-3.3,.03);
 const clock=group(daily,-3.3,.4,-.2);clock.rotation.y=.08;
 box(clock,2.85,.16,1.4,0x68442e,0,.08,0);box(clock,2.56,1.65,1.1,colors.red,0,.98,0);box(clock,2.65,.15,1.18,0x784333,0,1.85,0);box(clock,2.32,1.39,.065,colors.brass,0,1.02,.58);box(clock,2.13,1.18,.07,0x9d5d43,0,1.02,.63);
 box(clock,1.95,.65,.06,0x293e32,0,1.27,.69);
 const digits=label(clock,'25:00',1.82,.6,0,1.27,.728,{color:'#ffe3a3',bold:true,font:'Courier New, monospace',size:185});
 const start=hit(group(clock,-.51,.55,.74),()=>el('start').click(),'开始 / 暂停番茄钟');box(start,.84,.30,.12,0xd5ad67);label(start,'开始',.78,.26,0,0,.064,{size:148,bold:true});
 const reset=hit(group(clock,.53,.55,.74),()=>timerReset(),'重置番茄钟');box(reset,.84,.30,.12,0xd5ad67);label(reset,'重置',.78,.26,0,0,.064,{size:148,bold:true});
 for(let x of [-1.04,1.04])for(let y of [.37,1.66]){let s=cyl(clock,.055,.055,.04,0xe3bb77,x,y,.68,10);s.rotation.x=Math.PI/2}
 const knob=cyl(clock,.19,.19,.22,colors.brass,.85,1.99,0);box(clock,.8,.12,.14,colors.brass,0,2.03,0);
 for(let x of [-.9,.9])box(clock,.42,.14,.6,0x513e2e,x,.07,.15);
 plant(daily,-5.28,-1.55);mug(daily,-1.3,1.34);
 const lamp=group(daily,-1.25,.34,-1.62);cyl(lamp,.38,.38,.09,colors.brass,0,.045,0);cyl(lamp,.045,.06,1.85,colors.brass,0,.94,0);const shade=cyl(lamp,.20,.58,.55,0x607957,0,1.85,0,12);shade.rotation.z=.12;cyl(lamp,.43,.43,.03,0xf2d69a,0,1.59,0,12);
 const notes=hit(group(daily,3.10,.34,.12),()=>el('amsTaskOpen').click(),'打开今日待办');notes.rotation.y=-.15;
 box(notes,4.08,.15,2.9,0x54705a,0,.08,0);
 for(let i=0;i<5;i++)box(notes,3.88,.04,2.72,i%2?0xddc99b:0xf2e1b9,0,.18+i*.04,0);
 for(let side of [-1,1]){let p=box(notes,1.91,.055,2.68,side<0?0xf4e6be:0xeed9ac,side*.98,.39,0);p.rotation.z=side*.035;for(let i=0;i<7;i++)box(notes,1.47,.007,.018,0xb7a078,side*.98,.435,-.95+i*.28)}
 for(let i=0;i<3;i++){let g=group(notes,-1.55,.44,-.94+i*.5);box(g,.18,.01,.18,0x6e825f);box(g,.12,.012,.12,colors.paper,0,.008,0)}
 let pencil=box(notes,.10,.11,2.35,0xbc8544,1.42,.50,.0);pencil.rotation.y=-.44;box(notes,.12,.02,.74,colors.red,.42,.43,1.29);
 const stack=group(daily,5.1,.33,-1.55);for(let i=0;i<3;i++){let b=box(stack,1.35,.19,.95,[0x975d43,0x637b5d,0xc2a267][i],0,.1+i*.2,0);b.rotation.y=(i-1)*.12;box(stack,1.24,.13,.94,colors.paper,.03,.1+i*.2,.015)}
 // Chapter two: an integrated little station village rather than separate icon cards.
 label(away,['远方的我','SLOWLY, SOMEWHERE'],4.7,.72,-3.2,.31,2.62,{flat:true,size:65,bold:true});
 const path=box(away,11.6,.025,.70,0xc8ad77,0,.32,1.22);path.rotation.y=.025;
 for(let x=-5.2;x<5.5;x+=.42)box(away,.29,.015,.48,0xe5c58e,x,.345,1.22);
 const cafe=hit(group(away,-3.45,.34,-.52),()=>el('amsCafe').click(),'经营移动咖啡馆');
 box(cafe,2.95,.15,2.25,0xb49465,0,.075,0);box(cafe,2.6,1.65,1.95,0xd1a26e,0,.91,0);
 const roof=mesh(new T.CylinderGeometry(1.65,1.65,2.85,3,1,false,Math.PI/2),0x45634d,cafe,0,2.05,0);roof.rotation.z=Math.PI/2;roof.rotation.y=Math.PI/2;roof.scale.set(.75,1,.8);
 box(cafe,2.7,.13,2.12,0x364b3c,0,1.76,0);
 box(cafe,.64,1.17,.06,0x865039,.74,.69,1.01);box(cafe,.48,.53,.075,0x6e9b92,.74,1.00,1.05);
 box(cafe,1.24,.82,.07,0x527467,-.58,1.01,1.02);box(cafe,.055,.82,.08,colors.cream,-.58,1.01,1.07);box(cafe,1.24,.05,.08,colors.cream,-.58,1.01,1.07);
 for(let i=0;i<8;i++){let a=box(cafe,.27,.075,.7,i%2?0xf1d9a2:0xa6533c,-.95+i*.27,1.46,1.22);a.rotation.x=.30}
 box(cafe,1.37,.31,.09,0xefd19a,0,1.64,1.02);label(cafe,'CAFÉ',1.25,.25,0,1.64,1.07,{size:125,bold:true});
 cyl(cafe,.37,.37,.09,colors.wood,-1.3,.74,1.73);cyl(cafe,.05,.07,.70,colors.wood,-1.3,.36,1.73);mug(away,-4.72,1.68).scale.setScalar(.5);
 tree(away,-5.5,-1.6,.95);tree(away,-1.55,-1.8,.72);tree(away,5.45,-1.72,.85);
 const map=hit(group(away,-.02,.34,-.2),()=>el('amsMap').click(),'打开旅行手账');
 map.rotation.y=.12;
 box(map,1.6,.075,1.9,0x8e7e53,0,.045,0);
 for(let i=0;i<3;i++){let m=box(map,.55,.045,1.85, i===1?0xe5d0a0:0xf1dfab,(i-1)*.55,.11,0);m.rotation.z=(i-1)*.12}
 for(let i=0;i<3;i++){let m=ico(map,.30,0x768e63,-.45+i*.39,.18,-.32+i*.14);m.scale.set(1,.11,.8)}
 for(let i=0;i<7;i++)cyl(map,.055,.055,.015,colors.red,-.55+i*.18,.17,.44-Math.sin(i)*.27,8);
 const pole=box(map,.10,1.25,.10,colors.wood,.12,.64,-.65);box(map,1.40,.33,.09,0xc7a165,.12,1.12,-.65);label(map,'旅行手账',1.33,.29,.12,1.12,-.595,{size:115,bold:true});
 const mail=hit(group(away,2.02,.34,-.1),()=>el('amsPostOpen').click(),'阅读明信片');
 box(mail,.65,.18,.66,0x7d755c,0,.09,0);box(mail,.75,1.2,.68,colors.red,0,.77,0);cyl(mail,.44,.44,.18,0xb95b43,0,1.42,0,8);box(mail,.48,.12,.05,0x5a3e30,0,1.07,.36);box(mail,.48,.41,.05,0xe9c48b,0,.70,.36);label(mail,'POST',.45,.32,0,.70,.39,{size:116,bold:true});
 const letter=hit(group(away,4.25,.34,.18),()=>el('amsPostOpen').click(),'远方来信');letter.rotation.y=-.13;
 box(letter,.10,1.8,.12,colors.wood,-1.12,.9,0);box(letter,.10,1.8,.12,colors.wood,1.12,.9,0);
 const card=box(letter,2.72,1.72,.075,0xf3dfab,0,1.45,.07);card.rotation.x=-.08;
 const note=label(letter,['海风很轻，','希望你有一段','不被打扰的时间。'],2.54,1.52,0,1.45,.132,{size:66,color:'#76543a'});note.mesh.rotation.x=-.08;
 box(letter,.47,.26,.02,0xc49a5f,1.02,2.12,.135);
 const route=label(away,['旅行中',''],4.9,.78,3.28,.31,2.50,{flat:true,size:62,bold:true});
 away.visible=false;
 // Real geometry page flip: paper rotates around the spine while old props fold down.
 const hinge=group(scene,0,.33,0);const flipPaper=box(hinge,6.30,.036,6.28,colors.paper,3.15,0,0);hinge.visible=false;
 const style=document.createElement('style');style.textContent='#amsBook.ams-real3d .book-desk{display:none}#amsBook.ams-real3d .book-room{background:linear-gradient(180deg,#142b27ce,#233f32aa 62%,transparent);border:0;box-shadow:none;pointer-events:none}#amsBook.ams-real3d .chapter-tabs{z-index:4;right:21px;top:112px}#amsBook.ams-real3d .masthead{z-index:3;left:28px;top:19px}#amsBook.ams-real3d .masthead b{font-size:17px}#amsBook.ams-real3d .nav-book{z-index:4;left:44px;right:44px;bottom:25px}#amsBook.ams-real3d .book-hint{z-index:4;bottom:7px}#amsBook.ams-real3d .todo-sheet{left:50%;top:42px;right:auto;bottom:auto;width:365px;min-height:260px;transform:translateX(-50%);z-index:12;pointer-events:auto}#amsBook.ams-real3d .todo-sheet .todo{height:170px}#ams3DActions{position:absolute;left:50%;bottom:30px;transform:translateX(-50%);display:flex;gap:6px;z-index:3;pointer-events:auto}#ams3DActions button{font-size:11px;padding:4px 9px;border-radius:3px;background:#ead5a4;color:#40513e;border:1px solid #a58a57}#ams3DHover{position:absolute;bottom:57px;left:50%;transform:translateX(-50%);color:#fff2c9;text-shadow:0 1px 4px #142b27;font-size:13px;pointer-events:none;z-index:3;white-space:nowrap}';
 const actionBar=document.createElement('div');actionBar.id='ams3DActions';const hoverLabel=document.createElement('div');hoverLabel.id='ams3DHover';
 let current=el('amsDaily').hidden?1:0,target=current,raf=0,transition=null,hover=null,lastDigits='',lastNote='',lastRoute='';
 const groups=[daily,away];groups[0].visible=current===0;groups[1].visible=current===1;
 function actions(){actionBar.replaceChildren();const list=current===0?[['开始 / 暂停',()=>el('start').click()],['重置',()=>timerReset()],['今日待办',()=>el('amsTaskOpen').click()]]:[['经营咖啡馆',()=>el('amsCafe').click()],['旅行手账',()=>el('amsMap').click()],['明信片',()=>el('amsPostOpen').click()]];for(const [name,fn]of list){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;actionBar.append(b)}}
 function sync(){const d=el('timer').textContent;if(d!==lastDigits){lastDigits=d;digits.draw(d)}
 const p=el('post').textContent;if(p!==lastNote){lastNote=p;const words=p.replace(/[「」]/g,'');const lines=words.match(/.{1,12}/gu)||[''];note.draw(lines.slice(0,4))}
 const info=el('place').textContent+' · '+el('next').textContent;if(info!==lastRoute){lastRoute=info;route.draw([el('place').textContent,el('next').textContent])}}
 function paint(t){raf=0;if(book.hidden||document.hidden)return;animateOrbit(t);sync();if(transition){const q=Math.min(1,(t-transition.start)/850);const old=groups[transition.from],incoming=groups[transition.to];if(q<.5){old.visible=true;old.scale.y=Math.max(.025,1-q*2);incoming.visible=false}else{old.visible=false;incoming.visible=true;incoming.scale.y=Math.max(.025,(q-.5)*2)}hinge.visible=q<1;hinge.rotation.z=(transition.to===1?1:-1)*Math.PI*q;flipPaper.position.x=transition.to===1?3.15:-3.15;if(q>=1){old.scale.y=1;incoming.scale.y=1;current=transition.to;transition=null;actions()}else request()}
 renderer.render(scene,cam)}
 function request(){if(!raf&&!book.hidden&&!document.hidden)raf=requestAnimationFrame(paint)}
 function change(){const next=el('amsDaily').hidden?1:0;if(next===target)return;if(transition){current=transition.to;groups.forEach((g,i)=>{g.visible=i===current;g.scale.y=1});transition=null;hinge.visible=false}target=next;setHover(null);if(matchMedia('(prefers-reduced-motion: reduce)').matches||book.hidden){groups.forEach((g,i)=>{g.visible=i===next;g.scale.y=1});current=next;transition=null;hinge.visible=false;actions();request();return}transition={from:current,to:next,start:performance.now()};request()}
 const ray=new T.Raycaster(), pointer=new T.Vector2();
 function pick(e){if(transition)return null;const b=renderer.domElement.getBoundingClientRect();if(!b.width||!b.height)return null;pointer.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(pointer,cam);const hits=ray.intersectObject(groups[current],true);if(!hits.length)return null;let p=hits[0].object;while(p&&p!==groups[current]){if(p.userData.action)return p;p=p.parent}return null}
 function setHover(g){if(g===hover)return;if(hover)hover.scale.setScalar(1);hover=g;if(g)g.scale.setScalar(1.045);hoverLabel.textContent=g?g.userData.title:'';renderer.domElement.style.cursor=g?'pointer':'grab';request()}
 // A captured pointer becomes a drag only after moving five CSS pixels.
 const surface=renderer.domElement;
 surface.setAttribute('aria-label','拖动手账旋转，松手保持角度；双击空白复位，滚轮缩放');
 surface.title='拖动旋转 · 松手保持角度 · 双击空白复位 · 滚轮缩放';
 surface.addEventListener('pointerdown',e=>{
   if(gesture||!e.isPrimary||e.button!==0||book.hidden||transition)return;
   returning=false;lastOrbit=0;
   gesture={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false};
   surface.setPointerCapture(e.pointerId);
 });
 surface.addEventListener('pointermove',e=>{
   if(!gesture){setHover(pick(e));return}
   if(e.pointerId!==gesture.id)return;
   const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
   if(!gesture.moved&&Math.hypot(dx,dy)<5)return;
   gesture.moved=true;setHover(null);surface.style.cursor='grabbing';
   const rect=surface.getBoundingClientRect();
   yaw=clamp(gesture.yaw-dx/Math.max(1,rect.width)*Math.PI*1.35,-40*rad,40*rad);
   pitch=clamp(gesture.pitch-dy/Math.max(1,rect.height)*.9,-10*rad,10*rad);
   applyOrbit();request();
 });
 function endGesture(e,cancelled=false){
   if(!gesture||e.pointerId!==gesture.id)return;
   const was=gesture;gesture=null;
   if(surface.hasPointerCapture(e.pointerId))surface.releasePointerCapture(e.pointerId);
   surface.style.cursor='grab';
   if(!cancelled&&!was.moved&&!transition&&Math.hypot(e.clientX-was.x,e.clientY-was.y)<5){
     const item=pick(e);if(item)item.userData.action();
   }
   // Keep the chosen viewing angle after release or cancellation.
   request();
 }
 surface.addEventListener('pointerup',e=>endGesture(e));
 surface.addEventListener('pointercancel',e=>endGesture(e,true));
 surface.addEventListener('lostpointercapture',e=>endGesture(e,true));
 surface.addEventListener('pointerleave',()=>{if(!gesture)setHover(null)});
 surface.addEventListener('dblclick',e=>{if(!pick(e)&&!gesture){e.preventDefault();resetOrbit(true)}});
 surface.addEventListener('wheel',e=>{
   if(book.hidden||transition||gesture)return;e.preventDefault();
   const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?400:1);
   zoom=clamp(zoom*Math.exp(-delta*.0008),.85,1.04);
   applyOrbit();request();
 },{passive:false});
 // Preserve the original timer, task and travel state; use existing buttons and handlers.
 const sheet=el('amsTodoSheet');book.append(host,actionBar,hoverLabel,sheet);document.head.append(style);book.classList.add('ams-real3d');
 const obs=new MutationObserver(()=>{
   if(book.hidden){if(gesture){const id=gesture.id;gesture=null;if(surface.hasPointerCapture(id))surface.releasePointerCapture(id)}setHover(null);returning=false;applyOrbit()}
   change();request()
 });obs.observe(el('amsDaily'),{attributes:true,attributeFilter:['hidden']});obs.observe(book,{attributes:true,attributeFilter:['hidden']});
 for(const id of ['timer','start','post','place','next'])obs.observe(el(id),{childList:true,characterData:true,subtree:true});
 document.addEventListener('visibilitychange',request);
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();book.classList.remove('ams-real3d');host.hidden=true;actionBar.hidden=true;hoverLabel.hidden=true;el('amsAway').parentElement.querySelector('#amsDaily .leaf:last-child').append(sheet);obs.disconnect();if(raf)cancelAnimationFrame(raf)});
 const hint=book.querySelector('.book-hint');if(hint)hint.innerHTML='<span id="amsPageIndicator">'+(current===0?'01':'02')+' / 02</span>　·　拖动旋转 · 松手保持角度 · 双击空白复位';
 actions();request();
}
