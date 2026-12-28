// c2: żywa ulica z czynnościami. ARG x,z,yaw,godz;...  Liczy role, rzeczy, czynności, koszt
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376,o=[];HUD(0);let k=0;const ren=gra.ren,ile={},rz={},cz={};
for(const w of ARG.split(';')){const [x,z,yw,h]=w.split(',').map(Number);Life.d.t=(h||13)*60;Object.assign(Y,{x:x+O,z:z+O,sy:undefined,y:0,yaw:yw,h:yw});let ms=0,n=0;for(let i=0;i<14;i++){const t0=performance.now();K(30);ms+=performance.now()-t0;n+=30;await new Promise(r=>setTimeout(r,15));
for(const p of Miasto.piesi){const s=p.mia.st==='czyn'?'cz:'+p.mia.k:p.mia.st;cz[s]=(cz[s]||0)+1;if(!Number.isFinite(p.x+p.z))cz.NAN=1}}
for(const p of Miasto.piesi){const c=p.co||{};ile[c.r]=(ile[c.r]||0)+1;for(const q of [c.L,c.P,c.dwie])if(q)rz[q.t]=(rz[q.t]||0)+1;if(c.pies)rz.pies=(rz.pies||0)+1}
ren.info.autoReset=false;ren.info.reset();R();const q=ren.info.render;ren.info.autoReset=true;o.push({ms:+(ms/n).toFixed(1),tr:Math.round(q.triangles/1000),calls:q.calls,piesi:Miasto.piesi.length,wid:Miasto.piesi.filter(p=>p.g.visible).length,par:Miasto.piesi.filter(p=>p.mia.para).length});
const blis=Miasto.piesi.filter(p=>p.g.visible&&Math.hypot(p.x-Y.x,p.z-Y.z)>4).sort((a,b)=>Math.hypot(a.x-Y.x,a.z-Y.z)-Math.hypot(b.x-Y.x,b.z-Y.z));await S(k++);
for(const p of blis.slice(0,2)){const a=p.h+.5;Z(p.x+Math.sin(a)*4.2,1.75,p.z+Math.cos(a)*4.2,p.x,.95,p.z);await S(k++)}}
return JSON.stringify(o).replace(/\},/g,'},\n')+'\n'+JSON.stringify(ile)+'\n'+JSON.stringify(rz)+'\n'+JSON.stringify(cz)
