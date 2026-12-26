// drzewo tuż przed kamerą: jak wygląda przejrzysta korona
(async()=>{const [b,p]=await require('./lib2')({width:892,height:412},true);const er=[];p.on('console',m=>{if(/shader|WebGL/i.test(m.text())&&m.type()==='error')er.push(m.text().slice(0,300))});await p.click('#play');await p.waitForTimeout(1200);
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const r=gra.rides.find(r=>r.own&&r.kind==='auto');r.x=118.5;r.z=-8;r.h=-1.57;r.g.position.set(r.x,0,r.z);r.g.rotation.y=r.h;gra.enter(r,1);gra.you.x=r.x;gra.you.z=r.z;gra.you.yaw=r.h;gra.frame(12)});
const C=[[128,-9.5],[131,-9.5],[134.5,-9.5],[137,-9.5]];for(let i=0;i<4;i++){await p.evaluate(([x,z])=>{const r=gra.you.car;r.x=x;r.z=z;r.h=-1.57;r.v=0;r.b&&r.b.wczytaj&&r.b.wczytaj();gra.you.x=x;gra.you.z=z;gra.you.yaw=-1.57;gra.frame(8)},C[i]);await p.screenshot({path:`h${i+1}.jpg`,type:'jpeg',quality:80})}
console.log('ok',er.slice(0,2));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));process.exit(1)})
