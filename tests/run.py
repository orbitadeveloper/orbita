#!/usr/bin/env python3
"""Test automatici di Orbita (Playwright, Chromium headless). Uso: python3 tests/run.py
   Costruisce index.html, ne fa una copia di prova con un aggancio E() per leggere lo stato interno,
   e prova: apertura sezioni e temi, salvataggio su Drive simulato, cestino, trascinamenti con mouse e dito."""
import os,sys,subprocess,traceback
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.dirname(__file__))
from fakedrive import Drive
from playwright.sync_api import sync_playwright
subprocess.run([sys.executable,os.path.join(D,'build.py')],check=True,stdout=subprocess.DEVNULL)
s=open(os.path.join(D,'index.html'),encoding='utf-8').read();i=s.rindex('}\n</script>')
TEST='/tmp/orbita_test.html';open(TEST,'w',encoding='utf-8').write(s[:i]+'window.E=c=>eval(c);\n'+s[i:])
URL='file://'+TEST;RES=[]
def check(name,cond,info=''):RES.append((name,bool(cond),info));print(('OK   ' if cond else 'FAIL ')+name+(('  ['+str(info)+']') if info and not cond else ''))
def E(pg,code):return pg.evaluate('E(`'+code.replace('`','\\`')+'`)')
SEED="""(()=>{const pr=newProject('Cliente Rossi');projects.push(pr);for(const t of ['Preventivo cucina','Rilievo misure'])newItem(pr,'attivita',t);newItem(pr,'nota','Chiamare il fornitore');
for(let i=0;i<3;i++)newFolder('Cartella '+i,null);save()})()"""
def page(b,drive=None,touch=False):
    c=b.new_context(viewport={'width':1280,'height':800},has_touch=touch)
    if drive:c.route('**/*googleapis.com/**',lambda r,q:drive.handle(r,q))
    c.route('**/accounts.google.com/**',lambda r,q:r.abort())
    pg=c.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)))
    if drive:pg.add_init_script("if(!localStorage.getItem('orbita-accesso')){localStorage.setItem('orbita-token',JSON.stringify({tok:'x',exp:Date.now()+3e6}));localStorage.setItem('orbita-accesso','1');localStorage.setItem('orbita-sync',JSON.stringify({owner:'test@x.it'}))}")
    pg.goto(URL);pg.wait_for_timeout(300)
    if not drive:pg.click('#lgGo');pg.wait_for_timeout(200)
    return c,pg
def wait_sync(pg):pg.wait_for_timeout(500);pg.wait_for_function("window.E&&!E('syncing')");pg.wait_for_timeout(150)
def touch_drag(cdp,pg,a,b,hold=.5,steps=12):
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':a[0],'y':a[1]}]});pg.wait_for_timeout(int(hold*1000))
    for k in range(1,steps+1):cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':a[0]+(b[0]-a[0])*k/steps,'y':a[1]+(b[1]-a[1])*k/steps}]});pg.wait_for_timeout(16)
    pg.wait_for_timeout(80);cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});pg.wait_for_timeout(300)
def mid(bb,dx=5,dy=5):return(bb['x']+dx,bb['y']+dy)

def t_sezioni(b):
    c,pg=page(b);E(pg,SEED)
    for th in ['orbita','hud','oro','chiaro','plancia']:
        E(pg,"lsSet('orbita-tema','%s');applyTheme('%s')"%(th,th))
        for sec in ['a','r','t','p','s','x']:E(pg,"goSec('%s')"%sec);pg.wait_for_timeout(60)
        E(pg,"goSec('p:'+projects[0].id)");pg.wait_for_timeout(80)
    E(pg,"bk=books[0];setView('pages')");pg.wait_for_timeout(200)
    check('menu a sinistra visibile anche nell’agenda',pg.locator('.rail').is_visible())
    pg.click('.rail-b[data-sec=p]');pg.wait_for_timeout(200)
    check('menu dall’agenda porta ai progetti',E(pg,"[view,libTab].join()")=='lib,p')
    check('sezioni e temi si aprono senza errori',not pg.errs,pg.errs[:2]);c.close()

