for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ,k=gra.api.keys,c=gra.cam;Y.x=O-14;Y.z=P+10.4;K(60);document.getElementById('hud').style.display='none';const A=Walka.A,J=Walka.J;J.zyc=100;
const out=[];const styl=['uliczny','boks','kopacz'];let n=0;
const mk=(x,z)=>{const q=gra.api.person(someone(Math.random,'Rywal'),x,z,'Rywal',['Hej']);q.tmp=1;gra.api.npcs.push(q);return q};
for(const st of styl){J.styl=st;Y.x=O-14;Y.z=P+10.4;Y.h=0.6;const q=mk(Y.x+Math.sin(.6)*1.5,Y.z+Math.cos(.6)*1.5);q.hpM=q.hp=300;K(5);const hp0=q.hp,B=gra.hero.u.bones;let mx=0,pr=null;const kl=new Set();
 for(let i=0;i<30*6;i++){if(i%9===0){A.spust=0;A.klik=1}K(1);const a=gra.hero.u.ak;if(a&&a.cios)kl.add(a.cios.k);const r=[1,3,4,5,6,7,8].map(j=>B[j].rotation.x);if(pr)r.forEach((v,j)=>{if(Number.isNaN(v))mx=99;mx=Math.max(mx,Math.abs(v-pr[j]))});pr=r;
  if((i===34||i===52)){c.clearViewOffset();c.position.set(Y.x+3,World.y(Y.x,Y.z)+1.7,Y.z-1.6);c.lookAt(Y.x+.4,World.y(Y.x,Y.z)+.95,Y.z+.5);c.updateMatrixWorld();Ventura.tick(.03,Y,c);R();await S(st[0]+i)}}
 out.push([st,[...kl].join(),'hp',hp0,'>',q.hp|0,'maxskok',+mx.toFixed(2),'down',!!q.down,'ja',J.zyc|0]);q.trup=0;q.usuniety=1;q.g.visible=false;gra.api.npcs.splice(gra.api.npcs.indexOf(q),1)}
return JSON.stringify(out)
