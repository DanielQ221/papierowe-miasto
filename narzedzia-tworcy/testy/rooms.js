(async()=>{const L=process.argv.slice(2);const [b,p]=await require('./lib2')({width:760,height:520},false);await p.click('#play');
for(const k of L){await p.evaluate(k=>{if(Life.inside)Life.exit(true);Life.enter({kind:k,seed:.37,x:50,z:57,h:0})},k);await p.waitForTimeout(700);await p.evaluate(()=>{gra.you.dist=15;gra.frame(40);document.querySelector('#say').hidden=true;});await p.waitForTimeout(700);await p.screenshot({path:'r_'+k+'.jpg',type:'jpeg'});
const o=await p.evaluate(()=>{const e=[];for(const o of Inn.its)if(o.f.use&&!o.f.flat){const [x,z]=Inn.spot(o);const p=Inn.push(x,z,.45);if(Math.hypot(p[0]-x,p[1]-z)>.9)e.push(o.k)}return [Inn.its.length,Inn.folk.length,e.join()]});console.log(k,o.join(' | '));}
await b.close()})()
