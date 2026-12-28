import sys
from PIL import Image
o,kol,*f=sys.argv[1:]; I=[Image.open(x).convert('RGB') for x in f]; w,h=I[0].size; k=int(kol); W=min(w,1600//k); H=int(h*W/w); r=(len(I)+k-1)//k
S=Image.new('RGB',(W*k,H*r))
for i,m in enumerate(I): S.paste(m.resize((W,H)),((i%k)*W,(i//k)*H))
S.save(o,quality=86)
