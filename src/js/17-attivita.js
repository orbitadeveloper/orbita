// attività: stati, tabella stile ClickUp, note collegate
const STCOL=['#8A90A0','#D93A2B','#C9772B','#6A5AE0','#2F5BEA','#1E8A4C','#14161D'];
const FLAG='<svg viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',CAL='<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/></svg>',USERPLUS='<svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="4"/><path d="M3 21c1-4 4-6 7-6s6 2 7 6M19 8v6M16 11h6"/></svg>';
function defStatuses(){return[{id:'todo',name:'DA FARE',color:'#8A90A0',closed:false},{id:'wait',name:'IN ATTESA DI DETTAGLI',color:'#D93A2B',closed:false},{id:'fatto',name:'FATTO',color:'#6A5AE0',closed:false},{id:'compl',name:'COMPLETATO',color:'#1E8A4C',closed:true}]}
function sts(pr){if(!pr.statuses||!pr.statuses.length)pr.statuses=defStatuses();return pr.statuses}
function stItem(pr,it){const S=sts(pr);let s=S.find(x=>x.id===it.status);if(!s){s=it.done?(S.find(x=>x.closed)||S[S.length-1]):S[0];it.status=s.id}return s}
const isOpen=(pr,it)=>it.type==='attivita'&&!stItem(pr,it).closed;
const openCount=pr=>pr.items.filter(i=>isOpen(pr,i)).length;
function itemTitle(it){const t=(it.text||'').split('\n')[0];return t||(it.text==null&&it.clip?'Trascrizione in corso…':'Senza titolo')}
function fmtMin(m){m=Math.round(m||0);if(m<=0)return'';const h=Math.floor(m/60),r=m%60;return((h?h+'h ':'')+(r?r+'m':'')).trim()}
function parseMin(t){t=String(t||'').trim().toLowerCase().replace(',','.');if(!t)return 0;let x;
  if((x=t.match(/^(\d+(?:\.\d+)?)\s*h\s*(\d+)\s*m?$/)))return Math.round(+x[1]*60+ +x[2]);
  if((x=t.match(/^(\d+):(\d{1,2})$/)))return +x[1]*60+ +x[2];
  let m=0,ok=false;const h=t.match(/(\d+(?:\.\d+)?)\s*h/),mi=t.match(/(\d+(?:\.\d+)?)\s*m/);if(h){m+=+h[1]*60;ok=true}if(mi){m+=+mi[1];ok=true}
  if(!ok&&/^\d+(\.\d+)?$/.test(t))m=+t*60;return Math.round(m)}
const spentNow=it=>(it.spent||0)+(it.run?(Date.now()-it.run)/60000:0);
function allItems(){return projects.flatMap(p=>p.items)}
function stopRun(x){const m=(Date.now()-x.run)/60000;x.spent=(x.spent||0)+m;(x.log=x.log||[]).push({d:today(),m:Math.round(m*10)/10});x.run=null}
function toggleRun(it){if(it.run)stopRun(it);else{for(const x of allItems())if(x.run)stopRun(x);it.run=Date.now()}save();renderLib()}
setInterval(()=>{if(view!=='lib')return;document.querySelectorAll('.spent[data-run]').forEach(sp=>{const it=allItems().find(x=>x.id===sp.dataset.run);if(it)sp.textContent=fmtMin(spentNow(it))||'0m'})},15000);
function initials(n){return String(n).split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('')||'?'}
function colorFor(n){let h=0;for(const ch of String(n))h=(h*31+ch.charCodeAt(0))%360;return'hsl('+h+',45%,38%)'}
function avatar(n){const a=el('span','av2',initials(n));a.style.background=colorFor(n);a.title=n;return a}
function people(pr){if(!pr.people||!pr.people.length)pr.people=[profile&&profile.name?profile.name:'Io'];return pr.people}
function onDouble(node,fn){let t=0;node.addEventListener('pointerup',e=>{const n=Date.now();if(n-t<380){t=0;e.preventDefault();fn()}else t=n})}
function setType(pr,it,type){it.type=type;if(type==='attivita'){delete it.parent;stItem(pr,it)}else{for(const x of pr.items)if(x.parent===it.id)x.parent=null;if(it.run){it.spent=spentNow(it);it.run=null}}
  for(const b of books)for(const p of b.pages)for(const a of (p.asg||[]))if(a.item===it.id)a.type=type;save();renderLib()}
function delItem(pr,it){toTrash('item',it,trTitle(it),{pid:pr.id,kids:pr.items.filter(x=>x.parent===it.id).map(x=>x.id),asg:asgFind(a=>a.item===it.id)});pr.items=pr.items.filter(x=>x!==it);for(const x of pr.items)if(x.parent===it.id)x.parent=null;
  for(const b of books)for(const p of b.pages)if(p.asg)p.asg=p.asg.filter(a=>a.item!==it.id);save();renderLib()}
