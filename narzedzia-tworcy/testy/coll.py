from PIL import Image
import sys,os
o,c=sys.argv[1],int(sys.argv[2]);I=[Image.open(f).convert('RGB') for f in sys.argv[3:] if os.path.exists(f)]
W,H=I[0].size;w=Image.new('RGB',(W*min(c,len(I)),H*((len(I)+c-1)//c)))
for i,m in enumerate(I): w.paste(m,(i%c*W,i//c*H))
if w.width>1600: w=w.resize((1600,w.height*1600//w.width))
w.save(o)
