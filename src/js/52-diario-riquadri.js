// riquadri della prima pagina di ogni giorno del diario: "Oggi festeggia perché…", "Oggi vivi per…" e "In programma"
const FRASI=['ogni piccolo passo di ieri ti ha portato fin qui.','sei ancora curioso, e la curiosità apre tutte le porte.','hai la possibilità di ricominciare da capo, adesso.','qualcuno è contento che tu esista.',
 'quello che oggi ti sembra difficile domani sarà un ricordo di cui sorridere.','hai già superato giornate peggiori di questa.','le idee migliori arrivano mentre lavori, non mentre aspetti.','una cosa fatta bene vale più di dieci rimandate.',
 'il tuo modo di vedere le cose è unico.','hai mani, testa e cuore: basta per costruire molto.','anche un giorno normale può diventare memorabile.','stai imparando qualcosa, anche quando non te ne accorgi.',
 'ogni cliente soddisfatto è una piccola vittoria.','la costanza batte il talento quando il talento si riposa.','hai tempo per una cosa importante: scegli quale.','il caffè è caldo e la giornata è tutta da scrivere.',
 'hai persone a cui vuoi bene e che ti vogliono bene.','un problema ben scritto è già mezzo risolto.','puoi chiedere aiuto, ed è una forma di forza.','la tua esperienza vale più di quanto pensi.',
 'oggi puoi fare felice qualcuno con poco.','ogni pagina bianca è un invito, non una minaccia.','il lavoro che fai lascia un segno nelle case delle persone.','sei più organizzato di ieri.',
 'riposarsi fa parte del lavoro.','le cose belle richiedono tempo, e tu lo stai dedicando.','hai già risolto il problema più difficile: cominciare.','una buona domanda vale una giornata di lavoro.',
 'ridere di un errore lo rende più piccolo.','la tua famiglia è una squadra.','ogni giorno ha almeno una cosa per cui dire grazie: trovala.','hai la libertà di scegliere come rispondere a ciò che succede.',
 'chi semina con pazienza raccoglie con gioia.','oggi puoi finire qualcosa che avevi lasciato a metà.','un “no” detto bene protegge i tuoi “sì” importanti.','la semplicità è una forma di eleganza.',
 'le tue mani sanno fare cose che altri sognano.','c’è sempre un modo migliore, e oggi puoi trovarlo.','sei la persona giusta per questo lavoro.','una passeggiata può schiarire qualsiasi idea.',
 'il meglio deve ancora venire.','hai energia per una sfida nuova.','i dettagli curati fanno la differenza, e tu li curi.','ogni ostacolo nasconde una soluzione creativa.',
 'puoi essere gentile anche quando sei di corsa.','ogni sera puoi dire: oggi ho fatto la mia parte.','hai un progetto che ti appassiona.','la fiducia si costruisce un giorno alla volta, come oggi.',
 'i sogni diventano piani quando li scrivi.','sei capace di cambiare idea, e questo è saggezza.','la tua casa è un posto dove tornare.','imparare dagli sbagli ti rende più forte.',
 'oggi puoi stupire qualcuno, anche te stesso.','il silenzio di un momento tranquillo è un regalo.','hai tutto ciò che serve per fare il prossimo passo.','la luce del mattino non chiede permesso: arriva.',
 'chi ti sta vicino conta su di te, e tu ci sei.','hai una storia che vale la pena raccontare.','ogni giorno è un buon giorno per fare ordine.','la gratitudine trasforma ciò che hai in abbastanza.'];
function fraseDi(d){let h=0;for(const ch of d)h=(h*31+ch.charCodeAt(0))>>>0;return FRASI[h%FRASI.length]}
function diaryFirst(b,i){const P=b.pages[i];return P&&P.date&&b.pages.findIndex(p=>p.date===P.date)===i}
function progOf(d){const A=[...apptsDay(d).map(a=>({t:a.start||'',ti:a.title,k:'a',o:a})),...extDay(d).map(x=>({t:x.start||'',ti:x.title+' ('+x.cal+')',k:'x',o:x,end:x.end}))],T=dueOn(d).map(x=>({t:x.it.dueTime||'',ti:itemTitle(x.it),k:'t',o:x,c:x.pr.color}));
  return[...A,...T].sort((a,b)=>(a.t||'99').localeCompare(b.t||'99'))}
