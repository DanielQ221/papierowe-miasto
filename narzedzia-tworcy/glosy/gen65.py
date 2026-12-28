# kwestie z wersji 6.5 (kwestie.js, akcja/kwestie18.js): gen65.py lista.json przedrostek część ile ; robi pliki po ok. 22 kwestie
import sys; a=sys.argv[1:]; sys.argv=['x','0','1']
from gen import *
import hashlib
lista,pre,cz,ile=a[0],a[1],int(a[2]),int(a[3]); O=json.load(open(lista)); V=glosy(); W={'m':[35,41,47,55,62],'k':[42,48,58,66,70]}
def pr(p,b,ton,forma,tempo,zakres,**x): return dict(p=p,w='o',b=b,ton=ton,forma=forma,tempo=tempo,zakres=zakres,**x)
SP=dict(mech=pr('m','d',.88,.92,1.05,1.3,chryp=.07),taxi=pr('k','g',1.0,1.0,1.08,1.25),takso=pr('m','m',.95,.97,1.02,1.3),pom=pr('m','m',1.04,1.0,1.04,1.2),d112=pr('k','g',.95,.98,1.06,1.15),piz=pr('k','g',1.08,1.04,1.08,1.3),kur=pr('m','d',1.1,1.03,1.1,1.3),
 kasia=pr('k','g',1.06,1.03,1.04,1.35,jasne=.1),chl=pr('m','d',1.06,1.0,1.04,1.25),chl2=pr('m','d',1.0,.98,1.06,1.35),kapitan=pr('m','d',.8,.86,.95,1.4,chryp=.16),b1=pr('k','g',.82,.92,.9,1.25,drz=.02,chryp=.1),sebek=pr('m','m',1.1,1.03,1.12,1.35),mecenas=pr('m','m',.9,.94,.98,1.15),gruby=pr('m','d',.78,.86,.95,1.25,chryp=.14),
 dz=pr('m','g',1.33,1.17,1.1,1.35,jasne=.15))
G={}
for q in O: G.setdefault((q['gdzie'],q['im'],q['gl']),[]).append(q['t'])
PL=[]
for k in sorted(G):
    for i in range(0,len(G[k]),22): PL.append((k,G[k][i:i+22]))
for n,((gdzie,im,gl),L) in enumerate(PL):
    f=OUT+f'{pre}{n}.json'
    if n%ile!=cz or os.path.exists(f): continue
    o=[]
    for t in L:
        h=int(hashlib.md5(t.encode()).hexdigest(),16); v=SP.get(gl) or [V[i] for i in W[gl]][h%5]; o.append((t,mow(t,v,1 if '!' in t else 0)))
    os.makedirs(OUT+'t',exist_ok=True); w=zapisz(f't/{pre}{n}.mp3',o); json.dump({'gdzie':gdzie,'im':im,'L':w},open(f,'w'),ensure_ascii=False); print(n,len(PL),gl,im,flush=True)
