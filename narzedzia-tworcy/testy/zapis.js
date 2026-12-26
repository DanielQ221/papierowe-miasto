(async()=>{const [b,p]=await require('./lib2')({width:900,height:410},true);p.on('pageerror',e=>console.log('ERR',e.message));
await p.tap('#play');await p.waitForTimeout(500);
const m=()=>p.evaluate(()=>[TRYB18,Life.d.coin]);
await p.evaluate(()=>{Life.d.coin=777;Life.save?Life.save():0});await p.waitForTimeout(500);console.log('zwykła',await m());
await p.evaluate(()=>{localStorage['pm-18-wejscie']=String(Date.now())});await p.reload();await p.waitForFunction(()=>!document.getElementById('ready').hidden,{timeout:30000});console.log('18+',await m());
await p.evaluate(()=>{Life.d.coin=5555;Life.save?Life.save():0;delete localStorage['pm-18-wejscie']});await p.waitForTimeout(400);await p.reload();await p.waitForFunction(()=>!document.getElementById('ready').hidden,{timeout:30000});console.log('znów zwykła',await m());
await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)})
