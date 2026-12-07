// Obiettivi: traguardo con data, indicatore misurabile, step e collegamenti a progetti e attività
const gid=()=>'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function newGoal(name){return{id:gid(),name,color:COVERS[goals.length%COVERS.length],due:null,why:'',metric:null,steps:[],links:[],created:today()}}
function prProgress(pr){const T=pr.items.filter(i=>i.type==='attivita');if(!T.length)return 0;return T.filter(i=>stItem(pr,i).closed).length/T.length}
function goalParts(g){const P=[];for(const s of g.steps)P.push(s.done?1:0);
  for(const l of g.links){const pr=projects.find(p=>p.id===l.pid);if(!pr)continue;if(l.iid){const it=pr.items.find(i=>i.id===l.iid);if(it)P.push(stItem(pr,it).closed?1:0)}else P.push(prProgress(pr))}
  if(g.metric&&+g.metric.target)P.push(Math.max(0,Math.min(1,(+g.metric.cur||0)/(+g.metric.target))));return P}
function goalPct(g){const P=goalParts(g);return P.length?Math.round(P.reduce((a,b)=>a+b,0)/P.length*100):0}
function dueTxt(d){if(!d)return'Senza data';const n=Math.round((new Date(d)-new Date(today()))/864e5);return n===0?'Scade oggi':n>0?'Tra '+n+(n===1?' giorno':' giorni'):'Scaduto da '+(-n)+(n===-1?' giorno':' giorni')}
function ring(p,size,col){const r=size/2-6,C=2*Math.PI*r,w=el('div','g-ring');w.style.width=w.style.height=size+'px';
  w.innerHTML='<svg viewBox="0 0 '+size+' '+size+'"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" class="g-tr"/><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" class="g-pr" style="stroke:'+(col||'var(--vio)')+';stroke-dasharray:'+C+';stroke-dashoffset:'+C+'"/></svg>';
  const t=el('b','g-pc',p+'%');w.append(t);const c=w.querySelector('.g-pr');requestAnimationFrame(()=>requestAnimationFrame(()=>{c.style.strokeDashoffset=C*(1-p/100)}));if(p>=100)w.classList.add('full');return w}
function goalPanel(P){P.append(el('h4',null,'Obiettivi'),pItem('Tutti gli obiettivi',goals.length||null,libTab==='g',()=>goSec('g')));if(goals.length)P.append(el('span','psep','I tuoi obiettivi'));
  for(const g of goals)P.append(pItem(g.name,goalPct(g)+'%',libTab==='g:'+g.id,()=>goSec('g:'+g.id),g.color));
  const nb=el('button','pi add','+ Nuovo obiettivo');nb.onclick=goalCreate;P.append(nb)}
function goalCreate(){const g=newGoal('Nuovo obiettivo');goals.push(g);save();goSec('g:'+g.id);setTimeout(()=>{const t=document.querySelector('.g-name');if(t){t.focus();document.execCommand&&document.execCommand('selectAll')}},120)}
function renderGoals(body,h1){h1.textContent='Obiettivi';const top=el('div','dash-top');const nb=el('button','b sm pri','+ Nuovo obiettivo');nb.onclick=goalCreate;top.append(nb,el('span','lbl','Definisci un traguardo, gli step per arrivarci e collega progetti e attività: l’avanzamento si aggiorna da solo.'),el('span','grow'));body.append(top);
  if(!goals.length){const e=el('div','in-empty');e.innerHTML='<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26"/><circle cx="32" cy="32" r="16"/><circle cx="32" cy="32" r="5"/></svg>';e.append(el('b',null,'Nessun obiettivo'),el('span','lbl','Per esempio “Lanciare lo shop entro marzo” o “10 nuovi clienti entro giugno”.'));body.append(e);return}
  const g0=el('div','g-grid');goals.forEach((g,k)=>{const p=goalPct(g),c=el('button','g-card'+(p>=100?' done':''));c.style.setProperty('--i',k);c.style.setProperty('--gc',g.color);
    const tx=el('div','g-tx');tx.append(el('b',null,g.name));const due=el('span','g-due'+(g.due&&g.due<today()&&p<100?' late':''),dueTxt(g.due));
    const n=g.steps.length,d=g.steps.filter(s=>s.done).length,info=[n?d+'/'+n+' step':'',g.links.length?g.links.length+(g.links.length===1?' collegamento':' collegamenti'):''].filter(Boolean).join(' · ');tx.append(due,el('span','lbl',info||'Aggiungi step o collegamenti'));
    if(g.metric&&+g.metric.target){const m=el('div','g-mb'),f=el('i');f.style.width=Math.min(100,(+g.metric.cur||0)/(+g.metric.target)*100)+'%';m.append(f);tx.append(m,el('span','lbl',(g.metric.label||'Indicatore')+': '+(+g.metric.cur||0)+' / '+g.metric.target+' '+(g.metric.unit||'')))}
    c.append(ring(p,92,g.color),tx);c.dataset.gord=g.id;c.onclick=()=>goSec('g:'+g.id);c.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button)return;dragTo(e,g.name,'[data-gord]',id=>{if(!id||id===g.id)return;const to=goals.findIndex(x=>x.id===id);goals.splice(goals.indexOf(g),1);goals.splice(to,0,g);save();renderLib();toast('Obiettivo spostato')})};g0.append(c)});body.append(g0)}
