# dokłada nagrania z gen65.py do spisów gry: dolacz65.py folder_out folder_gry ; pliki w<n>.json i t/w<n>.mp3
import sys,json,glob,re,shutil,os
O,R=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'
norm=lambda t:re.sub('[„”"]','',t).strip().lower()
Z,A={},{}
for f in sorted(glob.glob(O+'w*.json'),key=lambda f:int(re.search(r'w(\d+)\.json$',f).group(1))):
    m=re.search(r'w(\d+)\.json$',f).group(1); s=json.load(open(f)); ak=s['gdzie'].startswith('akcja'); shutil.copy(O+f't/w{m}.mp3',R+s['gdzie']+f'/w{m}.mp3')
    for t,od,ile in s['L']: (A if ak else Z)[norm(t)+'|'+s['im']]=[('../../akcja/glosy/' if ak else '')+'w'+m,round(od,2),round(ile,2)]
j=lambda d:json.dumps(d,ensure_ascii=False,separators=(',',':'))
for plik,d in ((R+'glosy/spis65.js',Z),(R+'akcja/glosy/spis65.js',A)):
    open(plik,'w').write('// Spis nagrań z wersji 6.5: tekst|kto: [plik, początek, długość]. Robi go narzedzia-tworcy/glosy/dolacz65.py.\nObject.assign(window.GLOSY.t, '+j(d)+');\n'); print(plik,len(d))
