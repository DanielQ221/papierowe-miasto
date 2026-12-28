// c4: biegacze i ludzie w deszczu. ARG: 0 biegacze, 1 deszcz
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376;HUD(0);let k=0;Life.d.t=(+ARG?14:9)*60;Object.assign(Y,{x:O-60,z:O+9,sy:undefined,y:0,yaw:0,h:0});
if(!+ARG){K(40);for(const n of [...Miasto.piesi])n.g.visible=false;Miasto.piesi.length=0;gra.hero.g.visible=false;const L=Codz.ROLE.biega.map((p,i)=>{const g=human(p,LUDZ);gra.S.add(g);const n={g,u:g.userData,p,x:O-66+i*1.1,z:O+9.4,h:.5,sp:3.3,name:'B'+i};return n});for(let f=0;f<50+7;f++)for(const n of L)gra.api.pose(n,3.4,World.y(n.x,n.z),1/30,null);gra.cam.fov=36;gra.cam.updateProjectionMatrix();Z(O-64.2,1.3,O+14.6,O-64.35,.95,O+9.4);await S(k++);return 'ok'}
gra.G.world.weather='rain';K(240);await new Promise(r=>setTimeout(r,300));K(300);const o={par:0,telPar:0,n:0};for(const n of Miasto.piesi){o.n++;if(n.par){o.par++;if(n.co&&(n.co.tel||n.co.foto||n.co.P&&n.co.P.m&&n.co.P.m.visible))o.telPar++}}
const bl=Miasto.piesi.filter(p=>p.g.visible&&p.par&&!p.down).sort((a,b)=>Math.hypot(a.x-Y.x,a.z-Y.z)-Math.hypot(b.x-Y.x,b.z-Y.z));for(const p of bl.slice(0,4)){const a=p.h+.6;gra.hero.g.visible=false;gra.cam.fov=42;gra.cam.updateProjectionMatrix();Z(p.x+Math.sin(a)*3.4,1.5,p.z+Math.cos(a)*3.4,p.x,1.05,p.z);await S(k++)}
return JSON.stringify([o,gra.pogoda&&gra.pogoda()])
