// salvataggio su Drive: cartella Orbita con indice, Agende (un file per agenda) e Copie
var IDX_NAME='Orbita indice.json';
const stamp=()=>new Date().toLocaleString('it-IT').replace(/[/:]/g,'-');
function hsh(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)+':'+s.length}
function markData(){SY.dirty=true;SY.updatedAt=Date.now();saveSY();setSync(tok?'pending':(logged()&&gisState==='ok'?'reauth':'local'));clearTimeout(syncT);syncT=setTimeout(syncNow,2500)}
// impronta per unità, ricalcolata solo se l'agenda è cambiata
var HC={};
function uHash(k,o){if(k==='index')return hsh(JSON.stringify(o));const id=k.slice(2),v=ST.rev[id]||0,c=HC[k];
  if(c&&c.v===v&&c.x===o._trash)return c.h;const h=hsh(JSON.stringify(o));HC[k]={v,x:o._trash,h};return h}
function units(){const u={index:{app:'Orbita',v:2,owner:SY.owner,order:books.map(b=>b.id),projects,folders,goals,contacts,invoices,biz,voice,appts,trash:trash.map(t=>t.kind==='book'?Object.assign({},t,{data:null,bid:t.data.id}):t)}};
  for(const b of books)u['b:'+b.id]=b;for(const t of trash)if(t.kind==='book')u['b:'+t.data.id]=Object.assign({},t.data,{_trash:t.tid});return u}
