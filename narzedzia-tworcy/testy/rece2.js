HUD(0);const y=gra.you;y.x=20;y.z=-14;K(10);const X0=26,Z1=-52;const p=PEOPLE.find(q=>/Tadek/.test(q.name||''))||PEOPLE[4];const g=human(p,LUDZ);gra.S.add(g);g.position.set(X0,World.y(X0,Z1),Z1);const u=g.userData;
y.x=X0+8;y.z=Z1+4;K(4);
for(const [k,w] of [['grabie','c'],['kilof','c'],['kilof','p'],['grab','p'],['zamiataj','p'],['zaprawa','p'],['maluj','p'],['przytnij','p'],['nabierz','p'],['stopa','p'],['mlotek','p'],['stuknij','p']]){Narz.pusc(g);const S0={t:0,i:0};for(let i=0;i<24;i++)w==='c'?Narz.chodZ(u,g,k,1/30,1.4,0):Narz.graj(g,k,S0,1/30,{});const cc=u.narz;Z(X0+1.9,1.3,Z1+1.5,X0,.8,Z1);await S(k+w)}
const kk=Narz.MODELE;return Object.keys(Narz.K).filter(k=>/grab|zam|kilof|zapr|maluj|przyt|stopa/.test(k)).map(k=>k+' '+JSON.stringify(Narz.K[k].rece)).join('; ');