// disposizione dei riquadri sulla pagina (coordinate della pagina)
function diaryLay(b,i,pw){if(!b||!b.diary||!diaryFirst(b,i))return null;const P=b.pages[i],W2=pw||PW,y=82,h=74,mid=W2/2;const L2={fest:{x:32,y,w:mid-38,h},vivi:{x:mid+6,y,w:W2-32-mid-6,h}};
  const R=progOf(P.date).filter(x=>!x.t);if(R.length){const n=Math.min(R.length,6),ph=30+n*22+(R.length>6?18:0);L2.prog={x:32,y:y+h+10,w:W2-64,h:ph,rows:R.slice(0,6),more:R.length-6}}
  const bottom=L2.prog?L2.prog.y+L2.prog.h:y+h;L2.top=Math.ceil((bottom+16-96)/30)*30+96;
  // orari sul margine sinistro: un'ora per riga, dalle 7 in poi finché c'è spazio
  const ph=(typeof PH!=='undefined'?PH:840),n=Math.min(15,Math.floor((ph-48-L2.top)/30));L2.hrs={top:L2.top,h0:7,n,ev:progOf(P.date).filter(x=>x.t)};return L2}
const yOfT=(H,t)=>{const m=hm(t);return H.top+(m-H.h0*60)/60*30};
function wrapLines(c,t,w){const out=[];let l='';for(const wd of t.split(' ')){const n=l?l+' '+wd:wd;if(c.measureText(n).width>w&&l){out.push(l);l=wd}else l=n}if(l)out.push(l);return out}
function drawDiaryBoxes(c,b,i,D){const P=b.pages[i];const box=(r,bg,bd)=>{c.beginPath();c.roundRect?c.roundRect(r.x,r.y,r.w,r.h,10):c.rect(r.x,r.y,r.w,r.h);c.fillStyle=bg;c.fill();c.strokeStyle=bd;c.lineWidth=1;c.stroke()};
  c.save();c.textAlign='left';c.textBaseline='alphabetic';
  box(D.fest,'#FFF6DD','#F0D78C');c.fillStyle='#8A6500';c.font='700 11px Inter,sans-serif';c.fillText('OGGI FESTEGGIA PERCHÉ…',D.fest.x+12,D.fest.y+19);
  c.fillStyle='#4A3A00';c.font='italic 500 13px Inter,sans-serif';wrapLines(c,fraseDi(P.date),D.fest.w-24).slice(0,3).forEach((l,k)=>c.fillText(l,D.fest.x+12,D.fest.y+38+k*16));
  box(D.vivi,'#E8F5EE','#A9D9BE');c.fillStyle='#1E7A48';c.font='700 11px Inter,sans-serif';c.fillText('OGGI VIVI PER…',D.vivi.x+12,D.vivi.y+19);
  if(P.vivi){c.fillStyle='#173F2A';c.font='500 14px Inter,sans-serif';wrapLines(c,P.vivi,D.vivi.w-24).slice(0,3).forEach((l,k)=>c.fillText(l,D.vivi.x+12,D.vivi.y+39+k*17))}
  else{c.fillStyle='#7FAF93';c.font='italic 13px Inter,sans-serif';c.fillText('Tocca qui e scrivi il tuo motivo',D.vivi.x+12,D.vivi.y+42)}
  if(D.hrs&&D.hrs.n>0){const H=D.hrs,pw=c.canvas.width/(c.getTransform().a||1);c.font='600 10px Inter,sans-serif';c.textAlign='left';
    const EV=H.ev.map(x=>{const y0=Math.max(H.top,yOfT(H,x.t)),en=x.k==='a'&&x.o.end?x.o.end:x.k==='x'&&x.end?x.end:null,y1=Math.min(H.top+H.n*30,en?yOfT(H,en):y0+(x.k==='a'?30:18));return{x,y0,y1:Math.max(y0+16,y1),en}}).filter(e=>e.y0<H.top+H.n*30).sort((a,b)=>a.y0-b.y0);
    const lanes=[];for(const e of EV){let l=lanes.findIndex(end=>end<=e.y0+1);if(l<0){l=lanes.length;lanes.push(0)}lanes[l]=e.y1;e.l=l}
    for(const e of EV){let g=1;for(const o of EV)if(o!==e&&o.y0<e.y1&&e.y0<o.y1)g=Math.max(g,Math.max(o.l,e.l)+1);e.g=g}
    const X0=70,WW=(PW||592)-32-X0;for(const e of EV){const x=e.x,w=WW/e.g,xx=X0+e.l*w,col=x.k==='a'?'#5B5BD6':x.k==='x'?'#8A90A0':(x.c||'#888');
      c.globalAlpha=.14;c.fillStyle=col;c.fillRect(xx,e.y0,w-3,e.y1-e.y0);c.globalAlpha=1;c.fillRect(xx,e.y0,4,e.y1-e.y0);
      c.save();c.beginPath();c.rect(xx,e.y0,w-4,e.y1-e.y0);c.clip();c.fillStyle=col;c.font='700 11px Inter,sans-serif';c.fillText((x.k==='t'?'⏰ ':'')+x.t+(e.en?'–'+e.en:''),xx+8,e.y0+12);
      if(e.y1-e.y0>=26||e.g===1){c.font='600 11px Inter,sans-serif';const tt=x.ti.slice(0,60);if(e.y1-e.y0>=26)c.fillText(tt,xx+8,e.y0+25);else c.fillText(tt,xx+8+c.measureText((x.k==='t'?'⏰ ':'')+x.t+(e.en?'–'+e.en:'')+'  ').width+30,e.y0+12)}c.restore()}
    c.font='600 10px Inter,sans-serif';c.fillStyle='#9AA0B2';for(let k=0;k<=H.n;k++)c.fillText(String(H.h0+k).padStart(2,'0')+':00',34,H.top+k*30-4);c.textAlign='left'}
  if(D.prog){const r=D.prog;box(r,'#EEF0FB','#C5CAF0');c.fillStyle='#4A37C9';c.font='700 11px Inter,sans-serif';c.fillText('IN PROGRAMMA',r.x+12,r.y+19);
    r.rows.forEach((x,k)=>{const yy=r.y+40+k*22;c.fillStyle=x.k==='a'?'#4A37C9':(x.c||'#888');c.beginPath();if(x.k==='a')c.rect(r.x+12,yy-8,8,8);else c.arc(r.x+16,yy-4,4,0,7);c.fill();
      c.fillStyle='#2A2E3A';c.font='600 13px Inter,sans-serif';c.fillText(x.t||'tutto il giorno',r.x+28,yy);c.font='13px Inter,sans-serif';c.fillText((x.k==='t'?'Scadenza: ':'')+x.ti.slice(0,60),r.x+130,yy)});
    if(r.more>0){c.fillStyle='#6A6F80';c.font='12px Inter,sans-serif';c.fillText('+ altre '+r.more,r.x+28,r.y+r.h-8)}}
  c.restore()}
