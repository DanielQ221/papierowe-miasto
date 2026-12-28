// tir63: obieg wywrotki składu i wielkiej budowy. ARG 0|1|60
const i=+ARG,G=gra,Y=G.you,L=[];HUD(0);Life.d.t=660;Poz.w.ekipa=1;const c=i<60?{x:Dostawy.SKLADY[i].M[0][0],z:Dostawy.SKLADY[i].M[0][1]}:Dostawy.SVC[i-60];Object.assign(Y,{x:c.x+(i===0?-22:0),z:c.z+(i===0?0:i===1?22:8),h:Math.PI,yaw:0,y:0,by:undefined,sy:undefined});
let A=null;for(let k=0;k<60;k++){K(4);A=i<60?Dostawy.CZ[0]:Dostawy.DUZE.find(a=>a.i===i);if(A&&!A.kol.length)break;}if(!A)return 'brak';const v=A.sw(-1,17);if(i<60)Object.assign(Y,{x:v[0],z:v[1]});else{A.dT=1;const q=A.sw(9,17);Object.assign(Y,{x:q[0],z:q[1]})}
let st='',n=0,zd=0;for(let t=0;t<150;t+=.5){K(10,.05);Life.d.t=660;const w=i<60?A.tr:A.wyw;const s=w?w.st+(w.pel?'+':''):'-';if(s!==st){L.push(t.toFixed(0)+'s '+s+(w?' '+A.lok(w.x,w.z).map(q=>q.toFixed(1)):''));st=s;}
 if(w){const near=[...G.rides,...Dostawy.solids,...Budowy.solids,...G.traffic].filter(o=>o!==w&&Math.hypot(o.x-w.x,o.z-w.z)<2.6);if(near.length)zd++;}
 if(w&&(i<60?w.st==='laduje'&&w.u.kip.lad>.4:w.st==='sypie')&&n<1){n=1;const q=A.sw(i<60?-1:7,i<60?6:11),e=[w.x,w.z];Z(q[0],A.yb+3.6,q[1],e[0],A.yb+1,e[1]);await S('0')}
 if(w&&i<60&&w.pel&&n===1&&w.s>40){n=2;const q=[w.x+Math.sin(w.h+.6)*9,w.z+Math.cos(w.h+.6)*9];Z(q[0],A.yb+3.4,q[1],w.x,A.yb+1,w.z);await S('1')}
 if(L.length>8)break;}
return L.join(' | ')+' zderz:'+zd+' H '+(A.H||[]).map(k=>k.v.toFixed(1))
