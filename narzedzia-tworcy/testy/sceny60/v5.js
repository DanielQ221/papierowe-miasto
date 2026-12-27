for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ,[mode,h]=ARG.split(':');document.getElementById('hud').style.display='none';
Life.d.t=(+h)*60;Y.x=O-40;Y.z=P+10;Y.sy=undefined;Y.y=0;Y.yaw=-1.9;K(200);Life.d.t=(+h)*60;K(20);
const ren=gra.ren;const info=()=>{ren.info.autoReset=false;ren.info.reset();R();const q={c:ren.info.render.calls,t:ren.info.render.triangles,prog:ren.info.programs.length,geo:ren.info.memory.geometries,tex:ren.info.memory.textures};ren.info.autoReset=true;return q};
const out=[Life.d.t/60,dusk.value];
const V=(x,y,z,a,b,c)=>{const cam=gra.cam;cam.clearViewOffset();cam.position.set(O+x,y,P+z);cam.lookAt(O+a,b,P+c);cam.updateMatrixWorld();World.update(.03,Y,cam,60);Ventura.tick(.03,Y,cam);};
R();await S('g'+h);out.push(info());V(-20,5.5,16,-160,9,-6);R();await S('p'+h);out.push(info());V(0,9,30,3,14,-120);R();await S('q'+h);out.push(info());
const G0=(f)=>{const L=gra.rides.map(r=>[r,r.g.visible]);f(L);const i=info();L.forEach(([r,v])=>r.g.visible=v);return i};out.push(['bez rides',G0(L=>L.forEach(([r])=>r.g.visible=false))]);
return JSON.stringify(out)
