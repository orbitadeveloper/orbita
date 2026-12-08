// impostazioni: tema
const THEMES=[
 {id:'orbita',n:'Orbita',d:'Chiaro, viola. Il tema originale.',c:['#ECEDF3','#FFFFFF','#6A5AE0','#14161D','#E4E6EE']},
 {id:'hud',n:'HUD ciano',d:'Blu notte, vetro trasparente, luce ciano.',c:['#040A14','rgba(9,28,50,.9)','#00D4FF','#E2F6FF','rgba(0,200,255,.3)']},
 {id:'oro',n:'Ciano e oro',d:'Grafite, azzurro e oro.',c:['#0A0E13','#121821','#E8B04B','#F1F4F8','#232B36'],k:'#6FE7F0'},
 {id:'chiaro',n:'Tecnico chiaro',d:'Stile tecnico su fondo chiaro.',c:['#EBF1F5','#FFFFFF','#0088B8','#0B1B26','#D3E0E8']},
 {id:'plancia',n:'Plancia',d:'Scuro, blocchi colorati numerati.',c:['#0F1218','#1A1F2A','#B9A6F2','#EEF2F7','#2A3140'],k:'#7FD1B9'}];
function applyTheme(id){if(!THEMES.find(t=>t.id===id))id='orbita';if(id==='orbita')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=id;
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=THEMES.find(t=>t.id===id).c[0]}
applyTheme(lsGet('orbita-tema','orbita'));
function themePrev(t){const p=el('div','thp');p.style.background=t.c[0];p.style.border='1px solid '+t.c[4];const r=el('i');r.style.background=t.c[1];r.style.border='1px solid '+t.c[4];
  const col=el('div'),h=el('b');h.style.background=t.c[3];h.style.width='55%';h.style.opacity='.85';const box=el('span');box.style.background=t.c[1];box.style.border='1px solid '+t.c[4];
  [40,70,30,90,55].forEach((v,i)=>{const e=el('em');e.style.height=v+'%';e.style.background=i===3?t.c[2]:(t.k||t.c[2]);if(i!==3)e.style.opacity='.75';box.append(e)});col.append(h,box);p.append(r,col);return p}
// impostazioni divise per argomento; il pannello a sinistra porta alle pagine
const SETS=[{id:'aspetto',t:'Aspetto',d:'Tema e animazioni'},{id:'scrittura',t:'Agenda e scrittura',d:'Barra degli strumenti e colori della penna'},
 {id:'drive',t:'Account e Drive',d:'Collegamento Google, salvataggio, file nei progetti'},{id:'avvisi',t:'Avvisi e guida',d:'Promemoria e suggerimenti'},
 {id:'dati',t:'Dati e spazio',d:'Archivio sul tablet, copie e esportazione'},{id:'info',t:'Informazioni',d:'Versione e aggiornamenti'}];
