document.getElementById('insBtn').onclick=e=>insertMenu(e.currentTarget);
// sposta, ridimensiona ed elimina un'immagine della pagina (tocco col lazo sull'immagine, o subito dopo l'inserimento)
function imgAt(pg,q){const P=bk&&bk.pages[pg];if(!P||!P.imgs)return null;for(let i=P.imgs.length-1;i>=0;i--){const o=P.imgs[i];if(q[0]>=o.x&&q[0]<=o.x+o.w&&q[1]>=o.y&&q[1]<=o.y+o.h)return o}return null}
function imgEdit(pg,o){const sl=slotOf(pg);if(!sl)return;const sr=stage.getBoundingClientRect(),ov=el('div','ie-ov'),bx=el('div','ie-box'),hd=el('div','ie-h'),bar=el('div','ie-bar');
  const im=mediaImg(o.m);if(im){const cv=el('canvas','ie-cv');cv.width=Math.min(800,im.width);cv.height=Math.round(cv.width*im.height/im.width);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);bx.append(cv)}
  bx.append(hd);ov.append(bx,bar);document.body.append(ov);const P=bk.pages[pg],T={x:o.x,y:o.y,w:o.w,h:o.h};
  const k=L.k,place=()=>{Object.assign(bx.style,{left:(sr.left+sl.x+T.x*k)+'px',top:(sr.top+sl.y+T.y*k)+'px',width:(T.w*k)+'px',height:(T.h*k)+'px'});
    const r=bx.getBoundingClientRect();bar.style.left=Math.max(8,Math.min(innerWidth-bar.offsetWidth-8,r.left))+'px';bar.style.top=(r.bottom+10+bar.offsetHeight>innerHeight?Math.max(8,r.top-bar.offsetHeight-10):r.bottom+10)+'px'};
  // l'immagine vera resta nascosta finché la sposti, così non si vede doppia
  snap();P.imgs=P.imgs.filter(x=>x!==o);redraw();
  const b=(t,f,c)=>{const x=el('button','b sm'+(c?' '+c:''),t);x.onclick=e=>{e.stopPropagation();f()};bar.append(x)};
  const fin=keep=>{ov.remove();document.removeEventListener('keydown',esc,true);if(keep){Object.assign(o,T);P.imgs.push(o)}else toast('Immagine eliminata',()=>document.getElementById('undo').click(),'Annulla');save();redraw();schedThumbs()};
  b('Elimina',()=>fin(false),'dang');b('Porta in fondo',()=>{Object.assign(o,T);P.imgs.unshift(o);ov.remove();document.removeEventListener('keydown',esc,true);save();redraw()});b('Fatto',()=>fin(true),'pri');
  const esc=e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();fin(true)}};document.addEventListener('keydown',esc,true);ov._close=()=>fin(true);place();
  let g=null;const down=(e,mode)=>{e.preventDefault();e.stopPropagation();g={mode,x:e.clientX,y:e.clientY,T0:Object.assign({},T),id:e.pointerId};try{e.target.setPointerCapture(e.pointerId)}catch(_){}};
  bx.onpointerdown=e=>down(e,'move');hd.onpointerdown=e=>down(e,'size');
  const mv=e=>{if(!g||e.pointerId!==g.id)return;const dx=(e.clientX-g.x)/k,dy=(e.clientY-g.y)/k;
    if(g.mode==='move'){T.x=Math.max(-T.w*.8,Math.min(PW-T.w*.2,g.T0.x+dx));T.y=Math.max(-T.h*.8,Math.min(PH-T.h*.2,g.T0.y+dy))}
    else{const r=g.T0.h/g.T0.w,w=Math.max(40,g.T0.w+dx);T.w=w;T.h=w*r}place()};
  bx.onpointermove=mv;hd.onpointermove=mv;bx.onpointerup=hd.onpointerup=bx.onpointercancel=hd.onpointercancel=()=>{g=null};
  ov.onpointerdown=e=>{if(e.target===ov)fin(true)}}
