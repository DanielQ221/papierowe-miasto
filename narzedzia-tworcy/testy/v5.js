// układ: node v5.js W H touch
(async()=>{const [W,H,T]=[+process.argv[2],+process.argv[3],process.argv[4]==='1'];const [b,p]=await require('./lib2')({width:W,height:H},T);await p.click('#play');await p.waitForFunction(()=>Tex.done,null,{timeout:25000});const n=W+'x'+H,shot=async s=>{await p.waitForTimeout(500);await p.screenshot({path:`m_${n}_${s}.jpg`,type:'jpeg'})};
await p.evaluate(()=>{gra.set.crime=2;Object.assign(gra.you,{x:-8,z:0});const r=gra.rides.find(r=>r.kind==='sport'&&!r.sale);r.x=gra.you.x=0;r.z=gra.you.z=-50;gra.enter(r);City.crime(4,'Policja chce cię zatrzymać! Zwolnij.',null,true);for(let i=0;i<190;i++){r.v=14;gra.you.x=r.x=2.5;gra.you.z=r.z=-70+i*.7;r.h=0;gra.tick(.05)}});
console.log(n,await p.evaluate(()=>{const R=s=>{const e=document.querySelector(s);if(!e||e.hidden)return s+' -';const r=e.getBoundingClientRect();return `${s} ${r.x|0},${r.y|0},${r.width|0}x${r.height|0}`};const W=City.state.W;return ['#wallet','#bPhone','#bRadio','#task','#say'].map(R).join(' | ')+' | gw '+(W&&W.stars)+' cops '+(W&&W.cops.length)+' air '+!!(W&&W.air)+' blok '+(W&&W.blocks.length)}));
await shot('poscig');
await p.evaluate(()=>{City.clear();if(gra.you.car)gra.leave();City.phone()});await shot('tel');
await p.evaluate(()=>{Story.menu()});await shot('misje');
await p.evaluate(()=>{City.map&&City.map()});await shot('mapa');await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)})
