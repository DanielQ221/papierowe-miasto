(async()=>{const [b,p]=await require('./lib2.js')({width:412,height:760},true);let i=0;const s=()=>p.screenshot({path:`e${i++}.png`});await p.click('#play');await p.waitForTimeout(200);
await p.evaluate(()=>{Object.assign(gra.you,{x:-20,z:36,by:undefined});document.querySelector('#bPhoto').click();document.querySelector('#demo').click()});await p.waitForTimeout(200);await p.click('#ins');
for(let k=0;k<4;k++){await p.evaluate(k=>{const y=gra.you;y.x=-24+k*4;y.z=k?37:42;y.yaw=0;gra.frame(3)},k);await p.click('#pOk');await p.waitForTimeout(40)}
await p.evaluate(()=>{const y=gra.you;Object.assign(y,{x:-16,z:33,yaw:-.5,cd:0,dist:14,pitch:.3});gra.frame(20);y.yaw=.35;y.touch=performance.now()+1e9;gra.frame(4);document.getElementById('say').hidden=true});await p.waitForTimeout(200);await s();
await p.evaluate(()=>{const y=gra.you,c=gra.rides.find(r=>r.kind==='own');c.x=2.5;c.z=60;gra.enter(c);c.h=Math.PI;c.v=8;y.yaw=Math.PI+.5;y.cd=0;gra.frame(8);document.getElementById('say').hidden=true});await p.waitForTimeout(120);await s();
await b.close()})()
