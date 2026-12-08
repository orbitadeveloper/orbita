// gomma precisa: toglie solo la parte del tratto sotto il cerchio e divide il resto
function eraseAt(pg,q){const r=eraseR(),r2=r*r,P=page(pg),out=[];let changed=false;
  for(const s of P.strokes){let pts=s.pts;
    if(s.t==='shape'){pts=(s.kind==='ellipse'?[...s.pts,s.pts[0]]:s.pts).map(p=>[p[0],p[1],.667]);pts=densify(pts,2)}
    let near=false;const rr=(r+10)*(r+10);for(const p of pts){const dx=p[0]-q[0],dy=p[1]-q[1];if(dx*dx+dy*dy<rr){near=true;break}}
    if(!near){out.push(s);continue}
    if(s.t!=='shape')pts=densify(pts,1.5);
    const segs=[];let seg=[];for(const p of pts){const dx=p[0]-q[0],dy=p[1]-q[1];if(dx*dx+dy*dy<r2){if(seg.length)segs.push(seg);seg=[]}else seg.push(p)}if(seg.length)segs.push(seg);
    if(s.t!=='shape'&&segs.length===1&&segs[0].length===pts.length){out.push(s);continue}
    changed=true;const t=s.t==='hl'?'hl':'pen';
    for(const sg of segs){if(sg.length<2)continue;out.push({t,color:s.color,w:s.w,pts:sg,id:uid++})}}
  if(changed){P.strokes=out;redraw()}}

stage.addEventListener('pointerdown',e=>{
  if(view!=='pages')return;
  document.getElementById('shapePop').classList.remove('show');showStat(e);
  if(e.pointerType==='pen')lastPen=Date.now();
  if(e.pointerType==='touch'){
    // palmo: contatto largo, oppure penna usata da poco (anche solo avvicinata): il dito non sposta né ingrandisce
    if((e.width||0)>=34||(e.height||0)>=34||Date.now()-lastPen<1500){if(!touches.size)return;pinch=null;swipe=null;tpan=null;return}
    if(!touches.size&&(drag||(cur&&cur.pid!==undefined&&cur.pid!==e.pointerId&&!touches.size)))return;
    touches.set(e.pointerId,[e.clientX,e.clientY]);try{stage.setPointerCapture(e.pointerId)}catch(_){}
    if(touches.size===2){if(cur&&touches.has(cur.pid)){cur=null;snapped=null;drawLive()}swipe=null;tpan=null;
      const[a,b]=[...touches.values()];pinch={d0:Math.hypot(a[0]-b[0],a[1]-b[1])||1,c0:[(a[0]+b[0])/2,(a[1]+b[1])/2],z0:Z.z,tx0:Z.tx,ty0:Z.ty};return}
    if(touches.size>2)return;
    if(st.penOnly){swipe={x:e.clientX,y:e.clientY,id:e.pointerId,t:Date.now()};tpan={x:e.clientX,y:e.clientY,tx:Z.tx,ty:Z.ty};return}
  }
  const h=hit(e);if(!h)return;
  if(auListen&&auTap(h.pg,h.q))return;
  if(bk.diary&&st.tool!=='lasso'&&diaryTap(h.pg,h.q,e))return;
  if(st.tool==='sort'){sortTapAt(e);return}
  stage.setPointerCapture(e.pointerId);const q=h.q;
  const penBtn=e.pointerType==='pen'&&((e.buttons&34)||e.button===2||e.button===5);
  if(st.tool==='eraser'||holdEraser||penBtn){sel=[];clearTimeout(idleT);setCompact(true);snap();cur={t:'erase',pg:h.pg,cq:q,pid:e.pointerId};eraseAt(h.pg,q);drawLive();return}
  if(st.tool==='lasso'){const bb=selBox();
    if(bb&&h.pg===selPg&&q[0]>bb.x&&q[0]<bb.x+bb.w&&q[1]>bb.y&&q[1]<bb.y+bb.h){snap();drag={x:q[0],y:q[1],pg:h.pg};return}
    sel=[];selPg=h.pg;cur={t:'lasso',pts:[q],pg:h.pg,img:imgAt(h.pg,q),x0:e.clientX,y0:e.clientY};drawLive();return}
  sel=[];clearTimeout(idleT);setCompact(true);
  if(st.tool==='shape'){cur={t:'shape',kind:st.shape,a:[q[0],q[1]],b:[q[0],q[1]],color:st.color,w:SIZES[st.size].w,id:uid++,pg:h.pg};drawLive();return}
  const hl=st.tool==='hl';
  cur={t:hl?'hl':'pen',color:hl?'#F5D90A':st.color,w:hl?18+SIZES[st.size].w*3:SIZES[st.size].w,pts:[q],id:uid++,pid:e.pointerId,pg:h.pg,t0:Date.now()};snapped=null;drawLive()});

