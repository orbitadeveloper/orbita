// miniature a sinistra e panoramica di tutte le pagine
const sideEl=document.getElementById('side'),overEl=document.getElementById('over');let thumbT=0;
let showSide=(()=>{try{const v=localStorage.getItem('orbita-miniature');return v===null?window.innerWidth>=600:v==='1'}catch(_){return true}})();
function lastPage(){let n=-1;bk.pages.forEach((p,i)=>{if(pageHas(p))n=i});return n}
function pageCount(){if(bk&&bk.diary)return Math.max(bk.pages.length,1);let n=Math.max(lastPage()+1,fp+per,1);if(per===2&&n%2)n++;return n}
function drawThumb(cv,i,w){const h=Math.round(w*PH/PW),d=window.devicePixelRatio||1;cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.style.width=w+'px';cv.style.height=h+'px';
  const c=cv.getContext('2d'),k=d*w/PW;c.setTransform(k,0,0,k,0,0);c.fillStyle='#FFFEFA';c.fillRect(0,0,PW,PH);
  const P0=bk.pages[i];if(P0&&(P0.bg||P0.imgs))drawMedia(c,P0);else if((PAPERS[bk.paper||0][0])!=='blank'){c.strokeStyle='#E3E7EF';c.lineWidth=2;c.beginPath();for(let y=96;y<=PH-48;y+=30){c.moveTo(32,y);c.lineTo(PW-32,y)}c.stroke()}
  const P=bk.pages[i];if(P)for(const s of P.strokes)drawStroke(c,s,0)}
function fillThumbs(box,w,extra){box.innerHTML='';const n=pageCount();
  for(let i=0;i<n;i++){const b=document.createElement('button');b.className='th'+(i>=fp&&i<fp+per?' on':'');const cv=document.createElement('canvas');drawThumb(cv,i,w);
    const lb=document.createElement('span'),P=bk.pages[i];lb.textContent=(i+1)+(P&&P.date?' · '+fmtDate(P.date,{day:'numeric',month:'short'}):'');b.append(cv,lb);b.onclick=()=>go(i);box.append(b)}
  if(extra){const b=document.createElement('button');b.className='th add';b.style.width=w+'px';b.style.height=Math.round(w*PH/PW)+'px';b.textContent='+ Nuova pagina';b.onclick=()=>go(lastPage()+1);box.append(b)}}
function renderSide(){if(!bk||view!=='pages')return;sideEl.hidden=!showSide;document.getElementById('sideOpen').hidden=showSide;document.getElementById('sideTgl').classList.toggle('on',showSide);if(!showSide)return;
  const l=document.getElementById('sideList');fillThumbs(l,110,false);const a=l.querySelector('.th.on');if(a)a.scrollIntoView({block:'nearest'})}
function renderOver(){document.getElementById('overTitle').textContent=bk.title;fillThumbs(document.getElementById('overGrid'),150,true)}
function schedThumbs(){clearTimeout(thumbT);thumbT=setTimeout(()=>{if(view!=='pages'||!bk)return;if(showSide)renderSide();if(!overEl.hidden)renderOver()},500)}
function go(i){overEl.hidden=true;if(per===2)i-=i%2;if(i<0)i=0;sel=[];cur=null;fp=i;bk.fp=fp;resetZoom();redraw();updNav();save();renderSide()}
function toggleSide(v){showSide=v;try{localStorage.setItem('orbita-miniature',v?'1':'0')}catch(_){}applyInset();renderSide()}
document.getElementById('sideTgl').onclick=()=>toggleSide(!showSide);
document.getElementById('sideHide').onclick=()=>toggleSide(false);
document.getElementById('sideOpen').onclick=()=>toggleSide(true);
document.getElementById('navLbl').onclick=e=>{if(view==='cover'){setView('pages');return}if(bk&&bk.diary){diaryPick(e.currentTarget);return}renderOver();overEl.hidden=false};
document.getElementById('overClose').onclick=()=>{overEl.hidden=true};
function updNav(){const lbl=document.getElementById('navLbl');if(!bk)return;
  if(view==='cover'){lbl.textContent='Copertina';document.getElementById('sideTgl').hidden=true;return}
  if(bk.diary){const a=bk.pages[fp],b2=per===2&&bk.pages[fp+1],f=x=>x&&x.date?fmtDate(x.date,{weekday:'short',day:'numeric',month:'short'}):'';lbl.textContent=b2&&b2.date!==a.date?f(a)+' – '+f(b2):f(a);return}
  lbl.textContent=per===2?'Pagine '+(fp+1)+'–'+(fp+2):'Pagina '+(fp+1);document.getElementById('sideTgl').hidden=false}
