// wsiadanie: ARG = "rodzaj,strona(1 kierowca, -1 pasażer)" – 10 klatek z ruchu
const G=gra,Y=G.you,o=[],[k,st]=ARG.split(',');HUD(0);G.set.help=false;Life.d.t=700;Pogoda.odRazu('slonce');Object.assign(Y,{x:60,z:62,y:0,by:undefined});K(4);let i=0;
const c=G.ride(car(k,'#2f6fd0',''),62.6,66,.4,'');const s=Math.sin(c.h),q=Math.cos(c.h),e=+st;const w=(dx,dz)=>[c.x+dx*q+dz*s,c.z-dx*s+dz*q];[Y.x,Y.z]=w(e*3,-1.4);K(6);
Klucze.wsiadz(c,e);o.push('wsi '+!!Y.wsi);
for(let n=0;n<10;n++){K(n<1?6:9);const [x,z]=w(e*3.3,2.3),[tx,tz]=w(e*.5,.1);R();Z(x,1.9,z,tx,1.0,tz);await S(''+n)}o.push('auto '+!!Y.car+' pas '+(Y.car&&Y.car.pasaz)+' wsi '+!!Y.wsi);return o.join(' ')
