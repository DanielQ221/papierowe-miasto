# własne tekstury gry: wszystko liczone z szumu, bez cudzych plików
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFilter
R=np.random.default_rng(7)
def szum(n,f,okt=5,a=.5,seed=0):
    r=np.random.default_rng(seed); out=np.zeros((n,n)); am=1; s=0
    fx,fy=(f if isinstance(f,tuple) else (f,f))
    for o in range(okt):
        g=r.random((fy,fx)); y=np.arange(n)/n*fy; x=np.arange(n)/n*fx
        i=np.floor(x).astype(int); j=np.floor(y).astype(int); u=x-i; v=y-j; u=u*u*(3-2*u); v=v*v*(3-2*v); v=v[:,None]
        i1=(i+1)%fx; j1=(j+1)%fy
        A=g[j][:,i]; B=g[j][:,i1]; C=g[j1][:,i]; D=g[j1][:,i1]
        out+=am*((A*(1-u)+B*u)*(1-v)+(C*(1-u)+D*u)*v); s+=am; am*=a; fx*=2; fy*=2
        if fx>n: break
    return out/s
def norm(a): return (a-a.min())/(a.max()-a.min())
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def siatka(n): y,x=np.mgrid[0:n,0:n]/n; return x,y
def woronoj(n,k,seed,jit=1.0,warp=0.03):
    # odległość do krawędzi komórek, na płytce która się powtarza
    r=np.random.default_rng(seed); x,y=siatka(n)
    x=x+(szum(n,6,4,.5,seed+1)-.5)*warp*2; y=y+(szum(n,6,4,.5,seed+2)-.5)*warp*2
    P=np.array([[(i+.5+(r.random()-.5)*jit)/k,(j+.5+(r.random()-.5)*jit)/k] for i in range(k) for j in range(k)])
    d1=np.full((n,n),9.);d2=np.full((n,n),9.); idx=np.zeros((n,n),int)
    for q,(px,py) in enumerate(P):
        dx=np.abs(x-px)%1; dx=np.minimum(dx,1-dx); dy=np.abs(y-py)%1; dy=np.minimum(dy,1-dy); d=np.hypot(dx,dy)
        m=d<d1; d2=np.where(m,d1,np.minimum(d2,d)); idx=np.where(m,q,idx); d1=np.where(m,d,d1)
    return d2-d1, idx