def t_drive(b):
    D_=Drive();root=D_.add('Orbita',['root'],mime='application/vnd.google-apps.folder')
    old={'app':'Orbita','v':1,'updatedAt':1,'books':[{'id':'bA','title':'Agenda vecchia','color':'#6A5AE0','paper':0,'pages':[{'strokes':[{'id':1,'pts':[[10,10,.5],[50,50,.5]],'c':'#000','w':3}],'date':'2026-12-01'}],'fp':0,'created':'2026-12-01'}],
      'projects':[{'id':'p1','name':'Cliente Rossi','color':'#E91E63','folder':None,'items':[{'id':'i1','type':'attivita','text':'Preventivo','status':'todo','date':'2026-12-01'},{'id':'i2','type':'nota','text':'Telefonare','date':'2026-12-01'}]}],'folders':[]}
    D_.add('Orbita dati.json',[root['id']],content=old)
    c1,A=page(b,D_);wait_sync(A);tree=D_.tree()
    check('drive: migrazione dal file unico',E(A,"books[0].title")=='Agenda vecchia' and 'Orbita/Orbita indice.json' in tree and 'Agende/Agenda vecchia.json' in tree and any('vecchio formato' in t for t in tree),tree)
    E(A,"delItem(projects[0],projects[0].items[0])");E(A,"syncNow()");wait_sync(A)
    ix=[f for f in D_.f.values() if f['name']=='Orbita indice.json'][0]['content']
    check('drive: cestino salvato nell’indice',[t['title'] for t in ix['trash']]==['Preventivo'])
    c2,B=page(b,D_);wait_sync(B)
    check('drive: secondo dispositivo riceve i dati senza agende vuote in più',E(B,"[books.length,trash.length]")==[1,1])
    E(B,"books[0].title='Rinominata';save()");E(B,"syncNow()");wait_sync(B);E(A,"syncNow()");wait_sync(A)
    check('drive: modifica da un dispositivo arriva all’altro',E(A,"books[0].title")=='Rinominata')
    E(A,"books[0].pages[0].date='2026-12-02';save()");E(B,"books[0].pages[0].date='2026-12-03';save()")
    E(B,"syncNow()");wait_sync(B);E(A,"syncNow()");wait_sync(A)
    check('drive: conflitto salva una copia',any('conflitto' in t for t in D_.tree()))
    E(A,"goSec('t')");A.wait_for_timeout(150);A.click('.tr-row >> text=Ripristina');A.wait_for_timeout(150)
    check('cestino: ripristino',E(A,"projects[0].items.length")==2)
    check('drive: nessun errore',not A.errs and not B.errs,A.errs+B.errs);c1.close();c2.close()

def t_trascina(b):
    c,pg=page(b,touch=True);E(pg,SEED);cdp=c.new_cdp_session(pg)
    nota="projects[0].items.find(i=>i.type==='nota')"
    E(pg,"goSec('p:'+projects[0].id)");pg.wait_for_timeout(250)
    h=pg.locator('.dh.nh').first.bounding_box();t=pg.locator('.tt-c[data-dtask]').first.bounding_box()
    pg.mouse.move(*mid(h));pg.mouse.down();pg.mouse.move(t['x']+20,t['y']+10,steps=10);pg.mouse.up();pg.wait_for_timeout(250)
    check('mouse: nota su attività',E(pg,nota+".parent"))
    E(pg,nota+".parent=null;save();renderLib()");pg.wait_for_timeout(250)
    h=pg.locator('.dh.nh').first.bounding_box();t=pg.locator('.tt-c[data-dtask]').first.bounding_box()
    touch_drag(cdp,pg,mid(h),(t['x']+20,t['y']+10),hold=.05)
    check('dito senza pausa: nessun trascinamento',not E(pg,nota+".parent"))
    h=pg.locator('.dh.nh').first.bounding_box();t=pg.locator('.tt-c[data-dtask]').first.bounding_box()
    touch_drag(cdp,pg,mid(h),(t['x']+20,t['y']+10),hold=.5)
    check('dito con pressione lunga: nota su attività',E(pg,nota+".parent"))
    E(pg,nota+".parent=null;save();renderLib()");pg.wait_for_timeout(250)
    h=pg.locator('.dh.nh').first.bounding_box();pg.mouse.move(*mid(h));pg.mouse.down();pg.mouse.move(700,40,steps=8);pg.mouse.up();pg.wait_for_timeout(400)
    check('rilascio fuori: nessun cambio, etichetta rimossa',not E(pg,nota+".parent") and pg.locator('.dghost').count()==0)
    E(pg,"goSec('p');dashEdit=true;renderLib()");pg.wait_for_timeout(250)
    y0=E(pg,"dashCfg.pos.week.y");h=pg.locator('.wd[data-wid=week] .wd-dh').bounding_box();k=pg.locator('.wd[data-wid=kpi]').bounding_box()
    touch_drag(cdp,pg,mid(h),(k['x']+k['width']*.6,k['y']+10))
    check('dito: riquadro dashboard spostato in alto',E(pg,"dashCfg.pos.week.y")<y0,(y0,E(pg,"dashCfg.pos.week")))
    hs=pg.locator('.dh:not(.nh)').first;hs.scroll_into_view_if_needed();pg.wait_for_timeout(150);h=hs.bounding_box();f=pg.locator('.panel [data-drop]').nth(1).bounding_box()
    touch_drag(cdp,pg,mid(h),(f['x']+20,f['y']+8))
    check('dito: progetto in cartella',E(pg,"projects[0].folder"))
    E(pg,"lib.scrollTop=0");pg.wait_for_timeout(100);h=pg.locator('.wd[data-wid=today] .wd-dh').bounding_box()
    pg.mouse.move(*mid(h));pg.mouse.down();pg.mouse.move(600,792,steps=6);pg.wait_for_timeout(700);st=E(pg,"lib.scrollTop");pg.mouse.up();pg.wait_for_timeout(250)
    check('scorrimento automatico vicino al bordo',st>0,st)
    check('trascinamenti: nessun errore',not pg.errs,pg.errs);c.close()

