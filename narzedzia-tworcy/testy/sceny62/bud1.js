// ARG: i,etap,p  : zdjęcia budowy na danym etapie
const [i,e,p,sek]=(ARG||'7,0,.5,4').split(',').map(Number);const G=gra,Y=G.you;HUD(0);Life.d.t=11*60;const R=Budowy.RAM[i];
const x0=R[0]*150,z0=R[1]*(R[1]>0?130:158);Object.assign(Y,{x:x0||3,z:z0||3,h:0,yaw:0,y:0,by:undefined,sy:undefined});const st=Budowy.stan(i);st.e=e;st.p=p;st.u=Life.d.day*1440+Life.d.t;
let A=null,k=0;for(;k<60;k++){K(4);A=Budowy.CZ.find(q=>q.i===i);if(A&&!A.kol.length)break;}
if(!A)return {brak:1,k,m:st.m,CZ:Budowy.CZ.map(q=>[q.i,q.e])};
const v=A.sw(0,20);Object.assign(Y,{x:v[0]+0,z:v[1],h:A.h+Math.PI});for(let j=0;j<(sek||4)*3;j++){K(10);Life.d.t=11*60}
const S3=async(n,a,b,h,ta,tb,th)=>{const q=A.sw(a,b),w=A.sw(ta,tb);Z(q[0],A.yb+h,q[1],w[0],A.yb+th,w[1]);await S(n)};
await S3('a',14,27,9,-1,-1,2.5);await S3('b',-15,24,4,-3,2,2.5);
return {k,i,e:A.e,typ:A.typ,ile:A.im?A.im.count+'/'+A.X.length:'-',L:A.L.length,R:A.R.length,xz:[A.x,A.z],tri:gra.perf&&0}
