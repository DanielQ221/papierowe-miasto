python3 - "$@" <<'P'
import sys
from PIL import Image
ims=[Image.open(f'{f}.jpg').convert('RGB') for f in sys.argv[1:]];w,h=ims[0].size
c=1 if len(ims)<4 else 2; r=(len(ims)+c-1)//c
s=Image.new('RGB',(w*c+6*(c-1),(h+6)*r),'white')
for i,m in enumerate(ims): s.paste(m,((i%c)*(w+6),(i//c)*(h+6)))
s.save('gg.jpg',quality=82)
P
