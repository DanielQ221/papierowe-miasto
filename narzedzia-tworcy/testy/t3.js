const {chromium}=require('playwright'),fs=require('fs');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const x=await b.newContext({viewport:{width:400,height:800},hasTouch:true,isMobile:true});const p=await x.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host==='g.test'){const f=(process.env.GRA||require('path').resolve(__dirname,'../..'))+(u.pathname==='/'?'/index.html':u.pathname);return fs.existsSync(f)?r.fulfill({path:f}):r.fulfill({status:404})}if(/three/.test(u.pathname))return r.fulfill({path:__dirname+'/node_modules/three/build/three.min.js'});return r.abort()});
await p.addInitScript(()=>{window.claude={use:async n=>n==='sample'?Object.assign(async(t,o)=>({text:'Zbierz 3 grzyby\nPada deszcz\nOdwiedź las '+(o.images[0] instanceof Blob)}),{limits:async()=>({images:true})}):null}});
await p.goto('http://g.test/');await p.waitForSelector('#play');
await p.click('#play');await p.waitForTimeout(2500);await p.screenshot({path:'n1.png'});
await p.click('#bRules');await p.setInputFiles('#fRule','a.jpg');await p.waitForFunction(()=>/Gotowe|Nie/.test(document.querySelector('#rst').textContent),null,{timeout:30000});console.log(await p.inputValue('#txt'),'|',await p.textContent('#rst'));
await b.close()})()
