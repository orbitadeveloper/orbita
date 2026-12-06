// zoom con due dita
let L0=L;const Z={z:1,tx:0,ty:0},touches=new Map();let pinch=null,tpan=null,lastTap=0,lastTapXY=[0,0],zAnim=0;
function applyZoom(){L={k:L0.k*Z.z,w:L0.w*Z.z,h:L0.h*Z.z,x:L0.x*Z.z+Z.tx,y:L0.y*Z.z+Z.ty}}
function clampZoom(){Z.z=Math.max(1,Math.min(4,Z.z));if(Z.z<1.01){Z.z=1;Z.tx=0;Z.ty=Math.max(-H*.45,Math.min(H*.25,Z.ty));return}Z.tx=Math.min(0,Math.max(W-W*Z.z,Z.tx));Z.ty=Math.min(0,Math.max(H-H*Z.z,Z.ty))}
function zoomTo(z,cx,cy){const bx=(cx-Z.tx)/Z.z,by=(cy-Z.ty)/Z.z,to={z,tx:cx-bx*z,ty:cy-by*z},fr={...Z};const T=Object.assign({},Z);Z.z=to.z;Z.tx=to.tx;Z.ty=to.ty;clampZoom();Object.assign(to,Z);Object.assign(Z,T);
  cancelAnimationFrame(zAnim);const t0=performance.now(),D=matchMedia('(prefers-reduced-motion: reduce)').matches?1:200;
  const step=t=>{const u=Math.min(1,(t-t0)/D),e=1-Math.pow(1-u,3);Z.z=fr.z+(to.z-fr.z)*e;Z.tx=fr.tx+(to.tx-fr.tx)*e;Z.ty=fr.ty+(to.ty-fr.ty)*e;applyZoom();redraw();if(u<1)zAnim=requestAnimationFrame(step)};zAnim=requestAnimationFrame(step)}
function resetZoom(){Z.z=1;Z.tx=0;Z.ty=0;applyZoom()}
function slots(){const o=[];for(let i=0;i<per;i++)o.push({pg:fp+i,x:L.x+i*L.w,y:L.y,side:per===2?(i?'r':'l'):'r'});return o}
const slotOf=pg=>slots().find(s=>s.pg===pg);

function resize(){DPR=window.devicePixelRatio||1;W=stage.clientWidth;H=stage.clientHeight;for(const c of [base,live]){c.width=Math.round(W*DPR);c.height=Math.round(H*DPR)}
  bctx.setTransform(DPR,0,0,DPR,0,0);lctx.setTransform(DPR,0,0,DPR,0,0);layout();redraw();updNav()}

function drawPage(sl){const c=bctx,pg=page(sl.pg),k=L.k;
  c.save();c.shadowColor='rgba(20,22,29,.16)';c.shadowBlur=16;c.shadowOffsetY=5;c.fillStyle='#FFFEFA';
  const R=10;c.beginPath();if(c.roundRect)c.roundRect(sl.x,sl.y,L.w,L.h,per===2?(sl.side==='l'?[R,0,0,R]:[0,R,R,0]):R);else c.rect(sl.x,sl.y,L.w,L.h);c.fill();c.restore();
  c.save();c.translate(sl.x,sl.y);c.scale(k,k);c.beginPath();c.rect(0,0,PW,PH);c.clip();
  const DL=bk.diary?diaryLay(bk,sl.pg):null,t=PAPERS[bk.paper||0][0],g=30,top=DL?DL.top:96,bot=PH-48;
  if(t!=='blank'&&!pg.bg){c.strokeStyle=t==='grid'?'#E4E7EF':'#DCE2EC';c.lineWidth=1;c.beginPath();
    for(let y=top;y<=bot;y+=g){c.moveTo(32,y);c.lineTo(PW-32,y)}
    if(t==='grid')for(let x=32;x<=PW-32;x+=g){c.moveTo(x,top);c.lineTo(x,top+Math.floor((bot-top)/g)*g)}
    c.stroke()}
  c.strokeStyle='#C9C2F5';c.lineWidth=1.5;c.beginPath();c.moveTo(32,70);c.lineTo(PW-32,70);c.stroke();
  const outer=sl.side==='l'?'left':'right',ox=outer==='left'?32:PW-32;
  c.textAlign=outer;c.fillStyle='#4A37C9';c.font='600 17px Inter,sans-serif';
  c.fillText(pg.date?fmtDate(pg.date):'',ox,56);
  c.fillStyle='#8A90A0';c.font='500 13px Inter,sans-serif';c.fillText(String(sl.pg+1),ox,PH-20);
  if(per===2){const gx=sl.side==='l'?PW:0,gr=c.createLinearGradient(gx,0,sl.side==='l'?PW-36:36,0);gr.addColorStop(0,'rgba(20,22,29,.13)');gr.addColorStop(1,'rgba(20,22,29,0)');c.fillStyle=gr;c.fillRect(sl.side==='l'?PW-36:0,0,36,PH)}
  if(pg.bg||pg.imgs)drawMedia(c,pg);
  if(DL)drawDiaryBoxes(c,bk,sl.pg,DL);
  if(auPlay){for(const s of pg.strokes){c.globalAlpha=auAlpha(s);drawStroke(c,s,0)}c.globalAlpha=1}else for(const s of pg.strokes)drawStroke(c,s,0);
  drawAsgBars(c,sl.pg);
  c.restore()}