function renderGoal(body,h1,g){h1.textContent='';const dt=el('span','pdot big');dt.style.background=g.color;h1.append(el('span','h1k','Obiettivo'),el('span','h1t',g.name),dt);
  const p=goalPct(g),wrap=el('div','g-det'),L=el('div','g-left'),Rr=el('div','g-right');
  // sinistra: anello, nome, data, perché, indicatore
  const rg=ring(p,170,g.color);L.append(rg);
  const nm=el('div','g-name');nm.contentEditable='true';nm.textContent=g.name;nm.onblur=()=>{const v=nm.textContent.trim()||'Obiettivo';if(v!==g.name){g.name=v;save();renderLib()}};nm.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();nm.blur()}};L.append(nm);
  const row=(lab,n)=>{const r=el('div','g-row');r.append(el('span','lbl',lab),n);return r};
  const dd=el('input');dd.type='date';dd.value=g.due||'';dd.onchange=()=>{g.due=dd.value||null;save();renderLib()};L.append(row('Data obiettivo',dd),el('span','g-due'+(g.due&&g.due<today()&&p<100?' late':''),dueTxt(g.due)));
  const cl=el('div','g-cols');for(const c of COVERS){const b=el('button','g-col'+(c===g.color?' on':''));b.style.background=c;b.setAttribute('aria-label','Colore');b.onclick=()=>{g.color=c;save();renderLib()};cl.append(b)}colorPlus(cl,'g-col',COVERS,g.color,c=>{g.color=c;save();renderLib()});L.append(row('Colore',cl));
  const why=el('textarea','g-why');why.placeholder='Perché è importante per te?';why.value=g.why||'';why.onchange=()=>{g.why=why.value;save()};L.append(why);
  const mb=el('div','g-box');mb.append(el('h3','year first','Indicatore misurabile'));
  if(!g.metric){const a=el('button','b sm','+ Aggiungi indicatore');a.onclick=()=>{g.metric={label:'Clienti',cur:0,target:10,unit:''};save();renderLib()};mb.append(el('p','lbl','Un numero da raggiungere, per esempio 10 clienti o 5.000 €.'),a)}
  else{const m=g.metric,f=(k,ph,w)=>{const i=el('input');i.value=m[k]??'';i.placeholder=ph;if(w)i.style.width=w;i.onchange=()=>{m[k]=k==='label'||k==='unit'?i.value:(+i.value||0);if(k==='cur')goalHist(g);save();renderLib()};return i};
    const r1=el('div','g-mr');r1.append(f('label','Cosa misuri'),f('unit','unità','70px'));const r2=el('div','g-mr'),mi=el('button','b sm','−'),pl=el('button','b sm','+'),cur=f('cur','0','70px');cur.inputMode='decimal';
    mi.onclick=()=>{m.cur=Math.max(0,(+m.cur||0)-1);goalHist(g);save();renderLib()};pl.onclick=()=>{m.cur=(+m.cur||0)+1;goalHist(g);save();renderLib()};const tg=f('target','obiettivo','80px');tg.inputMode='decimal';r2.append(mi,cur,pl,el('span','lbl','di'),tg);
    const bar=el('div','g-mb big'),fi=el('i');fi.style.width=Math.min(100,(+m.cur||0)/(+m.target||1)*100)+'%';bar.append(fi);const x=el('button','clr','Togli');x.onclick=()=>{g.metric=null;save();renderLib()};mb.append(r1,r2,bar);if((m.hist||[]).length>1)mb.append(spark(m.hist),el('span','lbl','Andamento: '+m.hist.length+' aggiornamenti'));mb.append(x)}
  L.append(mb,remBox(g));let arm=0;const del=el('button','b sm g-del','Elimina obiettivo');del.onclick=()=>{if(Date.now()-arm<2500){toTrash('goal',g,g.name);goals=goals.filter(x=>x!==g);save();goSec('g')}else{arm=Date.now();del.textContent='Tocca ancora per eliminare'}};L.append(del);
  // destra: step e collegamenti
  const sb=el('div','g-box');const sd=g.steps.filter(s=>s.done).length;sb.append(el('h3','year first','Step · '+sd+'/'+g.steps.length));const sl=el('div','g-steps');
  for(const s of g.steps){const r=el('div','g-st'+(s.done?' done':''));const ck=el('button','g-ck'+(s.done?' on':''));ck.setAttribute('aria-label',s.done?'Segna da fare':'Segna fatto');
    ck.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>';ck.onclick=()=>{s.done=!s.done;save();renderLib();if(s.done&&goalPct(g)>=100)goalCelebrate()};
    const t=el('input','g-stt');t.value=s.text;t.onchange=()=>{s.text=t.value;save()};const x=el('button','clr','×');x.setAttribute('aria-label','Elimina step');x.onclick=()=>{g.steps=g.steps.filter(z=>z!==s);save();renderLib()};r.append(ck,t,x);sl.append(r)}
  const ad=el('input','g-add');ad.placeholder='+ Aggiungi uno step e premi Invio';ad.onkeydown=e=>{if(e.key==='Enter'&&ad.value.trim()){g.steps.push({id:gid(),text:ad.value.trim(),done:false});save();renderLib();setTimeout(()=>{const n=document.querySelector('.g-add');n&&n.focus()},60)}};sb.append(sl,ad);Rr.append(sb);
  const lb=el('div','g-box');const lh=el('div','g-lh');lh.append(el('h3','year first','Progetti e attività collegati'),el('span','grow'));const lk=el('button','b sm','+ Collega');lk.onclick=e=>goalLinkMenu(e.currentTarget,g);lh.append(lk);lb.append(lh);
  if(!g.links.length)lb.append(el('p','lbl','Collega un progetto (conta la percentuale di attività completate) o singole attività.'));
  for(const l of g.links){const pr=projects.find(p=>p.id===l.pid);if(!pr)continue;const it=l.iid&&pr.items.find(i=>i.id===l.iid);if(l.iid&&!it)continue;const r=el('div','g-ln'),d=el('span','pdot');d.style.background=pr.color;
    const tx=el('div','g-lt');tx.append(el('b',null,it?itemTitle(it):pr.name),el('span','lbl',it?'Attività · '+pr.name:'Progetto · '+pr.items.filter(i=>i.type==='attivita').length+' attività'));
    const v=it?(stItem(pr,it).closed?100:0):Math.round(prProgress(pr)*100),bar=el('div','g-mb'),f=el('i');f.style.width=v+'%';f.style.background=pr.color;bar.append(f);
    const o=el('button','b sm','Apri');o.onclick=()=>{if(it){goSec('p:'+pr.id);openTask(pr,it)}else goSec('p:'+pr.id)};const x=el('button','clr','×');x.setAttribute('aria-label','Scollega');x.onclick=()=>{g.links=g.links.filter(z=>z!==l);save();renderLib()};
    r.append(d,tx,bar,el('span','g-lv',v+'%'),o,x);lb.append(r)}Rr.append(lb);wrap.append(L,Rr);body.append(wrap)}