def rozmyj(a,s):
    k=np.exp(-np.arange(-int(3*s),int(3*s)+1)**2/(2*s*s)); k/=k.sum()
    for ax in (0,1): a=sum(np.roll(a,i-len(k)//2,ax)*w for i,w in enumerate(k))
    return a
def zapisz(n,a,al=None,q=82):
    # detal: średnia 0.5 (mnoży kolor razy 2)
    if a.ndim==2: a=np.repeat(a[:,:,None],3,2)
    im=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
    if al is not None: im.putalpha(Image.fromarray((np.clip(al,0,1)*255).astype('uint8')))
    im.save(n+'.webp',quality=q,method=6,**({'alpha_quality':90,'exact':True} if al is not None else {}))
def ciepla(a,t=(1.03,1.,.95)): return np.stack([a*t[0],a*t[1],a*t[2]],2)

def asfalt(n=1024): # 9 m: ziarno, łaty, spękania zalane smołą, plamy oleju
    zi=R.random((n,n)); zi=.65*zi+.35*np.roll(rozmyj(zi,1.1),1,0)*1.0; zi=norm(rozmyj(zi,.55))
    kam=norm(rozmyj(R.random((n,n)),1.3)); a=.50+(zi-.5)*.34+(ss(.62,.78,kam)*.10-ss(.24,.12,kam)*.10)
    a*= .86+.28*szum(n,3,5,.55,3); a*=.93+.14*szum(n,14,4,.5,4)
    e,ix=woronoj(n,3,21,1.0,.07); szer=.0016+.0022*szum(n,9,3,.5,8); pk=1-ss(szer*.5,szer*1.7,e); ok=ss(.47,.55,szum(n,3,3,.5,31)); a*=1-.62*pk*ok
    e2,_=woronoj(n,9,33,1.0,.03); ob=ss(.60,.68,szum(n,3,3,.5,12)); pk2=(1-ss(.0006,.0026,e2))*ob; a*=1-.5*pk2 # siatka drobnych pęknięć
    # smołowane szwy
    x,y=siatka(n); w=(szum(n,5,4,.5,40)-.5)*.05; sm=np.zeros((n,n))
    for (ax,p,sz) in ((0,.27,.006),(1,.63,.005)):
        t=(y if ax==0 else x)+w-p; t=np.abs((t+.5)%1-.5); sm=np.maximum(sm,1-ss(sz*.75,sz*1.15,t))
    a*=1-.40*sm*ss(.3,.42,szum(n,6,3,.5,41))
    # łaty z innego asfaltu
    for (cx,cy,lx,ly,j) in ((.72,.24,.10,.055,.80),(.18,.78,.06,.09,.86)):
        dx=np.abs((x-cx+.5)%1-.5)-lx; dy=np.abs((y-cy+.5)%1-.5)-ly; d=np.maximum(dx,dy)+(szum(n,30,2,.5,50)-.5)*.006; m=1-ss(-.001,.001,d); a=a*(1-m)+(a*.55+.5*.45*j)*m; a*=1-.35*(1-ss(.0015,.004,np.abs(d)))
    for s in range(5):
        cx,cy=R.random(2); r=.018+R.random()*.03; d=np.hypot((x-cx+.5)%1-.5,((y-cy+.5)%1-.5)*1.3)+(szum(n,14,3,.5,60+s)-.5)*.03; a*=1-.28*(1-ss(r*.5,r,d))
    a=a/a.mean()*.5; zapisz('z-asfalt',ciepla(a,(1.025,1.0,.965)),q=80)

def plac(n=1024): # chodnik: 2x2 płyty betonowe (3 m), szpary, pęknięcia, plamy
    x,y=siatka(n); a=.5+(norm(rozmyj(R.random((n,n)),.7))-.5)*.16+(szum(n,60,3,.5,5)-.5)*.10; a*=.84+.32*szum(n,3,6,.55,6)
    N=2; fx=np.minimum((x*N)%1,1-(x*N)%1)/N; fy=np.minimum((y*N)%1,1-(y*N)%1)/N; ton=np.array([[1.03,.93],[.96,1.07]])[(y*N).astype(int)%2,(x*N).astype(int)%2]; a*=ton
    kr=np.minimum(fx,fy)+(szum(n,40,3,.5,7)-.5)*.0022; a*=1-.66*(1-ss(.0022,.0048,kr)); a*=1+.10*(ss(.004,.007,kr)-ss(.008,.016,kr)); a*=.88+.12*ss(0,.045,kr)
    e,_=woronoj(n,2,77,1.,.09); szer=.0012+.0012*szum(n,8,3,.5,9); a*=1-.5*(1-ss(szer*.4,szer*1.6,e))*ss(.5,.57,szum(n,3,3,.5,78))
    a*=1-.22*ss(.60,.74,szum(n,5,5,.55,13)); 
    for s in range(26): # stare gumy i kapki
        cx,cy=R.random(2); r=.0035+R.random()*.005; d=np.hypot((x-cx+.5)%1-.5,(y-cy+.5)%1-.5); a*=1-.3*(1-ss(r*.6,r,d))
    a=a/a.mean()*.5; zapisz('z-plac',ciepla(a,(1.03,1.,.945)),q=80)

def tynk(n=512): # 5 m: tynk z zaciekami i łatami
    a=.5+(norm(rozmyj(R.random((n,n)),.8))-.5)*.14+(szum(n,36,3,.5,15)-.5)*.12; a*=.90+.20*szum(n,3,6,.55,16)
    zc=szum(n,(26,2),4,.6,17); a*=1-.16*ss(.55,.75,zc); e,_=woronoj(n,2,18,1.,.1); a*=1-.34*(1-ss(.0009,.0032,e))*ss(.52,.6,szum(n,3,3,.5,19)); od=ss(.72,.77,szum(n,5,5,.55,20)); a=a*(1-od)+(a*.4+.5*.88*.6)*od
    a=a/a.mean()*.5; zapisz('k-tynk',ciepla(a,(1.015,1.,.97)))
def stiuk(n=512):
    a=.5+(szum(n,50,3,.6,115)-.5)*.30+(szum(n,14,4,.5,116)-.5)*.12; a*=.92+.16*szum(n,3,6,.55,117); a*=1-.12*ss(.55,.75,szum(n,(20,2),4,.6,118)); a=a/a.mean()*.5; zapisz('k-stiuk',ciepla(a,(1.015,1.,.97)))
def plotno(n=512): # 0.7 m: tkanina z zagnieceniami
    x,y=siatka(n); spl=.5+.5*np.sin(x*2*np.pi*96)*np.sin(y*2*np.pi*96); f=szum(n,(5,2),5,.5,201); g=np.abs(f-.5)*2; h=1-ss(0,.26,g); f2=szum(n,(3,6),4,.5,202); h2=1-ss(0,.2,np.abs(f2-.5)*2)
    a=.5+(spl-.5)*.08+(R.random((n,n))-.5)*.06-h*.085-h2*.05+(szum(n,4,3,.5,203)-.5)*.14; a=rozmyj(a,.6); a=a/a.mean()*.5; zapisz('k-plotno',a)
def dzins(n=512):
    x,y=siatka(n); sk=.5+.5*np.sin((x+y)*2*np.pi*110); f=szum(n,(6,2),5,.5,211); h=1-ss(0,.24,np.abs(f-.5)*2); wyt=ss(.45,.75,szum(n,(3,2),4,.5,212)); nit=szum(n,(170,6),2,.5,213)
    a=.45+(sk-.5)*.10+(nit-.5)*.20-h*.09+wyt*.16+(R.random((n,n))-.5)*.06; a=rozmyj(a,.5); a=a/a.mean()*.5; zapisz('k-dzins',np.stack([a*(.94+.12*wyt),a*(.98+.04*wyt),a*1.03],2))
def wlosy(n=512):
    a=.5+(szum(n,(70,2),4,.6,221)-.5)*.62+(szum(n,(18,2),3,.5,222)-.5)*.34+(szum(n,3,3,.5,223)-.5)*.1; a=a/a.mean()*.5; zapisz('k-wlosy',a)
def blacha(n=512): # 2 m: blacha falista z zaciekami rdzy
    x,y=siatka(n); f=.5+.5*np.sin(x*2*np.pi*14); a=.34+.32*f+(szum(n,(30,3),4,.6,231)-.5)*.12; a*=.92+.16*szum(n,4,5,.5,232); rd=ss(.60,.78,szum(n,(12,3),5,.6,233))*.55; a=a/a.mean()*.5; c=np.stack([a*(1+rd*.35),a*(1-rd*.12),a*(1-rd*.38)],2); zapisz('k-blacha',c)
def gont(n=512): # 2.4 m: dachówka bitumiczna, 8 rzędów
    x,y=siatka(n); N=8; r=np.floor(y*N).astype(int); K=6; xx=(x+(r%2)*.5/K)%1; q=np.floor(xx*K).astype(int); t=np.random.default_rng(5).random((N,K))[r%N,q%K]; fx=np.minimum((xx*K)%1,1-(xx*K)%1)/K; fy=(y*N)%1
    a=.5*(.84+.32*t)+(R.random((n,n))-.5)*.20; a=rozmyj(a,.6); a*=1-.5*(1-ss(.0015,.004,fx)); a*=.62+.38*ss(0,.16,fy); a*=1+.08*ss(.8,1,fy); a*=.88+.24*szum(n,3,5,.5,241); a=a/a.mean()*.5; zapisz('k-gont',ciepla(a,(1.02,1.,.97)))

def lisc(d,x,y,l,s,kat,kol):
    c,sn=np.cos(kat),np.sin(kat); P=[]
    for t,w in ((0,0),(.2,.62),(.45,1),(.72,.7),(1,0),(.72,-.7),(.45,-1),(.2,-.62)): P.append((x+c*l*t-sn*s*w,y+sn*l*t+c*s*w))
    d.polygon(P,fill=kol); d.line([(x,y),(x+c*l*.9,y+sn*l*.9)],fill=tuple(int(v*.72) for v in kol[:3])+(255,),width=2)
def galaz(n=512): # kępa liści z przezroczystym tłem
    S=2; m=n*S; im=Image.new('RGBA',(m,m),(110,110,110,0)); d=ImageDraw.Draw(im); r=np.random.default_rng(11)
    for w in range(9): # gałązki
        a=r.random()*6.28; l=m*.40; d.line([(m/2,m/2),(m/2+np.cos(a)*l,m/2+np.sin(a)*l)],fill=(74,66,58,255),width=int(5*S))
    N=720
    for i in range(N):
        t=i/N; q=np.sqrt(r.random())*.47*(1-.10*t); a=r.random()*6.28; x=m/2+np.cos(a)*q*m; y=m/2+np.sin(a)*q*m; g=70+95*t+r.random()*34; g*=1.12-.34*(y/m); k=(int(min(255,g*(.97+.10*r.random()))),int(min(255,g)),int(min(255,g*(.88+.10*r.random()))),255); l=m*(.050+.022*r.random()); lisc(d,x,y,l,l*.32,a+(r.random()-.5)*2.0,k)
    im=im.resize((n,n),Image.LANCZOS); a=np.asarray(im).astype(float)/255; al=a[:,:,3]; rgb=a[:,:,:3]; # kolor pod przezroczystym: średnia liści
    sr=(rgb*al[...,None]).sum((0,1))/al.sum(); rgb=np.where(al[...,None]>.35,rgb,sr); rgb=rgb/sr.mean()*.5; zapisz('k-galaz',rgb,ss(.35,.65,al))
def iglak(n=512): # gałąź świerka: igły po bokach
    S=2; m=n*S; im=Image.new('RGBA',(m,m),(0,0,0,0)); d=ImageDraw.Draw(im); r=np.random.default_rng(12)
    def gal(x,y,l,a,g,gr):
        x2,y2=x+np.cos(a)*l,y+np.sin(a)*l; d.line([(x,y),(x2,y2)],fill=(82,66,54,255),width=gr); N=int(l/5)
        for i in range(N):
            t=i/N; px,py=x+(x2-x)*t,y+(y2-y)*t
            for s in (-1,1):
                b=a+s*(.75+r.random()*.35); L=m*.036*(1.15-.55*t); q=g*(.7+.5*r.random()); d.line([(px,py),(px+np.cos(b)*L,py+np.sin(b)*L)],fill=(int(q*.95),int(q),int(q*.92),255),width=7)
    for i in range(15):
        t=i/14; y=m*(.98-.93*t); 
        for s in (-1,1): gal(m/2,y,m*(.49-.40*t)*(.86+.2*r.random()),(-np.pi/2)+s*(1.12-.35*t),92+44*t+r.random()*24,6)
    gal(m/2,m*.99,m*.97,-np.pi/2,140,9)
    im=im.resize((n,n),Image.LANCZOS); a=np.asarray(im).astype(float)/255; al=a[:,:,3]; rgb=a[:,:,:3]; sr=(rgb*al[...,None]).sum((0,1))/al.sum(); rgb=np.where(al[...,None]>.35,rgb,sr); rgb=rgb/sr.mean()*.5; zapisz('k-iglak',rgb,ss(.28,.6,al))
def pioro(n=512): # liść palmy
    S=2; m=n*S; im=Image.new('RGBA',(m,m),(0,0,0,0)); d=ImageDraw.Draw(im); r=np.random.default_rng(13); y0=m/2
    N=58
    for i in range(N):
        t=(i+.5)/N; x=m*(.02+.95*t); 
        for s in (-1,1):
            L=m*.46*(np.sin(min(1,t*1.15+.12)*np.pi)**.6)*(.9+.14*r.random()); a=s*(1.15-.55*t); g=88+60*r.random()+26*t; x2,y2=x+np.cos(a)*L,y0+np.sin(a)*L; w=m*.0085; d.polygon([(x-w,y0),(x+w,y0),((x+x2)/2+w*.9,(y0+y2)/2),(x2,y2),((x+x2)/2-w*.9,(y0+y2)/2)],fill=(int(g*1.0),int(g),int(g*.78),255))
    d.line([(0,y0),(m*.98,y0)],fill=(150,140,100,255),width=int(m*.012))
    im=im.resize((n,n),Image.LANCZOS); a=np.asarray(im).astype(float)/255; al=a[:,:,3]; rgb=a[:,:,:3]; sr=(rgb*al[...,None]).sum((0,1))/al.sum(); rgb=np.where(al[...,None]>.35,rgb,sr); rgb=rgb/sr.mean()*.5; zapisz('k-pioro',rgb,ss(.3,.62,al))
F=dict(asfalt=asfalt,plac=plac,tynk=tynk,stiuk=stiuk,plotno=plotno,dzins=dzins,wlosy=wlosy,blacha=blacha,gont=gont,galaz=galaz,iglak=iglak,pioro=pioro)
for q in (sys.argv[1:] or F): F[q]()
