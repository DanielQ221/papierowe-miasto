# Atlas świecących szyldów: python3 napisy.py <folder godot> -> tex/napisy.png i narzedzia/napisy.json
import sys,json,re
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
G=sys.argv[1]; src=open(G+'/narzedzia/piecz.gd').read()
L=[tuple(x) for x in re.findall(r'\["([^"]+)", "(pac|mon|beb|gra)"\]',src)]
L+=[(t,'beb') for t in("BANK VENTURA","RADIO MEWA","KINO MEWA","TEATR","MUZEUM","RATUSZ","SZPITAL","POCZTA","SZKOŁA","KOMENDA","SAN VENTURA","MOLO SAN VENTURA")]+[(t,'pac') for t in("LODY","SOKI","GOFRY","BAR SURFER","WATA CUKROWA")]+[("ARKADA","mon"),("HOTEL PALMA","mon")]
L=list(dict.fromkeys(L)); P=dict(beb='BebasNeue-Regular',mon='Monoton-Regular',pac='Pacifico-Regular',gra='Grandstander'); R=118; M=26
F={}
for k,n in P.items():
    f=ImageFont.truetype(f'{G}/czcionki/{n}.ttf',R)
    if k=='gra': f.set_variation_by_axes([800])
    F[k]=f
W=2048; A=Image.new('RGB',(W,2048)); x=y=0; hm=0; O={}
K=[]
for t,k in L:
    f=F['beb'] if k=='mon' and re.search('[ĄĆĘŁŃÓŚŹŻ]',t) else F[k]
    if k=='pac': t2=t[0]+t[1:].lower() if ' ' not in t else ' '.join(w[0]+w[1:].lower() for w in t.split()); 
    else: t2=t
    b=f.getbbox(t2); w,h=b[2]-b[0],b[3]-b[1]; im=Image.new('L',(w+2*M,h+2*M)); ImageDraw.Draw(im).text((M-b[0],M-b[1]),t2,font=f,fill=255)
    g=ImageChops.add(im.filter(ImageFilter.GaussianBlur(5)),im.filter(ImageFilter.GaussianBlur(12))); rdz=im.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.6)); K.append((t,k,Image.merge('RGB',(im,g,rdz))))
for t,k,im in sorted(K,key=lambda q:-q[2].height):
    if x+im.width>W: x=0; y+=hm; hm=0
    A.paste(im,(x,y)); s=64/R/46*(1.0 if k!='pac' else 1.18); O[t+'|'+k]=[x/W,y/2048,(x+im.width)/W,(y+im.height)/2048,im.width*s,im.height*s]; x+=im.width; hm=max(hm,im.height)
print(len(L),y+hm); assert y+hm<=2048; A.save(G+'/tex/napisy.png'); json.dump(O,open(G+'/narzedzia/napisy.json','w'),ensure_ascii=False)
