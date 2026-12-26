const {chromium}=require('playwright'),fs=require('fs');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const run=async(name,vp,touch)=>{const x=await b.newContext({viewport:vp,hasTouch:touch,isMobile:touch});const p=await x.newPage();p.on('pageerror',e=>console.log(name,'ERR',e.message));p.on('console',m=>/error|warn/i.test(m.type())&&!/GPU stall|ERR_|net::/.test(m.text())&&console.log(name,m.text().slice(0,300)));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host==='g.test'){const f=(process.env.GRA||require('path').resolve(__dirname,'../..'))+(u.pathname==='/'?'/index.html':u.pathname);return fs.existsSync(f)?r.fulfill({path:f}):r.fulfill({status:404})}if(/three/.test(u.pathname))return r.fulfill({path:__dirname+'/node_modules/three/build/three.min.js'});return r.abort()});
await p.goto('http://g.test/');await p.waitForSelector('#play',{timeout:60000});await p.waitForTimeout(1500);await p.screenshot({path:name+'0.png'});
await p.click('#play');await p.waitForTimeout(2500);await p.screenshot({path:name+'1.png'});return p};
const p=await run('m',{width:400,height:800},true);
// symulacja ruchu ulicznego
console.log(await p.evaluate(()=>{const a=gra.traffic.map(t=>[t.x,t.z]);const tot=gra.traffic.map(()=>0);for(let i=0;i<6000;i++){const o=gra.traffic.map(t=>[t.x,t.z]);gra.tick(.03);gra.traffic.forEach((t,k)=>tot[k]+=Math.hypot(t.x-o[k][0],t.z-o[k][1]))}return JSON.stringify({dist:tot.map(Math.round),ri:gra.info().calls,tri:gra.info().triangles})}));
await p.click('#bPhoto');await p.click('#demo');await p.waitForTimeout(600);await p.screenshot({path:'m2.png'});
console.log('pieces',await p.locator('#pieces>div').count(),await p.locator('#pieces select').evaluateAll(l=>l.map(s=>s.value)));
await p.click('#ins');await p.waitForTimeout(1200);await p.screenshot({path:'m3.png'});
const n=await p.locator('#pieces>div').count();for(let i=0;i<n;i++){await p.evaluate(()=>{gra.you.x+=6;gra.you.z+=0});await p.waitForTimeout(400);await p.click('#pOk')}
await p.waitForTimeout(500);await p.evaluate(()=>{gra.you.x-=14;gra.you.z+=2;gra.you.yaw=1.2});await p.waitForTimeout(1500);await p.screenshot({path:'m4.png'});
await p.click('#bRules');await p.fill('#txt','Jest noc\nPada śnieg\nSkakanie na jednej nodze\nOdwiedź sklep\nZbierz 2 serca');await p.waitForTimeout(200);await p.screenshot({path:'m5.png'});await p.click('#useR');await p.waitForTimeout(1200);await p.screenshot({path:'m6.png'});
await p.evaluate(()=>{gra.pickups.slice().forEach(q=>{gra.you.x=q.x;gra.you.z=q.z;gra.tick(.02)});gra.you.x=16;gra.you.z=-42;gra.tick(.02)});console.log('done',await p.evaluate(()=>gra.G.done));
await p.click('#bAlbum');await p.waitForTimeout(300);await p.screenshot({path:'m7.png'});
await p.reload();await p.waitForSelector('#play',{timeout:60000});console.log('po odświeżeniu',await p.evaluate(()=>gra.mine.length));
const d=await run('d',{width:1200,height:760},false);
await d.evaluate(()=>{const r=gra.rides[0];gra.you.x=r.x-3;gra.you.z=r.z});await d.waitForTimeout(700);await d.keyboard.press('e');await d.keyboard.down('w');await d.waitForTimeout(4000);await d.screenshot({path:'d2.png'});await d.keyboard.up('w');
console.log('jazda',await d.evaluate(()=>[gra.you.x,gra.you.z,!!gra.you.car]));
for(const [i,x,z,y,q] of [[3,38,-30,3.4,.5],[4,-20,30,-.8,.45],[5,20,30,0,.7]]){await d.keyboard.press('e');await d.evaluate(([x,z,y,q])=>{Object.assign(gra.you,{x,z,yaw:y,pitch:q,dist:26,touch:performance.now()+9e9})},[x,z,y,q]);await d.waitForTimeout(1500);await d.screenshot({path:`d${i}.png`})}
await b.close()})()