// tocchi sui riquadri
function diaryTap(pg,q,ev){const D=diaryLay(bk,pg);if(!D)return false;const inR=r=>r&&q[0]>=r.x&&q[0]<=r.x+r.w&&q[1]>=r.y&&q[1]<=r.y+r.h;
  if(inR(D.vivi)){viviEdit(bk.pages[pg]);return true}if(inR(D.fest)){toast('Oggi festeggia perché '+fraseDi(bk.pages[pg].date));return true}
  if(D.hrs&&(q[0]<70||(ev&&ev.pointerType!=='pen'))&&q[1]>=D.hrs.top){for(const x of D.hrs.ev){const y0=yOfT(D.hrs,x.t),en=x.k==='a'&&x.o.end?yOfT(D.hrs,x.o.end):y0+(x.k==='a'?30:18);if(q[1]>=y0-4&&q[1]<=Math.max(en,y0+16)){if(x.k==='a')apptEdit(x.o);else if(x.k==='x')extShow(x.o);else openTask(x.o.pr,x.o.it);return true}}}
  if(inR(D.prog)){const k=Math.floor((q[1]-D.prog.y-26)/22),x=D.prog.rows[k];if(x){if(x.k==='a')apptEdit(x.o);else if(x.k==='x')extShow(x.o);else openTask(x.o.pr,x.o.it)}else{setView('lib');goSec('cal');calD=bk.pages[pg].date;calV='day';renderLib()}return true}return false}
function viviEdit(P){const bg=el('div','sheet-bg ap-bg'),sh=el('div','sheet ap-sh');bg.append(sh);sh.append(el('h3',null,'Oggi vivi per…'),el('p','lbl',fmtDate(P.date,{weekday:'long',day:'numeric',month:'long'})));
  const t=el('textarea');t.rows=3;t.maxLength=160;t.value=P.vivi||'';t.placeholder='Es. la cena con la mia famiglia, finire il progetto Rossi, la passeggiata col cane…';const f=el('label','ap-f');f.append(t);sh.append(f);
  const ft=el('div','ap-ft'),ca=el('button','b sm','Annulla'),ok=el('button','b sm pri','Salva');ft.append(el('span','grow'),ca,ok);sh.append(ft);const close=()=>animOut(bg,()=>bg.remove());bg._close=close;
  bg.onclick=e=>{if(e.target===bg)close()};ca.onclick=close;ok.onclick=()=>{P.vivi=t.value.trim();save();close();redraw();schedThumbs()};t.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ok.click()}};document.body.append(bg);setTimeout(()=>t.focus(),50)}
