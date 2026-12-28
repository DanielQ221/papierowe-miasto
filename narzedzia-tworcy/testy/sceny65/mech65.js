const AR=JSON.parse(ARG||'[]');const G=gra,Y=G.you,o=[],zd=async(d=6)=>{G.context();R();await S();};
Life.d.coin=200;K(40);
const mow=()=>{const s=document.getElementById('sayT');return s&&s.textContent};const pie=()=>[...document.querySelectorAll('#pie:not([hidden]) button')].map(b=>b.textContent);const wez=t=>{const b=[...document.querySelectorAll('#pie button')].find(b=>b.textContent.includes(t));b&&b.click();return !!b;};
const q=Serwis.przyDrodze(Y.x,Y.z);const r=G.ride(car(AR[1]||'miejski','#3f6fd2'),q.x,q.z,q.h,'');Y.x=q.x-Math.cos(q.h)*3.4;Y.z=q.z+Math.sin(q.h)*3.4;Y.yaw=q.h+2.4;Y.dist=7;K(5);
const pp=Podz.stan?Podz.stan(r):null;r.hp=AR[2]??0;r.dead=r.hp<=0;o.push(['auto',!!r,r.hp,r.dead,Mechanik.ocena(r,0)]);
Warsztat.wezwij(r,0);const e=()=>Warsztat.ekipy[0];o.push(!!e());
let i=0;for(;i<90&&e()&&e().st!=='pracuje';i++)K(20);o.push(['przyjazd',i,e()&&e().st]);K(40);await zd();for(i=0;i<40&&!pie().length;i++)K(20);o.push([i,mow(),pie(),r.hp]);await zd();
if(AR[0]){o.push(wez(AR[0]));K(60);o.push([mow(),pie()]);await zd();K(200);await new Promise(r=>setTimeout(r,2500));K(60);o.push([mow(),pie(),r.hp,r.x|0,r.z|0,!!Serwis.holowanie,e()&&e().st]);await zd();K(400);await zd();o.push([mow(),r.hp,r.x|0,r.z|0,Life.d.coin]);}
return JSON.stringify(o);
