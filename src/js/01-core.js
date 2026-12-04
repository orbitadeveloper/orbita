const COLORS=['#14161D','#2F5BEA','#D93A2B','#1E8A4C','#7B5CE0'];
const SIZES=[{n:'Fine',w:1.6},{n:'Media',w:2.8},{n:'Spessa',w:4.6}];
const SHAPES={line:'Linea',arrow:'Freccia',rect:'Rett.',ellipse:'Ellisse'};
const PAPERS=[['lines','Righe'],['grid','Quadretti'],['blank','Bianco']];
const COVERS=['#6A5AE0','#14161D','#C0392B','#1E7A48','#2F5BEA','#B8661F'];
const KEY='orbita-agende-v1';
const PSIZES={A6:[105,148],A5:[148,210],B5:[176,250],A4:[210,297],Letter:[216,279]};
let PW=592,PH=840;
function pageDims(){const d=PSIZES[(bk&&bk.size)||'A5']||PSIZES.A5;PW=d[0]*4;PH=d[1]*4}
const st={tool:'pen',color:COLORS[0],size:1,shape:'rect',penOnly:true};
let folders=[],projects=[],books=[],goals=[],contacts=[],invoices=[],biz={},voice=[],trash=[],bk=null,view='lib',fp=0,per=2,L={k:1,x:0,y:0,w:PW,h:PH};
let holdEraser=false,idleT=null,lastPen=0,undoStack=[],redoStack=[],sel=[],selPg=-1,cur=null,drag=null,swipe=null,holdT=null,snapped=null,uid=1,wheelT=0;

const stage=document.getElementById('stage'),base=document.getElementById('base'),live=document.getElementById('live');
const bctx=base.getContext('2d'),lctx=live.getContext('2d');
const statEl=document.getElementById('stat'),selBar=document.getElementById('selBar');
// messaggi brevi nell'agenda: compaiono solo quando c'è qualcosa da dire e spariscono da soli
new MutationObserver(()=>{if(!statEl.textContent.trim()){statEl.classList.remove('on');return}statEl.classList.add('on');clearTimeout(statEl._t);statEl._t=setTimeout(()=>statEl.classList.remove('on'),3500)}).observe(statEl,{childList:true,characterData:true,subtree:true});
const libEl=document.getElementById('lib'),coverEl=document.getElementById('cover'),navEl=document.getElementById('nav');
let W=0,H=0,DPR=1;

const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fmtDate=(iso,o)=>{const[y,m,d]=iso.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('it-IT',o||{weekday:'long',day:'numeric',month:'long'})};
function newBook(){const n=books.length;return{id:'b'+Date.now().toString(36)+n,title:'Agenda '+(n+1),color:COVERS[n%COVERS.length],paper:0,pages:[],fp:0,created:today()}}
function page(i){while(bk.pages.length<=i)bk.pages.push({strokes:[],date:null});return bk.pages[i]}
function written(b){return b.pages.filter(p=>p.strokes.length)}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d&&d.books&&d.books.length){books=d.books;projects=d.projects||[];folders=d.folders||[];goals=d.goals||[];contacts=d.contacts||[];invoices=d.invoices||[];biz=d.biz||{};voice=d.voice||[];trash=d.trash||[];bk=books.find(b=>b.id===d.open)||null;view=bk?(d.view==='pages'?'pages':'cover'):'lib'}}catch(e){}
  if(!books.length)books=[newBook()];
  for(const b of books)for(const p of b.pages)for(const s of p.strokes)uid=Math.max(uid,(s.id||0)+1);
  if(bk)fp=bk.fp||0}
function save(){try{localStorage.setItem(KEY,JSON.stringify({books,projects,folders,goals,contacts,invoices,biz,voice,trash,open:bk&&bk.id,view}))}catch(e){}schedThumbs();markData();histRecord()}
function snap(){undoStack.push(JSON.stringify(bk.pages));if(undoStack.length>60)undoStack.shift();redoStack=[];updUndo()}
function updUndo(){document.getElementById('undo').disabled=!undoStack.length;document.getElementById('redo').disabled=!redoStack.length}

function layout(){pageDims();per=(W>=H*1.05&&W>=700)?2:1;if(per===2)fp-=fp%2;
  const nav=80,m=22,aw=W-m*2,ah=H-nav-m;const k=Math.min(aw/(per*PW),ah/PH);
  L0={k,w:PW*k,h:PH*k,x:(W-per*PW*k)/2,y:m+(ah-PH*k)/2};clampZoom();applyZoom()}
