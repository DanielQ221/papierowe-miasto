for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ;Y.x=O-60;Y.z=P+13;K(10);document.getElementById('hud').style.display='none';for(const n of Miasto.piesi)n.g.visible=false;gra.hero.g.visible=false;
const W=JSON.parse(ARG);const t0=performance.now();const G=W.map((p,i)=>{const g=human(p);const x=O-60+(i-(W.length-1)/2)*.62,z=P+9.4;g.position.set(x,World.y(x,z),z);g.rotation.y=Math.PI+(i%3-1)*.45;(gra.hero.g.parent).add(g);return g});const ms=performance.now()-t0;
for(let i=0;i<20;i++)G.forEach((g,j)=>moveHuman(g.userData,1/30,0,null));G.forEach(g=>g.updateMatrixWorld(true));
const cam=gra.cam;const V=(nm,x,y,z,a,b,c,f)=>{cam.clearViewOffset();const f0=cam.fov;cam.fov=f;cam.updateProjectionMatrix();cam.position.set(O+x,y,P+z);cam.lookAt(O+a,b,P+c);cam.updateMatrixWorld();Ventura.tick(.03,Y,cam);R();return S(nm).then(()=>{cam.fov=f0})};
const n=W.length;for(const [q,i] of [['p0',0],['p1',1],['p2',4],['p3',5]]){const g=G[i];g.rotation.y=Math.PI;g.updateMatrixWorld(true);const X=g.position.x-O;await V(q,X-.12,g.position.y+2.2,8.3,X,g.position.y+2.08,9.4,32)}await V('a',-60,3.9,3.4,-60,3.1,9.4,34);for(let i=0;i<n;i+=3){const X=-60+(i+1-(n-1)/2)*.62;await V('g'+(i/3),X,3.92,7.5,X,3.78,9.4,38)}
return JSON.stringify({ms:ms|0,tri:G.map(g=>g.userData.lod.a.geometry.index.count/3|0)})
