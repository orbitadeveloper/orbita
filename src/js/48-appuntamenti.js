// appuntamenti dal diario: le righe scritte a mano con un orario diventano proposte da confermare
const GIORNI=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
function parseAppt(text,base){let t=' '+text.replace(/\s+/g,' ').trim()+' ',date=base,start=null,end=null;const low=t.toLowerCase();
  const two=n=>String(n).padStart(2,'0'),T=(h,m)=>(h>=0&&h<24&&(m||0)<60)?two(h)+':'+two(m||0):null;
  // intervallo: "dalle 9 alle 11", "9-11", "9:30 - 10:15"
  let r=low.match(/(?:dalle\s+(?:ore\s+)?)?\b(\d{1,2})(?:[:.](\d{2}))?\s*(?:-|–|alle\s+(?:ore\s+)?)\s*(\d{1,2})(?:[:.](\d{2}))?\b/);
  if(r&&(/dalle|[:.]/.test(r[0])||/-|–/.test(r[0]))&&+r[1]<24&&+r[3]<24&&+r[3]>=+r[1]){start=T(+r[1],+r[2]);end=T(+r[3],+r[4])}
  if(!start){r=low.match(/\b(?:ore|alle|h)\s*(\d{1,2})(?:[:.,](\d{2}))?\b/)||low.match(/\b(\d{1,2})[:.](\d{2})\b/);if(r)start=T(+r[1],+r[2])}
  if(!start)return null;
  if(/\bdopodomani\b/.test(low))date=addDays(base,2);else if(/\bdomani\b/.test(low))date=addDays(base,1);
  else{const g=GIORNI.findIndex(x=>low.includes(x.replace('ì','i'))||low.includes(x));if(g>=0){const[y,m,d]=base.split('-').map(Number),wd=new Date(y,m-1,d).getDay();let k=(g-wd+7)%7;date=addDays(base,k)}
    const dm=low.match(/\b(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{2,4}))?\b/);if(dm&&+dm[2]>=1&&+dm[2]<=12){const y=dm[3]?(dm[3].length===2?'20'+dm[3]:dm[3]):base.slice(0,4);date=y+'-'+two(+dm[2])+'-'+two(+dm[1])}}
  let title=text.replace(/\b(?:dalle\s+(?:ore\s+)?)?\d{1,2}(?:[:.,]\d{2})?\s*(?:-|–|alle\s+(?:ore\s+)?)\s*\d{1,2}(?:[:.]\d{2})?\b/i,'').replace(/\b(?:ore|alle|h)\s*\d{1,2}(?:[:.,]\d{2})?\b/i,'').replace(/\b\d{1,2}[:.]\d{2}\b/,'')
    .replace(/\b(dopodomani|domani)\b/i,'').replace(/\b\d{1,2}\s*\/\s*\d{1,2}(\s*\/\s*\d{2,4})?\b/,'').replace(/^[\s\-–:,.•*]+|[\s\-–:,.]+$/g,'').replace(/\s{2,}/g,' ').trim();
  if(title)title=title[0].toUpperCase()+title.slice(1);return{date,start,end,title:title||'Appuntamento'}}
// trascrive le righe nuove delle pagine del diario in vista e cerca gli orari
var apT=0,apBusy=false;
function apSoon(){clearTimeout(apT);apT=setTimeout(apScan,3500)}
async function apScan(){if(apBusy||!bk||!bk.diary||view!=='pages')return;apBusy=true;try{for(let i=fp;i<fp+per;i++){const P=bk.pages[i];if(!P||!P.date||!P.strokes.length)continue;P.lines=P.lines||[];
    const lines=splitLines(P.strokes);for(const ss of lines){const ids=ss.map(s=>s.id).sort((a,b)=>a-b),key=ids.join(',');
      let ln=P.lines.find(l=>l.k===key);if(ln)continue;const old=P.lines.find(l=>l.ids.some(id=>ids.includes(id)));
      let text='';try{text=(await recLine(ss)).trim()}catch(_){continue}ln={k:key,ids,text};if(old){P.lines.splice(P.lines.indexOf(old),1);ln.ap=old.ap;ln.no=old.no}P.lines.push(ln);
      const pa=parseAppt(text,P.date);if(ln.ap){const a=appts.find(x=>x.id===ln.ap);if(a&&pa){Object.assign(a,{title:pa.title,date:pa.date,start:pa.start,end:pa.end||a.end,mod:Date.now()})}}
      else ln.pr=pa&&!ln.no?pa:null}
    const live=new Set(lines.map(ss=>ss.map(s=>s.id).sort((a,b)=>a-b).join(',')));P.lines=P.lines.filter(l=>live.has(l.k)||l.ap)}save();apDraw()}finally{apBusy=false}}
// etichette accanto alle righe: proposta (conferma o scarta) oppure già nel calendario
var apEl=null;
function apDraw(){if(!apEl){apEl=el('div','apx');document.body.append(apEl)}apEl.innerHTML='';if(view!=='pages'||!bk||!bk.diary||Z.z>1.05){apEl.hidden=true;return}apEl.hidden=false;
  const ox=stage.offsetLeft,oy=stage.offsetTop;for(const sl of slots()){const P=bk.pages[sl.pg];if(!P||!P.lines)continue;
    for(const ln of P.lines){if(!(ln.pr||ln.ap))continue;const ss=P.strokes.filter(s=>ln.ids.includes(s.id));if(!ss.length)continue;const b=sbox(ss.flatMap(s=>s.pts));
      const c=el('div','apc'+(ln.ap?' ok':''));c.style.left=(ox+sl.x+Math.min(PW-30,b.x1+8)*L.k)+'px';c.style.top=(oy+sl.y+((b.y0+b.y1)/2)*L.k-14)+'px';
      if(ln.ap){const a=appts.find(x=>x.id===ln.ap&&!x.del);if(!a){delete ln.ap;continue}const t=el('button','apb',a.start+(a.date!==P.date?' · '+fmtDate(a.date,{day:'numeric',month:'short'}):''));t.insertAdjacentHTML('afterbegin',ICO_CAL);t.title='Nel calendario: '+a.title;t.onclick=()=>apptEdit(a);c.append(t)}
      else{const p=ln.pr,t=el('button','apb',p.start+(p.end?'–'+p.end:'')+' '+p.title.slice(0,24)+(p.date!==P.date?' · '+fmtDate(p.date,{day:'numeric',month:'short'}):''));t.insertAdjacentHTML('afterbegin',ICO_CAL);t.title='Aggiungi al calendario';
        const ok=el('button','apy','✓'),no=el('button','apn','✕');ok.setAttribute('aria-label','Aggiungi al calendario');no.setAttribute('aria-label','Non è un appuntamento');
        const add=()=>{const a={id:aid(),title:p.title,date:p.date,start:p.start,end:p.end||'',notes:'',src:{book:DIARY,date:P.date},mod:Date.now()};appts.push(a);ln.ap=a.id;delete ln.pr;save();apDraw();toast('Nel calendario: '+fmtDate(a.date,{day:'numeric',month:'long'})+' alle '+a.start)};
        ok.onclick=add;t.onclick=()=>{apptEdit({date:p.date,start:p.start,end:p.end||'',title:p.title,src:{book:DIARY,date:P.date}});ln.no=true;delete ln.pr;save();apDraw()};no.onclick=()=>{ln.no=true;delete ln.pr;save();apDraw()};c.append(t,ok,no)}
      apEl.append(c)}}}
