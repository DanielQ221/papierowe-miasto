// c1: galeria czynności z bliska. ARG: nr grupy
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376;HUD(0);Life.d.t=11*60;Object.assign(Y,{x:O-60,z:O+9,sy:undefined,y:0,yaw:0,h:0});K(90);await new Promise(r=>setTimeout(r,300));K(60);
const GR=[[['W','torebka',0,'telefon',1],['W','kuferek',1,'telefon',2],['M','aktowka',0,'kubek',0],['W','torba',0,'torba',0],['M','zakupy',0,'telefon',1],['W','siatka',0,'lod',0]],
[['M',0,0,'telefon',0,'fotka'],['W',0,0,'telefon',0,'selfie'],['W','torebka',1,0,0,'pozuje'],['M',0,0,'gazeta',0],['M','paczka',0,0,0],['W',0,0,'telefon',1,'oparty']],
[['W','torebka',0,0,0,'rozmowa',1],['M',0,0,0,0,'rozmowa',1],['W',0,0,0,0,'rozmowa',0],['M','aktowka',0,0,0,'rozmowa',0],['W','torba',0,0,0,'wystawa'],['M',0,0,0,0,'wlosy']]];
const [gn,idz]=ARG.split(',').map(Number),G=GR[gn],L=[];for(const n of [...Miasto.piesi])n.g.visible=false;Miasto.piesi.length=0;
const x0=O-60-3.2,z0=O+9.4;G.forEach((q,i)=>{FOLK[q[0]].at=3+i*4+gn;const p={...FOLK[q[0]][(3+i*4+gn)%28]};if(q[0]==='W')p.purse=0;const g=human(p,LUDZ);gra.S.add(g);const m={g,u:g.userData,p,x:x0+i*1.25,z:z0,h:0,name:'T'+i,sp:1.5};const c=m.co=m.u.co={r:'x',faza:i*1.7,tel:q[4]||0,foto:q[5]==='fotka'?1:q[5]==='selfie'?2:0,schow:0};if(q[1]==='paczka')c.dwie=Codz.nowa('paczka');else if(q[1])c.L=Object.assign(Codz.nowa(q[1]),{zgiety:q[2]});if(q[3])c.P=Codz.nowa(q[3]);m.q=q;L.push(m)});
gra.hero.g.visible=false;const c=gra.cam;let k=0;
for(const [t,w] of [[2.2,0],[1.1,0],[.6,idz?1.5:0]]){for(let f=0;f<t*30;f++)for(const m of L){m.u.talk=m.q[6]||0;gra.api.pose(m,w,World.y(m.x,m.z),1/30,w?null:m.q[5]||null);m.g.updateMatrixWorld()}
gra.hero.g.visible=false;for(const [dx,cz,cy,ty] of k?[[-1.85,3.6,1.45,.95],[1.85,3.6,1.45,.95]]:[[0,7.2,1.6,1]]){Z(x0+3.1+dx,cy,z0+cz,x0+3.1+dx,ty,z0);await S(k++)}}
return 'ok '+k