function newItem(pr,type,text,status){const it=freshItem({id:'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),type,book:null,pg:null,clip:null,text,date:today()});
  if(type==='attivita')it.status=status||sts(pr)[0].id;pr.items.unshift(it);save();return it}
// menu a comparsa
const mPop=document.getElementById('mPop');
function showMenu(anchor,build){mPop._hT=0;mPop._onHide=null;mPop.getAnimations&&mPop.getAnimations().forEach(a=>a.cancel());mPop.classList.remove('show','closing');void mPop.offsetWidth;mPop.innerHTML='';build(mPop);mPop.classList.add('show');const r=anchor.getBoundingClientRect(),m={width:mPop.offsetWidth,height:mPop.offsetHeight};
  mPop.style.left=Math.max(8,Math.min(innerWidth-m.width-8,r.left))+'px';const below=innerHeight-r.bottom-8,above=r.top-8;mPop.style.top=(m.height+6<=below||below>=above?Math.min(r.bottom+6,innerHeight-m.height-8):Math.max(8,r.top-m.height-6))+'px';mPop.style.transformOrigin=(m.height+6<=below||below>=above)?'top center':'bottom center'}
function hideMenu(){if(!mPop.classList.contains('show')||mPop._hT)return;if(mPop._onHide){const f=mPop._onHide;mPop._onHide=null;setTimeout(f,0)}if(!animOn()){mPop.classList.remove('show');return}mPop._hT=1;animOut(mPop,()=>{if(mPop._hT===1){mPop._hT=0;mPop.classList.remove('show')}})}
document.addEventListener('pointerdown',e=>{if(mPop.classList.contains('show')&&!mPop.contains(e.target))hideMenu()},true);
function mItem(label,fn,opt){const b=el('button','b mi'+(opt&&opt.on?' on':''));if(opt&&opt.dot){const d=el('span','pdot');d.style.background=opt.dot;b.append(d)}if(opt&&opt.node)b.append(opt.node);b.append(el('span',null,label));if(opt&&opt.color)b.style.color=opt.color;b.onclick=()=>{fn(b)};return b}
function statusMenu(a,pr,it,upd){showMenu(a,m=>{for(const s of sts(pr))m.append(mItem(s.name,()=>{if(upd)flipTo(pr,it,()=>{it.status=s.id});else{it.status=s.id;hideMenu();save();renderLib()}},{dot:s.color,on:it.status===s.id}));
  m.append(el('div','msep'),mItem('Gestisci stati…',()=>{hideMenu();openStDlg(pr)}))})}
// priorità: due bandierine indipendenti, Importante (arancione) e Urgente (rossa)
function flagPair(it,upd,labels){const w=el('span','flags');for(const[k,l,cls]of[['imp','Importante','imp'],['urgent','Urgente','']]){const on=!!it[k],b=el('button','flag'+(on?' on':'')+(cls?' '+cls:''));b.innerHTML=FLAG;b.setAttribute('aria-label',(on?'Togli ':'Segna ')+l.toLowerCase());b.title=l;b.setAttribute('aria-pressed',on);
  if(labels||on&&!labels&&false)b.append(el('span',null,l));b.onclick=e=>{e.stopPropagation();if(on)delete it[k];else it[k]=true;upd()};w.append(b)}return w}
const whoList=it=>Array.isArray(it.who)?it.who:it.who?[it.who]:[];
function whoAvatars(L){const w=el('span','avs');for(const n of L.slice(0,3))w.append(avatar(n));if(L.length>3)w.append(el('span','av2 more','+'+(L.length-3)));w.title=L.join(', ');return w}
// più assegnatari: tocca i nomi per aggiungerli o toglierli
function whoMenu(a,pr,it,upd){const fin=()=>{if(upd)upd();else{hideMenu();save();renderLib()}};const tg=n=>{const L=whoList(it).slice(),k=L.indexOf(n);if(k>=0)L.splice(k,1);else L.push(n);it.who=L.length?L:null;save();build()};
  const build=()=>showMenu(a,m=>{mPop._onHide=fin;const L=whoList(it);m.append(mItem('Nessuno',()=>{it.who=null;mPop._onHide=null;fin()},{on:!L.length}));
    const cl=contacts.find(c=>c.id===pr.client),rel=cl?contacts.filter(c=>c.id===cl.id||c.org===cl.id||(cl.org&&(c.org===cl.org||c.id===cl.org))||(cl.company&&c.company===cl.company)||(c.company&&(c.company===cl.name))):[];
    if(rel.length){m.append(el('span','lbl mlab','Contatti del cliente'));for(const c of rel)m.append(mItem(c.name,()=>tg(c.name),{node:ctAvatar(c,22),on:L.includes(c.name)}))}
    const ppl=[...new Set(people(pr).concat(L))].filter(n=>!rel.some(c=>c.name===n));if(ppl.length){m.append(el('span','lbl mlab','Persone del progetto'));for(const n of ppl)m.append(mItem(n,()=>tg(n),{node:avatar(n),on:L.includes(n)}))}
    m.append(mItem('+ Aggiungi altri…',()=>{mPop._onHide=null;hideMenu();pickContact(c=>{if(!people(pr).includes(c.name))pr.people.push(c.name);const L2=whoList(it);if(!L2.includes(c.name))it.who=L2.concat(c.name);fin()})}));
    const f=el('div','mnew'),i=el('input');i.placeholder='Aggiungi persona';i.maxLength=40;i.onkeydown=e=>{if(e.key==='Enter'&&i.value.trim()){const n=i.value.trim();if(!people(pr).includes(n))pr.people.push(n);if(!whoList(it).includes(n))tg(n);else build()}};f.append(i);m.append(f);
    const ok=el('button','b sm pri mdone','Fatto');ok.onclick=()=>{mPop._onHide=null;fin()};m.append(ok)});build()}
function rowMenu(a,pr,it,onEdit,inSheet){let arm=0;showMenu(a,m=>{if(it.type==='attivita'&&!inSheet)m.append(mItem('Apri scheda',()=>{hideMenu();openTask(pr,it)}));if(onEdit)m.append(mItem('Modifica',()=>{hideMenu();onEdit()}));m.append(mItem(it.type==='attivita'?'Trasforma in nota':'Trasforma in attività',()=>{hideMenu();if(inSheet)tsEl&&tsEl.remove(),tsEl=null;setType(pr,it,it.type==='attivita'?'nota':'attivita')}));
  if(it.clip){m.append(mItem('Vai all’agenda',()=>{hideMenu();if(tsEl){tsEl.remove();tsEl=null}openItem(it)}),mItem('Ritrascrivi',()=>{hideMenu();it.text=null;it.trState=null;queueTr(it);renderLib()}),mItem('Converti come…',()=>{showMenu(a,mm=>{mm.append(el('span','lbl mlab','Converti la nota scritta a mano'));for(const k in CVM)mm.append(mItem(CVM[k],()=>{hideMenu();it.cv=k;it.text=null;it.html='';it.trState=null;if(inSheet&&tsEl){tsEl.remove();tsEl=null}queueTr(it);renderLib();toast('Converto di nuovo: '+CVM[k].toLowerCase())},{on:(it.cv||'auto')===k}))})}))}
  m.append(el('div','msep'),mItem('Elimina',b=>{if(Date.now()-arm<2500){hideMenu();if(inSheet&&tsEl){tsEl.remove();tsEl=null}delItem(pr,it)}else{arm=Date.now();b.lastChild.textContent='Tocca ancora per eliminare'}},{color:'#C62828'}))})}
// colonne
const TCOLS=[{k:'name',l:'Nome',w:280,lock:true},{k:'status',l:'Stato',w:200},{k:'urgent',l:'Priorità',w:120},{k:'check',l:'Lista',w:80},{k:'due',l:'Scadenza',w:120},{k:'est',l:'Durata prevista',w:120},{k:'spent',l:'Tempo impiegato',w:170},{k:'who',l:'Assegnatario',w:110}];
var colCfg=lsGet('orbita-colonne',{hide:[],w:{}});
const visCols=()=>{const o=colCfg.order||[],L=TCOLS.filter(c=>c.lock||!colCfg.hide.includes(c.k));return L.sort((a,b)=>a.lock?-1:b.lock?1:(o.indexOf(a.k)+1||99)-(o.indexOf(b.k)+1||99))};
const colW=c=>colCfg.w[c.k]||c.w;
const gridTpl=()=>'56px '+visCols().map(c=>c.lock&&!colCfg.w[c.k]?'minmax('+c.w+'px,1fr)':colW(c)+'px').join(' ');
function gridMin(){return visCols().reduce((t,c)=>t+colW(c),0)+56}
function colMenu(a){showMenu(a,m=>{for(const c of TCOLS.filter(c=>!c.lock)){const on=!colCfg.hide.includes(c.k);m.append(mItem((on?'✓ ':'   ')+c.l,()=>{colCfg.hide=on?[...colCfg.hide,c.k]:colCfg.hide.filter(k=>k!==c.k);lsSet('orbita-colonne',colCfg);hideMenu();renderLib()},{on}))}
  m.append(el('div','msep'),mItem('Ripristina larghezze e ordine',()=>{colCfg.w={};delete colCfg.order;lsSet('orbita-colonne',colCfg);hideMenu();renderLib()}))})}
function startResize(e,c){e.preventDefault();e.stopPropagation();const x0=e.clientX,w0=colW(c);
  const mv=ev=>{colCfg.w[c.k]=Math.max(c.lock?200:80,Math.round(w0+ev.clientX-x0));document.querySelectorAll('.tt').forEach(t=>{t.style.setProperty('--cols',gridTpl());t.style.minWidth=gridMin()+'px'})};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);lsSet('orbita-colonne',colCfg)};addEventListener('pointermove',mv);addEventListener('pointerup',up)}