const stripU=o=>{const c=Object.assign({},o);delete c.updatedAt;return c};
async function mkFolder(name,parent){let f=await findOne("name='"+name.replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"' and mimeType='application/vnd.google-apps.folder' and '"+(parent||'root')+"' in parents and trashed=false");
  if(!f)f=await (await gfetch(API+'/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,mimeType:'application/vnd.google-apps.folder',parents:[parent||'root']})})).json();return f.id}
async function findOne(q){const j=await (await gfetch(API+'/files?'+qs({q,fields:'files(id,modifiedTime)',spaces:'drive',pageSize:1}))).json();return j.files&&j.files[0]||null}
function mpBody(meta,obj){const b='orbita'+Date.now()+Math.random().toString(36).slice(2);return{b,body:'--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+b+'\r\nContent-Type: application/json\r\n\r\n'+JSON.stringify(obj)+'\r\n--'+b+'--'}}
async function createJson(name,obj,parent){const{b,body}=mpBody({name,mimeType:'application/json',parents:[parent]},obj);
  return (await gfetch(UP+'/files?uploadType=multipart&fields=id,modifiedTime',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body})).json()}
async function putJson(id,meta,obj,parent){if(!id){meta.parents=[parent];meta.mimeType='application/json'}const{b,body}=mpBody(meta,obj);
  return (await gfetch(UP+'/files'+(id?'/'+id:'')+'?uploadType=multipart&fields=id,modifiedTime',{method:id?'PATCH':'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body})).json()}
const getJson=async id=>(await gfetch(API+'/files/'+id+'?alt=media')).json();
const trashFile=id=>gfetch(API+'/files/'+id+'?fields=id',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({trashed:true})});
async function ensureFolders(){if(!SY.folderId)SY.folderId=await mkFolder('Orbita',null);if(!SY.agId)SY.agId=await mkFolder('Agende',SY.folderId);if(!SY.cpId)SY.cpId=await mkFolder('Copie',SY.folderId);
  SY.ids=SY.ids||{};SY.mods=SY.mods||{};SY.sent=SY.sent||{};saveSY()}
async function listRemote(){const r={};let pt='';
  do{const o={q:"('"+SY.folderId+"' in parents or '"+SY.agId+"' in parents) and trashed=false",fields:'nextPageToken,files(id,name,modifiedTime,appProperties)',spaces:'drive',pageSize:1000};if(pt)o.pageToken=pt;
    const j=await (await gfetch(API+'/files?'+qs(o))).json();for(const f of j.files||[]){const k=f.appProperties&&f.appProperties.orbita;if(k&&!r[k])r[k]={id:f.id,mod:f.modifiedTime}}pt=j.nextPageToken}while(pt);return r}
// dal vecchio file unico "Orbita dati.json" al nuovo formato; il vecchio file resta in Copie
async function migrate(){const rem=await listRemote();
  if(!rem.index){const old=await findOne("name='"+DATA_NAME+"' and '"+SY.folderId+"' in parents and trashed=false");
    if(old){const o=await getJson(old.id);if(!SY.dirty&&o&&Array.isArray(o.books))applyAll(o);
      await gfetch(API+'/files/'+old.id+'?'+qs({fields:'id',addParents:SY.cpId,removeParents:SY.folderId}),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Orbita dati (vecchio formato, copia di sicurezza).json'})});
      SY.dirty=true}}
  SY.v2=true;SY.fileId=null;SY.remoteMod=null;saveSY()}
function applyAll(o){books=Array.isArray(o.books)&&o.books.length?o.books:[newBook()];projects=o.projects||[];folders=o.folders||[];goals=o.goals||[];contacts=o.contacts||[];invoices=o.invoices||[];biz=o.biz||{};voice=o.voice||[];appts=o.appts||[];trash=o.trash||[];afterRemote()}
function afterRemote(){setTimeout(histReset,0);diaryBook();try{ctMigrate()}catch(_){}bk=bk&&books.find(b=>b.id===bk.id)||null;ST.ver++;stDetect(true);
  for(const b of books.concat(trash.filter(t=>t.kind==='book').map(t=>t.data)))for(const p of b.pages)for(const s of p.strokes)uid=Math.max(uid,(s.id||0)+1);
  if((view==='pages'||view==='cover')&&!bk)setView('lib');else if(view==='lib')renderLib();else if(view==='pages'){layout();redraw();updNav();renderSide()}else if(view==='cover')renderCover()}
function mergeRemote(dl,applied,gone,isDirty,keepLocalNew){const pool={};for(const b of books)pool[b.id]=b;for(const t of trash)if(t.kind==='book')pool[t.data.id]=t.data;
  for(const k of applied)if(k!=='index'){const c=Object.assign({},dl[k]);delete c._trash;pool[c.id]=c}
  for(const k of gone)if(!isDirty(k))delete pool[k.slice(2)];
  if(applied.includes('index')){const ix=dl.index;projects=ix.projects||[];folders=ix.folders||[];goals=ix.goals||[];contacts=ix.contacts||[];invoices=ix.invoices||[];biz=ix.biz||{};voice=ix.voice||[];appts=ix.appts||[];
    trash=(ix.trash||[]).map(t=>{if(t.kind!=='book')return t;const c=Object.assign({},t,{data:pool[t.bid]||null});delete c.bid;return c}).filter(t=>t.kind!=='book'||t.data);
    const inT=new Set(trash.filter(t=>t.kind==='book').map(t=>t.data.id)),nb=(ix.order||[]).map(id=>pool[id]).filter(Boolean);
    if(keepLocalNew)for(const b of books)if(pool[b.id]&&!nb.includes(pool[b.id])&&!inT.has(b.id)&&!SY.mods['b:'+b.id])nb.push(pool[b.id]);books=nb}
  else{books=books.map(b=>pool[b.id]).filter(Boolean);for(const k of applied)if(k!=='index'){const id=k.slice(2);if(!books.some(b=>b.id===id)&&!dl[k]._trash&&!trash.some(t=>t.kind==='book'&&t.data.id===id))books.push(pool[id])}trash=trash.filter(t=>t.kind!=='book'||pool[t.data.id]);for(const t of trash)if(t.kind==='book')t.data=pool[t.data.id]}
  afterRemote()}
async function pushUnit(k,obj){const ix=k==='index',name=ix?IDX_NAME:((obj.title||'Agenda').replace(/[\\/]/g,'-')+(obj._trash?' (nel cestino)':'')+'.json');
  const meta={name};if(!SY.ids[k])meta.appProperties={orbita:k};
  const r=await putJson(SY.ids[k],meta,ix?Object.assign({},obj,{updatedAt:SY.updatedAt||Date.now()}):obj,ix?SY.folderId:SY.agId);
  SY.ids[k]=r.id;SY.mods[k]=r.modifiedTime;SY.sent[k]=uHash(k,obj);saveSY()}
async function syncUnits(){const rem=await listRemote(),prev=Object.assign({},SY.mods),first=!Object.keys(prev).length;stFlush();let loc=units();
  const isDirty=k=>!!loc[k]&&uHash(k,loc[k])!==SY.sent[k];const dl={},conf=new Set();
  for(const[k,r]of Object.entries(rem)){SY.ids[k]=r.id;if(prev[k]!==r.mod)dl[k]=await getJson(r.id)}
  const firstConf=first&&SY.dirty&&Object.keys(dl).length>0;
  if(firstConf){await createJson('Orbita su Drive prima dell’unione ('+stamp()+').json',dl,SY.cpId);for(const k in dl)conf.add(k)}
  else for(const k in dl)if(prev[k]&&isDirty(k)){await createJson((k==='index'?'Indice':(dl[k].title||'Agenda'))+' (conflitto '+stamp()+').json',dl[k],SY.cpId);conf.add(k)}
  if(conf.has('index')&&dl.index){unionIndex(stripU(dl.index));setTimeout(()=>{histReset();if(view==='lib')renderLib()},0)}
  const gone=Object.keys(prev).filter(k=>!rem[k]&&k!=='index'),applied=Object.keys(dl).filter(k=>!conf.has(k));
  if(applied.length||gone.length)mergeRemote(dl,applied,gone,isDirty,!(first&&!SY.dirty));
  for(const k of applied){SY.mods[k]=rem[k].mod;SY.sent[k]=hsh(JSON.stringify(k==='index'?stripU(dl[k]):dl[k]))}
  for(const k of gone){delete SY.mods[k];delete SY.ids[k];delete SY.sent[k]}
  loc=units();const keys=Object.keys(loc).filter(k=>k!=='index').concat('index');
  for(const k of keys)if(conf.has(k)||!SY.ids[k]||isDirty(k))await pushUnit(k,loc[k]);
  for(const k of Object.keys(rem))if(!loc[k]&&k!=='index'&&(firstConf||prev[k]===rem[k].mod)){await trashFile(rem[k].id);delete SY.mods[k];delete SY.ids[k];delete SY.sent[k]}
  SY.dirty=false;saveSY();try{await mediaSync()}catch(_){}}
async function dailyCopy(){const d=today();if(SY.copyDay===d)return;
  await createJson('Orbita copia '+d+'.json',{app:'Orbita',v:2,copy:d,books,projects,folders,goals,contacts,invoices,biz,voice,appts,trash},SY.cpId);SY.copyDay=d;saveSY();
  const j=await (await gfetch(API+'/files?'+qs({q:"'"+SY.cpId+"' in parents and trashed=false and name contains 'Orbita copia '",fields:'files(id,name)',orderBy:'name desc',pageSize:100}))).json();
  for(const f of (j.files||[]).slice(14))await trashFile(f.id)}
async function syncNow(){clearTimeout(syncT);if(syncing)return;if(!tok){setSync(logged()&&gisState==='ok'?'reauth':(SY.dirty?'pending':'local'));return}
  if(!navigator.onLine){setSync('off');return}
  if(cur||drag){syncT=setTimeout(syncNow,1500);return}
  syncing=true;setSync('busy');
  try{await ensureFolders();if(!SY.v2)await migrate();await syncUnits();await dailyCopy();try{await gcalSync()}catch(_){}try{await prFolderPending()}catch(_){}
    setSync('ok',new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}));setTimeout(()=>{try{exWarm()}catch(_){}},1500)}
  catch(e){const m=String(e.message);
    if(m==='HTTP 404'){Object.assign(SY,{folderId:null,agId:null,cpId:null,ids:{},mods:{},sent:{},dirty:true});saveSY()}
    if(m.match(/token|401/))setSync('reauth');else{setSync(navigator.onLine?'err':'off');syncT=setTimeout(syncNow,m==='HTTP 404'?2000:20000)}}
  finally{syncing=false}}