stage.addEventListener('pointermove',e=>{
  if(e.pointerType==='pen')lastPen=Date.now();
  if(e.pointerType==='touch'&&touches.has(e.pointerId)){touches.set(e.pointerId,[e.clientX,e.clientY]);
    if(pinch&&(Date.now()-lastPen<1500||(e.width||0)>=34)){pinch=null;return}
    if(pinch&&touches.size>=2){const[a,b]=[...touches.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),r=stage.getBoundingClientRect();
      const cx0=pinch.c0[0]-r.left,cy0=pinch.c0[1]-r.top,cx=(a[0]+b[0])/2-r.left,cy=(a[1]+b[1])/2-r.top,nz=Math.max(1,Math.min(4,pinch.z0*d/pinch.d0));
      const bx=(cx0-pinch.tx0)/pinch.z0,by=(cy0-pinch.ty0)/pinch.z0;Z.z=nz;Z.tx=cx-bx*nz;Z.ty=cy-by*nz;clampZoom();applyZoom();redraw();return}
    if(swipe&&e.pointerId===swipe.id){if(Z.z>1&&tpan){Z.tx=tpan.tx+(e.clientX-tpan.x);Z.ty=tpan.ty+(e.clientY-tpan.y);clampZoom();applyZoom();redraw()}return}
    if(pinch)return}
  if(cur&&cur.pid!==undefined&&e.pointerId!==cur.pid)return;
  if(e.pointerType==='pen')showStat(e);
  if(drag){const h=hit(e,drag.pg);if(!h)return;const q=h.q,dx=q[0]-drag.x,dy=q[1]-drag.y;drag.x=q[0];drag.y=q[1];
    for(const s of page(drag.pg).strokes)if(sel.includes(s.id)){s.pts.forEach(p=>{p[0]+=dx;p[1]+=dy});if(s.a){s.a[0]+=dx;s.a[1]+=dy;s.b[0]+=dx;s.b[1]+=dy}}redraw();return}
  if(!cur)return;
  const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
  const at=ev=>{const h=hit(ev,cur.pg);return h&&h.q};
  if(cur.t==='erase'){for(const ev of evs){const q=at(ev);if(q){eraseAt(cur.pg,q);cur.cq=q}}drawLive();return}
  if(cur.t==='shape'){const q=at(e);if(q){cur.b=[q[0],q[1]];drawLive()}return}
  for(const ev of evs){const q=at(ev);if(!q)continue;const l=cur.pts[cur.pts.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])>.6)cur.pts.push(q)}
  if(cur.t==='pen'){const l=cur.pts[cur.pts.length-1];
    if(!cur.hold||Math.hypot(l[0]-cur.hold[0],l[1]-cur.hold[1])>4){cur.hold=l;snapped=null;clearTimeout(holdT);
      holdT=setTimeout(()=>{if(cur&&cur.t==='pen'){snapped=recognize(cur);if(snapped)drawLive()}},700)}}
  drawLive()});

