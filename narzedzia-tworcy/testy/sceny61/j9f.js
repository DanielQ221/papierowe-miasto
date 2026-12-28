// j9f: czy da się dojść z chodnika do drzwi (wszystkie 399 drzwi, po części). ARG część/ile
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376,[cz,il]=ARG.split('/').map(Number),V=Ventura.V,k=gra.keys,out={n:0,ok:0,zle:[]};HUD(0);Life.d.t=12*60;const t0=performance.now();let i=0;
const L=V.drzwi.filter((d,i)=>i%il===cz);for(const [n,x,y,z,h] of L){if(performance.now()-t0>92000)break;let ok=0,D=0,d0;for(const od of [5.5,3.4,2]){Object.assign(Y,{x:O+x+Math.sin(h)*od,z:O+z+Math.cos(h)*od,sy:undefined,y:0,yaw:h+Math.PI,down:null});K(3);for(let a=0;a<75;a++){D=Math.hypot(Y.x-O-x,Y.z-O-z);if(D<1.5)break;Y.yaw=Math.atan2(O+x-Y.x,O+z-Y.z);k.add('ArrowUp');K(1)}k.clear();K(2);if(Life.near().some(q=>/^Wejdź/.test(q[1]))){ok=1;d0=od;break}}
out.n++;if(ok&&d0>3){out.ok++}else{out.zle.push([n,x|0,z|0,ok?'dopiero z '+d0:'nie',+D.toFixed(1),Life.near().map(q=>q[1]).join('|')]);if(i<4){R();await S(i++)}}if(out.n%8===0)await new Promise(r=>setTimeout(r,1))}
out.z=L.length;out.zle=out.zle.slice(0,16);return JSON.stringify(out)
