# python3 mapa.py <wys.bin> <kol.json> <dane.json> <wyjście.png>
import sys,json,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
h=np.fromfile(sys.argv[1],np.float32).reshape(512,512); K=json.load(open(sys.argv[2])); D=json.load(open(sys.argv[3])); N=2048; M=1920/N
brak=h<-29; h=np.where(brak,-13,h); from scipy.ndimage import gaussian_filter as gf; h=np.where(h<0,np.minimum(gf(h,7),-.05),h).astype(np.float32); JZ=D['jezioro']
H=np.asarray(Image.fromarray(h).resize((N,N),Image.BICUBIC)); gy,gx=np.gradient(H,M); sw=np.clip(.92-(gx*.55+gy*.4)*.55,.55,1.25)[...,None]
def mix(a,b,t): t=np.clip(t,0,1)[...,None]; return np.array(a)*(1-t)+np.array(b)*t
trawa=mix((150,186,112),(98,142,84),(H-6)/60); trawa=np.where(H[...,None]>90,mix((98,142,84),(168,158,134),(H-90)/70),trawa)
piasek=np.array((240,220,172.)); lad=np.where((H<1.62)[...,None],piasek,trawa)*sw
morze=mix((92,206,206),(38,120,168),-H/12.); YY,XX=np.mgrid[0:N,0:N]*M-960; jez=(np.hypot(XX-JZ[0],YY-JZ[2])<JZ[3])&(H<JZ[1]); im=np.where((H<0)[...,None],morze,lad); im=np.where(jez[...,None],np.array((70,164,190.)),im)
im=Image.fromarray(np.clip(im,0,255).astype(np.uint8)).convert('RGB'); d=ImageDraw.Draw(im); P=lambda x,z:((x+960)/M,(z+960)/M)
for x0,z0,x1,z1 in D['bloki_mapa']: d.rectangle([*P(x0-4,z0-4),*P(x1+4,z1+4)],fill=(222,215,200))
d.rectangle([*P(-338,6),*P(338,13.5)],fill=(222,215,200))
def droga(g,kol):
    for o in D['odcinki']:
        q=[P(p[0],p[2]) for p in o['p']]; w=int((o['hw']+g)*2/M); d.line(q,fill=kol,width=w,joint='curve')
        for e in (q[0],q[-1]): d.ellipse([e[0]-w/2,e[1]-w/2,e[0]+w/2,e[1]+w/2],fill=kol)
droga(1.2,(120,112,108)); droga(0,(250,246,236))
for x,z,a,b,ry,t in sorted(K,key=lambda k:k[5]):
    c,s=math.cos(ry),math.sin(ry); q=[P(x+c*u*a/2+s*v*b/2,z-s*u*a/2+c*v*b/2) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]; w=min(1,max(0,(t-8)/70)); k=(int(206-60*w),int(170-30*w),int(142+20*w)); d.polygon(q,fill=k,outline=(150,122,104))
im=im.filter(ImageFilter.UnsharpMask(1,60,0)); im.save(sys.argv[4]); print(im.size)
