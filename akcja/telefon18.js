// Tryb 18+: numery, pod które dzwoni się tylko w tym trybie, oraz bójki na ulicy.
// Mecenas zdejmuje poszukiwania za pieniądze. Gruby ma auta do zwinięcia, amunicję z dowozem i ludzi do obstawy.
(() => {
  const rnd = (a, b) => a + Math.random() * (b - a), pick = L => L[Math.random() * L.length | 0], D = (x, z) => Math.hypot(x - gra.you.x, z - gra.you.z);
  const cena = c => Math.max(1, Math.round(c * (Poz.w.ceny || 1)));
  const LUDZIE = [['Kosa', { skin: '#dba47a', hair: '#1d1a1f', top: '#1f2125', leg: '#22252b', style: 'jez', beard: 'broda' }], ['Młody', { skin: '#eab890', hair: '#3a2a20', top: '#5a2f33', leg: '#2b2d33', style: 'czapka', cap: '#17181b' }], ['Ruda', { skin: '#f1c39f', hair: '#b5482a', top: '#2f3b2f', leg: '#22252b', style: 'kucyk' }]];
  const FURY = [['sport', '#c8261e', 'czerwony'], ['suv', '#22252b', 'czarny'], ['sedan', '#2f6fd0', 'niebieski'], ['jeep', '#3f6b45', 'zielony'], ['kombi', '#d9d4c8', 'biały'], ['sport', '#e0a020', 'żółty'], ['polon', '#7a4a32', 'brązowy']];
  const NAZ = { sport: 'wóz sportowy', suv: 'terenowy', sedan: 'sedan', jeep: 'jeep', kombi: 'kombi', polon: 'polski klasyk' };

  function mecenas(api) {
    const { mow, pyt, koniec, pa } = api, W = City.state.W; if (!W) return mow('nie', () => koniec()); const n = cena(35 * W.stars * W.stars + 25);
    mow('halo'); pyt([[`Załatw to: ${Life.kit.money(n)}`, () => { const w = City.state.W; if (!w) return mow('nie', () => koniec()); if (w.near < 32 && !w.gone) return mow('goraco', () => koniec()); if (Life.d.coin < n) return mow('kasa', () => koniec()); Life.kit.buy(n); City.umorz(); mow('tak', () => koniec()); }, 'go'], ['Zadzwonię później', () => pa()]], `Gwiazdki: ${W.stars}`);
  }

  function gruby(api) {
    const { mow, pyt, koniec, pa } = api, K = Life.kit, W = City.state.W; if (W) return mow('nie', () => koniec()); mow('halo');
    const am = cena(22), lu = cena(55), L = []; if (!Zlec.on && !City.zajety && !Life.inside) { L.push(['Fura do zwinięcia', () => mow('bryka', () => { koniec(); Zlec.start('fura'); }), 'go'], ['Większa robota', () => mow('robota', () => { koniec(); Zlec.menu(); })]); }
    if (!Life.inside) { L.push([`Paczka z amunicją: ${K.money(am)}`, () => { if (Life.d.coin < am) return mow('kasa', () => koniec()); if (!paczka()) return mow('nie', () => koniec()); K.buy(am); mow('towar', () => koniec()); }], [`Człowiek do obstawy: ${K.money(lu)}`, () => { if (Life.d.coin < lu) return mow('kasa', () => koniec()); const q = LUDZIE.find(q => !Ekipa.E.some(n => n.name === q[0])); if (!q || Ekipa.gon() > 1) return mow('nie', () => koniec()); K.buy(lu); mow('ludzie', () => { koniec(); Ekipa.zawolaj({ n: q[0], p: q[1], t: 'silacz', w: ['Prowadź, szefie.', 'Mam oczy dookoła głowy.', 'Gruby kazał cię pilnować.'] }); }); }]); }
    L.push(['Nic, nara', () => pa()]); pyt(L, 'Czego potrzebujesz?');
  }
  let pacz = null; function paczka() {
    const g = gra.api, you = g.you; if (pacz || Life.inside) return null; const e = Warsztat.ekipa({ kind: 'sedan', col: '#22252b', label: '', x: you.x, z: you.z, za: rnd(3, 6), przed: 3, sam: 1, czas: 60, ludzie: [{ skin: '#dba47a', hair: '#1d1a1f', top: '#2b2d33', leg: '#22252b', style: 'czapka', cap: '#17181b' }], miejsca: () => [[you.x, you.z + .9]], start(e) { const o = e.L[0]; if (o) { o.name = 'Chłopak Grubego'; o.pud = Nies.rzecz('karton'); if (o.pud) { o.u.bones[1].add(o.pud); o.pud.position.set(0, -.02, .42); } } },
      co(dt, e) { const o = e.L[0]; if (!o) return; if (e.dal) { g.pose(o, 0, World.y(o.x, o.z), dt, e.t < 1.6 ? 'mowi' : null); if (e.t > 2.2) e.t = 99; return; } if (D(o.x, o.z) > 60) { e.t = 99; return; } const a = Math.atan2(o.x - you.x, o.z - you.z); if (!you.car && Warsztat.idz(o, you.x + Math.sin(a) * .95, you.z + Math.cos(a) * .95, 3.8, dt, 'u_niesie')) { e.dal = 1; e.t = 0; o.h = a + Math.PI; you.h = a; Zycie.dymek(o, 'Towar od Grubego. Nie widziałeś mnie.', 3); if (o.pud) o.pud.parent.remove(o.pud); you.how = Ruchy.jest ? 'u_bierze' : 'use'; you.howT = g.T + .8; zapas(); } }, koniec() { pacz = null; } }); if (e) pacz = e; return e;
  }
  function zapas() { const b = Walka.J.bron, L = []; for (const id in b) { const w = Bron.T[id]; if (!w || !w.am) continue; const n = w.am[0] * 2; b[id].z += n; L.push(`${w.n} +${n}`); } if (!L.length) { b.pistolet = { m: 15, z: 45 }; L.push('Pistolet i 60 sztuk'); } Snd.get(); Walka.brudny(); Walka.zapisz(); Life.kit.toast(L.slice(0, 3).join(', ')); }

  // zlecenie: konkretne auto stoi zaparkowane w mieście; trzeba je zwinąć i dowieźć całe do dziupli
  const SV = () => Ventura.wlaczone && Ventura.tu(gra.you.x, gra.you.z);
  const doDrogi = (x, z, a, b) => { for (let i = 0; i < 60; i++) { const s = rnd(0, 6.283), r = rnd(a, b), q = Serwis.przyDrodze(x + Math.sin(s) * r, z + Math.cos(s) * r); if (!q || World.wet(q.x, q.z)) continue; const d = Math.hypot(q.x - x, q.z - z); if (d < a * .7 || d > b * 1.5 || SV() !== Ventura.tu(q.x, q.z)) continue; return q; } return null; };
  Zlec.dodaj({ id: 'fura', n: 'Fura dla Grubego', kto: 'Gruby', kasa: 90, bok: 0, op: 'Potrzebna mi konkretna fura. Podprowadź ją i przywieź w jednym kawałku.',
    start() { const E = Zlec.on, you = gra.you, q = doDrogi(you.x, you.z, 90, 190); if (!q) return false; const [kind, col, k] = pick(FURY), x = q.x - Math.cos(q.h) * -2.4, z = q.z + Math.sin(q.h) * -2.4; E.r = City.spawn(kind, col, x, z, q.h, '', {}); E.r.fura = 1; const kl = Klucze.stan(E.r); kl.wl = 'obcy'; if (Poz.w.zamki && Math.random() < .5) kl.zam = 1; Zlec.leg(0); Zlec.cel(x, z, 'Fura'); Zlec.zad('Znajdź i zwiń auto', `${k} ${NAZ[kind]}`); },
    tick() {
      const E = Zlec.on, r = E.r, you = gra.you; if (r.spalony || r.dead || !gra.api.rides.includes(r) && you.car !== r) return Zlec.przegrana('Fura nadaje się na złom.'); if (you.car !== r && D(r.x, r.z) > 420) return Zlec.przegrana('Fura została bez opieki.');
      if (!E.et) { Zlec.cel(r.x, r.z, 'Fura'); if (you.car === r) { E.et = 1; const q = doDrogi(you.x, you.z, 150, 320); if (!q) return Zlec.przegrana('Droga do dziupli jest zamknięta.'); E.dz = [q.x, q.z]; Zlec.cel(q.x, q.z, 'Złomowisko'); if (Math.random() < .55 && !City.state.W) setTimeout(() => Zlec.on === E && you.car === r && !City.state.W && City.crime(Math.random() < .4 ? 2 : 1, 'Właściciel zgłosił kradzież. Zgub patrol, zanim oddasz auto.', r, 1), rnd(5000, 14000)); } return; }
      const W = City.state.W, bl = D(...E.dz) < 9 && you.car === r; Zlec.cel(...(you.car === r ? E.dz : [r.x, r.z]), you.car === r ? 'Złomowisko' : 'Fura'); Zlec.zad(W ? 'Zgub policję' : you.car === r ? 'Dowieź auto na złomowisko' : 'Wróć do auta', `stan ${Math.round(r.hp ?? 100)}%`);
      if (bl && !W && Math.abs(r.v) < 3) { gra.api.leave(); const hp = r.hp ?? 100; setTimeout(() => { if (gra.api.rides.includes(r) && gra.you.car !== r) Life.kit.fade(() => gra.api.noRide(r), 500); }, 2600); Glosy.tekst({ name: 'Gruby' }, KW.gruby.bryka2[0], { radio: 1, R: 1e6 }); Zlec.wygrana(Math.round(hp * .5)); }
    } });

  // bójka: rozmówca zaczyna się bić; zwykle na pięści, czasem łapie kij
  function awantura(n, b) { if (!Akcja.gotowe || !n || n.trup || n.usuniety || n.cop || Zycie.dziecko(n) || Life.inside || Ludzie.L.includes(n)) return false; if (window.Goscie && Goscie.zwierz && n.zw) return false; n.steruj = null; Ludzie.uzbroj(n, b || (Math.random() < .2 ? 'kij' : 'piesci')); return true; }

  Object.assign(Akcja, {
    telefon(k, api) { api.polacz(k, () => k === 'mecenas' ? mecenas(api) : gruby(api)); }, awantura,
    ulecz(k) { const J = Walka.J; J.zyc = Math.min(100, J.zyc + k); Walka.brudny(); Walka.zapisz(); },
    uderzony(n, v) { if (n && n.hp === undefined && v > 6 && Math.random() < .35) awantura(n, 'piesci'); },
  });
})();
