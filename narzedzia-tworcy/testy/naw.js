// naw.js : prędkości i poślizg na nawierzchniach; naw.js droga : szuka dróg polnych i robi zdjęcia
(async()=>{const R=process.argv[2]||'tab';const [b,p]=await require('./lib2')({width:760,height:440},false);const er=[];p.on('pageerror',e=>er.push(e.message+(e.stack||'').split('\n')[1]));await p.click('#play');await p.waitForTimeout(6000);
const r=await p.evaluate(R=>{window.requestAnimationFrame=()=>0;const y=gra.you,out=[];gra.set.crime=0;gra.set.zd=false;gra.set.budowy=false;
const go=(x,z,n=60)=>{y.x=x;y.z=z;for(let i=0;i<n;i++)World.update(.1,y,gra.cam);gra.tick(.033)};
const run=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);gra.traffic.forEach(q=>{q.x=9999;q.z=9999});gra.tick(.033)}};
const pics=[];const shot=(cx,cy,cz,x,yy,z)=>{gra.cam.position.set(cx,cy,cz);gra.cam.lookAt(x,yy,z);gra.cam.updateMatrixWorld();gra.ren.shadowMap.needsUpdate=true;gra.ren.render(gra.S,gra.cam);pics.push(gra.ren.domElement.toDataURL('image/jpeg',.82))};
if(R==='tab'){
 // równa polana: podstawiona nawierzchnia pod koła
 const N0=Silnik.env.nawierzchnia;let id='road';Silnik.env.nawierzchnia=()=>id;const [i,j]=World.where('lotnisko');
 const P=[(i)*224,(j)*224];go(P[0]+40,P[1]+20);const P1=[P[0]-2.5,P[1]-90];
 for(const kind of ['auto','sport','jeep','motocykl','bus']){const r=gra.ride(car(kind,'#e5483a',''),P1[0],P1[1],0,kind);r.own='t';r.pal=90;gra.enter(r,1);run(3);
  for(id of ['road','dirt','grass','sand','snow','mud','ice']){const T=Silnik.nawierzchnie.T;let mx=0,t50=0,air=0;const re=()=>{r.b.p.x=P1[0];r.b.p.z=P1[1];r.b.v.set(0,0,0);r.b.o.set(0,0,0);r.b.q.setFromAxisAngle({x:0,y:1,z:0},0);r.b.zapisz();r.b.wczytaj()};re();r.hp=100;r.pal=90;
   gra.keys.add('ArrowUp');let t=0;run(150,()=>{t+=.033;if(!t50&&r.v>10)t50=t;mx=Math.max(mx,r.v);if(r.z>P1[1]+150){r.b.p.z=P1[1];r.b.zapisz()}r.b.p.x=P1[0];if(r.b.styk<2)air++;y.x=r.x;y.z=r.z});gra.keys.delete('ArrowUp');
   re();r.b.v.set(0,0,12);r.b.zapisz();gra.keys.add('ArrowDown');let d=0,z0=r.z;run(200,()=>{if(r.v>.3)d=r.z-z0});gra.keys.delete('ArrowDown');
   re();r.b.v.set(0,0,14);r.b.zapisz();gra.keys.add('ArrowLeft');let sl=0;run(40,()=>{sl=Math.max(sl,Math.abs(r.sl||0))});gra.keys.delete('ArrowLeft');const h=r.h;
   out.push(`${kind.padEnd(9)} ${id.padEnd(6)} max ${(mx*3.6).toFixed(0).padStart(4)} km/h, 0-36 w ${t50?t50.toFixed(1):'-'} s, hamowanie z 43: ${d.toFixed(0)} m, skręt ${(h*57.3).toFixed(0)}°, bok ${sl.toFixed(1)}, w powietrzu ${air}`)}
  gra.leave();r.x=9999;r.g.position.x=9999}
}
if(R==='droga'){for(const k of ['farma','las','jezioro','gory','zoo','jesien','bajka','zamek','pustynia','dzungla','wisnie']){const [i,j]=World.where(k);go(i*224+3,j*224+3,140);const t=World.tile(i*224,j*224);out.push(k+' dróg '+(t.dr||[]).length+' długość '+(t.dr||[]).map(P=>{let l=0;P.forEach((p,n)=>{if(n)l+=Math.hypot(p[0]-P[n-1][0],p[1]-P[n-1][1])});return l.toFixed(0)}).join(', ')+' kratki '+(t.dk?t.dk.size:0)+' znaki D-46: '+t.signs.filter(s=>s[0]==='D-46').length);
 if(['farma','las','pustynia'].includes(k)&&t.dr[0]){const P=t.dr[0],m=P.length>>1,a=P[Math.max(0,m-9)],c=P[m];const X=t.x,Z=t.z;shot(X+a[0],World.y(X+a[0],Z+a[1])+3.6,Z+a[1],X+c[0],World.y(X+c[0],Z+c[1])+.4,Z+c[1]);const e=P[0];shot(X+e[0]-Math.sign(e[0])*8,3.4,Z+e[1]-Math.sign(e[1])*5,X+e[0]+Math.sign(e[0])*8,.8,Z+e[1])}}}
return [out.join('\n'),pics]},R);console.log(r[0]);r[1].forEach((a,i)=>require('fs').writeFileSync(`naw_${i}.jpg`,Buffer.from(a.split(',')[1],'base64')));console.log(er.slice(0,5));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,900));process.exit(1)})
