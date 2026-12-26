// każdy mebel z użyciem: bohater dochodzi od drzwi i używa go
HUD(0);const y=gra.you;const cz=ms=>new Promise(r=>setTimeout(r,ms));const o=[];Life.enter({x:y.x,z:y.z,h:0,kind:'KOMENDA',seed:1});await cz(1500);
for(const i of [...Inn.its])Inn.remove(i);for(const n of [...Inn.folk])Inn.leave(n);
const zle=[];let n=0;for(const k in FURN){const f=FURN[k];if(!f.use||f.wall)continue;for(const r of [0,1]){const it=Inn.add(k,1,-1.5,r,0);if(!it)continue;n++;const s=Inn.spot(it),p=Inn.push(s[0],s[1],.5),d=Math.hypot(p[0]-s[0],p[1]-s[1]);if(d>.12)zle.push(k+' r'+r+' '+d.toFixed(2));Inn.remove(it)}}
return 'mebli '+n+' miejsca zepchnięte: '+(zle.join(', ')||'brak');
