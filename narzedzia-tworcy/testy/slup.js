// slup.js scen ziarno : szuka aut stojących w słupach, drzewach, ścianach (scen: ruch, poscig, zdarz, policja)
(async()=>{const [scen,seed,X,Z]=[process.argv[2]||'ruch',+(process.argv[3]||1),+(process.argv[4]||0),+(process.argv[5]||8)];const [b,p]=await require('./lib2')({width:300,height:200},false);await p.click('#play');await p.waitForTimeout(500);
console.log(await p.evaluate(([scen,seed,X,Z])=>{window.requestAnimationFrame=()=>0;const y=gra.you;y.x=X;y.z=Z;gra.set.zd=false;for(let i=0;i<100;i++)World.update(.1,y,gra.cam);
 const hits=new Map(),Br=Silnik.bryly;let sam=0,klatki=0;const near=Math.hypot;
 const grupy=()=>[['ruch',gra.traffic],['moje',gra.rides],['policja',City.solids],['ulica',Street.solids],['zdarz',Zdarzenia.solids],['plac',Plac.solids],['warsz',Warsztat.solids],['interw',Interwencje.auta],['wraca',Policja.wracaja.map(w=>w.p)],['budowy',Budowy.solids]];
 const check=()=>{klatki++;const seen=new Set();for(const [k,l] of grupy())for(const a of l){if(!a||!a.g||!a.g.userData.len||a.g.visible===false||seen.has(a)||Math.hypot(a.x-y.x,a.z-y.z)>95)continue;seen.add(a);const q=Br.z(a);if(q.r)continue;sam++;const t=World.tile(a.x,a.z);if(!t)continue;let zl=null;
   for(const c of t.round){if(c.plot||!c.r)continue;const dx=c.x-q.x,dz=c.z-q.z;if(Math.abs(dx)>7||Math.abs(dz)>7)continue;const A=Math.max(0,Math.abs(dx*q.c-dz*q.s)-q.a),B=Math.max(0,Math.abs(dx*q.s+dz*q.c)-q.b),d=c.r-Math.hypot(A,B);if(d>.14){zl=['słup',c.r.toFixed(1),d];break}}
   if(!zl)for(const c of t.solid){for(const [x,z] of Br.rogi(q))if(Math.abs(x-c.x)<c.a-.25&&Math.abs(z-c.z)<c.b-.25&&!(c.h&&q.y0>c.h)){zl=['dom',c.a.toFixed(1),1];break}if(zl)break}
   if(!zl)for(const c of Br.stale(t,a.x,a.z)){if(c.o&&c.o.off||q.y0>c.y1-.28-(c.st||0)||q.y1<c.y0)continue;const s=Br.styk(q,c);if(s&&s.g>.2){zl=['rzecz '+(c.o?c.o.n:'?')+' '+c.a.toFixed(1)+'x'+c.b.toFixed(1)+' '+c.y0.toFixed(1)+'-'+c.y1.toFixed(1),'',s.g];break}}
   const id=a.__id||(a.__id=Math.random().toString(36).slice(2,7));if(zl){const h=hits.get(id)||{k,kind:a.kind||a.g.userData.car,co:zl[0]+' r'+zl[1],n:0,mx:0,x:a.x,z:a.z,v:0,t0:klatki,st:a.st,b:!!a.b,wol:a.b&&Silnik.pojazdy.wolne.has(a.b)};h.n++;h.mx=Math.max(h.mx,zl[2]);h.v=Math.max(h.v,Math.abs(a.v||0));h.ost=a.v||0;hits.set(id,h)}}};
 let zd=[];if(scen==='zdarz')zd=Object.keys(Zdarzenia.LISTA);const t0=performance.now();let n=0;
 for(;performance.now()-t0<43000&&n<9000;n++){
  if(scen==='poscig'&&n%900===0){if(City.state.E)City.endE();for(let i=0;i<8&&!City.state.E;i++)City.thief();}
  if(scen==='policja'&&n%700===0){City.crime&&City.crime(2,'t');const w=City.state.W;if(w)w.stars=2+(n/700|0)%3;}
  if(scen==='policja'&&n%700===690)City.level(0);
  if(scen==='zdarz'&&n%420===0){Zdarzenia.koniec();const k=zd[(n/420+seed*4)%zd.length|0];Zdarzenia.zacznij(k)}
  if(n%300===0){const a=n/300*1.3+seed*2;y.x=X+Math.sin(a)*22;y.z=Z+Math.cos(a)*22;y.y=0}
  y.hp=100;gra.tick(.033);if(n%8===0)World.update(.26,y,gra.cam);if(n%3===0)check();}
 return scen+' klatek '+n+' aut×pomiar '+sam+'\n'+[...hits.values()].sort((a,b)=>b.n-a.n).slice(0,22).map(h=>`[${h.k}] ${h.kind} w ${h.co} pomiarów ${h.n} głęb ${h.mx.toFixed(2)} vmax ${h.v.toFixed(1)} teraz ${h.ost.toFixed(1)} ${h.b?'fiz':'tor'}${h.wol?' WOLNE':''} ${h.x.toFixed(0)},${h.z.toFixed(0)}`).join('\n')},[scen,seed,X,Z]));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,700));process.exit(1)})