function openPicker(i){try{i.showPicker()}catch(_){i.focus();i.click()}}
function editText(node,it,multi){const ed=el(multi?'textarea':'input','tin-ed');ed.value=multi?(it.text||''):((it.text||'').split('\n')[0]||(it.clip?itemTitle(it):''));if(multi)ed.rows=4;node.replaceWith(ed);
  if(it.clip){const cv=el('canvas','it-orig ed-orig');drawClip(cv,it.clip,320,180);ed.after(cv)}ed.focus();if(ed.select)ed.select();
  const done=()=>{const v=ed.value.trim(),was=it.text||'';if(!multi&&!v&&!(it.text||'').trim()&&!it.clip){const pr=projects.find(p=>p.items.includes(it));if(pr)pr.items=pr.items.filter(x=>x!==it);save();renderLib();return}if(multi)it.text=v;else{const rest=(it.text||'').split('\n').slice(1);it.text=[v,...rest].join('\n').trim()}it.trState=it.text?null:'empty';if(it.clip&&(it.raw||was))learnFix(multi?(it.raw||was):((it.raw||was).split('\n')[0]),multi?it.text:it.text.split('\n')[0]);it.edited=true;save();renderLib()};
  if(multi){const bar=el('div','ed-act'),ca=el('button','b sm','Annulla'),ok=el('button','b sm pri','Salva');for(const b of[ca,ok])b.onpointerdown=e=>e.preventDefault();ca.onclick=()=>{if(!(it.text||'').trim()&&!it.clip&&!ed.value.trim()){const pr=projects.find(p=>p.items.includes(it));if(pr)pr.items=pr.items.filter(x=>x!==it);save()}renderLib()};ok.onclick=done;bar.append(el('span','lbl','Ctrl+Invio per salvare'),el('span','grow'),ca,ok);(ed.nextSibling&&ed.nextSibling.classList&&ed.nextSibling.classList.contains('ed-orig')?ed.nextSibling:ed).after(bar);
    ed.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();done()}if(e.key==='Escape')ca.click()};return}
  ed.onblur=done;ed.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ed.blur()}if(e.key==='Escape'){ed.onblur=null;if(!(it.text||'').trim()){const pr=projects.find(p=>p.items.includes(it));if(pr)pr.items=pr.items.filter(x=>x!==it);save()}renderLib()}}}
