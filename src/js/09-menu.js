// menu laterale: Agenda, Progetti, Explorer
const isPhone=()=>window.innerWidth<=600;
var panelOpen=isPhone()?false:lsGet('orbita-pannello',window.innerWidth>=900);
libTab=lsGet('orbita-sezione','a');
var trashSec=lsGet('orbita-cestino-sez','a');const secTab=s=>['a','p','s','in','g','tm','ct','h','cal'].includes(s)?s:'x';const secOf=t=>t==='cal'?'cal':t==='h'||t.startsWith('h:')?'h':t==='in'?'in':t==='tm'?'tm':t==='ct'?'ct':t==='g'||t.startsWith('g:')?'g':t==='t'?trashSec:t==='a'||t==='r'?'a':t==='x'?'x':t==='s'||t.startsWith('s:')?'s':'p';
const ICO_CAL='<svg class="ico" viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>';
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function goSec(t){if(t!==libTab)secAnim=true;if(t==='t'&&libTab!=='t'){trashSec=secOf(libTab);lsSet('orbita-cestino-sez',trashSec)}libTab=t;lsSet('orbita-sezione',t);if(window.innerWidth<700)panelOpen=false;renderLib()}
// telefono: pulsante ☰ nell'intestazione per aprire le voci della sezione
{const b=el('button','b ph-menu');b.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';b.setAttribute('aria-label','Voci della sezione');b.onclick=()=>{panelOpen=!panelOpen;renderLib()};const h=document.querySelector('.lib-h');h.insertBefore(b,h.firstChild)}
document.addEventListener('pointerdown',e=>{if(isPhone()&&panelOpen&&view==='lib'&&!e.target.closest('.panel,.rail,.ph-menu,.mpop,.sheet-bg')){animOut(document.getElementById('panel'),()=>{panelOpen=false;renderLib()},160)}},true);
document.querySelectorAll('.rail-b[data-sec]').forEach(b=>b.onclick=()=>{const s=b.dataset.sec;
  if(view!=='lib'){secAnim=true;bk=null;libTab=secTab(s);lsSet('orbita-sezione',libTab);setView('lib');return}
  if(isPhone()){if(secOf(libTab)!==s){secAnim=true;panelOpen=false;libTab=secTab(s);lsSet('orbita-sezione',libTab);renderLib()}else if(panelOpen){animOut(document.getElementById('panel'),()=>{panelOpen=false;renderLib()},160)}else{panelOpen=true;renderLib()}return}
  if(secOf(libTab)===s&&panelOpen){animOut(document.getElementById('panel'),()=>{panelOpen=false;lsSet('orbita-pannello',false);renderLib()},160);return}
  if(secOf(libTab)===s){panelOpen=true}else{secAnim=true;panelOpen=true;libTab=secTab(s);lsSet('orbita-sezione',libTab)}
  lsSet('orbita-pannello',panelOpen);renderLib()});
function pItem(label,count,on,fn,dot){const b=el('button','pi'+(on?' on':''));if(dot){const d=el('span','pdot');d.style.background=dot;b.append(d)}
  b.append(el('span','pt',label));if(count!=null)b.append(el('span','cnt',String(count)));b.onclick=fn;return b}
function renderPanel(){const P=document.getElementById('panel'),sec=secOf(libTab);P.innerHTML='';P.hidden=!panelOpen;
  document.querySelectorAll('.rail-b').forEach(b=>b.classList.toggle('on',b.dataset.sec===sec));
  document.getElementById('libMain').style.marginLeft=(72+(panelOpen&&window.innerWidth>=700?240:0))+'px';
  if(!panelOpen)return;
  if(sec==='a'){const dy=el('button','pi pi-diary','Diario · oggi');dy.insertAdjacentHTML('afterbegin',ICO_CAL);dy.onclick=diaryOpen;P.append(el('h4',null,'Agenda'),dy,pItem('Agende',books.filter(b=>!b.archived).length,libTab==='a',()=>goSec('a')),pItem('Archivio',books.filter(b=>b.archived).length,libTab==='r',()=>goSec('r')),pItem('Cestino',trash.length||null,libTab==='t',()=>goSec('t')));
    const n=el('button','pi add','+ Nuova agenda');n.onclick=()=>{const b=newBook();books.push(b);save();goSec('a');openSheet(b,true)};const np=el('button','pi add','+ Agenda da un PDF');np.onclick=()=>insertPdf(true);P.append(n,np);return}
  if(sec==='p'){P.append(el('h4',null,'Progetti'),pItem('Dashboard',null,libTab==='p',()=>goSec('p')));
    if(projects.length||folders.length)P.append(el('span','psep','Cartelle e progetti'));panelTree(P);
    const f=el('div','pnew2'),inp=el('input');inp.placeholder='+ Nuovo progetto';inp.maxLength=50;
    inp.onkeydown=e=>{if(e.key==='Enter'&&inp.value.trim()){const pr=newProject(inp.value.trim());projects.push(pr);save();goSec('p:'+pr.id)}};
    P.append(pItem('Cestino',trash.length||null,libTab==='t',()=>goSec('t')));const fb=el('button','pi add','+ Nuova cartella');fb.onclick=()=>{const n=newFolder('Nuova cartella',null);goSec('p');setTimeout(()=>{const x=document.querySelector('[data-fname="'+n.id+'"]');if(x)inlineName(x,n.name,v=>{n.name=v;save()})},60)};f.append(inp);P.append(f,fb);return}
  if(sec==='in'){inPanel(P);return}
  if(sec==='g'){goalPanel(P);return}
  if(sec==='tm'){tmPanel(P);return}
  if(sec==='ct'){ctPanel(P);return}
  if(sec==='h'){helpPanel(P);return}
  if(sec==='cal'){calPanel(P);return}
  if(sec==='s'){setPanel(P);return}
  exPanel(P)}
