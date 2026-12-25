// Wycinanie rysunków ze zdjęcia. Wszystko liczy się na urządzeniu.
const Scan = (() => {
  // rozszerzenie maski o r pikseli (poziomo, potem pionowo)
  function grow(m, w, h, r) {
    const pass = (src, n, len, step, jump) => { const out = new Uint8Array(src.length); for (let a = 0; a < n; a++) { let last = -1e9, o = a * jump; for (let i = 0; i < len; i++) { if (src[o + i * step]) last = i; if (i - last <= r) out[o + i * step] = 1; } last = 1e9; for (let i = len - 1; i >= 0; i--) { if (src[o + i * step]) last = i; if (last - i <= r) out[o + i * step] = 1; } } return out; };
    return pass(pass(m, h, w, 1, w), w, h, w, 1);
  }
  function outside(wall, w, h) { // co jest połączone z brzegiem zdjęcia
    const seen = new Uint8Array(w * h), q = new Int32Array(w * h); let n = 0;
    const add = i => { if (!wall[i] && !seen[i]) { seen[i] = 1; q[n++] = i; } };
    for (let x = 0; x < w; x++) { add(x); add((h - 1) * w + x); } for (let y = 0; y < h; y++) { add(y * w); add(y * w + w - 1); }
    for (let k = 0; k < n; k++) { const i = q[k], x = i % w; if (x) add(i - 1); if (x < w - 1) add(i + 1); if (i >= w) add(i - w); if (i < w * (h - 1)) add(i + w); }
    return seen;
  }
  // jasność kartki w każdym miejscu, żeby cień nie przeszkadzał
  function paperLight(d, w, h) {
    const B = 16, bw = Math.ceil(w / B), bh = Math.ceil(h / B), out = [];
    for (let c = 0; c < 3; c++) {
      let a = new Float32Array(bw * bh);
      for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const v = d[(y * w + x) * 4 + c], b = (y >> 4) * bw + (x >> 4); if (v > a[b]) a[b] = v; }
      const R = Math.max(3, Math.round(Math.max(bw, bh) / 7));
      const f = (src, fn) => { const o = new Float32Array(src.length); for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) o[y * bw + x] = fn(src, x, y); return o; };
      a = f(a, (s, x, y) => { let m = 0; for (let j = Math.max(0, y - R); j <= Math.min(bh - 1, y + R); j++) for (let i = Math.max(0, x - R); i <= Math.min(bw - 1, x + R); i++) m = Math.max(m, s[j * bw + i]); return m; });
      a = f(a, (s, x, y) => { let m = 0, n = 0; for (let j = Math.max(0, y - R); j <= Math.min(bh - 1, y + R); j++) for (let i = Math.max(0, x - R); i <= Math.min(bw - 1, x + R); i++) { m += s[j * bw + i]; n++; } return m / n; });
      out.push(a);
    }
    return (x, y, c) => Math.max(40, out[c][(y >> 4) * bw + (x >> 4)]);
  }
  function run(src, crop, level, again) {
    const s = Math.min(1, 760 / Math.max(crop.w, crop.h)), w = Math.max(8, Math.round(crop.w * s)), h = Math.max(8, Math.round(crop.h * s));
    const c = cv(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, crop.x, crop.y, crop.w, crop.h, 0, 0, w, h);
    const im = g.getImageData(0, 0, w, h), d = im.data, N = w * h, edge = [[], [], []];
    for (let i = 0; i < N; i++) { const x = i % w, y = i / w | 0; if (x < 4 || y < 4 || x > w - 5 || y > h - 5) for (let k = 0; k < 3; k++) edge[k].push(d[i * 4 + k]); }
    const med = edge.map(a => a.sort((p, q) => p - q)[a.length >> 1]), lum = (med[0] + med[1] + med[2]) / 3;
    const paper = again || (lum > 115 && Math.max(...med) - Math.min(...med) < 60);
    const ink = new Uint8Array(N), t = .36 - level * .028; let light;
    if (paper) {
      light = paperLight(d, w, h);
      for (let i = 0; i < N; i++) { const x = i % w, y = i / w | 0, r = d[i * 4] / light(x, y, 0), a = d[i * 4 + 1] / light(x, y, 1), b = d[i * 4 + 2] / light(x, y, 2), mn = Math.min(r, a, b), mx = Math.max(r, a, b); if (1 - mn > t * 1.5 || mx - mn > t * .8) ink[i] = 1; }
    } else for (let i = 0; i < N; i++) { const e = Math.hypot(d[i * 4] - med[0], d[i * 4 + 1] - med[1], d[i * 4 + 2] - med[2]); if (e > 30 + t * 220) ink[i] = 1; }
    const seal = 3, out = grow(outside(grow(ink, w, h, seal), w, h), w, h, seal), obj = new Uint8Array(N);
    for (let i = 0; i < N; i++) obj[i] = ink[i] || !out[i] ? 1 : 0;
    // grupy: części blisko siebie to jeden rysunek
    const near = grow(obj, w, h, paper ? 7 : 2), id = new Int32Array(N), q = new Int32Array(N), list = [];
    for (let i0 = 0; i0 < N; i0++) if (near[i0] && !id[i0]) {
      const o = { n: list.length + 1, a: 0, x0: w, y0: h, x1: 0, y1: 0, l: 0 }; let n = 0; q[n++] = i0; id[i0] = o.n;
      for (let k = 0; k < n; k++) { const i = q[k], x = i % w, y = i / w | 0; if (obj[i]) { o.a++; o.l += d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]; if (x < o.x0) o.x0 = x; if (x > o.x1) o.x1 = x; if (y < o.y0) o.y0 = y; if (y > o.y1) o.y1 = y; } for (const j of [x ? i - 1 : i, x < w - 1 ? i + 1 : i, i >= w ? i - w : i, i < N - w ? i + w : i]) if (near[j] && !id[j]) { id[j] = o.n; q[n++] = j; } }
      list.push(o);
    }
    const big = list.filter(o => o.a > N * .002 && o.x1 - o.x0 > 18 && o.y1 - o.y0 > 18).sort((p, q) => q.a - p.a);
    // jasna kartka leżąca na stole: wejdź do środka kartki
    if (!paper && big[0] && big[0].a > N * .3 && big[0].l / big[0].a / 3 > 120) { const o = big[0], ix = (o.x1 - o.x0) * .05, iy = (o.y1 - o.y0) * .05; return run(src, { x: crop.x + (o.x0 + ix) / s, y: crop.y + (o.y0 + iy) / s, w: (o.x1 - o.x0 - 2 * ix) / s, h: (o.y1 - o.y0 - 2 * iy) / s }, level, true); }
    const rim = grow(obj, w, h, paper ? 4 : 0);
    return big.slice(0, 12).map(o => {
      const p = 8, W = o.x1 - o.x0 + p * 2, H = o.y1 - o.y0 + p * 2, pc = cv(W, H), pg = pc.getContext('2d'), pi = pg.createImageData(W, H), e = pi.data;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x + o.x0 - p, Y = y + o.y0 - p; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const i = Y * w + X; if (id[i] !== o.n || !rim[i]) continue; const j = (y * W + x) * 4; for (let k = 0; k < 3; k++) e[j + k] = light ? Math.min(255, d[i * 4 + k] / light(X, Y, k) * 262) : d[i * 4 + k]; e[j + 3] = 255; }
      pg.putImageData(pi, 0, 0);
      const f = Math.min(1, 400 / Math.max(W, H)), r = cv(Math.max(1, W * f | 0), Math.max(1, H * f | 0)); r.getContext('2d').drawImage(pc, 0, 0, r.width, r.height);
      return sticker(r, 5);
    });
  }
  return { run };
})();
