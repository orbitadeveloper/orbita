// animazioni della Guida: piccole scene disegnate dall'app, nei colori del tema, in ciclo
const DEMO={};
function demoMount(box,name){const sc=DEMO[name];if(!sc)return;const wrap=el('div','dm-w'),cv=el('canvas','dm-cv'),pb=el('button','b sm dm-pp','❚❚');pb.setAttribute('aria-label','Pausa');wrap.append(cv,pb);box.append(wrap);
  let t0=performance.now(),paused=false,pt=0,raf=0,vis=true;const D=sc.d||6;
  const colors=()=>{const s=getComputedStyle(box);const g=v=>s.getPropertyValue(v).trim();return{acc:g('--vio')||'#5B5BD6',ink:g('--ink')||'#222',mute:g('--mute')||'#888',card:g('--card')||'#fff',line:g('--line')||'#ccc',panel:g('--panel')||'#fff',paper:'#FFFEFA',pen:'#1d2433'}};
  let C=colors();
  const size=()=>{const w=Math.min(560,box.clientWidth||520),h=Math.round(w*.5),d=window.devicePixelRatio||1;cv.width=w*d;cv.height=h*d;cv.style.width=w+'px';cv.style.height=h+'px';return{w,h,d}};let S=size();
  const frame=now=>{raf=0;if(!box.isConnected)return;if(!paused&&vis){const t=((now-t0)/1000)%D;const c=cv.getContext('2d');c.setTransform(S.d,0,0,S.d,0,0);c.clearRect(0,0,S.w,S.h);
      const k=S.w/520;c.save();c.scale(k,k);try{sc.f(c,t,C)}catch(e){console.warn(e)}c.restore()}raf=requestAnimationFrame(frame)};
  pb.onclick=()=>{paused=!paused;if(paused){pt=performance.now()}else t0+=performance.now()-pt;pb.textContent=paused?'▶':'❚❚';pb.setAttribute('aria-label',paused?'Riproduci':'Pausa')};
  if('IntersectionObserver' in window)new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(cv);
  new ResizeObserver(()=>{S=size();C=colors()}).observe(box);if(!animOn()){t0=performance.now()-D*.85*1000;paused=false}raf=requestAnimationFrame(frame)}
// strumenti di disegno (coordinate su 520×260)
const dmE=x=>x<0?0:x>1?1:x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,dmP=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),dmL=(a,b,p)=>a+(b-a)*p;
function dmRR(c,x,y,w,h,r,fill,stroke,lw){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1;c.stroke()}}
function dmT(c,t,x,y,col,sz,w,al){c.fillStyle=col;c.font=(w||400)+' '+(sz||12)+'px Inter,system-ui,sans-serif';c.textAlign=al||'left';c.textBaseline='middle';c.fillText(t,x,y)}
function dmPaper(c,x,y,w,h,C){dmRR(c,x,y,w,h,8,C.paper,'rgba(0,0,0,.12)',1);c.strokeStyle='rgba(91,91,214,.13)';c.lineWidth=1;for(let yy=y+28;yy<y+h-8;yy+=22){c.beginPath();c.moveTo(x+12,yy);c.lineTo(x+w-12,yy);c.stroke()}}
// tratto scritto a mano, disegnato fino alla frazione p
function dmScrib(c,x,y,len,p,col,seed){c.strokeStyle=col;c.lineWidth=1.8;c.lineCap='round';c.beginPath();const n=Math.max(2,Math.floor(len/2*p));for(let i=0;i<=n;i++){const xx=x+i*2,yy=y+Math.sin(i*.9+(seed||0))*5+Math.sin(i*.37+(seed||0)*2)*2;i?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke()}
function dmPath(c,pts,p,col,lw,dash){if(p<=0)return;let tot=0;const L=[];for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);L.push(d);tot+=d}
  let rem=tot*p;c.strokeStyle=col;c.lineWidth=lw||1.8;c.lineCap='round';c.lineJoin='round';c.setLineDash(dash||[]);c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length&&rem>0;i++){const f=Math.min(1,rem/L[i-1]);c.lineTo(dmL(pts[i-1][0],pts[i][0],f),dmL(pts[i-1][1],pts[i][1],f));rem-=L[i-1]}c.stroke();c.setLineDash([])}
