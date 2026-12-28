const G=gra,Y=G.you;G.set.help=false;Life.d.t=1000;Pogoda.odRazu('slonce');await Goscie.laduj();await Ruchy.laduj();
const AR=JSON.parse(ARG);K(30);for(let i=0;i<8;i++){K(6);await new Promise(r=>setTimeout(r,120))}
const o=[];let t=null;for(let q=0;q<900&&!t;q++){K(2);t=G.traffic.filter(c=>!/bus|karet|polic|straz|moto|traktor/.test(c.kind)&&!c.g.userData.two&&c.v>3).sort((a,b)=>Math.hypot(a.x-Y.x,a.z-Y.z)-Math.hypot(b.x-Y.x,b.z-Y.z))[0]}
if(!t)return 'brak auta';Y.x=t.x+Math.sin(t.h)*5;Y.z=t.z+Math.cos(t.h)*5;Y.y=0;Y.by=Y.sy=undefined;t.v=AR[0];G.hero.x=Y.x;G.hero.z=Y.z;
let hit=0;for(let i=0;i<60;i++){if(!Street.state.V)t.v=AR[0];K(1);if(Street.state.V){hit=1;break}}if(!hit){Street.hurtYou(t);Kraksy.potracil(t,AR[0])}
const st=()=>{const V=Street.state.V;return [V&&V.st,V&&V.kier,V&&V.prob,V&&V.W&&+V.W.k.toFixed(2),Kraksy.kol&&Kraksy.kol.st,!document.getElementById('pie').hidden,!!Y.down,+G.hero.g.position.y.toFixed(2)]};
const wid=()=>{Y.yaw=t.h+2.1;Y.pitch=.35;Y.dist=6;K(1);R()};o.push(hit,st());
let n=0;const zd=async()=>{wid();await S(String(n++))};for(let i=0;i<240&&document.getElementById('pie').hidden;i++)K(1);o.push(st());await zd();
const B=[...document.querySelectorAll('#pie button')];o.push(B.map(b=>b.textContent));B[AR[1]||0].click();const kl=AR[2]||[14,12,14,20,60];for(const k of kl){K(k);o.push(st());await zd()}
for(let i=0;i<400&&Street.state.V;i++){K(1);if(!document.getElementById('pie').hidden){const b=document.querySelectorAll('#pie button')[AR[1]||0];b&&b.click()}}o.push(st());for(let i=0;i<260&&!(Kraksy.kol&&Kraksy.kol.st==='czeka');i++)K(1);K(20);await zd();o.push(st(),document.getElementById('act').textContent,Y.kuleje-G.T);
Y.howT=0;K(5);G.context();const a=document.getElementById('act');o.push(a.textContent);a.click();K(2);o.push([...document.querySelectorAll('#pie button')].map(b=>b.textContent));await zd();const m=Life.d.coin;const b1=[...document.querySelectorAll('#pie button')][AR[3]||0];b1&&b1.click();K(70);await zd();K(AR[3]===1?1500:160);o.push(Interwencje.E&&[Interwencje.E.st,Interwencje.E.i]);if(AR[3]===1)await zd();o.push(st(),document.getElementById('sayT').textContent,Life.d.coin-m);return JSON.stringify(o)
