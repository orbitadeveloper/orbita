// Calendario: appuntamenti, scadenze delle attività e giorni del diario. Viste mese, settimana, giorno. Kanban e attività ricorrenti
const GSET=['Lun','Mar','Mer','Gio','Ven','Sab','Dom'];
const aid=()=>'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const monday=iso=>{const[y,m,d]=iso.split('-').map(Number),x=new Date(y,m-1,d);x.setDate(d-((x.getDay()+6)%7));return isoD(x)};
// appuntamenti di un giorno, comprese le ripetizioni (ogni giorno, settimana, mese, anno) e tolte le date saltate
function recHits(a,d){if(!a.rec||!a.date||d<=a.date||(a.recEnd&&d>a.recEnd)||(a.exd||[]).includes(d))return false;const[y,m,g]=a.date.split('-').map(Number),[y2,m2,g2]=d.split('-').map(Number);
  if(a.rec==='day')return true;if(a.rec==='week')return new Date(y,m-1,g).getDay()===new Date(y2,m2-1,g2).getDay();if(a.rec==='month')return g===g2;if(a.rec==='year')return g===g2&&m===m2;return false}
const apptsDay=d=>appts.filter(a=>!a.del&&(a.date===d||recHits(a,d)));
function apptsOn(pre){const[y,m]=pre.split('-').map(Number),n=new Date(y,m,0).getDate(),r=[];for(let i=1;i<=n;i++){const d=pre+String(i).padStart(2,'0');for(const a of apptsDay(d))r.push({date:d,a})}return r}
const dueOn=d=>{const r=[];for(const pr of projects){if(pr.archived)continue;for(const it of pr.items)if(it.type==='attivita'&&it.due===d&&isOpen(pr,it))r.push({pr,it})}return r};
const hm=t=>{if(!t)return null;const[a,b]=t.split(':').map(Number);return a*60+(b||0)};
var calV=lsGet('orbita-cal-vista','month'),calD=today();
function calPanel(P){P.append(el('h4',null,'Calendario'));for(const[k,l]of[['month','Mese'],['week','Settimana'],['day','Giorno']])P.append(pItem(l,null,calV===k,()=>{calV=k;lsSet('orbita-cal-vista',k);renderLib()}));
  const n=el('button','pi add','+ Appuntamento');n.onclick=()=>apptEdit({date:calD});P.append(n);
  const up=appts.filter(a=>!a.del&&a.date>=today()).sort((a,b)=>(a.date+(a.start||'')).localeCompare(b.date+(b.start||''))).slice(0,6);if(up.length){P.append(el('span','psep','Prossimi'));for(const a of up)P.append(pItem(fmtDate(a.date,{day:'numeric',month:'short'})+' · '+(a.start?a.start+' ':'')+a.title,null,false,()=>{calD=a.date;calV='day';renderLib()}))}}
