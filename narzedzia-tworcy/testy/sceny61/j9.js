for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ,out={start:[Y.x-O,Y.z-P,Y.yaw]};K(40);
if(ARG==='1'){R();await S('start');const D=Mapa.droga(Y.x,Y.z,O-60,P-640);out.tr=[D.length,Math.round(Mapa.dlugosc(D))];out.tr2=Math.round(Mapa.dlugosc(Mapa.droga(Y.x,Y.z,57,60)));
 gra.api.city().ustawCel(O+260,P-396,'x');K(30);R();await S('mini');gra.$?0:0;document.getElementById('map').click();await new Promise(r=>setTimeout(r,500));await S('mapa');}
if(ARG==='2'){Miasto.doStarego();for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,100));}K(30);await S('stare0');out.stare=[Y.x,Y.z,Ventura.wlaczone,Pory.p,Life.near().map(q=>q[1])];R();await S('stare');const nn=Life.near().find(q=>/San/.test(q[1]));if(!nn)return JSON.stringify(out);nn[2]();for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,100));}K(30);out.nowe=[Y.x-O,Y.z-P,Ventura.wlaczone,Life.near().map(q=>q[1])];R();await S('przyst');
 Miasto.doDomu();for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,100));}K(30);out.dom=[Y.x-O,Y.z-P,Life.near().map(q=>q[1])];R();await S('dom');Life.near()[0][2]();for(let i=0;i<30;i++){await new Promise(r=>setTimeout(r,100));}K(20);out.w=[!!Life.inside,Life.door&&Life.door.kind];R();await S('srodek');Life.exit();for(let i=0;i<30;i++){await new Promise(r=>setTimeout(r,100));}K(20);out.wy=[Y.x-O,Y.z-P,!!Life.inside];
 Y.x=O+900;Y.z=P-300;K(10);out.gran=[Y.x-O,Y.z-P];}
return JSON.stringify(out)
