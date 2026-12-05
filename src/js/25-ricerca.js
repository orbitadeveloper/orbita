// ricerca globale: progetti, cartelle, attività, note (anche il testo trascritto), descrizioni, liste di controllo, agende
function normMap(s){s=String(s||'');let n='';const map=[];for(let i=0;i<s.length;i++){const c=s[i].normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();for(const ch of c){n+=ch;map.push(i)}}map.push(s.length);return{n,map}}
const SK={contact:'Contatto',goal:'Obiettivo',task:'Attività',note:'Nota',project:'Progetto',folder:'Cartella',book:'Agenda'};
function srchIndex(){const R=[];const fpath=id=>{const out=[];let f=folders.find(x=>x.id===id);while(f){out.unshift(f.name);f=folders.find(x=>x.id===f.parent)}return out.join(' › ')};
  for(const f of folders)R.push({k:'folder',t:f.name,s:fpath(f.parent),go:()=>{let x=f;while(x){x.open=true;x=folders.find(y=>y.id===x.parent)}save();goSec('p')}});
  for(const pr of projects){R.push({k:'project',t:pr.name,s:fpath(pr.folder),dot:pr.color,go:()=>goSec('p:'+pr.id)});
    for(const it of pr.items){const par=it.parent&&pr.items.find(x=>x.id===it.parent);
      const body=[(it.text||'').split('\n').slice(1).join(' '),it.html?descPlain(it):'',...(it.checklists||[]).flatMap(c=>[c.name,...c.items.map(x=>x.text)]),whoList(it).join(' ')].filter(Boolean).join(' · ');
      const st=it.type==='attivita'&&sts(pr).find(s=>s.id===it.status);
      R.push({k:it.type==='nota'?'note':'task',t:itemTitle(it),s:body,where:pr.name+(par?' › '+itemTitle(par):''),dot:pr.color,st,date:it.due||it.date,done:st&&st.closed,
        go:()=>{if(it.type==='attivita'){goSec('p:'+pr.id);openTask(pr,it)}else if(par){goSec('p:'+pr.id);openTask(pr,par)}else{goSec('p:'+pr.id);setTimeout(()=>{const n=document.querySelector('[data-iid="'+it.id+'"]');if(n){n.scrollIntoView({block:'center',behavior:'smooth'});n.classList.add('hit');setTimeout(()=>n.classList.remove('hit'),2200)}},60)}}})}}
  for(const c of contacts)R.push({k:'contact',t:c.name,s:[c.company,c.email,c.phone,c.notes].filter(Boolean).join(' · '),dot:c.color,go:()=>{goSec('ct');ctEdit(c)}});
  for(const g of goals)R.push({k:'goal',t:g.name,s:[g.why,...g.steps.map(s=>s.text),g.metric&&g.metric.label].filter(Boolean).join(' · '),dot:g.color,go:()=>goSec('g:'+g.id)});
  for(const b of books)R.push({k:'book',t:b.title,s:(b.archived?'Archivio · ':'')+written(b).length+' pagine scritte',dot:b.color,go:()=>openBook(b)});
  for(const r of R){r.nt=normMap(r.t);r.ns=normMap(r.s)}return R}
function srchRun(R,q,kind){const terms=normMap(q).n.split(/\s+/).filter(Boolean);if(!terms.length)return[];const out=[];
  for(const r of R){if(kind&&r.k!==kind)continue;let sc=0,ok=true;for(const t of terms){const a=r.nt.n.indexOf(t),b=a<0?r.ns.n.indexOf(t):-1;if(a<0&&b<0){ok=false;break}sc+=a===0?6:a>0?(r.nt.n[a-1]===' '?4:3):1}
    if(ok){if(r.done)sc-=1;out.push([sc,r])}}
  return out.sort((x,y)=>y[0]-x[0]||x[1].t.length-y[1].t.length).slice(0,60).map(x=>x[1])}
function srchMark(nm,terms,from,to){const s=nm.map,orig=[];const txt=from==null?null:0;const frag=document.createDocumentFragment();const src=nm.src;
  const a0=from==null?0:from,b0=to==null?src.length:to;const hits=new Array(src.length).fill(false);
  for(const t of terms){let i=nm.n.indexOf(t);while(i>=0){for(let k=i;k<i+t.length;k++)hits[s[k]]=true;i=nm.n.indexOf(t,i+t.length)}}
  let cur='',on=false;const flush=()=>{if(!cur)return;frag.append(on?Object.assign(document.createElement('mark'),{textContent:cur}):document.createTextNode(cur));cur=''};
  for(let i=a0;i<b0;i++){if(hits[i]!==on){flush();on=hits[i]}cur+=src[i]}flush();return frag}
