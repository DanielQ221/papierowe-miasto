for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ,k=gra.api.keys;const c=gra.cam;K(60);document.getElementById('hud').style.display='none';
const V=(x,y,z,a,b,d,f=40)=>{c.clearViewOffset();c.fov=f;c.updateProjectionMatrix();c.position.set(x,y,z);c.lookAt(a,b,d);c.updateMatrixWorld();Ventura.tick(.03,Y,c);R()};
const go=(kd,x)=>{const r=gra.api.ride(car(kd,'#2f6fb0','',0),O+x,P-2,Math.PI/2,kd);r.own='t';r.pal=90;K(2);Y.x=O+x;Y.z=P+1;gra.api.enter(r,1);for(let i=0;i<150&&Y.car!==r;i++)K(1);K(20);return r};
const out=[];let n=0;for(const [kd,x] of [['sedan',-20],['rower',-40],['motor',10]]){let r;try{r=go(kd,x)}catch(e){out.push(kd+' '+e.message);continue}const g=r.g.position;V(g.x+1.2,g.y+1.9,g.z+4.2,g.x,g.y+1.1,g.z);await S('w'+n++);out.push([kd,Y.car===r]);if(Y.car){gra.api.leave&&gra.api.leave();K(60)}if(Y.car)Y.car=null}
const b=Miasto.piesi.find(q=>q.sied||q.sit||q.how==='sit');out.push(Miasto.piesi.slice(0,3).map(q=>Object.keys(q).join()));
let L=[...(gra.traffic||[])].filter(t=>t.g&&t.g.visible).slice(0,1);for(const t of L){const g=t.g.position;V(g.x+2,g.y+1.8,g.z+4.5,g.x,g.y+1,g.z);await S('t')}
return JSON.stringify(out)
