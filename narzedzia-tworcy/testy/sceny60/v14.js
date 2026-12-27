for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ;Y.x=O-60;Y.z=P+10;K(30);document.getElementById('hud').style.display='none';for(const t of [...gra.traffic])t.g.visible=false;gra.traffic.length=0;
const kd=ARG||'sedan',D=[['przod',8,[0,.8,1],[0,0,-1]],['przod',15,[.4,.8,1],[0,0,-1]],['przod',28,[0,.8,1],[0,0,-1]],['bok',16,[1,.8,0],[-1,0,0]],['tyl',18,[0,.8,-1],[0,0,1]]];
const L=D.map((q,i)=>{const r=gra.api.ride(car(kd,'#b3261e',''),O-72+i*6.2,P-2,q[0]==='tyl'?Math.PI-.5:q[0]==='bok'?.9:.5,kd);const u=r.g.userData;const w=Silnik.pojazdy.DANE[kd].szer/2;Silnik.zniszczenia.wgniec(r.g,new THREE.Vector3(q[2][0]*w*(q[0]==='bok'?1:1),q[2][1],q[2][2]*u.len),new THREE.Vector3(...q[3]),q[1]);if(q[1]>20)Silnik.zniszczenia.wgniec(r.g,new THREE.Vector3(-.5,.9,u.len*.9),new THREE.Vector3(.2,0,-1),20);return r});
K(20);const cam=gra.cam;for(const [n,x,z,a] of [['1',-69,5,-69],['2',-57,4.6,-57],['3',-48,4.6,-47.5]]){cam.clearViewOffset();cam.position.set(O+x,3.9,P+z);cam.lookAt(O+a,2.5,P-2);cam.updateMatrixWorld();Ventura.tick(.03,Y,cam);R();await S(n)}
return 1
