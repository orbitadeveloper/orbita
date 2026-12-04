// Raccolta: tutto ciò che è da smistare in un solo posto (per ora i blocchi scritti nelle agende)
var inFilter=lsGet('orbita-raccolta-filtro',''),inType=lsGet('orbita-raccolta-tipo','attivita'),inRecent=lsGet('orbita-raccolta-recenti',[]),inCache={k:null,n:0};
function inboxItems(){const keep=bk,kd=[PW,PH],out=[];for(const b of books.filter(b=>!b.archived)){bk=b;pageDims();b.pages.forEach((p,i)=>{if(!p.strokes.length)return;
  for(const x of detectBlocks(i))if(!x.asg&&!x.ign)out.push({b,i,ids:x.ids,ss:p.strokes.filter(s=>x.ids.includes(s.id)),date:p.date})})}bk=keep;PW=kd[0];PH=kd[1];if(keep)pageDims();return out}
function inboxCount(){if(inCache.k!==lastBody){inCache={k:lastBody,n:inboxItems().length}}return inCache.n+voice.length}
function updInboxBadge(){const b=document.querySelector('.rail-b[data-sec=in]');if(!b)return;let n=b.querySelector('.rail-n');const c=inboxCount();if(!c){if(n)n.remove();return}if(!n){n=el('span','rail-n');b.append(n)}if(n.textContent!==String(c)){n.textContent=c>99?'99+':c;if(animOn())n.animate([{transform:'scale(1.5)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.9,.3,1.4)'})}}
function inClip(ss){const bb=sbox(ss.flatMap(s=>s.pts)),pad=12;return{w:bb.x1-bb.x0+pad*2,h:bb.y1-bb.y0+pad*2,strokes:JSON.parse(JSON.stringify(ss)).map(s=>shiftS(s,pad-bb.x0,pad-bb.y0))}}
function inPanel(P){P.append(el('h4',null,'Raccolta'));const all=inboxItems();P.append(pItem('Tutto da smistare',(all.length+voice.length)||null,!inFilter,()=>{inFilter='';lsSet('orbita-raccolta-filtro','');secAnim=true;renderLib()}));
  P.append(pItem('Note vocali',voice.length||null,inFilter==='voice',()=>{inFilter='voice';lsSet('orbita-raccolta-filtro','voice');secAnim=true;renderLib()}));
  P.append(el('span','psep','Per agenda'));for(const b of books.filter(b=>!b.archived)){const n=all.filter(x=>x.b===b).length;P.append(pItem(b.title,n||null,inFilter===b.id,()=>{inFilter=b.id;lsSet('orbita-raccolta-filtro',b.id);secAnim=true;renderLib()},b.color))}}
function inUseProject(pid){inRecent=[pid,...inRecent.filter(x=>x!==pid)].slice(0,12);lsSet('orbita-raccolta-recenti',inRecent)}
function inProjects(){const r=inRecent.map(id=>projects.find(p=>p.id===id)).filter(Boolean);return r.concat(projects.filter(p=>!r.includes(p)))}
function renderInbox(body,h1){const all=inboxItems(),list=inFilter==='voice'?[]:inFilter?all.filter(x=>x.b.id===inFilter):all,vl=!inFilter||inFilter==='voice'?voice:[],N=list.length+vl.length;h1.textContent='Raccolta';
  const top=el('div','in-top'),cnt=el('span','in-cnt');cnt.textContent=N;const rec=el('button','b sm vc-rec');rec.innerHTML=MIC+'Registra';rec.onclick=startVoice;top.append(cnt,el('span','in-lbl',N===1?'elemento da smistare':'elementi da smistare'),rec,el('span','grow'));
  const seg=el('div','seg in-seg');for(const[k,l]of[['attivita','Attività'],['nota','Nota']]){const b=el('button',inType===k?'on':null,l);b.onclick=()=>{inType=k;lsSet('orbita-raccolta-tipo',k);seg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));body.querySelectorAll('.inc').forEach(c=>c._setType&&c._setType(k))};seg.append(b)}
  top.append(el('span','lbl','Diventano:'),seg);body.append(top);
  if(!N){const e=el('div','in-empty');e.innerHTML='<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26"/><path d="M20 33l8 8 16-17"/></svg>';e.append(el('b',null,'Tutto smistato'),el('span','lbl',inFilter?'In questa agenda non ci sono blocchi da smistare.':'Quando scrivi nelle agende, i blocchi nuovi compaiono qui pronti da mandare nei progetti.'));body.append(e);return}
  const g=el('div','inb');vl.forEach((v,k)=>g.append(inVoiceCard(v,k,cnt,g)));list.forEach((x,k)=>g.append(inCard(x,k+vl.length,cnt,g)));body.append(g)}
