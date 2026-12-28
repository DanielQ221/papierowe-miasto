// apl64: polskie auta z przodu, z tyłu i z boku
const G=gra,Y=G.you,o=[];HUD(0);Life.d.t=680;Pogoda.odRazu('slonce');Object.assign(Y,{x:5376+30,z:5376-20,y:0,by:undefined});for(let k=0;k<50;k++){World.update(.05,Y,G.cam,60);await new Promise(r=>setTimeout(r,2))}
const a=Dojazd.os(Y.x,Y.z),L=[['maluch','#c8452e'],['lanek','#2f5a44'],['polon','#e9ebee'],['zuczek','#5f86a8'],['miejski','#3f8fd2']],x0=5376+60,z0=5376+24;
const C=L.map(([k,c],i)=>{const g=car(k,c,'',1);g.position.set(x0+i*3.4,World.y(x0+i*3.4,z0),z0);g.rotation.y=.5;G.S.add(g);const b=new THREE.Box3().setFromObject(g);o.push(k+' '+[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z].map(q=>q.toFixed(2))+' L '+CARS[k].L+' top '+CARS[k].top+' '+Math.round(g.userData.bones[0].parent?0:0));return g});
const X=x0+6.8;Z(X,3.2,z0+10,X,.9,z0);await S('0');C.forEach(g=>g.rotation.y=Math.PI+.5);Z(X,3.2,z0+10,X,.9,z0);await S('1');C.forEach(g=>g.rotation.y=Math.PI/2);C.forEach((g,i)=>g.position.set(x0+(i%3)*6,World.y(x0,z0),z0-(i/3|0)*4));Z(X-.8,2.2,z0+9,X-.8,.9,z0);await S('2');
for(let i=0;i<4;i++){const g=C[i];g.rotation.y=.62;g.position.set(x0+i*30,World.y(x0+i*30,z0),z0);Z(x0+i*30+1.2,1.7,z0+4.9,x0+i*30,.85,z0);await S(''+(3+i))}
return o.join('\n')
