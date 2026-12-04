// vista progetti
function drawClip(cv,clip,mw,mh){const k=Math.min(mw/clip.w,mh/clip.h,1.1),w=Math.max(40,Math.round(clip.w*k)),h=Math.max(30,Math.round(clip.h*k)),d=window.devicePixelRatio||1;
  cv.width=w*d;cv.height=h*d;cv.style.width=w+'px';cv.style.height=h+'px';const c=cv.getContext('2d');c.setTransform(d*k,0,0,d*k,0,0);for(const s of clip.strokes)drawStroke(c,s,0)}
var flash=null;
function openItem(it){if(!it.book)return;const b=books.find(x=>x.id===it.book);if(!b){statEl.textContent='Agenda non trovata';return}bk=b;b.fp=it.pg;undoStack=[];redoStack=[];updUndo();setView('pages');
  const P=b.pages[it.pg],a=P&&(P.asg||[]).find(x=>x.item===it.id),ss=a?P.strokes.filter(s=>a.ids.includes(s.id)):[];
  if(ss.length){flash={pg:it.pg,b:sbox(ss.flatMap(s=>s.pts)),until:Date.now()+2600};const tick=()=>{drawLive();if(flash&&Date.now()<flash.until)requestAnimationFrame(tick);else{flash=null;drawLive()}};requestAnimationFrame(tick)}}
function renderProjects(body){const top=document.createElement('div');top.className='pnew';
  const inp=document.createElement('input');inp.placeholder='Nome del nuovo progetto';inp.maxLength=50;const add=document.createElement('button');add.className='b pri';add.textContent='+ Crea progetto';
  add.onclick=()=>{const n=inp.value.trim();if(!n){inp.focus();return}projects.push(newProject(n));save();renderLib()};inp.onkeydown=e=>{if(e.key==='Enter')add.click()};top.append(inp,add);body.append(top);
  if(!projects.length){const p=document.createElement('p');p.className='empty';p.textContent='Nessun progetto ancora. Creane uno qui sopra, oppure dal blocco: strumento Smista, tocca un blocco e scegli il progetto.';body.append(p);return}
  for(const pr of projects){const sec=document.createElement('section');sec.className='proj';const h=document.createElement('div');h.className='proj-h';
    const d=document.createElement('span');d.className='pdot';d.style.background=pr.color;const t=document.createElement('h3');t.textContent=pr.name;
    const na=pr.items.filter(i=>i.type==='attivita'),nn=pr.items.length-na.length,m=document.createElement('span');m.className='lbl';
    m.textContent=na.filter(i=>!i.done).length+' attività aperte · '+nn+(nn===1?' nota':' note');h.append(d,t,m);sec.append(h);
    if(!pr.items.length){const e=document.createElement('p');e.className='empty';e.textContent='Vuoto. Assegna dei blocchi dal blocco note.';sec.append(e)}
    const g=document.createElement('div');g.className='items';
    for(const it of pr.items){const c=document.createElement('div');c.className='it'+(it.done?' done':'');const cv=document.createElement('canvas');drawClip(cv,it.clip,260,150);
      const f=document.createElement('div');f.className='it-f';
      if(it.type==='attivita'){const ck=document.createElement('input');ck.type='checkbox';ck.checked=!!it.done;ck.setAttribute('aria-label','Fatta');ck.onchange=()=>{it.done=ck.checked;save();renderLib()};f.append(ck)}
      const ty=document.createElement('span');ty.className='tag';ty.textContent=it.type==='attivita'?'Attività':'Nota';const dt=document.createElement('span');dt.className='lbl';dt.textContent=fmtDate(it.date,{day:'numeric',month:'short'});
      const op=document.createElement('button');op.className='b';op.textContent='Apri pagina';op.onclick=()=>openItem(it);f.append(ty,dt,op);c.append(cv,f);g.append(c)}
    sec.append(g);body.append(sec)}}

