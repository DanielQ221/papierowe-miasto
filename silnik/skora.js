// Gładkie bryły ciała: człowiek i zwierzę powstają z kilkunastu „mięśni” (stożków i elipsoid), które zlewają się w jedną skórę bez szwów i kantów.
// Kształt opisuje odległość od powierzchni, a siatka trójkątów powstaje na niej metodą surface nets. Liczy się tylko prawa połowa, lewa jest odbiciem.
// Mięsień: { a:[x,y,z], b:[x,y,z], r0, r1, k: miękkość połączenia, o: kość, sx: spłaszczenie w bok, sz: spłaszczenie w przód, minus: 1 wycina }
// Cięcie: [nx, ny, nz, d, x0, x1] ucina wszystko, co leży dalej niż d w kierunku n (opcjonalnie tylko dla |x| od x0 do x1).
//          { e:[x,y,z], r:[rx,ry,rz], p: pochylenie wokół osi X, q: przechył wokół osi Z, k, o }
const Skora = (() => {
  const { abs, max, min, sqrt, hypot, sin, cos, ceil, floor, round } = Math;
  function przygotuj(M, kd) {
    return M.map(m => {
      const w = { k: m.k ?? kd, o: m.o || 0, minus: m.minus ? 1 : 0, sx: 1 / (m.sx || 1), sz: 1 / (m.sz || 1) };
      if (m.e) { w.t = 0;[w.x, w.y, w.z] = m.e;[w.rx, w.ry, w.rz] = typeof m.r === 'number' ? [m.r, m.r, m.r] : m.r; w.C = cos(m.p || 0); w.S = sin(m.p || 0); w.Cz = cos(m.q || 0); w.Sz = sin(m.q || 0); w.R = max(w.rx, w.ry, w.rz); w.c = [w.x, w.y, w.z]; w.bok = [w.x - w.R, w.y - w.R, w.z - w.R, w.x + w.R, w.y + w.R, w.z + w.R]; }
      else { w.t = 1; const { a, b } = m, r0 = m.r0, r1 = m.r1 ?? r0; Object.assign(w, { ax: a[0], ay: a[1], az: a[2], bx: (b[0] - a[0]) * w.sx, by: b[1] - a[1], bz: (b[2] - a[2]) * w.sz, r0, r1 }); w.dl = w.bx * w.bx + w.by * w.by + w.bz * w.bz || 1e-9; w.sk = min(1, m.sx || 1, m.sz || 1); const R = max(r0, r1), X = R * max(1, m.sx || 1), Z = R * max(1, m.sz || 1); w.bok = [min(a[0], b[0]) - X, min(a[1], b[1]) - R, min(a[2], b[2]) - Z, max(a[0], b[0]) + X, max(a[1], b[1]) + R, max(a[2], b[2]) + Z]; }
      return w;
    });
  }
  // odległość punktu od jednego mięśnia
  function od(w, x, y, z) {
    if (w.t) { const px = (x - w.ax) * w.sx, py = y - w.ay, pz = (z - w.az) * w.sz; let t = (px * w.bx + py * w.by + pz * w.bz) / w.dl; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = px - w.bx * t, dy = py - w.by * t, dz = pz - w.bz * t; return (sqrt(dx * dx + dy * dy + dz * dz) - (w.r0 + (w.r1 - w.r0) * t)) * w.sk; }
    let px = x - w.x, py = y - w.y, pz = z - w.z; if (w.S) { const a = py * w.C + pz * w.S; pz = pz * w.C - py * w.S; py = a; } if (w.Sz) { const a = px * w.Cz + py * w.Sz; py = py * w.Cz - px * w.Sz; px = a; }
    const a = px / w.rx, b = py / w.ry, c = pz / w.rz, k0 = sqrt(a * a + b * b + c * c), d = a / w.rx, e = b / w.ry, f = c / w.rz, k1 = sqrt(d * d + e * e + f * f); return k1 < 1e-9 ? -min(w.rx, w.ry, w.rz) : k0 * (k0 - 1) / k1;
  }
  // cały kształt: miękka suma mięśni z listy L
  function pole(L, x, y, z) {
    let d = 1e9; x = abs(x); for (let i = 0; i < L.length; i++) { const w = L[i]; let q = od(w, x, y, z); const k = w.k; if (w.minus) { q = -q; const h = k > 0 ? max(k - abs(d - q), 0) / k : 0; d = max(d, q) + h * h * k * .25; } else if (d > 1e8) d = q; else { const h = k > 0 ? max(k - abs(d - q), 0) / k : 0; d = min(d, q) - h * h * k * .25; } } return d;
  }
  // o: krok (gęstość siatki), k (domyślna miękkość), ciecia: [[nx, ny, nz, d]] płaszczyzny ucinające, bw: szerokość przejścia między kośćmi, lustro: kość lewa -> prawa
  const siatka = (M, o) => { const g = siatkaK(M, o); let r; do r = g.next(); while (!r.done); return r.value; };
  // to samo po kawałku: między krokami gra rysuje kolejne klatki
  function* siatkaK(M, o = {}) {
    const L = przygotuj(M, o.k ?? .1), s = o.krok, sy = s * (o.ky || 1), ct = o.ciecia || []; const B = [0, 1e9, 1e9, 0, -1e9, -1e9]; for (const w of L) if (!w.minus) for (let i = 0; i < 3; i++) { B[i] = min(B[i], w.bok[i]); B[i + 3] = max(B[i + 3], w.bok[i + 3]); } B[0] = 0;
    for (const [a, b, c, d, x0] of ct) if (!a && !c && x0 === undefined) b > 0 ? B[4] = min(B[4], d) : b < 0 && (B[1] = max(B[1], -d)); const kr = sy * 1.6; for (let i = 1; i < 3; i++) B[i] -= kr; for (let i = 3; i < 6; i++) B[i] += kr;
    const F = (Q, x, y, z) => { let d = pole(Q, x, y, z); for (const [a, b, c, e, x0, x1, y0] of ct) { const X = abs(x); if (x0 !== undefined && (X < x0 || X > x1 || y < y0)) continue; const q = a * X + b * y + c * z - e; if (q > d) d = q; } return d; };
    const N = [0, 1, 2].map(i => max(2, ceil((B[i + 3] - B[i]) / (i === 1 ? sy : s)))), [nx, ny, nz] = N, BL = 4, W = nx + 1, H = ny + 1, pola = new Float32Array(W * H * (nz + 1)).fill(9), lista = new Map();
    // bloki 4×4×4: tam, gdzie powierzchni na pewno nie ma, nic się nie liczy; w pozostałych liczą się tylko bliskie mięśnie
    const pz = [B[0], B[1], B[2]], pol = BL / 2 * hypot(s, sy, s) * 1.25;
    let praca = 0; const DUZO = 6; for (let K = 0; K < nz; K += BL) for (let J = 0; J < ny; J += BL) for (let I = 0; I < nx; I += BL) {
      if (praca > DUZO) { praca = 0; yield; } const cx = pz[0] + (I + BL / 2) * s, cy = pz[1] + (J + BL / 2) * sy, cz = pz[2] + (K + BL / 2) * s; let d = 1e9; const D = []; for (const w of L) { const q = od(w, cx, cy, cz); D.push(q); if (!w.minus) d = min(d, q); } const Q = L.filter((w, i) => w.minus ? D[i] < 2 * pol + w.k : D[i] < d + 2 * pol + w.k); const fs = F(L, cx, cy, cz); if (abs(fs) > pol * 1.35) { const zn = fs < 0 ? -9 : 9; if (zn < 0) for (let k = K; k <= min(nz, K + BL); k++) for (let j = J; j <= min(ny, J + BL); j++) for (let i = I; i <= min(nx, I + BL); i++) { const a = (k * H + j) * W + i; if (pola[a] === 9) pola[a] = -9; } continue; }
      praca++; lista.set((K / BL * 256 + J / BL) * 256 + I / BL, Q); for (let k = K; k <= min(nz, K + BL); k++) for (let j = J; j <= min(ny, J + BL); j++) for (let i = I; i <= min(nx, I + BL); i++) { const a = (k * H + j) * W + i; if (abs(pola[a]) === 9) pola[a] = F(Q, pz[0] + i * s, pz[1] + j * sy, pz[2] + k * s); }
    }
    // wierzchołek w każdej kostce, przez którą przechodzi powierzchnia
    const id = new Int32Array(W * H * (nz + 1)).fill(-1), V = [], NN = [], KQ = []; const e = s * .12;
    for (const [klucz, Q] of lista) { if (++praca > DUZO) { praca = 0; yield; } const K = (klucz / 65536 | 0) * BL, J = (klucz / 256 & 255) * BL, I = (klucz & 255) * BL; for (let k = K; k < min(nz, K + BL); k++) for (let j = J; j < min(ny, J + BL); j++) for (let i = I; i < min(nx, I + BL); i++) {
      const a = (k * H + j) * W + i, g = [pola[a], pola[a + 1], pola[a + W], pola[a + W + 1], pola[a + W * H], pola[a + W * H + 1], pola[a + W * H + W], pola[a + W * H + W + 1]]; let m = 0; for (let q = 0; q < 8; q++) if (g[q] < 0) m++; if (!m || m === 8) continue; let x = 0, y = 0, z = 0, n = 0; for (let q = 0; q < 8; q++) for (const r of [1, 2, 4]) { if (q & r) continue; const A = g[q], C = g[q | r]; if (A < 0 === C < 0) continue; const t = A / (A - C); x += (q & 1) + (r === 1 ? t : 0); y += (q >> 1 & 1) + (r === 2 ? t : 0); z += (q >> 2) + (r === 4 ? t : 0); n++; }
      x = pz[0] + (i + x / n) * s; y = pz[1] + (j + y / n) * sy; z = pz[2] + (k + z / n) * s; let gx, gy, gz; for (let it = 0; it < 3; it++) { const d = F(Q, x, y, z); gx = F(Q, x + e, y, z) - F(Q, max(0, x - e), y, z); gy = F(Q, x, y + e, z) - F(Q, x, y - e, z); gz = F(Q, x, y, z + e) - F(Q, x, y, z - e); const l = sqrt(gx * gx + gy * gy + gz * gz) || 1; gx /= l; gy /= l; gz /= l; if (it < 2) { const q = max(-s * .6, min(s * .6, d)); x = max(s * .04, x - gx * q); y -= gy * q; z -= gz * q; } }
      for (const [ca, cb, cc, d, x0, x1] of ct) { if ((ca !== 0) + (cb !== 0) + (cc !== 0) !== 1) continue; const os = ca ? 0 : cb ? 1 : 2, Y = d * (ca + cb + cc), p0 = pz[os] + [i, j, k][os] * (os === 1 ? sy : s); if (Y < p0 || Y >= p0 + (os === 1 ? sy : s)) continue; const X = pz[0] + (i + .5) * s; if (x0 !== undefined && (X < x0 || X > x1)) continue; const q = [x, y, z]; q[os] = Y; let d0 = pole(Q, q[0], q[1], q[2]); if (abs(d0) < s * .55 || d0 > 0) { let G; for (let it = 0; it < 4; it++) { d0 = pole(Q, q[0], q[1], q[2]); G = [pole(Q, q[0] + e, q[1], q[2]) - pole(Q, max(0, q[0] - e), q[1], q[2]), pole(Q, q[0], q[1] + e, q[2]) - pole(Q, q[0], q[1] - e, q[2]), pole(Q, q[0], q[1], q[2] + e) - pole(Q, q[0], q[1], q[2] - e)]; if (it === 3) break; const h = G.slice(); h[os] = 0; const l = hypot(...h) || 1e-9, m = max(-s * .5, min(s * .5, d0)); for (let w = 0; w < 3; w++) q[w] -= h[w] / l * m; q[0] = max(os === 0 ? 0 : s * .04, q[0]); } const l = hypot(...G) || 1; gx = G[0] / l; gy = G[1] / l; gz = G[2] / l; } [x, y, z] = q; }
      id[a] = V.length / 3; V.push(x, y, z); NN.push(gx, gy, gz); KQ.push(Q);
    } }
    // ściany: każda krawędź siatki, na której kształt zmienia znak, daje czworokąt; na płaszczyźnie symetrii łączy połowę z odbiciem
    yield; const n = V.length / 3, I = [], cz = (a, b, c, d, odw) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; odw ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }, para = (a, b, c, d, odw) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; cz(a, b, c, d, odw); cz(a + n, b + n, c + n, d + n, !odw); };
    for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = (k * H + j) * W + i, A = pola[a]; if (abs(A) === 9) continue;
      if (i < nx && j && k) { const C = pola[a + 1]; if (A < 0 !== C < 0) para(id[a - W - W * H], id[a - W * H], id[a - W], id[a], C < 0); }
      if (j < ny && k) { const C = pola[a + W]; if (A < 0 !== C < 0) { if (i) para(id[a - 1 - W * H], id[a - W * H], id[a - 1], id[a], A < 0); else { const p = id[a - W * H], q = id[a]; if (p >= 0 && q >= 0) cz(p + n, p, q + n, q, A < 0); } } }
      if (k < nz && j) { const C = pola[a + W * H]; if (A < 0 !== C < 0) { if (i) para(id[a - 1 - W], id[a - W], id[a - 1], id[a], C < 0); else { const p = id[a - W], q = id[a]; if (p >= 0 && q >= 0) cz(p + n, p, q + n, q, C < 0); } } } }
    yield;
    // kości: najbliższy mięsień decyduje, przy stawie waga przechodzi płynnie na sąsiada
    const P = new Float32Array(n * 6), R = new Float32Array(n * 6), b1 = new Uint8Array(n * 2), b2 = new Uint8Array(n * 2), w2 = new Float32Array(n * 2), w3 = [], bw = o.bw ?? .1, lu = o.lustro || {}, waga = o.waga;
    for (let i = 0; i < n; i++) { const x = V[i * 3], y = V[i * 3 + 1], z = V[i * 3 + 2]; let o1 = 0, d1 = 1e9, o2 = 0, d2 = 1e9; for (const w of KQ[i]) { if (w.minus) continue; const d = od(w, x, y, z); if (w.o === o1) { if (d < d1) d1 = d; } else if (d < d1) { o2 = o1; d2 = d1; o1 = w.o; d1 = d; } else if (d < d2) { o2 = w.o; d2 = d; } } let t = d2 > 1e8 ? 0 : .5 * max(0, 1 - (d2 - d1) / bw); if (waga) { const q = waga(x, y, z, o1, o2, t); if (q) { [o1, o2, t] = q; if (q[4]) w3.push([i, q[3], q[4]], [i + n, lu[q[3]] ?? q[3], q[4]]); } } if (t < .02) t = 0;
      for (const m of [0, 1]) { const j = i + m * n, sg = m ? -1 : 1; P[j * 3] = x * sg; P[j * 3 + 1] = y; P[j * 3 + 2] = z; R[j * 3] = NN[i * 3] * sg; R[j * 3 + 1] = NN[i * 3 + 1]; R[j * 3 + 2] = NN[i * 3 + 2]; b1[j] = m ? lu[o1] ?? o1 : o1; b2[j] = m ? lu[o2] ?? o2 : o2; w2[j] = t; } }
    const mi = [1e9, 1e9, 1e9], ma = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { const q = i % 3; if (P[i] < mi[q]) mi[q] = P[i]; if (P[i] > ma[q]) ma[q] = P[i]; }
    return { p: P, n: R, sn: R, i: n * 2 > 65535 ? Uint32Array.from(I) : Uint16Array.from(I), c: n * 2, ext: [0, 1, 2].map(q => ma[q] - mi[q]), mid: [0, 1, 2].map(q => (ma[q] + mi[q]) / 2), b1, b2, w2, w3 };
  }
  // dokłada bryłę do modelu; barwa(x,y,z,nx,ny,nz) -> [r,g,b] albo jasność
  function doModelu(k, g, kolor, o = {}, barwa) {
    const a = k.b.length; (k.sk ||= []).push([a, a + g.c]); k.add(g, kolor, o.x || 0, o.y || 0, o.z || 0, o); for (let j = 0; j < g.c; j++) { const i = a + j; k.b[i] = g.b1[j]; if (g.w2[j]) (k.w2 ||= new Map()).set(i, [g.b2[j], g.w2[j]]); if (barwa) { const c = barwa(k.p[i * 3], k.p[i * 3 + 1], k.p[i * 3 + 2], k.n[i * 3], k.n[i * 3 + 1], k.n[i * 3 + 2]); if (typeof c === 'number') { k.c[i * 3] *= c; k.c[i * 3 + 1] *= c; k.c[i * 3 + 2] *= c; } else { k.c[i * 3] = c[0]; k.c[i * 3 + 1] = c[1]; k.c[i * 3 + 2] = c[2]; } } } if (g.w3) for (const [j, b, w] of g.w3) { const q = k.w2 && k.w2.get(a + j); if (q) q.push(b, w); } return k;
  }
  // powierzchnia w danym kierunku: ile trzeba iść od punktu w środku, żeby wyjść na skórę
  function doPow(L, x, y, z, ax, ay, az, mx = 1, dok = .002) { const l = hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l; let t = 0; for (let i = 0; i < 60 && t < mx; i++) { const d = pole(L, x + ax * t, y + ay * t, z + az * t); if (d > -dok) break; t += max(dok, -d * .8); } return t; }
  return { siatka, siatkaK, doModelu, pole, przygotuj, doPow };
})();
