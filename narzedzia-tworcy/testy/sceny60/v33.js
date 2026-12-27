// długa losowa jazda po San Venturze: błędy, NaN, spadanie pod drogę
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ,kk=gra.keys,Q=+ARG||1;let s=Q*7919;const rn=()=>(s=(s*16807)%2147483647)/2147483647,w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<200&&!Ventura.gotowe;i++)await w(100);
Y.x=O-40;Y.z=P+10;Y.sy=undefined;K(60);const KN=['sedan','motocykl','suv','sport','van','jeep','rower','bus'];let nan=0,dol=0,wj=0,zd=0,mx=0,utk=0,r=null,ox=0,oz=0;const gdzie=[];Silnik.on('zderzenie',e=>{zd++;mx=Math.max(mx,e.sila)});const t0=performance.now();
for(let n=0;n<2200&&performance.now()-t0<78000;n++){if((!Y.car||n%500===0)&&!Y.tum&&!Y.down&&!Y.wsi&&!Y.pod&&!Life.inside){if(Y.car)gra.leave();if(Math.abs(Y.x-O)>600||Math.abs(Y.z-P)>560){Y.x=O-40;Y.z=P+10;Y.sy=undefined}if(!Y.car){const k=KN[(wj+Q)%8];wj++;r=City.spawn(k,'#3f8fd2',Y.x+2,Y.z,rn()*6,'',{ok:1});r.own='t';r.pal=90;r.siln=1;gra.api.wAucie(r)}}
if(n%25===0){kk.clear();if(rn()<.8)kk.add('ArrowUp');else kk.add('ArrowDown');const q=rn();if(q<.25)kk.add('ArrowLeft');else if(q<.5)kk.add('ArrowRight');if(rn()<.1)kk.add('Space')}
if(r){r.pal=90}K(1);if(n%20===0)await w(1);const c=Y.car;if(!isFinite(Y.x+Y.z+(Y.y||0)))nan++;if(c){if(!isFinite(c.x+c.z+c.h+c.v+c.g.position.y))nan++;if(c.g.position.y<World.y(c.x,c.z)-2.5){dol++;gdzie.push([c.kind,c.x-O|0,c.z-P|0,+c.g.position.y.toFixed(1)])}}
for(const t of gra.traffic)if(!isFinite(t.x+t.z+t.h+(t.v||0)))nan++;globalThis.__n=n}
return JSON.stringify({Q,n:__n,zd,mx:+mx.toFixed(1),nan,dol,gdzie:gdzie.slice(0,4),wj,x:Y.x-O|0,z:Y.z-P|0,hp:Y.car&&Y.car.hp|0})