// scansione: foto del documento, quattro angoli da sistemare, raddrizzata e (se vuoi) resa più leggibile → nuova pagina
async function scanDoc(){const F=await pickFile('image/*','environment');if(!F.length)return;const src=await createImageBitmap(await shrink(F[0],2000,.92));
  const ov=el('div','fig-full sc-ov'),top=el('div','fig-top'),wrap=el('div','fig-w sc-w'),cv=el('canvas','sc-cv');wrap.append(cv);top.append(el('b',null,'Sposta i quattro angoli sui bordi del foglio'),el('span','grow'));
  const seg=el('div','seg sc-seg');let mode='doc';for(const[k2,l]of[['doc','Documento'],['color','Colori originali']]){const x=el('button',k2===mode?'on':'',l);x.onclick=()=>{mode=k2;seg.querySelectorAll('button').forEach(y=>y.classList.toggle('on',y===x))};seg.append(x)}
  const ca=el('button','b','Annulla'),ok=el('button','b pri','Aggiungi la pagina');top.append(seg,ca,ok);ov.append(top,wrap);document.body.append(ov);
  const W2=wrap.clientWidth-20,H2=wrap.clientHeight-20,s=Math.min(W2/src.width,H2/src.height);cv.width=Math.round(src.width*s);cv.height=Math.round(src.height*s);const c=cv.getContext('2d');
  const C=[[.06,.06],[.94,.06],[.94,.94],[.06,.94]].map(p=>[p[0]*src.width,p[1]*src.height]);
  const draw=()=>{c.drawImage(src,0,0,cv.width,cv.height);c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.rect(0,0,cv.width,cv.height);c.moveTo(C[0][0]*s,C[0][1]*s);for(const p of [C[3],C[2],C[1]])c.lineTo(p[0]*s,p[1]*s);c.closePath();c.fill('evenodd');
    c.strokeStyle='#22D3EE';c.lineWidth=2;c.beginPath();C.forEach((p,i)=>i?c.lineTo(p[0]*s,p[1]*s):c.moveTo(p[0]*s,p[1]*s));c.closePath();c.stroke();for(const p of C){c.fillStyle='#22D3EE';c.beginPath();c.arc(p[0]*s,p[1]*s,11,0,7);c.fill();c.strokeStyle='#fff';c.stroke()}};draw();
  let gi=-1;cv.onpointerdown=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/s,y=(e.clientY-r.top)/s;let best=1e9;C.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-y);if(d<best){best=d;gi=i}});if(best*s>60)gi=-1;else cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(gi<0)return;const r=cv.getBoundingClientRect();C[gi]=[Math.max(0,Math.min(src.width,(e.clientX-r.left)/s)),Math.max(0,Math.min(src.height,(e.clientY-r.top)/s))];draw()};cv.onpointerup=()=>{gi=-1};
  const close=()=>{ov.remove();if(src.close)src.close()};ov._close=close;ca.onclick=close;
  ok.onclick=async()=>{ok.disabled=true;ok.textContent='Raddrizzo…';await new Promise(r=>setTimeout(r,30));try{const out=warp(src,C,mode==='doc');const b=await new Promise(r=>out.toBlob(r,'image/jpeg',.88)),id=await mediaPut(b);
    snap();const at=Math.min(bk.pages.length,fp+per);bk.pages.splice(at,0,{strokes:[],date:today(),bg:{m:id,w:out.width,h:out.height}});save();close();fp=at-(per===2?at%2:0);bk.fp=fp;layout();redraw();updNav();renderSide();toast('Pagina aggiunta dalla scansione')}catch(e){console.warn(e);toast('Scansione non riuscita');close()}}}
// prospettiva: dal quadrilatero ABCD a un rettangolo, con la proporzione stimata dai lati
function warp(src,C,doc){const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),w=Math.round(Math.max(d(C[0],C[1]),d(C[3],C[2]))),h=Math.round(Math.max(d(C[0],C[3]),d(C[1],C[2]))),k=Math.min(1,1600/Math.max(w,h)),W=Math.round(w*k),H=Math.round(h*k);
  const sc=document.createElement('canvas');sc.width=src.width;sc.height=src.height;const sx=sc.getContext('2d');sx.drawImage(src,0,0);const S=sx.getImageData(0,0,sc.width,sc.height).data,SW=sc.width,SH=sc.height;
  const Hm=homog([[0,0],[W,0],[W,H],[0,H]],C),out=document.createElement('canvas');out.width=W;out.height=H;const oc=out.getContext('2d'),O=oc.createImageData(W,H),D=O.data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const z=Hm[6]*x+Hm[7]*y+1,u=(Hm[0]*x+Hm[1]*y+Hm[2])/z,v=(Hm[3]*x+Hm[4]*y+Hm[5])/z,ui=u|0,vi=v|0,o=(y*W+x)*4;
    if(ui<0||vi<0||ui>=SW-1||vi>=SH-1){D[o]=D[o+1]=D[o+2]=255;D[o+3]=255;continue}const fu=u-ui,fv=v-vi,i0=(vi*SW+ui)*4,i1=i0+4,i2=i0+SW*4,i3=i2+4;
    for(let ch=0;ch<3;ch++)D[o+ch]=S[i0+ch]*(1-fu)*(1-fv)+S[i1+ch]*fu*(1-fv)+S[i2+ch]*(1-fu)*fv+S[i3+ch]*fu*fv;D[o+3]=255}
  if(doc){// fondo bianco e inchiostro più scuro: normalizza su una stima locale del bianco del foglio
    const bs=32,gw=Math.ceil(W/bs),gh=Math.ceil(H/bs),bg=new Float32Array(gw*gh);for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){let m=0;for(let y=gy*bs;y<Math.min(H,(gy+1)*bs);y+=4)for(let x=gx*bs;x<Math.min(W,(gx+1)*bs);x+=4){const o=(y*W+x)*4,l=(D[o]+D[o+1]+D[o+2])/3;if(l>m)m=l}bg[gy*gw+gx]=Math.max(60,m)}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=(y*W+x)*4,b=bg[Math.min(gh-1,(y/bs)|0)*gw+Math.min(gw-1,(x/bs)|0)];for(let ch=0;ch<3;ch++){let v=D[o+ch]/b*255;v=v>235?255:v<0?0:Math.pow(v/255,1.6)*255;D[o+ch]=v}}}
  oc.putImageData(O,0,0);return out}
// omografia che porta i punti P (rettangolo) nei punti Q (foto)
function homog(P,Q){const A=[],B=[];for(let i=0;i<4;i++){const[x,y]=P[i],[u,v]=Q[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);B.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);B.push(v)}
  for(let i=0;i<8;i++){let m=i;for(let r=i+1;r<8;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];[B[i],B[m]]=[B[m],B[i]];
    for(let r=0;r<8;r++){if(r===i)continue;const f=A[r][i]/A[i][i];for(let c=i;c<8;c++)A[r][c]-=f*A[i][c];B[r]-=f*B[i]}}
  return A.map((r,i)=>B[i]/r[i])}
