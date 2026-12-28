// postęp budów w czasie, gdy gracza nie ma, i zapis; ARG: dni
const G=gra,Y=G.you;HUD(0);const O=[];const stan=()=>Budowy.RAM.map((r,i)=>{const s=Budowy.stan(i);return s.e+':'+s.p.toFixed(1)}).join(' ');Object.assign(Y,{x:3,z:-150,h:0,y:0,by:undefined,sy:undefined});K(120);O.push('start '+stan());
Object.assign(Y,{x:3,z:3});K(120);for(let d=0;d<6;d++){Swiat.uplynie(1440);K(60);O.push('d'+Life.d.day+' '+stan())}Life.save(true);const J=JSON.parse(JSON.stringify(Life.d.budowy));
Object.assign(Y,{x:3,z:-150});K(150);O.push('CZ '+Budowy.CZ.map(a=>a.i+':'+a.e+':'+(a.ek?'ekipa':'')));const A=Budowy.CZ.find(a=>a.i===7);let near=null;if(A&&A.wej){Object.assign(Y,{x:A.wej[0],z:A.wej[1]});K(5);near=Budowy.nearby().map(q=>q[1])}
return {O,near,pins:Budowy.pins.length,poczta:Life.d.city.mail.slice(0,3).map(m=>m.t+': '+m.b),J:JSON.stringify(J).length}
