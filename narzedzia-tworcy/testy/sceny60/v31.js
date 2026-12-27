// stare krainy z kamerą gracza
const Y=gra.you;document.getElementById('hud').style.display='none';Life.d.t=11*60;const o=[];const D={};for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){const k=World.kind?World.kind(i,j):'';(D[k]??=[]).push([i,j])}
const L=ARG.split(',');for(const n of L){const q=(D[n]||[]).sort((a,b)=>Math.hypot(...a)-Math.hypot(...b))[0];if(!q){o.push(n+' brak: '+Object.keys(D));continue}Y.x=q[0]*224+(n==='centrum'?-14:3);Y.z=q[1]*224+(n==='centrum'?10:28);Y.sy=undefined;Y.y=0;Y.yaw=2.6;K(60);await new Promise(r=>setTimeout(r,300));K(40);Life.d.t=11*60;K(3);R();await S(L.indexOf(n));o.push([n,Y.x|0,Y.z|0])}
return JSON.stringify(o)
