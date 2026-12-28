// j9d: wejście do każdego rodzaju budynku i wyjście. ARG część/ile
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376,[cz,il]=ARG.split('/').map(Number),V=Ventura.V,w=ms=>new Promise(r=>setTimeout(r,ms)),m=new Map(),out={n:0,ok:0,bez:[],zle:[],wn:{}};window.requestAnimationFrame=f=>setTimeout(f,5);Life.d.t=12*60;
for(const d of V.drzwi)if(!m.has(d[0]))m.set(d[0],d);const L=[...m.values()].filter((d,i)=>i%il===cz);
for(const [n,x,y,z,h] of L){out.n++;Object.assign(Y,{x:O+x+Math.sin(h)*1.4,z:O+z+Math.cos(h)*1.4,sy:undefined,y:0});K(12);const q=Life.near().find(q=>/^Wejdź/.test(q[1]));if(!q){out.bez.push(n);continue}
 q[2]();for(let i=0;i<30&&!Life.inside;i++)await w(60);if(!Life.inside){out.zle.push(n+' nie wszedł');continue}await w(500);let e=null;try{K(10);R()}catch(er){e=er.message}out.wn[Life.door&&Life.door.kind||'?']=(out.wn[Life.door&&Life.door.kind||'?']||0)+1;if(e)out.zle.push(n+' '+e);
 Life.exit();for(let i=0;i<30&&Life.inside;i++)await w(60);await w(500);K(5);const d=Math.hypot(Y.x-O-x,Y.z-O-z);if(Life.inside||d>5||!isFinite(d))out.zle.push(n+' wyjście '+d.toFixed(1));else out.ok++}
return JSON.stringify(out)
