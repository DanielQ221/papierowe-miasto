h=open('sheet.html').read()
i=h.index("PEOPLE.forEach"); j=h.index("const R=new THREE")
h=h.replace('<script src="models.js"></script>','<script src="models.js"></script><script src="inside.js"></script>').replace("'#bfe6a5'","'#f3e6d8'")
i=h.index("PEOPLE.forEach"); j=h.index("const R=new THREE")
h=h[:i]+"Object.keys(FURN).forEach((n,i)=>{const k=new Kit();FURN[n].b(k,FURN[n].c[0]);pos(still(k,Mat.inkFine),-18+(i%9)*4.6,12-(i/9|0)*6.4,.35)});pos(human(PEOPLE[0],.86),-21.4,12,.4);\n"+h[j:]
open('sheet4.html','w').write(h)
s=open('sheet.js').read().replace("/sheet.html","/sheet4.html").replace("s1.png","t3.png")
s=s[:s.index("await p.evaluate(()=>look(-6")]+"await b.close()})()"
open('sheet4.js','w').write(s)
