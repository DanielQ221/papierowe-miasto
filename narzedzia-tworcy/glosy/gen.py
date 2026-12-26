# gen.py część/ile : głosy postaci (100), dodatkowe kwestie trybu dorosłych i nagrania dialogów
import sys, json, os, random, re, numpy as np, soundfile as sf, lameenc, pyworld as pw
from scipy.signal import lfilter, butter
sys.path.insert(0,'.')
from proba import tts, D
from kwestie import K, A
OUT=__import__('os').environ.get('ROB','/tmp')+'/glosy/out/'; os.makedirs(OUT+'g',exist_ok=True); os.makedirs(OUT+'a',exist_ok=True); os.makedirs(OUT+'t',exist_ok=True)
cz,ile=int(sys.argv[1]),int(sys.argv[2]); co=sys.argv[3] if len(sys.argv)>3 else 'wszystko'
B={'g':('vits-piper-pl_PL-gosia-medium','pl_PL-gosia-medium.onnx',202),'d':('vits-piper-pl_PL-darkman-medium','pl_PL-darkman-medium.onnx',112),'m':('vits-piper-pl_PL-mc_speech-medium','pl_PL-mc_speech-medium.onnx',115),'l':('mls','pl-mls_6892-low.onnx',0)}
_T={}
def model(b,sp,ex):
    if b not in _T: _T[b]=tts(B[b][0],B[b][1])
    return _T[b]
