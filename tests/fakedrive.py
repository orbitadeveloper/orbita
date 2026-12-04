import json,re,time,itertools
from urllib.parse import urlparse,parse_qs
class Drive:
    def __init__(s):s.f={};s.n=itertools.count(1);s.t=0
    def mod(s):s.t+=1;return '2026-12-04T00:00:%06dZ'%s.t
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
    def meta(s,f):return {k:v for k,v in f.items() if k!='content' and v is not None}
    def handle(s,route,req):
        u=urlparse(req.url);qs={k:v[0] for k,v in parse_qs(u.query).items()};path=u.path;m=req.method
        def ok(o):route.fulfill(status=200,content_type='application/json',body=json.dumps(o))
        if 'userinfo' in path:return ok({'email':'test@x.it','given_name':'Test'})
        if path.startswith('/upload/drive/v3/files'):
            body=req.post_data;b=re.search(r'boundary=(\S+)',req.headers['content-type']).group(1)
            parts=[p for p in body.split('--'+b) if p.strip() and p.strip()!='--']
            meta=json.loads(parts[0].split('\r\n\r\n',1)[1]);content=json.loads(parts[1].split('\r\n\r\n',1)[1])
            fid=path.rsplit('/',1)[-1] if path!='/upload/drive/v3/files' else None
            if fid:
                f=s.f[fid];f['content']=content;f['name']=meta.get('name',f['name']);f['modifiedTime']=s.mod()
                if meta.get('appProperties'):f['appProperties']=meta['appProperties']
            else:f=s.add(meta['name'],meta.get('parents',['root']),content=content,app=meta.get('appProperties'))
            return ok({'id':f['id'],'modifiedTime':f['modifiedTime']})
        if path=='/drive/v3/files' and m=='GET':
            q=qs.get('q','');L=[s.meta(f) for f in s.f.values() if s.match(q,f)]
            if qs.get('orderBy','').startswith('name desc'):L.sort(key=lambda x:x['name'],reverse=True)
            if qs.get('orderBy','').startswith('modifiedTime desc'):L.sort(key=lambda x:x['modifiedTime'],reverse=True)
            return ok({'files':L[:int(qs.get('pageSize','100'))]})
        if path=='/drive/v3/files' and m=='POST':
            meta=json.loads(req.post_data);f=s.add(meta['name'],meta.get('parents',['root']),mime=meta['mimeType']);return ok({'id':f['id']})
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
