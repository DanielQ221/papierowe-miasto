// Wspólne akcje w grze razem: sprzątanie, skarby, konwój, wielka budowa, berek i wyścig, premia za pracę obok siebie,
// wspólna godzina i pogoda oraz postęp budów. Łączność daje net.js; tu są same zasady.
// Każdy gracz ogłasza tylko swój wkład (q), a wynik to suma wkładów, więc zgubiona wiadomość niczego nie psuje.
const Razem = (() => {
  let g = null, you = null, S = null, K = null, A = null, T = 0, licz = 0, czas = 0, moje = null, zbior = null, ber = null; const byly = new Set(), RZ = [];
  const on = () => Net.state.state === 'on', L = () => [...Net.state.who.values()], ilu = () => Net.state.who.size + 1, D = (x, z) => Math.hypot(x - you.x, z - you.z), num = (v, a, b, d = 0) => typeof v === 'number' && isFinite(v) ? Math.min(b, Math.max(a, v)) : d;
  const AK = {
    sprz: { n: 'Sprzątanie okolicy', o: 'Worki ze śmieciami leżą dookoła. Kto pierwszy, ten zbiera.', cel: () => 8 + ilu() * 2, r: [9, 55], ile: 45, t: 900, zb: 'Podnieś worek', co: 'worków' },
    skarb: { n: 'Szukanie skarbów', o: 'Rozejdźcie się i odszukajcie wszystkie skrzynie. Są na mapie.', cel: () => 5 + ilu(), r: [30, 110], ile: 55, t: 900, zb: 'Otwórz skrzynię', co: 'skrzyń' },
    dost: { n: 'Wielka budowa', o: 'Dowoźcie towar autami albo pomagajcie na placu. Liczy się praca wszystkich.', cel: () => Math.min(12, 1 + ilu() * 2), ile: 110, t: 1800, co: 'dostaw' },
    konwoj: { n: 'Konwój', o: 'Jedźcie razem do celu. Akcja kończy się, gdy dojadą wszyscy.', cel: () => 0, ile: 40, t: 900 },
    berek: { n: 'Berek', o: 'Goń i dotknij kogoś, żeby przekazać berka. Kto ma go na końcu, przegrywa.', cel: () => 0, ile: 30, t: 150 },
  };
  const kWorek = () => memo('razWorek', () => { const k = new Kit(); k.ball('#3f5568', .3, 0, .27, 0, { s: [1, .9, 1] }); k.cyl('#3f5568', .06, .16, 0, .58, 0, { t: 1.7, n: 10 }); k.cyl('#f0b93a', .08, .05, 0, .53, 0, { n: 10 }); return k; });
  const kSkarb = () => memo('razSkarb', () => { const k = new Kit(); k.rb('#8a5a33', .78, .38, .5, .04, 0, .19, 0, { mt: 'drewno' }); k.rb('#a06a3c', .8, .2, .52, .08, 0, .46, 0, { mt: 'drewno' }); for (const x of [-.26, .26]) k.box('#e8b23a', .07, .56, .54, x, .29, 0); k.box('#e8b23a', .14, .14, .04, 0, .38, .27); return k; });

  // ---------- początek i koniec akcji ----------
  function punkty(typ, n) { const [a, b] = AK[typ].r, P = []; for (let i = 0, k = 0; i < n && k < 900; k++) { const w = Math.random() * 6.283, d = a + Math.sqrt(Math.random()) * (b - a), x = Math.round(you.x + Math.sin(w) * d), z = Math.round(you.z + Math.cos(w) * d); if (World.wet(x, z) || Road.at(x, z).d < 8 || !g.free(x, z, .9) || P.some(p => Math.hypot(p[0] - x, p[1] - z) < 5)) continue; P.push([x, z]); i++; } return P; }
  function meta() { const sv = Ventura.wlaczone, W = (sv ? Miasto.PRZYSTANKI.map(p => [p[1], p[2]]) : typeof PLACES !== 'undefined' ? Object.values(PLACES).map(p => [p.x, p.z]) : []).filter(p => { const d = D(...p); return d > 130 && d < 900; }); if (W.length) return W[Math.random() * W.length | 0]; const i = Math.round(you.x / TILE), j = Math.round(you.z / TILE); return [(i + 1) * TILE + 28, j * TILE + 4]; }
  function zacznij(typ) {
    if (A || !on()) return; const M = AK[typ], cel = M.cel(), id = Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPRSTUWXYZ'[Math.random() * 22 | 0]).join(''); let P = [], x = you.x, z = you.z;
    if (M.r) { P = punkty(typ, cel); if (P.length < 4) return g.say('Tutaj jest za ciasno na tę akcję. Przejdź w inne miejsce.', 3000); } if (typ === 'konwoj') [x, z] = meta(); if (typ === 'dost') { const b = Dostawy.budowy()[0]; if (b) { x = b.x; z = b.z; } }
    const a = [id, typ, Math.round(x), Math.round(z), M.r ? P.length : cel, P.flat(), 0]; Net.set('z', a); if (typ === 'berek') Net.set('b', [id, [Net.ja, ...L().map(o => o.uid)][Math.random() * ilu() | 0], 1]); wez(a, Net.ja, null);
  }
  function wez(a, od, kto) {
    const [id, typ, x, z, cel, P, t] = a, M = AK[typ]; if (!M || byly.has(id) || A) return; byly.add(id); const pkt = []; if (M.r) for (let i = 0; i + 1 < Math.min(60, P.length); i += 2) pkt.push([num(P[i], -1e7, 1e7), num(P[i + 1], -1e7, 1e7)]);
    A = { id, typ, x: num(x, -1e7, 1e7), z: num(z, -1e7, 1e7), cel: M.r ? pkt.length : num(cel, 0, 40) | 0, pkt, od, t: num(t, 0, 3600), W: new Map(), moj: M.r ? [] : 0, M, kon: 0 }; ber = null; Net.set('q', [id, A.moj]); rysuj(); Snd.fanfare(); g.say(`${kto ? kto + ' zaczyna akcję: ' : ''}${M.n}. ${M.o}`, 6500); City.ui && City.ui();
  }
  function rysuj() { for (const m of RZ) S.remove(m); RZ.length = 0; if (!A || !A.pkt.length) return; A.pkt.forEach(([x, z], i) => { const m = still(A.typ === 'sprz' ? kWorek() : kSkarb(), Mat.inkFine); m.position.set(x, World.y(x, z), z); m.rotation.y = i * 1.7; m.userData.i = i; S.add(m); RZ.push(m); }); }
  function zakoncz(jak) { // 1 udało się, 0 przerwane, -1 zabrakło czasu
    const a = A; if (!a) return; A = null; ber = null; rysuj(); if (a.od === Net.ja) { const id = a.id; setTimeout(() => { if (!A || A.id !== id) Net.set('z', null); }, jak === 1 ? 6000 : 0); }
    if (jak === 1) { const prz = a.typ === 'berek' && a.berek === Net.ja, n = Kasa.stawka(Math.round(a.M.ile * (prz ? .3 : 1))); K.pay(n); K.xp('praca', 2); Snd.fanfare(); if (!you.car && !Life.inside) { you.how = prz ? 'wave' : 'cheer'; you.howT = g.T + 2; } g.say(a.typ === 'berek' ? prz ? `Koniec! Berek został u ciebie. Na pocieszenie ${K.money(n)}.` : `Koniec zabawy! Udało ci się uciec: ${K.money(n)}.` : `Udało się! Koniec akcji: ${a.M.n.toLowerCase()}. Każdy dostaje ${K.money(n)}.`, 6000); K.save(); }
    else g.say(jak ? `Koniec czasu. ${a.M.n} tym razem się nie udała.` : 'Wspólna akcja przerwana.', 4000); City.ui && City.ui(); Net.panel2();
  }

  // ---------- wkład graczy ----------
  const zebrane = () => { const s = new Set(A.moj); for (const w of A.W.values()) if (Array.isArray(w)) for (const i of w) s.add(i); return s; };
  const suma = () => { if (A.M.r) return zebrane().size; let n = A.moj || 0; for (const w of A.W.values()) if (typeof w === 'number') n += w; return n; };
  function dodaj(v) { if (!A) return; if (A.M.r) { if (!A.moj.includes(v)) A.moj = [...A.moj, v]; } else A.moj = Math.round((A.moj + v) * 100) / 100; Net.set('q', [A.id, A.moj]); }
  function odbierz(o, s) {
    if (Array.isArray(s.z) && typeof s.z[0] === 'string' && s.z[0].length < 9 && Array.isArray(s.z[5])) { if (o.zid !== s.z[0]) { o.zid = s.z[0]; if (!byly.has(o.zid)) wez(s.z, o.uid, o.name); } } else if (o.zid) { if (A && A.id === o.zid && !A.kon) zakoncz(0); o.zid = ''; }
    if (A && Array.isArray(s.q) && s.q[0] === A.id) A.W.set(o.uid, Array.isArray(s.q[1]) ? s.q[1].filter(i => Number.isInteger(i) && i >= 0 && i < A.cel).slice(0, 40) : num(s.q[1], 0, 40));
    if (A && A.typ === 'berek' && Array.isArray(s.b) && s.b[0] === A.id && typeof s.b[1] === 'string' && (!ber || s.b[2] > ber.n)) ustawBerka(s.b[1], num(s.b[2], 0, 1e6));
    if (Array.isArray(s.t) && prowadzi(o)) wspolnyCzas(s.t); if (Array.isArray(s.bd) && s.bd !== o.bdR) { o.bdR = s.bd; Dostawy.postep(s.bd); }
  }
  function ustawBerka(uid, n) { ber = { uid, n, od: g.T }; const o = Net.kto(uid); g.say(uid === Net.ja ? 'Masz berka! Dogoń kogoś i dotknij.' : `Berek: ${o ? o.name : 'ktoś'}. Uciekaj!`, 3000); if (uid === Net.ja) Snd.buzz ? Snd.buzz() : Snd.click(); City.ui && City.ui(); }

  // ---------- wspólna godzina, pogoda i pora roku: ustala je ten, kto założył pokój ----------
  const prowadzi = o => window.claude ? o.uid < Net.ja && L().every(q => q === o || q.uid > o.uid) : o.id === 'h', gospodarz = () => window.claude ? L().every(q => q.uid > Net.ja) : Net.gosp;
  function wspolnyCzas(t) {
    if (!Poz.w.wspczas) return; const m = num(t[0], 0, 1439, -1); if (m >= 0) { let d = m - Life.d.t; if (d > 720) d -= 1440; if (d < -720) d += 1440; if (Math.abs(d) > 14) { Life.d.t = m; g.skyNow && g.skyNow(); Life.light && Life.light(); } }
    if (!moje) moje = { p: Pory.p, typ: Pogoda.typ, nowe: 1 }; if (Pory.L.includes(t[2]) && t[2] !== Pory.p) Pory.ustaw(t[2], 1); if (Object.hasOwn(Pogoda.TYPY, String(t[1])) && t[1] !== Pogoda.typ) { if (moje.nowe) Pogoda.odRazu(t[1]); else Pogoda.ustaw(t[1], 900); } moje.nowe = 0;
  }
  function koniec() { if (A) { A = null; rysuj(); } ber = zbior = null; czas = 0; if (moje) { if (moje.p !== Pory.p) Pory.ustaw(moje.p, 1); if (moje.typ !== Pogoda.typ) Pogoda.odRazu(moje.typ); moje = null; } }

  // ---------- praca obok siebie ----------
  const obok = r => L().filter(o => !(o.f & 1) && Net.near(o) < r);
  function premia(k) { if (!on() || k < 2 || !obok(45).length) return 0; const n = Math.max(1, Math.round(k * .2)); setTimeout(() => K.toast(`Praca razem: premia ${K.money(n)}`), 900); return n; }

  function tick(dt) {
    T += dt; if (!on()) { if (A) koniec(); return; }
    if ((czas -= dt) <= 0) { czas = 3; if (gospodarz()) Net.set('t', [Math.round(Life.d.t / 5) * 5 % 1440, Pogoda.typ, Pory.p]); else Net.set('t', null); Net.set('bd', Dostawy.stanBudow()); if (A && A.od === Net.ja) { const M = A; Net.set('z', [M.id, M.typ, Math.round(M.x), Math.round(M.z), M.cel, M.pkt.flat(), Math.round(M.t)]); } }
    if (zbior && g.T > zbior.t) zbior = null; if (!A) return; A.t += dt;
    if (A.M.r) { const z = zebrane(); for (const m of RZ) { const i = m.userData.i, w = z.has(i); if (w && m.visible) { m.visible = false; if (D(m.position.x, m.position.z) < 60) g.spark(m.position.x, m.position.y + .7, m.position.z); } else if (!w) { const y = World.y(m.position.x, m.position.z); if (Math.abs(y - m.position.y) > .02) m.position.y = y; m.visible = D(m.position.x, m.position.z) < 160; } } if (A.cel && z.size >= A.cel) return zakoncz(1); }
    else if (A.typ === 'dost') { if (suma() >= A.cel) return zakoncz(1); }
    else if (A.typ === 'konwoj') { if (!A.moj && D(A.x, A.z) < 26) { dodaj(1); Snd.get(); g.say(suma() < ilu() ? 'Jesteś na miejscu. Poczekaj na resztę.' : 'Jesteście na miejscu!', 3000); } if (A.t > 5 && A.moj && suma() >= ilu()) return zakoncz(1); }
    else if (A.typ === 'berek') { if (!ber) { if (A.t > 6 && A.od === Net.ja) { ustawBerka(Net.ja, 1); Net.set('b', [A.id, Net.ja, 1]); } } else { A.berek = ber.uid; if (ber.uid !== Net.ja && !Net.kto(ber.uid)) { if (A.od === Net.ja) { ustawBerka(Net.ja, ber.n + 1); Net.set('b', [A.id, Net.ja, ber.n]); } } else if (ber.uid === Net.ja && g.T - ber.od > 2.5 && !you.car && !Life.inside && !you.down) for (const o of L()) if (!o.car && !o.j && !(o.f & 1) && Net.near(o) < 1.7) { const n = ber.n + 1; ustawBerka(o.uid, n); Net.set('b', [A.id, o.uid, n]); Snd.get(); break; } } if (A.t > A.M.t) return zakoncz(1); }
    if (A.t > A.M.t) return zakoncz(-1); if ((licz -= dt) < 0) { licz = .5; const t = tekst(); if (t !== A.txt) { A.txt = t; City.ui && City.ui(); } }
  }
  const zostalo = () => { const s = Math.max(0, Math.round(A.M.t - A.t)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
  function tekst() { if (!A) return ''; if (A.M.r || A.typ === 'dost') return `${A.M.n}: ${Math.min(A.cel, Math.floor(suma() + .001))} z ${A.cel}`; if (A.typ === 'konwoj') return `Konwój: na miejscu ${suma()} z ${ilu()}`; const o = ber && Net.kto(ber.uid); return `${ber ? ber.uid === Net.ja ? 'Gonisz' : 'Goni: ' + (o ? o.name : '…') : 'Berek'} · ${zostalo()}`; }
  function cel() { if (!A) return null; if (A.M.r) { const z = zebrane(); let b = null, bd = 1e9; A.pkt.forEach((p, i) => { const d = D(...p); if (!z.has(i) && d < bd) { bd = d; b = p; } }); return b; } if (A.typ === 'konwoj' && !A.moj) return [A.x, A.z]; return null; }
  function nearby() {
    const N = Net.nearby(); if (zbior && !you.car && !Life.inside) N.push([3.5, 'Dołącz do: ' + zbior.n, () => { const z = zbior, o = Net.kto(z.uid); zbior = null; if (!o) return; const [x, y] = g.push(o.x + 2.5, o.z + 2, .5); Miasto.przenies(x, y, 0, 1); Snd.magic(); }, 1]);
    if (A && A.M.r && !you.car && !you.down && !Life.inside) { const z = zebrane(); A.pkt.forEach(([x, y], i) => { const d = D(x, y); if (d < 2.2 && !z.has(i)) N.push([d * .3, A.M.zb, () => { if (!A || zebrane().has(i)) return; you.how = 'kneel'; you.howT = g.T + .7; Snd.get(); dodaj(i); }]); }); }
    return N;
  }
  const pins = () => { const P = []; if (!A) return P; if (A.M.r) { const z = zebrane(); A.pkt.forEach((p, i) => { if (!z.has(i)) P.push([p[0], p[1], A.typ === 'sprz' ? '#3f8fd2' : '#e8b23a', '']); }); } else if (A.typ === 'konwoj') P.push([A.x, A.z, '#e5483a', 'K']); return P; };

  // ---------- część okna „Graj razem” ----------
  function okno(b, H, P) {
    const { el, btn } = K; H('Wspólne akcje'); if (A) { P(`${tekst()}. ${A.M.o}`); if (A.od === Net.ja) b.append(btn('Przerwij akcję', () => { g.hide(); zakoncz(0); }, 'wide')); }
    else { const G = el('div', 'nett'); for (const k in AK) G.append(btn(AK[k].n, () => { g.hide(); zacznij(k); }, 'alt')); G.append(btn('Wyścig do gwiazdy', () => { g.hide(); Net.start(); }, 'alt')); b.append(G); }
    H('Gry i zabawy'); const Q = el('div', 'nett'); for (const q of Zabawy.lista().slice(0, 2)) Q.append(btn(q[0], () => { g.hide(); City.go(q[2], q[3], q[0], 6); g.say('Stań na boisku i wybierz „Zagraj mecz”. Znajomi dostaną zaproszenie.', 5000); }, 'alt')); for (const o of L().slice(0, 11)) Q.append(btn(`Bilard: ${o.name}`, () => Rozrywka.zapros(o), 'alt')); b.append(Q);
    const R = el('div', 'nett'); R.append(btn('Zawołaj wszystkich do mnie', () => { g.hide(); Net.wyslij('zbior', []); g.say('Znajomi widzą przycisk „Dołącz”.', 3000); })); for (const o of L().slice(0, 11)) R.append(btn(`Daj 20 monet: ${o.name}`, () => { if (K.buy(20)) { Net.wyslij('dar', [o.uid, 20]); g.say(`${o.name} dostaje od ciebie ${K.money(20)}.`, 3000); } })); b.append(R);
  }
  return Nowe.dodaj('razem', {
    init(G) { g = G; you = G.you; S = G.S; K = Life.kit; const ty = d => d[0] === Net.ja;
      Net.na('zbior', o => { zbior = { uid: o.uid, n: o.name, t: g.T + 25 }; Snd.bell ? Snd.bell() : Snd.click(); g.say(`${o.name} woła wszystkich do siebie.`, 5000); }); Net.na('dar', (o, d) => { if (!ty(d)) return; const n = num(d[1], 1, 20) | 0; if (!n || (o.dar || 0) > g.T) return; o.dar = g.T + 1; K.pay(n); g.say(`${o.name} daje ci ${K.money(n)}.`, 3500); });
      Net.na('stoj', (o, d) => { if (ty(d)) { Snd.bell ? Snd.bell() : Snd.click(); g.say(`${o.name} chce wysiąść. Zatrzymaj się w bezpiecznym miejscu.`, 4000); } }); Net.na('wsiadl', (o, d) => { if (ty(d)) K.toast(`${o.name} wsiada do twojego auta`); });
      Net.na('dost', (o, d) => Dostawy.zdalnie(d[0], d[1], o)); Net.na('pom', (o, d) => Dostawy.zdalnie(d[0], null, o)); Net.na('moje dost', () => { if (A && A.typ === 'dost') dodaj(1); }); Net.na('moje pom', () => { if (A && A.typ === 'dost') dodaj(.34); }); },
    tick, nearby, pins, cel, tekst, odbierz, koniec, premia, okno, zacznij, obok, get A() { return A; }, get ber() { return ber; }, suma, AK,
  });
})();