function inCard(x,k,cnt,g){const c=el('div','inc');c.style.setProperty('--i',Math.min(k,16));let type=inType;
  const hd=el('div','inc-h'),d=el('span','pdot');d.style.background=x.b.color;hd.append(d,el('b',null,x.b.title),el('span','lbl','· pagina '+(x.i+1)+(x.date?' · '+new Date(x.date).toLocaleDateString('it-IT',{day:'numeric',month:'short'}):'')));
  const op=el('button','b sm in-op','Apri pagina');op.onclick=()=>{bk=x.b;fp=x.i;bk.fp=x.i;setView('pages')};hd.append(el('span','grow'),op);
  const clip=el('div','inc-c'),cv=document.createElement('canvas');clip.append(cv);requestAnimationFrame(()=>drawClip(cv,inClip(x.ss),Math.max(200,clip.clientWidth-20),170));
  const ty=el('div','inc-t');const setType=t=>{type=t;ty.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===t))};c._setType=setType;
  for(const[t,l]of[['attivita','Attività'],['nota','Nota']]){const b=el('button',null,l);b.dataset.t=t;b.onclick=()=>setType(t);ty.append(b)}setType(type);
  const ps=el('div','inc-p'),projs=inProjects();
  for(const pr of projs.slice(0,5)){const b=el('button','chip in-chip');const dd=el('span','pdot');dd.style.background=pr.color;b.append(dd,el('span',null,pr.name));b.onclick=()=>inSend(x,pr,type,c,b,cnt,g);ps.append(b)}
  const more=el('button','chip in-chip in-more',projs.length>5?'Altro…':'+ Nuovo');more.onclick=e=>showMenu(e.currentTarget,m=>{for(const pr of projs.slice(5))m.append(mItem(pr.name,()=>{hideMenu();inSend(x,pr,type,c,null,cnt,g)},{dot:pr.color}));
    const nw=el('div','in-new'),inp=el('input');inp.placeholder='Nuovo progetto…';const ok=el('button','b sm pri','Crea');const mk=()=>{const n=inp.value.trim();if(!n)return;const pr=newProject(n);projects.push(pr);save();hideMenu();inSend(x,pr,type,c,null,cnt,g)};ok.onclick=mk;inp.onkeydown=e=>{if(e.key==='Enter')mk()};nw.append(inp,ok);m.append(el('div','msep'),nw);setTimeout(()=>inp.focus(),50)});ps.append(more);
  const ft=el('div','inc-f'),ig=el('button','b sm in-ig','Ignora');ig.title='Non è una nota: non proporlo più';ig.onclick=()=>inIgnore(x,c,cnt,g);ft.append(ty,el('span','grow'),ig);
  c.append(hd,clip,ps,ft);return c}
function inWith(b,fn){const keep=bk,kd=[PW,PH];bk=b;pageDims();try{return fn()}finally{bk=keep;PW=kd[0];PH=kd[1];if(keep)pageDims()}}
function inLeave(c,cnt,g,how,target){const done=()=>{c.remove();const n=g.querySelectorAll('.inc').length;cnt.textContent=n;if(animOn())cnt.animate([{transform:'scale(1.4)',color:'var(--vio)'},{transform:'none'}],{duration:300});
    updInboxBadge();if(!n){secAnim=true;renderLib()}};if(!animOn()){done();return}
  const holo=animMode()==='holo',r=c.getBoundingClientRect();c.style.height=r.height+'px';
  let K;if(how==='ign')K=holo?[{transform:'none',filter:'none',opacity:1},{transform:'scale(1,.004)',filter:'brightness(2.4) grayscale(1)',opacity:1,offset:.5},{transform:'scale(0,.004)',opacity:0}]:[{transform:'none',opacity:1},{transform:'translateY(14px) scale(.92)',opacity:0,filter:'grayscale(1)'}];
  else{const t=target?target.getBoundingClientRect():{left:r.right,top:r.top},dx=t.left-r.left,dy=t.top-r.top;K=holo?[{transform:'none',filter:'none',opacity:1},{transform:'scale(1.02)',filter:'brightness(2.2)',offset:.25},{transform:'translate('+dx*.6+'px,'+dy*.6+'px) scale(.25)',filter:'brightness(3)',opacity:.6,offset:.8},{transform:'translate('+dx+'px,'+dy+'px) scale(.05)',opacity:0}]
    :[{transform:'none',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale(.08)',opacity:0}]}
  c.style.zIndex=3;c.animate(K,{duration:holo?560:420,easing:'cubic-bezier(.55,.05,.4,1)',fill:'forwards'}).onfinish=()=>{c.style.visibility='hidden';c.animate([{height:r.height+'px',margin:getComputedStyle(c).margin},{height:'0px',margin:'0px',padding:'0px'}],{duration:220,easing:'ease-in',fill:'forwards'}).onfinish=done}}
function inSend(x,pr,type,c,chip,cnt,g){inWith(x.b,()=>{asgCtx={pg:x.i,ids:x.ids};asgType=type;assign(pr.id)});inUseProject(pr.id);if(chip&&animOn())chip.animate([{transform:'scale(1.12)',boxShadow:'0 0 18px var(--vio)'},{transform:'none'}],{duration:400});
  inLeave(c,cnt,g,'send',chip);toast((type==='attivita'?'Attività':'Nota')+' mandata in '+pr.name,()=>{histUndo();secAnim=true;renderLib()})}
function inIgnore(x,c,cnt,g){inWith(x.b,()=>setIgnored(x.i,x.ids,true));save();inLeave(c,cnt,g,'ign');toast('Blocco ignorato',()=>{inWith(x.b,()=>setIgnored(x.i,x.ids,false));save();secAnim=true;renderLib()})}
