// br63: zbliżenia robotników. ARG i,etap,sek,od,ile
const [i,e,sek,od,ile]=(ARG||'0,2,10,0,12').split(',').map(Number);const G=gra,Y=G.you;HUD(0);const H0=11*60;Life.d.t=H0;const R0=Budowy.RAM[i];
const st=Budowy.stan(i);st.e=e;st.p=.5;st.u=Life.d.day*1440+Life.d.t;let A=null,k=0;
for(const t of [150,230,300]){Object.assign(Y,{x:R0[0]*t||3,z:R0[1]*t||3,h:0,yaw:0,y:0,by:undefined,sy:undefined});for(k=0;k<(t>150?45:60);k++){K(4);A=Budowy.CZ.find(q=>q.i===i);if(A&&!A.kol.length)break;await new Promise(r=>setTimeout(r,1))}if(A&&!A.kol.length)break}
if(!A)return {brak:1,i};const v=A.sw(0,20);Object.assign(Y,{x:v[0],z:v[1],h:A.h+Math.PI});for(let j=0;j<sek*3;j++){K(10);Life.d.t=H0}
const o=[];for(let q=0;q<ile;q++){const n=A.L[od+q];if(!n)break;K(7);Life.d.t=H0;const y=n.g.position.y;let a=n.h+.75,r=2.3;Z(n.x+Math.sin(a)*r,y+1.35,n.z+Math.cos(a)*r,n.x+Math.sin(n.h)*.35,y+.62,n.z+Math.cos(n.h)*.35);await S(''+q);o.push(od+q)}
return {i,typ:A.typ,L:A.L.length,o}
