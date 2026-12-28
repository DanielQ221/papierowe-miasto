# kwestie z budowy: gen_bud63.py lista.json przedrostek część ile ; robi pliki po ok. 24 kwestie
import sys; a=sys.argv[1:]; sys.argv=['x','0','1']
from gen import *
import hashlib
lista,pre,cz,ile=a[0],a[1],int(a[2]),int(a[3]); O=json.load(open(lista)); V=glosy(); W=[35,41,42,47,48,55,62,66]
def pr(p,b,ton,forma,tempo,zakres,**x): return dict(p=p,w='o',b=b,ton=ton,forma=forma,tempo=tempo,zakres=zakres,**x)
SP={'Km':pr('m','d',.86,.9,1.04,1.35,chryp=.08,jasne=.12),'Kk':pr('k','g',.9,.96,1.04,1.3,chryp=.04,jasne=.1),
 'b1':pr('k','g',.82,.92,.9,1.25,drz=.02,chryp=.1),'b2':pr('k','g',.9,.95,.95,1.3,drz=.024,chryp=.14),'d1':pr('m','m',.98,.95,.88,1.3,drz=.022,chryp=.12),'kob':pr('k','g',1.03,1.02,1.04,1.2),'chl':pr('m','d',1.06,1.0,1.04,1.25),'dz':pr('m','g',1.33,1.17,1.1,1.35,jasne=.15)}
def pisk(s): t=np.arange(int(SR*s))/SR; y=.16*np.sin(2*np.pi*1000*t); f=80; y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); return y
G={}
for q in O: G.setdefault((q['r'],q['kto']),[]).append(q['t'])
PL=[]
for k in sorted(G):
    for i in range(0,len(G[k]),24): PL.append((k,G[k][i:i+24]))
for n,((r,kto),L) in enumerate(PL):
    f=OUT+f'{pre}{n}.json'
    if n%ile!=cz or os.path.exists(f): continue
    o=[]
    for t in L:
        v=SP.get(kto) or V[W[int(hashlib.md5(t.encode()).hexdigest(),16)%8]]; kr=1 if '!' in t and kto[0]=='K' else 0
        cz2=re.split(r'(?<=kur)…,?|(?<=wypier)…',t); y=[]
        for i,c in enumerate(cz2):
            if i: y.append(pisk(.5))
            c=c.strip()
            if c: y.append(mow(c,v,kr))
        o.append((t,np.concatenate(y)))
    os.makedirs(OUT+'t',exist_ok=True); w=zapisz(f't/{pre}{n}.mp3',o); json.dump({'r':r,'g':{'Km':'m','Kk':'k','b1':'k','b2':'k','kob':'k','d1':'m','chl':'m','dz':'d'}.get(kto,'m'),'L':w},open(f,'w'),ensure_ascii=False); print(n,len(PL),kto,r,flush=True)
