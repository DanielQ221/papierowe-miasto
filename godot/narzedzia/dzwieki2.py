# Własna muzyka radiowa i dźwięki zwierząt oraz sklepów, w całości policzone: python3 narzedzia/dzwieki2.py <folder godot> [muzyka|efekty]
import sys,os,wave,subprocess,tempfile,numpy as np
from scipy.signal import butter,lfilter,fftconvolve
G,CO=sys.argv[1],sys.argv[2:] or ['muzyka','efekty']; SR=32000; R=np.random.default_rng(7)
def hz(n): return 440*2**((n-69)/12)
def fil(x,f,t='low',o=2): b,a=butter(o,np.clip(np.array(f)/(SR/2),1e-4,.99),t); return lfilter(b,a,x)
def T(d): return np.arange(int(d*SR))/SR
def zap(n,x,kat='dzwieki'):
    x=np.asarray(x); x=x/max(1e-6,np.abs(x).max())*.85; w=wave.open(f'{G}/{kat}/{n}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
def ob(t,a,d): return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)/d)
# ── instrumenty ──
def struna(n,d,ja=.5,tl=.995):   # szarpana struna
    N=int(SR/hz(n)); b=fil(R.uniform(-1,1,N*4),4000*ja+600)[-N:]; L=int(d*SR); y=np.zeros(L); y[:N]=b[:L]
    for i in range(N,L,N):
        s=y[i-N:i]; p=np.roll(s,1); k=min(N,L-i); y[i:i+k]=(tl*(.5*s+.5*p))[:k]
    return y*np.minimum(1,(L-np.arange(L))/800)
def marimba(n,d): t=T(d); f=hz(n); return (np.sin(2*np.pi*f*t)*np.exp(-t/.28)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t/.06)+.1*np.sin(2*np.pi*f*9.5*t)*np.exp(-t/.02))*np.minimum(1,t/.002)
def rhodes(n,d): t=T(d); f=hz(n); return np.sin(2*np.pi*f*t+1.1*np.exp(-t/.5)*np.sin(2*np.pi*f*t)+.25*np.exp(-t/.05)*np.sin(2*np.pi*f*14*t))*np.exp(-t/1.6)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.05)*(1+.12*np.sin(2*np.pi*4.5*t))
def pila(n,d,c,at=.01,re=.05): t=T(d); f=hz(n); x=sum((2*((f*k*t+p)%1)-1) for k,p in((1,0),(1.004,.3),(.996,.7))); return fil(x/3,c)*np.minimum(1,t/at)*np.minimum(1,(d-t)/re)
def bas(n,d): t=T(d); f=hz(n); return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t)))*np.minimum(1,t/.006)*np.exp(-t/.5)*np.minimum(1,(d-t)/.02)
def stopa(): t=T(.32); return np.sin(2*np.pi*(48*t+30*(1-np.exp(-t/.03))/1))*np.exp(-t/.11)
def werbel(m=1): t=T(.22); return (fil(R.normal(0,1,len(t)),[900,7000],'band')*.6*np.exp(-t/.07)+.5*np.sin(2*np.pi*185*t)*np.exp(-t/.05))*m
def talerz(d=.05): t=T(d*4); return fil(R.normal(0,1,len(t)),7000,'high')*np.exp(-t/d)*.35
def poglos(x,d=1.3,m=.2): t=T(d); h=fil(R.normal(0,1,len(t)),4500)*np.exp(-t/(d*.28)); h/=np.sqrt((h**2).sum()); return x*(1-m)+fftconvolve(x,h)[:len(x)]*m
class Sc:
    def __init__(s,bpm,takty): s.b=60/bpm; s.n=int(takty*4*s.b*SR); s.L=np.zeros(s.n); s.P=np.zeros(s.n)
    def __call__(s,b,x,g=1.0,pan=0.0):   # nuta zawija się na początek, więc pętla nie ma szwu
        i=int(b*s.b*SR)%s.n; x=x*g; 
        while len(x):
            k=min(len(x),s.n-i); s.L[i:i+k]+=x[:k]*(1-max(0,pan)); s.P[i:i+k]+=x[:k]*(1+min(0,pan)); x=x[k:]; i=0
    def zapis(s,n,m=.18):
        os.makedirs(G+'/radio',exist_ok=True); y=[]
        for c in(s.L,s.P): z=poglos(np.concatenate([c,c]),1.4,m)[s.n:]; y.append(np.tanh(z*.9))
        y=np.stack(y,1); y/=np.abs(y).max()/.86; f=tempfile.mktemp('.wav'); w=wave.open(f,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype('<i2').tobytes()); w.close(); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-c:a','libvorbis','-q:a','3',f'{G}/radio/{n}.ogg'],check=True); os.remove(f); print(n,round(s.n/SR,1),'s')
