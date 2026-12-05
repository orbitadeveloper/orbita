// immagini nelle pagine: foto, scansioni e pagine di PDF. I file stanno nell'archivio del tablet (store "media")
// e su Drive in Orbita › Media; nelle agende resta solo il riferimento {m:id}
const MC=new Map(),MLOAD=new Set();
const mid=()=>'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
async function mediaPut(blob){const id=mid();if(ST.db)await idbTx(s=>s.put(blob,'media:'+id),'readwrite');else MC.set(id,{blob});if(/^image\//.test(blob.type||'image/'))await mediaDecode(id,blob);return id}
async function mediaBlob(id){const c=MC.get(id);if(c&&c.blob)return c.blob;if(ST.db){const r=await idbTx(s=>s.get('media:'+id));if(r.result)return r.result}return await mediaFetch(id)}
async function mediaDecode(id,blob){let img;try{img=await createImageBitmap(blob)}catch(_){img=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=URL.createObjectURL(blob)})}
  MC.set(id,Object.assign(MC.get(id)||{},{img,blob}));mediaTrim();return img}
function mediaTrim(){if(MC.size<=60)return;for(const[k,v]of MC){if(MC.size<=50)break;if(v.img&&v.img.close)v.img.close();MC.delete(k)}}
// immagine pronta da disegnare; se manca la carica e ridisegna
function mediaImg(id){const c=MC.get(id);if(c&&c.img){MC.delete(id);MC.set(id,c);return c.img}if(!MLOAD.has(id)){MLOAD.add(id);
    mediaBlob(id).then(b=>b?mediaDecode(id,b):null).then(i=>{MLOAD.delete(id);if(i&&view==='pages'){redraw();schedThumbs()}}).catch(()=>MLOAD.delete(id))}return null}
// riferimenti usati nelle agende (anche nel cestino)
function mediaRefs(){const r=new Set();for(const b of bookPool()){for(const a of b.audio||[])if(!a.del)r.add(a.m)}for(const b of bookPool())for(const p of b.pages){if(p.bg)r.add(p.bg.m);for(const i of p.imgs||[])r.add(i.m)}return r}
// Drive: carica i file nuovi, scarica quelli che mancano su questo dispositivo
async function mediaFolder(){if(!SY.mediaId)SY.mediaId=await mkFolder('Media',SY.folderId);return SY.mediaId}
async function mediaSync(){if(!tok||!SY.folderId||!ST.db)return;SY.media=SY.media||{};for(const id of mediaRefs()){if(SY.media[id])continue;
    try{const r=await idbTx(s=>s.get('media:'+id)),b=r.result;if(!b)continue;const ext=/png/.test(b.type)?'.png':/audio\/mp4/.test(b.type)?'.m4a':/audio/.test(b.type)?'.webm':'.jpg',f=await upFile(new File([b],id+ext,{type:b.type||'image/jpeg'}),await mediaFolder());
      await gfetch(API+'/files/'+f.id+'?fields=id',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({appProperties:{orbitaMedia:id}})});SY.media[id]=f.id;saveSY()}catch(_){}}}
async function mediaFetch(id){if(!tok)return null;try{let fid=SY.media&&SY.media[id];
    if(!fid){const f=await findOne("appProperties has { key='orbitaMedia' and value='"+id+"' } and trashed=false");fid=f&&f.id;if(fid){SY.media=SY.media||{};SY.media[id]=fid;saveSY()}}
    if(!fid)return null;const b=await (await gfetch(API+'/files/'+fid+'?alt=media')).blob();if(ST.db)await idbTx(s=>s.put(b,'media:'+id),'readwrite');return b}catch(_){return null}}
// disegno su una pagina (coordinate della pagina)
function drawMedia(c,P){if(P.bg){const im=mediaImg(P.bg.m);c.fillStyle='#FFFFFF';c.fillRect(0,0,PW,PH);if(im){const k=Math.min(PW/im.width,PH/im.height),w=im.width*k,h=im.height*k;c.drawImage(im,(PW-w)/2,(PH-h)/2,w,h)}
    else{c.fillStyle='#F1F2F6';c.fillRect(20,20,PW-40,PH-40);c.fillStyle='#8A90A0';c.font='500 16px Inter,sans-serif';c.textAlign='center';c.fillText('Carico la pagina…',PW/2,PH/2)}}
  for(const o of P.imgs||[]){const im=mediaImg(o.m);if(im)c.drawImage(im,o.x,o.y,o.w,o.h);else{c.fillStyle='#EEF0F5';c.fillRect(o.x,o.y,o.w,o.h)}}}
