// cestino: ciò che elimini resta qui 30 giorni
const TRASH_DAYS=30;
function toTrash(kind,data,title,ctx){const t={tid:'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),kind,title:title||'',at:Date.now(),data,ctx:ctx||{}};trash.unshift(t);toast((kind==='book'?'Agenda':kind==='goal'?'Obiettivo':kind==='project'?'Progetto':kind==='folder'?'Cartella':'Elemento')+' spostato nel cestino',()=>{restoreTrash(t);renderLib()});return t}
function purgeTrash(){const lim=Date.now()-TRASH_DAYS*864e5,n=trash.length;trash=trash.filter(t=>t.at>=lim);return n!==trash.length}
function asgFind(fn){const r=[];for(const b of books)b.pages.forEach((p,i)=>{if(p.asg)for(const a of p.asg)if(fn(a))r.push({b:b.id,pg:i,a})});return r}
function reAsg(list){for(const x of list){const b=books.find(y=>y.id===x.b);if(!b||!b.pages[x.pg])continue;const p=b.pages[x.pg];p.asg=p.asg||[];const s=JSON.stringify(x.a);if(!p.asg.some(a=>JSON.stringify(a)===s))p.asg.push(x.a)}}
const trTitle=it=>(String(it.text||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,90))||(it.type==='nota'?'Nota senza testo':'Attività senza nome');
function trashWhere(t){if(t.kind==='item'){const pr=projects.find(p=>p.id===t.ctx.pid);return pr?'da '+pr.name:'progetto non più presente'}
  if(t.kind==='project'){const f=folders.find(x=>x.id===t.data.folder);return f?'da '+f.name:''}if(t.kind==='folder')return'';return t.data&&t.data.pages?written(t.data).length+' pagine scritte':''}
function canRestore(t){return t.kind!=='item'||!!projects.find(p=>p.id===t.ctx.pid)}
function restoreTrash(t){if(!trash.includes(t)||!canRestore(t))return false;
  if(t.kind==='book')books.push(t.data);
  else if(t.kind==='project'){if(t.data.folder&&!folders.find(f=>f.id===t.data.folder))t.data.folder=null;projects.push(t.data);reAsg(t.ctx.asg||[])}
  else if(t.kind==='item'){const pr=projects.find(p=>p.id===t.ctx.pid);pr.items.unshift(t.data);for(const x of pr.items)if((t.ctx.kids||[]).includes(x.id))x.parent=t.data.id;reAsg(t.ctx.asg||[])}
  else if(t.kind==='goal')goals.push(t.data);
  else if(t.kind==='contact')contacts.push(t.data);
  else if(t.kind==='voice')voice.unshift(t.data);
  else if(t.kind==='folder'){const f=t.data;if(f.parent&&!folders.find(x=>x.id===f.parent))f.parent=null;folders.push(f);for(const s of folders)if((t.ctx.subs||[]).includes(s.id))s.parent=f.id;for(const p of projects)if((t.ctx.projs||[]).includes(p.id))p.folder=f.id}
  trash=trash.filter(x=>x!==t);save();return true}
function toast(msg,undo,ulab){let T=document.getElementById('toast');if(!T){T=el('div','toast');T.id='toast';T.setAttribute('role','status');document.body.append(T)}
  T.innerHTML='';T.append(el('span',null,msg));if(undo){const b=el('button',null,ulab||'Annulla');b.onclick=()=>{T.classList.remove('on');undo()};T.append(b)}
  T.classList.add('on');clearTimeout(T._t);T._t=setTimeout(()=>T.classList.remove('on'),6000)}
const KIND_L={voice:'Nota vocale',contact:'Contatto',goal:'Obiettivo',book:'Agenda',project:'Progetto',folder:'Cartella',item:'Nota o attività'};
function renderTrash(body){const top=el('div','dash-top');top.append(el('span','lbl','Gli elementi restano qui '+TRASH_DAYS+' giorni, poi vengono eliminati.'),el('span','grow'));
  if(trash.length){let arm=0;const e=el('button','b sm','Svuota cestino');e.style.color='#C62828';e.onclick=()=>{if(Date.now()-arm<2500){trash=[];save();renderLib()}else{arm=Date.now();e.textContent='Tocca ancora: elimina tutto'}};top.append(e)}
  body.append(top);
  if(!trash.length)body.append(el('p','empty','Il cestino è vuoto.'));
  else{const L=el('div','trl');for(const t of trash){const r=el('div','tr-row'),k=el('span','tr-k',t.kind==='item'?(t.data.type==='nota'?'Nota':'Attività'):KIND_L[t.kind]);
    const n=el('div','tr-n');n.append(el('b',null,t.title||'(senza nome)'),el('span','lbl',[new Date(t.at).toLocaleDateString('it-IT',{day:'numeric',month:'short'}),trashWhere(t)].filter(Boolean).join(' · ')));
    const rb=el('button','b sm','Ripristina');rb.disabled=!canRestore(t);if(rb.disabled)rb.title='Il progetto di origine non c’è più: ripristina prima il progetto';rb.onclick=()=>{restoreTrash(t);renderLib()};
    let arm=0;const db=el('button','b sm','Elimina');db.style.color='#C62828';db.onclick=()=>{if(Date.now()-arm<2500){trash=trash.filter(x=>x!==t);save();renderLib()}else{arm=Date.now();db.textContent='Tocca ancora'}};
    r.append(k,n,rb,db);L.append(r)}body.append(L)}
  const cs=el('div','cp-box');cs.append(el('h3','year','Copie di sicurezza su Drive'),el('p','lbl','Ogni giorno Orbita salva una copia completa nella cartella Orbita › Copie del tuo Drive (ultime 14).'));
  const lb=el('button','b sm','Mostra le copie');lb.onclick=()=>listCopies(cs,lb);const fl=el('button','b sm pri','Cerca dati scomparsi');fl.title='Cerca nelle copie di Drive progetti, obiettivi, contatti, appuntamenti, note e attività che non ci sono più';fl.onclick=()=>findLostProjects(cs,fl);cs.append(fl,lb);body.append(cs)}
async function listCopies(box,btn){if(!tok||!SY.cpId){btn.textContent='Collegati a Google per vedere le copie';return}btn.textContent='Carico…';
  try{const j=await (await gfetch(API+'/files?'+qs({q:"'"+SY.cpId+"' in parents and trashed=false",fields:'files(id,name,modifiedTime)',orderBy:'modifiedTime desc',pageSize:60}))).json();btn.remove();
    const L=el('div','trl');for(const f of j.files||[]){const r=el('div','tr-row');const n=el('div','tr-n');n.append(el('b',null,f.name.replace(/\.json$/,'')),el('span','lbl',new Date(f.modifiedTime).toLocaleString('it-IT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})));
      let arm=0;const rb=el('button','b sm','Ripristina tutto da qui');rb.onclick=async()=>{if(Date.now()-arm>=3000){arm=Date.now();rb.textContent='Tocca ancora: sostituisce i dati attuali';return}rb.textContent='Ripristino…';
        try{const o=await (await gfetch(API+'/files/'+f.id+'?alt=media')).json();if(!o||!Array.isArray(o.books))throw new Error('formato');
          await createJson('Orbita prima del ripristino ('+stamp()+').json',{app:'Orbita',v:2,books,projects,folders,goals,contacts,invoices,biz,voice,trash},SY.cpId);
          applyAll(o);SY.dirty=true;SY.updatedAt=Date.now();saveSY();save();toast('Dati ripristinati dalla copia');syncNow()}catch(e){rb.textContent='Questa copia non si può ripristinare'}};
      r.append(el('span','tr-k','Copia'),n,rb);L.append(r)}if(!(j.files||[]).length)L.append(el('p','empty','Nessuna copia ancora.'));box.append(L)}
  catch(e){btn.textContent='Errore nel caricare le copie · riprova'}}
// recupero mirato: cerca nelle copie su Drive progetti, obiettivi, contatti, appuntamenti e attività/note che non ci sono più, e li rimette uno per uno
const LOSTK=[['projects','Progetto',x=>x.name,x=>x.items.length+' elementi'],['goals','Obiettivo',x=>x.title||x.name,()=>''],['contacts','Contatto',x=>x.name,x=>x.company||''],['appts','Appuntamento',x=>x.title,x=>x.date?fmtDate(x.date,{day:'numeric',month:'short'}):'']];
const arrOf=k=>({projects,goals,contacts,appts})[k];
async function findLostProjects(box,btn){if(!tok||!SY.cpId){btn.textContent='Collegati a Google per cercare nelle copie';return}btn.textContent='Cerco nelle copie…';btn.disabled=true;
  try{const j=await (await gfetch(API+'/files?'+qs({q:"'"+SY.cpId+"' in parents and trashed=false",fields:'files(id,name,modifiedTime)',orderBy:'modifiedTime desc',pageSize:80}))).json();
    const inTr=new Set(trash.map(t=>t.data&&t.data.id)),found=new Map();
    for(const f of j.files||[]){let o;try{o=await (await gfetch(API+'/files/'+f.id+'?alt=media')).json()}catch(_){continue}const ix=o&&(o.index||o);if(!ix)continue;
      for(const[k]of LOSTK){const have=new Set(arrOf(k).map(x=>x.id));for(const x of ix[k]||[])if(x&&x.id&&!x.del&&!have.has(x.id)&&!found.has(x.id))found.set(x.id,{k,x,f,o})}
      for(const p of ix.projects||[]){const lp=projects.find(q=>q.id===p.id);if(!lp)continue;const have=new Set(lp.items.map(i=>i.id));for(const it of p.items||[])if(it&&it.id&&!have.has(it.id)&&!inTr.has(it.id)&&!found.has(it.id))found.set(it.id,{k:'item',x:it,pr:lp,f,o})}}
    btn.remove();const L=el('div','trl');if(!found.size)L.append(el('p','lbl','Nelle copie non ci sono elementi mancanti.'));
    const all=[...found.values()].sort((a,b)=>(a.k==='projects'?0:a.k==='goals'?1:a.k==='item'?2:3)-(b.k==='projects'?0:b.k==='goals'?1:b.k==='item'?2:3));
    if(all.length>1){const ab=el('button','b sm pri','Recupera tutto ('+all.length+')');ab.onclick=()=>{for(const e of all)lostRestore(e);save();ab.disabled=true;ab.textContent='Recuperato';L.querySelectorAll('.lost-r').forEach(b=>{b.disabled=true;b.textContent='Recuperato'});toast(all.length+' elementi recuperati')};L.append(ab)}
    for(const e of all){const r=el('div','tr-row'),n=el('div','tr-n'),D=LOSTK.find(z=>z[0]===e.k);const kind=e.k==='item'?(e.x.type==='nota'?'Nota':'Attività')+' in '+e.pr.name:D[1],nm=e.k==='item'?itemTitle(e.x):D[2](e.x),ex=e.k==='item'?'':D[3](e.x);
      n.append(el('b',null,kind+': '+(nm||'senza nome')),el('span','lbl',(ex?ex+' · ':'')+'dalla copia “'+e.f.name.replace(/\.json$/,'')+'” del '+new Date(e.f.modifiedTime).toLocaleString('it-IT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+(inTr.has(e.x.id)?' · era nel cestino':'')));
      const rb=el('button','b sm lost-r','Recupera');rb.onclick=()=>{lostRestore(e);save();rb.disabled=true;rb.textContent='Recuperato';toast('Recuperato: '+(nm||kind))};r.append(n,rb);L.append(r)}box.append(L)}
  catch(e){btn.disabled=false;btn.textContent='Ricerca non riuscita: riprova'}}
function lostRestore(e){const x=e.x;trash=trash.filter(t=>!(t.data&&t.data.id===x.id));if(e.k==='item'){if(!e.pr.items.some(i=>i.id===x.id))e.pr.items.push(x);return}
  const A=arrOf(e.k);if(A.some(y=>y.id===x.id))return;A.push(x);const ix=e.o.index||e.o;
  if(e.k==='projects'){if(x.client&&!contacts.some(c=>c.id===x.client)){const c=(ix.contacts||[]).find(c=>c.id===x.client);if(c)contacts.push(c)}if(x.folder&&!folders.some(f=>f.id===x.folder)){const f=(ix.folders||[]).find(f=>f.id===x.folder);if(f)folders.push(f);else x.folder=null}}}
// unione sicura dell'indice in caso di conflitto: si tiene la versione locale e si aggiunge tutto ciò che esiste solo dall'altra parte
function unionIndex(r){if(!r)return;const tid=new Set(trash.map(t=>t.data&&t.data.id).filter(Boolean));
  const U=(loc,rem)=>{loc=loc||[];const ids=new Set(loc.map(x=>x&&x.id));for(const x of rem||[])if(x&&x.id&&!ids.has(x.id)&&!tid.has(x.id))loc.push(x);return loc};
  for(const p of r.projects||[]){const l=projects.find(x=>x.id===p.id);if(l)l.items=U(l.items,p.items)}
  projects=U(projects,r.projects);folders=U(folders,r.folders);goals=U(goals,r.goals);contacts=U(contacts,r.contacts);invoices=U(invoices,r.invoices);voice=U(voice,r.voice);appts=U(appts,r.appts)}