function dmRect(x,y,w,h,j){j=j||0;return[[x,y+j],[x+w,y-j],[x+w+j,y+h],[x-j,y+h+j],[x,y+2]]}
// puntatori: penna e dito (con anello di pressione lunga)
function dmPen(c,x,y,C){c.save();c.translate(x,y);c.rotate(-.6);dmRR(c,-3,-34,6,30,3,C.pen);c.beginPath();c.moveTo(-3,-4);c.lineTo(3,-4);c.lineTo(0,2);c.closePath();c.fillStyle=C.pen;c.fill();c.restore()}
function dmFinger(c,x,y,C,hold,press){c.save();if(hold>0){c.strokeStyle=C.acc;c.lineWidth=3;c.beginPath();c.arc(x,y,20,-Math.PI/2,-Math.PI/2+Math.PI*2*hold);c.stroke()}
  c.globalAlpha=.85;c.fillStyle=press?C.acc:'rgba(120,130,150,.55)';c.beginPath();c.arc(x,y,press?11:13,0,Math.PI*2);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();c.restore()}
function dmToast(c,txt,a,C){if(a<=0)return;c.save();c.globalAlpha=Math.min(1,a);dmRR(c,160,222,200,28,14,C.pen);dmT(c,txt,260,236,'#fff',12,500,'center');c.restore()}
function dmPop(c,x,y,w,rows,C,on,a){if(a<=0)return;c.save();c.globalAlpha=Math.min(1,a);const h=12+rows.length*24;dmRR(c,x,y,w,h,10,C.panel,C.line,1);
  rows.forEach((r,i)=>{const yy=y+18+i*24;if(i===on){dmRR(c,x+5,yy-11,w-10,22,6,'rgba(91,91,214,.22)')}if(r.dot){c.fillStyle=r.dot;c.beginPath();c.arc(x+16,yy,4,0,7);c.fill()}dmT(c,r.t,x+(r.dot?26:12),yy,r.c||C.ink,12,r.b?600:400)});c.restore()}
// 1. scrivere e forme perfette
DEMO.pen={d:7,f(c,t,C){dmPaper(c,20,14,480,232,C);const p1=dmE(dmP(t,.3,2.2)),p2=dmE(dmP(t,2.4,3.8));
  dmScrib(c,50,60,180,dmP(t,.3,1.4),C.pen,1);dmScrib(c,250,62,120,dmP(t,1.4,2.4),C.pen,3);
  const R=dmRect(70,110,150,80,4),snap=t>4.6;
  if(!snap)dmPath(c,R,p2,C.pen,2);else{c.strokeStyle=C.pen;c.lineWidth=2;c.strokeRect(70,110,150,80);if(t<5.6){c.strokeStyle=C.acc;c.globalAlpha=1-(t-4.6);c.lineWidth=5;c.strokeRect(70,110,150,80);c.globalAlpha=1}}
  let px,py;if(t<1.4){const q=dmP(t,.3,1.4);px=50+180*q;const i=(px-50)/2;py=60+Math.sin(i*.9+1)*5+Math.sin(i*.37+2)*2}else if(t<2.4){const q=dmP(t,1.4,2.4);px=250+120*q;const i=(px-250)/2;py=62+Math.sin(i*.9+3)*5+Math.sin(i*.37+6)*2}else if(t<2.4){px=250;py=62}else if(t<3.8){const i=Math.min(R.length-2,Math.floor(p2*4)),f=p2*4-i;px=dmL(R[i][0],R[i+1][0],f);py=dmL(R[i][1],R[i+1][1],f)}else{px=70;py=112}
  if(t>3.8&&t<4.6){c.strokeStyle=C.acc;c.lineWidth=2.5;c.beginPath();c.arc(px,py,14,-1.57,-1.57+6.28*dmP(t,3.8,4.6));c.stroke()}
  dmPen(c,px,py,C);dmT(c,t<3.8?'Scrivi con la S Pen':t<4.6?'Tieni ferma la penna…':'…e la forma diventa perfetta',300,150,C.mute,13,500)}};
