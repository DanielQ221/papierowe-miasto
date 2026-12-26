// Silnik gry, część 4: ragdoll. Ciało to 14 punktów połączonych prętami. Przy upadku punkty lecą swobodnie,
// odbijają się od ziemi i ścian, a z ich położenia liczy się obrót każdej kości modelu.
Silnik.ragdoll = (() => {
  // punkty: biodra L P, barki L P, głowa, łokcie, dłonie, kolana, stopy, klatka, plecy
  // smukła sylwetka stylu realistycznego i stara, okrągła lalka stylu rysunkowego mają własne wymiary
  const P0 = REAL ? [[.11, 1.08, 0], [-.11, 1.08, 0], [.262, 1.78, 0], [-.262, 1.78, 0], [0, 2.187, .01], [.297, 1.38, 0], [-.297, 1.38, 0], [.317, .97, 0], [-.317, .97, 0], [.11, .62, .01], [-.11, .62, .01], [.11, .12, 0], [-.11, .12, 0], [0, 1.5, .13]] : [[.2, 1.08, 0], [-.2, 1.08, 0], [.42, 1.8, 0], [-.42, 1.8, 0], [0, 2.62, .02], [.52, 1.4, 0], [-.52, 1.4, 0], [.56, 1, 0], [-.56, 1, 0], [.2, .62, .02], [-.2, .62, .02], [.2, .12, 0], [-.2, .12, 0], [0, 1.5, .26]],
    RAD = REAL ? [.07, .07, .06, .06, .06, .04, .04, .03, .03, .05, .05, .04, .04, .05] : [.14, .14, .12, .12, .28, .07, .07, .08, .08, .08, .08, .08, .08, .1], WAGA = [1, 1, 1, 1, .8, 1.6, 1.6, 2, 2, 1.3, 1.3, 1.6, 1.6, 1];
  const PRET = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2], [13, 0], [13, 1], [13, 2], [13, 3], [4, 2], [4, 3], [2, 5], [5, 7], [3, 6], [6, 8], [0, 9], [9, 11], [1, 10], [10, 12]].map(([a, b]) => [a, b, Math.hypot(P0[a][0] - P0[b][0], P0[a][1] - P0[b][1], P0[a][2] - P0[b][2])]);
  // stawy nie zginają się bez końca: najmniejsze odległości między punktami
  const MIN = REAL ? [[2, 7, .34], [3, 8, .34], [0, 11, .5], [1, 12, .5], [4, 0, .92], [4, 1, .92], [4, 13, .55], [9, 10, .15], [11, 12, .13], [7, 13, .2], [8, 13, .2], [5, 0, .24], [6, 1, .24], [9, 2, .7], [10, 3, .7]] : [[2, 7, .42], [3, 8, .42], [0, 11, .5], [1, 12, .5], [4, 0, 1.28], [4, 1, 1.28], [4, 13, 1], [9, 10, .22], [11, 12, .2], [7, 13, .34], [8, 13, .34], [5, 0, .3], [6, 1, .3], [9, 2, .7], [10, 3, .7]];
  const V = () => new TH.Vector3(), a = V(), b = V(), X = V(), Y = V(), Z = V(), D = new TH.Vector3(0, -1, 0), M = new TH.Matrix4(), qT = new TH.Quaternion(), qi = new TH.Quaternion(), q1 = new TH.Quaternion(), all = new Set(), K = Silnik.kolizje;
  // Styk całym ciałem: dla każdej kości najbardziej wystające punkty siatki (plecy, łokieć, pięta, czubek nosa).
  // Żaden nie może zejść pod ziemię, więc leżący człowiek opiera się na ciele, a nie na środku kości.
  // Kość: [rodzic, punkt początku, punkt końca]; tułów opiera się na biodrach i barkach.
  const WARSTWA = .03, KIER = []; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const k of [-1, 0, 1]) if (i || j || k) KIER.push([i, j, k]);
  const KON = { 3: [2, 5], 4: [5, 7], 5: [3, 6], 6: [6, 8], 7: [0, 9], 8: [9, 11], 9: [1, 10], 10: [10, 12] }, OBR = Array.from({ length: 11 }, () => new TH.Quaternion()), GDZIE = Array.from({ length: 11 }, () => new TH.Vector3()), S1 = V();
  // najbardziej wystające punkty każdej kości, liczone raz na model (człowiek albo zwierzę)
  function punkty(u) {
    const k = u.lod && u.lod.k; if (!k || !u.spocz) return null; const zr = k.wzor || k; if (zr.pkt) return zr.pkt; const A = (k.g || k.geo(true)).attributes, P = A.position.array, I = A.skinIndex.array, W = A.skinWeight && A.skinWeight.array, R = u.spocz.map(q => q.slice(1)), czl = u.kind === 'human', naj = R.map(() => null), O = [];
    for (let v = 0; v < P.length / 3; v++) { let b = I[v * 4]; if (W && W[v * 4] < .75) continue; if (czl && b > 10) b = 2; const x = P[v * 3] - R[b][0], y = P[v * 3 + 1] - R[b][1], z = P[v * 3 + 2] - R[b][2], L = naj[b] ||= KIER.map(() => [-1e9, 0, 0, 0]); for (let i = 0; i < 26; i++) { const q = KIER[i], d = q[0] * x + q[1] * y + q[2] * z; if (d > L[i][0]) { const e = L[i]; e[0] = d; e[1] = x; e[2] = y; e[3] = z; } } }
    for (const N of naj) { const L = [], byl = new Set(); for (const e of N || []) { if (e[0] < -1e8) continue; const kl = Math.round(e[1] * 40) + ',' + Math.round(e[2] * 40) + ',' + Math.round(e[3] * 40); if (!byl.has(kl)) { byl.add(kl); L.push([e[1], e[2], e[3]]); } } O.push(L); }
    return zr.pkt = { O, R };
  }
  function wypukle(u) {
    const q = punkty(u); if (!q) return null; if (q.styk) return q.styk; const { R } = q;
    const O = []; for (let b = 0; b < 11; b++) { const L = []; for (const p of q.O[b] || []) { let w; // udział punktów szkieletu w tym miejscu
      if (KON[b]) { const [i, j] = KON[b], l = Math.hypot(P0[i][0] - P0[j][0], P0[i][1] - P0[j][1], P0[i][2] - P0[j][2]), t = Math.min(1, Math.max(0, -p[1] / l)); w = [[i, 1 - t], [j, t]]; }
      else if (b === 2) { const t = Math.min(1, Math.max(.35, (p[1] + R[2][1] - P0[2][1]) / (P0[4][1] - P0[2][1]))); w = [[4, t], [2, (1 - t) / 2], [3, (1 - t) / 2]]; }
      else { const t = Math.min(1, Math.max(0, (p[1] + R[b][1] - P0[0][1]) / (P0[2][1] - P0[0][1]))), s = Math.min(1, Math.max(0, (p[0] + R[b][0]) / (2 * P0[2][0]) + .5)); w = [[0, (1 - t) * s], [1, (1 - t) * (1 - s)], [2, t * s], [3, t * (1 - s)]]; }
      w = w.filter(q => q[1] > .02); L.push({ p, w, m: 1 / w.reduce((n, q) => n + q[1] * q[1], 0) }); } O.push(L); }
    return q.styk = { O, R };
  }
  class Lalka {
    // o: { g, u } model człowieka; ped: { x, y, z } prędkość; krec: obrót na sekundę wokół osi poziomej
    constructor(o, ped, krec = 0, bok = 0) {
      this.o = o; this.s = o.g.scale.x; this.p = []; this.w = []; this.t = 0; this.cisza = 0; this.spi = false; const g = o.g, s = this.s, h = Silnik.H; g.updateMatrixWorld(true); const pose = this.zmodelu(o), c = pose[13]; const ox = Math.cos(g.rotation.y), oz = -Math.sin(g.rotation.y);
      pose.forEach((v, i) => { this.p[i] = v.clone(); a.copy(v).sub(c); X.set(ox * krec, bok, oz * krec).cross(a); this.w[i] = v.clone().sub(b.set(ped.x + X.x + (Math.random() - .5) * .8, ped.y + X.y, ped.z + X.z + (Math.random() - .5) * .8).multiplyScalar(h)); }); this.pret = PRET.map(([i, j, l]) => [i, j, l * s]); this.min = MIN.map(([i, j, l]) => [i, j, l * s]); this.stuk = 0; this.st = wypukle(o.u); if (this.st) { const B = o.u.bones; this.st = { R: this.st.R, O: this.st.O.map((L, b) => { const { x, y, z } = B[b].scale; return Math.abs(x - 1) + Math.abs(y - 1) + Math.abs(z - 1) < .06 ? L : L.map(v => ({ ...v, p: [v.p[0] * x, v.p[1] * y, v.p[2] * z] })); }) }; } all.add(this);
    }
    // bieżąca poza modelu jako punkty, żeby przejście w upadek było płynne
    zmodelu(o) { const B = o.u.bones, W = (i, x, y, z) => new TH.Vector3(x, y, z).applyMatrix4(B[i].matrixWorld); return REAL ? [W(0, .11, -.02, 0), W(0, -.11, -.02, 0), W(3, 0, 0, 0), W(5, 0, 0, 0), W(2, 0, .6, .02), W(4, 0, 0, 0), W(6, 0, 0, 0), W(4, .02, -.41, 0), W(6, -.02, -.41, 0), W(8, 0, 0, .01), W(10, 0, 0, .01), W(8, 0, -.5, 0), W(10, 0, -.5, 0), W(1, 0, .3, .13)] : [W(0, .2, 0, 0), W(0, -.2, 0, 0), W(3, 0, 0, 0), W(5, 0, 0, 0), W(2, 0, .6, .02), W(4, 0, 0, 0), W(6, 0, 0, 0), W(4, .04, -.4, 0), W(6, -.04, -.4, 0), W(8, 0, 0, .02), W(10, 0, 0, .02), W(8, 0, -.5, 0), W(10, 0, -.5, 0), W(1, 0, .3, .26)]; }
    get x() { return this.p[13].x; } get z() { return this.p[13].z; } get y() { return this.p[13].y; }
    krok(h) {
      if (this.spi) return; this.t += h; const G = Silnik.G * 1.35 * h * h, P = this.p, W = this.w, s = this.s; let ruch = 0; const gr = this.gr ||= []; if ((this.licz = (this.licz || 0) + 1) % 4 === 1) for (let i = 0; i < 14; i++) gr[i] = K.ziemia(P[i].x, P[i].z, P[i].y + .3);
      for (let i = 0; i < 14; i++) { const p = P[i], w = W[i], vx = (p.x - w.x) * .9985, vy = (p.y - w.y) * .9985, vz = (p.z - w.z) * .9985; w.copy(p); p.x += vx; p.y += vy - G; p.z += vz; ruch += Math.abs(vx) + Math.abs(vy) + Math.abs(vz); }
      for (let it = 0; it < 5; it++) { for (const [i, j, l] of this.pret) { a.copy(P[j]).sub(P[i]); const d = a.length() || 1e-6, wi = WAGA[i], wj = WAGA[j], k = (d - l) / d / (wi + wj); P[i].addScaledVector(a, k * wi); P[j].addScaledVector(a, -k * wj); } for (const [i, j, l] of this.min) { a.copy(P[j]).sub(P[i]); const d = a.length() || 1e-6; if (d < l) { const k = (d - l) / d / 2; P[i].addScaledVector(a, k); P[j].addScaledVector(a, -k); } }
        for (let i = 0; i < 14; i++) { const y = gr[i] + RAD[i] * s, p = P[i], w = W[i]; if (p.y < y) { if (!it) { const v = (w.y - p.y) / h; if (v > 3 && this.t - this.stuk > .12) { this.stuk = this.t; Silnik.emit('stuk', { lalka: this, sila: v, x: p.x, y, z: p.z }); } } p.y = y; w.y = Math.min(w.y, y + (y - w.y) * 0); if (w.y > y) w.y = y; w.x += (p.x - w.x) * .16; w.z += (p.z - w.z) * .16; } } }
      if (this.st) this.styk(gr);
      this.ruch = ruch / 14 / h; if (this.t > .5 && this.ruch < .55) this.cisza += h; else this.cisza = 0; if (this.cisza > .3 || this.t > 6) this.spi = true;
    }
    // obroty i położenia kości wynikające z punktów: te same, które potem dostaje model
    kosci() {
      const P = this.p, s = this.s, R = this.st.R; X.copy(P[2]).sub(P[3]).add(a.copy(P[0]).sub(P[1])).normalize(); Y.copy(P[2]).add(P[3]).sub(P[0]).sub(P[1]).normalize(); Z.copy(X).cross(Y).normalize(); Y.copy(Z).cross(X); M.makeBasis(X, Y, Z); qT.setFromRotationMatrix(M); qi.copy(qT).conjugate(); S1.copy(P[0]).add(P[1]).multiplyScalar(.5).addScaledVector(Y, -1.08 * s);
      const w = i => GDZIE[i].set(...R[i]).multiplyScalar(s).applyQuaternion(qT).add(S1); for (const i of [0, 1, 2, 3, 5, 7, 9]) w(i); OBR[0].copy(qT); OBR[1].copy(qT);
      a.copy(P[4]).sub(b.copy(P[2]).add(P[3]).multiplyScalar(.5)).applyQuaternion(qi).normalize(); OBR[2].setFromUnitVectors(Y.set(0, 1, 0), a).slerp(q1.identity(), .06).premultiply(qT);
      for (const u of [3, 5, 7, 9]) { const l = u + 1, [i, j] = KON[u], k = KON[l][1]; a.copy(P[j]).sub(P[i]).applyQuaternion(qi).normalize(); OBR[u].setFromUnitVectors(D, a); a.copy(P[k]).sub(P[j]).applyQuaternion(qi).applyQuaternion(q1.copy(OBR[u]).conjugate()).normalize(); OBR[l].setFromUnitVectors(D, a).premultiply(OBR[u]).premultiply(qT); OBR[u].premultiply(qT); GDZIE[l].set(R[l][0] - R[u][0], R[l][1] - R[u][1], R[l][2] - R[u][2]).multiplyScalar(s).applyQuaternion(OBR[u]).add(GDZIE[u]); }
    }
    styk(gr) {
      const P = this.p, W = this.w; let n = 9; for (let i = 0; i < 14; i++) n = Math.min(n, P[i].y - gr[i]); if (n > .5 * this.s) return; this.kosci(); const O = this.st.O, s = this.s;
      for (let b = 0; b < 11; b++) { const q = OBR[b], g0 = GDZIE[b], { x: qx, y: qy, z: qz, w: qw } = q, ax = 2 * (qx * qy + qw * qz) * s, ay = (1 - 2 * (qx * qx + qz * qz)) * s, az = 2 * (qy * qz - qw * qx) * s; let naj = 0, e = null; for (const v of O[b]) { let g = 0; for (const [j, w] of v.w) g += gr[j] * w; const d = g + WARSTWA - g0.y - ax * v.p[0] - ay * v.p[1] - az * v.p[2]; if (d > naj) { naj = d; e = v; } }
        if (e) for (const [j, w] of e.w) { const c = P[j], u = W[j], k = naj * e.m * w * .6; c.y += k; u.y += k; if (u.y > c.y) u.y += (c.y - u.y) * Math.min(1, w * 1.5); W[j].x += (P[j].x - W[j].x) * .3 * w; W[j].z += (P[j].z - W[j].z) * .3 * w; } }
    }
    // ściany raz na klatkę i przeniesienie punktów na kości
    klatka() {
      const P = this.p, W = this.w; if (!this.spi) for (const i of [4, 13, 0, 11, 12]) { const r = RAD[i] * this.s + .1, [x, z] = K.push(P[i].x, P[i].z, r, null, P[i].y - .4), dx = x - P[i].x, dz = z - P[i].z; if (dx || dz) { P[i].x = x; P[i].z = z; W[i].x = x + (dx ? 0 : W[i].x - x) ; W[i].z = z + (dz ? 0 : W[i].z - z); } } this.nakosci();
    }
    nakosci() {
      const P = this.p, g = this.o.g, B = this.o.u.bones, s = this.s; X.copy(P[2]).sub(P[3]).add(a.copy(P[0]).sub(P[1])).normalize(); Y.copy(P[2]).add(P[3]).sub(P[0]).sub(P[1]).normalize(); Z.copy(X).cross(Y).normalize(); Y.copy(Z).cross(X); M.makeBasis(X, Y, Z); qT.setFromRotationMatrix(M); qi.copy(qT).conjugate();
      g.quaternion.copy(qT); a.copy(P[0]).add(P[1]).multiplyScalar(.5); g.position.copy(a).addScaledVector(Y, -1.08 * s); B[0].quaternion.identity(); B[1].quaternion.identity(); B[0].position.y = 1.1;
      a.copy(P[4]).sub(b.copy(P[2]).add(P[3]).multiplyScalar(.5)).applyQuaternion(qi).normalize(); B[2].quaternion.setFromUnitVectors(Y.set(0, 1, 0), a); B[2].quaternion.slerp(q1.identity(), .06);
      for (const [u, l, i, j, k] of [[3, 4, 2, 5, 7], [5, 6, 3, 6, 8], [7, 8, 0, 9, 11], [9, 10, 1, 10, 12]]) { a.copy(P[j]).sub(P[i]).applyQuaternion(qi).normalize(); B[u].quaternion.setFromUnitVectors(D, a); a.copy(P[k]).sub(P[j]).applyQuaternion(qi).applyQuaternion(q1.copy(B[u].quaternion).conjugate()).normalize(); B[l].quaternion.setFromUnitVectors(D, a); }
    }
    kop(x, y, z) { this.spi = false; this.cisza = 0; const h = Silnik.H; for (const w of this.w) { w.x -= x * h; w.y -= y * h; w.z -= z * h; } }
    // twarzą do góry czy do ziemi i w którą stronę leży głowa
    get lezy() { const P = this.p; X.copy(P[2]).sub(P[3]); Y.copy(P[2]).add(P[3]).sub(P[0]).sub(P[1]); Z.copy(X).cross(Y); return { wznak: Z.y > 0, h: Math.atan2(Y.x, Y.z) }; }
    koniec() { all.delete(this); }
  }
  // Najniższe miejsce ciała w bieżącej pozie i podparcie: postać opiera się o ziemię tym, czym jej naprawdę dotyka (dłonią, kolanem, stopą).
  function spod(u) { const st = wypukle(u); if (!st) return null; const B = u.bones; B[0].parent.parent.updateMatrixWorld(true); let m = 1e9; for (let b = 0; b < 11; b++) { const e = B[b].matrixWorld.elements; for (const { p } of st.O[b]) { const y = e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13]; if (y < m) m = y; } } return m; }
  function oprzyj(g, u, y, k = 1, luz = .015) { const m = spod(u); if (m === null) return 0; const d = (y + luz - m) * k; g.position.y += d; return d; }
  Silnik.system('ragdoll', { order: 6, krok(h) { for (const l of all) l.krok(h); }, klatka() { for (const l of all) l.klatka(); } });
  return { punkty, spod, oprzyj, upadek: (o, ped, krec, bok) => new Lalka(o, ped, krec, bok), get wszystkie() { return all; } };
})();
