// usz.js : skutki uszkodzeń (ściąganie, poduszka, drzwi, iskry, zapis i naprawa)
(async()=>{const [b,p]=await require('./lib2')({width:520,height:340},false);const er=[];p.on('pageerror',e=>er.push(e.message+(e.stack||'').split('\n')[1]));await p.click('#play');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const y=gra.you,out=[];gra.set.crime=0;gra.set.zd=false;gra.set.budowy=false;
let P=null;for(let r=130;r<1500&&!P;r+=7)for(let a=0;a<6.28&&!P;a+=.2){const x=Math.cos(a)*r,z=Math.sin(a)*r,q=Road.at(x,z);if(q.d<1&&!Road.node(x,z,40)&&q.v&&!World.wet(x,z))P=[x-q.off,z]}
y.x=P[0];y.z=P[1];for(let i=0;i<40;i++)World.update(.1,y,gra.cam);gra.tick(.033);
const mk=(k,dx,dz,h=0)=>{const r=gra.ride(car(k,'#e5483a',''),P[0]+dx,P[1]+dz,h,k);r.own='t';r.pal=90;return r};
const run=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);gra.traffic.forEach(q=>{q.x=9999;q.z=9999});gra.tick(.033)}};
const r=mk('sedan',-2.5,-30);gra.enter(r,1);run(5);
// prosto bez uszkodzeń
const tor=()=>{r.x=P[0]-2.5;r.z=P[1]-40;r.h=0;r.v=0;r.sl=0;r.b&&gra.bezsil&&gra.bezsil(r);if(r.b){r.b.p.x=r.x;r.b.p.z=r.z;r.b.v.set(0,0,0);r.b.o.set(0,0,0);r.b.q.setFromAxisAngle({x:0,y:1,z:0},0);r.b.zapisz()}gra.keys.add('ArrowUp');run(70);gra.keys.delete('ArrowUp');return `bok ${(r.x-P[0]+2.5).toFixed(2)} przód ${(r.z-P[1]+40).toFixed(1)} v ${r.v.toFixed(1)} h ${r.h.toFixed(2)}`};
out.push('zdrowe: '+tor());
Silnik.zniszczenia.skrzyw(r.g,.15);out.push('krzywe lewe: '+tor()+' koło rot '+r.g.userData.bones[1].rotation.z.toFixed(2)+','+r.g.userData.bones[2].rotation.z.toFixed(2));
const st=Silnik.zniszczenia.stan(r.g);out.push('stan '+JSON.stringify(st).slice(0,120));
r.hp=30;out.push('hp30: '+tor());r.hp=100;
// uderzenie w ciężkie auto
const w=mk('straz',-2.5,40,1.57);r.x=P[0]-3.1;r.z=P[1]+5;r.h=0;r.b.p.x=r.x;r.b.p.z=r.z;r.b.v.set(0,0,18);r.b.q.setFromAxisAngle({x:0,y:1,z:0},0);r.b.o.set(0,0,0);r.b.zapisz();let pod=0,isk=0;const cn=gra.puff;let s0=-1;run(75,i=>{gra.keys.add('ArrowUp');const m=[];r.g.traverse(o=>{if(o.geometry&&o.scale.x<1.1&&o.parent===r.g.userData.bones[0]&&o.material&&0)m.push(o)});});gra.keys.delete('ArrowUp');
const u=r.g.userData;out.push(`po uderzeniu hp ${Math.round(r.hp)} zb ${(u.zb||0).toFixed(2)} drz ${JSON.stringify(u.lod&&u.lod.wl&&u.lod.wl.drz||0)} pd ${!!r.pdT} auto w siodle ${y.car===r} v ${r.v.toFixed(1)}`);
run(20);gra.cam.position.set(r.x-4.5,2.6,r.z-1);gra.cam.lookAt(r.x,1,r.z);gra.ren.shadowMap.needsUpdate=true;gra.ren.render(gra.S,gra.cam);const a=gra.ren.domElement.toDataURL('image/jpeg',.8);
Silnik.zniszczenia.napraw(r.g);out.push('po naprawie zb '+u.zb+' rot '+u.bones[1].rotation.z+' drz '+JSON.stringify(u.lod&&u.lod.wl&&u.lod.wl.drz||0));
return [out.join('\n'),a]});console.log(r[0]);require('fs').writeFileSync('usz.jpg',Buffer.from(r[1].split(',')[1],'base64'));console.log(er.slice(0,5));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,900));process.exit(1)})
