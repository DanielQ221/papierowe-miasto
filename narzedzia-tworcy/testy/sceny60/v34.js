for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ,A=Walka.A,J=Walka.J;J.zyc=100;Y.x=O-14;Y.z=P+10.4;Y.h=Y.yaw=.6;K(60);const q=gra.api.person(someone(Math.random,'Rywal'),Y.x+Math.sin(.6)*1.5,Y.z+Math.cos(.6)*1.5,'Rywal',['Hej']);q.tmp=1;gra.api.npcs.push(q);q.hpM=q.hp=300;const o=[];
for(let i=0;i<120;i++){if(i%9===0)A.klik=1;K(1);await new Promise(r=>setTimeout(r,16));if([12,40,70,110].includes(i)){R();await S('m'+i);o.push([i,!!A.wr,+Y.yaw.toFixed(2),+Math.atan2(q.x-Y.x,q.z-Y.z).toFixed(2),+Math.hypot(q.x-Y.x,q.z-Y.z).toFixed(1)])}}
return JSON.stringify(o)
