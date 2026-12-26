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
  return { ramp, luk, usun: r => ramps.delete(r), ziemia, normalna, push, get rampy() { return ramps; } };
})();
