// Zdrowie bohatera: osobno głowa, tułów, ręce i nogi. Uraz nogi zwalnia bieg, uraz ręki spowalnia pracę,
// a mróz, upał i przeziębienie męczą. Leczy opatrunek, lek, sen, jedzenie i lekarz.
const Zdrowie = (() => {
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), CZ = { glowa: 'Głowa', tulow: 'Tułów', rl: 'Lewa ręka', rp: 'Prawa ręka', nl: 'Lewa noga', np: 'Prawa noga' }, ILE = [0, 4, 11, 24, 42];
  let g, you, K, T0 = null, seria = {}, kaszelT = 20, mowT = 0, kropT = 0; const st = () => { const c = Life.d.city; return c.zdr ||= { cz: { glowa: 100, tulow: 100, rl: 100, rp: 100, nl: 100, np: 100 }, op: {}, wych: 0, chor: 0, apt: { band: 1, lek: 0 } }; }, w = () => Poz.w, wolno = () => Life.d && Life.d.city;
  // klasa urazu 0–4 jak w systemie reakcji na ból; ta sama seria uderzeń liczy się raz, z najmocniejszym trafieniem
  function zran(klasa, gdzie) {
    if (!wolno() || w().niesm || g.set.help || !(klasa > 0)) return 0; const k = { noga: () => you.kulS > 0 ? 'nl' : 'np', reka: () => Math.random() < .5 ? 'rl' : 'rp', glowa: () => 'glowa', tulow: () => 'tulow' }[gdzie || 'tulow'], T = g.T; if (gdzie === 'noga') you.kulS = Math.random() < .5 ? 1 : -1; const s = seria[gdzie || 'tulow'], jest = s && T - s.t < 3, cz = jest ? s.cz : (k || (() => 'tulow'))(), c = st(), il = ILE[Math.min(4, klasa)] * w().obrg * (Poz.t.obr || 1) * (you.car && you.pasy === false ? 1.6 : 1), d = jest ? Math.max(0, il - s.il) : il;
    seria[gdzie || 'tulow'] = { t: T, cz, il: jest ? Math.max(il, s.il) : il }; if (!d) return 0; const v0 = c.cz[cz]; c.cz[cz] = cl(v0 - d, 0, 100); delete c.op[cz]; if (v0 >= 45 && c.cz[cz] < 45 && w().urazy) powiedz({ nl: 'Noga boli. Na razie tylko chodzisz.', np: 'Noga boli. Na razie tylko chodzisz.', rl: 'Ręka boli. Praca idzie wolniej.', rp: 'Ręka boli. Praca idzie wolniej.', glowa: 'Kręci ci się w głowie. Odpocznij.', tulow: 'Boli cię cały bok. Szybciej się męczysz.' }[cz]);
    if (!window.Akcja && (c.cz.glowa <= 3 || c.cz.tulow <= 3) && !Street.state.V && !Life.inside && !you.down) { c.cz.glowa = Math.max(c.cz.glowa, 30); c.cz.tulow = Math.max(c.cz.tulow, 30); K.fade(() => Street.hospital('wypadek'), 900, 'Szpital'); } return d;
  }
  function powiedz(t) { if (g.T < mowT || !Poz.w.podpow) return; mowT = g.T + 20; g.say(t, 4200); }
  const noga = () => !w().urazy || !wolno() ? 1 : cl(.45 + Math.min(st().cz.nl, st().cz.np) / 100, .5, 1), reka = () => !w().urazy || !wolno() ? 1 : cl(.45 + Math.min(st().cz.rl, st().cz.rp) / 100, .5, 1);
  // mnożnik prędkości chodu i biegu
  function tempo() { if (!wolno()) return 1; const c = st(); return noga() * (c.chor ? .92 : 1) * (w().urazy && c.cz.tulow < 45 ? .9 : 1) * (w().tempz && Math.abs(c.wych) > 70 ? .92 : 1); }
  const bieg = () => noga() > .72;

  // ---------- temperatura odczuwana ----------
  const cieplo = () => { const p = g.hero.p || {}; return 9 + (p.coat ? 9 : 0) + (p.scarf ? 4 : 0) + (p.style === 'czapka' || p.hat ? 2 : 0) + (p.short ? -5 : 0) + (p.skirt || p.dress ? -2 : 0); };
  function odczuwa() { if (Life.inside) return 21; const P = Pogoda.s; if (you.car && !you.car.g.userData.two) return cl(P.temp, 14, 27); return P.temp + (you.run ? 3 : 0) - (P.temp < 24 ? (P.wiatr || 0) * .3 : 0) - (you.wet ? 9 : P.opad > .3 ? 3 : 0); }
  function pogoda(min) {
    const c = st(), z = w().tempz; if (!z) { c.wych *= Math.pow(.9, min); return; } const o = odczuwa(), zimno = 11 - cieplo() * .9, goraco = 36 - cieplo() * .5, cel = o < zimno ? -cl((zimno - o) * 9, 0, 100) : o > goraco ? cl((o - goraco) * 11, 0, 100) : 0; c.wych += (cel - c.wych) * cl(min * .035 * (cel ? z : 2), 0, 1);
    if (Math.abs(c.wych) > 25 && Poz.w.potrz) Life.kit.gain(c.wych < 0 ? { e: -.012 * min * z * -c.wych / 50 } : { j: -.016 * min * z * c.wych / 50 }); if (c.wych < -60) powiedz('Zimno. Ogrzej się w środku albo załóż coś cieplejszego.'); else if (c.wych > 60) powiedz('Gorąco. Napij się i poszukaj cienia.');
    if (!c.chor && c.wych < -75 && Math.random() < min * .0045 * z) { c.chor = Life.d.day * 1440 + Life.d.t + 2880; powiedz('Masz katar i dreszcze. Pomoże lek, ciepło i sen.'); }
  }
  // ---------- powrót do zdrowia ----------
  function minuty(min, sen) {
    if (!wolno() || !(min > 0)) return; const c = st(), N = Life.d.need, r = .035 * w().regen * (sen ? 2.6 : 1) * (N.j > 45 ? 1.25 : N.j < 12 ? .5 : 1) * (c.chor ? .6 : 1); for (const k in CZ) if (c.cz[k] < 100) { c.cz[k] = Math.min(100, c.cz[k] + r * min * (c.op[k] ? 2.4 : 1)); if (c.cz[k] >= 100) delete c.op[k]; }
    pogoda(Math.min(min, 90)); if (c.chor && Life.d.day * 1440 + Life.d.t > c.chor) { c.chor = 0; powiedz('Przeziębienie minęło.'); }
  }
  function tick(dt) {
    if (!wolno()) return; const c = st(), t = Life.d.day * 1440 + Life.d.t; if (T0 === null || t < T0) T0 = t; const m = t - T0; if (m > .4) { T0 = t; minuty(Math.min(m, 1500), m > 180); }
    if (w().urazy && !you.car && Math.min(c.cz.nl, c.cz.np) < 45) { you.kuleje = Math.max(you.kuleje || 0, g.T + 1.2); you.kulS = c.cz.nl < c.cz.np ? 1 : -1; const h = g.hero; h.kuleje = you.kuleje; h.kulS = you.kulS; }
    if (c.chor && !g.open && (kaszelT -= dt) < 0) { kaszelT = rnd(35, 80); if (Snd.kaszel) Snd.kaszel(); if (g.hero.u) { g.hero.u.mina = 'bol'; g.hero.u.minaT = .6; } if (Poz.w.potrz) Life.kit.gain({ e: -1.5 }); }
    if ((kropT -= dt) < 0) { kropT = .7; const e = g.$('zdrA'); if (e) { const zl = najg(), co = c.chor ? 'chor' : c.wych < -55 ? 'zimno' : c.wych > 55 ? 'upal' : zl && c.cz[zl] < 60 ? 'uraz' : ''; e.hidden = !co || g.set.help || !!Life.inside && co !== 'chor' && co !== 'uraz'; if (e.dataset.co !== co) { e.dataset.co = co; e.textContent = { chor: 'Przeziębienie', zimno: 'Zimno ci', upal: 'Gorąco ci', uraz: 'Uraz' }[co] || ''; } } }
  }
  const najg = () => { const c = st().cz; let k = null; for (const q in c) if (c[q] < 99 && (!k || c[q] < c[k])) k = q; return k; };
  // ---------- okno zdrowia i apteczka ----------
  const apteka = () => Life.inside ? /SZPITAL|APTEKA|SKLEP/.test(Inn.room && Inn.room.kind || '') : World.tile(0, 0).doors.some(o => /SZPITAL|SKLEP/.test(o.kind) && Math.hypot(o.x - you.x, o.z - you.z) < 12);
  function okno(B) {
    const c = st(), odn = () => Life.bag('z'), s = Object.values(c.cz).reduce((a, b) => a + b, 0) / 6; B.append(K.el('p', 'nick', c.chor ? 'Masz przeziębienie. Weź lek i odpocznij w cieple.' : s > 97 ? 'Wszystko w porządku.' : s > 75 ? 'Drobne stłuczenia.' : 'Przyda się lekarz.'));
    for (const k in CZ) { const v = Math.round(c.cz[k]), r = K.el('div', 'bar'), i = K.el('i'), e = K.el('em'); e.style.width = v + '%'; e.style.background = v < 45 ? '#e5483a' : v < 75 ? '#f0a83a' : '#6fb04e'; i.append(e); r.append(K.el('span', '', CZ[k] + (c.op[k] ? ' (opatrunek)' : '')), i, K.el('b', '', v)); B.append(r); }
    const o = Math.round(odczuwa()); B.append(K.el('p', '', `Na dworze ${Math.round(Pogoda.s.temp)} °C, odczuwasz ${o} °C. ${c.wych < -30 ? 'Marzniesz.' : c.wych > 30 ? 'Jest ci za gorąco.' : 'Jest ci dobrze.'}`)); const R = K.el('div', 'row'), z = najg(); if (c.apt.band && z && !c.op[z]) R.append(K.btn(`Załóż opatrunek (${c.apt.band})`, () => { c.apt.band--; c.op[z] = 1; c.cz[z] = Math.min(100, c.cz[z] + 12); Snd.get(); you.how = 'use'; you.howT = g.T + 1.6; K.save(true); odn(); }, 'go')); if (c.apt.lek && c.chor) R.append(K.btn(`Weź lek (${c.apt.lek})`, () => { c.apt.lek--; c.chor = 0; Snd.get(); you.how = 'eat'; you.howT = g.T + 1.4; K.save(true); odn(); }, 'go'));
    if (apteka()) for (const [k, n, p] of [['band', 'Opatrunek', 4], ['lek', 'Lek na przeziębienie', 7]]) { const q = Math.max(1, Math.round(p * Poz.w.ceny)); R.append(K.btn(`${n}: ${q}`, () => { if (!K.buy(q)) return; c.apt[k]++; K.save(true); odn(); })); } if (R.children.length) B.append(R); if (!apteka()) B.append(K.el('p', '', 'Opatrunki i leki kupisz w sklepie i w szpitalu. Lekarz leczy wszystko naraz.'));
  }
  function wylecz() { const c = st(); for (const k in c.cz) c.cz[k] = 100; c.op = {}; c.chor = 0; c.wych = 0; you.kuleje = g.hero.kuleje = 0; }
  return { CZ, zran, tempo, bieg, get reka() { return reka(); }, get noga() { return noga(); }, tick, minuty, okno, wylecz, odczuwa, cieplo, get stan() { return wolno() ? st() : null; }, init(G) { g = G; you = G.you; K = Life.kit; const e = g.$('zdrA'); if (e) e.onclick = () => { e.blur(); Snd.tap(); Life.bag('z'); }; Swiat.poSkoku(m => { if (!wolno()) return; minuty(m, m > 180); T0 = Life.d.day * 1440 + Life.d.t; }); } };
})();
