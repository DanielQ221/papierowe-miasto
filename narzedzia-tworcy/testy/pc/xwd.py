import struct,sys
from PIL import Image
b=open(sys.argv[1],'rb').read(); h=struct.unpack('>25I',b[:100]); hs,W,H,bpl,nc=h[0],h[4],h[5],h[12],h[19]
o=hs+nc*12; Image.frombuffer('RGB',(W,H),b[o:o+bpl*H],'raw','BGRX',bpl,1).save(sys.argv[2])