def t_annulla(b):
    c,pg=page(b);E(pg,SEED);E(pg,"goSec('p:'+projects[0].id)");pg.wait_for_timeout(200)
    n0=E(pg,"projects[0].items.length")
    E(pg,"newItem(projects[0],'attivita','Nuova');renderLib()");pg.wait_for_timeout(800)
    E(pg,"projects[0].name='Rossi SRL';save();renderLib()");pg.wait_for_timeout(800)
    E(pg,"delItem(projects[0],projects[0].items[0])");pg.wait_for_timeout(300)
    E(pg,"document.activeElement&&document.activeElement.blur()");pg.keyboard.press('Control+z');pg.wait_for_timeout(200)
    check('annulla: eliminazione annullata',E(pg,"projects[0].items.length")==n0+1 and E(pg,"trash.length")==0)
    pg.click('#libUndo');pg.wait_for_timeout(200)
    check('annulla: nome progetto',E(pg,"projects[0].name")=='Cliente Rossi')
    pg.click('#libUndo');pg.wait_for_timeout(200)
    check('annulla: attività aggiunta tolta',E(pg,"projects[0].items.length")==n0)
    pg.keyboard.press('Control+y');pg.wait_for_timeout(200);pg.click('#libRedo');pg.wait_for_timeout(200)
    check('ripeti: due passi',E(pg,"projects[0].items.length")==n0+1 and E(pg,"projects[0].name")=='Rossi SRL')
    E(pg,"goSec('p');dashEdit=true;renderLib()");pg.wait_for_timeout(300);y0=E(pg,"dashCfg.pos.week.y")
    h=pg.locator('.wd[data-wid=week] .wd-dh').bounding_box();k=pg.locator('.wd[data-wid=kpi]').bounding_box()
    pg.mouse.move(*mid(h));pg.mouse.down();pg.mouse.move(k['x']+k['width']*.6,k['y']+10,steps=8);pg.mouse.up();pg.wait_for_timeout(900)
    moved=E(pg,"dashCfg.pos.week.y");pg.click('#libUndo');pg.wait_for_timeout(200)
    check('annulla: spostamento riquadro',moved<y0 and E(pg,"dashCfg.pos.week.y")==y0,(y0,moved,E(pg,"dashCfg.pos.week.y")))
    E(pg,"openTask(projects[0],projects[0].items[0])");pg.wait_for_timeout(200);E(pg,"projects[0].items[0].urgent=true;save()");pg.wait_for_timeout(800)
    pg.locator('.tsheet').click(position={'x':5,'y':5});pg.keyboard.press('Control+z');pg.wait_for_timeout(200)
    check('annulla con scheda aperta: scheda riaperta e valore ripristinato',pg.locator('.tsheet').count()==1 and not E(pg,"projects[0].items[0].urgent"))
    check('annulla: nessun errore',not pg.errs,pg.errs);c.close()

