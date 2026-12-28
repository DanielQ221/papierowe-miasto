// ARG: i,czas co ile zdjęcie : sprzątanie po budowie
const [i,co,r0,k0]=(ARG||'7,25').split(',').map(Number);const G=gra,Y=G.you;HUD(0);Life.d.t=11*60;const R=Budowy.RAM[i];
Object.assign(Y,{x:R[0]*150||3,z:R[1]*(R[1]>0?130:158)||3,h:0,yaw:0,y:0,by:undefined,sy:undefined});const st=Budowy.stan(i),E=Budowy.ET(R[3]);st.e=E.sprz;st.p=0;st.st={};if(ARG.split(",")[4]){st.st.t0=+ARG.split(",")[4]}if(r0)st.st.r='1'.repeat(r0);if(k0)st.st.k=1;st.u=Life.d.day*1440+Life.d.t;
let A=null,k=0;for(;k<60;k++){K(4);A=Budowy.CZ.find(q=>q.i===i);if(A&&!A.kol.length)break;}if(!A)return {brak:1,CZ:Budowy.CZ.map(q=>[q.i,q.e])};
const v=A.sw(19,14.5);Object.assign(Y,{x:v[0],z:v[1],h:A.h+Math.PI});const LOG=[];
const S3=async(n,a,b,h,ta,tb,th)=>{const q=A.sw(a,b),w=A.sw(ta,tb);Z(q[0],A.yb+h,q[1],w[0],A.yb+th,w[1]);await S(n)};
let t=0,n=0,bl=0;const NZ=()=>{for(const q of A.L)if(!isFinite(q.x+q.z+q.g.position.y))bl++};
for(let f=0;f<6&&A.ek;f++){for(let s=0;s<co;s++){K(30);t++;NZ();Life.d.t=11*60;if(!A.ek)break}const ek=A.ek;LOG.push(t+'s '+(ek?[ek.kurs,ek.auto?ek.auto.st+'@'+ek.auto.a.toFixed(0):'-','zad '+ek.zad.filter(z=>z.ok).length+'/'+ek.zad.length,'traw '+ek.traw.ile().toFixed(2),'ros '+ek.st.s,'hds '+(ek.hs||'-'),ek.os.map(o=>o.fz+(o.wsi?'!':'')).join(',')].join(' | '):'KONIEC e='+A.e));await S3(f,16,30,11,-1,3,1);}
return {LOG,bl,e:A.e,st:JSON.stringify(st).slice(0,200),L:A.L.length}