document.addEventListener('pointerdown',e=>{const a=document.activeElement;if(a&&(a.classList.contains('tin-ed')&&a.tagName==='INPUT'||a.matches('.tt-add input'))&&!a.contains(e.target)&&e.target!==a)a.blur()},true);
var collapsed={};
function taskRow(pr,it){const r=el('div','tt-row'),s=stItem(pr,it);r.dataset.row=it.id;markFresh(r,it.id);r.dataset.dtask=it.id;const upd=()=>{save();hideMenu();const n=taskRow(pr,it);r.replaceWith(n)};
  const mc=el('div','tt-c c-menu'),hd0=el('span','dh rh','⠿');hd0.setAttribute('aria-label','Trascina per cambiare ordine');hd0.title='Trascina per spostare';hd0.onpointerdown=e=>rowDrag(e,pr,it,r);mc.append(hd0);const m=el('button','b more2','⋯');m.setAttribute('aria-label','Azioni attività');m.onclick=e=>rowMenu(e.currentTarget,pr,it,()=>{const n=r.querySelector('.tname');if(n)editText(n,it,false)});mc.append(m);r.append(mc);
  for(const c of visCols()){const d=el('div','tt-c c-'+c.k);r.append(d);
    if(c.k==='name'){const ck=el('button','tck');ck.setAttribute('aria-label',s.closed?'Riapri':'Completa');ck.style.borderColor=s.color;if(s.closed){ck.style.background=s.color;ck.textContent='✓'}
      ck.onclick=()=>{const S=sts(pr);flipTo(pr,it,()=>{it.status=s.closed?S[0].id:(S.find(x=>x.closed)||S[S.length-1]).id})};
      const col=el('div','tn'),nm=el('div','tname'+(s.closed?' closed':''),itemTitle(it));nm.title='Tocca per aprire la scheda';nm.onclick=()=>openTask(pr,it);col.append(nm);
      const ex=el('div','tsub'),desc=descPlain(it).slice(0,140),nn=pr.items.filter(x=>x.type==='nota'&&x.parent===it.id).length;
      if(nn)ex.append(el('span','tag',nn+(nn===1?' nota':' note')));if(colCfg.hide.includes('check')){const cs=ckStats(it);if(cs.n)ex.append(el('span','tag soft','☑ '+cs.done+'/'+cs.n))}if(it.clip)ex.append(el('span','tag soft','✎ dal blocco'));if(ex.childNodes.length)col.append(ex);d.append(ck,col)}
    else if(c.k==='status'){const b=el('button','spill sbtn',s.name);b.style.background=s.color;b.onclick=e=>statusMenu(e.currentTarget,pr,it,upd);d.append(b)}
    else if(c.k==='urgent'){d.append(flagPair(it,upd))}
    else if(c.k==='check'){const cs=ckStats(it);if(cs.n){const t=el('span','ckcol'+(cs.done===cs.n?' ok':''),'☑ '+cs.done+'/'+cs.n);t.title=cs.done===cs.n?'Lista completata':'Elementi da completare: '+(cs.n-cs.done);d.append(t)}}
    else if(c.k==='due'){const di=el('input','dpick');di.type='date';di.value=it.due||'';di.onchange=()=>{it.due=di.value||null;upd()};
      let b;if(it.due){const late=it.due<today()&&!s.closed;b=el('button','due'+(late?' late':'')+(s.closed?' ok':''),fmtDate(it.due,{day:'numeric',month:'short'})+(it.dueTime?' · '+it.dueTime:''))}else{b=el('button','due-ic');b.innerHTML=CAL;b.setAttribute('aria-label','Imposta scadenza')}
      b.onclick=()=>openPicker(di);d.append(b,di);if(it.due){const x=el('button','clr','×');x.setAttribute('aria-label','Togli scadenza');x.onclick=()=>{it.due=null;it.dueTime='';upd()};d.append(x)}}
    else if(c.k==='est'){const i=el('input','tin');i.value=fmtMin(it.est);i.placeholder='—';i.setAttribute('aria-label','Durata prevista, es. 2h 30m');i.onchange=()=>{it.est=parseMin(i.value);upd()};d.append(i)}
    else if(c.k==='spent'){const b=el('button','run'+(it.run?' on':''),it.run?'■':'▶');b.setAttribute('aria-label',it.run?'Ferma timer':'Avvia timer');b.onclick=()=>toggleRun(it);
      const sp=el('span','spent',fmtMin(spentNow(it))||'0m');if(it.run)sp.dataset.run=it.id;
      const over=it.est&&spentNow(it)>it.est;if(over)sp.classList.add('over');
      const ad=el('input','tin add');ad.placeholder='+';ad.setAttribute('aria-label','Aggiungi tempo a mano, es. 30m');ad.onchange=()=>{const v=parseMin(ad.value);it.spent=Math.max(0,(it.spent||0)+v);(it.log=it.log||[]).push({d:today(),m:v});upd()};d.append(b,sp,ad)}
    else if(c.k==='who'){const b=el('button','who');const L=whoList(it);if(L.length)b.append(whoAvatars(L));else{b.innerHTML=USERPLUS;b.setAttribute('aria-label','Assegna')}b.onclick=e=>whoMenu(e.currentTarget,pr,it,upd);d.append(b)}}
  for(const c of r.children)c.dataset.dtask=it.id;return r}
