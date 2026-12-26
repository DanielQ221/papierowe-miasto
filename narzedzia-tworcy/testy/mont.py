import sys
from PIL import Image
o,c,*f=sys.argv[1:];c=int(c);W=1400//c;H=int(W*560/900);M=Image.new('RGB',(W*c,H*((len(f)+c-1)//c)))
for i,n in enumerate(f):M.paste(Image.open(n+'.jpg').resize((W,H)),(i%c*W,i//c*H))
M.save(o)