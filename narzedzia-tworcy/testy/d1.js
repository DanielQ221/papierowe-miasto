(async()=>{const [b,p]=await require('./lib2.js')({width:412,height:880},true);let i=0;const s=()=>p.screenshot({path:`d${i++}.png`});await p.click('#play');await p.waitForTimeout(300);
await p.evaluate(()=>Object.assign(gra.you,{x:-20,z:36,by:undefined}));
await p.click('#bAdd');await p.waitForTimeout(150);await s();await p.click('#bPhoto');await p.click('#demo');await p.waitForTimeout(300);await p.click('#ins');await p.waitForTimeout(200);
for(let k=0;k<4;k++){await p.evaluate(k=>{const y=gra.you;y.x=-20+k*3.2;y.z=40;y.yaw=0;gra.frame(3)},k);await p.click('#pOk');await p.waitForTimeout(80)}
await p.evaluate(()=>{const y=gra.you;Object.assign(y,{x:-15,z:31,yaw:0,cd:0,dist:17,pitch:.35});gra.frame(20);document.getElementById('say').hidden=true});await p.waitForTimeout(200);await s();
console.log(await p.evaluate(()=>gra.mine.map(o=>[o.type,o.x|0,o.z|0,o.size,!!o.g])));
await p.evaluate(()=>{const c=gra.rides.find(r=>r.kind==='own');gra.enter(c);gra.pad.add('u');c.h=0;gra.frame(40);gra.pad.clear()});await p.waitForTimeout(150);await s();await p.evaluate(()=>{gra.leave();gra.frame(3)});
await p.click('#bAdd');await p.click('#bAlbum');await p.waitForFunction(()=>document.querySelectorAll('#kits button').length>50,{timeout:20000});await p.evaluate(()=>document.querySelector('#kits').scrollIntoView());await p.waitForTimeout(150);await s();
await p.evaluate(()=>[...document.querySelectorAll('#kits button')].find(b=>/Słoń/.test(b.textContent)).click());await p.evaluate(()=>gra.frame(4));await p.click('#pOk');
await p.click('#bAdd');await p.click('#bDraw');await p.waitForTimeout(100);const bb=await p.locator('#board').boundingBox();const P=(x,y)=>[bb.x+x*bb.width,bb.y+y*bb.height];const st=async l=>{await p.mouse.move(...P(...l[0]));await p.mouse.down();for(const q of l.slice(1))await p.mouse.move(...P(...q),{steps:4});await p.mouse.up()};
await st([[.35,.2],[.65,.2],[.65,.5],[.35,.5],[.35,.2]]);await st([[.4,.5],[.4,.8]]);await st([[.6,.5],[.6,.8]]);await p.click('#cols button:nth-child(5)');await p.click('#tools [data-t=fill]');await p.mouse.click(...P(.5,.35));await p.waitForTimeout(150);await s();
await p.click('#dOk');await p.waitForTimeout(300);await s();await p.click('#framed');await p.evaluate(()=>gra.frame(4));await p.click('#pOk');
await p.click('#bMenu');await p.waitForTimeout(120);await s();await p.click('#bSet');await p.waitForTimeout(120);await s();
await p.click('#o-foot button:nth-child(2)');await p.click('#sets [data-x]');await p.waitForTimeout(200);await s();
console.log(await p.evaluate(()=>gra.mine.length+' '+gra.mine.map(o=>o.type+(o.kit||''))));await p.reload();await p.waitForSelector('#play',{timeout:15000});console.log('po odswiezeniu',await p.evaluate(()=>gra.mine.map(o=>o.type+(o.kit||'')+!!o.g+(o.pet?1:0))+' '+JSON.stringify(gra.set)));
await b.close()})()