def t_ricerca(b):
    c,pg=page(b);E(pg,SEED)
    E(pg,"(()=>{const pr=projects[0];const t=pr.items.find(i=>i.text==='Preventivo cucina');t.html='<p>Chiedere perché il <b>legno</b> costa di più</p>';t.checklists=[{id:'c1',name:'Materiali',items:[{id:'x',text:'Piastrelle bagno',done:false}]}];const n=newItem(pr,'nota',null);n.text='Trascritto: misure soggiorno 4x5';save()})()")
    E(pg,"goSec('p')");pg.wait_for_timeout(200);pg.keyboard.press('Control+k');pg.wait_for_timeout(150)
    check('ricerca: Ctrl+K apre la ricerca',pg.locator('.srch input').count()==1)
    def q(text):
        pg.fill('.srch input',text);pg.wait_for_timeout(120);return pg.locator('.srch-r').all_inner_texts()
    r=q('preventivo');check('ricerca: titolo attività',r and 'Preventivo cucina' in r[0],r[:2])
    r=q('perche legno');check('ricerca: descrizione, senza accenti, più parole',r and 'Preventivo cucina' in r[0],r[:2])
    r=q('piastrelle');check('ricerca: lista di controllo',r and 'Preventivo cucina' in r[0],r[:2])
    r=q('soggiorno');check('ricerca: testo trascritto di una nota',r and 'misure soggiorno' in r[0],r[:2])
    r=q('rossi');check('ricerca: progetto',r and 'Cliente Rossi' in r[0],r[:2])
    pg.screenshot(path='/tmp/srch.png')
    q('cucina');pg.keyboard.press('Enter');pg.wait_for_timeout(300)
    check('ricerca: Invio apre la scheda attività',pg.locator('.tsheet').count()==1 and pg.locator('.srch').count()==0)
    E(pg,"closeTask()");pg.click('#libSearch');pg.wait_for_timeout(100);q('soggiorno');pg.keyboard.press('Enter');pg.wait_for_timeout(400)
    check('ricerca: nota evidenziata nel progetto',pg.locator('.it.hit').count()==1)
    check('ricerca: nessun errore',not pg.errs,pg.errs);c.close()

