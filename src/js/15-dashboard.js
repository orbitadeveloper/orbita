// dashboard a riquadri con grafici
const NS='http://www.w3.org/2000/svg';
function svgEl(t,a){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e}
const DARK_TH=['hud','oro','plancia'];
function chartCol(c){if(!c||!DARK_TH.includes(document.documentElement.dataset.theme)||!/^#[0-9a-f]{6}$/i.test(c))return c;const n=parseInt(c.slice(1),16),l=(.2126*(n>>16&255)+.7152*(n>>8&255)+.0722*(n&255))/255;return l<.25?'color-mix(in srgb,'+c+' 35%,#E8EEF6)':c}
function legend(data,fmt){const L=el('div','lg');for(const d of data){const r=el('div','lg-r'),sw=el('span','lg-s');sw.style.background=chartCol(d.color);r.append(sw,el('span','lg-t',d.label),el('b',null,fmt?fmt(d.value):String(d.value)));L.append(r)}return L}
function donut(data,center,fmt){const tot=data.reduce((t,d)=>t+d.value,0),box=el('div','donut'),S=150,R=60,W=22,C=2*Math.PI*R;
  const s=svgEl('svg',{viewBox:'0 0 '+S+' '+S,width:S,height:S,role:'img','aria-label':data.map(d=>d.label+' '+d.value).join(', ')});
  s.append(svgEl('circle',{cx:S/2,cy:S/2,r:R,fill:'none',style:'stroke:var(--soft)','stroke-width':W}));let off=0;
  if(tot)for(const d of data){if(!d.value)continue;const len=d.value/tot*C,c=svgEl('circle',{cx:S/2,cy:S/2,r:R,fill:'none',style:'stroke:'+chartCol(d.color),'stroke-width':W,'stroke-dasharray':Math.max(0,len-1.5)+' '+(C-len+1.5),'stroke-dashoffset':-off,transform:'rotate(-90 '+S/2+' '+S/2+')'});const ti=svgEl('title',{});ti.textContent=d.label+': '+(fmt?fmt(d.value):d.value);c.append(ti);s.append(c);off+=len}
  const t1=svgEl('text',{x:S/2,y:S/2+2,'text-anchor':'middle','font-size':22,'font-weight':700,style:'fill:var(--ink);font-family:var(--fn)'});t1.textContent=center!=null?center:String(tot);s.append(t1);
  const t2=svgEl('text',{x:S/2,y:S/2+20,'text-anchor':'middle','font-size':10,style:'fill:var(--mute);font-family:var(--fb)'});t2.textContent='totale';s.append(t2);
  box.append(s,legend(data,fmt));return box}
function bars(data,opt){opt=opt||{};const box=el('div','bars'+(opt.h?' hz':''));const max=Math.max(1,...data.map(d=>(d.value||0)+(d.value2||0)));
  for(const d of data){const c=el('button','bar-c'+(d.on?' on':''));c.setAttribute('aria-label',d.label+': '+(opt.fmt?opt.fmt(d.value):d.value));if(d.onclick)c.onclick=d.onclick;else c.disabled=true;
    const track=el('div','bar-t'),f=el('div','bar-f');const pct=((d.value||0)/max*100);if(opt.h)f.style.width=pct+'%';else f.style.height=pct+'%';f.style.background=chartCol(d.color)||'var(--chart)';track.append(f);
    if(d.value2){const f2=el('div','bar-f2');const p2=d.value2/max*100;if(opt.h)f2.style.width=p2+'%';else f2.style.height=p2+'%';f2.style.background=d.color2||'#D93A2B';track.append(f2)}
    const v=el('span','bar-v',opt.fmt?opt.fmt(d.value+(d.value2||0)):String(d.value+(d.value2||0)));
    if(opt.h)c.append(el('span','bar-l',d.label),track,v);else c.append(v,track,el('span','bar-l',d.label));box.append(c)}
  return box}
function pairBars(data,fmt){const box=el('div','pbars'),max=Math.max(1,...data.flatMap(d=>[d.a,d.b]));
  for(const d of data){const r=el('div','pb-r');r.append(el('span','bar-l',d.label));const g=el('div','pb-g');
    for(const[k,col,lab]of[['a','var(--line2)','Previsto'],['b',chartCol(d.color),'Speso']]){const t=el('div','pb-t'),f=el('div','pb-f');f.style.width=(d[k]/max*100)+'%';f.style.background=k==='b'&&d.b>d.a&&d.a?'#D93A2B':col;t.append(f,el('span','pb-v',lab+' '+fmt(d[k])));g.append(t)}
    r.append(g);box.append(r)}return box}
// dati
const isoD=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function dayAdd(n){const d=new Date();d.setDate(d.getDate()+n);return isoD(d)}
function weekStart(){const d=new Date();const w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return isoD(d)}
function logMin(it,from,to){let m=0;for(const l of (it.log||[]))if(l.d>=from&&l.d<=to)m+=l.m;if(it.run){const d=today();if(d>=from&&d<=to)m+=(Date.now()-it.run)/60000}return m}
function allTasks(){return projects.flatMap(p=>p.items.filter(i=>i.type==='attivita').map(i=>({i,p})))}
function unsorted(){const keep=bk,kd=[PW,PH];let tot=0,first=null;for(const b of books.filter(b=>!b.archived)){bk=b;pageDims();b.pages.forEach((p,i)=>{if(!p.strokes.length)return;const n=detectBlocks(i).filter(x=>!x.asg&&!x.ign).length;if(n){tot+=n;if(!first)first={b,i}}})}bk=keep;PW=kd[0];PH=kd[1];return{tot,first}}
function hrs(m){return m>=60?(Math.round(m/6)/10).toString().replace('.',',')+' h':Math.round(m)+' m'}
// riquadri
let dashDay=null,dashRange='w',dashFolder='';
const WIDGETS=[
 {id:'goals',t:'Obiettivi',w:6,r:box=>{if(!goals.length){const b=el('button','b sm','+ Nuovo obiettivo');b.onclick=goalCreate;box.append(el('p','lbl','Nessun obiettivo ancora.'),b);return}const g0=el('div','g-mini');for(const g of goals.slice(0,6)){const c=el('button','g-mc');c.append(ring(goalPct(g),64,g.color),el('span',null,g.name));c.onclick=()=>goSec('g:'+g.id);g0.append(c)}box.append(g0)}},
 {id:'kpi',t:'Numeri chiave',w:12,r:box=>{const T=allTasks(),open=T.filter(x=>isOpen(x.p,x.i)),k=el('div','stats');
   for(const[n,l,c,key]of[[projects.length,'Progetti',0,'projects'],[open.length,'Attività aperte',0,'open'],[open.filter(x=>x.i.urgent).length,'Urgenti','#D93A2B','urgent'],[open.filter(x=>x.i.due&&x.i.due<today()).length,'Scadute','#C62828','overdue'],[hrs(T.reduce((t,x)=>t+logMin(x.i,weekStart(),today()),0)),'Ore questa settimana',0,'week']]){const s=el('div','stat2 kpi-go'),b=el('b',null,String(n));if(c&&n)b.style.color=c;s.append(b,el('span',null,l));s.tabIndex=0;s.setAttribute('role','button');s.title='Apri l’elenco';s.onclick=()=>{if(!dashEdit)goSec('dl:'+key)};s.onkeydown=e=>{if(e.key==='Enter')s.click()};k.append(s)}box.append(k)}},
 {id:'timer',t:'Timer in corso',w:4,r:box=>{const x=allTasks().find(x=>x.i.run);if(!x){box.append(el('p','lbl','Nessun timer attivo. Avvialo con ▶ su un’attività.'));return}
   const r=el('div','tm'),b=el('button','run on big','■');b.setAttribute('aria-label','Ferma timer');b.onclick=()=>toggleRun(x.i);const sp=el('span','spent big',fmtMin(spentNow(x.i))||'0m');sp.dataset.run=x.i.id;
   const nm=el('button','pname2',itemTitle(x.i));nm.onclick=()=>openTask(x.p,x.i);const c=el('div','tm-t');c.append(nm,el('span','lbl',x.p.name));r.append(b,sp,c);box.append(r)}},
 {id:'sort',t:'Da smistare',w:4,r:box=>{const u=unsorted(),r=el('div','big-n');r.append(el('b',null,String(u.tot)),el('span','lbl',u.tot===1?'blocco nelle agende':'blocchi nelle agende'));box.append(r);
   if(u.first){const g=el('button','b sm','Smista ora ›');g.onclick=()=>{bk=u.first.b;u.first.b.fp=u.first.i;undoStack=[];redoStack=[];updUndo();setView('pages');const t=document.querySelector('[data-tool=sort]');if(t&&st.tool!=='sort')t.click()};box.append(g)}else box.append(el('p','lbl','Tutto smistato.'))}},
 {id:'prio',t:'Priorità attività aperte',w:4,r:box=>{const o=allTasks().filter(x=>isOpen(x.p,x.i)),u=o.filter(x=>x.i.urgent).length;box.append(donut([{label:'Urgenti',value:u,color:'#D93A2B'},{label:'Normali',value:o.length-u,color:'var(--line2)'}]))}},
 {id:'today',t:'Oggi e scadute',w:6,r:box=>{const L=allTasks().filter(x=>isOpen(x.p,x.i)&&x.i.due&&x.i.due<=today()).sort((a,b)=>(b.i.urgent?1:0)-(a.i.urgent?1:0)||a.i.due.localeCompare(b.i.due));
   if(!L.length){box.append(el('p','lbl','Niente in scadenza oggi.'));return}const l=el('div','tl');
   for(const{i,p}of L.slice(0,10)){const r=el('div','tl-r'),rb=el('button','run'+(i.run?' on':''),i.run?'■':'▶');rb.setAttribute('aria-label',i.run?'Ferma timer':'Avvia timer');rb.onclick=()=>toggleRun(i);
     const d=el('span','pdot');d.style.background=p.color;const n=el('button','pname2',itemTitle(i));n.onclick=()=>openTask(p,i);
     r.append(rb,d,n,el('span','grow'));if(i.urgent){const f=el('span','flag on');f.innerHTML=FLAG;r.append(f)}r.append(el('span','due'+(i.due<today()?' late':''),i.due<today()?fmtDate(i.due,{day:'numeric',month:'short'}):'oggi'));l.append(r)}box.append(l)}},
 {id:'week',t:'Scadenze dei prossimi 7 giorni',w:6,r:box=>{const T=allTasks().filter(x=>isOpen(x.p,x.i)&&x.i.due),days=[...Array(7)].map((_,k)=>dayAdd(k));
   box.append(bars(days.map(d=>{const n=T.filter(x=>x.i.due===d);return{label:fmtDate(d,{weekday:'short',day:'numeric'}),value:n.filter(x=>!x.i.urgent).length,value2:n.filter(x=>x.i.urgent).length,color:'var(--chart)',on:dashDay===d,onclick:()=>{dashDay=dashDay===d?null:d;renderLib()}}})));
   if(dashDay){const l=el('div','tl');for(const{i,p}of T.filter(x=>x.i.due===dashDay)){const r=el('div','tl-r'),d=el('span','pdot');d.style.background=p.color;const n=el('button','pname2',itemTitle(i));n.onclick=()=>openTask(p,i);r.append(d,n,el('span','lbl',p.name));l.append(r)}if(!l.childNodes.length)l.append(el('p','lbl','Nessuna scadenza.'));box.append(l)}
   else box.append(el('p','lbl hint','Colore pieno: normali · rosso: urgenti. Tocca una colonna per vedere le attività.'))}},
 {id:'status',t:'Attività per stato',w:6,r:box=>{const m=new Map();for(const{i,p}of allTasks()){const s=stItem(p,i),k=s.name;if(!m.has(k))m.set(k,{label:k,value:0,color:s.color});m.get(k).value++}box.append(donut([...m.values()]))}},
 {id:'who',t:'Attività aperte per assegnatario',w:6,r:box=>{const m=new Map();for(const{i,p}of allTasks().filter(x=>isOpen(x.p,x.i)))for(const k of(whoList(i).length?whoList(i):['Nessuno'])){if(!m.has(k))m.set(k,{label:k,value:0,value2:0,color:k==='Nessuno'?'var(--line2)':colorFor(k)});const o=m.get(k);if(i.due&&i.due<today())o.value2++;else o.value++}
   if(!m.size){box.append(el('p','lbl','Nessuna attività aperta.'));return}box.append(bars([...m.values()].sort((a,b)=>b.value+b.value2-a.value-a.value2),{h:true}),el('p','lbl hint','In rosso le scadute.'))}},
 {id:'hours',t:'Ore per progetto',w:6,r:box=>{const sw=el('div','seg sm3');for(const[k,l]of[['w','Settimana'],['m','Mese']]){const b=el('button',dashRange===k?'on':'',l);b.onclick=()=>{dashRange=k;renderLib()};sw.append(b)}box.append(sw);
   const from=dashRange==='w'?weekStart():today().slice(0,8)+'01',to=today();const data=projects.map(p=>({label:p.name,value:Math.round(p.items.reduce((t,i)=>t+logMin(i,from,to),0)),color:p.color})).filter(d=>d.value>0).sort((a,b)=>b.value-a.value);
   if(!data.length){box.append(el('p','lbl','Nessuna ora registrata nel periodo. Le ore si registrano col timer ▶ o col campo +.'));return}
   box.append(bars(data,{fmt:hrs}),donut(data,hrs(data.reduce((t,d)=>t+d.value,0)),hrs))}},
 {id:'plan',t:'Previsto e speso per progetto',w:6,r:box=>{const data=projects.map(p=>{const T=p.items.filter(i=>i.type==='attivita');return{label:p.name,a:T.reduce((t,i)=>t+(i.est||0),0),b:Math.round(T.reduce((t,i)=>t+spentNow(i),0)),color:p.color}}).filter(d=>d.a||d.b);
   if(!data.length){box.append(el('p','lbl','Inserisci la durata prevista delle attività per vedere il confronto.'));return}box.append(pairBars(data,hrs),el('p','lbl hint','In rosso quando lo speso supera il previsto.'))}},
 {id:'overview',t:'Panoramica progetti',w:12,r:box=>{const sel=el('select','fsel');sel.setAttribute('aria-label','Filtra per cartella');sel.append(new Option('Tutte le cartelle',''));const walk=(pid,d)=>{for(const f of subFolders(pid)){sel.append(new Option(' '.repeat(d*3)+f.name,f.id));walk(f.id,d+1)}};walk(null,0);sel.value=dashFolder;sel.onchange=()=>{dashFolder=sel.value;renderLib()};box.append(sel);
   const inF=p=>!dashFolder||prFolder(p)===dashFolder||isDesc(prFolder(p),dashFolder);const g=el('div','pov');
   for(const p of projects.filter(inF)){const T=p.items.filter(i=>i.type==='attivita'),done=T.filter(i=>!isOpen(p,i)).length,over=T.filter(i=>isOpen(p,i)&&i.due&&i.due<today()).length,est=T.reduce((t,i)=>t+(i.est||0),0),sp=T.reduce((t,i)=>t+spentNow(i),0);
     const nx=T.filter(i=>isOpen(p,i)&&i.due).map(i=>i.due).sort()[0],c=el('button','pc'+(over||(est&&sp>est)?' late':''));c.onclick=()=>goSec('p:'+p.id);
     const h=el('div','pc-h'),d=el('span','pdot');d.style.background=p.color;h.append(d,el('b',null,p.name));c.append(h);const fp=folderPath(prFolder(p)).map(f=>f.name).join(' › ');if(fp)c.append(el('span','lbl',fp));
     const pr=el('div','pc-bar'),pf=el('span');pf.style.width=(T.length?done/T.length*100:0)+'%';pf.style.background=p.color;pr.append(pf);c.append(pr,el('span','lbl',done+'/'+T.length+' completate'+(over?' · '+over+' scadute':'')));
     c.append(el('span','lbl',hrs(sp)+(est?' su '+hrs(est):'')+(nx?' · prossima '+fmtDate(nx,{day:'numeric',month:'short'}):'')));g.append(c)}
   if(!g.childNodes.length)g.append(el('p','lbl','Nessun progetto.'));box.append(g)}},
 {id:'notes',t:'Ultime note e menzioni',w:6,r:box=>{const N=projects.flatMap(p=>p.items.filter(i=>i.type==='nota'&&i.text).map(i=>({i,p}))).sort((a,b)=>(b.i.ts||Date.parse(b.i.date))-(a.i.ts||Date.parse(a.i.date))).slice(0,8);
   if(!N.length){box.append(el('p','lbl','Nessuna nota.'));return}const l=el('div','tl');
   for(const{i,p}of N){const r=el('button','tl-n'),h=el('div','tn-h');h.append(el('b',null,whenOf(i)),el('span','lbl',p.name));const t=el('div','tn-t');withMentions(t,i.text.split('\n')[0].slice(0,140),p);r.append(h,t);
     const par=i.parent&&p.items.find(x=>x.id===i.parent);r.onclick=()=>par?openTask(p,par):goSec('p:'+p.id);l.append(r)}box.append(l)}},
 {id:'tree',t:'Cartelle e progetti',w:12,r:box=>renderProjTree(box)}];
const ROWH=34,DGAP=12,DEFH={kpi:4,goals:6,today:7,week:9,status:8,hours:10,overview:9,tree:10,timer:4,sort:5,prio:8,who:7,plan:8,notes:8};
const DASH_DEF={order:['kpi','goals','today','week','status','hours','overview','tree','timer','sort','prio','who','plan','notes'],hide:['timer','sort','prio','who','plan','notes'],pos:{}};
var dashCfg=lsGet('orbita-dash3',JSON.parse(JSON.stringify(DASH_DEF))),dashEdit=false;if(!dashCfg.pos)dashCfg.pos={};
const saveDash=()=>{lsSet('orbita-dash3',dashCfg);histRecord()};
function dashOrder(){const o=dashCfg.order.filter(id=>WIDGETS.find(w=>w.id===id));for(const w of WIDGETS)if(!o.includes(w.id))o.push(w.id);return o}
const visIds=()=>dashOrder().filter(id=>!dashCfg.hide.includes(id));
const coll=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
function placeFree(pos,ids,w,h){for(let y=0;y<500;y++)for(let x=0;x<=12-w;x++){const r={x,y,w,h};if(!ids.some(o=>pos[o]&&coll(r,pos[o])))return r}return{x:0,y:0,w,h}}
function ensurePos(){const P=dashCfg.pos,done=[];for(const id of visIds()){if(!P[id]){const w=WIDGETS.find(x=>x.id===id);P[id]=placeFree(P,done,w.w,DEFH[id]||8)}done.push(id)}return P}
function settle(pos,ids,fixed){let g=0,ch=true;
  while(ch&&g++<300){ch=false;for(const a of ids)for(const b of ids){if(a===b||!coll(pos[a],pos[b]))continue;const mv=b===fixed?a:a===fixed?b:(pos[a].y<pos[b].y||(pos[a].y===pos[b].y&&a<b)?b:a),ot=mv===a?b:a;pos[mv].y=pos[ot].y+pos[ot].h;ch=true}}
  for(const id of ids.slice().sort((a,b)=>pos[a].y-pos[b].y||pos[a].x-pos[b].x)){if(id===fixed)continue;while(pos[id].y>0){pos[id].y--;if(ids.some(o=>o!==id&&coll(pos[id],pos[o]))){pos[id].y++;break}}}
  if(fixed){while(pos[fixed].y>0){pos[fixed].y--;if(ids.some(o=>o!==fixed&&coll(pos[fixed],pos[o]))){pos[fixed].y++;break}}}}
function applyPos(c,p){c.style.left='calc('+(p.x/12*100)+'% + '+DGAP/2+'px)';c.style.width='calc('+(p.w/12*100)+'% - '+DGAP+'px)';c.style.top=(p.y*ROWH)+'px';c.style.height=(p.h*ROWH-DGAP)+'px'}
function gridH(g,pos,ids){g.style.height=(Math.max(4,...ids.map(i=>pos[i].y+pos[i].h))*ROWH)+'px'}
function addMenu(a){const hid=dashOrder().filter(id=>dashCfg.hide.includes(id));showMenu(a,m=>{m.append(el('span','lbl mlab','Aggiungi riquadro'));
  if(!hid.length)m.append(el('span','lbl mlab','Sono già tutti visibili.'));
  for(const id of hid){const w=WIDGETS.find(x=>x.id===id);m.append(mItem(w.t,()=>{dashCfg.hide=dashCfg.hide.filter(x=>x!==id);const ids=visIds().filter(x=>x!==id);dashCfg.pos[id]=placeFree(dashCfg.pos,ids,w.w,DEFH[id]||8);saveDash();hideMenu();renderLib()}))}
  m.append(el('div','msep'),mItem('Ripristina disposizione iniziale',()=>{dashCfg=JSON.parse(JSON.stringify(DASH_DEF));saveDash();hideMenu();renderLib()}))})}
function fitH(id,c){const pos=dashCfg.pos,ids=visIds(),inn=c.querySelector('.wd-in'),hd=c.querySelector('.wd-e,.wd-t');const need=(inn?inn.scrollHeight:100)+(hd?hd.offsetHeight+10:0)+28+DGAP;
  pos[id].h=Math.max(3,Math.ceil(need/ROWH));settle(pos,ids,id);saveDash();renderLib()}
function renderDashboard(body){const top=el('div','dash-top');
  if(dashEdit){top.append(el('span','lbl','Trascina ⠿ per spostare in qualsiasi punto della griglia · trascina ◢ per ridimensionare · × per nascondere'),el('span','grow'));const ad=el('button','b sm','+ Riquadro');ad.onclick=e=>addMenu(e.currentTarget);top.append(ad)}
  else top.append(el('span','grow'));
  const eb=el('button','b sm'+(dashEdit?' pri':''),dashEdit?'Fatto':'Modifica layout');eb.onclick=()=>{dashEdit=!dashEdit;renderLib()};top.append(eb);body.append(top);
  const mobile=window.innerWidth<760,pos=ensurePos(),ids=visIds();settle(pos,ids,null);
  const g=el('div','dash2'+(dashEdit?' editing':'')+(mobile?' mob':''));
  const list=mobile?ids.slice().sort((a,b)=>pos[a].y-pos[b].y||pos[a].x-pos[b].x):ids;
  for(const id of list){const w=WIDGETS.find(x=>x.id===id),c=el('section','wd');c.dataset.wid=id;c.style.setProperty('--i',list.indexOf(id));if(!mobile)applyPos(c,pos[id]);
    if(dashEdit&&!mobile){const eh=el('div','wd-e'),h=el('span','wd-dh','⠿');h.setAttribute('aria-label','Trascina per spostare');h.onpointerdown=e=>gridDrag(e,id,g,'move');
      const x=el('button','clr','×');x.setAttribute('aria-label','Nascondi riquadro');x.onclick=()=>{dashCfg.hide.push(id);const r=visIds();settle(dashCfg.pos,r,null);saveDash();renderLib()};
      const fb=el('button','b sm','Adatta altezza');fb.onclick=()=>fitH(id,c);eh.append(h,el('b',null,w.t),el('span','grow'),fb,x);c.append(eh);
      const rz=el('span','wd-rz','◢');rz.setAttribute('aria-label','Trascina per ridimensionare');rz.onpointerdown=e=>gridDrag(e,id,g,'size');c.append(rz)}
    else if(id!=='tree'&&id!=='kpi')c.append(el('h3','wd-t',w.t));
    const inner=el('div','wd-in');try{w.r(inner)}catch(e){inner.append(el('p','lbl','Errore nel riquadro.'))}c.append(inner);g.append(c)}
  if(!mobile)gridH(g,pos,ids);body.append(g)}
window.addEventListener('resize',()=>{if(view==='lib'&&secOf(libTab)==='p'&&libTab==='p'){clearTimeout(window._dr);window._dr=setTimeout(renderLib,200)}});