const setCur=()=>{const k=libTab.startsWith('s:')?libTab.slice(2):'aspetto';return SETS.find(x=>x.id===k)?k:'aspetto'};
function setPanel(P){P.append(el('h4',null,'Impostazioni'));for(const x of SETS)P.append(pItem(x.t,null,setCur()===x.id,()=>goSec('s:'+x.id)))}
// mattoni: riga con titolo, spiegazione e comando; interruttore; scelta a segmenti
function sRow(box,title,desc,...ctl){const r=el('div','st-r'),tx=el('div','st-tx');tx.append(el('b',null,title));if(desc)tx.append(el('span',null,desc));r.append(tx);const c=el('div','st-ctl');c.append(...ctl.filter(Boolean));r.append(c);box.append(r);return r}
function sSwitch(on,fn,label){const b=el('button','tg'+(on?' on':''));b.setAttribute('role','switch');b.setAttribute('aria-checked',on?'true':'false');b.setAttribute('aria-label',label||'');b.append(el('i'));b.onclick=()=>{fn(!on);renderLib()};return b}
function sSeg(opts,cur,fn){const g=el('div','seg st-seg');for(const[k,l]of opts){const b=el('button',(k===cur?'on':''),l);b.onclick=()=>{fn(k);renderLib()};g.append(b)}return g}
function sCard(body,title){const c=el('section','st-card');if(title)c.append(el('h3','st-h',title));body.append(c);return c}
function renderSettings(body,h1){const k=setCur(),S=SETS.find(x=>x.id===k);h1.textContent='Impostazioni';
  const tabs=el('div','st-tabs');for(const x of SETS){const b=el('button','b sm'+(x.id===k?' pri':''),x.t);b.onclick=()=>goSec('s:'+x.id);tabs.append(b)}body.append(tabs,el('p','lbl st-sub',S.d));
  if(k==='aspetto'){const cur=lsGet('orbita-tema','orbita'),c=sCard(body,'Tema');c.append(el('p','lbl','Le pagine delle agende restano sempre chiare, per leggere bene l’inchiostro.'));
    const g=el('div','thg');for(const t of THEMES){const b=el('button','thc'+(t.id===cur?' on':''));b.append(themePrev(t),el('strong',null,t.n),el('small',null,t.d));b.onclick=()=>{lsSet('orbita-tema',t.id);applyTheme(t.id);renderLib()};g.append(b)}c.append(g);
    const se=sCard(body,'Sezioni dell’app');se.append(el('p','lbl','Spegni le sezioni che non usi: spariscono dal menu, i dati restano e tornano quando le riaccendi. Agenda, Progetti e Impostazioni restano sempre.'));
    for(const[k,l,d]of SECS)sRow(se,l,d,sSwitch(!secOff().includes(k),v=>{const o=secOff().filter(x=>x!==k);if(!v)o.push(k);lsSet('orbita-sezioni-off',o);applySections()},l));
    const a=sCard(body,'Animazioni');sRow(a,'Stile delle animazioni','Aperture e chiusure di finestre e menu, cambio sezione, sfoglio delle pagine. Spente: più veloce sui dispositivi lenti.',
      sSeg([['holo','Olografiche'],['classic','Classiche'],['off','Spente']],animMode(),v=>{lsSet('orbita-anim',v==='off'?false:v);applyAnimPref();secAnim=true}))}
  if(k==='scrittura'){const c=sCard(body,'Barra degli strumenti');
    sRow(c,'Riduci la barra mentre scrivi','La barra mostra solo gli strumenti principali mentre scrivi e torna completa dopo qualche secondo. Spento: i tasti restano sempre al loro posto.',sSwitch(lsGet('orbita-barra-compatta',false)===true,v=>{lsSet('orbita-barra-compatta',v);if(!v)setCompact(false)},'Riduci la barra mentre scrivi'));
    sRow(c,'Posizione','Tieni premuto un punto vuoto della barra e trascinala; avvicinala a un bordo per agganciarla.',(()=>{const b=el('button','b sm','Rimetti al suo posto');b.onclick=()=>{try{localStorage.removeItem(BKEY);localStorage.removeItem(OKEY)}catch(_){}setDock(null);bar.classList.remove('placed','vert');bar.style.left='';bar.style.top='';toast('Barra riportata alla posizione iniziale')};return b})());
    const rc=sCard(body,'Riconoscimento della scrittura');
    sRow(rc,'Riconoscimento personalizzato','Tra le interpretazioni possibili sceglie quella con parole che Orbita conosce (progetti, contatti, note) e impara dalle tue correzioni. Le parole imparate restano nei tuoi dati.',sSwitch(recPers(),v=>lsSet('orbita-rec-pers',v),'Riconoscimento personalizzato'));
    {const M=learnMap(),ks=Object.keys(M);const box=el('div','rec-l');if(!ks.length)box.append(el('span','lbl','Nessuna parola imparata: correggi una trascrizione e Orbita se lo ricorda.'));
      for(const k of ks.sort()){const t=el('span','tag soft rec-w');t.append(el('s',null,k),document.createTextNode(' → '+M[k]+' '));const x=el('button','clr','×');x.setAttribute('aria-label','Dimentica '+k);x.onclick=()=>{const m=Object.assign({},learnMap());delete m[k];biz.learn=m;save();renderLib()};t.append(x);box.append(t)}
      const fg=el('button','b sm','Dimentica tutto');fg.hidden=!ks.length;fg.onclick=()=>{biz.learn={};save();renderLib();toast('Parole imparate cancellate')};sRow(rc,'Parole imparate ('+ks.length+')','Tocca × per togliere una correzione sbagliata.',fg);rc.append(box)}
    const p=sCard(body,'Colori della penna');p.append(el('p','lbl','I colori fissi più quelli che aggiungi con il “+” nella barra (fino a 6).'));const sw=el('div','st-sw');
    for(const x of COLORS){const d=el('span','sw');d.style.background=x;sw.append(d)}for(const x of penCust){const d=el('button','sw cust');d.style.background=x;d.title='Togli';d.setAttribute('aria-label','Togli colore '+x);d.onclick=()=>{penCust=penCust.filter(y=>y!==x);lsSet('orbita-penne',penCust);penColorsDraw();renderLib()};sw.append(d)}
    const add=el('button','sw sw-plus','+');add.setAttribute('aria-label','Aggiungi un colore');add.onclick=()=>askColor('#5B5BD6',n=>{if(!penCust.includes(n)&&!COLORS.includes(n)){penCust.push(n);if(penCust.length>6)penCust.shift();lsSet('orbita-penne',penCust);penColorsDraw()}renderLib()});sw.append(add);p.append(sw);
    if(penCust.length)p.append(el('p','lbl','Tocca un colore aggiunto per toglierlo.'))}
  if(k==='drive'){const c=sCard(body,'Account Google');const who=profile&&profile.email?profile.name+' · '+profile.email:(gisState==='ok'?'Non collegato':'Account di prova: i dati restano sul tablet');
    const lg=el('button','b sm pri',tok?'Ricollega':'Collega Google');lg.onclick=()=>document.getElementById('lgGo').click();const lo=el('button','b sm','Esci');lo.onclick=()=>document.getElementById('logout').click();
    sRow(c,who,tok?'Collegato: i dati si salvano su Google Drive, cartella Orbita.':'Collegati per salvare su Drive e usare Explorer, file e schemi.',lg,logged()?lo:null);
    const s=sCard(body,'Salvataggio');const st0=(document.querySelector('#syncLib span')||{}).textContent||'';const sv=el('button','b sm','Salva ora');sv.onclick=()=>{syncNow();toast('Salvataggio avviato')};
    sRow(s,'Stato',st0+(SY.updatedAt?' · ultima modifica '+new Date(SY.updatedAt).toLocaleString('it-IT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''),tok?sv:null);
    sRow(s,'Copie di sicurezza','Ogni giorno una copia completa in Orbita › Copie su Drive; si tengono le ultime 14.',SY.cpId&&tok?(()=>{const b=el('button','b sm','Apri Copie');b.onclick=()=>{exGo({id:SY.cpId,name:'Copie',path:[]})};return b})():null);
    const gc=sCard(body,'Google Calendar');if(gcalOn()){const s2=el('button','b sm','Sincronizza ora');s2.onclick=()=>gcalSync(true);const of=el('button','b sm','Scollega');of.onclick=gcalOff;sRow(gc,'Collegato','Gli appuntamenti di Orbita vanno sul tuo calendario Google principale e quelli presi su Google compaiono nel Calendario e nei cavalierini del diario.',s2,of)}
    else{const on=el('button','b sm pri','Collega');on.onclick=gcalConnect;sRow(gc,'Non collegato','Collega per vedere gli appuntamenti anche su Google Calendar (telefono, computer) e ricevere qui quelli presi lì. Google chiederà il permesso di gestire gli eventi del calendario.',tok?on:null)}
    const f=sCard(body,'File assegnati ai progetti');sRow(f,'Quando assegni un file dall’Explorer','Collega crea una scorciatoia nella cartella del progetto (consigliato): il file resta dov’è.',sSeg(Object.entries(FMODES).map(([a,b])=>[a,b.replace(' (scorciatoia)','')]),fileMode(),v=>lsSet('orbita-file-modo',v)))}
  if(k==='avvisi'){const c=sCard(body,'Promemoria degli obiettivi');sRow(c,'Richieste periodiche','Ti chiede di aggiornare i numeri degli obiettivi con il promemoria attivo. La frequenza si sceglie in ogni obiettivo.',sSwitch(lsGet('orbita-promemoria',true)!==false,v=>lsSet('orbita-promemoria',v),'Promemoria degli obiettivi'));
    const g=sCard(body,'Guida');sRow(g,'Suggerimenti alla prima visita','Un breve consiglio la prima volta che apri ogni sezione.',sSwitch(helpOn(),v=>lsSet('orbita-suggerimenti',v),'Suggerimenti'));
    const rv=el('button','b sm','Rivedi i suggerimenti');rv.onclick=()=>{lsSet('orbita-suggerimenti-visti',{});lsSet('orbita-suggerimenti',true);toast('I suggerimenti ricompariranno in ogni sezione');renderLib()};const og=el('button','b sm','Apri la Guida');og.onclick=()=>goSec('h');
    sRow(g,'Rivedi','Fa ricomparire tutti i suggerimenti, anche quelli già chiusi.',rv,og)}
  if(k==='dati'){const c=sCard(body,'Sul tablet');const pages=bookPool().reduce((t,b)=>t+written(b).length,0),items=projects.reduce((t,p)=>t+p.items.length,0);
    sRow(c,'Contenuto',books.length+' agende · '+pages+' pagine scritte · '+projects.length+' progetti · '+items+' note e attività');
    const sp=sRow(c,'Spazio usato','Calcolo…');if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().then(e=>{const mb=x=>(x/1048576).toFixed(x<1048576*10?1:0)+' MB';sp.querySelector('.st-tx span').textContent=mb(e.usage||0)+' su '+mb(e.quota||0)+' disponibili · archivio '+(ST.mode==='idb'?'interno (IndexedDB)':'di riserva')});
    const pr=sRow(c,'Protezione dei dati','Controllo…');if(navigator.storage&&navigator.storage.persisted)navigator.storage.persisted().then(v=>{pr.querySelector('.st-tx span').textContent=v?'Archivio protetto: il browser non lo cancella per liberare spazio.':'Il browser potrebbe liberare spazio cancellando l’archivio se il tablet è pieno. Le copie su Drive restano.';if(!v&&navigator.storage.persist){const b=el('button','b sm','Proteggi');b.onclick=()=>navigator.storage.persist().then(ok=>{toast(ok?'Archivio protetto':'Il browser non ha concesso la protezione: installa l’app per ottenerla');renderLib()});pr.querySelector('.st-ctl').append(b)}});
    const x=sCard(body,'Esportazione');const ex=el('button','b sm','Scarica copia completa');ex.onclick=()=>{const blob=new Blob([JSON.stringify({app:'Orbita',v:2,copy:today(),books,projects,folders,goals,contacts,invoices,biz,voice,appts,trash})],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Orbita copia '+today()+'.json';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)};
    sRow(x,'Copia sul dispositivo','Un file con tutti i tuoi dati (agende, progetti, contatti…), da conservare dove vuoi.',ex)}
  if(k==='info'){const c=sCard(body,'Orbita');const up=el('button','b sm pri','Controlla aggiornamenti');up.onclick=()=>{up.textContent='Aggiorno…';const go=()=>location.reload();if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration)navigator.serviceWorker.getRegistration().then(r=>r?r.update().finally(go):go()).catch(go);else go()};
    sRow(c,'Versione','Aggiornata al __ORBITA_VER__. Le novità arrivano da sole; il pulsante le scarica subito.',up);const nv=el('button','b sm','Novità');nv.onclick=()=>goSec('h:new');sRow(c,'Cosa c’è di nuovo','Le ultime funzioni aggiunte, nella Guida.',nv)}}
// sezioni dell'app che si possono spegnere
const SECS=[['in','Raccolta','Blocchi non smistati e note vocali'],['cal','Calendario','Appuntamenti e scadenze'],['g','Obiettivi','Traguardi e promemoria'],['tm','Tempo e fatture','Ore lavorate e prospetti'],['ct','Contatti','Aziende e persone'],['x','Explorer','File di Google Drive'],['h','Guida','Aiuto e novità']];
const secOff=()=>lsGet('orbita-sezioni-off',[]);
function applySections(){const off=secOff();document.querySelectorAll('.rail-b[data-sec]').forEach(b=>{b.hidden=off.includes(b.dataset.sec)});const vf=document.querySelector('.vfab');if(vf)vf.hidden=off.includes('in');
  if(view==='lib'&&off.includes(secOf(libTab)))goSec('p')}
applySections();
