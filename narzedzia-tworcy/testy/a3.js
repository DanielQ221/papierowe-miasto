// a2.js: strzelanina w polu; mierzy czy walka działa
(async()=>{const [b,p]=await require('./lib2')({width:900,height:410},true,()=>{localStorage['pm-18-wejscie']=String(Date.now())});const er=[];p.on('pageerror',e=>er.push(e.message+(e.stack||'').split('\n')[1]));
const S=async(n)=>{await p.screenshot({path:'a3_'+n+'.png'})};await p.tap('#play');await p.waitForTimeout(900);
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;gra.set.foot='joy';gra.set.hand='lewa';gra.set.crime=0;Walka.J.niesm=1;gra.layout();window.K=(n,dt=1/30)=>{for(let i=0;i<n;i++){gra.tick(dt*Akcja.czas);Life.inside||World.update(dt,gra.you,gra.cam,60)}};window.R=()=>{gra.context();gra.ren.shadowMap.needsUpdate=true;gra.draw()}});
await p.evaluate(()=>{City.jumpTo(-20,-88,Math.PI/2);K(10);R()});await S('miejsce');
console.log(await p.evaluate(()=>{const g=gra,r=[];window.N=[];for(let i=0;i<3;i++){const n=Ludzie.nowy('czerwoni',g.you.x+16+i*1.5,g.you.z-3+i*3,{wrogG:1});n.wrogG=1e9;N.push(n)}for(let i=0;i<10;i++){K(12);r.push(N.map(n=>n.b.st+(n.cel?'*':'')+(n.b.os?'o':'')).join(' ')+' z'+Math.round(Walka.J.zyc))}return r}));
await p.evaluate(()=>{Walka.przelacz('pistolet');Hud.celuj(true);K(14);R()});await S('cel');
console.log(await p.evaluate(()=>{const r=[];for(let i=0;i<24;i++){Walka.A.klik=1;K(5);if(i===6){R();}r.push(N.map(n=>Math.round(n.hp)).join('/')+(Walka.A.cel?'':'-'))}return [r.join(' '),Walka.J.zyc,JSON.stringify(Walka.J.bron)]}));await p.evaluate(()=>R());await S('strzal');
await p.evaluate(()=>{Hud.celuj(false);K(30);R()});await S('po');
console.log(await p.evaluate(()=>{Walka.J.zyc=100;Walka.J.bron.karabin={m:30,z:300};Walka.przelacz('karabin');Hud.celuj(true);const r=[];for(let i=0;i<40&&N.some(n=>!n.trup);i++){Walka.A.spust=1;K(6);r.push(N.map(n=>Math.round(n.hp)).join('/'))}Walka.A.spust=0;return [r.slice(-3),Walka.J.zyc,Rzeczy.L.map(q=>q.t)]}));
await p.evaluate(()=>{K(20);R()});await S('trupy');
await p.evaluate(()=>{Hud.celuj(false);Hud.otworzKolo();K(3);R()});await S('kolo');await p.evaluate(()=>{Hud.zamknijKolo();Sklepy.okno('bron',{rabat:1})});await p.waitForTimeout(200);await S('sklep');
console.log(er.slice(0,6));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));process.exit(1)})
