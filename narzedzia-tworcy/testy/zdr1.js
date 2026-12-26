const out=[],y=gra.you;gra.set.help=false;Pogoda.ustaw('slonce',1);Life.d.t=11*60;Life.d.coin=200;Street.state.posts.length=0;const P=(o)=>{const s=Poz.kopia();for(const k in o)s.p[k]=typeof o[k]==="number"?o[k]?{x:o[k]}:{wyl:1,l:1}:o[k];Poz.przyjmij(s)};const z=Zdrowie.stan;Zdarzenia.koniec();
const reset=()=>{Zdrowie.wylecz();gra.T;for(const k in z.cz)z.cz[k]=100};
// urazy przy trzech poziomach
for(const v of [.6,1,1.5]){P({obrg:v});reset();K(130);const a=Zdrowie.zran(3,'noga');out.push('obrażenia gracza '+v+': uraz klasy 3 = '+a.toFixed(0)+' pkt, tempo '+Zdrowie.tempo().toFixed(2)+' bieg '+Zdrowie.bieg())}
P({obrg:1,niesm:true});reset();K(130);out.push('nieśmiertelność: '+Zdrowie.zran(4,'glowa'));P({niesm:false});
const chod=()=>{y.x=0;y.z=30;y.h=0;y.car=null;y.yaw=0;const p=[y.x,y.z];gra.keys.add('KeyW');K(60);gra.keys.delete('KeyW');K(5);return Math.hypot(y.x-p[0],y.z-p[1])/2};
reset();y.kuleje=0;out.push('bieg zdrowy '+chod().toFixed(1)+' m/s');z.cz.np=20;K(5);out.push('noga 20: '+chod().toFixed(1)+' m/s, kuleje '+(y.kuleje>gra.T)+', etykieta '+document.getElementById('zdrA').textContent+' ukryta '+document.getElementById('zdrA').hidden);P({urazy:false});out.push('skutki urazów wył.: '+chod().toFixed(1));P({urazy:true});
z.cz.rp=10;out.push('ręka 10: praca × '+Zdrowie.reka.toFixed(2));
for(const v of [.5,1,2]){P({regen:v});reset();z.cz.tulow=40;Swiat.skok?0:0;const a=z.cz.tulow;Zdrowie.minuty(120);out.push('powrót do zdrowia '+v+': +'+(z.cz.tulow-a).toFixed(1)+' w 2 h')}P({regen:1});reset();z.cz.tulow=40;z.op.tulow=1;Zdrowie.minuty(120);out.push('z opatrunkiem: +'+(z.cz.tulow-40).toFixed(1));z.cz.tulow=40;z.op={};Zdrowie.minuty(480,1);out.push('po 8 h snu: '+z.cz.tulow.toFixed(0));
// zimno
Pogoda.s.temp=-12;for(const v of [0,.5,1,1.7]){P({tempz:v});reset();for(let i=0;i<90;i++){Pogoda.s.temp=-12;Zdrowie.minuty(1)}out.push('mróz −12, wpływ '+v+': wychłodzenie '+z.wych.toFixed(0)+' tempo '+Zdrowie.tempo().toFixed(2))}
P({tempz:1});reset();for(let i=0;i<90;i++){Pogoda.s.temp=36;Zdrowie.minuty(1)}out.push('upał 36: '+z.wych.toFixed(0)+', odczuwa '+Zdrowie.odczuwa().toFixed(0));Pogoda.s.temp=20;for(let i=0;i<60;i++)Zdrowie.minuty(1);out.push('po godzinie w 20: '+z.wych.toFixed(0));
// okna
z.cz.np=35;z.cz.glowa=70;z.chor=Life.d.day*1440+Life.d.t+500;z.apt={band:2,lek:1};Life.bag('z');await S('okno');[...document.querySelectorAll('#lifeB button')].find(b=>/opatrunek \(/.test(b.textContent)).click();[...document.querySelectorAll('#lifeB button')].find(b=>/Weź lek/.test(b.textContent)).click();out.push('po opatrunku noga '+z.cz.np+' op '+JSON.stringify(z.op)+' chory '+z.chor+' apt '+JSON.stringify(z.apt));gra.set.help=false;document.querySelector('#life [data-x]').click();
// kasa
for(const v of [.7,1,1.4]){P({place:v});out.push('wynagrodzenia '+v+': 20 → '+Kasa.stawka(20))}P({place:1});for(const v of [.7,1,1.4]){P({culep:v});out.push('ulepszenia '+v+': alarm '+Kasa.ulep(40))}P({culep:1});
for(const v of [0,.5,1,1.6]){P({rach:v});Life.d.coin=200;const a=Kasa.rachunki(1);out.push('rachunki '+v+': '+a+' portfel '+Life.d.coin)}P({rach:1});Life.d.coin=1;Kasa.rachunki(3);out.push('dług '+Kasa.bank.dlug+', wypłata 20 daje '+Kasa.pensja(20)+', dług '+Kasa.bank.dlug);
Life.d.coin=77;P({bezkon:true});out.push('bez ograniczeń: '+Life.d.coin);P({bezkon:false});out.push('po wyłączeniu: '+Life.d.coin);Kasa.okno();await S('bank');document.querySelector('#life [data-x]').click();
// opis odgłosów
P({napodg:true});Dzwiek.halas(y.x+10,y.z,40,'klakson');const o=document.getElementById('odg');out.push('opis: '+o.textContent+' widać '+!o.hidden);P({napodg:false});
for(const [n,h] of [['dzień',12],['noc',23]])for(const v of [1,1.5,2.4]){P({noc:v});Life.d.t=h*60;out.push('zagrożenie '+n+' '+v+': '+Zdarzenia.grozba().toFixed(2))}
return out.join('\n');
