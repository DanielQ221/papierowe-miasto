const NAZ="e1_";
(async()=>{const [b,p]=await require("./lib2")({width:900,height:410},true,()=>{localStorage["pm-18-wejscie"]=String(Date.now())});const er=[];p.on("pageerror",e=>er.push(e.message+(e.stack||"").split("\n")[1]));
const S=async(n)=>{await p.screenshot({path:NAZ+n+".png"})};await p.tap("#play");await p.waitForTimeout(700);
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;gra.set.hand="lewa";gra.set.crime=0;Walka.J.niesm=1;gra.layout();document.getElementById("hud").style.display="none";window.K=(n,dt=1/30)=>{for(let i=0;i<n;i++){gra.tick(dt*Akcja.czas);Life.inside||World.update(dt,gra.you,gra.cam,60)}};window.Z=(x,y,z,tx,ty,tz)=>{const c=gra.cam;c.position.set(x,World.y(x,z)+y,z);c.lookAt(tx,World.y(tx,tz)+ty,tz);c.updateMatrixWorld();gra.ren.shadowMap.needsUpdate=true;gra.draw()}});
await p.evaluate(()=>{const H=document.getElementById('hud');H.style.display='';window.R=()=>{gra.context();gra.ren.shadowMap.needsUpdate=true;gra.draw()};const J=Walka.J;J.kam=70;J.zyc=64;Life.d.coin=1250;J.bron={piesci:{m:0,z:0},kij:{m:0,z:0},pistolet:{m:15,z:90},karabin:{m:22,z:120},strzelba:{m:8,z:24},snajperka:{m:5,z:20},granat:{m:0,z:4},butelka:{m:0,z:3},wyrzutnia:{m:1,z:3}};City.jumpTo(-20,-76,Math.PI/2);K(10)});
console.log(await p.evaluate(()=>Object.keys(Bron.T).join()));
await p.evaluate(()=>{City.crime(3,'x',null,1);Zlec.start('kryjowka');Walka.przelacz('karabin');K(200);Hud.celuj(true);K(20);Walka.A.spust=1;K(3);R()});await S(1);
await p.evaluate(()=>{Walka.A.spust=0;K(5);Hud.celuj(false);Hud.otworzKolo();K(4);R()});await S(2);
await p.evaluate(()=>{Hud.zamknijKolo();City.clear();Walka.przelacz('snajperka');K(6);Hud.celuj(true);K(25);R()});await S(3);
await p.evaluate(()=>{Hud.celuj(false);K(10);Walka.przelacz('wyrzutnia');K(10);Hud.celuj(true);K(20);Walka.A.klik=1;K(14);R()});await S(4);
await p.evaluate(()=>{K(10);R()});await S(5);
await p.evaluate(()=>{Hud.celuj(false);K(60);const y=gra.you;const q=Chaos.naDrodze(y.x,y.z,0)||[y.x,y.z];const r=City.spawn('sport','#d23a2a',q[0]+3,q[1],Math.PI/2,'',{ok:1});gra.enter(r);K(20);Walka.przelacz('pistolet');gra.keys.add('ArrowUp');K(50);gra.keys.clear();R()});await S(6);
await p.evaluate(()=>{Walka.J.niesm=0;gra.leave();K(20);Walka.ja(500,{typ:'kula'});K(50);R()});await S(7);
await p.evaluate(()=>{Hud.szef(.6);K(30)});
console.log(er.slice(0,6));await b.close()})().catch(e=>{console.log("FAIL",e.message.slice(0,600));process.exit(1)})
