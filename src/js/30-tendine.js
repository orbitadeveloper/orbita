// menu a tendina con i colori del tema (al posto della tendina di Android, sempre chiara)
function enhanceSelect(s){if(s._fx||s.multiple||s.dataset.native)return;s._fx=true;const b=el('button','fsel '+s.className);b.type='button';if(s.getAttribute('aria-label'))b.setAttribute('aria-label',s.getAttribute('aria-label'));
  const lab=el('span','fsel-l'),ar=el('span','fsel-a');ar.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';b.append(lab,ar);if(s.style.cssText)b.style.cssText=s.style.cssText;
  const upd=()=>{const o=s.options[s.selectedIndex];lab.textContent=o?o.textContent:'';b.disabled=s.disabled};upd();s.classList.add('fsel-n');s.after(b);
  const d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');try{Object.defineProperty(s,'value',{get(){return d.get.call(s)},set(v){d.set.call(s,v);upd()},configurable:true})}catch(_){}
  new MutationObserver(upd).observe(s,{childList:true,subtree:true,attributes:true});s.addEventListener('change',upd);let rng=null;
  b.onpointerdown=e=>{const g=getSelection();rng=g.rangeCount?g.getRangeAt(0).cloneRange():null;e.preventDefault()};
  b.onclick=e=>{e.preventDefault();e.stopPropagation();showMenu(b,m=>{m.classList.add('fsel-m');for(const o of s.options){if(o.hidden)continue;const it=mItem(o.textContent,()=>{hideMenu();if(rng){const g=getSelection();g.removeAllRanges();g.addRange(rng)}
      if(s.value!==o.value||s.dataset.always){d.set.call(s,o.value);s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}upd()},{on:o.selected});if(o.disabled)it.disabled=true;m.append(it)}})}}
function enhanceAll(root){if(root.tagName==='SELECT')enhanceSelect(root);else if(root.querySelectorAll)root.querySelectorAll('select').forEach(enhanceSelect)}
enhanceAll(document.body);new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)enhanceAll(n)}).observe(document.body,{childList:true,subtree:true});
