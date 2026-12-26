// Silnik gry, część 4: ragdoll. Ciało to 14 punktów połączonych prętami. Przy upadku punkty lecą swobodnie,
// odbijają się od ziemi i ścian, a z ich położenia liczy się obrót każdej kości modelu.
Silnik.ragdoll = (() => {
  // punkty: biodra L P, barki L P, głowa, łokcie, dłonie, kolana, stopy, klatka, plecy
  // smukła sylwetka stylu realistycznego i stara, okrągła lalka stylu rysunkowego mają własne wymiary
  const P0 = REAL ? [[.11, 1.08, 0], [-.11, 1.08, 0], [.262, 1.78, 0], [-.262, 1.78, 0], [0, 2.187, .01], [.297, 1.38, 0], [-.297, 1.38, 0], [.317, .97, 0], [-.317, .97, 0], [.11, .62, .01], [-.11, .62, .01], [.11, .12, 0], [-.11, .12, 0], [0, 1.5, .13]] : [[.2, 1.08, 0], [-.2, 1.08, 0], [.42, 1.8, 0], [-.42, 1.8, 0], [0, 2.62, .02], [.52, 1.4, 0], [-.52, 1.4, 0], [.56, 1, 0], [-.56, 1, 0], [.2, .62, .02], [-.2, .62, .02], [.2, .12, 0], [-.2, .12, 0], [0, 1.5, .26]],
    RAD = REAL ? [.13, .13, .1, .1, .19, .065, .065, .05, .05, .085, .085, .075, .075, .14] : [.24, .24, .2, .2, .42, .12, .12, .13, .13, .14, .14, .14, .14, .2], WAGA = [1, 1, 1, 1, .8, 1.6, 1.6, 2, 2, 1.3, 1.3, 1.6, 1.6, 1];
  const PRET = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2], [13, 0], [13, 1], [13, 2], [13, 3], [4, 2], [4, 3], [2, 5], [5, 7], [3, 6], [6, 8], [0, 9], [9, 11], [1, 10], [10, 12]].map(([a, b]) => [a, b, Math.hypot(P0[a][0] - P0[b][0], P0[a][1] - P0[b][1], P0[a][2] - P0[b][2])]);
  // stawy nie zginają się bez końca: najmniejsze odległości między punktami
  const MIN = REAL ? [[2, 7, .34], [3, 8, .34], [0, 11, .5], [1, 12, .5], [4, 0, .92], [4, 1, .92], [4, 13, .55], [9, 10, .15], [11, 12, .13], [7, 13, .2], [8, 13, .2], [5, 0, .24], [6, 1, .24], [9, 2, .7], [10, 3, .7]] : [[2, 7, .42], [3, 8, .42], [0, 11, .5], [1, 12, .5], [4, 0, 1.28], [4, 1, 1.28], [4, 13, 1], [9, 10, .22], [11, 12, .2], [7, 13, .34], [8, 13, .34], [5, 0, .3], [6, 1, .3], [9, 2, .7], [10, 3, .7]];
  const V = () => new TH.Vector3(), a = V(), b = V(), X = V(), Y = V(), Z = V(), D = new TH.Vector3(0, -1, 0), M = new TH.Matrix4(), qT = new TH.Quaternion(), qi = new TH.Quaternion(), q1 = new TH.Quaternion(), all = new Set(), K = Silnik.kolizje;
  class Lalka {
    // o: { g, u } model człowieka; ped: { x, y, z } prędkość; krec: obrót na sekundę wokół osi poziomej
    constructor(o, ped, krec = 0, bok = 0) {
      this.o = o; this.s = o.g.scale.x; this.p = []; this.w = []; this.t = 0; this.cisza = 0; this.spi = false; const g = o.g, s = this.s, h = Silnik.H; g.updateMatrixWorld(true); const pose = this.zmodelu(o), c = pose[13]; const ox = Math.cos(g.rotation.y), oz = -Math.sin(g.rotation.y);
      pose.forEach((v, i) => { this.p[i] = v.clone(); a.copy(v).sub(c); X.set(ox * krec, bok, oz * krec).cross(a); this.w[i] = v.clone().sub(b.set(ped.x + X.x + (Math.random() - .5) * .8, ped.y + X.y, ped.z + X.z + (Math.random() - .5) * .8).multiplyScalar(h)); }); this.pret = PRET.map(([i, j, l]) => [i, j, l * s]); this.min = MIN.map(([i, j, l]) => [i, j, l * s]); this.stuk = 0; all.add(this);
    }
    // bieżąca poza modelu jako punkty, żeby przejście w upadek było płynne
    zmodelu(o) { const B = o.u.bones, W = (i, x, y, z) => new TH.Vector3(x, y, z).applyMatrix4(B[i].matrixWorld); return REAL ? [W(0, .11, -.02, 0), W(0, -.11, -.02, 0), W(3, 0, 0, 0), W(5, 0, 0, 0), W(2, 0, .6, .02), W(4, 0, 0, 0), W(6, 0, 0, 0), W(4, .02, -.41, 0), W(6, -.02, -.41, 0), W(8, 0, 0, .01), W(10, 0, 0, .01), W(8, 0, -.5, 0), W(10, 0, -.5, 0), W(1, 0, .3, .13)] : [W(0, .2, 0, 0), W(0, -.2, 0, 0), W(3, 0, 0, 0), W(5, 0, 0, 0), W(2, 0, .6, .02), W(4, 0, 0, 0), W(6, 0, 0, 0), W(4, .04, -.4, 0), W(6, -.04, -.4, 0), W(8, 0, 0, .02), W(10, 0, 0, .02), W(8, 0, -.5, 0), W(10, 0, -.5, 0), W(1, 0, .3, .26)]; }
    get x() { return this.p[13].x; } get z() { return this.p[13].z; } get y() { return this.p[13].y; }
    krok(h) {
      if (this.spi) return; this.t += h; const G = Silnik.G * 1.35 * h * h, P = this.p, W = this.w, s = this.s; let ruch = 0; const gr = this.gr ||= []; if ((this.licz = (this.licz || 0) + 1) % 4 === 1) for (let i = 0; i < 14; i++) gr[i] = K.ziemia(P[i].x, P[i].z, P[i].y + .3);
      for (let i = 0; i < 14; i++) { const p = P[i], w = W[i], vx = (p.x - w.x) * .9985, vy = (p.y - w.y) * .9985, vz = (p.z - w.z) * .9985; w.copy(p); p.x += vx; p.y += vy - G; p.z += vz; ruch += Math.abs(vx) + Math.abs(vy) + Math.abs(vz); }
      for (let it = 0; it < 5; it++) { for (const [i, j, l] of this.pret) { a.copy(P[j]).sub(P[i]); const d = a.length() || 1e-6, wi = WAGA[i], wj = WAGA[j], k = (d - l) / d / (wi + wj); P[i].addScaledVector(a, k * wi); P[j].addScaledVector(a, -k * wj); } for (const [i, j, l] of this.min) { a.copy(P[j]).sub(P[i]); const d = a.length() || 1e-6; if (d < l) { const k = (d - l) / d / 2; P[i].addScaledVector(a, k); P[j].addScaledVector(a, -k); } }
        for (let i = 0; i < 14; i++) { const y = gr[i] + RAD[i] * s, p = P[i], w = W[i]; if (p.y < y) { if (!it) { const v = (w.y - p.y) / h; if (v > 3 && this.t - this.stuk > .12) { this.stuk = this.t; Silnik.emit('stuk', { lalka: this, sila: v, x: p.x, y, z: p.z }); } } p.y = y; w.y = Math.min(w.y, y + (y - w.y) * 0); if (w.y > y) w.y = y; w.x += (p.x - w.x) * .16; w.z += (p.z - w.z) * .16; } } }
      this.ruch = ruch / 14 / h; if (this.t > .5 && this.ruch < .55) this.cisza += h; else this.cisza = 0; if (this.cisza > .3 || this.t > 6) this.spi = true;
    }
    // ściany raz na klatkę i przeniesienie punktów na kości
    klatka() {
      const P = this.p, W = this.w; if (!this.spi) for (const i of [4, 13, 0, 11, 12]) { const r = RAD[i] * this.s + .1, [x, z] = K.push(P[i].x, P[i].z, r, null, P[i].y - .4), dx = x - P[i].x, dz = z - P[i].z; if (dx || dz) { P[i].x = x; P[i].z = z; W[i].x = x + (dx ? 0 : W[i].x - x) ; W[i].z = z + (dz ? 0 : W[i].z - z); } } this.nakosci();
    }
    nakosci() {
      const P = this.p, g = this.o.g, B = this.o.u.bones, s = this.s; X.copy(P[2]).sub(P[3]).add(a.copy(P[0]).sub(P[1])).normalize(); Y.copy(P[2]).add(P[3]).sub(P[0]).sub(P[1]).normalize(); Z.copy(X).cross(Y).normalize(); Y.copy(Z).cross(X); M.makeBasis(X, Y, Z); qT.setFromRotationMatrix(M); qi.copy(qT).conjugate();
      g.quaternion.copy(qT); a.copy(P[0]).add(P[1]).multiplyScalar(.5); g.position.copy(a).addScaledVector(Y, -1.08 * s); B[0].quaternion.identity(); B[1].quaternion.identity(); B[0].position.y = 1.1;
      a.copy(P[4]).sub(b.copy(P[2]).add(P[3]).multiplyScalar(.5)).applyQuaternion(qi).normalize(); B[2].quaternion.setFromUnitVectors(Y.set(0, 1, 0), a); B[2].quaternion.slerp(q1.identity(), .25);
      for (const [u, l, i, j, k] of [[3, 4, 2, 5, 7], [5, 6, 3, 6, 8], [7, 8, 0, 9, 11], [9, 10, 1, 10, 12]]) { a.copy(P[j]).sub(P[i]).applyQuaternion(qi).normalize(); B[u].quaternion.setFromUnitVectors(D, a); a.copy(P[k]).sub(P[j]).applyQuaternion(qi).applyQuaternion(q1.copy(B[u].quaternion).conjugate()).normalize(); B[l].quaternion.setFromUnitVectors(D, a); }
    }
    kop(x, y, z) { this.spi = false; this.cisza = 0; const h = Silnik.H; for (const w of this.w) { w.x -= x * h; w.y -= y * h; w.z -= z * h; } }
    // twarzą do góry czy do ziemi i w którą stronę leży głowa
    get lezy() { const P = this.p; X.copy(P[2]).sub(P[3]); Y.copy(P[2]).add(P[3]).sub(P[0]).sub(P[1]); Z.copy(X).cross(Y); return { wznak: Z.y > 0, h: Math.atan2(Y.x, Y.z) }; }
    koniec() { all.delete(this); }
  }
  Silnik.system('ragdoll', { order: 6, krok(h) { for (const l of all) l.krok(h); }, klatka() { for (const l of all) l.klatka(); } });
  return { upadek: (o, ped, krec, bok) => new Lalka(o, ped, krec, bok), get wszystkie() { return all; } };
})();
