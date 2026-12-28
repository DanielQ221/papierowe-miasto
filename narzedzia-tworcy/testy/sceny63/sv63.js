// sv63: wolne prostokąty 34x27 przy ulicach San Ventury
const G=gra,Y=G.you;const [a0,a1]=(ARG||'0,1').split(',').map(Number);
const KW=Ventura.V.kwartaly||Ventura.V.kw||null;const o={klucze:Object.keys(Ventura.V).map(k=>k+':'+(Array.isArray(Ventura.V[k])?Ventura.V[k].length:typeof Ventura.V[k])).join(' '),GX:Ventura.GX,GZ:Ventura.GZ,OX:Ventura.OX};
const L=[];const x0=Ventura.GX[0]+Ventura.OX,x1=Ventura.GX[1]+Ventura.OX,z0=Ventura.GZ[0]+Ventura.OZ,z1=Ventura.GZ[1]+Ventura.OZ;
const X0=x0+(x1-x0)*a0,X1=x0+(x1-x0)*a1;let n=0;
for(let x=X0+100;x<X1+99;x+=200)for(let z=z0+100;z<z1;z+=200){Object.assign(Y,{x,z,y:0,by:undefined,sy:undefined});for(let k=0;k<26;k++){K(3);const t=World.tile(x,z);if(t&&t.gotowe)break;await new Promise(r=>setTimeout(r,1))}n++;
 for(let i=-96;i<96;i+=8)for(let j=-96;j<96;j+=8)for(const ob of [0,1]){const cx=x+i,cz=z+j,W=ob?13:16.5,D=ob?16.5:13;let ok=1,a=1e9,b=-1e9;
  for(let u=-1;u<=1&&ok;u+=.25)for(let v=-1;v<=1&&ok;v+=.25){const px=cx+u*W,pz=cz+v*D,t=World.tile(px,pz);if(!t||!t.gotowe){ok=0;break}const s=World.surf(px,pz);if(s==='road'||s==='water'||World.wet(px,pz)){ok=0;break}const y=World.y(px,pz);a=Math.min(a,y);b=Math.max(b,y);if(b-a>.7)ok=0;}
  if(!ok)continue;const TT=new Set([World.tile(cx-W,cz-D),World.tile(cx+W,cz-D),World.tile(cx-W,cz+D),World.tile(cx+W,cz+D)]);let so=0,ro=0;for(const t of TT){for(const s of t.solid)if(Math.abs(s.x-cx)<W+s.a&&Math.abs(s.z-cz)<D+s.b)so++;for(const s of t.round)if(Math.hypot(s.x-cx,s.z-cz)<Math.max(W,D)&&Math.abs(s.x-cx)<W&&Math.abs(s.z-cz)<D)ro++;}
  if(so>0||ro>6)continue;let dr=99;for(const [ex,ez] of [[W,0],[-W,0],[0,D],[0,-D]])for(let q=1;q<14;q+=1){const px=cx+ex+Math.sign(ex)*q,pz=cz+ez+Math.sign(ez)*q;if(World.surf(px,pz)==='road'){dr=Math.min(dr,q);break}}
  if(dr<14)L.push([cx|0,cz|0,ob,ro,dr,World.surf(cx,cz),Ventura.kwartal(cx,cz)&&(Ventura.kwartal(cx,cz).k||Ventura.kwartal(cx,cz).n||JSON.stringify(Ventura.kwartal(cx,cz)).slice(0,40))]);}}
o.n=n;o.ile=L.length;o.L=L.filter((q,i)=>!L.slice(0,i).some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<30)).map(q=>q.join(' ')).join('\n');return o
