// smistamento: blocchi della pagina assegnati ai progetti come note o attività
const GAP=40;let asgCtx=null,asgType='nota';
function sbox(pts){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of pts){if(p[0]<x0)x0=p[0];if(p[1]<y0)y0=p[1];if(p[0]>x1)x1=p[0];if(p[1]>y1)y1=p[1]}return{x0,y0,x1,y1}}
function isSep(b){const w=b.x1-b.x0,h=b.y1-b.y0;return w>PW*.45&&h<Math.max(18,w*.06)}
function detectBlocks(i){const P=page(i),its=P.strokes.map(s=>({s,b:sbox(s.pts)}));
  const seps=its.filter(o=>isSep(o.b)).map(o=>(o.b.y0+o.b.y1)/2).sort((a,b)=>a-b);
  const band=y=>{let k=0;for(const sy of seps)if(y>sy)k++;return k};
  const rest=its.filter(o=>!isSep(o.b)).sort((a,b)=>a.b.y0-b.b.y0),out=[];
  for(const o of rest){const bd=band((o.b.y0+o.b.y1)/2);let last=null;for(let j=out.length-1;j>=0;j--)if(out[j].band===bd){last=out[j];break}
    if(last&&o.b.y0<=last.y1+GAP){last.ids.push(o.s.id);last.x0=Math.min(last.x0,o.b.x0);last.x1=Math.max(last.x1,o.b.x1);last.y1=Math.max(last.y1,o.b.y1)}
    else out.push({band:bd,ids:[o.s.id],x0:o.b.x0,y0:o.b.y0,x1:o.b.x1,y1:o.b.y1})}
  const asg=P.asg||[],ign=P.ign||[];for(const b of out){b.asg=asg.find(a=>a.ids.some(id=>b.ids.includes(id)))||null;b.ign=!b.asg&&b.ids.every(id=>ign.includes(id))}return out}
// blocchi da non considerare (scarabocchi, prove, intestazioni)
function setIgnored(pg,ids,on){const P=page(pg);let ign=(P.ign||[]).filter(id=>!ids.includes(id));if(on){unassignIds(pg,ids);ign=ign.concat(ids)}if(ign.length)P.ign=ign;else delete P.ign}
function asgOf(P){return P.asg||[]}
function shiftS(s,dx,dy){s.pts.forEach(p=>{p[0]+=dx;p[1]+=dy});if(s.a){s.a[0]+=dx;s.a[1]+=dy;s.b[0]+=dx;s.b[1]+=dy}return s}
function newProject(name){return{id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name,color:COVERS[projects.length%COVERS.length],items:[]}}
function unassignIds(pg,ids){const P=page(pg);if(!P.asg)return;const keep=[];
  for(const a of P.asg){if(a.ids.some(id=>ids.includes(id))){const pr=projects.find(p=>p.id===a.pid);if(pr)pr.items=pr.items.filter(x=>x.id!==a.item)}else keep.push(a)}P.asg=keep}
