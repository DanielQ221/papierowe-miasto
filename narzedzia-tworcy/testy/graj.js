// graj.js port : trzyma otwartą grę i wykonuje polecenia (POST kod JS z p, krok, zdj, tap)
(async()=>{const http=require('http'),fs=require('fs');const port=+process.argv[2]||7001,W=+process.argv[3]||892,H=+process.argv[4]||412,touch=process.argv[5]!=='0';
const [b,p]=await require('./lib2')({width:W,height:H},touch);const er=[];p.on('pageerror',e=>er.push(e.message+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(/error|warning/.test(m.type())&&!/ERR_|GPU stall|GL Driver/.test(m.text()))er.push(m.type()+': '+m.text().slice(0,200))});
p.setDefaultTimeout(20000);
// krok n: przesuwa grę o n klatek po 1/30 s, bez rysowania poza ostatnią
const krok=async (n=30,dt=.033)=>p.evaluate(([n,dt])=>{gra.frame(n,dt)},[n,dt]);
const zdj=async f=>{await p.evaluate(()=>{gra.ren.shadowMap.needsUpdate=true;gra.ren.render(Life.scene(),gra.cam)});await p.screenshot({path:f+'.jpg',type:'jpeg',quality:80})};
const tekst=()=>p.evaluate(()=>[...document.querySelectorAll('button,#say,#sayT,.toast')].filter(e=>e.offsetParent&&getComputedStyle(e).visibility!=='hidden').map(e=>(e.id?'#'+e.id+':':'')+e.textContent.trim().slice(0,60)).filter(Boolean).join(' | '));
await (touch?p.tap('#play'):p.click('#play'));await p.waitForTimeout(1200);await p.evaluate(()=>{window.requestAnimationFrame=()=>0});await require('./pomoc')(p,krok,zdj);await krok(20);
http.createServer((q,r)=>{let s='';q.on('data',d=>s+=d);q.on('end',async()=>{try{const f=new (Object.getPrototypeOf(async()=>{}).constructor)('p','krok','zdj','tekst','er','b',s);const v=await f(p,krok,zdj,tekst,er,b);r.end((typeof v==='string'?v:JSON.stringify(v)||'')+(er.length?'\nBŁĘDY: '+er.splice(0).slice(0,6).join('\n'):'')+'\n')}catch(e){r.end('WYJĄTEK '+e.message.slice(0,600)+'\n')}})}).listen(port,()=>console.log('gotowe'));
})();
