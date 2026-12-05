// accesso Google e salvataggio su Drive
var CID='913709291155-0l1je19553gibms371okro64dqomuc3o.apps.googleusercontent.com';
var SCOPES='https://www.googleapis.com/auth/drive openid email profile';
var API='https://www.googleapis.com/drive/v3',UP='https://www.googleapis.com/upload/drive/v3',DATA_NAME='Orbita dati.json';
var LKEY='orbita-accesso',TKEY='orbita-token',SKEY='orbita-sync',PKEY='orbita-profilo';
var tokenClient=null,gisState='loading',tok=null,tokExp=0,profile=null,syncT=0,syncing=false,lastBody=null;
var SY={folderId:null,fileId:null,remoteMod:null,dirty:false,updatedAt:0,owner:null};
function lsGet(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(_){return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}
Object.assign(SY,lsGet(SKEY,{}));profile=lsGet(PKEY,null);
(function(){const t=lsGet(TKEY,null);if(t&&t.exp>Date.now()){tok=t.tok;tokExp=t.exp}})();
const logged=()=>lsGet(LKEY,0)===1;
function saveSY(){lsSet(SKEY,SY)}
function setSync(stt,extra){const map={ok:['✓','Salvato su Drive'+(extra?' · '+extra:'')],busy:['↻','Salvataggio…'],pending:['•','Modifiche da salvare'],
    off:['○','Offline · salvato sul tablet'],err:['!','Errore di salvataggio · riprovo'],reauth:['⟳','Riconnetti Google'],local:['○','Solo sul tablet']};
  const[i,t]=map[stt]||map.local;for(const id of ['syncLib','syncNav']){const el=document.getElementById(id);if(!el)continue;el.dataset.s=stt;el.innerHTML='<b>'+i+'</b><span></span>';el.querySelector('span').textContent=t}}
function onSyncClick(){if(document.getElementById('syncLib').dataset.s==='reauth'||!tok){reconnect();return}syncNow()}
document.getElementById('syncLib').onclick=onSyncClick;document.getElementById('syncNav').onclick=onSyncClick;
function initGIS(){if(!(window.google&&google.accounts&&google.accounts.oauth2)){gisState='fail';updLoginNote();return}
  tokenClient=google.accounts.oauth2.initTokenClient({client_id:CID,scope:SCOPES,callback:onToken,error_callback:()=>{if(!tok)setSync(logged()?'reauth':'local')}});
  gisState='ok';updLoginNote();if(logged()&&!tok)setSync('reauth')}
(function(){const sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.async=true;sc.onload=initGIS;sc.onerror=()=>{gisState='fail';updLoginNote()};document.head.append(sc);
  setTimeout(()=>{if(gisState==='loading'){gisState='fail';updLoginNote()}},8000)})();
function updLoginNote(){const n=document.getElementById('lgNote');if(!n)return;
  n.textContent=gisState==='ok'?'Ti verrà chiesto di consentire a Orbita l’accesso al tuo Google Drive.':gisState==='fail'?'Qui l’accesso a Google non è disponibile: entri in prova e i dati restano sul dispositivo. Usa l’indirizzo orbitadeveloper.github.io/orbita per Drive.':'Caricamento di Google…'}
function reconnect(){if(!tokenClient)return;tokenClient.requestAccessToken({prompt:'',login_hint:profile&&profile.email||''})}
async function onToken(r){if(!r||r.error||!r.access_token){setSync(logged()?'reauth':'local');return}
  tok=r.access_token;tokExp=Date.now()+((r.expires_in||3600)-60)*1000;lsSet(TKEY,{tok,exp:tokExp});
  try{const u=await (await gfetch('https://www.googleapis.com/oauth2/v3/userinfo')).json();
    const p={name:u.given_name||u.name||u.email,email:u.email};
    if(SY.owner&&SY.owner!==p.email){books=[newBook()];projects=[];folders=[];trash=[];appts=[];bk=null;Object.assign(SY,{folderId:null,agId:null,cpId:null,ids:{},mods:{},sent:{},v2:false,copyDay:null,fileId:null,remoteMod:null,dirty:false,updatedAt:0})}
    SY.owner=p.email;saveSY();stDetect(true);profile=p;lsSet(PKEY,p)}catch(_){}
  lsSet(LKEY,1);updAccount();if(view==='login'){bk=null;setView('lib')}syncNow()}
async function gfetch(url,opt){opt=opt||{};if(!tok||Date.now()>tokExp){tok=null;setSync('reauth');throw new Error('token')}
  opt.headers=Object.assign({Authorization:'Bearer '+tok},opt.headers||{});const r=await fetch(url,opt);
  if(r.status===401){tok=null;lsSet(TKEY,null);setSync('reauth');throw new Error('401')}if(!r.ok)throw new Error('HTTP '+r.status);return r}
const qs=o=>Object.entries(o).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');
