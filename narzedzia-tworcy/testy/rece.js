// każda rzecz w dłoni: odległość dłoni od siatki przedmiotu (w jednostkach świata), w kilku chwilach ruchu
HUD(0);const y=gra.you;y.x=20;y.z=-14;K(10);const X0=26,Z1=-52;const out=[],Vv=()=>new THREE.Vector3(),A=Vv(),Bb=Vv(),C=Vv(),P=Vv(),Q=Vv(),Tr=new THREE.Triangle();
const odl=(o,p)=>{let b=9;o.updateMatrixWorld(true);o.traverse(m=>{if(!m.isMesh||!m.visible||m.material&&m.material.side===THREE.BackSide||m.isSprite)return;const g=m.geometry,I=g.index?g.index.array:null,Ps=g.attributes.position,N=I?I.length:Ps.count,dr=g.drawRange;for(let i=0;i<Math.min(N,dr.count);i+=3){const q=j=>I?I[j]:j;A.fromBufferAttribute(Ps,q(i)).applyMatrix4(m.matrixWorld);Bb.fromBufferAttribute(Ps,q(i+1)).applyMatrix4(m.matrixWorld);C.fromBufferAttribute(Ps,q(i+2)).applyMatrix4(m.matrixWorld);Tr.set(A,Bb,C);Tr.closestPointToPoint(p,Q);const d=Q.distanceTo(p);if(d<b)b=d}});return b};
const osoba=()=>{const n=gra.hero?null:null;const p=PEOPLE.find(q=>/Tadek|Zbyszek|Marek/.test(q.name||''))||PEOPLE[4];const g=human(Dorosli&&TRYB18?p:p,LUDZ);gra.S.add(g);g.position.set(X0,World.y(X0,Z1),Z1);return{g,u:g.userData,x:X0,z:Z1,h:0,name:'Test'}};
const n=osoba(),u=n.u;const dl=(i)=>{dlon(u.bones,i,P);n.g.updateMatrixWorld(true);return n.g.localToWorld(P.clone())};
const wyn=(co,o,rk)=>{const s=[];for(const i of rk){const d=odl(o,dl(i));s.push((i===5?'P':'L')+d.toFixed(2)+(d>.1?'!':''))}return s};
const R={};const zap=(k,s)=>{const r=R[k]||={};for(const e of s){const c=e[0],v=parseFloat(e.slice(1));r[c]=Math.max(r[c]||0,v)}};
// telefon
Zycie.telefon&&0;
for(const k in Narz.K){const c=Narz.K[k];if(!c.narz||!Narz.MODELE[c.narz])continue;Narz.pusc(n.g);const S0={t:0,i:0};const rk=[];if(c.kij){if(c.rece[0])rk.push(5);if(c.rece[1])rk.push(3)}else{if(c.pr)rk.push(5);if(c.le&&c.srodek)rk.push(3)}for(let i=0;i<60;i++){Narz.graj(n.g,k,S0,c.len/30,{});if(i>24&&i%5===0&&u.narz)zap('praca '+k+' ('+c.narz+')',wyn(k,u.narz,k==='bateria'?[3]:rk))}}
for(const k of ['szpadel','grabie','miotla','kilof','mlot','stopa'])for(const f of [0,1]){for(let i=0;i<20;i++){Narz.chodZ(u,n.g,k,1/30,1.4,f)}zap('chód '+k+(f?' pełny':''),wyn(k,u.narz,/mlot|stopa/.test(k)?[5,3]:f?[5,3]:[5]))}
Narz.pusc(n.g);
if(window.Akcja){for(const id of Object.keys(Bron.T)){if(id==='piesci')continue;for(const cel of [0,1]){Bron.daj(n,id);const a=u.ak;a.cel=cel;a.yaw=0;for(let i=0;i<30;i++){moveHuman(u,1/30,0,null);Bron.poza(n,1/30,0)}zap('broń '+id+(cel?' celuje':''),wyn(id,a.m,/dluga|ramie/.test(Bron.T[id].typ)||cel&&Bron.T[id].typ==='krotka'?[5,3]:[5]))}}}
return ['styl '+gra.set.styl+' REAL '+REAL+' skala '+LUDZ,...Object.entries(R).map(([k,r])=>k+': '+Object.entries(r).map(([c,v])=>c+v.toFixed(2)+(v>.1?' !!!':'')).join(' '))].join('\n');
