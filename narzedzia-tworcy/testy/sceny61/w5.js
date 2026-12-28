// w5: uderzenia bez okrzyków: 3 minuty bicia w ludzi i gracza różną siłą; liczy wypowiedzi
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you;Object.assign(Y,{x:5376-14,z:5376+10.4,sy:undefined});K(60);const L=gra.npcs.filter(n=>n.u&&n.u.kind==='human').slice(0,6);const o={ludzi:L.length,uderzen:0},t0=gra.T;
for(let i=0;i<900;i++){K(6);if(i%2===0){const n=i%6===0?Y:L[i%L.length],k=[1,1,2,0,2,3,1,4][i%8];if(n){if(n!==Y){n.x=Y.x+2;n.z=Y.z+1}Dzwiek.uraz(n,{klasa:k,gdzie:['reka','tulow','noga','glowa'][i%4]});o.uderzen++}}if(i%60===0)await new Promise(r=>setTimeout(r,8))}
o.sek=Math.round(gra.T-t0);const G=Dzwiek.log.filter(q=>q.wynik==='gra');o.wypowiedzi=G.length;o.bolowe=G.filter(q=>/ból/.test(q.kat)).map(q=>q.t+' '+q.tekst);o.inne=[...new Set(G.filter(q=>!/ból/.test(q.kat)).map(q=>q.kat+': '+q.tekst))].slice(0,8);const W={};Dzwiek.log.filter(q=>q.kat==='ból').forEach(q=>W[q.wynik]=(W[q.wynik]||0)+1);o.ciche=W;return JSON.stringify(o)
