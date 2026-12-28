const AR=JSON.parse(ARG||'[]');const G=gra,Y=G.you,o=[],zd=async()=>{G.context();R();await S();};
Poz.w.goscie=1;Life.d.coin=200;
const T=t=>document.querySelector(t);const pie=()=>[...document.querySelectorAll('#pie:not([hidden]) button')].map(b=>b.textContent);const wez=t=>{const b=[...document.querySelectorAll('#pie button')].find(b=>b.textContent.includes(t));b&&b.click();return !!b;};
const mow=()=>T('#tel')&&!T('#tel').hidden?T('#tel p').textContent:null;
K(60);
if(AR[0]==='okno'){City.kit;document.getElementById('bPhone').click();K(3);await zd();Dzwon.znajomy('kasia');K(200);o.push(mow());K(100);o.push(mow(),pie());await zd();wez('słychać');K(200);o.push(mow());K(250);o.push(pie());wez('Spotkajmy');K(300);o.push(mow());await zd();K(500);o.push(Ekipa.E.map(n=>n.name));await zd();}
if(AR[0]==='taxi'){Dzwon.taxiRozmowa();K(260);o.push(mow());K(60);o.push([...document.querySelectorAll('#lifeB button')].map(b=>b.textContent).slice(0,8));await zd();const b=[...document.querySelectorAll('#lifeB button')].find(b=>/Molo|Szpital/.test(b.textContent));b&&b.click();o.push(b&&b.textContent);K(120);o.push(mow(),!!Dzwon.T);let i=0;for(;i<60&&!(Dzwon.T&&Dzwon.T.stoi);i++)K(40);o.push(i,Dzwon.T&&Dzwon.T.e.st);const e=Dzwon.T&&Dzwon.T.e;if(e){Y.x=e.x-Math.cos(e.h)*2.6;Y.z=e.z+Math.sin(e.h)*2.6;K(5);await zd();Dzwon.wsiadz();K(120);await zd();K(200);o.push([!!Y.car,e.st,e.v]);await zd();const x0=Y.x;for(let i=0;i<14;i++)K(60);await new Promise(r=>setTimeout(r,2500));K(30);o.push([!!Y.car,Math.hypot(Y.x-x0,0)|0,Life.d.coin]);await zd();}}
if(AR[0]==='pizza'){Dzwon.pizza();K(260);o.push(mow(),pie());wez('Pizza');K(150);o.push(mow());let i=0;for(;i<80&&!(Dzwon.B&&Dzwon.B.L.length);i++)K(30);K(20);o.push(i,Dzwon.B&&Dzwon.B.st);await zd();for(i=0;i<40&&Dzwon.B&&!Dzwon.B.dal;i++)K(10);await zd();K(60);await zd();K(100);o.push(Life.d.need.j,Life.d.coin);await zd();}
if(AR[0]==='karetka'){const e=Dzwon.karetka();o.push(!!e);for(let i=0;i<80&&!(e&&e.przy);i++)K(30);o.push(e&&e.st);K(40);await zd();K(200);await zd();}
if(AR[0]==='zlec'){Dzwon.zlecenie('kapitan');K(30);let i=0;for(;i<60&&!Rozm.on;i++)K(20);o.push(i,Rozm.on);await zd();}
return JSON.stringify(o);
