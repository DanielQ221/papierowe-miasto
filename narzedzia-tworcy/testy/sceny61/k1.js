for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376;HUD(0);Life.d.t=12*60;Object.assign(Y,{x:O-60,z:O-60,sy:undefined,y:0,yaw:0,h:0});K(200);const o=[];const f=q=>+(+q||0).toFixed(3);
for(const n of Miasto.piesi.slice(0,14)){const u=n.u,B=u.bones,s=u.s||{};o.push({st:n.mia.st+':'+(n.mia.k||''),vis:n.g.visible,l:u.lod.l,hip:f(B[0].position.y),kc:f(s.kc),bj:f(s.bj),lad:f(s.lad),bio:f(u.bio),w:f(s.w),a:f(s.a),ud:[f(B[7].rotation.x),f(B[8].rotation.x),f(B[9].rotation.x),f(B[10].rotation.x)],gy:f(n.g.position.y-World.y(n.x,n.z)),sc:f(n.g.scale.y),siz:n.p&&n.p.size})}
return o.map(q=>JSON.stringify(q)).join('\n')