SR=22050
def mow(txt,v,krzyk=0,ziarno=0):
    T=model(v['b'],0,0); a=T.generate(txt,sid=0,speed=v['tempo']*(1.1 if krzyk else 1)); x=np.array(a.samples,dtype=np.float64); sr=a.sample_rate
    if len(x)<800: return np.zeros(100)
    x/=max(1e-3,abs(x).max()); f0,t=pw.harvest(x,sr,f0_floor=60,f0_ceil=520); f0=pw.stonemask(x,f0,t,sr); sp=pw.cheaptrick(x,f0,t,sr); ap=pw.d4c(x,f0,t,sr)
    on=f0>0
    if on.any():
        m=np.exp(np.log(f0[on]).mean()); z=v['zakres']*(1.3 if krzyk else 1); g=np.where(on,np.exp(np.log(np.where(on,f0,1)/m)*z)*m*v['ton']*(1.14 if krzyk else 1),0)
        if v.get('drz'): g*=1+v['drz']*np.sin(np.arange(len(g))*.005*2*np.pi*5.6)
        f0=np.where(on,np.clip(g,55,640),0)
    k=v['forma']; n=sp.shape[1]; idx=np.clip(np.arange(n)/k,0,n-1); lo=idx.astype(int); fr=idx-lo; hi=np.minimum(lo+1,n-1); L=np.log(sp+1e-12); sp=np.exp(L[:,lo]*(1-fr)+L[:,hi]*fr); ap=np.clip(ap[:,lo]*(1-fr)+ap[:,hi]*fr,0,1)
    if v.get('chryp'): ap=np.clip(ap+v['chryp']*(1-ap),0,1)
    tilt=v.get('jasne',0)+(.35 if krzyk else 0); q=np.linspace(0,1,n); sp=sp*np.exp(tilt*2*np.clip(q*4-.25,-.25,.9))[None,:]
    y=pw.synthesize(f0,sp.copy(order='C'),ap.copy(order='C'),sr)
    if sr!=SR: y=np.interp(np.arange(int(len(y)*SR/sr))*sr/SR,np.arange(len(y)),y)
    e=np.abs(y)>.012*abs(y).max(); i=np.argmax(e); j=len(y)-np.argmax(e[::-1]); y=y[max(0,i-220):j+900]
    r=np.sqrt((y**2).mean()+1e-9); y=y/r*(.17 if krzyk else .13); y=np.tanh(y*1.25)/1.25
    f=min(400,len(y)//4); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); return y
def zapisz(plik,L):
    # L: [(klucz, dźwięk)] -> jeden mp3 i położenia
    P=int(SR*.07); t=0; o=[]; buf=[]
    for k,y in L: o.append((k,round((t+P)/SR,3),round(len(y)/SR,3))); buf+= [np.zeros(P),y,np.zeros(P)]; t+=len(y)+2*P
    x=np.concatenate(buf); e=lameenc.Encoder(); e.set_bit_rate(32); e.set_in_sample_rate(SR); e.set_channels(1); e.set_quality(2); e.silence(); d=e.encode((np.clip(x,-1,1)*32000).astype(np.int16).tobytes())+e.flush(); open(OUT+plik,'wb').write(d); return o
# ---------- sto głosów ----------
def glosy():
    R=random.Random(77); V=[]
    def daj(p,wiek,b,ton,forma,tempo,zakres,**x): V.append(dict(p=p,w=wiek,b=b,ton=round(ton,3),forma=round(forma,3),tempo=round(tempo,3),zakres=round(zakres,2),**x))
    for i in range(34): u=i/33; daj('k','o','g',.84+.36*((i*13)%34)/33,.93+.17*((i*7)%34)/33,R.uniform(.92,1.18),R.uniform(.85,1.35),jasne=round(R.uniform(-.25,.3),2),chryp=round(max(0,R.uniform(-.1,.09)),2))
    for i in range(42): b='dm'[i%2] if i%7 else 'l'; daj('m','o',b,.8+.5*((i*17)%42)/41,.88+.2*((i*11)%42)/41,R.uniform(.9,1.17),R.uniform(.85,1.4),jasne=round(R.uniform(-.25,.35),2),chryp=round(max(0,R.uniform(-.1,.12)),2))
    for i in range(14): d=i%2; daj('k' if d else 'm','d','g',1.24+.3*(i/13),1.13+.13*((i*5)%14)/13,R.uniform(1.0,1.2),R.uniform(1.1,1.5),jasne=round(R.uniform(0,.3),2))
    for i in range(10): k=i%2; daj('k' if k else 'm','s','g' if k else 'dm'[i//2%2],(.76+.1*(i/9)) if k else (.86+.3*(i/9)),(.9+.06*(i/9)) if k else .93+.08*(i/9),R.uniform(.82,.93),R.uniform(1.0,1.4),drz=.018+.01*(i%3),chryp=.12)
    rol={}
    for r,L in dict(policja=[34,37,40,46,51,58,2,9,17,25],medyk=[36,44,53,5,13,22],lekarz=[39,49,60,7,19,28],budowa=[35,41,42,47,48,55,62,66],sklep=[43,56,3,11,21,30],strazak=[38,45,52,64,15]).items():
        for i in L: rol[i]=r
    for i,v in enumerate(V): v['r']=rol.get(i,'')
    return V
KRZYK={'uwaga','ala','strach','kradziez','ogien','policja','strzaly','gang','napad','gliny','ranny','strazak'}
def wybierz(kat,ile,v,R,Z):
    L=[]
    for q in Z[kat][2]:
        t,_,p=q.partition('|'); m=re.match(r'^([dso]):(.*)$',t); w=None
        if m: w,t=m.groups()
        if p and p!=v['p']: continue
        if w=='d' and v['w']!='d' or w=='s' and v['w']!='s' or w=='o' and v['w']=='d': continue
        L.append((2 if w in('d','s') else 1,t))
    R.shuffle(L); L.sort(key=lambda a:-a[0]*R.random()); return [t for _,t in L[:ile]]
OG=dict(czesc=2,gadka=2,odp=2,narazie=1,dziekuje=1,przepraszam=1,uwaga=2,ala=2,wstaje=1,strach=2,swiadek=1,zlosc=2,klakson=1,kradziez=1,podziw=1,zwierz=1,pogoda=1,noc=1,ogien=1)
ROL=dict(policja=dict(policja=4,polradio=3,mandat=2),medyk=dict(medyk=5),lekarz=dict(lekarz=5,medyk=1),budowa=dict(budowa=5),sklep=dict(sklep=5),strazak=dict(strazak=5))
if __name__=='__main__':
    V=glosy(); spis={}
    if co in('wszystko','g'):
        for i,v in enumerate(V):
            if i%ile!=cz or os.path.exists(OUT+f's{i}.json'): continue
            R=random.Random(1000+i); L=[]
            for k,n in OG.items():
                kto=K[k][0]
                if kto=='o' and v['w']=='d': continue
                for t in wybierz(k,n,v,R,K): L.append(((k,t),mow(t,v,k in KRZYK)))
            if v['w']=='d':
                for t in wybierz('dzieci',3,v,R,K): L.append((('dzieci',t),mow(t,v)))
            for k,n in ROL.get(v['r'],{}).items():
                for t in wybierz(k,n,v,R,K): L.append(((k,t),mow(t,v,k in KRZYK)))
            if i%4==0 and v['w']!='d': t=K['zart'][2][i//4%4]; L.append((('zart',t),mow(t,v)))
            o=zapisz(f'g/{i}.mp3',L); s={'p':v['p'],'w':v['w'],'r':v['r'],'k':{}}
            for (k,t),a,d in o: s['k'].setdefault(k,[]).append([a,d,t])
            spis[i]=s
            # tryb dla dorosłych: osobny plik
            if v['w']=='o' and (v['r']=='policja' or i%3==0 or i in(47,48,21)):
                q=[('strzaly',2),('ranny',1),('przekl',2)]+([('gliny',5)] if v['r']=='policja' else [('gang',4),('napad',3)] if v['r']!='sklep' and i not in(47,21) else [('zbrojownia',6)]); L=[((k,t),mow(t,v,k in KRZYK)) for k,n in q for t in wybierz(k,n,v,R,A)]; o=zapisz(f'a/{i}.mp3',L); s['a']={}
                for (k,t),a,d in o: s['a'].setdefault(k,[]).append([a,d,t])
            json.dump(s,open(OUT+f's{i}.json','w'),ensure_ascii=False); print(i,flush=True)
        json.dump(spis,open(OUT+f'spis{cz}.json','w'),ensure_ascii=False)
