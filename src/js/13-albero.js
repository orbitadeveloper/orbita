// albero nel riepilogo
function renderProjTree(box){const head=el('div','ptree-h');head.append(el('h3','year','Progetti'),el('span','grow'));
  const bF=el('button','b sm','+ Cartella');bF.onclick=()=>{const n=newFolder('Nuova cartella',null);renderLib();setTimeout(()=>{const x=document.querySelector('[data-fname="'+n.id+'"]');if(x)inlineName(x,n.name,v=>{n.name=v;save()})},40)};
  const bP=el('button','b sm','+ Progetto');bP.onclick=()=>{const pr=newProject('Nuovo progetto');projects.push(pr);save();goSec('p:'+pr.id);setTimeout(()=>projMenuRename(pr),60)};
  head.append(bF,bP);box.append(head);
  const T=el('div','ptree');
  const root=el('div','ptree-root','Senza cartella · trascina qui per togliere dalla cartella');root.dataset.drop='';
  const walk=(pid,d)=>{for(const f of subFolders(pid)){const r=el('div','frow');r.dataset.drop=f.id;r.style.paddingLeft=(6+d*20)+'px';
      const ch=el('button','chev',f.open?'▾':'▸');ch.setAttribute('aria-label',f.open?'Chiudi cartella':'Apri cartella');ch.onclick=()=>{f.open=!f.open;save();renderLib()};
      const nm=el('span','fname',f.name);nm.dataset.fname=f.id;onDouble(nm,()=>inlineName(nm,f.name,v=>{f.name=v;save()}));
      const mb=el('button','b more2','⋯');mb.setAttribute('aria-label','Opzioni cartella');mb.onclick=e=>folderMenu(e.currentTarget,f,nm);
      r.append(ch,fi(),nm,el('span','lbl',String(countIn(f.id))),el('span','grow'),mb);T.append(r);if(f.open){walk(f.id,d+1);prRows(f.id,d+1)}}};
  const prRows=(fid,d)=>{for(const pr of folderProjects(fid)){const r=el('div','prow2');r.style.paddingLeft=(10+d*20)+'px';
      const h=el('span','dh','⠿');h.setAttribute('aria-label','Trascina in un’altra cartella');h.onpointerdown=e=>startDrag(e,pr,pr.name);
      const dt=el('span','pdot');dt.style.background=pr.color;const nb=el('button','pname2',pr.name);nb.onclick=()=>goSec('p:'+pr.id);
      const na=openCount(pr),nn=pr.items.filter(i=>i.type==='nota').length;
      const mb=el('button','b more2','⋯');mb.setAttribute('aria-label','Opzioni progetto');mb.onclick=e=>projRowMenu(e.currentTarget,pr);
      r.append(h,dt,nb,el('span','lbl',na+' aperte · '+nn+(nn===1?' nota':' note')),el('span','grow'),mb);T.append(r)}};
  walk(null,0);prRows(null,0);T.append(root);box.append(T);
  if(!projects.length&&!folders.length)box.append(el('p','empty','Crea una cartella, per esempio "Clienti", poi i progetti al suo interno.'))}
// albero nel menu laterale
function panelTree(P){const walk=(pid,d)=>{for(const f of subFolders(pid)){const b=el('button','pi pf');b.style.paddingLeft=(10+d*14)+'px';const c=el('span','pchev',f.open?'▾':'▸');
      b.append(c,fi(),el('span','pt',f.name));b.onclick=()=>{f.open=!f.open;save();renderPanel()};b.dataset.drop=f.id;P.append(b);if(f.open)walk(f.id,d+1),prs(f.id,d+1)}};
  const prs=(fid,d)=>{for(const pr of folderProjects(fid)){const b=pItem(pr.name,openCount(pr)||null,libTab==='p:'+pr.id,()=>goSec('p:'+pr.id),pr.color);b.style.paddingLeft=(14+d*14)+'px';P.append(b)}};
  walk(null,0);prs(null,0)}
// percorso del progetto aperto
function crumbs(pr){const c=el('nav','crumbs');c.setAttribute('aria-label','Percorso');const a=el('button','crumb','Progetti');a.onclick=()=>goSec('p');c.append(a);
  for(const f of folderPath(prFolder(pr))){c.append(el('span','csep','›'));const b=el('button','crumb',f.name);b.onclick=()=>{f.open=true;save();goSec('p')};c.append(b)}
  c.append(el('span','csep','›'),el('span','crumb cur',pr.name));return c}
// animazione: l'attività scivola nel nuovo stato
function flipTo(pr,it,fn){const q=()=>[...document.querySelectorAll('.tt-row[data-row="'+it.id+'"] > .tt-c')];
  const before=q().map(c=>c.getBoundingClientRect().top);fn();save();hideMenu();renderLib();
  const cells=q();if(!cells.length||!before.length||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const dy=before[0]-cells[0].getBoundingClientRect().top;
  for(const c of cells){c.animate([{transform:'translateY('+dy+'px)',background:'#EEEBFF'},{transform:'translateY(0)',background:'#EEEBFF',offset:.75},{transform:'translateY(0)',background:'transparent'}],{duration:650,easing:'cubic-bezier(.2,.8,.2,1)'})}}

// trascinamento generico e liste di controllo
