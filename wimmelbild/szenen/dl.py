import json,os,sys,urllib.request as u,concurrent.futures as c
def get(url):
    r=u.Request(url,headers={'User-Agent':'scene-builder'});
    return u.urlopen(r,timeout=60).read()
def model(i,res='1k'):
    try:
        f=json.loads(get('https://api.polyhaven.com/files/'+i))['gltf'][res]['gltf']; d='m/'+i; os.makedirs(d,exist_ok=True)
        jobs=[(f['url'],d+'/a.gltf')]+[(v['url'],d+'/'+k) for k,v in f['include'].items()]
        for a,p in jobs:
            os.makedirs(os.path.dirname(p),exist_ok=True)
            if not os.path.exists(p): open(p,'wb').write(get(a))
        return i,'ok'
    except Exception as e: return i,str(e)
def tex(i,res='2k'):
    try:
        f=json.loads(get('https://api.polyhaven.com/files/'+i)); d='t/'+i; os.makedirs(d,exist_ok=True)
        for k,n in (('Diffuse','d'),('nor_gl','n'),('Rough','r')):
            if k in f: open(f'{d}/{n}.jpg','wb').write(get(f[k][res]['jpg']['url']))
        return i,'ok'
    except Exception as e: return i,str(e)
if __name__=='__main__':
    fn=model if sys.argv[1]=='m' else tex
    with c.ThreadPoolExecutor(12) as ex:
        for r in ex.map(fn,sys.argv[2:]):
            if r[1]!='ok': print(r)