function srchSnip(r,terms){const nm=Object.assign({src:r.s},r.ns);let first=-1;for(const t of terms){const i=nm.n.indexOf(t);if(i>=0&&(first<0||i<first))first=i}
  if(first<0)return null;const o=nm.map[first],a=Math.max(0,o-40),b=Math.min(r.s.length,o+90),f=document.createDocumentFragment();if(a>0)f.append('…');f.append(srchMark(nm,terms,a,b));if(b<r.s.length)f.append('…');return f}
let srchEl=null,srchKind='';
function openSearch(){if(srchEl){srchEl.querySelector('input').focus();return}hideMenu();const R=srchIndex();const bg=el('div','sheet-bg srch-bg');srchEl=bg;bg.onclick=e=>{if(e.target===bg)closeSearch()};
  const box=el('div','srch');box.setAttribute('role','dialog');box.setAttribute('aria-label','Cerca');bg.append(box);
  const top=el('div','srch-top'),ic=el('span','srch-ic');ic.innerHTML='<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
  const inp=el('input');inp.placeholder='Cerca in attività, note, progetti, agende…';inp.setAttribute('aria-label','Cerca');inp.type='search';const x=el('button','clr','Chiudi');x.setAttribute('aria-label','Chiudi la ricerca');x.onclick=closeSearch;top.append(ic,inp,x);
  const chips=el('div','srch-ch');for(const[k,l]of[['','Tutto'],['task','Attività'],['note','Note'],['project','Progetti'],['folder','Cartelle'],['book','Agende']]){const c=el('button','chip'+(srchKind===k?' on':''),l);c.onclick=()=>{srchKind=k;chips.querySelectorAll('.chip').forEach(z=>z.classList.toggle('on',z===c));draw();inp.focus()};chips.append(c)}
  const list=el('div','srch-l');list.setAttribute('role','listbox');box.append(top,chips,list);document.body.append(bg);let sel=0,res=[];
  const draw=()=>{const q=inp.value.trim(),terms=normMap(q).n.split(/\s+/).filter(Boolean);res=srchRun(R,q,srchKind);sel=0;list.innerHTML='';
    if(!q){list.append(el('p','srch-e','Scrivi una o più parole. Trovo anche il testo trascritto dalle note scritte a mano.'));return}
    if(!res.length){list.append(el('p','srch-e','Nessun risultato per “'+q+'”.'));return}
    let lastK=null;for(const[i,r]of res.entries()){const row=el('button','srch-r'+(r.done?' done':''));row.setAttribute('role','option');row.dataset.i=i;
      const d=el('span','pdot');d.style.background=r.dot||'var(--line2)';const mid=el('span','srch-m'),t=el('b');t.append(srchMark(Object.assign({src:r.t},r.nt),terms));mid.append(t);
      const sn=srchSnip(r,terms),meta=el('span','srch-s');meta.append(el('i',null,SK[r.k]));if(r.where)meta.append(' · '+r.where);else if(r.s&&!sn)meta.append(' · '+r.s.slice(0,60));mid.append(meta);if(sn){const p=el('span','srch-sn');p.append(sn);mid.append(p)}
      row.append(d,mid);if(r.st){const c=el('span','st-chip',r.st.name);c.style.background=r.st.color;row.append(c)}
      row.onclick=()=>{closeSearch();r.go()};row.onmouseenter=()=>{sel=i;mark()};list.append(row)}mark()};
  const mark=()=>list.querySelectorAll('.srch-r').forEach(n=>{const on=+n.dataset.i===sel;n.classList.toggle('on',on);if(on)n.scrollIntoView({block:'nearest'})});
  inp.oninput=draw;inp.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(res.length-1,sel+1);mark()}else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1);mark()}
    else if(e.key==='Enter'&&res[sel]){e.preventDefault();const r=res[sel];closeSearch();r.go()}else if(e.key==='Escape'){e.preventDefault();closeSearch()}};
  draw();setTimeout(()=>inp.focus(),30)}
function closeSearch(){if(srchEl){const n=srchEl;srchEl=null;animOut(n,()=>n.remove())}}
document.getElementById('libSearch').onclick=openSearch;
document.addEventListener('keydown',e=>{const t=e.target,typing=t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch();return}
  if(e.key==='/'&&!typing&&view==='lib'&&!tsEl){e.preventDefault();openSearch()}});
