// pościg: co skacze? node pg1.js [dt] [pieszo]
const DT=+(process.argv[2]||.033),PIE=process.argv[3]==='pieszo';
(async()=>{const [b,p]=await require('./lib2')({width:480,height:300},false);await p.click('#play');await p.waitForTimeout(500);
const r=await p.evaluate(([DT,PIE])=>{window.requestAnimationFrame=()=>0;const S=gra.S,you=gra.you;for(let i=0;i<150;i++)gra.tick(.033);
if(!PIE){const r=City.spawn('sport','#e5483a',-60,2.4,Math.PI/2,'',{ok:1});gra.enter(r);}
City.crime(3,'',null,1);const L={};const bad={};const ang=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));let T=0;const was=new Map();
const name=g=>{const u=g.userData;return u.car?'auto:'+u.car:u.kind||'?'};
const chk=()=>{const seen=new Set();const f=(g,d)=>{if(d>3)return;for(const c of g.children){const u=c.userData;if(u&&(u.car||u.kind)){if(!c.visible)continue;seen.add(c);c.updateMatrixWorld();const e=c.matrixWorld.elements,x=e[12],y=e[13],z=e[14],h=Math.atan2(e[8],e[10]);const w=was.get(c);if(w&&w.p===c.parent){const v=Math.hypot(x-w.x,z-w.z)/DT,vy=Math.abs(y-w.y)/DT,vh=ang(h,w.h)/DT;const lim=u.car?48:12;const dd=Math.hypot(x-you.x,z-you.z);if(dd<70&&c!==gra.hero.g){const k=name(c);if(v>lim){(bad[k+' v']=bad[k+' v']||[]).push([+T.toFixed(1),v|0,dd|0])}if(vy>14){(bad[k+' y']=bad[k+' y']||[]).push([+T.toFixed(1),vy|0,dd|0])}if(vh>16){(bad[k+' h']=bad[k+' h']||[]).push([+T.toFixed(1),vh|0,dd|0])}}}was.set(c,{x,y,z,h,p:c.parent})}else f(c,d+1)}};f(S,0)};
const out=[];const keys=gra.keys;for(let i=0;i<60/DT;i++){T+=DT;if(!PIE){keys.clear();keys.add('ArrowUp');const q=T%9;if(q>3&&q<4.1)keys.add('ArrowRight');if(q>7&&q<7.8)keys.add('ArrowLeft');if(T%23>19)keys.delete('ArrowUp'),keys.add('ArrowDown')}else{keys.clear();keys.add('ArrowUp');if(T%7>5.5)keys.add('ArrowRight')}
gra.tick(DT);if(i%5===0)World.update(DT*5,you,gra.cam);chk();if(i%(10/DT|0)===0){const w=City.state.W;out.push([T|0,w?w.stars+'* '+w.cops.length+' '+w.cops.map(c=>c.v.toFixed(0)+(c.no?'p':'')+'@'+(Math.hypot(c.x-you.x,c.z-you.z)|0)).join(','):'-',you.car?you.car.v.toFixed(0):'pieszo'])}if(!City.state.W&&T>5&&T%6<DT)City.crime(3,'',null,1)}
return {out,bad:Object.fromEntries(Object.entries(bad).map(([k,v])=>[k,v.length+': '+v.slice(0,8).map(q=>q.join('/')).join(' ')]))}},[DT,PIE]);
console.log(JSON.stringify(r,null,1));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));process.exit(1)})