def mel(s,inst,nuty,start,g,pan=0,tr=0):   # nuty: [(wysokość albo None, długość w ćwierćnutach)]
    b=start
    for n,d in nuty:
        if n is not None: s(b,inst(n+tr,d*s.b*1.4+.12),g,pan)
        b+=d
if 'muzyka' in CO:
    # Palma FM: wakacyjne ukulele i marimba
    s=Sc(108,24); C={'C':[60,64,67,72],'G':[59,62,67,71],'Am':[57,60,64,69],'F':[57,60,65,69],'Em':[59,64,67,71],'Dm':[57,62,65,69]}; B={'C':36,'G':43,'Am':45,'F':41,'Em':40,'Dm':38}
    A=['C','G','Am','F']*2; Bc=['F','G','Em','Am','Dm','G','C','G']; pr=A+Bc+A
    for t,c in enumerate(pr):
        for o,u in((0,1),(1,.75),(1.5,.6),(2.5,.9),(3,.7),(3.5,.55)):
            for k,n in enumerate(C[c] if o in(0,2.5,1) else C[c][::-1]): s(t*4+o+k*.022,struna(n+12,.55,.8,.985),.17*u,.25)
        for o in(0,1.5,2,3): s(t*4+o,bas(B[c]+(7 if o==3 else 0),.42),.42)
        for o in range(8): s(t*4+o*.5,talerz(.02+.015*(o%2)),.5 if o%2 else .3,-.3)
        if t>=4:
            for o in(0,2): s(t*4+o,stopa(),.6)
            for o in(1,3): s(t*4+o,werbel(.35),.5)
    m1=[(76,.5),(79,.5),(81,1),(79,.5),(76,.5),(74,1),(74,.5),(76,.5),(79,1),(74,2),(72,.5),(74,.5),(76,1),(72,.5),(69,.5),(72,1),(69,.5),(72,.5),(74,1),(72,2)]
    m2=[(77,1),(81,.5),(84,.5),(83,1),(79,1),(79,1.5),(76,.5),(81,2),(77,.5),(74,.5),(77,1),(79,.5),(83,.5),(79,1),(84,2),(83,1),(79,1)]
    mel(s,marimba,m1,16,.34,-.15); mel(s,marimba,m2,32,.34,-.15); mel(s,marimba,m2,48-0,.0); mel(s,marimba,m1,64,.34,-.15); mel(s,marimba,m1,80,.3,-.15,0); mel(s,marimba,m1,80,.16,.3,12); s.zapis('palma')
    # Fala 88: syntezatory na nocną jazdę
    s=Sc(100,24); P=[[57,60,64],[53,57,60],[48,55,64],[55,59,62]]; Bz=[33,29,36,31]
    for t in range(24):
        c=P[t%4]; b=Bz[t%4]
        if t%4==3 and t%8==7: c=[56,59,64]; b=28
        for n in c: s(t*4,pila(n,4*s.b,900+500*np.sin(t),.25,.3),.14,(-.35 if n==c[0] else .35))
        for o in range(8): s(t*4+o*.5,pila(b+(12 if o%4==3 else 0),.24,520,.005,.04),.5)
        if t>=4:
            for o in range(4): s(t*4+o,stopa(),.75)
            for o in(1,3): s(t*4+o,poglos(np.concatenate([werbel(.6),np.zeros(6000)]),.4,.35),.75)
            for o in range(8): s(t*4+o*.5+.25,talerz(.025),.5,.2)
        if t>=8:
            for o in range(16): n=(c+[c[0]+12])[[0,1,2,3,2,1,2,3][o%8]]; s(t*4+o*.25,pila(n+12,.16,2600,.004,.05),.12,.5*np.sin(o*.8))
    ld=[(76,1.5),(74,.5),(72,1),(69,1),(72,1.5),(74,.5),(76,2),(79,1.5),(76,.5),(74,1),(72,1),(74,4)]
    f=lambda n,d: pila(n,d,2200,.02,.12)*(1+.0*d)
    mel(s,f,ld,64,.22); mel(s,f,ld,80,.22); mel(s,f,[(n+3 if i>9 else n,d) for i,(n,d) in enumerate(ld)],80,.07,.5); s.zapis('fala',.24)
    # Radio Mewa: spokojne popołudnie
    s=Sc(80,16); P=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[55,59,62,65]]; Bz=[41,40,38,43]
    for t in range(16):
        c=P[t%4]
        for o,g in((0,1),(1.66,.6),(2.66,.75)):
            for k,n in enumerate(c): s(t*4+o+k*.015,rhodes(n+12,1.5*s.b+.4),.16*g,(k-1.5)*.2)
        for o,q in((0,0),(1.66,0),(2,7),(3.33,12)): s(t*4+o,bas(Bz[t%4]+q-0,.6),.4)
        for o in(0,1.66,2.33): s(t*4+o,stopa(),.6)
        for o in(1,3): s(t*4+o,fil(werbel(.5),3500),.7)
        for o in range(4): s(t*4+o,talerz(.02),.28,.3); s(t*4+o+.66,talerz(.015),.2,.3)
    ld=[(76,.66),(79,.34),(81,2),(None,1),(79,.66),(76,.34),(74,2),(None,1),(72,.66),(74,.34),(76,1),(72,1),(69,1),(71,2.66),(74,.34),(71,1)]
    mel(s,lambda n,d: struna(n,d+.4,.45,.997),ld,16,.4,.15); mel(s,lambda n,d: struna(n,d+.4,.45,.997),ld,48,.4,.15); mel(s,rhodes,ld,32,.14,-.2,12); s.zapis('mewa')
