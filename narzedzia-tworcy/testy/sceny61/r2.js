// r2: płaszcze i długie rękawy z bliska w pozach z uniesioną ręką
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376;HUD(0);Life.d.t=11*60;Object.assign(Y,{x:O-60,z:O+9,sy:undefined,y:0,yaw:0,h:0});K(60);for(const n of [...Miasto.piesi])n.g.visible=false;Miasto.piesi.length=0;gra.hero.g.visible=false;
const x0=O-60-2,z0=O+9.4,L=[];const q=[['M',2,1,0,'telefon',1,0],['M',3,1,0,0,0,0],['W',2,1,0,'telefon',1,0],['W',4,1,1,'kubek',0,0]];
q.forEach((a,i)=>{const p={...FOLK[a[0]][a[1]],coat:['#c98a2b','#3f5f8a','#a83a4a','#4a6a4f'][i],skirt:a[3]?'#334455':0,rob:'',purse:0};const g=human(p,LUDZ);gra.S.add(g);const m={g,u:g.userData,p,x:x0+i*1.2,z:z0,h:0,name:'T'+i,sp:1.4};const c=m.co=m.u.co={r:'x',faza:i*1.7,tel:a[5],foto:0,schow:0};if(a[4])c.P=Codz.nowa(a[4]);g.position.set(m.x,World.y(m.x,m.z),m.z);L.push(m)});
for(const [n,v,h] of [[0,0,0],[1,1.4,.5],[2,3.6,1.5]]){for(let k=0;k<46;k++)for(const m of L){m.g.rotation.y=h;moveHuman(m.u,1/30,v,v?(m.co.tel?'telefon':0):m.co.tel?'telefon':'macha')}Z(x0+1.8,1.25,z0+(h>1?3.6:3.7),x0+1.8,.85,z0);await S(n)}
