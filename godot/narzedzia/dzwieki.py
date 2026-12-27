# Własne dźwięki gry, liczone od zera: python3 dzwieki.py <folder>
import sys,numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
O=sys.argv[1]; SR=32000; R=np.random.default_rng(5)
def f(x,lo=None,hi=None,o=2):
    if lo and hi: s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif lo: s=butter(o,lo,'high',fs=SR,output='sos')
    else: s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x)
sz=lambda t:R.standard_normal(int(t*SR)); T=lambda t:np.arange(int(t*SR))/SR
def petla(x,z=.4):   # płynna pętla: koniec wtapia się w początek
    n=int(z*SR); a=x[:-n].copy(); w=np.sqrt(np.linspace(0,1,n)); a[:n]=a[:n]*w+x[-n:]*w[::-1]; return a
def zap(n,x,g=.9): x=x/np.max(np.abs(x))*g; wavfile.write(f'{O}/{n}.wav',SR,(x*32767).astype(np.int16)); print(n,round(len(x)/SR,2),end='; ')
def ob(t,a,d): return np.minimum(t/a,1)*np.exp(-np.maximum(t-a,0)/d)
# silnik: impulsy zapłonów z nierównościami, dwa charaktery
for n,cy,hz,twr in(('silnik',4,26.6667,.35),('silnik_v8',8,20.,.6)):
    dl=2.; t=T(dl); zp=hz*cy/2; x=np.zeros(len(t)); ile=int(round(dl*zp)); am=np.tile(1+R.uniform(-.16,.16,cy),ile)[:ile]
    for i in range(ile):
        k=int(i/zp*SR); u=np.arange(min(1500,len(t)))/SR; p=np.exp(-u*170)*np.sin(2*np.pi*(74+18*twr)*u+.5)+.45*np.exp(-u*330)*np.sin(2*np.pi*212*u); x[(k+np.arange(len(u)))%len(t)]+=p*am[i]
    s=np.tile(f(np.tile(sz(dl),2),180,1500)[len(t):],1); m=.5+.5*np.sin(2*np.pi*zp*t); x=np.tanh(x*1.5)+s*m*.05; X=np.fft.rfft(x); X[int(5200*dl):]=0; zap(n,np.fft.irfft(X,len(t)),.8)
t=T(9); a=f(sz(9),60,700); b=f(sz(9),500,3800); w=.5+.5*np.sin(2*np.pi*t/4.3); w2=.5+.5*np.sin(2*np.pi*t/6.1+1.4); zap('morze',petla(a*(.35+.65*w)+b*.42*w**2.2+b*.2*w2**3,1.),.75)
t=T(10); x=f(sz(10),50,420)*.8+f(sz(10),420,1400)*.16*(1+.5*np.sin(2*np.pi*t/3.3)); zap('miasto',petla(x,1.2),.6)
t=T(8); x=np.zeros(len(t))
for k in range(26):
    s=int(R.uniform(0,7.4)*SR); fr=R.uniform(3600,5200); u=T(R.uniform(.05,.12)); q=np.sin(2*np.pi*(fr*u+R.uniform(-3000,3000)*u*u*4))*np.sin(np.pi*u/u[-1])**2*R.uniform(.2,1); x[s:s+len(u)]+=q
zap('ptaki',petla(x+f(sz(8),200,900)*.01,.4),.5)
t=T(8); x=np.zeros(len(t)); cw=(np.sin(2*np.pi*14*t)>.1)*np.sin(2*np.pi*4300*t)*(.5+.5*np.sin(2*np.pi*t*.75))**2; zap('swierszcze',petla(f(cw,3000,6500)+.3*f((np.sin(2*np.pi*17*t+1)>.2)*np.sin(2*np.pi*4900*t)*(.5+.5*np.sin(2*np.pi*t*.5+2))**2,3000,7000),.5),.45)
def mewa(g):   # skrzek mewy
    x=np.zeros(int(1.7*SR))
    for i in range(g):
        u=T(.24); fr=1250+R.uniform(-90,90)+520*np.sin(np.pi*np.minimum(u/.2,1))-900*u; ph=2*np.pi*np.cumsum(fr)/SR; q=sum(np.sin(ph*h+R.uniform(0,.4))/h**.8 for h in(1,2,3,4))*np.sin(np.pi*u/u[-1])**.7*(1+.25*np.sin(2*np.pi*46*u)); s=int(i*.33*SR); x[s:s+len(u)]+=q*(1-.12*i)
    return x