function taskTable(pr,box,flt){const tasks=pr.items.filter(i=>i.type==='attivita'&&(!flt||flt(i)));
  const bar=el('div','tt-bar'),bAdd=el('button','b pri','+ Aggiungi attività');
  bAdd.onclick=()=>{const it=newItem(pr,'attivita','',sts(pr)[0].id);collapsed[pr.id+sts(pr)[0].id]=false;renderLib();setTimeout(()=>{const n=document.querySelector('.tt-row .tname');if(n)editText(n,it,false)},40)};
  const bCol=el('button','b sm','Colonne');bCol.onclick=e=>colMenu(e.currentTarget);const bSt=el('button','b sm','Gestisci stati');bSt.onclick=()=>openStDlg(pr);
  bar.append(bAdd,el('span','grow'),bCol,bSt);if(!flt)box.append(bar);
  const wrap=el('div','tt-wrap'),tbl=el('div','tt');tbl.style.setProperty('--cols',gridTpl());tbl.style.minWidth=gridMin()+'px';
  const hd=el('div','tt-row tt-head');hd.append(el('div','tt-c c-menu'));for(const c of visCols()){const h=el('div','tt-c',c.l),rz=el('span','rz');h.dataset.col=c.k;if(!c.lock){h.classList.add('col-dr');h.title='Trascina per spostare la colonna';h.onpointerdown=e=>{if(!e.target.classList.contains('rz'))colDrag(e,c,h)}}rz.setAttribute('aria-hidden','true');rz.onpointerdown=e=>startResize(e,c);h.append(rz);hd.append(h)}tbl.append(hd);
  for(const s of sts(pr)){const list=tasks.filter(t=>stItem(pr,t).id===s.id).sort((a,b)=>(a.ord??1e9)-(b.ord??1e9)||(b.urgent?1:0)-(a.urgent?1:0)||(b.imp?1:0)-(a.imp?1:0)||(a.due||'9').localeCompare(b.due||'9')),key=pr.id+s.id;
    if(flt&&!list.length)continue;const g=el('div','tt-group'),chev=el('button','chev',collapsed[key]?'▸':'▾');chev.setAttribute('aria-label',collapsed[key]?'Espandi':'Comprimi');chev.onclick=()=>{collapsed[key]=!collapsed[key];renderLib()};
    const pill=el('span','spill',s.name);pill.style.background=s.color;g.append(chev,pill,el('span','lbl',String(list.length)));tbl.append(g);
    if(collapsed[key])continue;for(const it of list)tbl.append(taskRow(pr,it));if(flt)continue;
    const add=el('div','tt-add'),inp=el('input');inp.placeholder='+ Aggiungi attività';inp.dataset.s=s.id;
    inp.onblur=()=>{if(inp.value.trim()){newItem(pr,'attivita',inp.value.trim(),s.id);renderLib()}};inp.onkeydown=e=>{if(e.key==='Enter'&&inp.value.trim()){const v=inp.value.trim();inp.value='';newItem(pr,'attivita',v,s.id);renderLib();setTimeout(()=>{const x=document.querySelector('.tt-add input[data-s="'+s.id+'"]');if(x)x.focus()},30)}};add.append(inp);tbl.append(add)}
  wrap.append(tbl);box.append(wrap)}