function goalLinkMenu(a,g){showMenu(a,m=>{if(!projects.length){m.append(el('span','lbl mlab','Nessun progetto ancora.'));return}m.append(el('span','lbl mlab','Collega un progetto'));
  for(const pr of projects){const has=g.links.some(l=>l.pid===pr.id&&!l.iid);m.append(mItem(pr.name,()=>{showMenu(a,mm=>{mm.append(el('span','lbl mlab',pr.name));
      if(!has)mm.append(mItem('Tutto il progetto',()=>{g.links.push({pid:pr.id});hideMenu();save();renderLib()}));
      const T=pr.items.filter(i=>i.type==='attivita'&&!g.links.some(l=>l.iid===i.id));if(T.length)mm.append(el('span','lbl mlab','Oppure una singola attività'));
      for(const it of T.slice(0,30))mm.append(mItem(itemTitle(it),()=>{g.links.push({pid:pr.id,iid:it.id});hideMenu();save();renderLib()}));if(!T.length&&has)mm.append(el('span','lbl mlab','Già tutto collegato.'))})},{dot:pr.color}))}})}
function goalCelebrate(){if(!animOn())return;const r=document.querySelector('.g-left .g-ring');if(!r)return;r.animate([{transform:'scale(1)',filter:'none'},{transform:'scale(1.12)',filter:'drop-shadow(0 0 22px var(--vio)) brightness(1.4)'},{transform:'scale(1)',filter:'none'}],{duration:900,easing:'cubic-bezier(.2,.9,.3,1.3)'});toast('Obiettivo raggiunto!')}
