// Rozum policji. Radiowozy pamiętają, gdzie ostatnio widziały uciekiniera, dzielą się rolami
// (jeden jedzie za nim, drugi z boku, trzeci zajeżdża drogę), a gdy go zgubią, przeszukują okolicę.
// Policjanci wysiadają z wozu, biegną pieszo i wracają za kierownicę.
const Policja = (() => {
  const PI = Math.PI, TH = window.THREE, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.random() * l.length | 0];
  let g = null, you = null, S = null; const D = (x, z) => Math.hypot(x - you.x, z - you.z);
  const SKORA = ['#eebb95', '#f6cfb0', '#c98d5b', '#8f5f42'], WLOSY = ['#5a3b28', '#2f2320', '#d9a13a', '#8a4b2a'], COP = { top: '#1e3566', leg: '#1d2c4d', shoe: '#26242b', style: 'czapka', cap: '#1e3566', badge: 1, vest: 1 };
  const ILE = [0, 1, 2, 3, 4, 5], TOP = [0, 15, 20, 25];
  const sklad = s => pick(s < 2 ? ['policja', 'policja', 'policjamoto'] : s < 4 ? ['policja', 'policjasuv', 'policjamoto'] : ['policja', 'policjasuv', 'policjasuv']);

  // ---------- wzrok: odległość i to, czy nic nie zasłania ----------
  function linia(x0, z0, x1, z1) { const q = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(q / 2.6); for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (g.lists(x, z).solid.some(s => s.h > 3.2 && Math.abs(x - s.x) < s.a - .2 && Math.abs(z - s.z) < s.b - .2)) return false; } return true; }
  function widzi(w, p, r) { const q = D(p.x, p.z); if (q > r) return false; if (q < 7) return true; return linia(p.x, p.z, you.x, you.z); }

  // ---------- wóz i policjant ----------
  // ten sam wóz z kierowcą w środku albo pusty
  function zamien(m, kto) { const u = m.userData, k = u.rodzaj || u.car, n = Auta.radiowoz(kto, k), q = m.parent; n.position.copy(m.position); n.rotation.copy(m.rotation); n.userData.ro = u.ro; const st = Silnik.zniszczenia.stan(m); if (st && (st.h && st.h.length || st.flak)) Silnik.zniszczenia.odtworz(n, st); if (q) { q.remove(m); q.add(n); } return n; }
  function nowy(x, z) { return g.person({ ...COP, skin: pick(SKORA), hair: pick(WLOSY) }, x, z, 'Policjant', []); }
  // policjant otwiera drzwi i wysiada; p ma pola g, x, z, h
  function wysadz(p, gotowe) { if (p.b) wolny(p); p.g = zamien(p.g, 0); p.g.updateMatrixWorld(true); const n = nowy(p.x, p.z); n.cop = 1; n.wsi = Wsiad.wysiada(p.g, n.g, { gotowe: () => { n.wsi = null; n.x = n.g.position.x; n.z = n.g.position.z; n.h = n.g.rotation.y; gotowe && gotowe(n); } }); if (!n.wsi) { const q = g.push(p.x + Math.cos(p.h) * 1.9, p.z - Math.sin(p.h) * 1.9, .5); n.x = q[0]; n.z = q[1]; gotowe && gotowe(n); } return n; }
  function wsadz(p, n, gotowe) { const ok = () => { n.wsi = null; n.g.parent && n.g.parent.remove(n.g); p.g = zamien(p.g, 1); gotowe && gotowe(); }; n.wsi = Wsiad.wsiada(p.g, n.g, { gotowe: ok, bieg: 5 }); if (!n.wsi) ok(); }
  const zdejmij = n => { if (!n) return; if (n.tum) return Kraksy.zapomnij(n); if (n.wsi) Wsiad.przerwij(n.wsi); n.g.parent && n.g.parent.remove(n.g); };

  // ---------- jazda: wybór najlepszego kierunku ----------
  const KAT = [0, .3, -.3, .62, -.62, 1, -1, 1.5, -1.5, 2.3, -2.3];
  // auto gracza nie jest w spisie przeszkód, bo policja ma prawo zajechać mu drogę; inni je omijają
  const naGracza = (x, z, r) => !!you.car && Silnik.bryly.wsrod(Silnik.bryly.z(you.car), [x, z], r);
  function kurs(p, tx, tz, W) {
    const q = Math.hypot(tx - p.x, tz - p.z), cel = Math.atan2(tx - p.x, tz - p.z), dal = clamp(4 + p.v * .6, 5, 15); let best = 1e9, out = cel;
    for (const k of KAT) { const h = p.h + k, s = Math.sin(h), c = Math.cos(h); let e = Math.abs(angD(cel, h)) * 1.15 + Math.abs(k) * .3; for (const f of [.45, 1]) { const x = p.x + s * dal * f, z = p.z + c * dal * f; if (!g.free(x, z, 1.3, p) || !W && naGracza(x, z, 1.5)) e += f < 1 ? 7 : 3.2; if (!W && !you.car && D(x, z) < 3.6) e += 6; if (World.wet(x, z)) e += 5; if (q > 17) { const r = Road.at(x, z).d; if (r > 5.4) e += Math.min(1.7, (r - 5.4) * .4); } if (W) for (const o of W.cops) if (o !== p && Math.hypot(o.x - x, o.z - z) < 3.6) e += 1.4; } if (e < best) { best = e; out = h; } }
    if (q < 9 && best < 6) out = cel; return out;
  }
  function jedz(p, tx, tz, vm, dt, W, syrena = true) {
    if ((p.kt = (p.kt || 0) - dt) < 0) { p.kt = .11; p.ku = kurs(p, tx, tz, W); } const dh = angD(p.ku ?? p.h, p.h), v1 = p.v, u = p.g.userData, zw = u.two ? 3.9 : 3.1; let sp = vm * (Math.abs(dh) > .9 ? .42 : Math.abs(dh) > .45 ? .7 : 1);
    if (p.wst > 0) { p.wst -= dt; sp = -5; } const x0 = p.x, z0 = p.z, zdala = D(p.x, p.z) > 110; if (zdala && p.b) wolny(p); if (!zdala) { fizyka(p, sp, dh, dt); let q = 0; if (W) for (const o of [...W.cops, ...W.blocks]) if (o !== p && !o.kolce) { const e = Math.hypot(p.x - o.x, p.z - o.z), m = u.two || o.g.userData.two ? 2.9 : 4.3; if (e < m && e > .01) { const s = Math.min(m - e, dt * 5) / e; p.x += (p.x - o.x) * s; p.z += (p.z - o.z) * s; q = 1; } } if (q) p.b.wczytaj(), p.b.zapisz(); if (!you.car && D(p.x, p.z) < 3.2 && p.v > 0) { p.v = p.sl = 0; p.b.wczytaj(); p.b.zapisz(); } p.b.pokaz(); zator(p, Math.hypot(p.x - x0, p.z - z0), dt); moveCar(u, dt, p.v, clamp(dh * 2, -1, 1), (p.v - v1) / Math.max(dt, .001) / 9, syrena, g.T); return; } p.v += clamp(sp - p.v, -24 * dt, (u.two ? 13 : 10.5) * dt); p.h += clamp(dh, -zw * dt, zw * dt) * clamp(p.v / 3, -1, 1); const nx = p.x + Math.sin(p.h) * p.v * dt, nz = p.z + Math.cos(p.h) * p.v * dt; let q = g.push(nx, nz, u.two ? .8 : 1.25, p);
    if (W) for (const o of [...W.cops, ...W.blocks]) if (o !== p) { const e = Math.hypot(q[0] - o.x, q[1] - o.z), m = u.two || o.g.userData.two ? 2.9 : 4.3; if (e < m && e > .01) { const s = Math.min(m - e, dt * 5); q = [q[0] + (q[0] - o.x) / e * s, q[1] + (q[1] - o.z) / e * s]; } }
    if (!you.car && D(q[0], q[1]) < 2.6) { q = [p.x, p.z]; p.v = 0; } // nigdy nie potrąca pieszego
    const real = Math.hypot(q[0] - p.x, q[1] - p.z); if (Math.abs(p.v) > 2) zator(p, real < Math.abs(p.v) * dt * .35 ? 0 : 9, dt);
    [p.x, p.z] = q; p.y = p.y === undefined ? World.y(p.x, p.z) : p.y + (World.y(p.x, p.z) - p.y) * Math.min(1, dt * 12); p.g.position.set(p.x, p.y, p.z); p.g.rotation.order = 'YXZ'; p.g.rotation.y = p.h; moveCar(u, dt, p.v, clamp(dh * 2, -1, 1), (p.v - v1) / Math.max(dt, .001) / 9, syrena, g.T);
  }
  // radiowóz ma tę samą fizykę co auto gracza: opony, sprężyny, skrzynię biegów i poślizg
  function fizyka(p, sp, dh, dt, stop) {
    const P = Silnik.pojazdy; if (p.gy === undefined) { p.gy = World.y(p.x, p.z); p.sl = 0; } const nowe = !p.b, b = P.zrob(p); if (nowe) b.postaw(); const v = p.v, two = p.g.userData.two;
    b.jedz(stop ? { gaz: 0, ham: v > .5 ? 1 : 0, luz: v > .5 ? 0 : 1, skret: 0, reczny: 0, cap: 5, chwyt: 1.05 } : { gaz: sp > 0 && v < sp ? 1 : 0, ham: sp < 0 ? 1 : v > sp + 1.2 ? clamp((v - sp) / 5, .3, 1) : 0, skret: clamp(dh * (two ? 2 : 2.5), -1, 1) * (v < -.2 ? -1 : 1), reczny: !two && Math.abs(dh) > 1.05 && v > 9 && b.styk > 3 ? 1 : 0, cap: Math.max(6, sp * 1.12 + 2), chwyt: 1.12, moc: 1.35 }, dt); p.y = p.gy; p.slizg = Math.abs(p.sl) > 1.8 && b.styk > 2 ? 1 : 0;
  }
  const wolny = p => { if (p.b) { const h = p.h; g.bezsil(p); p.g.rotation.set(0, h, 0, 'YXZ'); } p.y = undefined; };
  function zator(p, ruch, dt) { p.stuck = ruch < .045 * (dt / .033) && !(p.wst > 0) ? (p.stuck || 0) + dt : Math.max(0, (p.stuck || 0) - dt * 2); if (p.stuck > .9) { p.wst = .9; p.stuck = 0; p.zle = (p.zle || 0) + 1; } }
  const stoj = (p, dt, syrena = true) => { if (p.lezy) { p.v = 0; moveCar(p.g.userData, dt, 0, 0, 0, syrena, g.T); return; } if (p.b) { if (Math.abs(p.v) > .2 || Math.abs(p.sl) > .3) { const v1 = p.v; fizyka(p, 0, 0, dt, 1); p.b.pokaz(); moveCar(p.g.userData, dt, p.v, 0, (p.v - v1) / Math.max(dt, .001) / 9, syrena, g.T); return; } wolny(p); } p.v *= Math.exp(-dt * 6); p.y = World.y(p.x, p.z); p.g.position.set(p.x, p.y, p.z); p.g.rotation.y = p.h; moveCar(p.g.userData, dt, p.v, 0, 0, syrena, g.T); };

  // ---------- pościg ----------
  let drogaT = -1, radioT = -99; const radio = (t, odst = 13) => { if (g.T - radioT < odst) return; radioT = g.T; Glosy.odNapisu('Radio policyjne', t); };
  const NAZWY = { '#e5483a': 'czerwone', '#c8452e': 'czerwone', '#8f1f24': 'bordowe', '#7fb74e': 'zielone', '#2f5a44': 'zielone', '#ffc93c': 'żółte', '#f2b632': 'żółte', '#3f8fd2': 'niebieskie', '#1f3f6e': 'granatowe', '#3f6fd2': 'granatowe', '#22252b': 'czarne', '#2b2f36': 'czarne', '#b9bec6': 'srebrne', '#fffaf0': 'białe', '#e9ebee': 'białe', '#4b5560': 'szare' };
  const opis = () => { const r = you.car; if (!r) return 'uciekinier pieszo'; const c = NAZWY[(r.g.userData.col || '').toLowerCase()]; return (c ? c + ' ' : '') + (r.g.userData.two ? (r.kind === 'rower' ? 'rower' : 'jednoślad') : 'auto'); };
  const naDroge = (x, z) => { const q = Road.at(x, z); if (q.d > 40) return [x, z]; return q.v ? [x - q.off + clamp(q.off, -2.5, 2.5), z] : [x, z - q.off + clamp(q.off, -2.5, 2.5)]; };
  function dodaj(w, miejsce) {
    const T0 = w.trail; let p = null, i = -1; const z = w.wie; if (w.cops.length % 2 === 0 && T0.length > 18 && w.widac) { i = T0.length - 16; p = T0[i]; if (D(p[0], p[1]) < 26) { p = null; i = -1; } }
    if (!p && you.car && Math.abs(you.car.v) > 9) for (let k = 0; k < 14 && !p; k++) { const q = rnd(62, 92), a = you.car.h + rnd(-.5, .5), [x, zz] = naDroge(you.x + Math.sin(a) * q, you.z + Math.cos(a) * q); if (Road.at(x, zz).d < 3.4 && !World.wet(x, zz) && g.free(x, zz, 2)) p = [x, zz]; } // z przodu, z sąsiedniej ulicy
    if (!p) p = miejsce(46, 72); if (!p) return; const m = Auta.radiowoz(1, sklad(w.stars)); S.add(m); w.cops.push({ pol: 1, g: m, x: p[0], z: p[1], h: Math.atan2(z.x - p[0], z.z - p[1]), v: 8, i, stuck: 0, id: w.nr = (w.nr || 0) + 1 });
  }
  function blokada(w) {
    const h = you.car ? you.car.h : you.h; for (let q = 58; q < 92; q += 3) { const x = you.x + Math.sin(h) * q, z = you.z + Math.cos(h) * q, a = Road.at(x, z); if (a.d > 5 || Road.node(x, z, 16) || World.wet(x, z)) continue; const cx = a.v ? x - a.off : x, cz = a.v ? z : z - a.off, luka = w.stars < 4 ? 1 : 0;
      for (const s of [-1, 1]) { const m = Auta.radiowoz(0, s > 0 ? 'policja' : 'policjasuv'), o = s * (luka ? 3.6 : 2.7) + (luka ? .4 : 0), b = { g: m, x: cx + (a.v ? o : 0), z: cz + (a.v ? 0 : o), h: (a.v ? PI / 2 : 0) + s * .28, block: 1, v: 0 }; m.position.set(b.x, World.y(b.x, b.z), b.z); m.rotation.y = b.h; S.add(m); w.blocks.push(b); const n = nowy(b.x - Math.sin(h) * 2.4, b.z - Math.cos(h) * 2.4); S.add(n.g); b.stoi = n; }
      // kolczatka przed blokadą przebija opony, gdy ktoś nie chce się zatrzymać
      if (w.stars > 3) { const f = still(memo('kolczatka', () => { const k = new Kit(); k.box('#2b2a30', 9.4, .05, .5, 0, .03, 0); for (let i = 0; i < 30; i++) k.cyl(i % 2 ? '#d8dce2' : '#ffd23f', .05, .2, -4.55 + i * .314, .13, i % 2 ? .12 : -.12, { t: 0, n: 4, f: 1 }); return k; }), Mat.inkFine), kx = x - Math.sin(h) * 15, kz = z - Math.cos(h) * 15; f.position.set(a.v ? cx : kx, World.y(kx, kz) + .02, a.v ? kz : cz); f.rotation.y = a.v ? 0 : PI / 2; S.add(f); w.blocks.push({ g: f, x: f.position.x, z: f.position.z, h: f.rotation.y, kolce: 1, v: a.v }); }
      Life.kit.toast('Blokada!'); return 1; }
  }
  // rozdanie ról: najbliższy jedzie za autem, następni z boku i z przodu
  function role(w) { const l = [...w.cops].filter(p => !p.no).sort((a, b) => D(a.x, a.z) - D(b.x, b.z)); l.forEach((p, i) => { p.rola = ['ogon', 'przod', 'bokP', 'bokL', 'przod'][i % 5]; }); }
  function cel(w, p, dt) { // [x, z, prędkość]
    const r = you.car, vv = r ? r.v : 0, v0 = Math.abs(vv), dd = D(p.x, p.z), top = TOP[w.L] * (w.stars > 3 ? 1.1 : 1), N = w.trail.length;
    if (!w.widac) { // zgubiony: najpierw ostatnie znane miejsce, potem ulice dookoła
      const z = w.wie; if (!p.sz && Math.hypot(p.x - z.x, p.z - z.z) < 9) p.sz = 1; if (!p.sz && w.nie < 12) return [z.x, z.z, top]; if (!p.szu || Math.hypot(p.x - p.szu[0], p.z - p.szu[1]) < 7 || (p.szT -= dt) < 0) { const R = clamp(18 + w.nie * 3, 20, 95), wx = z.x + Math.sin(z.h) * Math.min(70, z.v * w.nie * .5), wz = z.z + Math.cos(z.h) * Math.min(70, z.v * w.nie * .5); p.szT = 9; let b = null; for (let i = 0; i < 12; i++) { const a = p.id * 2.4 + rnd(-1, 1) + i, [x, zz] = naDroge(wx + Math.sin(a) * R * rnd(.4, 1), wz + Math.cos(a) * R * rnd(.4, 1)); if (Road.at(x, zz).d < 4 && !World.wet(x, zz)) { b = [x, zz]; break; } } p.szu = b || [z.x, z.z]; } return [...p.szu, 9.5];
    } p.sz = 0; p.szu = null;
    const blisko = dd < 32 && p.los; if (r && blisko && p.rola !== 'ogon' && v0 > 3) { const s = Math.sin(r.h), c = Math.cos(r.h), prz = (p.x - you.x) * s + (p.z - you.z) * c; if (p.rola === 'przod') { if (prz > 5) return [you.x + s * (16 + v0), you.z + c * (16 + v0), Math.max(4, v0 * (prz > 16 ? .55 : .8))]; const bk = p.id % 2 ? 3.4 : -3.4; return [you.x + s * (12 + v0 * .4) + c * bk, you.z + c * (12 + v0 * .4) - s * bk, Math.min(top * 1.35, v0 + 8)]; } const e = p.rola === 'bokP' ? -3 : 3; return [you.x + s * (3 + v0 * .3) + c * e, you.z + c * (3 + v0 * .3) - s * e, clamp(v0 + (1 - prz) * 1.2, 0, top * 1.3)]; }
    if (blisko && (!r || v0 <= 3)) { // staje dookoła i nie pcha się na siebie
      const st = r ? 5.4 : 7; if (dd < st + 1.4) return null; const a = (r ? r.h : you.h) + PI + ({ ogon: 0, przod: PI, bokP: PI / 2, bokL: -PI / 2 }[p.rola] || 0), x = you.x + Math.sin(a) * st, z = you.z + Math.cos(a) * st; return g.free(x, z, 1.4, p) ? [x, z, clamp((dd - st) * 1.1, 3, top)] : [you.x, you.z, clamp((dd - st) * 1.1, 3, top)]; }
    // jazda śladem uciekiniera
    if (p.i < 0) { let b = 7; w.trail.forEach((q, i) => { const e = Math.hypot(q[0] - p.x, q[1] - p.z); if (e < b) { b = e; p.i = i; } }); } else for (let k = Math.min(N - 1, p.i + 9); k >= p.i; k--) if (Math.hypot(w.trail[k][0] - p.x, w.trail[k][1] - p.z) < 5) { p.i = Math.min(N - 1, k + 1); break; }
    const v = Math.min(top * (dd > 60 ? 1.4 : dd > 26 ? 1.2 : 1), dd < 15 ? v0 + 4 : 99); if (blisko && dd < 20) return [you.x, you.z, dd < 6.5 ? Math.min(v, v0 * .92) : v]; if (p.i >= 0) return [...w.trail[p.i], v]; return [...naDroge(you.x + (r ? Math.sin(r.h) * v0 * 2 : 0), you.z + (r ? Math.cos(r.h) * v0 * 2 : 0)), v];
  }
  const MEGA = ['Zatrzymaj pojazd! Tu policja!', 'Zjedź na bok i zgaś silnik!', 'Kierowco, stop! Nie narażaj ludzi!', 'Zwolnij i stań przy krawężniku!'], PIESZO = TRYB18 ? ['Stój, policja!', 'Rzuć broń!', 'Ręce do góry!', 'Na ziemię, ale już!'] : ['Stój, policja!', 'Zatrzymaj się!', 'Nie uciekaj, porozmawiajmy!', 'Hej, stój!'];
  // zwraca 'mam', gdy uciekinier jest złapany, i 'zgubiony', gdy gwiazdka gaśnie
  function goni(w, dt, H) {
    if (TRYB18 && typeof Walka !== 'undefined' && Walka.koniec) return null;
    const L = w.L = H.L, r = you.car, fly = r && r.alt > 4, v0 = r ? Math.abs(r.v) : Math.hypot(you.x - (w.px ?? you.x), you.z - (w.pz ?? you.z)) / Math.max(dt, .001); w.px = you.x; w.pz = you.z; w.t += dt; w.wie ||= { x: you.x, z: you.z, h: r ? r.h : you.h, v: 0 };
    // co kto widzi: na piechotę trudniej wypatrzeć, a w innym aucie jeszcze trudniej
    if (w.auto === undefined) w.auto = r ? r.g : null; const inne = r ? w.auto && w.auto !== r.g : !!w.auto && w.nie > 4, zas = fly ? 60 : w.widac ? (r ? 54 : 40) : inne ? 13 : r ? 40 : 24;
    if ((w.okT = (w.okT || 0) - dt) < 0) { w.okT = .2; let k = false; for (const p of [...w.cops, ...w.blocks.filter(b => !b.kolce)]) { p.los = widzi(w, p, zas); if (p.los) k = true; if (p.no && !p.no.wsi && widzi(w, p.no, zas * .7)) k = true; } if (w.air && Math.hypot(w.air.x - you.x, w.air.z - you.z) < 15 && w.t % 60 < 42) k = true; if (!w.met && w.t < 20) k = true; const was = w.widac; w.widac = k; if (k && !was && w.met) { radio(pick(['Widzę go! Kontynuuję pościg.', 'Mam kontakt wzrokowy!']), 6); role(w); } if (!k && was && w.t > 3) radio(`Zgubiliśmy go. Szukamy: ${opis()}.`, 5); if (k) { w.met = w.met || w.cops.some(p => p.los) ? 1 : 0; w.auto = r ? r.g : null; } }
    if (w.widac) { w.nie = 0; Object.assign(w.wie, { x: you.x, z: you.z, h: r ? r.h : you.h, v: v0 }); const l = w.trail[w.trail.length - 1]; if (D(l[0], l[1]) > 2.6) { w.trail.push([you.x, you.z]); if (w.trail.length > 400) { w.trail.splice(0, 100); for (const p of w.cops) p.i = Math.max(-1, p.i - 100); } } } else w.nie = (w.nie || 0) + dt;
    if (w.cops.length < Math.min(ILE[w.stars], 2 + L) && w.t > (3 - L) * 2 + 2 && Math.random() < dt * 1.3) { dodaj(w, H.miejsce); role(w); } if ((w.rT = (w.rT || 0) - dt) < 0) { w.rT = 2.5; role(w); }
    if (w.stars > 2 && r && !fly && w.widac && (w.blk -= dt) < 0) w.blk = blokada(w) ? 21 - L * 3 : 1;
    for (const b of [...w.blocks]) { if (b.kolce) { if (r && !fly && D(b.x, b.z) < 6 && Math.abs(b.v ? you.z - b.z : you.x - b.x) < .9 && Math.abs(r.v) > 3 && !r.g.userData.two && !b.uz) { b.uz = 1; const o = 1 + (Math.random() * 4 | 0); if (!r.g.userData.flak && Silnik.zniszczenia.guma(r.g, o)) Silnik.emit('guma', { r, i: o }); } } else if (b.stoi) { const n = b.stoi, k = D(n.x, n.z) < 26; if (!(window.Akcja && Akcja.glina(n, w, b, dt))) { n.h = Math.atan2(you.x - n.x, you.z - n.z); g.pose(n, 0, World.y(n.x, n.z), dt, k ? 'stop' : null); } moveCar(b.g.userData, dt, 0, 0, 0, true, g.T); } const q = D(b.x, b.z); b.bl = Math.min(b.bl ?? 1e9, q); if (q > 100 || b.bl < 24 && q > b.bl + 26) { S.remove(b.g); w.blocks.splice(w.blocks.indexOf(b), 1); if (b.stoi) { zdejmij(b.stoi); if (w.cops.length < ILE[w.stars] + 1 && w.widac) { const m = zamien(b.g, 1); S.add(m); w.cops.push({ pol: 1, g: m, x: b.x, z: b.z, h: b.h, v: 0, i: -1, stuck: 0, id: w.nr = (w.nr || 0) + 1 }); } } } }
    // radiowozy i policjanci
    let near = 1e9, przy = false; const ostro = window.Akcja && Akcja.ostro(w); for (const p of [...w.cops]) {
      if (p.b && Silnik.pojazdy.wolne.has(p.b) && !p.no && !p.lezy && !p.wrak && (p.luz = (p.luz || 0) + dt) > .35 && !(p.ogl > g.T) && p.b.styk > 2) { Silnik.pojazdy.zabierz(p); p.luz = 0; } if (p.b && Silnik.pojazdy.wolne.has(p.b)) { near = Math.min(near, D(p.x, p.z)); moveCar(p.g.userData, dt, p.v, 0, 0, true, g.T); continue; } // odbity po zderzeniu, zaraz wróci na trasę
      const dd = D(p.x, p.z); near = Math.min(near, dd); if (p.wrak && !p.no && Math.abs(p.v) < 1.5) { p.no = Object.assign(wysadz(p), { st: 'biegnie', sil: 14 }); radio('Radiowóz rozbity! Gonię pieszo, potrzebne wsparcie.', 4); } if (p.no) { const q = pieszy(w, p, dt, v0, fly); if (q) przy = true; if (p.no) { near = Math.min(near, D(p.no.x, p.no.z)); stoj(p, dt); continue; } }
      if (dd > 150 && w.nie > 6 || dd > 240) { S.remove(p.g); w.cops.splice(w.cops.indexOf(p), 1); continue; }
      if (dd < (p.naj ?? 1e9) - 1.5 || !w.widac || r && v0 > 3) { p.naj = dd; p.nt = 0; } else p.nt = (p.nt || 0) + dt; const pod = p.nt > 3 && dd < (r ? 26 : 40); // dalej się nie da podjechać, więc idzie pieszo
      let c = pod || ostro && dd < 24 && v0 < 3 ? null : cel(w, p, dt);
      // coś zasłania drogę (dom, namiot, płot): radiowóz planuje objazd zamiast pchać się na wprost
      if (c && dd > 6 && dd < 44 && v0 < 5 && (p.nt > 1 || p.zle > 0 || p.dr)) { if ((p.drT = (p.drT ?? 0) - dt) < 0 && drogaT !== g.T) { drogaT = g.T; p.drT = 2.4; p.dr = Silnik.droga.szukaj(p.x, p.z, you.x, you.z, (x, z) => g.free(x, z, 1.45, p) && !World.wet(x, z), 23, 650); } if (p.dr) { while (p.dr.length > 1 && Math.hypot(p.dr[0][0] - p.x, p.dr[0][1] - p.z) < 3.2) p.dr.shift(); c = [p.dr[0][0], p.dr[0][1], 9]; } } else p.dr = null;
      if (c) jedz(p, c[0], c[1], c[2], dt, w, true); else stoj(p, dt);
      if ((p.zle > 2 || p.i < 0 && dd > 55 && w.widac && w.t > 8) && w.trail.length > 20 && dd > 30) { const a = w.trail[w.trail.length - 18]; const na = (x, z) => linia(x, z, you.x, you.z) && g.widac(x, z); if (D(a[0], a[1]) > 28 && !linia(a[0], a[1], you.x, you.z) && (!na(p.x, p.z) || p.zle > 7)) { p.x = a[0]; p.z = a[1]; p.i = w.trail.length - 17; p.zle = 0; } else if (p.zle > 9) p.zle = 0; }
      if (!c && Math.abs(p.v) < 1.2 && w.widac && !fly && (r ? v0 < 1.5 : pod || dd < (ostro ? 27 : 16)) && w.cops.filter(o => o.no).length < (ostro ? 5 : w.stars > 2 ? 3 : 2)) p.no = Object.assign(wysadz(p), { st: 'biegnie', sil: 9 });
    }
    // rozmowa przez megafon
    if (w.widac && near < 24 && (w.mT = (w.mT ?? 2) - dt) < 0) { w.mT = rnd(8, 13); Snd.yelp && r && Snd.yelp(); const s = pick(r ? MEGA : PIESZO), nm = r ? 'Megafon' : 'Policjant'; if (!w.nap) { w.nap = 1; g.say(`${nm}: „${s}”`, 3200); } else Glosy.odNapisu(nm, s); }
    // otoczone auto albo dogoniony pieszy
    const stoi = v0 < (r ? 2.6 : 2.2), wokol = w.cops.filter(p => D(p.x, p.z) < 9).length; w.near = near; w.hold = przy || near < (ostro ? r ? 4.5 : 0 : 7.5) && !fly && stoi && w.t > 5 ? w.hold + dt * (przy ? 2.2 : wokol > 1 ? 1.3 : 1) : Math.max(0, w.hold - dt * 2); if (w.hold > (r ? 2.4 : 2)) return 'mam';
    w.grip = clamp((w.grip || 0) + (r && wokol > 2 && v0 < 6 ? dt : -dt * .5), 0, 9); if (w.grip > 3) return 'mam';
    if (w.widac || !w.met && w.t < 22) w.away = 0; else w.away = (w.away || 0) + dt; if (!!w.away !== !!w.gone) { w.gone = w.away ? 1 : 0; H.ui(); } if (w.away > 7 + w.stars * 1.6 && (w.cops.length || w.t > 14)) { w.away = 0; return 'zgubiony'; }
  }
  // policjant na piechotę: biegnie, staje przy uciekinierze albo wraca do wozu; true, gdy trzyma uciekiniera
  function pieszy(w, p, dt, v0, fly) {
    const n = p.no; if (n.wsi || n.tum) return false; if (window.Akcja && Akcja.glina(n, w, p, dt)) return false; const r = you.car, dy = D(n.x, n.z); let tx, tz, v = 0, how = null; const ucieka = r && v0 > 4 && dy > 5 || dy > 62 || fly || !w.widac && w.nie > 5; if (ucieka && n.st === 'biegnie') { n.st = 'wraca'; if (r) radio(pick(['Odjeżdża! Wracam do wozu.', 'Rusza dalej, gonimy!']), 9); } if (n.st === 'wraca' && !ucieka && w.widac && dy < 14 && (!r || v0 < 1.5)) n.st = 'biegnie';
    if (p.wrak && n.st === 'wraca') { n.st = 'biegnie'; if (dy > 55) { zdejmij(n); p.no = null; const i = w.cops.indexOf(p); if (i >= 0) { w.cops.splice(i, 1); w.blocks.push({ g: p.g, x: p.x, z: p.z, h: p.h, block: 1, v: 0, wrak: 1, hp: 0 }); } return false; } } if (n.st === 'wraca') { tx = p.x + Math.cos(p.h) * 1.7; tz = p.z - Math.sin(p.h) * 1.7; if (Math.hypot(tx - n.x, tz - n.z) < (p.lezy ? 1 : 2.6)) { if (p.lezy) { n.h = Math.atan2(p.x - n.x, p.z - n.z); g.pose(n, 0, World.y(n.x, n.z), dt, 'use'); Kraksy.podnies(p, dt); return false; } wsadz(p, n, () => { p.no = null; }); return false; } v = 6.6; }
    else { const s = r ? Math.sin(r.h) : 0, c = r ? Math.cos(r.h) : 0; tx = r ? r.x + c * 1.75 - s * .1 : you.x; tz = r ? r.z - s * 1.75 - c * .1 : you.z; n.sil -= dt * (v0 > 4 && !r ? 1 : -.3); v = n.sil > 0 ? 7.2 + w.L * .35 : 5.2; }
    const dx = tx - n.x, dz = tz - n.z, q = Math.hypot(dx, dz), doj = r ? .7 : 1.25; if (q > doj) { let h = Math.atan2(dx, dz); if ((n.drT = (n.drT || 0) - dt) < 0) { n.drT = 1.2; const ru = Math.hypot(n.x - (n.ox ?? 1e9), n.z - (n.oz ?? 1e9)); n.ox = n.x; n.oz = n.z; n.zator = ru < 1.6 ? (n.zator || 0) + 1 : 0; n.dr = q > 3 && inCore(n.x, n.z) && inCore(tx, tz) && (n.zator || !linia(n.x, n.z, tx, tz)) ? Street.route(n.x, n.z, tx, tz) : null; } while (n.dr && n.dr[0] && Math.hypot(n.dr[0][0] - n.x, n.dr[0][1] - n.z) < 2.2) n.dr.shift(); if (n.dr && n.dr[0]) h = Math.atan2(n.dr[0][0] - n.x, n.dr[0][1] - n.z); if (n.zator > 2) { // przeskakuje przez przeszkodę
        const x = n.x + Math.sin(h) * v * dt, z = n.z + Math.cos(h) * v * dt; n.x = x; n.z = z; n.h = h; n.sk = (n.sk || 0) + dt; if (n.sk > .7) n.zator = n.sk = 0; g.pose(n, v, World.y(n.x, n.z) + Math.sin(Math.min(1, n.sk / .7) * PI) * 1.1, dt, 'jump'); return false; }
      if (!g.free(n.x + Math.sin(h) * 1.6, n.z + Math.cos(h) * 1.6, .4)) { n.bk = n.bk || (Math.random() < .5 ? 1 : -1); h += n.bk * .9; } else n.bk = 0; const e = g.push(n.x + Math.sin(h) * Math.min(q, v * dt), n.z + Math.cos(h) * Math.min(q, v * dt), .42); n.x = e[0]; n.z = e[1]; n.h = h; } else { n.h = Math.atan2(you.x - n.x, you.z - n.z); v = 0; how = r ? 'use' : 'stop'; }
    g.pose(n, v, World.y(n.x, n.z), dt, how); return n.st === 'biegnie' && q < doj + .5 && v0 < (r ? 2 : 6.5);
  }
  // ---------- koniec akcji: radiowozy gaszą sygnały i spokojnie odjeżdżają swoim pasem ----------
  const wracaja = [];
  function odjazd(L) { for (const p of L) { if (p.kolce || p.wrak || p.lezy) { wracaja.push({ p, wrak: 1, t: 0 }); continue; } if (p.stoi || p.no) p.g = zamien(p.g, 1); p.stoi = p.no = null; if (p.b && !Silnik.pojazdy.wolne.has(p.b)) wolny(p); p.wst = 0; p.zle = 0; wracaja.push({ p, t: -rnd(.4, 2.6), dir: 0 }); } }
  function wracajcie(dt) {
    for (let i = wracaja.length - 1; i >= 0; i--) { const w = wracaja[i], p = w.p, d = D(p.x, p.z); w.t += dt; if (d > 105 || w.t > 75 && d > 45 || w.wrak && d > 60) { S.remove(p.g); if (p.b) wolny(p); wracaja.splice(i, 1); continue; } if (w.wrak || w.t < 0) { if (!p.kolce) stoj(p, dt, false); continue; } if (p.b && Silnik.pojazdy.wolne.has(p.b)) { moveCar(p.g.userData, dt, p.v, 0, 0, false, g.T); if ((p.luz = (p.luz || 0) + dt) > 1 && p.b.styk > 2) { Silnik.pojazdy.zabierz(p); p.luz = 0; } continue; }
      // prawy pas najbliższej drogi, w stronę od gracza
      if ((w.rT = (w.rT || 0) - dt) < 0) { w.rT = .3; const q = Road.at(p.x, p.z); if (!w.dir || Road.node(p.x, p.z, 11) && !w.zm) { const s = Math.sin(p.h), c = Math.cos(p.h); w.v = q.v; w.dir = q.v ? (Math.abs(c) > .3 ? Math.sign(c) : Math.sign(p.z - you.z) || 1) : Math.abs(s) > .3 ? Math.sign(s) : Math.sign(p.x - you.x) || 1; } const k = 13, pas = 2.6; w.c = q.v ? [p.x - q.off - w.dir * pas, p.z + w.dir * k] : [p.x + w.dir * k, p.z - q.off + w.dir * pas]; if (q.v !== w.v) { w.v = q.v; w.dir = 0; w.rT = 0; } }
      if (w.c) jedz(p, w.c[0], w.c[1], 9.5, dt, null, false); }
  }
  function koniec(w) { for (const p of w.cops) { zdejmij(p.no); p.no = null; } for (const b of w.blocks) if (b.stoi) zdejmij(b.stoi); }
  return { odjazd, wracajcie, wracaja, jedz, stoj, kurs, naGracza, init(G) { g = G; you = G.you; S = G.S; }, goni, koniec, wysadz, wsadz, zdejmij, zamien, nowy, linia, radio };
})();
