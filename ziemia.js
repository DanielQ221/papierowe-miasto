// Prawdziwa ziemia do kopania: siatka wysokości, z której łopata wybiera grunt, a obok rośnie kopiec.
// Dziura jest widoczna w jezdni i trawie dzięki maskom w buforze szablonu, więc teren świata zostaje bez zmian.
const Ziemia = (() => {
  const TH = window.THREE, POLA = [], K = .25; let mm = null, S = null;
  const hsh = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  function mats() {
    if (mm) return mm; const a = new TH.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: TH.DoubleSide }); Object.assign(a, { stencilWrite: true, stencilRef: 1, stencilFunc: TH.AlwaysStencilFunc, stencilZPass: TH.ReplaceStencilOp });
    const b = new TH.MeshBasicMaterial({ colorWrite: false, depthWrite: true, side: TH.DoubleSide, depthFunc: TH.AlwaysDepth }); Object.assign(b, { stencilWrite: true, stencilRef: 1, stencilFunc: TH.EqualStencilFunc, stencilZPass: TH.ZeroStencilOp }); b.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n gl_Position.z = gl_Position.w * .99999;'); };
    return mm = { a, b, g: new TH.MeshLambertMaterial({ vertexColors: true, side: TH.DoubleSide }) };
  }
  class Pole {
    // x, z środek; h obrót; sz, dl wymiary w metrach
    constructor(x, z, h, sz, dl, o = {}) {
      Object.assign(this, { x, z, h, sz, dl, s: Math.sin(h), c: Math.cos(h), n: Math.round(sz / K) + 1, m: Math.round(dl / K) + 1, zm: 1, min: -1.15, kol: o.kol || ['#8a5f3e', '#5f3f28'], o }); this.H = new Float32Array(this.n * this.m); this.W = new Float32Array(this.n * this.m); this.B = new Float32Array(this.n * this.m); for (let j = 0; j < this.m; j++) for (let i = 0; i < this.n; i++) { const p = this.sw(i * K - sz / 2, j * K - dl / 2); this.B[j * this.n + i] = World.y(p[0], p[1]); }
      const M = mats(); this.g = new TH.Group(); this.a = new TH.Mesh(new TH.BufferGeometry(), M.a); this.b = new TH.Mesh(new TH.BufferGeometry(), M.b); this.b.geometry = this.a.geometry; this.w = new TH.Mesh(new TH.BufferGeometry(), M.g); this.a.renderOrder = 1; this.b.renderOrder = 2; this.w.renderOrder = 3; this.w.receiveShadow = true; for (const q of [this.a, this.b, this.w]) q.frustumCulled = false; this.g.add(this.a, this.b, this.w); S.add(this.g); this.rysuj(); POLA.push(this);
    }
    sw(a, b) { return [this.x + a * this.c + b * this.s, this.z - a * this.s + b * this.c]; }
    lok(x, z) { const dx = x - this.x, dz = z - this.z; return [dx * this.c - dz * this.s, dx * this.s + dz * this.c]; }
    y(x, z, L = this.H) { const [a, b] = this.lok(x, z), u = (a + this.sz / 2) / K, v = (b + this.dl / 2) / K; if (u < 0 || v < 0 || u >= this.n - 1 || v >= this.m - 1) return 0; const i = u | 0, j = v | 0, p = u - i, q = v - j, n = this.n, k = j * n + i; return (L[k] * (1 - p) + L[k + 1] * p) * (1 - q) + (L[k + n] * (1 - p) + L[k + n + 1] * p) * q; }
    kazdy(a, b, r, f) { for (let j = 1; j < this.m - 1; j++) for (let i = 1; i < this.n - 1; i++) { const x = i * K - this.sz / 2 - a, z = j * K - this.dl / 2 - b, e = Math.hypot(x, z); if (e < r) f(j * this.n + i, e / r, x, z); } }
    // wybiera ziemię: a, b w układzie pola; oddaje objętość
    kop(a, b, r = .55, ile = .3, dno = this.min) { let v = 0; this.kazdy(a, b, r, (k, e) => { const d = Math.max(dno, this.H[k] - ile * (1 - e * e * e)); v += this.H[k] - d; this.H[k] = d; }); this.osyp(); this.zm = 1; return v * K * K; }
    syp(a, b, v, r = .8) { let s = 0; const w = []; this.kazdy(a, b, r, (k, e) => { const q = (1 - e) * (1 - e) + .04; s += q; w.push([k, q]); }); for (const [k, q] of w) this.H[k] += v / (K * K) * q / s; this.osyp(); this.zm = 1; }
    // zasypywanie: podnosi dno do zadanego poziomu
    zasyp(a, b, r, ile, do_ = 0) { this.kazdy(a, b, r, (k, e) => { if (this.H[k] < do_) this.H[k] = Math.min(do_, this.H[k] + ile * (1 - e * e)); else if (this.H[k] > do_) this.H[k] = Math.max(do_, this.H[k] - ile * (1 - e * e)); }); this.zm = 1; }
    zbierz(a, b, r, ile) { this.kazdy(a, b, r, (k, e) => { if (this.H[k] > 0) this.H[k] = Math.max(0, this.H[k] - ile * (1 - e * e)); }); this.zm = 1; }
    // spulchnianie i grabienie: drobne grudki albo równe rządki
    spulchnij(a, b, r = .6) { this.kazdy(a, b, r, k => { this.H[k] = -.1 + hsh(k, 3) * .2; }); this.zm = 1; }
    grab(a, b, r = .7) { this.kazdy(a, b, r, (k, e, x) => { const i = k % this.n, u = i * K - this.sz / 2; this.H[k] = .02 + Math.max(0, Math.cos(u * Math.PI * 2 / 1)) * .1; }); this.zm = 1; }
    mokro(a, b, r = .7, v = .5) { this.kazdy(a, b, r, (k, e) => { this.W[k] = Math.min(1, this.W[k] + v * (1 - e)); }); this.zm = 1; }
    osyp() { const H = this.H, n = this.n; for (let q = 0; q < 3; q++) for (let j = 1; j < this.m - 1; j++) for (let i = 1; i < n - 1; i++) { const k = j * n + i; for (const l of [k + 1, k + n]) { if (l % n === n - 1 || l >= n * (this.m - 1)) continue; const d = H[k] - H[l], gr = Math.max(H[k], H[l]) > .02 ? .2 : .42, e = Math.abs(d) - gr; if (e > 0) { const w = e * .25 * Math.sign(d); H[k] -= w; H[l] += w; } } } }
    rysuj() {
      if (!this.zm) return; this.zm = 0; World.trawa(); const { n, m, H, B, W } = this, P = [], C = [], M = [], c0 = new TH.Color(this.kol[0]), c1 = new TH.Color(this.kol[1]), q = new TH.Color(), nor = [], pt = k => { const i = k % n, j = k / n | 0, e = .07, p = this.sw(i * K - this.sz / 2 + (hsh(i, j) - .5) * e * 2, j * K - this.dl / 2 + (hsh(j, i + 7) - .5) * e * 2); return [p[0], B[k] + H[k] + (H[k] ? (hsh(i * 3, j) - .5) * .045 : 0) + .015, p[1]]; };
      const N = k => { const i = k % n, j = k / n | 0, g = (a, b) => H[Math.max(0, Math.min(m - 1, b)) * n + Math.max(0, Math.min(n - 1, a))] + hsh(a * 5, b * 3) * .05, x = (g(i - 1, j) - g(i + 1, j)) / K / 2, z = (g(i, j - 1) - g(i, j + 1)) / K / 2, l = Math.hypot(x, 1, z); return [(x * this.c + z * this.s) / l, 1 / l, (z * this.c - x * this.s) / l]; };
      for (let j = 0; j < m - 1; j++) for (let i = 0; i < n - 1; i++) { const k = j * n + i, L = [k, k + 1, k + n, k + n + 1]; if (!L.some(l => Math.abs(H[l]) > .004)) continue; const T0 = Math.abs(H[L[1]]) + Math.abs(H[L[2]]) < Math.abs(H[L[0]]) + Math.abs(H[L[3]]) ? [L[0], L[2], L[3], L[0], L[3], L[1]] : [L[0], L[2], L[1], L[1], L[2], L[3]]; for (let w = 0; w < 6; w += 3) { const T = T0.slice(w, w + 3); if (!T.some(l => Math.abs(H[l]) > .004)) continue; const dol = T.some(l => H[l] < -.004); for (const l of T) { const p = pt(l), v = N(l); P.push(...p); nor.push(...v); const g = Math.min(1, Math.max(0, -H[l] / .9)); q.copy(c0).lerp(c1, Math.min(1, g * .9 + W[l] * .55)).multiplyScalar(.86 + hsh(l, 1) * .26); if (H[l] < -.02 && H[l] > -.16) q.lerp(new TH.Color('#4e8a3a'), hsh(l, 5) * .3); C.push(q.r, q.g, q.b); if (dol) M.push(p[0], B[l] + .02, p[2]); } } }
      const g = this.w.geometry; g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(C, 3)); this.a.geometry.setAttribute('position', new TH.Float32BufferAttribute(M, 3)); this.a.visible = this.b.visible = M.length > 0; this.w.visible = P.length > 0;
    }
    get wybrane() { let v = 0; for (const h of this.H) if (h < 0) v -= h; return v * K * K; }
    zapis() { return [this.x, this.z, this.h, this.sz, this.dl].map(v => Math.round(v * 100) / 100).concat(String.fromCharCode(...Array.from(this.H, h => 160 + Math.round(Math.max(-1.15, Math.min(1.15, h)) * 40 + 48)))); }
    wczytaj(t) { for (let i = 0; i < this.H.length && i < t.length; i++) { const v = (t.charCodeAt(i) - 208) / 40; this.H[i] = Math.abs(v) < .013 ? 0 : v; } this.zm = 1; return this; }
    usun() { const i = POLA.indexOf(this); if (i >= 0) POLA.splice(i, 1); S.remove(this.g); this.a.geometry.dispose(); this.w.geometry.dispose(); }
  }
  // wysokość gruntu względem terenu: ujemna w dole, dodatnia na kopcu
  const h = (x, z) => { for (const p of POLA) if (Math.abs(x - p.x) < 9 && Math.abs(z - p.z) < 9) { const v = p.y(x, z); if (v) return v; } return 0; };
  const ruszona = (x, z) => POLA.some(p => { const [a, b] = p.lok(x, z), i = Math.round((a + p.sz / 2) / K), j = Math.round((b + p.dl / 2) / K); if (i < 1 || j < 1 || i > p.n - 2 || j > p.m - 2) return false; const k = j * p.n + i; return p.H[k] || p.H[k + 1] || p.H[k - 1] || p.H[k + p.n] || p.H[k - p.n]; });
  // to, co stoi w dole, musi rysować się po masce
  function wDole(g, tak) { if (!!g.userData.dol === tak) return; g.userData.dol = tak; g.traverse(m => { if (m.isMesh) m.renderOrder = tak ? 4 : m.userData.ro0 ?? (m.material && m.material.transparent ? 2 : 0); }); }
  return { Pole, POLA, h, ruszona, wDole, K, init(s) { S = s; }, tick() { for (const p of POLA) p.rysuj(); } };
})();
