const {chromium}=require('playwright'),fs=require('fs');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const x=await b.newContext({viewport:{width:400,height:800},hasTouch:true,isMobile:true});const p=await x.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host==='g.test'){const f=(process.env.GRA||require('path').resolve(__dirname,'../..'))+(u.pathname==='/'?'/index.html':u.pathname);return fs.existsSync(f)?r.fulfill({path:f}):r.fulfill({status:404})}if(/three/.test(u.pathname))return r.fulfill({path:__dirname+'/node_modules/three/build/three.min.js'});return r.abort()});
await p.addInitScript(()=>{window.claude={use:async n=>n==='sample'?Object.assign(async(t,o)=>({text:'Zbierz 3 grzyby\nPada deszcz\nOdwiedź las '+(o.images[0] instanceof Blob)}),{limits:async()=>({images:true})}):null}});
await p.goto('http://g.test/');await p.waitForSelector('#play');
// kartka przekrzywiona na stole + wycinanki na stole, z cieniem i szumem
const shots=await p.evaluate(()=>{const mk=f=>{const c=cv(1000,800),g=c.getContext('2d');g.fillStyle='#7a5236';g.fillRect(0,0,1000,800);for(let i=0;i<60;i++){g.fillStyle='#0000000c';g.fillRect(0,i*27%800,1000,9)}f(g);const s=g.createLinearGradient(0,0,1000,800);s.addColorStop(0,'#0000');s.addColorStop(1,'#0005');g.fillStyle=s;g.fillRect(0,0,1000,800);const d=g.getImageData(0,0,1000,800);for(let i=0;i<d.data.length;i++)if(i%4<3)d.data[i]+=(Math.random()-.5)*16;g.putImageData(d,0,0);return c};
const A=mk(g=>{g.translate(500,400);g.rotate(.05);g.drawImage(samplePhoto(),-430,-305,860,611)});const B=mk(g=>{g.drawImage(pic.dom(),80,150,330,330);g.drawImage(pic.autko(),520,120,400,210);g.drawImage(pic.kot(),540,460,300,260)});
return [A,B].map(c=>{const t=performance.now(),r=Scan.run(c,{x:0,y:0,w:1000,h:800},6),ms=performance.now()-t|0;const o=cv(1000,220),g=o.getContext('2d');g.fillStyle='#8cf';g.fillRect(0,0,1000,220);r.forEach((q,i)=>g.drawImage(q,i*170,5,160,160*q.height/q.width));return [r.length,ms,o.toDataURL(),c.toDataURL('image/jpeg')]})});
shots.forEach((s,i)=>{console.log(s[0],'szt.',s[1],'ms');fs.writeFileSync(`s${i}.png`,Buffer.from(s[2].split(',')[1],'base64'))});
fs.writeFileSync('a.jpg',Buffer.from(shots[0][3].split(',')[1],'base64'));
await p.click('#play');await p.waitForTimeout(2500);await p.screenshot({path:'n1.png'});
await p.click('#bPhoto');await p.setInputFiles('#fPic','a.jpg');await p.waitForTimeout(700);console.log('plik',await p.locator('#pieces>div').count());await p.click('#ins');await p.waitForTimeout(2500);await p.screenshot({path:'n2.png'});await p.click('#pNo');
await p.click('#bRules');await p.setInputFiles('#fRule','a.jpg');await p.waitForTimeout(700);console.log(await p.inputValue('#txt'),'|',await p.textContent('#rst'));
await b.close()})()
