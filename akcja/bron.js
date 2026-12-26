// Tryb 18+, część 1: broń. Modele zbudowane z brył, trzymanie w dłoniach, celowanie, odrzut, przeładowanie,
// ciosy i rzuty, ślady po kulach, łuski i dźwięki liczone w kodzie. Nazwy są ogólne, bez prawdziwych marek.
const Bron = (() => {
  const PI = Math.PI, TH = window.THREE, rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = l => l[Math.random() * l.length | 0], V = (x = 0, y = 0, z = 0) => new TH.Vector3(x, y, z);
  let g = null, S = null;
  // obr obrażenia, co przerwa między strzałami, mag magazynek, prz przeładowanie, roz rozrzut, odrz odrzut, zas zasięg, sr ile śrucin naraz, am [ile nabojów w paczce, cena]
  const T = {
    piesci: { n: 'Pięści', typ: 'biala', obr: 13, co: .42, zas: 1.35, opis: 'Zawsze pod ręką.' },
    kij: { n: 'Kij', typ: 'biala', obr: 36, co: .72, zas: 1.7, cena: 15, opis: 'Drewniany, solidny. Wystarczy podejść.' },
    pistolet: { n: 'Pistolet', typ: 'krotka', obr: 26, co: .21, mag: 15, prz: 1.35, roz: .014, odrz: .5, zas: 60, cena: 40, am: [30, 6], gl: [1, 1500, 190, .11], opis: 'Lekki i celny z bliska.' },
    rewolwer: { n: 'Rewolwer', typ: 'krotka', obr: 58, co: .48, mag: 6, prz: 2.1, roz: .009, odrz: 1.1, zas: 75, cena: 90, am: [18, 9], gl: [1.25, 1150, 130, .2], opis: 'Sześć mocnych strzałów.' },
    pm: { n: 'Pistolet maszynowy', typ: 'dluga', obr: 17, co: .082, mag: 32, prz: 1.7, roz: .034, odrz: .34, zas: 48, auto: 1, cena: 130, am: [64, 11], gl: [.85, 1900, 230, .08], opis: 'Bardzo szybki, ale mało celny.' },
    strzelba: { n: 'Strzelba', typ: 'dluga', obr: 12, sr: 9, co: .86, mag: 7, prz: .46, poj: 1, roz: .062, odrz: 1.7, zas: 30, cena: 110, am: [14, 8], gl: [1.5, 850, 95, .3], opis: 'Z bliska zwala z nóg.' },
    karabin: { n: 'Karabin', typ: 'dluga', obr: 29, co: .104, mag: 30, prz: 1.95, roz: .018, odrz: .55, zas: 95, auto: 1, cena: 230, am: [60, 15], gl: [1.3, 1350, 140, .17], opis: 'Mocny i celny, dobry na każdą akcję.' },
    snajperka: { n: 'Karabin z lunetą', typ: 'dluga', obr: 135, co: 1.35, mag: 5, prz: 2.5, roz: .0012, odrz: 2, zas: 190, luneta: 1, cena: 340, am: [10, 16], gl: [1.7, 1000, 90, .42], opis: 'Na duże odległości. Celowanie włącza lunetę.' },
    granat: { n: 'Granat', typ: 'rzut', co: 1, zas: 32, cena: 18, szt: 1, opis: 'Wybucha po trzech sekundach.' },
    butelka: { n: 'Butelka zapalająca', typ: 'rzut', co: 1, zas: 28, cena: 12, szt: 1, opis: 'Po rozbiciu podpala wszystko dookoła.' },
    wyrzutnia: { n: 'Wyrzutnia rakiet', typ: 'ramie', obr: 0, co: 1.2, mag: 1, prz: 2.4, roz: .004, odrz: 2.2, zas: 140, cena: 650, am: [2, 45], gl: [1.5, 600, 70, .5], opis: 'Jedna rakieta niszczy auto.' },
  };
  const KOLEJ = Object.keys(T);

  // ---------- modele: uchwyt w punkcie 0, lufa patrzy w +z, góra to +y ----------
  const ST = '#33363d', CZ = '#191a1e', SZ = '#6d737c', DR = '#6e4426', DR2 = '#8a5a34', M = { mt: 'metal' }, P = { mt: 'plastik' }, W = { mt: 'deski' }, X = r => ({ r: [PI / 2, 0, 0], ...r });
  const rura = (k, c, r, l, x, y, z, o) => k.cyl(c, r, l, x, y, z, X({ n: 12, ...M, ...o }));
  const spust = (k, y, z) => { k.add(G3.ring(.16, 2 * PI, 12), CZ, 0, y, z, { r: [0, PI / 2, 0], s: [.052, .045, .06], ...M }); k.box(ST, .014, .05, .014, 0, y + .008, z, { r: [.25, 0, 0], ...M }); };
  const MODEL = {
    kij: k => { k.cap(DR2, .03, .058, .74, 0, 0, .42, { r: [PI / 2, 0, 0], n: 12, ...W }); k.ball(DR2, [.036, .036, .02], 0, 0, -.05, { n: 10 }); for (let i = 0; i < 6; i++) rura(k, '#22201f', .035, .022, 0, 0, -.01 + i * .036, { n: 10, mt: 'skora' }); return { l: [0, 0, .9] }; },
    pistolet: k => { k.rb(ST, .072, .082, .4, .014, 0, .112, .125, M); k.rb(CZ, .064, .05, .33, .01, 0, .046, .11, P); k.rb(CZ, .064, .2, .11, .018, 0, -.055, -.028, { r: [.24, 0, 0], ...P }); for (let i = 0; i < 5; i++) k.box(CZ, .076, .06, .008, 0, .112, -.052 + i * .018, M); rura(k, '#08090b', .02, .03, 0, .115, .322); k.box(SZ, .012, .02, .016, 0, .162, .3, M); k.box(SZ, .04, .02, .014, 0, .162, -.055, M); k.box('#0d0e10', .076, .03, .07, 0, .13, .12, M); spust(k, -.005, .085); return { l: [0, .115, .34], w: [.05, .13, .12], b: [.03, -.05, .0] }; },
    rewolwer: k => { k.rb(SZ, .06, .12, .2, .02, 0, .07, .03, M); rura(k, SZ, .028, .34, 0, .115, .29); k.rb(SZ, .022, .05, .32, .008, 0, .075, .28, M); rura(k, ST, .058, .13, 0, .085, .055, { n: 6 }); for (let i = 0; i < 6; i++) rura(k, CZ, .012, .136, Math.cos(i * 1.047) * .036, .085 + Math.sin(i * 1.047) * .036, .055); k.rb(DR, .058, .2, .095, .03, 0, -.06, -.05, { r: [.42, 0, 0], ...W }); k.box(SZ, .012, .03, .03, 0, .155, .44, M); k.box(ST, .016, .06, .03, 0, .14, -.08, { r: [-.5, 0, 0], ...M }); rura(k, '#08090b', .017, .02, 0, .115, .455); spust(k, -.002, .065); return { l: [0, .115, .47], w: [.05, .1, .05], b: [.03, -.05, 0] }; },
    pm: k => { k.rb(ST, .08, .11, .44, .016, 0, .085, .1, M); rura(k, CZ, .024, .16, 0, .1, .39); rura(k, CZ, .036, .06, 0, .1, .34); k.rb(CZ, .062, .19, .095, .016, 0, -.05, -.02, { r: [.2, 0, 0], ...P }); k.rb(CZ, .05, .1, .07, .02, 0, -.0, .27, P); k.box(CZ, .02, .03, .22, 0, .12, -.2, M); k.rb(CZ, .05, .16, .03, .012, 0, .075, -.31, P); k.box(SZ, .014, .035, .02, 0, .155, .28, M); k.box(SZ, .03, .035, .02, 0, .155, -.06, M); spust(k, -.005, .085); return { l: [0, .1, .47], w: [.05, .1, .1], b: [0, -.03, .27], mag: q => q.rb(CZ, .045, .28, .075, .01, 0, -.12, .15, { r: [-.08, 0, 0], ...M }), magP: [0, -.12, .15] }; },
    strzelba: k => { k.rb(ST, .07, .12, .3, .018, 0, .07, .06, M); rura(k, ST, .024, .74, 0, .115, .56); rura(k, CZ, .022, .56, 0, .062, .47); k.rb(DR, .06, .14, .42, .03, 0, -.005, -.27, { r: [-.17, 0, 0], ...W }); k.rb(CZ, .064, .15, .03, .01, 0, -.035, -.485, { r: [-.17, 0, 0], ...P }); k.ball('#d9b24a', .01, 0, .148, .92, { n: 6, m: 5 }); rura(k, '#08090b', .018, .02, 0, .115, .935); k.rb(DR, .05, .12, .09, .025, 0, -.03, -.06, { r: [.35, 0, 0], ...W }); spust(k, -.006, .06); return { l: [0, .115, .95], w: [.05, .08, .08], b: [0, .02, .36], pompka: q => { q.rb(DR, .076, .07, .22, .02, 0, .062, .42, W); for (let i = 0; i < 6; i++) q.box('#4d2f19', .08, .05, .008, 0, .058, .335 + i * .034, W); } }; },
    karabin: k => { k.rb(ST, .072, .13, .4, .016, 0, .085, .08, M); rura(k, ST, .02, .46, 0, .11, .62); rura(k, CZ, .028, .08, 0, .11, .87); rura(k, ST, .016, .28, 0, .155, .46); k.rb(DR, .078, .09, .28, .02, 0, .1, .42, W); k.rb(DR, .056, .13, .4, .03, 0, .015, -.3, { r: [-.13, 0, 0], ...W }); k.rb(ST, .06, .14, .025, .01, 0, -.012, -.505, { r: [-.13, 0, 0], ...M }); k.rb(DR, .054, .17, .085, .02, 0, -.055, -.045, { r: [.3, 0, 0], ...W }); k.box(SZ, .016, .07, .02, 0, .165, .8, M); k.rb(ST, .045, .045, .05, .008, 0, .17, .24, M); k.box(SZ, .05, .02, .05, .045, .1, .1, M); spust(k, -.005, .06); return { l: [0, .11, .92], w: [.05, .1, .1], b: [0, .05, .36], mag: q => { for (let i = 0; i < 5; i++) q.rb(CZ, .048, .075, .1, .01, 0, -.02 - i * .062, .19 + i * i * .0085, { r: [-.12 - i * .1, 0, 0], ...M }); }, magP: [0, -.14, .22] }; },
    snajperka: k => { k.rb(ST, .066, .1, .42, .016, 0, .08, .08, M); rura(k, ST, .022, .82, 0, .1, .68); rura(k, CZ, .034, .1, 0, .1, 1.1); k.rb('#4b5237', .07, .12, .74, .03, 0, .015, .06, P); k.rb('#4b5237', .062, .17, .3, .03, 0, .01, -.36, { r: [-.06, 0, 0], ...P }); k.rb('#4b5237', .056, .16, .085, .02, 0, -.06, -.045, { r: [.32, 0, 0], ...P }); rura(k, CZ, .032, .34, 0, .195, .08, P); rura(k, CZ, .046, .08, 0, .195, .28, P); rura(k, CZ, .042, .06, 0, .195, -.1, P); rura(k, '#3d6f9a', .038, .006, 0, .195, .322, { mt: 'szkloc' }); for (const z of [0, .16]) k.box(ST, .03, .05, .03, 0, .155, z, M); k.cap(SZ, .012, .012, .07, .06, .08, -.06, { r: [0, 0, 1.2], ...M }); for (const s of [1, -1]) k.cap(CZ, .012, .01, .24, s * .035, -.03, .5, { r: [1.35, 0, 0], ...M }); spust(k, -.01, .06); return { l: [0, .1, 1.16], w: [.05, .1, .06], b: [0, .0, .36], mag: q => q.rb(CZ, .044, .13, .09, .01, 0, -.05, .17, M), magP: [0, -.08, .17] }; },
    granat: k => { k.ball('#3f4c2f', [.062, .078, .062], 0, .03, .04, { n: 12, m: 9, mt: 'mat' }); for (let i = 0; i < 3; i++) k.add(G3.ring(.08, 2 * PI, 12), '#2d3722', 0, .0 + i * .03, .04, { r: [PI / 2, 0, 0], s: [.062, .062, .04] }); k.cyl(SZ, .022, .04, 0, .115, .04, M); k.rb(SZ, .02, .1, .014, .005, 0, .075, .1, { r: [-.18, 0, 0], ...M }); k.add(G3.ring(.14, 2 * PI, 10), '#c9b45a', .045, .12, .04, { s: .026, ...M }); return { l: [0, .03, .04] }; },
    butelka: k => { k.cyl('#5b7a3a', .052, .2, 0, .04, .03, { n: 14, mt: 'szkloc' }); k.cyl('#5b7a3a', .052, .07, 0, .17, .03, { n: 14, t: .42, mt: 'szkloc' }); k.cyl('#5b7a3a', .022, .08, 0, .24, .03, { n: 10, mt: 'szkloc' }); k.cap('#e8dcc4', .02, .014, .07, .006, .3, .03, { r: [0, 0, -.25], mt: 'mat' }); k.cyl('#d9c79a', .0535, .09, 0, .035, .03, { n: 14, f: 1 }); return { l: [.012, .35, .03] }; },
    wyrzutnia: k => { rura(k, '#4a5238', .075, 1.25, 0, .16, .12, { n: 16, mt: 'mat' }); rura(k, CZ, .09, .1, 0, .16, .72, { n: 16 }); rura(k, CZ, .095, .16, 0, .16, -.5, { n: 16, t: 1.2 }); rura(k, '#08090b', .062, .012, 0, .16, .772, { n: 16 }); k.rb(CZ, .055, .17, .085, .018, 0, -.04, -.01, { r: [.2, 0, 0], ...P }); k.rb(CZ, .05, .15, .07, .018, 0, -.0, .34, P); k.rb(CZ, .05, .12, .12, .012, .11, .22, .16, P); rura(k, '#3d6f9a', .024, .01, .11, .235, .225, { mt: 'szkloc' }); spust(k, .02, .09); return { l: [0, .16, .78], b: [0, -.03, .34] }; },
    rakieta: k => { rura(k, '#5a6340', .05, .34, 0, 0, 0, { n: 12, mt: 'mat' }); k.cyl('#a5532f', .05, .16, 0, 0, .25, X({ t: .1, n: 12 })); for (let i = 0; i < 4; i++) k.box(CZ, i % 2 ? .02 : .2, i % 2 ? .2 : .02, .1, 0, 0, -.14, M); return { l: [0, 0, -.2] }; },
  };
  const kity = {};
  function model(id) {
    if (!MODEL[id]) return null; const q = kity[id] ||= (() => { const k = new Kit(), d = MODEL[id](k), o = { k, d }; for (const c of ['mag', 'pompka']) if (d[c]) { o[c] = new Kit(); d[c](o[c]); } return o; })();
    const m = still(q.k, Mat.inkFine), u = m.userData; u.d = q.d; u.bron = id; for (const c of ['mag', 'pompka']) if (q[c]) m.add(u[c] = still(q[c], Mat.inkFine)); m.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = false; } }); return m;
  }

  // ---------- broń w rękach ----------
  // stan broni człowieka: u.ak. cel 1, gdy mierzy; yaw i pitch: kierunek w świecie; kuca; prz: czas przeładowania; kick: odrzut
  function daj(n, id) {
    const u = n.u, a = u.ak ||= { id: '', cel: 0, kuca: 0, yaw: n.h || 0, pitch: 0, ck: 0, kk: 0, kick: 0, wyj: 0, prz: 0, ostT: -9, cz: 0, plecy: 0, lx: 0, lz: 1 }; if (a.id === (id || '')) return a; if (a.m) { a.m.parent && a.m.parent.remove(a.m); a.m = null; }
    a.id = id || ''; a.wyj = 0; a.prz = 0; a.cz = 0; a.w = T[id] || null; if (id && MODEL[id]) { a.m = model(id); n.g.add(a.m); a.gdzie = ''; } return a;
  }
  const zabierz = n => { if (n.u.ak) { daj(n, ''); n.u.ak = null; } };
  const p1 = V(), p2 = V(), q1 = new TH.Quaternion(), q2 = new TH.Quaternion(), e1 = new TH.Euler(0, 0, 0, 'YXZ'), PIW = V(-.05, 1.82, .06), angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const kl = (L, t, i) => { let a = L[0], b = L[L.length - 1]; for (let k = 0; k < L.length - 1; k++) if (t >= L[k][0] && t <= L[k + 1][0]) { a = L[k]; b = L[k + 1]; break; } if (t <= L[0][0]) b = a; if (t >= L[L.length - 1][0]) a = b; let q = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0; q = q * q * (3 - 2 * q); return (a[i] || 0) + ((b[i] || 0) - (a[i] || 0)) * q; };
  // ciosy: kość: [czas, x, y, z]; traf: kiedy cios dochodzi
  const CIOSY = {
    prosty: { len: .42, traf: .17, k: { 1: [[0, .05, -.1], [.09, .08, -.5], [.17, .16, .55], [.42, .05, 0]], 5: [[0, -1.1, 0, .1], [.09, -.6, 0, -.2], [.17, -1.62, 0, .22], [.42, -1.1, 0, .1]], 6: [[0, -1.7], [.09, -2.1], [.17, -.06], [.42, -1.7]], 3: [[0, -1.2, 0, -.1], [.42, -1.2, 0, -.1]], 4: [[0, -1.8], [.42, -1.8]] } },
    lewy: { len: .44, traf: .2, k: { 1: [[0, .05, .2], [.1, .1, .55], [.2, .14, -.55], [.44, .05, 0]], 3: [[0, -1.1, 0, -.1], [.1, -.9, 0, .5], [.2, -1.55, 0, -.5], [.44, -1.1, 0, -.1]], 4: [[0, -1.7], [.1, -1.9], [.2, -.55], [.44, -1.7]], 5: [[0, -1.2, 0, .1], [.44, -1.2, 0, .1]], 6: [[0, -1.8], [.44, -1.8]] } },
    kopniak: { len: .6, traf: .26, k: { 1: [[0, .1], [.14, -.1], [.26, -.38], [.6, .05]], 9: [[0, 0], [.14, -1.25], [.26, -1.7], [.6, 0]], 10: [[0, .1], [.14, 1.7], [.26, .1], [.6, .05]], 7: [[0, 0], [.26, .18], [.6, 0]], 3: [[0, -1, 0, .1], [.26, -.6, 0, .7], [.6, -1, 0, 0]], 4: [[0, -1.6], [.6, -1.6]], 5: [[0, -1, 0, -.1], [.26, -.3, 0, -.8], [.6, -1, 0, 0]], 6: [[0, -1.6], [.6, -1.6]] } },
    zamach: { len: .62, traf: .27, k: { 1: [[0, .05, -.3], [.14, 0, -.85], [.27, .2, .6], [.38, .22, .85], [.62, .05, 0]], 5: [[0, -.9, 0, -.2], [.14, -1.9, 0, -.9], [.27, -1.45, 0, .1], [.38, -1.1, 0, .7], [.62, -.5, 0, 0]], 6: [[0, -.9], [.14, -1.4], [.27, -.12], [.38, -.25], [.62, -.6]], 3: [[0, -.9, 0, -.4], [.14, -1.3, 0, -.9], [.27, -1.2, 0, -.2], [.62, -.4, 0, 0]], 4: [[0, -1.1], [.14, -.9], [.27, -.9], [.62, -.6]] } },
    rzut: { len: .78, traf: .4, k: { 1: [[0, 0, 0], [.24, -.18, -.75], [.4, .2, .35], [.78, .05, 0]], 5: [[0, -.4, 0, -.1], [.24, -2.5, 0, -.75], [.4, -2.2, 0, .1], [.52, -.9, 0, .35], [.78, -.1, 0, 0]], 6: [[0, -.7], [.24, -1.7], [.4, -.15], [.78, -.3]], 3: [[0, 0, 0, .1], [.24, -1.6, 0, .25], [.4, -.7, 0, .4], [.78, 0, 0, .06]], 4: [[0, -.2], [.24, -.3], [.78, -.2]] } },
  };
  function cios(n, k) { const a = n.u.ak || daj(n, ''); a.cios = { k, t: 0, bylo: 0 }; return CIOSY[k]; }
  function noga(B, u, a, v, dt) { // nogi liczone od stóp: działa w przysiadzie i przy chodzeniu bokiem
    const kk = a.kk, ph = u.s ? u.s.ph : 0, A = cl(v / 3.2, 0, 1), sk = v > 5 ? .5 : .4; B[0].position.y = 1.1 - .46 * kk - .05 * a.ck * (1 - kk) + Math.abs(Math.cos(ph)) * A * .05; const sy = Math.sin(a.dy || 0), cy = Math.cos(a.dy || 0);
    for (const s of [1, -1]) { const f = ph + (s > 0 ? 0 : PI), w = Math.sin(f) * A, li = Math.max(0, Math.cos(f)) * A, x = s * (.2 + .05 * kk), z = (s > 0 ? .22 : -.2) * (1 - A) * (kk * .9 + a.ck * .6); reach(B, s > 0 ? 7 : 9, x + a.lx * w * sk, .06 + li * .24, z + a.lz * w * sk, 1); }
    void sy; void cy;
  }
  // wywoływane po zwykłej pozie: poprawia ręce, tułów i nogi. v prędkość chodu
  function poza(n, dt, v = 0) {
    const u = n.u, a = u.ak, B = u.bones; if (!a || u.kind !== 'human') return; const w = a.w, m = a.m, prt = a.prz > 0, k = r => Math.min(1, dt * r);
    if (u.sat || n.down || n.tum) { if (m) m.visible = !u.sat; return; } if (m) m.visible = true;
    a.ck += ((a.cel && !prt ? 1 : prt ? .35 : 0) - a.ck) * k(a.cel ? 13 : 8); a.kk += ((a.kuca ? 1 : 0) - a.kk) * k(9); a.wyj = Math.min(1, a.wyj + dt * 3.6); a.kick *= Math.exp(-dt * 13); a.traf = Math.max(0, (a.traf || 0) - dt * 3.4); a.pk = (a.pk || 0) + ((a.cel ? a.pitch : 0) - (a.pk || 0)) * k(16);
    const dyC = a.cel ? cl(angD(a.yaw, n.rh ?? n.h), -1.25, 1.25) : 0; a.dy = (a.dy || 0) + (dyC - (a.dy || 0)) * k(16); const { ck, kk, pk, dy } = a, off = -.46 * kk - .05 * ck * (1 - kk);
    if (kk > .02 || ck > .05) noga(B, u, a, v, dt); const typ = w ? w.typ : 'biala', dl = typ === 'dluga' || typ === 'ramie';
    // cios albo rzut prowadzi całe ciało
    if (a.cios) { const c = CIOSY[a.cios.k]; a.cios.t += dt; const t = a.cios.t; for (const i in c.k) { const L = c.k[i], r = B[i].rotation; r.set(kl(L, t, 1), kl(L, t, 2), kl(L, t, 3)); } if (m) wDloni(n, a, dt, 0); if (t >= c.len) a.cios = null; return; }
    if (typ === 'biala' && ck > .05) { B[1].rotation.y += -.35 * ck; if (!m) { reach(B, 5, -.2, 1.9 + off, .36, ck, .4); reach(B, 3, .16, 1.96 + off, .46, ck, .4); } }
    if (a.traf > 0) { const e = Math.sin(a.traf * PI) * .55; B[1].rotation.x -= e * .7; B[1].rotation.y += e * (a.trafS || 0); B[2].rotation.x += e * .5; }
    if (!m) return; if (typ !== 'krotka' && !dl) return wDloni(n, a, dt, typ === 'biala' ? ck : 0); if (typ === 'krotka' && ck < .16) return wDloni(n, a, dt, 0);
    // broń ma swoje miejsce przed postacią, a dłonie sięgają do uchwytów
    if (a.gdzie !== 'g') { u.bones[6].updateWorldMatrix(true, false); n.g.updateWorldMatrix(true, false); if (a.gdzie === 'r') n.g.attach(m); else { m.position.set(-.3, 1.2, .2); m.quaternion.identity(); n.g.add(m); } a.gdzie = 'g'; m.scale.setScalar(1); }
    const bieg = cl((v - 3) / 3, 0, 1) * (1 - ck), ph = u.s ? u.s.ph : 0, bob = Math.sin(ph * 2) * .025 * cl(v / 4, 0, 1), od = a.kick;
    // tułów i głowa: w mierzeniu ciało ustawia się bokiem, a oko idzie za celownikiem
    if (ck > .02) { const ty = (dl ? -.42 : -.1) * ck + dy * .62, tx = .1 * ck + .3 * kk - pk * .34 * ck; B[1].rotation.set(tx - od * .05, ty, 0); B[2].rotation.set(-tx - pk * .6 * ck + .06, -ty + dy, dl ? -.14 * ck : 0); } else if (kk > .02) { B[1].rotation.x = .34 * kk; B[2].rotation.x = -.3 * kk; }
    // pozycja „w pogotowiu” i pozycja strzelecka
    const Ax = typ === 'krotka' ? [-.04, 2.05, .66] : typ === 'ramie' ? [-.3, 1.98, .3] : [-.15, 1.93, .4], Lx = typ === 'krotka' ? [-.3, 1.2, .34] : typ === 'ramie' ? [-.3, 1.98, .24] : [-.25, 1.33 + bieg * .08, .32]; const lw = [typ === 'ramie' ? .25 : bieg * .6 - .5 * (1 - bieg), typ === 'ramie' ? 0 : 1 - bieg * .2, 0];
    p1.set(Ax[0], Ax[1], Ax[2]).sub(PIW).applyEuler(e1.set(-pk, dy, 0)).add(PIW); p1.y += off * (1 - ck * .0); p1.z += .1 * kk * ck; p2.set(Lx[0], Lx[1] + bob + off, Lx[2] + kk * .1); p2.lerp(p1, ck); q1.setFromEuler(e1.set(-lw[0], lw[1], 0)); q2.setFromEuler(e1.set(-pk, dy, 0)); q1.slerp(q2, ck);
    if (prt) { const r = a.przP; q2.setFromEuler(e1.set(-.5 - Math.sin(r * PI) * .12, .35, -.5)); q1.slerp(q2, Math.sin(Math.min(1, r * 1.15) * PI) ** .5 * .8); }
    if (od > .002) { q2.setFromAxisAngle(p1.set(1, 0, 0), -od * (typ === 'krotka' ? .26 : .1)); q1.multiply(q2); p2.addScaledVector(p1.set(0, .12, -1).applyQuaternion(q1), od * (typ === 'krotka' ? .07 : .085)); }
    const wj = a.wyj; if (wj < 1) { p2.y -= .5 * (1 - wj) ** 2; p2.z -= .12 * (1 - wj); }
    const sz = k(ck > .5 ? 26 : 15); m.position.lerp(p2, a.kick > .1 ? 1 : sz); m.quaternion.slerp(q1, a.kick > .1 ? 1 : sz);
    // dłonie
    const d = m.userData.d, L = d.b || [.05, -.05, .02]; reach(B, 5, m.position.x, m.position.y, m.position.z, 1, dl ? .75 : .35); p1.set(...L); const pm = m.userData.pompka; if (pm) { const c = a.cz > 0 && w.co ? cl((w.co - a.cz) / w.co, 0, 1) : 1, z = c < 1 && c > .25 ? -Math.sin((c - .25) / .75 * PI) * .15 : 0; pm.position.z = z; p1.z += z + .04; }
    if (prt) { const r = a.przP, mg = m.userData.mag, P0 = d.magP || [0, -.05, .05]; const wz = (x, y, z) => p2.set(x, y, z), K0 = p1.clone(), K1 = V(...P0), pas = V(.26, 1.18 + off, .22); m.updateMatrix(); K0.applyMatrix4(m.matrix); K1.applyMatrix4(m.matrix); void wz; const f = w.poj ? r * 1 : r, q = f < .16 ? [K0, K1, f / .16] : f < .4 ? [K1, pas, (f - .16) / .24] : f < .52 ? [pas, pas, 0] : f < .74 ? [pas, K1, (f - .52) / .22] : f < .84 ? [K1, K1, 0] : [K1, K0, (f - .84) / .16], s = q[2] * q[2] * (3 - 2 * q[2]); p1.copy(q[0]).lerp(q[1], s); if (mg) { mg.visible = f < .16 || f > .7; } reach(B, 3, p1.x, p1.y, p1.z, 1, .5); }
    else { if (m.userData.mag) m.userData.mag.visible = true; m.updateMatrix(); p1.applyMatrix4(m.matrix); reach(B, 3, p1.x, p1.y, p1.z, typ === 'krotka' ? cl(ck * 1.3, 0, 1) : 1, .45); }
  }
  // krótka broń noszona w opuszczonej dłoni
  function wDloni(n, a, dt, ck) {
    const m = a.m, u = n.u, B = u.bones, typ = a.w.typ; if (a.gdzie !== 'r') { B[6].add(m); a.gdzie = 'r'; m.scale.setScalar(1); } const kij = a.id === 'kij', rz = typ === 'rzut'; m.position.set(-.025, -.43, kij ? .02 : .03); e1.set(kij ? PI / 2 - 1.35 : PI / 2 - (rz ? PI / 2 : .12), 0, 0); m.quaternion.setFromEuler(e1); if (kij && ck > .05) { reach(B, 5, -.26, 1.5, .4, ck, .5); reach(B, 3, .02, 1.42, .42, ck, .5); }
    if (typ === 'krotka' && !a.cios) { const s = u.s, sp = s ? s.a : 0; if (sp < .1) { B[5].rotation.x += (-.12 - B[5].rotation.x) * .5; B[6].rotation.x += (-.25 - B[6].rotation.x) * .5; } }
  }
  const lufa = (n, out = V()) => { const a = n.u.ak; if (!a || !a.m) { out.set(n.x, n.g.position.y + 1.1, n.z); return out; } a.m.updateWorldMatrix(true, false); return out.set(...a.m.userData.d.l).applyMatrix4(a.m.matrixWorld); };

  // ---------- dźwięki ----------
  // blisko: trzask, uderzenie i ogon; daleko: tylko stłumiony pomruk z opóźnieniem
  function huk(w, x, z, mocno = 1) {
    const d = Math.hypot(x - g.you.x, z - g.you.z); if (d > 190) return; const [v, f, nis, og] = w.gl || [1, 1200, 150, .15], p = g.panOf(x, z), q = Math.max(0, 1 - d / 190) ** 1.7 * v * mocno, at = d / 340, bl = Math.max(0, 1 - d / 60);
    if (bl > 0) { Snd.burst(.022, 3800, { ft: 'highpass', vol: .5 * q * bl, pan: p, at, a: .001 }); Snd.burst(.05 + og * .3, f * 1.6, { to: f * .35, ft: 'lowpass', vol: .85 * q, pan: p, at, a: .001 }); Snd.note([[nis, 0], [nis * .3, 1]], .09 + og * .5, { type: 'sine', vol: .6 * q, pan: p, at, a: .001 }); }
    Snd.burst(.25 + og * 2.2, bl ? f * .5 : 420, { to: 90, ft: 'lowpass', vol: (bl ? .26 : .4) * q, pan: p * .6, at: at + .02, a: .01 }); if (bl > .3) Snd.burst(.18 + og, f * .7, { to: 200, vol: .08 * q, q: .6, pan: -p * .5, at: at + .11 + og * .4, a: .02 });
  }
  const klik = (v = 1, p = 0) => Snd.burst(.018, 3300, { vol: .16 * v, q: 3, pan: p }), DZ = {
    pusty: () => klik(1.2), magW: (v, p) => { klik(v, p); Snd.burst(.05, 900, { vol: .12 * v, q: 2, pan: p, at: .03 }); }, magD: (v, p) => { Snd.burst(.03, 1500, { vol: .22 * v, q: 2, pan: p }); Snd.burst(.03, 2600, { vol: .16 * v, q: 3, pan: p, at: .05 }); }, zamek: (v, p) => { klik(v, p); Snd.burst(.03, 1900, { vol: .2 * v, q: 3, pan: p, at: .1 }); }, pompka: (v, p) => { Snd.burst(.05, 1300, { vol: .24 * v, q: 2, pan: p }); Snd.burst(.05, 1700, { vol: .26 * v, q: 2, pan: p, at: .16 }); }, luska: (v, p) => { for (let i = 0; i < 2; i++) Snd.note(rnd(3200, 5200), .05, { type: 'sine', vol: .022 * v, pan: p, at: .3 + i * .09 }); }, wyjmij: () => { Snd.burst(.07, 1500, { vol: .1, q: 1.4 }); klik(.8); },
    cialo: (v, p) => { Snd.burst(.07, 420, { ft: 'lowpass', vol: .55 * v, pan: p }); Snd.burst(.05, 1500, { vol: .1 * v, pan: p }); }, cios: (v, p) => { Snd.burst(.05, 700, { ft: 'lowpass', vol: .7 * v, pan: p }); Snd.note([[150, 0], [60, 1]], .09, { type: 'sine', vol: .4 * v, pan: p }); }, blacha: (v, p) => { Snd.note([[rnd(700, 1500), 0], [rnd(400, 700), 1]], .12, { type: 'square', vol: .05 * v, lp: 3200, pan: p }); Snd.burst(.04, 2600, { vol: .22 * v, q: 2, pan: p }); }, mur: (v, p) => { Snd.burst(.05, 1500, { vol: .2 * v, q: 1, pan: p }); }, rykoszet: (v, p) => Snd.note([[rnd(1800, 2600), 0], [rnd(700, 1100), 1]], .32, { type: 'sine', vol: .05 * v, pan: p }), swist: p => Snd.burst(.09, 3400, { to: 1300, vol: .2, q: 4, pan: p }), zamach: () => Snd.burst(.14, 700, { to: 1500, vol: .16, q: 1.4, a: .05 }), szklo: (v, p) => { for (let i = 0; i < 6; i++) Snd.note(rnd(2400, 6000), .09, { type: 'sine', vol: .05 * v, pan: p, at: Math.random() * .16 }); Snd.burst(.12, 4200, { ft: 'highpass', vol: .3 * v, pan: p }); },
  };

  // ---------- smugi pocisków i dziury po kulach ----------
  let smugi = null, dziury = null, di = 0; const SM = [], MX = new TH.Matrix4(), ZE = V(0, 0, 1), sc = V();
  function start(G) {
    g = G; S = G.S; const gm = new TH.BoxGeometry(1, 1, 1); smugi = new TH.InstancedMesh(gm, new TH.MeshBasicMaterial({ color: 0xffe3a0, transparent: true, opacity: .85, blending: TH.AdditiveBlending, depthWrite: false, fog: false }), 28); smugi.frustumCulled = false; smugi.count = 0; S.add(smugi);
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, 'rgba(8,8,10,1)'); gr.addColorStop(.28, 'rgba(20,18,18,.95)'); gr.addColorStop(.42, 'rgba(120,112,104,.75)'); gr.addColorStop(1, 'rgba(120,112,104,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); dziury = new TH.InstancedMesh(new TH.PlaneGeometry(1, 1), new TH.MeshBasicMaterial({ map: new TH.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), 90); dziury.frustumCulled = false; for (let i = 0; i < 90; i++) dziury.setMatrixAt(i, MX.makeScale(0, 0, 0)); S.add(dziury);
  }
  const smuga = (a, b, gr = .022) => { if (SM.length > 26) SM.shift(); const d = a.distanceTo(b); if (d < 2) return; SM.push({ a: a.clone(), k: b.clone().sub(a).normalize(), d, s: 0, gr }); };
  function dziura(x, y, z, nx, ny, nz, r = .09) { q1.setFromUnitVectors(ZE, p1.set(nx, ny, nz).normalize()); MX.compose(p2.set(x + nx * .012, y + ny * .012, z + nz * .012), q1, sc.set(r, r, r)); dziury.setMatrixAt(di, MX); di = (di + 1) % 90; dziury.instanceMatrix.needsUpdate = true; }
  function tick(dt) { let k = 0; for (let i = SM.length - 1; i >= 0; i--) { const s = SM[i]; s.s += 230 * dt; const p = Math.min(s.d, s.s), o = Math.max(0, s.s - 9); if (o >= s.d) { SM.splice(i, 1); continue; } const l = Math.max(.1, p - o); q1.setFromUnitVectors(ZE, s.k); MX.compose(p1.copy(s.a).addScaledVector(s.k, (p + o) / 2), q1, sc.set(s.gr, s.gr, l)); smugi.setMatrixAt(k++, MX); } smugi.count = k; if (k) smugi.instanceMatrix.needsUpdate = true; smugi.visible = k > 0; }
  // błysk u wylotu, dym i łuska
  function ognik(n, w) { const a = n.u.ak, P = lufa(n, V()), s = w.typ === 'krotka' ? .3 : w.sr ? .5 : .4, yaw = a.yaw, dx = Math.sin(yaw) * Math.cos(a.pitch), dy = Math.sin(a.pitch), dz = Math.cos(yaw) * Math.cos(a.pitch); Ogien.blysk(P.x + dx * .1, P.y + dy * .1, P.z + dz * .1, s, { life: .055, c: '#ffd27a' }); Ogien.blysk(P.x + dx * .3, P.y + dy * .3, P.z + dz * .3, s * .55, { life: .045, c: '#ffb14a' }); Ogien.dodaj(1, P.x + dx * .2, P.y, P.z + dz * .2, { vx: dx * 1.6, vz: dz * 1.6, vy: .5, s: .1, grow: .5, life: .7, c: '#c9c6c2', a: .3, op: 1.5 }); if (a.m && a.m.userData.d.w && !w.poj && a.id !== 'rewolwer') { const q = p1.set(...a.m.userData.d.w).applyMatrix4(a.m.matrixWorld); g.puff2(q.x, q.y, q.z, { vx: -Math.cos(yaw) * rnd(1, 2), vz: Math.sin(yaw) * rnd(1, 2), vy: rnd(1.6, 2.6), g: 10, s: .05, grow: 0, life: .75, c: '#d9a93a', a: 1 }); if (Math.random() < .5) DZ.luska(g.volOf(P.x, P.z, 14), g.panOf(P.x, P.z)); } return P; }
  // przeładowanie: a.prz to czas do końca, a.przP postęp 0..1
  function przeladuj(n, ile = 1) { const a = n.u.ak; if (!a || !a.w || a.prz > 0) return false; a.przC = a.w.prz * ile; a.prz = a.przC; a.przP = 0; const v = g.volOf(n.x, n.z, 18), p = g.panOf(n.x, n.z); if (!a.w.poj) DZ.magW(v, p); return true; }
  function czas(n, dt) { const a = n.u.ak; if (!a) return 0; if (a.cz > 0) a.cz -= dt; if (a.prz > 0) { const p0 = a.przP; a.prz -= dt; a.przP = cl(1 - a.prz / a.przC, 0, 1); const v = g.volOf(n.x, n.z, 18), p = g.panOf(n.x, n.z); if (p0 < .74 && a.przP >= .74) DZ.magD(v, p); if (a.prz <= 0) { a.prz = 0; if (!a.w.poj) DZ.zamek(v, p); return 1; } } return 0; }

  Object.assign(Gest, {
    rece(set, s) { const w = Math.sin(s.t * 5) * .04; set(3, -2.75 + w, 0, .3); set(4, -.5); set(5, -2.75 - w, 0, -.3); set(6, -.5); set(1, -.04); set(2, .1 + w, 0); },
    trup(set) { for (const i of [1, 2, 3, 4, 5, 6]) set(i, 0); },
    kaszel(set, s) { const w = Math.max(0, Math.sin(s.t * 9)) * (Math.sin(s.t * 1.7) > -.2 ? 1 : 0); set(1, .4 + w * .16); set(2, .25 + w * .1); set(5, -1.35, 0, .55); set(6, -1.95); set(3, -.3, 0, .1); set(4, -.5); },
    waz(set, s) { const w = Math.sin(s.t * 3) * .03; set(1, .1, -.15); set(2, 0, .15); set(3, -1.15 + w, 0, -.3); set(4, -.55); set(5, -.75 + w, 0, .15); set(6, -1.05); },
  });
  return { T, KOLEJ, MODEL, model, daj, zabierz, poza, cios, CIOSY, lufa, huk, DZ, start, tick, smuga, dziura, ognik, przeladuj, czas, angD };
})();
