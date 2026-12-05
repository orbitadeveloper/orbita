// promemoria degli obiettivi: ogni giorno/settimana/mese chiede di aggiornare i numeri (attivabili per obiettivo e in Impostazioni)
const REM_EVERY={day:'Ogni giorno',week:'Ogni settimana',month:'Ogni mese'};
function addDays(d,n){const[y,m,g]=String(d).slice(0,10).split('-').map(Number);return isoD(new Date(y,m-1,g+n))}
function remNext(g){const e=g.rem&&g.rem.every||'week';if(e==='day')return addDays(today(),1);if(e==='month'){const x=new Date(today());x.setMonth(x.getMonth()+1);return isoD(x)}return addDays(today(),7)}
function goalHist(g){if(!g.metric)return;const H=g.metric.hist=g.metric.hist||[],v=+g.metric.cur||0,last=H[H.length-1];if(last&&last.d===today())last.v=v;else H.push({d:today(),v});if(H.length>120)H.splice(0,H.length-120)}
const remOn=()=>lsGet('orbita-promemoria',true)!==false;
const goalsDue=()=>remOn()?goals.filter(g=>g.rem&&g.rem.on&&goalPct(g)<100&&(g.rem.next||today())<=today()):[];
function updGoalBadge(){const b=document.querySelector('.rail-b[data-sec=g]');if(!b)return;let n=b.querySelector('.rail-n');const c=goalsDue().length;if(!c){if(n)n.remove();return}if(!n){n=el('span','rail-n');b.append(n)}n.textContent=c}
function remBox(g){const b=el('div','g-box');const h=el('div','g-lh');h.append(el('h3','year first','Promemoria'),el('span','grow'));const on=!!(g.rem&&g.rem.on);const t=el('button','b sm'+(on?' pri':''),on?'Attivo':'Spento');
  t.onclick=()=>{g.rem=g.rem||{every:'week'};g.rem.on=!on;if(g.rem.on&&!g.rem.next)g.rem.next=today();save();renderLib()};h.append(t);b.append(h);
  if(!on){b.append(el('p','lbl','Attivalo per ricevere, all’apertura di Orbita, una richiesta periodica di aggiornare questo obiettivo.'));return b}
  const seg=el('div','seg in-seg');for(const[k,l]of Object.entries(REM_EVERY)){const x=el('button',(g.rem.every||'week')===k?'on':null,l);x.onclick=()=>{g.rem.every=k;save();renderLib()};seg.append(x)}b.append(seg);
  b.append(el('span','lbl',(g.rem.next||today())<=today()?'Da aggiornare oggi':'Prossima richiesta: '+new Date(g.rem.next).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})));
  if(!remOn())b.append(el('span','lbl g-warn','I promemoria sono spenti in Impostazioni.'));return b}
function spark(H){const w=240,h=46,vs=H.map(x=>x.v),mn=Math.min(...vs),mx=Math.max(...vs),r=mx-mn||1,pts=H.map((x,i)=>[(i/(H.length-1))*w,h-4-((x.v-mn)/r)*(h-8)]);const s=el('div','g-spark');
  s.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" style="fill:none;stroke:var(--vio);stroke-width:2;vector-effect:non-scaling-stroke"/></svg>';return s}
let remShown=false;
function remCheck(){if(remShown||view!=='lib'||tsEl||srchEl||vRec||document.querySelector('.sheet-bg:not([hidden])'))return;const g=goalsDue()[0];updGoalBadge();if(!g)return;remShown=true;
  const bg=el('div','sheet-bg'),sh=el('div','sheet ct-sheet rem-sheet');bg.append(sh);document.body.append(bg);const close=()=>{animOut(bg,()=>bg.remove());remShown=false;updGoalBadge();if(view==='lib')renderLib();setTimeout(remCheck,800)};
  const f=el('div','sh-form');sh.append(f);const hd=el('div','ct-hd');hd.append(ring(goalPct(g),64,g.color));const tx=el('div','ct-tx');tx.append(el('span','lbl','Aggiorna il tuo obiettivo'),el('b',null,g.name),el('span','g-due',dueTxt(g.due)));hd.append(tx);f.append(hd);
  let val=null;if(g.metric){const m=g.metric,r=el('div','g-mr'),mi=el('button','b','−'),pl=el('button','b','+');val=el('input');val.type='number';val.inputMode='decimal';val.value=+m.cur||0;val.style.textAlign='center';
    mi.onclick=()=>val.value=Math.max(0,(+val.value||0)-1);pl.onclick=()=>val.value=(+val.value||0)+1;r.append(el('span','lbl',(m.label||'Valore')+' attuale'),mi,val,pl,el('span','lbl','di '+m.target+' '+(m.unit||'')));f.append(r)}
  const open=g.steps.filter(s=>!s.done),cks=[];if(open.length){f.append(el('span','lbl','Hai completato qualche step?'));for(const s of open.slice(0,8)){const l=el('label','rem-st'),c=el('input');c.type='checkbox';cks.push([s,c]);l.append(c,el('span',null,s.text));f.append(l)}}
  const a=el('div','sh-act'),never=el('button','b','Non chiedere più'),later=el('button','b','Più tardi'),ok=el('button','b pri','Salva');
  never.onclick=()=>{g.rem.on=false;save();close()};later.onclick=()=>{g.rem.next=addDays(today(),1);save();close()};
  ok.onclick=()=>{if(val){g.metric.cur=+val.value||0;goalHist(g)}for(const[s,c]of cks)if(c.checked)s.done=true;g.rem.next=remNext(g);save();if(goalPct(g)>=100)toast('Obiettivo raggiunto!');else toast('Obiettivo aggiornato');close()};
  a.append(never,el('span','grow'),later,ok);f.append(a)}
setTimeout(remCheck,2500);setInterval(remCheck,30*60*1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(remCheck,1200)});