function end(e){
  if(e.pointerType==='touch'&&touches.has(e.pointerId)){touches.delete(e.pointerId);
    if(pinch){if(touches.size<2)pinch=null;swipe=null;tpan=null;return}
    if(swipe&&e.pointerId===swipe.id){const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y,dt=Date.now()-swipe.t;swipe=null;tpan=null;
      if(e.type==='pointerup'&&Math.hypot(dx,dy)<12&&dt<280&&st.tool==='sort'){sortTapAt(e);return}
      if(e.type==='pointerup'&&Math.hypot(dx,dy)<12&&dt<280){const now=Date.now();
        if(now-lastTap<350&&Math.hypot(e.clientX-lastTapXY[0],e.clientY-lastTapXY[1])<50){lastTap=0;const r=stage.getBoundingClientRect();zoomTo(Z.z>1?1:2.2,e.clientX-r.left,e.clientY-r.top)}
        else{lastTap=now;lastTapXY=[e.clientX,e.clientY]}return}
      if(Z.z===1&&Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.3)flip(dx<0?1:-1);return}}
  if(cur&&cur.pid!==undefined&&e.pointerId!==cur.pid)return;
  clearTimeout(holdT);
  if(cur||drag){clearTimeout(idleT);idleT=setTimeout(()=>setCompact(false),4000)}
  if(drag){drag=null;save();return}
  if(!cur)return;
  if(cur.t==='erase'){save();cur=null;drawLive();return}
  if(cur.t==='lasso'){const poly=cur.pts,pg=cur.pg,tapImg=cur.img&&Math.hypot(e.clientX-cur.x0,e.clientY-cur.y0)<8?cur.img:null;cur=null;if(tapImg){drawLive();imgEdit(pg,tapImg);return}
    if(poly.length>4){sel=page(pg).strokes.filter(s=>{const n=s.pts.filter(p=>inPoly(p[0],p[1],poly)).length;return n>s.pts.length*.6}).map(s=>s.id);selPg=pg}redraw();return}
  snap();const s=snapped||cur;
  if(s.t==='shape'){if(Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1])<4){cur=null;snapped=null;undoStack.pop();updUndo();drawLive();return}s.pts=shapePts(s)}
  const P=page(s.pg);delete s.pid;delete s.hold;delete s.pg;if(!P.date)P.date=today();if(s.t0)s.d=Date.now()-s.t0;compactStroke(s);if(auRec&&auRec.book===bk.id)s.au={r:auRec.id,t:Date.now()-auRec.t0};P.strokes.push(s);
  cur=null;snapped=null;redraw();save()}
stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
stage.addEventListener('wheel',e=>{e.preventDefault();if(view!=='pages')return;
  if(e.ctrlKey){const r=stage.getBoundingClientRect(),cx=e.clientX-r.left,cy=e.clientY-r.top,nz=Math.max(1,Math.min(4,Z.z*Math.exp(-e.deltaY*.01))),bx=(cx-Z.tx)/Z.z,by=(cy-Z.ty)/Z.z;Z.z=nz;Z.tx=cx-bx*nz;Z.ty=cy-by*nz;clampZoom();applyZoom();redraw();return}
  if(Z.z>1){Z.tx-=e.deltaX;Z.ty-=e.deltaY;clampZoom();applyZoom();redraw();return}const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
  if(Math.abs(d)<20||Date.now()-wheelT<450)return;wheelT=Date.now();flip(d>0?1:-1)},{passive:false});

// pulsante gomma flottante: tienilo premuto col dito e cancella con la penna
const fab=document.getElementById('fab'),FKEY='orbita-gomma-pos';let fabP=null;
try{const fp0=JSON.parse(localStorage.getItem(FKEY)||'null');if(fp0){fab.style.left=fp0[0]+'px';fab.style.top=fp0[1]+'px';fab.style.right='auto';fab.style.bottom='auto'}}catch(_){}
fab.addEventListener('pointerdown',e=>{e.preventDefault();const r=fab.getBoundingClientRect();fabP={id:e.pointerId,sx:e.clientX,sy:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top,moved:false};
  try{fab.setPointerCapture(e.pointerId)}catch(_){}});
fab.addEventListener('pointermove',e=>{if(!fabP||e.pointerId!==fabP.id)return;if(!fabP.moved&&Math.hypot(e.clientX-fabP.sx,e.clientY-fabP.sy)<16)return;fabP.moved=true;
  const x=Math.max(6,Math.min(window.innerWidth-70,e.clientX-fabP.ox)),y=Math.max(6,Math.min(window.innerHeight-70,e.clientY-fabP.oy));
  Object.assign(fab.style,{left:x+'px',top:y+'px',right:'auto',bottom:'auto'})});
function fabEnd(e){if(!fabP||e.pointerId!==fabP.id)return;if(fabP.moved){const r=fab.getBoundingClientRect();try{localStorage.setItem(FKEY,JSON.stringify([r.left,r.top]))}catch(_){}}
  fabMoved=fabP.moved;fabP=null}
let fabMoved=false;fab.addEventListener('click',e=>{e.preventDefault();if(fabMoved){fabMoved=false;return}setEraserLatch(!holdEraser)});
function setEraserLatch(v){holdEraser=v;fab.classList.toggle('on',v);fab.querySelector('span').textContent=v?'Gomma attiva':'Gomma';if(v&&navigator.vibrate)try{navigator.vibrate(10)}catch(_){}}
fab.addEventListener('pointerup',fabEnd);fab.addEventListener('pointercancel',fabEnd);fab.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('contextmenu',e=>e.preventDefault());

