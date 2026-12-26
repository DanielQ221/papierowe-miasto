# ubrania: usuwa plamy z tkaniny (małe częstotliwości), zostawia delikatny splot i fałdy
import sys
from PIL import Image, ImageFilter
import numpy as np
R=__import__('os').environ.get('GRA','../..')+'/tex/'
for n,low,hi in (('k-plotno',.3,.55),('k-dzins',.32,.62)):
    im=Image.open(__import__('os').environ.get('ROB','/tmp')+'/teks/'+n+'.webp').convert('L'); S=im.size[0]
    a=np.asarray(im,float); t=np.tile(a,(3,3)); b=np.asarray(Image.fromarray(t.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(S/40)),float)[S:2*S,S:2*S]
    m=a.mean(); o=m+(b-m)*low+(a-b)*hi; o=o*(127/o.mean()) if m>100 else o
    print(n,S,a.std().round(1),o.std().round(1),o.mean().round(1)); Image.fromarray(o.clip(0,255).astype('uint8')).convert('RGB').save(R+n+'.webp',quality=82)
