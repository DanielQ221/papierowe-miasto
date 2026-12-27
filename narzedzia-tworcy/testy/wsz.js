// zbliżenia tylnej ściany i boków: ARG "SKLEP,PIEKARNIA"
HUD(0);const W=[];let k=0;Life.d.t=12*60;gra.set.day='auto';gra.you.x=8;gra.you.z=20;K(4);const T0=(ks=>{for(const t of World.tiles.values())for(const d of t.doors)if(d.kind===ks)return d});
const D0=[...World.tiles.values()].flatMap(t=>t.doors)[0];
const zd=async(...a)=>{const c=gra.cam;Z(...a);await S(k++)};
for(const kd of ARG.split(',')){const d={...(T0(kd)||D0),kind:kd,nm:kd,s:.37};Life.enter(d);for(let i=0;i<60&&!Life.inside;i++){await new Promise(r=>setTimeout(r,40));K(1)}await new Promise(r=>setTimeout(r,650));K(14);const r=Inn.room;
await zd(-r.w*.22,3.4,r.d*.32,-r.w*.24,1.5,-r.d/2);await zd(r.w*.22,3.4,r.d*.32,r.w*.24,1.5,-r.d/2);
// nakładanie się mebli i osób
const its=Inn.its.filter(o=>!o.f.wall&&!o.f.flat&&!o.f.suf),B=its.map(o=>{const s=o.r%2?[o.f.d,o.f.w]:[o.f.w,o.f.d];return[o.k,o.x-s[0]/2,o.x+s[0]/2,o.z-s[1]/2,o.z+s[1]/2]});
for(let i=0;i<B.length;i++){for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j],q=Math.min(a[2],b[2])-Math.max(a[1],b[1]),w=Math.min(a[4],b[4])-Math.max(a[3],b[3]);if(q>.12&&w>.12)W.push(kd+' nachodzą: '+a[0]+' '+b[0]+' '+q.toFixed(2)+'x'+w.toFixed(2))}const a=B[i];if(a[1]<-r.w/2-.05||a[2]>r.w/2+.05||a[3]<-r.d/2-.05||a[4]>r.d/2+.05)W.push(kd+' poza ścianą: '+a[0]);if(a[2]>-2&&a[1]<2&&a[4]>r.d/2-2.6)W.push(kd+' przy drzwiach: '+a[0]);for(const n of Inn.folk)if(!n.menu&&n.x>a[1]&&n.x<a[2]&&n.z>a[3]&&n.z<a[4])W.push(kd+' osoba w meblu: '+n.name+' '+a[0]+' sat '+(n.u&&n.u.sat))}
// dojście: siatka co .5 m od drzwi do każdej osoby z menu i do każdego mebla z użyciem
const wol=(x,z)=>{const p=Inn.push(x,z,.42);return Math.hypot(p[0]-x,p[1]-z)<.05},V=new Set,Q=[[0,Math.round((r.d/2-1.2)*2)]];V.add(Q[0].join());while(Q.length){const [a,b]=Q.shift();for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=[a+i,b+j],s=n.join();if(!V.has(s)&&wol(n[0]/2,n[1]/2)&&Math.abs(n[0]/2)<r.w/2&&Math.abs(n[1]/2)<r.d/2){V.add(s);Q.push(n)}}}
const P=[...V].map(s=>s.split(',').map(q=>q/2)),bl=(x,z)=>Math.min(...P.map(p=>Math.hypot(p[0]-x,p[1]-z)));for(const n of Inn.folk)if(n.menu&&bl(n.x,n.z)>2.9)W.push(kd+' daleko do osoby '+n.name+' '+bl(n.x,n.z).toFixed(1));for(const o of Inn.its)if(o.f.use&&!o.f.wall){const [x,z]=Inn.spot(o);if(bl(x,z)>1.1)W.push(kd+' trudny dostęp '+o.k+' '+bl(x,z).toFixed(1))}
Life.exit(true);K(4);await new Promise(r=>setTimeout(r,220))}
return W.join('\n')||'czysto'
