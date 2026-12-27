for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ;const t0=performance.now();K(120);const L=[];
document.getElementById('hud').style.display='none';
const pr=[[0,0],[60,3],[-90,2],[30,-60]];let n=0;for(const [x,z] of pr){Y.x=O+x;Y.z=P+z+11;Y.sy=undefined;K(60);let b=null,bd=1e9;for(const p of Miasto.piesi){const d=Math.hypot(p.x-Y.x,p.z-Y.z);if(d<bd&&p.g.visible){bd=d;b=p}}if(!b)continue;const c=gra.cam;c.clearViewOffset();const f=b.g.rotation.y,dx=Math.sin(f+.5),dz=Math.cos(f+.5);c.position.set(b.g.position.x+dx*3.6,b.g.position.y+1.75,b.g.position.z+dz*3.6);c.lookAt(b.g.position.x,b.g.position.y+1.2,b.g.position.z);c.updateMatrixWorld();R();const I=gra.ren.info.render;L.push([I.calls,I.triangles/1000|0,Miasto.piesi.length]);await S('n'+n++)}
K(30);R();await S('gra');L.push([gra.ren.info.render.calls,gra.ren.info.render.triangles/1000|0]);
return JSON.stringify({L,ms:performance.now()-t0|0})
