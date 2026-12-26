# krótka sierść: gęste, krótkie włoski układające się w miękkie kępki (szary detal, średnia 0,5)
import numpy as np
from PIL import Image
N=512; r=np.random.default_rng(7); fy=np.fft.fftfreq(N)[:,None]; fx=np.fft.fftfreq(N)[None,:]
def szum(sx,sy): return np.real(np.fft.ifft2(np.fft.fft2(r.standard_normal((N,N)))*np.exp(-2*np.pi**2*((fx*sx)**2+(fy*sy)**2))))
n=lambda a:(a-a.mean())/a.std()
kat=n(szum(46,46))*.42                       # skręt sierści w kępkach
Y,X=np.mgrid[0:N,0:N]; baza=n(szum(1.1,1.1)); im=np.zeros((N,N)); L=15
for i in range(-L,L+1):
    x=(X+np.sin(kat)*i); y=(Y+np.cos(kat)*i); x0=np.floor(x).astype(int); y0=np.floor(y).astype(int); u=x-x0; v=y-y0
    g=lambda a,b: baza[(y0+b)%N,(x0+a)%N]
    im+=((g(0,0)*(1-u)+g(1,0)*u)*(1-v)+(g(0,1)*(1-u)+g(1,1)*u)*v)*(1-abs(i)/(L+1))
im=n(im); kep=n(szum(20,34)); im=.5+.062*im-.02*np.clip(im,1.2,9)+.028*kep; im+=.5-im.mean()
Image.fromarray((np.clip(im,0,1)*255).astype('uint8')).convert('RGB').save(__import__('os').environ.get('GRA','../..')+'/tex/k-futro.webp',quality=82); print(im.mean(),im.std())
