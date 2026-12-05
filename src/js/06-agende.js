// agende: libreria, copertina, sfoglio
function flip(d){
  if(view==='cover'){if(d>0)setView('pages');return}
  if(view!=='pages')return;
  if(bk&&bk.diary){diaryFlip(d);return}
  const n=fp+d*per;if(n<0){setView('cover');return}
  const fin=(L.k===L0.k&&Z.z===1)?turnPage(d):null;sel=[];cur=null;fp=n;bk.fp=fp;resetZoom();redraw();updNav();save();renderSide();
  if(fin){fin();return}
  if(animOn()&&base.animate){
    const k=[{transform:`translateX(${d*36}px)`,opacity:.15},{transform:'none',opacity:1}],o={duration:240,easing:'cubic-bezier(.2,.8,.2,1)'};base.animate(k,o);live.animate(k,o)}}
function setView(v){const prevV=view;if(v!=='pages'&&typeof auClose==='function'&&auPlay)auClose();setTimeout(()=>{if(typeof auBtnUpd==='function')auBtnUpd()},0);setTimeout(()=>diaryTabs(),0);setTimeout(()=>{if(dTabsEl)dTabsEl._k=null;diaryTabs();apDraw()},600);if(typeof helpPanelClose==='function'){helpPanelClose();if(v==='pages')helpTipSoon()}setTimeout(figBackBtn,0);if(prevV==='pages'&&v!=='pages'&&bk){const fid=bk.id;setTimeout(()=>figCheckBook(fid),0)}setTimeout(()=>viewEnter(v,prevV),0);view=v;document.body.dataset.view=v;if(v!=='lib')document.querySelectorAll('.rail-b[data-sec]').forEach(b=>b.classList.toggle('on',b.dataset.sec==='a'));document.getElementById('login').hidden=v!=='login';libEl.hidden=v!=='lib';coverEl.hidden=v!=='cover';navEl.hidden=v==='lib'||v==='login';
  sel=[];cur=null;if(v==='lib')renderLib();if(v==='cover')renderCover();
  if(v==='pages'){fp=bk.fp||0;resetZoom();layout();document.getElementById('paperName').textContent=PAPERS[bk.paper||0][1]}overEl.hidden=true;applyInset();redraw();updNav();save();if(v==='pages')renderSide()}
function openBook(b){bk=b;fp=b.fp||0;undoStack=[];redoStack=[];updUndo();setView('cover')}
const CW=500,CH=700;let libTab='a',shB=null,shCur=null,shInkC='#FFFFFF',shDelArm=0,shClrArm=0;
function bookYear(b){const ds=written(b).map(p=>p.date).filter(Boolean).sort();return(ds[0]||b.created||today()).slice(0,4)}
function drawCover(cv,b,w,extra){const h=Math.round(w*CH/CW),d=window.devicePixelRatio||1;cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.style.width=w+'px';cv.style.height=h+'px';
  const c=cv.getContext('2d'),k=d*w/CW;c.setTransform(k,0,0,k,0,0);c.fillStyle=b.color;c.fillRect(0,0,CW,CH);
  c.fillStyle='rgba(0,0,0,.16)';c.fillRect(0,0,26,CH);c.fillStyle='rgba(0,0,0,.24)';c.fillRect(CW-66,0,20,CH);
  for(const s of (b.cover||[]))drawStroke(c,s,0);if(extra)drawStroke(c,extra,0)}
function metaOf(b){const w=written(b);return w.length?w.length+(w.length===1?' pagina':' pagine')+' · '+(b.size||'A5'):'Vuota · '+(b.size||'A5')}
function pressable(el,onTap,onLong){let t=null,sx=0,sy=0,long=false;
  el.addEventListener('pointerdown',e=>{long=false;sx=e.clientX;sy=e.clientY;clearTimeout(t);t=setTimeout(()=>{long=true;t=null;if(navigator.vibrate)try{navigator.vibrate(15)}catch(_){};onLong()},500)});
  el.addEventListener('pointermove',e=>{if(t&&Math.hypot(e.clientX-sx,e.clientY-sy)>10){clearTimeout(t);t=null}});
  const stop=()=>{clearTimeout(t);t=null};el.addEventListener('pointerup',stop);el.addEventListener('pointercancel',stop);el.addEventListener('pointerleave',stop);
  el.addEventListener('click',e=>{if(long){e.preventDefault();long=false;return}onTap()});
  el.addEventListener('contextmenu',e=>{e.preventDefault();if(!long){long=true;clearTimeout(t);onLong()}})}
