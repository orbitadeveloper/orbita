// Explorer: file su Google Drive in stile Windows (viste, riquadri anteprima e dettagli, condivisione)
const EXF='nextPageToken,files(id,name,mimeType,size,modifiedTime,createdTime,iconLink,thumbnailLink,webViewLink,webContentLink,starred,shared,shortcutDetails(targetId,targetMimeType),owners(displayName,emailAddress),lastModifyingUser(displayName),parents)';
const FOLDER='application/vnd.google-apps.folder';
var EX=Object.assign({view:'details',sort:'name',asc:true,prev:true,det:false},lsGet('orbita-explorer',{}));
var EXS={loc:null,hist:[],fwd:[],items:[],sel:new Set(),load:false,err:null,q:'',path:[]};
const exSave=()=>lsSet('orbita-explorer',{view:EX.view,sort:EX.sort,asc:EX.asc,prev:EX.prev,det:EX.det});
const EXV=[['xl','Icone molto grandi'],['l','Icone grandi'],['m','Icone medie'],['s','Icone piccole'],['list','Elenco'],['details','Dettagli'],['tiles','Riquadri'],['content','Contenuto']];
const ROOTS={progetti:'Progetti di Orbita',root:'Il mio Drive',recent:'Recenti',starred:'Speciali',shared:'Condivisi con me'};
function ftype(f){if(f.mimeType===SHORT&&f.shortcutDetails)f=Object.assign({},f,{mimeType:f.shortcutDetails.targetMimeType});const m=f.mimeType||'',n=(f.name||'').toLowerCase(),ext=(n.match(/\.([a-z0-9]{1,5})$/)||[])[1]||'';
  if(m===FOLDER)return['folder','Cartella','#E8B04B'];if(m.endsWith('.document'))return['doc','Documento Google','#2F6FEA'];if(m.endsWith('.spreadsheet'))return['xls','Foglio Google','#1E8A4C'];if(m.endsWith('.presentation'))return['ppt','Presentazione Google','#E0691A'];
  if(m==='application/pdf'||ext==='pdf')return['pdf','PDF','#D93A2B'];if(m.startsWith('image/'))return['img','Immagine '+(ext.toUpperCase()||''),'#7B5CE0'];if(m.startsWith('video/'))return['vid','Video','#D4537E'];if(m.startsWith('audio/'))return['aud','Audio','#0F8A8A'];
  if(/zip|rar|7z|tar|gz/.test(m+ext))return['zip','Archivio','#6C778A'];if(/word|docx?$/.test(m+' '+ext))return['doc','Documento Word','#2F6FEA'];if(/sheet|excel|xlsx?$|csv$/.test(m+' '+ext))return['xls','Foglio di calcolo','#1E8A4C'];
  if(/presentation|powerpoint|pptx?$/.test(m+' '+ext))return['ppt','Presentazione','#E0691A'];if(m.startsWith('text/'))return['txt','Testo','#5C6273'];return['file',(ext?ext.toUpperCase()+' · ':'')+'File','#8A90A0']}
const LBL={doc:'DOC',xls:'XLS',ppt:'PPT',pdf:'PDF',img:'IMG',vid:'VID',aud:'AUD',zip:'ZIP',txt:'TXT',file:''};
function ficon(f,px){const[t,,c]=ftype(f),w=el('span','fi');w.style.width=w.style.height=px+'px';
  if(t==='folder')w.innerHTML='<svg viewBox="0 0 48 48"><path d="M4 12a3 3 0 013-3h11l4 4h19a3 3 0 013 3v21a3 3 0 01-3 3H7a3 3 0 01-3-3z" fill="'+c+'"/><path d="M4 18h40v19a3 3 0 01-3 3H7a3 3 0 01-3-3z" fill="#F6C866"/></svg>';
  else w.innerHTML='<svg viewBox="0 0 48 48"><path d="M10 4h20l10 10v28a2 2 0 01-2 2H10a2 2 0 01-2-2V6a2 2 0 012-2z" fill="var(--card)" stroke="var(--line2)" stroke-width="1.5"/><path d="M30 4v10h10" fill="none" stroke="var(--line2)" stroke-width="1.5"/><rect x="6" y="26" width="30" height="12" rx="2" fill="'+c+'"/><text x="21" y="35" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fff" font-family="Inter,sans-serif">'+(LBL[t]||'')+'</text></svg>';
  if(f.thumbnailLink&&px>=48&&t!=='folder'){const im=new Image();im.referrerPolicy='no-referrer';im.alt='';im.loading='lazy';im.src=f.thumbnailLink.replace(/=s\d+$/,'=s'+Math.min(400,px*2));im.onload=()=>{w.innerHTML='';w.classList.add('th');w.append(im)}}
  return w}
