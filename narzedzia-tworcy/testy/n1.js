(async()=>{const [b,p]=await require('./lib2')({width:400,height:300},false);await p.click('#play');
const r=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const g=gra,y=g.you,K=c=>dispatchEvent(new KeyboardEvent('keydown',{code:c,key:c})),U=c=>dispatchEvent(new KeyboardEvent('keyup',{code:c,key:c})),S=()=>JSON.stringify(Stats.s.bad)+' cross'+Stats.s.cross+' look'+Stats.s.look,run=(n,f)=>{for(let i=0;i<n;i++){f&&f();g.tick(.03)}},o={};
const go=(x,z,yaw,n)=>{y.x=x;y.z=z;y.yaw=yaw;y.touch=performance.now()+1e9;run(20);K('KeyW');run(n,()=>y.yaw=yaw);U('KeyW')};const H=Math.PI/2;
const until=w=>{let i=0;while(Light.walk(0)!==w&&i++<2000)g.tick(.03);};
y.x=-40;y.z=20;until('r');until('g');go(-8,24,H,75);o.zielone=S();until('g');until('m');until('r');go(-8,24,H,75);o.czerwone=S();run(400);go(-8,52,H,75);o.pasy=S();run(400);go(-8,40,H,75);o.pozaPasami=S();run(400);go(-46,-30,H,75);o.strefa=S();
// jazda strzałkami bez pomocy
g.G.world.cars=0;g.set.help=false;const car=g.rides.find(r=>r.kind==='auto');const drv=(n,x,z,h,ticks,extra)=>{const b=JSON.stringify(Stats.s.bad);if(!y.car)g.enter(car);run(330);car.x=x;car.z=z;car.h=h;car.v=0;K('KeyW');let mx=0;run(ticks,()=>{mx=Math.max(mx,car.v*3.6);extra&&extra()});U('KeyW');const a=Stats.s.bad,q=JSON.parse(b);o[n]=Object.keys(a).filter(k=>a[k]!==q[k])+' @'+[car.x|0,car.z|0,mx|0];car.v=0};
const E=Math.PI/2;drv('prawa krotko',-70,78.5,E,75);drv('lewa',-70,73.5,E,90);drv('strefa',-40.5,-66,0,110);drv('stop',40.5,34,Math.PI,120);drv('chodnik',-70,82.2,E,110);drv('za szybko',-70,78.5,E,210);drv('rondo zle',9,9,-E*1.5,45,()=>car.h=Math.atan2(-car.z,car.x));
g.set.help=true;drv('POMOC 50 pasem',-70,75,E,330);o.pasOff=(car.z-76).toFixed(2);drv('POMOC strefa',-40.5,-66,0,250);
// skręt: lewo ma zwiększać kąt (w lewo z punktu widzenia kierowcy)
car.x=-70;car.z=78.5;car.h=E;car.v=8;K('ArrowLeft');run(12);U('ArrowLeft');o.lewoZ=car.z<78.5?'w lewo OK':'ZLE';car.v=0;K('ArrowDown');run(40);U('ArrowDown');o.wstecz=(car.v*3.6).toFixed(1);
// za miastem: 90 i znak
drv('las 90',2.5,-120,Math.PI,330);o.limit=Road.limit(car.x,car.z);o.kraina=World.at(car.x,car.z);
return o});console.log(JSON.stringify(r,null,1));await b.close()})()
