const p={...FOLK.W[5],sun:0,glasses:0,hat:0,scarf:0};const g=human(p,LUDZ),u=g.userData,G=u.lod.a.geometry,P=G.attributes.position,B=G.attributes.skinIndex,W=G.attributes.skinWeight,C=G.attributes.color,c=u.spocz[23],M=new Map();
for(let i=0;i<P.count;i++){if(B.getX(i)!==23)continue;const d=Math.hypot(P.getX(i)-c[1],P.getY(i)-c[2],P.getZ(i)-c[3]),k=[C.getX(i),C.getY(i),C.getZ(i)].map(q=>q.toFixed(2))+'';const o=M.get(k)||[9,0,0,0];o[0]=Math.min(o[0],d);o[1]=Math.max(o[1],d);o[2]++;o[3]=W.getX(i);M.set(k,o)}
return JSON.stringify([c,P.array.constructor.name,P.normalized,[...M].slice(0,12)])
