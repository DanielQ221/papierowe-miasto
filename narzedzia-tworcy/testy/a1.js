// a1.js: start trybu 18+, zrzuty ekranu telefonu, strzelanie do gangu
(async()=>{const [b,p]=await require('./lib2')({width:900,height:410},true,()=>{localStorage['pm-18-wejscie']=String(Date.now())});const er=[];p.on('pageerror',e=>er.push(e.message+(e.stack||'').split('\n')[1]));
const S=async(n)=>{await p.screenshot({path:'a1_'+n+'.png'})};
console.log(await p.evaluate(()=>[window.TRYB18,typeof Akcja,!!(window.Akcja&&Akcja.gotowe)]));await p.click('#play');await p.waitForTimeout(900);
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;gra.set.foot='joy';gra.set.hand='lewa';gra.layout();window.K=(n,dt=1/30)=>{for(let i=0;i<n;i++)(gra.tick(dt),Life.inside||World.update(dt,gra.you,gra.cam,60))}});
await p.evaluate(()=>{K(20);gra.context();gra.draw()});await S('start');
console.log(await p.evaluate(()=>{const g=gra;const r=[];try{const n=Ludzie.nowy('czerwoni',g.you.x+Math.sin(g.you.yaw)*14,g.you.z+Math.cos(g.you.yaw)*14,{wrogG:1});r.push(n.x,n.z,n.b0);window.N=n;K(60);r.push(n.b.st,n.cel===Walka.HERO,Walka.J.zyc)}catch(e){r.push(e.message,e.stack)}return r}));
await p.evaluate(()=>{Walka.przelacz('pistolet');Hud.celuj(true);K(12);gra.context();gra.draw()});await S('cel');
console.log(await p.evaluate(()=>{const r=[];for(let i=0;i<30&&!N.trup;i++){Walka.A.klik=1;K(6);r.push(Math.round(N.hp))}gra.context();gra.draw();return [r.join(),N.trup,Walka.J.zyc,JSON.stringify(Walka.J.bron)]}));await S('strzal');
await p.evaluate(()=>{K(40);gra.draw()});await S('po');
await p.evaluate(()=>{Hud.celuj(false);K(5);Hud.otworzKolo();K(3)});await S('kolo');await p.evaluate(()=>{Hud.zamknijKolo();Sklepy.okno('bron',{rabat:1})});await p.waitForTimeout(200);await S('sklep');
console.log(er.slice(0,6));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));process.exit(1)})
