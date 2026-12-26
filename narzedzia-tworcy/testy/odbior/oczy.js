const o=[];await new Promise(r=>setTimeout(r,300));K(10);Poz.ustaw('widok','oczy');K(20);const u=gra.hero.u,b=u.bones[2];o.push('skala głowy '+b.scale.x+' near '+gra.cam.near+' kam '+gra.cam.position.toArray().map(v=>v.toFixed(2))+' gracz '+[gra.you.x,gra.you.sy,gra.you.z].map(v=>v.toFixed(2)));gra.draw();await S('stoi');
gra.keys.add('KeyW');K(20);gra.draw();await S('idzie');gra.keys.delete('KeyW');K(5);
{const c=document.createElement('i')}
gra.you.yaw+=1.2;K(20);gra.draw();await S('bok');
const r=City.spawn('auto','#c8452e',gra.you.x+4,gra.you.z+2,0,'Test',{});gra.enter(r);await new Promise(r=>setTimeout(r,500));r.siln=1;K(20);gra.draw();await S('auto');
gra.keys.add('KeyW');K(50);gra.draw();await S('jedzie');gra.keys.delete('KeyW');gra.leave&&gra.leave(1);K(10);Poz.ustaw('widok','za');K(20);o.push('po: '+b.scale.x+' '+gra.cam.near);gra.draw();await S('za');return o.join('\n')
