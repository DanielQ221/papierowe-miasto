// w3: żywa ulica: ruch, przechodnie, koszt klatki. ARG x,z,yaw;...
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376,o=[];HUD(0);Life.d.t=11*60;let k=0;const ren=gra.ren;
for(const w of ARG.split(';')){const [x,z,yw,g]=w.split(',').map(Number);if(g)Life.d.t=g*60;Object.assign(Y,{x:x+O,z:z+O,sy:undefined,y:0,yaw:yw,h:yw});const t0=performance.now();for(let i=0;i<9;i++){K(30);await new Promise(r=>setTimeout(r,25))}const ms=(performance.now()-t0-225)/270;
ren.info.autoReset=false;ren.info.reset();R();const q=ren.info.render;const v=gra.traffic.filter(t=>t.vt);o.push({ms:+ms.toFixed(1),tr:Math.round(q.triangles/1000),calls:q.calls,auta:v.length,jada:v.filter(t=>t.v>2).length,srV:+(v.reduce((a,t)=>a+t.v,0)/Math.max(1,v.length)*3.6).toFixed(0),off:+Math.max(0,...v.map(t=>{const d=Road.at(t.x,t.z);return Math.abs(d.off)-(d.hw||6.4)})).toFixed(1),pieszych:Miasto.piesi.length,geo:ren.info.memory.geometries,kaw:Ventura.kaw.length,bl:[...Ventura.BLI.values()].filter(b=>b.st===2).length});ren.info.autoReset=true;await S(k++)}
return JSON.stringify(o).replace(/\},/g,'},\n')
