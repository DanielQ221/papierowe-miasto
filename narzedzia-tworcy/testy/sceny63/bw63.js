// bw63: widok budowy i jej stref. ARG i,etap,p,sek,godz
const [i,e,p,sek,hh]=(ARG||'0,2,.5,12,11').split(',').map(Number);const G=gra,Y=G.you;HUD(0);const H0=(hh||11)*60;Life.d.t=H0;const R0=Budowy.RAM[i];
const st=Budowy.stan(i);st.e=e;st.p=p;st.u=Life.d.day*1440+Life.d.t;let A=null,k=0;
for(const t of [150,230,300]){Object.assign(Y,{x:R0[0]*t||3,z:R0[1]*t||3,h:0,yaw:0,y:0,by:undefined,sy:undefined});for(k=0;k<(t>150?45:60);k++){K(4);A=Budowy.CZ.find(q=>q.i===i);if(A&&!A.kol.length)break;await new Promise(r=>setTimeout(r,1))}if(A&&!A.kol.length)break}
if(!A)return {brak:1,i};
const v=A.sw(0,20);Object.assign(Y,{x:v[0],z:v[1],h:A.h+Math.PI});for(let j=0;j<(sek||4)*3;j++){K(10);Life.d.t=H0}
const S3=async(n,a,b,h,ta,tb,th)=>{const q=A.sw(a,b),w=A.sw(ta,tb);Z(q[0],A.yb+h,q[1],w[0],A.yb+th,w[1]);await S(n)};
await S3('0',6,25,9,-1,0,2);await S3('1',9,10,4.5,12,-4,.8);await S3('2',-8,8,5,-12.5,-3,.8);await S3('3',7.8,8.6,2.6,12.2,6.6,.9);
return {i,typ:A.typ,L:A.L.length,xz:[A.x|0,A.z|0],h:+A.h.toFixed(2),maly:A.maly,q:Jakosc.q.rosliny}
