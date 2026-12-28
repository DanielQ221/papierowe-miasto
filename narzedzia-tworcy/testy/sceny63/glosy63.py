# dołącza nagrania q*/p* do spisów gry; wywołanie: glosy63.py przedrostek
import json,glob,re,shutil,sys,os
pre=sys.argv[1]; G='three/glosy/spis.js'; s=open(G).read(); i=s.index('window.GLOSY = ')+15; D=json.loads(s[i:].rstrip().rstrip(';'))
norm=lambda t:re.sub('[„”"]','',t).strip().lower()
mapa=json.load(open('t/glosy63.json')) if os.path.exists('t/glosy63.json') else {}
nr=max([int(v[0]) for v in D['t'].values() if str(v[0]).isdigit()]+[int(q[:-4]) for q in os.listdir('three/glosy/t') if q[:-4].isdigit()])+1
B=json.load(open('t/bud18.json')) if os.path.exists('t/bud18.json') else {}
for f in sorted(glob.glob(f'glosy/out/{pre}*.json'),key=lambda q:int(re.findall(r'(\d+)\.json',q)[0])):
    q=os.path.basename(f)[:-5]; d=json.load(open(f))
    if d['r']=='18':
        shutil.copy(f'glosy/out/t/{q}.mp3',f'three/akcja/glosy/{q}.mp3')
        for t,a,l in d['L']: B[norm(t)+'|'+d['g']]=[q,round(a,2),round(l,2)]
    else:
        if q not in mapa: mapa[q]=nr; nr+=1
        n=mapa[q]; shutil.copy(f'glosy/out/t/{q}.mp3',f'three/glosy/t/{n}.mp3')
        for t,a,l in d['L']: D['t'][norm(t)+'|'+d['g']]=[n,round(a,2),round(l,2)]
open(G,'w').write(s[:i]+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n')
json.dump(mapa,open('t/glosy63.json','w')); json.dump(B,open('t/bud18.json','w'),ensure_ascii=False)
A='three/akcja/glosy/spis.js'; a=open(A).read(); a=re.sub(r'\n// Rozmowy z budowy.*','',a,flags=re.S).rstrip()+'\n// Rozmowy z budowy: tekst|płeć, plik, początek i długość.\nwindow.GLOSY_BUD18 = '+json.dumps(B,ensure_ascii=False,separators=(',',':'))+';\n'; open(A,'w').write(a)
print(len(D['t']),len(B),mapa)
