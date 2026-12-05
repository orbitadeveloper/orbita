// file assegnati ai progetti e alle attività: collega (scorciatoia), sposta o copia nella cartella del progetto
const SHORT='application/vnd.google-apps.shortcut';
const fileMode=()=>lsGet('orbita-file-modo','link');
const FMODES={link:'Collega (scorciatoia)',move:'Sposta',copy:'Copia',ask:'Chiedi ogni volta'};
var fileProj=lsGet('orbita-file-prog',{});
// a quali progetti è legato un file (anche tramite la sua scorciatoia)
const fTarget=f=>(f.mimeType===SHORT&&f.shortcutDetails&&f.shortcutDetails.targetId)||f.id;
function fileProjs(f){const ids=new Set([fileProj[f.id],fileProj[fTarget(f)]].filter(Boolean));for(const pr of projects)if(pr.dfid&&(f.parents||[]).includes(pr.dfid))ids.add(pr.id);return projects.filter(p=>ids.has(p.id))}
function assignMenu(a,files){const linked=[...new Set(files.flatMap(fileProjs))];showMenu(a,m=>{
  if(linked.length){m.append(el('span','lbl mlab','Già assegnato a'));for(const pr of linked)m.append(mItem('Togli da '+pr.name,()=>{hideMenu();unassignFiles(files,pr)},{dot:pr.color,color:'var(--red,#ff6b6b)'}));m.append(el('div','msep'))}
  m.append(el('span','lbl mlab','Assegna '+(files.length>1?files.length+' file':'“'+files[0].name.slice(0,30)+'”')+' a'));
  for(const pr of inProjects())m.append(mItem(pr.name,()=>{const T=pr.items.filter(i=>i.type==='attivita'&&isOpen(pr,i));if(!T.length){hideMenu();assignFiles(files,pr,null,a);return}
    showMenu(a,mm=>{mm.append(el('span','lbl mlab',pr.name),mItem('Al progetto',()=>{hideMenu();assignFiles(files,pr,null,a)}),el('span','lbl mlab','Oppure come allegato di un’attività'));for(const it of T.slice(0,25))mm.append(mItem(itemTitle(it),()=>{hideMenu();assignFiles(files,pr,it,a)}))})},{dot:pr.color}))})}
