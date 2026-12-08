// trascrizione della scrittura a mano in testo
var natRec=null,natTried=false,trQueue=[],trBusy=false;
async function nativeRec(){if(natTried)return natRec;natTried=true;
  try{if('createHandwritingRecognizer' in navigator)natRec=await navigator.createHandwritingRecognizer({languages:['it']})}catch(_){natRec=null}return natRec}
// righe: soglie in proporzione all'altezza della tua scrittura; punti e accenti vanno sulla riga più vicina
function splitLines(strokes){const its=strokes.filter(s=>s.t==='pen'&&s.pts.length).map(s=>({s,b:sbox(s.pts)})).map(o=>Object.assign(o,{cy:(o.b.y0+o.b.y1)/2,h:o.b.y1-o.b.y0}));
  const hs=its.map(o=>o.h).filter(h=>h>4).sort((a,b)=>a-b),hm=hs.length?hs[hs.length>>1]:18,gap=Math.max(14,hm*.75),big=its.filter(o=>o.h>=hm*.35),small=its.filter(o=>o.h<hm*.35);
  big.sort((a,b)=>a.cy-b.cy);const lines=[];
  for(const o of big){let best=null,bd=1e9;for(const L of lines){const ov=Math.min(L.y1,o.b.y1)-Math.max(L.y0,o.b.y0),mh=Math.max(1,Math.min(L.hm,o.h)),d=Math.abs(o.cy-L.cy);if((d<gap||ov>mh*.55)&&d<bd){best=L;bd=d}}
    if(best){best.items.push(o);best.cy=best.items.reduce((t,x)=>t+x.cy,0)/best.items.length;best.y0=Math.min(best.y0,o.b.y0);best.y1=Math.max(best.y1,o.b.y1);best.hm=Math.max(best.hm,o.h)}
    else lines.push({items:[o],cy:o.cy,y0:o.b.y0,y1:o.b.y1,hm:o.h})}
  for(const o of small){if(!lines.length){lines.push({items:[o],cy:o.cy,y0:o.b.y0,y1:o.b.y1,hm:o.h});continue}let best=lines[0],bd=1e9;
    for(const L of lines){const xin=o.b.x1>=Math.min(...L.items.map(x=>x.b.x0))-hm&&o.b.x0<=Math.max(...L.items.map(x=>x.b.x1))+hm,d=Math.abs(o.cy-L.cy)+(o.cy<L.cy?-hm*.3:0)+(xin?0:hm*3);if(d<bd){bd=d;best=L}}best.items.push(o)}
  lines.sort((a,b)=>a.cy-b.cy);return lines.map(l=>l.items.map(x=>x.s).sort((a,b)=>(a.t0||a.id||0)-(b.t0||b.id||0)))}
