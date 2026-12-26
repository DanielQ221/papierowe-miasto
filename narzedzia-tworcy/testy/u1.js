(async()=>{const [b,p]=await require('./lib')({width:400,height:300},false);await p.click('#play');
const r=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const g=gra,y=g.you,K=c=>dispatchEvent(new KeyboardEvent('keydown',{code:c,key:c})),U=c=>dispatchEvent(new KeyboardEvent('keyup',{code:c,key:c})),S=()=>JSON.stringify(Stats.s.bad)+' cross'+Stats.s.cross+' look'+Stats.s.look+' yield'+Stats.s.yield,run=(n,f)=>{for(let i=0;i<n;i++){f&&f();g.tick(.03)}},o={};
const go=(x,z,yaw,n)=>{y.x=x;y.z=z;y.yaw=yaw;y.touch=performance.now()+1e9;run(20);K('KeyW');run(n,()=>y.yaw=yaw);U('KeyW')};const H=Math.PI/2;
// pasy ze światłami (0,24), przejście wzdłuż x
const until=w=>{let i=0;while(Light.walk(0)!==w&&i++<2000)g.tick(.03);};
y.x=-40;y.z=20;until('r');until('g');go(-8,24,H,75);o.zielone=S();
until('g');until('m');until('r');go(-8,24,H,75);o.czerwone=S();run(400);
go(-8,52,H,75);o.pasy=S();run(400);
go(-8,40,H,75);o.pozaPasami=S();run(400);
go(-46,-30,H,75);o.strefa=S();
return [o,g.G.tasks.map(t=>t.label+t.have)]});console.log(JSON.stringify(r,null,1));
const c=await p.evaluate(()=>{const g=gra,y=g.you,K=c=>dispatchEvent(new KeyboardEvent('keydown',{code:c,key:c})),U=c=>dispatchEvent(new KeyboardEvent('keyup',{code:c,key:c})),run=(n,f)=>{for(let i=0;i<n;i++){f&&f();g.tick(.03)}},o={};const car=g.rides[0];g.traffic.forEach(t=>t.g.visible=false);
const drv=(n,x,z,h,ticks)=>{const b=JSON.stringify(Stats.s.bad);car.x=x;car.z=z;car.h=h;car.v=0;y.x=x;y.z=z;if(!y.car)g.enter(car);run(330);car.x=x;car.z=z;car.h=h;K('KeyW');run(ticks,()=>{y.yaw=h;y.touch=performance.now()+1e9});U('KeyW');const a=Stats.s.bad,q=JSON.parse(b);o[n]=Object.keys(a).filter(k=>a[k]!==q[k])+' @'+[car.x|0,car.z|0,(car.v*3.6)|0]};
const E=Math.PI/2;drv('prawa 50',-70,78.5,E,150);drv('lewa',-70,73.5,E,120);drv('strefa 50',-40.5,-66,0,130);drv('stop',40.5,34,Math.PI,110);drv('chodnik',-70,82.2,E,130);document.querySelector('#pace').click();drv('70',-70,78.5,E,150);
drv('rondo zle',2.5,11.5,E,1);car.v=0;run(300);return o});console.log(c);
const w=await p.evaluate(()=>{const g=gra,c=g.rides[0],n=g.walkers[0],[a,b]=n.zb;let i=0;while(!n.st&&i++<3000){c.x=a+2.4;c.z=b+20;c.v=0;g.you.x=c.x;g.you.z=c.z;g.tick(.03)}c.h=Math.PI;c.x=a+2.4;c.z=b+8;for(i=0;i<300&&n.st;i++){c.v=0;g.tick(.03)}const A=Stats.s.yield;i=0;while(!n.st&&i++<3000)g.tick(.03);for(i=0;i<300&&n.st;i++){if(Math.abs(n.s-2.4)<1.5){c.x=a+2.4;c.z=b+1;c.v=8}g.tick(.03)}return ['ustapienie',A,'nieustapienie',Stats.s.bad.ped]});console.log(w);
// ruch AI: prędkość, strona, czerwone
console.log(await p.evaluate(()=>{const g=gra;g.traffic.forEach(t=>t.g.visible=true);g.you.x=100;g.you.z=95;let left=0,fast=0,red=0,hit=0,n=0,rnd=0,d=g.traffic.map(()=>0);for(let i=0;i<8000;i++){const p=g.traffic.map(t=>[t.x,t.z]);g.tick(.03);g.traffic.forEach((t,k)=>{n++;d[k]+=Math.hypot(t.x-p[k][0],t.z-p[k][1]);const a=Road.at(t.x,t.z),fx=Math.sin(t.h),fz=Math.cos(t.h);if(!Road.node(t.x,t.z)&&(a.v?a.off*-fz:a.off*fx)<0)left++;if(t.v*3.6>Road.limit(t.x,t.z)+1)fast++;const R=Math.hypot(t.x,t.z);if(R<15&&(t.x*fz-t.z*fx)/R>.5)rnd++;for(const [x,z,v] of ZEBRA){const A=v?t.x-x:t.z-z,B=v?p[k][0]-x:p[k][1]-z;if(A*B<0&&Math.abs(v?t.z-z:t.x-x)<5&&Light.car(v)==='r')red++}for(const w of g.walkers)if(w.st&&Math.abs(w.s)<5&&Math.hypot(w.x-t.x,w.z-t.z)<1.3)hit++})}return {left,fast,red,rnd,hit,n,d:d.map(Math.round)}}));
await b.close()})()
