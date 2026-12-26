(async()=>{const [b,p]=await require('./lib2')({width:400,height:800},true);
await p.waitForTimeout(500);await p.screenshot({path:'x0.png'});await p.click('#play');await p.evaluate(()=>gra.frame(30));await p.waitForTimeout(300);await p.screenshot({path:'x1.png'});
console.log(await p.evaluate(()=>[document.querySelector('#act').textContent,Life.d.coin,World.mode,gra.you.x]));
await p.evaluate(()=>{gra.you.x=54;gra.frame(5)});console.log(await p.textContent('#act'));await p.click('#act');await p.waitForTimeout(1500);await p.evaluate(()=>gra.frame(20));await p.screenshot({path:'x2.png'});
console.log(await p.evaluate(()=>[Life.inside,document.querySelector('#act').textContent,Inn.its.length]));
await p.evaluate(()=>{const o=Inn.its.find(o=>o.k==='sofa'||/lozko/.test(o.k));Life.begin(Inn.its.find(o=>o.k==='sofa')||o);gra.frame(20)});await p.screenshot({path:'x3.png'});
await b.close()})()
