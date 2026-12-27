for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ,out={},k=gra.api.keys;document.getElementById('hud').style.display='none';
const id=(x,z,h=0)=>{Y.x=O+x;Y.z=P+z;Y.sy=undefined;Y.by=undefined;Y.y=0;Y.vy=0;Y.h=h;Y.yaw=h;K(30)};
const idz=(s,yaw,skok)=>{Y.yaw=yaw;for(let i=0;i<s*30;i++){k.add('ArrowUp');if(skok&&i%25===5)k.add('Space');else k.delete('Space');K(1)}k.clear()};
const pos=()=>[+(Y.x-O).toFixed(1),+(Y.z-P).toFixed(1),+(Y.sy??-9).toFixed(2),Y.wet?1:0,+Y.y.toFixed(2)];
if(ARG==='1'){id(-60,10);idz(2.5,0,1);out.przezMurek=pos();idz(5,0);out.piasek=pos();idz(6,0);out.woda=pos();R();await S('woda');idz(4,0);out.dalej=pos();}
if(ARG==='2'){id(0,-560);out.jez0=pos();idz(1,Math.PI/2);out.jez=pos();id(-15,-650);out.wzgorze=pos();id(-103,-565);out.brzeg=pos();idz(3,Math.PI/2);out.jezioro=pos();R();await S('jez');id(-150,80);idz(4,0);out.molo=pos();idz(3,Math.PI/2);out.barierka=pos();}
if(ARG==='3'){id(-60,3);const r=gra.api.ride(car('sedan','#c8452e','',1),O-60,P+3.5,Math.PI/2,'auto');K(5);gra.api.enter(r);K(40);r.siln=1;K(10);const L=[];for(let i=0;i<360;i++){k.add('ArrowUp');K(1);if(i%60===59)L.push([+(Y.car?Y.car.v*3.6:-1).toFixed(0),+(Y.x-O).toFixed(0),+(Y.z-P).toFixed(1),Y.car&&+Y.car.g.position.y.toFixed(2)])}out.jazda=L;R();await S('auto');k.clear();k.add('ArrowDown');K(75);k.clear();out.stop=[Y.car&&+(Y.car.v*3.6).toFixed(0),+(Y.x-O).toFixed(0)];
 const c=Y.car;if(c){const g=(x,z,h)=>{c.x=O+x;c.z=P+z;c.h=h;c.v=0;c.b&&c.b.usun&&c.b.usun();c.gy=World.y(c.x,c.z)};const s=Ventura.V.odcinki[60],p=s.p[60],q=s.p[64];out.p=p;}
}
return JSON.stringify(out)
