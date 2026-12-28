// w1: widoki nowego miasta. ARG: lista "x,z,y,tx,tz,ty" (względem środka miasta) po średnikach
const ARG2=40;
const OX=5376,OZ=5376;for(let i=0;i<60&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,500));const o=[];HUD(0);let k=0;
for(const w of ARG.split(';')){const [x,z,y,tx,tz,ty]=w.split(',').map(Number);const you=gra.you;Object.assign(you,{x:x+OX,z:z+OZ,y:0,vy:0});for(let i=0;i<3;i++)World.update(.02,you,gra.cam,60);
const c=gra.cam;c.clearViewOffset();c.position.set(x+OX,y,z+OZ);c.lookAt(tx+OX,ty,tz+OZ);c.updateMatrixWorld();c.updateProjectionMatrix();for(let i=0;i<6;i++)World.update(.3,you,c,60);for(let i=0;i<+(ARG2||60);i++){Ventura.tick(.02,you,c);await new Promise(r=>setTimeout(r,4))}gra.ren.info.autoReset=true;R();o.push([Math.round(gra.ren.info.render.triangles/1000)+'k',gra.ren.info.render.calls,[...Ventura.BLI.values()].filter(b=>b.st===2).length]);await S(k++)}
o.push(Object.entries(Ventura.zegar).map(([a,b])=>a+' '+Math.round(b)));return o
