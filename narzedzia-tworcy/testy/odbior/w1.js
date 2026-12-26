// testy 07, 08, 09, 14: jedno naciśnięcie, zamknięte, zajęte, przerwanie, brak świadków, wypożyczone
const out=[],y=gra.you,$=i=>document.getElementById(i);Life.d.need.e=100;const akt=()=>{gra.context();return [$('act'),$('act2'),$('act3')].map(b=>b.hidden?'-':b.textContent).join(' | ')};
const klik=()=>{gra.context();$('act').onclick()};const R=gra.rides.filter(r=>r.g.userData.drz&&!r.own);out.push('aut: '+R.length+' '+R.map(r=>{const k=Klucze.stan(r);return k.wl+(k.zam?'Z':'')+(k.klucz?'':'-')}).join(','));
const bezL=()=>{for(const n of [...gra.npcs])if(Math.hypot(n.x-y.x,n.z-y.z)<70){n.x=9e2;n.z=9e2;n.g.visible=false}};
const r=R.find(r=>Road.at(r.x,r.z).d>4&&!Klucze.przyDrzwiach(r,1)&&!Klucze.przyDrzwiach(r,-1))||R[0];Object.assign(Klucze.stan(r),{wl:'obcy',zam:0,klucz:1});const przy=(r,s,d=1.9)=>{y.x=r.x+Math.cos(r.h)*s*d;y.z=r.z-Math.sin(r.h)*s*d;y.h=0;K(3)};
// 07
przy(r,1);out.push('07 przyciski: '+akt());klik();out.push('   okno wyboru: '+!$('pie').hidden+' okno: '+!!gra.open);let n=0;while(!y.car&&n<200){K(1);n++}out.push('   w aucie po '+(n/30).toFixed(1)+' s; pasażer '+(y.car&&y.car.pasaz)+' silnik '+(await new Promise(f=>setTimeout(()=>f(y.car&&y.car.siln),400)))+' alarm '+(y.car&&y.car.alarm||0)+' gwiazdki '+!!City.state.W+' spraw '+Wiedza.spr.length);
// 09 odjazd bez świadków
Pogoda.ustaw('slonce',1);gra.set.help=false;const p0=[r.x,r.z];gra.keys.add('ArrowUp');for(let i=0;i<8;i++){bezL();K(30)}gra.keys.delete('ArrowUp');out.push('09 przejechane '+Math.hypot(r.x-p0[0],r.z-p0[1]).toFixed(0)+' m, odj '+r.odj+', spraw '+Wiedza.spr.length+', telefonów '+Wiedza.tel.length+', pościg '+!!City.state.W+', właściciel zauważy za '+(Wiedza.cz[0]?Math.round(Wiedza.cz[0].kiedy-Wiedza.min()):'?')+' min');
r.v=0;K(20);gra.leave?0:0;out.push('   w aucie: '+akt());
const wy=async()=>{klik();for(let i=0;i<90&&(y.car||y.wsi);i++)K(1)};await wy();out.push('   wysiadł '+!y.car);
// 05 fotel pasażera
r.v=0;przy(r,-1);klik();for(let i=0;i<200&&!y.car;i++)K(1);out.push('05 od strony pasażera: '+(y.car?'pasaz='+y.car.pasaz:'NIE wsiadł: '+Klucze.przyDrzwiach(r,1)+'/'+Klucze.przyDrzwiach(r,-1)+' wsi '+!!y.wsi+' '+$('say').textContent)+' '+akt());if(!y.car)return out.join('\n');Z(r.x+Math.sin(r.h)*4+2,2,r.z+Math.cos(r.h)*4,r.x,1,r.z);HUD(0);await S('pasazer');$('act2').onclick();K(5);out.push('   po przesiadce: pasaz='+y.car.pasaz+' '+akt());await wy();
// 08 zamknięte
const k=Klucze.stan(r);k.zam=1;przy(r,1);klik();for(let i=0;i<120&&(y.wsi||i<3);i++)K(1);out.push('08 zamknięte: w aucie '+!!y.car+', toast „'+($('toast')?$('toast').textContent:'')+'”, okno '+!$('pie').hidden);k.zam=0;
// zajęty fotel
r.g.userData.kier={};przy(r,1);klik();for(let i=0;i<200&&!y.car;i++)K(1);out.push('   zajęty fotel kierowcy: pasaz='+(y.car&&y.car.pasaz)+' '+akt());r.g.userData.kier=null;await wy();
// przerwanie podejścia
przy(r,1,4.2);klik();K(3);const byl=!!y.wsi,rz=!!r.rez;K(6);const E=y.wsi;Wsiad.przerwij(E);y.down=0;K(3);out.push('   przerwane: podchodził '+byl+', rezerwacja '+rz+'→'+!!r.rez+', może chodzić '+(!y.wsi&&!y.car));
// zastawione drzwi
const t=World.tile(r.x,r.z);for(const s of [1,-1])t.solid.push({x:r.x+Math.cos(r.h)*s*1.75,z:r.z-Math.sin(r.h)*s*1.75,a:.35,b:2,h:3,te:1});y.x=r.x+Math.sin(r.h)*3.6;y.z=r.z+Math.cos(r.h)*3.6;K(3);const x0=[y.x,y.z];klik();K(30);out.push('   zastawione: w aucie '+!!y.car+' ruch '+Math.hypot(y.x-x0[0],y.z-x0[1]).toFixed(2)+' powód '+Klucze.przyDrzwiach(r,1));t.solid=t.solid.filter(s=>!s.te);
// 14 pożyczone
for(const wl of ['poz','wyp','zlec']){r.odj=0;k.wl=wl;Wiedza.odjazd(r)}out.push('14 pożyczone/wypożyczone/służbowe: zajść '+Wiedza.zd.filter(z=>z.typ==='odjazd'&&z.r===r&&gra.T-z.t0<1).length+' spraw '+Wiedza.spr.length);
return out.join('\n');
