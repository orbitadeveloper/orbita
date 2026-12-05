// file trascinati da altre app (gestore file, Gmail, desktop): caricati su Drive nel punto in cui si rilasciano
async function upFile(file,parent){const meta={name:file.name||'File',parents:[parent||'root']},type=file.type||'application/octet-stream',F='id,name,mimeType,size,modifiedTime,webViewLink,parents,iconLink';
  if(file.size<=5*1024*1024){const b='orbita'+Date.now()+Math.random().toString(36).slice(2),head='--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+b+'\r\nContent-Type: '+type+'\r\n\r\n';
    return (await gfetch(UP+'/files?uploadType=multipart&fields='+F,{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:new Blob([head,file,'\r\n--'+b+'--'])})).json()}
  const r=await gfetch(UP+'/files?uploadType=resumable&fields='+F,{method:'POST',headers:{'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':type},body:JSON.stringify(meta)});
  const loc=r.headers.get('Location');if(!loc)throw new Error('upload');return (await gfetch(loc,{method:'PUT',headers:{'Content-Type':type},body:file})).json()}
// dove si può rilasciare (l'elenco dell'Explorer ha già il suo caricamento): progetto nell'Explorer, sezione File del progetto, allegati della scheda, elenco dell'Explorer
function dropTarget(t){if(!t||!t.closest)return null;let n;
  if(n=t.closest('[data-prdrop]')){const pr=projects.find(p=>p.id===n.dataset.prdrop);if(pr)return{n,pr}}
  if(n=t.closest('.tf-box')){const ids=tsEl&&tsEl._ids,pr=ids&&projects.find(p=>p.id===ids[0]),it=pr&&pr.items.find(i=>i.id===ids[1]);if(it)return{n,pr,it}}
  if(n=t.closest('.pf-box')){const id=n.dataset.pr,p=projects.find(x=>x.id===id);if(p)return{n,pr:p}}
  return null}
const hasFiles=e=>e.dataTransfer&&[...(e.dataTransfer.types||[])].includes('Files');
let dropOn=null;
function dropMark(n){if(dropOn===n)return;if(dropOn)dropOn.classList.remove('fdrop');dropOn=n;if(n)n.classList.add('fdrop')}
document.addEventListener('dragover',e=>{if(!hasFiles(e)||e.defaultPrevented)return;e.preventDefault();const d=dropTarget(e.target);e.dataTransfer.dropEffect=d?'copy':'none';dropMark(d&&d.n)});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)dropMark(null)});
document.addEventListener('drop',e=>{if(!hasFiles(e)||e.defaultPrevented)return;e.preventDefault();dropMark(null);const files=[...e.dataTransfer.files];if(!files.length)return;
  const d=dropTarget(e.target);if(!d){if(e.target.closest&&e.target.closest('.ex-main'))return;toast('Rilascia i file nell’Explorer o su un progetto');return}if(!tok){toast('Collegati a Google per caricare i file');return}dropUpload(files,d)});
async function dropUpload(files,d){const tot=files.length;let ok=0;toast('Carico '+(tot===1?'“'+files[0].name.slice(0,40)+'”':tot+' file')+'…');
  try{const parent=d.folder||await projFolder(d.pr);
    for(const f of files){try{const r=await upFile(f,parent);ok++;
      if(d.pr){fileProj[r.id]=d.pr.id;if(d.it){d.it.files=d.it.files||[];d.it.files.push({id:r.id,name:r.name||f.name,mime:r.mimeType||f.type,link:r.webViewLink||('https://drive.google.com/open?id='+r.id)})}}}catch(_){}}
    lsSet('orbita-file-prog',fileProj);EXC.delete(parent);if(d.pr)save()}catch(_){}
  toast(ok?(ok===1?'File caricato':ok+' file caricati')+(d.pr?' in '+d.pr.name:' su Drive'):'Caricamento non riuscito');
  if(EXS.loc&&view==='lib'&&document.querySelector('.ex-main'))exLoad();
  if(d.it&&d.n._draw)d.n._draw();
  else if(d.pr&&view==='lib'&&!document.querySelector('.ex-main'))renderLib()}
