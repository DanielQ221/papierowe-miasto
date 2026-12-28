// wnętrza aut: ARG = "rodzaj|rodzaj…" – widok z oczu kierowcy, przez boczną szybę i z góry
const G=gra,Y=G.you,o=[];HUD(0);G.set.help=false;Life.d.t=700;Pogoda.odRazu('slonce');Object.assign(Y,{x:60,z:62,y:0,by:undefined});K(4);let i=0;
for(const k of (ARG||"sedan").split('|')){if(Y.car)G.leave&&G.leave(1);K(3);const c=G.ride(G.api.car?G.api.car(k,'#d8433a',''):car(k,'#d8433a',''),Y.x+3,Y.z,.4,'');G.enter(c);for(let j=0;j<90&&!Y.car;j++)K(1);K(20);
Poz.ustaw('widok','auto');K(25);Y.yaw=c.h;K(8);R();await S(''+i++);
Poz.ustaw('widok','za');K(20);const p=c.g.position,s=Math.sin(c.h),q=Math.cos(c.h);const sh=async(dx,dy,dz,tx,ty,tz)=>{R();Z(p.x+dx*q+dz*s,p.y+dy,p.z-dx*s+dz*q,p.x+tx*q+tz*s,p.y+ty,p.z-tx*s+tz*q);await S(''+i++)};await sh(2.1,1.75,-.9,.1,1.0,.5);await sh(-2.6,1.7,2.3,.2,1.0,-.1);o.push(k+' '+!!Y.car+' '+JSON.stringify(c.g.userData.spec&&c.g.userData.spec.seat))}
return o.join('\n')
