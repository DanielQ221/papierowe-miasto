const o=[];for(const t of['dyn','mroz','chlod','cieplo','upal']){Poz.ustaw('tempr',t);for(let i=0;i<900;i++)Pogoda.tick(1/10);o.push(t+' '+Pogoda.s.temp.toFixed(1)+'°C lód '+Pogoda.s.lod.toFixed(2)+' rodzaj '+Pogoda.rodzaj)}
Poz.ustaw('tempr','mroz');Poz.ustaw('pogtr','deszcz');for(let i=0;i<1500;i++)Pogoda.tick(1/10);o.push('deszcz na mrozie: '+Pogoda.rodzaj+' lód '+Pogoda.s.lod.toFixed(2));Poz.ustaw('tempr','upal');for(let i=0;i<1500;i++)Pogoda.tick(1/10);o.push('deszcz w upale: '+Pogoda.rodzaj+' '+Pogoda.s.temp.toFixed(0));
Poz.ustaw('pogtr','chmury');for(const c of[0,1,2,{wyl:1,l:1}]){Poz.ustaw('chm',c);for(let i=0;i<900;i++)Pogoda.tick(1/10);o.push('chmury '+JSON.stringify(c)+' '+Pogoda.s.chm.toFixed(2))}
Poz.ustaw('pogtr','deszcz');for(const c of[0,{wyl:1,l:1}]){Poz.ustaw('chm',c);for(let i=0;i<900;i++)Pogoda.tick(1/10);o.push('deszcz przy chmurach '+JSON.stringify(c)+' opad '+Pogoda.s.opad.toFixed(2))}
for(const k of[-1,0,2]){}
// wysokość i szybkość kamery
Poz.ustaw('pogtr','dyn');for(const v of[0,1,2]){Poz.ustaw('kwys',v);K(30);o.push('wysokość kamery '+v+' y='+gra.cam.position.y.toFixed(2))}Poz.ustaw('kwys',1);
const r=City.spawn('auto','#c8452e',2.2,-30,0,'T',{});gra.enter(r);for(const v of[0,1,2]){Poz.ustaw('kplyn',v);gra.you.yaw=r.h+1.5;gra.you.touch=-9e9;r.v=6;K(12);o.push('powrót kamery '+v+' zostało '+Math.abs(gra.you.yaw-r.h).toFixed(2)+' rad')}
for(const v of[0,1,2]){Poz.ustaw('napcz',v);const t=performance.now();gra.api.say('Test',500);while(!document.getElementById('say').hidden&&performance.now()-t<3000)await new Promise(q=>setTimeout(q,20));o.push('napis '+v+' '+Math.round(performance.now()-t)+' ms')}
return o.join('\n')
