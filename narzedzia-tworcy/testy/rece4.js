HUD(0);const y=gra.you;y.x=20;y.z=-14;K(10);const X0=26,Z1=-52;const p=PEOPLE.find(q=>/Tadek/.test(q.name||''))||PEOPLE[4];const g=human(p,LUDZ);gra.S.add(g);g.position.set(X0,World.y(X0,Z1),Z1);const u=g.userData;y.x=X0-3;y.z=Z1+7;K(4);
Narz.daj(g,'taczka');for(const q of [0,.5,1]){for(let i=0;i<20;i++)Narz.pchaj(u,1/30,q?0:1.2,q);Z(X0+2.4,1.25,Z1+1.4,X0,.6,Z1+.6);await S('t'+q)}
