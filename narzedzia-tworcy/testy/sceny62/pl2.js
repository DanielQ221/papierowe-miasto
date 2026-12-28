// nakładanie się ciężarówki ze sprzątania na ruch uliczny; ARG x,z,sek
const [x,z,sek]=ARG.split(',').map(Number);const G=gra,Y=G.you;HUD(0);Life.d.t=11*60;Object.assign(Y,{x,z,h:0,yaw:0,y:0,by:undefined,sy:undefined});let k=0,A=null;
for(;k<50;k++){K(8);A=Plac.A;if(A&&A.M.length>2)break;}if(!A)return {brak:1};const kl=A.i+','+A.j;Plac.koniec();const Zz=Life.d.place[kl];Zz.f=1;Zz.u=Life.d.day*1440+Life.d.t;Zz.st={};for(k=0;k<40;k++){K(6);A=Plac.A;if(A&&A.R.length>1)break;}
const v=A.C.sw(17,12);Object.assign(Y,{x:v[0],z:v[1]});let n=0,min=9,wh=[],prz=0,stoi=0;const kat=(a)=>Math.atan2(Math.sin(a),Math.cos(a));
for(let i=0;i<sek*10;i++){K(3);const w=A.ek&&A.ek.auto;if(!w)continue;for(const t of G.traffic){if(!t.g.visible)continue;const dx=t.x-w.x,dz=t.z-w.z,s=Math.sin(w.h),c=Math.cos(w.h),f=Math.abs(dx*s+dz*c),l=Math.abs(dx*c-dz*s);if(f<(t.len||2.2)+4.2){min=Math.min(min,l);prz++;if(l<2.05){n++;if(wh.length<5)wh.push([t.kind||'auto',+l.toFixed(2),+f.toFixed(1),+(t.v||0).toFixed(1),w.st])}}if(f<16&&l<3&&(t.v||0)<.2)stoi++}}
return {n,min:+min.toFixed(2),prz,stoi,wh,b:A.ek&&A.ek.auto&&[A.ek.auto.bok,A.ek.auto.pas,A.dr]}
