// f3: oko i usta w dużym zbliżeniu. ARG typ,nr,post(1/0)
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376,[ty,nr]=ARG.split(',');HUD(0);Life.d.t=11*60;Object.assign(Y,{x:O-60,z:O+9,sy:undefined,y:0,yaw:0,h:0});K(40);await new Promise(r=>setTimeout(r,200));K(10);
for(const n of [...Miasto.piesi])n.g.visible=false;Miasto.piesi.length=0;const x0=O-62,z0=O+9.4;
const p={...FOLK[ty][+nr],sun:0,glasses:0,hat:0,scarf:0};const g=human(p,LUDZ);gra.S.add(g);const m={g,u:g.userData,p,x:x0,z:z0,h:.35,name:'T',sp:1};gra.hero.g.visible=false;let k=0;
const v=new THREE.Vector3(),u=m.u,poz=(n,f)=>{for(let i=0;i<n;i++){f&&f();gra.api.pose(m,0,World.y(m.x,m.z),1/30,null);u.bones[2].rotation.set(0,0,0);u.bones[1].rotation.set(0,0,0)}};
const strz=async(X,Yy,Zz,fov)=>{m.g.updateMatrixWorld();u.bones[2].localToWorld(v.set(X,Yy,Zz));gra.hero.g.visible=false;gra.cam.fov=fov;gra.cam.updateProjectionMatrix();const y=World.y(x0,z0);Z(v.x+Math.sin(.35)*.8,v.y-y+.03,v.z+Math.cos(.35)*.8,v.x,v.y-y,v.z);await S(k++)};
poz(20);console.log(JSON.stringify({l:u.lod.l,b:u.spocz[23],k:u.spocz[2],kat:u.f.kat}));const d=u.spocz[23],h=u.spocz[2],ox=d[1]-h[1],oy=d[2]-h[2];
poz(10,()=>u.f.b=2);await strz(ox,oy,.4,7);poz(1,()=>u.f.b=-.04);await strz(ox,oy,.4,7);await strz(0,u.spocz[19][2]-h[2],.4,9);for(let i=0;i<3;i++){poz(4,()=>{u.talk=1;u.f.b=2});await strz(0,u.spocz[19][2]-h[2],.4,9)}
return 'ok'
