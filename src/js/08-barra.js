// barra flottante: tieni premuto per spostarla
const bar=document.getElementById('bar'),BKEY='orbita-barra-pos';let bScroll=null,bHold=null,bMove=null,eatClick=false;
function placeBar(x,y){const r=bar.getBoundingClientRect();x=Math.max(RW()+4,Math.min(window.innerWidth-r.width-4,x));y=Math.max(4,Math.min(window.innerHeight-r.height-4,y));
  bar.classList.add('placed');bar.style.left=x+'px';bar.style.top=y+'px';return[x,y]}
try{const p=JSON.parse(localStorage.getItem(BKEY)||'null');if(p)requestAnimationFrame(()=>placeBar(p[0],p[1]))}catch(e){}
bar.addEventListener('pointerdown',e=>{if(phAny())return;const r=bar.getBoundingClientRect(),sx=e.clientX,sy=e.clientY;
  bHold={id:e.pointerId,sx,sy,ox:sx-r.left,oy:sy-r.top,t:setTimeout(()=>{bMove=bHold;if(dock){undock();const r2=bar.getBoundingClientRect();bMove.ox=Math.min(bMove.ox,r2.width-20);bMove.oy=Math.min(bMove.oy,r2.height-20);placeBar(bMove.sx-bMove.ox,bMove.sy-bMove.oy)}bar.classList.add('moving');try{bar.setPointerCapture(e.pointerId)}catch(_){};if(navigator.vibrate)try{navigator.vibrate(15)}catch(_){}},450)}});
bar.addEventListener('pointermove',e=>{if(bMove&&e.pointerId===bMove.id){
    const x=e.clientX,y=e.clientY,w=window.innerWidth,h=window.innerHeight,v=bar.classList.contains('vert'),zi=150,zo=230;let want=null;
    if(!v&&(x<zi||x>w-zi)&&y>zo&&y<h-zo)want=true;
    else if(v&&(y<zi||y>h-zi)&&x>zo&&x<w-zo)want=false;
    if(want!==null){const bm=bMove;morph(()=>{bar.classList.toggle('vert',want);bm.ox=24;bm.oy=24;placeBar(x-24,y-24)});try{localStorage.setItem(OKEY,want?'1':'0')}catch(_){}}
    bMove.px=x;bMove.py=y;if(!bMove.raf)bMove.raf=requestAnimationFrame(()=>{if(bMove){bMove.raf=0;placeBar(bMove.px-bMove.ox,bMove.py-bMove.oy)}});bMove.edge=edgeAt(e.clientX,e.clientY);showHint(bMove.edge);return}
  if(bScroll&&e.pointerId===bScroll.id){if(bScroll.v)bar.scrollTop=bScroll.st-(e.clientY-bScroll.y);else bar.scrollLeft=bScroll.st-(e.clientX-bScroll.x);return}
  if(bHold&&Math.hypot(e.clientX-bHold.sx,e.clientY-bHold.sy)>8){clearTimeout(bHold.t);
    const v=bar.classList.contains('vert');if(v?bar.scrollHeight>bar.clientHeight:bar.scrollWidth>bar.clientWidth){bScroll={id:e.pointerId,v,x:e.clientX,y:e.clientY,st:v?bar.scrollTop:bar.scrollLeft};try{bar.setPointerCapture(e.pointerId)}catch(_){}}
    bHold=null}});
function barEnd(e){if(bHold){clearTimeout(bHold.t);bHold=null}
  if(bScroll){bScroll=null;eatClick=true;setTimeout(()=>eatClick=false,350)}
  if(bMove){const r=bar.getBoundingClientRect();try{localStorage.setItem(BKEY,JSON.stringify([r.left,r.top]))}catch(_){};showHint(null);if(bMove.edge)setDock(bMove.edge,true);bMove=null;bar.classList.remove('moving');eatClick=true;setTimeout(()=>eatClick=false,350)}}
bar.addEventListener('pointerup',barEnd);bar.addEventListener('pointercancel',barEnd);
bar.addEventListener('click',e=>{if(eatClick){e.stopPropagation();e.preventDefault();eatClick=false}},true);
bar.addEventListener('contextmenu',e=>e.preventDefault());
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function pop(){}
// morph: la barra cambia forma facendo scivolare ogni pulsante al suo nuovo posto
function morph(change){
  if(calm||!bar.animate){change();return}
  if(!bar.classList.contains('placed')&&!dock){const r=bar.getBoundingClientRect();placeBar(r.left,r.top)}
  const kids=[...bar.querySelectorAll('.grip,.b,.sw,.sep')],r0=bar.getBoundingClientRect(),k0=kids.map(k=>k.getBoundingClientRect());
  bar.getAnimations().forEach(a=>a.cancel());kids.forEach(k=>k.getAnimations().forEach(a=>a.cancel()));
  change();
  const r1=bar.getBoundingClientRect(),E={duration:280,easing:'cubic-bezier(.2,.8,.2,1)'};
  bar.style.overflow='hidden';
  const a=bar.animate([{width:r0.width+'px',height:r0.height+'px',transform:`translate(${r0.left-r1.left}px,${r0.top-r1.top}px)`},{width:r1.width+'px',height:r1.height+'px',transform:'translate(0,0)'}],E);
  a.onfinish=a.oncancel=()=>{bar.style.overflow=''};
  kids.forEach((k,i)=>{const n=k.getBoundingClientRect();if(!n.width||!k0[i].width)return;
    const dx=(k0[i].left-r0.left)-(n.left-r1.left),dy=(k0[i].top-r0.top)-(n.top-r1.top);
    if(Math.abs(dx)+Math.abs(dy)<1)return;
    k.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'translate(0,0)'}],E)})}
