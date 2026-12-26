// kroki.js: jazda przez świat z profilerem; które funkcje siedzą w najdłuższych krokach budowania świata
(async()=>{const init=`(${()=>{const q=JSON.parse(localStorage['pm-set']||'{}');Object.assign(q,{gfx:'slaby',v30:1,v12:1,v6:1,styl:'sa'});localStorage['pm-set']=JSON.stringify(q)}})()`;
const [b,p]=await require('./lib3')({init,vp:{width:400,height:220}});await p.waitForFunction(()=>!document.getElementById('ready').hidden,{timeout:55000});
await p.evaluate(()=>{document.getElementById('play').click();window.requestAnimationFrame=()=>0;gra.set.crime=0});await p.waitForTimeout(600);
await p.evaluate(()=>{const you=gra.you,r=City.spawn('sedan','#7a3b34',0,130,0,'',{ok:1});you.x=0;you.z=130;gra.enter(r);for(let i=0;i<60;i++){gra.tick(1/30);World.update(1/30,you,gra.cam)}window.__r=r});
const c=await p.context().newCDPSession(p);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:400});await c.send('Profiler.start');
await p.evaluate(()=>{const you=gra.you,r=window.__r;let z=130;for(let i=0;i<2400;i++){z+=.8;r.x=3;r.z=z;r.h=0;r.v=24;you.x=3;you.z=z;gra.tick(1/30);World.update(1/30,you,gra.cam);if(i%80===0)Kier.dorob()}});
const {profile:q}=await c.send('Profiler.stop');const id={},par={};q.nodes.forEach(n=>id[n.id]=n);q.nodes.forEach(n=>(n.children||[]).forEach(k=>par[k]=n.id));
const nm=n=>n.callFrame.functionName+':'+n.callFrame.url.split('/').pop()+':'+(n.callFrame.lineNumber+1);const st=i=>{const L=[];for(let k=i;k;k=par[k])L.unshift(nm(id[k]));return L};
let run=null;const R=[];q.samples.forEach((s,i)=>{const L=st(s),u=L.findIndex(x=>/^robota:|^stawiaj:/.test(x));if(u<0&&!L.some(x=>/garbage/.test(x))){if(run&&run.t>14e3)R.push(run);run=null;return}run??={t:0,m:{}};run.t+=q.timeDeltas[i];const k=u<0?'GC':L.slice(u+1).filter(x=>!/^stawiaj/.test(x)).slice(0,5).join('<');run.m[k]=(run.m[k]||0)+q.timeDeltas[i]});
R.sort((a,b)=>b.t-a.t);for(const r of R.slice(0,9))console.log((r.t/1e3).toFixed(0)+' ms: '+Object.entries(r.m).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>(v/1e3).toFixed(0)+' '+k).join(' || '));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)})
