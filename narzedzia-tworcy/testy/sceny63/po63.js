// po63: miejsca polskiego życia: ARG numery z Polska.SPIS, przecinki; dzień i godzina po dwukropku
const G=gra,Y=G.you,[L,dn='6',hh='13']=ARG.split(':'),o=[];Life.d.day=+dn;Life.d.t=hh*60;HUD(0);let i=0;
for(const nr of L.split(',').map(Number)){const s=Polska.SPIS[nr],a=Math.sin(s.h),c=Math.cos(s.h);Object.assign(Y,{x:s.x+a*6+c*4.5,z:s.z+c*6-a*4.5,y:0,by:undefined,sy:undefined,h:s.h+3.14});for(let k=0;k<70;k++){World.update(.05,Y,G.cam,60);const e=World.tile(s.x,s.z);if(e&&e.gotowe&&k>14)break;await new Promise(r=>setTimeout(r,2))}
Pogoda.odRazu&&Pogoda.odRazu('slonce');K(60);const m=Polska.M.find(q=>q.nr===nr);o.push(nr+' '+s.k+' '+(m?'jest':'BRAK')+' ludzi '+(m?m.L.length:0)+' kol '+(m&&m.kol?m.kol.L.length:'-')+' wys '+World.y(s.x,s.z).toFixed(2)+' brzegi '+[[-3,-2],[3,-2],[-3,2],[3,2]].map(q=>m?World.y(...m.sw(...q)).toFixed(2):'').join());
const r=s.k==='bar'?11:s.k==='podworko'?10.5:8.5;Z(s.x+a*r+c*r*.45,World.y(s.x,s.z)+4.6,s.z+c*r-a*r*.45,s.x,World.y(s.x,s.z)+1.1,s.z);await S(''+i++)}
return o.join('\n')
