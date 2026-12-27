for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ,A=Walka.A,J=Walka.J;J.zyc=100;Y.x=O-14;Y.z=P+10.4;Y.h=Y.yaw=.6;K(60);const q=gra.api.person(someone(Math.random,'Rywal'),Y.x+Math.sin(.6)*1.5,Y.z+Math.cos(.6)*1.5,'Rywal',['Hej']);q.tmp=1;gra.api.npcs.push(q);q.hpM=q.hp=300;const o=[];
for(let i=0;i<100;i++){if(i%9===0)A.klik=1;const t0=performance.now(),cz=Akcja.czas;K(1);o.push([i,+cz.toFixed(2),performance.now()-t0|0,+gra.api.T.toFixed(2),!!A.wr,q.hp|0,A.klik,gra.hero.u.ak&&gra.hero.u.ak.cios?gra.hero.u.ak.cios.k:'-'].join(' '))}
return o.join('\n')
