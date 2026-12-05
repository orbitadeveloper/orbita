// schemi e disegni nelle note: separati dal testo, collegati ai tratti dell'agenda, copia PNG su Drive (cartella del progetto › Schemi)
const CVM={auto:'Automatico',text:'Solo testo',draw:'Solo disegno',both:'Testo + disegno'};
const sCenter=s=>{const b=s.t==='shape'?sbox([s.a,s.b]):sbox(s.pts);return[(b.x0+b.x1)/2,(b.y0+b.y1)/2]};
const sBoxOf=s=>s.t==='shape'?sbox([s.a,s.b]):sbox(s.pts);
// divide i tratti in testo e disegno. Restituisce {text, box} oppure null se non c'è disegno
function splitFig(strokes){const pen=strokes.filter(s=>s.t==='pen'&&s.pts&&s.pts.length>1);if(!strokes.length)return null;
  const hs=pen.map(s=>{const b=sbox(s.pts);return b.y1-b.y0}).filter(h=>h>=3).sort((a,b)=>a-b),med=Math.max(10,hs.length?hs[hs.length>>1]:16);
  const isDraw=s=>{if(s.t==='shape')return true;const p=s.pts,b=sbox(p),w=b.x1-b.x0,h=b.y1-b.y0;if(p.length<2)return false;
    let len=0;for(let i=1;i<p.length;i++)len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);const ch=Math.hypot(p[p.length-1][0]-p[0][0],p[p.length-1][1]-p[0][1]);
    if(h>2.8*med)return true;                                  // tratto alto: riquadri, frecce verticali, linee
    if(w>3*med&&h>1.6*med&&ch<.3*Math.max(w,h))return true;      // forma chiusa grande
    if(Math.max(w,h)>4*med&&len&&ch/len>.85&&h>.9*med)return true; // linea lunga non orizzontale
    return false};
  const D=strokes.filter(isDraw);if(!D.length)return null;const m=1.5*med;
  let R=D.map(s=>{const b=sBoxOf(s);return{x0:b.x0-m,y0:b.y0-m,x1:b.x1+m,y1:b.y1+m}});
  const ov=(a,b)=>a.x0<=b.x1&&b.x0<=a.x1&&a.y0<=b.y1&&b.y0<=a.y1;
  for(let ch=true;ch;){ch=false;for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++)if(ov(R[i],R[j])){const a=R[i],b=R[j];R[i]={x0:Math.min(a.x0,b.x0),y0:Math.min(a.y0,b.y0),x1:Math.max(a.x1,b.x1),y1:Math.max(a.y1,b.y1)};R.splice(j,1);ch=true;break}}
  // tolgo le regioni sottili (sottolineature, trattini): restano testo
  const inR=(s,r)=>{const c=sCenter(s);return c[0]>=r.x0&&c[0]<=r.x1&&c[1]>=r.y0&&c[1]<=r.y1};
  R=R.filter(r=>{const ss=strokes.filter(s=>inR(s,r)),b=sbox(ss.flatMap(s=>s.t==='shape'?[s.a,s.b]:s.pts));return ss.length>=2&&b.y1-b.y0>2.5*med});
  if(!R.length)return null;
  const fig=strokes.filter(s=>R.some(r=>inR(s,r))),text=strokes.filter(s=>!fig.includes(s)),b=sbox(fig.flatMap(s=>s.t==='shape'?[s.a,s.b]:s.pts));
  return{text,box:{x0:b.x0-6,y0:b.y0-6,x1:b.x1+6,y1:b.y1+6}}}
function wholeBox(strokes){const b=sbox(strokes.flatMap(s=>s.t==='shape'?[s.a,s.b]:s.pts));return{x0:b.x0-6,y0:b.y0-6,x1:b.x1+6,y1:b.y1+6}}
// prepara testo e schema secondo il modo scelto; restituisce i tratti da trascrivere
function figPrepare(it){const S=it.clip.strokes,mode=it.cv||'auto';let txt=S,box=null;
  if(mode==='draw'){box=wholeBox(S);txt=[]}
  else if(mode!=='text'){const r=splitFig(S);if(r){box=r.box;txt=r.text}else if(mode==='both')box=wholeBox(S)}
  if(box){const old=it.fig||{};it.fig=Object.assign({},box,{png:old.png||null,sig:null});figOffset(it)}else if(it.fig)it.fig=Object.assign(it.fig,{off:true});
  return txt}
