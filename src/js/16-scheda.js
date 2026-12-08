// scheda attività in stile ClickUp
function cleanHtml(h){const d=document.createElement('div');d.innerHTML=h||'';d.querySelectorAll('script,style,iframe,object,embed,link,meta').forEach(n=>n.remove());
  d.querySelectorAll('*').forEach(n=>{for(const a of [...n.attributes])if(/^on/i.test(a.name)||/^(src|href)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value))n.removeAttribute(a.name)});return d.innerHTML}
const escH=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
function itemDesc(it){if(it.html)return it.html;const r=(it.text||'').split('\n').slice(1).filter(Boolean);return r.map(l=>'<p>'+escH(l)+'</p>').join('')}
function descPlain(it){if(it.html){const d=document.createElement('div');d.innerHTML=it.html;return d.textContent.trim()}return(it.text||'').split('\n').slice(1).join(' · ')}
function origin(it){if(!it.book)return'inserita a mano';const b=books.find(x=>x.id===it.book);return'dall’agenda «'+(b?b.title:'eliminata')+'», pag. '+((it.pg||0)+1)}
function whenOf(it){const d=fmtDate(it.date,{day:'numeric',month:'short',year:'numeric'});return it.ts?d+', '+new Date(it.ts).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}):d}
let tsEl=null;
function closeTask(){if(tsEl){const n=tsEl;tsEl=null;hideMenu();animOut(n,()=>n.remove());renderLib()}}
function openTask(pr,it){closeTask();const bg=el('div','sheet-bg tsheet-bg');tsEl=bg;bg._ids=[pr.id,it.id];bg.onclick=e=>{if(e.target===bg)closeTask()};
  const sh=el('div','tsheet');sh.setAttribute('role','dialog');sh.setAttribute('aria-label','Scheda attività');bg.append(sh);
  // intestazione
  const top=el('div','ts-top'),cr=crumbs(pr);cr.querySelectorAll('button').forEach(b=>{const f=b.onclick;b.onclick=()=>{closeTask();f&&f()}});
  const mb=el('button','b more2','⋯');mb.setAttribute('aria-label','Azioni');mb.onclick=e=>rowMenu(e.currentTarget,pr,it,null,true);
  const x=el('button','b more2','✕');x.setAttribute('aria-label','Chiudi');x.onclick=closeTask;top.append(cr,el('span','grow'),mb,x);sh.append(top);
  const body=el('div','ts-body'),main=el('div','ts-main'),side=el('div','ts-side');body.append(main,side);sh.append(body);
  // titolo
  const s0=stItem(pr,it),ti=el('textarea','ts-title');ti.rows=1;ti.value=itemTitle(it)==='Senza titolo'?'':itemTitle(it);ti.placeholder='Nome dell’attività';
  const fit=()=>{ti.style.height='auto';ti.style.height=ti.scrollHeight+'px'};ti.oninput=fit;
  ti.onchange=()=>{const old=(it.text||'').split('\n')[0],rest=(it.text||'').split('\n').slice(1);it.text=[ti.value.trim(),...(it.html?[]:rest)].join('\n').trim();if(it.clip)learnFix(((it.raw||'').split('\n')[0])||old,ti.value.trim());save()};
  ti.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ti.blur()}};main.append(ti);setTimeout(fit,0);
  // proprietà
  const props=el('div','ts-props');const row=(lab,node)=>{const r=el('div','tp');r.append(el('span','tp-l',lab),node);props.append(r)};
  const refresh=()=>{save();const y=main.scrollTop;openTask(pr,it);const m2=tsEl&&tsEl.querySelector('.ts-main');if(m2)m2.scrollTop=y};
  const sb=el('button','spill sbtn',s0.name);sb.style.background=s0.color;sb.onclick=e=>showMenu(e.currentTarget,m=>{for(const s of sts(pr))m.append(mItem(s.name,()=>{it.status=s.id;hideMenu();refresh()},{dot:s.color,on:it.status===s.id}))});row('Stato',sb);
  const wb=el('button','who wide'),WL=whoList(it);if(WL.length){wb.append(whoAvatars(WL),el('span',null,WL.join(', ')))}else{wb.innerHTML=USERPLUS;wb.append(el('span','lbl','Assegna'))}
  wb.onclick=e=>whoMenu(e.currentTarget,pr,it,()=>{hideMenu();refresh()});row('Assegnatario',wb);
  const dd=el('div','tp-v'),di=el('input','dpick');di.type='date';di.value=it.due||'';di.onchange=()=>{it.due=di.value||null;refresh()};
  const db=it.due?el('button','due'+(it.due<today()&&!s0.closed?' late':''),fmtDate(it.due,{weekday:'short',day:'numeric',month:'short'})):el('button','due-ic');if(!it.due){db.innerHTML=CAL;db.setAttribute('aria-label','Imposta scadenza')}
  db.onclick=()=>openPicker(di);dd.append(db,di);if(it.due){const c=el('button','clr','×');c.setAttribute('aria-label','Togli scadenza');c.onclick=()=>{it.due=null;it.dueTime='';refresh()};dd.append(c);const ti=el('input','dpick');ti.type='time';ti.value=it.dueTime||'';ti.onchange=()=>{it.dueTime=ti.value||'';refresh()};const tb=el('button','b sm due-t',it.dueTime?'ore '+it.dueTime:'Tutto il giorno');tb.title='Orario della scadenza';tb.onclick=()=>openPicker(ti);dd.append(tb,ti);if(it.dueTime){const c2=el('button','clr','×');c2.setAttribute('aria-label','Togli orario');c2.onclick=()=>{it.dueTime='';refresh()};dd.append(c2)}}row('Scadenza',dd);{const rb=el('button','b sm',it.rec?'↻ '+REC[it.rec]:'Non si ripete');rb.onclick=e=>recMenu(e.currentTarget,it,refresh);row('Ripeti',rb)}
  row('Priorità',flagPair(it,refresh,true));
  const ei=el('input','tin');ei.value=fmtMin(it.est);ei.placeholder='es. 2h 30m';ei.onchange=()=>{it.est=parseMin(ei.value);refresh()};row('Durata prevista',ei);
  const sp=el('div','tp-v'),rb=el('button','run'+(it.run?' on':''),it.run?'■':'▶');rb.setAttribute('aria-label',it.run?'Ferma timer':'Avvia timer');rb.onclick=()=>{toggleRun(it);refresh()};
  const sv=el('span','spent',fmtMin(spentNow(it))||'0m');if(it.run)sv.dataset.run=it.id;if(it.est&&spentNow(it)>it.est)sv.classList.add('over');
  const ad=el('input','tin add');ad.placeholder='+';ad.setAttribute('aria-label','Aggiungi tempo, es. 30m');ad.onchange=()=>{const v=parseMin(ad.value);it.spent=Math.max(0,(it.spent||0)+v);(it.log=it.log||[]).push({d:today(),m:v});refresh()};
  sp.append(rb,sv,el('span','lbl',it.est?'su '+fmtMin(it.est):''),ad);row('Tempo impiegato',sp);
  row('Creata',el('span','tp-v',whenOf(it)));
  const pv=el('div','tp-v prov');const bkk=it.book&&books.find(x=>x.id===it.book);
  if(it.book){const l1=el('div','prov-l');l1.append(el('span',null,'da agenda'));const chip=el('span','bchip',bkk?bkk.title:'agenda eliminata');if(bkk)chip.style.background=bkk.color;l1.append(chip);pv.append(l1);
    if(it.clip){const oc=el('canvas','it-orig');oc.hidden=true;drawClip(oc,it.clip,360,200);const l2=el('div','prov-a'),t=el('button','b sm','Mostra ritaglio');t.onclick=()=>{oc.hidden=!oc.hidden;t.textContent=oc.hidden?'Mostra ritaglio':'Nascondi ritaglio'};l2.append(t);
      if(bkk){const g=el('button','b sm','Vai all’agenda');g.onclick=()=>{tsEl&&tsEl.remove();tsEl=null;openItem(it)};l2.append(g)}pv.append(l2,oc)}}
  else pv.append(el('span',null,'inserita a mano'));
  row('Provenienza',pv);
  main.append(props);
  if(hasFig(it))main.append(el('h4','ts-h','Schema'),figBox(pr,it,620,360));
  // descrizione con editor
  main.append(el('h4','ts-h','Descrizione'));const tb=el('div','rt-bar'),ed=el('div','rt');ed.contentEditable='true';ed.innerHTML=cleanHtml(itemDesc(it));ed.setAttribute('aria-label','Descrizione');ed.dataset.ph='Scrivi i dettagli dell’attività…';
  let dT=0;const store=()=>{it.html=cleanHtml(ed.innerHTML);if(!it.html.replace(/<[^>]+>/g,'').trim()&&!ed.querySelector('table,li'))it.html='';it.text=(it.text||'').split('\n')[0];save()};
  ed.oninput=()=>{clearTimeout(dT);dT=setTimeout(store,700)};ed.onblur=store;
  const cmd=(c,v)=>{ed.focus();document.execCommand(c,false,v);store()};
  const B=(lab,title,fn,cls)=>{const b=el('button','rtb'+(cls?' '+cls:''));b.innerHTML=lab;b.title=title;b.setAttribute('aria-label',title);b.onmousedown=e=>e.preventDefault();b.onclick=fn;tb.append(b);return b};
  const fs=el('select','rt-sel');fs.setAttribute('aria-label','Stile del testo');[['p','Testo'],['h2','Titolo'],['h3','Sottotitolo']].forEach(([v,l])=>fs.append(new Option(l,v)));fs.onchange=()=>{cmd('formatBlock',fs.value);fs.value='p'};tb.append(fs);
  const sz=el('select','rt-sel');sz.setAttribute('aria-label','Dimensione');[['','Dimensione'],['2','Piccolo'],['3','Normale'],['4','Medio'],['5','Grande'],['6','Molto grande']].forEach(([v,l])=>sz.append(new Option(l,v)));sz.onchange=()=>{if(sz.value)cmd('fontSize',sz.value);sz.value=''};tb.append(sz);
  B('<b>B</b>','Grassetto',()=>cmd('bold'));B('<i>I</i>','Corsivo',()=>cmd('italic'));B('<u>U</u>','Sottolineato',()=>cmd('underline'));B('<s>S</s>','Barrato',()=>cmd('strikeThrough'));
  B('•≡','Elenco puntato',()=>cmd('insertUnorderedList'));B('1≡','Elenco numerato',()=>cmd('insertOrderedList'));
  B('▦','Inserisci tabella',()=>{const r=n=>'<tr>'+'<td><br></td>'.repeat(n)+'</tr>';cmd('insertHTML','<table class="rt-t"><tbody>'+r(3)+r(3)+r(3)+'</tbody></table><p><br></p>')});
  B('+riga','Aggiungi riga alla tabella',()=>{const s=getSelection(),td=s.anchorNode&&(s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentElement).closest('td');if(!td)return;const tr=td.parentElement,n=tr.cloneNode(true);n.querySelectorAll('td').forEach(c=>c.innerHTML='<br>');tr.after(n);store()},'sm');
  B('+col','Aggiungi colonna alla tabella',()=>{const s=getSelection(),td=s.anchorNode&&(s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentElement).closest('td');if(!td)return;const i=[...td.parentElement.children].indexOf(td);td.closest('table').querySelectorAll('tr').forEach(tr=>{const c=document.createElement('td');c.innerHTML='<br>';tr.children[i].after(c)});store()},'sm');
  B('⌫','Togli formattazione',()=>cmd('removeFormat'));
  main.append(tb,ed);
  const ckBox=el('div','ck');main.append(ckBox);renderChecklists(ckBox,pr,it);taskFilesBox(main,pr,it);
  // note collegate (a destra)
  side.append(el('h4','ts-h','Note'));const list=el('div','ts-notes');
  const notes=pr.items.filter(n=>n.type==='nota'&&n.parent===it.id).sort((a,b)=>(a.ts||Date.parse(a.date))-(b.ts||Date.parse(b.date)));
  if(!notes.length)list.append(el('p','lbl','Nessuna nota. Scrivine una qui sotto, oppure collega una nota del progetto.'));
  for(const n of notes){const c=el('div','tn-item'),h=el('div','tn-h');h.append(el('b',null,whenOf(n)),el('span','lbl',origin(n)));const m=el('button','b more2','⋯');m.setAttribute('aria-label','Azioni nota');h.append(el('span','grow'),m);
    const t=el('div','tn-t');withMentions(t,n.text||(n.clip?(n.trState==='fail'?'Trascrizione non riuscita':'Trascrizione in corso…'):''),pr);c.append(h,t);
    if(n.clip){if(n.text==null&&n.trState!=='fail'&&n.trState!=='empty')queueTr(n);const oc=el('canvas','it-orig');oc.hidden=true;drawClip(oc,n.clip,300,160);c.append(oc);
      m.onclick=e=>showMenu(e.currentTarget,mm=>{mm.append(mItem('Vai all’agenda',()=>{hideMenu();tsEl&&tsEl.remove();tsEl=null;openItem(n)}),mItem(oc.hidden?'Mostra originale':'Nascondi originale',()=>{hideMenu();oc.hidden=!oc.hidden}),mItem('Modifica',()=>{hideMenu();editText(t,n,true)}),mItem('Scollega dall’attività',()=>{n.parent=null;hideMenu();refresh()}))})}
    else m.onclick=e=>showMenu(e.currentTarget,mm=>{mm.append(mItem('Modifica',()=>{hideMenu();editText(t,n,true)}),mItem('Scollega dall’attività',()=>{n.parent=null;hideMenu();refresh()}))});
    list.append(c)}
  const others=pr.items.filter(n=>n.type==='nota'&&n.parent!==it.id);
  if(others.length){const lk=el('select','ts-link');lk.setAttribute('aria-label','Collega una nota esistente');lk.append(new Option('+ Collega una nota del progetto…',''));for(const n of others)lk.append(new Option((n.text||'Nota scritta a mano').split('\n')[0].slice(0,60),n.id));
    lk.onchange=()=>{const n=pr.items.find(x=>x.id===lk.value);if(n){n.parent=it.id;refresh()}};list.append(lk)}
  side.append(list);
  const chat=el('div','ts-chat'),ta=el('textarea');ta.rows=2;ta.placeholder='Scrivi una nota…';ta.setAttribute('aria-label','Nuova nota');const send=el('button','b pri','Invia');
  const post=()=>{const v=ta.value.trim();if(!v)return;const n=newItem(pr,'nota',v);n.parent=it.id;n.ts=Date.now();save();refresh();setTimeout(()=>{const l=tsEl&&tsEl.querySelector('.ts-notes');if(l)l.scrollTop=l.scrollHeight},30)};
  let men=null;const closeM=()=>{if(men){hideMenu();men=null}};
  const mention=()=>{const v=ta.value.slice(0,ta.selectionStart),m=v.match(/(^|\s)@([^\s@]*(?: [^\s@]*)?)$/);if(!m){closeM();return}
    const q=m[2].toLowerCase(),list=[...new Set([...people(pr),...contacts.map(c=>c.name)])].filter(n=>n.toLowerCase().split(/\s+/).some(w=>w.startsWith(q.split(' ')[0]))&&n.toLowerCase().startsWith(q.split(' ')[0])||n.toLowerCase().includes(q));
    if(!list.length){closeM();return}men={start:ta.selectionStart-m[2].length-1,list,i:0};
    const pick=n=>{const a=ta.value.slice(0,men.start),b=ta.value.slice(ta.selectionStart);ta.value=a+'@'+n+' '+b;const c=(a+'@'+n+' ').length;closeM();ta.focus();ta.setSelectionRange(c,c)};
    men.pick=pick;showMenu(ta,mm=>{mm.append(el('span','lbl mlab','Menziona'));list.forEach((n,k)=>{const b=mItem(n,()=>pick(n),{node:avatar(n),on:k===men.i});b.dataset.k=k;b.onmousedown=e=>e.preventDefault();mm.append(b)})})};
  const hl=()=>mPop.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',+b.dataset.k===men.i));
  ta.oninput=mention;ta.onclick=mention;
  send.onclick=post;ta.onkeydown=e=>{if(men){if(e.key==='ArrowDown'){e.preventDefault();men.i=(men.i+1)%men.list.length;hl();return}if(e.key==='ArrowUp'){e.preventDefault();men.i=(men.i-1+men.list.length)%men.list.length;hl();return}
      if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();men.pick(men.list[men.i]);return}if(e.key==='Escape'){e.preventDefault();closeM();return}}
    if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();post()}};chat.append(ta,send);side.append(chat);
  document.body.append(bg);setTimeout(()=>{list.scrollTop=list.scrollHeight},0)}


