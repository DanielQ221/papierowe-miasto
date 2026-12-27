for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ,k=gra.api.keys,cam=gra.cam;const [h]=ARG.split(':');Life.d.t=(+h)*60;Y.x=O-40;Y.z=P+10;Y.sy=undefined;Y.yaw=-1.9;Y.h=-1.9;K(120);Life.d.t=(+h)*60;K(10);R();await S('a'+h);
const r=City.spawn('sport','#c0392b',O-30,P+3,-Math.PI/2,'',{ok:1});r.siln=1;gra.api.wAucie(r);r.siln=1;K(20);k.add('ArrowUp');K(75);k.add('ArrowLeft');K(9);R();await S('b'+h);k.clear();
return 1
