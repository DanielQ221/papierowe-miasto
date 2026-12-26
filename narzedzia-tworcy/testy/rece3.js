HUD(0);const y=gra.you;y.x=20;y.z=-14;K(10);const X0=26,Z1=-52;const p=PEOPLE.find(q=>/Tadek/.test(q.name||''))||PEOPLE[4];const g=human(p,LUDZ);gra.S.add(g);g.position.set(X0,World.y(X0,Z1),Z1);const u=g.userData,n={g,u,x:X0,z:Z1,h:0,name:'Pan Test'};
y.x=X0+8;y.z=Z1+4;K(4);const z=async s=>{Z(X0+1.7,1.25,Z1+1.6,X0,.9,Z1);await S(s)};
Zycie.telefon(n,1);for(let i=0;i<20;i++)moveHuman(u,1/30,0,'telefon');await z('telefon');for(let i=0;i<20;i++)moveHuman(u,1/30,0,'dzwoni');await z('dzwoni');Zycie.telefon(n,0);
Narz.daj(g,'taczka');for(let i=0;i<20;i++)Narz.pchaj(u,1/30,1.2,0);Z(X0+2.4,1.25,Z1+1.2,X0,.7,Z1+.5);await S('taczka');Narz.pusc(g);
const S0={t:0,i:0};for(let i=0;i<26;i++)Narz.graj(g,'zamiataj',S0,1/30,{});await z('miotla');Narz.pusc(g);
if(window.Akcja)for(const id of ['kij','pistolet','karabin','butelka']){Bron.daj(n,id);u.ak.cel=0;for(let i=0;i<30;i++){moveHuman(u,1/30,0,null);Bron.poza(n,1/30,0)}await z(id)}
return Object.keys(Zycie).join();
