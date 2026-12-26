# składa spis nagrań dla gry: glosy/spis.js oraz akcja/glosy (18+)
import json,os,shutil,glob,re,sys
O=__import__('os').environ.get('ROB','/tmp')+'/glosy/out/'; R=__import__('os').environ.get('GRA','../..')+'/'
os.makedirs(R+'glosy/g',exist_ok=True); os.makedirs(R+'glosy/t',exist_ok=True); os.makedirs(R+'akcja/glosy',exist_ok=True)
v=[None]*100; A={}; S0={}
rd=lambda L:[[round(a,2),round(b,2),t] for a,b,t in L]
for i in range(100):
    s=json.load(open(O+f's{i}.json')) if os.path.exists(O+f's{i}.json') else S0[str(i)]; d={'p':s['p'],'w':s['w'],'k':{k:rd(L) for k,L in s['k'].items()}}
    if s.get('r'): d['r']=s['r']
    v[i]=d; shutil.copy(O+f'g/{i}.mp3',R+f'glosy/g/{i}.mp3')
    if s.get('a'): A[i]={k:rd(L) for k,L in s['a'].items()}; shutil.copy(O+f'a/{i}.mp3',R+f'akcja/glosy/{i}.mp3')
T={}
norm=lambda t:re.sub('[„”"]','',t).strip().lower()
n=0
for f in glob.glob(O+'t*.json'):
    m=int(re.search(r't(\d+)\.json$',f).group(1)); s=json.load(open(f)); n+=1; shutil.copy(O+f't/{m}.mp3',R+f'glosy/t/{m}.mp3')
    for t,a,b in s['L']: T[norm(t)+'|'+s['g']]=[m,round(a,2),round(b,2)]
open(R+'glosy/spis.js','w').write('// Spis nagrań: v to głosy (p płeć, w wiek, r rola, k grupy okrzyków: początek, długość, tekst), t to kwestie z dialogów.\nwindow.GLOSY = '+json.dumps({'v':v,'t':T},ensure_ascii=False,separators=(',',':'))+';\n')
open(R+'akcja/glosy/spis.js','w').write('// Nagrania do trybu dla dorosłych.\nwindow.GLOSY_AKCJA = '+json.dumps(A,ensure_ascii=False,separators=(',',':'))+';\n')
print('głosy',sum(x is not None for x in v),'kwestie',len(T),'pliki t',n,'18+',len(A)); from collections import Counter; print(Counter((x['p'],x['w'],x.get('r')) for x in v))
