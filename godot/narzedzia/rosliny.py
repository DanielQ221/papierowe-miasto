# Rysuje własne tekstury: atlas liści, szum chmur i fale. Użycie: python3 rosliny.py <folder tex>
import sys,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
G=sys.argv[1]; R=np.random.default_rng(7); SS=2; W,H=2048*SS,1024*SS
im=Image.new('RGBA',(W,H),(0,0,0,0)); D=ImageDraw.Draw(im)
def kol(a,b,t,j=0.08):
    t=min(1,max(0,t)); q=1+R.normal(0,j); return tuple(int(min(255,max(0,(a[i]+(b[i]-a[i])*t)*q))) for i in range(3))+(255,)
def lisc(x,y,an,dl,sz,c1,c2,zgiecie=0,n=9,zylka=True):
    L=[];P=[];S=[];a=an;px,py=x,y
    for i in range(n+1):
        t=i/n; w=sz*math.sin(math.pi*min(1,t**.62*.96+.02))**.8*(1-t*.15); S.append((px,py)); L.append((px-math.sin(a)*w,py+math.cos(a)*w)); P.append((px+math.sin(a)*w,py-math.cos(a)*w)); a+=zgiecie/n; px+=math.cos(a)*dl/n; py+=math.sin(a)*dl/n
    D.polygon(L+S[::-1],fill=c1); D.polygon(P+S[::-1],fill=c2)
    if zylka: D.line(S,fill=tuple(int(v*1.18) if v<215 else v for v in c1[:3])+(255,),width=max(1,int(sz*.12)))
s=SS
# 1. pióropusz palmy: x 0-512, y 0-1024, nasada na dole
cx=256*s; oś=[(cx+math.sin(t*2.2)*6*s,(1010-t*990)*s) for t in np.linspace(0,1,40)]
for st in (1,0):
    for i in range(86):
        t=.07+i/86*.92; k=min(38,int(t*39)); ox,oy=oś[k]; dl=(236*math.sin(math.pi*min(1,t*.86+.12))**.62+18)*s*(1+R.normal(0,.05))
        for zn in (-1,1):
            an=-math.pi/2+zn*(1.12-.72*t+R.normal(0,.05)); c=kol((66,104,34),(128,158,58),R.random()*.7+t*.3)
            c2=tuple(int(v*.8) for v in c[:3])+(255,)
            if (i%2)==st: lisc(ox,oy,an,dl,6.2*s*(1-.4*t),c,c2,zn*-.18*(1 if zn>0 else 1),7)
D.line(oś,fill=(150,140,72,255),width=int(9*s)); D.line(oś[:14],fill=(128,112,60,255),width=int(14*s))
# 2. liść wachlarzowy: x 512-1024, y 0-512, nasada w środku dołu
def wach(x0,y0,ka,kb,su=False):
    bx,by=x0+256*s,y0+(440 if not su else 60)*s; n=34
    for i in range(n):
        t=i/(n-1)-.5; an=-math.pi/2+t*(4.3 if not su else 1.0); 
        if su: an=math.pi/2+t*1.5
        dl=(236-60*abs(t)**1.4*2 if not su else 400-120*abs(t))*s*(1+R.normal(0,.05)); c=kol(ka,kb,R.random()); lisc(bx,by,an,dl,(11.5 if not su else 13)*s,c,tuple(int(v*.74) for v in c[:3])+(255,),R.normal(0,.12),8)
    D.line([(bx,by),(bx,y0+(511 if not su else 0)*s)],fill=(140,136,70,255),width=9*s)
wach(512*s,0,(58,98,40),(120,150,62)); wach(512*s,512*s,(128,96,54),(186,150,92),True)
# 3. kępa liści drzewa: x 1024-1536, y 0-512 ; 4. krzew z kwiatami: x 1024-1536, y 512-1024
def kepa(x0,y0,n,dl,sz,ka,kb,kw=None,r=205):
    q=[]
    for i in range(n):
        a=R.random()*6.283; d=math.sqrt(R.random())*r*(1+.12*math.sin(a*5+1)); q.append((d,a))
    q.sort(key=lambda v:-v[0])
    for d,a in q:
        x=x0+(256+math.cos(a)*d)*s;y=y0+(256+math.sin(a)*d)*s; jas=.5+.5*(-math.sin(a)*d/r)*.6+R.random()*.25-.1; c=kol(ka,kb,jas); lisc(x,y,a+R.normal(0,.7),dl*s*(1+R.normal(0,.15)),sz*s,c,tuple(int(v*.82) for v in c[:3])+(255,),R.normal(0,.3),6)
    if kw:
        for i in range(kw[0]):
            a=R.random()*6.283; d=math.sqrt(R.random())*r*.98; x=x0+(256+math.cos(a)*d)*s;y=y0+(256+math.sin(a)*d)*s; c=kw[1][i%len(kw[1])]
            for p in range(5): 
                b=p*1.2566+a; D.ellipse([x+math.cos(b)*7*s-6.5*s,y+math.sin(b)*7*s-6.5*s,x+math.cos(b)*7*s+6.5*s,y+math.sin(b)*7*s+6.5*s],fill=tuple(int(v*(1+R.normal(0,.05))) if v<240 else v for v in c)+(255,))
            D.ellipse([x-4*s,y-4*s,x+4*s,y+4*s],fill=(250,214,90,255))