// stati personalizzati
const stDlg=document.getElementById('stDlg');let stPr=null;
function openStDlg(pr){stPr=pr;sts(pr);renderSt();stDlg.hidden=false}
function renderSt(){const L3=document.getElementById('stList');L3.innerHTML='';const S=sts(stPr);
  S.forEach((s,i)=>{const r=el('div','st-row'),cb=el('button','st-col');cb.style.background=s.color;cb.setAttribute('aria-label','Cambia colore');cb.onclick=()=>showMenu(cb,m=>{const cs=el('div','mcol');for(const c of STCOL){const x=el('button','sw'+(c===s.color?' on':''));x.style.background=c;x.setAttribute('aria-label','Colore stato');x.onclick=()=>{s.color=c;hideMenu();save();renderSt()};cs.append(x)}colorPlus(cs,'sw',STCOL,s.color,c=>{s.color=c;hideMenu();save();renderSt()});m.append(el('span','lbl mlab','Colore dello stato'),cs)});
    const n=el('input');n.value=s.name;n.maxLength=30;n.setAttribute('aria-label','Nome stato');n.onchange=()=>{s.name=n.value.trim().toUpperCase()||s.name;save();renderSt()};
    const lc=el('label','chk'),ck=el('input');ck.type='checkbox';ck.checked=!!s.closed;ck.onchange=()=>{s.closed=ck.checked;save()};lc.append(ck,document.createTextNode(' chiusa'));
    const up=el('button','b sm','↑');up.disabled=!i;up.setAttribute('aria-label','Sposta su');up.onclick=()=>{S.splice(i-1,0,S.splice(i,1)[0]);save();renderSt()};
    const del=el('button','b sm','✕');del.setAttribute('aria-label','Elimina stato');del.disabled=S.length<2;del.onclick=()=>{S.splice(i,1);for(const it of stPr.items)if(it.status===s.id)it.status=S[0].id;save();renderSt()};
    r.append(cb,n,lc,up,del);L3.append(r)})}