function renderCal(body,h1){h1.textContent='Calendario';const top=el('div','cl-top'),nav=el('div','cl-nav'),step=calV==='month'?'m':calV==='week'?7:1;
  const mv=d=>{if(step==='m'){const[y,m]=calD.split('-').map(Number);calD=isoD(new Date(y,m-1+d,1))}else calD=addDays(calD,d*step);renderLib()};
  const pv=el('button','b','‹'),nx=el('button','b','›'),td=el('button','b sm','Oggi');pv.setAttribute('aria-label','Precedente');nx.setAttribute('aria-label','Successivo');pv.onclick=()=>mv(-1);nx.onclick=()=>mv(1);td.onclick=()=>{calD=today();renderLib()};
  const[y,m]=calD.split('-').map(Number),ttl=calV==='month'?MESIL[m-1]+' '+y:calV==='week'?'Settimana del '+fmtDate(monday(calD),{day:'numeric',month:'long'}):fmtDate(calD,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  nav.append(pv,el('b','cl-t',ttl),nx,td);const sg=sSeg([['month','Mese'],['week','Settimana'],['day','Giorno']],calV,v=>{calV=v;lsSet('orbita-cal-vista',v)});const add=el('button','b sm pri','+ Appuntamento');add.onclick=()=>apptEdit({date:calD});
  top.append(nav,el('span','grow'),sg,add);if(typeof gcalBtn==='function')top.append(gcalBtn());body.append(top);
  if(calV==='month')calMonth(body);else if(calV==='week')calWeek(body);else calDay(body)}
function chipAppt(a){const c=el('button','cl-ch ap');c.append(el('b',null,a.start||''),el('span',null,a.title||'Appuntamento'));if(a.gid)c.classList.add('g');c.title=(a.start?a.start+(a.end?'–'+a.end:'')+' ':'')+a.title;
  if(a.rec)c.prepend(el('span',null,'↻'));c.onclick=e=>{e.stopPropagation();apptEdit(a)};c.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button)return;if(a.rec)return;dragTo(e,a.title,'[data-cday]',d=>{if(d&&d!==a.date){a.date=d;a.mod=Date.now();save();renderLib();toast('Spostato al '+fmtDate(d,{day:'numeric',month:'long'}))}})};return c}
function chipTask(x){const c=el('button','cl-ch tk');const d=el('span','pdot');d.style.background=x.pr.color;c.append(d);if(x.it.dueTime)c.append(el('b',null,x.it.dueTime));c.append(el('span',null,itemTitle(x.it)));c.title=x.pr.name+' · '+itemTitle(x.it);
  c.onclick=e=>{e.stopPropagation();openTask(x.pr,x.it)};c.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button)return;dragTo(e,itemTitle(x.it),'[data-cday]',d2=>{if(d2&&d2!==x.it.due){x.it.due=d2;save();renderLib();toast('Scadenza spostata al '+fmtDate(d2,{day:'numeric',month:'long'}))}})};return c}
function diaryDays(pre){const b=books.find(x=>x.id===DIARY),s=new Set();if(b)for(const p of b.pages)if(p.date&&p.date.startsWith(pre)&&pageHas(p))s.add(p.date);return s}
function calMonth(body){const[y,m]=calD.split('-').map(Number),first=isoD(new Date(y,m-1,1)),start=monday(first),g=el('div','cl-m'),pre=y+'-'+String(m).padStart(2,'0'),dd=diaryDays(pre),tdy=today();
  for(const n of GSET)g.append(el('div','cl-wd',n));
  for(let i=0;i<42;i++){const d=addDays(start,i);if(i>=35&&d.slice(0,7)!==pre)break;const c=el('div','cl-d'+(d.slice(0,7)!==pre?' out':'')+(d===tdy?' td':'')+(d===calD?' cur':''));c.dataset.cday=d;
    const hd=el('div','cl-dh');hd.append(el('b',null,String(+d.slice(8))));if(dd.has(d)){const di=el('button','cl-di','✎');di.title='Pagina del diario';di.onclick=e=>{e.stopPropagation();diaryGo(d)};hd.append(di)}c.append(hd);
    const A=apptsDay(d).sort((a,b)=>(a.start||'').localeCompare(b.start||'')),T=dueOn(d).sort((a,b)=>(a.it.dueTime||'').localeCompare(b.it.dueTime||'')),all=[...A.map(chipAppt),...extDay(d).map(chipExt),...T.map(chipTask)];all.slice(0,4).forEach(x=>c.append(x));if(all.length>4)c.append(el('span','cl-more','+'+(all.length-4)));
    c.onclick=()=>{calD=d;calV='day';renderLib()};g.append(c)}body.append(g)}