function tile(b){const el=document.createElement('button');el.className='bk';el.setAttribute('aria-label',b.title+' · tieni premuto per le opzioni');
  const cv=document.createElement('canvas'),t=document.createElement('span'),m=document.createElement('span');t.className='bk-t';m.className='bk-m';
  t.textContent=b.showTitle===false?'':b.title;m.textContent=metaOf(b);el.append(cv,t,m);
  requestAnimationFrame(()=>drawCover(cv,b,el.clientWidth||170));
  pressable(el,()=>{if(b.diary){diaryOpen();return}bk=b;fp=b.fp||0;undoStack=[];redoStack=[];updUndo();setView('pages')},()=>openSheet(b));return el}
function grid(list,withNew){const g=document.createElement('div');g.className='grid';list.forEach(b=>g.append(tile(b)));
  if(withNew){const n=document.createElement('button');n.className='bk new';n.textContent='+ Nuova agenda';n.onclick=()=>{const b=newBook();books.push(b);save();renderLib();openSheet(b,true)};g.append(n)}return g}
function renderCover(){const box=document.getElementById('cvBook');drawCover(document.getElementById('cvCanvas'),bk,box.clientWidth||380);
  document.getElementById('cvT').textContent=bk.showTitle===false?'':bk.title;document.getElementById('cvMeta').textContent=metaOf(bk)}
// proprietà dell'agenda (tocco prolungato)
const sheetEl=document.getElementById('sheet'),shCanvas=document.getElementById('shCanvas');
function shW(){return Math.min(300,document.getElementById('shCoverBox').clientWidth||300)}
function shDraw(){drawCover(shCanvas,shB,shW(),shCur);document.getElementById('shT').textContent=shB.showTitle===false?'':shB.title}
function openSheet(b,isNew){if(!sheetEl.hidden&&shB===b)return;shB=b;if(!b.cover)b.cover=[];sheetEl.hidden=false;shDelArm=0;shClrArm=0;
  document.getElementById('shTitle').value=b.title;document.getElementById('shShowT').checked=b.showTitle!==false;
  document.getElementById('shArch').hidden=document.getElementById('shDel').hidden=!!b.diary;
  document.getElementById('shArch').textContent=b.archived?'Ripristina':'Archivia';document.getElementById('shDel').textContent='Elimina';document.getElementById('shClear').textContent='Cancella disegno';
  const cc=document.getElementById('shColors');const drawCC=()=>{cc.innerHTML=COVERS.map(c=>`<button class="sw${c===b.color?' on':''}" style="background:${c}" data-c="${c}" aria-label="Colore copertina"></button>`).join('');
  cc.querySelectorAll('.sw').forEach(x=>x.onclick=()=>{b.color=x.dataset.c;cc.querySelectorAll('.sw').forEach(y=>y.classList.toggle('on',y===x));shDraw();save()});colorPlus(cc,'sw',COVERS,b.color,c=>{b.color=c;shDraw();save();drawCC()},'Altro colore per la copertina')};drawCC();
  const sz=document.getElementById('shSizes'),c0=b.size||'A5';sz.innerHTML=Object.keys(PSIZES).map(k=>`<button class="sz${k===c0?' on':''}" data-k="${k}">${k}</button>`).join('');
  sz.querySelectorAll('.sz').forEach(x=>x.onclick=()=>{b.size=x.dataset.k;sz.querySelectorAll('.sz').forEach(y=>y.classList.toggle('on',y===x));save()});
  const ink=document.getElementById('shInk'),INKS=['#FFFFFF','#14161D','#F2C078','#C6F36B','#FF8A80'];
  ink.innerHTML=INKS.map(c=>`<button class="sw${c===shInkC?' on':''}" style="background:${c};border-color:#C9CDD8" data-c="${c}" aria-label="Colore inchiostro"></button>`).join('');
  ink.querySelectorAll('.sw').forEach(x=>x.onclick=()=>{shInkC=x.dataset.c;ink.querySelectorAll('.sw').forEach(y=>y.classList.toggle('on',y===x))});
  requestAnimationFrame(shDraw);if(isNew)setTimeout(()=>{const t=document.getElementById('shTitle');t.focus();t.select()},80)}
