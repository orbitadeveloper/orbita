// animazioni: apertura e chiusura di finestre e menu, cambio sezione, comparsa di elementi, sfoglio pagine
var freshIds=new Set(),secAnim=false;
const animOn=()=>!document.documentElement.classList.contains('no-anim')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
const animMode=()=>{const v=lsGet('orbita-anim','holo');return v===false?'off':v==='classic'?'classic':'holo'};
function applyAnimPref(){const m=animMode(),h=document.documentElement;h.classList.toggle('no-anim',m==='off');h.classList.toggle('anim-holo',m==='holo')}
// titolo che si "decodifica" come su un display olografico
function decodeText(n){if(!n||n.childNodes.length!==1||n.firstChild.nodeType!==3)return;const fin=n.textContent,G='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&<>/=+';if(!fin.trim())return;const t0=performance.now(),D=420;cancelAnimationFrame(n._dr);
  const step=t=>{const p=Math.min(1,(t-t0)/D),k=Math.floor(fin.length*p);let s=fin.slice(0,k);for(let i=k;i<fin.length;i++)s+=fin[i]===' '?' ':G[(Math.random()*G.length)|0];n.textContent=s;if(p<1)n._dr=requestAnimationFrame(step);else n.textContent=fin};n._dr=requestAnimationFrame(step)}
applyAnimPref();
function freshItem(it){freshIds.add(it.id);return it}
function markFresh(n,id){if(freshIds.has(id)){freshIds.delete(id);if(animOn())n.classList.add('row-in')}}
// chiusura animata con Web Animations (non dipende dall'ordine delle regole CSS)
function animOut(n,fn,ms){if(!n||!animOn()||!n.animate){fn&&fn();return}const holo=animMode()==='holo',D=holo?260:180;n.classList.add('closing');
  const K={dlg:holo?[{transform:'none',filter:'none',opacity:1},{transform:'scale(1,.004)',filter:'brightness(2.6)',opacity:1,offset:.45},{transform:'scale(0,.004)',filter:'brightness(3)',opacity:0}]:[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(10px) scale(.97)'}],
    side:holo?[{transform:'none',transformOrigin:'left center',opacity:1,filter:'none'},{opacity:.4,offset:.3},{opacity:1,offset:.45},{transform:'scaleX(.02)',transformOrigin:'left center',opacity:0,filter:'brightness(2.2)'}]:[{opacity:1,transform:'none'},{opacity:0,transform:'translateX(-16px)'}],
    menu:holo?[{transform:'none',transformOrigin:'top center',opacity:1},{opacity:.4,offset:.4},{opacity:1,offset:.55},{transform:'scaleY(.02)',transformOrigin:'top center',opacity:0,filter:'brightness(2)'}]:[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-4px) scale(.98)'}]};
  const o={duration:D,easing:'ease-in',fill:'forwards'},anims=[];
  if(n.classList.contains('sheet-bg')){anims.push(n.animate([{opacity:1},{opacity:0}],o));const d=n.firstElementChild;if(d)anims.push(d.animate(K.dlg,o))}
  else if(n.classList.contains('panel'))anims.push(n.animate(window.innerWidth<=600?[{transform:'none',opacity:1},{transform:'translateY(100%)',opacity:.4}]:K.side,o));else anims.push(n.animate(K.menu,{...o,duration:holo?180:120}));
  setTimeout(()=>{n.classList.remove('closing');fn&&fn();for(const a of anims)try{a.cancel()}catch(_){}},(holo?260:180)+10)}
function secEnter(){if(!secAnim)return;secAnim=false;if(!animOn())return;const b=document.getElementById('libBody');b.classList.remove('enter');void b.offsetWidth;b.classList.add('enter');clearTimeout(b._et);b._et=setTimeout(()=>b.classList.remove('enter'),1100);if(animMode()==='holo')decodeText(document.querySelector('.lib-h h1'))}
function viewEnter(v,prev){if(!animOn()||v===prev)return;if(animMode()==='holo'){const n=v==='lib'?libEl:v==='cover'?coverEl:stage;n.animate([{transform:'scale(.6,.004)',filter:'brightness(2)',opacity:0},{transform:'scale(1,.004)',filter:'brightness(2)',opacity:1,offset:.3},{transform:'none',filter:'brightness(1.3)',offset:.75},{transform:'none',filter:'none',opacity:1}],{duration:540,easing:'cubic-bezier(.2,.8,.2,1)'});return}const o={duration:260,easing:'cubic-bezier(.2,.8,.2,1)'};
  if(v==='lib')libEl.animate([{opacity:0,transform:'scale(.985)'},{opacity:1,transform:'none'}],o);
  else if(v==='cover')coverEl.animate([{opacity:0,transform:'scale(.94) translateY(10px)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.9,.25,1.1)'});
  else if(v==='pages'&&prev!=='cover')stage.animate([{opacity:0,transform:'scale(.98)'},{opacity:1,transform:'none'}],o)}
// sfoglio: il foglio gira attorno al dorso, come un'agenda vera
function pageSnap(x,y,w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*DPR));c.height=Math.max(1,Math.round(h*DPR));
  try{c.getContext('2d').drawImage(base,Math.round(x*DPR),Math.round(y*DPR),c.width,c.height,0,0,c.width,c.height)}catch(_){}return c}
function turnPage(d){if(per!==2||!animOn()||!base.animate)return null;const x=L.x,y=L.y,w=L.w,h=L.h,oldL=pageSnap(x,y,w,h),oldR=pageSnap(x+w,y,w,h);
  return()=>{const newL=pageSnap(x,y,w,h),newR=pageSnap(x+w,y,w,h),wrap=el('div','pturn');Object.assign(wrap.style,{left:x+'px',top:y+'px',width:2*w+'px',height:h+'px'});
    const still=el('div','pt-p');still.style.left=(d>0?0:w)+'px';still.style.width=w+'px';still.append(d>0?oldL:oldR);
    const leaf=el('div','pt-leaf');leaf.style.left=(d>0?w:0)+'px';leaf.style.width=w+'px';leaf.style.transformOrigin=d>0?'0 50%':'100% 50%';
    const fr=el('div','pt-f'),bkf=el('div','pt-b'),s1=el('div','pt-sh'),s2=el('div','pt-sh');fr.append(d>0?oldR:oldL,s1);bkf.append(d>0?newL:newR,s2);leaf.append(fr,bkf);wrap.append(still,leaf);stage.append(wrap);
    const T=560,E='cubic-bezier(.45,.05,.25,1)';leaf.animate([{transform:'perspective('+(w*4)+'px) rotateY(0deg)'},{transform:'perspective('+(w*4)+'px) rotateY('+(d>0?-180:180)+'deg)'}],{duration:T,easing:E});
    s1.animate([{opacity:0},{opacity:.35}],{duration:T/2,easing:'ease-in',fill:'forwards'});s2.animate([{opacity:.35},{opacity:0}],{duration:T/2,delay:T/2,easing:'ease-out',fill:'both'});
    setTimeout(()=>wrap.remove(),T+30)}}
