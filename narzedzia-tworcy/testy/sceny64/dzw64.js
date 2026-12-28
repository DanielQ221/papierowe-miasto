const G=gra,Y=G.you,o=[];Life.d.t=ARG?+ARG:800;Life.d.day=2;const seen={};const V=VENTURA.drzwi;for(const v of V){if(seen[v[0]])continue;seen[v[0]]=1;}
const WNk={};for(let q=0;q<30;q++){Object.assign(Y,{x:5362,z:5340,y:0,by:undefined});World.update(.05,Y,G.cam,60);await new Promise(r=>setTimeout(r,2))}
const T=World.tile(5362,5340);for(const n of Object.keys(seen)){const k=n;for(const s of [.12,.37,.81]){try{const d={kind:(T.doors.find(e=>e.wn===n)||{kind:'SKLEP'}).kind,wn:n};Inn.load(d.kind,s,null,Lokale.wnetrze(d))}catch(e){o.push(n+' '+s+' '+e.message.slice(0,60)+' '+(e.stack||'').split('\n')[1].trim().slice(0,70));break}}}
for(const k of Object.keys(ROOMS))for(const s of [.12,.6]){try{Inn.load(k,s)}catch(e){o.push('ROOM '+k+' '+e.message.slice(0,60));break}}
o.push('sprawdzono '+Object.keys(seen).length+' i '+Object.keys(ROOMS).length);return o.join('\n')
