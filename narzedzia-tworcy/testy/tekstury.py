# przerabia zdjęcia Poly Haven (CC0) na detal mnożący kolor z gry; trawa i liście są rysowane tutaj
import sys,glob,os,re,random,math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from multiprocessing import Pool
P=__import__('os').environ.get('ROB','/tmp')+'/polyhaven';O=__import__('os').environ.get('GRA','../..')+'/tex'
def find(n,k):
    for f in glob.glob(f'{P}/*/{n}/1k/*'):
        if re.search(r'_(%s)_1k\.jpg$'%k,f): return f
def blur(a,s): # rozmycie z zawijaniem
    h=a.shape[0];f=np.fft.fftfreq(h)[:,None]**2+np.fft.fftfreq(a.shape[1])[None]**2;g=np.exp(-2*(math.pi**2)*(s**2)*f)
    return np.stack([np.fft.ifft2(np.fft.fft2(a[...,i])*g).real for i in range(a.shape[2])],-1)
def load(n,S,ao=.8):
    a=np.asarray(Image.open(find(n,'diff|diffuse|col|color|col_1')).convert('RGB').resize((S,S),Image.LANCZOS)).astype(float)/255
    q=find(n,'ao')
    if q: a=a*(np.asarray(Image.open(q).convert('L').resize((S,S),Image.LANCZOS)).astype(float)[...,None]/255)**ao
    return a
def norm(a,flat=.75,con=1.,chroma=.6,target=.498):
    S=a.shape[0];m=a.reshape(-1,3).mean(0);b=np.maximum(blur(a,S/7),.02);r=a/(b**flat*m**(1-flat));l=r@np.array([.3,.55,.15]);l=l[...,None];r=l+(r-l)*chroma;r=np.maximum(0,1+(r-1)*con)
    r=np.where(r>1.35,1.35+(r-1.35)*.5,r);return np.clip(r*target/ (r.mean()),0,1)
def save(n,a,al=None,q=82):
    im=Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8'))
    if al is not None: im=im.convert('RGBA');im.putalpha(Image.fromarray((np.clip(al,0,1)*255+.5).astype('uint8')))
    im.save(f'{O}/{n}.webp',quality=q,method=6,exact=True)
def strokes(S,N,f,seed,bg):
    rnd=random.Random(seed);im=Image.new('RGB',(S,S),bg);d=ImageDraw.Draw(im)
    for i in range(N): f(d,rnd,i/N,S)
    return im
def wrap(x,y,m,S): return [(x+i*S,y+j*S) for i in(-1,0,1) for j in(-1,0,1) if -m<x+i*S<S+m and -m<y+j*S<S+m]
def blade(d,r,t,S):
    x,y=r.random()*S,r.random()*S;L=r.uniform(22,58);a=r.gauss(-math.pi/2,1.0);c=r.gauss(0,.5);w=r.choice([2,3,3,4,5]);v=.30+.70*t**.8*r.uniform(.6,1.);h=r.random()
    col=(int(255*v*(.36+.30*h)),int(255*v*(.62+.10*r.random())),int(255*v*(.16+.12*r.random())))
    if r.random()<.05: col=(int(200*v),int(178*v),int(96*v))
    for X,Y in wrap(x,y,70,S):
        p=[(X,Y)]
        for k in range(1,5): p.append((p[-1][0]+math.cos(a+c*k/4)*L/4,p[-1][1]+math.sin(a+c*k/4)*L/4))
        d.line(p[:4],fill=col,width=w,joint='curve');d.line(p[3:],fill=tuple(min(255,int(q*1.18)) for q in col),width=max(1,w-2))
def leaf(d,r,t,S):
    x,y=r.random()*S,r.random()*S;L=r.uniform(26,46);W=L*r.uniform(.34,.5);a=r.uniform(0,6.283);v=.16+.84*t**1.25*r.uniform(.72,1.);h=r.random()
    c1=(int(255*v*(.40+.22*h)),int(255*v*(.66+.10*r.random())),int(255*v*(.20+.10*r.random())));c2=tuple(int(q*.76) for q in c1);ca,sa=math.cos(a),math.sin(a)
    for X,Y in wrap(x,y,60,S):
        T=lambda u,w:(X+u*ca-w*sa,Y+u*sa+w*ca);U=[(-.5,0),(-.3,.62),(0,1),(.3,.66),(.5,0)]
        d.polygon([T(u*L,w*W/2) for u,w in U],fill=c1);d.polygon([T(u*L,-w*W/2) for u,w in U],fill=c2);d.line([T(-.5*L,0),T(.46*L,0)],fill=tuple(int(q*.6) for q in c1),width=2)
