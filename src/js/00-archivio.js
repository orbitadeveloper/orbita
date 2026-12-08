// archivio sul dispositivo: IndexedDB, un record per agenda e uno per tutto il resto; si scrive solo ciò che cambia
var ST={db:null,dirty:new Set(),sig:{},meta:'',ov:'',rev:{},t:0,ver:0,chain:Promise.resolve(),mode:'idb',migrated:false};
function idbOpen(){return new Promise((ok,ko)=>{try{if(!window.indexedDB)return ko(new Error('idb'));const r=indexedDB.open('orbita',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}catch(e){ko(e)}})}
function idbTx(fn,mode){return new Promise((ok,ko)=>{const tx=ST.db.transaction('kv',mode||'readonly'),res=fn(tx.objectStore('kv'));tx.oncomplete=()=>ok(res);tx.onerror=tx.onabort=()=>ko(tx.error)})}
// tratti più leggeri: coordinate a 1 decimale, pressione a 2, niente punti doppi
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
function compactStroke(s){if(!s||!Array.isArray(s.pts)||s._c)return false;const o=[];let l=null;
  for(const p of s.pts){const q=p.length>2?[r1(p[0]),r1(p[1]),r2(p[2])]:[r1(p[0]),r1(p[1])];if(l&&q[0]===l[0]&&q[1]===l[1])continue;o.push(q);l=q}
  if(!o.length&&s.pts.length)o.push(s.pts[0]);const ch=o.length!==s.pts.length||o.some((q,i)=>q[0]!==s.pts[i][0]||q[1]!==s.pts[i][1]);s.pts=o;return ch}
function compactAll(){let n=0;for(const b of bookPool())for(const p of b.pages)for(const s of p.strokes)if(compactStroke(s))n++;return n}
const bookSig=b=>JSON.stringify(b,(k,v)=>k==='strokes'&&Array.isArray(v)?v.length+':'+(v.length?v[v.length-1].id:''):v);
function metaObj(){return{order:books.map(b=>b.id),projects,folders,goals,contacts,invoices,biz,voice,appts,trash:trash.map(t=>t.kind==='book'?Object.assign({},t,{data:null,bid:t.data.id}):t)}}
function lsWrite(){try{localStorage.setItem(KEY,JSON.stringify({books,projects,folders,goals,contacts,invoices,biz,voice,appts,trash,open:bk&&bk.id,view}));return true}catch(_){return false}}
// confronta lo stato con l'ultimo salvato; scrive le agende cambiate e l'indice. silent: non segna da sincronizzare
function stDetect(silent,jr){clearTimeout(ST.t);ST.t=0;const pool=bookPool(),ids=new Set(),put=[];let ch=false;
  for(const b of pool){ids.add(b.id);const g=bookSig(b);if(ST.dirty.has(b.id)||g!==ST.sig[b.id]){ST.sig[b.id]=g;ST.rev[b.id]=(ST.rev[b.id]||0)+1;put.push(b);ch=true}}
  const del=Object.keys(ST.sig).filter(id=>!ids.has(id));for(const id of del){delete ST.sig[id];ch=true}ST.dirty.clear();
  const m=metaObj(),ms=JSON.stringify(m),ov=(bk&&bk.id||'')+'|'+view;if(ms!==ST.meta){ST.meta=ms;ch=true}
  if(ch||ov!==ST.ov){ST.ov=ov;stWrite(put,del,Object.assign(m,{open:bk&&bk.id,view}),jr)}
  if(ch&&!silent){markData();for(const b of put)figCheckBook(b.id);if(put.some(b=>b.diary))apSoon()}return ch}
const JKEY='orbita-diario';
function stWrite(put,del,meta,jr){if(ST.mode!=='idb'){lsWrite();return}meta.savedAt=Date.now();
  // in chiusura: copia sincrona delle modifiche, nel caso la scrittura nell'archivio venga interrotta
  if(jr)try{localStorage.setItem(JKEY,JSON.stringify({at:Date.now(),meta,put,del}))}catch(_){try{localStorage.setItem(JKEY,JSON.stringify({at:Date.now(),meta,put:[],del}))}catch(_){}}
  // la transazione parte subito (IndexedDB le esegue in ordine): così regge anche a una chiusura immediata
  let p;try{p=idbTx(s=>{for(const b of put)s.put(b,'book:'+b.id);for(const id of del)s.delete('book:'+id);s.put(meta,'meta')},'readwrite')}catch(e){p=Promise.reject(e)}
  // scritture in corso: se la pagina si chiude prima che finiscano, finiscono nel diario sincrono
  const w={put,del,meta};ST.fly=ST.fly||new Set();ST.fly.add(w);p=p.then(()=>{ST.fly.delete(w)},e=>{ST.fly.delete(w);throw e});
  if(jr)p=p.then(()=>{try{localStorage.removeItem(JKEY)}catch(_){}});
  ST.chain=Promise.all([ST.chain,p.catch(e=>{console.warn('archivio',e);lsWrite()})])}
function stSoon(){if(bk)ST.dirty.add(bk.id);ST.ver++;clearTimeout(ST.t);ST.t=setTimeout(stDetect,500)}
function stFlush(){if(ST.t||ST.dirty.size){stDetect(false,true);return}
  if(ST.fly&&ST.fly.size){const W=[...ST.fly],put=[...new Map(W.flatMap(w=>w.put).map(b=>[b.id,b])).values()],del=W.flatMap(w=>w.del),meta=W[W.length-1].meta;try{localStorage.setItem(JKEY,JSON.stringify({at:Date.now(),meta,put,del}))}catch(_){try{localStorage.setItem(JKEY,JSON.stringify({at:Date.now(),meta,put:[],del}))}catch(_){}}}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')stFlush()});
window.addEventListener('pagehide',stFlush);window.addEventListener('beforeunload',stFlush);
// avvio: legge l'archivio; la prima volta sposta i dati dal vecchio salvataggio, tenendone una copia di sicurezza
async function stLoad(){let d=null,raw=null,kv={};try{raw=localStorage.getItem(KEY)}catch(_){}
  try{ST.db=await idbOpen();let J=null;try{J=JSON.parse(localStorage.getItem(JKEY)||'null')}catch(_){}
    let M0=null;if(J&&J.meta){try{M0=(await idbTx(s=>s.get('meta'))).result}catch(_){}}
    if(J&&J.meta&&!(M0&&M0.savedAt&&J.at&&M0.savedAt>J.at))await idbTx(s=>{for(const b of J.put||[])s.put(b,'book:'+b.id);for(const id of J.del||[])s.delete('book:'+id);s.put(J.meta,'meta')},'readwrite');
    try{localStorage.removeItem(JKEY)}catch(_){}
    const r=await idbTx(s=>({k:s.getAllKeys(),v:s.getAll()}));r.k.result.forEach((k,i)=>kv[k]=r.v.result[i]);
    if(kv.meta){const m=kv.meta;d=Object.assign({},m,{books:(m.order||[]).map(id=>kv['book:'+id]).filter(Boolean),
      trash:(m.trash||[]).map(t=>{if(t.kind!=='book')return t;const c=Object.assign({},t,{data:kv['book:'+t.bid]||null});delete c.bid;return c}).filter(t=>t.kind!=='book'||t.data)})}
    else if(raw){d=JSON.parse(raw);ST.migrated=true;await idbTx(s=>{s.put(raw,'backup:localStorage');s.put(Date.now(),'backup:quando')},'readwrite')}}
  catch(e){console.warn('archivio non disponibile',e);ST.mode='ls';ST.db=null;try{d=JSON.parse(raw||'null')}catch(_){}}
  load(d);try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(v=>{if(!v)navigator.storage.persist().catch(()=>{})})}catch(_){}const nc=compactAll();
  if(ST.migrated||nc){for(const b of bookPool())ST.dirty.add(b.id);stDetect(true);await ST.chain;
    if(ST.migrated&&ST.mode==='idb'){try{const r=await idbTx(s=>s.get('meta'));if(r.result)localStorage.removeItem(KEY)}catch(_){}}}
  else{for(const b of bookPool())if(kv['book:'+b.id]||ST.mode!=='idb')ST.sig[b.id]=bookSig(b);ST.meta=JSON.stringify(metaObj());ST.ov=(bk&&bk.id||'')+'|'+view;
    if(ST.mode==='idb'&&(!kv.meta||bookPool().some(b=>!ST.sig[b.id])))stDetect(true)}}
