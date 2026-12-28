// Filmik na czas ładowania: obrazy z San Ventury z ruchem kamery, postacie na pierwszym planie i melodia tytułowa.
// Obrazy przesuwa sam telefon (CSS), dlatego filmik płynie także wtedy, gdy gra w tle buduje miasto.
const Intro = (() => {
  const D = document, el = (t, c, r) => { const e = D.createElement(t); if (c) e.className = c; r && r.append(e); return e; }, KL = [
    ['t0', 'ona l', 'a-sport jedz', 'San Ventura', 'Słońce, plaża i cały dzień dla ciebie.'], ['t1', 'ewa p', '', 'Wielkie miasto', 'Praca, sklepy, znajomi i własny dom.'], ['t2', 'pirat p', '', 'Zatoka piratów', 'Podobno zakopali tu skrzynię.'],
    ['t3', 'pan l', '', 'Promenada nocą', 'Neony, muzyka i lody do późna.'], ['t4', 'kaska l', 'a-maluch stoi', 'Spokojna ulica', 'Sąsiad już myje malucha.'], ['t5', 'kowboj p', 'a-pol jedz', 'Miasto nie śpi', 'Uważaj na prędkość, patrol jest blisko.']], CZAS = 6;
  let R = null, A = null, gl = 0, koniec = false, pasek = null, krokN = 0;
  function glosnosc() { try { const s = JSON.parse(localStorage['pm-set'] || '{}'); return Math.min(.8, (s.mus ?? .35) * 1.7); } catch { return .5; } }
  function graj() { if (!A || koniec || !gl || !A.paused) return; const p = A.play(); p && p.catch && p.catch(() => {}); }
  function start() {
    R = D.getElementById('intro'); if (!R) return; const F = el('div', 'kadry', R), n = KL.length, los = Math.random() * n | 0;
    F.style.setProperty('--n', n * CZAS + 's'); for (let i = 0; i < n; i++) { const [t, a, b, h, o] = KL[(i + los) % n], k = el('div', 'kadr', F); k.style.animationDelay = `${i * CZAS - .01}s`; const im = (c, f) => { const e = el('img', c, k); e.decoding = 'async'; e.alt = ''; e.src = 'intro/' + f + '.webp'; e.style.animationDelay = `${i * CZAS}s`; }; im('tlo ' + (i % 2 ? 'a' : 'b'), t); if (b) { const [f, c] = b.split(' '); im(c, f); } { const [f, c] = a.split(' '); im('os ' + c, f); } const p = el('p', 'pod ' + (/p$/.test(a) ? 'lewo' : 'prawo') + (/stoi/.test(b) ? ' wyzej' : ''), k); p.style.animationDelay = `${i * CZAS}s`; el('b', '', p).textContent = h; el('span', '', p).textContent = o; }
    const d = el('div', 'dolny', R); el('b', '', d).textContent = 'LITTLE CITY'; const q = el('div', 'pas', d); pasek = el('i', '', q); el('span', '', d).textContent = 'Wczytywanie';
    gl = glosnosc(); if (gl) { A = new Audio('muzyka/tytul.mp3'); A.loop = true; A.volume = gl; graj(); addEventListener('pointerdown', graj, true); addEventListener('keydown', graj, true); D.addEventListener('visibilitychange', () => { if (!A || koniec) return; D.hidden ? A.pause() : graj(); }); }
    krok(8);
  }
  function krok(p) { if (p < krokN || !pasek) return; krokN = p; pasek.style.transform = `scaleX(${p / 100})`; }
  // gra gotowa: filmik znika, a melodia gra dalej na ekranie startowym
  function gotowe() { krok(100); if (!R) return; const r = R; R = null; r.classList.add('znika'); setTimeout(() => r.remove(), 900); }
  function cisza(s = 2.6) { if (koniec) return; koniec = true; const a = A; A = null; if (!a) return; const v = a.volume; let t = 0; const i = setInterval(() => { t += .1; a.volume = Math.max(0, v * (1 - t / s)); if (t >= s) { clearInterval(i); a.pause(); a.src = ''; } }, 100); }

  // ---------- przelot nad miastem po naciśnięciu „Graj” ----------
  let lt = null; const LEN = 6.2, gs = k => k * k * (3 - 2 * k);
  function lot(g) {
    if (!g || lt || window.BEZ_LOTU || matchMedia('(prefers-reduced-motion:reduce)').matches || !Ventura.gotowe || !Ventura.tu(g.you.x, g.you.z)) return; const Y = g.you, V = THREE.Vector3;
    // tor: znad morza, nad promenadą, prosto do gracza
    const px = Y.x, pz = Y.z, py = World.y(px, pz), P = [[px - 170, 64, Ventura.OZ + 165], [px - 60, 40, Math.max(pz + 80, Ventura.OZ + 60)], [px + 10, 17, pz + 30]].map(q => new V(...q)), p = new V(), cel = new V(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), up = new V(0, 1, 0); lt = { t: 0 }; D.body.classList.add('lot');
    const stop = () => { if (!lt) return; lt.t = Math.max(lt.t, LEN * .82); }; setTimeout(() => addEventListener('pointerdown', stop, { once: true }), 400);
    Nowe.kam = (cam, dt) => {
      if (!lt) return false; lt.t += Math.min(dt, .05); const k = lt.t / LEN; if (k >= 1 || Life.inside) { lt = null; Nowe.kam = null; D.body.classList.remove('lot'); return false; }
      const w = gs(Math.max(0, (k - .62) / .38)); const u = gs(Math.min(1, k / .9)), n = 1 - u; p.set(0, 0, 0).addScaledVector(P[0], n * n).addScaledVector(P[1], 2 * u * n).addScaledVector(P[2], u * u); cel.set(px + (1 - k) * 60, py + 2 + (1 - k) * 14, pz - (1 - k) * 90); M.lookAt(p, cel, up); Q.setFromRotationMatrix(M); cam.position.lerpVectors(p, cam.position.clone(), w); cam.quaternion.slerpQuaternions(Q, cam.quaternion.clone(), w); return true;
    };
  }
  start(); return { krok, gotowe, cisza, lot, get leci() { return !!lt; } };
})();
