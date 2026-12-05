// annulla e ripeti: progetti, attività, note, cartelle, agende, cestino e disposizione della dashboard
// (la scrittura nelle pagine ha il suo annulla nella barra degli strumenti)
var HI={u:[],r:[],cur:null,key:'',t:0,mute:false};
function bookPool(){return books.concat(trash.filter(t=>t.kind==='book').map(t=>t.data))}
function stSnap(){const asg={},tb=trash.filter(t=>t.kind==='book');for(const b of bookPool())asg[b.id]=b.pages.map(p=>p.asg?JSON.stringify(p.asg):null);
  const meta=b=>Object.assign({},b),slim=b=>Object.assign({},b,{pages:0,fp:0});
  return{p:JSON.stringify(projects),f:JSON.stringify(folders),g:JSON.stringify([goals,contacts,invoices,biz,voice,appts]),t:JSON.stringify(trash.map(t=>t.kind==='book'?Object.assign({},t,{data:null,bid:t.data.id}):t)),
    b:books.map(meta),tb:tb.map(t=>[t.tid,meta(t.data)]),bm:JSON.stringify(books.map(slim).concat(tb.map(t=>slim(t.data)))),asg,a:JSON.stringify(asg),d:JSON.stringify(dashCfg)}}
const snapKey=s=>s.p+'|'+s.f+'|'+s.g+'|'+s.t+'|'+s.bm+'|'+s.a+'|'+s.d;
function histRecord(){if(!HI||HI.mute)return;let s;try{s=stSnap()}catch(_){return}const k=snapKey(s);if(k===HI.key)return;const now=Date.now();
  const ae=document.activeElement,typing=!!ae&&(ae.isContentEditable||ae.tagName==='TEXTAREA'||(ae.tagName==='INPUT'&&/^(text|search|)$/.test(ae.type||'')));
  if(HI.cur&&!(typing&&now-HI.t<1200&&HI.u.length)){HI.u.push(HI.cur);if(HI.u.length>100)HI.u.shift()}
  HI.t=now;HI.cur=s;HI.key=k;HI.r=[];updHist()}
function histReset(){if(!HI)return;HI.u=[];HI.r=[];HI.cur=null;HI.key='';histRecord()}
function histApply(s){HI.mute=true;const pages={};for(const b of bookPool())pages[b.id]=b.pages;
  projects=JSON.parse(s.p);folders=JSON.parse(s.f);{const G=JSON.parse(s.g||'[]');if(Array.isArray(G[0])){[goals,contacts,invoices,biz]=G;voice=G[4]||[];appts=G[5]||appts}else goals=G}const tb=new Map(s.tb),cp=x=>Object.assign({},x,{pages:pages[x.id]||x.pages});
  books=s.b.map(cp);trash=JSON.parse(s.t).map(t=>{if(t.kind!=='book')return t;const d=tb.get(t.tid);const c=Object.assign({},t,{data:d?cp(d):null});delete c.bid;return c}).filter(t=>t.kind!=='book'||t.data);
  for(const b of bookPool()){const a=s.asg[b.id];if(a)b.pages.forEach((p,i)=>{if(i>=a.length)return;if(a[i])p.asg=JSON.parse(a[i]);else delete p.asg})}
  dashCfg=JSON.parse(s.d);lsSet('orbita-dash3',dashCfg);bk=bk&&books.find(b=>b.id===bk.id)||null;save();HI.mute=false;HI.cur=s;HI.key=snapKey(s);updHist();
  if(tsEl){const ids=tsEl._ids;tsEl.remove();tsEl=null;hideMenu();const pr=ids&&projects.find(p=>p.id===ids[0]),it=pr&&pr.items.find(i=>i.id===ids[1]);if(it){openTask(pr,it);return}}
  if(view==='lib')renderLib();else if(view==='pages'){redraw();renderSide()}}
function histUndo(){if(!HI.u.length)return;const s=HI.u.pop();HI.r.push(HI.cur);histApply(s);toast('Modifica annullata',histRedo,'Ripeti')}
function histRedo(){if(!HI.r.length)return;const s=HI.r.pop();HI.u.push(HI.cur);histApply(s);toast('Modifica ripetuta',histUndo,'Annulla')}
function updHist(){const u=document.getElementById('libUndo'),r=document.getElementById('libRedo');if(u)u.disabled=!HI.u.length;if(r)r.disabled=!HI.r.length}
document.getElementById('libUndo').onclick=histUndo;document.getElementById('libRedo').onclick=histRedo;
document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey)return;const k=e.key.toLowerCase();if(k!=='z'&&k!=='y')return;
  const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;e.preventDefault();const redo=k==='y'||e.shiftKey;
  if(view==='pages'){document.getElementById(redo?'redo':'undo').click();return}redo?histRedo():histUndo()});

