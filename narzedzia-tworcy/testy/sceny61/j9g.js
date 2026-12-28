for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376,V=Ventura.V,out=[];HUD(0);Life.d.t=12*60;let i=0;
for(const [n,x,y,z,h] of V.drzwi)if(Math.abs(x-560)<1){Object.assign(Y,{x:O+x+Math.sin(h)*1.4,z:O+z+Math.cos(h)*1.4,sy:undefined,y:0,yaw:h+Math.PI});K(20);out.push([n,x,z,'h',h.toFixed(2),'y',y.toFixed(2),'gracz',(Y.sy??World.y(Y.x,Y.z)).toFixed(2),Math.hypot(Y.x-O-x,Y.z-O-z).toFixed(1),Life.near().map(q=>q[1]).join('|')].join(' '));if(i<3&&!Life.near().length){R();await S(i++)}}
return out.join('\n')
