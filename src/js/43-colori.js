// colori personalizzati: oltre alla tavolozza, un selettore libero per penna, progetti, agende, obiettivi e stati
function askColor(cur,cb){const i=document.createElement('input');i.type='color';i.value=/^#[0-9a-f]{6}$/i.test(cur||'')?cur:'#5B5BD6';
  i.style.cssText='position:fixed;left:50%;top:40%;width:1px;height:1px;opacity:0;pointer-events:none';document.body.append(i);
  let done=false;const fin=()=>{if(done)return;done=true;cb(i.value.toUpperCase());setTimeout(()=>i.remove(),0)};i.addEventListener('change',fin);i.addEventListener('blur',()=>setTimeout(()=>i.remove(),400));
  i.focus();if(i.showPicker)try{i.showPicker();return}catch(_){}i.click()}
// aggiunge a un gruppo di campioni il colore attuale (se fuori tavolozza) e il pulsante "+"
function colorPlus(box,cls,pal,cur,pick,label){if(cur&&!pal.map(x=>x.toUpperCase()).includes(cur.toUpperCase())){const s=el('button',cls+' on cust');s.style.background=cur;s.setAttribute('aria-label','Colore personalizzato');s.onclick=()=>askColor(cur,pick);box.append(s)}
  const p=el('button',cls+' sw-plus','+');p.title=label||'Altro colore…';p.setAttribute('aria-label',label||'Scegli un altro colore');p.onclick=e=>{e.stopPropagation();askColor(cur,pick)};box.append(p);return p}
// penna: colori personalizzati salvati e mostrati nella barra
var penCust=lsGet('orbita-penne',[]);
function penColorsDraw(){const colEl=document.getElementById('colors');colEl.querySelectorAll('.cust,.sw-plus').forEach(x=>x.remove());
  for(const c of penCust){const b=el('button','sw cust'+(st.color===c?' on':''));b.style.background=c;b.dataset.c=c;b.setAttribute('aria-label','Colore personalizzato');
    b.onclick=()=>{if(st.color===c){showMenu(b,m=>{m.append(mItem('Cambia questo colore…',()=>{hideMenu();askColor(c,n=>{penCust=penCust.map(x=>x===c?n:x);lsSet('orbita-penne',penCust);st.color=n;penColorsDraw()})}),mItem('Togli dalla barra',()=>{hideMenu();penCust=penCust.filter(x=>x!==c);lsSet('orbita-penne',penCust);st.color=COLORS[0];colEl.querySelector('.sw').classList.add('on');penColorsDraw()},{color:'#E5484D'}))});return}
      st.color=c;colEl.querySelectorAll('.sw').forEach(x=>x.classList.toggle('on',x===b));if(st.tool==='eraser'||st.tool==='lasso')document.querySelector('[data-tool=pen]').click()};colEl.append(b)}
  const p=el('button','sw sw-plus','+');p.setAttribute('aria-label','Aggiungi un colore');p.title='Aggiungi un colore';
  p.onclick=()=>askColor(st.color,n=>{if(!COLORS.includes(n)&&!penCust.includes(n)){penCust.push(n);if(penCust.length>6)penCust.shift();lsSet('orbita-penne',penCust)}st.color=n;colEl.querySelectorAll('.sw').forEach(x=>x.classList.remove('on'));penColorsDraw();
    const sel=[...colEl.querySelectorAll('.sw')].find(x=>x.dataset.c===n);if(sel)sel.classList.add('on');if(st.tool==='eraser'||st.tool==='lasso')document.querySelector('[data-tool=pen]').click()});colEl.append(p)}
penColorsDraw();
