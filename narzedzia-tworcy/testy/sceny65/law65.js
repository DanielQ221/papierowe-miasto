// czy ławki i przystanki są twarde
const G=gra,Y=G.you,o=[];HUD(0);const go=async(x,z)=>{Object.assign(Y,{x,z,y:0,by:undefined});for(let i=0;i<60;i++){World.update(.05,Y,G.cam,60)}K(3);await new Promise(r=>setTimeout(r,200));for(let i=0;i<40;i++)World.update(.05,Y,G.cam,60);K(2)};
const pr=(n,x,z,ry)=>{const s=Math.sin(ry),c=Math.cos(ry),w=(u,v)=>{const X=x+c*u+s*v,Z=z-s*u+c*v,p=G.api.push(X,Z,.3,null,World.y(X,Z));return Math.hypot(p[0]-X,p[1]-Z).toFixed(2)};o.push(n+' srodek '+w(0,0)+' lawka '+w(0,-.28)+' szyba '+w(0,-.6)+' slupek '+w(1.6,.6)+' przed '+w(0,.7)+' y '+World.y(x,z).toFixed(2))};
for(const i of [0,1,5]){const p=Miasto.PRZYSTANKI[i];await go(p[1]+Math.sin(p[3])*3,p[2]+Math.cos(p[3])*3);pr('SV '+p[0],p[1],p[2],p[3])}
{let n=0;for(const l of VENTURA.lawki){if(n++>2)break;await go(5376+l[0]+Math.sin(l[3])*2,5376+l[2]+Math.cos(l[3])*2);pr('SV lawka',5376+l[0],5376+l[2],l[3])}}
await go(46.6,58);const T=World.tile(46,56);for(const q of (T.kr||[]).filter(q=>/lawka|przystanek/.test(q.n)).slice(0,6))pr('SM '+q.n,q.x,q.z,q.ry);o.push((T.kr||[]).length);return o.join('\n')
