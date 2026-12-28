// Podzespoły: każda część auta ma własny stan od 0 do 100 i własne skutki. Uderzenie niszczy to, w co trafiło,
// a usterki ciągną się dalej: dziurawa chłodnica gubi płyn, silnik się grzeje i dopiero wtedy się psuje.
// Nową część dopisuje się na końcu tabeli CZ (kolejność jest częścią zapisu gry).
const Podz = (() => {
  const PI = Math.PI, cl = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a), los = () => Math.random(), pick = l => l[los() * l.length | 0];
  let g, $, you, K, hudT = 0, wpT = 0, sluch = {};
  // klucz: [nazwa, grupa, cena części, minuty pracy, gdzie najprościej: m na miejscu, g garaż, w warsztat]
  const CZ = {
    sil: ['Silnik', 'naped', 58, 240, 'w'], roz: ['Rozrusznik', 'naped', 9, 50, 'g'], alt: ['Alternator', 'naped', 13, 60, 'w'], aku: ['Akumulator', 'naped', 8, 12, 'm'], skr: ['Skrzynia biegów', 'naped', 42, 210, 'w'], spr: ['Sprzęgło', 'naped', 22, 160, 'w'], prz: ['Przeniesienie napędu', 'naped', 18, 100, 'w'], tur: ['Turbosprężarka', 'naped', 26, 120, 'w'],
    chl: ['Chłodnica', 'chlod', 14, 75, 'w'], amo: ['Amortyzatory', 'zawies', 16, 90, 'w'], wah: ['Wahacze', 'zawies', 15, 90, 'w'], spz: ['Sprężyny', 'zawies', 12, 80, 'w'], loz: ['Łożyska kół', 'zawies', 9, 70, 'w'], geo: ['Geometria kół', 'zawies', 0, 45, 'w'], hal: ['Klocki i tarcze', 'hamulce', 10, 50, 'g'],
    op0: ['Opona przednia lewa', 'kola', 7, 12, 'm'], op1: ['Opona przednia prawa', 'kola', 7, 12, 'm'], op2: ['Opona tylna lewa', 'kola', 7, 12, 'm'], op3: ['Opona tylna prawa', 'kola', 7, 12, 'm'], ci0: ['Ciśnienie, przód lewa', 'kola', 0, 3, 'm'], ci1: ['Ciśnienie, przód prawa', 'kola', 0, 3, 'm'], ci2: ['Ciśnienie, tył lewa', 'kola', 0, 3, 'm'], ci3: ['Ciśnienie, tył prawa', 'kola', 0, 3, 'm'], fe0: ['Felga przednia lewa', 'kola', 9, 14, 'w'], fe1: ['Felga przednia prawa', 'kola', 9, 14, 'w'], fe2: ['Felga tylna lewa', 'kola', 9, 14, 'w'], fe3: ['Felga tylna prawa', 'kola', 9, 14, 'w'],
    swL: ['Reflektor lewy', 'nadw', 5, 15, 'm'], swP: ['Reflektor prawy', 'nadw', 5, 15, 'm'], tyL: ['Lampa tylna lewa', 'nadw', 4, 12, 'm'], tyP: ['Lampa tylna prawa', 'nadw', 4, 12, 'm'], bez: ['Bezpiecznik', 'nadw', 1, 5, 'm'],
    ole: ['Olej', 'plyny', 6, 25, 'g'], fil: ['Filtry', 'plyny', 4, 15, 'g'], plc: ['Płyn chłodniczy', 'plyny', 3, 8, 'm'], plh: ['Płyn hamulcowy', 'plyny', 3, 25, 'g']
  }, KL = Object.keys(CZ), GR = { naped: 'Napęd', chlod: 'Chłodzenie', zawies: 'Zawieszenie', hamulce: 'Hamulce', kola: 'Koła', nadw: 'Światła i prąd', plyny: 'Płyny i filtry', bla: 'Nadwozie' };
  // części, które leżą w bagażniku albo w kieszeni i pozwalają naprawić coś na poboczu
  const RZ = { zar: ['Żarówka', 3], bezp: ['Bezpiecznik', 1], olej: ['Olej, bańka', 6], plyn: ['Płyn chłodniczy', 3], plynh: ['Płyn hamulcowy', 3], filtr: ['Komplet filtrów', 4], akum: ['Akumulator', 9], klocki: ['Klocki hamulcowe', 10], rozr: ['Rozrusznik', 10], tasma: ['Taśma do węży', 2], kable: ['Kable rozruchowe', 6], kolo: ['Koło zapasowe', 9] };
  const TURBO = /sport|suv|pickup|policja|van|karetka/, dwa = r => !!r.g.userData.two, ma = r => !!(r && r.g.userData.bones && r.g.userData.at && !r.npc && !/rower|heli|own/.test(r.kind));
  const NIE2 = /^(wah|geo|swP|tyP|op1|op3|ci1|ci3|fe1|fe3|chl|plc|alt)$/, maCz = (r, k) => (k !== 'tur' || TURBO.test(r.kind)) && !(dwa(r) && NIE2.test(k)), moje = r => r.own && City.card && City.card.cars.find(q => q.id === r.own), ulga = () => g.set.help ? .5 : 1;
  const rzeczy = () => City.card.czesc ||= { zar: 1, bezp: 1, tasma: 1 }, wez = k => { const q = rzeczy(); if (!(q[k] > 0)) return false; q[k]--; K.save(); return true; };

  // ---------- stan ----------
  function stan(r) {
    if (r.cze) return r.cze; const c = r.cze = { km: 0, tem: 40, lad: 100, zap: 1, th: 0, zn: 1, ts: 0, hist: [] }, q = moje(r), id = Klucze.numer(r), L = i => Mieszk.los(id, 100 + i);
    Object.defineProperty(c, 'sil', { get: () => r.hp ?? 100, set: v => { r.hp = v; }, enumerable: false }); for (const k of KL) if (k !== 'sil') c[k] = 100;
    if (q) { if (q.cze) odczyt(c, q.cze); else { c.km = 9000; if (q.fl) c['ci' + (q.fl - 1)] = 0; if (q.zb) { c.geo = cl(100 - Math.abs(q.zb) * 300, 5, 100); c.zn = Math.sign(q.zb); } } }
    else { const w = r.kl && r.kl.wl === 'wyp' ? L(0) * .3 : L(0); c.km = Math.round(6000 + w * 190000); KL.forEach((k, i) => { if (k !== 'sil' && k !== 'bez' && k[0] !== 'f') c[k] = Math.round(100 - w * 38 * L(i + 3)); }); c.zn = L(1) < .5 ? -1 : 1; if (r.g.userData.flak) c['ci' + (r.g.userData.flak - 1)] = 0; }
    return c;
  }
  // wersja 6.4: silniki są trwalsze. Auta gracza zniszczone po staremu raz dostają darmowy przegląd silnika i chłodzenia
  function przeglad() {
    const C = City.card; if (!C || !Array.isArray(C.cars) || C.przegl) return; C.przegl = 1; let n = 0; const W = { sil: 100, ole: 100, fil: 100, chl: 100, plc: 100 };
    for (const q of C.cars) { const w = q.cze && q.cze.w, zle = q.hp < 90 || w && KL.some((k, i) => W[k] && w[i] < 70); if (!zle) continue; n++; q.hp = 100; if (w) KL.forEach((k, i) => { if (W[k]) w[i] = Math.max(w[i], W[k]); }); for (const r of g.rides) if (r.own === q.id) { r.hp = 100; r.dead = r.warn = 0; const c = stan(r); for (const k in W) c[k] = W[k]; c.tem = Math.min(c.tem, 60); } }
    if (n) City.mail('Darmowy przegląd silnika', 'Warsztat „Pod Kluczem” sprawdził Twoje auta: silnik, olej i chłodzenie są znowu w pełni sprawne. Od tej pory silniki wytrzymują znacznie więcej.');
  }
  // zapis: liczby w kolejności z tabeli, potem przebieg i historia napraw
  const zapisz = r => { const c = r.cze; return c && { w: KL.map(k => Math.round(c[k])), km: Math.round(c.km), lad: Math.round(c.lad), tem: Math.round(c.tem), zap: c.zap, zn: c.zn, ts: c.ts ? 1 : 0, h: c.hist.slice(-12) }; };
  function odczyt(c, o) { if (!o || !Array.isArray(o.w)) return; KL.forEach((k, i) => { const v = o.w[i]; if (k !== 'sil' && isFinite(v)) c[k] = cl(+v, 0, 100); }); for (const k of ['km', 'lad', 'tem', 'zap', 'zn', 'ts']) if (isFinite(o[k])) c[k] = +o[k]; if (Array.isArray(o.h)) c.hist = o.h.slice(-12); }
  const ruszZapis = r => { if (moje(r)) Warsztat.zapisz(r); };

  // ---------- skutki uderzenia: liczy się miejsce, kierunek i siła ----------
  function miejsce(r, x, z) { const L = r.g.userData.len, s = Math.sin(r.h), c = Math.cos(r.h); if (x === undefined) return [0, L]; const dx = x - r.x, dz = z - r.z; return [dx * c - dz * s, dx * s + dz * c]; }
  // jaka część uderzenia idzie w silnik
  const wSilnik = (r, x, z) => { const [, lz] = miejsce(r, x, z), L = r.g.userData.len; return lz > L * .35 ? 1 : lz < -L * .35 ? .25 : .5; };
  function uderz(r, v, x, z) {
    if (!ma(r)) return; const U = Poz.w.uszk * ulga(); if (!U || v < 4) return; const u = r.g.userData, c = stan(r), [lx, lz] = miejsce(r, x, z), L = u.len, s = (v - 4) * U, zle = (k, n) => { if (maCz(r, k)) c[k] = cl(c[k] - n * (.7 + .6 * los()), 0, 100); }, lewa = lx > 0, bok = Math.abs(lx) > .5;
    if (lz > L * .35) { if (v > 10) zle('chl', (v - 10) * U * 1.6 * Poz.w.silnikt); if (!bok || lewa) zle('swL', s * 9); if (!bok || !lewa) zle('swP', s * 9); if (v > 8) { zle('alt', s * 1.2); zle('aku', s * .8); } if (c.chl < 40) c.ts = 0; }
    else if (lz < -L * .35) { if (!bok || lewa) zle('tyL', s * 9); if (!bok || !lewa) zle('tyP', s * 9); zle('prz', s); }
    if (bok && !dwa(r)) { let i = -1, bd = 1.15; u.at.forEach((a, j) => { const d = Math.abs(a[2] - lz); if (a[0] * lx > 0 && d < bd) { bd = d; i = j; } }); if (i >= 0) { zle('fe' + i, s * 4.5); zle('wah', s * 3.4); zle('loz', s * 1.5); zle('amo', s * 1.3); if (i < 2) { zle('geo', s * 3.2); c.zn = lewa ? 1 : -1; } if (c['fe' + i] < 38 && los() < .6) kapec(r, i); } else if (v > 9) zle('wah', s * .8); }
    if (v > 14) { zle('skr', s * .7); zle('spr', s * .5); } if (v > 12 && los() < .3) c.bez = 0; if (v > 12 && !g.set.help && los() < Math.min(.6, (v - 11) * .05) * Poz.w.uszk) zgas(r); if (r === you.car) wpT = 0; ruszZapis(r);
  }
  // twarde lądowanie i dziury biją w zawieszenie
  function dol(r, v) { if (!ma(r)) return; const U = Poz.w.uszk * ulga(), s = (v - 6) * U; if (s <= 0) return; const c = stan(r); for (const [k, n] of [['amo', 2.2], ['spz', 1.6], ['loz', .9], ['wah', .8], ['fe' + (los() * 4 | 0), 1.6]]) if (maCz(r, k)) c[k] = cl(c[k] - s * n, 0, 100); if (v > 13) c.ole = cl(c.ole - s * 1.5, 0, 100); ruszZapis(r); }
  function kapec(r, i) { const c = stan(r); c['ci' + i] = 0; if (Silnik.zniszczenia.guma(r.g, i + 1) && r === you.car) { Snd.pop(); g.trzes(.15); } }

  // ---------- jazda: zużycie, temperatura, prąd, wycieki ----------
  const swieci = () => World.mode === 'noc' || Pogoda.s.mgla > .35 || Pogoda.s.opad > .3;
  function jazda(r, dt, m, gas) {
    if (!ma(r)) return; const c = stan(r), b = r.b, A = Poz.w.awar * ulga(), O = Poz.w.opony, km = m / 1000, v = Math.abs(r.v), on = !!r.siln, zuz = (k, n) => { if (maCz(r, k)) c[k] = Math.max(0, c[k] - n * km * A); }; c.km += km * 8; // skala: świat jest osiem razy mniejszy niż prawdziwy
    if (km && A) { const wyb = b && b.styk > 1 && Silnik.nawierzchnie.T[b.naw || 'road'].wyb > 0 && v > 7 ? 4 : 1; zuz('ole', c.sil < 25 ? .7 : .2); zuz('fil', .15); zuz('sil', (c.ole < 12 ? .3 : .02) * (c.fil < 10 ? 1.4 : 1) * Poz.w.silnikt); zuz('aku', .1); zuz('alt', .08); zuz('amo', .16 * wyb); zuz('spz', .08 * wyb); zuz('wah', .08 * wyb); zuz('loz', .1); zuz('geo', .05 * wyb); zuz('skr', .07); zuz('prz', .07); zuz('spr', gas ? .12 : .04); zuz('plh', .08); zuz('tur', c.ole < 30 ? .6 : .1); }
    // opony: ściera je poślizg, zła geometria i za małe ciśnienie
    if (O) for (let i = 0; i < 4; i++) { if (!maCz(r, 'op' + i)) continue; const w = b && b.kola[i], sl = w && w.styk ? Math.max(0, (w.sl || 0) - 1) : 0; c['op' + i] = Math.max(0, c['op' + i] - (km * .55 * (i < 2 && c.geo < 60 ? 2.2 : 1) * (c['ci' + i] < 55 ? 2 : 1) + Math.min(3, sl) * dt * .16 * Math.min(1, v / 6)) * O * ulga()); if (A) c['ci' + i] = Math.max(0, c['ci' + i] - km * .06 * A); if (c['op' + i] < 4 && v > 15 && los() < dt * .02) kapec(r, i); }
    // hamulce grzeją się i ścierają
    const ham = r.g.userData.held && v > 2 ? 1 : 0; c.th = cl(c.th + (ham * v * dt * .0085 * Math.min(2, (b ? b.m : 1.5) / 1.5)) - dt * (.035 + v * .0022), 0, 1.3); if (ham && A) c.hal = Math.max(0, c.hal - v * dt * .012 * A);
    // chłodzenie
    if (!dwa(r)) {
      if (c.chl < 55 && on && !c.ts) { const w = (55 - c.chl) / 55, q = dt * w * .75; if (c.plc > 0) { c.plc = Math.max(0, c.plc - q); r.kap = (r.kap || 0) + dt * (1 + w * 4); if (r.kap > 1) { r.kap = 0; kropla(r, r.g.userData.len * .72, 'woda', '#7fd6a8'); } } } if (c.ts && (c.ts += km) > 9) { c.ts = 0; if (r === you.car) Snd.hiss && Snd.hiss(); }
      const e = Math.min(1, c.plc / 45) * (.25 + .75 * Math.min(1, c.chl / 60)), obc = on ? (gas ? 1 : .35) : 0, cel = on ? 88 + (1 - e) * 46 * (.4 + .6 * obc) - Math.min(6, v * .2) * e + Math.max(0, Pogoda.s.temp - 28) * .5 : Pogoda.s.temp; c.tem += (cel - c.tem) * dt * (on ? c.tem < 80 ? .06 : .03 : .008);
      if (c.tem > 122 && on && Poz.w.silnikt) { if (r === you.car && g.T > (r.ostrz || 0)) { r.ostrz = g.T + 90; g.say('Silnik jest gorący, więc jedzie słabiej. Dolej płynu pod maską albo zajrzyj do warsztatu.', 5500); } c.sil = Math.max(g.set.help || Poz.w.silnikt < 1.5 ? 12 : 0, c.sil - (c.tem - 120) * dt * .006 * Poz.w.silnikt * Math.max(.4, A || 1)); if (c.sil <= 0 && !r.dead) { r.dead = 1; r.siln = 0; Snd.bad(); K.toast('Silnik się zatarł'); } } if (c.tem > 108 && los() < dt * (c.tem - 104) * .5) para(r);
    }
    // olej kapie z rozbitego silnika
    if (c.sil < 25 && on && c.ole > 0 && (r.kpo = (r.kpo || 0) + dt) > 1.6) { r.kpo = 0; kropla(r, r.g.userData.len * .5, 'sadza', '#2a2320'); c.ole = Math.max(0, c.ole - .25); }
    // prąd
    const sw = swieci() && c.bez > 0; if (on) c.lad = cl(c.lad + dt * (c.alt > 22 ? .9 * c.alt / 100 : -(.28 + (sw ? .22 : 0))), 0, Math.max(4, Math.min(100, c.aku * 1.4))); if (on && c.lad < 5) zgas(r, 'Silnik zgasł, brak prądu'); if (on) gasnie(r, dt, c, gas, v);
    // samo z siebie: żarówka, bezpiecznik, gwóźdź, wąż, akumulator
    if (km && A && los() < km * .012 * A) { const q = pick(['zar', 'zar', 'bez', 'gw', 'waz', 'aku']); if (q === 'zar') { const k = pick(['swL', 'swP', 'tyL', 'tyP']); if (maCz(r, k)) c[k] = Math.min(c[k], 22); } else if (q === 'bez') c.bez = 0; else if (q === 'waz') c.chl = Math.min(c.chl, 44); else if (q === 'aku') c.aku = Math.max(10, c.aku - 35); else if (v > 6) kapec(r, dwa(r) ? pick([0, 2]) : los() * 4 | 0); ruszZapis(r); }
    if (b && !b.dalej) { b.wp = wplyw(r, c); }
  }
  function para(r) { const s = Math.sin(r.h), c = Math.cos(r.h), L = r.g.userData.len * .7; g.puff2(r.x + s * L + rnd(-.4, .4), (r.gy ?? 0) + 1.1, r.z + c * L + rnd(-.4, .4), { vy: rnd(1, 2), vx: rnd(-.3, .3), vz: rnd(-.3, .3), s: rnd(.3, .6), grow: 1.3, life: rnd(.8, 1.6), k: -1, c: '#ffffff', a: .8 }); }
  function kropla(r, gdzie, rod, kol) { const s = Math.sin(r.h), c = Math.cos(r.h), x = r.x + s * gdzie + rnd(-.2, .2), z = r.z + c * gdzie + rnd(-.2, .2); g.puff2(x, (r.gy ?? World.y(x, z)) + .4, z, { vy: -1, s: .09, grow: 0, g: 6, life: .3, c: kol, a: 1 }); if (Math.abs(r.v) < 9 || los() < .4) Ogien.plamy.dodaj(rod, x, z, rnd(.14, .3), { zycie: 40 }); }

  // ---------- wpływ części na jazdę: te liczby czyta silnik (silnik/pojazdy.js) ----------
  const W = () => ({ moc: 1, ham: 1, am: 1, sp: 1, bieg: 1, ch: [1, 1, 1, 1], op: [0, 0, 0, 0] });
  function wplyw(r, c = stan(r)) {
    const w = r.wpl ||= W(), mk = Pogoda.s.mokro || 0, d2 = dwa(r); w.moc = (c.sil < 40 && !g.set.help ? .7 + c.sil / 133 : 1) * (c.spr < 50 ? .5 + c.spr / 100 : 1) * (c.tem > 118 ? .75 : 1) * (c.fil < 30 ? .88 + c.fil * .004 : 1) * (maCz(r, 'tur') ? .84 + .16 * Math.min(1, c.tur / 70) : 1) * (c.prz < 8 ? 0 : 1) * (c.ole < 10 ? .75 : 1);
    w.ham = (.32 + .68 * Math.min(1, c.hal / 60)) * (c.plh < 40 ? .3 + c.plh * .0175 : 1) * (c.th > .75 ? Math.max(.45, 1 - (c.th - .75) * 1.1) : 1); w.am = .25 + .75 * Math.min(1, c.amo / 65); w.sp = .72 + .28 * Math.min(1, c.spz / 60); w.bieg = c.skr < 55 ? 1 + (55 - c.skr) * .045 : 1;
    for (let i = 0; i < 4; i++) { const j = d2 ? i & 2 : i, o = Math.min(1, c['op' + j] / 55), p = c['ci' + j]; w.ch[i] = (1 - (1 - o) * (.07 + .3 * mk)) * (p < 60 ? .72 + .28 * p / 60 : 1); w.op[i] = (p < 60 ? (60 - p) * .0035 : 0) + (c.loz < 35 ? (35 - c.loz) * .0016 : 0); } return w;
  }
  const dobre = W(), wp = r => ma(r) ? wplyw(r) : dobre;
  // ściąganie kierownicy i drżenie: v w metrach na sekundę
  function sciaga(r, v) { if (!ma(r)) return 0; const c = stan(r), p = dwa(r) ? 0 : (Math.min(1, c.ci1 / 60) - Math.min(1, c.ci0 / 60)) * .16; let q = (c.geo < 80 ? (80 - c.geo) * .0022 * c.zn : 0) + p; if (c.wah < 40) q += Math.sin(g.T * 7.3) * (40 - c.wah) * .0022; return q * Math.min(1, v / 9); }
  const drga = r => { if (!ma(r) || !r.cze) return 0; const c = r.cze, v = Math.abs(r.v); let f = 0; for (let i = 0; i < 4; i++) f = Math.max(f, 60 - c['fe' + i]); return v > 5 ? Math.max(0, f) * .0011 * Math.min(1, v / 18) + (c.loz < 35 ? (35 - c.loz) * .0006 : 0) : 0; };
  // reflektory: 1 oba świecą, .5 jeden, 0 żaden
  const swiatla = r => { if (!ma(r)) return [1, 1, 1, 1]; const c = stan(r), p = c.bez > 0 && c.lad > 4 ? Math.min(1, .35 + c.lad / 40) : 0; return ['swL', 'swP', 'tyL', 'tyP'].map(k => c[maCz(r, k) ? k : k.slice(0, 2) + 'L'] > 25 ? p : 0); };

  // ---------- rozruch ----------
  // Rozrusznik kręci, a silnik zaskakuje albo nie: liczy się prąd, rozrusznik, mróz, stan silnika, paliwo i to, czy przed chwilą zgasł.
  // Kolejna próba ma większą szansę. Trzymanie gazu ponawia próby samo. Z włączoną pomocą silnik zapala zawsze.
  function rozruch(r) {
    r.siln = 0; if (r.rozr || r.pasaz) return; const hlp = g.set.help; r.niech = 0;
    const kreci = (czas, slabo, lapie, tekst) => { Snd.rozruch({ czas, slabo, lapie, kind: r.kind }); r.rozr = 1; if (czas > .3 && r === you.car) g.trzes(.02); setTimeout(() => { r.rozr = 0; if (you.car !== r || r.pasaz) return; if (!lapie) { if (tekst) K.toast(tekst); return; } r.siln = 1; r.prob = 0; r.zapT = g.T; dymek(r); }, czas * 1000); };
    if (!ma(r)) return kreci(.85, 0, 1); const c = stan(r), nie = t => { r.niech = 1; K.toast(t); };
    if (r.dead || c.sil <= 0) { nie('Silnik nie zapala'); return kreci(1.1, 0, 0); }
    if (c.lad < 14 || c.aku < 8) { Snd.cyka(); r.bezp = 1; return nie('Akumulator jest rozładowany'); } if (c.roz < 12) { Snd.click(); return nie('Rozrusznik nie kręci'); }
    if (Warsztat.pusty(r)) { nie('Silnik kręci, ale nie ma paliwa'); return kreci(1.2, 0, 0); }
    const mroz = Pogoda.s.temp < -8 && c.tem < 30 ? 1 : 0, slabo = c.lad < 32 || mroz && c.aku < 60 ? 1 : 0, zalany = g.T - (r.zgasT ?? -99) < 5; let sz = 1, t = rnd(.75, 1.15);
    if (c.roz < 45) { sz *= .7; t += .5; } if (slabo) { sz *= .6; t += .7; } if (mroz) { sz *= .7; t += .5; } if (c.sil < 30) { sz *= .55 + c.sil / 70; t += .4; } if (c.spr < 1) sz *= .9; if (zalany) { sz *= .75; t += .25; } if (c.ole < 5) sz *= .8;
    r.prob = (r.prob || 0) + 1; sz = hlp ? 1 : Math.min(1, sz + (r.prob - 1) * .2); c.roz = Math.max(0, c.roz - .06 * Poz.w.awar); c.lad = Math.max(0, c.lad - .8 - t); kreci(t, slabo, los() < sz, 'Nie zapalił, spróbuj jeszcze raz');
  }
  // chmurka z rury wydechowej po zapaleniu, w mróz większa
  function dymek(r) { const s = Math.sin(r.h), c = Math.cos(r.h), L = r.g.userData.len + .1; for (let i = 0; i < 4; i++) g.puff2(r.x - s * L + c * .4 + rnd(-.1, .1), (r.gy ?? World.y(r.x, r.z)) + .38, r.z - c * L - s * .4 + rnd(-.1, .1), { vx: -s * rnd(.5, 1.4), vz: -c * rnd(.5, 1.4), vy: rnd(.2, .6), s: rnd(.05, .09), grow: .55, life: rnd(.4, .8), k: -1, c: '#b9bcc2', a: .28 }); }
  // silnik gaśnie: po mocnym uderzeniu, bez paliwa, bez prądu, gdy jest zepsuty, zimny albo gdy bieg jest za wysoki
  function zgas(r, tekst = 'Silnik zgasł') { if (!r.siln || r.kind === 'rower' || r.kind === 'own' || r.npc) return false; r.siln = 0; r.zgasT = g.T; r.tmp = 0; if (r === you.car) { Snd.zgasl(); if (tekst) K.toast(tekst); } return true; }
  function gasnie(r, dt, c, gas, v) {
    if (g.set.help || r !== you.car) return; const b = r.b; if (Warsztat.pusty(r)) return void zgas(r, '');
    if (b && b.recz && b.bieg >= 2 && v < 1.4 && gas && (r.dlaw = (r.dlaw || 0) + dt) > .5) { r.dlaw = 0; return void zgas(r, 'Silnik zgasł, za wysoki bieg'); }
    if (v < 1.5 && (c.sil < 14 && los() < dt * .04 || c.tem < 5 && Pogoda.s.temp < -4 && g.T - (r.zapT ?? 0) < 12 && los() < dt * .05)) zgas(r);
  }

  // ---------- co widzi kierowca: kontrolki i objawy ----------
  const IK = { sil: ['Silnik', 'M4 10h3l2-3h6l2 3h3v7H4zM9 7V5h6v2'], ole: ['Olej', 'M3 11h9l5-3 3 1-6 8H6zM20 13v3'], tem: ['Temperatura', 'M12 3v11M9 14a4 4 0 106 0M12 6h3M12 10h3'], lad: ['Ładowanie', 'M3 8h18v10H3zM7 8V5M17 8V5M6 13h4M14 13h4M16 11v4'], ham: ['Hamulce', 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v5M12 16v.2'], cis: ['Ciśnienie w oponie', 'M6 18c-4-6-2-13 2-13h8c4 0 6 7 2 13zM12 9v4M12 15.500v.2'], swi: ['Światła', 'M13 5c-8 0-8 14 0 14zM16 8h5M16 12h5M16 16h5'], esp: ['Asystent jazdy pracuje', 'M4 16l5-9h6l5 9M6 20h3M15 20h3'] };
  function kontrolki(r) { const c = stan(r), L = []; if (c.bez <= 0) L.push('swi'); if (c.sil < 30 || c.fil < 15) L.push('sil'); if (c.ole < 25) L.push('ole'); if (c.tem > 114 || c.plc < 12 && !dwa(r)) L.push('tem'); if (c.alt < 22 && !dwa(r) || c.lad < 25) L.push('lad'); if (c.plh < 40 || c.hal < 22 || c.th > .85) L.push('ham'); if ([0, 1, 2, 3].some(i => maCz(r, 'ci' + i) && c['ci' + i] < 60)) L.push('cis'); if (!L.includes('swi') && ['swL', 'swP', 'tyL', 'tyP'].some(k => maCz(r, k) && c[k] <= 25)) L.push('swi'); if (r.b && r.b.asy > 0) L.push('esp'); return L; }
  function objawy(r) {
    const c = stan(r), L = [], d = (w, t) => { if (w) L.push(t); }; d(r.dead, 'Silnik nie pracuje.'); d(c.tem > 114, 'Wskazówka temperatury stoi na czerwonym polu.'); d(!dwa(r) && c.chl < 55 && c.plc > 0 && !c.ts, 'Pod maską kapie zielony płyn.'); d(!dwa(r) && c.plc < 25, 'W zbiorniczku prawie nie ma płynu chłodniczego.'); d(c.ole < 25, 'Świeci się kontrolka oleju.'); d(c.alt < 22 && !dwa(r), 'Akumulator się nie ładuje.'); d(c.lad < 25, 'Prąd jest słaby, światła przygasają.'); d(c.roz < 45, 'Rozrusznik kręci z trudem.'); d(c.spr < 50, 'Silnik wyje, a auto słabo przyspiesza.'); d(c.skr < 55, 'Biegi wchodzą z opóźnieniem.'); d(c.prz < 40, 'Przy ruszaniu słychać stukanie.'); d(c.hal < 40, 'Hamulce piszczą.'); d(c.plh < 40, 'Pedał hamulca jest miękki.'); d(c.amo < 45, 'Auto długo buja się na nierównościach.'); d(c.wah < 45, 'Kierownica drży.'); d(c.geo < 72 && !dwa(r), `Auto ściąga w ${c.zn > 0 ? 'lewo' : 'prawo'}.`); d(c.loz < 40, 'Z kół dochodzi buczenie.'); d(c.bez <= 0, 'Nie działa żadne światło.'); for (const k of ['swL', 'swP', 'tyL', 'tyP']) d(maCz(r, k) && c.bez > 0 && c[k] <= 25, `Nie świeci: ${CZ[k][0].toLowerCase()}.`); for (let i = 0; i < 4; i++) if (maCz(r, 'op' + i)) { d(c['ci' + i] < 60, `${CZ['op' + i][0]}: ${c['ci' + i] < 8 ? 'nie ma powietrza' : 'za mało powietrza'}.`); d(c['op' + i] < 25, `${CZ['op' + i][0]}: łysy bieżnik.`); } return L;
  }
  function hud(r) {
    const e = $('ktr'); if (!e) return; const L = r && !r.pasaz && ma(r) ? kontrolki(r) : [], id = L.join(); if (e.dataset.k === id) return; const nowe = L.filter(k => !(e.dataset.k || '').split(',').includes(k) && k !== 'esp'); e.dataset.k = id; e.hidden = !L.length; e.textContent = ''; for (const k of L) { const s = document.createElement('u'); s.className = k; s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Kontrolka: ' + IK[k][0]); s.innerHTML = `<svg viewBox="0 0 24 24"><path d="${IK[k][1]}"/></svg>`; e.append(s); }
    if (nowe.length && r === you.car && g.T - (r.wsk || -99) > 6) { r.wsk = g.T; Snd.beep(); K.toast('Kontrolka: ' + IK[nowe[0]][0].toLowerCase()); }
  }

  // ---------- naprawy na miejscu i w garażu ----------
  const slab = (r, k, p) => maCz(r, k) && stan(r)[k] < p, przyMasce = r => { const s = Math.sin(r.h), c = Math.cos(r.h), L = r.g.userData.len + .55; return [r.x + s * L, r.z + c * L]; };
  function robota(r, len, tekst, koniec, gdzie) { const p = gdzie || przyMasce(r); if (g.free(p[0], p[1], .35)) { you.x = p[0]; you.z = p[1]; } you.h = Math.atan2(r.x - you.x, r.z - you.z); K.toast(tekst); Warsztat.praca = { t: 0, len: len * Poz.t.czas, how: 'use', x: you.x, z: you.z, e: 0, f(q, dt) { if ((this.e -= dt) < 0) { this.e = .8; Snd.click(); } }, end() { koniec(); ruszZapis(r); Snd.get(); wpT = 0; } }; }
  // [tekst, funkcja] dla tego, co da się zrobić przy tym aucie teraz; garaz: jest podnośnik i narzędzia
  function mozna(r, garaz) {
    const c = stan(r), q = rzeczy(), L = [], R = (k, t, f, len, brak) => { const n = q[k] || 0; L.push([n > 0 ? t : `${t} (brak: ${RZ[k][0].toLowerCase()})`, n > 0 ? () => { if (wez(k)) robota(r, len, t, f); } : () => g.say(`Brakuje części: ${RZ[k][0]}. Kupisz ją w warsztacie albo na stacji.`, 3500), n > 0 ? 1 : 0]); };
    for (const k of ['swL', 'swP', 'tyL', 'tyP']) if (slab(r, k, 26)) { R('zar', 'Wymień żarówkę: ' + CZ[k][0].toLowerCase(), () => { c[k] = Math.max(70, c[k]); }, 2.6); break; }
    if (c.bez <= 0) R('bezp', 'Wymień bezpiecznik', () => { c.bez = 100; }, 1.6); if (!dwa(r) && c.chl < 55 && !c.ts) R('tasma', 'Owiń wąż taśmą (na krótko)', () => { c.ts = .01; }, 3); if (!dwa(r) && c.plc < 70) R('plyn', 'Dolej płynu chłodniczego', () => { c.plc = Math.min(100, c.plc + 60); c.tem = Math.min(c.tem, 98); }, 2.6); if (c.ole < 60) R('olej', 'Dolej oleju', () => { c.ole = Math.min(garaz ? 100 : 80, c.ole + 55); }, 2.6);
    if (c.aku < 45) R('akum', 'Wymień akumulator', () => { c.aku = c.lad = 100; }, 3.4); if (c.lad < 30 && zrodlo(r)) L.push(['Odpal z kabli', () => robota(r, 3.2, 'Podłączasz kable: plus do plusa, minus do blachy', () => { c.lad = Math.max(c.lad, 45); g.say('Kable podłączone. Uruchom silnik i przejedź się, żeby akumulator się naładował.', 4000); }), 1]); else if (c.lad < 30 && !dwa(r)) L.push(['Odpal na pych', () => pych(r), 1]);
    if (garaz) { if (c.fil < 70) R('filtr', 'Wymień filtry', () => { c.fil = 100; }, 3); if (c.hal < 65) R('klocki', 'Wymień klocki hamulcowe', () => { c.hal = 100; c.th = 0; }, 4.6); if (c.roz < 50) R('rozr', 'Wymień rozrusznik', () => { c.roz = 100; }, 4.6); if (c.plh < 60) R('plynh', 'Wymień płyn hamulcowy', () => { c.plh = 100; }, 3); if ([0, 1, 2, 3].some(i => c['ci' + i] > 5 && c['ci' + i] < 90)) L.push(['Dopompuj koła', () => robota(r, 2.4, 'Pompujesz koła', () => { for (let i = 0; i < 4; i++) if (c['ci' + i] > 5) c['ci' + i] = 100; }), 1]); } return L;
  }
  // pomoc drogowa na poboczu: tyle, żeby dojechać do warsztatu
  function prowizorka(r) { if (!ma(r)) return; const c = stan(r); c.lad = Math.max(c.lad, 70); c.aku = Math.max(c.aku, 30); c.roz = Math.max(c.roz, 45); c.bez = 100; if (!dwa(r)) { if (c.chl < 55) c.ts = .01; c.plc = Math.max(c.plc, 80); } c.ole = Math.max(c.ole, 55); c.tem = Math.min(c.tem, 95); }
  function nowe(r) { if (!ma(r)) return; const c = stan(r); for (const k of KL) if (k !== 'sil') c[k] = 100; c.lad = 100; c.th = 0; c.ts = 0; c.zap = 1; c.tem = Math.min(c.tem, 88); }
  const zrodlo = r => (rzeczy().kable > 0) && [...g.rides, ...g.traffic].some(t => t !== r && t.g.visible && t.g.userData.at && Math.hypot(t.x - r.x, t.z - r.z) < 7);
  function pych(r) { robota(r, 4, 'Pchasz auto', () => { stan(r).lad = Math.max(stan(r).lad, 18); g.say('Silnik zaskoczy, jeśli zaraz go uruchomisz. Jedź chwilę bez postoju.', 3500); }, [r.x - Math.sin(r.h) * (r.g.userData.len + .5), r.z - Math.cos(r.h) * (r.g.userData.len + .5)]); }
  const wGarazu = r => City.przyDomu && City.przyDomu(r.x, r.z) || Math.hypot(r.x - Warsztat.MIEJSCE[0], r.z - Warsztat.MIEJSCE[1]) < 16;
  function obok(r) { if (!ma(r) || r.kl && r.kl.zam || r.fire) return []; const [x, z] = przyMasce(r); if (Math.hypot(x - you.x, z - you.z) > 1.7) return []; const L = mozna(r, wGarazu(r)); return L.length ? [[1.4, 'Otwórz maskę', () => K.pie(wGarazu(r) ? 'Przegląd w garażu' : 'Co robisz pod maską?', [...L.filter(q => q[2]), ...L.filter(q => !q[2])].slice(0, 6).map(([t, f], i) => [t, f, i ? '' : 'go'])), 1]] : []; }

  // okno: co słychać i widać, a po diagnostyce dokładne wartości
  function okno(r, dokladnie) {
    const c = stan(r), b = K.win('Stan auta'), q = objawy(r); b.append(K.el('p', 'nick', `${Wiedza.model(r)}, ${Klucze.numer(r)} · przebieg ${Math.round(c.km).toLocaleString('pl-PL')} km · temperatura ${Math.round(c.tem)} °C`)); if (!q.length) b.append(K.el('p', '', 'Auto jedzie normalnie. Nic nie stuka i nie cieknie.')); else { const u = K.el('ul', 'obj'); for (const t of q) u.append(K.el('li', '', t)); b.append(u); }
    if (dokladnie || wGarazu(r)) for (const G in GR) { const L = KL.filter(k => CZ[k][1] === G && maCz(r, k)); if (!L.length) continue; b.append(K.el('h3', '', GR[G])); const S = K.el('div', 'czesci'); for (const k of L) { const p = Math.round(c[k]), w = K.el('div', p < 35 ? 'zle' : p < 70 ? 'sr' : ''); w.style.setProperty('--v', p / 100); w.append(K.el('span', '', CZ[k][0]), K.el('b', '', p + '%')); S.append(w); } b.append(S); } else b.append(K.el('p', '', 'Dokładną diagnozę zrobisz w garażu przy domu albo w warsztacie.'));
    if (c.hist.length) { b.append(K.el('h3', '', 'Historia napraw')); const u = K.el('ul', 'obj'); for (const h of c.hist.slice().reverse()) u.append(K.el('li', '', `Dzień ${h.d}, ${Number(h.km).toLocaleString('pl-PL')} km: ${String(h.co).slice(0, 160)}${h.zl ? ` (${h.zl})` : ''}`)); b.append(u); }
  }

  // ---------- co klatkę ----------
  function tick(dt) { if (City.card && !City.card.przegl) przeglad();
    const r = you.car; if (r && ma(r) && !r.pasaz) { const c = stan(r), v = Math.abs(r.v), f = r.g.userData.flak; if (f && c['ci' + (f - 1)] > 5) c['ci' + (f - 1)] = 0; const z = drga(r); if (z > 0) g.trzes(z); sluch = { hucz: c.loz < 40 && v > 4 ? (40 - c.loz) / 40 * Math.min(1, v / 14) : 0, pisk: c.hal < 40 && r.g.userData.held && v > 2 ? (40 - c.hal) / 40 : 0, stuk: c.prz < 40 && r.gz && v < 9 ? (40 - c.prz) / 40 : 0, v }; if (sluch.stuk && los() < dt * 5 * sluch.stuk) Snd.click(); if (r.g.userData.held && c.th > .8 && los() < dt * 6) { const i = los() < .5 ? 1 : -1, s = Math.sin(r.h), k = Math.cos(r.h); g.puff2(r.x + k * i + s * 1.4, .4, r.z - s * i + k * 1.4, { vy: .8, s: .25, grow: .8, life: .8, c: '#cfcfd4', a: .5 }); } } else sluch = {};
    for (const o of g.rides) if (o !== r && o.cze && ma(o)) { const c = o.cze; c.tem += (Pogoda.s.temp - c.tem) * dt * .008; c.th = Math.max(0, c.th - dt * .03); if (c.tem > 108 && los() < dt * 2 && Math.hypot(o.x - you.x, o.z - you.z) < 60) para(o); }
    if ((hudT -= dt) < 0) { hudT = .25; hud(r); }
  }
  return { CZ, KL, GR, RZ, ma, maCz, stan, zapisz, odczyt, uderz, dol, wSilnik, jazda, wp, wplyw, sciaga, drga, swiatla, rozruch, kontrolki, objawy, obok, okno, mozna, rzeczy, kapec, prowizorka, nowe, tick, wGarazu, get sluch() { return sluch; }, init(G) { g = G; $ = G.$; you = G.you; K = Life.kit; const e = $('stanA'); if (e) e.onclick = () => { if (you.car && ma(you.car)) { okno(you.car); } }; Swiat.poSkoku(min => { for (const r of g.rides) if (r.cze && r !== you.car) r.cze.tem += (Pogoda.s.temp - r.cze.tem) * Math.min(1, min / 40); }); } };
})();