zap('mewa1',mewa(4),.6); zap('mewa2',mewa(2),.6)
for i in range(3):
    t=T(.16); k=ob(t,.001,.016)*f(sz(.16),300,2600)+.6*ob(t,.001,.03)*np.sin(2*np.pi*(88+9*i)*t)+.35*np.roll(ob(t,.002,.02)*f(sz(.16),500,3000),int(.045*SR)); zap(f'krok_b{i}',k,.5)
    t=T(.22); zap(f'krok_p{i}',np.sin(np.pi*np.minimum(t/.17,1))**1.5*f(sz(.22),500,3400)*(1+.6*R.standard_normal(len(t))),.32)
    t=T(.2); zap(f'krok_d{i}',ob(t,.001,.035)*np.sin(2*np.pi*(132+16*i)*t)+.5*ob(t,.001,.05)*np.sin(2*np.pi*(281+20*i)*t)+.3*ob(t,.001,.01)*f(sz(.2),400,3000),.5)
t=T(1.2); x=np.zeros(len(t))
for fr,v in((415,1),(523,.9)):
    for h in range(1,9): x+=v*np.sin(2*np.pi*fr*h*t)/h**.75*(1.5 if h in(3,4,5) else 1)
zap('klakson',petla(np.tanh(x*.6),.1),.55)
t=T(1.1); x=ob(t,.001,.09)*f(sz(1.1),60,900)*1.6+ob(t,.002,.2)*f(sz(1.1),900,6000)*.7
for k in range(14): s=int(R.uniform(.03,.6)*SR); u=T(.3); q=np.exp(-u*R.uniform(16,40))*np.sin(2*np.pi*R.uniform(700,3900)*u)*R.uniform(.05,.24); e=min(len(x),s+len(u)); x[s:e]+=q[:e-s]
zap('stuk',x,.9); t=T(.35); zap('stuk_maly',ob(t,.001,.05)*(np.sin(2*np.pi*96*t)+.7*f(sz(.35),200,1800)),.7)
t=T(.42); zap('drzwi',ob(t,.001,.05)*np.sin(2*np.pi*82*t)*1.3+ob(t,.001,.03)*f(sz(.42),300,2600)*.8+np.roll(ob(t,.001,.02)*f(sz(.42),1400,5000)*.5,int(.07*SR)),.75)
t=T(2.4); x=f(sz(2.4),900,2600)*.4+sum(np.sin(2*np.pi*fr*t+3*np.cumsum(f(sz(2.4),None,30))/SR*60) for fr in(930,1240,1610))*.35; zap('pisk',petla(x,.3),.5)
t=T(1.); zap('plusk',ob(t,.01,.2)*f(sz(1.),200,2600)+.5*ob(t,.03,.3)*f(sz(1.),1500,6000),.75)
t=T(3); zap('wiatr',petla(f(sz(3),200,1400)*(1+.3*np.sin(2*np.pi*t*.7)),.6),.5)
t=T(1.6); x=np.zeros(len(t))
for i,fr in enumerate((523.25,659.25,783.99,1046.5)): s=int(i*.11*SR); u=t[:len(t)-s]; x[s:]+=np.exp(-u*4)*(np.sin(2*np.pi*fr*u)+.35*np.sin(2*np.pi*fr*2*u)+.12*np.sin(2*np.pi*fr*3.01*u))
zap('odkrycie',x,.6); t=T(.07); zap('klik',ob(t,.001,.012)*np.sin(2*np.pi*1250*t),.4)
t=T(.5); zap('rozrusznik',np.sin(2*np.pi*11*t)**2*f(sz(.5),200,1700)*(t<.45)+.3*np.sin(2*np.pi*190*t)*np.sin(2*np.pi*11*t)**2,.5)
t=T(1.5); zap('spadochron',ob(t,.02,.3)*f(sz(1.5),80,900),.6); print()
