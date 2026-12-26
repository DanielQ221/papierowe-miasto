// br1.js : wszystkie bronie i pozy
(async()=>{const [b,p]=await require('./lib2')({width:1300,height:420},false);const er=[];p.on('pageerror',e=>er.push(e.message+(e.stack||'').split('\n')[1]));
await p.click('#play');await p.waitForTimeout(700);await p.evaluate(()=>{window.requestAnimationFrame=()=>0;for(const i of ['hud','acts','stick'])document.getElementById(i).style.display='none'});
await p.addScriptTag({url:'http://g.test/akcja/bron.js'});
await p.evaluate(()=>{const g=gra;const P={S:g.S,you:g.you,volOf:()=>1,panOf:()=>0,puff2(){}} ;Bron.start(P);const X=g.you.x,Z=g.you.z;window.L=[];const id=Object.keys(Bron.T);
 for(let i=0;i<id.length;i++){const m=human(PEOPLE[4+i%7],LUDZ);g.S.add(m);const n={g:m,u:m.userData,x:X-7+i*1.2,z:Z+3,h:Math.PI,rh:Math.PI};n.id=id[i];L.push(n);Bron.daj(n,id[i]);m.userData.ak.yaw=Math.PI;}
 window.krok=(f,n=30,v=0)=>{for(let k=0;k<n;k++)for(const q of L){const y=50;q.g.position.set(q.x,y,q.z);q.g.rotation.y=q.rh;moveHuman(q.u,1/60,v,null);f&&f(q,q.u.ak,k);Bron.czas(q,1/60);Bron.poza(q,1/60,v)}};
 window.zdj=(yaw,d,h,x0=X-.4)=>{const c=g.cam;c.position.set(x0+Math.sin(yaw)*d,50+h,Z+3+Math.cos(yaw)*d);c.lookAt(x0,50+.95,Z+3);g.ren.shadowMap.needsUpdate=true;g.draw()}});
const S=async(n)=>{await p.screenshot({path:'b1_'+n+'.png'})};
await p.evaluate(()=>{krok();zdj(Math.PI,5.6,1.3)});await S('luz');
await p.evaluate(()=>{krok((q,a)=>{a.cel=1});zdj(Math.PI*.86,5.8,1.5)});await S('cel');
await p.evaluate(()=>{for(const q of L){q.rh=q.h=Math.PI/2;q.u.ak.yaw=Math.PI/2}krok((q,a)=>{a.cel=1});zdj(Math.PI,5.6,1.3)});await S('bok');
await p.evaluate(()=>{krok((q,a)=>{a.cel=1;a.kuca=1},40);zdj(Math.PI,5.6,1.3)});await S('kuca');
await p.evaluate(()=>{krok((q,a)=>{a.cel=0;a.kuca=0},30,6.5);zdj(Math.PI,5.6,1.3)});await S('bieg');
await p.evaluate(()=>{krok((q,a)=>{a.cel=1},30);for(const q of L)if(q.u.ak.w.prz)Bron.przeladuj(q);krok(null,34);zdj(Math.PI,5.6,1.3)});await S('przel');
console.log(er.slice(0,4));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));process.exit(1)})