function calWeek(body){const s=monday(calD),w=el('div','cl-w'),H0=7,H1=22,tdy=today();const hc=el('div','cl-hc');hc.append(el('div','cl-hh'));for(let h=H0;h<H1;h++)hc.append(el('div','cl-hl',h+':00'));w.append(hc);
  for(let i=0;i<7;i++){const d=addDays(s,i),col=el('div','cl-wc'+(d===tdy?' td':''));const hd=el('button','cl-wh');hd.append(el('span',null,GSET[i]),el('b',null,String(+d.slice(8))));hd.onclick=()=>{calD=d;calV='day';renderLib()};
    const ad=el('div','cl-ad');ad.dataset.cday=d;for(const a of apptsDay(d).filter(a=>!a.start))ad.append(chipAppt(a));for(const x of extDay(d).filter(x=>!x.start))ad.append(chipExt(x));for(const x of dueOn(d).filter(x=>!x.it.dueTime))ad.append(chipTask(x));
    const gr=el('div','cl-g');gr.style.height=((H1-H0)*44)+'px';for(let h=H0;h<H1;h++){const sl=el('div','cl-sl');sl.style.top=((h-H0)*44)+'px';sl.onclick=()=>apptEdit({date:d,start:String(h).padStart(2,'0')+':00',end:String(h+1).padStart(2,'0')+':00'});gr.append(sl)}
    for(const x of extDay(d).filter(x=>x.start)){const st=Math.max(H0*60,hm(x.start)),en=Math.min(H1*60,hm(x.end)||st+60),b=el('button','cl-ev ext');b.style.top=((st-H0*60)/60*44)+'px';b.style.height=Math.max(22,(en-st)/60*44-2)+'px';b.append(el('b',null,x.start+(x.end?'–'+x.end:'')),el('span',null,x.title));b.title=x.cal;b.onclick=e=>{e.stopPropagation();extShow(x)};gr.append(b)}
    for(const a of apptsDay(d).filter(a=>a.start)){const st=Math.max(H0*60,hm(a.start)),en=Math.min(H1*60,hm(a.end)||st+60),b=el('button','cl-ev');b.style.top=((st-H0*60)/60*44)+'px';b.style.height=Math.max(22,(en-st)/60*44-2)+'px';
      b.append(el('b',null,a.start+(a.end?'–'+a.end:'')),el('span',null,a.title));if(a.gid)b.classList.add('g');b.onclick=e=>{e.stopPropagation();apptEdit(a)};gr.append(b)}
    for(const x of dueOn(d).filter(x=>x.it.dueTime)){const st=Math.max(H0*60,Math.min(H1*60-30,hm(x.it.dueTime))),b=el('button','cl-ev tk');b.style.top=((st-H0*60)/60*44)+'px';b.style.height='26px';b.style.borderLeft='4px solid '+x.pr.color;b.append(el('b',null,x.it.dueTime+' · '+itemTitle(x.it)));b.title=x.pr.name;b.onclick=e=>{e.stopPropagation();openTask(x.pr,x.it)};gr.append(b)}
    if(d===tdy){const n=new Date(),mn=n.getHours()*60+n.getMinutes();if(mn>H0*60&&mn<H1*60){const ln=el('div','cl-now');ln.style.top=((mn-H0*60)/60*44)+'px';gr.append(ln)}}
    col.append(hd,ad,gr);w.append(col)}body.append(w)}
