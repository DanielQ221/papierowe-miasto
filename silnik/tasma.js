// Silnik gry, część 14: taśma i wiatr. Taśma to łańcuch lekkich punktów między słupkami: ugina się, faluje na wietrze,
// a przejechana autem pęka, zaczepia się o zderzak i ciągnie za samochodem, aż spadnie na ziemię.
Silnik.tasma = (() => {
  const K = Silnik.kolizje, V = () => new TH.Vector3(), a = V(), b = V(), t1 = V(), up = new TH.Vector3(0, 1, 0), nr = V(), all = new Set(), ODC = .55, SZ = .075; let T = 0;
  const WZ = { ostrz: ['#e5342b', '#ffffff'], budowa: ['#f5b400', '#26222a'], policja: ['#ffffff', '#2f5fc4'] }, mat = {};
  // wzór powtarza się co metr; policyjna ma napis
  function material(k) {
    if (mat[k]) return mat[k]; const c = document.createElement('canvas'), [A, B] = WZ[k]; c.width = 256; c.height = 32; const x = c.getContext('2d'); x.fillStyle = B; x.fillRect(0, 0, 256, 32); x.fillStyle = A; if (k === 'policja') { x.font = '800 24px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLICJA', 128, 17, 150); for (const q of [8, 220]) { x.beginPath(); x.moveTo(q, 32); x.lineTo(q + 12, 0); x.lineTo(q + 28, 0); x.lineTo(q + 16, 32); x.fill(); } } else for (let i = -1; i < 5; i++) { x.beginPath(); x.moveTo(i * 64, 32); x.lineTo(i * 64 + 32, 0); x.lineTo(i * 64 + 64, 0); x.lineTo(i * 64 + 32, 32); x.fill(); }
    const t = new TH.CanvasTexture(c); t.wrapS = TH.RepeatWrapping; t.anisotropy = 4; return mat[k] = new TH.MeshLambertMaterial({ map: t, side: TH.DoubleSide, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .18 });
  }
  // podmuchy: powolna fala, która idzie przez okolicę; siła zależy od pogody
  let moc = 1; function wiatr(x, z, o) { const f = T * .55 - x * .045 - z * .03, p = .45 + .4 * Math.sin(f) + .28 * Math.sin(f * 2.7 + 1.3) + .16 * Math.sin(T * 4.3 + x * .4), q = Math.sin(T * .07) * .9 + .6, t0 = 0; let s = Math.max(.05, p) * 5.2 * moc; s *= typeof Pogoda !== 'undefined' ? .4 + Pogoda.s.wiatr * .16 : 1; o.x = Math.sin(q) * s; o.z = Math.cos(q) * s; o.y = Math.sin(T * 3.1 + x + z) * .5 * moc; return o; }
  const w3 = V();
  class Tasma {
    // P: miejsca zaczepienia; każde to [x, y, z], słupek z fizyką { rz, h } albo funkcja () => [x, y, z]
    constructor(P, wz = 'ostrz', luz = 1.035) {
      this.p = []; this.w = []; this.piny = new Map(); this.wz = wz; this.luz = luz; this.stan = 'wisi'; this.t = 0; this.spi = false; this.cisza = 0; this.hak = null; if (P.length) this.pin(0, P[0], this.wezel(this.miejsce(P[0]))); for (let i = 1; i < P.length; i++) this.przeslo(P[i]); this.siatka(); all.add(this);
    }
    miejsce(q) { if (typeof q === 'function') return q(); if (q.rz) { a.set(0, q.h, 0).applyQuaternion(q.rz.q).add(q.rz.p); return [a.x, a.y, a.z]; } return q; }
    wezel(m) { const v = new TH.Vector3(...m); this.p.push(v); this.w.push(v.clone()); return this.p.length - 1; }
    pin(i, q) { this.piny.set(i, q); }
    przeslo(q) { const A = this.p[this.p.length - 1].clone(), m = this.miejsce(q), d = Math.hypot(m[0] - A.x, m[1] - A.y, m[2] - A.z), n = Math.max(1, Math.round(d * this.luz / ODC)); this.odc ??= d * this.luz / n; for (let i = 1; i <= n; i++) { const k = i / n; this.wezel([A.x + (m[0] - A.x) * k, A.y + (m[1] - A.y) * k - Math.sin(k * Math.PI) * .12, A.z + (m[2] - A.z) * k]); } this.pin(this.p.length - 1, q); }
    // taśma rozwijana z rolki: koniec idzie za ręką, a po drodze przybywa punktów
    rozwin(m) { const n = this.p.length, L = this.p[n - 1], d = Math.hypot(m[0] - L.x, m[1] - L.y, m[2] - L.z); if (d > ODC * .96) { this.wezel(m); this.siatka(); } }
    zwin(m) { const n = this.p.length; if (n < 3) return false; const L = this.p[n - 2], d = Math.hypot(m[0] - L.x, m[1] - L.y, m[2] - L.z); if (d < ODC * .9) { this.p.pop(); this.w.pop(); this.piny.delete(n - 1); this.piny.delete(n - 2); this.siatka(); } return true; }
    siatka() {
      const n = this.p.length, q = this.g, zm = q && q.n >= n; if (!zm) { const N = q ? Math.ceil(n * 1.6) + 4 : n, g = new TH.BufferGeometry(), I = []; g.setAttribute('position', new TH.BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute('normal', new TH.BufferAttribute(new Float32Array(N * 6), 3)); const uv = new Float32Array(N * 4); for (let i = 0; i < N; i++) { uv[i * 4] = uv[i * 4 + 2] = i * ODC; uv[i * 4 + 3] = 1; } g.setAttribute('uv', new TH.BufferAttribute(uv, 2)); for (let i = 0; i < N - 1; i++) { const o = i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } g.setIndex(I); if (this.m) { this.m.geometry.dispose(); this.m.geometry = g; } else { this.m = new TH.Mesh(g, material(this.wz)); this.m.frustumCulled = false; this.m.castShadow = false; Silnik.env.scena.add(this.m); } this.g = { n: N, g }; }
      this.g.g.setDrawRange(0, Math.max(0, n - 1) * 6);
    }
    krok(h) {
      if (this.spi) return; const P = this.p, W = this.w, n = P.length, L = this.odc || ODC; wiatr(P[n >> 1].x, P[n >> 1].z, w3); let ruch = 0;
      for (let i = 0; i < n; i++) { const p = P[i], w = W[i], vx = (p.x - w.x) / h, vy = (p.y - w.y) / h, vz = (p.z - w.z) / h, le = p.y - (this.gr ? this.gr[i] : -99) < .1, f = Math.sin(T * 9 + i * 1.3) * .6 + Math.sin(T * 5.3 - i * .7) * .5, k = le ? .5 : 2.4; const ax = (w3.x * (1 + f * .35) - vx) * k, ay = (w3.y + f * 1.6 * moc - vy) * k - 9.8, az = (w3.z * (1 - f * .3) - vz) * k; w.copy(p); p.x += (vx + ax * h) * h; p.y += (vy + ay * h) * h; p.z += (vz + az * h) * h; ruch += Math.abs(vx) + Math.abs(vy) + Math.abs(vz); }
      for (let it = 0; it < 7; it++) { for (let i = 1; i < n; i++) { const A = P[i - 1], B = P[i]; a.copy(B).sub(A); const d = a.length() || 1e-6; if (d <= L) continue; const pa = this.piny.has(i - 1), pb = this.piny.has(i); if (pa && pb) continue; const k = (d - L) / d / (pa || pb ? 1 : 2); if (!pa) A.addScaledVector(a, k); if (!pb) B.addScaledVector(a, -k); } for (const [i, q] of this.piny) { const m = q.m; if (m) { P[i].set(m[0], m[1], m[2]); W[i].copy(P[i]); } } if (this.gr) for (let i = 0; i < n; i++) { const y = this.gr[i] + .02; if (P[i].y < y) { P[i].y = y; if (!it) { const w = W[i]; w.x += (P[i].x - w.x) * .06; w.z += (P[i].z - w.z) * .06; } } } }
      this.ruch = ruch / n;
    }
    klatka(dt) {
      this.t += dt; const P = this.p, n = P.length, [gx, gz] = Silnik.env.gracz(), d = Math.hypot(P[0].x - gx, P[0].z - gz), d2 = Math.hypot(P[n - 1].x - gx, P[n - 1].z - gz), blisko = Math.min(d, d2) < 62 || !!this.hak; this.m.visible = Math.min(d, d2) < 120; this.spi = !blisko; if (!blisko) return;
      for (const q of this.piny.values()) q.m = this.miejsce(q); if (!this.gr || this.gr.length !== n || (this.gT = (this.gT || 0) - dt) < 0) { this.gT = .12; this.gr = P.map(p => K.ziemia(p.x, p.z, p.y + .4)); }
      this.maluj();
    }
    maluj() {
      const P = this.p, n = P.length, q = this.g.g.attributes, A = q.position.array, N = q.normal.array; for (let i = 0; i < n; i++) { const p = P[i], u = P[Math.min(n - 1, i + 1)], v = P[Math.max(0, i - 1)]; t1.copy(u).sub(v); if (t1.lengthSq() < 1e-8) t1.set(1, 0, 0); t1.normalize(); const nad = this.gr ? p.y - this.gr[i] : 1, le = Math.max(0, 1 - nad / .16), tw = Math.sin(T * 5.6 + i * .9) * .35 * moc + Math.sin(T * 2.1 - i * .35) * .3 + le * 1.5; b.copy(up).addScaledVector(t1, -up.dot(t1)); if (b.lengthSq() < .01) b.set(1, 0, 0).addScaledVector(t1, -t1.x); b.normalize(); nr.copy(t1).cross(b); b.multiplyScalar(Math.cos(tw)).addScaledVector(nr, Math.sin(tw)); nr.copy(t1).cross(b); const o = i * 6; A[o] = p.x - b.x * SZ; A[o + 1] = p.y - b.y * SZ + le * .015; A[o + 2] = p.z - b.z * SZ; A[o + 3] = p.x + b.x * SZ; A[o + 4] = p.y + b.y * SZ + le * .015; A[o + 5] = p.z + b.z * SZ; for (const e of [0, 3]) { N[o + e] = nr.x; N[o + e + 1] = Math.abs(nr.y) + .25; N[o + e + 2] = nr.z; } } q.position.needsUpdate = q.normal.needsUpdate = true;
    }
    // bryła auta: c = { x, y, z, h, w, l, v }; prawda, gdy taśma właśnie pękła
    auto(c) {
      if (this.spi) return false; const s = Math.sin(c.h), k = Math.cos(c.h), P = this.p, n = P.length; let kt = -1, bd = 9; const w = c.w + .06, l = c.l + .08;
      for (let i = 0; i < n; i++) { const dx = P[i].x - c.x, dz = P[i].z - c.z, y = P[i].y - c.y; if (Math.abs(dx) > l + 1 || Math.abs(dz) > l + 1 || y < .12 || y > c.wys + .05) continue; const L = dx * s + dz * k, S = dx * k - dz * s; if (Math.abs(L) > l || Math.abs(S) > w) continue;
        if (this.hak && this.hak.c === c.r && this.piny.has(i)) continue; const przod = l - Math.abs(L), bok = w - Math.abs(S), gora = c.wys + .05 - y; if (Math.abs(S) < bd) { bd = Math.abs(S); kt = i; } if (this.hak && gora < Math.min(przod, bok)) P[i].y += gora; else if (bok < przod) { const q = Math.sign(S) * bok; P[i].x += k * q; P[i].z -= s * q; } else { const q = Math.sign(L) * przod; P[i].x += s * q; P[i].z += k * q; } }
      if (kt < 0) { // węzły są rzadsze niż auto wąskie, więc sprawdza się też środki odcinków
        for (let i = 1; i < n; i++) { const dx = (P[i].x + P[i - 1].x) / 2 - c.x, dz = (P[i].z + P[i - 1].z) / 2 - c.z, y = (P[i].y + P[i - 1].y) / 2 - c.y; if (y < .12 || y > c.wys || Math.abs(dx * s + dz * k) > l || Math.abs(dx * k - dz * s) > w) continue; kt = i; break; } if (kt < 0) return false;
      }
      if (this.hak || Math.abs(c.v) < 1.2) return false; return this.zerwij(kt, c);
    }
    // pęka przy jednym ze słupków, a środek zaczepia się o zderzak
    zerwij(i, c) {
      const s = Math.sin(c.h), k = Math.cos(c.h), P = this.p, L = Math.sign(c.v || 1) * (c.l + .04), S = Math.max(-c.w * .8, Math.min(c.w * .8, (P[i].x - c.x) * k - (P[i].z - c.z) * s)), y = Math.min(c.wys * .62, Math.max(.35, P[i].y - c.y)); let od = -1, po = -1; for (const j of this.piny.keys()) { if (j < i && j > od) od = j; if (j > i && (po < 0 || j < po)) po = j; }
      const cz = []; // przęsło odrywa się od obu słupków, a reszta zostaje tam, gdzie wisiała
      if (od > 0) cz.push([0, od]); if (po >= 0 && po < P.length - 1) cz.push([po, P.length - 1]); const Q = od < 0 ? 0 : od, R = po < 0 ? P.length - 1 : po; for (const [u, v] of cz) { const t = Object.create(Tasma.prototype); Object.assign(t, { p: P.slice(u, v + 1).map(q => q.clone()), w: this.w.slice(u, v + 1).map(q => q.clone()), piny: new Map(), wz: this.wz, luz: this.luz, odc: this.odc, stan: 'wisi', t: 0, spi: false, cisza: 0, hak: null, grupa: this.grupa }); for (const [j, q] of this.piny) if (j >= u && j <= v) t.piny.set(j - u, q); t.siatka(); all.add(t); if (this.grupa) this.grupa.push(t); }
      const dl = R - Q, x = Math.max(1, Math.min(dl - 1, i - Q)); this.p = P.slice(Q, R + 1); this.w = this.w.slice(Q, R + 1); this.piny = new Map(); this.gr = null; this.siatka(); this.stan = 'ciagnie'; this.t = 0; const r = c.r; this.hak = { c: r, t: 11 + Math.random() * 12 }; this.piny.set(x, () => { const s2 = Math.sin(r.h), k2 = Math.cos(r.h), gy = r.gy ?? r.g.position.y; return [r.x + s2 * L + k2 * S, gy + y, r.z + k2 * L - s2 * S]; }); this.piny.get(x).m = this.miejsce(this.piny.get(x)); Silnik.emit('tasma', { x: c.x, y: c.y + 1, z: c.z, r }); return true;
    }
    pusc() { if (!this.hak) return; this.hak = null; this.piny.clear(); this.stan = 'lezy'; this.t = 0; }
    usun() { all.delete(this); if (this.m) { this.m.parent && this.m.parent.remove(this.m); this.m.geometry.dispose(); } }
  }
  // ludzie: taśma ugina się, a wysoką podnosi się nad głowę i przechodzi pod nią
  function osoba(x, y, z) { for (const t of all) { if (t.spi || t.hak) continue; for (const p of t.p) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d > .8 || p.y - y > 2.3 || p.y < y + .4) continue; p.y += (y + 1.95 - p.y) * (1 - d / .8) * .5; } } }
  Silnik.system('tasma', { order: 11, krok(h) { if (!all.size) return; for (const t of all) t.krok(h * 1); }, klatka(dt) { T += dt; for (const t of [...all]) { t.klatka(dt); if (t.hak && (t.t > t.hak.t || !t.hak.c.g.parent)) t.pusc(); const [x, z] = Silnik.env.gracz(), p = t.p[0]; if (t.stan === 'lezy' && t.t > 50 && Math.hypot(p.x - x, p.z - z) > 15 || t.stan !== 'wisi' && Math.hypot(p.x - x, p.z - z) > 130) t.usun(); } } });
  return { nowa: (P, wz, luz) => new Tasma(P, wz, luz), osoba, auto(c) { let n = 0; for (const t of [...all]) if (t.auto(c)) n++; return n; }, wiatr, set moc(v) { moc = v; }, get moc() { return moc; }, get wszystkie() { return all; }, WZ };
})();
