// Przebieranie się: do każdej pracy jest właściwy strój, a po pracy wracają codzienne ubrania.
// Postać rozstawia parawan, zdejmuje i zakłada ubranie, a potem go składa.
const Stroj = (() => {
  const TH = window.THREE, PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let g = null, you = null, K = null, st = null, prosba = null, spokoj = 0, zostaje = false; const nie = new Set();
  // w: co zmienia się w wyglądzie. Litery w „rob” opisuje models.js przy funkcji robocze.
  const bud = { top: '#f08a24', leg: '#3f5f9e', hat: 'kask', cap: '#ffc93c', vest: 1, rob: 'gbroq' }, straz = { top: '#2f3850', leg: '#2f3850', hat: 'helm', cap: '#e5483a', rob: 'gbr' };
  const STROJE = {
    budowa: ['Strój budowlańca', 'kask, kamizelka odblaskowa, ogrodniczki i buty z twardym noskiem', bud], dzwig: ['Strój operatora dźwigu', 'biały kask, kamizelka i rękawice', { ...bud, cap: '#fffaf0', rob: 'gbr' }],
    kopanie: ['Strój do kopania', 'kask, kamizelka, rękawice i kalosze', { ...bud, leg: '#4b5b45', rob: 'gkro' }], drogi: ['Strój drogowca', 'kask, słuchawki od hałasu, okulary i odblaski', { ...bud, leg: '#f08a24', rob: 'gbrsp' }],
    murarz: ['Strój murarza', 'biały kask, ogrodniczki i pas z narzędziami', { top: '#fffaf0', leg: '#5b6b7d', hat: 'kask', cap: '#fffaf0', rob: 'gboq' }], malarz: ['Strój malarza', 'białe ogrodniczki i czapka od farby', { top: '#dfe9f2', leg: '#fffaf0', hat: 'czapka', cap: '#fffaf0', rob: 'ob' }],
    ogrod: ['Strój ogrodnika', 'słomkowy kapelusz, ogrodniczki, rękawice i kalosze', { top: '#d98a6e', leg: '#4f7a4a', hat: 'slomkowy', cap: '#ecc977', rob: 'gko' }], zywoplot: ['Strój do przycinania', 'okulary ochronne, słuchawki i rękawice', { top: '#5e9a52', leg: '#4a5a3c', vest: 1, rob: 'gbps' }],
    zamiatanie: ['Strój służby porządkowej', 'pomarańczowy strój z odblaskami i czapka', { top: '#f08a24', leg: '#f08a24', hat: 'czapka', cap: '#f08a24', vest: 1, rob: 'gbr' }], czysto: ['Strój strażnika czystości', 'zielona koszulka, kamizelka i rękawice', { top: '#7fb74e', leg: '#4a5a3c', vest: 1, rob: 'gb' }],
    kurier: ['Strój kuriera', 'firmowa czapka, bluza i identyfikator', { top: '#d9822b', leg: '#38505f', hat: 'czapka', cap: '#d9822b', rob: 'bi' }], taxi: ['Strój taksówkarza', 'ciemna bluza, krawat i czapka z daszkiem', { top: '#38333a', leg: '#2b2a30', hat: 'czapka', cap: '#ffc93c', tie: '#e5483a', rob: 'i' }],
    strazak: ['Strój strażaka', 'hełm, ognioodporny mundur z odblaskami i buty', straz], policjant: ['Mundur policjanta', 'granatowy mundur, czapka i pas', { top: '#23407a', leg: '#1d2c4d', hat: 'czapka', cap: '#23407a', badge: 1, rob: 'bqi' }],
    sprzedawca: ['Fartuch sprzedawcy', 'zielony fartuch i plakietka z imieniem', { apr: '#4f9a5c', rob: 'fi' }], piekarz: ['Strój piekarza', 'wysoka czapka i biały fartuch', { top: '#fffaf0', leg: '#6b7480', hat: 'kuch', cap: '#ffffff', apr: '#ffffff', rob: 'f' }],
    lekarz: ['Strój lekarza', 'biały fartuch, stetoskop i czyste rękawiczki', { top: '#8fdccb', leg: '#8fdccb', coat: '#ffffff', rob: 'hl' }], listonosz: ['Strój listonosza', 'niebieska kurtka, czapka i torba na listy', { top: '#3f6fb5', leg: '#2b3f66', hat: 'czapka', cap: '#3f6fb5', purse: '#a9713f', rob: 'i' }],
    nauczyciel: ['Strój nauczyciela', 'elegancka marynarka i krawat', { top: '#fffaf0', leg: '#4a4a66', coat: '#6b5a8f', tie: '#e5483a' }], rolnik: ['Strój rolnika', 'słomkowy kapelusz, ogrodniczki i kalosze', { top: '#e5483a', leg: '#3f6fb5', hat: 'slomkowy', cap: '#ecc977', rob: 'ok' }], dworzanin: ['Strój dworzanina', 'peleryna i kapelusz', { top: '#8e5aa8', leg: '#4a3a66', hat: 'kapelusz', cap: '#8e5aa8', cape: '#e5483a' }]
  };
  const POKOJ = { SKLEP: 'sprzedawca', PIEKARNIA: 'piekarz', cukiernia: 'piekarz', SZKOŁA: 'nauczyciel', SZPITAL: 'lekarz', POCZTA: 'listonosz', 'STRAŻ': 'strazak', BIBLIOTEKA: 'nauczyciel', FARMA: 'rolnik', BUDOWA: 'budowa', ZAMEK: 'dworzanin' }, GRY = { kasa: 'sprzedawca', wzor: 'piekarz', pary: 'lekarz', literki: 'nauczyciel', listy: 'listonosz', ogien: 'strazak' };
  // ubranie robocze na tę samą osobę: twarz i włosy zostają, znika to, co nie mieści się pod kaskiem
  function na(p, w) { const o = { ...p, pat: 0, lpat: 0 }; for (const k of ['skirt', 'dress', 'short', 'cape', 'wings', 'crown', 'bow', 'scarf', 'tie', 'purse', 'coat', 'bag', 'vest', 'badge', 'pearl', 'cane', 'apr']) if (!(k === 'bow' && !w.hat)) delete o[k]; if (/p/.test(w.rob || '')) delete o.sun; if (w.hat) { delete o.hat; o.style = /^(loki|afro|kok)$/.test(p.style) ? 'bob' : /^(kitki|dlugie|warkocz|kucyk|bob|lysy|lysina|wasy)$/.test(p.style) ? p.style : 'gladkie'; } else if (/^(kask|czapka)$/.test(p.style)) o.style = 'krotkie'; if (!w.apr && w.top) o.cap = w.cap || w.top; return Object.assign(o, w); }
  const czlowiek = () => g.hero.u.kind === 'human' && (you.id === 'me' || +you.id < 20), ma = k => City.suit && City.suit === STROJE[k][2], wolny = () => czlowiek() && !st && !you.car && !you.down && !you.tum && !you.sky && !you.wsi && !Prace.robi && !Prace.nosi && !g.open && !Life.pie && !(Life.act) && !(you.y > .2);

  // ---------- pytanie i menu ----------
  function zapytaj(k, f) { const s = STROJE[k]; if (!s || !czlowiek() || ma(k) || nie.has(k)) return f && f(); K.pie(`${s[0]}: ${s[1]}. Przebierasz się?`, [['Przebierz się', () => zmien(k, f), 'go'], ['Pracuję w swoim ubraniu', () => { nie.add(k); prosba = null; f && f(); }]]); }
  function menu() {
    if (!czlowiek()) return g.say(/^[qz]:/.test(you.id) ? 'Ta postać ma swój własny strój. Do przebierania wybierz zwykłą postać w „Wygląd postaci”.' : 'Ta postać jest narysowana i nie zmienia ubrań. Wybierz postać człowieka.', 4000); const b = K.win('Przebierz się'), G = K.el('div', 'grid'), p = Life.look && you.id === 'me' ? Life.look : PEOPLE[+you.id] || PEOPLE[0]; b.append(K.el('p', '', 'Wybierz ubranie. Do pracy najlepszy jest strój, który chroni.'), G);
    const kar = (n, opis, w, on, f) => { const c = K.el('div'), x = K.btn(on ? 'Masz na sobie' : 'Załóż', () => { g.hide(); f(); }, on ? '' : 'go'); x.disabled = on; c.append(g.snap(human(w ? na(p, w) : p), 96), K.el('b', '', n), K.el('span', '', opis), x); G.append(c); }; kar('Codzienne ubranie', 'to, co nosisz na co dzień', null, !City.suit, () => sprobuj(null)); for (const k in STROJE) kar(STROJE[k][0], STROJE[k][1], STROJE[k][2], !!ma(k), () => sprobuj(k));
  }
  const sprobuj = k => { if (you.car) return g.say('Najpierw wysiądź z auta.', 2500); if (st || you.tum || you.down || you.sky || Prace.robi || Life.act) return g.say('Teraz nie da się przebrać. Dokończ to, co robisz.', 2800); zmien(k, null, 1); };

  // ---------- parawan ----------
  const parawan = () => still(memo('strParawan', () => { const k = new Kit(), W = 1.02, P = (x, z, ry) => { const q = new Kit(); for (const s of [-1, 1]) { q.cyl('#b97a45', .035, 1.32, s * W / 2, .66, 0, { n: 8 }); q.ball('#d9a066', .055, s * W / 2, 1.35, 0, { n: 8, m: 6 }); } for (const y of [.16, 1.2]) q.cyl('#b97a45', .026, W, 0, y, 0, { r: [0, 0, PI / 2], n: 7 }); for (let i = 0; i < 6; i++) q.box(i % 2 ? '#ffd9e6' : '#ff9fb2', W / 6 - .012, 1, .022, -W / 2 + W / 12 + i * W / 6, .68, Math.sin(i * 1.7) * .012); k.put(q, x, z, ry); }; P(0, .62, 0); P(-.87, .2, 1.05); P(.87, .2, -1.05); return k; }), Mat.inkFine);
  const ciuch = c => { const k = new Kit(); k.rb(c, .5, .34, .1, .05, 0, -.13, .06); k.rb(c, .5, .24, .09, .04, 0, -.09, -.06); k.cap(c, .06, .05, .24, .29, -.02, .05, { r: [0, 0, .3] }); k.cap(c, .06, .05, .2, -.29, -.02, .05, { r: [0, 0, -.3] }); return still(k, Mat.inkFine); };
  const DL = 3.9, wskocz = t => t < .4 ? 1 - Math.pow(1 - t / .4, 3) * (1 - .25 * Math.sin(t / .4 * PI)) : t > DL - .45 ? Math.max(.001, (DL - t) / .45) : 1;
  function zmien(k, f, cicho) {
    if (st) return; const sc = Life.scene(), m = parawan(), w = k ? STROJE[k][2] : null, skala = Life.inside ? 1.42 : 1, c = g.hero.p || {}; m.scale.setScalar(.001); sc.add(m); const a = Math.atan2(g.cam.position.x - you.x, g.cam.position.z - you.z); st = { t: 0, k, w, f, m, sc, a, skala, x: you.x, z: you.z, stary: ciuch(c.top || '#e5483a'), nowy: ciuch(w ? w.apr || (w.vest ? '#f7e04b' : w.coat || w.top) : (Life.look && you.id === 'me' ? Life.look : PEOPLE[+you.id] || PEOPLE[0]).top), cicho }; prosba = null; you.h = a; Snd.slide();
    for (const [q, s] of [[st.stary, -1], [st.nowy, 1]]) { q.visible = false; m.add(q); q.position.set(s * .24, 1.22, .62); }
  }
  function gotowe() {
    const s = st; st = null; if (!s) return; s.sc.remove(s.m); if (!s.zm) zamien(s); spokoj = 4; zostaje = false;
    if (s.k) { nie.delete(s.k); g.say(`${STROJE[s.k][0]} leży jak ulał: ${STROJE[s.k][1]}.`, 3600); } else g.say('I znowu w codziennym ubraniu.', 2400); if (s.f) s.f();
  }
  function zamien(s) { s.zm = 1; City.przebierz(s.w); const h = g.hero; h.g.position.set(you.x, Life.inside ? 0 : (you.sy || 0) + (you.y || 0), you.z); h.g.rotation.y = you.h; if (!Life.inside && Lopata.on && Lopata.tr) Narz.daj(h.g, Lopata.tr.n); }
  // prowadzi postać w czasie przebierania; zwraca true, gdy trzeba zatrzymać zwykłe chodzenie
  function trzyma(dt, mag) {
    if (!st) return false; const s = st; if (you.car || you.down || you.tum || s.sc !== Life.scene()) { gotowe(); return false; } s.t += dt; you.x = s.x; you.z = s.z; you.h = s.a; const y = Life.inside ? 0 : you.sy === undefined ? World.y(s.x, s.z) : you.sy, q = wskocz(s.t); s.m.position.set(s.x, y, s.z); s.m.rotation.y = s.a; s.m.scale.set(s.skala * (.35 + .65 * q), s.skala * Math.max(.001, q), s.skala * (.35 + .65 * q));
    const ev = (t, n) => s.t >= t && !s[n] && (s[n] = 1); if (ev(.55, 'e1')) Snd.materia(); if (ev(1.15, 'e2')) { s.stary.visible = true; Snd.materia(); s.nowy.visible = true; } if (ev(1.75, 'e3')) { zamien(s); s.nowy.visible = false; g.spark(s.x, y + 1.3 * s.skala, s.z, 6); } if (ev(2.2, 'e4')) Snd.zamek(); if (ev(2.9, 'e5')) { s.stary.visible = false; Snd.materia(); } if (ev(DL - .5, 'e6')) Snd.slide();
    if (s.stary.visible) s.stary.rotation.z = Math.sin(Math.min(1, (s.t - 1.15) * 3) * PI) * .4; const h = g.hero; h.x = you.x; h.z = you.z; h.h = you.h; h.rh = undefined; g.pose(h, 0, y, dt, s.t > .3 && s.t < DL - .55 ? 'ubiera' : null); if (s.t >= DL) gotowe(); return true;
  }

  // ---------- kiedy zaproponować strój ----------
  const zajety = () => City.praca || Plac.czy(you.x, you.z, 7) || Prace.robi || Lopata.on || g.open || Bud.B.some(b => !b.npc && Math.hypot(b.x - you.x, b.z - you.z) < 14) || you.car && /koparka|wywrotka/.test(you.car.kind);
  return {
    STROJE, na, zapytaj, menu, zmien, trzyma, init(G) { g = G; you = G.you; K = Life.kit; }, get t() { return st ? st.t : 0; }, get on() { return !!st; },
    praca() { /* bez okienka: strój czeka pod przyciskiem „Przebierz się” */ }, wPokoju(k, f) { zapytaj(Life.inside && Inn.room && POKOJ[Inn.room.kind] || GRY[k], f); },
    // przycisk w pracy i po pracy, gdy w pobliżu nie ma nic ważniejszego
    blisko() { if (st || !wolny() || Life.inside) return null; const k = City.praca; if (k && STROJE[k] && !ma(k)) return { t: 'Przebierz się', f: () => zmien(k) }; if (Lopata.on) return null; if (City.suit && !zostaje && !zajety()) return { t: 'Przebierz się', f: () => zmien(null) }; return null; },
    tick(dt) {
      if (prosba && (prosba.t -= dt) < 0) { if (prosba.po ? !City.suit : ma(prosba.k) || City.praca !== prosba.k && !(prosba.k === 'kopanie' && Lopata.on)) prosba = null; else if (wolny()) { const p = prosba; prosba = null; if (p.po) K.pie('Koniec pracy! Wracasz do codziennego ubrania?', [['Przebierz się', () => zmien(null), 'go'], ['Zostaję w stroju', () => { zostaje = true; }]]); else { if (City.praca) nie.delete(p.k); zapytaj(p.k); } } }
      if (!City.suit || zajety()) { spokoj = 3; if (zajety()) zostaje = false; } else if (spokoj > 0 && (spokoj -= dt) <= 0 && !zostaje) prosba = { po: 1, t: .1 };
    }
  };
})();
