// Silnik gry: scena. Sektory świata, stopnie szczegółów, punkty modeli i magazyn grafiki.
// Układ przypomina RenderWare: model (klump) ma ramki, a gotowe siatki i tekstury leżą w jednym słowniku.
Silnik.scena = (() => {
  const T3 = typeof THREE !== 'undefined' ? THREE : null, BLISKO = 24, DALEKO = 50; let env = null, nast = 0, zegar = 0, duz = 0;

  // ---------- sektory: jedna wielka siatka podzielona na kwadraty ----------
  // Punkty są wspólne, każdy sektor ma tylko własną listę trójkątów i kulę do sprawdzania, czy go widać.
  function* podzial(geo, bok) {
    const P = geo.attributes.position.array, I = geo.index.array, K = new Map(), W = [], big = P.length / 3 > 65535, m3 = 1 / 3 / bok;
    for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, k = Math.floor((P[a] + P[b] + P[c]) * m3) * 1024 + Math.floor((P[a + 2] + P[b + 2] + P[c + 2]) * m3); let l = K.get(k); if (!l) K.set(k, l = []); l.push(I[i], I[i + 1], I[i + 2]); if (i % 60000 === 59997) yield; }
    for (const [k, l] of K) { yield; const g = new T3.BufferGeometry(); for (const n in geo.attributes) g.setAttribute(n, geo.attributes[n]); g.setIndex(new T3.BufferAttribute(big ? Uint32Array.from(l) : Uint16Array.from(l), 1)); let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (const q of l) { const x = P[q * 3], y = P[q * 3 + 1], z = P[q * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } g.boundingSphere = new T3.Sphere(new T3.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + .4); W.push([k, g]); }
    return new Map(W);
  }
  // krokami, żeby dokładanie świata nie zatrzymywało gry; gotowy sektor od razu trafia na scenę
  function* sektoryKrok(kit, mat, ink, daj, bok = 56) {
    const G = yield* podzial(kit.geo(), bok); yield; const L = ink ? yield* podzial(kit.line(), bok) : new Map();
    for (const [k, geo] of G) { const g = new T3.Group(), a = new T3.Mesh(geo, mat), l = L.get(k); a.castShadow = a.receiveShadow = true; g.add(a); const u = g.userData; u.sphere = geo.boundingSphere; u.sh = a; if (l) { const b = new T3.Mesh(l, ink); g.add(b); u.ink = b; u.szkic = [geo, l]; } daj(g); }
  }
  function sektory(...a) { const W = []; for (const q of sektoryKrok(a[0], a[1], a[2], g => W.push(g), a[3])); return W; }

  // ---------- stopnie szczegółów ----------
  // blisko: wszystko; dalej: bez drobiazgów; daleko: bez obrysu
  function szczegol(g, d) { const q = g.userData.lod; if (!q) return; if (g.userData.kierM) Kier.odleglosc(g.userData, d); const zb = typeof Jakosc !== 'undefined' ? .55 + Jakosc.q.zasieg * .45 : 1, l = d < BLISKO * zb ? 0 : d < DALEKO * zb ? 1 : 2; if (l === q.l) return; q.l = l; if (Graf.real) { q.a.geometry = l ? q.k.dal(l) : q.k.geo(true); q.b.geometry = q.k.cie(); q.b.visible = l < 2; drobne(g, l < 2); szyby(g.userData, l > 0 && !q.wl); return; } q.a.geometry = l ? q.k.far() : q.k.geo(true); q.b.geometry = l ? q.k.far() : q.k.line(true); q.b.visible = l < 2; }

  function szyby(u, dal) { if (!u.szD || u.szD.visible === dal) return; u.szD.visible = dal; for (const s of u.szyL) s.layers.mask = dal ? 0 : 1; }

  // małe części doczepione do modelu (lampki, wycieraczki, znaczki) z daleka nie są rysowane
  function drobne(g, on) { const u = g.userData; if (!u.drobne) { u.drobne = []; const R = u.lod.a.geometry.boundingSphere ? u.lod.a.geometry.boundingSphere.radius : 1; g.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o === u.rider || !o.geometry) return; o.geometry.boundingSphere || o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius < R * .16) u.drobne.push(o); }); } for (const o of u.drobne) o.layers.mask = on ? 1 : 0; }

  // ---------- ramki: nazwane punkty na modelu auta ----------
  const v = T3 && new T3.Vector3(), PKT = { przod: d => [0, .7, d.L / 2], tyl: d => [0, .7, -d.L / 2], wydech: d => [-d.szer * .28, .34, -d.L / 2 - .05], wydech2: d => [d.szer * .28, .34, -d.L / 2 - .05], dach: d => [0, d.wys, 0], maska: d => [0, d.wys * .6, d.L * .3], bak: d => [d.szer / 2, d.wys * .5, -d.L * .3] };
  function wymiary(g) { const u = g.userData, a = typeof Auta !== 'undefined' && Auta.dane(u.car); return a || { L: (u.len || 1.9) * 2, szer: u.thin ? .8 : 2, wys: 1.6 }; }
  function punkt(g, n) { const k = /^kolo(\d)$/.exec(n), u = g.userData; if (k && u.bones && u.bones[+k[1] + 1]) { u.bones[+k[1] + 1].getWorldPosition(v); return [v.x, v.y, v.z]; } const f = PKT[n]; if (!f) return null; v.set(...f(wymiary(g))); if (u.bones) g.updateWorldMatrix(true, false), u.bones[0].updateWorldMatrix(false, false), u.bones[0].localToWorld(v); else g.localToWorld(v); return [v.x, v.y, v.z]; }

  // ---------- słownik grafiki ----------
  // Co jakiś czas sprawdza, z czego scena korzysta. Czego nie widać od dwóch przeglądów, znika z pamięci karty.
  // Wspólne modele wczytają się same, gdy znów będą potrzebne; jednorazowe odmiany (auto w innym kolorze) powstają od nowa.
  // auto w innym lakierze ma własną listę barw, a punkty wspólne z innymi: zwalnia się tylko to, co własne
  function zwolnijLakier(g) { const A = {}, I = g.index; for (const n in g.attributes) if (n !== 'color') { A[n] = g.attributes[n]; g.deleteAttribute(n); } g.setIndex(null); g.dispose(); for (const n in A) g.setAttribute(n, A[n]); g.setIndex(I); }
  const obce = new Map(), slownik = { zwolnione: 0, uzyte: 0, wpisz(q) { obce.set(q, 0); },
    przeglad(raz) {
      if (!env || typeof kitOf === 'undefined') return; const A = new Set(), R = new Set(); env.scena.traverse(o => { if (o.geometry) { A.add(o.geometry); for (const n in o.geometry.attributes) A.add(o.geometry.attributes[n]); } if (o.skeleton) R.add(o.skeleton); if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m.map) R.add(m.map); });
      const stare = (q, uzyty) => { if (uzyty) { obce.set(q, 0); return false; } if (!obce.has(q)) { obce.set(q, 0); return false; } const n = obce.get(q) + 1; obce.set(q, n); return raz || n > 1; }; let ile = 0;
      const ludzie = []; for (const [k, q] of kitOf) {
        if (!q || !q.g || !q.g.attributes) continue; const W = new Set([q.g, q.l, q.fa, q.ci, q.dk, ...(Array.isArray(q.dl) ? q.dl : [])].filter(Boolean)), u = [...W].some(g => A.has(g) || (q.wzor ? A.has(g.attributes.color) : Object.values(g.attributes).some(a => A.has(a))));
        if (q.dla) { q.nw = u ? 0 : (q.nw || 0) + 1; ludzie.push([q.nw, k, q]); } if (!stare(q, u)) continue; for (const g of W) q.wzor ? zwolnijLakier(g) : g.dispose(); obce.delete(q); ile++; if (/^c[a-z].*#/.test(k)) kitOf.delete(k);
      }
      // jedna postać to prawie megabajt: dawno niewidziani mieszkańcy znikają z pamięci, a warm() uszyje ich znowu zawczasu
      const T = typeof Jakosc === 'undefined' ? 1024 : Jakosc.q.tekstury, max = T <= 256 ? 45 : T <= 512 ? 75 : 130; ludzie.sort((a, b) => b[0] - a[0]);
      for (let i = 0, n = ludzie.length; n > max && i < ludzie.length && ludzie[i][0] > 1; i++, n--) { const [, k, q] = ludzie[i]; for (const g of new Set([q.g, q.l, q.fa, q.ci, ...(Array.isArray(q.dl) ? q.dl : [])])) if (g) g.dispose(); kitOf.delete(k); obce.delete(q); q.dla.ok = 0; ile++; }
      for (const q of R) obce.set(q, 0); for (const [q, n] of obce) { if (q.g || R.has(q)) continue; if (raz || n > 0) { q.dispose && q.dispose(); obce.delete(q); ile++; } else obce.set(q, n + 1); }
      this.zwolnione += ile; this.uzyte = A.size; return ile;
    } };

  Silnik.system('scena', { order: 90, start(e) { env = e; },
    klatka(dt) { const S = env.scena.children, [x, z] = env.kamera ? env.kamera() : env.gracz(), n = Math.ceil(S.length / 6), swoj = env.swoj && env.swoj(); for (let i = 0; i < n; i++) { const o = S[nast = (nast + 1) % S.length]; if (o && o.userData.lod) szczegol(o, o === swoj ? 0 : Math.hypot(o.position.x - x, o.position.z - z)); } if ((duz -= dt) < 0) { duz = .4; duze(x, z); } if ((zegar += dt) > 24) { zegar = 0; slownik.przeglad(); } } });
  return { sektory, sektoryKrok, szczegol, szyby, punkt, PKT, slownik };
})();