def t_explorer(b):
    D_=Drive();c,pg=page(b,D_);wait_sync(pg)
    E(pg,"(()=>{const pr=newProject('Cliente Rossi');projects.push(pr);save()})()");E(pg,"goSec('p:'+projects[0].id)");pg.wait_for_timeout(200)
    pg.click('text=File su Drive');pg.wait_for_timeout(700)
    check('explorer: cartella del progetto creata in Orbita/Progetti',any(t.endswith('Progetti/Cliente Rossi') for t in D_.tree()),D_.tree())
    with pg.expect_file_chooser() as fc:
        pg.click('text=+ Nuovo');pg.wait_for_timeout(100);pg.click('.mpop >> text=Carica file…')
    fc.value.set_files([{'name':'preventivo.pdf','mimeType':'application/pdf','buffer':b'%PDF-1.4 prova'},{'name':'foto cantiere.jpg','mimeType':'image/jpeg','buffer':b'jpgdata'}]);pg.wait_for_timeout(900)
    check('explorer: caricamento di due file',pg.locator('.ex-it').count()==2,pg.locator('.ex-it').count())
    pg.once('dialog',lambda d:d.accept('Disegni'));pg.click('text=+ Nuovo');pg.wait_for_timeout(100);pg.click('.mpop >> text=Cartella');pg.wait_for_timeout(700)
    check('explorer: nuova cartella, mostrata per prima',pg.locator('.ex-it').count()==3 and 'Disegni' in pg.locator('.ex-it').first.inner_text())
    for v in ['xl','l','m','s','list','tiles','content','details']:
        E(pg,"EX.view='%s';renderLib()"%v);pg.wait_for_timeout(120);pg.screenshot(path='/tmp/ex_%s.png'%v)
    check('explorer: tutte le viste senza errori',not pg.errs,pg.errs)
    pg.locator('.ex-it',has_text='preventivo.pdf').click();pg.wait_for_timeout(150)
    check('explorer: selezione e riquadro anteprima',pg.locator('.ex-side >> text=preventivo.pdf').count()>=1)
    pg.screenshot(path='/tmp/ex_sel.png')
    pg.locator('.ex-acts >> text=Condividi').click();pg.wait_for_timeout(300)
    pg.fill('.ex-share input[type=email]','mario@esempio.it');pg.locator('.ex-share >> text=Invia').click();pg.wait_for_timeout(400)
    pg.select_option('.ex-share .fld:nth-of-type(2) select','reader');pg.wait_for_timeout(400);pg.screenshot(path='/tmp/ex_share.png')
    f=[x for x in D_.f.values() if x['name']=='preventivo.pdf'][0];P=f.get('perms',[])
    check('explorer: condivisione con email e link',any(p.get('emailAddress')=='mario@esempio.it' for p in P) and any(p.get('type')=='anyone' for p in P),P)
    pg.locator('.ex-share >> text=Fatto').click();pg.wait_for_timeout(150)
    pg.once('dialog',lambda d:d.accept('preventivo v2.pdf'));pg.locator('.ex-acts >> text=Rinomina').click();pg.wait_for_timeout(600)
    check('explorer: rinomina',any(x['name']=='preventivo v2.pdf' for x in D_.f.values()))
    pg.locator('.ex-it',has_text='Disegni').dblclick();pg.wait_for_timeout(600)
    check('explorer: apre una sottocartella con percorso',pg.locator('.ex-path').inner_text().count('›')>=2 and pg.locator('.ex-it').count()==0,pg.locator('.ex-path').inner_text())
    pg.keyboard.press('Backspace');pg.wait_for_timeout(600)
    check('explorer: Backspace torna su',pg.locator('.ex-it').count()==3)
    pg.locator('.ex-it',has_text='foto cantiere').click();d=pg.locator('.ex-acts >> text=Elimina');d.click();d=pg.locator('.ex-acts >> text=Tocca ancora');d.click();pg.wait_for_timeout(700)
    check('explorer: elimina nel cestino di Drive',[x['trashed'] for x in D_.f.values() if x['name']=='foto cantiere.jpg']==[True] and pg.locator('.ex-it').count()==2)
    E(pg,"exPersist()");pg.reload();pg.wait_for_timeout(600)
    r=E(pg,"exGo({root:'progetti',pr:projects[0].id,name:projects[0].name});[!!document.querySelector('.ex-skel'),document.querySelectorAll('.ex-it').length]")
    pg.wait_for_timeout(500);check('explorer: dopo il riavvio la cartella compare subito dalla memoria',r==[False,2],r)
    check('explorer: nessun errore',not pg.errs,pg.errs);c.close()

def t_avvio(b):
    c,pg=page(b);E(pg,SEED)
    for sec,lab in [("'p:'+projects[0].id",'progetto'),("'p'",'dashboard'),("'x'",'explorer'),("'s'",'impostazioni'),("'t'",'cestino'),("'a'",'agende')]:
        E(pg,"goSec(%s);save()"%sec);pg.errs.clear();pg.reload();pg.wait_for_timeout(500)
        ok=not pg.errs
        if lab=='progetto':ok=ok and pg.locator('.tt-row').count()>=2
        check('avvio diretto in '+lab+' senza errori',ok,pg.errs[:1])
    E(pg,"goSec('p:'+projects[0].id)");pg.reload();pg.wait_for_timeout(500)
    pg.click('.rail-b[data-sec=p]');pg.wait_for_timeout(500)
    check('dopo l’avvio: secondo tocco sul menu chiude il pannello',E(pg,"document.getElementById('panel').hidden"))
    check('dopo l’avvio: annulla non torna a dati vuoti',E(pg,"HI.u.length")==0 and E(pg,"projects.length")==1)
    E(pg,"bk=books[0];setView('pages')");pg.reload();pg.wait_for_timeout(500)
    check('avvio diretto nelle pagine dell’agenda senza errori',not pg.errs,pg.errs[:1]);c.close()