function calDay(body){const d=calD,box=el('div','cl-day'),A=apptsDay(d).sort((a,b)=>(a.start||'').localeCompare(b.start||'')),T=dueOn(d);
  const di=el('button','b sm pri','✎ Apri la pagina del diario');di.onclick=()=>diaryGo(d);const na=el('button','b sm','+ Appuntamento');na.onclick=()=>apptEdit({date:d});const h=el('div','cl-dt');h.append(di,na);box.append(h);
  box.append(el('h3','year','Appuntamenti'));if(!A.length)box.append(el('p','lbl','Nessun appuntamento.'));for(const a of A){const r=el('button','cl-row');r.append(el('b',null,a.start?(a.start+(a.end?'–'+a.end:'')):'Tutto il giorno'),el('span',null,a.title));
    if(a.src){const s=el('span','tag soft','dal diario');r.append(s)}if(a.rec)r.append(el('span','tag soft','↻'));if(a.gid)r.append(el('span','tag soft','Google'));r.onclick=()=>apptEdit(a);box.append(r)}
  const X=extDay(d);if(X.length){box.append(el('h3','year','Altri calendari'));for(const x of X){const r=el('button','cl-row ext');r.append(el('b',null,x.start?(x.start+(x.end?'–'+x.end:'')):'Tutto il giorno'),el('span',null,x.title),el('span','lbl',x.cal));r.onclick=()=>extShow(x);box.append(r)}}
  box.append(el('h3','year','Attività in scadenza'));if(!T.length)box.append(el('p','lbl','Nessuna.'));for(const x of T.sort((a,b)=>(a.it.dueTime||'').localeCompare(b.it.dueTime||''))){const r=el('button','cl-row');const dt=el('span','pdot');dt.style.background=x.pr.color;r.append(dt,el('b',null,x.it.dueTime||'Tutto il giorno'),el('span',null,itemTitle(x.it)),el('span','lbl',x.pr.name));r.onclick=()=>openTask(x.pr,x.it);box.append(r)}
  body.append(box)}
