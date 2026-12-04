document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')syncNow();else if(SY.dirty&&tok)syncNow()});
window.addEventListener('online',syncNow);window.addEventListener('offline',()=>setSync('off'));
setInterval(()=>{if(document.visibilityState==='visible'&&tok)syncNow()},60000);
function updAccount(){const n=profile&&profile.name||'Il tuo account';document.getElementById('acctName').textContent=n;document.getElementById('acctAv').textContent=((profile&&profile.name||'?')[0]).toUpperCase();
  document.getElementById('acctEmail').textContent=profile&&profile.email?profile.email:(gisState==='ok'?'Non collegato a Google':'Account di prova (dati sul dispositivo)')}
document.getElementById('lgGo').onclick=()=>{if(tokenClient){tokenClient.requestAccessToken({prompt:profile?'':'consent'});return}
  if(gisState==='loading'){document.getElementById('lgNote').textContent='Un attimo, sto caricando Google…';return}
  lsSet(LKEY,1);updAccount();bk=null;setView('lib')};
document.getElementById('acctBtn').onclick=e=>{e.stopPropagation();updAccount();const m=document.getElementById('acctMenu');m.hidden=!m.hidden};
document.addEventListener('click',()=>{document.getElementById('acctMenu').hidden=true});
document.getElementById('logout').onclick=async()=>{if(SY.dirty&&tok){try{await syncNow()}catch(_){}}
  try{if(tok&&window.google&&google.accounts)google.accounts.oauth2.revoke(tok,()=>{})}catch(_){}
  tok=null;lsSet(TKEY,null);lsSet(LKEY,0);document.getElementById('acctMenu').hidden=true;setSync('local');bk=null;setView('login')};
load();if(purgeTrash())try{localStorage.setItem(KEY,JSON.stringify({books,projects,folders,goals,contacts,invoices,biz,voice,trash,open:bk&&bk.id,view}))}catch(_){}lastBody=dataStr();updUndo();updAccount();
new ResizeObserver(resize).observe(stage);resize();setView(logged()?(view==='login'?'lib':view):'login');
setSync(tok?'pending':(logged()&&gisState!=='fail'?'reauth':'local'));if(tok)syncNow();
histReset();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
