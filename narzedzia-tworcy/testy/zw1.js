HUD(0);const y=gra.you;gra.set.przepisy=false;y.x=20;y.z=60;K(5);const out=[];
const G0=Object.keys(Fauna.GAT||{});const L=ARG?ARG.split(','):World.beasts.map(b=>b.gat).filter((v,i,a)=>a.indexOf(v)===i);
let px=0,pz=0;for(let k=0;k<400;k++){const a=k*2.4,r=20+k*.3,x=Math.cos(a)*r,z=Math.sin(a)*r;let ok=1;for(let i=-6;i<=6&&ok;i+=2)for(let j=-6;j<=6;j+=2)if(!gra.free(x+i,z+j,1)||World.wet(x+i,z+j,1)){ok=0;break}if(ok){px=x;pz=z;break}}
for(const n of L){const b=World.adopt(n,px,pz,1);if(!b){out.push(n+' brak');continue}b.h=.6;const S0=b.u.spec;let w=[];for(let q=0;q<8;q++){const a=b.h+q*Math.PI/4,D=4.2;y.x=px+Math.sin(a)*D;y.z=pz+Math.cos(a)*D;y.y=0;b.x=px;b.z=pz;b.h=.6;b.st='stoi';b.wait=99;b.v=0;let m=9;idz(a+Math.PI,60,i=>{b.wait=99;b.st='stoi';b.x=px;b.z=pz;b.h=.6;if(i>22&&i%9===0){const Y=World.y(y.x,y.z);m=Math.min(m,skora(b.g,y.x,y.z,Y+.12,Y+1.6))}});const p=Math.hypot(y.x-px,y.z-pz);w.push(m.toFixed(2)+(p<4&&Math.sin(a)*(y.x-px)+Math.cos(a)*(y.z-pz)<0?'!':''))}
 out.push(n+' cr'+b.cr.toFixed(2)+' L'+(S0.L*b.s).toFixed(2)+' '+w.join(' '));gra.S.remove(b.g);const i=World.beasts.indexOf(b);if(i>=0)World.beasts.splice(i,1)}
return out.join('\n');