function drawStroke(c,s,oy){
  c.save();c.translate(0,-oy);c.lineCap='round';c.lineJoin='round';c.strokeStyle=s.color;
  if(s.t==='shape'){c.lineWidth=s.w;const[a,b]=[s.a,s.b];c.beginPath();
    if(s.kind==='line'||s.kind==='arrow'){c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);
      if(s.kind==='arrow'){const ang=Math.atan2(b[1]-a[1],b[0]-a[0]),Lh=10+s.w*3;
        c.moveTo(b[0],b[1]);c.lineTo(b[0]-Lh*Math.cos(ang-.45),b[1]-Lh*Math.sin(ang-.45));
        c.moveTo(b[0],b[1]);c.lineTo(b[0]-Lh*Math.cos(ang+.45),b[1]-Lh*Math.sin(ang+.45))}}
    else if(s.kind==='rect'){c.rect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))}
    else{c.ellipse((a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(b[0]-a[0])/2||1,Math.abs(b[1]-a[1])/2||1,0,0,Math.PI*2)}
    c.stroke();c.restore();return}
  const p=s.pts;
  if(s.t==='hl'){c.globalAlpha=.32;c.lineWidth=s.w;c.beginPath();c.moveTo(p[0][0],p[0][1]);
    for(let i=1;i<p.length-1;i++){c.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2)}
    const l=p[p.length-1];c.lineTo(l[0],l[1]);c.stroke();c.restore();return}
  if(p.length<3){c.fillStyle=s.color;c.beginPath();c.arc(p[0][0],p[0][1],s.w*(.4+p[0][2]*.9)/2+.4,0,Math.PI*2);c.fill();c.restore();return}
  let px=p[0][0],py=p[0][1];
  for(let i=1;i<p.length-1;i++){const mx=(p[i][0]+p[i+1][0])/2,my=(p[i][1]+p[i+1][1])/2;
    c.lineWidth=s.w*(.4+p[i][2]*.9);c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(p[i][0],p[i][1],mx,my);c.stroke();px=mx;py=my}
  c.restore()}

function redraw(){bctx.clearRect(0,0,W,H);if(view==='pages'&&bk)for(const sl of slots())drawPage(sl);drawLive();diaryTabs();apDraw()}
function withPg(pg,fn){const sl=slotOf(pg);if(!sl)return false;lctx.save();lctx.translate(sl.x,sl.y);lctx.scale(L.k,L.k);fn();lctx.restore();return true}
function drawLive(){lctx.clearRect(0,0,W,H);if(view!=='pages'){selBar.classList.remove('show');return}
  if(cur&&(cur.t==='pen'||cur.t==='hl'||cur.t==='shape'))withPg(cur.pg,()=>drawStroke(lctx,snapped||cur,0));
  if(st.tool==='sort')drawSortOverlay();
  if(flash&&Date.now()<flash.until)withPg(flash.pg,()=>{const f=flash.b,t=(flash.until-Date.now())/2600,a=Math.min(1,t*2);lctx.globalAlpha=a;lctx.fillStyle='rgba(198,243,107,.35)';lctx.strokeStyle='#6A5AE0';lctx.lineWidth=3/L.k;lctx.fillRect(f.x0-12,f.y0-12,f.x1-f.x0+24,f.y1-f.y0+24);lctx.strokeRect(f.x0-12,f.y0-12,f.x1-f.x0+24,f.y1-f.y0+24);lctx.globalAlpha=1});
  if(cur&&cur.t==='erase'&&cur.cq)withPg(cur.pg,()=>{lctx.strokeStyle='#6A5AE0';lctx.fillStyle='rgba(106,90,224,.10)';lctx.lineWidth=1.5/L.k;lctx.beginPath();lctx.arc(cur.cq[0],cur.cq[1],eraseR(),0,Math.PI*2);lctx.fill();lctx.stroke()});
  if(cur&&cur.t==='lasso')withPg(cur.pg,()=>{lctx.setLineDash([6,6]);lctx.strokeStyle='#7B5CE0';lctx.lineWidth=1.5/L.k;lctx.beginPath();cur.pts.forEach((q,i)=>i?lctx.lineTo(q[0],q[1]):lctx.moveTo(q[0],q[1]));lctx.stroke()});
  const bb=selBox(),sl=bb&&slotOf(selPg);selBar.classList.toggle('show',!!sl);
  if(sl){withPg(selPg,()=>{lctx.setLineDash([6,5]);lctx.strokeStyle='#7B5CE0';lctx.lineWidth=1.5/L.k;lctx.fillStyle='rgba(139,124,255,.07)';lctx.fillRect(bb.x,bb.y,bb.w,bb.h);lctx.strokeRect(bb.x,bb.y,bb.w,bb.h)});
    const sr=stage.getBoundingClientRect(),sx=sl.x+bb.x*L.k,sy=sl.y+bb.y*L.k;
    selBar.style.left=(sr.left+Math.max(8,Math.min(W-330,sx)))+'px';selBar.style.top=Math.max(sr.top+8,sr.top+sy-58)+'px'}}

