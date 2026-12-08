// Google Calendar (facoltativo): gli appuntamenti di Orbita vanno sul calendario principale e quelli di Google tornano qui
const GCAL='https://www.googleapis.com/calendar/v3',GSCOPE='https://www.googleapis.com/auth/calendar.events',GLIST='https://www.googleapis.com/auth/calendar.calendarlist.readonly';
const gcalOn=()=>lsGet('orbita-gcal',false)===true;
if(gcalOn()&&!SCOPES.includes(GSCOPE))SCOPES+=' '+GSCOPE;
if(gcalOn()&&lsGet('orbita-gcal-lista',false)&&!SCOPES.includes(GLIST))SCOPES+=' '+GLIST;
function gcalConnect(){lsSet('orbita-gcal',true);if(!SCOPES.includes(GSCOPE))SCOPES+=' '+GSCOPE;
  if(!tokenClient){toast('Collegati prima a Google');return}tokenClient.requestAccessToken({scope:SCOPES,prompt:'consent',include_granted_scopes:true})}
function gcalOff(){lsSet('orbita-gcal',false);SY.gcal=null;saveSY();toast('Google Calendar scollegato: gli appuntamenti restano in Orbita');renderLib()}
function gcalBtn(){const b=el('button','b sm'+(gcalOn()?'':' gcal-off'),gcalOn()?'↻ Google Calendar':'Collega Google Calendar');b.onclick=()=>{if(gcalOn()){gcalSync(true)}else gcalConnect()};return b}
const tz=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'Europe/Rome';
const RRULE={day:'DAILY',week:'WEEKLY',month:'MONTHLY',year:'YEARLY'};
function evOf(a){const e={summary:a.title,description:a.notes||'',extendedProperties:{private:{orbita:a.id}}};
  if(a.start){const en=a.end||(()=>{const t=hm(a.start)+60;return String(Math.min(23,t/60|0)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')})();e.start={dateTime:a.date+'T'+a.start+':00',timeZone:tz()};e.end={dateTime:a.date+'T'+(en>a.start?en:a.start)+':00',timeZone:tz()}}
  else{e.start={date:a.date};e.end={date:addDays(a.date,1)}}
  e.reminders=a.rem!=null&&a.rem!==''?{useDefault:false,overrides:[{method:'popup',minutes:+a.rem}]}:{useDefault:false,overrides:[]};
  e.recurrence=a.rec&&RRULE[a.rec]?['RRULE:FREQ='+RRULE[a.rec]+(a.recEnd?';UNTIL='+a.recEnd.replace(/-/g,'')+'T235959Z':'')].concat((a.exd||[]).map(d=>a.start?'EXDATE;TZID='+tz()+':'+d.replace(/-/g,'')+'T'+a.start.replace(':','')+'00':'EXDATE;VALUE=DATE:'+d.replace(/-/g,''))):[];
  e.attendees=(a.guests||[]).map(email=>({email}));
  if(a.meet&&!a.meetUrl)e.conferenceData={createRequest:{requestId:a.id+'-'+Date.now().toString(36),conferenceSolutionKey:{type:'hangoutsMeet'}}};
  if(!a.meet&&a.meetUrl)e.conferenceData=null;return e}
const evQ=a=>'?conferenceDataVersion=1&sendUpdates='+((a.guests||[]).length?'all':'none');
function apOfEv(e){const s=e.start||{},en=e.end||{};if(s.date)return{date:s.date,start:'',end:''};const d=new Date(s.dateTime),f=new Date(en.dateTime||s.dateTime),p=n=>String(n).padStart(2,'0');
  return{date:isoD(d),start:p(d.getHours())+':'+p(d.getMinutes()),end:p(f.getHours())+':'+p(f.getMinutes())}}
var gcalBusy=false;
async function gcalSync(show){if(!gcalOn()||!tok||gcalBusy)return;gcalBusy=true;const G=SY.gcal=SY.gcal||{};let up=0,dn=0;
  try{// invio: nuovi, modificati, eliminati
    for(const a of appts){if(a.del){if(a.gid&&!a.gdel){try{await gfetch(GCAL+'/calendars/primary/events/'+a.gid,{method:'DELETE'})}catch(_){}a.gdel=true;up++}continue}
      if(!a.gid){const r=await (await gfetch(GCAL+'/calendars/primary/events'+evQ(a),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(evOf(a))})).json();a.gid=r.id;a.meetUrl=r.hangoutLink||a.meetUrl||'';if(!a.meet)a.meetUrl='';a.gsync=Date.now();up++}
      else if((a.mod||0)>(a.gsync||0)){const r=await (await gfetch(GCAL+'/calendars/primary/events/'+a.gid+evQ(a),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(evOf(a))})).json();a.meetUrl=a.meet?(r.hangoutLink||a.meetUrl||''):'';a.gsync=Date.now();up++}}
    try{await gcalTasks()}catch(_){}
    // ricezione: eventi cambiati dall'ultima volta (da 60 giorni fa a un anno avanti)
    const q={singleEvents:'true',showDeleted:'true',maxResults:'2500',timeMin:new Date(Date.now()-60*864e5).toISOString(),timeMax:new Date(Date.now()+400*864e5).toISOString()};if(G.since)q.updatedMin=G.since;
    let pt='',started=new Date().toISOString();do{if(pt)q.pageToken=pt;const j=await (await gfetch(GCAL+'/calendars/primary/events?'+qs(q))).json();
      for(const e of j.items||[]){const pv=e.extendedProperties&&e.extendedProperties.private||{};if(pv.orbitaTask)continue;
        if(e.recurringEventId){const m=appts.find(x=>x.gid===e.recurringEventId);if(m){if(e.status==='cancelled'&&e.originalStartTime){const od=e.originalStartTime.date||isoD(new Date(e.originalStartTime.dateTime));m.exd=[...new Set([...(m.exd||[]),od])];dn++}continue}}
        const mine=pv.orbita;let a=appts.find(x=>x.gid===e.id)||(mine&&appts.find(x=>x.id===mine));
        if(e.status==='cancelled'){if(a&&!a.del){a.del=Date.now();a.gdel=true;dn++}continue}const upd=Date.parse(e.updated||0);
        if(!a){appts.push(Object.assign({id:aid(),title:e.summary||'(senza titolo)',notes:e.description||'',gid:e.id,gsync:Date.now(),mod:upd,meetUrl:e.hangoutLink||'',meet:!!e.hangoutLink,guests:(e.attendees||[]).filter(x=>!x.self).map(x=>x.email)},apOfEv(e)));dn++}
        else if(upd>(a.gsync||0)+2000&&upd>(a.mod||0)){Object.assign(a,{title:e.summary||a.title,notes:e.description||'',gid:e.id,gsync:Date.now(),mod:upd},apOfEv(e));dn++}}
      pt=j.nextPageToken}while(pt);G.since=started;saveSY();try{await extFetch()}catch(_){}if(up||dn){save();if(view==='lib'&&secOf(libTab)==='cal')renderLib()}
    if(show)toast('Google Calendar aggiornato'+(up||dn?' · '+up+' inviati, '+dn+' ricevuti':''))}
  catch(e){if(show)toast(String(e.message).includes('403')||String(e.message).includes('401')?'Google Calendar non autorizzato: ricollega e accetta il permesso del calendario':'Google Calendar non raggiungibile')}
  finally{gcalBusy=false}}

// scadenze delle attività su Google (facoltativo): un evento per ogni attività aperta con scadenza
const gTasksOn=()=>lsGet('orbita-gcal-attivita',false)===true;
async function gcalTasks(){const G=SY.gtask=SY.gtask||{},want={};if(gTasksOn())for(const pr of projects){if(pr.archived)continue;for(const it of pr.items)if(it.type==='attivita'&&it.due&&isOpen(pr,it))want[it.id]={pr,it}}
  for(const id in want){const{pr,it}=want[id],a={id:'t'+id,title:'⏰ '+itemTitle(it)+' · '+pr.name,date:it.due,start:it.dueTime||'',end:it.dueTime?(()=>{const t=hm(it.dueTime)+30;return String(Math.min(23,t/60|0)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')})():'',notes:'Scadenza da Orbita',rem:it.dueTime?lsGet('orbita-promemoria-min',30):null},
      e=evOf(a);e.extendedProperties={private:{orbitaTask:id}};delete e.conferenceData;const h=hsh(JSON.stringify(e)),cur=G[id];if(cur&&cur.h===h)continue;
    try{if(cur&&cur.id){await gfetch(GCAL+'/calendars/primary/events/'+cur.id,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(e)});G[id]={id:cur.id,h}}
      else{const r=await (await gfetch(GCAL+'/calendars/primary/events',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(e)})).json();G[id]={id:r.id,h}}}catch(_){}}
  for(const id of Object.keys(G))if(!want[id]){try{await gfetch(GCAL+'/calendars/primary/events/'+G[id].id,{method:'DELETE'})}catch(_){}delete G[id]}saveSY()}
// altri calendari: elenco (serve il permesso di lettura dell'elenco) ed eventi dei calendari scelti
async function gcalList(){const j=await (await gfetch(GCAL+'/users/me/calendarList?minAccessRole=freeBusyReader&maxResults=100')).json();return(j.items||[]).filter(c=>!c.primary).map(c=>({id:c.id,name:c.summaryOverride||c.summary,color:c.backgroundColor}))}
async function extFetch(){const sel=lsGet('orbita-gcal-ext',[]);const out={};for(const id of sel){const old=EXT[id]||{};try{const q={singleEvents:'true',maxResults:'2500',timeMin:new Date(Date.now()-30*864e5).toISOString(),timeMax:new Date(Date.now()+180*864e5).toISOString()};
    const j=await (await gfetch(GCAL+'/calendars/'+encodeURIComponent(id)+'/events?'+qs(q))).json();out[id]={name:old.name||j.summary||id,color:old.color,ev:(j.items||[]).filter(e=>e.status!=='cancelled').map(e=>Object.assign({title:e.summary||'Occupato'},apOfEv(e)))}}catch(_){if(EXT[id])out[id]=EXT[id]}}
  EXT=out;lsSet('orbita-gcal-extcache',out);if(view==='pages'&&bk&&bk.diary)redraw();else if(view==='lib'&&secOf(libTab)==='cal')renderLib()}
