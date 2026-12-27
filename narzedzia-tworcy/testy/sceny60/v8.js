for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ,out={},k=gra.api.keys;document.getElementById('hud').style.display='none';
const id=(x,z,h=0)=>{Y.x=O+x;Y.z=P+z;Y.sy=undefined;Y.by=undefined;Y.y=0;Y.vy=0;Y.h=h;Y.yaw=h;K(30)};
const idz=(s,yaw)=>{Y.yaw=yaw;for(let i=0;i<s*30;i++){k.add('ArrowUp');K(1)}k.clear()};
const pos=()=>[+(Y.x-O).toFixed(1),+(Y.z-P).toFixed(1),+(Y.sy??-9).toFixed(2),Y.wet?1:0,+Y.y.toFixed(2)];
if(ARG==='1'){id(-46,20);idz(3,0);out.a=pos();idz(5,0);out.b=pos();idz(5,0);out.c=pos();R();await S('w');}
else{id(-60,1);const r=gra.api.ride(car('sedan','#c8452e','',1),O-60,P+3.5,Math.PI/2,'auto');K(5);gra.api.enter(r);K(40);r.siln=1;const L=[];for(let i=0;i<300;i++){k.add('ArrowUp');K(1);r.siln=1;if(i%50===49)L.push([+(Y.car?Y.car.v*3.6:-1).toFixed(0),+(Y.x-O).toFixed(0),+(Y.z-P).toFixed(1),+r.g.position.y.toFixed(2),r.siln,r.hp,r.gz,r.st,Y.car===r,r.b&&[r.b.styk,+r.b.moc.toFixed(2),r.b.p.y-World.y(r.x,r.z)]])}out.j=L;R();await S('w');}
return JSON.stringify(out)