document.getElementById('stAdd').onclick=()=>{sts(stPr).push({id:'s'+Date.now().toString(36),name:'NUOVO STATO',color:STCOL[sts(stPr).length%STCOL.length],closed:false});save();renderSt()};
document.getElementById('stDone').onclick=()=>{animOut(stDlg,()=>stDlg.hidden=true);renderLib()};
stDlg.addEventListener('click',e=>{if(e.target===stDlg){animOut(stDlg,()=>stDlg.hidden=true);renderLib()}});
// note
function noteCard(pr,it){const c=el('div','it tx');c.dataset.iid=it.id;markFresh(c,it.id);
  const dh=el('span','dh nh','⠿ trascina su un’attività');dh.setAttribute('aria-label','Trascina la nota su un’attività');dh.onpointerdown=e=>dragTo(e,(it.text||'Nota').split('\n')[0].slice(0,40),'.tt-c[data-dtask]',tid=>{it.parent=tid;save();renderLib();statEl.textContent='Nota aggiunta all’attività'});c.append(dh);if(it.clip&&it.text==null&&it.trState!=='fail'&&it.trState!=='empty')queueTr(it);
  const txt=el('div','it-txt');
  if(it.text){const ls=it.text.split('\n');txt.append(el('b',null,ls[0]));if(ls.length>1)txt.append(el('p',null,ls.slice(1).join('\n')))}
  else txt.append(el('span','lbl',it.trState==='fail'?'Trascrizione non riuscita: controlla la connessione.':it.trState==='empty'?'Nessun testo. Usa ⋯ › Modifica per scriverlo.':it.clip?'Trascrizione in corso…':'Nota vuota. Usa ⋯ › Modifica.'));
  c.append(txt);if(hasFig(it))c.append(figBox(pr,it,260,170,true));
  const orig=el('canvas','it-orig');orig.hidden=true;if(it.clip){drawClip(orig,it.clip,260,150);c.append(orig)}
  const lk=el('div','lnk'),sl=el('select');sl.setAttribute('aria-label','Collega a un’attività');sl.append(new Option('Nessuna attività',''));
  for(const t of pr.items.filter(x=>x.type==='attivita'))sl.append(new Option(itemTitle(t).slice(0,60),t.id));sl.value=it.parent||'';sl.onchange=()=>{it.parent=sl.value||null;save();renderLib()};
  lk.append(el('span','lbl','Attività'),sl);c.append(lk);
  const f=el('div','it-f');f.append(el('span','tag','Nota'),el('span','lbl',fmtDate(it.date,{day:'numeric',month:'short'})));c.append(f);
  const ac=el('div','it-a'),bT=el('button','b sm','→ Attività');bT.onclick=()=>setType(pr,it,'attivita');ac.append(bT);
  if(it.clip){const bO=el('button','b sm','Originale');bO.onclick=()=>{orig.hidden=!orig.hidden;bO.classList.toggle('on',!orig.hidden)};const op=el('button','b sm','Apri pagina');op.onclick=()=>openItem(it);ac.append(bO,op)}
  const m=el('button','b sm','⋯');m.setAttribute('aria-label','Altre azioni');m.onclick=e=>rowMenu(e.currentTarget,pr,it,()=>editText(txt,it,true));ac.append(m);c.append(ac);return c}
function itemCard(it,pr){return noteCard(pr||projects.find(p=>p.items.includes(it)),it)}

let delPrArm=0;
function renderProject(body,pr){body.append(crumbs(pr));const h=el('div','proj-h');

  {const hh=el('div','proj-h2');hh.append(el('h3','year first','Attività · '+openCount(pr)+' aperte'));hh.append(sSeg([['table','Tabella'],['kanban','Kanban']],pr.view==='kanban'?'kanban':'table',v=>{pr.view=v;save()}));body.append(hh)}if(pr.view==='kanban')kanban(pr,body);else taskTable(pr,body);
  const showLk=lsGet('orbita-note-collegate',false),all=pr.items.filter(i=>i.type==='nota'),no=showLk?all:all.filter(i=>!i.parent||!pr.items.some(x=>x.id===i.parent)),nh=el('div','proj-h2');nh.append(el('h3','year','Note · '+no.length));
  const lkN=all.length-no.length+(showLk?all.filter(i=>i.parent&&pr.items.some(x=>x.id===i.parent)).length:0),tl=el('button','chip'+(showLk?' on':''),'Mostra anche collegate'+(lkN?' ('+lkN+')':''));tl.onclick=()=>{lsSet('orbita-note-collegate',!showLk);renderLib()};
  const an=el('button','b sm','+ Aggiungi nota');an.onclick=()=>{const n=newItem(pr,'nota','');n.ts=Date.now();save();renderLib();setTimeout(()=>{const t=document.querySelector('.items .it-txt');if(t)editText(t,n,true)},40)};nh.append(an,tl);body.append(nh);
  if(no.length){const g=el('div','items');no.forEach(i=>g.append(noteCard(pr,i)));body.append(g)}else body.append(el('p','empty','Nessuna nota.'));projFilesBox(body,pr)}
