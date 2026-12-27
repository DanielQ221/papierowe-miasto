for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ,[h,gd,v0]=(ARG||'12').split(':'),k=gra.api.keys;Life.d.t=(+h)*60;const st=gd==='stare';if(!st){Y.x=O-40;Y.z=P+10}else{Y.x=50;Y.z=57}Y.sy=undefined;Y.yaw=st?1.4:-1.9;K(120);Life.d.t=(+h)*60;K(10);R();await S('a');
const r=City.spawn('sedan','#c0392b',st?10:O-30,st?-4:P+3,Math.PI/2*(st?1:-1),'',{ok:1});r.siln=1;Y.x=r.x+Math.cos(r.h)*1.9;Y.z=r.z-Math.sin(r.h)*1.9;K(3);gra.api.enter(r,1);for(let i=0;i<150&&Y.car!==r;i++)K(1);r.siln=1;K(40);R();await S('b');k.add('ArrowUp');K(105);R();await S('c');const vv=r.v;k.delete('ArrowUp');
return JSON.stringify({car:Y.car===r,len:r.g.userData.len,v:+vv.toFixed(1),cd:+Y.cd.toFixed(1),pitch:Y.pitch,x:r.x-O|0,z:r.z-P|0})
