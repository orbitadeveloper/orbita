// Note vocali: registri, Orbita trascrive mentre parli; la nota finisce nella Raccolta, l'audio su Drive (Orbita › Note vocali)
var vRec=null;const vBlobs={};
async function vFolder(){if(!SY.folderId)SY.folderId=await mkFolder('Orbita',null);if(!SY.vcId){SY.vcId=await mkFolder('Note vocali',SY.folderId);saveSY()}return SY.vcId}
const MIC='<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>';
async function startVoice(){if(vRec)return;let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){toast('Microfono non disponibile: consenti l’accesso al microfono');return}
  const bg=el('div','sheet-bg vc-bg'),box=el('div','vc');bg.append(box);const cv=document.createElement('canvas');cv.className='vc-wave';const tm=el('div','vc-t','0:00'),tx=el('p','vc-tx','Parla pure, scrivo io…'),hint=el('span','lbl','');
  const ca=el('button','b','Annulla'),ok=el('button','b pri vc-ok');ok.innerHTML='<span class="vc-dot"></span>Fine';const ac=el('div','sh-act');ac.append(ca,el('span','grow'),ok);box.append(el('span','vc-h','Nota vocale'),cv,tm,tx,hint,ac);document.body.append(bg);
  const R={stream,chunks:[],t0:Date.now(),final:'',interim:'',on:true};vRec=R;let mr=null;try{mr=new MediaRecorder(stream);mr.ondataavailable=e=>{if(e.data.size)R.chunks.push(e.data)};mr.start(500)}catch(_){}
  const AC=window.AudioContext||window.webkitAudioContext;let actx,an;try{actx=new AC();an=actx.createAnalyser();an.fftSize=512;actx.createMediaStreamSource(stream).connect(an)}catch(_){}
  const draw=()=>{if(!R.on)return;requestAnimationFrame(draw);const s=Math.floor((Date.now()-R.t0)/1000);tm.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(!an)return;
    const w=cv.width=cv.clientWidth*devicePixelRatio,h=cv.height=cv.clientHeight*devicePixelRatio,c=cv.getContext('2d'),d=new Uint8Array(an.fftSize);an.getByteTimeDomainData(d);c.clearRect(0,0,w,h);
    const col=getComputedStyle(document.documentElement).getPropertyValue('--vio').trim()||'#6A5AE0';c.strokeStyle=col;c.lineWidth=2.5*devicePixelRatio;c.shadowColor=col;c.shadowBlur=12;c.beginPath();for(let i=0;i<d.length;i++){const x=i/(d.length-1)*w,y=h/2+(d[i]-128)/128*h*.9;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()};draw();
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let sr=null;
  const startSR=()=>{if(!SR||!R.on)return;try{sr=new SR();sr.lang='it-IT';sr.continuous=true;sr.interimResults=true;
    sr.onresult=e=>{let it='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)R.final+=(R.final?' ':'')+r[0].transcript.trim();else it+=r[0].transcript}R.interim=it;tx.textContent=(R.final+' '+it).trim()||'Parla pure, scrivo io…'};
    sr.onerror=e=>{if(e.error==='not-allowed'||e.error==='audio-capture')hint.textContent='Trascrizione non disponibile: registro solo l’audio.'};sr.onend=()=>{if(R.on)setTimeout(startSR,150)};sr.start()}catch(_){}};
  if(SR)startSR();else hint.textContent='Questo browser non trascrive la voce: registro l’audio e potrai scrivere il testo nella Raccolta.';
  const finish=async keep=>{R.on=false;try{sr&&sr.stop()}catch(_){}const stopped=new Promise(r=>{if(mr&&mr.state!=='inactive'){mr.onstop=r;mr.stop()}else r()});await stopped;stream.getTracks().forEach(t=>t.stop());try{actx&&actx.close()}catch(_){}
    animOut(bg,()=>bg.remove());vRec=null;if(!keep)return;const text=(R.final+' '+R.interim).trim(),dur=Math.round((Date.now()-R.t0)/1000),v={id:'v'+Date.now().toString(36),at:Date.now(),date:today(),text,dur,audio:null};
    const blob=R.chunks.length?new Blob(R.chunks,{type:(mr&&mr.mimeType)||'audio/webm'}):null;if(blob)vBlobs[v.id]=URL.createObjectURL(blob);voice.unshift(v);save();updInboxBadge();if(view==='lib'&&libTab==='in')renderLib();
    toast('Nota vocale nella Raccolta',()=>{goSec('in')},'Apri');if(blob&&tok)vUpload(v,blob)};
  ok.onclick=()=>finish(true);ca.onclick=()=>finish(false)}
async function vUpload(v,blob){try{const fid=await vFolder(),ext=/mp4|aac/.test(blob.type)?'m4a':/ogg/.test(blob.type)?'ogg':'webm',b='orbita'+Date.now(),
    head='--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify({name:'Nota vocale '+new Date(v.at).toLocaleString('it-IT').replace(/[/:]/g,'-')+'.'+ext,parents:[fid]})+'\r\n--'+b+'\r\nContent-Type: '+(blob.type||'audio/webm')+'\r\n\r\n';
  const r=await (await gfetch(UP+'/files?uploadType=multipart&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:new Blob([head,blob,'\r\n--'+b+'--'])})).json();
  const tgt=voice.find(x=>x.id===v.id)||projects.flatMap(p=>p.items).find(i=>i.voice===v.id);if(tgt){tgt.audio=r.id;save()}}catch(_){}}
async function vPlay(v,btn){let u=vBlobs[v.voice||v.id];if(!u&&v.audio&&tok){btn.classList.add('busy');try{const b=await (await gfetch(API+'/files/'+v.audio+'?alt=media')).blob();u=vBlobs[v.voice||v.id]=URL.createObjectURL(b)}catch(_){}btn.classList.remove('busy')}
  if(!u){toast(v.audio?'Collegati a Google per ascoltare l’audio':'Audio non disponibile');return}if(vPlay.a&&!vPlay.a.paused){vPlay.a.pause();if(vPlay.b===btn){btn.classList.remove('on');return}vPlay.b&&vPlay.b.classList.remove('on')}
  const a=vPlay.a=new Audio(u);vPlay.b=btn;btn.classList.add('on');a.onended=()=>btn.classList.remove('on');a.play().catch(()=>btn.classList.remove('on'))}
const fmtDur=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function inVoiceCard(v,k,cnt,g){const c=el('div','inc vc-card');c.style.setProperty('--i',Math.min(k,16));let type=inType;
  const hd=el('div','inc-h'),ic=el('span','vc-ic');ic.innerHTML=MIC;hd.append(ic,el('b',null,'Nota vocale'),el('span','lbl','· '+new Date(v.at).toLocaleString('it-IT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' · '+fmtDur(v.dur||0)));
  const pl=el('button','b sm vc-pl');pl.innerHTML='<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>Ascolta';pl.onclick=()=>vPlay(v,pl);hd.append(el('span','grow'),pl);
  const ta=el('textarea','vc-ta');ta.value=v.text||'';ta.placeholder='Nessun testo trascritto: scrivilo qui.';ta.onchange=()=>{v.text=ta.value;save()};
  const ty=el('div','inc-t');const setType=t=>{type=t;ty.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===t))};c._setType=setType;for(const[t,l]of[['attivita','Attività'],['nota','Nota']]){const b=el('button',null,l);b.dataset.t=t;b.onclick=()=>setType(t);ty.append(b)}setType(type);
  const send=(pr,chip)=>{v.text=ta.value;const it=newItem(pr,type,(v.text||'Nota vocale').trim());it.voice=v.id;if(v.audio)it.audio=v.audio;pr.items.unshift(it);voice=voice.filter(x=>x!==v);save();inUseProject(pr.id);
    inLeave(c,cnt,g,'send',chip);toast((type==='attivita'?'Attività':'Nota')+' mandata in '+pr.name,()=>{histUndo();secAnim=true;renderLib()})};
  const ps=el('div','inc-p'),projs=inProjects();for(const pr of projs.slice(0,5)){const b=el('button','chip in-chip');const d=el('span','pdot');d.style.background=pr.color;b.append(d,el('span',null,pr.name));b.onclick=()=>send(pr,b);ps.append(b)}
  const more=el('button','chip in-chip in-more',projs.length>5?'Altro…':'+ Nuovo');more.onclick=e=>showMenu(e.currentTarget,m=>{for(const pr of projs.slice(5))m.append(mItem(pr.name,()=>{hideMenu();send(pr,null)},{dot:pr.color}));
    const nw=el('div','in-new'),inp=el('input');inp.placeholder='Nuovo progetto…';const okb=el('button','b sm pri','Crea');const mk=()=>{const n=inp.value.trim();if(!n)return;const pr=newProject(n);projects.push(pr);save();hideMenu();send(pr,null)};okb.onclick=mk;inp.onkeydown=e=>{if(e.key==='Enter')mk()};nw.append(inp,okb);m.append(el('div','msep'),nw);setTimeout(()=>inp.focus(),50)});ps.append(more);
  const ft=el('div','inc-f'),ig=el('button','b sm in-ig','Elimina');ig.onclick=()=>{toTrash('voice',v,'Nota vocale '+new Date(v.at).toLocaleDateString('it-IT'));voice=voice.filter(x=>x!==v);save();inLeave(c,cnt,g,'ign')};ft.append(ty,el('span','grow'),ig);
  c.append(hd,ta,ps,ft);return c}
// pulsante microfono sempre a portata di mano
{const f=el('button','vfab');f.innerHTML=MIC;f.setAttribute('aria-label','Registra una nota vocale');f.title='Nota vocale';f.onclick=startVoice;document.body.append(f)}
