// Darmowe modele z internetu (CC0): Poly Haven, KayKit (Kay Lousberg) i Kenney. Spis i licencje: ZASOBY.md.
// Dane leżą w zasoby-dane.js i zasoby-ludzie.js jako lekkie siatki z barwą w punktach. Model rozpakowuje się dopiero przy pierwszym użyciu
// i dalej jest zwykłą bryłą Kit, więc ma te same kolizje, światło, pory roku i uproszczenia z daleka co reszta gry.
const Zas = (() => {
  const TH = window.THREE, PI = Math.PI, D = window.ZASOBY || {}, S = {}, MT = ['', 'deski', 'drewno', 'metal', 'plastik', 'kamien', 'skora', 'plotno', 'tynk', 'kora', 'mat', 'lakier', 'szkloc', 'chrom', 'boazeria', 'cegla', 'liscie'];
  const bajty = b => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); return a; };
  function siatka(n) {
    if (S[n]) return S[n]; const d = D[n]; if (!d) return null; const [nv, nt, x0, y0, z0, sx, sy, sz, b] = d, B = bajty(b), Q = new Uint16Array(B.buffer, 0, nv * 3), o1 = nv * 6, o2 = nv * 8, o3 = nv * 11, o4 = nv * 12, A = [x0, y0, z0], E = [sx, sy, sz];
    const p = new Float32Array(nv * 3), N = new Float32Array(nv * 3), K = new Float32Array(nv * 3), sn = new Float32Array(nv * 3), M = B.slice(o3, o4), g = {};
    for (let i = 0; i < nv; i++) {
      for (let k = 0; k < 3; k++) { p[i * 3 + k] = A[k] + Q[k * nv + i] / 65535 * E[k]; K[i * 3 + k] = B[o2 + k * nv + i] / 255; }
      let x = B[o1 + i] / 127.5 - 1, y = B[o1 + nv + i] / 127.5 - 1; const z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0); x += x >= 0 ? -t : t; y += y >= 0 ? -t : t; const l = Math.hypot(x, y, z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l;
      const kl = Q[i] + ',' + Q[nv + i] + ',' + Q[nv * 2 + i], q = g[kl] || (g[kl] = [0, 0, 0]); q[0] += x / l; q[1] += y / l; q[2] += z / l;
    }
    for (let i = 0; i < nv; i++) { const q = g[Q[i] + ',' + Q[nv + i] + ',' + Q[nv * 2 + i]], l = Math.hypot(...q) || 1; for (let k = 0; k < 3; k++) sn[i * 3 + k] = q[k] / l; }
    return S[n] = { p, n: N, sn, K, M, i: new Uint16Array(B.buffer.slice(o4 + o4 % 2, o4 + o4 % 2 + nt * 6)), c: nv, ext: E.slice(), mid: A.map((a, k) => a + E[k] / 2) };
  }
  // o: s skala, r obrót, b kość, kol lakier, mt zamiast materiałów z modelu, ton [r, g, b] mnożnik barwy, bk: numery kości punktów
  // modele, w których autor dał tylko barwy z palety: materiał wynika z tego, czym jest rzecz (dach, ściana, tkanina, drewno); szyby kamienic ustawia kolorowe.js
  const BEZ = [[/building/, (G, i) => G.n[i * 3 + 1] > .55 ? 'beton' : 'tynk'], [/couch|armchair|bed_|rug_/, () => 'plotno'], [/cabinet/, () => 'drewno'], [/dumpster/, () => 'metal']];
  Kit.prototype.mod = function (n, x = 0, y = 0, z = 0, o = {}) {
    const G = siatka(n); if (!G) return this; const bez = BEZ.find(q => q[0].test(n))?.[1], at = this.p.length / 3; this.add(G, '#ffffff', x, y, z, { ...o, mt: 'mat' }); const { K, M } = G, C = this.c, T = this.tn, kol = o.kol ? rgb(o.kol) : null, t = o.ton;
    for (let i = 0; i < G.c; i++) { const a = (at + i) * 3, m = M[i]; if (m === 20 && kol) for (let k = 0; k < 3; k++) C[a + k] = Math.min(1, K[i * 3 + k] / .62 * kol[k]); else for (let k = 0; k < 3; k++) C[a + k] = K[i * 3 + k] * (t ? t[k] : 1); T[(at + i) * 4 + 3] = Tex.id(o.mt || (m === 20 ? 'lakier' : MT[m] || (bez ? bez(G, i) : ''))) || (PLUSZ ? 110 : 0); } return this;
  };
  const jest = !!D.hydrant, wym = n => D[n] ? D[n].slice(5, 8) : [1, 1, 1];

  // ---------- pojazdy ----------
  // L: połowa długości, R promień kół, x i z rozstaw, wys dach, siedzenie kierowcy
  const AUTA = {
    lazik: { m: 'lazik', L: 2.12, R: .45, x: .825, z: [1.285, -.986], wys: 2, seat: [.4, 1.06, -.02] }, wyprawa: { m: 'wyprawa', L: 2.2, R: .45, x: .825, z: [1.285, -.986], wys: 2, seat: [.4, 1.06, .1] },
    busik: { m: 'busik', L: 2.12, R: .45, x: .825, z: [1.285, -.986], wys: 1.95, seat: [.4, 1.06, .1] }, farmer: { m: 'farmer', L: 2.12, R: .45, x: .825, z: [1.285, -.986], wys: 1.95, seat: [.4, 1.06, .1] },
    retro: { m: 'retro', L: 2.22, R: .34, x: .827, z: [1.153, -1.204], wys: 1.73, seat: [.38, .92, -.1] }, retrohb: { m: 'retrohb', L: 1.93, R: .34, x: .827, z: [1.153, -1.204], wys: 1.73, seat: [.38, .92, -.1] },
    retrokombi: { m: 'retrokombi', L: 2.22, R: .34, x: .827, z: [1.153, -1.204], wys: 1.73, seat: [.38, .92, -.1] }, retrotaxi: { m: 'retrotaxi', L: 2.22, R: .34, x: .827, z: [1.153, -1.204], wys: 1.73, seat: [.38, .92, -.1] },
  }, KOLORY = { lazik: '#f2b632', wyprawa: '#3d8f68', busik: '#8260c8', farmer: '#e0603c', retro: '#4d6f8f', retrohb: '#c8352f', retrokombi: '#2f7a4f', retrotaxi: '#f2b632', chopper: '#2f7a5a' };
  // dawne proste bryły z paczki mają dziś dokładne nadwozia: przejrzyste szyby, wnętrze, otwierane drzwi (kształty w auta.js)
  const ZAM = REAL ? { lazik: 'jeep', wyprawa: 'suv', farmer: 'pickup', retro: 'polon', retrohb: 'lanek', retrokombi: 'kombi', retrotaxi: 'sedan', busik: 'van' } : {};
  const ma = k => k in AUTA && !ZAM[k] && !!D['a_' + k] || k === 'chopper' && !!D.a_chopper;
  function auto(kind, col) {
    const k = new Kit(); k.mt = {}; k.cz = {}; k.glass = []; k.felga = 2;
    if (kind === 'chopper') {
      const R = .366, zp = 1.05, zt = -.8; k.mod('a_chopper', 0, 0, 0, { b: 0, kol: col }); k.mod('v_chopper', 0, 0, 0, { b: 5, kol: col }); k.mod('w_chopper', 0, R, zp, { b: 1, kol: col }); k.mod('w_chopper', 0, R, zt, { b: 3, kol: col });
      k.at = [[0, R, zp, R], [0, R, zp, R], [0, R, zt, R], [0, R, zt, R]]; k.bones = [[-1, 0, 0, 0], [5, 0, R, zp], [0, 0, R, zp], [0, 0, R, zt], [0, 0, R, zt], [0, 0, 1.1, .5]]; const q = Math.hypot(.68, .36); k.two = { ax: [.68 / q, -.36 / q], piv: [1.1, .5], grip: [.52, 1.46, .22], foot: [.3, .5, .3] }; k.r = R; k.lamp = [.16, .74, .9, -1.3, .1, .74]; k.box('#33363c', .3, .2, .03, 0, .62, -1.33, { mt: 'metal' }); k.box('#fffdf6', .26, .15, .01, 0, .62, -1.352); return k;
    }
    const A = AUTA[kind], { R, x, z } = A; k.mod('a_' + A.m, 0, 0, 0, { b: 0, kol: col }); k.at = [[x, R, z[0], R], [-x, R, z[0], R], [x, R, z[1], R], [-x, R, z[1], R]]; k.at.forEach((q, i) => k.mod('w_' + A.m, q[0], q[1], q[2], { b: i + 1, r: [0, q[0] < 0 ? PI : 0, 0] }));
    k.bones = [[-1, 0, .5, 0], ...k.at.map(a => [-1, a[0], a[1], a[2]])]; k.wheel = [A.seat[0], A.seat[1] + .34, A.seat[2] + .56, .19, -.6]; k.bones.push([0, ...k.wheel.slice(0, 3)]); k.r = R; const rt = kind.startsWith('retro'); k.lamp = [rt ? .72 : .74, rt ? .74 : .92, A.L - .04, -A.L + .05, .13, rt ? .78 : .92]; k.plate = [rt ? .46 : .62, A.L + .02, -A.L - .01]; return k;
  }
  // wpis do tabel gry: jazda, nazwy, dźwięk, fizyka; każda tabela istnieje dopiero po wczytaniu swojego pliku
  const NOWE = { lazik: ['Łazik terenowy', 'łazik', 380, [7.4, 14, 10.4, .96], 125], wyprawa: ['Auto wyprawowe', 'auto wyprawowe', 420, [7, 14, 10.2, .94], 120], busik: ['Kolorowy busik', 'busik', 300, [6, 13, 9.8, .92], 115], farmer: ['Pikap farmera', 'pikapa farmera', 320, [6.8, 14, 10, .92], 120], retro: ['Limuzyna retro', 'limuzynę retro', 280, [7, 15, 11.4, .98], 140], retrohb: ['Hatchback retro', 'hatchbacka retro', 220, [6.4, 15, 11.4, 1.04], 130], retrokombi: ['Kombi retro', 'kombi retro', 240, [6.4, 14, 11, .96], 130], retrotaxi: ['Taksówka retro', 'taksówkę retro', 260, [6.8, 15, 11.2, 1], 130], chopper: ['Chopper', 'choppera', 280, [10, 16, 12.4, 1.08], 150],
    maluch: ['Maluch', 'malucha', 90, [4.4, 13, 10.6, 1.12], 95], lanek: ['Lanek', 'lanka', 170, [6.2, 14, 11.2, 1.02], 130], polon: ['Polon', 'polona', 160, [5.8, 13, 10.6, .96], 125], zuczek: ['Dostawczy Żuczek', 'żuczka', 190, [4, 11, 8.6, .84], 85] };
  // polskie auta: kształty są w auta-pl.js i zuczku niżej, tu tylko fizyka
  const PLA = { maluch: { masa: .72, srodek: .5, naped: 'T', dol: .15, gora: .17, tlum: .3, przechyl: .4, strata: .84, bh: .55, wys: 1.7, szer: 1.76 }, lanek: { masa: 1.25, srodek: .53, naped: 'P', dol: .16, gora: .19, tlum: .34, przechyl: .36, strata: .86, bh: .6, wys: 1.84, szer: 2.08 }, polon: { masa: 1.35, srodek: .55, naped: 'T', dol: .17, gora: .2, tlum: .29, przechyl: .4, strata: .83, bh: .58, wys: 1.84, szer: 2.04 }, zuczek: { masa: 1.9, srodek: .85, naped: 'T', dol: .2, gora: .22, tlum: .28, przechyl: .42, strata: .84, bh: .58, wys: 2.5, szer: 2.1 } };
  function wpisz() {
    for (const k in PLA) { const [, n, , hd, top] = NOWE[k]; if (typeof CARS !== 'undefined' && !CARS[k]) CARS[k] = { hd, n, top, ...(k === 'zuczek' ? { L: 2.5, seat: [.42, 1.32, 1.02] } : {}) }; Silnik.pojazdy.DANE[k] ||= PLA[k]; }
    for (const k in ZAM) { const [, n, , hd, top] = NOWE[k]; if (typeof CARS !== 'undefined' && !CARS[k]) CARS[k] = k === 'busik' ? { ...CARS.van, hd, n, top } : { hd, n, top, ...(/lazik|wyprawa|farmer/.test(k) ? { teren: 1 } : {}) }; Silnik.pojazdy.DANE[k] ||= { ...(Silnik.pojazdy.DANE[ZAM[k]] || Silnik.pojazdy.DANE.sedan) }; }
    for (const k in NOWE) { if (!ma(k)) continue; const [, bier, , hd, top] = NOWE[k], A = AUTA[k]; if (typeof CARS !== 'undefined' && !CARS[k]) CARS[k] = A ? { hd, n: bier, top, L: A.L, seat: A.seat, wys: A.wys, hip: 1, ...(/lazik|wyprawa|farmer/.test(k) ? { teren: 1 } : {}) } : { hd, n: bier, top, L: 1.55, seat: [0, 1.02, -.34], size: .7, lean: .1, r: 1.1 };
      const P = Silnik.pojazdy.DANE; if (!P[k]) P[k] = k === 'chopper' ? { ...P.motocykl, masa: .36 } : /retro/.test(k) ? { ...P.sedan, wys: 1.73, szer: 2 } : { ...P.jeep, wys: 2, szer: 2.26 }; }
  }
  // wybrana kolumna tabeli, tylko dla pojazdów, które są w paczce: 0 nazwa, 1 biernik, 2 cena
  const kol = i => Object.fromEntries(Object.keys(NOWE).filter(k => ma(k) || PLA[k] || ZAM[k]).map(k => [k, Array.isArray(i) ? i.map(q => NOWE[k][q]) : NOWE[k][i]]));

  // ---------- rzeczy przy ulicach ----------
  if (jest) {
    const P = (n, f) => { if (REAL || !PROPS[n]) PROPS[n] = f; }, // w stylach rysunkowych dawne rzeczy zostają, dochodzą tylko nowe
      m = (n, o = {}) => k => k.mod(n, 0, 0, 0, o);
    P('hydrant', m('hydrant', { s: 1.12 })); P('kosz', k => k.mod('smietnik', .06, 0, 0, { s: .98 })); P('skrzynka', k => { k.mod('skrzynia2', -.29, 0, 0, { r: [0, .03, 0] }); k.mod('skrzynia2', .3, 0, .02, { r: [0, -.02, 0] }); k.mod('skrzynia1', .02, .47, -.04, { s: 1.2, r: [0, .16, 0] }); });
    const donica0 = PROPS.donica, kwDon = memo0(donica0);
    P('donica', k => { for (const z of [-.24, .24]) k.mod('skrzOgr1', 0, 0, z, { s: [1.16, 1.2, 1.05] }); kwDon(k); });
    if (REAL) PLANTS.glaz = k => { k.mod('glaz1', 0, -.12, 0, { s: .92, ton: [.92, 1.02, 1.12] }); k.mod('glaz4', 1.15, -.1, .5, { s: .55, ton: [1, 1.02, 1.05] }); k.mod('glaz1', -.95, -.1, .7, { s: .3, r: [0, 2, 0], ton: [.95, 1.02, 1.1] }); };
    for (const [n, q, o] of [['beczka', 'beczka'], ['beczkaC', 'beczkaC'], ['beczkaN', 'beczkaN'], ['karton', 'karton', { s: 1.2 }], ['skrzPlast', 'skrzPlast', { s: 1.2 }], ['worek', 'worek', { ton: [1.7, 1.7, 1.8] }], ['szafaE1', 'szafaE1', { s: 1.15 }], ['szafaE2', 'szafaE2', { s: 1.15 }], ['mokro', 'mokro'], ['tablicaM', 'tablicaM'], ['krzOgr', 'krzOgr'], ['stolOgr', 'stolOgr'], ['piknik', 'piknik', { s: .92 }], ['skrzOgr3', 'skrzOgr3'], ['krasnal', 'krasnal'], ['ognisko', 'ognisko'], ['butla', 'butla'], ['agregat', 'agregat'], ['kolo', 'kolo'], ['boja', 'boja'], ['staw', 'staw'], ['autoPlachta', 'autoPlachta', { ton: [2.4, 2.5, 2.7] }], ['wozekInw', 'wozekInw'], ['latRetro', 'latRetro'], ['wozekTow', 'wozekTow'], ['drabina', 'drabina', { s: 1.25 }], ['opona', 'opona', { r: [PI / 2, 0, 0] }], ['skrzNarz', 'skrzNarz'], ['wozekNarz', 'wozekNarz'], ['zraszacz', 'zraszacz'], ['wiadro', 'wiadro'], ['latarenka', 'latarenka'], ['armata', 'armata'], ['wozekKawa', 'wozekKawa'], ['cement', 'cement'], ['kontener', 'k_dumpster', { s: 3.4 }], ['krzeslo2', 'krzeslo2'], ['skrzNarz2', 'skrzNarz2']]) PROPS[n] = m(q, o || {});
    for (const [n, h, r] of [['pien', .52, .4], ['pien2', .44, .46]]) P(n, k => { k.cyl('#7a5a40', r, h, 0, h / 2, 0, { t: .9, n: 14, mt: 'kora' }); k.cyl('#d2a670', r * .88, .03, 0, h + .005, 0, { n: 14, f: 1, mt: 'drewno' }); k.cyl('#b98a55', r * .5, .034, 0, h + .006, 0, { n: 12, f: 1 }); k.cyl('#d2a670', r * .42, .038, 0, h + .007, 0, { n: 12, f: 1 }); for (let i = 0; i < 4; i++) k.ball('#6b4e36', [.2, .12, .13], Math.cos(i * 1.6) * r, .06, Math.sin(i * 1.6) * r, { r: [0, -i * 1.6, 0], n: 7, m: 5, mt: 'kora' }); });
    P('opony', k => { for (let i = 0; i < 4; i++) k.mod('opona', Math.sin(i * 2.4) * .05, i * .17 + (i ? 0 : 0), Math.cos(i * 2.4) * .05, { r: [PI / 2, 0, i] }); });
    P('telefon', k => { k.box('#5b626b', .7, 2.2, .06, 0, 1.1, -.3, { mt: 'metal' }); for (const s of [-1, 1]) k.box('#8fb3c9', .04, 1.5, .6, s * .36, 1.4, 0, { mt: 'szkloc' }); k.box('#c8352f', .82, .16, .74, 0, 2.24, 0, { mt: 'metal' }); k.mod('telefon', 0, .95, -.12, {}); });
    P('cementy', k => { k.box('#9a7d55', 1.1, .12, 1.5, 0, .06, 0, { mt: 'deski' }); for (let i = 0; i < 6; i++) k.mod('cement', (i % 2 ? .26 : -.26), .12 + (i >> 1) * .17, 0, { r: [0, (i % 2) * PI, 0], ton: [.95, .95, .95] }); });
    P('kawiarnia', k => { k.mod('stolOgr', 0, 0, 0); k.mod('krzOgr', 0, 0, -.72); k.mod('krzOgr', 0, 0, .72, { r: [0, PI, 0] }); k.mod('sukulent', .14, .73, .05, { s: .8 }); k.mod('croissant', -.14, .74, .06, { s: 1.1 }); });
    P('konPosag', k => { k.box('#b9b2a4', 1.9, .5, 1.5, 0, .25, 0, { mt: 'kamien' }); k.box('#a9a294', 1.5, 1.3, 1.15, 0, 1.15, 0, { mt: 'kamien' }); k.box('#b9b2a4', 1.7, .18, 1.3, 0, 1.86, 0, { mt: 'kamien' }); k.mod('konPosag', 0, 1.95, 0, { s: 11, mt: 'metal', ton: [.52, .5, .42] }); });
    P('kotPosag', k => { k.box('#a9a294', .9, .7, .9, 0, .35, 0, { mt: 'kamien' }); k.mod('kotPosag', 0, .7, 0, { s: 4.2, ton: [.95, .95, .92] }); });
    P('lewPosag', k => { k.box('#a9a294', 1, 1.1, .9, 0, .55, 0, { mt: 'kamien' }); k.mod('lewGlowa', 0, 1.1, 0, { s: 2.6, ton: [1.35, 1.3, 1.2] }); });
  }
  // z dawnej donicy zostają kwiaty i krzak, a betonowe pudło wypada
  function memo0(f) { return k => { k.box = () => k; try { f(k); } finally { delete k.box; } }; }
  return { siatka, ma, ZAM, auto, wpisz, kol, AUTA, KOLORY, wym, jest, D, bajty, MT, NOWE, PLA };
})();
