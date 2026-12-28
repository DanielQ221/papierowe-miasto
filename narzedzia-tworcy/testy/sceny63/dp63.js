// dp63: cała praca kierowcy. ARG k(0 SM,1 SV), wariant(id), tylkoRaz
const [i,wid]=(ARG||'0,p').split(',');const G=gra,Y=G.you,L=[];HUD(0);Life.d.t=600;const s=Dostawy.SKLADY[+i],m=s.M[0];const lg=(...a)=>L.push(a.join(' '));
Object.assign(Y,{x:m[0]+(+i?0:-24),z:m[1]+(+i?20:0),h:0,yaw:0,y:0,by:undefined,sy:undefined});let A=null;for(let k=0;k<60;k++){K(4);A=Dostawy.CZ[0];if(A&&!A.kol.length)break;}if(!A)return 'brak';
const w=Zajecia.WAR.dostawca.find(q=>q.id===wid),kasa0=Life.d.coins;City.start('dostawca',null,{w,pr:1});for(let k=0;k<4;k++)K(10);
const R0=()=>City.state.R;lg('start',!!R0(),R0()&&R0().txt,R0()&&JSON.stringify(R0().od));if(!R0())return L;const r=R0().r;lg('auto',r.kind,Math.round(r.x),Math.round(r.z));
if(Y.car!==r){Object.assign(Y,{x:r.x+2,z:r.z});G.enter(r);K(30)}lg('w aucie',Y.car===r);
const jedz=(x,z,h)=>{Object.assign(r,{x,z,h,v:0});Object.assign(Y,{x,z,h});r.g.position.set(x,World.y(x,z),z);};
const cel=()=>{const q=R0();return q&&q.tgt};const zakoncz=R0().n;
for(let kurs=0;kurs<zakoncz;kurs++){
 const Q=R0();if(!Q)break;const co=Q.od.co,b=Q.bd,M=Dostawy.MAT[co];lg('kurs',kurs,co,b.n,'cel',JSON.stringify(cel()),Q.txt);
 // pod skład
 const t0=cel();const h=A.h;const sw=(a,b)=>A.sw(a,b);const P=M.sy?[[-12.2,-6.2,-.2][M.bok]-1,-1]:M.be?[11,-2.2]:[9.4,5];const p=sw(...P);jedz(p[0],p[1],M.sy?h-Math.PI/2:M.be?h:h+Math.PI);for(let k=0;k<6;k++)K(10);let D=Dostawy.drive();lg('przycisk',D&&D.t,'txt',R0().txt);if(!D)return [...L,JSON.stringify(A.lok(r.x,r.z))];D.f();let sek=0;let shot=0;while(!r.tow&&sek<90){K(15);sek+=.5;if(sek===9&&kurs===0){const c=sw(P[0]-6,P[1]+8);Z(c[0],A.yb+4.2,c[1],p[0],A.yb+1,p[1]);await S('0')}if(sek===16&&kurs===0){const c=sw(P[0]+6,P[1]+6);Z(c[0],A.yb+3,c[1],p[0],A.yb+1.4,p[1]);await S('1')}}
 lg('zaladowane',!!r.tow,'po',sek,'s; txt',R0().txt);if(!r.tow)return L;if(kurs===0){const c=[r.x-Math.sin(r.h+.7)*7,r.z-Math.cos(r.h+.7)*7];Z(c[0],A.yb+3.4,c[1],r.x,A.yb+1.2,r.z);await S('2')}
 // na budowę: stajemy tyłem do placu
 const hb=b.i<60&&b.m?b.m[2]:0;jedz(b.x+Math.sin(hb)*3,b.z+Math.cos(hb)*3,hb);for(let k=0;k<16;k++)K(10);lg('na budowie',R0().txt);sek=0;const ile0=Dostawy.zapis().ile;
 if(M.sy){Maszyny.kipuj();while(Dostawy.zapis().ile===ile0&&sek<40){K(15);sek+=.5;if(sek===3&&kurs===0){const c=[r.x+Math.sin(r.h+2.3)*8,r.z+Math.cos(r.h+2.3)*8];Z(c[0],World.y(...c)+3.4,c[1],r.x-Math.sin(r.h)*2,World.y(r.x,r.z)+1,r.z-Math.cos(r.h)*2);await S('3')}}}
 else{const D2=Dostawy.drive();lg('przycisk',D2&&D2.t);if(!D2)return L;D2.f();while(Dostawy.zapis().ile===ile0&&sek<90){K(15);sek+=.5;if((sek===6||sek===11)&&kurs===0){const c=[r.x-Math.sin(r.h+.75)*8.5,r.z-Math.cos(r.h+.75)*8.5];Z(c[0],World.y(...c)+3,c[1],r.x-Math.sin(r.h)*3,World.y(r.x,r.z)+.8,r.z-Math.cos(r.h)*3);await S(sek===6?'3':'4')}}}
 lg('dostarczone',Dostawy.zapis().ile-ile0,'po',sek,'s');for(let k=0;k<6;k++)K(10);
}
if(R0()&&!L.some(q=>q.includes('4!'))){const c=[r.x-Math.sin(r.h+.75)*8.5,r.z-Math.cos(r.h+.75)*8.5];}
{const c=[r.x-Math.sin(r.h+.6)*9,r.z-Math.cos(r.h+.6)*9];Z(c[0],World.y(...c)+3,c[1],r.x-Math.sin(r.h)*3,World.y(r.x,r.z)+.8,r.z-Math.cos(r.h)*3);await S('5')}
lg('koniec R',!!R0(),'kasa',Life.d.coins-kasa0,'zapis',JSON.stringify(Dostawy.zapis()),'kupy',Dostawy.KUPY.map(k=>k.co+k.v.toFixed(2)).join());return L.join('\n')
