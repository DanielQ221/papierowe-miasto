# Dźwięki etapu 3: syreny, deszcz, grzmot, krótkofalówka. W całości policzone: python3 narzedzia/dzwieki3.py <folder godot>
import sys,wave,numpy as np
from scipy.signal import butter,lfilter
G=sys.argv[1]; SR=32000; R=np.random.default_rng(11)
def fil(x,f,t='low',o=2): b,a=butter(o,np.clip(np.array(f)/(SR/2),1e-4,.99),t); return lfilter(b,a,x)
def T(d): return np.arange(int(d*SR))/SR
def zap(n,x,g=.85): x=np.asarray(x); x=x/max(1e-6,np.abs(x).max())*g; w=wave.open(f'{G}/dzwieki/{n}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
def fala(f):   # głośnik syreny: przesterowany ton z dwiema harmonicznymi, faza domknięta na pętli
    c=np.cumsum(f)/SR; c*=np.round(c[-1])/c[-1]; p=2*np.pi*c; x=np.tanh(2.2*(np.sin(p)+.35*np.sin(2*p)+.18*np.sin(3*p))); return fil(np.concatenate([x,x]),[420,3600],'band')[len(x):]
t=T(4.0); u=(t/4)%1; zap('syrena',fala(np.where(u<.42,620+760*np.sin(np.pi*.5*u/.42),620+760*np.cos(np.pi*.5*(u-.42)/.58))))
t=T(2.4); zap('syrena_k',fala(np.where(((t/.3)%1)<.5,980+520*((t/.3)%1)*2,1500-520*(((t/.3)%1)-.5)*2)*np.where(t<1.2,1,.86)))
# deszcz: szum kropel, pętla bez szwu
d=8.0; n=int(d*SR); x=fil(R.normal(0,1,2*n),[900,9000],'band')*.5+fil(R.normal(0,1,2*n),[180,700],'band')*.35
for i in R.integers(0,n,2600): L=int(R.uniform(.004,.016)*SR); f=R.uniform(1800,6200); q=np.arange(L)/SR; k=np.sin(2*np.pi*f*q)*np.exp(-q/.003)*R.uniform(.2,1.4); x[i:i+L]+=k; x[i+n:i+n+L]+=k[:max(0,min(L,2*n-i-n))] if i+n+L<=2*n else 0
m=int(.5*SR); y=x[:n].copy(); w=np.linspace(0,1,m); y[:m]=x[:m]*w+x[n:n+m]*(1-w); zap('deszcz',y,.6)
t=T(5.5); x=fil(R.normal(0,1,len(t)),[28,150],'band'); e=np.zeros(len(t))
for a,g,z in((.02,1,.5),(.5,.6,.7),(1.2,.75,1.0),(2.2,.4,1.3)): e+=np.where(t>a,g*np.exp(-(t-a)/z)*np.minimum(1,(t-a)/.05),0)
zap('grzmot',x*e*np.minimum(1,(5.5-t)/.6))
t=T(.5); zap('krotkofalowka',(fil(R.normal(0,1,len(t)),[700,3000],'band')*np.where((t<.09)|(t>.36),1,.25)+.8*np.sin(2*np.pi*1150*t)*((t>.1)&(t<.17))+.8*np.sin(2*np.pi*900*t)*((t>.2)&(t<.27)))*np.minimum(1,(.5-t)/.03),.6)
t=T(.35); zap('aparat',fil(R.normal(0,1,len(t)),[2500,9000],'band')*(np.exp(-t/.008)+.8*np.where(t>.09,np.exp(-(t-.09)/.012),0)),.6)
t=T(.42); zap('klakson1',np.tanh(1.5*(np.sin(2*np.pi*415*t)+np.sin(2*np.pi*523*t)+.4*np.sin(2*np.pi*830*t)))*np.minimum(1,t/.012)*np.minimum(1,(.42-t)/.03),.7)
