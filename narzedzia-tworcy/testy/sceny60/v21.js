// przystanek i latarnie nocą
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ;document.getElementById('hud').style.display='none';Life.d.t=22*60;Y.x=O+46;Y.z=P+48;Y.sy=undefined;K(80);Life.d.t=22*60;K(10);
const V=(x,y,z,a,b,c)=>{const cam=gra.cam;cam.clearViewOffset();const g=World.y(O+x,P+z);cam.position.set(O+x,g+y,P+z);cam.lookAt(O+a,g+b,P+c);cam.updateMatrixWorld();World.update(.03,Y,cam,60);Ventura.tick(.03,Y,cam);};
V(38,2.4,48,47,1.2,56);R();await S('p');V(-20,3,12,-90,2,-2);R();await S('l');return Life.d.t/60
