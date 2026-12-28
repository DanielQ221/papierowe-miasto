const AR=JSON.parse(ARG||'[]');const G=gra,Y=G.you,o=[],zd=async()=>{G.context();R();await S();};const act=()=>document.getElementById('act').textContent;const kl=n=>{Y.howT=0;G.context();const b=[...document.querySelectorAll('#acts button')].filter(b=>!b.hidden&&b.offsetParent).find(b=>b.textContent===n);b&&b.click();return !!b};const naz=()=>[...document.querySelectorAll('#acts button')].filter(b=>!b.hidden&&b.offsetParent).map(b=>b.textContent);
K(30);Y.yaw=Y.h+2.2;Y.dist=5.5;const ob=Silnik.rzeczy.dodaj(AR[0]||'skrzynka',Y.x+Math.sin(Y.h)*1.1,Y.z+Math.cos(Y.h)*1.1,.3);K(6);G.context();o.push(naz());await zd();
o.push(kl('Podnieś'));K(14);await zd();K(30);o.push(naz(),!!Nies.N);await zd();
G.keys.u=1;G.keys.w=1;Y.auto=0;const x0=Y.x,z0=Y.z;K(24);G.keys.u=0;G.keys.w=0;o.push(['szedl',Math.hypot(Y.x-x0,Y.z-z0).toFixed(1)]);await zd();K(6);
if(AR[1]==='rzuc'){o.push(kl('Rzuć'));K(12);await zd();K(12);await zd();K(60);o.push(naz(),!!Nies.N);await zd();}
else{o.push(kl('Odłóż'));K(18);await zd();K(30);o.push(naz(),!!Nies.N);await zd();}
o.push([...Nies.porozk.keys()].map(q=>q.n));return JSON.stringify(o)
