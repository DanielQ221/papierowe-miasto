// Chód, bieg, skok i lądowanie dwunożnych postaci.
// Zasada: najpierw wiadomo, gdzie stoi stopa, a dopiero z tego wynika zgięcie biodra, kolana i kostki. Stopa podparta przesuwa się pod ciałem dokładnie tak szybko,
// jak idzie postać, więc nic się nie ślizga; pięta dotyka ziemi pierwsza, potem cała podeszwa, na końcu palce. Długość kroku rośnie z prędkością.
// Miary są w jednostkach modelu (biodro 1.08, kolano .62, kostka .13), prędkość świata dzieli się przez skalę postaci.
const Chod = (() => {
  const TH = window.THREE, PI = Math.PI, PI2 = PI * 2, L1 = .46, L2 = .49, KO = .13, PIETA = -.16, PALCE = LU ? .15 : .2, BX = LU ? PLUSZ ? .12 : .108 : .2;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), le = (a, b, k) => a + (b - a) * k, gl = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const q0 = new TH.Quaternion(), q1 = new TH.Quaternion(), q2 = new TH.Quaternion(), q3 = new TH.Quaternion(), v0 = new TH.Vector3(), OX = new TH.Vector3(1, 0, 0), OY = new TH.Vector3(0, 1, 0), OZ = new TH.Vector3(0, 0, 1);

  // noga i (7 lewa, 9 prawa) stawia kostkę w punkcie (x, y, z) postaci; fi: palce w górę, od: stopa na zewnątrz
  function noga(B, i, x, y, z, fi, od, k) {
    const b0 = B[0], h = B[i], kn = B[i + 1], st = B[i === 7 ? 16 : 17]; q0.copy(b0.quaternion).invert(); v0.set(x, y, z).sub(b0.position).applyQuaternion(q0).sub(h.position);
    let d = v0.length(); const M = L1 + L2; if (d > M * .986) d = M * (.986 + .0132 * (1 - Math.exp(-(d / M - .986) / .0132))); d = Math.max(.12, d);
    const A = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), K = PI - Math.acos(cl((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
    q1.setFromAxisAngle(OZ, Math.atan2(v0.x, Math.max(.02, -v0.y))).multiply(q2.setFromAxisAngle(OX, -Math.atan2(v0.z, Math.hypot(v0.x, Math.max(.02, -v0.y))) - A)); q2.setFromAxisAngle(OX, K);
    if (k < 1) { h.quaternion.slerp(q1, k); kn.quaternion.slerp(q2, k); q1.copy(h.quaternion); q2.copy(kn.quaternion); } else { h.quaternion.copy(q1); kn.quaternion.copy(q2); }
    if (st) { q3.copy(b0.quaternion).multiply(q1).multiply(q2).invert().multiply(q1.setFromAxisAngle(OY, od)).multiply(q2.setFromAxisAngle(OX, -fi)); k < 1 ? st.quaternion.slerp(q3, k) : st.quaternion.copy(q3); }
  }
  // kostka przy stopie opartej o ziemię: na pięcie, płasko albo na palcach
  const O = { z: 0, y: 0, fi: 0 }, P = { z: 0, y: 0, fi: 0 }, S = { z: 0, y: 0, fi: 0 };
  function oparta(o, z, fi) { if (!fi) { o.z = z; o.y = KO; o.fi = 0; return o; } const p = fi > 0 ? PIETA : PALCE, c = Math.cos(fi), s = Math.sin(fi); o.z = z + p - p * c - KO * s; o.y = -p * s + KO * c; o.fi = fi; return o; }
  // miejsce stopy w cyklu f (0 dotknięcie pięty, d oderwanie palców, 1 następne dotknięcie)
  const G = { lam: 1, d: .6, r: 0, V: 0, E: 1, c: .5, f0: 0, f1: 0 };
  function podpora(o, t) { const D = G.lam * G.d * G.E, z = G.c * D - D * t, fi = t < .17 ? G.f0 * (1 - t / .17) : t < .52 ? 0 : G.f1 * ((t - .52) / .48) ** 2; return oparta(o, z, fi); }
  function stopa(o, f) {
    if (f < G.d) return podpora(o, f / G.d); const { r, V } = G, s = (f - G.d) / (1 - G.d), a = podpora(P, 1), b = podpora(S, 0), m = -G.lam * (1 - G.d) * G.E * .3, s2 = s * s, s3 = s2 * s;
    o.z = (2 * s3 - 3 * s2 + 1) * a.z + (s3 - 2 * s2 + s) * m + (3 * s2 - 2 * s3) * b.z + (s3 - s2) * m;
    o.y = le(a.y, b.y, gl(0, 1, s)) + le(.06 + .022 * V, .15 + .036 * Math.min(V, 12), r) * Math.sin(PI * s ** le(.95, .8, r));
    o.fi = s < .5 + .15 * r ? le(a.fi * (1 + .3 * r * Math.sin(PI * Math.min(1, s * 2.4))), 0, gl(.08 * r, .5 + .15 * r, s)) : le(0, b.fi, gl(.62, 1, s)); return o;
  }
  // parametry kroku dla prędkości V (jednostki modelu na sekundę)
  function krok(V) { const r = G.r = gl(3.3, 5.3, V); G.V = V; G.lam = le(.8 + .42 * V, 2.1 + .33 * V, r); G.d = le(.635 - .012 * V, cl(1.36 / G.lam, .2, .42), r); G.c = le(.455, .4, r); G.f0 = le(.3, .06, r) * Math.min(1, V / 1.8); G.f1 = -le(.62, .85, r) * Math.min(1, V / 1.6); return G; }

  // stan kroku: faza, udział chodu, wygładzona prędkość i przyspieszenie, skręt, przysiad po skoku
  function stan(u, dt, v, wst, chodzi) {
    const s = u.s, g = u.bones[0].parent.parent, sk = g && g.scale.x > .05 ? g.scale.x : 1, V = v / sk; if (s.ac === undefined) { s.w = s.vg = s.ac = s.skr = s.lad = s.kc = s.bj = 0; s.ust = 9; s.od = Math.random(); }
    if (u.lx !== undefined) wst = 1; const ob = !chodzi || v > .3 ? 0 : cl((Math.abs(u.skr || 0) - .9) / 2.2, 0, 1), idzie = chodzi && v > .3; if (idzie && s.w < .04) { s.vg = V; s.ph = PI / 2 + PI2 * (krok(V).d - .02) + (Math.random() < .5 ? PI : 0); }
    const a0 = s.vg; if (idzie) s.vg += (V - s.vg) * Math.min(1, dt * 11); s.ac += ((idzie ? (s.vg - a0) / Math.max(dt, .004) : V < .2 && s.w > .2 ? -9 : 0) - s.ac) * Math.min(1, dt * 7); s.skr += ((u.skr || 0) - s.skr) * Math.min(1, dt * 8);
    const cel = idzie ? 1 : ob; s.w += cl(cel - s.w, -dt * 4.6, dt * 6.5); krok(s.vg); G.E = idzie || s.w > ob + .05 || s.obr < .01 ? 1 : 0; s.obr = idzie ? 0 : Math.max(ob, (s.obr || 0) - dt * 3); if (s.obr > .01 && !idzie && s.vg < 1.2) { G.E = 0; s.ph += PI2 * dt * 1.5; } if (!idzie && !(s.w > .02)) s.vg = 0;
    if (idzie) s.ph += wst * PI2 * Math.min(2.7, V / G.lam) * dt; s.kc += ((u.kuc || 0) - s.kc) * Math.min(1, dt * 14); s.bj += ((u.boj || 0) - s.bj) * Math.min(1, dt * 14); if (s.lad > 0) s.lad = Math.max(0, s.lad - dt / .42); return s;
  }
  // całe ciało poza rękami i głową, które ustawia moveHuman; zwraca to, czego potrzebują ręce i tułów
  const W = { w: 0, r: 0, c: 0, yaw: 0, rol: 0, poch: 0, lad: 0, V: 0 };
  function nogi(u, dt, v, wst) {
    const B = u.bones, s = stan(u, dt, v, wst, 1), w = s.w * s.w * (3 - 2 * s.w), { r, V } = G, p = (((s.ph - PI / 2) / PI2) % 1 + 1) % 1, k = s.ust > .3 ? 1 : Math.min(1, dt * (12 + s.ust * s.ust * 700)), c = Math.cos(PI2 * p), c2 = Math.cos(PI2 * (p - .31)), kc = s.kc * (1 - .25 * r), bj = s.bj * (1 - w), mV = Math.min(1, V / 2.4) * G.E, kul = u.kul || 0;
    const x = 1 - s.lad, lad = s.lad > 0 ? (x < .22 ? gl(0, .22, x) : 1 - gl(.22, 1, x)) * (s.ladS || 0) * (1 - .45 * w * r) : 0, bd = u.bio || 0;
    // miednica: opada, kołysze się nad stopą podporową i lekko obraca za nogą; w biegu odbija się w górę
    const yaw = -c * le(.05 + .025 * V, .17, r) * mV * w, rol = c2 * le(.055, .035, r) * mV * w + (1 - w) * Math.sin(s.t * .43 + s.od * 6) * .022, sw = c2 * le(.034, .012, r) * mV * w + (1 - w) * Math.sin(s.t * .43 + s.od * 6) * .03 * (1 - kc), prz = cl(-s.skr * V * .006, -.16, .16) * w;
    // w chodzie biodro jest tak wysoko, jak pozwala noga podporowa: prawie prosta w połowie kroku, lekko ugięta przy przejmowaniu ciężaru (jak u człowieka)
    let yc = 1.096; if (w > .01 && r < 1) { let e = 0; for (let j = 0; j < 2; j++) { const f = (p + j * .5) % 1, t = f / G.d; stopa(O, f); const lu = f < G.d ? 0 : Math.min(1, (1 - f) / .16, (f - G.d) / .1) * .1, l = (L1 + L2) * (.991 - .009 * (t < .42 ? Math.sin(PI * t / .42) : 0)); e += Math.exp(-70 * (O.y + Math.sqrt(Math.max(.2, l * l - O.z * O.z)) - B[7].position.y + lu)); } yc = Math.min(1.096, -Math.log(e) / 70 + .004); }
    const y = le(1.096, le(yc, 1.088 - .1 - .004 * V - .05 * Math.cos(PI2 * 2 * (p - G.d / 2)), r), w) + (1 - w) * Math.sin(s.t * 2) * .006 - .46 * kc - .3 * lad - .06 * bj - bd - Math.max(0, Math.cos(PI2 * (p - (kul > 0 ? .31 : .81)))) * .06 * Math.abs(kul) * w, b0 = B[0];
    b0.position.y += (y - b0.position.y) * k; b0.position.x += (sw - b0.position.x) * k; const e = b0.rotation; e.x += (.05 * r * w - e.x) * k; e.y += (yaw + (u.bdy || 0) * .35 * bj - e.y) * k; e.z += (rol + prz - e.z) * k;
    for (const st of [1, -1]) {
      const lewa = st > 0, f = lewa ? p : (p + .5) % 1; stopa(O, f); const z0 = (lewa ? 1 : -1) * (.035 * (s.od - .5) + .2 * Math.max(kc, bj * .9)), x0 = st * (BX + .05 * kc + .05 * bj + .012), x1 = st * BX * le(.72, .5, r), W2 = w * (1 - .35 * kc), kr = u.lx === undefined ? 0 : 1;
      let fx = le(x0, x1 * (1 - kc) + x0 * kc, w), fz = le(z0, O.z, W2), fy = le(KO, O.y * (1 - .3 * kc) + KO * .3 * kc, w), fi = O.fi * w; if (kul * st > 0) { fz *= 1 - .4 * Math.abs(kul); fy = le(fy, KO, .5 * Math.abs(kul)); fi *= .4; } if (kr) { fx += O.z * u.lx * W2 * .9; fz = le(z0, O.z * u.lz, W2); fi *= Math.max(0, u.lz); } // krok w bok: stopa idzie w stronę ruchu
      if (!lewa && kc > .3 && w < .5) { fi = le(fi, -.7, kc * (1 - w)); fy += .12 * kc * (1 - w); } fy += Math.sin(PI * w) * .05 * Math.min(1, Math.abs(O.z - z0) * 3); noga(B, lewa ? 7 : 9, fx, fy, fz, fi, st * le(.13, .06, w), k);
    }
    s.ust += dt; W.w = w; W.r = r; W.c = c; W.V = V; W.yaw = yaw; W.rol = rol + prz; W.lad = lad; W.k = k; W.kc = kc; W.poch = w * (le(.02 + .012 * V, .09 + .011 * Math.min(V, 12), r) + cl(s.ac * .011, -.14, .16)) * wst; s.wys = 0; return W;
  }
  // tułów, głowa i ręce w zwykłym chodzie i biegu; rece: 0 zajęte, 1 obie, 3 tylko lewa
  function gora(u, w, rece) {
    const B = u.bones, s = u.s, { r, c, V, k } = w, W1 = w.w, br = Math.sin(s.t * 2) * .02, g = (i, x, y, z) => { const e = B[i].rotation; e.x += (x - e.x) * k; e.y += (y - e.y) * k; e.z += (z - e.z) * k; };
    const od = (1 - W1), roz = Math.sin(s.t * .6) * .35 * od, tw = -w.yaw * le(1.9, 2.2, r), px = w.poch + .36 * w.kc + .5 * w.lad; g(1, px + br * .35 * od, tw, -w.rol * .75); g(2, -px * .8 - br * .3 + (u.gx || 0), -(w.yaw + tw) * .85 + roz * (u.gx > .1 ? .15 : 1) + cl(s.skr * .07, -.3, .3) * W1, -w.rol * .2 + Math.sin(s.t * .9) * .04 * od);
    if (!rece) return; const a = le(.1 + .13 * V, .7 + .012 * V, r) * W1, lok = le(.2 + .09 * V, 1.45, r) * W1; // ramiona idą przeciwnie do nóg, w biegu łokcie zgięte
    for (const [i, st] of [[3, 1], [5, -1]]) { if (rece === 3 && i === 5 || (u.zaj || 0) & (i === 3 ? 1 : 2)) continue; const f = c * st, prz = Math.max(0, -f), tyl = Math.max(0, f); g(i, f * a * (f > 0 ? .8 : 1.05) - .1 * r * W1 + br * st * od - .55 * w.lad, st * -.22 * r * prz * W1, st * (REKZ + .05 * W1 + .12 * r * W1 + .55 * w.lad + .1 * w.kc)); g(i + 1, -.16 * od - lok - (le(.28, .5, r) * prz - .3 * r * tyl) * W1 - .5 * w.lad - .5 * w.kc, 0, 0); }
  }
  // w powietrzu: przy wybiciu kolano idzie w górę, w opadaniu nogi szukają ziemi
  function skok(u, dt, v) {
    const B = u.bones, s = stan(u, dt, 0, 1, 0), g = B[0].parent.parent, V = v / (g.scale.x || 1), k = Math.min(1, dt * 13), b0 = B[0]; s.wys = (s.wys || 0) + dt; const vy = u.vy ?? 9 * (1 - s.wys / .34), gr = cl(vy / 9, -1, 1), up = gl(-.1, .6, gr), dn = gl(-.05, -.75, gr) || (gr < -.05 ? cl((-gr - .05) / .7, 0, 1) : 0), dal = cl(V / 8, 0, 1), st = Math.sin(s.ph) > 0 ? 1 : -1;
    b0.position.y += (1.08 - b0.position.y) * k; b0.position.x -= b0.position.x * k; const e = b0.rotation; e.x += (.06 - e.x) * k; e.y -= e.y * k; e.z -= e.z * k; const set = (i, x, y, z) => { const q = B[i].rotation; q.x += (x - q.x) * k; q.y += (y - q.y) * k; q.z += (z - q.z) * k; };
    const przod = [le(.24 + .1 * dal, .1 + .12 * dal, dn), le(.52, .17, dn), le(.1, .12, dn)], tyl = [le(-.12 - .3 * dal, .02, dn), le(.2 + .16 * dal, .15, dn), le(-.75, -.32, dn)];
    for (const q of [1, -1]) { const T = q === st ? przod : tyl; noga(B, q > 0 ? 7 : 9, q * BX * 1.05, T[1], T[0], T[2], q * .08, k); }
    set(1, le(.16 + .12 * dal, .12, dn) - .12 * up, 0, 0); set(2, -.1, 0, 0); for (const [i, q] of [[3, 1], [5, -1]]) { const po = q === st; set(i, le(po ? .35 : -1.5 - .4 * up, -.55, dn), 0, q * le(.3, 1.05, dn)); set(i + 1, le(-.9, -.55, dn), 0, 0); } s.ladS = cl(s.wys / .55, .25, 1); s.sk = 1; s.ust = 0; s.w = Math.max(0, s.w); s.vg = V;
  }
  // inne pozy ustawiają nogi po swojemu: miednica i stopy wracają do zera
  function zero(u, dt) { const B = u.bones, s = u.s, k = Math.min(1, dt * 10); if (B[16]) for (const i of [16, 17]) { const r = B[i].rotation; r.x -= r.x * k; r.y -= r.y * k; r.z -= r.z * k; } const r = B[0].rotation; r.x -= r.x * k; r.y -= r.y * k; r.z -= r.z * k; B[0].position.x -= B[0].position.x * k; if (s) { s.ust = 0; s.w = 0; s.vg = 0; } }
  // po skoku: ugięcie kolan zależne od czasu lotu
  function ladowanie(s) { if (s.sk) { s.sk = 0; s.lad = 1; s.w = Math.min(1, s.vg / 2); } }
  // kostki: część stopy poniżej kostki należy do osobnej kości, nogawka przy kostce zgina się miękko
  const yk = LU ? [.075, .16] : [.2, .31];
  function kostki(k) { if (k.kos || !k.b) return k; k.kos = 1; k.w2 ||= new Map(); for (let i = 0; i < k.b.length; i++) { const b = k.b[i]; if (b !== 8 && b !== 10) continue; const y = k.p[i * 3 + 1]; if (y >= yk[1]) continue; const n = b === 8 ? 16 : 17, w = 1 - gl(yk[0], yk[1], y); if (w > .97) { k.b[i] = n; k.w2.delete(i); } else if (w > .03) k.w2.set(i, [n, w]); }
    if (!LU) for (let i = 0; i < k.b.length; i++) { if (k.b[i]) continue; const x = k.p[i * 3], y = k.p[i * 3 + 1]; if (y > .99) continue; const w = gl(1, .62, y) * .86, l = gl(-.16, .16, x); if (w > .02) k.w2.set(i, [7, w * l, 9, w * (1 - l)]); } return k; } // spódnica i fartuch idą za udami, więc kolano ich nie przebija
  const KOSTKI = K => [...K, [8, K[8][1], KO, 0], [10, K[10][1], KO, 0]];
  return { nogi, gora, skok, zero, ladowanie, kostki, KOSTKI, noga, krok, get G() { return G; } };
})();