function assign(pid){if(!asgCtx)return;const{pg,ids}=asgCtx,P=page(pg),pr=projects.find(p=>p.id===pid);if(!pr)return;
  unassignIds(pg,ids);if(P.ign)setIgnored(pg,ids,false);const ss=P.strokes.filter(s=>ids.includes(s.id));if(!ss.length){closeAsg();return}
  const bb=sbox(ss.flatMap(s=>s.pts)),pad=12;
  const clip={w:bb.x1-bb.x0+pad*2,h:bb.y1-bb.y0+pad*2,strokes:JSON.parse(JSON.stringify(ss)).map(s=>shiftS(s,pad-bb.x0,pad-bb.y0))};
  const it={id:'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),type:asgType,book:bk.id,pg,clip,cv:asgCv,date:today(),done:false};
  pr.items.unshift(it);(P.asg=P.asg||[]).push({ids:[...ids],pid,type:asgType,item:it.id});queueTr(it);
  closeAsg();sel=[];redraw();save();statEl.innerHTML=(asgType==='attivita'?'Attività':'Nota')+' aggiunta a <b>'+esc(pr.name)+'</b>'}
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const asgPop=document.getElementById('asgPop');
var asgCv='auto';
function openAsg(ctx,x,y){asgCtx=ctx;asgCv='auto';asgPop.querySelectorAll('[data-cv]').forEach(b=>b.classList.toggle('on',b.dataset.cv==='auto'));const P=page(ctx.pg),cur0=asgOf(P).find(a=>a.ids.some(id=>ctx.ids.includes(id)));
  if(cur0)asgType=cur0.type;asgPop.querySelectorAll('[data-ty]').forEach(b=>b.classList.toggle('on',b.dataset.ty===asgType));
  const L2=document.getElementById('asgList');L2.innerHTML='';
  if(!projects.length){const p=document.createElement('p');p.className='lbl';p.style.margin='4px 6px';p.textContent='Nessun progetto: creane uno qui sotto.';L2.append(p)}
  for(const pr of projects){const b=document.createElement('button');b.className='b asg-p'+(cur0&&cur0.pid===pr.id?' on':'');
    const d=document.createElement('span');d.className='pdot';d.style.background=pr.color;const t=document.createElement('span');t.textContent=pr.name;b.append(d,t);b.onclick=()=>assign(pr.id);L2.append(b)}
  document.getElementById('asgUn').hidden=!cur0;const ig=(P.ign||[]).length&&ctx.ids.every(id=>P.ign.includes(id));ctx.ign=ig;document.getElementById('asgIgn').textContent=ig?'Considera di nuovo come blocco':'Non è una nota: ignora';document.getElementById('asgName').value='';
  asgPop.classList.add('show');asgTypeUpd();const w=asgPop.offsetWidth,h=asgPop.offsetHeight;
  asgPop.style.left=Math.max(8,Math.min(window.innerWidth-w-8,x+12))+'px';asgPop.style.top=Math.max(8,Math.min(window.innerHeight-h-8,y-20))+'px'}
function closeAsg(){asgPop.classList.remove('show');asgCtx=null}
asgPop.querySelectorAll('[data-cv]').forEach(b=>b.onclick=()=>{asgCv=b.dataset.cv;asgPop.querySelectorAll('[data-cv]').forEach(x=>x.classList.toggle('on',x===b))});
asgPop.querySelectorAll('[data-ty]').forEach(b=>b.onclick=()=>{asgType=b.dataset.ty;asgPop.querySelectorAll('[data-ty]').forEach(x=>x.classList.toggle('on',x===b));asgTypeUpd()});
// tipo Appuntamento: niente progetto; nascono un appuntamento e la sua fascia nel diario
function asgTypeUpd(){const ap=asgType==='appuntamento';document.getElementById('asgApBox').hidden=!ap;for(const id of['asgList'])document.getElementById(id).hidden=ap;asgPop.querySelector('.asg-new').hidden=ap;asgPop.querySelector('.cv-l').hidden=ap;asgPop.querySelector('.cvseg').hidden=ap;asgPop.querySelector('.asg-h b').textContent=ap?'Appuntamento':'Sposta in progetto'}
document.getElementById('asgAp').onclick=async()=>{if(!asgCtx)return;const{pg,ids}=asgCtx,P=page(pg),ss=P.strokes.filter(s=>ids.includes(s.id)),base=P.date||today();closeAsg();toast('Leggo la scrittura…');
  let text='';try{text=(await transcribe(ss)).replace(/\n+/g,' ').trim()}catch(_){}const pa=parseAppt(text,base)||{date:base,start:'',end:'',title:text||''};
  apptEdit({title:pa.title==='Appuntamento'&&text?text:pa.title,date:pa.date,start:pa.start||'',end:pa.end||'',src:{book:bk.id,date:base,pg,ids}},a=>{P.ign=[...new Set([...(P.ign||[]),...ids])];save();redraw()})};
document.getElementById('asgAdd').onclick=()=>{const n=document.getElementById('asgName').value.trim();if(!n)return;const pr=newProject(n);projects.push(pr);save();assign(pr.id)};
document.getElementById('asgName').addEventListener('keydown',e=>{if(e.key==='Enter')document.getElementById('asgAdd').click()});
document.getElementById('asgUn').onclick=()=>{if(!asgCtx)return;unassignIds(asgCtx.pg,asgCtx.ids);closeAsg();redraw();save()};
document.getElementById('asgClose').onclick=closeAsg;
document.getElementById('asgIgn').onclick=()=>{if(!asgCtx)return;const{pg,ids,ign}=asgCtx;setIgnored(pg,ids,!ign);closeAsg();sel=[];redraw();save();statEl.textContent=ign?'Blocco di nuovo da smistare':'Blocco ignorato: non verrà più proposto come nota'};
document.getElementById('selMove').onclick=()=>{if(!sel.length)return;const r=selBar.getBoundingClientRect();openAsg({pg:selPg,ids:[...sel]},r.left,r.bottom+8)};
function sortTapAt(e){const h=hit(e);if(!h)return false;const q=h.q,b=detectBlocks(h.pg).find(B=>q[0]>B.x0-14&&q[0]<B.x1+14&&q[1]>B.y0-14&&q[1]<B.y1+14);
  if(!b){closeAsg();return true}openAsg({pg:h.pg,ids:b.ids},e.clientX,e.clientY);return true}
function drawSortOverlay(){for(const sl of slots()){const bl=detectBlocks(sl.pg);withPg(sl.pg,()=>{const k=L.k;
  for(const b of bl){if(b.ign){const x=b.x0-10,y=b.y0-10,w=b.x1-b.x0+20,hh=b.y1-b.y0+20;lctx.setLineDash([3,5]);lctx.lineWidth=1.5/k;lctx.strokeStyle='rgba(138,144,160,.7)';lctx.fillStyle='rgba(138,144,160,.10)';lctx.fillRect(x,y,w,hh);lctx.strokeRect(x,y,w,hh);
      lctx.setLineDash([]);lctx.beginPath();lctx.moveTo(x,y);lctx.lineTo(x+w,y+hh);lctx.moveTo(x+w,y);lctx.lineTo(x,y+hh);lctx.strokeStyle='rgba(138,144,160,.35)';lctx.stroke();lctx.font='600 12px Inter,sans-serif';lctx.fillStyle='rgba(92,98,115,.9)';lctx.fillText('Ignorato',x+6,y-6);continue}
    const pr=b.asg&&projects.find(p=>p.id===b.asg.pid),col=pr?pr.color:'#6A5AE0';
    lctx.setLineDash(pr?[]:[7/k*Math.min(k,1)+4,6]);lctx.lineWidth=2/k;lctx.strokeStyle=col;lctx.fillStyle=pr?col+'14':'rgba(106,90,224,.06)';
    const x=b.x0-10,y=b.y0-10,w=b.x1-b.x0+20,hh=b.y1-b.y0+20;lctx.fillRect(x,y,w,hh);lctx.strokeRect(x,y,w,hh);
    if(pr){lctx.setLineDash([]);lctx.font='600 14px Inter,sans-serif';const t=(b.asg.type==='attivita'?'Attività · ':'Nota · ')+pr.name,tw=lctx.measureText(t).width+16;
      lctx.fillStyle=col;lctx.fillRect(x,y-24,tw,22);lctx.fillStyle='#fff';lctx.fillText(t,x+8,y-8)}}})}}
function drawAsgBars(c,i){const P=bk.pages[i];if(!P||!P.asg)return;for(const a of P.asg){const pr=projects.find(p=>p.id===a.pid);if(!pr)continue;
  const ss=P.strokes.filter(s=>a.ids.includes(s.id));if(!ss.length)continue;const b=sbox(ss.flatMap(s=>s.pts));c.fillStyle=pr.color;c.fillRect(12,b.y0-4,5,b.y1-b.y0+8)}}
