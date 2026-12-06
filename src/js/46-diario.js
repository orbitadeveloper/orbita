// Diario: agenda fissa, una pagina per giorno (più pagine se servono), cavalierini per mese e giorno
const DIARY='diario';
const MESI=['Gen','Feb','Mar','Apr','Mag','Giu','Lug','Ago','Set','Ott','Nov','Dic'],MESIL=['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];
function diaryBook(){let b=books.find(x=>x.id===DIARY);if(!b){b={id:DIARY,title:'Diario',diary:true,color:'#1E7A48',paper:0,size:'A5',pages:[],fp:0,created:today()};books.push(b)}b.diary=true;b.archived=false;return b}
// inserire o togliere una pagina sposta i numeri di pagina salvati in note, attività e cestino
function pgShift(b,from,delta){const fix=it=>{if(it&&it.book===b.id&&it.pg!=null&&it.pg>=from)it.pg+=delta};
  for(const p of projects)p.items.forEach(fix);for(const t of trash){if(t.kind==='item')fix(t.data);if(t.kind==='project'&&t.data.items)t.data.items.forEach(fix)}}
const undoClr=b=>{if(b===bk){undoStack=[];redoStack=[];updUndo()}};
function pageInsertAt(b,i,P){b.pages.splice(i,0,P);pgShift(b,i,1);undoClr(b)}
function pageRemoveAt(b,i){b.pages.splice(i,1);pgShift(b,i+1,-1);undoClr(b)}
const pageUsed=(b,i)=>pageHas(b.pages[i])||projects.some(p=>p.items.some(it=>it.book===b.id&&it.pg===i))||(b.pages[i].asg||[]).length||(b.pages[i].appts||[]).length;
// prima pagina di quella data; se manca la crea al posto giusto
function dayIdx(b,d,create){let i=b.pages.findIndex(p=>p.date===d);if(i>=0||!create)return i;i=b.pages.findIndex(p=>p.date&&p.date>d);if(i<0)i=b.pages.length;pageInsertAt(b,i,{strokes:[],date:d});return i}
// toglie le pagine vuote lasciate dallo sfoglio (tranne oggi e quelle in vista)
function diaryTidy(b,keep){for(let i=b.pages.length-1;i>=0;i--){const p=b.pages[i];if(!p.date||p.date===today()||(keep&&keep.includes(p.date)))continue;if(!pageUsed(b,i))pageRemoveAt(b,i)}}
function diaryGo(d,noAnim){const b=diaryBook();if(bk!==b){bk=b;undoStack=[];redoStack=[];updUndo()}const keep=[d,addDays(d,1)];diaryTidy(b,keep);
  let i=dayIdx(b,d,true);if(per===2&&!(b.pages[i+1]&&b.pages[i+1].date===d))dayIdx(b,addDays(d,1),true);i=dayIdx(b,d,false);fp=i;b.fp=i;dTabMonth=null;dTabYear=+d.slice(0,4);
  if(view!=='pages')setView('pages');else{resetZoom();layout();redraw();updNav();renderSide()}save()}
function diaryOpen(){diaryGo(today())}
// sfoglio nel diario: per data; le pagine in più dello stesso giorno si sfogliano in ordine
function diaryFlip(d){const b=bk,P=b.pages[fp];if(!P||!P.date){diaryGo(today());return}const go=j=>{fp=j;b.fp=j;resetZoom();redraw();updNav();renderSide();save()};
  if(d>0){const j=fp+per,last=b.pages[Math.min(b.pages.length-1,j-1)];if(b.pages[j]&&b.pages[j].date===last.date){go(j);return}diaryGo(addDays(last.date,1));return}
  if(fp>0&&b.pages[fp-1].date===P.date){go(Math.max(0,fp-per));return}diaryGo(addDays(P.date,-per))}
// altra pagina per lo stesso giorno
function diaryAddPage(){const b=bk,P=b.pages[fp];if(!P||!P.date)return;let i=fp;while(i+1<b.pages.length&&b.pages[i+1].date===P.date)i++;pageInsertAt(b,i+1,{strokes:[],date:P.date});fp=i+1-(per===2?1:0);if(fp<0)fp=0;b.fp=fp;save();layout();redraw();updNav();renderSide();toast('Aggiunta una pagina al '+fmtDate(P.date,{day:'numeric',month:'long'}))}
// cavalierini
var dTabMonth=null,dTabYear=null,dTabsEl=null;
function dayMarks(b,y,m){const pre=y+'-'+String(m+1).padStart(2,'0')+'-',s={};b.pages.forEach((p,i)=>{if(p.date&&p.date.startsWith(pre)&&(pageHas(p)||(p.appts||[]).length))s[+p.date.slice(8)]=(p.appts||[]).length?'ap':'w'});
  if(typeof apptsOn==='function')for(const a of apptsOn(pre))s[+a.date.slice(8)]='ap';return s}
function diaryTabs(){const show=view==='pages'&&bk&&bk.diary&&Z.z<1.05&&!isPhone();if(!show){if(dTabsEl)dTabsEl.hidden=true;return}
  if(!dTabsEl){dTabsEl=el('div','dtabs');document.body.append(dTabsEl)}dTabsEl.hidden=false;const P=bk.pages[fp]||{},cur=P.date||today(),[cy,cm]=cur.split('-').map(Number);
  if(dTabYear==null)dTabYear=cy;const S=slots(),sl=S[S.length-1],sr={left:stage.offsetLeft,top:stage.offsetTop},left=sr.left+sl.x+L.w-2,top=sr.top+L.y+70*L.k,h=L.h-90*L.k;
  const room=innerWidth-left;dTabsEl.classList.toggle('narrow',room<70);Object.assign(dTabsEl.style,{left:Math.min(left,innerWidth-(dTabMonth!=null?96:44))+'px',top:top+'px',height:h+'px'});
  const key=[cur,dTabMonth,dTabYear,h|0,bk.pages.length,ST.ver].join('|');if(dTabsEl._k===key)return;dTabsEl._k=key;dTabsEl.innerHTML='';
  const mc=el('div','dt-col dt-m'),yr=el('button','dt-y',String(dTabYear).slice(2));yr.title='Cambia anno';yr.onclick=()=>{showMenu(yr,m=>{for(const y of[dTabYear-1,dTabYear,dTabYear+1])m.append(mItem(String(y),()=>{hideMenu();dTabYear=y;dTabMonth=0;dTabsEl._k=null;diaryTabs()},{on:y===dTabYear}))})};mc.append(yr);
  MESI.forEach((n,i)=>{const t=el('button','dt dt-mo'+(dTabYear===cy&&i+1===cm?' on':'')+(dTabMonth===i?' open':''),n);t.title=MESIL[i]+' '+dTabYear;t.onclick=()=>{dTabMonth=dTabMonth===i?null:i;dTabsEl._k=null;diaryTabs()};mc.append(t)});
  const td=el('button','dt dt-today','Oggi');td.onclick=()=>diaryGo(today());const ad=el('button','dt dt-add','+');ad.title='Un’altra pagina per questo giorno';ad.setAttribute('aria-label','Aggiungi una pagina a questo giorno');ad.onclick=diaryAddPage;mc.append(td,ad);dTabsEl.append(mc);
  if(dTabMonth!=null){const dc=el('div','dt-col dt-d'),n=new Date(dTabYear,dTabMonth+1,0).getDate(),mk=dayMarks(bk,dTabYear,dTabMonth),tdy=today();
    for(let d=1;d<=n;d++){const iso=dTabYear+'-'+String(dTabMonth+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'),wd=new Date(dTabYear,dTabMonth,d).getDay(),t=el('button','dt dt-dy'+(iso===cur?' on':'')+(iso===tdy?' td':'')+(wd===0?' sun':'')+(mk[d]?' '+mk[d]:''));
      t.append(el('b',null,String(d)),el('i',null,'DLMMGVS'[wd]));t.title=fmtDate(iso);t.onclick=()=>diaryGo(iso);dc.append(t)}dTabsEl.append(dc)}}
// scelta rapida della data (tocco sulla data in basso; sul telefono sostituisce i cavalierini)
function diaryPick(a){const P=bk.pages[fp]||{},cur=P.date||today();let y=+cur.slice(0,4),m=+cur.slice(5,7)-1;
  showMenu(a,M=>{const draw=()=>{M.innerHTML='';const hd=el('div','dp-h'),pv=el('button','b sm','‹'),nx=el('button','b sm','›'),td=el('button','b sm pri','Oggi');pv.onclick=e=>{e.stopPropagation();m--;if(m<0){m=11;y--}draw()};nx.onclick=e=>{e.stopPropagation();m++;if(m>11){m=0;y++}draw()};td.onclick=()=>{hideMenu();diaryGo(today())};
      hd.append(pv,el('b',null,MESIL[m]+' '+y),nx,el('span','grow'),td);M.append(hd);const mo=el('div','dp-mo');MESI.forEach((n,i)=>{const b=el('button','b sm'+(i===m?' pri':''),n);b.onclick=e=>{e.stopPropagation();m=i;draw()};mo.append(b)});M.append(mo);
      const g=el('div','dp-g');for(const w of['L','M','M','G','V','S','D'])g.append(el('span','dp-w',w));const first=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate(),mk=dayMarks(bk,y,m);for(let i=0;i<first;i++)g.append(el('span'));
      for(let d=1;d<=n;d++){const iso=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'),b=el('button','dp-d'+(iso===cur?' on':'')+(iso===today()?' td':'')+(mk[d]?' '+mk[d]:''),String(d));b.onclick=()=>{hideMenu();diaryGo(iso)};g.append(b)}M.append(g)};draw()})}
