// Silnik gry, część 2: kolizje. Teren jako wysokość, rampy jako klocki ze skosem, przeszkody w kwadratach świata.
Silnik.kolizje = (() => {
  const ramps = new Set(), N = [0, 1, 0];
  const local = (r, x, z) => { const dx = x - r.x, dz = z - r.z; return [dx * r.c - dz * r.s, dx * r.s + dz * r.c]; };
  // skocznia wygina się ku górze, więc auto wylatuje wyżej
  const luk = t => Math.pow(Math.min(1, Math.max(0, t)), 1.6);
  // rampa: x, z środek, h kierunek wjazdu, w szerokość, l długość, up wysokość na końcu
  function ramp(o) { const r = { w: 5, l: 10, up: 3, ...o, c: Math.cos(o.h), s: Math.sin(o.h) }; r.y = Silnik.env.teren(r.x, r.z); ramps.add(r); return r; }
  // wysokość podłoża pod punktem; y mówi, z jakiej wysokości patrzymy, żeby nie wskoczyć na rampę od spodu
  function ziemia(x, z, y) { let g = Silnik.env.teren(x, z); for (const r of ramps) { if (Math.abs(x - r.x) > r.l || Math.abs(z - r.z) > r.l) continue; const [a, b] = local(r, x, z); if (Math.abs(a) > r.w / 2 || Math.abs(b) > r.l / 2) continue; const t = r.y + r.up * luk(b / r.l + .5); if (t > g && (y === undefined || y > t - .75)) g = t; } return g; }
  function normalna(x, z, y, out = N) { const e = .5, a = ziemia(x + e, z, y) - ziemia(x - e, z, y), b = ziemia(x, z + e, y) - ziemia(x, z - e, y), l = Math.hypot(a, 1, b); out[0] = -a / l; out[1] = 1 / l; out[2] = -b / l; return out; }
  // ściany ramp: z boku i od wysokiego końca rampa jest twarda
  function wall(x, z, r, y) { for (const q of ramps) { if (Math.abs(x - q.x) > q.l + r || Math.abs(z - q.z) > q.l + r) continue; let [a, b] = local(q, x, z); const pa = q.w / 2 + r - Math.abs(a), pb = q.l / 2 + r - Math.abs(b); if (pa <= 0 || pb <= 0) continue; const t = q.y + q.up * luk(b / q.l + .5); if (t - y < .75) continue; if (pa < pb) a += Math.sign(a || 1) * pa; else b += Math.sign(b || 1) * pb; x = q.x + a * q.c + b * q.s; z = q.z - a * q.s + b * q.c; } return [x, z]; }
  function push(x, z, r, skip, y, mur) { const p = Silnik.env.push(x, z, r, skip, y, mur); return ramps.size ? wall(p[0], p[1], r, y ?? Silnik.env.teren(p[0], p[1])) : p; }
  // ---------- czy pojazd stoi w czymś twardym: słup, drzewo, dom, ławka ----------
  // q: bryła pojazdu z Silnik.bryly.z; zwraca [kierunek x, kierunek z, głębokość] najgłębszego wejścia albo null
  const M = .1; // tyle luzu mają zaokrąglone rogi nadwozia
  function slup(q, x, z, r) { const dx = x - q.x, dz = z - q.z; if (Math.abs(dx) > q.R + r || Math.abs(dz) > q.R + r) return null; const A = dx * q.c - dz * q.s, B = dx * q.s + dz * q.c, a = q.a - M, b = q.b - M, ex = A - Math.max(-a, Math.min(a, A)), ez = B - Math.max(-b, Math.min(b, B)), d = Math.hypot(ex, ez); let g, nx, nz; if (d > 1e-4) { g = r + M - d; if (g <= 0) return null; nx = -ex / d; nz = -ez / d; } else { const l = q.a - Math.abs(A), k = q.b - Math.abs(B); if (l < k) { g = l + r; nx = -Math.sign(A || 1); nz = 0; } else { g = k + r; nx = 0; nz = -Math.sign(B || 1); } } return [nx * q.c + nz * q.s, -nx * q.s + nz * q.c, g]; }
  function wejscie(q) {
    const t = Silnik.env.listy(q.x, q.z), Br = Silnik.bryly; let n = null; const daj = (x, z, g, a, b) => { if (!n || g > n[2]) n = [x, z, g, a, b]; };
    for (const c of t.round) { if (c.plot || !c.r) continue; const p = slup(q, c.x, c.z, c.r); if (p) daj(p[0], p[1], p[2], c.x + p[0] * c.r, c.z + p[1] * c.r); }
    for (const c of t.solid) { if (Math.abs(c.x - q.x) > c.a + q.R || Math.abs(c.z - q.z) > c.b + q.R || c.h && q.y0 > c.h - .7) continue; const p = Br.styk(q, { x: c.x, z: c.z, a: c.a, b: c.b, s: 0, c: 1, y0: -99, y1: 99, R: Math.hypot(c.a, c.b) }); if (p && p.g > .06) daj(-p.n[0], -p.n[1], p.g - .06, p.x, p.z); }
    for (const c of Br.stale(t, q.x, q.z)) { if (c.o && c.o.off || q.y0 > c.y1 - .28 - (c.st || 0)) continue; const p = c.r ? slup(q, c.x, c.z, c.r) : Br.styk(q, c); if (p) c.r ? daj(p[0], p[1], p[2], c.x + p[0] * c.r, c.z + p[1] * c.r) : p.g > .06 && daj(-p.n[0], -p.n[1], p.g - .06, p.x, p.z); }
    return n;
  }
  // przesuwa stojące auto w najbliższe wolne miejsce; zwraca [x, z] albo null, gdy nic nie przeszkadza
  function odsun(o, max = 5) {
    const q = { ...Silnik.bryly.z(o) }; if (q.r) return null; const x0 = q.x, z0 = q.z; let p = wejscie(q); if (!p || p[2] < .06) return null; for (let i = 0; i < 14 && p; i++) { q.x += p[0] * (p[2] + .03); q.z += p[1] * (p[2] + .03); p = wejscie(q); } if (!p && Math.hypot(q.x - x0, q.z - z0) <= max) return [q.x, q.z];
    for (let r = .6; r <= max; r += .6) for (let a = 0; a < 6.28; a += .52) { q.x = x0 + Math.sin(a) * r; q.z = z0 + Math.cos(a) * r; if (!wejscie(q)) return [q.x, q.z]; } return null;
  }
  // miejsce dla auta, które dopiero ma się pojawić
  const zajete = (x, z, h, g) => { const p = wejscie({ ...Silnik.bryly.z({ x, z, h, g, gy: Silnik.env.teren(x, z) }) }); return !!p && p[2] > .05; };
  // porządek w świecie: co chwilę sprawdza stojące auta i zabiera je ze słupów, drzew i ścian
  let pt = 0; const POR = [];
  Silnik.system('porzadek', { order: 9, klatka(dt) {
    for (let i = POR.length - 1; i >= 0; i--) { const e = POR[i], o = e.o, dx = e.x - o.x, dz = e.z - o.z, d = Math.hypot(dx, dz), m = Math.min(d, 1.8 * dt); if (d < .02 || Math.abs(o.v || 0) > .6 || !o.g.parent || (e.t += dt) > 4) { POR.splice(i, 1); continue; } przesun(o, dx / d * m, dz / d * m); }
    if ((pt -= dt) > 0) return; pt = .35; const P = Silnik.env.pojazdy, moje = P.moje(), [gx, gz] = Silnik.env.gracz();
    for (const o of P.stojace()) { if (o === moje || !o.g || !o.g.userData.len || o.lezy || Math.abs(o.v || 0) > .5 || o.b && Silnik.pojazdy.wolne.has(o.b) || POR.some(e => e.o === o)) continue; if (!Silnik.env.gotowe(...[Math.round(o.x / 224), Math.round(o.z / 224)])) continue; const p = odsun(o); if (!p) continue; if (!o.porz || Math.hypot(o.x - gx, o.z - gz) > 60) { przesun(o, p[0] - o.x, p[1] - o.z); o.porz = 1; } else POR.push({ o, x: p[0], z: p[1], t: 0 }); }
  } });
  function przesun(o, dx, dz) { o.x += dx; o.z += dz; o.g.position.x += dx; o.g.position.z += dz; if (o.hx !== undefined) { o.hx += dx; o.hz += dz; } if (o.q0) { o.q0[0] += dx; o.q0[1] += dz; } if (o.b) { o.b.p.x += dx; o.b.p.z += dz; } }
  return { slup, wejscie, odsun, zajete, przesun, ramp, luk, usun: r => ramps.delete(r), ziemia, normalna, push, get rampy() { return ramps; } };
})();
