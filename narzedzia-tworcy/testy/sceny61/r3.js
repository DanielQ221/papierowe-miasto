// r3: płaszcze: chód, bieg, siedzenie, od przodu, boku i tyłu
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376;HUD(0);Life.d.t=11*60;Object.assign(Y,{x:O-60,z:O+9,sy:undefined,y:0,yaw:0,h:0});K(60);for(const n of [...Miasto.piesi])n.g.visible=false;Miasto.piesi.length=0;gra.hero.g.visible=false;
const x0=O-60-2,z0=O+9.4,L=[];['M','M','W','W'].forEach((a,i)=>{const p={...FOLK[a][2+i],coat:['#c98a2b','#3f5f8a','#a83a4a','#4a6a4f'][i],skirt:0,dress:0,rob:'',purse:0,hat:0};const g=human(p,LUDZ);gra.S.add(g);g.position.set(x0+i*1.0,World.y(x0+i,z0),z0);L.push({g,u:g.userData,i})});
const T=+ARG||0;let nr=0;for(const [v,h,k0,how] of [[1.4,.3,40],[1.4,1.57,48],[1.4,3.3,53],[3.6,1.2,44],[0,.6,50,'siedzi']]){for(let k=0;k<k0;k++)for(const m of L){m.g.rotation.y=h+T;moveHuman(m.u,1/30,v,how||0)}Z(x0+1.5,1,z0+2.6,x0+1.5,.62,z0);await S(nr++)}
