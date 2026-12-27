for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ;Y.x=O-60;Y.z=P+13;K(10);document.getElementById('hud').style.display='none';for(const n of Miasto.piesi)n.g.visible=false;gra.hero&&(gra.hero.g.visible=false);
const L=[];
const W=[{kind:'M',skin:'#e8b48c',hair:'#4a2f20',top:'#3d6ea5',leg:'#3b4252',style:'krotkie'},{kind:'W',skin:'#f0c3a0',hair:'#6b3f22',top:'#c94f5a',leg:'#2f3b52',style:'dlugie'},{kind:'M',skin:'#8a5a3c',hair:'#1c1512',top:'#e9e4d8',leg:'#6b5a45',style:'krotkie',beard:1},{kind:'W',skin:'#c98f66',hair:'#241812',top:'#f2f2f2',leg:'#4f7ab0',style:'kucyk',skirt:1},{kind:'M',skin:'#f1c9a8',hair:'#c9c4bd',top:'#7a8f5a',leg:'#5a4a3a',style:'lysina',glasses:1},{kind:'W',skin:'#5f3b27',hair:'#120d0b',top:'#e0a030',leg:'#26303f',style:'kok'},{kind:'M',size:.75,skin:'#efc09a',hair:'#a86a30',top:'#d9442f',leg:'#3f6fb5',style:'krotkie'}];
const G=W.map((p,i)=>{const g=human(p);const x=O-63.4+i*1.15,z=P+9.4;g.position.set(x,World.y(x,z),z);g.rotation.y=Math.PI+(i%3-1)*.3;(gra.hero.g.parent).add(g);return g});
for(let i=0;i<20;i++)G.forEach((g,j)=>moveHuman(g.userData,1/30,j===2?1.6:0,null));G.forEach(g=>g.updateMatrixWorld(true));
const cam=gra.cam;const V=(nm,x,y,z,a,b,c)=>{cam.clearViewOffset();cam.position.set(O+x,y,P+z);cam.lookAt(O+a,b,P+c);cam.updateMatrixWorld();Ventura.tick(.03,Y,cam);R();return S(nm)};
await V('a',-60,3.6,3.4,-60,3.2,9.4);await V('b',-62.8,4.2,7.6,-62.8,4,9.4);await V('c',-60.5,4.2,7.6,-60.5,4,9.4);await V('d',-58.2,4.2,7.6,-58.2,3.9,9.4);
return 1
