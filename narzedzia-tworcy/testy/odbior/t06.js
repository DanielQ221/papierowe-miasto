// test 06: dół na trasie przechodnia: omija go, a po zasypaniu idzie prosto
const out=[],Y=gra.you;Pogoda.ustaw('slonce',1);Life.d.t=11*60;gra.set.crime=0;Y.x=20;Y.z=-46;K(30);
const wol=(x,z)=>{for(let i=-3;i<=3;i+=.5)for(let j=-7;j<=7;j+=.5)if(!gra.free(x+i,z+j,.6)||Lopata.zakaz(x+i,z+j)||Lopata.twardo(x+i,z+j)||Road.at(x+i,z+j).d<7.5)return 0;return 1};let q=null;for(let r=0;r<90&&!q;r+=3)for(let a=0;a<6.28;a+=.3){const x=-30+Math.cos(a)*r,z=30+Math.sin(a)*r;if(wol(x,z)){q=[x,z];break}}if(!q)return 'brak miejsca';
Y.x=q[0]+12;Y.z=q[1];K(30);const n=gra.api.person(PEOPLE[5],q[0],q[1]-6,'Pan Test',['Hej']);n.klon=1;gra.npcs.push(n);n.sp=1.4;
const przejscie=nm=>{n.x=q[0];n.z=q[1]-6;n.zaj=null;let mn=0,od=0,t=0,wDole=0;for(;t<900;t++){n.wait=0;n.zaj=null;n.talk=0;n.tx=q[0];n.tz=q[1]+6;K(1);const h=Ziemia.h(n.x,n.z);if(Math.abs(h)>.2)wDole++;mn=Math.min(mn,h);od=Math.max(od,Math.abs(n.x-q[0]));if(Math.hypot(n.x-q[0],n.z-q[1]-6)<.6)break}out.push(`${nm}: doszedł ${t<900} po ${(t/30).toFixed(1)} s, największe zejście z linii ${od.toFixed(2)} m, najgłębiej ${mn.toFixed(2)} m, klatek w dole ${wDole}`)};
przejscie('przed');
let p=null;for(const [x,z] of [[q[0],q[1]]]){p=Lopata.pole(x,z);for(let k=0;k<p.H.length;k++){const w=p.sw(k%p.n*Ziemia.K-p.sz/2,(k/p.n|0)*Ziemia.K-p.dl/2);if(Math.hypot(w[0]-x,w[1]-z)<1)p.H[k]=-.7}p.zm=1}K(5);out.push('dół w środku '+Ziemia.h(q[0],q[1]).toFixed(2));przejscie('z dołem');przejscie('z dołem 2');Z(q[0]+4,3,q[1]-1,q[0],0,q[1]);await S('d');
for(let k=0;k<p.H.length;k++)p.H[k]=0;p.zm=1;K(40);przejscie('po zasypaniu');return out.join('\n')
