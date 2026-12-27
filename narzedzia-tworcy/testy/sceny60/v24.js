// 18+: walka i celowanie z kamerą gracza
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ,A=Walka.A;Y.x=O-14;Y.z=P+10.4;Y.h=.6;Y.yaw=.6;K(60);const mk=(x,z)=>{const q=gra.api.person(someone(Math.random,'Rywal'),x,z,'Rywal',['Hej']);q.tmp=1;gra.api.npcs.push(q);return q};
const q=mk(Y.x+Math.sin(.6)*1.7,Y.z+Math.cos(.6)*1.7);q.hpM=q.hp=60;for(let i=0;i<34;i++){if(i%9===0)A.klik=1;K(1)}R();await S('a');for(let i=0;i<200&&!q.down&&!q.tum;i++){if(i%9===0)A.klik=1;K(1)}K(8);R();await S('b');K(40);
Walka.J.bron.pistolet={m:12,z:40};Walka.przelacz('pistolet');K(20);const w=mk(Y.x+Math.sin(.6)*8,Y.z+Math.cos(.6)*8);Hud.celuj(true);K(25);R();await S('c');A.spust=1;A.klik=1;K(4);R();await S('d');A.spust=0;Hud.celuj(false);
return JSON.stringify({down:!!(q.down||q.tum),hp:w.hp,dist:Y.dist})
