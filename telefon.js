// Telefon: dzwonienie do ludzi i firm. Rozmowa ma okienko z twarzą, głosem i odpowiedziami do wyboru, a zamówiona usługa naprawdę przyjeżdża.
const Telefon = (() => {
  const PI = Math.PI, rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.random() * l.length | 0]; let g = null, you = null, K = null, $ = null, R = null, T = null, P = null, B = null, dzT = 260, dzw = null;
  const D = (x, z) => Math.hypot(x - you.x, z - you.z), st = () => Nowe.d('tel', { kasa: {}, nr: {} }), KASIA = { skin: '#f1c39f', hair: '#8a4b2a', top: '#ff8fa3', leg: '#355070', style: 'kucyk', shoe: '#fffaf0' };
  // znajomi: imię, wygląd, opis; postać z paczki gości ma pierwszeństwo
  const LUDZIE = {
    kasia: { q: 'Casual2_Female', p: KASIA, op: 'lubi molo i taniec' }, marek: { q: 'Casual3_Male', p: { skin: '#e8b48c', hair: '#3a2a20', top: '#3f6fd2', leg: '#3a4a63', style: 'krotkie' }, op: 'naprawia starego malucha' },
    kapitan: { q: 'P_Captain_Barbarossa', p: { skin: '#e2a97e', hair: '#2b2230', top: '#8f1f24', leg: '#2f2a3a', style: 'krotkie', beard: '#2b2230' }, op: 'dowodzi piratami z plaży' }, halina: { p: { skin: '#f3cfb2', hair: '#d9d4cf', top: '#7a6fd0', leg: '#4a4a66', style: 'kok', skirt: 1, glasses: 1 }, op: 'sąsiadka, gotuje pierogi' },
    sebek: { q: 'Casual_Bald', p: { skin: '#eab890', hair: '#5a3b28', top: '#7fb74e', leg: '#355070', style: 'irokez' }, op: 'zawsze ma szalony pomysł' },
    ...(TRYB18 ? { mecenas: { q: 'Suit_Male', p: { skin: '#eab890', hair: '#3a2a20', top: '#22252e', leg: '#22252e', tie: '#8f1f24', style: 'krotkie' }, op: 'czyści kartotekę' }, gruby: { q: 'OldClassy_Male', p: { skin: '#dba47a', hair: '#1d1a1f', top: '#2b2b30', leg: '#2b2b30', style: 'krotkie', fat: 1 }, op: 'ma zlecenia i ludzi' } } : {}),
  };
  const FIRMY = [['taxi', 'Taxi', 'auto', () => taxiRozmowa()], ['pizza', 'Jedzenie', 'dom', () => pizza()], ['pomoc', 'Pomoc drogowa', 'praca', () => drogowa()], ['parking', 'Moje auto', 'auto', () => parking()], ['alarm', '112', 'sos', () => alarm()]];
  const wyglad = k => { const o = LUDZIE[k]; return o.pp ||= o.q && Goscie.gotowe && Goscie.DZIALA ? { ...Goscie.opis(o.q), name: KW[k].im } : { ...o.p, name: KW[k].im }; };

  // ---------- okienko rozmowy ----------
  function okno() { if (P) return P; P = document.createElement('div'); P.id = 'tel'; P.hidden = true; P.innerHTML = '<div class="tw"></div><div class="tr"><b></b><i></i><p aria-live="polite"></p></div><button aria-label="Rozłącz"><svg viewBox="0 0 24 24"><path d="M3 14c5-5 13-5 18 0l-2.500 3-4-1.500V12.500a10 10 0 0 0-5 0v3L5.500 17z"/></svg></button>'; $('hud').append(P); P.querySelector('button').onclick = () => { Snd.tap(); koniec(); }; return P; }
  const twarz = k => { const e = okno().querySelector('.tw'); e.textContent = ''; let c = null; if (LUDZIE[k]) c = Rozm.portret({ name: KW[k].im, p: wyglad(k) }); if (c) return e.append(c); e.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>'; };
  // dzwoni: sygnał, odebranie i pierwsza kwestia; dalej prowadzi f(API)
  function polacz(k, f, odebrane) {
    if (R) koniec(1); if (Life.inside && you.wsi) return; g.hide(); const W = KW[k]; R = { k, W, t: 0, st: odebrane ? 'mowa' : 'sygnal', f, L: null, c: [], ile: 0 }; okno().hidden = false; P.querySelector('b').textContent = W.im; P.querySelector('i').textContent = odebrane ? '' : 'Dzwonię…'; P.querySelector('p').textContent = ''; twarz(k); if (!you.car) Zycie.telefon(g.hero, true); Snd.dzwonek ? Snd.dzwonek(1) : Snd.beep(); if (odebrane) f();
  }
  // kwestia rozmówcy; po niej po pop sekundach dzieje się n
  function mow(gr, n, dop) { if (!R) return; const L = R.W[gr], t = Array.isArray(L) ? pick(L) : gr; R.st = 'mowa'; okno().hidden = false; R.do_ = t; R.il = 0; const s = Glosy.tekst({ name: R.W.im }, t, { radio: 1, R: 1e6 }) || 0; if (!s) Snd.mamrot && Snd.mamrot(1, 5, 0); R.kon = g.T + Math.max(s + .35, .7 + t.length * .055); R.dop = dop || ''; R.n = n || null; R.L = null; }
  const pyt = (L, t) => { if (R) R.L = [t || 'Co mówisz?', L]; };
  function koniec(cicho) { if (!R) return; R = null; okno().hidden = true; Zycie.telefon(g.hero, false); if (you.how === 'dzwoni') you.howT = 0; if (!cicho) Snd.click(); g.closePie(); }
  const pa = (gr = 'pa') => mow(gr, () => koniec());
  function tickRoz(dt) {
    if (!R) return; const p = P.querySelector('p'); R.t += dt; if (you.down || you.tum || City.state.W && City.state.W.near < 12 && R.k !== 'mecenas') return koniec(); if (!you.car && !(you.howT > g.T && you.how !== 'dzwoni') && Math.abs(you.y) < .2) { you.how = 'dzwoni'; you.howT = g.T + .25; } else if (you.car) Zycie.telefon(g.hero, false);
    if (R.st === 'sygnal') { if (R.t > (R.syg = R.syg || 1.1)) { R.syg += 1.3; if (R.syg < 2.6) Snd.dzwonek ? Snd.dzwonek(1) : Snd.beep(); else { P.querySelector('i').textContent = ''; R.f(); } } return; }
    if (R.do_ && R.il < R.do_.length) { R.il = Math.min(R.do_.length, R.il + dt * 34); p.textContent = R.do_.slice(0, R.il | 0); } else if (R.do_ && R.dop) { p.textContent = `${R.do_} ${R.dop}`; R.dop = ''; }
    if (R.kon && g.T > R.kon) { R.kon = 0; const n = R.n; R.n = null; if (n) n(); else if (R && R.L) { const [t, L] = R.L; R.L = null; K.pie(t, L, { x: you.x, z: you.z, tel: 1 }); R.pie = 1; } }
    if (R && !R.kon && R.n === null && !R.L && R.pie && !Life.pie && !g.open && (R.cis = (R.cis || 0) + dt) > .4) koniec(); else if (R && (R.kon || Life.pie || g.open)) R.cis = 0;
  }

  // ---------- taksówka i podwózka ----------
  function przyjazd(o) { // auto, które naprawdę podjeżdża po gracza
    const a = Dojazd.os(you.x, you.z); if (Life.inside || a.d > 30) return null; const e = Warsztat.ekipa({ kind: o.kind, col: o.col, label: o.label || '', x: you.x, z: you.z, ludzie: [], czas: 80, za: rnd(2, 5), przed: 1.5, kraw: 1, sam: 1, start() { Snd.horn && Snd.horn(o.kind, .5); if (T) { T.stoi = 1; City.ustawCel(e.x, e.z, o.napis, 5); g.say(`${o.napis} czeka przy ulicy.`, 4000); if (o.gada) Glosy.tekst({ name: 'Taksówkarz', x: e.x, z: e.z, u: null }, KW.taksowkarz.czeka[0], { R: 40 }); } }, co() { if (T && T.wsiada) e.t = Math.min(e.t, 70); }, koniec() { if (T && T.e === e) T = null; } }); if (e) T = { e, cel: o.cel, cena: o.cena, za: o.za, gada: o.gada, napis: o.napis }; return e;
  }
  const cele = () => { const L = []; if (City.cel) L.push([City.cel.x, City.cel.z, 'Cel z mapy']); if (Ventura.tu(you.x, you.z)) { for (const [x, z, n] of Miasto.miejsca) L.push([x, z, n]); } else for (const [n, [x, z]] of Object.entries(Rozm.MIEJSCA)) L.push([x, z, n]); return L.filter(q => D(q[0], q[1]) > 45).map(q => [...q, Math.max(3, Math.round((3 + D(q[0], q[1]) / 70) * Poz.w.ceny))]); };
  function wybor(f, darmo) { const te = document.getElementById('tel'); if (te) te.hidden = true; const b = K.win('Dokąd jedziemy?'), G = K.el('div', 'tiles'); for (const c of cele()) { const x = K.btn('', () => { g.hide(); f(c); }); x.append(K.el('b', '', c[2]), K.el('span', '', `${Math.round(D(c[0], c[1]))} m${darmo ? '' : ' · ' + K.money(c[3])}`)); G.append(x); } b.append(G); }
  function taxi(cicho, cel) { if (T) { if (!cicho) mow('zajete', () => koniec()); return false; } const e = przyjazd({ kind: 'taxi', col: '#f2b632', napis: 'Taksówka', gada: 1, cel: cel && cel.slice(0, 2), cena: cel ? cel[3] : 0 }); if (!cicho) mow(e ? 'tak' : 'nie', () => koniec()); else if (!e) g.say('Podejdź bliżej ulicy, tu taksówka nie dojedzie.', 3500); return !!e; }
  const taxiRozmowa = () => polacz('taxi', () => T ? mow('zajete', () => koniec()) : mow('halo', () => { R.czeka = 1; wybor(c => { if (R) R.czeka = 0; taxi(0, c); }); R.oknoC = 1; }));
  function wsiadz() {
    const e = T.e; if (!T.cel) return wybor(c => { if (!T) return; T.cel = c.slice(0, 2); T.cena = T.za ? 0 : c[3]; wsiadz(); }, T.za); T.wsiada = 1; const r = { g: e.g, x: e.x, z: e.z, h: e.h, hx: e.x, hz: e.z, hh: e.h, v: 0, st: 0, r: 1.8, kind: e.kind, ok: 1, npc: e, pasaz: 1, rez: null }; r.kl = { wl: 'poz', klucz: 1 };
    if (City.cel && City.cel.text === T.napis) City.usunCel(); g.wsiadz(r, -1, () => { if (!T) return; e.st = 'kurs'; e.t = 0; e.kurs = kurs; e.g.userData.warn = 0; gadka('wita'); }, () => { if (T) T.wsiada = 0; });
  }
  const gadka = gr => { if (T && T.gada) { const t = pick(KW.taksowkarz[gr]); Glosy.tekst({ name: 'Taksówkarz' }, t, { R: 1e6 }); g.say('Taksówkarz: ' + t, 3600); } };
  function kurs(dt, e) {
    if (!T || T.e !== e) return; if (!you.car || you.car.npc !== e) { e.st = 'wyjazd'; e.t = 0; T = null; return; } e.t += e.stan ? 0 : dt; Dojazd.jedz(e, dt, e.stan ? Math.min(e.s + .5, e.tr.dl - 8) : e.tr.dl - 8, 2.3, 15.5); if (e.t > 5.5 && !T.g1) { T.g1 = 1; gadka('gada'); }
    if (T.jedzie || !(e.t > 15 || e.tr.dl - e.s < 14 || T.pomin)) return; T.jedzie = 1; const { cel, cena } = T;
    K.fade(() => { g.leave(); const q = Serwis.przyDrodze(cel[0], cel[1]); let x = cel[0], z = cel[1], h = 0; if (q) { x = q.x - Math.cos(q.h) * 2.7; z = q.z + Math.sin(q.h) * 2.7; h = Math.atan2(cel[0] - x, cel[1] - z); } City.jumpTo(x, z, h); if (cena) { Life.d.coin = Math.max(0, Life.d.coin - cena); K.hud(); } Swiat.uplynie(6 + D(e.x, e.z) / 250); const tr = q && Dojazd.trasa(q.x, q.z); if (tr) { e.tr = tr; e.s = tr.s0 + 1; e.o = Math.max(2, tr.hw - 1.3); e.v = 0; const p = Dojazd.pkt(tr, e.s, e.o); [e.x, e.z, e.h] = p; Dojazd.poloz(e); e.st = 'wyjazd'; e.t = 0; } else Warsztat.usunEkipe(e); gadka('koniec'); if (cena) K.toast(`Przejazd: ${K.money(cena)}`); T = null; K.save(true); }, 1000, T.gada ? 'W drodze…' : 'Podwózka…');
  }

  // ---------- pomoc drogowa, parking, 112 ----------
  const auto = () => { const L = g.rides.filter(r => Podz.ma(r) && !r.hol && r.kind !== 'rower' && D(r.x, r.z) < 45 && (r.own || r === you.car || r.dead)); return L.sort((a, b) => (b === you.car) - (a === you.car) || (b.dead || 0) - (a.dead || 0) || D(a.x, a.z) - D(b.x, b.z))[0]; };
  function drogowa() { polacz('pomoc', () => { const r = auto(); if (!r) return mow('brak', () => koniec()); if (Serwis.holowanie || Warsztat.ekipy.some(e => e.kto === r && e.st !== 'wyjazd')) return mow('zajete', () => koniec()); mow('halo'); const el = Warsztat.pusto(r), n = Math.max(1, Math.round(12 * Poz.w.kosztn)); pyt([[`Mechanik na miejsce: ${K.money(n)}`, () => { const k = Math.min(n, Life.d.coin); if (k && !K.buy(k)) return; mow('mechanik', () => { koniec(); Warsztat.wezwij(r, el); }); }, 'go'], ['Laweta', () => mow('laweta', () => { koniec(); Serwis.laweta(r); })], ['Nic takiego', () => koniec()]], 'Z czym dzwonisz?'); }); }
  function parking() { polacz('parking', () => { const L = City.card.cars.filter(q => !q.lost && !q.serw); if (!L.length) return mow('nie', () => koniec()); mow('halo'); const f = q => { if (!City.roadside()) return mow('daleko', () => koniec()); mow('tak', () => { koniec(); K.fade(() => City.callCar(q), 700, 'Parkingowy podstawia auto…'); }); }; pyt(L.slice(0, 5).map((q, i) => [Wiedza.model({ kind: q.k }), () => f(q), i ? '' : 'go']), 'Które auto podstawić?'); }); }
  function alarm() {
    polacz('alarm', () => { mow('halo'); pyt([['Potrzebna policja', () => { Interwencje.nast = 0; const ok = Interwencje.wezwij('kolizja', you.x, you.z); mow(ok ? 'policja' : 'zajete', () => koniec()); }], ['Potrzebna karetka', () => { const e = karetka(); mow(e ? 'karetka' : 'zajete', () => koniec()); }], ['Pali się!', () => { const ok = straz(); mow(ok ? 'straz' : 'nic', () => koniec()); }], ['Skradziono mi auto', () => { koniec(); City.sos(); }], ['To pomyłka', () => mow('nic', () => koniec())]], 'Co się stało?'); });
  }
  // ratownik przychodzi do gracza, ogląda go i opatruje na miejscu
  function karetka() {
    if (Life.inside || Warsztat.ekipy.some(e => e.kind === 'karetka' && e.st !== 'wyjazd')) return null; return Warsztat.ekipa({ kind: 'karetka', col: '#fffaf0', label: '', x: you.x, z: you.z, siren: 1, za: rnd(2, 4), przed: 4, sam: 1, czas: 60, ludzie: [{ skin: '#f1c39f', hair: '#3a2a20', top: '#e5483a', leg: '#2f3a55', style: 'krotkie', vest: 1 }], miejsca: () => [[you.x + 1.1, you.z + .4]], co(dt, e) {
      const n = e.L[0]; if (!n) return; if (D(n.x, n.z) > 25) { e.t = 99; return; } if (!e.przy) { const a = Math.atan2(n.x - you.x, n.z - you.z); if (Warsztat.idz(n, you.x + Math.sin(a) * 1.05, you.z + Math.cos(a) * 1.05, 3.4, dt)) { e.przy = 1; e.t = 0; you.h = Math.atan2(n.x - you.x, n.z - you.z); Zycie.dymek(n, 'Dzień dobry. Zaraz cię opatrzę.', 3); } return; }
      n.h = Math.atan2(you.x - n.x, you.z - n.z); if (e.t < 6) { g.pose(n, 0, World.y(n.x, n.z), dt, Ruchy.jest ? 'u_pcha' : 'use'); if (!you.car) { you.how = Ruchy.jest ? 'u_stoi' : null; you.howT = g.T + .2; } } else if (!e.ok) { e.ok = 1; Zdrowie.wylecz(); if (window.Akcja && Akcja.ulecz) Akcja.ulecz(60); Snd.get(); g.hearts(you.x, World.y(you.x, you.z) + 2.4, you.z); g.say('Ratownik opatrzył rany. Możesz iść dalej.', 4000); K.save(true); } else { g.pose(n, 0, World.y(n.x, n.z), dt, 'mowi'); if (e.t > 8.5) e.t = 99; } } });
  }
  function straz() { const r = g.rides.find(r => (r.fire || r.fireT > 0) && D(r.x, r.z) < 60); if (!r) return null; return Warsztat.ekipa({ kind: 'straz', col: '#d8322a', label: '', x: r.x, z: r.z, siren: 1, za: 1.5, przed: 7, czas: 6, how: 'use', kto: r, ludzie: [{ skin: '#f1c39f', hair: '#5a3b28', top: '#d8322a', leg: '#38333a', style: 'kask', cap: '#ffd23f', vest: 1 }], miejsca: () => [[r.x + Math.sin(r.h) * (r.g.userData.len + 2.4), r.z + Math.cos(r.h) * (r.g.userData.len + 2.4)]], co(dt, e) { const n = e.L[0]; if (n) for (let i = 0; i < 2; i++) g.puff2(n.x + (r.x - n.x) * .2, World.y(n.x, n.z) + 1.3, n.z + (r.z - n.z) * .2, { vx: (r.x - n.x) * 1.5 + rnd(-.5, .5), vz: (r.z - n.z) * 1.5 + rnd(-.5, .5), vy: rnd(.4, 1.4), s: .25, grow: .9, life: .7, c: '#eaf6ff', a: .8 }); }, po() { r.fire = r.fireT = 0; r.hp = Math.max(r.hp || 0, 4); g.say('Strażacy ugasili ogień.', 3500); } }); }

  // ---------- jedzenie z dowozem ----------
  const MENU = [['Pizza', 12, 46], ['Zapiekanka', 7, 28], ['Pierogi', 9, 38], ['Zupa dnia', 6, 24]];
  function pizza() { polacz('pizza', () => { if (B) return mow('zajete', () => koniec()); mow('halo'); pyt(MENU.map(([n, c, j], i) => { const k = Math.max(1, Math.round(c * Poz.w.ceny)); return [`${n}: ${K.money(k)}`, () => { if (Life.d.coin < k) { koniec(); return g.say('Nie masz tyle pieniędzy.', 2500); } const e = kurier(n, j); mow(e ? 'tak' : 'nie', () => koniec()); if (e) K.buy(k); }, i ? '' : 'go']; }), 'Co zamawiasz?'); }); }
  function kurier(n, j) {
    if (Life.inside) return null; const e = Warsztat.ekipa({ kind: 'miejski', col: '#e5483a', label: '', x: you.x, z: you.z, za: rnd(3, 6), przed: 3, sam: 1, czas: 60, ludzie: [{ skin: '#eab890', hair: '#3a2a20', top: '#e5483a', leg: '#2f3a55', style: 'czapka', cap: '#e5483a' }], miejsca: () => [[you.x, you.z + .9]], start(e) { const o = e.L[0]; if (o) { o.name = 'Kurier z pizzerii'; o.pud = Nies.rzecz('pizza'); o.u.bones[1].add(o.pud); o.pud.position.set(0, -.02, .42); } },
      co(dt, e) { const o = e.L[0]; if (!o) return; if (e.dal) { g.pose(o, 0, World.y(o.x, o.z), dt, e.t < 1.6 ? 'mowi' : null); if (e.t > 2.4) e.t = 99; return; } if (D(o.x, o.z) > 60) { e.t = 99; g.say('Kurier nie zastał cię na miejscu.', 3500); return; } const a = Math.atan2(o.x - you.x, o.z - you.z); if (!you.car && Warsztat.idz(o, you.x + Math.sin(a) * .95, you.z + Math.cos(a) * .95, 3.6, dt, 'u_niesie')) { e.dal = 1; e.t = 0; o.h = a + PI; you.h = a; Zycie.dymek(o, pick(KW.kurier.daje), 3); if (o.pud) o.pud.parent.remove(o.pud); zjedz(n, j); } }, koniec() { B = null; } }); if (e) B = e; return e;
  }
  function zjedz(n, j) { you.how = 'u_bierze'; you.howT = g.T + .7; Snd.get(); setTimeout(() => { if (you.car || you.down) { K.gain({ j, z: 6 }); return; } you.how = Ruchy.jest ? 'u_je' : 'eat'; you.howT = g.T + 2.6; Snd.munch && Snd.munch(); K.gain({ j, z: 8 }); setTimeout(() => g.say(`${n}: pycha! Od razu więcej siły.`, 3000), 2400); }, 900); }

  // ---------- znajomi ----------
  const lubi = k => (Life.d.fr[KW[k].im] || 0), chetny = (k, x) => lubi(k) > 60 || Math.random() < x + lubi(k) / 120;
  function osoba(k, blisko) { const [x, z] = miejsce(blisko ? 9 : 24, blisko ? 16 : 40), n = g.person(wyglad(k), x, z, KW[k].im, [pick(KW[k].gada || ['Dobrze cię widzieć.'])]); n.h = n.rh = Math.atan2(you.x - x, you.z - z); n.g.position.set(x, World.y(x, z), z); g.npcs.push(n); return n; }
  function miejsce(a, b) { let m = null; for (let i = 0; i < 80; i++) { const q = rnd(0, 6.28), r = rnd(a, b), x = you.x + Math.sin(q) * r, z = you.z + Math.cos(q) * r; if (!g.free(x, z, .7) || World.wet(x, z) || Road.at(x, z).d < 5.2) continue; m = [x, z]; if (!g.widac || !g.widac(x, z)) break; } return m || [you.x + 6, you.z + 6]; }
  // znajomy przychodzi i mówi, w czym pomóc
  function zlecenie(k) {
    const n = osoba(k), m = Zlecenia.wymysl(n); let t = 0; n.tymcz = 1; City.ustawCel(n.x, n.z, 'Spotkanie: ' + n.name, 4); n.steruj = (n, dt) => { t += dt; if (Story.on || t > 90) return true; if (D(n.x, n.z) > 2.3) { Street.idz(n, you.x, you.z, 4, dt); if (City.cel && /^Spotkanie/.test(City.cel.text)) { City.cel.x = n.x; City.cel.z = n.z; } return false; } g.pose(n, 0, World.y(n.x, n.z), dt, 'mowi'); if (Rozm.on || g.open || you.car || Life.pie) return false; if (City.cel && /^Spotkanie/.test(City.cel.text)) City.usunCel(); Rozm.zlecenieRozmowa(n, Zycie.plec(m.t, n), [[m.tak || 'Jasne, pomogę!', () => { Rozm.zamknij(); Zlecenia.start(n, m); }, 'go'], ['Nie teraz', () => Rozm.zamknij()]]); return true; };
  }
  function znajomy(k, zaczyna) {
    polacz(k, () => {
      const W = KW[k], im = W.im, menu = () => { const dz = Life.d.day, L = [['Co słychać?', () => { mow('gada', () => { K.friend({ name: im, u: g.hero.u, x: you.x, z: you.z }, 3); K.gain({ p: 8 }); menu(); }); }, 'go'], ['Spotkajmy się', () => { const ok = chetny(k, .55) && !Life.inside; mow(ok ? 'tak' : 'nie', () => { koniec(); if (ok) Ekipa.zawolaj({ n: im, p: wyglad(k), w: W.gada }); }); }]];
        if (!Story.on && !City.state.R && !Life.inside) L.push(['Masz dla mnie zajęcie?', () => mow('praca', () => { koniec(); zlecenie(k); })]); if (!T && !Life.inside && !you.car) L.push(['Podwieziesz mnie?', () => { if (!chetny(k, .5)) return mow('nie', () => menu()); const e = przyjazd({ kind: pick(['auto', 'kombi', 'maluch', 'lanek']), col: pick(['#3f8fd2', '#e5483a', '#7fb74e', '#e0a63c']), napis: im, za: 1 }); mow(e ? 'jade' : 'nie', () => koniec()); }]);
        if (st().kasa[k] !== dz) L.push(['Pożyczysz parę groszy?', () => { st().kasa[k] = dz; const ok = chetny(k, .3); mow(ok ? 'kasa' : 'kasaNie', () => { if (ok) { K.pay(12); Nowe.save(); } menu(); }); }]); L.push(['Na razie!', () => pa()]); if (!R) return; R.kon = 0; R.n = null; R.pie = 1; R.cis = 0; K.pie('Rozmowa: ' + im, L, { x: you.x, z: you.z, tel: 1 }); };
      if (zaczyna) mow('dzwoni', () => { R.pie = 1; K.pie('Rozmowa: ' + im, [['Chętnie, czekam!', () => mow('tak', () => { koniec(); Ekipa.zawolaj({ n: im, p: wyglad(k), w: W.gada }); }), 'go'], ['Pogadajmy', menu], ['Innym razem', () => pa()]], { x: you.x, z: you.z, tel: 1 }); }); else mow('halo', menu);
    }, zaczyna);
  }
  const osobno = k => k === 'mecenas' || k === 'gruby' ? () => Akcja.telefon(k, { polacz, mow, pyt, koniec, pa, kw: KW[k] }) : () => znajomy(k);

  // ---------- ktoś dzwoni do gracza ----------
  function dzwoniDoMnie(dt) {
    if (dzw) { dzw.t += dt; if ((dzw.s -= dt) < 0) { dzw.s = 2.2; Snd.dzwonek ? Snd.dzwonek(0) : Snd.beep(); } if (dzw.t > 11 || R || you.down) { if (!R) K.toast('Nieodebrane: ' + KW[dzw.k].im); st().nr[dzw.k] = 1; dzw = null; } return; }
    if (Poz.w.dzwonia === false || (dzT -= dt) > 0) return; dzT = 40; if (R || T || Life.inside || g.open || Story.on || City.state.W || City.state.R || you.car || Life.act || Life.pie || Zycie.noc || Ekipa.gon() > 0 || window.Net && Net.on) return; dzT = rnd(420, 720); const k = pick(Object.keys(LUDZIE).filter(k => KW[k].dzwoni)); dzw = { k, t: 0, s: 0 }; K.toast(`Dzwoni ${KW[k].im}`);
  }
  function nearby() {
    const L = []; if (dzw) L.push([-9, 'Odbierz', () => { const k = dzw.k; dzw = null; znajomy(k, 1); }]); if (T && you.car && you.car.npc === T.e) L.push([.4, 'Pomiń jazdę', () => { if (T) T.pomin = 1; }, 1]); if (T && T.stoi && !you.car && !T.wsiada && D(T.e.x, T.e.z) < 5) L.push([-2.2, 'Wsiądź', wsiadz]); return L;
  }
  // część okna telefonu: znajomi i usługi
  function sekcja(b, ICO) {
    const kaf = (t, f, w) => { const x = K.btn('', f); w ? x.append(w) : 0; x.append(K.el('span', '', t)); return x; }, G = K.el('div', 'tiles'), H = K.el('div', 'tiles'), ik = i => { const s = K.el('i', 'ik'); s.innerHTML = `<svg class="i" viewBox="0 0 24 24"><path d="${ICO[i]}"/></svg>`; return s; };
    for (const [k, t, i, f] of FIRMY) G.append(kaf(t, f, ik(i))); for (const k in LUDZIE) { const p = Rozm.portret({ name: KW[k].im, p: wyglad(k) }); H.append(kaf(KW[k].im, osobno(k), p)); } for (const q of Ekipa.lista()) if (!Object.keys(LUDZIE).some(k => KW[k].im === q.n)) H.append(kaf(q.n, () => { g.hide(); Ekipa.zawolaj(q); }, q.p ? Rozm.portret({ name: q.n, p: q.p }) : null)); H.classList.add('ludz'); b.append(K.el('h4', '', 'Zadzwoń'), G, H, K.el('h4', '', 'Aplikacje'));
  }
  return { LUDZIE, FIRMY, init(G) { g = G; you = G.you; K = Life.kit; $ = G.$; }, tick(dt) { tickRoz(dt); dzwoniDoMnie(dt); }, nearby, sekcja, polacz, mow, pyt, koniec, pa, taxi, taxiRozmowa, znajomy, pizza, kurier, karetka, straz, alarm, drogowa, przyjazd, wsiadz, zlecenie, zadzwonDo: k => { dzw = { k, t: 0, s: 0 }; }, get R() { return R; }, get T() { return T; }, get B() { return B; } };
})();
