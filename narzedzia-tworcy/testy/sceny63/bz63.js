// bz63: budowa z bliska, oczami gracza. ARG i,etap,p,sek,godz
const [i,e,p,sek,hh]=(ARG||'0,2,.5,20,11').split(',').map(Number);const G=gra,Y=G.you;HUD(0);const H0=(hh||11)*60;Life.d.t=H0;const R0=Budowy.RAM[i];
const x0=R0[0]*150,z0=R0[1]*(R0[1]>0?130:158);Object.assign(Y,{x:x0||3,z:z0||3,h:0,yaw:0,y:0,by:undefined,sy:undefined});const st=Budowy.stan(i);st.e=e;st.p=p;st.u=Life.d.day*1440+Life.d.t;
let A=null,k=0;for(;k<60;k++){K(4);A=Budowy.CZ.find(q=>q.i===i);if(A&&!A.kol.length)break;}if(!A)return {brak:1};
const v=A.sw(0,20);Object.assign(Y,{x:v[0],z:v[1],h:A.h+Math.PI});for(let j=0;j<(sek||4)*3;j++){K(10);Life.d.t=H0}
const S3=async(n,a,b,h,ta,tb,th)=>{const q=A.sw(a,b),w=A.sw(ta,tb);Z(q[0],A.yb+h,q[1],w[0],A.yb+th,w[1]);await S(n)};
await S3('0',9,24,7.5,-2,0,2);await S3('1',-13,13.6,4.6,-2,3,1);await S3('2',13,10,4,3,3,.8);await S3('3',0,12.5,2.4,-6,6,1);await S3('4',5,12,2.6,3,5,1);await S3('5',-3,14,9,-1,0,5);
return {typ:A.typ,L:A.L.length,xz:[A.x|0,A.z|0],h:A.h,ber:Rozm.DRZEWA?.length}
