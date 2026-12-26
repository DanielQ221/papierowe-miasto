// rząd postaci do porównania wyglądu: przód, bok, tył
if(typeof Pogoda!=='undefined'&&Pogoda.ustaw)Pogoda.ustaw('slonce',1);const y=gra.you;y.x=0;y.z=-60;K(5);HUD(false);
const P=[{skin:'#f1c39f',hair:'#5a3b28',top:'#e5483a',leg:'#7a4a34',style:'czapka',cap:'#ffc93c'},{skin:'#f1c39f',hair:'#c8862f',top:'#d05fa8',leg:'#3f6fd2',style:'kucyk'},{skin:'#e2a97e',hair:'#2b2230',top:'#1d3f8f',leg:'#14284f',style:'czapka',cap:'#1d3f8f',vest:'#e8e337'},{skin:'#f1c39f',hair:'#5a3b28',top:'#e87f1f',leg:'#22405a',style:'krotkie',hat:'kask',cap:'#ffc93c',vest:'#e8e337'}];
const N=[],sk=typeof LUDZ!=='undefined'?LUDZ:.6;
P.forEach((p,i)=>{for(let j=0;j<3;j++){const g=human({...p},sk);gra.S.add(g);const x=-7+i*3.9+j*1.15;g.position.set(x,World.y(x,-22),-22);g.rotation.y=[0,Math.PI/2,Math.PI][j];for(let q=0;q<20;q++)moveHuman(g.userData,.05,0,null);N.push(g)}});
Z(-.3,1.5,-13.5,-.3,1,-22);await S('rzad');const b=new THREE.Box3().setFromObject(N[4]);return 'wzrost '+(b.max.y-b.min.y).toFixed(2)+' styl '+gra.set.styl;
