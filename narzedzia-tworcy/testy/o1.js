// ogród: placement, prace, wzrost, skrzynia na betonie, zapis
const out=[],y=gra.you;let last='';Stroj.praca=()=>{};Life.d.coin=300;Life.d.need.e=100;const w=()=>{for(let j=0;j<900&&(Prace.robi||j<2);j++)K(1)};
const naO=(o,i)=>{const T=Ogrod.TYP[o.typ],q=o.pole?o.pole.sw(...T.pkt[i]):[o.x+T.pkt[i][0]*Math.cos(o.h),o.z-T.pkt[i][0]*Math.sin(o.h)];return q};
// miejsce na trawie i na betonie
const szuk=typ=>{for(let r=5;r<100;r+=1.5)for(let a=0;a<6.28;a+=.3){const x=20+Math.cos(a)*r,z=20+Math.sin(a)*r;const q=Ogrod.ocena(x,z,0,typ);if(q.ok&&q.sl>(typ==='skrzynia'?.2:.7)&&(typ!=='skrzynia'||Lopata.twardo(x,z)===1&&Road.at(x,z).d>7))return[x,z,q]}return null};
const A=szuk('mala'),B=szuk('skrzynia');out.push('trawa '+JSON.stringify(A),'beton '+JSON.stringify(B));
// zła lokalizacja
const zl=[['jezdnia',35,20,'grunt'],['chodnik',32,20,'mala'],['beton',B[0],B[1],'mala']].map(([n,x,z,t])=>n+': '+Ogrod.ocena(x,z,0,t).t);out.push(...zl);
y.x=A[0];y.z=A[1]-2.4;y.h=0;K(3);Ogrod.przymierz('mala');y.h=0;K(10);out.push('podgląd '+JSON.stringify(Ogrod.P.o)+' '+Ogrod.nearby().map(q=>q[1]).join('|'));Ziemia.tick(1);Z(y.x+3.5,3.2,y.z-2.5,A[0],.2,A[1]);HUD(0);await S('podglad');Ogrod.zaloz();const o=Ogrod.O[0];
for(let i=0;i<4;i++){const seq=[];for(let k=0;k<9;k++){const s=o.st[i];Life.d.need.e=80;const q=naO(o,i);y.x=q[0];y.z=q[1]-.8;y.h=0;const c=Ogrod.czyn(o,i);if(!c)break;seq.push(c[0]);if(c[0]==='Posadź'){c[1]();document.querySelectorAll('#pie button')[i].click();}else c[1]();w()}out.push(i+': '+seq.join(' → ')+' | '+JSON.stringify([o.st[i].e,o.st[i].k,+o.st[i].t.toFixed(1),Math.round(o.st[i].w)]))}
Ziemia.tick(1);Z(A[0]+3,3,A[1]-3,A[0],.2,A[1]);await S('posadzone');
Pogoda.s.temp=20;for(let m=0;m<900;m+=30){Ogrod.minuty(30);for(const s of o.st){if(s.w<30)s.w=80;if(s.cho&&m<400)s.cho=0;}}out.push('po 900 min: '+o.st.map(s=>`${s.k} ${s.t.toFixed(0)}% zd${s.zd.toFixed(0)} chw${s.ch.toFixed(0)} cho${s.cho}`).join('; '));K(2);Ziemia.tick(1);Z(A[0]+3,3,A[1]-3,A[0],.3,A[1]);await S('urosly');
for(let i=0;i<4;i++){const s=o.st[i];if(s.t<100)continue;const q=naO(o,i);y.x=q[0];y.z=q[1]-.8;const k=s.k,a=Life.d.inv[k]||0;const c=Ogrod.czyn(o,i);c[1]();w();out.push(`${c[0]} ${k}: ${a}→${Life.d.inv[k]} e=${s.e} t=${s.t}`)}
// skrzynia na betonie
y.x=B[0];y.z=B[1]-1.6;y.h=0;K(3);Ogrod.przymierz('skrzynia');y.h=0;K(10);const c0=Life.d.coin;Ogrod.zaloz();const b=Ogrod.O[1];out.push('skrzynia '+!!b+' koszt '+(c0-Life.d.coin)+' pola pod: '+Ziemia.POLA.filter(p=>Math.hypot(p.x-b.x,p.z-b.z)<2).length);for(let k=0;k<4;k++){const q=naO(b,0);y.x=q[0];y.z=q[1]-1;y.h=0;const c=Ogrod.czyn(b,0);if(!c)break;out.push('  '+c[0]);if(c[0]==='Posadź'){c[1]();document.querySelectorAll('#pie button')[1].click();for(let j=0;j<22;j++)K(1);Z(b.x+2,1.8,b.z-2,b.x,.6,b.z);await S('sadzi');w()}else{c[1]();w()}}for(let j=0;j<60;j++)Ogrod.tick(1);out.push('bryła '+World.tile(b.x,b.z).solid.includes(b.sol)+' wejdzie: '+gra.free(b.x,b.z,.3));
Pogoda.s.temp=22;b.st[0].w=100;Ogrod.minuty(300);b.st[0].w=90;Ogrod.minuty(300);K(1);Z(b.x+2,1.8,b.z-2,b.x,.6,b.z);await S('skrzynia');
// mróz
const s0={e:4,k:'pomidor',t:50,w:60,ch:0,zd:100,cho:0},s1={...s0,k:'marchew'};Pogoda.s.temp=-3;for(let i=0;i<30;i++){Ogrod.rosnij(s0,o,20);Ogrod.rosnij(s1,o,20)}out.push('mróz -3, 600 min: pomidor zd '+s0.zd.toFixed(0)+' e'+s0.e+', marchew zd '+s1.zd.toFixed(0));
Ogrod.zapisz();const z0=JSON.stringify(Life.d.city.ogr);Ogrod.wczytaj();Ogrod.zapisz();out.push('zapis zgodny '+(z0===JSON.stringify(Life.d.city.ogr))+' '+z0.length);
Life.d.city.ogr=[{p:Life.d.city.ogr[0]?[A[0],A[1],0,5,5.2,'']:[],s:[[0,'',0,0],[1,'',0,0],[2,'',0,0],[3,'dynia',55,40],[3,'marchew',100,0],[0,'',0,0]],d:0}];Ogrod.wczytaj();out.push('stary zapis: '+Ogrod.O.map(o=>o.typ+' '+o.st.map(s=>s.e+s.k+s.t).join(',')).join(' '));return out.join('\n');