function shapePts(s){const[a,b]=[s.a,s.b],out=[];
  if(s.kind==='ellipse'){const cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2,rx=Math.abs(b[0]-a[0])/2,ry=Math.abs(b[1]-a[1])/2;for(let i=0;i<40;i++){const t=i/40*Math.PI*2;out.push([cx+rx*Math.cos(t),cy+ry*Math.sin(t),.5])}}
  else if(s.kind==='rect'){const c=[[a[0],a[1]],[b[0],a[1]],[b[0],b[1]],[a[0],b[1]],[a[0],a[1]]];for(let k=0;k<4;k++)for(let i=0;i<10;i++){const u=i/10;out.push([c[k][0]+(c[k+1][0]-c[k][0])*u,c[k][1]+(c[k+1][1]-c[k][1])*u,.5])}}
  else for(let i=0;i<=20;i++){const u=i/20;out.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,.5])}
  return out}
function selBox(){if(!sel.length||selPg<0||!bk)return null;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const s of page(selPg).strokes)if(sel.includes(s.id))for(const q of s.pts){x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1])}
  return x0>x1?null:{x:x0-10,y:y0-10,w:x1-x0+20,h:y1-y0+20}}
function inPoly(x,y,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
function recognize(s){const p=s.pts;if(p.length<8)return null;
  let len=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<p.length;i++){if(i)len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);x0=Math.min(x0,p[i][0]);y0=Math.min(y0,p[i][1]);x1=Math.max(x1,p[i][0]);y1=Math.max(y1,p[i][1])}
  const a=p[0],b=p[p.length-1],chord=Math.hypot(b[0]-a[0],b[1]-a[1]),sz=Math.max(x1-x0,y1-y0);if(sz<40)return null;
  const mk=(kind,A,B)=>({t:'shape',kind,a:A,b:B,color:s.color,w:s.w,id:s.id,pg:s.pg});
  if(chord/len>.9)return mk('line',[a[0],a[1]],[b[0],b[1]]);
  if(chord<sz*.3){const cx=(x0+x1)/2,cy=(y0+y1)/2,rx=(x1-x0)/2||1,ry=(y1-y0)/2||1,m=Math.min(rx,ry);let er=0,rr=0;
    for(const q of p){er+=Math.abs(Math.hypot((q[0]-cx)/rx,(q[1]-cy)/ry)-1)*m;rr+=Math.min(Math.abs(q[0]-x0),Math.abs(q[0]-x1),Math.abs(q[1]-y0),Math.abs(q[1]-y1))}
    return er<rr?mk('ellipse',[x0,y0],[x1,y1]):mk('rect',[x0,y0],[x1,y1])}
  return null}

function hit(e,pg){const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  const sl=pg!==undefined?slotOf(pg):slots().find(s=>x>=s.x&&x<=s.x+L.w&&y>=s.y&&y<=s.y+L.h);if(!sl)return null;
  return{pg:sl.pg,q:[(x-sl.x)/L.k,(y-sl.y)/L.k,e.pointerType==='pen'?(e.pressure||.5):.5]}}
function showStat(){}
const eraseR=()=>8+SIZES[st.size].w*3;
function densify(p,step){const o=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(d/step);
  for(let j=1;j<=n;j++){const u=j/(n+1);o.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u])}o.push(b)}return o}
