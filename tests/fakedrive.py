import json,re,time,itertools
from urllib.parse import urlparse,parse_qs
class Drive:
    def __init__(s):s.f={};s.n=itertools.count(1);s.t=0
    def mod(s):s.t+=1;return '2026-12-04T%02d:%02d:%02d.000Z'%(s.t//3600%24,s.t//60%60,s.t%60)
    def add(s,name,parents,mime='application/json',content=None,app=None):
        i='f%d'%next(s.n);s.f[i]=dict(id=i,name=name,parents=list(parents),mimeType=mime,trashed=False,content=content,appProperties=app,modifiedTime=s.mod());return s.f[i]
    def match(s,q,f):
        if 'trashed=false' in q and f['trashed']:return False
        ps=re.findall(r"'([^']+)' in parents",q)
        if ps and not any(p in f['parents'] for p in ps):return False
        m=re.search(r"name='([^']*)'",q)
        if m and f['name']!=m.group(1):return False
        m=re.search(r"name contains '([^']*)'",q)
        if m and m.group(1) not in f['name']:return False
        if "mimeType='application/vnd.google-apps.folder'" in q and f['mimeType']!='application/vnd.google-apps.folder':return False
        return True
    def meta(s,f):return {k:v for k,v in f.items() if k not in('content','perms') and v is not None}
    def handle(s,route,req):
        u=urlparse(req.url);qs={k:v[0] for k,v in parse_qs(u.query).items()};path=u.path;m=req.method
        def ok(o):route.fulfill(status=200,content_type='application/json',body=json.dumps(o))
        if 'userinfo' in path:return ok({'email':'test@x.it','given_name':'Test'})
        if path.startswith('/upload/drive/v3/files'):
            if qs.get('uploadType')=='media':
                fid=path.rsplit('/',1)[-1];f=s.f[fid];f['content']=(req.post_data_buffer or b'').decode('latin-1');f['modifiedTime']=s.mod();f['ver']=f.get('ver',1)+1
                return ok({'id':fid,'trashed':f.get('trashed',False)})
            body=(req.post_data_buffer or b'').decode('latin-1');b=re.search(r'boundary=(\S+)',req.headers['content-type']).group(1)
            parts=[p for p in body.split('--'+b) if p.strip() and p.strip()!='--']
            meta=json.loads(parts[0].split('\r\n\r\n',1)[1]);raw=parts[1].split('\r\n\r\n',1)[1]
            try:content=json.loads(raw)
            except Exception:content=raw.rstrip('\r\n')
            fid=path.rsplit('/',1)[-1] if path!='/upload/drive/v3/files' else None
            if fid:
                f=s.f[fid];f['content']=content;f['name']=meta.get('name',f['name']);f['modifiedTime']=s.mod()
                if meta.get('appProperties'):f['appProperties']=meta['appProperties']
            else:
                ct=re.search(r'Content-Type: ([^\r\n]+)',parts[1]).group(1)
                f=s.add(meta['name'],meta.get('parents',['root']),mime=meta.get('mimeType') or ct.split(';')[0],content=content,app=meta.get('appProperties'));f['size']=str(len(str(content)));f['webViewLink']='https://drive.google.com/file/d/'+f['id']
            return ok({'id':f['id'],'modifiedTime':f['modifiedTime']})
        if path=='/drive/v3/files' and m=='GET':
            q=qs.get('q','');L=[s.meta(f) for f in s.f.values() if s.match(q,f)]
            if qs.get('orderBy','').startswith('name desc'):L.sort(key=lambda x:x['name'],reverse=True)
            if qs.get('orderBy','').startswith('modifiedTime desc'):L.sort(key=lambda x:x['modifiedTime'],reverse=True)
            return ok({'files':L[:int(qs.get('pageSize','100'))]})
        if path=='/drive/v3/files' and m=='POST':
            meta=json.loads(req.post_data);f=s.add(meta['name'],meta.get('parents',['root']),mime=meta['mimeType'])
            if meta.get('shortcutDetails'):f['shortcutDetails']=dict(meta['shortcutDetails'],targetMimeType=s.f[meta['shortcutDetails']['targetId']]['mimeType'])
            return ok({'id':f['id']})
        mc=re.match(r'/drive/v3/files/([^/]+)/copy$',path)
        if mc:
            src=s.f[mc.group(1)];meta=json.loads(req.post_data or '{}');f=s.add(src['name'],meta.get('parents',src['parents']),mime=src['mimeType'],content=src['content']);return ok({'id':f['id']})
        m2=re.match(r'/drive/v3/files/([^/]+)/permissions(?:/([^/]+))?$',path)
        if m2:
            f=s.f.get(m2.group(1));P=f.setdefault('perms',[{'id':'own','type':'user','role':'owner','emailAddress':'test@x.it','displayName':'Test'}])
            if m=='GET':return ok({'permissions':P})
            if m=='POST':d=json.loads(req.post_data);d['id']='p%d'%next(s.n);P.append(d);return ok({'id':d['id']})
            pp=[x for x in P if x['id']==m2.group(2)]
            if m=='DELETE':
                for x in pp:P.remove(x)
                return route.fulfill(status=204,body='')
            if m=='PATCH':pp[0].update(json.loads(req.post_data));return ok({'id':pp[0]['id']})
        fid=path.rsplit('/',1)[-1];f=s.f.get(fid)
        if not f:return route.fulfill(status=404,body='{}')
        if m=='GET':
            if qs.get('alt')=='media':return ok(f['content'])
            return ok(s.meta(f))
        if m=='PATCH':
            meta=json.loads(req.post_data or '{}')
            for k in ('name','trashed'):
                if k in meta:f[k]=meta[k]
            if qs.get('addParents'):f['parents']=[p for p in f['parents'] if p!=qs.get('removeParents')]+[qs['addParents']]
            f['modifiedTime']=s.mod();return ok(s.meta(f))
        route.fulfill(status=400,body='{}')
    def tree(s):
        nm={i:f['name'] for i,f in s.f.items()}
        return sorted(('/'.join(nm.get(p,p) for p in f['parents'])+'/'+f['name']+(' [CESTINO]' if f['trashed'] else '')) for f in s.f.values())
