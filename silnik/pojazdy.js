// Silnik gry, część 3: pojazdy. Nadwozie ma masę i bezwładność, stoi na czterech sprężynach z tłumieniem,
// a opony trzymają tylko do pewnej granicy. Dane każdego auta są w jednej tabeli, tak jak w plikach handling w grach z otwartym światem.
Silnik.pojazdy = (() => {
  // masa t, srodek m nad ziemią, naped P przód / T tył / 4, bieg skok sprężyn w dół i w górę, tlum tłumienie, przechyl ile nadwozie się kładzie, strata przyczepności w poślizgu, bh udział hamulców z przodu, wys wysokość nadwozia
  const DANE = {
    auto: { masa: 1.4, srodek: .55, naped: 'P', dol: .16, gora: .2, tlum: .34, przechyl: .34, strata: .86, bh: .6, wys: 1.5, szer: 1.9 }, sport: { masa: 1.3, srodek: .42, naped: 'T', dol: .1, gora: .13, tlum: .5, przechyl: .2, strata: .8, bh: .55, wys: 1.2, szer: 1.95 },
    taxi: { masa: 1.6, srodek: .55, naped: 'T', dol: .19, gora: .22, tlum: .26, przechyl: .42, strata: .82, bh: .6, wys: 1.5, szer: 1.9 }, policja: { masa: 1.6, srodek: .5, naped: 'T', dol: .14, gora: .18, tlum: .42, przechyl: .28, strata: .84, bh: .58, wys: 1.5, szer: 1.95 },
    van: { masa: 2.2, srodek: .85, naped: 'T', dol: .19, gora: .22, tlum: .32, przechyl: .4, strata: .84, bh: .6, wys: 2.3, szer: 2.1 }, karetka: { masa: 2.5, srodek: .85, naped: 'T', dol: .18, gora: .22, tlum: .36, przechyl: .36, strata: .85, bh: .6, wys: 2.7, szer: 2.1 },
    bus: { masa: 8, srodek: 1.05, naped: 'T', dol: .2, gora: .2, tlum: .4, przechyl: .3, strata: .85, bh: .6, wys: 3.1, szer: 2.6 }, straz: { masa: 7, srodek: 1, naped: 'T', dol: .2, gora: .2, tlum: .4, przechyl: .3, strata: .85, bh: .6, wys: 2.9, szer: 2.4 },
    traktor: { masa: 3, srodek: .8, naped: '4', dol: .12, gora: .14, tlum: .5, przechyl: .3, strata: .95, bh: .5, wys: 2.4, szer: 2 }, koparka: { masa: 5, srodek: .8, naped: '4', dol: .1, gora: .1, tlum: .6, przechyl: .2, strata: .95, bh: .5, wys: 2.6, szer: 2.3 },
    rower: { masa: .1, srodek: .7, naped: 'T', dol: .06, gora: .08, tlum: .7, przechyl: 0, strata: .9, bh: .5, wys: 1, szer: .6, dwa: 1 }, motor: { masa: .25, srodek: .6, naped: 'T', dol: .13, gora: .15, tlum: .4, przechyl: 0, strata: .85, bh: .55, wys: 1.1, szer: .7, dwa: 1 }, heli: { masa: 2.4, srodek: 1, naped: 'T', dol: .15, gora: .15, tlum: .5, przechyl: .2, strata: .9, bh: .5, wys: 2.4, szer: 2 },
  };
  const V = (x = 0, y = 0, z = 0) => new TH.Vector3(x, y, z), cl = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), K = Silnik.kolizje;
  const f = V(), l = V(), u = V(), A = V(), R = V(), C = V(), vc = V(), fw = V(), lw = V(), n = V(), t1 = V(), t2 = V(), t3 = V(), dq = new TH.Quaternion(), iq = new TH.Quaternion(), ax = V(0, 1, 0), bodies = new Set();
  class Auto {
    constructor(r) {
      const q = r.g.userData, d = this.d = DANE[q.car] || DANE.auto, at = q.at || [1, 2, 3, 4].map(i => { const p = q.bones[i].position; return [p.x, q.wr[i - 1], p.z, q.wr[i - 1]]; }); this.r = r; this.u = q; this.m = d.masa; const L = q.len || 2.3, w = d.szer, h = d.wys, m = this.m;
      this.kola = at.map(([x, y, z, rr], i) => ({ x: d.dwa ? (i % 2 ? -.12 : .12) : x, y: y ?? rr, z, r: rr, s: 0, styk: 0, N: 0, gy: 0, n: [0, 1, 0], przod: i < 2 })); this.rozstaw = Math.max(1, Math.abs(at[0][2] - at[2][2])); this.L = L; this.w = w / 2; this.h = h;
      this.I = V(m * (h * h + 4 * L * L) / 12 * 1.25, m * (w * w + 4 * L * L) / 12 * 1.35, m * (w * w + h * h) / 12 * 2.1); this.p = V(); this.v = V(); this.o = V(); this.q = new TH.Quaternion(); this.styk = 4; this.air = 0; this.spi = 0; this.rogi = []; for (const x of [-1, 1]) for (const y of [.28, h]) for (const z of [-1, 1]) this.rogi.push(V(x * w * .46, y - d.srodek, z * L * .95));
      this.postaw();
    }
    osie() { f.set(0, 0, 1).applyQuaternion(this.q); l.set(1, 0, 0).applyQuaternion(this.q); u.set(0, 1, 0).applyQuaternion(this.q); }
    // ustawia nadwozie na kołach w miejscu, które podaje gra
    postaw() { const r = this.r; this.q.setFromAxisAngle(ax, r.h); const y = K.ziemia(r.x, r.z, (r.gy ?? 1e3) + .8); this.p.set(r.x, y + this.d.srodek + .02, r.z); this.osie(); this.v.copy(f).multiplyScalar(r.v || 0).addScaledVector(l, r.sl || 0); this.o.set(0, 0, 0); this.zapisz(); }
    // gra może w każdej chwili zmienić r.x, r.z, r.h, r.v: silnik przyjmuje różnicę
    wczytaj() { const r = this.r, e = this.out, dx = r.x - e.x, dz = r.z - e.z; if (Math.hypot(dx, dz) > 6) return this.postaw(); this.p.x += dx; this.p.z += dz; const dh = wrap(r.h - e.h); if (Math.abs(dh) > 1e-5) { dq.setFromAxisAngle(ax, dh); this.q.premultiply(dq); this.v.applyQuaternion(dq); } const h = r.h, dv = (r.v || 0) - e.v, ds = (r.sl || 0) - e.sl; if (dv || ds) { this.v.x += Math.sin(h) * dv + Math.cos(h) * ds; this.v.z += Math.cos(h) * dv - Math.sin(h) * ds; } }
    zapisz() { const r = this.r; this.osie(); if (Math.hypot(f.x, f.z) > .25) r.h = r.h + wrap(Math.atan2(f.x, f.z) - r.h); const s = Math.sin(r.h), c = Math.cos(r.h); r.x = this.p.x; r.z = this.p.z; r.v = this.v.x * s + this.v.z * c; r.sl = this.v.x * c - this.v.z * s; r.w = this.o.y; r.gy = this.p.y - u.y * this.d.srodek; this.out = { x: r.x, z: r.z, h: r.h, v: r.v, sl: r.sl }; }
    // pchnięcie w punkcie C (w świecie): zmienia prędkość i obrót
    pchnij(J, P) { this.v.addScaledVector(J, 1 / this.m); t3.copy(P).sub(this.p).cross(J).applyQuaternion(iq.copy(this.q).conjugate()); t3.set(t3.x / this.I.x, t3.y / this.I.y, t3.z / this.I.z).applyQuaternion(this.q); this.o.add(t3); }
    // jak ciężkie jest auto w tym punkcie i w tym kierunku
    opor(N, P) { t3.copy(P).sub(this.p).cross(N).applyQuaternion(iq.copy(this.q).conjugate()); return 1 / this.m + t3.x * t3.x / this.I.x + t3.y * t3.y / this.I.y + t3.z * t3.z / this.I.z; }
    wPunkcie(P, o) { return o.copy(P).sub(this.p).cross(this.o).negate().add(this.v); }
    // e: gaz 0..1, ham 0..1, skret -1..1, reczny, cap prędkość największa, chwyt, luz (bez kierowcy), tocz (prędkość ustala gra, auto tylko się toczy)
    jedz(e, dt) {
      this.wczytaj(); this.osie(); const d = this.d; this.gleba = K.ziemia(this.p.x, this.p.z, this.p.y); for (const k of this.kola) { t1.set(k.x, 0, k.z).applyQuaternion(this.q).add(this.p); k.gx = t1.x; k.gz = t1.z; k.gy = K.ziemia(t1.x, t1.z, this.p.y + .2); K.normalna(t1.x, t1.z, this.p.y + .2, k.n); }
      this.vy0 = this.v.y; Silnik.kroki(dt, h => this.krok(e, h)); this.sciany(e); const was = this.air; if (this.styk === 0) { if (!this.air) { this.x0 = this.p.x; this.z0 = this.p.z; this.top = 0; } this.air += dt; this.top = Math.max(this.top, this.p.y - this.gleba); } else if (was) { if (was > .28) Silnik.emit('ladowanie', { auto: this, czas: was, daleko: Math.hypot(this.p.x - this.x0, this.p.z - this.z0), sila: Math.max(0, -this.vy0), wysoko: this.top }); this.air = 0; }
      if (u.y < .35 && this.v.length() < 2.2) { if ((this.bok = (this.bok || 0) + dt) > 1.5) this.podnies(); } else this.bok = 0; if (!d.dwa || Math.abs(this.v.y) < 60) this.zapisz(); else this.postaw(); return this;
    }
    podnies() { this.bok = 0; this.q.setFromAxisAngle(ax, this.r.h); this.p.y = K.ziemia(this.p.x, this.p.z, this.p.y + 1) + this.d.srodek + .9; this.v.set(0, 0, 0); this.o.set(0, 0, 0); Silnik.emit('podniesione', { auto: this }); }
    krok(e, h) {
      const d = this.d, m = this.m, G = Silnik.G, hd = this.u.spec.hd, [Ac, Br, Gr, Tn] = hd; this.osie(); const vx = this.v.dot(f), q = Math.abs(vx), Nst = m * G / 4, chw = e.chwyt; let styk = 0; const rev = vx < -.3;
      // skręt kół liczony tak, żeby auto zakręcało z ustaloną szybkością, a opony pilnowały granicy
      const spin = Math.min(2.1 * Tn * Math.min(1, q / 5), Gr * chw * 1.18 / Math.max(q, 1)) * (e.reczny && q > 4 ? 1.75 : 1) * e.skret, beta = q > 4 ? cl(Math.atan2(this.v.dot(l), q), -.6, .6) : 0, sk = cl(Math.atan(this.rozstaw * spin / Math.max(q, 1.6)) + (rev ? 0 : beta * .45), -.85, .85), cs = Math.cos(sk), ss = Math.sin(sk);
      const nap = d.naped === '4' ? 4 : 2; let gaz = 0; if (e.gaz) gaz = rev ? Br * .8 : vx < e.cap ? Ac * (e.off ? .75 : 1) * Math.max(.06, 1 - (Math.max(0, vx) / e.cap) ** 1.7) : -Math.min(5, vx - e.cap); let ham = 0; if (e.ham) { if (vx > .4) ham = Br * e.ham; else gaz = vx > -7 ? -Ac * .7 : 0; } if (vx > e.cap + 1 && !e.gaz) ham = Math.max(ham, 5); if (!e.gaz && !e.ham && q < .5) ham = 6; if (e.luz) ham = 5; if (e.tocz) gaz = ham = 0;
      this.v.y -= G * h;
      for (const k of this.kola) {
        n.fromArray(k.n); A.set(k.x, k.y + d.gora - d.srodek, k.z).applyQuaternion(this.q).add(this.p); const un = u.dot(n), len = d.gora + d.dol, dist = un > .25 ? ((A.x - k.gx) * n.x + (A.y - k.gy) * n.y + (A.z - k.gz) * n.z) / un - k.r : 9, x = len - dist;
        if (x <= 0) { k.styk = 0; k.N = 0; k.s += (-d.dol - k.s) * Math.min(1, h * 14); continue; } k.styk = 1; styk++; k.s = Math.min(d.gora, x - d.dol);
        C.copy(A).addScaledVector(u, -(dist + k.r)); this.wPunkcie(C, vc); const ks = Nst / d.dol, xs = Math.min(x, len + .12), dn = vc.dot(n); let N = ks * xs + (x > len ? ks * 5 * (xs - len) : 0) - dn * 2 * d.tlum * Math.sqrt(ks * m / 4) * (dn > 0 ? 1.3 : 1); N = cl(N, 0, Nst * 7); k.N = N;
        fw.copy(f).multiplyScalar(k.przod ? cs : 1); if (k.przod) fw.addScaledVector(l, ss); fw.addScaledVector(n, -fw.dot(n)).normalize(); lw.copy(n).cross(fw); const vl = vc.dot(fw), vs = vc.dot(lw), load = Math.min(N / Nst, 1.9), tyl = !k.przod, blok = e.reczny && tyl;
        let Fs = -vs * m / 4 / h * .34, Fl = 0; if (gaz && (nap === 4 || (d.naped === 'P') === k.przod) && !blok) Fl += gaz * m / nap; if (ham || blok) { const b = blok ? 6 * m / 4 : ham * m / 2 * (k.przod ? d.bh : 1 - d.bh); Fl -= Math.sign(vl) * Math.min(Math.abs(vl) * m / 4 / h * .5, b); }
        const mS = Gr * 1.22 * m / 4 * chw * load * (blok ? .16 : tyl ? 1.04 : 1), mL = Math.max(Br, Ac * 2, Gr) * 1.2 * m / 4 * Math.min(1, chw + .15) * load, over = Math.hypot(Fs / (mS + 1e-6), Fl / (mL + 1e-6)); k.sl = over; if (over > 1) { const c = (d.strata + (1 - d.strata) / over) / over; Fs *= c; Fl *= c; }
        t1.copy(n).multiplyScalar(N * h); this.pchnij(t1, C); t2.copy(C).addScaledVector(u, d.srodek * (1 - d.przechyl * 1.8)); t1.copy(lw).multiplyScalar(Fs * h).addScaledVector(fw, Fl * h); this.pchnij(t1, t2);
      }
      this.styk = styk; const opor = e.tocz ? 0 : e.gaz ? .012 * q : .7 + q * .09 + (e.off ? q * .2 : 0); if (styk && q > .02) this.v.addScaledVector(f, -Math.sign(vx) * Math.min(q, opor * h));
      if (styk > 2 && !e.luz && (!e.reczny || q > 3 && e.skret)) { const w = this.o.dot(u); this.o.addScaledVector(u, (spin * (e.reczny ? 1.25 : 1) * Math.sign(vx || 1) - w) * Math.min(1, h * (e.reczny ? 9 : 5))); } this.o.multiplyScalar(Math.exp(-h * (styk ? .5 : .25)));
      if (d.dwa) { const roll = l.y; this.o.addScaledVector(f, -this.o.dot(f)); if (Math.abs(roll) > 1e-4) { dq.setFromAxisAngle(f, -Math.asin(cl(roll, -1, 1)) * Math.min(1, h * 20)); this.q.premultiply(dq); } if (!styk) this.o.addScaledVector(l, f.y * h * 5); }
      else if (!styk && u.y > .3) { t1.copy(u).cross(ax); this.o.addScaledVector(t1, h * 2.2); }
      // dach, progi i zderzaki dotykają ziemi
      if (styk < 4 || u.y < .8) for (const c of this.rogi) { C.copy(c).applyQuaternion(this.q).add(this.p); const pen = this.gleba - C.y; if (pen <= 0 || pen > 3) continue; n.set(0, 1, 0); this.wPunkcie(C, vc); const vn = vc.y; if (vn < 1) { const j = Math.max(0, -vn * 1.15 + Math.min(1.4, pen * 7)) / this.opor(n, C); t1.set(0, j, 0); this.pchnij(t1, C); vc.y = 0; const vt = vc.length(); if (vt > .01) { t2.copy(vc).multiplyScalar(-1 / vt); t1.copy(t2).multiplyScalar(Math.min(vt / this.opor(t2, C) * .5, j * .45)); this.pchnij(t1, C); } if (vn < -4) Silnik.emit('zgrzyt', { auto: this, sila: -vn, x: C.x, y: C.y, z: C.z }); } this.p.y += Math.min(pen, .5) * .03; }
      const om = this.o.length(); if (om > 9) this.o.multiplyScalar(9 / om); this.p.addScaledVector(this.v, h); if (om > 1e-6) { dq.setFromAxisAngle(t1.copy(this.o).multiplyScalar(1 / om), Math.min(om, 9) * h); this.q.premultiply(dq).normalize(); }
    }
    // ściany, drzewa, inne auta: trzy koła wzdłuż nadwozia, dzięki temu uderzenie rogiem obraca auto
    sciany(e) {
      this.osie(); const rad = Math.min(this.w, 1.25), k = Math.max(0, this.L - rad * .9), y = this.p.y - this.d.srodek; this.hit = 0; for (const s of k > .3 ? [1, -1, 0] : [0]) {
        const cx = this.p.x + f.x * k * s, cz = this.p.z + f.z * k * s, [px, pz] = K.push(cx, cz, rad, this.r, y), dx = px - cx, dz = pz - cz, dep = Math.hypot(dx, dz); if (dep < .002) continue; const nx = dx / dep, nz = dz / dep; this.p.x += dx; this.p.z += dz; n.set(nx, 0, nz); C.set(px - nx * rad, this.p.y, pz - nz * rad); this.wPunkcie(C, vc); const vn = vc.x * nx + vc.z * nz; if (vn >= 0) continue; const rest = -vn > 5 ? .22 : 0, j = -(1 + rest) * vn / this.opor(n, C); t1.set(nx * j, 0, nz * j); this.pchnij(t1, C); const tx = -nz, tz = nx, vt = vc.x * tx + vc.z * tz; t2.set(tx, 0, tz); const jt = cl(-vt / this.opor(t2, C), -j * .22, j * .22); t1.set(tx * jt, 0, tz * jt); this.pchnij(t1, C); if (-vn > this.hit) { this.hit = -vn; this.hx = C.x; this.hz = C.z; this.hn = [nx, nz]; }
      }
      if (this.hit > 2.5) Silnik.emit('uderzenie', { auto: this, sila: this.hit, x: this.hx, z: this.hz, n: this.hn });
    }
    // położenie modelu: nadwozie buja się na sprężynach, a koła zostają na ziemi
    pokaz() { const g = this.r.g, q = this.u; this.osie(); g.quaternion.copy(this.q); g.position.copy(this.p).addScaledVector(u, -this.d.srodek); q.fiz = 1; if (!d2(this)) for (let i = 0; i < 4; i++) { const k = this.kola[i], b = q.bones[i + 1]; if (b) b.position.y = k.y + k.s; } }
  }
  const d2 = a => a.d.dwa;
  // zderzenie dwóch pojazdów w punkcie między nimi
  // s: styk brył { n, x, z }; b może być nieruchome (null)
  function zderz(a, b, s) { if (s) { n.set(s.n[0], 0, s.n[1]); C.set(s.x, a.p.y, s.z); a.wPunkcie(C, vc); if (b) b.wPunkcie(C, t2); else t2.set(0, 0, 0); const N = vc.clone().sub(t2), vn = N.x * n.x + N.z * n.z; if (vn <= 0) return 0; const j = (vn > 4 ? 1.25 : 1.05) * vn / (a.opor(n, C) + (b ? b.opor(n, C) : 0)), T = V(-n.z, 0, n.x), vt = N.dot(T), jt = cl(vt / (a.opor(T, C) + (b ? b.opor(T, C) : 0)), -j * .3, j * .3); t1.copy(n).multiplyScalar(-j).addScaledVector(T, -jt); a.pchnij(t1, C); a.zapisz(); if (b) { t1.copy(n).multiplyScalar(j).addScaledVector(T, jt); t1.y = j * .06; b.pchnij(t1, C); b.zapisz(); } return vn; } const dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, D = Math.hypot(dx, dz) || .01, nx = dx / D, nz = dz / D; n.set(nx, 0, nz); C.set(a.p.x + dx * .5, (a.p.y + b.p.y) / 2, a.p.z + dz * .5); a.wPunkcie(C, vc); b.wPunkcie(C, t2); const vn = (vc.x - t2.x) * nx + (vc.z - t2.z) * nz; if (vn <= 0) return 0; const j = 1.25 * vn / (a.opor(n, C) + b.opor(n, C)); t1.set(-nx * j, 0, -nz * j); a.pchnij(t1, C); t1.set(nx * j, j * .08, nz * j); b.pchnij(t1, C); a.zapisz(); b.zapisz(); return vn; }
  const LUZ = { gaz: 0, ham: 0, skret: 0, reczny: 0, cap: 60, chwyt: .55, luz: 1 };
  // auta bez kierowcy: lecą, obracają się i stają
  function luzem(b, dt) { b.jedz(LUZ, dt); b.pokaz(); b.spi = b.v.length() < .5 && b.o.length() < .4 && b.styk > 2 ? b.spi + dt : 0; return b.spi > .5; }
  Silnik.system('pojazdy', { order: 5, klatka(dt) { for (const b of bodies) if (luzem(b, dt)) { bodies.delete(b); b.koniec && b.koniec(b); } Silnik.stat.ciala = bodies.size; } });
  return { DANE, Auto, zrob: r => r.b && r.b.r === r ? r.b : (r.b = new Auto(r)), zderz, luzem, wolne: bodies, pusc(r, koniec) { const b = r.b || (r.b = new Auto(r)); b.spi = 0; b.koniec = koniec; bodies.add(b); return b; }, zabierz(r) { if (r.b) bodies.delete(r.b); } };
})();