def t_smista(b):
    c,pg=page(b);E(pg,"projects.push(newProject('Rossi'));bk=books[0];const P=page(0);P.strokes.push({id:uid++,c:'#000',w:3,pts:[[40,40,.5],[200,60,.5]]},{id:uid++,c:'#000',w:3,pts:[[40,300,.5],[200,320,.5]]},{id:uid++,c:'#000',w:3,pts:[[40,600,.5],[200,620,.5]]});save();setView('pages')")
    pg.wait_for_timeout(300);bl=E(pg,"detectBlocks(0).map(b=>b.ids)");check('smista: tre blocchi rilevati',len(bl)==3,bl)
    E(pg,"openAsg({pg:0,ids:detectBlocks(0)[0].ids},300,300)");pg.click('#asgPop .asg-p');pg.wait_for_timeout(150)
    E(pg,"openAsg({pg:0,ids:detectBlocks(0)[1].ids},300,300)");pg.wait_for_timeout(100)
    check('smista: il menu si apre anche con blocchi già assegnati',E(pg,"asgPop.classList.contains('show')") and not pg.errs,pg.errs[:1])
    pg.click('#asgIgn');pg.wait_for_timeout(150)
    check('smista: blocco ignorato',E(pg,"detectBlocks(0).filter(b=>b.ign).length")==1 and E(pg,"unsorted().tot")==1,E(pg,"[detectBlocks(0).map(b=>[!!b.asg,b.ign]),unsorted().tot]"))
    E(pg,"openAsg({pg:0,ids:detectBlocks(0)[1].ids},300,300)");pg.wait_for_timeout(80)
    check('smista: pulsante per riconsiderare il blocco',pg.locator('#asgIgn').inner_text().startswith('Considera'))
    pg.click('#asgIgn');pg.wait_for_timeout(150)
    check('smista: blocco di nuovo da smistare',E(pg,"unsorted().tot")==2 and not pg.errs,pg.errs[:1]);c.close()

def t_raccolta(b):
    c,pg=page(b);E(pg,"projects.push(newProject('Rossi'),newProject('Sito web'));bk=books[0];const P=page(0);for(const y of [40,300,600])P.strokes.push({id:uid++,c:'#000',w:3,pts:[[40,y,.5],[120,y+30,.5],[220,y+10,.5]]});bk=null;save();goSec('in')")
    pg.wait_for_timeout(700);pg.screenshot(path='/tmp/in1.png')
    check('raccolta: tre blocchi e numero sul menu',pg.locator('.inc').count()==3 and pg.locator('.rail-b[data-sec=in] .rail-n').inner_text()=='3')
    pg.locator('.inc').first.locator('.in-chip',has_text='Rossi').click();pg.wait_for_timeout(1000)
    check('raccolta: blocco mandato al progetto come attività',pg.locator('.inc').count()==2 and E(pg,"projects[0].items.length")==1 and E(pg,"projects[0].items[0].type")=='attivita')
    pg.locator('.inc').first.locator('.in-ig').click();pg.wait_for_timeout(900)
    check('raccolta: ignora',pg.locator('.inc').count()==1 and pg.locator('.rail-n').inner_text()=='1')
    pg.locator('#toast button').click();pg.wait_for_timeout(600)
    check('raccolta: annulla ignora',pg.locator('.inc').count()==2)
    for _ in range(2):pg.locator('.inc').first.locator('.inc-t button',has_text='Nota').click();pg.locator('.inc').first.locator('.in-chip',has_text='Sito').click();pg.wait_for_timeout(1000)
    pg.wait_for_timeout(500);pg.screenshot(path='/tmp/in2.png')
    check('raccolta: tutto smistato',pg.locator('.in-empty').count()==1 and pg.locator('.rail-n').count()==0 and E(pg,"projects[1].items.filter(i=>i.type==='nota').length")==2)
    check('raccolta: nessun errore',not pg.errs,pg.errs[:1]);c.close()

with sync_playwright() as p:
    b=p.chromium.launch()
    for t in (t_avvio,t_sezioni,t_drive,t_trascina,t_annulla,t_ricerca,t_explorer,t_smista,t_raccolta):
        try:t(b)
        except Exception as e:check(t.__name__+' (eccezione)',False,traceback.format_exc(limit=2))
    b.close()
ko=[r for r in RES if not r[1]];print('\n%d prove, %d fallite'%(len(RES),len(ko)));sys.exit(1 if ko else 0)
