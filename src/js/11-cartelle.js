// cartelle dei progetti, percorso, trascinamento, animazione cambio stato
const FICON='<svg viewBox="0 0 24 24"><path d="M3 6h7l2 2h9v11H3z"/></svg>';
function newFolder(name,parent){const f={id:'f'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name,parent:parent||null,open:true};folders.push(f);save();return f}
const fById=id=>folders.find(f=>f.id===id)||null;
function prFolder(pr){return pr.folder&&fById(pr.folder)?pr.folder:null}
function subFolders(pid){return folders.filter(f=>(f.parent&&fById(f.parent)?f.parent:null)===pid).sort((a,b)=>a.name.localeCompare(b.name))}
function folderProjects(fid){return projects.filter(p=>prFolder(p)===fid)}
function folderPath(fid){const out=[];let f=fById(fid),g=0;while(f&&g++<50){out.unshift(f);f=fById(f.parent)}return out}
function isDesc(fid,anc){let f=fById(fid),g=0;while(f&&g++<50){if(f.id===anc)return true;f=fById(f.parent)}return false}
function countIn(fid){return folderProjects(fid).length+subFolders(fid).reduce((t,f)=>t+countIn(f.id),0)}
function delFolder(f){toTrash('folder',f,f.name,{subs:folders.filter(s=>s.parent===f.id).map(s=>s.id),projs:projects.filter(p=>p.folder===f.id).map(p=>p.id)});for(const s of folders)if(s.parent===f.id)s.parent=f.parent;for(const p of projects)if(p.folder===f.id)p.folder=f.parent;folders.splice(folders.indexOf(f),1);save()}
function folderOptions(m,cur,onPick,excl){m.append(mItem('Nessuna cartella',()=>onPick(null),{on:!cur}));
  const walk=(pid,d)=>{for(const f of subFolders(pid)){if(excl&&(f.id===excl||isDesc(f.id,excl)))continue;const b=mItem(f.name,()=>onPick(f.id),{on:cur===f.id,node:fi()});b.style.paddingLeft=(10+d*16)+'px';m.append(b);walk(f.id,d+1)}};walk(null,0)}
function fi(){const s=el('span','fic');s.innerHTML=FICON;return s}
function inlineName(node,val,ok){const i=el('input','iname');i.value=val;i.maxLength=50;node.replaceWith(i);i.focus();i.select();
  let done=false;const fin=c=>{if(done)return;done=true;if(c&&i.value.trim())ok(i.value.trim());renderLib()};i.onblur=()=>fin(true);i.onkeydown=e=>{if(e.key==='Enter')fin(true);if(e.key==='Escape')fin(false)};i.onclick=e=>e.stopPropagation()}
function folderMenu(a,f,nameNode){let arm=0;showMenu(a,m=>{
  m.append(mItem('Nuovo progetto qui',()=>{hideMenu();const pr=newProject('Nuovo progetto');pr.folder=f.id;f.open=true;projects.push(pr);save();goSec('p:'+pr.id);setTimeout(()=>{const b=document.getElementById('hMore');if(b)projMenuRename(pr)},60)}),
    mItem('Nuova sottocartella',()=>{hideMenu();f.open=true;const n=newFolder('Nuova cartella',f.id);renderLib();setTimeout(()=>{const x=document.querySelector('[data-fname="'+n.id+'"]');if(x)inlineName(x,n.name,v=>{n.name=v;save()})},40)}),
    mItem('Rinomina',()=>{hideMenu();inlineName(nameNode,f.name,v=>{f.name=v;save()})}),
    mItem('Sposta in…',()=>{showMenu(a,m2=>folderOptions(m2,f.parent,id=>{f.parent=id;hideMenu();save();renderLib()},f.id))}),
    el('div','msep'),
    mItem('Elimina cartella',b=>{if(Date.now()-arm<2500){hideMenu();delFolder(f);renderLib()}else{arm=Date.now();b.lastChild.textContent='Tocca ancora: il contenuto sale di livello'}},{color:'#C62828'}))})}
function projMenuRename(pr){const t=document.querySelector('.lib-h .h1t');if(!t)return;const i=el('input','pname');i.value=pr.name;i.maxLength=50;t.replaceWith(i);i.focus();i.select();
  const ok=()=>{const old=pr.name;pr.name=i.value.trim()||pr.name;if(pr.name!==old)prFolderRename(pr);save();renderLib()};i.onblur=ok;i.onkeydown=e=>{if(e.key==='Enter')i.blur();if(e.key==='Escape'){i.onblur=null;renderLib()}}}
function projRowMenu(a,pr){showMenu(a,m=>{m.append(mItem('Apri',()=>{hideMenu();goSec('p:'+pr.id)}),mItem('Sposta in…',()=>{showMenu(a,m2=>folderOptions(m2,prFolder(pr),id=>{pr.folder=id;if(id)fById(id).open=true;hideMenu();save();renderLib()}))}))})}
