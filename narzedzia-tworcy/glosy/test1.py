import sys; sys.argv=['x','0','1']
from gen import *
V=glosy(); print(len(V))
import time
for i in (0,33,36,38,42,80,81,92,93):
    t=time.time(); y=mow("Hej, uważaj! Dzień dobry, jaka ładna pogoda.",V[i],0); f,_=pw.harvest(y,SR); f=f[f>0]; print(i,V[i],round(len(y)/SR,2),'f0',round(np.median(f)),round(time.time()-t,2)); sf.write(OUT+f'p{i}.wav',y,SR)
