import sys
from PIL import Image
out,cols,*f=sys.argv[1:]; cols=int(cols); L=[Image.open(x).convert('RGB') for x in f]; w,h=L[0].size; s=Image.new('RGB',(cols*(w+4),((len(L)+cols-1)//cols)*(h+4)),'red')
for i,m in enumerate(L): s.paste(m.resize((w,h)),((i%cols)*(w+4),(i//cols)*(h+4)))
s.save(out,quality=85)