// 2. lazo: seleziona e sposta
DEMO.lasso={d:7,f(c,t,C){dmPaper(c,20,14,480,232,C);const mv=dmE(dmP(t,3.6,5));c.save();c.translate(170*mv,30*mv);dmScrib(c,60,80,130,1,C.pen,2);dmScrib(c,60,110,90,1,C.pen,5);c.restore();dmScrib(c,60,180,150,1,C.pen,7);
  const L=[];for(let i=0;i<=40;i++){const a=i/40*Math.PI*2;L.push([125+Math.cos(a)*95,95+Math.sin(a)*45])}const lp=dmP(t,.5,2.6);
  if(t<3.4)dmPath(c,L,lp,C.acc,1.6,[5,4]);if(t>2.8){c.save();c.translate(170*mv,30*mv);c.setLineDash([4,3]);c.strokeStyle=C.acc;c.lineWidth=1.5;c.strokeRect(52,66,152,58);c.setLineDash([]);c.restore()}
  if(t<2.8){const i=Math.floor(lp*40);dmPen(c,L[i][0],L[i][1],C)}else{dmFinger(c,128+170*mv,95+30*mv,C,0,t>3.4&&t<5.2)}
  dmT(c,t<2.8?'Circonda i tratti con il lazo':'Trascina la selezione',300,40,C.mute,13,500)}};
// 3. aree: dal blocco scritto all'attività del progetto
DEMO.areas={d:8,f(c,t,C){dmPaper(c,16,14,250,232,C);dmScrib(c,36,56,150,1,C.pen,1);dmScrib(c,36,78,100,1,C.pen,4);dmScrib(c,36,150,170,1,C.pen,6);dmScrib(c,36,172,120,1,C.pen,8);
  const on=t>.8;if(on){c.setLineDash([5,4]);c.strokeStyle=C.acc;c.lineWidth=1.6;dmRR(c,28,40,190,52,6,'rgba(91,91,214,.08)',C.acc,1.6);dmRR(c,28,134,200,52,6,'rgba(91,91,214,.08)',C.acc,1.6);c.setLineDash([])}
  if(t>1.4&&t<2.6)dmFinger(c,120,66,C,0,t>1.8&&t<2.2);
  const pa=dmP(t,2.1,2.4)-dmP(t,4.6,4.8);dmPop(c,150,70,150,[{t:'Nota   ·   Attività',b:1},{t:'Rossi',dot:'#2E9E6A'},{t:'Bianchi',dot:'#E5484D'}],C,t>3.4?1:t>2.6?0:-1,pa);
  if(t>2.8&&t<3.4)dmFinger(c,240,82,C,0,1);if(t>3.6&&t<4.4)dmFinger(c,190,112,C,0,1);
  const fly=dmE(dmP(t,4.7,5.8));dmT(c,'Progetto Rossi',300,36,C.ink,13,700);dmRR(c,300,50,200,34,8,C.card,C.line,1);dmT(c,'Preventivo cucina',314,67,C.ink,12);dmRR(c,300,90,200,34,8,C.card,C.line,1);dmT(c,'Rilievo misure',314,107,C.ink,12);
  if(t>4.7){c.save();c.globalAlpha=Math.min(1,fly*1.5);const y=dmL(40,130,fly),x=dmL(28,300,fly);dmRR(c,x,y,dmL(190,200,fly),dmL(52,40,fly),8,fly>.95?C.card:'rgba(91,91,214,.12)',C.acc,1.5);
    if(fly>.95){dmT(c,'Chiamare il fornitore',314,150,C.ink,12,600);dmT(c,'dall’agenda · trascritto',314,164,C.mute,10)}c.restore()}
  dmToast(c,'Attività aggiunta a Rossi',dmP(t,5.8,6.1)-dmP(t,7.4,7.8),C)}};