if 'efekty' in CO:
    def ton(t,f): return np.sin(2*np.pi*np.cumsum(np.broadcast_to(f,t.shape))/SR)
    def glos(t,f,F,sz=.05):   # pobudzenie tonem z filtrami jak w gardle
        ph=np.cumsum(np.broadcast_to(f,t.shape))/SR; x=2*(ph%1)-1+R.normal(0,sz*4,len(t)); y=0
        for c,b,g in F: y=y+g*fil(x,[max(60,c-b),c+b],'band')
        return y
    t=T(.75); a=marimba(88,.4); b=marimba(93,.6); x=np.zeros(len(t)); x[:len(a)]+=a; i=int(.09*SR); x[i:i+len(b)]+=b[:len(x)-i]; zap('moneta',x)
    t=T(1.6); x=np.zeros(len(t))
    for k,n in enumerate((72,76,79,84)): y=marimba(n,.8)+.4*rhodes(n,.8); i=int(k*.12*SR); x[i:i+len(y)]+=y[:len(x)-i]
    zap('wygrana',poglos(x,1.0,.25))
    t=T(.45); zap('pudlo',ton(t,np.linspace(230,120,len(t)))*np.exp(-t/.16)+.3*ton(t,np.linspace(233,124,len(t)))*np.exp(-t/.16))
    zap('ton',marimba(72,1.0)+.35*rhodes(72,1.0)); zap('zbierz',np.concatenate([marimba(84,.07),marimba(91,.35)]))
    t=T(.9); zap('dzwonek',(ton(t,2350)+.7*ton(t,3720)+.4*ton(t,5900))*np.exp(-t/.25)*(.6+.4*np.sign(np.sin(2*np.pi*22*t))*(t<.28)))
    def hau(f0,d=.19): t=T(d); return glos(t,f0*(1.35-.6*t/d)*(1+.0*t),[(650,250,1),(1200,350,.8),(2600,700,.35)],.35)*np.sin(np.pi*np.minimum(1,t/d))**.6
    zap('hau',np.concatenate([hau(310),np.zeros(2600),hau(330),np.zeros(3000)])); zap('hau2',np.concatenate([hau(520,.12),np.zeros(2200),hau(560,.12),np.zeros(3000)]))
    t=T(.75); u=t/.75; f=560+260*np.sin(np.pi*np.minimum(1,u*1.3))-120*u; zap('miau',glos(t,f,[(900+700*np.sin(np.pi*u).mean(),380,1),(2100,500,.7),(3300,600,.3)],.05)*np.sin(np.pi*u)**.7)
    t=T(1.7); u=t/1.7; zap('muu',glos(t,118+26*np.sin(np.pi*u)-14*u,[(260,110,1),(560,160,.6),(1100,300,.18)],.08)*np.minimum(1,t/.18)*np.minimum(1,(1.7-t)/.4))
    t=T(.95); u=t/.95; zap('bee',glos(t,330*(1+.05*np.sin(2*np.pi*11*t))-30*u,[(700,220,1),(1500,350,.7),(2700,500,.35)],.12)*(.75+.25*np.sin(2*np.pi*11*t))*np.minimum(1,t/.06)*np.minimum(1,(.95-t)/.2))
    t=T(1.1); u=t/1.1; zap('ihaha',glos(t,(900-520*u)*(1+.09*np.sin(2*np.pi*13*t)),[(900,350,1),(1900,500,.7),(3000,700,.3)],.15)*np.minimum(1,t/.05)*(1-u)**.6)
    def kwa(d=.2,f=230): t=T(d); return glos(t,f*(1-.2*t/d),[(1100,260,1),(2100,350,.8)],.2)*np.sin(np.pi*t/d)**.4
    zap('kwa',np.concatenate([kwa(),np.zeros(2500),kwa(.17),np.zeros(2200),kwa(.15,215)])); zap('ko',np.concatenate([np.concatenate([kwa(.07,430),np.zeros(3200)]) for _ in range(3)]+[kwa(.22,520)]))
    t=T(1.3); u=t/1.3; zap('gru',ton(t,330+26*np.sin(2*np.pi*2.3*t)+14*np.sin(2*np.pi*27*t))*(.6+.4*np.sin(2*np.pi*27*t))*np.sin(np.pi*u)**.5*(.35+.65*(np.sin(2*np.pi*2.3*t)>-.4)))
    zap('chrum',np.concatenate([glos(T(.22),95+R.normal(0,6,int(.22*SR)),[(350,150,1),(900,250,.5)],.9)*np.sin(np.pi*T(.22)/.22),np.zeros(2600),glos(T(.16),105,[(380,150,1),(950,250,.5)],.9)*np.sin(np.pi*T(.16)/.16)]))
    x=np.zeros(int(4*SR)); x+=fil(R.normal(0,1,len(x)),500)*.25
    for _ in range(70): i=R.integers(0,len(x)-900); x[i:i+600]+=fil(R.normal(0,1,600),2500,'high')*np.exp(-np.arange(600)/90)*R.uniform(.2,1)
    zap('ognisko',x); t=T(.6); zap('skrzydla',sum(np.roll(fil(R.normal(0,1,len(t)),[500,3500],'band')*np.exp(-T(.6)/.035)*(t<.12),int(k*.085*SR))*(1-k*.12) for k in range(6)))
    t=T(.35); zap('kup',np.concatenate([fil(R.normal(0,1,1200),3000,'high')*np.exp(-np.arange(1200)/200)*.4,marimba(81,.12),marimba(88,.4)]))
    t=T(1.0); zap('gwizdek',ton(t,2850+90*np.sin(2*np.pi*32*t))*np.minimum(1,t/.02)*np.minimum(1,(1-t)/.08))
    t=T(.12); zap('tik',ton(t,1250)*np.exp(-t/.02))