const DKEY='orbita-barra-dock',hint=document.getElementById('dockHint');let dock=null;
function edgeAt(x,y){const m=48,w=window.innerWidth,h=window.innerHeight;if(y<m)return'top';if(y>h-m)return'bottom';if(x<m)return'left';if(x>w-m)return'right';return null}
function showHint(ed){if(!ed){hint.style.display='none';return}const v=ed==='left'||ed==='right',w=window.innerWidth,h=window.innerHeight;
  Object.assign(hint.style,{display:'block',left:(ed==='right'?w-96:RW())+'px',top:(ed==='bottom'?h-64:0)+'px',width:(v?96:w-RW())+'px',height:(v?h:64)+'px'})}
// telefono in verticale (barra in alto) e schermi bassi in orizzontale (barra a destra): niente aggancio libero
const phP=()=>window.innerWidth<=600,phL=()=>!phP()&&window.innerHeight<=500,phAny=()=>phP()||phL();
const RW=()=>view==='login'||window.innerWidth<=600||(phL()&&(view==='pages'||view==='cover'))?0:72;
function applyInset(){if(phAny()){const t=phP()?56:0,r=phL()?64:0;stage.style.inset=t+'px '+r+'px 0px 0px';navEl.style.bottom='8px';navEl.style.marginLeft=(-r/2)+'px';coverEl.style.inset=t+'px '+r+'px 76px 0px';return}
  const t=dock==='top'?64:0,b=dock==='bottom'?64:0,l0=RW()+(dock==='left'?96:0),r=dock==='right'?96:0,l=l0+(showSide&&view==='pages'?150:0);stage.style.inset=t+'px '+r+'px '+b+'px '+l+'px';navEl.style.bottom=(b+14)+'px';navEl.style.marginLeft=((l-r)/2)+'px';coverEl.style.inset=t+'px '+r+'px '+(b+76)+'px '+l0+'px';sideEl.style.left=l0+'px';document.getElementById('sideOpen').style.left=l0+'px';sideEl.style.top=t+'px';sideEl.style.bottom=b+'px'}
function setDock(ed,anim){if(anim){morph(()=>setDock(ed));return}dock=ed;bar.classList.remove('dock-top','dock-bottom','dock-left','dock-right');
  if(ed){bar.classList.add('dock-'+ed);bar.classList.toggle('vert',ed==='left'||ed==='right');bar.classList.remove('placed');bar.style.left='';bar.style.top=''}
  applyInset();try{localStorage.setItem(DKEY,ed||'')}catch(_){}}
function undock(){const wasVert=dock==='left'||dock==='right';setDock(null);bar.classList.toggle('vert',wasVert)}
try{const d=localStorage.getItem(DKEY);if(d)setDock(d)}catch(_){}
const OKEY='orbita-barra-vert';
function setVert(v){bar.classList.toggle('vert',v);try{localStorage.setItem(OKEY,v?'1':'0')}catch(_){}
  requestAnimationFrame(()=>{const r=bar.getBoundingClientRect();placeBar(r.left,r.top)})}
try{if(!dock&&localStorage.getItem(OKEY)==='1')bar.classList.add('vert')}catch(_){}
document.getElementById('orient').onclick=()=>morph(()=>{bar.classList.toggle('vert');try{localStorage.setItem(OKEY,bar.classList.contains('vert')?'1':'0')}catch(_){};if(bar.classList.contains('placed')){const r=bar.getBoundingClientRect();placeBar(r.left,r.top)}});
// la barra si riduce mentre scrivi solo se l'opzione è attiva (Impostazioni): altrimenti la disposizione resta sempre uguale
const barCompactOn=()=>lsGet('orbita-barra-compatta',false)===true;
function setCompact(v){if(v&&!barCompactOn())v=false;if(bar.classList.contains('compact')===v)return;bar.classList.toggle('compact',v);
  if(!v&&!dock&&bar.classList.contains('placed'))requestAnimationFrame(()=>{const r=bar.getBoundingClientRect();placeBar(r.left,r.top)})}
document.getElementById('more').onclick=()=>setCompact(false);
window.addEventListener('resize',()=>{applyInset();if(bar.classList.contains('placed')&&!phAny()){const r=bar.getBoundingClientRect();placeBar(r.left,r.top)}});

