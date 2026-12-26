// Silnik gry, część 13: rozpad. Mocno trafiony przedmiot nie leci w całości, tylko pęka na deski, skorupy albo kępy siana.
// Kawałki to te same trójkąty modelu, podzielone na grupy. Każdy kawałek dostaje własną masę i fizykę.
Silnik.rozpad = (() => {
  // ile kawałków, od jakiej prędkości; mat mówi grze, jaki dźwięk i pył zrobić
  const PEKA = {
    plot: { ile: 5, v: 4, mat: 'drewno' }, lawka: { ile: 6, v: 5.5, mat: 'drewno' }, zapora: { ile: 4, v: 4, mat: 'drewno' }, skrzynkal: { ile: 4, v: 5, mat: 'drewno' }, reklama: { ile: 6, v: 7, mat: 'drewno' }, donica: { ile: 7, v: 3, mat: 'skorupy' },
    przystanek: { ile: 8, v: 7, mat: 'szklo' }, kosz: { ile: 3, v: 6, mat: 'plastik' }, slupek: { ile: 2, v: 7, mat: 'plastik' }, parkomat: { ile: 4, v: 9, mat: 'metal' }, pocztowa: { ile: 4, v: 8, mat: 'metal' }, latarnia: { ile: 3, v: 12, mat: 'metal' }, znak: { ile: 2, v: 13, mat: 'metal' }, belka: { ile: 7, v: 6.5, mat: 'siano' },
  };
  const FIZ = { drewno: [.18, .7], skorupy: [.12, .75], szklo: [.15, .6], plastik: [.4, .5], metal: [.2, .5], siano: [.02, .95] };
  const V = () => new TH.Vector3(), a = V(), b = V(), kaw = []; let T = 0, spr = 0;
  // trójkąty połączone wspólnymi punktami to jedna część modelu, na przykład jedna deska
  function czesci(p, I) {
    const rod = new Map(), oj = []; const id = i => { const k = Math.round(p[i * 3] * 400) + '|' + Math.round(p[i * 3 + 1] * 400) + '|' + Math.round(p[i * 3 + 2] * 400); let n = rod.get(k); if (n === undefined) { n = oj.length; oj.push(n); rod.set(k, n); } return n; }, zn = i => { while (oj[i] !== i) i = oj[i] = oj[oj[i]]; return i; }, vi = new Map(), w = i => { let q = vi.get(i); if (q === undefined) vi.set(i, q = id(i)); return q; };
    for (let i = 0; i < I.length; i += 3) { const A = zn(w(I[i])), B = zn(w(I[i + 1])), C = zn(w(I[i + 2])); oj[B] = A; oj[zn(C)] = A; } return i => zn(w(i));
  }
  function podziel(geo, ile) {
    const p = geo.attributes.position.array, I = geo.index.array, m = I.length / 3, cx = new Float32Array(m * 3); for (let i = 0; i < m; i++) for (let n = 0; n < 3; n++) cx[i * 3 + n] = (p[I[i * 3] * 3 + n] + p[I[i * 3 + 1] * 3 + n] + p[I[i * 3 + 2] * 3 + n]) / 3;
    const kt = czesci(p, I), G = new Map(); for (let i = 0; i < m; i++) { const k = kt(I[i * 3]); (G.get(k) || G.set(k, []).get(k)).push(i); } let L = [...G.values()]; if (L.length < ile) L = Array.from({ length: m }, (_, i) => [i]);
    const S = L.map(t => { const q = [0, 0, 0]; for (const i of t) for (let n = 0; n < 3; n++) q[n] += cx[i * 3 + n] / t.length; return { t, q }; }), z = [S[Math.random() * S.length | 0].q], d2 = (x, y) => (x[0] - y[0]) ** 2 + (x[1] - y[1]) ** 2 + (x[2] - y[2]) ** 2; while (z.length < Math.min(ile, S.length)) { let n = null, bd = -1; for (const s of S) { const d = Math.min(...z.map(q => d2(q, s.q))) * (.6 + Math.random() * .4); if (d > bd) { bd = d; n = s.q; } } z.push(n); }
    const O = z.map(() => []); for (const s of S) { let k = 0; for (let i = 1; i < z.length; i++) if (d2(s.q, z[i]) < d2(s.q, z[k])) k = i; O[k].push(...s.t); } return O.filter(o => o.length);
  }
  // kępa siana: pomięta, spłaszczona bryła ze sterczącymi źdźbłami
  let sMat = null; const kepy = [];
  function kepa() {
    sMat ||= new TH.MeshLambertMaterial({ vertexColors: true, side: TH.DoubleSide }); if (kepy.length < 5) { const P = [], C = [], K = ['#d8b04a', '#e9c868', '#c4973a', '#f0d88c'].map(c => new TH.Color(c)), g0 = new TH.IcosahedronGeometry(1, 2).toNonIndexed(), q = g0.attributes.position.array, sz = x => { const s = Math.sin(x[0] * 12.9 + x[1] * 78.2 + x[2] * 37.7 + kepy.length) * 43758.5; return s - Math.floor(s); }; for (let i = 0; i < q.length; i += 9) { const c = K[Math.random() * 4 | 0]; for (let j = 0; j < 9; j += 3) { const v = [q[i + j], q[i + j + 1], q[i + j + 2]].map(n => Math.round(n * 1e4) / 1e4), r = .72 + sz(v) * .42; P.push(v[0] * r, v[1] * r * .62, v[2] * r); C.push(c.r, c.g, c.b); } } for (let i = 0; i < 46; i++) { const h = Math.random() * 6.283, u = Math.random() * 2 - 1, w = Math.sqrt(1 - u * u), d = [Math.cos(h) * w, u * .62, Math.sin(h) * w], s = [-d[2] * .035, .03, d[0] * .035], l = .45 + Math.random() * .4, c = K[Math.random() * 4 | 0], z = [(Math.random() - .5) * .5, (Math.random() - .3) * .4, (Math.random() - .5) * .5]; P.push(d[0] * .7 - s[0], d[1] * .7 - s[1], d[2] * .7 - s[2], d[0] * .7 + s[0], d[1] * .7 + s[1], d[2] * .7 + s[2], d[0] * (.8 + l) + z[0], d[1] * (.8 + l) + z[1], d[2] * (.8 + l) + z[2]); for (let j = 0; j < 3; j++) C.push(c.r, c.g, c.b); } const x = new TH.BufferGeometry(); x.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); x.setAttribute('color', new TH.Float32BufferAttribute(C, 3)); x.computeVertexNormals(); kepy.push(x); }
    const m = new TH.Mesh(kepy[Math.random() * kepy.length | 0], sMat); m.castShadow = true; return m;
  }
  function siano(R, vx, vz, v, d) {
    R.peklo = 1; const l = Math.hypot(vx, vz) || 1, grupa = { t: T, L: [], n: 'belka' }; for (let i = 0; i < (Silnik.rozpad.malo ? 5 : 9); i++) { const s = .3 + Math.random() * .34, o = new TH.Group(), m = kepa(); m.scale.setScalar(s); o.add(m); a.set((Math.random() - .5) * 1.2, (Math.random() - .3) * .9, (Math.random() - .5) * 1.2); const K = Silnik.rzeczy.wlasny({ r: s * .8, h: s, masa: .012, odbicie: .02, tarcie: .96, pol: [s * .8, s * .45, s * .8], dzwiek: null, miekkie: 1 }, o, R.p.x + a.x, R.p.y + a.y, R.p.z + a.z, Math.random() * 6); K.budz(); K.v.set(a.x * (1.4 + v * .16) + vx / l * v * (.15 + Math.random() * .4), .8 + Math.random() * Math.min(4, v * .3), a.z * (1.4 + v * .16) + vz / l * v * (.15 + Math.random() * .4)); K.w.set((Math.random() - .5) * 6, (Math.random() - .5) * 4, (Math.random() - .5) * 6); K.kaw = 'belka'; K.kepa = 1; grupa.L.push(K); }
    Silnik.emit('rozpad', { n: 'belka', mat: 'siano', x: R.p.x, y: R.p.y, z: R.p.z, v }); R.g && R.g.parent && R.g.parent.remove(R.g); R.g = null; Silnik.rzeczy.usun(R); kaw.push(grupa); while (kaw.length > 9) sprzataj(kaw.shift()); return grupa.L;
  }
  // R: przedmiot z własnym modelem; siła i kierunek uderzenia; oddaje listę kawałków
  function rozbij(R, n, vx = 0, vz = 0, v = 6) {
    const d = PEKA[n] || PEKA.plot; if (R.kepa || R.peklo) return []; if (d.mat === 'siano') return siano(R, vx, vz, v, d); const M = R.g && R.g.children.filter(o => o.isMesh && o.geometry.index); if (!M || !M.length || R.peklo) return []; R.peklo = 1; const geo = M[0].geometry, ink = M[1] && M[1].geometry.attributes.position === geo.attributes.position ? M[1] : null, p = geo.attributes.position.array, I = geo.index.array, inkS = ink && new Set(); if (ink) { const J = ink.geometry.index.array; for (let i = 0; i < J.length; i += 3) inkS.add(J[i] * 1e6 + J[i + 1]); }
    const [od, ta] = FIZ[d.mat], grupa = { t: T, L: [], n }, l = Math.hypot(vx, vz) || 1;
    for (const t of podziel(geo, Silnik.rozpad.malo ? Math.ceil(d.ile / 2) : d.ile)) {
      const tri = [], tu = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const i of t) { const A = I[i * 3], B = I[i * 3 + 1], C = I[i * 3 + 2]; tri.push(A, B, C); if (ink && inkS.has(A * 1e6 + B)) tu.push(A, B, C); for (const q of [A, B, C]) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[q * 3 + k]); hi[k] = Math.max(hi[k], p[q * 3 + k]); } } const m = [0, 1, 2].map(k => (lo[k] + hi[k]) / 2), pol = [0, 1, 2].map(k => Math.max(.05, (hi[k] - lo[k]) / 2));
      const mk = (idx, mat) => { const x = new TH.BufferGeometry(); for (const k in geo.attributes) x.setAttribute(k, geo.attributes[k]); x.setIndex(idx); x.boundingSphere = new TH.Sphere(new TH.Vector3(...m), Math.hypot(...pol)); const o = new TH.Mesh(x, mat); o.position.set(-m[0], -m[1], -m[2]); return o; }, o = new TH.Group(), x = mk(tri, M[0].material); x.castShadow = true; o.add(x); if (tu.length) o.add(mk(tu, ink.material));
      a.set(...m).applyQuaternion(R.q); const s = [...pol].sort((x, y) => x - y), K = Silnik.rzeczy.wlasny({ r: Math.max(.12, Math.min(.6, s[0] * .5 + s[1] * .5)), h: pol[1] * 2, masa: Math.max(.004, R.t.masa / d.ile), odbicie: od, tarcie: ta, pol, dzwiek: null, miekkie: d.mat === 'siano' }, o, R.p.x + a.x, R.p.y + a.y, R.p.z + a.z, 0); K.q.copy(R.q); K.budz(); const e = d.mat === 'siano' ? .22 : .3;
      K.v.set(R.v.x * .75 + a.x * (1.2 + v * e) + vx / l * v * Math.random() * .3 + (Math.random() - .5) * 2, Math.max(R.v.y, 0) + 1.2 + Math.random() * Math.min(5, v * .32), R.v.z * .75 + a.z * (1.2 + v * e) + vz / l * v * Math.random() * .3 + (Math.random() - .5) * 2); K.w.set((Math.random() - .5) * v, (Math.random() - .5) * v * .8, (Math.random() - .5) * v).clampLength(0, 13); K.kaw = n; grupa.L.push(K);
    }
    Silnik.emit('rozpad', { n, mat: d.mat, x: R.p.x, y: R.p.y, z: R.p.z, v }); R.g.parent && R.g.parent.remove(R.g); R.g = null; Silnik.rzeczy.usun(R); kaw.push(grupa); while (kaw.length > 9) sprzataj(kaw.shift()); return grupa.L;
  }
  function sprzataj(q) { for (const K of q.L) if (Silnik.rzeczy.wszystkie.includes(K)) Silnik.rzeczy.usun(K); }
  // walec leży na boku i toczy się: podparcie na obu końcach dookoła osi
  const walec = (r, l) => { const L = []; for (const x of [-l, l]) for (let i = 0; i < 8; i++) L.push([x, Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r]); return L; };
  Silnik.on('zlamane', e => { const R = e.o && e.o.rz, d = PEKA[e.n]; if (!R || !d) return; if (e.n === 'belka') { R.t.pkt = walec(.78, .72); R.t.r = .8; R.t.miekkie = 1; } if (e.v >= d.v) { rozbij(R, e.n, R.v.x, R.v.z, e.v); e.o.rz = null; } else { R.t.peka = d.v * 1.1; R.kaw = e.n; R.zr = e.o; } });
  Silnik.system('rozpad', { order: 9, klatka(dt) { T += dt; if ((spr -= dt) > 0) return; spr = 1; const [x, z] = Silnik.env.gracz(); for (let i = kaw.length - 1; i >= 0; i--) { const q = kaw[i], k = q.L[0]; if (T - q.t > (q.n === 'belka' ? 90 : 45) && Math.hypot(k.p.x - x, k.p.z - z) > 12 || Math.hypot(k.p.x - x, k.p.z - z) > 95) { sprzataj(q); kaw.splice(i, 1); } } } });
  return { PEKA, rozbij, walec, malo: false, get kawalki() { return kaw; } };
})();
