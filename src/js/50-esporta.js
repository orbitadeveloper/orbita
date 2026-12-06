// esportazione in PDF: pagine, agende intere, progetti (attività, note, schemi)
var PDFLIB=null;function pdfLib(){if(PDFLIB)return Promise.resolve(PDFLIB);return new Promise((ok,ko)=>{const s=document.createElement('script');s.src=new URL('vendor/pdf-lib.min.js',location.href).href;s.onload=()=>{PDFLIB=window.PDFLib;ok(PDFLIB)};s.onerror=ko;document.head.append(s)})}
async function mediaReady(P){for(const m of[P.bg&&P.bg.m,...(P.imgs||[]).map(o=>o.m)].filter(Boolean)){const c=MC.get(m);if(!(c&&c.img)){const b=await mediaBlob(m);if(b)await mediaDecode(m,b)}}}
// disegna una pagina intera su una tela nuova (senza ombre né interfaccia)
async function pageCanvas(b,i,w){const P=b.pages[i]||{strokes:[]},d=PSIZES[b.size||'A5']||PSIZES.A5,pw=d[0]*4,ph=d[1]*4,k=w/pw,cv=document.createElement('canvas');cv.width=w;cv.height=Math.round(ph*k);await mediaReady(P);
  const c=cv.getContext('2d');c.scale(k,k);c.fillStyle='#FFFEFA';c.fillRect(0,0,pw,ph);const PW0=PW,PH0=PH;PW=pw;PH=ph;
  try{const DL=b.diary?diaryLay(b,i):null,T0=DL?DL.top:96,t=PAPERS[b.paper||0][0];if(t!=='blank'&&!P.bg){c.strokeStyle=t==='grid'?'#E4E7EF':'#DCE2EC';c.lineWidth=1;c.beginPath();for(let y=T0;y<=ph-48;y+=30){c.moveTo(32,y);c.lineTo(pw-32,y)}if(t==='grid')for(let x=32;x<=pw-32;x+=30){c.moveTo(x,T0);c.lineTo(x,T0+Math.floor((ph-48-T0)/30)*30)}c.stroke()}
    if(P.bg||P.imgs)drawMedia(c,P);if(DL)drawDiaryBoxes(c,b,i,DL);if(!P.bg){c.strokeStyle='#C9C2F5';c.lineWidth=1.5;c.beginPath();c.moveTo(32,70);c.lineTo(pw-32,70);c.stroke()}
    c.fillStyle='#4A37C9';c.font='600 17px Inter,sans-serif';c.textAlign='right';if(P.date)c.fillText(fmtDate(P.date),pw-32,56);c.fillStyle='#8A90A0';c.font='500 13px Inter,sans-serif';c.fillText(String(i+1),pw-32,ph-20);
    for(const s of P.strokes)drawStroke(c,s,0)}finally{PW=PW0;PH=PH0}return cv}
