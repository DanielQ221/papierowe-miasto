# nagrania dialogów: gen_t.py część/ile ; pliki po ok. 26 kwestii na mówiącego
import sys; a1,a2=sys.argv[1],sys.argv[2]; sys.argv=['x',a1,a2]
from gen import *
cz,ile=int(a1),int(a2); O=json.load(open(__import__('os').environ.get('ROB','/tmp')+'/glosy/dialogi.json'))
def pr(p,w,b,ton,forma,tempo,zakres,**x): return dict(p=p,w=w,b=b,ton=ton,forma=forma,tempo=tempo,zakres=zakres,**x)
P={'Hania':pr('k','d','g',1.42,1.2,1.08,1.3,jasne=.2),'Zosia':pr('k','d','g',1.3,1.16,1.0,1.2,jasne=.1),'Kuba':pr('m','d','g',1.24,1.13,1.15,1.35,jasne=.15),'Olek':pr('m','d','g',1.18,1.1,1.05,1.15),'Lena':pr('k','o','g',1.12,1.06,1.1,1.3,jasne=.15),
 'Pani Basia':pr('k','s','g',.82,.92,.9,1.25,drz=.02,chryp=.1),'Pan Tadek':pr('m','s','m',.98,.95,.88,1.3,drz=.022,chryp=.12),'Majster Zbyszek':pr('m','o','d',.86,.9,1.02,1.25,chryp=.08,jasne=.1),'Pani doktor Ewa':pr('k','o','g',.96,.99,.98,1.1),'Strażak Marek':pr('m','o','m',1.02,.96,1.05,1.2,jasne=.2),
 'Policjantka Anna':pr('k','o','g',.9,.97,1.08,1.1,jasne=.2),'policjant':pr('m','o','d',1.0,.95,1.1,1.15,jasne=.3),'k':pr('k','o','g',1.03,1.02,1.04,1.2),'m':pr('m','o','d',1.06,1.0,1.04,1.25),'d':pr('m','d','g',1.33,1.17,1.1,1.35,jasne=.15)}
G={}
for q in O: G.setdefault(q['g'],[]).append(q['t'])
PL=[]
for k in P:
    L=G.get(k,[])
    for i in range(0,len(L),26): PL.append((k,L[i:i+26]))
for n,(k,L) in reversed(list(enumerate(PL))):
    f=OUT+f't{n}.json'
    if n%ile!=cz or os.path.exists(f): continue
    o=zapisz(f't/{n}.mp3',[(t,mow(t,P[k],0)) for t in L]); json.dump({'g':k,'L':o},open(f,'w'),ensure_ascii=False); print(n,len(PL),k,flush=True)
