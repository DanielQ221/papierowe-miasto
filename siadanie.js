// Siadanie i leżenie na meblach. Wysokość siedziska, przednia krawędź i oparcie są odczytywane z samego modelu mebla,
// więc nikt nie wisi nad łóżkiem i nie ma nóg w środku kanapy.
const Siad = (() => {
  const pam = new Map(), S = { a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), m: new THREE.Matrix4(), q: new THREE.Quaternion(), q2: new THREE.Quaternion() };
  // najwyższa powierzchnia modelu nad punktem (x, z), ale nie wyżej niż gora
  function pole(kit) {
    const g = kit.geo(), P = g.attributes.position.array, I = g.index ? g.index.array : null, n = I ? I.length : P.length / 3;
    return (x, z, gora) => {
      let naj = -1; for (let i = 0; i < n; i += 3) {
        const a = (I ? I[i] : i) * 3, b = (I ? I[i + 1] : i + 1) * 3, c = (I ? I[i + 2] : i + 2) * 3, ax = P[a] - x, az = P[a + 2] - z, bx = P[b] - x, bz = P[b + 2] - z, cx = P[c] - x, cz = P[c + 2] - z;
        const u = bx * cz - bz * cx, v = cx * az - cz * ax, w = ax * bz - az * bx; if ((u < 0 || v < 0 || w < 0) && (u > 0 || v > 0 || w > 0)) continue; const s = u + v + w; if (Math.abs(s) < 1e-9) continue;
        const y = (P[a + 1] * u + P[b + 1] * v + P[c + 1] * w) / s; if (y <= gora && y > naj) naj = y;
      } return naj;
    };
  }
  // k: rodzaj mebla, at: miejsce z opisu mebla, x: opcje, s: skala człowieka → { x, y, z, ob, odch, rodz, pod }
  function na(k, kit, at, x, jak, s) {
    const kl = [k, at.join(), jak, s.toFixed(2)].join('|'); if (pam.has(kl)) return pam.get(kl); const w = pole(kit), ob = x.ob || 0, kz = ob ? -1 : 1; let r;
    if (jak === 'lie') {
      const g = at[1] + .4, X = at[0]; let pz = null, od = 0, ile = 0; const mat = w(X, at[2] + .2, g); // poduszka: wyraźnie wyższe miejsce przy wezgłowiu
      for (let z = at[2] - .4; z > at[2] - 1.9; z -= .05) { const h = w(X, z, g); if (h > mat + .08) { od += z; ile++; } else if (ile > 3) break; } pz = ile ? od / ile : at[2] - 1; const st = pz + 2.12 * s, plecy = Math.max(w(X, st - 1.6 * s, g), w(X, st - 1.15 * s, g)), ph = w(X, pz, g);
      r = { x: X, z: st, y: plecy + .135 * s, ob, rodz: 'lezy', pod: Math.max(0, Math.min(.55, (ph - plecy - .03) / (.55 * s))), plecy };
    } else if (x.rodz === 'ziemia' || x.rodz === 'wanna') { const h = x.dno ?? Math.max(0, w(at[0], at[2], at[1] + .3)); r = { x: at[0], z: at[2], y: h - .65 * s, ob, rodz: x.rodz, odch: x.rodz === 'wanna' ? .3 : 0 }; }
    else {
      const g = at[1] + .64 * s + .32, h = w(at[0], at[2], g); if (h < .15) r = { x: at[0], y: at[1], z: at[2], ob, rodz: x.rodz, odch: 0 }; else {
        let kr = 0; for (; kr < 1.4; kr += .03) if (w(at[0], at[2] + kz * kr, g + .3) < h - .16) break; let op = 0; for (; op > -1.2; op -= .03) { const q = w(at[0], at[2] + kz * op, 9); if (q > h + .3 || q < h - .16) break; }
        const oparcie = w(at[0], at[2] + kz * (op - .04), 9) > h + .3; let z = x.srodek || x.rodz === 'okrak' ? 0 : kr - .4 * s; if (oparcie) z = Math.max(z, op + .15 * s); const luz = oparcie ? z - op - .15 * s : 0;
        r = { x: at[0], z: at[2] + kz * z, y: h - .655 * s, ob, rodz: x.rodz, odch: Math.min(.32, Math.atan2(luz, .62 * s) * .9), oparcie };
      }
    }
    pam.set(kl, r); return r;
  }
  // noga ustawiona kierunkiem uda i stopą (względem bioder), kolano zgina się w stronę stopy
  function noga(B, i, kx, ky, kz, fx, fy, fz, t = 1) {
    const { a, b, c, m, q, q2 } = S; a.set(kx, ky, kz).normalize(); b.set(fx - a.x * .46 - 0, fy - a.y * .46, fz - a.z * .46).normalize(); const kat = Math.acos(Math.max(-1, Math.min(1, a.dot(b))));
    c.copy(b).addScaledVector(a, -a.dot(b)); if (c.lengthSq() < 1e-4) c.set(0, 0, -1).addScaledVector(a, a.z); c.normalize().negate(); a.negate(); b.copy(a).cross(c).normalize(); m.makeBasis(b, a, c); q.setFromRotationMatrix(m); q2.setFromAxisAngle(b.set(1, 0, 0), kat);
    if (t < 1) { B[i].quaternion.slerp(q, t); B[i + 1].quaternion.slerp(q2, t); } else { B[i].quaternion.copy(q); B[i + 1].quaternion.copy(q2); }
  }
  // Nogi i ręce w pozycji siedzącej; zwraca true, gdy zajęła się całym ciałem.
  function poza(u, B, k, t) {
    const z = u.siad; if (!z || !z.rodz) return false; const hy = B[0].position.y;
    if (z.rodz === 'ziemia') { for (const s of [1, -1]) { const i = s > 0 ? 7 : 9; noga(B, i, s * .8, -.06, .62, s * -.1, -.02 + (s > 0 ? .06 : 0), .36, k); reach(B, s > 0 ? 3 : 5, s * .27, hy + .02, .3, k, .5); } return true; }
    if (z.rodz === 'wanna') { for (const s of [1, -1]) { noga(B, s > 0 ? 7 : 9, s * .12, .26, .9, s * .1, -.03, .9, k); reach(B, s > 0 ? 3 : 5, s * .34, hy + .42, .18, k, .7); } return true; }
    if (z.rodz === 'okrak') { for (const s of [1, -1]) { noga(B, s > 0 ? 7 : 9, s * .62, -.5, .6, s * .3, -.86, .16, k); reach(B, s > 0 ? 3 : 5, s * .16, hy + .33, .44, k, .6); } return true; }
    return false;
  }
  // Kołdra: siatka opadająca na leżące ciało. L: punkty ciała w układzie łóżka, pl: wysokość materaca
  function koldra(L, pl, x0, x1, z0, z1, kolor) {
    const nx = 18, nz = 26, P = [], C = [], I = [], U = new THREE.Color(kolor), U2 = U.clone().lerp(new THREE.Color('#ffffff'), .55);
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz, kr = Math.min(i, nx - i) / nx; let y = pl + .035 + Math.sin(x * 9 + z * 3) * .006; for (const p of L) { const dx = x - p.x, dz = z - p.z, d = dx * dx + dz * dz; if (d > .16) continue; const h = p.y + .06 - d * 1.9; if (h > y) y = h; } if (kr < .02) y = pl - .16; else if (kr < .07) y = Math.min(y, pl + .01); P.push(x, y, z); const q = j < 3 ? U2 : U; C.push(q.r, q.g, q.b); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.receiveShadow = true; return m;
  }
  // przykrywa leżącego: o to mebel, od: 0 pod brodę, 1 do pasa
  function okryj(o, kit, u, q, kolor, od = 0) {
    const Q = Silnik.ragdoll.punkty(u); if (!Q || !q) return null; const g = u.bones[0].parent.parent; g.updateMatrixWorld(true); o.g.updateMatrixWorld(true); const M = new THREE.Matrix4().copy(o.g.matrixWorld).invert(), L = [], T = S.a;
    Q.O.forEach((P, b) => { for (const p of P) L.push(T.set(p[0], p[1], p[2]).applyMatrix4(u.bones[b].matrixWorld).applyMatrix4(M).clone()); }); T.setFromMatrixPosition(u.bones[od ? 0 : 3].matrixWorld).applyMatrix4(M); const z0 = T.z + (od ? -.1 : .12), w = pole(kit), gora = q.plecy + .3; let hx = .3, z1 = z0; const h = w(q.x, q.z - .4, gora); while (hx < 1.6 && w(q.x + hx, q.z - .4, gora) > h - .14) hx += .04; while (z1 < 3 && w(q.x, z1, gora) > h - .14) z1 += .05;
    const m = koldra(L.filter(p => p.z > z0 - .15), Math.max(h, q.plecy), q.x - hx - .03, q.x + hx + .03, z0, z1, kolor); o.g.add(m); return m;
  }
  function odkryj(m) { if (m && m.parent) { m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); } return null; }
  return { na, noga, poza, koldra, okryj, odkryj, pole };
})();
