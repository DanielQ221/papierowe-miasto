// ka63: przerwa za paletami. ARG i,co (0 zwykły przebieg, 1 donos, 2 gracz pije)
const [i,co]=(ARG||'0,0').split(',').map(Number);const G=gra,Y=G.you;HUD(0);const H0=11*60;Life.d.t=H0;const R0=Budowy.RAM[i];
const st=Budowy.stan(i);st.e=1;st.p=.5;st.u=Life.d.day*1440+Life.d.t;let A=null,k=0;
for(const t of [150,230,300]){Object.assign(Y,{x:R0[0]*t||3,z:R0[1]*t||3,h:0,yaw:0,y:0,by:undefined,sy:undefined});for(k=0;k<60;k++){K(4);A=Budowy.CZ.find(q=>q.i===i);if(A&&!A.kol.length)break;await new Promise(r=>setTimeout(r,1))}if(A&&!A.kol.length)break}
if(!A)return {brak:1};const v=A.sw(3,20);Object.assign(Y,{x:v[0],z:v[1],h:A.h+Math.PI});const C=A.kac,log=[],teksty=[];const dm=Zycie.dymek;for(let j=0;j<6;j++)K(10);
C.t=.1;let po='';const cam=()=>{const q=A.sw(15.4,10.8),w=A.sw(12,6.6);Z(q[0],A.yb+2.3,q[1],w[0],A.yb+.7,w[1])};let ns=0,T0=G.T,ost=-9;
const S2=async()=>{if(ns<9){cam();await S(''+ns);ns++}};
for(let j=0;j<900&&G.T-T0<135;j++){K(10);Life.d.t=H0;const s=C.st+'/'+(C.idzieK||0);if(s!==po){log.push((G.T-T0).toFixed(1)+' '+s);po=s;ost=G.T}
 if(C.st==='pije'&&!C.zr1&&C.t<24){C.zr1=1;await S2();if(co===1)C.donies()}if(C.st==='pije'&&!C.zr2&&C.t<12){C.zr2=1;await S2()}if(C.st==='pije'&&C.t<3&&!C.zr3){C.zr3=1;C.t=.2;await S2()}
 if(C.st==='udaje'&&!C.zr4&&C.t<11){C.zr4=1;await S2()}if(C.st==='sad'&&C.s0!==C.zr5){C.zr5=C.s0;await S2()}if(C.st==='praca'&&G.T-T0>20&&!C.zr6&&G.T-ost>4){C.zr6=1;await S2();if(!C.idzieK)break}}
return {log,os:C.os.map(n=>[n.name,n.precz||0,n.na,n.sk||0]),kie:A.kie.name,t:Life.need}