kepa(1024*s,0,520,46,9,(38,72,26),(122,158,58)); kepa(1024*s,512*s,560,30,7,(40,80,34),(112,150,62),(46,[(250,250,250)]),r=200)
# 5. gałąź sosny: x 1536-2048, y 0-512, nasada po lewej w środku
for k in range(15):
    t=k/14; x=1536*s+(16+t*400)*s; y=256*s
    for zn in (-1,1):
        an=zn*(1.05-.5*t); dl=(190*(1-t*.7))*s
        for i in range(int(dl/(5*s))):
            u=i*5*s; bx,by=x+math.cos(an)*u,y+math.sin(an)*u
            for z2 in (-1,1): 
                c=kol((30,60,36),(92,124,62),R.random()); a2=an+z2*(.75+R.normal(0,.1)); D.line([(bx,by),(bx+math.cos(a2)*25*s,by+math.sin(a2)*25*s)],fill=c,width=int(3.4*s))
        D.line([(x,y),(x+math.cos(an)*dl,y+math.sin(an)*dl)],fill=(96,74,48,255),width=3*s)
D.line([(1536*s,256*s),(1990*s,256*s)],fill=(92,68,44,255),width=7*s)
# 6. kępka trawy: x 1536-2048, y 512-1024
for i in range(120):
    x=(1536+60+R.random()*392)*s; an=-math.pi/2+R.normal(0,.28); lisc(x,1022*s,an,(200+R.random()*270)*s,6.5*s,kol((66,106,34),(150,176,74),R.random()),kol((52,88,30),(120,150,60),R.random()),R.normal(0,.5),7,False)
im=im.resize((2048,1024),Image.LANCZOS); a=np.asarray(im).astype(float); al=a[...,3:]/255; rgb=a[...,:3]
pre=Image.fromarray(np.dstack([rgb*al,al[...,0]*255]).clip(0,255).astype('uint8')); acc=rgb*al; wg=al.copy()
for r in (3,9,27,60):
    b=np.asarray(pre.filter(ImageFilter.GaussianBlur(r))).astype(float); q=b[...,3:]/255; f=np.where(q>.004,b[...,:3]/np.maximum(q,.004),0); m=np.clip(1-wg,0,1)*(q>.004); acc+=f*m; wg+=m
Image.fromarray(np.dstack([np.clip(acc/np.maximum(wg,.01),0,255),a[...,3]]).astype('uint8')).save(G+'/liscie.png')
# szum kafelkowy: r duże kłęby, g drobne, b komórki, a plamy
N=512
def fbm(b,okt,seed,p=1.75):
    r=np.random.default_rng(seed); fx=np.fft.fftfreq(N)*N; k=np.hypot(fx[:,None],fx[None]); k[0,0]=1; amp=np.where((k>=b)&(k<b*2**okt),k**-p,0); z=np.fft.ifft2(amp*np.exp(2j*np.pi*r.random((N,N)))).real; z-=z.mean(); z/=z.std(); return z
def n01(z,s=2.2): return np.clip(z/s*.5+.5,0,1)
pt=R.random((90,2))*N; gx,gy=np.meshgrid(np.arange(N),np.arange(N)); best=np.full((N,N),1e9)
for x,y in pt:
    dx=np.abs(gx-x);dy=np.abs(gy-y); dx=np.minimum(dx,N-dx);dy=np.minimum(dy,N-dy); best=np.minimum(best,np.hypot(dx,dy))
Image.fromarray((np.dstack([n01(fbm(3,6,1,1.9)),n01(fbm(12,5,2,1.6)),np.clip(best/52,0,1),n01(fbm(2,3,3,1.5))])*255).astype('uint8')).save(G+'/szum.png')
z=fbm(5,5,9,2.35)+.35*fbm(26,3,10,1.4); dx=(np.roll(z,-1,1)-np.roll(z,1,1))*2.1; dy=(np.roll(z,-1,0)-np.roll(z,1,0))*2.1; l=np.sqrt(dx*dx+dy*dy+1)
Image.fromarray(((np.dstack([-dx/l,-dy/l,1/l])*.5+.5)*255).astype('uint8')).save(G+'/fale.png')
t=Image.new('RGB',(2048,1024),(140,180,220)); t.paste(im,(0,0),im); t.resize((1024,512)).save(G+'/../podglad.jpg')