// scheda appuntamento
function apptEdit(a0,onSaved){const isNew=!a0.id,a=Object.assign({title:'',date:today(),start:'',end:'',notes:'',pr:null},a0);const bg=el('div','sheet-bg ap-bg'),sh=el('div','sheet ap-sh');bg.append(sh);
  const f=(lab,inp)=>{const r=el('label','ap-f');r.append(el('span',null,lab),inp);sh.append(r);return inp},inp=(t,v)=>{const i=el('input');i.type=t;i.value=v||'';return i};
  sh.append(el('h3',null,isNew?'Nuovo appuntamento':'Appuntamento'));const ti=f('Titolo',inp('text',a.title));ti.placeholder='Es. Sopralluogo da Rossi';const da=f('Giorno',inp('date',a.date));
  const tr=el('div','ap-two'),s1=inp('time',a.start),s2=inp('time',a.end);const l1=el('label','ap-f');l1.append(el('span',null,'Inizio'),s1);const l2=el('label','ap-f');l2.append(el('span',null,'Fine'),s2);tr.append(l1,l2);sh.append(tr);
  s1.onchange=()=>{if(s1.value&&!s2.value){const t=hm(s1.value)+60;s2.value=String(Math.min(23,t/60|0)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}};
  const rr=el('select');rr.append(new Option('Non si ripete',''));for(const k in REC)rr.append(new Option(REC[k],k,false,a.rec===k));f('Ripeti',rr);
  const rm=el('select');for(const[v,l]of[['','Nessun promemoria'],['10','10 minuti prima'],['30','30 minuti prima'],['60','1 ora prima'],['1440','Il giorno prima']])rm.append(new Option(l,v,false,String(a.rem??(isNew?lsGet('orbita-promemoria-min',30):''))===v));f('Promemoria (notifica di Google Calendar)',rm);
  const G=[...(a.guests||[])],gw=el('div','ap-gs'),gd=()=>{gw.innerHTML='';for(const em of G){const c=contacts.find(x=>x.email===em),t=el('span','tag soft',(c?c.name:em)+' ');const x=el('button','clr','×');x.setAttribute('aria-label','Togli invitato');x.onclick=()=>{G.splice(G.indexOf(em),1);gd()};t.append(x);gw.append(t)}
    const ad=el('button','b sm','+ Invita');ad.onclick=e=>showMenu(e.currentTarget,m=>{const L=contacts.filter(c=>c.email&&!G.includes(c.email));if(!L.length)m.append(el('span','lbl mlab','Nessun contatto con email da invitare.'));for(const c of L)m.append(mItem(ctName(c)+' · '+c.email,()=>{G.push(c.email);hideMenu();gd()}))});gw.append(ad)};gd();f('Invitati (ricevono l’invito via email da Google)',gw);
  const mt=el('label','ap-chk'),mc=el('input');mc.type='checkbox';mc.checked=!!a.meet;mt.append(mc,document.createTextNode(' Aggiungi un link Google Meet'));sh.append(mt);if(a.meetUrl){const mo=el('a','b sm','Apri Google Meet');mo.href=a.meetUrl;mo.target='_blank';mo.rel='noopener';sh.append(mo)}
  if(!gcalOn())sh.append(el('p','lbl','Promemoria, inviti e Meet funzionano con Google Calendar collegato.'));
  const ps=el('select');ps.append(new Option('Nessun progetto',''));for(const p of projects.filter(p=>!p.archived))ps.append(new Option(p.name,p.id,false,p.id===a.pr));f('Progetto',ps);
  const no=el('textarea');no.rows=3;no.value=a.notes||'';f('Note',no);sh.append(el('p','lbl',a.start||isNew?'Lascia vuoti gli orari per un appuntamento di tutto il giorno.':''));
  if(a.src){const g=el('button','b sm','✎ Vai alla riga scritta');g.onclick=()=>{close();const s0=a.src,b=books.find(x=>x.id===s0.book);if(!b||b.diary){diaryGo(s0.date||a.date);return}bk=b;fp=Math.min(s0.pg||0,b.pages.length-1);b.fp=fp;setView('pages')};sh.append(g)}
  const ft=el('div','ap-ft'),del=el('button','b sm dang','Elimina'),ca=el('button','b sm','Annulla'),ok=el('button','b sm pri','Salva');if(!isNew)ft.append(del);ft.append(el('span','grow'),ca,ok);sh.append(ft);
  const close=()=>{animOut(bg,()=>bg.remove())};bg._close=close;bg.onclick=e=>{if(e.target===bg)close()};ca.onclick=close;
  ok.onclick=()=>{const t=ti.value.trim();if(!t){ti.focus();return}const o=isNew?{id:aid()}:a0;Object.assign(o,{title:t,date:da.value||today(),start:s1.value||'',end:s2.value&&s1.value?s2.value:'',notes:no.value,pr:ps.value||null,rec:rr.value||null,rem:rm.value===''?null:+rm.value,guests:G.slice(),meet:mc.checked,mod:Date.now()});
    if(isNew){if(a.src)o.src=a.src;appts.push(o)}save();close();if(view==='lib')renderLib();else redraw();if(onSaved)onSaved(o);toast(isNew?'Appuntamento aggiunto':'Appuntamento salvato')};
  del.onclick=()=>{a0.del=Date.now();a0.mod=Date.now();save();close();if(view==='lib')renderLib();else redraw();toast('Appuntamento eliminato',()=>{delete a0.del;a0.mod=Date.now();save();renderLib()},'Annulla')};
  document.body.append(bg);if(isNew)setTimeout(()=>ti.focus(),50)}
// attività ricorrenti: quando ne completi una, nasce la successiva
const REC={day:'Ogni giorno',week:'Ogni settimana',month:'Ogni mese',year:'Ogni anno'};
function recNext(d,ev){const[y,m,g]=d.split('-').map(Number);return ev==='day'?addDays(d,1):ev==='week'?addDays(d,7):ev==='month'?isoD(new Date(y,m,g)):isoD(new Date(y+1,m-1,g))}
function recCheck(){for(const pr of projects)for(const it of [...pr.items]){if(it.type!=='attivita'||!it.rec||it.recDone||isOpen(pr,it))continue;it.recDone=true;
  const n=JSON.parse(JSON.stringify(it));Object.assign(n,{dueTime:it.dueTime||'',id:'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),status:sts(pr)[0].id,due:recNext(it.due||today(),it.rec),spent:0,log:[],run:null,recDone:false,date:today()});
  delete n.done;for(const c of n.checks||[])for(const x of c.items||[])x.done=false;pr.items.splice(pr.items.indexOf(it),0,n);toast('Attività ricorrente: la prossima è il '+fmtDate(n.due,{day:'numeric',month:'long'}))}}
function recMenu(a,it,done){showMenu(a,m=>{m.append(el('span','lbl mlab','Ripeti l’attività'),mItem('Non si ripete',()=>{delete it.rec;hideMenu();save();done()},{on:!it.rec}));for(const k in REC)m.append(mItem(REC[k],()=>{it.rec=k;if(!it.due)it.due=today();hideMenu();save();done()},{on:it.rec===k}))})}
// Kanban del progetto
function kanban(pr,body){const S=sts(pr),wrap=el('div','kb');for(const s of S){const col=el('div','kb-col');col.dataset.kst=s.id;const h=el('div','kb-h');const d=el('span','pdot');d.style.background=s.color;
    const L2=pr.items.filter(i=>i.type==='attivita'&&stItem(pr,i).id===s.id);h.append(d,el('b',null,s.name),el('span','lbl',String(L2.length)));col.append(h);
    for(const it of L2){const c=el('div','kb-c');c.dataset.iid=it.id;c.append(el('b',null,itemTitle(it)));const ex=el('div','kb-x');if(it.due){const late=it.due<today()&&!s.closed;ex.append(el('span','tag'+(late?' late':' soft'),fmtDate(it.due,{day:'numeric',month:'short'})))}
      if(it.imp)ex.append(el('span','tag soft','Importante'));if(it.urgent)ex.append(el('span','tag late','Urgente'));if(it.rec)ex.append(el('span','tag soft','↻ '+REC[it.rec].toLowerCase()));if(ex.childNodes.length)c.append(ex);
      c.onclick=()=>openTask(pr,it);c.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button)return;dragTo(e,itemTitle(it),'[data-kst]',sid=>{if(sid&&sid!==it.status){it.status=sid;save();renderLib()}})};col.append(c)}
    const ad=el('button','kb-add','+ Aggiungi');ad.onclick=()=>{const n=newItem(pr,'attivita','',s.id);save();renderLib();setTimeout(()=>openTask(pr,n),60)};col.append(ad);wrap.append(col)}
  body.append(wrap)}
// rinominando un progetto si rinomina anche la sua cartella su Drive (subito, o al prossimo collegamento)
async function prFolderRename(pr){if(!pr.dfid)return;if(!tok){pr.dfRen=1;return}try{await gfetch(API+'/files/'+pr.dfid+'?fields=id',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:pr.name})});delete pr.dfRen;if(typeof EXC!=='undefined')EXC.clear();save()}catch(_){pr.dfRen=1}}
async function prFolderPending(){for(const pr of projects)if(pr.dfRen&&tok)await prFolderRename(pr)}

// eventi di altri calendari Google: solo da vedere (fasce grigie "occupato")
var EXT=lsGet('orbita-gcal-extcache',{});
const extDay=d=>{const r=[];for(const id in EXT){if(!lsGet('orbita-gcal-ext',[]).includes(id))continue;for(const e of EXT[id].ev||[])if(e.date===d)r.push(Object.assign({cal:EXT[id].name,col:EXT[id].color},e))}return r.sort((a,b)=>(a.start||'').localeCompare(b.start||''))};
function chipExt(x){const c=el('button','cl-ch ext');c.append(el('b',null,x.start||''),el('span',null,x.title));c.title=x.cal;c.onclick=e=>{e.stopPropagation();extShow(x)};return c}
function extShow(x){toast(x.title+' · '+(x.start?x.start+(x.end?'–'+x.end:''):'tutto il giorno')+' · '+x.cal)}
