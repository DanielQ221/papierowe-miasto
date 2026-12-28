// dz63: wielka budowa w SV. ARG i,sek,poziom
const [i,sek,lv]=(ARG||'60,14,2').split(',').map(Number);const G=gra,Y=G.you;HUD(0);Life.d.t=660;if(lv!==undefined)Poz.w.ekipa=lv;const c=Dostawy.SVC[i-60];
Object.assign(Y,{x:c.x,z:c.z+6,h:Math.PI,yaw:0,y:0,by:undefined,sy:undefined});let A=null;for(let k=0;k<60;k++){K(4);A=Dostawy.DUZE.find(a=>a.i===i);if(A&&!A.kol.length)break;}if(!A)return 'brak';A.dT=1;
for(let j=0;j<(sek||14)*3;j++){K(10);Life.d.t=660}
const S3=async(n,a,b,h,ta,tb,th)=>{const q=A.sw(a,b),w=A.sw(ta,tb);Z(q[0],A.yb+h,q[1],w[0],A.yb+th,w[1]);await S(n)};
await S3('0',6,27,15,-1,0,1);await S3('1',-14,5,3.6,0,-3,1);await S3('2',6,13.5,3,-3,2,1);await S3('3',8,-4,3,2,-14,.8);await S3('4',-4,-3,3,-12,-8,.6);await S3('5',7,3,2.6,14,8,.8);
return {L:A.L.length,wyw:A.wyw&&A.wyw.st,place:typeof Plac.kop}
