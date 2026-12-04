// trascinamento unico: mouse e penna partono subito; dito con pressione lunga (0,4 s) e vibrazione
const LP_MS=400,LP_SLOP=8;
function dragScroller(){const L=document.getElementById('lib');return L&&!L.hidden?L:null}
function gesture(e,o){if(e.button>0)return;e.stopPropagation();
  const touch=e.pointerType==='touch',x0=e.clientX,y0=e.clientY,sc=dragScroller();let on=false,timer=0,last=e,raf=0,done=false;
  let ring=null;if(touch){ring=el('div','lp-ring');ring.style.left=x0+'px';ring.style.top=y0+'px';document.body.append(ring)}
  const dropRing=pop=>{if(!ring)return;const r=ring;ring=null;if(pop){r.classList.add('pop');setTimeout(()=>r.remove(),320)}else r.remove()};
  const noCtx=ev=>ev.preventDefault(),blockTouch=ev=>{if(on&&ev.cancelable)ev.preventDefault()};
  const scrollLoop=()=>{raf=requestAnimationFrame(scrollLoop);if(!sc)return;const r=sc.getBoundingClientRect(),E=70,y=last.clientY;let v=0;
    if(y<r.top+E)v=-Math.ceil((r.top+E-y)/E*16);else if(y>r.bottom-E)v=Math.ceil((y-(r.bottom-E))/E*16);if(v){const b=sc.scrollTop;sc.scrollTop+=v;if(sc.scrollTop!==b&&o.move)o.move(last)}};
  const begin=()=>{if(done)return;on=true;dropRing(true);if(touch)try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}
    document.body.classList.add('dragging');if(o.lift)o.lift.classList.add('lifted');o.start(last);if(o.move)o.move(last);scrollLoop()};
  const mv=ev=>{last=ev;if(!on){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)>(touch?LP_SLOP:4)){if(touch){stop(true);return}begin()}return}if(ev.cancelable)ev.preventDefault();o.move(ev)};
  const stop=(cancel,ev)=>{if(done)return;done=true;dropRing(false);clearTimeout(timer);cancelAnimationFrame(raf);removeEventListener('pointermove',mv);removeEventListener('pointerup',upH);removeEventListener('pointercancel',cnH);
    document.removeEventListener('touchmove',blockTouch,{passive:false});document.removeEventListener('contextmenu',noCtx,true);
    document.body.classList.remove('dragging');if(o.lift)o.lift.classList.remove('lifted');if(on){on=false;o.end(ev||last,cancel)}};
  const upH=ev=>stop(false,ev),cnH=ev=>stop(true,ev);
  addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',upH);addEventListener('pointercancel',cnH);
  document.addEventListener('touchmove',blockTouch,{passive:false});document.addEventListener('contextmenu',noCtx,true);
  if(touch)timer=setTimeout(begin,LP_MS);else e.preventDefault();
  return{scrollY:()=>sc?sc.scrollTop:0}}
// etichetta che segue il dito; se rilasci fuori torna al punto di partenza
function ghostDrag(e,label,o){const src=e.currentTarget,row=src&&(src.closest('[data-dragrow]')||src);let g=null,x0=e.clientX,y0=e.clientY;
  gesture(e,{lift:row,start:ev=>{g=el('div','dghost',label);document.body.append(g);x0=ev.clientX;y0=ev.clientY},
    move:ev=>{g.style.left=(ev.clientX+12)+'px';g.style.top=(ev.clientY+8)+'px';o.over(document.elementFromPoint(ev.clientX,ev.clientY))},
    end:(ev,cancel)=>{const ok=!cancel&&o.drop();if(ok||!g.animate){g.remove();return}
      const a=g.animate([{left:g.style.left,top:g.style.top,opacity:1},{left:(x0+12)+'px',top:(y0+8)+'px',opacity:.2}],{duration:220,easing:'ease-in'});a.onfinish=()=>g.remove()}})}
// progetti tra cartelle
function startDrag(e,pr,label){let over=null;
  ghostDrag(e,label,{over:t=>{const z=t&&t.closest('[data-drop]');if(over&&over!==z)over.classList.remove('dropon');if(z)z.classList.add('dropon');over=z},
    drop:()=>{if(!over)return false;over.classList.remove('dropon');const id=over.dataset.drop||null;pr.folder=id;if(id)fById(id).open=true;save();renderLib();return true}})}
// elemento su una destinazione generica (sel: selettore con data-attributo)
function dragTo(e,label,sel,onDrop){let over=null;const attr=(sel.match(/\[data-([a-z-]+)\]/)||[])[1];
  const mark=(k,on)=>document.querySelectorAll(sel.replace(']','="'+k+'"]')).forEach(n=>n.classList.toggle('dropon',on));
  ghostDrag(e,label,{over:t=>{const z=t&&t.closest(sel),k=z&&attr?z.getAttribute('data-'+attr):null;if(over!==k){if(over)mark(over,false);over=k;if(k)mark(k,true)}},
    drop:()=>{if(!over)return false;mark(over,false);onDrop(over);return true}})}
// riquadri della dashboard: sposta o ridimensiona sulla griglia
function gridDrag(e,id,g,mode){const pos=dashCfg.pos,ids=visIds(),c=g.querySelector('[data-wid="'+id+'"]');let ph=null,p0,cw,x0,y0,s0,last='',G;
  G=gesture(e,{start:ev=>{cw=g.getBoundingClientRect().width/12;p0={...pos[id]};x0=ev.clientX;y0=ev.clientY;s0=G?G.scrollY():0;ph=el('div','wd-ph');g.append(ph);applyPos(ph,p0);c.classList.add(mode==='move'?'wd-moving':'wd-sizing')},
    move:ev=>{const ds=(G?G.scrollY():0)-s0,dx=ev.clientX-x0,dy=ev.clientY-y0+ds;let t;
      if(mode==='move'){c.style.transform='translate('+dx+'px,'+dy+'px)';t={...p0,x:Math.max(0,Math.min(12-p0.w,Math.round(p0.x+dx/cw))),y:Math.max(0,Math.round(p0.y+dy/ROWH))}}
      else{t={...p0,w:Math.max(2,Math.min(12-p0.x,Math.round(p0.w+dx/cw))),h:Math.max(3,Math.round(p0.h+dy/ROWH))};c.style.width='calc('+(t.w/12*100)+'% - '+DGAP+'px)';c.style.height=(t.h*ROWH-DGAP)+'px'}
      const k=t.x+','+t.y+','+t.w+','+t.h;if(k===last)return;last=k;const tmp={};for(const i of ids)tmp[i]={...pos[i]};tmp[id]=t;settle(tmp,ids,id);
      applyPos(ph,tmp[id]);for(const i of ids)if(i!==id)applyPos(g.querySelector('[data-wid="'+i+'"]'),tmp[i]);gridH(g,tmp,ids);g._tmp=tmp},
    end:(ev,cancel)=>{ph.remove();if(g._tmp&&!cancel){for(const i of ids)pos[i]=g._tmp[i];saveDash()}g._tmp=null;renderLib()}})}
// trascinamento progetti tra cartelle