function assignFiles(files,pr,it,anchor,mode){mode=mode||fileMode();if(mode==='ask'){showMenu(anchor||document.querySelector('.ex-acts')||document.body,m=>{m.append(el('span','lbl mlab','Come?'));for(const k of['link','move','copy'])m.append(mItem(FMODES[k],()=>{hideMenu();assignFiles(files,pr,it,anchor,k)}))});return}
  (async()=>{let ok=0;try{const pf=await projFolder(pr);for(const f of files){try{let id=f.id;
      if(mode==='move'){await gfetch(API+'/files/'+f.id+'?'+qs({addParents:pf,removeParents:(f.parents||[]).join(','),fields:'id'}),{method:'PATCH',headers:{'Content-Type':'application/json'},body:'{}'})}
      else if(mode==='copy'){const r=await (await gfetch(API+'/files/'+f.id+'/copy?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({parents:[pf]})})).json();id=r.id}
      else if(!(f.parents||[]).includes(pf)){await gfetch(API+'/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:f.name,mimeType:SHORT,shortcutDetails:{targetId:f.id},parents:[pf]})})}
      fileProj[f.id]=pr.id;if(it){it.files=it.files||[];if(!it.files.some(x=>x.id===f.id))it.files.push({id:f.id,name:f.name,mime:f.mimeType,link:f.webViewLink||('https://drive.google.com/open?id='+f.id)})}ok++}catch(_){}}}catch(_){}
    lsSet('orbita-file-prog',fileProj);EXC.delete(pr.dfid);save();toast(ok?(ok+(ok===1?' file assegnato a ':' file assegnati a ')+pr.name+(it?' · '+itemTitle(it).slice(0,30):'')):'Assegnazione non riuscita');if(mode==='move')exLoad();else if(view==='lib')renderLib()})()}
// togli dal progetto: elimina la scorciatoia e gli allegati; un file spostato o copiato resta dov'è
function unassignFiles(files,pr){(async()=>{let ok=0,kept=0;let sc=[];
  try{if(pr.dfid)sc=await exList("'"+pr.dfid+"' in parents and trashed=false and mimeType='"+SHORT+"'")}catch(_){}
  for(const f of files){const t=fTarget(f);try{
      if(f.mimeType===SHORT&&(f.parents||[]).includes(pr.dfid))await trashFile(f.id);
      else{for(const x of sc)if(x.shortcutDetails&&x.shortcutDetails.targetId===t)await trashFile(x.id);if((f.parents||[]).includes(pr.dfid))kept++}
      for(const k of[f.id,t])if(fileProj[k]===pr.id)delete fileProj[k];
      for(const it of pr.items)if(it.files)it.files=it.files.filter(x=>x.id!==t&&x.id!==f.id);ok++}catch(_){}}
  lsSet('orbita-file-prog',fileProj);if(pr.dfid)EXC.delete(pr.dfid);save();
  toast(ok?(ok===1?'File tolto da ':ok+' file tolti da ')+pr.name+(kept?' · il file resta nella cartella del progetto: spostalo dall’Explorer':''):'Operazione non riuscita');
  if(EXS&&EXS.loc)exLoad();else if(view==='lib')renderLib()})()}
// sezione File nella pagina del progetto
function projFilesBox(body,pr){const box=el('div','pf-box');box.dataset.pr=pr.id;const h=el('div','proj-h2');h.append(el('h3','year','File'));const op=el('button','b sm','Apri in Explorer');op.onclick=()=>exOpenProject(pr);h.append(op);box.append(h);const g=el('div','pf-g');box.append(g);body.append(box);
  if(!tok){g.append(el('p','lbl','Collegati a Google per vedere i file del progetto.'));return}const show=L=>{g.innerHTML='';if(!L.length){g.append(el('p','lbl','Nessun file. Dall’Explorer usa “Assegna a progetto”, oppure trascina qui i file da un’altra app.'));return}
    for(const f of L.slice(0,12)){const b=el('button','pf-it');b.append(ficon(f,40),el('span',null,f.name));b.title=f.name;b.onclick=()=>exOpen(f);g.append(b)}if(L.length>12){const m=el('button','pf-it pf-more','+'+(L.length-12));m.onclick=()=>exOpenProject(pr);g.append(m)}};
  const c=pr.dfid&&EXC.get(pr.dfid);if(c)show(c);else g.append(el('p','lbl','Carico i file…'));(async()=>{try{const id=await projFolder(pr),L=await exList("'"+id+"' in parents and trashed=false");EXC.set(id,L);if(box.isConnected)show(L)}catch(_){if(!c)g.innerHTML='<p class="lbl">Non riesco a leggere i file.</p>'}})()}
// allegati nella scheda attività
function taskFilesBox(main,pr,it){const box=el('div','tf-box'),h=el('div','g-lh');h.append(el('h3','year first','Allegati'),el('span','grow'));const add=el('button','b sm','+ Allega file');h.append(add);box.append(h);const L=el('div','tf-l');box.append(L);main.append(box);
  const draw=()=>{L.innerHTML='';for(const f of it.files||[]){const r=el('div','tf-r');r.append(ficon({name:f.name,mimeType:f.mime},22));const a=el('a',null,f.name);a.href=f.link;a.target='_blank';a.rel='noopener';const x=el('button','clr','×');x.setAttribute('aria-label','Togli allegato');x.onclick=()=>{it.files=it.files.filter(z=>z!==f);save();draw()};r.append(a,x);L.append(r)}if(!(it.files||[]).length)L.append(el('p','lbl','Nessun allegato. Puoi anche trascinare qui i file da un’altra app.'))};draw();box._draw=draw;
  add.onclick=async e=>{const a0=e.currentTarget;if(!tok){toast('Collegati a Google per allegare file');return}showMenu(a0,m=>m.append(el('span','lbl mlab','Carico i file del progetto…')));try{const id=await projFolder(pr),F=(EXC.get(id)||await exList("'"+id+"' in parents and trashed=false")).filter(f=>f.mimeType!==FOLDER);EXC.set(id,F);
    showMenu(a0,m=>{m.append(el('span','lbl mlab','File nella cartella del progetto'));if(!F.length)m.append(el('span','lbl mlab','Nessun file: aggiungili dall’Explorer.'));for(const f of F.slice(0,40))m.append(mItem(f.name,()=>{it.files=it.files||[];if(!it.files.some(x=>x.id===f.id))it.files.push({id:(f.shortcutDetails&&f.shortcutDetails.targetId)||f.id,name:f.name,mime:(f.shortcutDetails&&f.shortcutDetails.targetMimeType)||f.mimeType,link:f.webViewLink});hideMenu();save();draw()}));
      m.append(el('div','msep'),mItem('Sfoglia tutto Drive…',()=>{hideMenu();closeTask();exGo({root:'root'});toast('Seleziona i file e usa “Assegna a progetto”')}))})}catch(_){showMenu(a0,m=>m.append(el('span','lbl mlab','Non riesco a leggere Drive.')))}}}
