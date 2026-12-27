const Y=gra.you;document.getElementById('hud').style.display='none';Y.x=30;Y.z=-6;K(60);const L=[...gra.api.npcs,...(gra.api.walkers||[])].filter(n=>n.g&&n.g.visible).map(n=>[n,Math.hypot(n.x-Y.x,n.z-Y.z)]).sort((a,b)=>a[1]-b[1]).slice(0,6);const o=[];let i=0;
for(const [n,d] of L){const f=n.g.rotation.y,p=n.g.position,c=gra.cam;c.clearViewOffset();c.position.set(p.x+Math.sin(f+.4)*3.4,p.y+1.9,p.z+Math.cos(f+.4)*3.4);c.lookAt(p.x,p.y+1.2,p.z);c.updateMatrixWorld();R();await S(i++);const q=n.g.userData.p||n.p||{};o.push([n.name||n.nm,d|0,q.top,q.leg,q.skin])}
return JSON.stringify(o)