def flower(im,seed,n,cols,R,mid,S):
    r=random.Random(seed);d=ImageDraw.Draw(im)
    for i in range(n):
        gx,gy=r.random()*S,r.random()*S
        for k in range(r.randint(1,4)):
            x,y=(gx+r.gauss(0,60))%S,(gy+r.gauss(0,60))%S;c=r.choice(cols);q=r.uniform(.75,1.2)*R;a0=r.random()*6
            for X,Y in wrap(x,y,40,S):
                for m in range(7 if mid else 1):
                    a=a0+m*6.283/7;e=q*.62 if mid else 0;d.ellipse((X+math.cos(a)*e-q*.42,Y+math.sin(a)*e-q*.42,X+math.cos(a)*e+q*.42,Y+math.sin(a)*e+q*.42),fill=c)
                if mid: d.ellipse((X-q*.34,Y-q*.34,X+q*.34,Y+q*.34),fill=mid)
def job(k):
    if k=='trawy':
        S=1024;SS=1536;im=strokes(SS,30000,blade,5,(34,52,16));g=np.asarray(im).astype(float)/255
        base=g.reshape(-1,3).mean(0)
        def out(n,im2,**o):
            a=np.asarray(im2.resize((S,S),Image.LANCZOS)).astype(float)/255;a=a*(1.02-.0*a);r=a/base;l=(r@np.array([.3,.55,.15]))[...,None];r=l+(r-l)*o.get('ch',.8);save(n,np.clip(r*.498/1.,0,1),q=74)
        out('z-laka',im);k1=im.copy();flower(k1,3,34,[(250,250,244),(250,250,244),(246,214,70)],19,(236,180,40),SS);out('z-kwiaty',k1)
        k2=im.copy();flower(k2,8,420,[(150,110,214),(176,134,232),(120,88,190)],13,None,SS);out('z-lawenda',k2)
        k3=im.copy();flower(k3,9,210,[(255,196,214),(250,168,196),(255,226,234)],11,None,SS);out('z-wisnia',k3)
    elif k=='liscie':
        im=strokes(1024,15000,leaf,2,(20,34,12));a=np.asarray(im.resize((512,512),Image.LANCZOS)).astype(float)/255;b=a.reshape(-1,3).mean(0);r=a/b;l=(r@np.array([.3,.55,.15]))[...,None];save('k-liscie',np.clip((l+(r-l)*.6)*.47,0,1),q=78)
    elif k=='cegla':
        a=load('red_brick',512,1.);sat=a.max(-1)-a.min(-1);s=np.asarray(Image.fromarray((np.clip(sat*2.2,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.1))).astype(float)/255;t=np.median(s);al=np.clip((s-t*.42)/(t*.3),0,1);save('k-cegla',norm(a,.6,1.05,.7),.25+.75*al)
        print('cegla zaprawa',(al<.5).mean())
    else:
        n,src,S,o=k;a=load(src,S,o.pop('ao',.8));save(n,norm(a,**o),q=74 if S>512 else 80)
J=['trawy','liscie','cegla',('k-tynk','beige_wall_002',512,dict(con=1.5,chroma=.4)),('k-stiuk','concrete_wall_008',512,dict(con=1.6,chroma=.4,flat=.45)),('k-luska','clay_roof_tiles_03',512,dict(con=1.05,chroma=.35,ao=1.2)),('k-dachowka','roof_09',512,dict(con=1.1,chroma=.35,ao=1.2)),('k-jade','grey_roof_tiles',512,dict(con=1.,chroma=.3,ao=1.2)),('k-deski','brown_planks_03',512,dict(con=1.2,chroma=.35,ao=1.2)),('k-boazeria','brown_planks_07',512,dict(con=1.1,chroma=.35,ao=1.2)),('k-kamien','castle_wall_varriation',512,dict(con=1.1,chroma=.6,ao=1.2)),('k-bruk','cobblestone_floor_08',512,dict(con=1.,chroma=.5,ao=1.2)),('k-kora','bark_brown_02',512,dict(con=1.1,chroma=.4,ao=1.2)),('k-skala','cliff_side',512,dict(con=1.,chroma=.4,ao=1.1)),
('z-jesien','leaves_forest_ground',1024,dict(con=.85,chroma=.9)),('z-mech','forrest_ground_01',1024,dict(con=1.,chroma=.8)),('z-ziemia','dirt',1024,dict(con=1.35,chroma=.5)),('z-piasek','sand_01',1024,dict(con=1.3,chroma=.4)),('z-plac','concrete_pavers_02',1024,dict(con=1.05,chroma=.35,ao=1.1)),('z-skala','aerial_rocks_02',1024,dict(con=.95,chroma=.3)),('z-asfalt','aerial_asphalt_01',1024,dict(con=.85,chroma=.25,flat=.85))]
if __name__=='__main__':
    with Pool(4) as p: p.map(job,J,chunksize=1)
    L=sorted(glob.glob(O+'/[kz]-*.webp'));n=8;S=230;im=Image.new('RGB',(n*S,-(-len(L)//n)*S));d=ImageDraw.Draw(im)
    for i,f in enumerate(L): a=Image.open(f).convert('RGB').resize((S-4,S-4),Image.LANCZOS);im.paste(a,(i%n*S,i//n*S));d.text((i%n*S+4,i//n*S+2),os.path.basename(f)+' %dk'%(os.path.getsize(f)//1024),fill='red')
    im.save(__import__('os').environ.get('ROB','/tmp')+'/t/f_tex.jpg',quality=88);os.system('du -sh '+O)
