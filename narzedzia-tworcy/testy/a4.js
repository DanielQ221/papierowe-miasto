// a4.js: zbliżenia: strzał, upadek, krew, wybuch, płonące auto, ręce do góry
(async()=>{const [b,p]=await require('./lib2')({width:760,height:430},true,()=>{localStorage['pm-18-wejscie']=String(Date.now())});const er=[];p.on('pageerror',e=>er.push(e.message+(e.stack||'').split('\n')[1]));
const S=async(n)=>{await p.screenshot({path:'a4_'+n+'.png'})};await p.tap('#play');await p.waitForTimeout(900);
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;gra.set.hand='lewa';gra.set.crime=0;Walka.J.niesm=1;gra.layout();document.getElementById('hud').style.display='none';window.K=(n,dt=1/30)=>{for(let i=0;i<n;i++){gra.tick(dt*Akcja.czas);Life.inside||World.update(dt,gra.you,gra.cam,60)}};window.Z=(x,y,z,tx,ty,tz)=>{const c=gra.cam;c.position.set(x,World.y(x,z)+y,z);c.lookAt(tx,World.y(tx,tz)+ty,tz);c.updateMatrixWorld();gra.ren.shadowMap.needsUpdate=true;gra.draw()}});
await p.evaluate(()=>{City.jumpTo(-20,-88,Math.PI/2);K(10);const g=gra;window.N=Ludzie.nowy('czerwoni',g.you.x+6,g.you.z,{bron:'pm',stoj:1});N.wrogG=0;N.b.ct=99;N.cel=null;N.h=-Math.PI/2;Walka.J.bron.karabin={m:30,z:90};Walka.przelacz('karabin');Hud.celuj(true);K(16);const y=g.you;Z(y.x+3,1.4,y.z-5.5,y.x+3,1,y.z)});await S('1');
await p.evaluate(()=>{const y=gra.you;Walka.A.spust=1;K(2);N.x=N.dom&&N.dom[0]||N.x;Z(y.x+3,1.4,y.z-5.5,y.x+3,1,y.z)});await S('2');
await p.evaluate(()=>{const y=gra.you;for(let i=0;i<14&&!N.trup;i++)K(1);Walka.A.spust=0;K(5);Z(y.x+4,1.4,y.z-5.5,y.x+5,.8,y.z)});await S('3');
await p.evaluate(()=>{const y=gra.you;K(75);Z(N.x-1.5,1.8,N.z-3,N.x,.2,N.z)});await S('4');
console.log(await p.evaluate(()=>{const g=gra,y=g.you;Hud.celuj(false);const q=Chaos.naDrodze(y.x+12,y.z,0);window.C=City.spawn('sedan','#3f8fd2',q[0],q[1],Math.PI/2,'',{ok:1});K(4);Walka.autoRan(C,500,null);K(45);Z(C.x-4,2.4,C.z-7,C.x,1,C.z);return [C.hp,Walka.SPAL.has(C)]}));await S('5');
console.log(await p.evaluate(()=>{let i=0;for(;i<400&&!C.spalony;i++)K(1);K(5);Z(C.x-6,3,C.z-11,C.x,1.5,C.z);return i}));await S('6');
await p.evaluate(()=>{K(70);Z(C.x-4,2.4,C.z-7,C.x,1,C.z)});await S('7');
console.log(await p.evaluate(()=>{const g=gra,y=g.you;City.jumpTo(-20,-88,Math.PI/2);K(5);const n=g.npcs.find(n=>n.u.kind==='human'&&!n.buddy);n.x=y.x+4;n.z=y.z;n.hx=n.x;n.hz=n.z;Walka.przelacz('pistolet');K(2);n.x=y.x+4;n.z=y.z;y.yaw=Math.PI/2;Hud.celuj(true);for(let i=0;i<14;i++){n.x=y.x+4;n.z=y.z;K(1)}Z(y.x+2,1.4,y.z-4.6,y.x+2,1,y.z);return [n.name,n.rece>g.T,Walka.A.nad===n]}));await S('8');
console.log(er.slice(0,6));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));process.exit(1)})
