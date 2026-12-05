// trascrizione della scrittura a mano in testo
var natRec=null,natTried=false,trQueue=[],trBusy=false;
async function nativeRec(){if(natTried)return natRec;natTried=true;
  try{if('createHandwritingRecognizer' in navigator)natRec=await navigator.createHandwritingRecognizer({languages:['it']})}catch(_){natRec=null}return natRec}
function splitLines(strokes){const its=strokes.filter(s=>s.t==='pen'&&s.pts.length).map(s=>({s,b:sbox(s.pts)})).map(o=>Object.assign(o,{cy:(o.b.y0+o.b.y1)/2}));
  its.sort((a,b)=>a.cy-b.cy);const lines=[];
  for(const o of its){const L2=lines[lines.length-1];if(L2&&(o.cy-L2.cy<22||o.b.y0<L2.y1-8)){L2.items.push(o);L2.cy=L2.items.reduce((t,x)=>t+x.cy,0)/L2.items.length;L2.y1=Math.max(L2.y1,o.b.y1)}
    else lines.push({items:[o],cy:o.cy,y1:o.b.y1})}
  return lines.map(l=>l.items.map(x=>x.s).sort((a,b)=>(a.id||0)-(b.id||0)))}
async function recLine(ss){const pts=ss.flatMap(s=>s.pts),bb=sbox(pts),ox=bb.x0-10,oy=bb.y0-10;let t=0;
  const nat=await nativeRec();
  if(nat){const d=nat.startDrawing({recognitionType:'text',inputType:'stylus'});
    for(const s of ss){const st=new HandwritingStroke();for(const p of s.pts){st.addPoint({x:p[0]-ox,y:p[1]-oy,t:t+=8})}d.addStroke(st)}
    const pr=await d.getPrediction();d.clear();return pr&&pr[0]?pr[0].text:''}
  const ink=ss.map(s=>{const step=Math.max(1,Math.floor(s.pts.length/150)),xs=[],ys=[],ts=[];
    for(let i=0;i<s.pts.length;i+=step){const p=s.pts[i];xs.push(Math.round(p[0]-ox));ys.push(Math.round(p[1]-oy));ts.push(t+=8)}t+=120;return[xs,ys,ts]});
  const body={options:'enable_pre_space',requests:[{writing_guide:{writing_area_width:Math.round(bb.x1-bb.x0+20),writing_area_height:Math.round(bb.y1-bb.y0+20)},ink,language:'it'}]};
  const r=await fetch('https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const j=await r.json();if(j[0]!=='SUCCESS')throw new Error('rec');return(j[1]&&j[1][0]&&j[1][0][1]&&j[1][0][1][0])||''}
async function transcribe(strokes){const lines=splitLines(strokes),out=[];for(const l of lines){const tx=(await recLine(l)).trim();if(tx)out.push(tx)}return out.join('\n')}
var trCur=null;function queueTr(it){if(it.text!=null||it===trCur||trQueue.includes(it))return;it.trState='wait';trQueue.push(it);runTr()}
async function runTr(){if(trBusy)return;trBusy=true;
  while(trQueue.length){const it=trQueue.shift();trCur=it;it.trState='busy';refreshCards();
    try{const ts=figPrepare(it);it.text=ts.length?await transcribe(ts):'';if(!it.text&&hasFig(it))it.text='Schema';it.trState=null;if(!it.text)it.trState='empty';if(hasFig(it))figCheck(it)}catch(_){it.trState='fail'}
    trCur=null;save();refreshCards()}
  trBusy=false}
function refreshCards(){if(view==='lib'&&secOf(libTab)==='p')renderLib()}
