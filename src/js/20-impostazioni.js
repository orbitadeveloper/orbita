// impostazioni: tema
const THEMES=[
 {id:'orbita',n:'Orbita',d:'Chiaro, viola. Il tema originale.',c:['#ECEDF3','#FFFFFF','#6A5AE0','#14161D','#E4E6EE']},
 {id:'hud',n:'HUD ciano',d:'Blu notte, vetro trasparente, luce ciano.',c:['#040A14','rgba(9,28,50,.9)','#00D4FF','#E2F6FF','rgba(0,200,255,.3)']},
 {id:'oro',n:'Ciano e oro',d:'Grafite, azzurro e oro.',c:['#0A0E13','#121821','#E8B04B','#F1F4F8','#232B36'],k:'#6FE7F0'},
 {id:'chiaro',n:'Tecnico chiaro',d:'Stile tecnico su fondo chiaro.',c:['#EBF1F5','#FFFFFF','#0088B8','#0B1B26','#D3E0E8']},
 {id:'plancia',n:'Plancia',d:'Scuro, blocchi colorati numerati.',c:['#0F1218','#1A1F2A','#B9A6F2','#EEF2F7','#2A3140'],k:'#7FD1B9'}];
function applyTheme(id){if(!THEMES.find(t=>t.id===id))id='orbita';if(id==='orbita')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=id;
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=THEMES.find(t=>t.id===id).c[0]}
applyTheme(lsGet('orbita-tema','orbita'));
function themePrev(t){const p=el('div','thp');p.style.background=t.c[0];p.style.border='1px solid '+t.c[4];const r=el('i');r.style.background=t.c[1];r.style.border='1px solid '+t.c[4];
  const col=el('div'),h=el('b');h.style.background=t.c[3];h.style.width='55%';h.style.opacity='.85';const box=el('span');box.style.background=t.c[1];box.style.border='1px solid '+t.c[4];
  [40,70,30,90,55].forEach((v,i)=>{const e=el('em');e.style.height=v+'%';e.style.background=i===3?t.c[2]:(t.k||t.c[2]);if(i!==3)e.style.opacity='.75';box.append(e)});col.append(h,box);p.append(r,col);return p}
function renderSettings(body){const cur=lsGet('orbita-tema','orbita');
  body.append(el('h3','year first','App'));const ap=el('div','dash-top');ap.append(el('span','lbl','Versione: aggiornata al __ORBITA_VER__'),el('span','grow'));
  const up=el('button','b sm','Controlla aggiornamenti');up.onclick=()=>{up.textContent='Aggiorno…';const go=()=>location.reload();if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration)navigator.serviceWorker.getRegistration().then(r=>r?r.update().finally(go):go()).catch(go);else go()};ap.append(up);body.append(ap);
body.append(el('h3','year','Tema'),el('p',null,'Le pagine delle agende restano sempre bianche, per leggere bene l’inchiostro.'));
  const g=el('div','thg');for(const t of THEMES){const c=el('button','thc'+(t.id===cur?' on':''));c.append(themePrev(t),el('strong',null,t.n),el('small',null,t.d));
    c.onclick=()=>{lsSet('orbita-tema',t.id);applyTheme(t.id);renderLib()};g.append(c)}body.append(g);
  body.append(el('h3','year','File assegnati ai progetti'));{const r=el('div','dash-top');r.append(el('span','lbl','Cosa succede al file quando lo assegni a un progetto dall’Explorer.'),el('span','grow'));for(const[k,l]of Object.entries(FMODES)){const b=el('button','b sm'+(fileMode()===k?' pri':''),l);b.onclick=()=>{lsSet('orbita-file-modo',k);renderLib()};r.append(b)}body.append(r)}
  body.append(el('h3','year','Barra degli strumenti'));{const r=el('div','dash-top'),on=lsGet('orbita-barra-compatta',false)===true;r.append(el('span','lbl','Mentre scrivi la barra può ridursi ai soli strumenti principali e tornare completa dopo qualche secondo. Spento: la disposizione dei tasti resta sempre la stessa.'),el('span','grow'));const b=el('button','b sm'+(on?' pri':''),on?'Si riduce mentre scrivi':'Sempre completa');b.onclick=()=>{lsSet('orbita-barra-compatta',!on);if(on)setCompact(false);renderLib()};r.append(b);body.append(r)}
  body.append(el('h3','year','Guida e suggerimenti'));{const r=el('div','dash-top'),on=helpOn();r.append(el('span','lbl','Alla prima visita di ogni sezione compare un breve suggerimento. Il pulsante “?” in alto mostra sempre l’aiuto della pagina.'),el('span','grow'));const b=el('button','b sm'+(on?' pri':''),on?'Attivi':'Spenti');b.onclick=()=>{lsSet('orbita-suggerimenti',!on);renderLib()};const rv=el('button','b sm','Rivedi i suggerimenti');rv.onclick=()=>{lsSet('orbita-suggerimenti-visti',{});lsSet('orbita-suggerimenti',true);toast('I suggerimenti ricompariranno in ogni sezione');renderLib()};const g=el('button','b sm','Apri la Guida');g.onclick=()=>goSec('h');r.append(b,rv,g);body.append(r)}
  body.append(el('h3','year','Promemoria degli obiettivi'));{const r=el('div','dash-top'),on=lsGet('orbita-promemoria',true)!==false;r.append(el('span','lbl','Ti chiede periodicamente di aggiornare i numeri degli obiettivi che hanno il promemoria attivo.'),el('span','grow'));const b=el('button','b sm'+(on?' pri':''),on?'Attivi':'Spenti');b.onclick=()=>{lsSet('orbita-promemoria',!on);renderLib()};r.append(b);body.append(r)}
  body.append(el('h3','year','Animazioni'));const an=el('div','dash-top');an.append(el('span','lbl','Aperture e chiusure di finestre e menu, cambio sezione, sfoglio delle pagine.'),el('span','grow'));
  for(const[k,l]of[['holo','Olografiche (HUD)'],['classic','Classiche'],[false,'Spente']]){const b=el('button','b sm'+((k===false?'off':k)===animMode()?' pri':''),l);b.onclick=()=>{lsSet('orbita-anim',k);applyAnimPref();secAnim=true;renderLib()};an.append(b)}body.append(an);
}
