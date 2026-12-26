# fałdy na tkaninach: miękkie, duże zagniecenia na gotowych teksturach płótna i dżinsu
import numpy as np
from PIL import Image
import sys
def blur(a,s):
    f=np.fft.fft2(a); n=a.shape[0]; k=np.fft.fftfreq(n)*n; kx,ky=np.meshgrid(k,k); return np.real(np.fft.ifft2(f*np.exp(-2*(np.pi*s/n)**2*(kx**2+ky**2))))
def an(n,sx,sy,seed):
    a=np.random.default_rng(seed).standard_normal((n,n)); f=np.fft.fft2(a); k=np.fft.fftfreq(n)*n; kx,ky=np.meshgrid(k,k); b=np.real(np.fft.ifft2(f*np.exp(-2*(np.pi/n)**2*((kx*sx)**2+(ky*sy)**2)))); return b/b.std()
R=__import__('os').environ.get('GRA','../..')+'/tex/'; T=__import__('os').environ.get('ROB','/tmp')+'/teks/'
for nm,amp,sd in (('k-plotno',.045,3),('k-dzins',.06,9)):
    im=np.asarray(Image.open(T+nm+'.webp').convert('RGB')).astype(float)/255; n=im.shape[0]
    im=np.tile(np.asarray(Image.fromarray((im*255).astype('uint8')).resize((n//2,n//2),Image.LANCZOS)).astype(float)/255,(2,2,1))
    rng=np.arange(n); X,Y=np.meshgrid(rng,rng)
    w=an(n,60,60,sd+1)*26  # wygięcie fałd
    f1=an(n,9,70,sd); f1=f1[(Y)%n,(X+w.astype(int))%n]
    f2=an(n,30,12,sd+2); f=np.tanh(f1*.9)*.65+np.tanh(f2*.8)*.45
    f-=f.mean(); f/=np.abs(f).max(); im=np.clip(im*(1+f[...,None]*amp*2.1),0,1); m=im.mean(); im*=.5/m
    Image.fromarray((np.clip(im,0,1)*255).astype('uint8')).save(R+nm+'.webp',quality=86); print(nm,im.mean(),im.std())
