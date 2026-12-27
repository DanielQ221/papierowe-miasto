for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ;document.getElementById('hud').style.display='none';
Life.d.t=(+(ARG.split(':')[1]||11))*60;
Y.x=O+18;Y.z=P-82;Y.sy=undefined;Y.y=0;Y.yaw=2.2;K(260);
const st=()=>({aut:gra.traffic.filter(t=>t.vt).length,widoczne:gra.traffic.filter(t=>t.vt&&t.g.visible).length,v:gra.traffic.filter(t=>t.vt).map(t=>+t.v.toFixed(1)),d:gra.traffic.filter(t=>t.vt).map(t=>+Math.min(9,Math.abs(Road.at(t.x,t.z).off)).toFixed(1)),pieszych:Miasto.piesi.length,stany:Miasto.piesi.map(n=>n.mia.st+(n.on?'*':'')),rides:gra.rides.length,drzwi:(World.tile(Y.x,Y.z)||{doors:[]}).doors.length,jobs:World.jobs,sw:Miasto.stan,npc:0});
const A=st();const V=(x,y,z,a,b,c)=>{const cam=gra.cam;cam.clearViewOffset();cam.position.set(O+x,y,P+z);cam.lookAt(O+a,b,P+c);cam.updateMatrixWorld();World.update(.03,Y,cam,60);Ventura.tick(.03,Y,cam);R()};
R();await S('gra');V(22,5,-60,-8,3,-100);await S('a');K(90);V(0,14,-50,0,2,-110);await S('b');V(8,3.4,-70,-14,3,-78);await S('c');
return JSON.stringify([A,st()])
