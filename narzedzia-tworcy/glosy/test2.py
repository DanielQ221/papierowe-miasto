import sys; sys.argv=['x','0','1']
from gen import *
V=glosy(); y=mow("Hej, uważaj! Dzień dobry, jaka ładna pogoda.",V[34],0); f,_=pw.harvest(y,SR); f=f[f>0]; print(V[34],len(y)/SR,np.median(f)); sf.write(OUT+'p34.wav',y,SR)
