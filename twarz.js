// Realistyczna głowa: czaszka, szczęka, kości policzkowe, nos, usta, uszy i oczy z powiekami. Kształt powstaje z „mięśni” (silnik/skora.js).
// Układ głowy: środek czaszki w zerze, czubek .565, broda -.565, oczy .035, usta -.275, przód w stronę +z. Jedna jednostka to około 20 cm.
const Twarz = (() => {
  const TH = window.THREE, PI = Math.PI, ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, G = {}, RGB = c => { const q = new TH.Color(c); return [q.r, q.g, q.b]; }, mie = (a, b, t) => '#' + new TH.Color(a).lerp(new TH.Color(b), t).getHexString();
  const E = (x, y, z, rx, ry, rz, k, m) => ({ e: [x, y, z], r: [rx, ry, rz], k, o: 2, minus: m ? 1 : 0 }), C = (a, b, r0, r1, k, sx = 1, sz = 1) => ({ a, b, r0, r1, k, o: 2, sx, sz });
  // typy urody: sz szczęka, br broda, no szerokość nosa, nd długość nosa, gr garbek, po policzki, ck czoło, us pełność ust, ok wielkość oczu
  const TYP = {
    m: [{ sz: 1.06, br: 1.1, no: 1, nd: 1, gr: 1, po: 1, ck: 1, us: .9, ok: 1 }, { sz: 1.18, br: 1.25, no: 1.14, nd: 1.05, gr: 1.2, po: .92, ck: 1.05, us: .95, ok: .95 }, { sz: .94, br: 1, no: .92, nd: 1.12, gr: 1.5, po: 1.1, ck: .97, us: .8, ok: .97 }, { sz: 1.1, br: 1.05, no: 1.3, nd: .95, gr: .8, po: 1.1, ck: 1, us: 1.2, ok: 1 }],
    k: [{ sz: .82, br: .78, no: .84, nd: .92, gr: .7, po: 1.08, ck: .96, us: 1.2, ok: 1.08 }, { sz: .9, br: .85, no: .95, nd: .96, gr: .8, po: 1.16, ck: .98, us: 1.35, ok: 1.06 }, { sz: .76, br: .74, no: .8, nd: 1, gr: 1, po: 1, ck: 1, us: 1.05, ok: 1.12 }],
    d: [{ sz: .84, br: .7, no: .82, nd: .74, gr: .4, po: 1.15, ck: 1.05, us: 1, ok: 1.2 }, { sz: .9, br: .74, no: .9, nd: .7, gr: .4, po: 1.22, ck: 1.06, us: 1.05, ok: 1.16 }] };
  const hasz = p => { let h = 7; for (const c of `${p.skin}${p.hair}${p.top}${p.leg}${p.style}`) h = h * 31 + c.charCodeAt(0) >>> 0; return h; };
  const typ = (p, t) => { const L = TYP[t], c = RGB(p.skin), ciemny = c[0] + c[1] + c[2] < 1.45; let i = hasz(p) % L.length; if (t === 'm' && ciemny) i = 3; if (t === 'k' && ciemny) i = 1; return [L[i], t + i]; };
  function miesnie(v, t) {
    const d = t[0] === 'd', nb = -.135 * v.nd; return [
      E(0, .13, -.07, .4 * v.ck, .435, .475, .1), E(0, .17, .08, .345 * v.ck, .33, .355, .1), E(0, -.12, .13, .3 * (d ? 1.06 : 1), .3, .29, .1), E(.13, -.24, .17, .15 * (.6 + .4 * v.sz), .16, .2, .1),
      C([0, -.43, .255], [.19 * v.sz, d ? -.27 : -.32, .0], .115, .1, .1), E(0, d ? -.44 : -.475, .3, .12 * v.br, .08, .09, .1), E(.215 * (.7 + .3 * v.po), -.1, .285, .08 * v.po, .06, .088, .12),
      C([.03, .138, .4], [.25, .128, .285], (d ? .03 : t[0] === 'k' ? .034 : .044), .032, .05), E(0, -.27, .335, .15, .115, .088, .06), E(.158, .03, .475, .08, .055, .085, .06, 1),
      C([0, .1, .4], [0, nb + .045, .462 + .012 * v.gr], .03 * v.no, .036 * v.no, .045), E(0, nb, .492 + .012 * v.nd, .044 * v.no, .04, .046, .035), E(.041 * v.no, nb - .012, .452, .028 * v.no, .028, .042, .03), E(.023 * v.no, nb - .048, .486, .013 * v.no, .015, .021, .01, 1)];
  }
  // zostawia tylko ścianki, które widać: płaska zaślepka cięcia znika
  function bezDenka(g, os, w) { const p = g.p, I = [], e = 1e-3; for (let i = 0; i < g.i.length; i += 3) { let n = 0; for (let j = 0; j < 3; j++) if (Math.abs(p[g.i[i + j] * 3 + os] - w) < e) n++; if (n < 3) I.push(g.i[i], g.i[i + 1], g.i[i + 2]); } g.i = I; return g; }
  // przesuwa powierzchnię o h(x, y, z) wzdłuż normalnej i poprawia cieniowanie: fałdy materiału, pasma włosów
  function faluj(g, h, e = .006, cien = 1) {
    if (g.fal) return g; g.fal = 1; const p = g.p, n = g.n; for (let i = 0; i < g.c * 3; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2], d = h(x, y, z), a = (h(x + e, y, z) - d) / e * cien, b = (h(x, y + e, z) - d) / e * cien, c = (h(x, y, z + e) - d) / e * cien, q = a * n[i] + b * n[i + 1] + c * n[i + 2]; let X = n[i] - a + q * n[i], Y = n[i + 1] - b + q * n[i + 1], Z = n[i + 2] - c + q * n[i + 2]; const l = Math.hypot(X, Y, Z) || 1; p[i] += n[i] * d; p[i + 1] += n[i + 1] * d; p[i + 2] += n[i + 2] * d; n[i] = X / l; n[i + 1] = Y / l; n[i + 2] = Z / l; } return g;
  }
  const przod = (v, kl) => G['p' + kl] ||= bezDenka(Skora.siatka(miesnie(v, kl), { krok: .033, ky: 1.05, k: .06, bw: 0, ciecia: [[0, 0, -1, -.045]] }), 2, .045);
  const tyl = (v, kl) => G['t' + kl] ||= bezDenka(Skora.siatka(miesnie(v, kl).slice(0, 6), { krok: .075, ky: 1.05, k: .06, bw: 0, ciecia: [[0, 0, 1, .055]] }), 2, .055);
  const ucho = () => G.ucho ||= Skora.siatka([E(.4, 0, -.04, .02, .085, .05, .02), ...[[.405, -.03, .005], [.42, .06, .0], [.432, .098, -.045], [.436, .06, -.095], [.425, -.02, -.085], [.405, -.085, -.04]].map((p, i, L) => i ? C(L[i - 1], p, .0135, .0135, .012) : E(.4, -.075, -.03, .014, .026, .022, .02))], { krok: .024, ky: 1.1, k: .012, bw: 0 });
  const usta = (v, kl, z) => G['u' + kl] ||= Skora.siatka([C([.012, -.262, z(.012, -.262) - .006], [.088, -.277, z(.088, -.277) - .008], .017 * v.us, .006, .008, 1, 1), E(.018, -.256, z(.018, -.256) - .006, .024, .012 * v.us, .012, .01), C([0, -.298, z(0, -.298) - .008], [.07, -.286, z(.07, -.286) - .006], .021 * v.us, .007, .01, 1, 1), { ...C([0, -.2785, z(0, -.279) + .026], [.1, -.28, z(.1, -.28) + .02], .009, .009, .004), minus: 1 }], { krok: .0165, ky: .8, k: .006, bw: 0 });
  // powieka: czasza kuli o połowie kąta w; brzeg przebiega jak u człowieka i schodzi się w kącikach
  const kat = (e, bok = 62) => { const c = Math.cos(bok * PI / 180), r = e * PI / 180, T = Math.atan2(c - Math.cos(r), Math.sin(r)), t = T < 0 ? T + PI : T; return [t, t - r]; };
  const czasza = (r, w, n = 14, m = 7) => geo('czasza' + [r, w, n, m], () => new TH.SphereGeometry(r, n, m, 0, 2 * PI, 0, w));

  // k: model, S: skóra, H: włosy, f: kobieta, dz: dziecko, y0: wysokość środka głowy
  function glowa(k, p, S, H, f, dz, y0) {
    const [v, kl] = typ(p, dz ? 'd' : f ? 'k' : 'm'), w = { b: 2 }, s0 = RGB(S), jasna = s0[0] + s0[1] + s0[2] > 1.7, rum = RGB(mie(S, jasna ? '#d2604e' : '#8a3a2a', .5)), M = Skora.przygotuj(miesnie(v, kl), .06), Z = (x, y) => Skora.doPow(M, x, y, 0, 0, 0, 1), h = hasz(p), zar = !f && !dz ? [.0, .16, .28, .1][h >> 3 & 3] * (p.beard || p.old ? .6 : 1) : 0, wl = RGB(mie(H, '#4a5058', .45)), ciem = mie(S, '#4a2217', .42), stary = p.old ? 1 : 0;
    const barwa = (x, y, z, nx, ny, nz) => { const X = Math.abs(x), Y = y - y0; let c = 1 - .2 * ss(-.4, -.56, Y) * ss(-.1, -.8, ny) - .14 * Math.exp(-(((X - .16) / .085) ** 2 + ((Y - .04) / .06) ** 2)) - .07 * Math.exp(-(((X - .15) / .06) ** 2 + ((Y + .045) / .025) ** 2)) - (.05 + stary * .1) * Math.exp(-(((X - .11 - (-.13 - Y) * .25) / .02) ** 2)) * ss(-.12, -.16, Y) * ss(-.28, -.23, Y) - .1 * Math.exp(-((X / .08) ** 2 + ((Y + .335) / .018) ** 2)) - stary * .05 * Math.sin(Y * 90) * ss(.2, .25, Y) * ss(.36, .3, Y) * (z > .2 ? 1 : 0), r = (f || dz ? .34 : .2) * Math.exp(-(((X - .235) / .09) ** 2 + ((Y + .11) / .075) ** 2)) + .24 * Math.exp(-((X / .06) ** 2 + ((Y + .135 * v.nd) / .05) ** 2)) * ss(.42, .48, z) + .1 * ss(.34, .4, X) * ss(.1, -.02, Math.abs(Y)); const b = zar * ss(-.17, -.27, Y + X * -.12) * ss(-.12, .02, z) * (1 - .7 * Math.exp(-((X / .1) ** 2 + ((Y + .28) / .03) ** 2))); return [0, 1, 2].map(i => ((s0[i] + (rum[i] - s0[i]) * Math.min(.6, r)) * (1 - b) + wl[i] * b) * c); };
    const O = { y: y0 }, od = k.b.length; Skora.doModelu(k, przod(v, kl), S, O, barwa); Skora.doModelu(k, tyl(v, kl), S, O, barwa); k.czaszka = [od, k.b.length]; if (!/^(dlugie|bob|loki|afro)$/.test(p.style || '')) Skora.doModelu(k, ucho(), S, O, (x, y, z, nx) => nx * x < 0 ? .8 : .97);
    const um = f ? mie(S, h % 3 ? '#b5433f' : '#a5364a', jasna ? .62 : .42) : mie(S, jasna ? '#a8564a' : '#5a2a24', .48); Skora.doModelu(k, usta(v, kl, Z), um, O, (x, y, z, nx, ny) => (y - y0 > -.279 ? .84 : 1.04) * (1 - .25 * ss(.05, .09, Math.abs(x))));
    // linia ust (uśmiech, smutek) i otwarte usta przy mówieniu
    const zu = Z(0, -.279); k.add(geo('twusta', () => { const g = new TH.TorusGeometry(.12, .011, 4, 12, PI * .5); g.rotateZ(PI * 1.25); g.scale(1, .5, .5); return g; }), mie(um, '#2a0c0a', .72), 0, y0 - .2265, zu + .003, { b: 15, f: 1 });
    k.ball(um, [.1, .062, .02], 0, y0 - .278, zu + .004, { b: 12, n: 12, m: 5, d: 1 }); k.ball('#2e0f10', [.082, .044, .02], 0, y0 - .278, zu + .0085, { b: 12, n: 12, m: 5, f: 1, d: 1 }); k.box('#e9e2d6', .1, .017, .006, 0, y0 - .252, zu + .024, { b: 12, f: 1 });
    // oczy: gałka z tęczówką siedzi w oczodole, powieki i rzęsy nakrywają ją jak u człowieka
    const r = .066 * Math.sqrt(v.ok), X = .158, Y = .035, ze = Z(X, Y) + .026 - r, tec = p.eye || ['#5a3b24', '#3f5f7a', '#4f6a45', '#6b4a2c', '#4a3020'][jasna ? h % 5 : 0], gu = f ? 23 : dz ? 25 : 20 - stary * 4, dl = f ? 16 : dz ? 18 : 15;
    for (const s of [1, -1]) {
      const at = { b: 11, d: 1 }, W = { b: 2, d: 1 }; k.ball(mie('#efe9e2', S, .08), r, s * X, y0 + Y, ze, { b: 11, n: 14, m: 10, d: 1 });
      k.add(czasza(r + .0016, .44, 12, 3), tec, s * (X - .002), y0 + Y, ze, { ...at, r: [PI / 2, 0, 0] }); k.add(czasza(r + .0026, .2, 10, 2), '#0d0b0a', s * (X - .002), y0 + Y, ze, { ...at, r: [PI / 2, 0, 0] }); k.ball('#ffffff', .0085, s * (X - .002) + .014, y0 + Y + .017, ze + r + .0005, { b: 11, n: 5, m: 4, d: 1, f: 1 });
      const [a1, w1] = kat(gu), [a2, w2] = kat(dl), pow = mie(S, f ? '#7a4238' : '#8a5240', f ? .3 : .16), skos = s * .02; k.add(czasza(r + .0085, w1, 16, 9), pow, s * X, y0 + Y, ze, { ...W, r: [PI / 2 - a1, 0, skos] }); k.add(czasza(r + .0062, w1 + (f ? .105 : .05), 16, 9), '#1a1210', s * X, y0 + Y, ze, { ...W, r: [PI / 2 - a1, 0, skos] });
      k.add(czasza(r + .007, w2, 16, 9), mie(S, '#a05a4a', .14), s * X, y0 + Y, ze, { ...W, r: [PI / 2 + a2, 0, -skos] });
      // brew: gęstsza przy nosie, cieńsza na zewnątrz
      const br = mie(H, '#241a15', .42), g = f ? .7 : dz ? .75 : 1.12, yb = .152; k.ball(br, [.05, .0165 * g, .016], s * .125, y0 + yb, Z(.125, yb) + .001, { b: s > 0 ? 13 : 14, n: 8, m: 4, d: 1, mt: 'wlosy', r: [0, s * .18, s * .12] }); k.ball(br, [.055, .012 * g, .015], s * .2, y0 + yb + .003, Z(.2, yb) + .001, { b: s > 0 ? 13 : 14, n: 8, m: 4, d: 1, mt: 'wlosy', r: [0, s * .5, s * -.16] });
    }
    return k;
  }

  // ---------- włosy: fryzura rośnie na czaszce, grubość i linia włosów zależą od strzyżenia ----------
  // granica włosów: [kąt od przodu, wysokość]; przód czoła, skroń, baczek, nad uchem, za uchem, kark
  const LIN = { m: [[0, .355], [.45, .35], [.8, .31], [1.0, .17], [1.16, -.02], [1.32, -.1], [1.46, .06], [1.72, .09], [1.98, -.12], [2.4, -.3], [3.2, -.34]], k: [[0, .37], [.45, .355], [.8, .29], [1.0, .16], [1.16, .0], [1.32, -.02], [1.46, .06], [1.72, .09], [1.98, -.12], [2.4, -.3], [3.2, -.34]], z: [[0, .385], [.4, .33], [.7, .24], [.95, .06], [1.2, -.2], [1.5, -.3], [2.2, -.36], [3.2, -.38]], l: [[0, .9], [1.1, .9], [1.18, .1], [1.3, -.08], [1.46, .06], [1.72, .09], [1.98, -.12], [2.4, -.3], [3.2, -.34]] };
  const linia = (L, a) => { for (let i = 1; i < L.length; i++) if (a <= L[i][0]) { const [a0, y0] = L[i - 1], [a1, y1] = L[i]; return y0 + (y1 - y0) * (a - a0) / (a1 - a0); } return L[L.length - 1][1]; };
  const FRYZ = {
    krotkie: [(x, y, z) => .024 + .05 * ss(.12, .45, y) + .035 * ss(.0, .3, z) * ss(.3, .42, y) + .01 * Math.sin(x * 21 + z * 6) * ss(.2, .4, y), (x, y, z) => .02 + .035 * ss(.1, .5, y) + .055 * ss(.12, .34, z) * ss(.3, .4, y) * (1 + .3 * Math.sin(x * 17)), (x, y, z) => .034 + .045 * ss(.05, .45, y) + .012 * Math.sin(x * 14 - z * 11 + y * 6)],
    jez: [() => .017], wasy: [(x, y) => .024 + .03 * ss(.1, .5, y)], lysina: [(x, y, z) => .03 * ss(.27, .1, y)],
    bok: [(x, y, z) => .034 + .08 * ss(.12, .42, y) * (x > -.17 ? 1 : .35) - .05 * Math.exp(-(((x + .17) / .03) ** 2)) * ss(.2, .3, y) + .03 * ss(-.1, .25, x) * ss(.05, .3, z) * ss(.25, .4, y) + .008 * Math.sin(z * 24 + x * 5)],
    fala: [(x, y, z) => .032 + .1 * ss(.14, .46, y) + .055 * ss(.02, .3, z) * ss(.25, .4, y) + .02 * Math.sin(z * 13 + x * 9) * ss(.2, .4, y)],
    dlugie: [(x, y, z) => .055 + .02 * ss(.2, .5, y) - .035 * Math.exp(-(((x - .06) / .025) ** 2)) * ss(.25, .4, y) + .009 * Math.sin(x * 19 + z * 3)], bob: [(x, y, z) => .062 + .028 * ss(.2, .5, y) - .04 * Math.exp(-(((x + .13) / .025) ** 2)) * ss(.25, .4, y) + .008 * Math.sin(x * 17 + z * 5)],
    kok: [(x, y, z) => .03 + .007 * Math.sin(x * 23)], kucyk: [(x, y, z) => .03 + .007 * Math.sin(x * 21 + y * 4)], warkocz: [(x, y, z) => .034 + .007 * Math.sin(x * 22) - .02 * Math.exp(-((x / .02) ** 2)) * ss(.2, .4, y)], kitki: [(x, y, z) => .034 + .006 * Math.sin(z * 24) - .024 * Math.exp(-((x / .02) ** 2)) * ss(.0, .3, y)],
    loki: [(x, y, z) => .05 + .055 * ss(-.35, .1, y) + .032 * (Math.sin(x * 23 + y * 9) * Math.sin(y * 21 - z * 7) + Math.sin(z * 22 + x * 8) * .8)], afro: [(x, y, z) => .06 + .155 * ss(-.4, .05, y) + .018 * (Math.sin(x * 29 + y * 13) * Math.sin(y * 27 + z * 11) + Math.sin(z * 31 - x * 9))] };
  const CZASZKA = v => Skora.przygotuj(miesnie(v, 'm').slice(0, 3).concat(E(0, -.12, -.12, .33, .3, .36, .12)), .06);
  function wlosy(k, p, S, H, st, y0, f, dz) {
    const F = FRYZ[st] || FRYZ.krotkie, h = hasz(p), nr = h % F.length, [v] = typ(p, dz ? 'd' : f ? 'k' : 'm'), lus = st === 'bok' || st === 'krotkie' ? h >> 4 & 1 : 0, LL = LIN[st === 'lysina' ? 'l' : /dlugie|bob/.test(st) ? 'z' : f || dz ? 'k' : 'm'], cof = p.old && !f ? .045 : (h >> 6 & 3) * .008, key = 'fr' + [st, nr, lus, v.ck, f, dz, cof], kedz = /loki|afro/.test(st), pasy = kedz ? 60 : 44, rz = kedz ? 28 : 19, og = [], dlg = /dlugie|bob/.test(st);
    const g = geo(key, () => { const M = CZASZKA(v), V = [], I = [], cx = 0, cy = .1, cz = -.06, t = F[nr], pkt = (th, a) => { const s = Math.sin(th), dx = Math.sin(a) * s, dy = Math.cos(th), dz2 = Math.cos(a) * s, R = Skora.doPow(M, cx, cy, cz, dx, dy, dz2, 1.2), x = cx + dx * R, y = cy + dy * R, z = cz + dz2 * R, A = Math.atan2(Math.abs(x), z), X = lus ? -x : x, L = y - linia(LL, A) + cof * (z > 0 ? -1 : 0) + .012 * Math.sin(a * 13) - (st === 'lysina' ? 9 * ss(.24, .34, y) : 0), gr = -.03 + (t(X, y, z) + .03) * ss(-.05, dlg ? .07 : .15, L) ** (dlg ? 1 : .62), q = R + gr; V.push(cx + dx * q, cy + dy * q, cz + dz2 * q); og.push(L); };
      pkt(0, 0); for (let j = 1; j <= rz; j++) for (let i = 0; i < pasy; i++) pkt(j / rz * 2.32, i / pasy * 2 * PI); for (let i = 0; i < pasy; i++) I.push(0, 1 + i, 1 + (i + 1) % pasy); for (let j = 0; j < rz - 1; j++) for (let i = 0; i < pasy; i++) { const a = 1 + j * pasy + i, b = 1 + j * pasy + (i + 1) % pasy, c = a + pasy, d = b + pasy; if (Math.max(og[a], og[b], og[c], og[d]) < (st === 'lysina' ? -.02 : -.05)) continue; I.push(a, c, b, b, c, d); }
      const G2 = new TH.BufferGeometry(); G2.setAttribute('position', new TH.Float32BufferAttribute(V, 3)); G2.setIndex(I); G2.computeVertexNormals(); G2.userData = {}; return G2; }); if (og.length) g.og = og;
    // czaszka pod włosami chowa się głębiej, żeby z daleka nie przebijała przez uproszczoną fryzurę
    if (k.czaszka && st !== 'lysina') for (let i = k.czaszka[0]; i < k.czaszka[1]; i++) { const j = i * 3, x = k.p[j], y = k.p[j + 1] - y0, z = k.p[j + 2], q = 1 - .2 * ss(.05, .13, y - linia(LL, Math.atan2(Math.abs(x), z)) - cof); if (q < 1) { k.p[j] = x * q; k.p[j + 1] = y0 + .1 + (y - .1) * q; k.p[j + 2] = -.06 + (z + .06) * q; } }
    const a = k.b.length, c0 = RGB(H), sk = RGB(S); k.add(g, H, 0, y0, 0, { b: 2, mt: 'wlosy' }); for (let i = 0; i < g.c; i++) { const j = (a + i) * 3, x = k.p[j], y = k.p[j + 1] - y0, z = k.p[j + 2], e = (dlg || kedz ? .25 : .5) * ss(.09, -.01, g.og[i]), w = (.8 + .22 * ss(-.35, .45, y)) * (.94 + .06 * Math.sin(Math.atan2(x, z + .1) * 17 + y * 7)); for (let n = 0; n < 3; n++) k.c[j + n] = (c0[n] * (1 - e) + sk[n] * e) * w; }
    // dłuższe włosy: osobne pasma spływają na plecy i boki
    const M = [], S2 = (a, b, r0, r1, sz = 1, kk = .07) => M.push(C(a, b, r0, r1, kk, 1, sz)), K = (x, y, z, a, b, c, kk = .05) => M.push(E(x, y, z, a, b, c, kk)); let krok = .055, fal = (x, y, z) => .009 * Math.sin(x * 24 + z * 9) + .006 * Math.sin(y * 9 + x * 15);
    if (st === 'dlugie') { S2([0, .1, -.3], [0, -.62, -.3], .3, .25, .55); S2([.335, .12, -.02], [.345, -.2, .03], .1, .085, 1); S2([.345, -.2, .03], [.27, -.66, .05], .085, .06, 1); }
    if (st === 'bob') { S2([0, .08, -.28], [0, -.34, -.24], .32, .3, .62); S2([.335, .14, -.03], [.34, -.32, .05], .105, .095, 1); }
    if (st === 'kitki') { S2([.4, .12, -.14], [.5, -.02, -.16], .06, .1); S2([.5, -.02, -.16], [.5, -.42, -.13], .1, .045); }
    if (st === 'kok') K(0, .4, -.5, .17, .165, .16, .03);
    if (st === 'kucyk') { S2([0, .24, -.52], [0, .1, -.66], .07, .1); S2([0, .1, -.66], [0, -.5, -.62], .1, .04, .8); }
    if (st === 'warkocz') { fal = 0; for (let i = 0; i < 7; i++) K(0, -.22 - i * .125, -.47 - Math.min(2, i) * .02, .1 - i * .008, .082, .085 - i * .006, .015); }
    if (M.length) { const G1 = G['pas' + st] ||= (g => fal ? faluj(g, fal) : g)(Skora.siatka(M, { krok, ky: 1.15, k: .05, bw: 0 })); Skora.doModelu(k, G1, H, { y: y0, mt: 'wlosy' }, (x, y, z, nx, ny) => (.74 + .26 * ss(-.7, .3, y - y0)) * (.93 + .07 * Math.sin(x * 40 + z * 22)) * (ny < -.6 ? .7 : 1)); }
    return k;
  }
  // broda idzie po linii szczęki, wąsy pod nosem; oba miejsca liczą się z kształtu tej samej twarzy
  function zarost(k, p, H, b, f, dz, y0) {
    const [v, kl] = typ(p, 'm'), M = miesnie(v, kl), P = Skora.przygotuj(M, .06), Z = (x, y) => Skora.doPow(P, x, y, 0, 0, 0, 1), O = { y: y0, mt: 'wlosy' }, cie = (x, y, z, nx, ny) => (.82 + .18 * ss(-.75, -.2, y - y0)) * (.92 + .08 * Math.sin(x * 46 + y * 11)) * (ny < -.6 ? .75 : 1), gr = { broda: .034, dluga: .045, koza: .03 }[b];
    if (b === 'broda' || b === 'dluga') Skora.doModelu(k, G['br' + b + kl] ||= faluj(Skora.siatka([C([0, -.43, .27], [.2 * v.sz, -.31, .0], .095 + gr, .1 + gr * .8, .08), E(0, -.49, .315, .098 * v.br + gr, .078 + gr, .084 + gr, .06), E(0, -.27, .335, .15 + gr * .5, .115 + gr * .7, .088 + gr * .8, .05), C([.2 * v.sz + .06, -.3, .02], [.315, .02, .03], .055, .03, .05), ...(b === 'dluga' ? [C([0, -.5, .28], [0, -.82, .3], .17, .07, .1, 1, .7)] : []), E(0, -.02, .44, .34, .17, .3, .03, 1), E(0, -.279, .5, .088, .036, .09, .012, 1)], { krok: .04, ky: 1.05, k: .04, bw: 0, ciecia: [[0, 0, -1, .04]] }), (x, y, z) => .007 * Math.sin(x * 34 + z * 12) + .005 * Math.sin(y * 31 + x * 9)), H, O, cie);
    if (b === 'koza') Skora.doModelu(k, G['ko' + kl] ||= Skora.siatka([E(0, -.47, Z(0, -.47) - .05, .085, .11, .075, .03), E(0, -.35, Z(0, -.35) - .02, .03, .03, .024, .02)], { krok: .036, k: .03, bw: 0 }), H, O, cie);
    Skora.doModelu(k, G['wa' + kl] ||= Skora.siatka([C([.012, -.213, Z(.012, -.213) - .004], [.098, -.258, Z(.098, -.258) - .004], .025, .011, .015, 1, .8)], { krok: .024, k: .02, bw: 0 }), H, O, cie);
  }
  return { glowa, wlosy, zarost, faluj, hasz, typ, miesnie };
})();