const fsize=b=>{b=+b;if(!b&&b!==0||isNaN(b))return'';const u=['B','KB','MB','GB'];let i=0;while(b>=1024&&i<3){b/=1024;i++}return(i?b.toFixed(b<10?1:0):b)+' '+u[i]};
const fdate=d=>d?new Date(d).toLocaleString('it-IT',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
async function exList(q,order){const out=[];let pt='';do{const o={q,fields:EXF,pageSize:500,orderBy:order||'folder,name_natural',spaces:'drive'};if(pt)o.pageToken=pt;const j=await (await gfetch(API+'/files?'+qs(o))).json();out.push(...(j.files||[]));pt=j.nextPageToken}while(pt&&out.length<2000);return out}
async function exProgRoot(){if(!SY.folderId)SY.folderId=await mkFolder('Orbita',null);if(!SY.prId){SY.prId=await mkFolder('Progetti',SY.folderId);saveSY()}return SY.prId}
async function projFolder(pr,check){if(pr.dfid&&!check)return pr.dfid;if(pr.dfid){try{const m=await (await gfetch(API+'/files/'+pr.dfid+'?fields=id,trashed')).json();if(!m.trashed)return pr.dfid}catch(_){}}
  const root=await exProgRoot();pr.dfid=await mkFolder(pr.name,root);save();return pr.dfid}
function exGo(loc,push){if(push!==false&&EXS.loc){EXS.hist.push(EXS.loc);EXS.fwd=[]}EXS.loc=loc;EXS.sel=new Set();EXS.q='';if(libTab!=='x'){libTab='x';lsSet('orbita-sezione','x')}exLoad()}
function exOpenProject(pr){libTab='x';exGo({root:'progetti',pr:pr.id,name:pr.name});}
const exKey=L=>L?(L.id||(L.root+(L.pr?':'+L.pr:''))):'';
// cartelle già viste: in memoria e salvate sul tablet, così alla prima apertura l'elenco compare subito e si aggiorna in sottofondo
const EXC=new Map(Object.entries(lsGet('orbita-excache',{})).map(([k,v])=>[k,v.items]));let exPersT=0;
const EXC_SET=EXC.set.bind(EXC);EXC.set=(k,v)=>{EXC_SET(k,v);clearTimeout(exPersT);exPersT=setTimeout(exPersist,1500);return EXC};
function exPersist(){const o={},keys=[...EXC.keys()].slice(-30);for(const k of keys)o[k]={items:EXC.get(k).slice(0,200).map(f=>{const c=Object.assign({},f);delete c.thumbnailLink;delete c.iconLink;return c})};try{localStorage.setItem('orbita-excache',JSON.stringify(o))}catch(_){try{localStorage.removeItem('orbita-excache')}catch(__){}}}
function exWarm(){if(!tok||EXS.warmed)return;EXS.warmed=true;(async()=>{try{const id=await exProgRoot();if(!EXC.has('progetti'))EXC.set('progetti',await exList("'"+id+"' in parents and trashed=false"));if(!EXC.has('root'))EXC.set('root',await exList("'root' in parents and trashed=false"))}catch(_){EXS.warmed=false}})()}
let exSlowT=0;
function exBusy(on){EXS.busy=on;clearTimeout(exSlowT);EXS.slow=false;if(on)exSlowT=setTimeout(()=>{EXS.slow=true;exPaintBusy()},6000);exPaintBusy()}
function exPaintBusy(){const m=document.querySelector('.ex-main'),r=document.querySelector('.ex-rf'),st=document.querySelector('.ex-st');if(m)m.classList.toggle('busy',!!EXS.busy);if(r)r.classList.toggle('spin',!!EXS.busy);
  const n=document.querySelector('.ex-wait');if(n)n.textContent=EXS.slow?'Drive risponde lentamente, attendi ancora un momento…':'Carico i file da Drive…';if(st&&EXS.busy&&EXS.items.length)st.dataset.busy='Aggiorno…';else if(st)delete st.dataset.busy}
async function exPrefetch(items){for(const f of items.filter(f=>f.mimeType===FOLDER).slice(0,8)){if(EXC.has(f.id))continue;try{EXC.set(f.id,await exList("'"+f.id+"' in parents and trashed=false"))}catch(_){return}}}
async function exLoad(){const L=EXS.loc;if(!L){renderLib();return}const k0=exKey(L),prD=L.pr&&(projects.find(p=>p.id===L.pr)||{}).dfid,c0=EXC.get(k0)||(L.id&&EXC.get(L.id))||(prD&&EXC.get(prD));EXS.err=null;EXS.items=c0||[];EXS.load=!c0;EXS.anim=EXS.lastKey!==k0;EXS.lastKey=k0;exBusy(true);renderLib();const my=L;
  try{if(!tok)throw new Error('token');let items=[],path=[];
    if(L.id){try{items=await exList("'"+L.id+"' in parents and trashed=false")}catch(e){const pr=L.pr&&projects.find(p=>p.id===L.pr);if(pr&&String(e.message).includes('404')){pr.dfid=null;save();EXS.loc={root:'progetti',pr:pr.id,name:pr.name};exLoad();return}throw e}path=L.path||[]}
    else if(L.root==='progetti'&&L.pr){const pr=projects.find(p=>p.id===L.pr);if(!pr)throw new Error('progetto');const id=await projFolder(pr);if(EXC.has(id)){EXS.items=EXC.get(id)}EXS.loc=Object.assign({},L,{id,path:[{root:'progetti',name:ROOTS.progetti}]});exLoad();return}
    else if(L.root==='progetti'){const id=await exProgRoot();for(const pr of projects)if(!pr.dfid)try{await projFolder(pr)}catch(_){}items=await exList("'"+id+"' in parents and trashed=false");EXS.loc.fid=id}
    else if(L.root==='root')items=await exList("'root' in parents and trashed=false");
    else if(L.root==='recent')items=(await exList("trashed=false and mimeType!='"+FOLDER+"'",'modifiedTime desc')).slice(0,100);
    else if(L.root==='starred')items=await exList('starred=true and trashed=false');
    else if(L.root==='shared')items=await exList('sharedWithMe=true and trashed=false');
    if(EXS.loc!==my&&!(EXS.loc&&EXS.loc.id===my.id))return;EXS.items=items;EXC.set(exKey(EXS.loc),items);if(EXS.loc.id)EXC.set(EXS.loc.id,items);setTimeout(()=>exPrefetch(items),300)}
  catch(e){if(!EXS.items.length)EXS.err=String(e.message).match(/token|401/)?'login':'rete';else toast('Non riesco ad aggiornare da Drive: mostro l’ultima versione')}EXS.load=false;exBusy(false);if(libTab==='x'&&view==='lib')renderLib()}
const curFolderId=()=>EXS.loc&&(EXS.loc.id||EXS.loc.fid||(EXS.loc.root==='root'?'root':null));
function exSorted(){const k=EX.sort,s=EX.asc?1:-1,q=normMap(EXS.q).n;let a=EXS.items.slice();if(q)a=a.filter(f=>normMap(f.name).n.includes(q));
  return a.sort((x,y)=>{const fx=x.mimeType===FOLDER,fy=y.mimeType===FOLDER;if(fx!==fy&&EXS.loc.root!=='recent')return fx?-1:1;
    let r=k==='date'?String(x.modifiedTime).localeCompare(String(y.modifiedTime)):k==='size'?(+x.size||0)-(+y.size||0):k==='type'?ftype(x)[1].localeCompare(ftype(y)[1]):x.name.localeCompare(y.name,'it',{numeric:true,sensitivity:'base'});return r*s})}
function exOpen(f){if(f.mimeType===SHORT&&f.shortcutDetails){const t=f.shortcutDetails;if(t.targetMimeType===FOLDER){exGo({id:t.targetId,name:f.name,path:(EXS.loc.path||[]).concat([{...EXS.loc,name:exTitle()}])});return}window.open('https://drive.google.com/open?id='+t.targetId,'_blank','noopener');return}if(f.mimeType===FOLDER){const path=(EXS.loc.path||[]).concat([{...EXS.loc,name:exTitle()}]);exGo({id:f.id,name:f.name,path});return}if(f.webViewLink)window.open(f.webViewLink,'_blank','noopener')}
function exTitle(){const L=EXS.loc;if(!L)return'Explorer';return L.name||ROOTS[L.root]||'Drive'}
function exUp(){const p=EXS.loc&&EXS.loc.path;if(p&&p.length){const t=p[p.length-1];exGo(Object.assign({},t,{path:p.slice(0,-1)}))}}
function exBack(){if(!EXS.hist.length)return;EXS.fwd.push(EXS.loc);EXS.loc=EXS.hist.pop();EXS.sel=new Set();exLoad()}
function exFwd(){if(!EXS.fwd.length)return;EXS.hist.push(EXS.loc);EXS.loc=EXS.fwd.pop();EXS.sel=new Set();exLoad()}
const selFiles=()=>EXS.items.filter(f=>EXS.sel.has(f.id));
function exPanel(P){P.append(el('h4',null,'Explorer'));const L=EXS.loc||{};
  for(const k of['progetti','root','recent','starred','shared'])P.append(pItem(ROOTS[k],null,!L.id&&!L.pr&&L.root===k,()=>exGo({root:k})));
  if(projects.length){P.append(el('span','psep','Cartelle dei progetti'));for(const pr of projects){const it=pItem(pr.name,null,L.pr===pr.id||(L.path&&L.path.length===1&&L.name===pr.name),()=>exOpenProject(pr),pr.color);it.dataset.prdrop=pr.id;P.append(it)}}}
function renderExplorer(body,h1){h1.textContent='Explorer';if(!EXS.loc)EXS.loc={root:'progetti'};
  if(!tok){body.append(el('p','empty','Per vedere i file collegati a Google: tocca lo stato del salvataggio in alto e accedi con Google.'));return}
  // barra comandi
  const tb=el('div','ex-tb'),ic=(d,lab,fn,dis)=>{const b=el('button','b ex-i');b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>';b.setAttribute('aria-label',lab);b.title=lab;b.disabled=!!dis;b.onclick=fn;return b};
  const rf=ic('M20 12a8 8 0 11-2.3-5.6M20 4v5h-5','Aggiorna',exLoad);rf.classList.add('ex-rf');
  tb.append(ic('M15 5l-7 7 7 7','Indietro',exBack,!EXS.hist.length),ic('M9 5l7 7-7 7','Avanti',exFwd,!EXS.fwd.length),ic('M12 19V5M5 12l7-7 7 7','Cartella superiore',exUp,!(EXS.loc.path&&EXS.loc.path.length)),rf);
  const crumbs=el('div','ex-path');for(const p of EXS.loc.path||[]){const b=el('button','ex-c',p.name||ROOTS[p.root]);b.onclick=()=>{const i=EXS.loc.path.indexOf(p);exGo(Object.assign({},p,{path:EXS.loc.path.slice(0,i)}))};crumbs.append(b,el('span','ex-sep','›'))}crumbs.append(el('b','ex-c on',exTitle()));
  const sf=el('input','ex-q');sf.type='search';sf.placeholder='Cerca in '+exTitle();sf.value=EXS.q;sf.oninput=()=>{EXS.q=sf.value;drawFiles()};tb.append(crumbs,sf);body.append(tb);
  const cmd=el('div','ex-cmd'),fid=curFolderId();
  const nb=el('button','b sm','+ Nuovo');nb.disabled=!fid;nb.onclick=e=>showMenu(e.currentTarget,m=>{m.append(mItem('Cartella',()=>{hideMenu();exNewFolder(fid)}),mItem('Carica file…',()=>{hideMenu();exPick(fid,false)}),mItem('Carica cartella…',()=>{hideMenu();exPick(fid,true)}))});
  const vb=el('button','b sm','Visualizza ▾');vb.onclick=e=>showMenu(e.currentTarget,m=>{for(const[k,l]of EXV)m.append(mItem(l,()=>{EX.view=k;exSave();hideMenu();renderLib()},{on:EX.view===k}));m.append(el('div','msep'),
    mItem('Riquadro di anteprima',()=>{EX.prev=!EX.prev;if(EX.prev)EX.det=false;exSave();hideMenu();renderLib()},{on:EX.prev}),mItem('Riquadro dei dettagli',()=>{EX.det=!EX.det;if(EX.det)EX.prev=false;exSave();hideMenu();renderLib()},{on:EX.det}))});
  const sb=el('button','b sm','Ordina ▾');sb.onclick=e=>showMenu(e.currentTarget,m=>{for(const[k,l]of[['name','Nome'],['date','Data modifica'],['type','Tipo'],['size','Dimensione']])m.append(mItem(l,()=>{EX.sort=k;exSave();hideMenu();drawFiles()},{on:EX.sort===k}));m.append(el('div','msep'),mItem('Crescente',()=>{EX.asc=true;exSave();hideMenu();drawFiles()},{on:EX.asc}),mItem('Decrescente',()=>{EX.asc=false;exSave();hideMenu();drawFiles()},{on:!EX.asc}))});
  const acts=el('span','ex-acts');cmd.append(nb,el('span','ex-sp'),acts,el('span','grow'),sb,vb);body.append(cmd);
  const wrap=el('div','ex-wrap'),main=el('div','ex-main'),side=el('aside','ex-side');wrap.append(main);if(EX.prev||EX.det)wrap.append(side);const st=el('div','ex-st');body.append(wrap,st);
  main.ondragover=e=>{if(fid&&e.dataTransfer&&[...e.dataTransfer.types].includes('Files')){e.preventDefault();main.classList.add('drop')}};main.ondragleave=()=>main.classList.remove('drop');
  main.ondrop=e=>{main.classList.remove('drop');if(!fid||!e.dataTransfer.files.length)return;e.preventDefault();exUpload(fid,[...e.dataTransfer.files])};
  main.onclick=e=>{if(e.target===main||e.target.classList.contains('exg')){EXS.sel.clear();drawFiles()}};
  function drawActs(){acts.innerHTML='';const s=selFiles();if(!s.length)return;const one=s.length===1&&s[0];
    const a=(l,fn)=>{const b=el('button','b sm',l);b.onclick=fn;acts.append(b)};
    if(one)a('Apri',()=>exOpen(one));{const b=el('button','b sm pri','Assegna a progetto');b.onclick=e=>assignMenu(e.currentTarget,s);acts.append(b)}a('Condividi',()=>exShare(s));if(one)a('Rinomina',()=>exRename(one));if(s.some(f=>f.mimeType!==FOLDER))a('Scarica',()=>s.filter(f=>f.mimeType!==FOLDER).forEach(exDownload));
    let arm=0;const d=el('button','b sm','Elimina');d.style.color='#C62828';d.onclick=()=>{if(Date.now()-arm<2500){exTrash(s)}else{arm=Date.now();d.textContent='Tocca ancora'}};acts.append(d)}
  function drawSide(){side.innerHTML='';const s=selFiles();if(!s.length){side.append(el('p','lbl',EX.prev?'Seleziona un file per vedere l’anteprima.':'Seleziona un elemento per vederne i dettagli.'));return}
    if(s.length>1){side.append(el('b',null,s.length+' elementi selezionati'),el('span','lbl',fsize(s.reduce((t,f)=>t+(+f.size||0),0))));return}
    const f=s[0],[,tn]=ftype(f);if(EX.prev){const pv=el('div','ex-pv');pv.append(ficon(f,200));side.append(pv)}
    side.append(el('b','ex-sn',f.name));const dl=el('dl','ex-dl');const row=(k,v)=>{if(v){dl.append(el('dt',null,k),el('dd',null,v))}};
    row('Tipo',tn);row('Dimensione',fsize(f.size));row('Modificato',fdate(f.modifiedTime));row('Creato',EX.det?fdate(f.createdTime):'');row('Proprietario',f.owners&&f.owners[0]&&f.owners[0].displayName);row('Ultima modifica di',EX.det&&f.lastModifyingUser&&f.lastModifyingUser.displayName);row('Condiviso',f.shared?'Sì':'');side.append(dl);
    const bx=el('div','ex-sa'),o=el('button','b sm pri','Apri');o.onclick=()=>exOpen(f);const sh=el('button','b sm','Condividi');sh.onclick=()=>exShare([f]);bx.append(o,sh);side.append(bx)}
  function drawFiles(){main.innerHTML='';drawActs();if(EX.prev||EX.det)drawSide();
    main.append(el('div','ex-prog'));if(EXS.load){const w=el('div','ex-skel');w.append(el('p','ex-wait','Carico i file da Drive…'));for(let i=0;i<7;i++){const r=el('div','sk-r');r.append(el('span','sk-i'),el('span','sk-t'));r.lastChild.style.width=(40+((i*37)%45))+'%';w.append(r)}main.append(w);st.textContent='';exPaintBusy();return}
    if(EXS.err){main.append(el('p','empty ex-msg',EXS.err==='login'?'Accesso a Google scaduto: tocca “Riconnetti Google” in alto.':'Non riesco a leggere Drive. Controlla la connessione e tocca Aggiorna.'));return}
    setTimeout(exPaintBusy,0);const list=exSorted();if(EXS.anim&&animOn()){EXS.anim=false;main.classList.add('enter');setTimeout(()=>main.classList.remove('enter'),900)}st.textContent=list.length+(list.length===1?' elemento':' elementi')+(EXS.sel.size?' · '+EXS.sel.size+' selezionati':'');
    if(!list.length){main.append(el('p','empty ex-msg',EXS.q?'Nessun file corrisponde.':'Cartella vuota. Trascina qui dei file o usa “+ Nuovo”.'));return}
    const V=EX.view,px={xl:180,l:96,m:56,s:18,list:18,details:18,tiles:44,content:40}[V];
    if(V==='details'){const t=el('div','ex-dt'),hd=el('div','ex-dr ex-dh');for(const[k,l]of[['name','Nome'],['date','Ultima modifica'],['type','Tipo'],['size','Dimensione']]){const b=el('button',null,l+(EX.sort===k?(EX.asc?' ▲':' ▼'):''));b.onclick=()=>{if(EX.sort===k)EX.asc=!EX.asc;else{EX.sort=k;EX.asc=true}exSave();drawFiles()};hd.append(b)}t.append(hd);
      for(const f of list){const r=el('div','ex-dr ex-it');r.style.setProperty('--i',Math.min(list.indexOf(f),24));bindIt(r,f);const n=el('span','ex-n');n.append(ficon(f,px),el('span',null,f.name));r.append(n,el('span',null,fdate(f.modifiedTime)),el('span',null,ftype(f)[1]),el('span','ex-num',f.mimeType===FOLDER?'':fsize(f.size)));t.append(r)}main.append(t);return}
    const g=el('div','exg v-'+V);for(const f of list){const it=el('div','ex-it');it.style.setProperty('--i',Math.min(list.indexOf(f),24));bindIt(it,f);it.append(ficon(f,px));const tx=el('span','ex-tx');tx.append(el('span','ex-nm',f.name));
      if(V==='tiles')tx.append(el('span','lbl',ftype(f)[1]),el('span','lbl',fsize(f.size)));
      if(V==='content'){tx.append(el('span','lbl',[ftype(f)[1],fsize(f.size)].filter(Boolean).join(' · ')));const r=el('span','ex-cr');r.append(el('span','lbl','Ultima modifica: '+fdate(f.modifiedTime)));it.append(tx,r);g.append(it);continue}
      it.append(tx);g.append(it)}main.append(g)}
  function bindIt(n,f){n.tabIndex=0;n.classList.toggle('on',EXS.sel.has(f.id));n.title=f.name;{const pid=fileProj[f.id]||fileProj[f.shortcutDetails&&f.shortcutDetails.targetId],pr=pid&&projects.find(p=>p.id===pid);if(pr){const d=el('span','pdot ex-bd');d.style.background=pr.color;d.title='Assegnato a '+pr.name;n.append(d)}if(f.mimeType===SHORT){const s0=el('span','ex-sc','↗');s0.title='Scorciatoia';n.append(s0)}}
    n.onclick=e=>{if(e.ctrlKey||e.metaKey){EXS.sel.has(f.id)?EXS.sel.delete(f.id):EXS.sel.add(f.id)}else if(e.shiftKey&&EXS.anchor){const L=exSorted(),a=L.findIndex(x=>x.id===EXS.anchor),b=L.findIndex(x=>x.id===f.id);for(let i=Math.min(a,b);i<=Math.max(a,b);i++)EXS.sel.add(L[i].id)}
      else{if(n._touch&&(f.mimeType===FOLDER||(EXS.sel.size===1&&EXS.sel.has(f.id)))){exOpen(f);return}EXS.sel=new Set([f.id])}EXS.anchor=f.id;drawFiles()};
    n.onpointerdown=e=>{n._touch=e.pointerType==='touch';if(e.button>0||!projects.length)return;const files=EXS.sel.has(f.id)?selFiles():[f];dragTo(e,files.length>1?files.length+' file':f.name.slice(0,30),'[data-prdrop]',pid=>{const pr=projects.find(p=>p.id===pid);if(pr)assignFiles(files,pr,null,n)})};n.ondblclick=()=>exOpen(f);
    n.oncontextmenu=e=>{e.preventDefault();if(!EXS.sel.has(f.id)){EXS.sel=new Set([f.id]);drawFiles()}const a=main.querySelector('.ex-it.on')||n;exMenu(a)};
    n.onkeydown=e=>{if(e.key==='Enter')exOpen(f);if(e.key==='Delete')exTrash(selFiles());if(e.key==='F2')exRename(f)}}
  function exMenu(a){const s=selFiles(),one=s.length===1&&s[0];showMenu(a,m=>{if(one)m.append(mItem('Apri',()=>{hideMenu();exOpen(one)}));m.append(mItem('Assegna a progetto…',()=>assignMenu(a,s)),mItem('Condividi…',()=>{hideMenu();exShare(s)}));
    if(one)m.append(mItem('Copia link',()=>{hideMenu();exCopy(one.webViewLink)}),mItem('Rinomina',()=>{hideMenu();exRename(one)}));if(s.some(f=>f.mimeType!==FOLDER))m.append(mItem('Scarica',()=>{hideMenu();s.filter(f=>f.mimeType!==FOLDER).forEach(exDownload)}));
    if(one&&one.webViewLink)m.append(mItem('Apri in Google Drive',()=>{hideMenu();window.open(one.webViewLink,'_blank','noopener')}));let arm=0;m.append(el('div','msep'),mItem('Sposta nel cestino di Drive',b=>{if(Date.now()-arm<2500){hideMenu();exTrash(s)}else{arm=Date.now();b.lastChild.textContent='Tocca ancora'}},{color:'#C62828'}))})}
  drawFiles()}
async function exNewFolder(fid){const n=prompt('Nome della nuova cartella','Nuova cartella');if(!n||!n.trim())return;try{await gfetch(API+'/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:n.trim(),mimeType:FOLDER,parents:[fid]})});toast('Cartella creata');exLoad()}catch(e){toast('Non riesco a creare la cartella')}}
function exPick(fid,dir){const i=document.createElement('input');i.type='file';i.multiple=true;if(dir)i.webkitdirectory=true;i.onchange=()=>exUpload(fid,[...i.files]);i.click()}
async function exUpload(fid,files){if(!files.length)return;let ok=0,n=files.length;const T=document.getElementById('toast');toast('Carico '+n+(n>1?' file…':' file…'));const dirs={};
  for(const f of files){try{let parent=fid;const rel=(f.webkitRelativePath||'').split('/').slice(0,-1);let acc='';for(const d of rel){acc+='/'+d;if(!dirs[acc])dirs[acc]=await mkFolder(d,parent);parent=dirs[acc]}
      const meta={name:f.name,parents:[parent]};
      if(f.size<5*1024*1024){const b='orbita'+Date.now(),head='--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+b+'\r\nContent-Type: '+(f.type||'application/octet-stream')+'\r\n\r\n';
        await gfetch(UP+'/files?uploadType=multipart&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:new Blob([head,f,'\r\n--'+b+'--'])})}
      else{const r=await gfetch(UP+'/files?uploadType=resumable',{method:'POST',headers:{'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':f.type||'application/octet-stream'},body:JSON.stringify(meta)});const loc=r.headers.get('Location');if(!loc)throw new Error('loc');await fetch(loc,{method:'PUT',body:f})}
      ok++;if(T)T.firstChild.textContent='Caricati '+ok+' di '+n}catch(e){}}
  toast(ok===n?(n>1?n+' file caricati':'File caricato'):'Caricati '+ok+' di '+n+'. Alcuni file non sono stati caricati.');exLoad()}
async function exRename(f){const n=prompt('Nuovo nome',f.name);if(!n||!n.trim()||n===f.name)return;try{await gfetch(API+'/files/'+f.id+'?fields=id',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:n.trim()})});exLoad()}catch(e){toast('Non riesco a rinominare')}}
async function exTrash(s){let ok=0;for(const f of s){try{await trashFile(f.id);ok++}catch(_){}}toast(ok+(ok===1?' elemento spostato':' elementi spostati')+' nel cestino di Drive',async()=>{for(const f of s)try{await gfetch(API+'/files/'+f.id+'?fields=id',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({trashed:false})})}catch(_){}exLoad()});EXS.sel.clear();exLoad()}
async function exDownload(f){if(f.mimeType.startsWith('application/vnd.google-apps')){window.open(f.webViewLink,'_blank','noopener');return}
  try{const r=await gfetch(API+'/files/'+f.id+'?alt=media'),b=await r.blob(),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}catch(e){toast('Download non riuscito')}}
function exCopy(t){if(!t)return;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Link copiato')).catch(()=>prompt('Copia il link',t))}
const ROLE={reader:'Può visualizzare',commenter:'Può commentare',writer:'Può modificare',owner:'Proprietario'};
async function exShare(s){if(!s.length)return;const one=s[0],bg=el('div','sheet-bg'),sh=el('div','sheet ex-share');bg.append(sh);bg.onclick=e=>{if(e.target===bg)animOut(bg,()=>bg.remove())};document.body.append(bg);
  const form=el('div','sh-form');sh.append(form);form.append(el('h2',null,s.length>1?'Condividi '+s.length+' elementi':'Condividi “'+one.name+'”'));
  const pp=el('div','fld');pp.append(el('label','lbl','Aggiungi persone (email)'));const pr=el('div','ex-row'),em=el('input');em.type='email';em.placeholder='nome@esempio.it';const rs=el('select');for(const r of['reader','commenter','writer']){const o=el('option',null,ROLE[r]);o.value=r;rs.append(o)}
  const nt=el('label','chk');const nc=el('input');nc.type='checkbox';nc.checked=true;nt.append(nc,el('span',null,'Avvisa via email'));const sb=el('button','b pri','Invia');pr.append(em,rs,sb);pp.append(pr,nt);form.append(pp);
  const lk=el('div','fld');lk.append(el('label','lbl','Accesso con il link'));const ls=el('select');for(const[k,l]of[['none','Solo le persone aggiunte'],['reader','Chiunque abbia il link può visualizzare'],['commenter','Chiunque abbia il link può commentare'],['writer','Chiunque abbia il link può modificare']]){const o=el('option',null,l);o.value=k;ls.append(o)}lk.append(ls);form.append(lk);
  const who=el('div','ex-who');form.append(who);const btns=el('div','sh-act');const cp=el('button','b','Copia link');cp.onclick=()=>exCopy(s.map(f=>f.webViewLink).join('\n'));btns.append(cp);
  if(navigator.share){const ns=el('button','b','Condividi con un’app…');ns.onclick=()=>navigator.share({title:one.name,text:s.length>1?s.map(f=>f.name+': '+f.webViewLink).join('\n'):one.name,url:s.length>1?undefined:one.webViewLink}).catch(()=>{});btns.append(ns)}
  const cl=el('button','b','Fatto');cl.onclick=()=>animOut(bg,()=>bg.remove());btns.append(el('span','grow'),cl);form.append(btns);
  const perms=async f=>(await (await gfetch(API+'/files/'+f.id+'/permissions?'+qs({fields:'permissions(id,type,role,emailAddress,displayName)'}))).json()).permissions||[];
  async function refresh(){who.innerHTML='';try{const P=await perms(one),any=P.find(p=>p.type==='anyone');ls.value=any?any.role:'none';
    for(const p of P.filter(p=>p.type==='user'||p.type==='group')){const r=el('div','ex-pr');r.append(el('span','av',(p.displayName||p.emailAddress||'?')[0].toUpperCase()));const t=el('span','ex-pt');t.append(el('b',null,p.displayName||p.emailAddress),el('span','lbl',p.emailAddress||''));r.append(t,el('span','lbl',ROLE[p.role]||p.role));
      if(p.role!=='owner'){const x=el('button','clr','×');x.setAttribute('aria-label','Rimuovi accesso');x.onclick=async()=>{for(const f of s){try{const q=(await perms(f)).find(z=>z.emailAddress===p.emailAddress);if(q)await gfetch(API+'/files/'+f.id+'/permissions/'+q.id,{method:'DELETE'})}catch(_){}}refresh()};r.append(x)}who.append(r)}}
    catch(e){who.append(el('p','lbl','Non riesco a leggere chi ha accesso.'))}}
  sb.onclick=async()=>{const e=em.value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)){em.focus();return}sb.disabled=true;let ok=0;
    for(const f of s){try{await gfetch(API+'/files/'+f.id+'/permissions?'+qs({sendNotificationEmail:nc.checked,fields:'id'}),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'user',role:rs.value,emailAddress:e})});ok++}catch(_){}}
    sb.disabled=false;toast(ok===s.length?'Condiviso con '+e:'Condivisione non riuscita per alcuni elementi');em.value='';refresh()};
  ls.onchange=async()=>{const v=ls.value;for(const f of s){try{const any=(await perms(f)).find(p=>p.type==='anyone');if(v==='none'){if(any)await gfetch(API+'/files/'+f.id+'/permissions/'+any.id,{method:'DELETE'})}
      else if(any)await gfetch(API+'/files/'+f.id+'/permissions/'+any.id+'?fields=id',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({role:v})});
      else await gfetch(API+'/files/'+f.id+'/permissions?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'anyone',role:v})})}catch(_){toast('Impostazione del link non riuscita')}}toast(v==='none'?'Link limitato alle persone aggiunte':'Accesso con il link aggiornato')};
  refresh();setTimeout(()=>em.focus(),50)}
document.addEventListener('keydown',e=>{if(view!=='lib'||libTab!=='x'||tsEl||srchEl)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
  if(e.key==='Backspace'||(e.altKey&&e.key==='ArrowUp')){e.preventDefault();exUp()}else if(e.altKey&&e.key==='ArrowLeft')exBack();else if(e.altKey&&e.key==='ArrowRight')exFwd();
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='a'){e.preventDefault();EXS.sel=new Set(exSorted().map(f=>f.id));renderLib()}else if(e.key==='Delete'&&EXS.sel.size)exTrash(selFiles())});
