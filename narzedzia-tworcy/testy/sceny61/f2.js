// f2: jedna twarz, osiem min/chwil. ARG typ(M|W|B|G),nr,tryb(0 miny,1 mowa+mruganie),bok
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376,[ty,nr,tr,bo]=ARG.split(',');HUD(0);Life.d.t=(+bo===2?21:11)*60;Object.assign(Y,{x:O-60,z:O+9,sy:undefined,y:0,yaw:0,h:0});K(40);await new Promise(r=>setTimeout(r,200));K(10);
for(const n of [...Miasto.piesi])n.g.visible=false;Miasto.piesi.length=0;const x0=O-62,z0=O+9.4;
const p={...FOLK[ty][+nr],sun:0,glasses:0,hat:0,scarf:0};const g=human(p,LUDZ);gra.S.add(g);const m={g,u:g.userData,p,x:x0,z:z0,h:.35,name:'T',sp:1};gra.hero.g.visible=false;
const MI=['nic','rad','smiech','zly','wsciekly','smutny','strach','zdziw'];let k=0;const poz=(n,f)=>{for(let i=0;i<n;i++){f&&f();gra.api.pose(m,0,World.y(m.x,m.z),1/30,null);m.u.bones[2].rotation.set(0,0,0);m.u.bones[1].rotation.set(0,0,0)}m.g.updateMatrixWorld();const v=new THREE.Vector3();m.u.bones[2].localToWorld(v.set(0,+bo===3?.36:.48,.3));gra.hero.g.visible=false;gra.cam.fov=+bo===3?9:20;gra.cam.updateProjectionMatrix();const a=+bo===1?1.1:+bo===3?.2:.35,y=World.y(x0,z0);Z(x0+Math.sin(a)*1.35,v.y-y+(+bo===3?.04:.02),z0+Math.cos(a)*1.35,v.x,v.y-y,v.z)};
poz(20);if(+tr===0)for(const q of MI){poz(30,()=>{m.u.mina=q;m.u.minaT=1;m.u.f.b=2});await S(k++)}
else for(let i=0;i<8;i++){if(i<6)poz(5,()=>{m.u.talk=1;m.u.f.b=2});else poz(i===6?1:20,()=>{m.u.talk=0;m.u.f.b=i===6?-.04:2;m.u.oczyY=i===7?-1:0});await S(k++)}
return 'ok'
