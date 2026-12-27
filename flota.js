// Flota: motorówka, samolot i quad, którymi da się kierować.
// Quad jest zwykłym pojazdem silnika (sprężyny, opony). Łódź i samolot mają własny, prosty ruch: patrz lec() i fala().
const Flota = (() => {
  const TH = window.THREE, PI = Math.PI, cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), CZ = '#211f26', CH = '#c9cdd4'; let g = null, you = null, K = null, trz = { g: 0, d: 0 }, toT = -99;
  Object.assign(CARS, {
    motorowka: { hd: [6, 9, 8, .9], n: 'motorówkę', L: 2.8, top: 78, big: 1, seat: null }, slizgacz: { hd: [8, 9, 8, .9], n: 'skuter wodny', L: 2.7, top: 104, big: 1, seat: null },
    awionetka: { hd: [6, 9, 8, .9], n: 'samolot', L: 3.1, top: 150, big: 1, fly: 1, seat: null }, quad: { hd: [8.6, 13, 11.8, 1.15], n: 'quad', L: 1.2, top: 88, seat: [0, .99, -.3], size: LUDZ, lean: .3, r: 1.2, teren: 1 },
  });
  Silnik.pojazdy.DANE.quad = { masa: .5, srodek: .46, naped: '4', dol: .2, gora: .22, tlum: .36, przechyl: .26, strata: .9, bh: .55, wys: 1.15, szer: 1.34 };
  const KIND = { motorowka: 1, slizgacz: 1, awionetka: 1 };

  // ---------- quad: szerokie opony, błotniki, bagażniki i kierownica jak w motocyklu ----------
  function quad(k, col) {
    const F = { b: 5 }, C = { mt: 'chrom' }, M = { mt: 'metal' }, D = shade(col, .74), PL = '#2f2e35', R = .36, X = .5, zf = .7, zr = -.7; k.mt = { [col]: 'lakier', [D]: 'lakier', [CZ]: 0, [CH]: 'chrom', [PL]: 'plastik', '#3b3a42': 'skora' };
    k.rb(PL, .5, .22, 1.3, .06, 0, .52, 0); k.rb('#5a5d66', .4, .26, .5, .05, 0, .5, .02, M); for (const z of [zf, zr]) for (const s of [1, -1]) { pipe(k, CZ, [s * .2, .5, z * .72], [s * .44, .38, z], .032); pipe(k, CZ, [s * .2, .42, z * .55], [s * .44, .34, z], .026); pipe(k, CH, [s * .22, .78, z * .8], [s * .36, .42, z], .03, C); }
    for (const s of [1, -1]) for (const [z, h] of [[zf, .82], [zr, .84]]) k.add(hull('qblot' + (z > 0 ? 'p' : 't'), z > 0 ? [[.24, .62, .15, .57], [.42, .8, .19, .74], [.74, .84, .2, .78], [1.04, .72, .18, .66], [1.12, .62, .14, .57]] : [[-1.14, .66, .15, .6], [-1, .8, .19, .73], [-.68, .86, .2, .8], [-.36, .78, .18, .71], [-.24, .62, .14, .56]], { r: .04, n: 10, tuck: .02 }), col, s * X, 0, 0);
    k.add(hull('qmaska', [[.12, .9, .2, .6], [.34, .98, .25, .6], [.72, .93, .26, .62], [1.0, .84, .22, .62], [1.1, .74, .16, .62]], { r: .08, n: 12, tuck: .03 }), col); k.add(hull('qtyl', [[-1.02, .9, .2, .72], [-.86, .95, .24, .7], [-.5, .9, .24, .66], [-.3, .86, .2, .64]], { r: .06, n: 10, tuck: .02 }), col);
    k.add(hull('qsiodlo', [[-.86, 1.02, .16, .9], [-.62, 1.05, .2, .88], [-.24, .99, .18, .86], [.08, 1.01, .15, .88], [.2, .97, .1, .88]], { r: .06, n: 12, tuck: .02 }), '#3b3a42');
    for (const [z, y] of [[.86, 1.02], [-.98, 1.04]]) { for (const x of [-.34, 0, .34]) pipe(k, CZ, [x, y, z - .24], [x, y, z + .24], .016, { f: 1 }); for (const e of [-.24, 0, .24]) pipe(k, CZ, [-.38, y, z + e], [.38, y, z + e], .018, { f: 1 }); for (const x of [-.3, .3]) pipe(k, CZ, [x, y, z], [x * .7, y - .2, z], .018, { f: 1 }); }
    pipe(k, CZ, [-.3, .62, 1.2], [.3, .62, 1.2], .035); for (const s of [1, -1]) { pipe(k, CZ, [s * .3, .62, 1.2], [s * .16, .48, .92], .03); k.ball('#4a4550', [.11, .09, .06], s * .2, .8, 1.07, { n: 12 }); k.ball('#fff3b8', [.09, .07, .05], s * .2, .8, 1.095, { n: 12, f: 1 }); k.rb('#d8322a', .15, .07, .05, .02, s * .2, .84, -1.05, { f: 1 }); k.rb(CZ, .2, .04, .46, .015, s * .36, .4, -.02); }
    k.cyl(CH, .06, .6, -.26, .56, -.76, { r: [PI / 2 + .1, 0, 0], n: 14, t: 1.15, ...C }); k.cyl('#141317', .045, .61, -.26, .56, -.765, { r: [PI / 2 + .1, 0, 0], n: 12, f: 1 });
    pipe(k, CZ, [0, .9, .5], [0, 1.2, .38], .04, F); for (const s of [1, -1]) { pipe(k, CZ, [0, 1.2, .38], [s * .3, 1.27, .32], .024, F); pipe(k, PL, [s * .29, 1.27, .325], [s * .46, 1.27, .24], .036, F); pipe(k, CH, [s * .31, 1.25, .39], [s * .43, 1.24, .32], .01, { ...F, f: 1 }); } k.rb(col, .26, .12, .14, .04, 0, 1.25, .4, F); k.box('#8fd3ff', .12, .05, .01, 0, 1.29, .33, { ...F, f: 1 });
    // opony terenowe z wysokim bieżnikiem
    const at = [[X, R, zf, R], [-X, R, zf, R], [X, R, zr, R], [-X, R, zr, R]]; at.forEach(([x, y, z, r], i) => { const o = { b: i + 1 }, w = .3; k.add(G4.tyre(), '#26252b', x, y, z, { ...o, r: [0, 0, PI / 2], s: [r, w, r], mt: 'opona' }); for (let j = 0; j < 14; j++) { const a = j / 14 * 2 * PI; k.box('#34323a', w * .86, .05, r * .16, x, y + Math.cos(a) * r * .99, z + Math.sin(a) * r * .99, { ...o, r: [a, 0, 0], f: 1, mt: 'opona' }); } for (const s of [1, -1]) { k.cyl('#d5d8de', r * .55, .03, x + s * w * .4, y, z, { ...o, r: [0, 0, PI / 2], n: 18, f: 1, mt: 'metal' }); for (let j = 0; j < 4; j++) { const a = j * PI / 2; k.box(CZ, .035, r * .3, r * .1, x + s * w * .42, y + Math.cos(a) * r * .3, z + Math.sin(a) * r * .3, { ...o, r: [a, 0, 0], f: 1 }); } k.cyl(col, r * .14, .045, x + s * w * .43, y, z, { ...o, r: [0, 0, PI / 2], n: 10, f: 1 }); } });
    k.at = at; k.bones = [[-1, 0, 0, 0], ...at.map(a => [-1, a[0], a[1], a[2]]), [0, 0, 1, .46]]; const q = Math.hypot(.3, .12); k.two = { ax: [.3 / q, -.12 / q], piv: [1, .46], grip: [.4, 1.27, .27], foot: [.36, .43, .02] }; return k;
  }

  // ---------- łodzie ----------
  function lodz(kind, col) {
    const sl = kind === 'slizgacz', G = new TH.Group(), b = new TH.Group(); G.add(b); const k = memo('lodz5' + kind + col, () => {
      const q = new Kit(), D = shade(col, .72), bi = '#fbf6ea'; q.mt = { [col]: 'lakier', [D]: 'lakier', [bi]: 'lakier', [CH]: 'chrom', '#8a5b36': 'skora' }; const W = sl ? .84 : 1.02;
      q.add(hull('kad' + kind, [[-2.7, .5, W * .9, -.1], [-2, .5, W, -.22], [-.4, .52, W, -.26], [1, .6, W * .86, -.22], [2, .7, W * .52, -.06], [2.62, .78, W * .16, .3], [2.75, .8, W * .05, .48]], { r: .05, n: 26, tuck: .015, crown: -.02 }), bi);
      q.add(hull('kadb' + kind, [[-2.71, .3, W * .915, .06], [-2, .3, W * 1.015, .04], [-.4, .32, W * 1.015, .04], [1, .4, W * .88, .08], [2, .5, W * .54, .16], [2.62, .6, W * .18, .34], [2.78, .64, W * .06, .5]], { r: .02, n: 26, tuck: .002, crown: 0 }), col);
      q.add(hull('dziob' + kind, [[.75, .74, W * .84, .5], [1.2, .8, W * .78, .56], [1.9, .82, W * .54, .62], [2.5, .84, W * .2, .7], [2.68, .84, W * .07, .74]], { r: .06, n: 14, tuck: .02, crown: .05 }), bi); for (const s of [1, -1]) { q.rb(D, .1, .3, 3.4, .04, s * (W - .05), .62, -1); q.rb(CH, .03, .03, 3.4, .012, s * (W - .02), .78, -1, { f: 1, mt: 'chrom' }); } q.rb(D, W * 1.9, .3, .1, .04, 0, .62, -2.66);
      q.box('#b98a5a', W * 1.72, .03, 3.3, 0, .515, -.95, { mt: 'deski', f: 1 }); const fot = (x, z) => { q.rb('#8a5b36', .52, .16, .5, .06, x, .66, z); q.rb('#8a5b36', .52, .5, .14, .06, x, .92, z - .28, { r: [-.15, 0, 0] }); q.rb(bi, .54, .05, .15, .02, x, 1.17, z - .32); }; fot(sl ? 0 : .42, -.55); if (!sl) { fot(-.42, -.55); q.rb('#8a5b36', W * 1.5, .16, .5, .06, 0, .66, -1.75); q.rb('#8a5b36', W * 1.5, .42, .13, .05, 0, .88, -2.04, { r: [-.12, 0, 0] }); }
      q.rb(D, W * 1.62, .34, .3, .08, 0, .82, .66); q.box('#1f242c', .34, .16, .02, sl ? 0 : .42, .9, .5, { r: [-.25, 0, 0], f: 1 }); q.add(G3.ring(.13, 2 * PI, 18), '#2b2930', sl ? 0 : .42, .98, .36, { s: .17, r: [-.35, 0, 0] }); pipe(q, '#2b2930', [sl ? 0 : .42, .98, .36], [sl ? 0 : .42, .86, .56], .03);
      q.box('#9fd0e6', W * 1.5, .42, .03, 0, 1.12, .84, { r: [-.55, 0, 0], mt: 'szkloc', f: 1 }); pipe(q, CH, [-W * .76, 1.29, .73], [W * .76, 1.29, .73], .018, { f: 1, mt: 'chrom' });
      // silnik zaburtowy, reling i światła
      q.rb(CZ, .4, .52, .5, .1, 0, 1, -2.9, { mt: 'plastik' }); q.rb(col, .42, .1, .52, .04, 0, 1.12, -2.9); q.rb(CZ, .16, .9, .24, .05, 0, .3, -2.92); q.cyl(CH, .09, .3, 0, -.12, -2.95, { r: [PI / 2, 0, 0], n: 12, mt: 'chrom' });
      if (!sl) { for (const s of [1, -1]) { pipe(q, CH, [s * W * .74, .78, 1.05], [s * W * .72, 1.12, 1.1], .016, { f: 1, mt: 'chrom' }); pipe(q, CH, [s * W * .72, 1.12, 1.1], [s * W * .2, 1.2, 2.45], .018, { f: 1, mt: 'chrom' }); pipe(q, CH, [s * W * .46, .82, 1.9], [s * W * .45, 1.16, 1.86], .015, { f: 1, mt: 'chrom' }); } pipe(q, CH, [-W * .2, 1.2, 2.45], [W * .2, 1.2, 2.45], .018, { f: 1, mt: 'chrom' }); } else { q.rb(D, .1, .34, .6, .03, .5, 1, -2.3); q.rb(D, .1, .34, .6, .03, -.5, 1, -2.3); q.rb(D, 1.5, .07, .5, .03, 0, 1.2, -2.35, { r: [.12, 0, 0] }); }
      q.ball('#e5483a', .05, -W * .3, .84, 2.2, { n: 8, f: 1 }); q.ball('#59d071', .05, W * .3, .84, 2.2, { n: 8, f: 1 }); return q; });
    b.add(still(k, Mat.inkFine)); const x = sl ? 0 : .42, kk = LUDZ * .94, u = { kind: 'draw', car: kind, len: 2.75, wd: sl ? .9 : 1.08, h: 1, wl: .1, spec: CARS[kind], nad: b, lodz: 1, sterowa: 1, col, miejsce: [x, .74 + .14 - 1.1 * kk + .06, -.52], skala: kk, pasazer: sl ? null : [[-.42, .74 + .14 - 1.1 * kk + .06, -.52], [.4, .74 + .14 - 1.1 * kk + .06, -1.7], [-.4, .74 + .14 - 1.1 * kk + .06, -1.7]], kier: [x, .98, .36, .17, -.35] }; G.userData = u; return G;
  }

  // ---------- samolot: dwupłatowiec z otwartą kabiną ----------
  function samolot(col) {
    const G = new TH.Group(), b = new TH.Group(); G.add(b); const k = memo('samolot5' + col, () => {
      const q = new Kit(), D = shade(col, .74), bi = '#fbf6ea'; q.mt = { [col]: 'lakier', [D]: 'lakier', [bi]: 'lakier', [CH]: 'chrom', '#8a5b36': 'skora' };
      q.add(hull('kadl5', [[-3.05, 1.42, .08, 1.24], [-2.2, 1.46, .24, 1.0], [-1, 1.52, .42, .78], [.4, 1.56, .5, .7], [1.6, 1.52, .5, .74], [2.05, 1.42, .44, .82]], { r: .2, n: 26, tuck: .05, crown: .05 }), col); q.cyl(CH, .46, .34, 0, 1.12, 2.16, { r: [PI / 2, 0, 0], n: 24, t: .9, mt: 'metal' }); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; q.cyl('#4b4e57', .075, .26, Math.sin(a) * .33, 1.12 + Math.cos(a) * .33, 2.26, { r: [0, 0, -a], n: 9, mt: 'metal' }); } q.ball('#2b2930', [.2, .2, .1], 0, 1.12, 2.34, { n: 14 });
      for (const s of [1, -1]) q.rb(bi, .012, .12, 3.2, .005, s * .5, 1.2, .1, { f: 1 });
      // płaty z rozpórkami
      const plat = (y, sp, z, c) => { q.add(geo('plat5' + sp, () => { const P = [], I = [], pr = [[-.62, 0], [-.3, .07], [.1, .115], [.45, .09], [.62, .02], [.45, -.03], [0, -.02]], n = pr.length, N = 12; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, e = Math.sqrt(Math.max(.02, 1 - Math.pow(Math.abs(u), 7))); for (const [c1, h] of pr) P.push(u * sp, h * e + Math.abs(u) * .1, c1 * (.55 + .45 * e)); } for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) { const a = i * n + j, d = i * n + (j + 1) % n, e = a + n, f = d + n; I.push(a, d, e, d, f, e); } const g3 = new TH.BufferGeometry(); g3.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g3.setIndex(I); g3.computeVertexNormals(); return g3; }), c, 0, y, z); };
      plat(2.62, 4.3, .55, col); plat(.84, 3.7, .3, col); for (const s of [1, -1]) { for (const z of [.95, .1]) { pipe(q, bi, [s * 2.7, .92, z - .2], [s * 2.9, 2.7, z + .05], .035); pipe(q, bi, [s * .42, 1.5, z], [s * .55, 2.64, z + .05], .032); } pipe(q, '#8b8f98', [s * .5, 1.5, .5], [s * 2.8, 2.66, .5], .01, { f: 1 }); pipe(q, '#8b8f98', [s * 2.7, .92, .4], [s * .55, 2.6, .5], .01, { f: 1 }); q.rb(bi, .7, .13, 1.26, .02, s * 3.5, 2.71, .55, { f: 1 }); q.rb(bi, .6, .13, 1.26, .02, s * 3.0, .92, .3, { f: 1 }); }
      // ogon
      q.rb(col, 2.5, .08, .74, .04, 0, 1.36, -2.75); q.rb(bi, 2.52, .07, .22, .03, 0, 1.36, -3.1); q.rb(col, .08, 1, .62, .035, 0, 1.86, -2.78, { r: [-.22, 0, 0] }); q.rb(bi, .07, .96, .3, .03, 0, 1.86, -3.16, { r: [-.1, 0, 0] });
      // kabina: brzeg ze skóry, wiatrochron, fotel i zegary
      q.rb('#231f26', .66, .1, 1, .05, 0, 1.55, -.35, { f: 1 }); q.add(G3.ring(.09, 2 * PI, 24), '#8a5b36', 0, 1.6, -.35, { r: [PI / 2, 0, 0], s: [.36, .54, .6] }); q.rb('#8a5b36', .5, .55, .12, .05, 0, 1.68, -.8, { r: [-.12, 0, 0] }); q.box('#9fd0e6', .6, .3, .02, 0, 1.76, .22, { r: [-.6, 0, 0], mt: 'szkloc', f: 1 });
      // podwozie
      for (const s of [1, -1]) { pipe(q, CZ, [s * .3, .8, .95], [s * .85, .36, 1.05], .045); pipe(q, CZ, [s * .3, .8, .5], [s * .85, .36, 1.05], .03); q.add(hull('owiew5', [[-.42, .42, .06, .2], [-.1, .56, .13, .16], [.2, .54, .13, .16], [.4, .4, .06, .24]], { r: .06, n: 8, tuck: .02 }), col, s * .92, 0, 1.05); q.cyl('#26252b', .3, .16, s * .92, .3, 1.05, { r: [0, 0, PI / 2], n: 18, mt: 'opona' }); } pipe(q, CZ, [0, 1.2, -2.7], [0, .5, -2.95], .04); q.cyl('#26252b', .13, .08, 0, .42, -2.98, { r: [0, 0, PI / 2], n: 12, mt: 'opona' });
      q.ball('#e5483a', .07, -4.3, 2.76, .55, { n: 8, f: 1 }); q.ball('#59d071', .07, 4.3, 2.76, .55, { n: 8, f: 1 }); return q; });
    b.add(still(k, Mat.inkFine)); const pr = memo('smiglo5', () => { const q = new Kit(); q.rb('#7a4f2c', .15, 2, .06, .025, 0, 0, 0, { mt: 'drewno' }); for (const e of [1, -1]) q.rb('#ffcf33', .16, .22, .065, .02, 0, e * .9, 0); q.ball(CH, [.13, .13, .18], 0, 0, .06, { n: 12, mt: 'chrom' }); return q; }), m = still(pr, Mat.inkFine); m.position.set(0, 1.12, 2.42); b.add(m); const kk = LUDZ * .9; b.rotation.x = -.13; b.position.y = -.02;
    G.userData = { kind: 'draw', car: 'awionetka', len: 3, wd: 1.6, h: 2.6, spec: CARS.awionetka, nad: b, plat: 1, sterowa: 1, col, smiglo: [m, 'z', 31], miejsce: [0, 1.3 - 1.1 * kk + .1, -.42], skala: kk, kier: [0, 1.5, .0, .15, -.3] }; return G;
  }
  const model = (kind, col) => kind === 'awionetka' ? samolot(col) : lodz(kind, col);

  // kierowca siedzi w kabinie, a dłonie leżą na kole sterowym
  function sit(r, H = g.hero, m) {
    const u = r.g.userData, p = m || u.miejsce; u.nad.add(H.g); H.g.visible = true; const cz = H.u.kind === 'human', s = cz ? u.skala : .6; H.g.scale.setScalar(s); H.g.position.set(...p); if (!cz) H.g.position.y += .5; H.g.rotation.set(0, 0, 0);
    if (cz) { if (m) H.u.grip = null; else { const [x, y, z, R] = u.kier; H.u.grip = [1, -1].map(e => new TH.Vector3((x + e * R - p[0]) / s, (y + .03 - p[1]) / s, (z - p[2]) / s)); } }
  }

  // ---------- lot samolotu: rozbieg, wznoszenie, zakręt z przechyłem, przeciągnięcie i lądowanie ----------
  const VS = 14.5, plynnie = (a, b, k) => a + (b - a) * Math.min(1, k);
  function lec(r, dt, we) {
    const lvl = K.lvl('latanie'), z0 = Math.max(0, World.y(r.x, r.z)), lata = r.alt > 1e-4, vm = r.g.userData.spec.top / 3.6 * (1 + .012 * (lvl - 1)), k = g.keys, gora = we.idle ? 0 : trz.g || k.has('Space') ? 1 : 0, dol = we.idle ? 0 : trz.d || k.has('KeyC') || k.has('ShiftLeft') ? 1 : 0; if (r.ab === undefined || !lata) r.ab = z0;
    r.vy ||= 0; const gaz = we.gaz && r.siln, ham = we.ham; r.st += (we.skret - r.st) * Math.min(1, dt * 5);
    if (gaz) r.v += r.v < vm ? (lata ? 4.6 : 7.2) * dt * (1.1 - .7 * r.v / vm) : -dt; else r.v -= (lata ? .9 + r.v * .03 : 1.4 + r.v * .05) * dt; if (ham) r.v -= (lata ? 5 : 9) * dt; r.v = Math.max(lata ? 6 : ham && r.v < .3 ? -2.5 : 0, r.v);
    const nosi = cl((r.v - VS * .82) / (VS * .3), 0, 1), chce = gora ? 8.5 + lvl * .25 : dol ? -8 : gaz ? 0 : -1.6; let vy; if (lata) { vy = chce * nosi - (1 - nosi) * 11; if (r.ab > 105) vy = Math.min(vy, (112 - r.ab) * .8); r.vy = plynnie(r.vy, vy, dt * 1.9); if (gora) r.v -= 1.1 * dt; if (dol) r.v += 1.6 * dt; if (nosi < .35 && r.alt > 5 && g.T - (r.przT || -9) > 4) { r.przT = g.T; g.say('Za wolno! Dodaj gazu i opuść nos.', 2600); } }
    else { r.vy = gora && r.v > VS ? 3 : 0; if (r.vy) { Snd.jump(); g.T - toT > 20 && (toT = g.T, K.toast('Lecisz!')); } }
    r.ab += r.vy * dt; let alt = r.ab - z0;
    if (alt <= 0 && (lata || r.vy < 0)) { // przyziemienie
      const vz = -r.vy, woda = World.wet(r.x, r.z) && !g.deck(r.x, r.z); if (woda) { r.v *= Math.exp(-dt * 3); if (lata) { Snd.splash(); g.splash(r.x, r.z, 20); if (vz > 3) g.hurt(r, vz * 2); } } else if (vz > 6.5) { g.hurt(r, vz * 1.9); Snd.crash(vz); g.trzes(.4); g.dust(r.x, z0, r.z, '#e9dcc0', 10, 1.4); r.vy = 1.4; r.ab = z0 + .06; r.lad = 'twarde'; ladT(r, vz); return kon(r, .06, dt); } else if (lata) { Snd.land(); g.dust(r.x, z0, r.z, '#fff', 6, 1); ladT(r, vz); } alt = 0; r.ab = z0; r.vy = 0; }
    r.h += r.st * dt * (lata ? .62 + .03 * lvl : 1.35 * cl(r.v / 6, -1, 1) * (1 - .5 * cl(r.v / 30, 0, 1))); kon(r, alt, dt);
  }
  let lad = { t: -9, vz: 0 }; const ladT = (r, vz) => { lad = { t: g.T, vz, x: r.x, z: r.z, h: r.h }; };
  function kon(r, alt, dt) { r.alt = Math.max(0, alt); r.up = r.alt; const l = r.alt > .02; r.fP = plynnie(r.fP || 0, l ? -cl(r.vy * .045, -.4, .42) : 0, dt * 3); r.fR = plynnie(r.fR || 0, l ? -r.st * .62 : 0, dt * 2.6); }
  function uloz(r, y) { const u = r.g.userData, l = cl((r.alt || 0) / 1.2, 0, 1); r.g.position.y = y; r.g.rotation.set(r.fP || 0, r.h, r.fR || 0, 'YXZ'); u.nad.rotation.x = -.13 * (1 - Math.max(l, cl(r.v / 12, 0, 1))); }

  // ---------- łódź na wodzie: dziób idzie w górę przy gazie, burta kładzie się w zakręcie, za rufą zostaje kilwater ----------
  function fala(r, dt, gaz) {
    const u = r.g.userData, q = Math.abs(r.v), n = u.nad, T = g.T, na = World.wet(r.x, r.z), sk = cl(q / 9, 0, 1); r.fP = plynnie(r.fP || 0, na ? -cl(q * .017 * (gaz ? 1.25 : .7), 0, .24) + Math.sin(T * 5.2 + r.x) * .02 * sk + Math.sin(T * 1.6) * .015 : 0, dt * 3); r.fR = plynnie(r.fR || 0, na ? -(r.st || 0) * .32 * sk + Math.sin(T * 1.3 + 1) * .025 : 0, dt * 4); n.rotation.set(r.fP, 0, r.fR); n.position.y = na ? Math.sin(T * 1.7 + r.hx) * .035 + sk * .12 + Math.abs(Math.sin(T * 5.2)) * .05 * sk : 0;
    if (na && q > 2 && (u.kw = (u.kw || 0) - dt) < 0) { u.kw = .05; const s = Math.sin(r.h), c = Math.cos(r.h); for (const e of [1, -1]) g.puff2(r.x - s * 2.6 + c * e * .5, .2, r.z - c * 2.6 - s * e * .5, { vx: c * e * (1 + sk) - s, vz: -s * e * (1 + sk) - c, vy: .5 + sk, s: .4 + sk * .4, grow: 1.5, life: 1 + sk * .6, c: '#f4fdff', a: .75 }); if (q > 8) for (const e of [1, -1]) g.puff2(r.x + s * 1.3 + c * e * .9, .3, r.z + c * 1.3 - s * e * .9, { vx: c * e * 2.4 + s * r.v * .4, vz: -s * e * 2.4 + c * r.v * .4, vy: 1.7, s: .25, grow: .5, life: .5, k: 0, c: '#eafaff', a: .8 }); }
  }
  // łódź nie wjeżdża na ląd: odbija się od brzegu
  function brzeg(r, nx, nz, ox, oz, h0) {
    const u = r.g.userData; if (!u.sterowa || !g.inWater(ox, oz)) return null; const L = 2.35, pk = (x, z, h) => { const s = Math.sin(h), c = Math.cos(h); return [[x, z], [x + s * L, z + c * L], [x - s * L, z - c * L]].map(p => g.inWater(...p)); }, stare = pk(ox, oz, h0), wolno = (x, z, h) => pk(x, z, h).every((w, i) => w || !stare[i]);
    const inne = (x, z) => g.rides.some(o => o !== r && o.g.userData.lodz && Math.hypot(o.x - x, o.z - z) < 3.1 && Math.hypot(o.x - ox, o.z - oz) > Math.hypot(o.x - x, o.z - z)); if (wolno(nx, nz, r.h) && !inne(nx, nz)) return [nx, nz]; if (wolno(nx, nz, h0) && !inne(nx, nz)) { r.h = h0; return [nx, nz]; }
    const v = Math.abs(r.v); for (const [x, z] of [[nx, oz], [ox, nz]]) if (wolno(x, z, r.h) && !inne(x, z)) { r.v *= .95; return [x, z]; } r.h = h0; if (v > 3) { Snd.crash(v * .6); g.trzes(Math.min(.3, v * .025)); g.splash(nx, nz, 10); } r.v *= -.3; return [ox, oz];
  }

  // miejsce na własną łódź albo samolot: najbliższa wolna przystań lub stanowisko na lotnisku
  function postoj(k, id) { const J = World.LAKE.jezioro[0], Q = World.LAKE.plaza[0], w = (i, j, [x, z, r], a) => [i * TILE + x + Math.sin(a) * (r - 3.4), j * TILE + z + Math.cos(a) * (r - 3.4), a + PI / 2], L = k === 'awionetka' ? [[-92, -494, PI], [-60, -500, PI / 2], [-40, -506, PI / 2]] : [[508.4, 535.9, 0], [508.4, 556, 0], w(0, 1, J, -1.9), w(1, 2, Q, -1.9)]; const W = L.filter(q => !g.rides.some(r => r.own !== id && Math.hypot(r.x - q[0], r.z - q[1]) < 4.5)), q = (W.length ? W : L).sort((a, b) => Math.hypot(a[0] - you.x, a[1] - you.z) - Math.hypot(b[0] - you.x, b[1] - you.z))[0]; return { x: q[0], z: q[1], h: q[2] }; }

  // schodzenie z łodzi: na pomost, a jak go nie ma, do wody
  function zejdz(r) { for (let R = 2; R < 5; R += .5) for (let i = 0; i < 16; i++) { const a = r.h + PI / 2 + i * .39, x = r.x + Math.sin(a) * R, z = r.z + Math.cos(a) * R; if (g.deck(x, z) && g.free(x, z, .45, r)) return [x, z]; } for (let R = 2.4; R < 5.5; R += .5) for (let i = 0; i < 16; i++) { const a = r.h + PI / 2 + i * .39, x = r.x + Math.sin(a) * R, z = r.z + Math.cos(a) * R; if (!World.wet(x, z) && g.free(x, z, .5, r)) return [x, z]; } return null; }
  function trzymaj(id, k) { const b = g.$(id), w = () => trz[k] = 0; b.addEventListener('pointerdown', () => { const r = you.car; if (r && r.g.userData.plat && (k === 'g' || r.alt > .5)) trz[k] = 1; }); for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, w); addEventListener('blur', w); }

  // ---------- gdzie stoją ----------
  function buduj(B) {
    const t = B.t, kd = t.kind, P = ['#e5483a', '#3f8fd2', '#ffc93c', '#2f9e8a', '#8e5aa8'];
    if (kd === 'port') { B.ride('motorowka', '#e5483a', 60.4, 77.4, 0, ''); B.ride('motorowka', '#3f8fd2', 60.4, 98.4, 0, ''); B.ride('slizgacz', '#ffc93c', 34.5, 88, PI / 2, ''); }
    else if (/^(jezioro|plaza)$/.test(kd)) { const [x, z, r] = World.LAKE[kd][0], a = -2.4; B.ride('motorowka', kd === 'plaza' ? '#2f9e8a' : '#f08a24', x + Math.sin(a) * (r - 3.4), z + Math.cos(a) * (r - 3.4), a + PI / 2, ''); if (kd === 'plaza') B.ride('slizgacz', '#e85f8e', x + Math.sin(a + .3) * (r - 3.4), z + Math.cos(a + .3) * (r - 3.4), a + .3 + PI / 2, ''); }
    if (kd === 'lotnisko') { const k = B.k; B.plyta(-61, -58, 86, 13.6); B.plyta(62, -58, 84, 20); B.plyta(-84, -45, 16, 12); k.box('#6b6972', 14, .1, 11.4, -84, .06, -46, {}); for (let i = 0; i < 9; i++) B.pusto(-100 + i * 10, -58, 8.6); B.pusto(-84, -47, 6); B.pusto(-76, -46, 7); k.box('#5f5d66', 86, .1, 13, -61, .07, -58, {}); for (let i = 0; i < 9; i++) k.box('#fffaf0', 5, .12, .6, -98 + i * 9, .075, -58, { f: 1 }); for (const e of [-6, 6]) k.box('#fffaf0', 85, .12, .25, -61, .075, -58 + e, { f: 1 }); for (let i = 0; i < 12; i++) for (const e of [-6.9, 6.9]) k.ball('#ffd23f', .14, -101 + i * 7.6, .2, -58 + e, { n: 8, f: 1 }); // pas aeroklubu
      k.cyl('#fffaf0', .07, 5, -101, 2.5, -48, { n: 8 }); B.round(-101, -48, .2); for (let i = 0; i < 4; i++) k.cyl(i % 2 ? '#fffaf0' : '#e5483a', .34 - i * .06, .5, -100.7 + i * .5, 4.85 - i * .06, -48, { r: [0, 0, PI / 2 + .1], n: 12 }); B.board('AEROKLUB', -84, 5.4, -40.4, PI, 8); k.box('#c9552f', 20, 5, 9, -84, 2.5, -35.8, { mt: 'cegla' }); k.cyl('#6f7681', 5.1, 20.6, -84, 4.2, -35.8, { r: [0, 0, PI / 2], n: 28, mt: 'metal' }); k.box('#2c3038', 13, 4.4, .2, -84, 2.2, -40.4, { f: 1 }); B.solid(-84, -35.8, 20, 9, 0, 6.5);
      B.ride('awionetka', '#e5483a', -97, -58, PI / 2, ''); B.ride('awionetka', '#3f8fd2', -76, -45.6, PI, ''); }
    if (/^(farma|gory|pustynia|dzungla|wies)$/.test(kd)) for (let i = 0; i < 40; i++) { const s = B.pick([-1, 1]), x = s * 12.5, z = B.rn(20, 80) * B.pick([-1, 1]); if (!B.ok(x, z, 2.4) || Math.abs(World.y(t.x + x, t.z + z) - World.y(t.x + x + 2, t.z + z)) > .5) continue; B.ride('quad', P[(t.i + t.j + 9) % 5], x, z, 0, ''); break; }
  }
  return Nowe.dodaj('flota', {
    KIND, model, quad, sit, lec, uloz, fala, brzeg, zejdz, postoj, buduj, trz, init(api) { g = api; you = g.you; K = Life.kit; trzymaj('jump', 'g'); trzymaj('act', 'd'); }, get lad() { return lad; },
    tick(dt) { for (const r of g.rides) { const u = r.g.userData; if (u.lodz && u.sterowa && r !== you.car && u.nad && Math.abs(r.x - you.x) < 90 && Math.abs(r.z - you.z) < 90) { r.v = (r.v || 0) * Math.exp(-dt); fala(r, dt, 0); } } },
  });
})();