// 4. schemi: testo da una parte, disegno dall'altra
DEMO.schema={d:8,f(c,t,C){const sp=dmE(dmP(t,2.2,3.6));dmPaper(c,16,14,250,232,C);
  if(sp>0){c.save();c.globalAlpha=sp;dmRR(c,306,96,130,122,8,C.paper,C.line,1);dmT(c,'Schema',306,86,C.mute,11,600);c.restore()}
  c.save();c.globalAlpha=1-sp*.6;dmScrib(c,34,46,190,1,C.pen,2);c.restore();
  const fx=dmL(0,250,sp),fy=dmL(0,30,sp);c.save();c.translate(fx,fy);c.strokeStyle=C.pen;c.lineWidth=1.8;c.strokeRect(70,80,90,34);dmScrib(c,86,97,50,1,C.pen,4);c.beginPath();c.moveTo(115,114);c.lineTo(115,140);c.lineTo(110,134);c.moveTo(115,140);c.lineTo(120,134);c.stroke();c.strokeRect(70,142,90,34);dmScrib(c,84,159,54,1,C.pen,9);c.restore();
  if(t>.6&&t<2.2){c.setLineDash([5,4]);dmRR(c,26,30,210,30,6,null,'#2E9E6A',1.5);dmRR(c,60,72,112,112,6,null,C.acc,1.5);c.setLineDash([]);dmT(c,'testo',240,45,'#2E9E6A',11,600);dmT(c,'schema',176,190,C.acc,11,600)}
  if(sp>0){c.save();c.globalAlpha=sp;dmRR(c,290,14,214,48,8,C.card,C.line,1);dmT(c,'Proviamo a scrivere uno schema',302,32,C.ink,12,600);dmT(c,'testo trascritto',302,48,C.mute,10);c.restore()}
  if(t>4.2&&t<5.4){dmFinger(c,370,150,C,0,t>4.5&&t<4.8)}
  const z=dmP(t,4.8,5.3)-dmP(t,7,7.4);if(z>0){c.save();c.globalAlpha=z*.85;c.fillStyle='#050b16';c.fillRect(0,0,520,260);c.globalAlpha=z;dmRR(c,170,20,180,214,10,C.paper);c.strokeStyle=C.pen;c.lineWidth=2.4;c.strokeRect(200,44,120,52);c.beginPath();c.moveTo(260,96);c.lineTo(260,138);c.moveTo(253,130);c.lineTo(260,138);c.lineTo(267,130);c.stroke();c.strokeRect(200,140,120,52);dmScrib(c,222,70,70,1,C.pen,4);dmScrib(c,222,166,74,1,C.pen,9);c.restore();dmT(c,'Tutto schermo',260,250,'#fff',11,500,'center')}
  dmToast(c,'PNG salvato in Schemi su Drive',dmP(t,3.6,3.9)-dmP(t,4.6,4.8),C)}};
// 5. trascinare un progetto in una cartella (col dito: pressione lunga)
DEMO.drag={d:7,f(c,t,C){dmRR(c,20,14,220,232,10,C.card,C.line,1);dmT(c,'CARTELLE E PROGETTI',36,34,C.mute,10,700);
  const hi=t>3.3&&t<4.8;dmRR(c,30,48,200,30,6,hi?'rgba(91,91,214,.22)':null,hi?C.acc:null,1.5);dmT(c,'▸ 📁 Clienti',42,63,C.ink,12,600);
  const rows=[['Sito Rossi','#2E9E6A'],['Cucina Bianchi','#E5484D'],['Logo Verdi','#D9A400']];const lift=dmP(t,1.6,1.7),mv=dmE(dmP(t,1.8,3.4)),drop=t>4.8;
  rows.forEach((r,i)=>{if(i===1&&t>1.6&&!drop)return;let y=94+i*30;if(drop&&i===2)y=94+30;if(drop&&i===1)return;c.fillStyle=r[1];c.beginPath();c.arc(44,y+15,5,0,7);c.fill();dmT(c,r[0],56,y+15,C.ink,12)});
  if(drop){c.save();c.globalAlpha=dmP(t,4.8,5.2);c.fillStyle='#E5484D';c.beginPath();c.arc(58,93,5,0,7);c.fill();dmT(c,'Cucina Bianchi',70,93,C.ink,12);c.restore()}
  if(t>1.6&&!drop){const x=dmL(40,40,mv),y=dmL(124,52,mv);c.save();c.globalAlpha=.9;dmRR(c,x,y,170,26,6,C.panel,C.acc,1.5);c.fillStyle='#E5484D';c.beginPath();c.arc(x+14,y+13,5,0,7);c.fill();dmT(c,'Cucina Bianchi',x+26,y+13,C.ink,12,600);c.restore()}
  const fx=t<1.6?120:dmL(120,120,mv),fy=t<1.6?139:dmL(139,67,mv);if(t>.4&&t<4.8)dmFinger(c,fx,fy,C,t<1.6?dmP(t,.6,1.5):0,t>.6&&t<4.6);
  dmT(c,t<1.6?'Col dito: tieni premuto…':t<4.8?'…e trascina sulla cartella':'Spostato!',270,120,C.mute,13,500);dmT(c,'Con mouse o S Pen basta trascinare',270,146,C.mute,11)}};