document.getElementById('cvEdit').onclick=e=>{e.stopPropagation();openSheet(bk)};
document.getElementById('cvBook').addEventListener('click',()=>setView('pages'));
document.getElementById('cvOpen').onclick=()=>setView('pages');
document.getElementById('toLib').onclick=()=>{bk=null;setView('lib')};
document.getElementById('prev').onclick=()=>flip(-1);
document.getElementById('next').onclick=()=>flip(1);
document.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='ArrowRight')flip(1);if(e.key==='ArrowLeft')flip(-1)});
coverEl.addEventListener('pointerup',e=>{});
let cvSw=null;coverEl.addEventListener('pointerdown',e=>{cvSw={x:e.clientX}});coverEl.addEventListener('pointerup',e=>{if(cvSw&&e.clientX-cvSw.x<-70)setView('pages');cvSw=null});

document.querySelectorAll('[data-tool]').forEach(b=>b.addEventListener('click',()=>{
  if(b.dataset.tool==='shape'&&st.tool==='shape'){const p=document.getElementById('shapePop'),r=b.getBoundingClientRect(),v=bar.classList.contains('vert');
    if(v){p.style.left=(r.right+200>window.innerWidth?r.left-200:r.right+8)+'px';p.style.top=Math.min(r.top,window.innerHeight-180)+'px'}
    else{p.style.left=Math.min(r.left,window.innerWidth-200)+'px';p.style.top=(r.bottom+170>window.innerHeight?r.top-178:r.bottom+8)+'px'}
    p.classList.toggle('show');return}
  st.tool=b.dataset.tool;if(st.tool!=='lasso')sel=[];closeAsg();if(st.tool==='sort')statEl.innerHTML='Smista: tocca un blocco per mandarlo in un progetto';if(holdEraser)setEraserLatch(false);
  document.querySelectorAll('[data-tool]').forEach(x=>x.classList.toggle('on',x===b));drawLive()}));
document.querySelectorAll('[data-shape]').forEach(b=>b.addEventListener('click',()=>{st.shape=b.dataset.shape;document.getElementById('shapeName').textContent=SHAPES[st.shape];document.getElementById('shapePop').classList.remove('show')}));

const colEl=document.getElementById('colors');
colEl.innerHTML=COLORS.map((c,i)=>`<button class="sw${i?'':' on'}" style="background:${c}" data-c="${c}" aria-label="Colore ${i+1}"></button>`).join('');
colEl.querySelectorAll('.sw').forEach(b=>b.addEventListener('click',()=>{st.color=b.dataset.c;colEl.querySelectorAll('.sw').forEach(x=>x.classList.toggle('on',x===b));
  if(st.tool==='eraser'||st.tool==='lasso')document.querySelector('[data-tool=pen]').click()}));
const szEl=document.getElementById('sizes');
szEl.innerHTML=SIZES.map((s,i)=>`<button class="b${i===1?' on':''}" data-s="${i}" aria-label="${s.n}"><span class="dot" style="width:${4+i*4}px;height:${4+i*4}px"></span></button>`).join('');
szEl.querySelectorAll('.b').forEach(b=>b.addEventListener('click',()=>{st.size=+b.dataset.s;szEl.querySelectorAll('.b').forEach(x=>x.classList.toggle('on',x===b))}));

document.getElementById('undo').onclick=()=>{if(!undoStack.length)return;redoStack.push(JSON.stringify(bk.pages));bk.pages=JSON.parse(undoStack.pop());sel=[];updUndo();redraw();save()};
document.getElementById('redo').onclick=()=>{if(!redoStack.length)return;undoStack.push(JSON.stringify(bk.pages));bk.pages=JSON.parse(redoStack.pop());sel=[];updUndo();redraw();save()};
document.getElementById('paper').onclick=()=>{bk.paper=((bk.paper||0)+1)%PAPERS.length;document.getElementById('paperName').textContent=PAPERS[bk.paper][1];redraw();save()};
document.getElementById('penOnly').onclick=e=>{st.penOnly=!st.penOnly;e.currentTarget.classList.toggle('on',st.penOnly);document.getElementById('penOnlyTxt').textContent=st.penOnly?'Solo penna':'Penna e dito'};
let clearArm=0;
document.getElementById('clear').onclick=()=>{const t=document.getElementById('clearTxt');
  if(Date.now()-clearArm<2500){snap();for(const sl of slots()){const P=page(sl.pg);P.strokes=[];P.date=null}sel=[];redraw();save();t.textContent='Pulisci';clearArm=0}
  else{clearArm=Date.now();t.textContent=per===2?'Pulire le 2 pagine?':'Pulire la pagina?';setTimeout(()=>{t.textContent='Pulisci'},2500)}};
document.getElementById('selDel').onclick=()=>{snap();const P=page(selPg);P.strokes=P.strokes.filter(s=>!sel.includes(s.id));sel=[];redraw();save()};
document.getElementById('selDup').onclick=()=>{snap();const P=page(selPg),cp=P.strokes.filter(s=>sel.includes(s.id)).map(s=>{const n=JSON.parse(JSON.stringify(s));n.id=uid++;n.pts.forEach(p=>{p[0]+=24;p[1]+=24});if(n.a){n.a[0]+=24;n.a[1]+=24;n.b[0]+=24;n.b[1]+=24}return n});
  P.strokes.push(...cp);sel=cp.map(s=>s.id);redraw();save()};

