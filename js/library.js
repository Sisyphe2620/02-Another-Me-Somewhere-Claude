// Another Me Somewhere · 娱乐室：书柜（每本书绑定网址或 PDF）与游戏机（每张游戏卡存一个网页游戏）。
// 本机存储：ams-library-v1（书与游戏卡的名字和网址）；PDF 文件存在 IndexedDB "ams-files"。
(()=>{
 const stage=$('stage');
 const KEY='ams-library-v1';
 const data=(()=>{try{return Object.assign({books:[],games:[],nextId:1},JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return {books:[],games:[],nextId:1}}})();
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const normUrl=u=>{u=String(u||'').trim();if(!u)return '';if(!/^[a-z]+:\/\//i.test(u))u='https://'+u;return /^https?:\/\//i.test(u)?u:''};

 // ---------- IndexedDB for PDFs ----------
 let dbp=null;
 const db=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open('ams-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
 const tx=(mode,fn)=>db().then(d=>new Promise((res,rej)=>{const t=d.transaction('files',mode),s=t.objectStore('files'),r=fn(s);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)}));
 const putFile=(id,blob)=>tx('readwrite',s=>s.put(blob,id));
 const getFile=id=>tx('readonly',s=>s.get(id));
 const delFile=id=>tx('readwrite',s=>s.delete(id)).catch(()=>{});

 // ---------- shared overlay ----------
 function makeOverlay(cls,html){
  const o=document.createElement('div');o.className='carview lib-overlay '+cls;o.hidden=true;o.innerHTML=html;stage.append(o);
  let last=null;
  const api={el:o,open(){last=document.activeElement;window.trainMotion?.unhover?.();o.hidden=false;requestAnimationFrame(()=>o.classList.add('on'));o.querySelector('.carview-close').focus()},
   close(){o.classList.remove('on');setTimeout(()=>o.hidden=true,200);last?.focus?.()}};
  o.querySelector('.carview-close').onclick=()=>api.close();
  o.addEventListener('click',e=>{if(e.target===o)api.close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!o.hidden){if(o.querySelector('.lb-reader:not([hidden])'))closeReader();else api.close()}});
  return api;
 }

 // =====================================================================
 // 书柜
 // =====================================================================
 const SHELVES=[205,325,450,572,692],IN_X0=82,IN_X1=610,SX=.66,SY=.4,SPINES=[[56,246],[76,309],[50,203],[64,276],[58,235],[80,323],[62,187],[49,272],[66,231],[46,301],[49,185],[74,243]];
 const lib=makeOverlay('lib',`<div class="lib-board" role="dialog" aria-modal="true" aria-labelledby="lb-title">
  <div class="pb-head"><h2 id="lb-title">我的书柜</h2><span class="pb-sub">Library · 远方的我</span><button type="button" class="carview-close" aria-label="关闭">✕</button></div>
  <div class="lb-grid">
   <div class="lb-shelf"><img src="assets/ui/bookshelf.webp" alt="" draggable="false"><span class="lb-plate">书柜</span><div class="lb-books"></div></div>
   <section class="lb-panel pb-card" aria-live="polite"></section>
  </div>
  <div class="lb-reader" hidden><div class="lb-rhead"><button type="button" class="lb-back">‹ 回到书柜</button><b class="lb-rtitle"></b><button type="button" class="lb-newwin">在新窗口打开</button></div><iframe title="阅读" class="lb-frame"></iframe></div>
 </div>`);
 const L=s=>lib.el.querySelector(s);
 const booksEl=L('.lb-books'),panel=L('.lb-panel'),reader=L('.lb-reader'),frame=L('.lb-frame');
 let selBook=null,readerUrl=null;

 function renderBooks(){
  const W=700,H=839,items=[];let row=0,x=IN_X0;
  data.books.forEach((b,i)=>{
   const [w,h]=SPINES[b.spine%12],bw=w*SX,bh=Math.min(h*SY,row===0?94:110);
   if(x+bw>IN_X1){row++;x=IN_X0}
   const bh2=Math.min(h*SY,row===0?94:110);
   if(row>=SHELVES.length)return;
   items.push(`<button type="button" class="lb-book${b.id===selBook?' sel':''}" data-id="${b.id}" title="${esc(b.title)}" style="left:${(x/W*100).toFixed(2)}%;top:${((SHELVES[row]-bh2)/H*100).toFixed(2)}%;width:${(bw/W*100).toFixed(2)}%;height:${(bh2/H*100).toFixed(2)}%;background-image:url(assets/ui/book-${String(b.spine%12+1).padStart(2,'0')}.webp)"><span style="font-size:${Math.max(7,Math.min(12,bh2*470/700*.64/Math.max(1,[...b.title].length))).toFixed(1)}px">${esc(b.title)}</span>${b.kind==='pdf'?'<i>PDF</i>':''}</button>`);
   x+=bw+3;
  });
  booksEl.innerHTML=items.join('')+(data.books.length?'':'<p class="lb-empty">书柜还是空的。<br>在右边添加第一本书。</p>');
 }
 function renderPanel(mode){
  const b=data.books.find(b=>b.id===selBook);
  if(mode==='form'||(!b&&mode!=='list')&&mode==='form'){}
  if(mode==='form'){
   const e=b||{title:'',kind:'url',url:''};
   panel.innerHTML=`<h3>${b?'编辑这本书':'添加一本书'}</h3>
    <form class="lb-form"><label>书名<input name="title" maxlength="24" required value="${esc(e.title)}" placeholder="例如：旅行手册"></label>
    <div class="lb-kind" role="radiogroup" aria-label="类型"><label><input type="radio" name="kind" value="url" ${e.kind!=='pdf'?'checked':''}>网址</label><label><input type="radio" name="kind" value="pdf" ${e.kind==='pdf'?'checked':''}>PDF 文件</label></div>
    <label class="k-url">网址<input name="url" inputmode="url" value="${esc(e.url||'')}" placeholder="https://…"></label>
    <label class="k-pdf">PDF 文件<input name="file" type="file" accept="application/pdf,.pdf"><small>${e.kind==='pdf'&&e.fileName?'已导入：'+esc(e.fileName)+'（不选新文件就保留）':'从电脑里选一份 PDF，会保存在这个浏览器里'}</small></label>
    <p class="lb-note">网页版不能直接打开电脑上的文件路径，所以 PDF 需要先导入。</p>
    <div class="lb-btns"><button type="submit" class="pb-main-btn">保存</button><button type="button" data-act="cancel">取消</button>${b?'<button type="button" data-act="delete" class="lb-danger">删除</button>':''}</div></form>`;
   syncKind();panel.querySelector('input[name=title]').focus();return;
  }
  if(b){
   panel.innerHTML=`<h3>${esc(b.title)}</h3><p class="lb-meta">${b.kind==='pdf'?'PDF · '+esc(b.fileName||''):'网址 · '+esc(b.url)}</p>
    <div class="lb-btns col"><button type="button" class="pb-main-btn" data-act="open">打开阅读</button><button type="button" data-act="edit">编辑</button><button type="button" data-act="add">＋ 再添加一本</button></div>`;
  }else{
   panel.innerHTML=`<h3>书柜</h3><p class="lb-meta">点一本书选中它，再点“打开阅读”。<br>每本书可以绑定一个网址，或者导入一份 PDF。</p><div class="lb-btns col"><button type="button" class="pb-main-btn" data-act="add">＋ 添加一本书</button></div><p class="lb-count">共 ${data.books.length} 本</p>`;
  }
 }
 function syncKind(){const f=panel.querySelector('.lb-form');if(!f)return;const pdf=f.kind.value==='pdf';f.querySelector('.k-url').hidden=pdf;f.querySelector('.k-pdf').hidden=!pdf}
 panel.addEventListener('change',e=>{if(e.target.name==='kind')syncKind()});
 panel.addEventListener('submit',async e=>{
  e.preventDefault();const f=e.target,title=f.title.value.trim(),kind=f.kind.value;if(!title)return;
  let b=data.books.find(b=>b.id===selBook);const isNew=!b;
  if(isNew)b={id:data.nextId++,spine:data.books.length%12,title,kind:'url'};
  if(kind==='url'){const u=normUrl(f.url.value);if(!u){f.url.setCustomValidity('请填一个以 http 或 https 开头的网址');f.url.reportValidity();f.url.setCustomValidity('');return}
   if(b.kind==='pdf')delFile('book-'+b.id);b.kind='url';b.url=u;delete b.fileName}
  else{const file=f.file.files[0];
   if(file){try{await putFile('book-'+b.id,file);b.fileName=file.name}catch(err){panel.querySelector('.lb-note').textContent='PDF 没能保存（浏览器存储可能已满或被禁用）。';return}}
   else if(b.kind!=='pdf'){f.file.reportValidity?.();panel.querySelector('.lb-note').textContent='请先选择一份 PDF 文件。';return}
   b.kind='pdf';delete b.url}
  b.title=title;if(isNew)data.books.push(b);selBook=b.id;save();renderBooks();renderPanel();
 });
 panel.addEventListener('click',e=>{
  const a=e.target.closest('[data-act]')?.dataset.act;if(!a)return;
  if(a==='add'){selBook=null;renderBooks();renderPanel('form')}
  else if(a==='edit')renderPanel('form');
  else if(a==='cancel')renderPanel();
  else if(a==='delete'){const b=data.books.find(b=>b.id===selBook);if(!b)return;if(b.kind==='pdf')delFile('book-'+b.id);data.books=data.books.filter(x=>x!==b);selBook=null;save();renderBooks();renderPanel()}
  else if(a==='open')openBook(data.books.find(b=>b.id===selBook));
 });
 booksEl.addEventListener('click',e=>{const el=e.target.closest('.lb-book');if(!el)return;const id=+el.dataset.id;
  if(selBook===id){openBook(data.books.find(b=>b.id===id));return}selBook=id;renderBooks();renderPanel()});
 async function openBook(b){
  if(!b)return;
  if(b.kind==='url'){window.open(b.url,'_blank','noopener');return}
  let blob=null;try{blob=await getFile('book-'+b.id)}catch(e){}
  if(!blob){panel.querySelector('.lb-meta').textContent='找不到这份 PDF（可能被浏览器清理了），请编辑这本书重新导入。';return}
  if(readerUrl)URL.revokeObjectURL(readerUrl);readerUrl=URL.createObjectURL(blob.type?blob:new Blob([blob],{type:'application/pdf'}));
  L('.lb-rtitle').textContent=b.title;frame.src=readerUrl;reader.hidden=false;L('.lb-back').focus();
 }
 function closeReader(){reader.hidden=true;frame.src='about:blank';if(readerUrl){URL.revokeObjectURL(readerUrl);readerUrl=null}}
 L('.lb-back').onclick=closeReader;
 L('.lb-newwin').onclick=()=>{if(readerUrl)window.open(readerUrl,'_blank')};
 const libOpen=lib.open;lib.open=()=>{renderBooks();renderPanel();libOpen()};
 const libClose=lib.close;lib.close=()=>{closeReader();libClose()};
 lib.el.querySelector('.carview-close').onclick=()=>lib.close();

 // =====================================================================
 // 游戏机
 // =====================================================================
 const arc=makeOverlay('arc',`<div class="lib-board arc-board" role="dialog" aria-modal="true" aria-labelledby="ar-title">
  <div class="pb-head"><h2 id="ar-title">游戏机</h2><span class="pb-sub">Game Corner · 远方的我</span><button type="button" class="carview-close" aria-label="关闭">✕</button></div>
  <div class="ar-top"><div class="ar-console"><img src="assets/ui/console.webp" alt="" draggable="false"><div class="ar-slot"></div></div>
   <section class="ar-panel pb-card" aria-live="polite"></section></div>
  <div class="ar-rack"></div>
 </div>`);
 const A=s=>arc.el.querySelector(s);
 const rack=A('.ar-rack'),apanel=A('.ar-panel'),slot=A('.ar-slot');
 let editGame=null;
 function renderRack(){
  rack.innerHTML=data.games.map(g=>`<div class="ar-cart" style="background-image:url(assets/ui/cartridge-${g.color%6+1}.webp)"><button type="button" class="ar-play" data-id="${g.id}" title="插卡开始玩：${esc(g.title)}"><span>${esc(g.title)}</span></button><button type="button" class="ar-edit" data-id="${g.id}" aria-label="编辑 ${esc(g.title)}">✎</button></div>`).join('')+
   `<button type="button" class="ar-add" data-act="add"><b>＋</b><span>新游戏卡</span></button>`;
 }
 function renderArcPanel(mode){
  const g=data.games.find(g=>g.id===editGame);
  if(mode==='form'){
   const e=g||{title:'',url:''};
   apanel.innerHTML=`<h3>${g?'编辑游戏卡':'新的游戏卡'}</h3><form class="lb-form"><label>游戏名<input name="title" maxlength="14" required value="${esc(e.title)}" placeholder="例如：2048"></label>
    <label>网页游戏网址<input name="url" inputmode="url" required value="${esc(e.url)}" placeholder="https://…"></label>
    <div class="lb-btns"><button type="submit" class="pb-main-btn">保存</button><button type="button" data-act="cancel">取消</button>${g?'<button type="button" data-act="delete" class="lb-danger">删除</button>':''}</div></form>`;
   apanel.querySelector('input').focus();return;
  }
  apanel.innerHTML=`<h3>插卡就能玩</h3><p class="lb-meta">点下面的游戏卡，卡带插进游戏机，游戏会在新窗口打开。<br>每张卡可以存一个网页小游戏的网址，鼠标移到卡上点 ✎ 修改。</p><p class="lb-count">共 ${data.games.length} 张游戏卡</p>`;
 }
 apanel.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,title=f.title.value.trim(),u=normUrl(f.url.value);
  if(!u){f.url.setCustomValidity('请填一个以 http 或 https 开头的网址');f.url.reportValidity();f.url.setCustomValidity('');return}
  let g=data.games.find(g=>g.id===editGame);if(!g){g={id:data.nextId++,color:data.games.length%6};data.games.push(g)}
  g.title=title;g.url=u;editGame=null;save();renderRack();renderArcPanel();
 });
 apanel.addEventListener('click',e=>{const a=e.target.closest('[data-act]')?.dataset.act;if(!a)return;
  if(a==='cancel'){editGame=null;renderArcPanel()}
  else if(a==='delete'){data.games=data.games.filter(g=>g.id!==editGame);editGame=null;save();renderRack();renderArcPanel()}});
 rack.addEventListener('click',e=>{
  if(e.target.closest('[data-act=add]')){editGame=null;renderArcPanel('form');return}
  const ed=e.target.closest('.ar-edit');if(ed){editGame=+ed.dataset.id;renderArcPanel('form');return}
  const pl=e.target.closest('.ar-play');if(!pl)return;
  const g=data.games.find(g=>g.id===+pl.dataset.id);if(!g)return;
  window.open(g.url,'_blank','noopener'); // 必须在点击里同步打开，避免被拦截
  insert(pl.closest('.ar-cart'));
 });
 function insert(cart){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const a=cart.getBoundingClientRect(),s=slot.getBoundingClientRect(),board=arc.el.querySelector('.arc-board').getBoundingClientRect(),k=board.width/arc.el.querySelector('.arc-board').offsetWidth;
  const ghost=cart.cloneNode(true);ghost.classList.add('ar-ghost');ghost.querySelectorAll('button').forEach(b=>b.tabIndex=-1);
  Object.assign(ghost.style,{left:(a.left-board.left)/k+'px',top:(a.top-board.top)/k+'px',width:a.width/k+'px',height:a.height/k+'px'});
  arc.el.querySelector('.arc-board').append(ghost);
  const dx=(s.left+s.width/2-(a.left+a.width/2))/k,dy=(s.top+s.height*.15-(a.top+a.height/2))/k;
  ghost.animate([{transform:'translate(0,0)'},{transform:`translate(${dx}px,${dy-40}px) scale(.8)`,offset:.6},{transform:`translate(${dx}px,${dy}px) scale(.8)`,opacity:1,offset:.85},{transform:`translate(${dx}px,${dy+10}px) scale(.8)`,opacity:0}],{duration:900,easing:'ease-in-out'}).onfinish=()=>ghost.remove();
  setTimeout(()=>{slot.classList.remove('click');void slot.offsetWidth;slot.classList.add('click')},760);
 }
 const arcOpen=arc.open;arc.open=()=>{editGame=null;renderRack();renderArcPanel();arcOpen()};

 window.openLibrary=()=>lib.open();window.openArcade=()=>arc.open();
 window.amsLibrary={data:()=>data,openBook};
})();