// 6. assegnare un file a un progetto e toglierlo
DEMO.assign={d:9,f(c,t,C){dmRR(c,16,14,488,232,10,C.card,C.line,1);const sel=t>.9;
  const files=[['Preventivo.pdf','#E5484D'],['Foto cantiere.jpg','#2E9E6A'],['Misure.xlsx','#2E7D32']];
  files.forEach((f,i)=>{const x=36+i*120,y=70;dmRR(c,x,y,100,90,8,i===0&&sel?'rgba(91,91,214,.18)':null,i===0&&sel?C.acc:C.line,1.2);dmRR(c,x+34,y+14,32,40,4,f[1]);dmT(c,f[0],x+50,y+72,C.ink,10,500,'center');
    if(i===0&&t>4.6&&t<7.2){c.fillStyle='#2E9E6A';c.beginPath();c.arc(x+90,y+10,5,0,7);c.fill()}});
  dmRR(c,36,30,150,26,13,t>1.6&&t<2.2?C.acc:'rgba(91,91,214,.2)');dmT(c,'Assegna a progetto',111,43,t>1.6&&t<2.2?'#fff':C.acc,11,600,'center');
  if(t>.6&&t<1.2)dmFinger(c,86,110,C,0,1);if(t>1.6&&t<2.2)dmFinger(c,111,43,C,0,1);
  const p1=dmP(t,2.1,2.3)-dmP(t,4.2,4.4);dmPop(c,40,60,190,[{t:'Assegna “Preventivo.pdf” a',c:C.mute},{t:'Sito Rossi',dot:'#2E9E6A'},{t:'Cucina Bianchi',dot:'#E5484D'}],C,t>3.2?1:-1,p1);if(t>3&&t<3.8)dmFinger(c,120,102,C,0,1);
  dmToast(c,'1 file assegnato a Sito Rossi',dmP(t,4.4,4.7)-dmP(t,5.6,5.9),C);
  const p2=dmP(t,6,6.2)-dmP(t,7.4,7.6);dmPop(c,40,60,190,[{t:'Già assegnato a',c:C.mute},{t:'Togli da Sito Rossi',dot:'#2E9E6A',c:'#E5484D'},{t:'Assegna a',c:C.mute}],C,t>6.8?1:-1,p2);if(t>6.6&&t<7.2)dmFinger(c,120,102,C,0,1);
  dmToast(c,'File tolto da Sito Rossi',dmP(t,7.6,7.9)-dmP(t,8.6,8.9),C)}};
// 7. file trascinati da un'altra app
DEMO.drop={d:7,f(c,t,C){dmRR(c,10,14,190,232,10,'#f3f4f6','rgba(0,0,0,.1)',1);dmT(c,'Gestore file',24,34,'#333',12,700);
  [['Conferma.pdf','#E5484D'],['Foto.jpg','#2E9E6A'],['Note.txt','#5B5BD6']].forEach((f,i)=>{const y=52+i*40;if(i===0&&t>1&&t<4)return;dmRR(c,22,y,166,32,6,'#fff','rgba(0,0,0,.08)',1);dmRR(c,30,y+7,14,18,2,f[1]);dmT(c,f[0],52,y+16,'#333',11)});
  dmRR(c,210,14,300,232,10,C.card,C.line,1);dmT(c,'Orbita · Explorer',224,34,C.ink,12,700);
  const hov=t>2.6&&t<3.8;dmRR(c,224,50,272,40,8,hov?'rgba(91,91,214,.18)':null,hov?C.acc:C.line,1.2);if(hov){c.setLineDash([5,4]);dmRR(c,222,48,276,44,9,null,C.acc,2);c.setLineDash([])}
  c.fillStyle='#2E9E6A';c.beginPath();c.arc(240,70,5,0,7);c.fill();dmT(c,'Progetto Sito Rossi',252,70,C.ink,12,600);
  const mv=dmE(dmP(t,1.2,2.8));if(t>1&&t<3.9){const x=dmL(30,300,mv),y=dmL(60,62,mv);c.save();c.globalAlpha=.9;dmRR(c,x,y,120,26,6,'#fff',C.acc,1.2);dmRR(c,x+6,y+5,12,16,2,'#E5484D');dmT(c,'Conferma.pdf',x+24,y+13,'#333',11);c.restore();dmFinger(c,x+60,y+13,C,0,1)}
  if(t>3.9){const p=dmP(t,3.9,5);dmRR(c,224,104,272,30,6,null,C.line,1);dmRR(c,232,116,256*p,6,3,C.acc);dmT(c,p<1?'Carico “Conferma.pdf”…':'Conferma.pdf · in Sito Rossi',232,140,C.mute,10)}
  dmToast(c,'File caricato in Sito Rossi',dmP(t,5,5.3)-dmP(t,6.5,6.9),C)}};