// scostamento tra coordinate del ritaglio e della pagina, ricavato da un tratto comune
function figOffset(it){const P=figPage(it);if(!P)return;const ids=new Map(P.strokes.map(s=>[s.id,s]));
  for(const c of it.clip.strokes){const s=ids.get(c.id);if(s){const a=s.t==='shape'?s.a:s.pts[0],b=c.t==='shape'?c.a:c.pts[0];it.fig.ox=a[0]-b[0];it.fig.oy=a[1]-b[1];return}}}
function figPage(it){const b=it.book&&(books.find(x=>x.id===it.book)||(trash.find(t=>t.kind==='book'&&t.data.id===it.book)||{}).data);return b&&b.pages[it.pg]||null}
const hasFig=it=>!!(it&&it.fig&&!it.fig.off);
// tratti dello schema: dal vivo dall'agenda se ci sono, altrimenti dalla copia nel ritaglio
function figStrokes(it){const f=it.fig,P=figPage(it),inF=(c,dx,dy)=>c[0]-dx>=f.x0&&c[0]-dx<=f.x1&&c[1]-dy>=f.y0&&c[1]-dy<=f.y1;
  if(P&&f.ox!=null){const ss=P.strokes.filter(s=>inF(sCenter(s),f.ox,f.oy));if(ss.length)return{ss,dx:f.ox,dy:f.oy,live:true}}
  return{ss:it.clip.strokes.filter(s=>inF(sCenter(s),0,0)),dx:0,dy:0,live:false}}
function figBounds(it){const{ss,dx,dy}=figStrokes(it),f=it.fig;let x0=f.x0,y0=f.y0,x1=f.x1,y1=f.y1;
  if(ss.length){const b=sbox(ss.flatMap(s=>s.t==='shape'?[s.a,s.b]:s.pts));x0=Math.min(x0,b.x0-dx-4);y0=Math.min(y0,b.y0-dy-4);x1=Math.max(x1,b.x1-dx+4);y1=Math.max(y1,b.y1-dy+4)}
  return{x0,y0,x1,y1,w:x1-x0,h:y1-y0}}
// disegna lo schema su una tela: k = scala, bg = colore di fondo (per il PNG)
function figPaint(cv,it,k,bg){const B=figBounds(it),{ss,dx,dy}=figStrokes(it),d=bg?1:(window.devicePixelRatio||1),w=Math.max(20,Math.round(B.w*k)),h=Math.max(20,Math.round(B.h*k));
  cv.width=w*d;cv.height=h*d;if(!bg){cv.style.width=w+'px';cv.style.height=h+'px'}const c=cv.getContext('2d');if(bg){c.fillStyle=bg;c.fillRect(0,0,cv.width,cv.height)}
  c.setTransform(d*k,0,0,d*k,-(B.x0+dx)*d*k,-(B.y0+dy)*d*k);for(const s of ss)drawStroke(c,s,0);return B}
function figThumb(it,mw,mh){const cv=el('canvas','it-orig fig-cv'),B=figBounds(it);figPaint(cv,it,Math.min(mw/B.w,mh/B.h,1.4),null);return cv}
// riquadro dello schema nella scheda attività o nella nota
function figBox(pr,it,mw,mh,small){const box=el('div','fig-box'+(small?' sm':'')),cv=figThumb(it,mw,mh);cv.title='Tocca per ingrandire';cv.onclick=e=>{e.stopPropagation();figView(pr,it)};box.append(cv);
  if(!small){const a=el('div','fig-a'),bt=(t,f,c)=>{const b=el('button','b sm'+(c?' '+c:''),t);b.onclick=e=>{e.stopPropagation();f(b)};a.append(b)};
    bt('⤢ Ingrandisci',()=>figView(pr,it));if(books.some(b=>b.id===it.book)&&figPage(it))bt('✎ Modifica nell’agenda',()=>figEdit(pr,it));
    if(it.fig.png)bt('PNG su Drive',()=>window.open('https://drive.google.com/file/d/'+it.fig.png+'/view','_blank','noopener'));else if(tok)bt('Salva PNG su Drive',()=>{figSync(it,true)});
    bt('Togli schema',()=>{it.fig.off=true;save();if(tsEl){closeTask();setTimeout(()=>openTask(pr,it),300)}else renderLib();toast('Schema tolto',()=>{it.fig.off=false;save();renderLib()},'Annulla')},'dang');box.append(a)}
  return box}
