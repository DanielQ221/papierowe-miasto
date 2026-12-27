for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ;Y.x=O-40;Y.z=P+10;K(120);const S0=gra.hero.g.parent;const L=S0.children.filter(t=>t.visible&&t.userData.car).map(t=>[t,Math.hypot(t.position.x-Y.x,t.position.z-Y.z)]).filter(q=>q[1]>40).sort((a,b)=>a[1]-b[1]);const o=[];
for(const [t,d] of [L[0],L[L.length>>1],L[L.length-1]]){const q=[];t.traverseVisible(m=>{if(m.isMesh)q.push([m.name||m.parent.name||'',m.material.type.replace('Mesh','').replace('Material',''),m.material.name,m.geometry.index?m.geometry.index.count/3:m.geometry.attributes.position.count/3|0,m.userData&&Object.keys(m.userData).join()].join(':'))});o.push([t.userData.car,d|0,q])}
return JSON.stringify(o)
