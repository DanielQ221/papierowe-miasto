// Silnik gry, część 12: szukanie drogi. Gdy coś stoi w poprzek, kierowca nie czeka bez końca i nie pcha się na siłę,
// tylko planuje krótki objazd: dzieli okolicę na metrowe pola, znajduje najkrótszą wolną drogę i prostuje ją.
Silnik.droga = (() => {
  const RUCHY = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]];
  // wolne(x, z) mówi, czy środek pojazdu może tam stanąć; wynik to punkty [x, z] bez startu albo null
  // ile: najwyżej tyle pól wolno sprawdzić, żeby gra się nie zacięła
  function szukaj(sx, sz, gx, gz, wolne, R = 19, ile = 700) {
    const N = R * 2 + 1, X0 = (sx + gx) / 2 - R, Z0 = (sz + gz) / 2 - R, id = (i, j) => i * N + j, pole = (x, z) => [Math.max(0, Math.min(N - 1, Math.round(x - X0))), Math.max(0, Math.min(N - 1, Math.round(z - Z0)))];
    const zna = new Int8Array(N * N), ok = (i, j) => { const k = id(i, j); return (zna[k] ||= wolne(X0 + i, Z0 + j) ? 1 : -1) > 0; }, [si, sj] = pole(sx, sz); let [gi, gj] = pole(gx, gz);
    if (!ok(gi, gj)) { let b = 9, w = null; for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) { const i = gi + a, j = gj + c, d = Math.hypot(a, c); if (i >= 0 && j >= 0 && i < N && j < N && d < b && ok(i, j)) { b = d; w = [i, j]; } } if (!w) return null; [gi, gj] = w; }
    const koszt = new Float32Array(N * N).fill(1e9), skad = new Int32Array(N * N).fill(-1), gotowe = new Uint8Array(N * N), L = [id(si, sj)]; koszt[L[0]] = 0; zna[L[0]] = 1; const h = k => Math.hypot((k / N | 0) - gi, k % N - gj);
    // pola tuż przy starcie bywają w obrysie przeszkody: wolno z nich wyjechać, ale to kosztuje
    const blisko = (i, j) => Math.hypot(i - si, j - sj) < 2.3; let cel = -1;
    while (L.length) {
      let q = 0; for (let n = 1; n < L.length; n++) if (koszt[L[n]] + h(L[n]) < koszt[L[q]] + h(L[q])) q = n; const k = L[q]; L[q] = L[L.length - 1]; L.pop(); if (gotowe[k]) continue; if (--ile < 0) return null; gotowe[k] = 1; const i = k / N | 0, j = k % N; if (i === gi && j === gj) { cel = k; break; }
      for (const [a, b, c] of RUCHY) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= N || v >= N) continue; const w = id(u, v); if (gotowe[w]) continue; const f = ok(u, v); if (!f && !blisko(u, v)) continue; if (a && b && !(ok(i + a, j) && ok(i, j + b)) && !blisko(u, v)) continue; const e = koszt[k] + c * (f ? 1 : 4); if (e < koszt[w]) { koszt[w] = e; skad[w] = k; L.push(w); } }
    }
    if (cel < 0) return null; const P = []; for (let k = cel; k >= 0; k = skad[k]) P.unshift([X0 + (k / N | 0), Z0 + k % N]); P[0] = [sx, sz];
    // prostowanie: jedziemy najdalej, jak się da po linii
    const prosto = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .6); for (let i = 1; i < n; i++) { const [u, v] = pole(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); if (!ok(u, v)) return false; } return true; }, W = []; let i = 0; while (i < P.length - 1) { let j = P.length - 1; while (j > i + 1 && !prosto(P[i], P[j])) j--; W.push(P[j]); i = j; } return W;
  }
  return { szukaj };
})();
