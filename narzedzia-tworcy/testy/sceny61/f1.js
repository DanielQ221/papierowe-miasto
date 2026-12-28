// f1: twarze z bliska. ARG: nr[,kto] ; kto=0 osiem osób, kto=1 osiem min jednej osoby
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376;HUD(0);Life.d.t=11*60;Object.assign(Y,{x:O-60,z:O+9,sy:undefined,y:0,yaw:0,h:0});K(60);await new Promise(r=>setTimeout(r,300));K(30);
for(const n of [...Miasto.piesi])n.g.visible=false;Miasto.piesi.length=0;const L=[],x0=O-63,z0=O+9.4,[od,kr]=ARG.split(',').map(Number);
const MI=kr?['nic','rad','smiech','zly','wsciekly','smutny','strach','zdziw']:Array(8).fill('nic');
MI.forEach((mi,i)=>{const t=kr?'MWBG'[od%4]:'MWBG'[(i&1)+(i>5?2:0)],j=kr?od:(od*8+i*3)%28,p={...FOLK[t][j],sun:0,glasses:0,hat:0,scarf:0};if(p.size>.9)p.size=1;const g=human(p,LUDZ);gra.S.add(g);L.push({g,u:g.userData,p,x:x0+(i%4)*.62,z:z0-(i>3?.9:0),yy:(i>3?.62:0)+(p.size<.9?(1-p.size)*1.95:0),h:0,name:'T'+i,sp:1,mi})});
let k=0;const T=kr?[1.2,.17]:[1.2,.1,.17];
for(const [q,t] of T.entries()){for(let f=0;f<t*30;f++)for(const m of L){if(m.mi!=='nic'){m.u.mina=m.mi;m.u.minaT=1}m.u.talk=q?1:0;gra.api.pose(m,0,0,1/30,null);if(m.u.f)m.u.f.b=2;m.u.bones[2].rotation.set(0,0,0);m.u.bones[1].rotation.set(0,0,0)}
for(const m of L){m.g.position.y=World.y(x0,z0)+m.yy;m.g.updateMatrixWorld()}
for(const [dy] of [[0]]){gra.hero.g.visible=false;gra.cam.fov=22;gra.cam.updateProjectionMatrix();Z(x0+.93,1.9,z0+4.2,x0+.93,1.98,z0);await S(k++)}}
return 'ok'