// tutto schermo con zoom (due dita, rotella, doppio tocco) e spostamento
function figView(pr,it){const bg=el('div','fig-full'),top=el('div','fig-top'),wrap=el('div','fig-w'),cv=el('canvas','fig-big');wrap.append(cv);
  top.append(el('b',null,itemTitle(it)));const sp=el('span','grow');top.append(sp);
  if(books.some(b=>b.id===it.book)&&figPage(it)){const e=el('button','b sm','✎ Modifica nell’agenda');e.onclick=()=>{close();figEdit(pr,it)};top.append(e)}
  const x=el('button','b','✕');x.setAttribute('aria-label','Chiudi');top.append(x);bg.append(top,wrap);document.body.append(bg);
  const B=figBounds(it),fit=Math.min((innerWidth-40)/B.w,(innerHeight-110)/B.h);let z=1,tx=0,ty=0,rT=0;
  const paint=()=>{figPaint(cv,it,fit*Math.min(z,4),null);cv.style.width=(B.w*fit*z)+'px';cv.style.height=(B.h*fit*z)+'px'};
  const apply=()=>{cv.style.transform='translate('+tx+'px,'+ty+'px)';cv.style.width=(B.w*fit*z)+'px';cv.style.height=(B.h*fit*z)+'px';clearTimeout(rT);rT=setTimeout(paint,150)};
  const center=()=>{tx=(wrap.clientWidth-B.w*fit*z)/2;ty=(wrap.clientHeight-B.h*fit*z)/2};paint();center();apply();const P=new Map();let st=null;
  const zoomAt=(nz,cx,cy)=>{nz=Math.max(1,Math.min(8,nz));const r=cv.getBoundingClientRect(),px=(cx-r.left)/r.width,py=(cy-r.top)/r.height,w0=r.width,h0=r.height,w1=B.w*fit*nz,h1=B.h*fit*nz;tx-=(w1-w0)*px;ty-=(h1-h0)*py;z=nz;if(z===1)center();apply()};
  wrap.onwheel=e=>{e.preventDefault();zoomAt(z*(e.deltaY<0?1.15:1/1.15),e.clientX,e.clientY)};
  let lastTap=0;wrap.onpointerdown=e=>{wrap.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);const now=Date.now();if(P.size===1&&now-lastTap<300)zoomAt(z>1.5?1:2.5,e.clientX,e.clientY);lastTap=now;st=null};
  wrap.onpointermove=e=>{if(!P.has(e.pointerId))return;const pv=P.get(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);
    if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;if(st){zoomAt(z*d/st.d,cx,cy);tx+=cx-st.cx;ty+=cy-st.cy;apply()}st={d,cx,cy}}
    else if(z>1){tx+=e.clientX-pv[0];ty+=e.clientY-pv[1];apply()}};
  wrap.onpointerup=wrap.onpointercancel=e=>{P.delete(e.pointerId);st=null};
  const close=()=>{bg.remove();document.removeEventListener('keydown',esc,true)},esc=e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();close()}};
  document.addEventListener('keydown',esc,true);x.onclick=close;bg._close=close}
