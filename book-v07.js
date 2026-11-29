/* V1.0.7: handcrafted diorama finishes and batched miniature details. */
import {makeWallpaper,getWallpaper,applyWallpaper} from './wallpaper-v106.js?v=106';
export async function mountJournal(){
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
 const el=id=>document.getElementById(id), book=el('amsBook'), desk=book?.querySelector('.book-desk');
 if(!book||!desk)return;
 const host=document.createElement('div');host.id='ams3D';host.style.cssText='position:absolute;left:0;top:0;width:1280px;height:650px;pointer-events:auto;z-index:1';
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(1280,650);renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
 host.append(renderer.domElement);renderer.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none';
 const scene=new T.Scene(), cam=new T.PerspectiveCamera(36,1280/650,.1,60);
 cam.position.set(1.15,10.2,13.5);cam.lookAt(0,.75,0);
 // Orbit the camera around the actual book rather than distorting the canvas.
 const focus=new T.Vector3(0,.75,0), home=new T.Spherical().setFromVector3(cam.position.clone().sub(focus));
 const orbit=new T.Spherical(), offset=new T.Vector3(), rad=Math.PI/180;
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 let yaw=0,pitch=0,zoom=1,returning=false,lastOrbit=0,gesture=null;
 const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function applyOrbit(){
   const low=Math.max(0,pitch)/Math.max(.01,Math.PI/2-home.phi); orbit.set(home.radius*(1+.10*low),home.phi+pitch,home.theta+yaw);
   cam.position.copy(offset.setFromSpherical(orbit).add(focus));
   cam.lookAt(focus);
   // Small framing allowance at the extremes prevents the paper edge being clipped.
   cam.fov=36+5*Math.max(Math.abs(yaw)/(40*rad),Math.max(0,pitch)/(Math.PI/2-home.phi),Math.max(0,-pitch)/(12*rad));
   cam.zoom=1;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   // Constrain magnification to the available canvas so the physical bookmarks remain reachable.
   const bounds=new T.Box3().setFromObject(base);if(typeof groups!=='undefined')bounds.union(new T.Box3().setFromObject(groups[current]));
   let extent=0;for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){const v=new T.Vector3(x,y,z).project(cam);extent=Math.max(extent,Math.abs(v.x),Math.abs(v.y))}cam.zoom=Math.min(zoom,extent>0?Math.max(.55,.94/extent):1.45);cam.updateProjectionMatrix();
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
 const skyLight=new T.HemisphereLight(0xfff2d4,0x697e70,2.1);scene.add(skyLight);
 const sun=new T.DirectionalLight(0xffe3b0,3.1);sun.position.set(-6,11,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:.5,far:28});sun.shadow.bias=-.0005;sun.shadow.normalBias=.025;scene.add(sun);
 const colors={paper:0xf1dfac,edge:0xc3a773,cover:0x344e40,brass:0xc5a062,red:0xa84c37,wood:0x895b3d,cream:0xf2d9a0,green:0x67835b,ink:0x38483d};
 const materialCache=new Map();
 const mat=(c,flat=true)=>{const k=c+':'+flat;let m=materialCache.get(k);if(!m){m=new T.MeshStandardMaterial({color:c,roughness:.82,flatShading:flat});materialCache.set(k,m)}return m};
 const mesh=(g,c,p,x=0,y=0,z=0)=>{let m=new T.Mesh(g,typeof c==='number'?mat(c):c);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
 // Soft toy-like edges: reuse geometries and preserve sharp, very thin paper/print layers.
 const geoCache=new Map();
 function cachedGeo(key,build){let g=geoCache.get(key);if(!g){g=build();geoCache.set(key,g)}return g}
 function softMat(c){return mat(c,false)}
 function roundedGeometry(w,h,d,r,segments){
   const n=2*segments+1;
   const g=new T.BoxGeometry(2,2,2,n,n,n);
   const pos=g.attributes.position,norm=g.attributes.normal;
   const half=[w/2,h/2,d/2],core=half.map(v=>v-r);
   const remap=(v,k)=>{
     const j=Math.max(0,Math.min(n,Math.round((v+1)*n/2)));
     return j<=segments?-half[k]+r*j/segments:core[k]+r*(j-segments-1)/segments;
   };
   for(let i=0;i<pos.count;i++){
     const p=[remap(pos.getX(i),0),remap(pos.getY(i),1),remap(pos.getZ(i),2)];
     const q=p.map((v,k)=>Math.max(-core[k],Math.min(core[k],v)));
     const dx=p[0]-q[0],dy=p[1]-q[1],dz=p[2]-q[2],len=Math.hypot(dx,dy,dz);
     if(len<1e-8)continue;
     const nx=dx/len,ny=dy/len,nz=dz/len;
     pos.setXYZ(i,q[0]+r*nx,q[1]+r*ny,q[2]+r*nz);
     norm.setXYZ(i,nx,ny,nz);
   }
   pos.needsUpdate=true;norm.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();
   return g;
 }
 const box=(p,w,h,d,c,x=0,y=0,z=0)=>{
   const small=Math.min(w,h,d),large=Math.max(w,h,d);
   const rounded=small>=.065&&large>=.16;
   const segments=small>=.65&&large>=2?4:small>=.25&&large>=.65?2:1;
   const radius=Math.min(.14,small*.18);
   const key=['box',w,h,d,rounded?segments:0].join(':');
   const g=cachedGeo(key,()=>rounded?roundedGeometry(w,h,d,radius,segments):new T.BoxGeometry(w,h,d));
   return mesh(g,rounded&&typeof c==='number'?softMat(c):c,p,x,y,z);
 };
 const cyl=(p,r1,r2,h,c,x=0,y=0,z=0,n=10)=>{
   const sides=n===10&&Math.max(r1,r2)>=.18?16:n;
   const g=cachedGeo(['cyl',r1,r2,h,sides].join(':'),()=>new T.CylinderGeometry(r1,r2,h,sides));
   return mesh(g,typeof c==='number'&&sides>=10?softMat(c):c,p,x,y,z);
 };
 const ico=(p,r,c,x,y,z)=>{
   const detail=r>=.12?1:0;
   const g=cachedGeo(['ico',r,detail].join(':'),()=>new T.IcosahedronGeometry(r,detail));
   return mesh(g,detail&&typeof c==='number'?softMat(c):c,p,x,y,z);
 };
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
 // V1.0 five sculptural spreads; the original daily timer and game action handlers remain intact.
 const mood=group(scene), atlas=group(scene), coffee=group(scene), album=group(scene), music=group(scene);
 const palette=[0xc77b60,0x7797a0,0x78a073,0xd8a45f,0x9a83a5,0x547a79];
 const names=['今日广场','心情花园','旅行地图','树下咖啡馆','旅途相册','音乐街'];
 const storageKey='ams-journal-v10';
 let journal={habits:{},mood:'',music:'',wallpaper:'',cards:{},photos:[],volume:.35};try{journal={...journal,...JSON.parse(localStorage.getItem(storageKey)||'{}')}}catch{}
 const persist=()=>{try{localStorage.setItem(storageKey,JSON.stringify(journal));return true}catch{return false}};
 if(!Array.isArray(journal.photos))journal.photos=[];
 if(!Number.isFinite(journal.volume))journal.volume=.35;
 const localDay=()=>new Date().toLocaleDateString('en-CA');
 function panel(title,build){
   const old=el('amsV10Panel');if(old)old.remove();
   const wrap=document.createElement('div');wrap.id='amsV10Panel';wrap.style.cssText='position:absolute;inset:18px 280px;z-index:18;background:#f8ebc9;color:#3d493d;border:2px solid #a58a57;border-radius:14px;box-shadow:0 12px 38px #172a24a0;padding:16px;overflow:auto;pointer-events:auto;font:15px Georgia,Microsoft YaHei,sans-serif';
   const close=document.createElement('button');close.textContent='×';close.style.cssText='float:right;font-size:20px;background:transparent;border:0;color:#574c38';close.onclick=()=>wrap.remove();wrap.append(close);
   const h=document.createElement('h2');h.textContent=title;h.style.margin='0 0 12px';wrap.append(h);build(wrap);book.append(wrap);
 }
 function ptext(p,t){const e=document.createElement('p');e.textContent=t;p.append(e);return e}
 function uiButton(p,t,fn){const b=document.createElement('button');b.type='button';b.textContent=t;b.style.cssText='background:#e7d2a0;border:1px solid #aa9264;border-radius:5px;padding:7px 10px;margin:4px;color:#344c40;cursor:pointer';b.onclick=fn;p.append(b);return b}
 function habitsPanel(){panel('今天的小习惯',p=>{const day=localDay(),items=journal.habits[day]||{};for(const name of ['喝水','散步或运动','阅读 / 学习','好好休息']){const line=document.createElement('label');line.style.cssText='display:block;padding:9px';const c=document.createElement('input');c.type='checkbox';c.checked=!!items[name];c.onchange=()=>{items[name]=c.checked;journal.habits[day]=items;persist();request()};line.append(c,' '+name);p.append(line)}})}

 // Original procedural ambience, opt-in only; no external sound files or autoplay.
 let audioCtx=null, audioBus=null, audioSources=[], audioTimer=null, playing='', audioError='';
 function stopSound(){
   if(audioTimer!==null){clearInterval(audioTimer);audioTimer=null}
   if(audioBus){const bus=audioBus, sources=audioSources.slice();const t=audioCtx.currentTime;
     bus.gain.cancelScheduledValues(t);bus.gain.setTargetAtTime(0,t,.06);
     for(const n of sources){try{n.stop(t+.28)}catch{}}
     setTimeout(()=>{for(const n of sources){try{n.disconnect()}catch{}}try{bus.disconnect()}catch{}},350)}
   audioSources=[];audioBus=null;playing='';
 }
 let audioRevision=0;
 async function playSound(name){
   const revision=++audioRevision;stopSound();audioError='';
   try{
     const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('此浏览器不支持 Web Audio');
     if(!audioCtx)audioCtx=new C();await audioCtx.resume();if(revision!==audioRevision)return;
     if(audioCtx.state!=='running')throw Error('音频未获浏览器许可');
     const ctx=audioCtx,bus=ctx.createGain();audioBus=bus;bus.gain.value=0;bus.connect(ctx.destination);
     bus.gain.setTargetAtTime(Math.max(0,Math.min(1,journal.volume))*.38,ctx.currentTime,.09);
     playing=name;
     if(name==='轻柔钢琴'){
       const chords=[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]];
       let step=0;const beat=()=>{if(audioBus!==bus)return;const chord=chords[Math.floor(step/4)%4], midi=chord[step%4]+(step%8===7?12:0),t=ctx.currentTime+.03;step++;
         for(const [harm,amp] of [[1,.16],[2,.027],[3,.012]]){
           const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=440*2**((midi-69)/12)*harm;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+1.8);o.connect(g);g.connect(bus);o.start(t);o.stop(t+1.9);o.onended=()=>{o.disconnect();g.disconnect()};}
       };beat();audioTimer=setInterval(beat,720);
     }else{
       const n=ctx.sampleRate*4,buffer=ctx.createBuffer(1,n,ctx.sampleRate),data=buffer.getChannelData(0);
       let brown=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;brown=(brown+.025*w)/1.025;data[i]=name==='雨声'?w*.45+brown*2:brown*5+w*.09}
       // Crossfade the loop boundary to avoid a repeated click.
       const fade=Math.floor(ctx.sampleRate*.06);for(let i=0;i<fade;i++){const q=i/fade;data[i]=data[n-fade+i]*(1-q)+data[i]*q}
       const src=ctx.createBufferSource();src.buffer=buffer;src.loop=true;const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=({'雨声':3200,'森林':1450,'海浪':570,'火车白噪音':310})[name]||900;const level=ctx.createGain();level.gain.value=.55;src.connect(f);f.connect(level);level.connect(bus);src.start();audioSources.push(src);
       const lfo=ctx.createOscillator(),depth=ctx.createGain();lfo.frequency.value=({'雨声':.13,'森林':.21,'海浪':.095,'火车白噪音':1.8})[name]||.12;depth.gain.value=name==='海浪'?.34:.12;lfo.connect(depth);depth.connect(level.gain);lfo.start();audioSources.push(lfo);
     }
   }catch(e){if(revision===audioRevision){stopSound();audioError='无法播放：'+(e.message||'浏览器音频限制')}}
 }
 function setSoundVolume(v){journal.volume=v;persist();if(audioBus)audioBus.gain.setTargetAtTime(v*.38,audioCtx.currentTime,.07)}

 function moodPanel(kind='mood'){panel(kind==='music'?'留声机 · 音乐偏好':kind==='wallpaper'?'风景画框 · 壁纸偏好':'心情花园',p=>{
   const choices={mood:['晴朗','平静','疲惫','低落','有干劲'],music:['轻柔钢琴','雨声','森林','海浪','火车白噪音'],wallpaper:['晴日花园','静谧湖边','雨夜车窗','温暖夕阳','清晨山野']};
   if(kind==='wallpaper'){ptext(p,'选择一张原创像素风景，桌面和立体画框会同步更新。也可恢复随旅行站点自动切换。');const automatic=uiButton(p,(!journal.wallpaper?'✓ ':'')+'跟随旅行站点',()=>{journal.wallpaper='';persist();syncMood();moodPanel(kind);request()});automatic.setAttribute('aria-pressed',String(!journal.wallpaper));const gallery=document.createElement('div');gallery.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-top:10px';for(const name of choices.wallpaper){const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',String(journal.wallpaper===name));b.style.cssText='display:block;text-align:left;padding:5px;background:#fff2d2;border:2px solid '+(journal.wallpaper===name?'#527b69':'#c5aa79')+';border-radius:6px;color:#435444';const img=document.createElement('img');img.src=getWallpaper(name);img.alt='';img.style.cssText='display:block;width:100%;aspect-ratio:16/9;object-fit:cover;image-rendering:pixelated;border-radius:3px;margin-bottom:6px';b.append(img,document.createTextNode((journal.wallpaper===name?'✓ ':'')+name));b.onclick=()=>{journal.wallpaper=name;persist();syncMood();moodPanel(kind);request()};gallery.append(b)}p.append(gallery);return}
   ptext(p,kind==='mood'?'今天的心情不需要打分。选择一种就好。':kind==='music'?'原创合成氛围音 · 点击曲目播放，不自动播放。':'选择桌面风景。');
   for(const v of choices[kind])uiButton(p,(journal[kind]===v?'✓ ':'')+v,async()=>{journal[kind]=v;if(kind==='mood'){const i=choices.mood.indexOf(v);journal.wallpaper=choices.wallpaper[i];journal.music=choices.music[i];}persist();syncMood();request();if(kind==='music'||(kind==='mood'&&playing))await playSound(journal.music);if(el('amsV10Panel')===p)moodPanel(kind)});
   if(kind==='music'){
     ptext(p,audioError|| (playing?'正在播放：'+playing:'当前未播放'));
     uiButton(p,'停止播放',()=>{audioRevision++;stopSound();moodPanel(kind)});
     const label=document.createElement('label');label.style.cssText='display:block;margin:12px 4px';label.textContent='音量 ';
     const vol=document.createElement('input');vol.type='range';vol.min='0';vol.max='1';vol.step='.05';vol.value=String(journal.volume);vol.oninput=()=>setSoundVolume(Number(vol.value));label.append(vol);p.append(label);
   }
 })}
 function currentPlace(){try{return String(places[S.place]?.name||el('place').textContent)}catch{return el('place')?.textContent||'当前站点'}}
 function archive(){try{const n=currentPlace(),msg=String(el('post')?.textContent||'');if(!n||!msg)return;let sceneKey='';try{sceneKey=places[S.place].scene||''}catch{};const old=journal.cards[n];if(!old||old.message!==msg||old.sceneKey!==sceneKey){journal.cards[n]={message:msg,sceneKey,date:old?.date||localDay()};persist()}}catch{}}
 function postcard(n){panel(n+' · 明信片',p=>{const c=journal.cards[n];if(!c){ptext(p,'尚未收藏。');return}let src=c.picture||'';try{src=A[c.sceneKey]||src}catch{};if(src){const im=document.createElement('img');im.src=src;im.alt=n;im.style.cssText='width:100%;max-height:155px;object-fit:cover;border:5px solid #fff6dd;box-sizing:border-box';p.append(im)}ptext(p,c.message);ptext(p,c.date)})}
 function mapPanel(){archive();panel('展开旅行地图',p=>{
   let list=[];try{list=Array.from(places).map(x=>String(x.name))}catch{};if(!list.length)list=[...new Set([...Object.keys(journal.cards),currentPlace()])];
   ptext(p,'拖动地图探索 · 点击已收藏站点的邮票打开明信片。路线是示意，未到访站点保持锁定。');
   const view=document.createElement('div');view.style.cssText='overflow:auto;max-height:220px;border:1px solid #b9a174;background:#e5d6a5;cursor:grab;touch-action:none';
   const mapBody=document.createElement('div');mapBody.style.cssText='position:relative;height:180px;width:'+Math.max(660,list.length*135+50)+'px;background:repeating-linear-gradient(35deg,#c7d5a655 0 18px,transparent 18px 75px)';
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('width','100%');svg.setAttribute('height','180');svg.style.cssText='position:absolute;inset:0;pointer-events:none';const line=document.createElementNS(svg.namespaceURI,'polyline');line.setAttribute('points',list.map((_,i)=>(70+i*135)+','+(i%2?115:65)).join(' '));line.setAttribute('fill','none');line.setAttribute('stroke','#96714d');line.setAttribute('stroke-width','4');line.setAttribute('stroke-dasharray','7 5');svg.append(line);mapBody.append(svg);
   list.forEach((n,i)=>{const b=document.createElement('button');b.textContent=(journal.cards[n]?'▣ ':n===currentPlace()?'● ':'○ ')+n;b.disabled=!journal.cards[n];b.style.cssText='position:absolute;left:'+(15+i*135)+'px;top:'+(i%2?100:50)+'px;width:110px;min-height:32px;background:#f6e6bd;border:1px solid #b49c72;border-radius:6px;color:#435444';b.onclick=()=>postcard(n);mapBody.append(b)});
   view.append(mapBody);p.append(view);let drag=null;view.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag={x:e.clientX,y:e.clientY,l:view.scrollLeft,t:view.scrollTop};view.setPointerCapture(e.pointerId);view.style.cursor='grabbing'});view.addEventListener('pointermove',e=>{if(drag){view.scrollLeft=drag.l+drag.x-e.clientX;view.scrollTop=drag.t+drag.y-e.clientY}});for(const ev of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(ev,()=>{drag=null;view.style.cursor='grab'});uiButton(p,'原旅行路线 / 进度',()=>{el('amsV10Panel')?.remove();el('amsMap').click()});
 })}

 function takeMiniPhoto(index){
   if(transition||book.hidden)return '正在翻页，请稍后再拍。';
   const visible=groups.map(g=>g.visible),oldClear=renderer.getClearColor(new T.Color()),oldAlpha=renderer.getClearAlpha();
   try{
     groups.forEach((g,i)=>g.visible=i===index);
     renderer.setClearColor(0x344e40,1);renderer.render(scene,cam);
     const canvas=document.createElement('canvas');canvas.width=640;canvas.height=325;
     const ctx=canvas.getContext('2d');ctx.drawImage(renderer.domElement,0,0,640,325);
     const photo={name:names[index],place:currentPlace(),date:localDay(),src:canvas.toDataURL('image/jpeg',.78),id:Date.now()+':'+Math.random().toString(36).slice(2,7)};
     const old=journal.photos;journal.photos=[photo,...old].slice(0,12);
     if(!persist()){journal.photos=old;return '存储空间不足，请删除旧照片再试。'}
     return '已拍摄 '+names[index]+'，保存到旅途相册。';
   }catch(e){return '拍摄失败：'+(e.message||'浏览器限制')}
   finally{groups.forEach((g,i)=>g.visible=visible[i]);renderer.setClearColor(oldClear,oldAlpha);renderer.render(scene,cam);request()}
 }
 function cameraPanel(){panel('复古相机 · 拍立得',p=>{
   ptext(p,'选择一个小镇场景，拍摄真实 3D 模型的照片。相册保留最近 12 张，存储在此浏览器。');
   const status=ptext(p,'请选择拍摄对象。');status.setAttribute('role','status');
   names.forEach((name,i)=>uiButton(p,'拍摄 '+name,()=>{status.textContent=takeMiniPhoto(i)}));
   uiButton(p,'打开照片墙',albumPanel);
 })}
 function albumPanel(){archive();panel('旅途相册 · 收藏',p=>{
   uiButton(p,'打开相机',cameraPanel);
   ptext(p,'拍立得照片（'+journal.photos.length+'/12）');
   const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px';
   for(const item of journal.photos){const card=document.createElement('div');card.style.cssText='background:#fff7de;padding:6px;border:1px solid #d4bc8c';
     const im=document.createElement('img');im.src=item.src;im.alt=item.name;im.loading='lazy';im.style.cssText='width:100%;aspect-ratio:640/325;object-fit:cover;display:block';card.append(im);
     ptext(card,item.name+' · '+item.date);uiButton(card,'查看',()=>panel(item.name+' · 拍立得',v=>{const full=document.createElement('img');full.src=item.src;full.alt=item.name;full.style.cssText='width:100%;border:6px solid #fff7df;box-sizing:border-box';v.append(full);ptext(v,item.place+' · '+item.date);uiButton(v,'返回相册',albumPanel)}));
     uiButton(card,'删除',()=>{if(!window.confirm('删除这张照片？'))return;const old=journal.photos;journal.photos=old.filter(x=>x.id!==item.id);if(!persist()){journal.photos=old;return}albumPanel()});grid.append(card)}
   p.append(grid);if(!journal.photos.length)ptext(p,'还没有拍立得照片，点击相机拍第一张。');
   ptext(p,'旅行明信片');for(const n of Object.keys(journal.cards))uiButton(p,n+' · 明信片',()=>postcard(n));if(!Object.keys(journal.cards).length)ptext(p,'暂时没有明信片。');
 })}

 function island(p,x,z,w,d,c=0xc7c996){box(p,w,.065,d,c,x,.355,z);box(p,w,.035,.07,0xd8c18b,x,.40,z+d/2)}
 function walkway(p,x1,z1,x2,z2,w=.60){const dx=x2-x1,dz=z2-z1;const b=box(p,w,.028,Math.hypot(dx,dz),0xd4b98c,(x1+x2)/2,.42,(z1+z2)/2);b.rotation.y=Math.atan2(dx,dz)}
 function bush(p,x,z,c=0x79945f){const g=group(p,x,.40,z);for(let i=0;i<3;i++){const b=ico(g,.21,c,(i-1)*.19,.18,Math.sin(i)*.08);b.scale.set(1.15,.85,1)}return g}
 function flowers(p,x,z,c=0xe5a261){for(let i=0;i<4;i++){const xx=x+(i-1.5)*.13,zz=z+Math.sin(i*2)*.12;cyl(p,.02,.025,.22,0x65824f,xx,.51,zz,5);ico(p,.085,c,xx,.66,zz)}}
 function bench(p,x,z,ang=0){const g=group(p,x,.4,z);g.rotation.y=ang;for(const k of [-.46,.46])box(g,.09,.38,.52,0x735941,k,.19,0);for(let i=0;i<3;i++)box(g,1.18,.07,.13,0xb37d50,0,.39,(i-1)*.16);for(let i=0;i<2;i++)box(g,1.18,.12,.07,0xb37d50,0,.61+i*.15,-.25);return g}
 function person(p,x,z,c=0xb96f52){const g=group(p,x,.42,z);cyl(g,.15,.22,.38,c,0,.31,0,8);ico(g,.17,0xf2d4a0,0,.62,0);const hat=cyl(g,.17,.21,.08,0x765c47,0,.77,0,8);for(const a of [-1,1]){box(g,.09,.16,.10,0x4d5147,a*.09,.08,0);ico(g,.035,0x453d35,a*.06,.64,.145)}return g}
 const walkers=[];
 function walker(p,x,z,c){const g=person(p,x,z,c);walkers.push({g,x,z,phase:walkers.length*1.7});return g}
 function sign(p,x,z,title,action,c=0xe7c88d){const g=group(p,x,.42,z);box(g,.09,.95,.09,0x815a3b,0,.475,0);box(g,1.35,.36,.12,c,0,.88,0);label(g,title,1.24,.30,0,.88,.067,{size:105,bold:true});return action?hit(g,action,title):g}
 function lantern(p,x,z){const g=group(p,x,.42,z);cyl(g,.035,.055,1.45,0x695d43,0,.72,0,8);box(g,.27,.34,.27,0xe9c88a,0,1.38,0);box(g,.36,.08,.36,0x596c55,0,1.59,0);return g}
 function titleGround(p,t,x=0,z=2.64){label(p,t,4.7,.48,x,.39,z,{flat:true,size:95,bold:true})}
 // Focus square: oversized clock, civic noticeboard, habit garden and a shared path.
 daily.remove(notes);clock.position.set(-3.25,.43,-.75);clock.scale.setScalar(1.12);
 island(daily,-3.25,-.65,5.55,4.45,0xd5cb9c);island(daily,3.25,-.65,5.55,4.45,0xc6d1a1);
 walkway(daily,-5.6,1.8,-.45,1.8);walkway(daily,.45,1.8,5.7,1.8);
 const board=hit(group(daily,2.95,.43,-.35),()=>el('amsTaskOpen').click(),'今日小事 · 打开清单');
 box(board,3.45,.18,1.65,0xb29367,0,.08,0);box(board,3.12,2.18,.48,0xd4a56f,0,1.24,-.35);
 for(const x of [-1.56,1.56])box(board,.18,2.34,.48,0x8b6045,x,1.22,-.35);
 box(board,3.55,.22,.85,0x657e60,0,2.48,-.26);box(board,2.83,1.61,.08,0xf5e7bd,0,1.25,-.06);
 label(board,'今日小事',2.5,.34,0,1.86,.001,{size:125,bold:true});
 const taskBoard=label(board,['查看今日清单','点击查看 / 编辑'],2.50,.95,0,1.17,.003,{size:72});
 box(board,.045,1.04,.04,0xbca47b,1.28,1.11,.01);box(board,.075,.34,.05,0x738767,1.28,1.38,.035);
 const habits=hit(group(daily,5.15,.43,1.50),habitsPanel,'轻习惯花园');box(habits,1.35,.16,.85,0xa17e53,0,.08,0);for(let i=0;i<3;i++){const g=group(habits,(i-1)*.38,.18,0);cyl(g,.15,.12,.19,0xb87154,0,.095,0);ico(g,.17,0x7b9b60,0,.28,0)}label(habits,'习惯',.84,.25,0,.22,.46,{size:125,bold:true});
 tree(daily,5.25,-2.25,.8);bench(daily,3.5,1.72);lantern(daily,.72,1.25);bush(daily,-5.65,1.85);flowers(daily,4.8,2.18);walker(daily,1.15,1.65,0xb96f52);walker(daily,-3.3,2.0,0x77929b);
 // Mood garden: a weather pavilion, separate picture frame and gramophone.
 island(mood,-3.25,-.1,5.7,4.8,0xc5d5a5);island(mood,3.25,-.1,5.7,4.8,0xd6c99c);
 walkway(mood,-5.5,1.9,-.4,1.9);walkway(mood,.4,1.9,5.6,1.9);
 const pavilion=hit(group(mood,-3.1,.42,-.65),()=>moodPanel(),'选择今天的心情');
 box(pavilion,3.05,.16,2.25,0xd3b68d,0,.08,0);
 for(const x of [-1.26,1.26])for(const z of [-.82,.82])box(pavilion,.14,1.85,.14,0xad7b57,x,1.04,z);
 const canopy=cyl(pavilion,0,1.95,.75,0x729b83,0,2.24,0,6);canopy.material=canopy.material.clone();canopy.rotation.y=Math.PI/6;
 const sunMood=ico(pavilion,.48,0xeab95a,0,1.52,0);const cloud=group(pavilion,0,1.39,.03);for(let i=0;i<3;i++)ico(cloud,.31,0xdbe6dd,(i-1)*.33,Math.sin(i)*.09,0);cloud.visible=false;
 const moodLabel=label(pavilion,'今天的心情',2.35,.38,0,.65,1.03,{size:100,bold:true});
 const picture=hit(group(mood,2.2,.43,-.72),()=>moodPanel('wallpaper'),'换壁纸');
 for(const x of [-.95,.95])box(picture,.13,1.92,.13,0x936747,x,.96,0);box(picture,2.65,1.75,.19,0xae8054,0,1.50,0);box(picture,2.36,1.46,.05,0x8db4c2,0,1.50,.12);
 const mountain=mesh(new T.ConeGeometry(.88,1.15,3),0x75957b,picture,-.47,1.23,.16);mountain.scale.z=.07;const pictureSun=ico(picture,.25,0xf4d28b,.73,1.92,.18);
 const pictureArt=new T.Mesh(new T.PlaneGeometry(2.31,1.30),new T.MeshBasicMaterial({toneMapped:false}));pictureArt.position.set(0,1.50,.23);picture.add(pictureArt);pictureArt.visible=false;const frameTextures=new Map();let lastWallpaper=null;label(picture,'风景画框',2.15,.26,0,.49,.15,{size:112,bold:true});
 const gram=hit(group(mood,4.62,.43,1.12),()=>change(5),'前往音乐街');box(gram,1.35,.64,1.15,0xb7804d,0,.32,0);cyl(gram,.48,.48,.06,0x3d514b,0,.68,0,24);cyl(gram,.11,.11,.07,0xd3a95e,0,.72,0);const horn=cyl(gram,.43,.12,.70,0xe1b95d,.18,1.20,-.12,12);horn.rotation.z=-.62;box(gram,.1,.58,.10,0xb58e4e,-.05,.91,-.10);
 tree(mood,-5.35,-2.1,.9);tree(mood,5.4,-2.1,1.0);bench(mood,-1.45,1.25,.25);flowers(mood,-4.95,2.05,0xe3a4a3);flowers(mood,1.3,2.2,0xe4bd62);bush(mood,5.45,.2);walker(mood,-3.5,1.85,0xb9a066);titleGround(mood,'心情花园');
 function syncMood(){const v=journal.mood||'今天的心情';moodLabel.draw(v);sunMood.visible=!['疲惫','低落'].includes(v);cloud.visible=!sunMood.visible;canopy.material.color.setHex(v==='低落'?0x879aaa:v==='有干劲'?0xd1a45c:0x729b83);
   const name=journal.wallpaper||'';
   if(name!==lastWallpaper){
     lastWallpaper=name;applyWallpaper(name);
     if(!frameTextures.has(name)){const canvas=makeWallpaper(name);if(canvas){const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;tex.minFilter=T.LinearMipmapLinearFilter;frameTextures.set(name,tex)}}
     const tex=frameTextures.get(name);pictureArt.visible=!!tex;mountain.visible=pictureSun.visible=!tex;if(tex){pictureArt.material.map=tex;pictureArt.material.needsUpdate=true}
     // Keep the miniature readable at night; only subtle changes to the studio illumination.
     const look={'晴日花园':[0xffe3b0,0xfff2d4,3.1,2.1],'静谧湖边':[0xe6edff,0xe3eef1,2.8,2.2],'雨夜车窗':[0xd8e4ff,0xe2e9f5,2.15,2.25],'温暖夕阳':[0xffc18a,0xffedd7,3.0,2.1],'清晨山野':[0xffeccc,0xe8f4ed,3.0,2.2]}[name]||[0xffe3b0,0xfff2d4,3.1,2.1];
     sun.color.setHex(look[0]);skyLight.color.setHex(look[1]);sun.intensity=look[2];skyLight.intensity=look[3];
   }
 }
 syncMood();
 // Atlas: unfolded paper, tiny mountain relief, tracks and raised stamp posts.
 const bigmap=hit(group(atlas,0,.42,-.30),mapPanel,'展开 / 拖拽旅行地图');
 for(let i=0;i<4;i++){const b=box(bigmap,2.74,.065,4.45,i%2?0xe4d5a5:0xece0b7,(i-1.5)*2.78,0,0);b.rotation.z=i%2?.012:-.012}
 for(let i=0;i<5;i++){const x=-4.7+i*2.32,z=Math.sin(i*1.6)*.7;const mountain=mesh(new T.ConeGeometry(.64,.85,5),0x819b72,bigmap,x,.40,z-1.12);mesh(new T.ConeGeometry(.23,.29,5),0xf3ead1,bigmap,x,.82,z-1.12);if(i<4)for(let j=0;j<7;j++){const xx=x+j*.33,zz=z+(Math.sin((i+1)*1.6)*.7-z)*j/7;box(bigmap,.15,.026,.10,0xb08257,xx,.10,zz)}cyl(bigmap,.13,.13,.09,0xad694d,x,.10,z,10);const stamp=group(bigmap,x,.10,z+.52);box(stamp,.1,.70,.1,0x916845,0,.35,0);box(stamp,.66,.51,.08,0xe8d3a1,0,.65,0);label(stamp,'▣',.54,.42,0,.65,.05,{size:150,color:'#9c684d'})}
 tree(atlas,-5.35,1.55,.53);tree(atlas,5.35,1.55,.53);sign(atlas,-3.9,2.05,'旅行地图',mapPanel);sign(atlas,3.9,2.05,'明信片',albumPanel);titleGround(atlas,'慢慢探索远方',0,2.72);
 // Café: standalone stopped carriage under a large tree; cheerful colors, furniture and railway.
 island(coffee,-3.25,-.2,5.65,4.85,0xc5d9a5);island(coffee,3.25,-.2,5.65,4.85,0xd7d5a5);
 for(const z of [-.9,.64])box(coffee,10.8,.075,.07,0x6b6857,0,.44,z);for(let x=-5.2;x<5.5;x+=.48)box(coffee,.19,.055,1.83,0xa48a68,x,.40,-.13);
 const car=hit(group(coffee,-2.65,.49,-.25),()=>el('amsCafe').click(),'移动咖啡馆 · 经营');
 box(car,4.15,.23,2.0,0x9b714f,0,.36,0);box(car,3.91,1.62,1.84,0x8db9ad,0,1.25,0);box(car,4.07,.20,1.99,0xe7c27e,0,.63,0);box(car,4.18,.22,2.04,0xf0d5a0,0,2.12,0);
 const cr=mesh(new T.CylinderGeometry(1,1,4.16,12,1,false,0,Math.PI),0xe5b77b,car,0,2.15,0);cr.rotation.z=Math.PI/2;cr.rotation.y=Math.PI/2;cr.scale.set(1,1,.45);
 for(const x of [-1.4,1.35])for(const z of [-.91,.91]){const wh=cyl(car,.36,.36,.15,0x5d665c,x,.35,z,12);wh.rotation.x=Math.PI/2;const hub=cyl(car,.13,.13,.17,0xc9ac72,x,.35,z,10);hub.rotation.x=Math.PI/2}
 box(car,2.4,.94,.06,0x46675f,-.42,1.37,.96);box(car,2.58,.12,.42,0xc79a63,-.42,.88,1.08);box(car,.69,1.44,.08,0xe9d4a4,1.38,1.24,.96);
 for(let i=0;i<9;i++){const aw=box(car,.29,.06,.54,i%2?0xf1ddb2:0xc57561,-1.58+i*.29,1.98,1.16);aw.rotation.x=.25}
 label(car,'CAFÉ',1.8,.29,0,2.13,1.04,{size:138,bold:true});for(let i=0;i<3;i++){cyl(car,.105,.08,.21,0xf4e4c2,-1.15+i*.36,1.01,1.17,10)}
 const bigTree=tree(coffee,3.65,-1.06,1.65);bench(coffee,3.75,1.37,.10);bench(coffee,5.05,.40,Math.PI/2);
 walkway(coffee,-5.4,1.98,-.45,1.98);walkway(coffee,.45,1.98,5.6,1.98);
 const recipes=hit(group(coffee,.82,.43,1.25),()=>el('amsCafe').click(),'配方与经营 · 原咖啡馆界面');box(recipes,1.44,.17,.95,0xbb795d,0,.12,0);box(recipes,1.29,.10,.85,0xf4dfb2,0,.22,0);const rec=label(recipes,'配方册',1.05,.5,0,.27,0,{flat:true,size:125,bold:true});
 flowers(coffee,5.2,1.99,0xe2a363);flowers(coffee,-5.45,1.6,0xdca6a2);lantern(coffee,1.65,-1.75);walker(coffee,-2.3,2.06,0x779ba0);walker(coffee,3.1,2.08,0xb97157);titleGround(coffee,'树下的咖啡馆');
 // Album: a chunky retro camera, photo display and collected souvenirs.
 island(album,-3.25,-.3,5.6,4.6,0xd6c6aa);island(album,3.25,-.3,5.6,4.6,0xd7c9a0);
 // Camera architecture: stepped instant camera, original painted woodland accents.
 const camera=hit(group(album,-3.24,.43,-.66),cameraPanel,'复古相机 · 拍摄照片');
 camera.rotation.y=.08;camera.scale.setScalar(1.05);
 const forest=0x305749, ivory=0xf4e6cc, blue=0x6b99b5, dark=0x35433e, trim=0x244539;
 box(camera,3.55,.22,2.16,trim,0,.15,.10);box(camera,3.49,.50,2.10,forest,0,.46,.10);
 box(camera,3.33,1.48,1.79,ivory,0,1.35,-.05);
 box(camera,3.38,.45,1.64,forest,0,2.16,-.14);
 box(camera,2.52,.25,1.34,forest,-.37,2.46,-.24);
 box(camera,3.21,.83,.12,blue,0,1.28,.89);
 box(camera,3.23,.10,.13,0xb9c5ae,0,1.75,.89);
 box(camera,3.17,.08,.13,trim,0,.86,.91);
 box(camera,1.50,.49,.13,dark,.66,2.09,.72);
 box(camera,1.36,.38,.14,ivory,.66,2.09,.79);
 for(let i=0;i<9;i++)box(camera,.025,.29,.014,0xc5c6ad,.08+i*.145,2.09,.87);
 box(camera,.59,.39,.13,dark,-1.08,2.09,.72);
 box(camera,.43,.26,.05,0x91b1a7,-1.08,2.09,.80);
 box(camera,.15,.12,.04,0xe7dfbd,-1.18,2.14,.84);
 for(const [r,depth,z,c] of [[.70,.24,1.00,trim],[.62,.29,1.18,0x516e67],[.53,.12,1.37,ivory],[.46,.10,1.45,dark],[.34,.055,1.52,0x42676e],[.23,.035,1.56,0x233e4a]]){
   const ring=cyl(camera,r,r,depth,c,-.13,1.29,z,32);ring.rotation.x=Math.PI/2;ring.material=ring.material.clone();ring.material.roughness=r<=.34?.18:.36;ring.material.metalness=r<=.34?.18:.32;if(r<=.34){ring.material.emissive.setHex(0x172f3c);ring.material.emissiveIntensity=.12}
 }
 const glint=ico(camera,.095,0xa6c8c3,-.23,1.42,1.59);glint.scale.set(1.3,.58,.12);
 for(let i=0;i<14;i++){let a=i*Math.PI/7;box(camera,.028,.08,.045,0xa2b3a4,-.13+Math.cos(a)*.59,1.29+Math.sin(a)*.59,1.34).rotation.z=a-Math.PI/2}
 const shutter=cyl(camera,.18,.18,.115,0xc86f51,1.27,2.46,-.18,20);shutter.material=shutter.material.clone();shutter.material.roughness=.34;shutter.material.metalness=.16;
 box(camera,.50,.075,.24,0x426858,-.95,2.62,-.15);
 box(camera,2.65,.145,.10,dark,0,.52,1.18);box(camera,2.8,.09,.23,ivory,0,.37,1.21);
 box(camera,1.48,.035,.87,0xf8eaca,.10,.49,1.54);
 box(camera,1.20,.018,.59,0x8eaba0,.10,.515,1.59);
 // Original printed face artwork follows the case instead of floating labels.
 function cameraDecal(side){const cv=document.createElement('canvas');cv.width=512;cv.height=256;const c=cv.getContext('2d');
 c.clearRect(0,0,512,256);c.lineCap='round';c.lineJoin='round';
 function stem(x,y,h){c.strokeStyle='#e6e4bd';c.lineWidth=8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+10,y-h/2,x,y-h);c.stroke()}
 function daisy(x,y,r){for(let j=0;j<7;j++){const a=j*Math.PI*2/7;c.fillStyle='#f4e8ca';c.beginPath();c.ellipse(x+Math.cos(a)*r*.63,y+Math.sin(a)*r*.63,r*.47,r*.26,a,0,Math.PI*2);c.fill()}c.fillStyle='#d4a34d';c.beginPath();c.arc(x,y,r*.28,0,Math.PI*2);c.fill()}
 function fungus(x,y,r){c.fillStyle='#f0d8ac';c.fillRect(x-r*.16,y-r*.15,r*.32,r*.65);c.fillStyle='#a96048';c.beginPath();c.ellipse(x,y,r,r*.55,0,Math.PI,2*Math.PI);c.closePath();c.fill();c.fillStyle='#f0d8ac';for(let j=0;j<3;j++){c.beginPath();c.arc(x+(j-1)*r*.45,y-r*.22-(j%2)*r*.14,r*.10,0,Math.PI*2);c.fill()}}
 stem(80,220,100);daisy(80,120,34);stem(155,230,78);daisy(155,152,25);fungus(333,174,55);fungus(421,195,37);
 c.fillStyle='#d0deb5';for(let i=0;i<17;i++){const x=18+(i*83)%475,y=27+(i*67)%205;c.beginPath();c.arc(x,y,3+i%3,0,Math.PI*2);c.fill()}
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(side?1.58:3.10,side?.68:.79),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide}));if(side){m.rotation.y=Math.PI/2;m.position.set(1.685,1.3,-.05)}else m.position.set(0,1.28,.957);camera.add(m)}
 cameraDecal(false);cameraDecal(true);
 label(camera,'SOMEWHERE',1.39,.20,-.76,.73,1.135,{color:'#fff0cc',size:92,bold:true});
 for(const x of [-1.35,1.35]){box(camera,.15,.45,.13,0x39564a,x,1.22,-.96);box(camera,.22,.12,.15,ivory,x,1.55,-.98)}
 box(camera,2.30,.86,.08,0x416458,0,1.25,-.97);
 for(let i=0;i<5;i++)box(camera,1.77,.035,.04,0x789080,0,.99+i*.11,-1.025);
 box(camera,.42,.24,.07,0xc5b18c,1.18,.72,-1.01);
 const wall=hit(group(album,2.8,.43,-.35),albumPanel,'照片墙与旅途收藏');for(const x of [-1.62,1.62])box(wall,.10,2.1,.11,0x997251,x,1.05,0);
 box(wall,3.4,.11,.11,0xb08d5c,0,1.85,0);for(let i=0;i<3;i++){const ph=group(wall,(i-1)*.98,1.33,.08);ph.rotation.z=(i-1)*.13;box(ph,.86,1.13,.08,0xf4e6bd);box(ph,.70,.70,.04,[0x8eaeab,0xc2a1a0,0x8fa77a][i],0,.10,.06);const mt=mesh(new T.ConeGeometry(.29,.48,3),0xd6cfac,ph,0,.03,.09);mt.scale.z=.08;box(ph,.12,.22,.07,0xb58c58,0,.58,.02)}
 const suitcase=hit(group(album,4.95,.43,1.27),albumPanel,'旅途纪念物');box(suitcase,1.42,.78,.82,0xb8855e,0,.39,0);for(const x of [-.44,.44])box(suitcase,.10,.80,.86,0xe0c28b,x,.40,0);box(suitcase,.47,.10,.10,0x765a41,0,.86,0);
 mug(album,-1.23,1.63);flowers(album,-5.2,1.8,0xd5a1a6);tree(album,5.35,-2.0,.7);walker(album,1.2,1.85,0x7c9b8a);titleGround(album,'把远方收藏起来');
 // V1.0.4: miniature street accessories, layered architectural detail and a dedicated record district.
 const tinyWood=0x96684c,tinyCream=0xf1d9ac,tinyRed=0xb96d52,tinyGreen=0x648b79,tinyBlue=0x729aa8;
 function step(p,x,z,w=1.1,levels=2){for(let i=0;i<levels;i++)box(p,w,.11*(i+1),.22,0xc9aa80,x,.42+.055*(i+1),z-i*.20)}
 function crate(p,x,z,c=tinyWood,scale=1){const g=group(p,x,.43,z);g.scale.setScalar(scale);box(g,.68,.46,.53,c,0,.23,0);for(const xx of [-.26,.26])box(g,.065,.48,.57,0xb98e64,xx,.24,0);for(let i=0;i<3;i++)box(g,.56,.035,.025,0x785d49,0,.1+i*.14,.28);return g}
 function cat(p,x,z,c=0xdd9e68){const g=group(p,x,.43,z);let b=ico(g,.20,c,0,.20,0);b.scale.set(1.1,.84,1.4);ico(g,.15,c,0,.33,.19);for(const a of [-1,1]){let e=mesh(new T.ConeGeometry(.078,.16,5),c,g,a*.095,.48,.18);e.rotation.z=a*-.22;ico(g,.024,0x41483c,a*.06,.34,.322)}let tail=mesh(new T.TorusGeometry(.16,.039,6,14,Math.PI*1.1),c,g,.12,.19,-.24);tail.rotation.y=Math.PI/2;return g}
 function bollard(p,x,z){cyl(p,.045,.075,.30,0x62796b,x,.57,z,10);ico(p,.07,0xd1b281,x,.74,z)}
 function poster(p,x,y,z,w,h,caption,col=tinyBlue){const g=group(p,x,y,z);box(g,w,h,.055,0xd9c398);box(g,w*.84,h*.78,.025,col,0,0,.04);label(g,caption,w*.75,h*.64,0,0,.06,{size:82,color:'#fff1d1',bold:true});return g}
 function awning(p,x,y,z,w=1.2){for(let i=0;i<7;i++){const a=box(p,w/7,.08,.48,i%2?tinyCream:tinyRed,x-w/2+(i+.5)*w/7,y,z);a.rotation.x=.25}}
 function miniWindow(p,x,y,z,w=.54,h=.62){box(p,w+.10,h+.10,.09,tinyCream,x,y,z);box(p,w,h,.035,0x547a78,x,y,z+.06);box(p,.045,h,.025,tinyCream,x,y,z+.09);box(p,w,.045,.025,tinyCream,x,y,z+.09)}
 function kiosk(p,x,z,title,c=tinyGreen){const g=group(p,x,.43,z);box(g,1.16,.90,.85,c,0,.45,0);box(g,1.22,.16,.92,tinyCream,0,.96,0);miniWindow(g,0,.61,.44,.76,.38);awning(g,0,.90,.65,1.22);poster(g,0,1.15,.32,1.05,.29,title,tinyRed);return g}
 function tableSet(p,x,z){const g=group(p,x,.43,z);cyl(g,.055,.11,.55,tinyWood,0,.275,0);cyl(g,.39,.39,.09,tinyCream,0,.58,0,16);const m=mug(g,.08,.05);m.position.y=.61;m.scale.setScalar(.29);for(const a of [-1,1]){box(g,.27,.33,.30,tinyGreen,a*.57,.165,0);box(g,.27,.30,.065,tinyGreen,a*.57,.47,-.13)}return g}
 function bookStack(p,x,z){const g=group(p,x,.43,z);for(let i=0;i<3;i++){const b=box(g,.78,.13,.55,[tinyRed,tinyBlue,tinyGreen][i],0,.07+i*.14,0);b.rotation.y=(i-1)*.13;box(g,.70,.085,.51,tinyCream,.015,.07+i*.14,.02)}return g}
 function pennants(p,x,z,w=2.1){const g=group(p,x,.43,z);for(const a of [-1,1])cyl(g,.035,.045,1.55,tinyWood,a*w/2,.77,0,8);const line=box(g,w,.025,.025,tinyWood,0,1.43,0);for(let i=0;i<6;i++){const flag=mesh(new T.ConeGeometry(.13,.22,3),[tinyRed,tinyBlue,0xd7ae59][i%3],g,-w*.42+i*w*.168,1.31,.025);flag.rotation.z=Math.PI;flag.scale.z=.16}return g}
 function pave(p,x,z,n=5){for(let i=0;i<n;i++)box(p,.28,.019,.35,i%2?0xd9b98a:0xe6cda1,x+i*.32,.455,z)}
 // The clock and bulletin facade gain a walkable entrance, layered trim, side windows and garden furniture.
 box(clock,2.8,.10,1.40,tinyCream,0,1.91,0);for(const a of [-1,1]){box(clock,.13,1.48,.10,0x713f35,a*1.22,1.05,.62);miniWindow(clock,a*.68,1.02,-.57,.44,.48);poster(clock,a*.69,.55,-.61,.40,.25,'TIME',tinyGreen)}
 for(let i=0;i<6;i++)box(clock,.10,.036,.03,0xd4b27c,-.45+i*.18,.89,.73);
 step(daily,-3.25,.76,1.52,3);crate(daily,-5.23,.39,tinyWood,.72);cat(daily,-4.65,1.63);pave(daily,-4.95,1.15,5);
 box(board,3.48,.14,.94,tinyCream,0,2.61,-.24);for(let i=0;i<10;i++){box(board,.30,.09,.84,i%2?tinyGreen:0x759582,-1.45+i*.32,2.70,-.25)}
 for(const a of [-1,1]){miniWindow(board,a*1.02,1.56,-.64,.53,.64);poster(board,a*1.12,.62,-.65,.54,.36,'TODAY',tinyBlue)}
 step(daily,2.95,.53,1.65,2);kiosk(daily,4.85,-1.25,'HABITS',tinyGreen);crate(daily,1.47,.76,tinyWood,.75);pennants(daily,3.10,-2.34,2.8);cat(daily,4.15,.76,0x8c9a91);pave(daily,1.1,.95,5);
 // Garden: stained-glass-like panes, flower stand, layered landscaping.
 for(const a of [-1,1]){box(pavilion,.11,1.26,.09,tinyCream,a*1.27,1.10,-.83);for(let i=0;i<4;i++)box(pavilion,.48,.08,.09,tinyCream,a*.71,.40+i*.15,-.86)}
 kiosk(mood,-1.55,-1.87,'FLOWERS',0x9bb59a);tableSet(mood,-3.10,1.02);cat(mood,-4.35,1.45,0xe0b178);crate(mood,4.67,-1.23,tinyWood,.7);pennants(mood,2.3,-2.23,2.65);flowers(mood,-1.0,.85,0xd9978c);pave(mood,-4.95,1.5,5);lantern(mood,.6,.65);
 for(const a of [-1,1])poster(picture,a*.85,1.45,-.13,.52,.70,'VIEW',a<0?tinyBlue:tinyRed);
 // Atlas: miniature station models, bridges, lakes and postal counter.
 function cottage(p,x,z,c=0xe1ae82){const g=group(p,x,.49,z);box(g,.72,.56,.60,c,0,.28,0);const roof=mesh(new T.CylinderGeometry(.52,.52,.72,3,1,false,Math.PI/2),tinyGreen,g,0,.64,0);roof.rotation.z=Math.PI/2;roof.rotation.y=Math.PI/2;miniWindow(g,-.13,.35,.31,.21,.23);box(g,.17,.31,.055,tinyWood,.18,.16,.32);return g}
 cottage(atlas,-4.45,-.04);cottage(atlas,-2.1,-1.80,0xd7c59a);cottage(atlas,2.0,-1.75,0xc3aaa0);cottage(atlas,4.58,-.10,0xe5c49b);
 const lake=ico(atlas,.68,0x8eafa9,0,.51,.80);lake.scale.set(1.7,.035,.78);for(let i=0;i<5;i++)box(atlas,.17,.05,.46,tinyWood,-.45+i*.22,.58,.80);for(const x of [-.59,.59])bollard(atlas,x,1.02);
 kiosk(atlas,5.1,-1.52,'POST',tinyRed);crate(atlas,4.6,1.52,tinyWood,.62);cat(atlas,-4.9,1.0,0x9b9e8e);
 // Café: dressed carriage sides, a real little terrace, coffee props and signs.
 for(const x of [-1.3,-.25,.80])miniWindow(car,x,1.42,-.97,.65,.65);
 box(car,3.8,.12,.10,0xd2ac6c,0,.82,-.96);box(car,.56,1.17,.09,0x587e72,1.35,1.22,-.98);box(car,.09,.14,.12,0xc8a565,1.49,1.16,-1.04);
 for(const x of [-1.92,1.92]){let p=poster(car,x,1.49,0,.66,.45,'CAFÉ',tinyRed);p.rotation.y=x<0?-Math.PI/2:Math.PI/2}
 for(let i=0;i<4;i++){const x=-1.37+i*.46;cyl(car,.11,.10,.27,i%2?0xc3a16e:tinyCream,x,1.13,1.12,12);cyl(car,.12,.12,.04,0x6f8270,x,1.29,1.12,12)}
 step(coffee,-1.27,1.05,.64,2);tableSet(coffee,2.3,.77);tableSet(coffee,4.25,1.89);crate(coffee,.47,-1.42,tinyWood,.82);crate(coffee,1.08,-1.42,tinyWood,.68);cat(coffee,3.22,.85);pennants(coffee,3.32,-2.20,3.1);pave(coffee,1.14,1.92,4);
 // Album: film shop, postcard rack, stacked luggage and an entrance beneath the big camera.
 step(album,-3.24,1.04,1.40,2);const film=kiosk(album,4.82,-1.18,'FILM',tinyBlue);for(let i=0;i<3;i++)cyl(film,.09,.09,.27,tinyCream,-.33+i*.26,.45,.52,12);
 crate(album,1.45,1.1,tinyWood,.78);bookStack(album,2.28,1.32);pennants(album,2.8,-2.18,2.8);cat(album,-4.92,1.35,0xe0a36b);lantern(album,.73,-1.52);pave(album,-5.05,1.67,5);
 for(let i=0;i<3;i++){const g=group(album,4.92,.43+i*.16,1.29);box(g,.86,.16,.54,[tinyGreen,tinyRed,tinyBlue][i],0,.9,0);box(g,.09,.17,.57,tinyCream,-.25,.9,0)}
 // Music district: monumental horn gramophone, independent six-tab navigation, record store and listening terrace.
 island(music,-3.25,-.23,5.65,4.82,0xd4c59c);island(music,3.25,-.23,5.65,4.82,0xc4d3ae);
 const record=hit(group(music,-3.13,.43,-.65),()=>moodPanel('music'),'留声机 · 选择音乐');
 box(record,3.58,.19,2.53,0x624d3e,0,.10,0);box(record,3.36,1.05,2.30,0xa66b4a,0,.72,0);box(record,3.51,.20,2.46,tinyCream,0,1.33,0);
 for(const a of [-1,1]){box(record,.12,.81,.10,0xe0b47d,a*1.46,.75,1.17);miniWindow(record,a*1.03,.72,-1.17,.48,.41)}
 box(record,2.31,.57,.08,0x415d54,0,.73,1.18);for(let i=0;i<13;i++)box(record,.07,.43,.045,0xbbad79,-1.00+i*.167,.73,1.24);
 const disc=cyl(record,1.06,1.06,.05,0x303e3d,-.49,1.48,.08,40);
 for(const r of [.40,.58,.76,.94]){const groove=mesh(new T.TorusGeometry(r,.008,4,40),0x586462,record,-.49,1.513,.08);groove.rotation.x=-Math.PI/2}
 cyl(record,.27,.27,.045,tinyRed,-.49,1.52,.08,24);cyl(record,.035,.035,.09,tinyCream,-.49,1.57,.08,10);
 const hornMount=group(record,.83,1.47,-.45);cyl(hornMount,.16,.19,.78,0xb68d48,0,.39,0,16);
 const hornShape=[];for(let i=0;i<=12;i++){const u=i/12;hornShape.push(new T.Vector2(.12+.79*Math.pow(u,2.4),u*1.65))}
 const hornBell=mesh(new T.LatheGeometry(hornShape,32),new T.MeshStandardMaterial({color:0xd8a95b,roughness:.46,metalness:.22,side:T.DoubleSide}),hornMount,0,.63,0);hornBell.rotation.z=-.88;hornBell.rotation.x=.24;
 const bellRim=mesh(new T.TorusGeometry(.91,.065,8,32),0xf0cb80,hornBell,0,1.65,0);bellRim.rotation.x=Math.PI/2;
 box(record,1.20,.28,.075,tinyGreen,0,.24,1.23);label(record,'SOMEWHERE',1.08,.22,0,.24,1.28,{size:85,bold:true,color:'#fff1d0'});
 const shop=hit(group(music,3.02,.43,-.62),()=>moodPanel('music'),'唱片商店 · 选择音乐');
 box(shop,3.04,1.80,1.63,tinyGreen,0,.9,0);box(shop,3.24,.20,1.86,tinyCream,0,1.9,0);box(shop,2.95,.35,.12,tinyRed,0,1.69,.86);label(shop,'RECORDS',2.63,.28,0,1.69,.94,{size:100,bold:true,color:'#fff0cd'});
 box(shop,2.45,1.04,.10,0x324e48,0,.89,.83);for(let i=0;i<4;i++){const x=-.90+i*.60;box(shop,.49,.60,.065,[tinyRed,tinyBlue,0xd4ad65,0x9d8eae][i],x,.91,.91);const v=cyl(shop,.19,.19,.045,0x3d4947,x,.91,.963,20);v.rotation.x=Math.PI/2;const l=cyl(shop,.065,.065,.05,tinyCream,x,.91,.99,12);l.rotation.x=Math.PI/2}
 awning(shop,0,1.44,1.04,3.1);for(const x of [-.85,.85])miniWindow(shop,x,1.02,-.86,.70,.66);
 step(music,-3.13,.85,1.7,2);tableSet(music,1.88,1.12);tableSet(music,4.46,1.65);crate(music,4.95,-.43,tinyWood,.8);pennants(music,3,-2.12,3.0);cat(music,-4.65,1.65);tree(music,5.35,-1.80,.7);lantern(music,.65,1.58);walker(music,-2.1,2.04,tinyBlue);walker(music,3.0,2.05,tinyRed);titleGround(music,'把时间听成一首歌');

 // V1.0.7: detailed miniature architecture. Small repeated ornaments are instanced
 // per parent and material; all interactive buildings retain their original hit group.
 const detailBatches=new Map(), detailMatrix=new T.Object3D();
 const detailCube=cachedGeo('v107-ornament',()=>roundedGeometry(1,1,1,.12,1));
 const detailSphere=cachedGeo('v107-bead',()=>new T.IcosahedronGeometry(1,1));
 function detail(p,c,x,y,z,w,h,d,rot=0,shape='box'){
   if(!detailBatches.has(p))detailBatches.set(p,new Map());
   const key=shape+':'+c, batches=detailBatches.get(p);
   if(!batches.has(key))batches.set(key,{shape,c,matrices:[]});
   detailMatrix.position.set(x,y,z);detailMatrix.rotation.set(0,rot,0);detailMatrix.scale.set(w,h,d);detailMatrix.updateMatrix();
   batches.get(key).matrices.push(detailMatrix.matrix.clone());
 }
 function flushDetails(){
   for(const [p,batches] of detailBatches)for(const {shape,c,matrices} of batches.values()){
     const m=new T.InstancedMesh(shape==='bead'?detailSphere:detailCube,softMat(c),matrices.length);
     matrices.forEach((matrix,i)=>m.setMatrixAt(i,matrix));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();
     m.castShadow=false;m.receiveShadow=true;m.raycast=()=>{};p.add(m);
   }
   detailBatches.clear();
 }
 const creamTrim=0xf0dcb2, warmBrass=0xc9a263, darkWood=0x795d47;
 function plankWall(p,x0,x1,y0,y1,z,c){
   for(let y=y0;y<=y1+.0001;y+=.17)detail(p,c,(x0+x1)/2,y,z,x1-x0,.018,.014);
 }
 function windowBox(p,x,y,z,w=.62){
   detail(p,darkWood,x,y,z,w,.17,.18);
   detail(p,0xb78e64,x,y+.085,z,w+.06,.06,.20);
   for(let i=0;i<5;i++){
     const xx=x+(i-2)*w*.17;detail(p,i%2?0x749261:0x8da56b,xx,y+.16,z,.10,.105,.11,0,'bead');
     detail(p,i%2?0xe4a58b:0xf0d38f,xx,y+.25,z+.025,.045,.045,.045,0,'bead');
   }
 }
 function brassRivet(p,x,y,z){detail(p,warmBrass,x,y,z,.033,.033,.021,0,'bead')}
 function pavement(p,x,z,n=5){
   for(let i=0;i<n;i++){const offset=(i%2)*.07;detail(p,i%2?0xbda98a:0xe0c8a0,x+i*.19,.452,z+offset,.16,.022,.15,(i%3-1)*.04)}
 }
 function gardenBorder(p,x,z,n=5){
   for(let i=0;i<n;i++){let xx=x+i*.18;detail(p,0xbba582,xx,.47,z,.16,.10,.14);detail(p,i%2?0x78935f:0x66864f,xx,.55,z-.10,.11,.10,.12,0,'bead')}
 }
 function trimPanel(p,x,y,z,w,h,c=creamTrim){
   for(const xx of [-1,1])detail(p,c,x+xx*w/2,y,z,.045,h,.036);
   for(const yy of [-1,1])detail(p,c,x,y+yy*h/2,z,w,.045,.036);
 }
 // 01 · Focus square: molded clock base, noticeboard trim and stone paths.
 for(const x of [-1.14,1.14])for(const y of [.43,.64,1.73])brassRivet(clock,x,y,.70);
 for(const y of [.30,.36])detail(clock,0xb47f5b,0,y,.68,2.47,.045,.045);
 trimPanel(board,0,1.25,.013,2.91,1.70,0xae835e);
 for(const x of [-1.43,1.43]){detail(board,warmBrass,x,1.97,.075,.035,.035,.025,0,'bead');detail(board,warmBrass,x,.55,.075,.035,.035,.025,0,'bead')}
 for(const x of [-1.43,1.43])windowBox(board,x,.53,-.71,.49);
 pavement(daily,-5.45,2.12,5);pavement(daily,1.65,2.12,5);
 gardenBorder(daily,-5.65,-2.45,7);
 // 02 · Mood garden: veranda rail, ornamental roof and flowers.
 for(const x of [-1.26,1.26])for(const z of [-.82,.82]){detail(pavilion,creamTrim,x,.20,z,.23,.12,.23);detail(pavilion,creamTrim,x,1.94,z,.22,.10,.22)}
 for(const x of [-.95,-.63,.63,.95])detail(pavilion,darkWood,x,.43,-.83,.065,.53,.065);
 detail(pavilion,creamTrim,0,.70,-.83,2.50,.07,.08);
 cyl(pavilion,.07,.12,.18,warmBrass,0,2.70,0,12);
 trimPanel(picture,0,1.50,.233,2.49,1.52,creamTrim);
 for(const x of [-1.27,1.27])for(const y of [.71,2.29])brassRivet(picture,x,y,.25);
 gardenBorder(mood,-5.75,-2.42,6);gardenBorder(mood,3.85,2.28,7);
 // 03 · Atlas: inked rails and embankments on the existing folded map.
 for(let i=0;i<4;i++){const x=-4.7+i*2.32,z=Math.sin(i*1.6)*.7,nz=Math.sin((i+1)*1.6)*.7;
   const dx=2.32,dz=nz-z,ang=-Math.atan2(dz,dx),length=Math.hypot(dx,dz);
   for(const side of [-1,1]){const ox=side*.068*Math.sin(ang),oz=side*.068*Math.cos(ang);detail(bigmap,0x7c7866,x+dx*.5+ox,.133,z+dz*.5+oz,length,.023,.025,ang)}
 }
 // 04 · Café: horizontal carriage seams, brass corners and tiny cups/pastries.
 plankWall(car,-1.83,1.83,.76,.82,.925,0xb0d0bd);
 for(const x of [-1.91,1.91])for(const y of [.73,1.87])brassRivet(car,x,y,.97);
 for(const x of [-1.4,1.35])for(const z of [-1.00,1.00])detail(car,warmBrass,x,.35,z,.065,.065,.035,0,'bead');
 for(let i=0;i<3;i++){const x=-1.06+i*.30;detail(car,0xbc8653,x,.98,1.28,.11,.065,.08,0,'bead');detail(car,creamTrim,x,.99,1.27,.07,.035,.06,0,'bead')}
 pavement(coffee,-5.35,2.24,5);gardenBorder(coffee,4.00,-2.35,6);
 // 05 · Album: tactile case trim and luggage corner protectors; keep the lens clear.
 for(const x of [-1.57,1.57])for(const y of [.93,1.67])brassRivet(camera,x,y,1.00);
 for(const x of [-1.64,1.64])for(const y of [.40,2.28])detail(camera,creamTrim,x,y,.87,.13,.10,.085);
 for(const x of [-.56,.56])for(const z of [-.35,.35])detail(suitcase,warmBrass,x,.76,z,.17,.095,.17);
 for(const x of [-.56,.56]){detail(suitcase,darkWood,x,.38,.425,.11,.10,.035);brassRivet(suitcase,x,.38,.451)}
 pavement(album,-5.35,2.16,5);
 // 06 · Music street: furniture-style walnut panels, brass horn ribs, shop roof coping.
 trimPanel(record,0,.73,1.29,2.48,.71,0xc49b65);
 for(const x of [-1.46,1.46])for(const y of [.34,1.10])brassRivet(record,x,y,1.25);
 for(const u of [.35,.59,.79]){
   const r=.12+.79*Math.pow(u,2.4);
   const rib=mesh(cachedGeo('v107-horn:'+r,()=>new T.TorusGeometry(r,.014,4,24)),0xb98b47,hornBell,0,u*1.65,0);
   rib.rotation.x=Math.PI/2;rib.castShadow=false;
 }
 for(let i=0;i<9;i++)detail(shop,i%2?0xe4c69b:0xf3deb5,-1.44+i*.36,2.04,0,.33,.08,1.82);
 trimPanel(shop,0,.88,.85,2.55,1.14,creamTrim);
 for(const x of [-.85,.85])windowBox(shop,x,.61,-.96,.70);
 pavement(music,1.05,2.28,6);
 flushDetails();

 // Visible cloth tabs actually protrude from the lower paper edge.
 const tabs3D=group(base);names.forEach((n,i)=>{const g=hit(group(tabs3D,-5.05+i*2.02,.10,3.47),()=>change(i),n);const cloth=box(g,1.85,.07,.82,palette[i]);cloth.material=cloth.material.clone();label(g,n,1.70,.56,0,.06,.04,{flat:true,size:100,bold:true,color:'#fff3d7'})});

 // Real geometry page flip: paper rotates around the spine while old props fold down.
 const hinge=group(scene,0,.33,0);const flipPaper=box(hinge,6.30,.036,6.28,colors.paper,3.15,0,0);hinge.visible=false;
 const style=document.createElement('style');style.textContent='#amsBook.ams-real3d .book-desk{display:none}#amsBook.ams-real3d .book-room{background:linear-gradient(180deg,#142b27ce,#233f32aa 62%,transparent);border:0;box-shadow:none;pointer-events:none}#amsBook.ams-real3d .chapter-tabs{z-index:4;right:21px;top:112px}#amsBook.ams-real3d .masthead{z-index:3;left:28px;top:19px}#amsBook.ams-real3d .masthead b{font-size:17px}#amsBook.ams-real3d .nav-book{z-index:4;left:44px;right:44px;bottom:25px}#amsBook.ams-real3d .book-hint{z-index:4;bottom:7px}#amsBook.ams-real3d .todo-sheet{left:50%;top:42px;right:auto;bottom:auto;width:365px;min-height:260px;transform:translateX(-50%);z-index:12;pointer-events:auto}#amsBook.ams-real3d .todo-sheet .todo{height:170px}#ams3DActions{position:absolute;left:50%;bottom:30px;transform:translateX(-50%);display:flex;gap:6px;z-index:3;pointer-events:auto}#ams3DActions button{font-size:11px;padding:4px 9px;border-radius:3px;background:#ead5a4;color:#40513e;border:1px solid #a58a57}#ams3DHover{position:absolute;bottom:57px;left:50%;transform:translateX(-50%);color:#fff2c9;text-shadow:0 1px 4px #142b27;font-size:13px;pointer-events:none;z-index:3;white-space:nowrap}';
 const actionBar=document.createElement('div');actionBar.id='ams3DActions';const hoverLabel=document.createElement('div');hoverLabel.id='ams3DHover';
 let current=el('amsDaily').hidden?2:0,target=current,raf=0,transition=null,hover=null,lastDigits='',lastNote='',lastRoute='';
 const groups=[daily,mood,atlas,coffee,album,music];groups.forEach((g,i)=>g.visible=i===current);away.visible=false;
 function actions(){actionBar.replaceChildren();const indicator=el('amsPageIndicator');if(indicator)indicator.textContent=String(current+1).padStart(2,'0')+' / 06';tabs3D.children.forEach((g,i)=>{g.children[0].material.color.setHex(palette[i]);g.children[0].material.emissive.setHex(i===current?palette[i]:0x000000);g.children[0].material.emissiveIntensity=i===current?.15:0});applyOrbit()}

 function sync(){const d=el('timer').textContent;if(d!==lastDigits){lastDigits=d;digits.draw(d)} archive();try{const items=S.todos||[];const lines=items.slice(0,3).map(t=>(t.done?'✓ ':'○ ')+String(t.text??t.title??'').slice(0,14));const key=lines.join('|');if(taskBoard.key!==key){taskBoard.key=key;taskBoard.draw(lines.length?lines:['暂无小事','点击添加'])}}catch{}
 const p=el('post').textContent;if(p!==lastNote){lastNote=p;const words=p.replace(/[「」]/g,'');const lines=words.match(/.{1,12}/gu)||[''];note.draw(lines.slice(0,4))}
 const info=el('place').textContent+' · '+el('next').textContent;if(info!==lastRoute){lastRoute=info;route.draw([el('place').textContent,el('next').textContent])}}
 function paint(t){raf=0;if(book.hidden||document.hidden)return;animateOrbit(t);sync();if(transition){const q=Math.min(1,(t-transition.start)/850);const old=groups[transition.from],incoming=groups[transition.to];if(q<.5){old.visible=true;old.scale.y=Math.max(.025,1-q*2);incoming.visible=false}else{old.visible=false;incoming.visible=true;incoming.scale.y=Math.max(.025,(q-.5)*2)}hinge.visible=q<1;hinge.rotation.z=(transition.to>transition.from?1:-1)*Math.PI*q;flipPaper.position.x=transition.to>transition.from?3.15:-3.15;if(q>=1){old.scale.y=1;incoming.scale.y=1;current=transition.to;transition=null;actions()}else request()}
 if(!reduceMotion()&&[0,1,3,4,5].includes(current)){for(const w of walkers){if(w.g.parent===groups[current]){w.g.position.x=w.x+Math.sin(t*.00065+w.phase)*.47;w.g.rotation.y=Math.cos(t*.00065+w.phase)>0?Math.PI/2:-Math.PI/2}}} renderer.render(scene,cam)}
 function request(){if(!raf&&!book.hidden&&!document.hidden)raf=requestAnimationFrame(paint)}
 function change(next){if(!Number.isInteger(next)||next<0||next>=groups.length||next===target)return;el('amsV10Panel')?.remove();if(!el('amsTodoSheet').hidden)el('amsTaskClose')?.click();if(transition){current=transition.to;groups.forEach((g,i)=>{g.visible=i===current;g.scale.y=1});transition=null;hinge.visible=false}target=next;setHover(null);if(matchMedia('(prefers-reduced-motion: reduce)').matches||book.hidden){groups.forEach((g,i)=>{g.visible=i===next;g.scale.y=1});current=next;transition=null;hinge.visible=false;actions();request();return}transition={from:current,to:next,start:performance.now()};request()}
 const ray=new T.Raycaster(), pointer=new T.Vector2();
 function pick(e){if(transition)return null;const b=renderer.domElement.getBoundingClientRect();if(!b.width||!b.height)return null;pointer.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(pointer,cam);const hits=ray.intersectObjects([groups[current],tabs3D],true);if(!hits.length)return null;let p=hits[0].object;while(p&&p!==scene){if(p.userData.action)return p;p=p.parent}return null}
 function setHover(g){if(g===hover)return;if(hover&&hover.userData.hoverScale){hover.scale.copy(hover.userData.hoverScale)}hover=g;if(g){g.userData.hoverScale=g.scale.clone();g.scale.multiplyScalar(1.045)}hoverLabel.textContent=g?g.userData.title:'';renderer.domElement.style.cursor=g?'pointer':'grab';request()}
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
   pitch=clamp(gesture.pitch+dy/Math.max(1,rect.height)*1.7,-12*rad,Math.PI/2-home.phi-.5*rad);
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
   zoom=clamp(zoom*Math.exp(-delta*.0015),.55,1.45);
   applyOrbit();request();
 },{passive:false});
 // Preserve the original timer, task and travel state; use existing buttons and handlers.
 const sheet=el('amsTodoSheet');book.append(host,actionBar,hoverLabel,sheet);document.head.append(style);book.classList.add('ams-real3d');
 const obs=new MutationObserver(()=>{
   if(book.hidden){if(gesture){const id=gesture.id;gesture=null;if(surface.hasPointerCapture(id))surface.releasePointerCapture(id)}setHover(null);returning=false;applyOrbit()}
   if(book.hidden)el('amsV10Panel')?.remove();request()
 });obs.observe(el('amsDaily'),{attributes:true,attributeFilter:['hidden']});obs.observe(book,{attributes:true,attributeFilter:['hidden']});
 for(const id of ['timer','start','post','place','next'])obs.observe(el(id),{childList:true,characterData:true,subtree:true});
 document.addEventListener('visibilitychange',request);window.addEventListener('pagehide',()=>{audioRevision++;stopSound()});const walkTick=setInterval(()=>{if(!book.hidden&&!document.hidden&&!transition&&!reduceMotion()&&[0,1,3,4,5].includes(current))request()},125);
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();book.classList.remove('ams-real3d');host.hidden=true;actionBar.hidden=true;hoverLabel.hidden=true;el('amsAway').parentElement.querySelector('#amsDaily .leaf:last-child').append(sheet);obs.disconnect();clearInterval(walkTick);if(raf)cancelAnimationFrame(raf)});
 const hint=book.querySelector('.book-hint');if(hint)hint.innerHTML='<span id="amsPageIndicator">'+String(current+1).padStart(2,'0')+' / 06</span>　·　拖动至平视 · 松手保持角度 · 双击空白复位';
 style.textContent+=' #amsBook.ams-real3d .chapter-tabs,#amsBook.ams-real3d .nav-book{display:none!important} #amsBook.ams-real3d{height:650px;z-index:20;overflow:visible} #amsBook.ams-real3d .book-room{background:transparent!important;box-shadow:none!important;border:0!important} #ams3DActions{display:none!important} #amsBook.ams-real3d .book-hint{bottom:0;display:none} #ams3DHover{bottom:8px} #amsBook.ams-real3d .book-close{z-index:10}';
 actions();request();
}
