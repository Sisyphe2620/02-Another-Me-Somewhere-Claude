// Another Me Somewhere · Three.js 立体手账（加载失败时保留 CSS 手账）。
// Real Three.js book geometry; DOM and CSS 3D remain responsible for the desktop and train.
async function mount(){
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
 const host=$('threehost'), R=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});R.setSize(1200,590);R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));R.setClearColor(0,0);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;host.appendChild(R.domElement);
 const S=new T.Scene(), C=new T.PerspectiveCamera(36,1200/590,.1,80);S.add(new T.HemisphereLight(0xfff0ce,0x819d93,2.05));const sun=new T.DirectionalLight(0xffe1b1,2.6);sun.position.set(-5,10,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:.5,far:25});sun.shadow.bias=-.00035;sun.shadow.normalBias=.025;S.add(sun);
 const root=new T.Group();S.add(root);
 const mat=(color,roughness=.83,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const coverMat=mat(0x245665,.92), leather=mat(0x97603a,.76), leatherDark=mat(0x62432f,.88), brass=mat(0xc69a50,.37,.62), thread=mat(0xd9b47b,.91), edgeMat=mat(0xd0b58b), paperMat=mat(0xf2e2c0);
 const W=4.75,D=5.94,geometries=new Map();
 function roundedShape(w,h,r){r=Math.min(r,w/2,h/2);const x=-w/2,y=-h/2,p=new T.Shape();p.moveTo(x+r,y);p.lineTo(x+w-r,y);p.quadraticCurveTo(x+w,y,x+w,y+r);p.lineTo(x+w,y+h-r);p.quadraticCurveTo(x+w,y+h,x+w-r,y+h);p.lineTo(x+r,y+h);p.quadraticCurveTo(x,y+h,x,y+h-r);p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);return p}
 function plate(parent,w,h,d,m,x,y,z,r=.11){const key=[w,h,d,r].join(':');let geo=geometries.get(key);if(!geo){geo=new T.ExtrudeGeometry(roundedShape(w,d,r),{depth:h,bevelEnabled:false,curveSegments:12});geo.translate(0,0,-h/2);geo.rotateX(-Math.PI/2);geometries.set(key,geo)}const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
 function surface(w,h,r){const g=new T.ShapeGeometry(roundedShape(w,h,r),12),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);u.needsUpdate=true;return g}
 function box(parent,w,h,d,m,x,y,z){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
 function rivet(parent,x,y,z,r=.055){const o=new T.Mesh(new T.CylinderGeometry(r,r,.035,16),brass);o.position.set(x,y,z);parent.add(o);o.castShadow=true;return o}
 function clothTexture(){const c=document.createElement('canvas');c.width=c.height=256;const p=c.getContext('2d');p.fillStyle='#285765';p.fillRect(0,0,256,256);let k=193;const rand=()=>((k=(Math.imul(k,1664525)+1013904223)>>>0)/4294967296);for(let y=0;y<256;y+=2){p.fillStyle=y%4?'#91a3a329':'#0c2d3a45';p.fillRect(0,y,256,1)}for(let x=0;x<256;x+=2){p.fillStyle=x%4?'#b0b19c18':'#102f3938';p.fillRect(x,0,1,256)}for(let i=0;i<3500;i++){p.fillStyle=i%2?'#c5b38918':'#091f292b';p.fillRect(rand()*256,rand()*256,1+rand()*2,1)}const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(3,3);return tex}
 const cloth=await new T.TextureLoader().loadAsync(JOURNAL_CLOTH_SRC);cloth.colorSpace=T.SRGBColorSpace;cloth.wrapS=cloth.wrapT=T.RepeatWrapping;cloth.repeat.set(4,4);coverMat.map=cloth;coverMat.color.setHex(0xffffff);coverMat.needsUpdate=true;
 const base=new T.Group();root.add(base);plate(base,W+.18,.14,D+.20,coverMat,W/2,-.255,0,.17);plate(base,W+.13,.045,D+.15,coverMat,W/2,-.181,0,.15);
 // Separate rounded cream leaves: the warm thin edges remain visible from low viewing angles.
 const pageTones=[paperMat,mat(0xe8d2a9),mat(0xf3e6c6),edgeMat];
 for(let i=0;i<16;i++)plate(base,W-.02+(i%3)*.009,.019,D-.02+(i%4)*.007,pageTones[i%4],W/2,-.148+i*.0188,0,.105);
 const right=new T.Group();right.position.y=.166;root.add(right);plate(right,W,.044,D,paperMat,W/2,0,0,.11);
 const hinge=new T.Group();hinge.position.set(0,.230,0);root.add(hinge);const left=new T.Group();hinge.add(left);
 plate(left,W,.044,D,paperMat,-W/2,0,0,.11);
 for(let i=0;i<9;i++)plate(left,W-.01,.015,D-.02,pageTones[i%4],-W/2,-.034-i*.014,0,.11);
 plate(left,W+.18,.14,D+.20,coverMat,-W/2,-.219,0,.17);
 const coverTex=await new T.TextureLoader().loadAsync(JOURNAL_COVER_SRC);coverTex.colorSpace=T.SRGBColorSpace;coverTex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
 const title=new T.Mesh(surface(W+.18,D+.20,.17),new T.MeshStandardMaterial({map:coverTex,roughness:.94,color:0xffffff}));title.rotation.x=Math.PI/2;title.rotation.z=Math.PI;title.position.set(-W/2,-.291,0);title.receiveShadow=true;left.add(title);

 // Approved V2.8.3 rear: matching quiet woven fabric, without duplicated art.
 const rear=document.createElement('canvas');rear.width=768;rear.height=960;const rc=rear.getContext('2d');
 for(let y=0;y<960;y+=128)for(let x=0;x<768;x+=128)rc.drawImage(cloth.image,x,y,128,128);
 rc.strokeStyle='#caa367';rc.lineWidth=3;rc.setLineDash([8,5]);rc.strokeRect(25,25,718,910);rc.setLineDash([]);rc.fillStyle='#d7b574';rc.textAlign='center';rc.font='58px "AMS Type",Georgia';rc.fillText('✧',384,679);rc.fillRect(351,700,66,1);rc.font='italic 21px "AMS Type",Georgia';rc.fillText('Somewhere, the journey continues.',384,734);
 const rearTex=new T.CanvasTexture(rear);rearTex.colorSpace=T.SRGBColorSpace;const rearFace=new T.Mesh(surface(W+.18,D+.20,.17),new T.MeshStandardMaterial({map:rearTex,roughness:.94}));rearFace.rotation.x=Math.PI/2;rearFace.position.set(W/2,-.327,0);base.add(rearFace);
 // Leather corner patches have a raised curved outline, not a painted-on silhouette.
 function cornerPatch(parent,cx,cz,sx,sz,y){const sh=new T.Shape();sh.moveTo(0,.12);sh.quadraticCurveTo(0,0,.12,0);sh.lineTo(.61,0);sh.quadraticCurveTo(.53,.19,.31,.31);sh.quadraticCurveTo(.10,.46,0,.61);sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:.032,bevelEnabled:true,bevelSize:.012,bevelThickness:.01,bevelSegments:1,curveSegments:8});g.rotateX(-Math.PI/2);const mesh=new T.Mesh(g,leather);mesh.scale.set(sx,1,-sz);mesh.position.set(cx,y,cz);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);rivet(parent,cx+sx*.15,y-.025,cz+sz*.15,.056)}

 // V2.8.3: separate physical fittings, fixed to the relevant moving parts.
 for(const sz of [-1,1])cornerPatch(left,-W-.045,-sz*(D/2+.055),1,sz,-.335);
 const bandZ=[-D/2+.28,-D/2+1.38,-.75,D/2-1.16,D/2-.30];
 for(const z of bandZ){plate(left,.43,.055,.32,leather,-.17,-.325,z,.05);rivet(left,-.28,-.369,z,.06);for(const zz of [z-.12,z+.12])for(let i=0;i<5;i++)box(left,.035,.012,.012,thread,-.33+i*.075,-.359,zz)}
 const binding=new T.Group();root.add(binding);const spine=new T.Mesh(new T.CylinderGeometry(.18,.18,D+.20,40),coverMat);spine.rotation.x=Math.PI/2;spine.castShadow=true;binding.add(spine);
 for(const z of bandZ){const band=new T.Mesh(new T.CylinderGeometry(.191,.191,.32,40),leather);band.rotation.x=Math.PI/2;band.position.z=z;band.castShadow=true;binding.add(band)}
 const clasp=new T.Group();clasp.position.set(W+.085,.52,.05);root.add(clasp);plate(base,.07,.77,.47,leather,W+.09,.09,.05,.025);
 plate(clasp,.79,.07,.43,leather,.36,0,0,.065);for(const z of [-.17,.17])for(let i=0;i<8;i++)box(clasp,.045,.012,.012,thread,.05+i*.09,-.045,z);
 for(const z of [-.245,.245])plate(clasp,.44,.085,.065,brass,.36,-.08,z,.03);
 for(const x of [.14,.58])plate(clasp,.065,.085,.49,brass,x,-.08,0,.03);
 plate(clasp,.29,.035,.33,brass,.36,-.135,0,.04);
 const charm=new T.Group();charm.position.set(-.30,-.39,-.79);left.add(charm);
 for(let i=0;i<3;i++){const link=new T.Mesh(new T.TorusGeometry(.076,.018,8,22),brass);link.rotation.x=Math.PI/2;link.rotation.y=i===1?.65:0;link.position.z=.10+i*.12;charm.add(link)}
 const disk=new T.Mesh(new T.CylinderGeometry(.245,.245,.082,40),brass);disk.position.z=.55;disk.castShadow=true;charm.add(disk);
 const dialCanvas=document.createElement('canvas');dialCanvas.width=dialCanvas.height=256;const dc=dialCanvas.getContext('2d');dc.fillStyle='#f0dfb7';dc.beginPath();dc.arc(128,128,121,0,Math.PI*2);dc.fill();dc.strokeStyle='#94703b';dc.lineWidth=3;dc.beginPath();dc.arc(128,128,107,0,Math.PI*2);dc.stroke();
 for(let i=0;i<32;i++){dc.save();dc.translate(128,128);dc.rotate(i*Math.PI/16);dc.beginPath();dc.moveTo(0,-105);dc.lineTo(0,-(i%4?97:89));dc.stroke();dc.restore()}
 dc.textAlign='center';dc.textBaseline='middle';dc.font='24px "AMS Type",Georgia';dc.fillStyle='#694a25';for(const [c,x,y] of [['N',128,41],['S',128,215],['W',41,128],['E',215,128]])dc.fillText(c,x,y);
 for(let i=0;i<8;i++){dc.save();dc.translate(128,128);dc.rotate(i*Math.PI/4);dc.fillStyle=i%2?'#a87933':'#d5b36a';dc.beginPath();dc.moveTo(0,-(i%2?46:73));dc.lineTo(10,-9);dc.lineTo(0,0);dc.lineTo(-10,-9);dc.closePath();dc.fill();dc.restore()}
 const dt=new T.CanvasTexture(dialCanvas);dt.colorSpace=T.SRGBColorSpace;const dial=new T.Mesh(new T.PlaneGeometry(.445,.445),new T.MeshBasicMaterial({map:dt,transparent:true}));dial.rotation.x=Math.PI/2;dial.rotation.z=Math.PI;dial.position.set(0,-.044,.55);charm.add(dial);
 const ray=new T.Raycaster(),mouse=new T.Vector2();
 const pageFoot=D/2;
 // The root fits in the seam above the fixed stack. Full thickness starts outside the paper.
 const bookmarkSeam=.14375;
 function bookmarkGeometry(length,lean){
  const width=.35,thickness=.035,attachment=.025;
  const distances=[-attachment,.008,.025,.112];
  for(let i=1;i<=18;i++)distances.push(.112+(length-.112)*i/18);
  const across=[0,.045,.5,.955,1];
  const geometry=new T.BufferGeometry(),positions=[],uvs=[],indices=[];
  function vertex(row,u,side){
   const distance=distances[row],bend=clamp((distance-.112)/(length-.112));
   const notch=clamp((distance-length+.18)/.18)*.135*(1-Math.abs(u*2-1));
   const tip=distance-notch;
   const drift=lean*bend*bend;
   const depth=distance<=.008?.00034:thickness;
   const bevel=u===0||u===1?.74:1;
   return [(u-.5)*width+drift,-.16*bend*bend+side*depth*bevel/2,tip];
  }
  function panel(cols,rows,sample,reverse,material){
   const first=positions.length/3,start=indices.length;
   for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const [p,u,v]=sample(r,c);positions.push(...p);uvs.push(u,v);
   }
   for(let r=0;r<rows-1;r++)for(let c=0;c<cols-1;c++){
    const a=first+r*cols+c,b=a+cols;
    if(reverse)indices.push(a,a+1,b,b,a+1,b+1);
    else indices.push(a,b,a+1,b,b+1,a+1);
   }
   geometry.addGroup(start,indices.length-start,material);
  }
  for(const side of [1,-1]){
   panel(across.length,distances.length,(r,c)=>{
    const u=across[c];
    return [vertex(r,u,side),u,1-(distances[r]+attachment)/(length+attachment)];
   },side<0,0);
  }
  for(const u of [0,1]){
   panel(2,distances.length,(r,c)=>[vertex(r,u,c?1:-1),c,0],u===1,1);
  }
  for(const r of [0,distances.length-1]){
   panel(across.length,2,(side,c)=>[vertex(r,across[c],side?1:-1),across[c],side],r!==0,1);
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
 }
 const grainMap=new T.CanvasTexture(bookmarkGrain);
 const bookmarkMeshes=chapterBookmarks.map((bookmark,index)=>{
  const texture=new T.CanvasTexture(bookmark.texture);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
  const face=new T.MeshStandardMaterial({map:texture,bumpMap:grainMap,bumpScale:.014,roughness:.88});
  const mesh=new T.Mesh(bookmarkGeometry(bookmark.length,index%2?.025:-.018),[face,mat(bookmark.edge,.94)]);
  mesh.name='Chapter bookmark '+bookmark.chapter;
  mesh.position.set(.76+(6-chapterBookmarks.length)*.305+index*.61,bookmarkSeam,pageFoot);   /* V2.59.60：书签少于 6 条时整排居中 */
  mesh.userData.chapter=bookmark.chapter;
  mesh.castShadow=mesh.receiveShadow=true;
  base.add(mesh);
  return mesh;
 });
 function focusBookmark(index){
  for(const mesh of bookmarkMeshes){
   mesh.material[0].emissive.setHex(mesh.userData.chapter===index?0x754b24:0);
  }
  render();
 }
 const print=document.createElement('canvas');print.width=768;print.height=768;const pen=print.getContext('2d');pen.fillStyle='#f2e5c9';pen.fillRect(0,0,768,768);let seed=42;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}for(let i=0;i<11000;i++){pen.fillStyle=i%2?'#bda37c20':'#fff8e650';pen.fillRect(rand()*768,rand()*768,1.1,1.1)}pen.strokeStyle='#c5af87';pen.lineWidth=2;pen.setLineDash([8,7]);pen.strokeRect(24,24,720,720);pen.setLineDash([]);pen.strokeStyle='#d8bf93';pen.lineWidth=24;pen.lineCap='round';pen.beginPath();pen.moveTo(50,570);pen.bezierCurveTo(190,420,390,610,700,440);pen.stroke();pen.strokeStyle='#fff3d5';pen.lineWidth=3;pen.setLineDash([8,11]);pen.stroke();const paperTex=new T.CanvasTexture(print);paperTex.colorSpace=T.SRGBColorSpace;const chapterCanvases=[],chapterTextures=[];for(const [parent,x] of [[left,-W/2],[right,W/2]]){const c=document.createElement('canvas');c.width=c.height=768;chapterCanvases.push(c);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;chapterTextures.push(tex);const paper=new T.Mesh(surface(W-.04,D-.04,.105),new T.MeshStandardMaterial({map:tex,roughness:.96}));paper.rotation.x=-Math.PI/2;paper.position.set(x,.026,0);paper.receiveShadow=true;parent.add(paper)}
 const turningLeaf=new T.Group();turningLeaf.position.set(0,.27,0);root.add(turningLeaf);plate(turningLeaf,W-.025,.025,D-.025,paperMat,W/2,0,0,.105);for(const sign of [-1,1]){const face=new T.Mesh(surface(W-.06,D-.06,.105),new T.MeshStandardMaterial({map:paperTex,roughness:.96}));face.rotation.x=-sign*Math.PI/2;face.position.set(W/2,sign*.014,0);face.receiveShadow=true;turningLeaf.add(face)}turningLeaf.visible=false;
 function chapterArt(i){
  const chapter=chapters[i],number=chapterNumber(i);
  for(let n=0;n<2;n++){
   const ctx=chapterCanvases[n].getContext('2d');ctx.drawImage(print,0,0);ctx.fillStyle='#806343';
   ctx.font='bold 25px "AMS Type",Georgia';ctx.fillText(n?'CHAPTER '+String(number).padStart(2,'0'):chapter.en,42,65);
   ctx.font='20px "AMS Type",sans-serif';ctx.fillText(n?'Another Me Somewhere':chapter.sub,42,96);
   ctx.font='17px "AMS Type",Georgia';ctx.fillText(String(number*2+n-1).padStart(2,'0'),710,736);
   chapterTextures[n].needsUpdate=true;
  }
 }
 chapterArt(section);
 /* V2.59.71 打字机字体载入后重画章节页眉 */
 document.fonts?.load('25px "AMS Type"').then(()=>{chapterArt(section);render()}).catch(()=>{});
 const textureLoader=new T.TextureLoader();const load=src=>new Promise((ok,bad)=>textureLoader.load(src,ok,undefined,bad));
 await Promise.all(assets.map(async a=>{const tex=await load(a.src||art[a.key]);if(a.crop){tex.repeat.set(a.crop[1]-a.crop[0],1);tex.offset.x=a.crop[0]}tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());const parent=a.side==='left'?left:right;const g=new T.Group(),w=a.w/100,h=a.h/100;g.position.set((a.side==='left'?-W:0)+(a.x+a.w/2)/100,.041,(a.y+a.h)/100-2.35);parent.add(g);const m=new T.MeshStandardMaterial({map:tex,alphaTest:.35,side:T.DoubleSide,roughness:.94});const plane=new T.Mesh(new T.PlaneGeometry(w,h),m);plane.position.y=h/2;plane.castShadow=true;plane.receiveShadow=true;plane.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tex,alphaTest:.35,side:T.DoubleSide});g.add(plane);a.g=g;a.plane=plane;const support=new T.Mesh(new T.PlaneGeometry(w*.22,h*.35),new T.MeshStandardMaterial({color:0xdcc7a2,side:T.DoubleSide}));support.position.set(0,h*.17,-h*.08);support.rotation.x=.6;g.add(support);a.support=support}));
 // The wallpaper sits outside the 3D scene. Journal meshes still receive shadows.
 let ay=0,ap=0;const center=new T.Vector3();function render(){center.set(root.position.x+W/2*(1-q),.7,0);let radius=15.4;C.position.set(Math.sin(ay)*radius,9.6+ap*5,Math.cos(ay)*radius);C.lookAt(0,.4,0);R.render(S,C)}
 const api={pose(p){root.position.x=-W/2*(1-p);const openPhase=smooth((p-.16)/.84);hinge.rotation.z=-Math.PI*(1-openPhase);clasp.rotation.z=Math.PI*(1-smooth(p/.16));binding.position.y=.095-.14*openPhase;binding.scale.y=2.34-.80*openPhase;charm.rotation.y=Math.max(-.20,Math.min(.20,ay*.30));for(const a of assets){const k=rise(a,p);a.g.visible=inChapter(a);if(a.stall&&a.g.visible){a.g.position.x=(a.side==='left'?-W:0)+(a.x+a.w/2)/100;a.g.position.z=(a.y+a.h)/100-2.35;a.plane.position.y=a.h/200+(a.bob||0)/100}a.g.rotation.x=-Math.PI/2*(1-k);a.support.visible=k>.6}turningLeaf.visible=turnVisible;turningLeaf.rotation.z=turnAngle;render()},view(y,p){ay=y*.72;ap=p;render()},retex(a,src){load(src).then(tex=>{tex.colorSpace=T.SRGBColorSpace;if(a.crop){tex.repeat.set(a.crop[1]-a.crop[0],1);tex.offset.x=a.crop[0]}if(!a.plane)return;a.plane.material.map=tex;a.plane.material.needsUpdate=true;a.plane.customDepthMaterial.map=tex;a.plane.customDepthMaterial.needsUpdate=true;render()}).catch(()=>{})},chapter:chapterArt,focusBookmark,pick(x,y){
  const rect=R.domElement.getBoundingClientRect();
  if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)return -1;
  mouse.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);
  ray.setFromCamera(mouse,C);
  // Only the exposed leather is interactive; the seam and cover lip sit above this cutoff.
  const hit=ray.intersectObjects(bookmarkMeshes,false).find(hit=>hit.point.z>pageFoot+.114);
  return hit?hit.object.userData.chapter:-1;
 },
 hitClasp(x,y){// 打开状态下右边那条皮革扣
  const rect=R.domElement.getBoundingClientRect();if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)return false;
  mouse.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);ray.setFromCamera(mouse,C);return ray.intersectObject(clasp,true).length>0;
 }};three=api;api.chapter(section);host.style.display='block';$('csshost').style.display='none';access.hidden=false;$('mode').textContent='Three.js + CSS 3D';api.pose(q);api.view(yaw,pitch);R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();three=null;access.hidden=true;host.style.display='none';$('csshost').style.display='block';$('mode').textContent='CSS 3D 备用模式';pose(q)});
}
setTimeout(()=>{if(!three)$('mode').textContent='CSS 3D 备用模式 · 等待 Three.js'},4500);
mount().catch(e=>{console.warn('Three.js unavailable; CSS 3D fallback',e);$('mode').textContent='CSS 3D 备用模式 · 3D 模块未加载'});
