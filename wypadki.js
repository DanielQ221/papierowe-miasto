// Wypadki z udziałem pieszych: po potrąceniu o wszystkim decyduje gracz. Może wstać sam, poprosić kogoś o rękę, wezwać karetkę albo policję,
// a potem spisać z kierowcą oświadczenie, dogadać się na miejscu, wziąć podwózkę albo po prostu odejść. Nikt nie trafia do szpitala bez zgody.
const Wypadki = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.random() * l.length | 0]; let g = null, you = null, K = null, pol = null, slabT = -99, pom = null, okno = 0;
  const D = o => Math.hypot(o.x - you.x, o.z - you.z), H = () => g.hero, mow = (n, t, s) => { if (n && n.g && n.g.parent) Zycie.dymek(n, t, s || Math.max(2.6, t.length * .07)); };
  const L18 = TRYB18;
  const KIER = L18 ? ['Jezu, człowieku! Żyjesz?!', 'Kurde, wyskoczyłeś mi prosto pod koła!', 'O cholera. Nic ci nie jest?'] : ['Ojej, bardzo przepraszam! Nic się nie stało?', 'Nie zdążyłem wyhamować! Boli coś?', 'Proszę się nie ruszać. Dzwonić po karetkę?'];
  const CIERPI = L18 ? ['Kurwa, moja noga!', 'Patrz, jak jeździsz, baranie!', 'Pojebało cię?!'] : ['Ała, moja noga!', 'Trzeba patrzeć na drogę!', 'Nic mi nie jest, ale mocno się przestraszyłem.'];

  // ---------- leżący gracz: Street woła to co klatkę, gdy ciało już się zatrzymało ----------
  function lezy(v, dt) {
    const n = v.n, u = n.u; if (v.ja === undefined) { const m = v.km / 3.6; v.ja = 0; v.prob = m < 8 ? 0 : m < 12 ? 1 : 2; if (g.set.help) v.prob = 0; v.lT = 0; } v.lT += dt; if (v.pyt && v.lT > 1.4) v.lT = 1.4;
    if (v.W) { // próba wstania
      const p = v.W, uda = v.kier > 0 && !v.zlam; const trwa = p.krok(dt, v.kier, uda ? .7 : .55); v.x = p.x; v.z = p.z; if (v.zlam && v.kier > 0 && p.k > .62) { v.kier = -1; Snd.land && Snd.land(); if (v.me) { mow(H(), pick(L18 ? ['Kurde, jeszcze nie…', 'Ała! Cholera.'] : ['Ała! Jeszcze chwila.', 'Oj, kręci mi się w głowie.']), 2.4); } }
      if (!trwa && v.kier > 0) { wstal(v); return true; } if (!trwa && v.kier < 0) { v.kier = 0; v.zlam = 0; v.lT = 0; v.pyt = 0; } if (v.kier !== 0) return true;
    }
    if (v.me && !v.call && !v.pyt && v.lT > .9 && !g.open) { v.pyt = 1; pytaj(v); } return !!v.W;
  }
  function pytaj(v) {
    const swiad = najblizszy(v, 26), L = [[v.prob ? 'Próbuję wstać' : 'Wstaję', () => proba(v), 'go']];
    if (swiad) L.push(['Proszę o pomoc', () => wolaj(v, swiad)]); L.push(['Dzwonię po karetkę', () => karetka(v)]); if (Kraksy.kol && Kraksy.kol.pieszy) L.push(['Dzwonię po policję', () => { policja(v.x, v.z); v.pyt = 0; v.lT = 0; }]);
    K.pie(v.prob > 1 ? 'Mocno boli. Co robisz?' : v.prob ? 'Boli noga. Co robisz?' : 'Nic poważnego. Co robisz?', L, v);
  }
  function proba(v, pewne) { if (!v || v.kier > 0) return; if (v.rag) v.rag.koniec(); if (!v.W) { v.W = Ruchy.wstan({ g: v.n.g, u: v.n.u }, World.y(v.x, v.z), (x, z) => g.push(x, z, .5)); if (!v.W) { v.rag = null; return wstal(v); } v.W.y = World.y(v.W.x, v.W.z); v.rag = null; } v.kier = 1; v.zlam = !pewne && v.prob > 0 ? 1 : 0; if (v.zlam) v.prob--; }
  function wstal(v) {
    const n = v.n, m = v.km / 3.6; Street.pusc(); if (v.koc) g.S.remove(v.koc); n.u.wow = n.u.sleep = n.u.bol = 0; if (v.me) { you.x = v.x; you.z = v.z; you.h = v.W ? v.W.h : you.h; you.by = you.sy = World.y(you.x, you.z); g.wstal(); if (m > 7) { you.kuleje = g.hero.kuleje = g.T + 5 + m; you.kulS = g.hero.kulS = Math.random() < .5 ? 1 : -1; } }
    else { n.x = v.x; n.z = v.z; n.h = v.W ? v.W.h : n.h; n.rh = undefined; n.wx = undefined; n.g.rotation.set(0, n.h, 0); n.down = null; n.kuleje = g.T + 14; n.poszk = g.T + 60; n.nieprz = 0; if (n.trip) n.trip = { st: 'think', t: 4 }; n.tx = n.x; n.tz = n.z; n.wait = 5; }
  }
  const karetka = v => { v.call = 'ty'; v.callT = 1.6; Snd.beep(); g.say('Numer 112: „Karetka już jedzie. Proszę leżeć spokojnie”.', 5000); };
  const najblizszy = (v, r) => g.npcs.filter(n => !n.down && !n.tum && !n.wsi && !n.cop && !n.steruj && !(n.mia && n.mia.st === 'scena') && !n.siedzi && !n.jedzie && n.u && n.u.kind === 'human' && n.g.visible && Math.hypot(n.x - v.x, n.z - v.z) < r).sort((a, b) => Math.hypot(a.x - v.x, a.z - v.z) - Math.hypot(b.x - v.x, b.z - v.z))[0];
  // przechodzień podbiega, podaje rękę i pomaga wstać
  function wolaj(v, n) {
    if (n.zaj) Zycie.koniec(n); mow(n, pick(['Już pomagam!', 'Spokojnie, złap mnie za rękę.', 'Biegnę!']), 3); let t = 0, et = 0; const cel = () => { const s = Math.sin(v.h), c = Math.cos(v.h); return [v.x + c * 1.15, v.z - s * 1.15]; };
    n.steruj = (n, dt) => { t += dt; if (et === 0) { const [x, z] = cel(); if (Street.idz(n, x, z, 4.6, dt) || t > 9) { et = 1; t = 0; if (v === Street.state.V) proba(v, 1); } return t > 20; } n.h = Math.atan2(v.x - n.x, v.z - n.z); g.pose(n, 0, World.y(n.x, n.z), dt, Ruchy.jest && t < 1.3 ? 'u_bierze' : t < 3.2 ? 'mowi' : null); if (t > 2.2 && !et2) { et2 = 1; mow(n, pick(['Już dobrze. Trzymaj się!', 'Proszę uważać. Zdrowia!', 'Na szczęście stoi się o własnych siłach.']), 3); } return t > 3.6; }; let et2 = 0;
  }

  // ---------- rozmowa z kierowcą, który potrącił ----------
  function policja(x, z) { Interwencje.nast = 0; const ok = Interwencje.wezwij('kolizja', x, z); Snd.beep(); g.say(ok ? 'Numer 112: „Patrol jest w drodze. Proszę zostać na miejscu”.' : 'Numer 112: „Wszystkie patrole są zajęte. Proszę spisać oświadczenie”.', 5500); if (ok) pol = { t: 0, st: 0 }; return ok; }
  const oddaje = (k, t) => { k.ok = 1; k.st = 'wraca'; k.t0 = 0; if (t) mow(k.n, t); };
  function menu(k) {
    const n = k.n, m = k.v, kw = Math.round(6 + m * 1.6); if (!n) return; if (pol) return g.say('Patrol już jedzie. Poczekaj na policjanta.', 3000);
    K.pie('Kierowca czeka na twoją decyzję.', [
      ['Spisujemy oświadczenie', () => spisz(k, kw), 'go'], ['Wzywam policję', () => { if (policja(n.x, n.z)) mow(n, L18 ? 'No dobra, cholera. Czekamy.' : 'Dobrze, poczekam na patrol.'); }],
      [`Dogadajmy się: ${K.money(Math.round(kw * .6))}`, () => { const q = Math.round(kw * .6); Life.d.coin += q; K.hud(); Snd.coin(); podaj(); oddaje(k, 'Dziękuję za wyrozumiałość. Zdrowia!'); g.say(`Kierowca płaci ci ${K.money(q)} od ręki.`, 4500); }],
      ['Podwieź mnie', () => podwoz(k)], ['Nic się nie stało', () => { City.resp(1); oddaje(k, L18 ? 'Uff, dzięki. Na razie!' : 'Uff, dziękuję! Miłego dnia.'); }],
      ...(L18 && window.Akcja && Akcja.awantura ? [['Awantura', () => { oddaje(k, 'Spieprzaj, wariacie!'); Akcja.awantura(k.n); }]] : [])], n);
  }
  const podaj = () => { you.how = Ruchy.jest ? 'u_klika' : 'use'; you.howT = g.T + 1; };
  // oświadczenie: obie strony piszą na podkładce, a pieniądze z OC przychodzą listem
  function spisz(k, kw) {
    const n = k.n; k.pisze = g.T + 4.6; you.h = Math.atan2(n.x - you.x, n.z - you.z); Snd.get(); Warsztat.zrob({ t: 0, len: 4.4, how: 'notuje', x: you.x, z: you.z, f() { }, end() { oddaje(k, L18 ? 'Podpisane. Jeszcze raz sorry.' : 'Podpisane. Jeszcze raz przepraszam!'); g.say('Oświadczenie sprawcy spisane. Odszkodowanie przyjdzie z ubezpieczenia kierowcy.', 5500); City.resp(2); setTimeout(() => { if (!Life.d) return; Life.d.coin += kw; K.hud(); City.mail('Odszkodowanie', `Ubezpieczyciel uznał oświadczenie sprawcy. Na konto wpłynęło ${K.money(kw)}.`); }, 25000); }, stop() { k.pisze = 0; } });
  }
  function podwoz(k) {
    const M = [['Do domu', () => City.jumpTo(...Miasto.dom())], ['Do szpitala', () => Street.hospital('wypadek')], ['Do warsztatu', () => { const d = Miasto.przyDrzwiach('WARSZTAT'); d && City.jumpTo(...d); }]];
    K.pie('Dokąd jedziemy?', M.map(([t, f]) => [t, () => { oddaje(k); K.fade(() => { f(); you.y = 0; if (t !== 'Do szpitala') g.say('Kierowca podwiózł cię na miejsce i jeszcze raz przeprosił.', 4500); }, 900, 'Podwózka'); }]), k.n);
  }
  // patrol na miejscu: policjant notuje, potem rozstrzyga
  function patrol(dt) {
    if (!pol) return; pol.t += dt; const E = Interwencje.E, k = Kraksy.kol; if (!E || E.k !== 'kolizja') { if (pol.t > 4) pol = null; return; } if (E.st !== 'robi' || E.i < 2) return; const kw = Math.round(14 + (k ? k.v : 6) * 2.2); pol = null;
    if (k && k.pieszy) { mow(E.n, 'Kierowca dostaje mandat. Należy się odszkodowanie.', 4.5); oddaje(k, L18 ? 'Ja pierdzielę, tyle kasy.' : 'Rozumiem. To moja wina.'); } setTimeout(() => { if (!Life.d) return; Life.d.coin += kw; K.hud(); City.mail('Odszkodowanie', `Policja potwierdziła winę kierowcy. Na konto wpłynęło ${K.money(kw)}.`); }, 9000); City.resp(1);
  }

  // ---------- gdy to gracz kogoś potrącił ----------
  function przepros(n) {
    n.poszk = 0; const oc = Warsztat.polisa(), kw = Math.min(Life.d.coin, 14), stop = t => { let s = t; n.steruj = (n, dt) => { s -= dt; n.h = Math.atan2(you.x - n.x, you.z - n.z); g.pose(n, 0, World.y(n.x, n.z), dt, s > t - 5 ? 'notuje' : s > 1 ? 'mowi' : null); return s < 0; }; };
    K.pie(`${n.name || 'Pieszy'}: „${pick(CIERPI)}”`, [
      ['Przepraszam!', () => { City.resp(2); mow(n, pick(L18 ? ['Dobra, żyję. Ale uważaj, do cholery.', 'Ech. Niech będzie.'] : ['Dobrze, że nic się nie stało.', 'Przyjmuję przeprosiny. Proszę uważać!'])); stop(3.5); }, 'go'],
      ['Spiszmy oświadczenie', () => { stop(6); you.h = Math.atan2(n.x - you.x, n.z - you.z); Warsztat.zrob({ t: 0, len: 4.4, how: 'notuje', x: you.x, z: you.z, f() { }, end() { City.resp(4); if (oc) g.say('Oświadczenie spisane. Szkodę pokryje twoje ubezpieczenie OC.', 5000); else { Life.d.coin -= kw; K.hud(); g.say(`Oświadczenie spisane. Bez OC płacisz odszkodowanie: ${K.money(kw)}.`, 5000); } mow(n, 'Dziękuję, uczciwie z twojej strony.'); } }); }],
      ['Wzywam karetkę', () => { Snd.beep(); City.resp(3); mow(n, 'Dziękuję, może lepiej niech mnie obejrzą.'); stop(5); Interwencje.nast = 0; Interwencje.wezwij('ofiara', n.x, n.z); g.say('Służby są w drodze. Poszkodowany zostanie zbadany.', 4500); }],
      ['Odchodzę', () => { City.resp(-3); mow(n, L18 ? 'Ty dupku! Dzwonię na psy!' : 'Hej! Nie wolno tak odchodzić!'); if (Math.random() < .6) Wiedza.zajscie('ucieczka', { x: you.x, z: you.z, r: null, kto: n, halas: 14 }); }]], n);
  }

  // ---------- brak sił zamiast automatycznego szpitala ----------
  function slabo(why) {
    if (g.T - slabT < 45 || okno || g.open || Life.inside && why !== 'rany') return; slabT = g.T; okno = 1; you.how = Ruchy.jest ? 'u_kuca' : 'kneel'; you.howT = g.T + 60; const dosc = () => { okno = 0; you.howT = 0; };
    const z = Zdrowie.stan, N = Life.d.need, zapas = why === 'rany' ? () => { for (const k in z.cz) z.cz[k] = Math.max(z.cz[k], 32); } : () => { N.j = Math.max(N.j, 14); N.e = Math.max(N.e, 14); }; zapas();
    K.pie(why === 'rany' ? 'Kręci ci się w głowie i wszystko boli. Co robisz?' : 'Brakuje ci sił. Co robisz?', [
      ['Odpoczywam chwilę', () => { okno = 1; you.how = Ruchy.jest ? 'u_kuca' : 'kneel'; you.howT = g.T + 9; setTimeout(() => { okno = 0; for (const k in z.cz) z.cz[k] = Math.min(100, z.cz[k] + 12); K.gain({ e: 14 }); g.say('Trochę lepiej. Zjedz coś i nie szarżuj.', 4000); }, 9000); }, 'go'],
      ['Dzwonię po karetkę', () => { dosc(); g.say('Karetka zabiera cię do szpitala.', 3000); K.fade(() => Street.hospital(why === 'rany' ? 'wypadek' : 'sily'), 1500, 'Szpital'); }],
      ['Radzę sobie', () => { dosc(); }]], { x: you.x, z: you.z }); setTimeout(() => { if (okno && !Life.pie) dosc(); }, 14000);
  }

  function nearby() {
    const L = [], V = Street.state.V; if (V && V.me && V.st === 'lie' && !V.call && !(V.kier > 0) && !Life.pie) L.push([-9, 'Co robisz?', () => pytaj(V)]); if (you.car) return L;
    for (const n of g.npcs) if (n.poszk > g.T && !n.down && !n.steruj && n.g.visible) { const q = D(n); if (q < 3) L.push([-2.6, 'Porozmawiaj', () => przepros(n)]); } return L;
  }
  return { init(G) { g = G; you = G.you; K = Life.kit; }, tick: patrol, lezy, proba, wstal, menu, slabo, nearby, policja, KIER, mow, najblizszy, get pol() { return pol; } };
})();