const pageHas=p=>!!(p&&(p.strokes.length||p.bg||(p.imgs&&p.imgs.length)));
// riduce una foto a una misura ragionevole e la comprime
async function shrink(blob,max,q){const im=await createImageBitmap(blob),k=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);
  cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);if(im.close)im.close();return await new Promise(r=>cv.toBlob(r,'image/jpeg',q||.85))}
function pickFile(accept,capture){return new Promise(ok=>{const i=document.createElement('input');i.type='file';i.accept=accept;if(capture)i.capture=capture;i.multiple=!capture&&accept.includes('image');
  i.style.display='none';document.body.append(i);i.onchange=()=>{ok([...i.files]);i.remove()};i.click()})}
// inserisci: menu dalla barra in basso dell'agenda
function insertMenu(a){showMenu(a,m=>{m.append(el('span','lbl mlab','Inserisci nella pagina'),
  mItem('Foto o immagine…',()=>{hideMenu();insertImages()}),mItem('Scatta una foto',()=>{hideMenu();insertImages('environment')}),
  mItem('Scansiona un documento',()=>{hideMenu();scanDoc()}),el('div','msep'),mItem('Pagine da un PDF…',()=>{hideMenu();insertPdf()}),el('div','msep'),mItem('Esporta in PDF…',()=>exportMenu(a)))})}
async function insertImages(cap){const F=await pickFile('image/*',cap);if(!F.length)return;let pg=fp;const P=page(pg);snap();
  for(const f of F){try{const b=await shrink(f,1800,.86),id=await mediaPut(b),im=MC.get(id).img,w=PW*.6,h=w*im.height/im.width,n=(P.imgs||[]).length;
    (P.imgs=P.imgs||[]).push({id:'g'+Date.now().toString(36)+n,m:id,x:(PW-w)/2+n*16,y:Math.max(90,(PH-h)/2)+n*16,w,h:Math.min(h,PH-100)})}catch(_){toast('Immagine non leggibile')}}
  if(!P.date)P.date=today();save();redraw();const o=P.imgs[P.imgs.length-1];if(o)imgEdit(pg,o)}
// pagine da PDF: inserite dopo quella aperta, oppure in una nuova agenda
var PDFJS=null;async function pdfjs(){if(PDFJS)return PDFJS;const m=await import(new URL('vendor/pdf.min.mjs',location.href).href);m.GlobalWorkerOptions.workerSrc=new URL('vendor/pdf.worker.min.mjs',location.href).href;PDFJS=m;return m}
async function pdfPages(file,onPage){const lib=await pdfjs(),doc=await lib.getDocument({data:await file.arrayBuffer()}).promise,out=[];
  for(let i=1;i<=doc.numPages;i++){const p=await doc.getPage(i),v0=p.getViewport({scale:1}),sc=Math.min(2.2,1500/v0.width),v=p.getViewport({scale:sc}),cv=document.createElement('canvas');cv.width=Math.round(v.width);cv.height=Math.round(v.height);
    const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);await p.render({canvasContext:c,viewport:v}).promise;const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.86));
    out.push({m:await mediaPut(b),w:v0.width,h:v0.height});if(onPage)onPage(i,doc.numPages)}
  return out}
async function insertPdf(newBookFlag){const F=await pickFile('application/pdf');if(!F.length)return;const f=F[0];toast('Apro “'+f.name.slice(0,40)+'”…');
  try{const L=await pdfPages(f,(i,n)=>{statEl.textContent='PDF: pagina '+i+' di '+n});
    if(newBookFlag){const b=newBook();b.title=f.name.replace(/\.pdf$/i,'').slice(0,40);b.size=(L[0]&&L[0].w>L[0].h*1.1)?'A4':'A4';b.paper=2;b.pages=L.map(x=>({strokes:[],date:today(),bg:{m:x.m,w:x.w,h:x.h}}));books.push(b);save();bk=b;b.fp=0;setView('pages');toast('Agenda creata dal PDF: '+L.length+' pagine')}
    else{snap();const at=Math.min(bk.pages.length,fp+per);bk.pages.splice(at,0,...L.map(x=>({strokes:[],date:today(),bg:{m:x.m,w:x.w,h:x.h}})));save();fp=at-(per===2?at%2:0);bk.fp=fp;layout();redraw();updNav();renderSide();toast(L.length+(L.length===1?' pagina inserita':' pagine inserite'))}
    statEl.textContent=''}catch(e){console.warn(e);toast('Non riesco ad aprire il PDF')}}
