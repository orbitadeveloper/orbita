#!/usr/bin/env python3
"""Costruisce index.html (l'app pubblicata) dai file in src/.
   src/index.template.html  struttura HTML con i segnaposto /*@CSS@*/ e /*@JS@*/
   src/css/*.css            stili, uniti in ordine di nome
   src/js/*.js              codice, unito in ordine di nome dentro un unico blocco { }
Uso: python3 build.py   (con --check verifica solo che index.html sia aggiornato)"""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));S=os.path.join(D,'src')
def read(p):return open(p,encoding='utf-8').read()
def parts(sub):d=os.path.join(S,sub);return ''.join(read(os.path.join(d,f)) for f in sorted(os.listdir(d)) if not f.startswith('.'))

# controllo: nomi dichiarati due volte nei moduli JS (bloccherebbero l'avvio dell'app)
import re,sys
_seen={}
for _f in sorted(os.listdir(os.path.join(S,'js'))):
    for _n,_l in enumerate(read(os.path.join(S,'js',_f)).split('\n'),1):
        for _m in re.finditer(r'^(?:async\s+)?(?:const|let|function)\s+([A-Za-z_$][\w$]*)',_l):
            _k=_m.group(1)
            if _k in _seen:sys.exit('Nome dichiarato due volte: %s (%s e %s:%d)'%(_k,_seen[_k],_f,_n))
            _seen[_k]='%s:%d'%(_f,_n)
import datetime,re
try:
    from zoneinfo import ZoneInfo;VER=datetime.datetime.now(ZoneInfo('Europe/Rome')).strftime('%d/%m/%Y %H:%M')
except Exception:VER=datetime.datetime.now().strftime('%d/%m/%Y %H:%M')
if '--check' in sys.argv and os.path.exists(os.path.join(D,'index.html')):
    m=re.search(r'Versione: aggiornata al ([0-9/ :]+)',read(os.path.join(D,'index.html')));VER=m.group(1) if m else VER
out=read(os.path.join(S,'index.template.html')).replace('/*@CSS@*/',parts('css'),1).replace('/*@JS@*/','\n{\n'+parts('js').replace('__ORBITA_VER__',VER)+'\n}\n',1)
dst=os.path.join(D,'index.html')
if '--check' in sys.argv:
    ok=os.path.exists(dst) and read(dst)==out;print('index.html aggiornato' if ok else 'index.html NON aggiornato: esegui build.py');sys.exit(0 if ok else 1)
open(dst,'w',encoding='utf-8').write(out);print('index.html costruito:',len(out),'byte')