// tempi dei punti: veri se il tratto li ha (inizio e durata), distribuiti lungo il percorso della penna
function inkTimes(ss){let base=null,t=0;return ss.map(s=>{const P=s.pts,n=P.length,L=[0];for(let i=1;i<n;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  let t0,d;if(s.t0&&s.d){if(base==null)base=s.t0;t0=Math.max(t,s.t0-base);d=Math.max(n*4,s.d)}else{t0=t;d=n*8}t=t0+d+60;return P.map((p,i)=>Math.round(t0+(L[n-1]?L[i]/L[n-1]:i/Math.max(1,n-1))*d))})}
async function recLine(ss,pre){const pts=ss.flatMap(s=>s.pts),bb=sbox(pts),ox=bb.x0-10,oy=bb.y0-10,TT=inkTimes(ss);
  const nat=await nativeRec();
  if(nat){const d=nat.startDrawing({recognitionType:'text',inputType:'stylus'});
    ss.forEach((s,k)=>{const st=new HandwritingStroke();s.pts.forEach((p,i)=>st.addPoint({x:p[0]-ox,y:p[1]-oy,t:TT[k][i]}));d.addStroke(st)});
    const pr=await d.getPrediction();d.clear();return recPick((pr||[]).map(x=>x.text))}
  const ink=ss.map((s,k)=>{const step=Math.max(1,Math.floor(s.pts.length/400)),xs=[],ys=[],ts=[];
    for(let i=0;i<s.pts.length;i+=step){const p=s.pts[i];xs.push(Math.round((p[0]-ox)*10)/10);ys.push(Math.round((p[1]-oy)*10)/10);ts.push(TT[k][i])}return[xs,ys,ts]});
  const req={writing_guide:{writing_area_width:Math.round(bb.x1-bb.x0+20),writing_area_height:Math.round(bb.y1-bb.y0+20)},ink,language:'it',max_num_results:8,max_completions:0};if(pre)req.pre_context=String(pre).slice(-40);
  const r=await fetch('https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({options:'enable_pre_space',requests:[req]})});
  const j=await r.json();if(j[0]!=='SUCCESS')throw new Error('rec');return recPick((j[1]&&j[1][0]&&j[1][0][1])||[])}
// riconoscimento personalizzato: tra le proposte preferisce le parole che Orbita conosce (progetti, contatti, note, correzioni)
const recPers=()=>lsGet('orbita-rec-pers',true)!==false;
const wNorm=w=>w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9']/g,'');
var VOC={k:-1,set:null};
function vocab(){if(VOC.k===ST.ver&&VOC.set)return VOC.set;const S=new Set(),add=t=>{for(const w of String(t||'').split(/[\s,.;:!?()\/"“”«»\-–]+/)){const n=wNorm(w);if(n.length>=3)S.add(n)}};
  for(const p of projects){add(p.name);for(const it of p.items)if(it.edited||!it.clip)add(it.text)}for(const c of contacts){add(c.name);add(c.company)}for(const g of goals)add(g.name);for(const a of appts)if(!a.del)add(a.title);
  for(const v of Object.values(learnMap()))add(v);VOC={k:ST.ver,set:S};return S}
const learnMap=()=>(biz&&biz.learn)||{};
function fixWords(t){const M=learnMap();if(!t||!Object.keys(M).length)return t;return t.replace(/[A-Za-zÀ-ÿ0-9']+/g,w=>{const r=M[w.toLowerCase()];if(!r)return w;return w[0]===w[0].toUpperCase()&&w[0]!==w[0].toLowerCase()?r[0].toUpperCase()+r.slice(1):r})}
function recPick(C){C=(C||[]).filter(x=>typeof x==='string');if(!C.length)return'';if(!recPers())return C[0];const V=vocab();let best=C[0],bs=-1e9;
  C.slice(0,8).forEach((c,i)=>{const f=fixWords(c);let sc=-i*1.1;for(const w of f.split(/\s+/)){const n=wNorm(w);if(n.length>=3&&V.has(n))sc+=1.6}if(f!==c)sc+=.5;if(sc>bs){bs=sc;best=f}});return best}
// impara dalle correzioni: confronta parola per parola la trascrizione e il testo corretto
function learnFix(a,b){if(!recPers()||!a||!b||a===b)return;const A=a.split(/\s+/).filter(Boolean),B=b.split(/\s+/).filter(Boolean),n=A.length,m=B.length;if(!n||!m||n*m>40000)return;
  const D=Array.from({length:n+1},()=>new Int16Array(m+1));for(let i=0;i<=n;i++)D[i][0]=i;for(let j=0;j<=m;j++)D[0][j]=j;
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)D[i][j]=Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+(wNorm(A[i-1])===wNorm(B[j-1])?0:1));
  const M=Object.assign({},learnMap());let i=n,j=m,ch=0;while(i>0&&j>0){const same=wNorm(A[i-1])===wNorm(B[j-1]);if(D[i][j]===D[i-1][j-1]+(same?0:1)){if(!same){const w=A[i-1].replace(/[^A-Za-zÀ-ÿ0-9']/g,'').toLowerCase(),r=B[j-1].replace(/[^A-Za-zÀ-ÿ0-9']/g,'');if(w.length>=2&&r.length>=2&&w!==r.toLowerCase()){M[w]=r.toLowerCase()===r?r:r;ch++}}i--;j--}else if(D[i][j]===D[i-1][j]+1)i--;else j--}
  if(ch){const ks=Object.keys(M);for(const k of ks.slice(0,Math.max(0,ks.length-400)))delete M[k];biz.learn=M;save()}}
async function transcribe(strokes){const lines=splitLines(strokes),out=[];let prev='';for(const l of lines){const tx=(await recLine(l,prev)).trim();if(tx){out.push(tx);prev=tx}}return out.join('\n')}
var trCur=null;function queueTr(it){if(it.text!=null||it===trCur||trQueue.includes(it))return;it.trState='wait';trQueue.push(it);runTr()}
async function runTr(){if(trBusy)return;trBusy=true;
  while(trQueue.length){const it=trQueue.shift();trCur=it;it.trState='busy';refreshCards();
    try{const ts=figPrepare(it);it.text=ts.length?await transcribe(ts):'';it.raw=it.text;if(!it.text&&hasFig(it))it.text='Schema';it.trState=null;if(!it.text)it.trState='empty';if(hasFig(it))figCheck(it)}catch(_){it.trState='fail'}
    trCur=null;save();refreshCards()}
  trBusy=false}
function refreshCards(){if(view==='lib'&&secOf(libTab)==='p')renderLib()}
