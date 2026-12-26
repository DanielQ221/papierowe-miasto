(async()=>{const [b,p]=await require('./lib2')({width:760,height:520},false);await p.click('#play');await p.waitForTimeout(800);
const [A,B]=[+process.argv[2],+process.argv[3]];
for(let m=A;m<=B;m++){const r=await p.evaluate(async m=>{const Y=gra.you;if(Y.car)Y.car=null;City.card.story=m;const M=MISSIONS[m],c0=Life.d.coin;Object.assign(Y,{x:M.at[0],z:M.at[1],y:0});gra.tick(.05);const n=City.nearby().sort((a,b)=>a[0]-b[0])[0];if(!n||n[1]!=='Misja!')return m+' brak przycisku '+(n&&n[1]);n[2]();for(let i=0;i<6;i++){const q=document.querySelector('#life .wide');if(q&&!document.querySelector('#life').hidden)q.click()}
 const log=[];let last='';for(let i=0;i<9000&&Story.on;i++){const R=Story.run,s=R.s;if(R.wait&&s&&s.fly){await new Promise(r=>setTimeout(r,60));if(i>200)break;continue}const T=Story.tgt()||City.tgt();
  if(R.i!==last){last=R.i;log.push(Object.keys(s||{})[0]+(R.n?R.n:''))}
  if(s.veh){if(Y.car!==R.veh)gra.enter(R.veh)}
  else if(s.job){const C=City.state.CR,J=City.state.R;if(!J)break;if(Y.car)Y.car=null;if(T&&i%20===0){Y.x=T[0]+.8;Y.z=T[1]+.5}if(J.fl&&!J.st&&i%5===0){const h=City.nearby()[0];if(h&&h[1]==='Gaś!')h[2]();else{Y.x=J.o.x+1;Y.z=J.o.z+2}}if(C&&!C.fall&&Math.abs(C.off)<.6&&i%3===0)City.letGo()}
  else if(s.race||s.tail||s.chase){const c=Y.car;if(s.race&&R.count<=0&&R.P){const V=13.2*.05;R._k=(R._k||0)+V/2;const q=R.P[Math.min(R.P.length-1,R._k|0)];if(!q){log.push('nan');break}c.x=Y.x=q[0];c.z=Y.z=q[1];c.v=13}else if(!s.race){const e=City.state.E;if(e){const h=e.a.h,d=s.tail?22:8;c.x=Y.x=e.a.x-Math.sin(h)*d;c.z=Y.z=e.a.z-Math.cos(h)*d;c.v=8}}}
  else if(s.lose){const W=City.state.W;if(W&&W.cops.length>1&&i%200===0){Y.car.x=Y.x=-Y.x;Y.car.z=Y.z=-Y.z}}
  else if(s.rings){const q=R.bits[R.k];if(q){Y.car.x=Y.x=q.x;Y.car.z=Y.z=q.z;Y.car.alt=Y.car.up=q.y}}
  else if(T&&i%10===0){if(Y.car&&(s.drops||s.get||s.foot))Y.car=null;const o=Y.car||Y;o.x=Y.x=T[0]+.4;o.z=Y.z=T[1]+.4;if(Y.car){Y.car.alt=Y.car.up=0}}
  gra.tick(.05)}
 return m+' '+M.n+' | '+log.join('>')+' | '+(Story.on?'STOI '+Story.text:'koniec')+' | story='+City.card.story+' +'+(Life.d.coin-c0)+' | '+document.querySelector('#say').textContent.slice(0,80)},m);console.log(r);await p.waitForTimeout(1900);await p.evaluate(()=>{const x=document.querySelector('#life [data-x]');x&&x.click()});}
await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)})
