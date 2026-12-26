// Silnik gry, część 9: bryły. Każdy pojazd to obrócony prostokąt, a każda rzecz w świecie ma obrys policzony z własnego modelu.
// Dzięki temu nikt nie przechodzi przez auta, ławki ani płoty, a przy zderzeniu liczy się dokładne miejsce.
Silnik.bryly = (() => {
  const KRATA = 8, klucz = (x, z) => Math.floor(x / KRATA) * 4096 + Math.floor(z / KRATA);
  // pojazd, postać albo inna ruchoma rzecz: { x, z, h, g } na prostokąt { x, z, a, b, s, c, y0, y1 } lub koło { x, z, r }
  function z(o) {
    const g = o.g || o.m, u = g && g.userData, q = o.bryla || (o.bryla = {}); q.o = o; q.x = o.x; q.z = o.z; q.y0 = o.gy ?? (g ? g.position.y : 0);
    if (u && u.len && (u.bones || u.kind === 'draw' || u.spec) && u.kind !== 'human' && u.kind !== 'beast') { const d = Silnik.pojazdy.DANE[u.car], h = o.h ?? g.rotation.y; q.a = (d ? d.szer : 2 * (u.wd || .95)) / 2 + .03; q.b = u.len; q.s = Math.sin(h); q.c = Math.cos(h); q.y1 = q.y0 + (d ? d.wys + (d.dwa ? .2 : .45) : 1.6); q.r = 0; q.R = Math.hypot(q.a, q.b); q.dwa = d && d.dwa ? 1 : 0; if (o.lezy) { q.a = .5; q.y0 -= .45; q.y1 = q.y0 + .8; } }
    else { q.r = q.R = o.car || u && u.len ? 1.9 : o.br || .42; q.y1 = q.y0 + 2; } return q;
  }
  // wypycha koło o promieniu r z jednej bryły; zwraca null, gdy się nie dotykają
  function kolo(q, x, zz, r) {
    const dx = x - q.x, dz = zz - q.z; if (Math.abs(dx) > q.R + r || Math.abs(dz) > q.R + r) return null;
    if (q.r) { const d = Math.hypot(dx, dz), m = q.r + r; if (d >= m) return null; if (d < .001) return [x + m, zz]; return [q.x + dx / d * m, q.z + dz / d * m]; }
    let A = dx * q.c - dz * q.s, B = dx * q.s + dz * q.c; const px = Math.max(-q.a, Math.min(q.a, A)), pz = Math.max(-q.b, Math.min(q.b, B)), ex = A - px, ez = B - pz, d2 = ex * ex + ez * ez; if (d2 >= r * r) return null;
    if (d2 > 1e-8) { const d = Math.sqrt(d2); A = px + ex / d * r; B = pz + ez / d * r; } else { const l = q.a + r - Math.abs(A), k = q.b + r - Math.abs(B); if (l < k) A = Math.sign(A || 1) * (q.a + r); else B = Math.sign(B || 1) * (q.b + r); }
    return [q.x + A * q.c + B * q.s, q.z - A * q.s + B * q.c];
  }
  // dwa prostokąty (metoda osi rozdzielających): kierunek i głębokość wejścia oraz miejsce styku; n wskazuje od p do q
  const rogi = q => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => [q.x + q.c * q.a * i + q.s * q.b * j, q.z - q.s * q.a * i + q.c * q.b * j]), wsrod = (q, [x, zz], e = .06) => { const dx = x - q.x, dz = zz - q.z; return Math.abs(dx * q.c - dz * q.s) < q.a + e && Math.abs(dx * q.s + dz * q.c) < q.b + e; };
  function styk(p, q) {
    const dx = q.x - p.x, dz = q.z - p.z; if (dx * dx + dz * dz > (p.R + q.R) ** 2 || p.y0 > q.y1 || q.y0 > p.y1) return null; let best = 1e9, N = null;
    for (const [nx, nz] of [[p.c, -p.s], [p.s, p.c], [q.c, -q.s], [q.s, q.c]]) { const pr = w => Math.abs(w.c * nx - w.s * nz) * w.a + Math.abs(w.s * nx + w.c * nz) * w.b, d = dx * nx + dz * nz, e = pr(p) + pr(q) - Math.abs(d); if (e <= 0) return null; if (e < best) { best = e; const s = d < 0 ? -1 : 1; N = [nx * s, nz * s]; } }
    let X = 0, Z = 0, n = 0; for (const w of rogi(p)) if (wsrod(q, w)) { X += w[0]; Z += w[1]; n++; } for (const w of rogi(q)) if (wsrod(p, w)) { X += w[0]; Z += w[1]; n++; } if (!n) { X = (p.x + q.x) / 2; Z = (p.z + q.z) / 2; n = 1; }
    return { n: N, g: best, x: X / n, z: Z / n };
  }
  // ---------- obrysy rzeczy stojących ----------
  // k.br: części modelu zapisane przez Kit: [x, z, pół szerokości, pół długości, obrót, dół, góra]; ziemia(x, z) wysokość terenu w świecie
  // niskie rzeczy (skrzynka, siedzisko, stopień) mają st: wchodzi się na nie jak na schodek
  function kwadrat(t, br, X, Z, ziemia, pomin) {
    const S = t.siatka = new Map(); let n = 0; for (const e of br) {
      const x = X + e[0], zz = Z + e[1], y = ziemia(x, zz), hi = e[6] - y, lo = e[5] - y; if (hi < .2 || lo > 1.35 || pomin(x, zz, e)) continue; const c = Math.cos(e[4]), s = Math.sin(e[4]), q = { x, z: zz, a: Math.max(.06, e[2]), b: Math.max(.06, e[3]), s, c, r: 0, y0: e[5], y1: e[6], o: e.o || null, st: hi < .5 ? .5 : 0 }; q.R = Math.hypot(q.a, q.b); n++;
      for (let i = Math.floor((x - q.R - 1.4) / KRATA); i <= Math.floor((x + q.R + 1.4) / KRATA); i++) for (let j = Math.floor((zz - q.R - 1.4) / KRATA); j <= Math.floor((zz + q.R + 1.4) / KRATA); j++) { const w = i * 4096 + j; S.has(w) ? S.get(w).push(q) : S.set(w, [q]); }
    } return n;
  }
  const PUSTE = [], stale = (t, x, zz) => t.siatka && t.siatka.get(klucz(x, zz)) || PUSTE;
  // najwyższy wierzch rzeczy, na którym da się stanąć (ławka, murek, dach auta)
  function gora(L, x, zz, y, r = .2) { let g = -99; for (const q of L) { if (q.o && q.o.off || q.y1 - (q.st || 0) > y || q.y1 <= g || !q.st && Math.min(q.a || q.r, q.b || q.r) < .16) continue; if (q.r ? Math.hypot(x - q.x, zz - q.z) < q.r + r : wsrod(q, [x, zz], r)) g = q.y1; } return g; }
  return { z, kolo, styk, kwadrat, stale, gora, wsrod, rogi };
})();