function closeSheet(){animOut(sheetEl,()=>sheetEl.hidden=true);shB=null;shCur=null;save();if(view==='lib')renderLib();if(view==='cover'){if(!books.includes(bk)){bk=null;setView('lib')}else renderCover()}}
const shPt=e=>{const r=shCanvas.getBoundingClientRect();return[(e.clientX-r.left)/r.width*CW,(e.clientY-r.top)/r.height*CH,e.pointerType==='pen'?(e.pressure||.5):.5]};
shCanvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&st.penOnly)return;e.preventDefault();shCanvas.setPointerCapture(e.pointerId);shCur={t:'pen',color:shInkC,w:5,pts:[shPt(e)],id:uid++,pid:e.pointerId};shDraw()});
shCanvas.addEventListener('pointermove',e=>{if(!shCur||e.pointerId!==shCur.pid)return;for(const ev of (e.getCoalescedEvents?e.getCoalescedEvents():[e]))shCur.pts.push(shPt(ev));shDraw()});
const shEnd=e=>{if(!shCur||e.pointerId!==shCur.pid)return;delete shCur.pid;shB.cover.push(shCur);shCur=null;shDraw();save()};
shCanvas.addEventListener('pointerup',shEnd);shCanvas.addEventListener('pointercancel',shEnd);
document.getElementById('shUndo').onclick=()=>{shB.cover.pop();shDraw();save()};
document.getElementById('shClear').onclick=e=>{if(Date.now()-shClrArm<2500){shB.cover=[];shDraw();save();e.currentTarget.textContent='Cancella disegno';shClrArm=0}else{shClrArm=Date.now();e.currentTarget.textContent='Tocca ancora'}};
document.getElementById('shTitle').addEventListener('input',e=>{shB.title=e.target.value.trim()||'Senza titolo';shDraw();save()});
document.getElementById('shShowT').onchange=e=>{shB.showTitle=e.target.checked;shDraw();save()};
document.getElementById('shDone').onclick=closeSheet;
sheetEl.addEventListener('click',e=>{if(e.target===sheetEl)closeSheet()});
document.getElementById('shDup').onclick=()=>{const c=JSON.parse(JSON.stringify(shB));c.id='b'+Date.now().toString(36);c.title=shB.title+' (copia)';c.archived=false;c.created=today();
  books.splice(books.indexOf(shB)+1,0,c);for(const p of c.pages)for(const s of p.strokes)s.id=uid++;save();libTab='a';closeSheet();openSheet(c)};
document.getElementById('shArch').onclick=()=>{shB.archived=!shB.archived;shB.archivedAt=shB.archived?today():null;const a=shB.archived;libTab=a?'r':'a';if(view!=='lib'&&a){bk=null;closeSheet();setView('lib')}else closeSheet()};
document.getElementById('shDel').onclick=e=>{if(Date.now()-shDelArm<2500){const b=shB;toTrash('book',b,b.title);books.splice(books.indexOf(b),1);if(!books.length)books.push(newBook());save();
    if(bk===b){bk=null;closeSheet();setView('lib')}else closeSheet()}
  else{shDelArm=Date.now();e.currentTarget.textContent='Tocca ancora per eliminare';const el=e.currentTarget;setTimeout(()=>{if(el.isConnected)el.textContent='Elimina'},2500)}};