function renderLib(){const LB=document.getElementById('lib'),sy=LB.scrollTop,tw=document.querySelector('.tt-wrap'),sx=tw?tw.scrollLeft:0;renderLib0();secEnter();helpTipSoon();updInboxBadge();updGoalBadge();LB.scrollTop=sy;const tw2=document.querySelector('.tt-wrap');if(tw2)tw2.scrollLeft=sx}
function renderLib0(){const body=document.getElementById('libBody'),act=books.filter(b=>!b.archived),arc=books.filter(b=>b.archived);body.innerHTML='';
  if(libTab.startsWith('p:')&&!projects.find(p=>'p:'+p.id===libTab))libTab='p';
  renderPanel();const hMore=document.getElementById('hMore');hMore.hidden=true;const h1=document.querySelector('.lib-h h1'),hint=document.getElementById('libHint');hint.hidden=libTab!=='a';
  if(libTab==='a'){h1.textContent='Le tue agende';body.append(grid([...act].sort((a,b)=>(b.diary?1:0)-(a.diary?1:0)),true));return}
  if(libTab==='r'){h1.textContent='Archivio';
    if(!arc.length){body.append(el('p','empty','Nessuna agenda archiviata. Per archiviarne una, tienila premuta e scegli Archivia.'));return}
    const years=[...new Set(arc.map(bookYear))].sort().reverse();for(const y of years){body.append(el('h3','year',y),grid(arc.filter(b=>bookYear(b)===y),false))}return}
  if(libTab==='in'){renderInbox(body,h1);return}
  if(libTab==='g'){renderGoals(body,h1);return}
  if(libTab==='tm'){renderTime(body,h1);return}
  if(libTab.startsWith('dl:')){renderDrill(body,h1,libTab.slice(3));return}
  if(libTab==='ct'){renderContacts(body,h1);return}
  if(libTab.startsWith('g:')){const g=goals.find(x=>'g:'+x.id===libTab);if(g){renderGoal(body,h1,g);return}libTab='g';renderGoals(body,h1);return}
  if(libTab==='h'||libTab.startsWith('h:')){renderHelp(body,h1);return}
  if(libTab==='cal'){renderCal(body,h1);return}
  if(libTab==='s'||libTab.startsWith('s:')){renderSettings(body,h1);return}
  if(libTab==='t'){h1.textContent='Cestino';renderTrash(body);return}
  if(libTab==='x'){renderExplorer(body,h1);return}
  if(libTab==='p'){h1.textContent='Dashboard';renderDashboard(body);return}
  const pr=projects.find(p=>'p:'+p.id===libTab);h1.textContent='';const dt=el('span','pdot big');dt.style.background=pr.color;h1.append(el('span','h1k','Progetto'),el('span','h1t',pr.name),dt);{const c=contacts.find(x=>x.id===pr.client);if(c){const cb=el('button','b sm h1f h1c');cb.append(ctAvatar(c,18),el('span',null,c.name));cb.onclick=()=>ctEdit(c);h1.append(cb)}}const fb=el('button','b sm h1f','File su Drive');fb.onclick=()=>exOpenProject(pr);h1.append(fb);
  hMore.hidden=false;hMore.onclick=e=>projMenu(e.currentTarget,pr);renderProject(body,pr)}
function projMenu(a,pr){let arm=0;showMenu(a,m=>{{const c=contacts.find(x=>x.id===pr.client);m.append(mItem('Cliente: '+(c?c.name:'nessuno')+'…',()=>clientMenu(a,pr,renderLib),c?{dot:c.color}:undefined))}m.append(mItem('Esporta in PDF',()=>{hideMenu();exportProject(pr)}));m.append(mItem('Rinomina',()=>{hideMenu();const t=document.querySelector('.lib-h .h1t'),i=el('input','pname');i.value=pr.name;i.maxLength=50;t.replaceWith(i);i.focus();i.select();
      const ok=()=>{const old=pr.name;pr.name=i.value.trim()||pr.name;if(pr.name!==old)prFolderRename(pr);save();renderLib()};i.onblur=ok;i.onkeydown=e=>{if(e.key==='Enter')i.blur();if(e.key==='Escape'){i.onblur=null;renderLib()}}}));
  const cs=el('div','mcol');for(const c of COVERS){const b=el('button','sw'+(c===pr.color?' on':''));b.style.background=c;b.setAttribute('aria-label','Colore progetto');b.onclick=()=>{pr.color=c;hideMenu();save();renderLib()};cs.append(b)}colorPlus(cs,'sw',COVERS,pr.color,c=>{pr.color=c;hideMenu();save();renderLib()});
  m.append(el('span','lbl mlab','Colore'),cs,el('div','msep'));
  m.append(mItem('Elimina progetto',b=>{if(Date.now()-arm<2500){hideMenu();toTrash('project',pr,pr.name,{asg:asgFind(a=>a.pid===pr.id)});for(const bb of books)for(const p of bb.pages)if(p.asg)p.asg=p.asg.filter(x=>x.pid!==pr.id);projects.splice(projects.indexOf(pr),1);save();goSec('p')}else{arm=Date.now();b.lastChild.textContent='Tocca ancora: i blocchi tornano da smistare'}},{color:'#C62828'}))})}
window.addEventListener('resize',()=>{if(view==='lib')renderPanel()});