const blobOf=(cv,t,q)=>new Promise(r=>cv.toBlob(r,t||'image/jpeg',q||.9));
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name.replace(/[\\/:*?"<>|]/g,'-');document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
async function exportPages(b,idx,name){toast('Preparo il PDF…');try{const{PDFDocument}=await pdfLib(),doc=await PDFDocument.create(),d=PSIZES[b.size||'A5']||PSIZES.A5,W=d[0]*2.8346,H=d[1]*2.8346;
    for(const i of idx){const cv=await pageCanvas(b,i,1240),im=await doc.embedJpg(await (await blobOf(cv)).arrayBuffer()),p=doc.addPage([W,H]);p.drawImage(im,{x:0,y:0,width:W,height:H})}
    doc.setTitle(name);doc.setCreator('Orbita');dl(new Blob([await doc.save()],{type:'application/pdf'}),name+'.pdf');toast('PDF pronto: '+idx.length+(idx.length===1?' pagina':' pagine'))}catch(e){console.warn(e);toast('Non riesco a creare il PDF')}}
function exportMenu(a){showMenu(a,m=>{const vis=[fp,fp+1].slice(0,per).filter(i=>i<bk.pages.length),all=bk.pages.map((p,i)=>i).filter(i=>pageHas(bk.pages[i]));
  m.append(el('span','lbl mlab','Esporta in PDF'),mItem(vis.length>1?'Le pagine aperte':'Questa pagina',()=>{hideMenu();exportPages(bk,vis,bk.title+' p'+(fp+1))}),
    mItem('Tutta l’agenda ('+all.length+' pagine scritte)',()=>{hideMenu();if(!all.length){toast('L’agenda è vuota');return}exportPages(bk,all,bk.title)}))})}
// progetto: riepilogo di attività e note, poi gli schemi
const pdfTxt=s=>String(s||'').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/…/g,'...').replace(/[^\x20-\x7E -ÿ€\n]/g,'');
async function exportProject(pr){toast('Preparo il PDF del progetto…');try{const{PDFDocument,StandardFonts,rgb}=await pdfLib(),doc=await PDFDocument.create(),F=await doc.embedFont(StandardFonts.Helvetica),FB=await doc.embedFont(StandardFonts.HelveticaBold),W=595,H=842,M=50;
    let p=doc.addPage([W,H]),y=H-M;const nl=h=>{if(y-h<M){p=doc.addPage([W,H]);y=H-M}};
    const wrap=(t,f,sz,w)=>{const out=[];for(const par of pdfTxt(t).split('\n')){let l='';for(const wd of par.split(' ')){const n=l?l+' '+wd:wd;if(f.widthOfTextAtSize(n,sz)>w&&l){out.push(l);l=wd}else l=n}out.push(l)}return out};
    const txt=(t,o)=>{o=o||{};const f=o.b?FB:F,sz=o.sz||10,x=M+(o.x||0);for(const l of wrap(t,f,sz,W-M-x)){nl(sz+4);p.drawText(l,{x,y:y-sz,size:sz,font:f,color:o.c||rgb(.1,.1,.13)});y-=sz+4}};
    const cl=contacts.find(c=>c.id===pr.client);txt(pr.name,{b:1,sz:20});y-=4;txt((cl?'Cliente: '+cl.name+' · ':'')+'Esportato il '+fmtDate(today(),{day:'numeric',month:'long',year:'numeric'}),{c:rgb(.45,.47,.55)});y-=12;
    for(const s of sts(pr)){const L=pr.items.filter(i=>i.type==='attivita'&&stItem(pr,i).id===s.id);if(!L.length)continue;nl(30);txt(s.name+' ('+L.length+')',{b:1,sz:12});y-=2;
      for(const it of L){const who=whoList(it).map(x=>(contacts.find(c=>c.id===x)||{name:x}).name).filter(Boolean).join(', ');txt('• '+itemTitle(it)+(it.due?'  -  scadenza '+fmtDate(it.due,{day:'numeric',month:'short'}):'')+(who?'  -  '+who:''),{x:8});
        const ds=descPlain(it);if(ds)txt(ds,{x:20,sz:9,c:rgb(.35,.37,.45)})}y-=8}
    const N=pr.items.filter(i=>i.type==='nota'&&(i.text||i.html));if(N.length){nl(30);txt('Note ('+N.length+')',{b:1,sz:12});for(const n of N){txt('• '+(n.text||''),{x:8});y-=2}}
    const FG=pr.items.filter(i=>hasFig(i));for(const it of FG){const cv=document.createElement('canvas');figPaint(cv,it,3,'#FFFFFF');const im=await doc.embedPng(await (await blobOf(cv,'image/png')).arrayBuffer()),k=Math.min((W-2*M)/im.width,(H-2*M-40)/im.height);
      const ih=im.height*k;nl(ih+30);txt('Schema · '+itemTitle(it),{b:1,sz:11});p.drawImage(im,{x:M,y:y-ih,width:im.width*k,height:ih});y-=ih+16}
    doc.setTitle(pr.name);doc.setCreator('Orbita');dl(new Blob([await doc.save()],{type:'application/pdf'}),pr.name+'.pdf');toast('PDF del progetto pronto')}catch(e){console.warn(e);toast('Non riesco a creare il PDF')}}
