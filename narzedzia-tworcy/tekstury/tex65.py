import sys
from PIL import Image, ImageStat
import numpy as np
S='../qt/tex65/'
def lin(a): return (a/255.)**2.2
def mean(f): return lin(np.asarray(Image.open(f).convert('RGB'),float)).mean((0,1))
print('asfalt',mean('ventura/k-asfalt.webp'),'chodnik',mean('ventura/k-chodnik.webp'))
n=np.asarray(Image.open('ventura/n-asfalt.webp').convert('RGB'),float).mean((0,1));print('n',n, np.asarray(Image.open('ventura/n-chodnik.webp').convert('RGB'),float).mean((0,1)))
import os
for src,dst,ref in [('road_damaged_clean','spekany','asfalt'),('damaged_concrete_floor','gruz','chodnik')]:
    d=np.asarray(Image.open(S+src+'_Diffuse.jpg').convert('RGB'),float);m=lin(d).mean((0,1));r=mean(f'ventura/k-{ref}.webp')
    print(src,m)
    k=(r.mean()/m.mean())
    q=np.clip(lin(d)*k,0,1)**(1/2.2)*255
    L=lin(d)*k; g=L.mean(2,keepdims=True); b=.06 if dst=='spekany' else .35; L=g+(L-g)*b; L=L.mean()+(L-L.mean())*(1.15 if dst=='spekany' else 1.); q=np.clip(L,0,1)**(1/2.2)*255
    no=np.asarray(Image.open(S+src+'_nor_gl.jpg').convert('RGB'),float);ro=np.asarray(Image.open(S+src+'_Rough.jpg').convert('L'),float)
    N=np.dstack([no[...,0],no[...,1],ro])
    for a,p in [(q,'k'),(N,'n')]:
        i=Image.fromarray(a.astype('uint8'));i.save(f'ventura/{p}2-{dst}.webp',quality=82,method=6);i.resize((512,512),Image.LANCZOS).save(f'ventura/{p}-{dst}.webp',quality=82,method=6)
    print(dst,[os.path.getsize(f'ventura/{p}-{dst}.webp') for p in ['k','n','k2','n2']])
