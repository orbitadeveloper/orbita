const ckId=()=>'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function ckStats(it){const all=(it.checklists||[]).flatMap(c=>c.items);return{n:all.length,done:all.filter(x=>x.done).length}}
let ckHide=false;
function renderChecklists(box,pr,it){box.innerHTML='';if(!it.checklists)it.checklists=[];
  const st=ckStats(it),hd=el('div','ck-h'),ch=el('button','chev',box.dataset.closed?'▸':'▾');ch.setAttribute('aria-label','Mostra o nascondi');ch.onclick=()=>{box.dataset.closed=box.dataset.closed?'':'1';renderChecklists(box,pr,it)};
  const bar=el('span','ck-bar'),fill=el('span');fill.style.width=(st.n?st.done/st.n*100:0)+'%';bar.append(fill);
  const add=el('button','b sm','+ Lista');add.setAttribute('aria-label','Aggiungi lista di controllo');add.onclick=()=>{it.checklists.push({id:ckId(),name:'Checklist',items:[]});save();delete box.dataset.closed;renderChecklists(box,pr,it);const cs=box.querySelectorAll('.ck-card'),i=cs.length&&cs[cs.length-1].querySelector('.ck-add input');if(i)i.focus()};
  hd.append(ch,el('b',null,'Liste di controllo'),el('span','lbl',st.n?(st.n-st.done)+' in sospeso':''),bar,el('span','grow'),add);box.append(hd);
  if(box.dataset.closed)return;
  for(const cl of it.checklists){const card=el('div','ck-card'),ct=el('div','ck-title');const nm=el('span','ck-name',cl.name);onDouble(nm,()=>inlineName(nm,cl.name,v=>{cl.name=v;save()}));
    let arm=0;const del=el('button','b more2','⋯');del.setAttribute('aria-label','Opzioni lista');del.onclick=e=>showMenu(e.currentTarget,m=>{m.append(mItem('Rinomina',()=>{hideMenu();inlineName(nm,cl.name,v=>{cl.name=v;save();renderChecklists(box,pr,it)})}),
      mItem('Segna tutto fatto',()=>{cl.items.forEach(x=>x.done=true);hideMenu();save();renderChecklists(box,pr,it)}),
      mItem('Elimina lista',b=>{if(Date.now()-arm<2500){it.checklists=it.checklists.filter(x=>x!==cl);hideMenu();save();renderChecklists(box,pr,it)}else{arm=Date.now();b.lastChild.textContent='Tocca ancora per eliminare'}},{color:'#C62828'}))});
    ct.append(nm,el('span','grow'),del);card.append(ct);
    for(const x of cl.items){if(ckHide&&x.done)continue;const r=el('div','ck-row'+(x.done?' done':'')),cb=el('button','ck-cb'+(x.done?' on':''));cb.setAttribute('aria-label',x.done?'Segna da fare':'Segna fatto');cb.textContent=x.done?'✓':'';
      cb.onclick=()=>{x.done=!x.done;save();renderChecklists(box,pr,it)};
      const tx=el('input','ck-tx');tx.value=x.text;tx.setAttribute('aria-label','Elemento');tx.onchange=()=>{x.text=tx.value.trim()||x.text;save()};
      tx.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const n=card.querySelector('.ck-add input');if(n)n.focus()}};
      const wb=el('button','who sm2');if(x.who)wb.append(avatar(x.who));else{wb.innerHTML=USERPLUS;wb.setAttribute('aria-label','Assegna elemento')}
      wb.onclick=e=>showMenu(e.currentTarget,m=>{m.append(mItem('Nessuno',()=>{x.who=null;hideMenu();save();renderChecklists(box,pr,it)},{on:!x.who}));for(const n of people(pr))m.append(mItem(n,()=>{x.who=n;hideMenu();save();renderChecklists(box,pr,it)},{node:avatar(n),on:x.who===n}))});
      const xd=el('button','clr','×');xd.setAttribute('aria-label','Elimina elemento');xd.onclick=()=>{cl.items=cl.items.filter(y=>y!==x);save();renderChecklists(box,pr,it)};
      r.append(cb,tx,wb,xd);card.append(r)}
    const ar=el('div','ck-add'),ai=el('input');ai.placeholder='+ Aggiungi elemento';ai.setAttribute('aria-label','Aggiungi elemento');
    ai.onkeydown=e=>{if(e.key==='Enter'&&ai.value.trim()){cl.items.push({id:ckId(),text:ai.value.trim(),done:false});save();renderChecklists(box,pr,it);const cards=box.querySelectorAll('.ck-card'),i=[...cards][it.checklists.indexOf(cl)];if(i)i.querySelector('.ck-add input').focus()}};
    ar.append(ai);card.append(ar);box.append(card)}
  const ft=el('div','ck-foot');if(st.done){const hb=el('button','b sm',ckHide?'Mostra completati':'Nascondi completati');hb.onclick=()=>{ckHide=!ckHide;renderChecklists(box,pr,it)};ft.append(hb)}
  if(!it.checklists.length)ft.append(el('span','lbl','Nessuna lista. Tocca "+ Lista" per crearne una.'));box.append(ft)}

function withMentions(node,text,pr){const ns=people(pr).slice().sort((a,b)=>b.length-a.length);let rest=String(text);
  while(rest){let at=-1,who=null;for(const n of ns){const i=rest.indexOf('@'+n);if(i>=0&&(at<0||i<at)){at=i;who=n}}
    if(at<0){node.append(document.createTextNode(rest));break}node.append(document.createTextNode(rest.slice(0,at)));const m=el('span','mention','@'+who);m.style.color=colorFor(who);node.append(m);rest=rest.slice(at+who.length+1)}}
