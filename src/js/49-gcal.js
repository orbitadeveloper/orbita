// Google Calendar (facoltativo): gli appuntamenti di Orbita vanno sul calendario principale e quelli di Google tornano qui
const GCAL='https://www.googleapis.com/calendar/v3',GSCOPE='https://www.googleapis.com/auth/calendar.events';
const gcalOn=()=>lsGet('orbita-gcal',false)===true;
if(gcalOn()&&!SCOPES.includes(GSCOPE))SCOPES+=' '+GSCOPE;
function gcalConnect(){lsSet('orbita-gcal',true);if(!SCOPES.includes(GSCOPE))SCOPES+=' '+GSCOPE;
  if(!tokenClient){toast('Collegati prima a Google');return}tokenClient.requestAccessToken({scope:SCOPES,prompt:'consent',include_granted_scopes:true})}
function gcalOff(){lsSet('orbita-gcal',false);SY.gcal=null;saveSY();toast('Google Calendar scollegato: gli appuntamenti restano in Orbita');renderLib()}
function gcalBtn(){const b=el('button','b sm'+(gcalOn()?'':' gcal-off'),gcalOn()?'↻ Google Calendar':'Collega Google Calendar');b.onclick=()=>{if(gcalOn()){gcalSync(true)}else gcalConnect()};return b}
const tz=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'Europe/Rome';
function evOf(a){const e={summary:a.title,description:a.notes||'',extendedProperties:{private:{orbita:a.id}}};
  if(a.start){const en=a.end||(()=>{const t=hm(a.start)+60;return String(Math.min(23,t/60|0)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')})();e.start={dateTime:a.date+'T'+a.start+':00',timeZone:tz()};e.end={dateTime:a.date+'T'+(en>a.start?en:a.start)+':00',timeZone:tz()}}
  else{e.start={date:a.date};e.end={date:addDays(a.date,1)}}return e}
function apOfEv(e){const s=e.start||{},en=e.end||{};if(s.date)return{date:s.date,start:'',end:''};const d=new Date(s.dateTime),f=new Date(en.dateTime||s.dateTime),p=n=>String(n).padStart(2,'0');
  return{date:isoD(d),start:p(d.getHours())+':'+p(d.getMinutes()),end:p(f.getHours())+':'+p(f.getMinutes())}}
var gcalBusy=false;
async function gcalSync(show){if(!gcalOn()||!tok||gcalBusy)return;gcalBusy=true;const G=SY.gcal=SY.gcal||{};let up=0,dn=0;
  try{// invio: nuovi, modificati, eliminati
    for(const a of appts){if(a.del){if(a.gid&&!a.gdel){try{await gfetch(GCAL+'/calendars/primary/events/'+a.gid,{method:'DELETE'})}catch(_){}a.gdel=true;up++}continue}
      if(!a.gid){const r=await (await gfetch(GCAL+'/calendars/primary/events',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(evOf(a))})).json();a.gid=r.id;a.gsync=Date.now();up++}
      else if((a.mod||0)>(a.gsync||0)){await gfetch(GCAL+'/calendars/primary/events/'+a.gid,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(evOf(a))});a.gsync=Date.now();up++}}
    // ricezione: eventi cambiati dall'ultima volta (da 60 giorni fa a un anno avanti)
    const q={singleEvents:'true',showDeleted:'true',maxResults:'2500',timeMin:new Date(Date.now()-60*864e5).toISOString(),timeMax:new Date(Date.now()+400*864e5).toISOString()};if(G.since)q.updatedMin=G.since;
    let pt='',started=new Date().toISOString();do{if(pt)q.pageToken=pt;const j=await (await gfetch(GCAL+'/calendars/primary/events?'+qs(q))).json();
      for(const e of j.items||[]){const mine=e.extendedProperties&&e.extendedProperties.private&&e.extendedProperties.private.orbita;let a=appts.find(x=>x.gid===e.id)||(mine&&appts.find(x=>x.id===mine));
        if(e.status==='cancelled'){if(a&&!a.del){a.del=Date.now();a.gdel=true;dn++}continue}const upd=Date.parse(e.updated||0);
        if(!a){appts.push(Object.assign({id:aid(),title:e.summary||'(senza titolo)',notes:e.description||'',gid:e.id,gsync:Date.now(),mod:upd},apOfEv(e)));dn++}
        else if(upd>(a.gsync||0)+2000&&upd>(a.mod||0)){Object.assign(a,{title:e.summary||a.title,notes:e.description||'',gid:e.id,gsync:Date.now(),mod:upd},apOfEv(e));dn++}}
      pt=j.nextPageToken}while(pt);G.since=started;saveSY();if(up||dn){save();if(view==='lib'&&secOf(libTab)==='cal')renderLib()}
    if(show)toast('Google Calendar aggiornato'+(up||dn?' · '+up+' inviati, '+dn+' ricevuti':''))}
  catch(e){if(show)toast(String(e.message).includes('403')||String(e.message).includes('401')?'Google Calendar non autorizzato: ricollega e accetta il permesso del calendario':'Google Calendar non raggiungibile')}
  finally{gcalBusy=false}}
