const klik=b=>{for(const t of ['pointerdown','pointerup'])b.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:1}));b.click()};
// każdy rodzaj pojazdu: podejdź, wsiądź, uruchom, przejedź się, wysiądź. ARG: nr,z ilu
const T=[];const _t=Life.kit.toast;Life.kit.toast=(...a)=>{T.push(a[0]);return _t.apply(Life.kit,a)};const _s=gra.api.say;
const [nr,il]=ARG.split(',').map(Number);const G=gra,Y=G.you;HUD(0);const er=[];console.error=(...a)=>er.push(a.map(String).join(' ').slice(0,160));
Object.assign(Y,{x:3,z:-150,h:0,y:0,by:undefined,sy:undefined});K(60);Life.d.t=11*60;Life.d.karta&&0;
const wsz=Object.keys(CARS).filter(k=>!/lodz|slizgacz|motorowka/.test(k)).filter((_,i)=>i%il===nr);const O=[];
const seg=[0,-150];
for(const k of wsz){try{for(const r of [...G.rides])if(Math.hypot(r.x-0,r.z+150)<40){r.g.parent&&r.g.parent.remove(r.g);G.rides.splice(G.rides.indexOf(r),1)}for(const t of [...G.traffic])if(Math.hypot(t.x,t.z+150)<40){t.g.parent.remove(t.g);G.traffic.splice(G.traffic.indexOf(t),1)}
Object.assign(Y,{x:4.6,z:-146,h:0,v:0,y:0,car:null,by:undefined,sy:undefined});const g0=car(k,'#3f7fb5','');const r=G.api.nowyPojazd(g0,1.7,-146,Math.PI,CARS[k].n);r.ok=1;K(6);G.api.context();const B=document.getElementById('act');let akc=B.hidden?'':B.textContent;if(!akc){O.push(k+' BRAK przycisku');continue}klik(B);let t=0;for(;t<14&&!Y.car;t++)K(20);const w=!!Y.car;await new Promise(q=>setTimeout(q,1500));let sil=0,t2=0;for(;t2<9&&Y.car&&!Y.car.siln;t2++)K(20);sil=Y.car&&Y.car.siln;
const p0=[Y.x,Y.z];let dr=0;if(Y.car){G.api.pad.add('u');K(120);G.api.pad.delete('u');dr=Math.hypot(Y.x-p0[0],Y.z-p0[1]);if(Y.car)Y.car.v=0;K(10);if(Y.car&&Y.car.alt)Y.car.alt=0;G.api.leave(1);let q=0;for(;q<10&&(Y.car||Y.wsi);q++)K(20);}
O.push([k,akc,w?'wsiadl '+t*20:'NIE',sil?'silnik '+t2*20:'BEZ SILNIKA','jazda '+dr.toFixed(1),Y.car?'NIE WYSIADL':'wysiadl'].join(' | '))}catch(e){O.push(k+' BLAD '+e.message+' '+(e.stack||'').split('\n')[1])}}
return {T:T.slice(0,8),O,er:er.slice(0,4)}
