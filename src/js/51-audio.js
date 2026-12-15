// audio collegato agli appunti: registri mentre scrivi; ogni tratto ricorda il momento. Toccando un tratto riascolti da lì
var auRec=null,auPlay=null,auListen=false;
function auBtnUpd(){const b=document.getElementById('auBtn');if(!b)return;b.classList.toggle('rec',!!auRec);b.title=auRec?'Ferma la registrazione':'Registra mentre scrivi';
  const has=bk&&(bk.audio||[]).length;document.getElementById('auPl').hidden=!has||!!auRec}
async function auStart(){if(!navigator.mediaDevices||!window.MediaRecorder){toast('Questo browser non registra l’audio');return}
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(_){toast('Serve il permesso del microfono');return}
  const mt=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'',mr=new MediaRecorder(st,mt?{mimeType:mt}:undefined),ch=[];
  auRec={id:'r'+Date.now().toString(36),book:bk.id,pg:fp,t0:Date.now(),mr,st,ch};mr.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};mr.start(1000);auBtnUpd();toast('Registrazione avviata: scrivi pure, ogni tratto ricorda il momento')}
function auStop(){const r=auRec;if(!r)return;auRec=null;auBtnUpd();r.mr.onstop=async()=>{r.st.getTracks().forEach(t=>t.stop());const blob=new Blob(r.ch,{type:r.mr.mimeType||'audio/webm'});if(!blob.size){toast('Registrazione vuota');return}
    const m=await mediaPut(blob).catch(()=>null);const b=books.find(x=>x.id===r.book);if(!b||!m)return;(b.audio=b.audio||[]).push({id:r.id,m,pg:r.pg,date:today(),at:r.t0,dur:Date.now()-r.t0});save();auBtnUpd();toast('Registrazione salvata ('+auDur(Date.now()-r.t0)+')')};r.mr.stop()}
const auDur=ms=>{const s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
// lettore: barra in basso con le registrazioni dell'agenda
async function auOpen(rid,fromMs){const b=bk,R=(b.audio||[]).filter(x=>!x.del);if(!R.length)return;const r=R.find(x=>x.id===rid)||R.filter(x=>x.pg<=fp+per-1).pop()||R[R.length-1];
  let pl=document.getElementById('auPlayer');if(!pl){pl=el('div','au-pl');pl.id='auPlayer';document.body.append(pl)}pl.innerHTML='';
  if(auPlay&&auPlay.a){auPlay.a.pause();URL.revokeObjectURL(auPlay.a.src)}const blob=await mediaBlob(r.m);if(!blob){toast('Audio non disponibile su questo dispositivo');return}
  const a=new Audio(URL.createObjectURL(blob));auPlay={r,a};const pp=el('button','b','▶'),sl=el('input');sl.type='range';sl.min=0;sl.max=Math.round(r.dur/1000);sl.value=0;const tm=el('span','au-t','0:00 / '+auDur(r.dur));
  const sel=el('select');R.forEach((x,i)=>sel.append(new Option(fmtDate(x.date,{day:'numeric',month:'short'})+' · '+auDur(x.dur)+' · p.'+(x.pg+1),x.id,false,x.id===r.id)));sel.onchange=()=>auOpen(sel.value);
  const ls=el('button','b sm'+(auListen?' pri':''),'Tocca un tratto');ls.title='Tocca un tratto scritto durante la registrazione per ascoltare da quel momento';ls.onclick=()=>{auListen=!auListen;ls.classList.toggle('pri',auListen);toast(auListen?'Tocca un tratto della pagina':'Scrittura normale')};
  const del=el('button','b sm');del.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>';del.title='Elimina la registrazione';del.onclick=()=>{r.del=Date.now();save();auClose();auBtnUpd();toast('Registrazione eliminata',()=>{delete r.del;save();auBtnUpd()},'Annulla')};
  const x=el('button','b','✕');x.setAttribute('aria-label','Chiudi');x.onclick=auClose;pp.onclick=()=>{a.paused?a.play():a.pause()};
  a.onplay=()=>{pp.textContent='❚❚';auTick()};a.onpause=()=>{pp.textContent='▶';redraw()};a.onended=()=>{pp.textContent='▶';redraw()};
  a.ontimeupdate=()=>{sl.value=Math.round(a.currentTime);tm.textContent=auDur(a.currentTime*1000)+' / '+auDur(r.dur)};sl.oninput=()=>{a.currentTime=+sl.value;redraw()};
  pl.append(pp,sl,tm,sel,ls,del,x);if(fromMs!=null){a.currentTime=Math.max(0,fromMs/1000-1);a.play().catch(()=>{})}}
function auTick(){if(!auPlay||auPlay.a.paused)return;redraw();setTimeout(auTick,250)}
function auClose(){if(auPlay){auPlay.a.pause();URL.revokeObjectURL(auPlay.a.src)}auPlay=null;auListen=false;const pl=document.getElementById('auPlayer');if(pl)pl.remove();redraw()}
// durante l'ascolto i tratti non ancora "arrivati" restano chiari
function auAlpha(s){return auPlay&&s.au&&s.au.r===auPlay.r.id&&s.au.t>auPlay.a.currentTime*1000?.22:1}
// tocco su un tratto in modalità ascolto
function auTap(pg,q){const P=bk.pages[pg];if(!P)return false;let best=null,bd=24;for(const s of P.strokes){if(!s.au)continue;for(const p of s.pts){const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<bd){bd=d;best=s}}}
  if(!best){toast('Questo tratto non ha audio');return true}auOpen(best.au.r,best.au.t);return true}
(function(){const n=document.getElementById('nav');if(!n)return;const rb=el('button','b au-b');rb.id='auBtn';rb.setAttribute('aria-label','Registra audio mentre scrivi');rb.innerHTML='<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>';rb.onclick=()=>auRec?auStop():auStart();
  const pb=el('button','b');pb.id='auPl';pb.hidden=true;pb.setAttribute('aria-label','Ascolta le registrazioni');pb.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>';pb.onclick=()=>document.getElementById('auPlayer')?auClose():auOpen();
  n.insertBefore(pb,document.getElementById('insBtn'));n.insertBefore(rb,pb)})();