// modifica nell'agenda: apre la pagina sullo schema, con il pulsante per tornare all'attività
var figBack=null;
function figEdit(pr,it){figBack={pr:pr.id,it:it.id,book:it.book};if(tsEl){tsEl.remove();tsEl=null}openItem(it);
  const f=it.fig;if(f.ox!=null){flash={pg:it.pg,b:{x0:f.x0+f.ox,y0:f.y0+f.oy,x1:f.x1+f.ox,y1:f.y1+f.oy},until:Date.now()+2600}}figBackBtn()}
function figBackBtn(){let b=document.getElementById('figBack');if(view!=='pages')figBack=null;if(!figBack){if(b)b.remove();return}
  if(!b){b=el('button','b pri fig-back','← Torna all’attività');b.id='figBack';document.body.append(b);b.onclick=figReturn}}
function figReturn(){const fb=figBack;figBack=null;figBackBtn();stDetect();const pr=fb&&projects.find(p=>p.id===fb.pr),it=pr&&pr.items.find(i=>i.id===fb.it);
  bk=null;setView('lib');goSec('p:'+(pr?pr.id:''));if(it){figCheck(it);setTimeout(()=>openTask(pr,it),250)}}
// impronta dei tratti dello schema: cambia se lo modifichi nell'agenda
function figSig(it){const{ss,live}=figStrokes(it);if(!live)return it.fig.sig;let n=0,ids=0;for(const s of ss){n+=s.t==='shape'?2:s.pts.length;ids+=(s.id||0)}return ss.length+':'+n+':'+ids}
// aggiorna la copia nel ritaglio e segna il PNG da rifare
function figCheck(it){if(!hasFig(it))return;const sg=figSig(it);if(sg===it.fig.sig)return;const{ss,dx,dy,live}=figStrokes(it);
  if(live){const f=it.fig,inF=s=>{const c=sCenter(s);return c[0]>=f.x0&&c[0]<=f.x1&&c[1]>=f.y0&&c[1]<=f.y1};
    it.clip.strokes=it.clip.strokes.filter(s=>!inF(s)).concat(JSON.parse(JSON.stringify(ss)).map(s=>shiftS(s,-dx,-dy)))}
  it.fig.sig=sg;it.fig.dirty=true;figQueue();setTimeout(save,0)}
function figCheckBook(bid){for(const pr of projects)for(const it of pr.items)if(it.book===bid&&hasFig(it))figCheck(it)}
let figT=0;function figQueue(){clearTimeout(figT);figT=setTimeout(figFlush,3000)}
async function figFlush(){if(!tok){figT=setTimeout(figFlush,60000);return}
  for(const pr of projects)for(const it of pr.items)if(hasFig(it)&&(it.fig.dirty||!it.fig.png))await figSync(it)}
// crea o aggiorna il PNG nella cartella Schemi del progetto
async function figSync(it,show){const pr=projects.find(p=>p.items.includes(it));if(!pr||!tok||!hasFig(it))return;
  try{const cv=document.createElement('canvas');figPaint(cv,it,3,'#FFFFFF');const blob=await new Promise(r=>cv.toBlob(r,'image/png'));let id=it.fig.png;
    if(id){const r=await gfetch(UP+'/files/'+id+'?uploadType=media&fields=id,trashed',{method:'PATCH',headers:{'Content-Type':'image/png'},body:blob}).catch(()=>null);const j=r&&await r.json();if(!j||j.trashed)id=null}
    if(!id){const pf=await projFolder(pr),sf=await mkFolder('Schemi',pf),nm=(itemTitle(it).replace(/[\\/:*?"<>|]/g,'-').slice(0,60)||'Schema')+' ('+today().split('-').reverse().join('-')+').png';
      const r=await upFile(new File([blob],nm,{type:'image/png'}),sf);id=r.id;fileProj[id]=pr.id;lsSet('orbita-file-prog',fileProj);EXC.delete(sf)}
    it.fig.png=id;it.fig.dirty=false;if(!it.fig.sig)it.fig.sig=figSig(it);save();if(show){toast('Schema salvato su Drive in '+pr.name+' › Schemi');if(tsEl){closeTask();setTimeout(()=>openTask(pr,it),300)}}}
  catch(_){if(show)toast('Non riesco a salvare lo schema su Drive')}}
