// Pełne ruchy postaci z Universal Animation Library (Quaternius, CC0): plik goscie/ruchy.bin, tworzy go narzedzia-tworcy/goscie/ruchy.py.
// Każdy ruch to zwykły klip silnika, więc działa przez n.how = 'u_telefon' albo Silnik.animacje.graj(u, 'u_wstaje', dt).
const Ruchy = (() => {
  const TH = window.THREE, KO = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 16, 17], R = {}; let zad = null, jest = false; const q1 = new TH.Quaternion(), q2 = new TH.Quaternion();
  function laduj() {
    if (zad) return zad; if (!REAL || typeof DecompressionStream === 'undefined') return zad = Promise.resolve(false);
    return zad = (async () => { try {
      const r = await fetch('goscie/ruchy.bin'); if (!r.ok) throw new Error('brak pliku'); const a = await r.arrayBuffer(), v = new DataView(a), n = v.getUint32(4, true); if (v.getUint32(0, true) !== 0x59484352) throw new Error('zły plik'); const H = JSON.parse(new TextDecoder().decode(new Uint8Array(a, 8, n)));
      for (const k in H) { const c = H[k], s = new Blob([new Uint8Array(a, 8 + n + c.k[0], c.k[1])]).stream().pipeThrough(new DecompressionStream('deflate')), d = await new Response(s).arrayBuffer(); R[k] = { n: c.n, T: c.T, p: c.p, I: new Int16Array(d) }; Silnik.animacje.KLIPY[k] = { len: c.T, petla: c.p, ruch: R[k], wejscie: .2, k: {} }; }
      return jest = true; } catch (e) { console.info('Pełne ruchy niedostępne: ' + e.message); return false; } })();
  }
  // jedna klatka: kości, wysokość bioder i cofnięcie bioder (siadanie, wstawanie z ziemi)
  function klip(u, c, s, dt) {
    const G = c.ruch, n = G.n, m = KO.length, I = G.I, B = u.bones, t = (c.petla ? s.t % G.T : Math.min(s.t, G.T)) / G.T * (n - 1), a = Math.min(n - 1, Math.floor(t)), b = Math.min(n - 1, a + 1), f = t - a, k = s.w >= 1 ? 1 : 1 - Math.exp(-dt * 4 / c.wejscie), g = s.gora;
    for (let i = 0; i < m; i++) { const L = B[KO[i]]; if (!L || g && (i === 0 || i > 6)) continue; const o = i * 4 * n; q1.set(I[o + a], I[o + n + a], I[o + n * 2 + a], I[o + n * 3 + a]).normalize(); q2.set(I[o + b], I[o + n + b], I[o + n * 2 + b], I[o + n * 3 + b]).normalize(); q1.slerp(q2, f); if (i === 2) q1.slerp(q2.identity(), .25); k < 1 ? L.quaternion.slerp(q1, k) : L.quaternion.copy(q1); }
    if (g) return; const o = m * 4 * n, w = j => (I[o + n * j + a] + (I[o + n * j + b] - I[o + n * j + a]) * f) / 8192; B[0].position.y += (1.1 + w(1) - B[0].position.y) * k; B[0].position.z += (w(2) - B[0].position.z) * k; if (u.s) u.s.ust = u.s.w = 0; u.bz = 1;
  }
  // po klipie z cofniętymi biodrami postać wraca nad stopy
  const prosto = (u, dt) => { const z = u.bones[0].position.z, d = z * Math.min(1, dt * 8); u.bones[0].position.z -= d; if (Math.abs(z) < .004) { u.bones[0].position.z = 0; u.bz = 0; } };
  // ---------- wstawanie z ziemi ----------
  // o: { g, u }; leżące ciało zostaje tam, gdzie leży: przewraca się na plecy, siada, klęka i wstaje. push(x, z) pilnuje ścian
  const V0 = new TH.Vector3(), V1 = new TH.Vector3(), Q0 = new TH.Quaternion(), Q1 = new TH.Quaternion(), S0 = new TH.Vector3(), M0 = new TH.Matrix4(), M1 = new TH.Matrix4();
  function wstan(o, y, push) {
    const { g, u } = o, B = u.bones[0], c = Silnik.animacje.KLIPY.u_wstaje; if (!c || u.kind !== 'human') return null; g.updateMatrixWorld(true); M0.copy(B.matrixWorld); M0.decompose(V0, Q0, S0); V1.set(0, 1, 0).applyQuaternion(Q0); const plasko = Math.hypot(V1.x, V1.z) > .35, h = plasko ? Math.atan2(-V1.x, -V1.z) : g.rotation.y; V1.set(0, 0, 1).applyQuaternion(Q0); const brzuch = plasko && V1.y < -.1;
    const G = c.ruch, w = KO.length * 4 * G.n, x0 = G.I[w] / 8192 * g.scale.x, z0 = G.I[w + G.n * 2] / 8192 * g.scale.x, s = Math.sin(h), k = Math.cos(h); let x = V0.x - (k * x0 + s * z0), z = V0.z - (-s * x0 + k * z0); if (push) [x, z] = push(x, z);
    g.rotation.set(0, h, 0); g.position.set(x, y, z); g.updateMatrixWorld(true); M1.copy(B.parent.matrixWorld).invert().multiply(M0).decompose(V0, Q1, S0); B.position.copy(V0); B.quaternion.copy(Q1); u.bz = 1; const e = u.kl ||= {}; e.n = 'u_wstaje'; e.t = 0; e.w = 0; e.kon = 0;
    const W = { x, z, h, y, t: 0, k: 0, lezy: brzuch ? .55 : .3, len: c.len,
      // kier 1 wstaje, 0 leży, -1 opada z powrotem; prawda, gdy ruch trwa
      krok(dt, kier = 1, tempo = .8) { W.t += dt; e.w = Math.min(1, e.w + dt / .5); if (W.t > W.lezy) W.k = Math.max(0, Math.min(c.len, W.k + dt * kier * tempo)); e.n = 'u_wstaje'; e.t = W.k; e.seen = 1; klip(u, c, e, dt); g.rotation.set(0, h, 0); g.position.set(x, W.y, z); if (W.k < c.len * .8) Silnik.ragdoll.oprzyj(g, u, W.y); if (u.f && typeof mimika === 'function') { u.f.t += dt; mimika(u, u.f, u.bones[11], u.bones[12], dt, 'lie'); } return kier > 0 ? W.k < c.len : kier < 0 ? W.k > 0 : false; } };
    return W;
  }
  return { laduj, klip, prosto, wstan, R, ma: n => !!R[n], get jest() { return jest; }, len: n => R[n] ? R[n].T : 0 };
})();
