// ds63: skład z bliska. ARG k,sek  (k: 0 Stare Miasto, 1 San Ventura)
const [i,sek]=(ARG||'0,8').split(',').map(Number);const G=gra,Y=G.you;HUD(0);Life.d.t=660;const s=Dostawy.SKLADY[i],m=s.M[0];
Object.assign(Y,{x:m[0]+(i?0:-20),z:m[1]+(i?16:0),h:0,yaw:0,y:0,by:undefined,sy:undefined});
let A=null,k=0;for(;k<60;k++){K(4);A=Dostawy.CZ[0];if(A&&!A.kol.length)break;}if(!A)return {brak:1,zap:Dostawy.zapis(),d:s.M.map(q=>Budowy.dobre(q[0],q[1],q[2]))};
const v=A.sw(-2,15);Object.assign(Y,{x:v[0],z:v[1],h:A.h+Math.PI});for(let j=0;j<(sek||8)*3;j++){K(10);Life.d.t=660}
const S3=async(n,a,b,h,ta,tb,th)=>{const q=A.sw(a,b),w=A.sw(ta,tb);Z(q[0],A.yb+h,q[1],w[0],A.yb+th,w[1]);await S(n)};
await S3('0',2,30,13,-1,-1,1);await S3('1',-15,4,5,-4,-7,1);await S3('2',4,6,3.4,12,-6,3);await S3('3',5,9.5,2.4,13,4,.8);await S3('4',-2,3,2.6,-6,-8,1);await S3('5',4,18,3,-5,8,1);
return {xz:[A.x,A.z,A.h],L:A.L.map(n=>n.name),H:A.H.map(k=>+k.v.toFixed(1)),tr:A.tr&&[A.tr.st,+A.tr.s.toFixed(1),A.tr.u.kip.lad],zap:Dostawy.zapis(),par:A.par.map(r=>r.kind+' '+Math.round(r.x)+','+Math.round(r.z))}
