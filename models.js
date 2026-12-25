// Modele 3D budowane w kodzie: postacie ze szkieletem, zwierzęta, auta, drzewa i budynki.
// Kit zbiera kolorowe bryły w jedną siatkę. Każda siatka ma drugą, odwróconą kopię, która daje rysunkowy kontur.
const TH = window.THREE;
const seeded = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const wind = { value: 0 }, PI = Math.PI;

const geos = {};
function ready(g) { // numeruje wierzchołki i liczy wygładzone normalne dla konturu
  const p = g.attributes.position, n = g.attributes.normal, m = {}, sn = new Float32Array(p.count * 3), key = i => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i), a = m[k] || (m[k] = [0, 0, 0]); a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); }
  for (let i = 0; i < p.count; i++) { const a = m[key(i)], l = Math.hypot(...a) || 1; sn.set([a[0] / l, a[1] / l, a[2] / l], i * 3); }
  return { p: p.array, n: n.array, sn, i: g.index ? g.index.array : Uint16Array.from({ length: p.count }, (_, i) => i), c: p.count };
}
const geo = (k, f) => geos[k] || (geos[k] = ready(f()));
const G3 = {
  ball: (a = 10, b = 7) => geo(`s${a},${b}`, () => new TH.SphereGeometry(1, a, b)),
  blob: () => geo('ico', () => { const g = new TH.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .09 * Math.sin(x * 5 + y * 3) * Math.cos(z * 4 + y); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; }),
  box: () => geo('box', () => new TH.BoxGeometry(1, 1, 1)),
  cyl: (t = 1, n = 10) => geo(`c${t},${n}`, () => new TH.CylinderGeometry(t, 1, 1, n)),
  ring: (t = .2, arc = 2 * PI, n = 14) => geo(`t${t},${arc},${n}`, () => new TH.TorusGeometry(1, t, 5, n, arc)),
  prism: () => geo('prism', () => { const s = new TH.Shape(); s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(0, 1); const g = new TH.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -.5); return g; }),
  // pudełko z zaokrąglonymi krawędziami
  rbox: (w, h, d, r, tx = 1, tz = 1) => geo(`r${w},${h},${d},${r},${tx},${tz}`, () => {
    const g = new TH.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2];
    for (let i = 0; i < p.count; i++) {
      const v = [p.getX(i), p.getY(i), p.getZ(i)].map((q, k) => Math.abs(q) > .4 ? Math.sign(q) * H[k] : Math.sign(q) * (H[k] - r)), c = v.map((q, k) => Math.max(-(H[k] - r), Math.min(H[k] - r, q))), e = v.map((q, k) => q - c[k]), l = Math.hypot(...e) || 1, y = (c[1] + e[1] / l * r) / h + .5, kx = 1 + (tx - 1) * y, kz = 1 + (tz - 1) * y;
      p.setXYZ(i, (c[0] + e[0] / l * r) * kx, c[1] + e[1] / l * r, (c[2] + e[2] / l * r) * kz); n.setXYZ(i, e[0] / l, e[1] / l, e[2] / l);
    } return g;
  }),
  // kończyna: zaokrąglona, zwężana, od y=0 w dół
  cap: (a, b, len, n = 8) => geo(`k${a},${b},${len},${n}`, () => { const P = [], V = (x, y) => P.push(new TH.Vector2(Math.max(x, .0001), y)); for (let i = 0; i <= 3; i++) { const q = i / 3 * PI / 2; V(Math.sin(q) * b, -len - Math.cos(q) * b); } for (let i = 0; i <= 3; i++) { const q = i / 3 * PI / 2; V(Math.cos(q) * a, Math.sin(q) * a); } return new TH.LatheGeometry(P, n); }),
};
const _m = new (TH ? TH.Matrix4 : Object)(), _e = new (TH ? TH.Euler : Object)(), _q = new (TH ? TH.Quaternion : Object)(), _p = new (TH ? TH.Vector3 : Object)(), _s = new (TH ? TH.Vector3 : Object)(), cols = {};
const rgb = c => cols[c] || (cols[c] = (k => [k.r, k.g, k.b])(new TH.Color(c)));
class Kit {
  constructor() { this.p = []; this.n = []; this.sn = []; this.c = []; this.b = []; this.i = []; this.bone = 0; }
  // o: r=[rx,ry,rz], s=skala lub [sx,sy,sz], b=kość
  add(g, col, x = 0, y = 0, z = 0, o = {}) {
    const s = o.s == null ? [1, 1, 1] : typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s, r = o.r || [0, 0, 0], b = o.b ?? this.bone, k = rgb(col), at = this.p.length / 3;
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(r[0], r[1], r[2])), _s.set(s[0], s[1], s[2])); const e = _m.elements, iv = [1 / s[0] / s[0], 1 / s[1] / s[1], 1 / s[2] / s[2]];
    for (let i = 0; i < g.c; i++) {
      const X = g.p[i * 3], Y = g.p[i * 3 + 1], Z = g.p[i * 3 + 2]; this.p.push(e[0] * X + e[4] * Y + e[8] * Z + e[12], e[1] * X + e[5] * Y + e[9] * Z + e[13], e[2] * X + e[6] * Y + e[10] * Z + e[14]);
      for (const [src, out] of [[g.n, this.n], [g.sn, this.sn]]) { const a = src[i * 3] * iv[0], c = src[i * 3 + 1] * iv[1], d = src[i * 3 + 2] * iv[2], nx = e[0] * a + e[4] * c + e[8] * d, ny = e[1] * a + e[5] * c + e[9] * d, nz = e[2] * a + e[6] * c + e[10] * d, l = Math.hypot(nx, ny, nz) || 1; out.push(nx / l, ny / l, nz / l); }
      this.c.push(k[0], k[1], k[2]); this.b.push(b);
    }
    const flip = s[0] * s[1] * s[2] < 0; for (let i = 0; i < g.i.length; i += 3) flip ? this.i.push(at + g.i[i], at + g.i[i + 2], at + g.i[i + 1]) : this.i.push(at + g.i[i], at + g.i[i + 1], at + g.i[i + 2]); return this;
  }
  box(c, w, h, d, x, y, z, o = {}) { return this.add(G3.box(), c, x, y, z, { ...o, s: [w, h, d] }); }
  rb(c, w, h, d, r, x, y, z, o = {}) { return this.add(G3.rbox(w, h, d, r, o.tx, o.tz), c, x, y, z, o); }
  ball(c, r, x, y, z, o = {}) { const s = typeof r === 'number' ? [r, r, r] : r; return this.add(G3.ball(o.n || 10, o.m || 7), c, x, y, z, { ...o, s }); }
  cyl(c, r, h, x, y, z, o = {}) { return this.add(G3.cyl(o.t ?? 1, o.n || 10), c, x, y, z, { ...o, s: [r, h, o.rz || r] }); }
  cap(c, a, b, l, x, y, z, o = {}) { return this.add(G3.cap(a, b, l, o.n), c, x, y, z, o); }
  // dokłada gotowy model, obrócony wokół osi pionowej
  put(k, x, z, ry = 0, s = 1, y = 0, tint) {
    const at = this.p.length / 3, C = Math.cos(ry), D = Math.sin(ry), t = tint && rgb(tint);
    for (let i = 0; i < k.p.length; i += 3) { this.p.push((k.p[i] * C + k.p[i + 2] * D) * s + x, k.p[i + 1] * s + y, (-k.p[i] * D + k.p[i + 2] * C) * s + z); this.n.push(k.n[i] * C + k.n[i + 2] * D, k.n[i + 1], -k.n[i] * D + k.n[i + 2] * C); this.sn.push(k.sn[i] * C + k.sn[i + 2] * D, k.sn[i + 1], -k.sn[i] * D + k.sn[i + 2] * C); const w = t && k.c[i] === 1 && k.c[i + 1] === 0 && k.c[i + 2] === 1; w ? this.c.push(t[0], t[1], t[2]) : this.c.push(k.c[i], k.c[i + 1], k.c[i + 2]); this.b.push(0); }
    for (const q of k.i) this.i.push(q + at); return this;
  }
  geo(skin) {
    if (this.g) return this.g; const g = new TH.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new TH.Float32BufferAttribute(a, s)); f('position', this.p, 3); f('normal', this.n, 3); f('sn', this.sn, 3); f('color', this.c, 3);
    if (skin) { const N = this.b.length, a = new Uint16Array(N * 4), w = new Float32Array(N * 4); for (let i = 0; i < N; i++) { a[i * 4] = this.b[i]; w[i * 4] = 1; } g.setAttribute('skinIndex', new TH.Uint16BufferAttribute(a, 4)); g.setAttribute('skinWeight', new TH.BufferAttribute(w, 4)); }
    g.setIndex(this.i); g.computeBoundingSphere(); this.g = g; return g;
  }
}

// ---------- materiały: płaskie cienie jak w kreskówce ----------
const Mat = {};
function materials() {
  const ramp = new TH.DataTexture(new Uint8Array([150, 212, 255, 255]), 4, 1, TH.LuminanceFormat); ramp.minFilter = ramp.magFilter = TH.NearestFilter; ramp.generateMipmaps = false; ramp.needsUpdate = true; Mat.ramp = ramp;
  const SWAY = 'float hk = max(0., position.y - 1.) * .014; vec3 sp = vec3(0.);\n#ifdef USE_INSTANCING\n sp = instanceMatrix[3].xyz;\n#endif\n transformed.x += sin(uWind * 1.6 + sp.x * .3 + sp.z * .2) * hk; transformed.z += cos(uWind * 1.1 + sp.x * .2) * hk * .7;';
  const ink = (w, skin, sway) => { const m = new TH.MeshBasicMaterial({ color: 0x33292b, side: TH.BackSide, skinning: !!skin }); m.onBeforeCompile = s => { s.uniforms.uWind = wind; s.vertexShader = 'attribute vec3 sn; uniform float uWind;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + sn * ${w.toFixed(3)};\n${sway ? SWAY : ''}`); }; m.customProgramCacheKey = () => `ink${w}${skin}${sway}`; return m; };
  const toon = o => new TH.MeshToonMaterial({ gradientMap: ramp, vertexColors: true, ...o });
  Mat.toon = toon(); Mat.skin = toon({ skinning: true }); Mat.tree = toon(); Mat.tree.onBeforeCompile = s => { s.uniforms.uWind = wind; s.vertexShader = 'uniform float uWind;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + SWAY); }; Mat.tree.customProgramCacheKey = () => 'tree';
  Mat.ink = ink(.055); Mat.inkFine = ink(.03); Mat.inkSkin = ink(.026, 1); Mat.inkCar = ink(.042, 1); Mat.inkTree = ink(.06, 0, 1); Mat.glass = new TH.MeshToonMaterial({ color: 0xbfe9f5, gradientMap: ramp, transparent: true, opacity: .45, depthWrite: false });
  Mat.pic = (map, o) => new TH.MeshToonMaterial({ map, gradientMap: ramp, alphaTest: .5, ...o });
}
function still(kit, ink = Mat.ink) { const g = new TH.Group(), a = new TH.Mesh(kit.geo(), Mat.toon); a.castShadow = a.receiveShadow = true; g.add(a); if (ink) { const b = new TH.Mesh(kit.geo(), ink); g.add(b); g.userData.ink = b; } return g; }
// model ze szkieletem; bones: [rodzic, x, y, z] w pozycji spoczynkowej
function rigged(kit, bones, ink = Mat.inkSkin) {
  const g = new TH.Group(), geo = kit.geo(true), a = new TH.SkinnedMesh(geo, Mat.skin), B = bones.map(() => new TH.Bone()); bones.forEach(([p, x, y, z], i) => { const q = p < 0 ? [0, 0, 0] : bones[p].slice(1); B[i].position.set(x - q[0], y - q[1], z - q[2]); p < 0 ? a.add(B[i]) : B[p].add(B[i]); });
  a.updateMatrixWorld(true); const sk = new TH.Skeleton(B); a.bind(sk); a.castShadow = true; g.add(a); const b = new TH.SkinnedMesh(geo, ink); b.bind(sk, a.bindMatrix); g.add(b); g.userData.bones = B; return g;
}

// ---------- ludzie ----------
const HB = [[-1, 0, 1.1, 0], [0, 0, 1.2, 0], [1, 0, 2.02, 0], [1, .42, 1.8, 0], [3, .52, 1.4, 0], [1, -.42, 1.8, 0], [5, -.52, 1.4, 0], [0, .2, 1.08, 0], [7, .2, .62, 0], [0, -.2, 1.08, 0], [9, -.2, .62, 0]];
function humanKit(p) {
  const k = new Kit(), { skin: S, hair: H, top: T, leg: L } = p, SH = p.shoe || '#f5f1e8', light = new TH.Color(T).lerp(new TH.Color('#ffffff'), .38).getStyle(), dark = new TH.Color(S).multiplyScalar(.86).getStyle();
  k.ball(L, [.37, .26, .29], 0, 1.12, 0, { b: 0 });
  if (p.style === 'kok' || p.skirt) k.cyl(L, .5, .55, 0, .98, 0, { t: .62, b: 0, n: 12 });
  k.add(G3.cap(.3, .35, .5, 12), T, 0, 1.8, 0, { s: [1.05, 1, .86], b: 1 }); if (p.vest) k.add(G3.cap(.315, .365, .5, 12), '#f7e04b', 0, 1.79, 0, { s: [1.05, .96, .88], b: 1 });
  for (const y of [1.42, 1.62]) k.add(G3.ring(.09, 2 * PI, 14), p.vest ? '#e9eef2' : light, 0, y, 0, { r: [PI / 2, 0, 0], s: [.365, .31, .5], b: 1 });
  k.cyl(S, .13, .22, 0, 2.08, 0, { b: 1 }); if (p.bag) { k.rb(p.bag, .5, .56, .28, .1, 0, 1.6, -.4, { b: 1 }); k.rb(light, .34, .24, .1, .04, 0, 1.5, -.56, { b: 1 }); }
  for (const s of [1, -1]) {
    const A = s > 0 ? 3 : 5, F = A + 1, U = s > 0 ? 7 : 9, D = U + 1;
    k.cap(T, .15, .13, .36, s * .42, 1.8, 0, { r: [0, 0, s * .22], b: A }); k.cap(p.short ? S : T, .125, .1, .3, s * .52, 1.4, 0, { r: [0, 0, s * .06], b: F });
    k.ball(S, [.11, .13, .08], s * .545, .98, .01, { b: F, n: 8, m: 6 }); for (let i = 0; i < 4; i++) k.cap(S, .034, .028, .085, s * .545, .9 + (i === 0 || i === 3 ? .012 : 0), -.062 + i * .042, { r: [0, 0, 0], b: F, n: 5 }); k.cap(S, .038, .032, .07, s * .5, .99, .085, { r: [-.7, 0, 0], b: F, n: 5 });
    k.cap(p.skirt || p.style === 'kok' ? S : L, .175, .15, .42, s * .2, 1.06, 0, { b: U }); k.cap(p.skirt || p.style === 'kok' ? S : L, .145, .115, .36, s * .2, .6, 0, { b: D }); k.rb(SH, .28, .2, .5, .09, s * .2, .13, .07, { b: D }); k.rb('#ffffff', .3, .07, .53, .03, s * .2, .035, .07, { b: D }); k.box(T, .18, .03, .06, s * .2, .235, .14, { b: D });
    k.ball(S, [.09, .13, .08], s * .53, 2.5, 0, { b: 2, n: 8, m: 6 });
    k.ball('#ffffff', [.115, .145, .05], s * .2, 2.54, .475, { b: 2, n: 10 }); k.ball(p.eye || '#2b2326', [.07, .098, .04], s * .19, 2.535, .508, { b: 2, n: 8 }); k.ball('#ffffff', .024, s * .19 + .025, 2.575, .545, { b: 2, n: 6, m: 4 }); k.ball('#f59a8c', [.085, .05, .03], s * .33, 2.38, .43, { b: 2, n: 8, m: 5 }); k.box(H, .16, .035, .04, s * .2, 2.74, .49, { b: 2, r: [0, 0, s * -.12] });
  }
  k.ball(S, [.55, .54, .51], 0, 2.5, 0, { b: 2, n: 16, m: 12 }); k.ball(dark, [.055, .05, .05], 0, 2.43, .52, { b: 2, n: 8, m: 6 }); k.add(G3.ring(.17, PI, 8), '#8f3f3a', 0, 2.34, .478, { s: [.12, .09, .1], r: [.1, 0, PI], b: 2 });
  const hat = p.style === 'kask' || p.style === 'czapka';
  if (!hat || p.style === 'czapka') k.ball(H, [.575, .5, .545], 0, 2.56, -.06, { b: 2, n: 14, m: 10 });
  if (p.style === 'kitki') { k.ball(H, [.42, .16, .2], 0, 2.93, .3, { b: 2, r: [.4, 0, 0] }); for (const s of [1, -1]) { k.ball(H, [.2, .3, .2], s * .7, 2.42, -.08, { b: 2 }); k.ball(p.top, .1, s * .59, 2.6, -.08, { b: 2, n: 8 }); } }
  if (p.style === 'loki') for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, f = Math.cos(a) > .3; k.ball(H, .22, Math.sin(a) * .5, f ? 2.94 : 2.45 + (i % 3) * .2, Math.cos(a) * (f ? .3 : .42) - .08, { b: 2, n: 7, m: 5 }); }
  if (p.style === 'jez') for (let i = 0; i < 15; i++) { const a = i * 2.4, r = .1 + i * .028; k.cyl(H, .15, .38, Math.cos(a) * r, 2.98 - r * .35, Math.sin(a) * r - .02, { t: 0, n: 5, b: 2, r: [Math.sin(a) * r * 1.6, 0, -Math.cos(a) * r * 1.6] }); }
  if (p.style === 'kok') { k.ball(H, .24, 0, 3.1, -.12, { b: 2 }); k.ball(H, [.45, .17, .2], 0, 2.92, .28, { b: 2, r: [.4, 0, 0] }); for (const s of [1, -1]) k.add(G3.ring(.12), '#6b5a80', s * .2, 2.53, .55, { s: .14, b: 2 }); }
  if (p.style === 'wasy') { for (const s of [1, -1]) k.ball(H, [.15, .06, .07], s * .11, 2.36, .52, { b: 2, r: [0, 0, s * -.3] }); k.ball(H, [.4, .12, .2], 0, 2.96, .22, { b: 2 }); }
  if (p.style === 'dlugie') { k.ball(H, [.52, .62, .3], 0, 2.22, -.32, { b: 2 }); k.ball(H, [.44, .15, .2], 0, 2.93, .3, { b: 2, r: [.4, 0, .1] }); }
  if (hat) { k.ball(p.cap, [.62, .46, .6], 0, 2.72, -.03, { b: 2, n: 14 }); p.style === 'kask' ? (k.cyl(p.cap, .74, .07, 0, 2.72, .04, { b: 2, n: 16 }), k.rb(light, .16, .1, 1, .04, 0, 3.15, -.03, { b: 2 })) : (k.rb(p.cap, .74, .07, .5, .03, 0, 2.76, .62, { b: 2, r: [.12, 0, 0] }), k.ball('#ffffff', .07, 0, 3.17, -.03, { b: 2, n: 6 })); if (p.badge) k.ball('#ffd23f', [.11, .11, .04], 0, 2.93, .55, { b: 2, n: 6 }); }
  return k;
}
const kitOf = new Map(); const memo = (k, f) => { if (!kitOf.has(k)) kitOf.set(k, f()); return kitOf.get(k); };
const human = (p, scale = 1) => { const g = rigged(memo('h' + JSON.stringify([p.skin, p.hair, p.top, p.leg, p.style, p.cap, p.vest, p.bag, p.skirt, p.short, p.badge]), () => humanKit(p)), HB); g.scale.setScalar(scale); g.userData.kind = 'human'; return g; };
const SKINS = ['#f6cfb0', '#f1c39f', '#e2a97e', '#b97a50', '#8d5a3a', '#f3d3bd'], HAIR = ['#2f2320', '#5a3b28', '#8a4b2a', '#e0a63c', '#c9c3bd', '#a63f22'], TOPS = ['#e5483a', '#1f8a8c', '#ffc93c', '#7fb74e', '#8e5aa8', '#f08a24', '#3f8fd2', '#ff8fa3', '#f0f0ea'], LEGS = ['#3f5f9e', '#6b4a3a', '#4a4a66', '#355070', '#2e7f86', '#7a4a6a'];
const someone = r => { const f = a => a[r() * a.length | 0]; return { skin: f(SKINS), hair: f(HAIR), top: f(TOPS), leg: f(LEGS), style: f(['kitki', 'loki', 'jez', 'dlugie', 'czapka', 'wasy', 'dlugie', 'jez']), cap: f(TOPS), short: r() < .4, skirt: r() < .15 }; };
// ruch: v prędkość, how: walk | sit | jump | wave
function moveHuman(u, dt, v, how) {
  const B = u.bones, s = u.s || (u.s = { ph: Math.random() * 6, t: Math.random() * 9, a: 0, how: 0 }); s.t += dt; s.a += ((v > .3 ? Math.min(1.15, .45 + v / 11) : 0) - s.a) * Math.min(1, dt * 9); s.ph += dt * (v > .3 ? 4.6 + v * .85 : 0); const A = s.a, sn = Math.sin(s.ph), cs = Math.cos(s.ph), k = Math.min(1, dt * 12), br = Math.sin(s.t * 2) * .02;
  const set = (i, x, y = 0, z = 0) => { const r = B[i].rotation; r.x += (x - r.x) * k; r.y += (y - r.y) * k; r.z += (z - r.z) * k; };
  if (how === 'sit') { set(7, -1.4, 0, .08); set(9, -1.4, 0, -.08); set(8, 1.25); set(10, 1.25); set(3, -1.15 + br, 0, -.12 + (u.steer || 0) * .3); set(5, -1.15 - br, 0, .12 + (u.steer || 0) * .3); set(4, -.35); set(6, -.35); set(1, 0); set(2, 0, (u.steer || 0) * .7); B[0].position.y = .8; return; }
  if (how === 'jump') { set(7, -.7); set(9, .3); set(8, .9); set(10, .7); set(3, -.4, 0, 2); set(5, -.4, 0, -2); set(4, -.3); set(6, -.3); set(1, .05); set(2, -.15); B[0].position.y = 1.1; return; }
  set(7, -sn * A * .95); set(9, sn * A * .95); set(8, Math.max(0, cs) * A * 1.35 + .02); set(10, Math.max(0, -cs) * A * 1.35 + .02);
  set(3, sn * A * .9 + br, 0, .06); if (how === 'wave') { set(5, -.2, 0, -2.5); set(6, -.2, 0, Math.sin(s.t * 9) * .45); } else { set(5, -sn * A * .9 - br, 0, -.06); set(6, -.18 - A * .75); } set(4, -.18 - A * .75);
  set(1, A * .12, sn * A * .14); set(2, -A * .08, A > .1 ? -sn * A * .1 : Math.sin(s.t * .6) * .35, Math.sin(s.t * .9) * .04); B[0].position.y = 1.1 + Math.abs(cs) * A * .13 - A * .05 + (A < .1 ? br : 0);
}

// ---------- zwierzęta ----------
const BEASTS = {
  pies: { n: 'Pies', L: .95, H: .62, R: .33, c: '#c98d5b', m: '#f3dcc0', hd: .33, sn: .24, ear: 'flop', ec: '#8a5a3a', tail: 'up', col: '#e5483a', v: 3.4, s: 'dog' },
  kot: { n: 'Kot', L: .75, H: .45, R: .24, c: '#f3a04c', m: '#fff0dd', hd: .29, sn: .1, ear: 'up', tail: 'long', st: '#c9742a', v: 2.6, s: 'cat' },
  krowa: { n: 'Krowa', L: 1.9, H: .95, R: .62, c: '#fffaf2', m: '#f5b5b0', hd: .44, sn: .34, ear: 'side', horn: '#d9c9a5', sp: '#40343a', tail: 'tuft', v: 1.3, s: 'cow' },
  owca: { n: 'Owca', L: 1.1, H: .6, R: .5, c: '#fffaf0', face: '#5d5250', leg: '#5d5250', hd: .3, sn: .2, ear: 'side', wool: 1, tail: 'puff', v: 1.5, s: 'sheep' },
  kon: { n: 'Koń', L: 1.9, H: 1.35, R: .5, c: '#a9683c', m: '#e6c6a0', hd: .36, sn: .46, ear: 'up', neck: .95, mane: '#4b2c20', tail: 'hair', v: 3.4, s: 'horse' },
  lis: { n: 'Lis', L: .9, H: .5, R: .27, c: '#e8762f', m: '#fff3e2', hd: .3, sn: .24, ear: 'up', leg: '#4a3029', tail: 'bush', v: 3.6, s: 'fox' },
  sarna: { n: 'Sarna', L: 1.2, H: 1.05, R: .33, c: '#c98a55', m: '#fff0dc', hd: .28, sn: .24, ear: 'long', neck: .6, sp: '#ffeeda', small: 1, tail: 'puff', v: 3.8, s: null },
  jelen: { n: 'Jeleń', L: 1.5, H: 1.25, R: .42, c: '#9b6540', m: '#e2c6a2', hd: .32, sn: .3, ear: 'long', neck: .7, ant: '#e2cba0', tail: 'puff', v: 3, s: 'deer' },
  krolik: { n: 'Królik', L: .5, H: .22, R: .25, c: '#cbb8a6', m: '#ffffff', hd: .24, sn: .08, ear: 'rabbit', tail: 'puff', hop: 1, v: 3.2, s: null },
  slon: { n: 'Słoń', L: 2.8, H: 1.5, R: 1.15, c: '#9fb0be', m: '#8496a6', hd: .85, sn: .1, ear: 'ele', trunk: 1, tail: 'tuft', fat: 2.3, v: 1.4, s: 'elephant' },
  zyrafa: { n: 'Żyrafa', L: 1.8, H: 2.2, R: .55, c: '#f4c75c', m: '#fbe6b4', hd: .36, sn: .4, ear: 'side', neck: 2.9, sp: '#b5702f', horn: '#8a5a2c', tail: 'tuft', v: 1.6, s: null },
  lew: { n: 'Lew', L: 1.6, H: .8, R: .46, c: '#eab35a', m: '#fbe3b8', hd: .44, sn: .24, ear: 'round', big: '#a5571f', tail: 'tuft', v: 2, s: 'lion' },
  zebra: { n: 'Zebra', L: 1.7, H: 1.15, R: .47, c: '#fffaf2', m: '#4b4248', hd: .34, sn: .42, ear: 'up', neck: .8, mane: '#2f2a2e', st: '#2f2a2e', tail: 'hair', v: 3, s: 'horse' },
  wielblad: { n: 'Wielbłąd', L: 1.9, H: 1.5, R: .52, c: '#d9ac6a', m: '#efd4a2', hd: .34, sn: .4, ear: 'side', neck: 1.1, hump: 1, tail: 'tuft', v: 1.6, s: 'camel' },
  koza: { n: 'Koza', L: 1, H: .72, R: .34, c: '#efe9df', m: '#cfc3b4', hd: .28, sn: .24, ear: 'side', horn: '#8c7a66', beard: 1, neck: .3, tail: 'up', v: 2.4, s: 'sheep' },
  mis: { n: 'Niedźwiedź', L: 1.7, H: .7, R: .66, c: '#8a5a3a', m: '#d8b08a', hd: .5, sn: .26, ear: 'round', tail: 'puff', fat: 1.8, v: 1.7, s: 'lion' },
  swinka: { n: 'Świnka', L: 1.1, H: .42, R: .45, c: '#f8b3b8', m: '#ef8f9a', hd: .36, sn: .2, ear: 'flop', ec: '#ef8f9a', tail: 'up', v: 1.8, s: 'pig' },
};
function beastKit(a) {
  const k = new Kit(), { L, H, R, c } = a, y = H + R * .8, m = a.m || c, leg = a.leg || c, lr = R * .2 * (a.fat || 1), nk = a.neck || .12, hz = L / 2 + R * .15 + nk * .45, hy = y + R * .45 + nk * .9, h = a.hd, hc = a.face || c;
  k.ball(c, [R, R * .95, L / 2 + R * .45], 0, y, 0, { n: 14, m: 10 }); k.ball(m, [R * .8, R * .7, L / 2], 0, y - R * .32, 0, { n: 12 });
  if (a.wool) for (let i = 0; i < 26; i++) { const t = i * 2.4, u = (i / 25 - .5) * 1.8, q = Math.sqrt(Math.max(0, 1 - u * u * .8)); k.ball(c, R * .42, Math.cos(t) * R * .8 * q, y + Math.sin(t) * R * .7 * q, u * L * .55, { n: 7, m: 5 }); }
  if (a.hump) for (const z of [-.42, .42]) k.ball(c, [R * .55, R * .8, R * .55], 0, y + R * .95, z);
  if (a.sp) for (let i = 0; i < (a.small ? 12 : 15); i++) { const t = .5 + (i * 1.9) % 2.2 - .05, z = ((i * .37) % 1 - .5) * L * .95, q = Math.sqrt(1 - Math.min(.9, (z / (L / 2 + R * .45)) ** 2)), s = a.small ? .06 : R * (.24 + (i % 3) * .07); k.ball(a.sp, [s, s, s], Math.cos(t) * R * .92 * q * (i % 2 ? 1 : 1), y + Math.sin(t) * R * .88 * q, z, { n: 7, m: 5 }); }
  if (a.st) for (let i = 0; i < 6; i++) { const z = (i / 5 - .5) * L * .9, q = Math.sqrt(1 - (z / (L / 2 + R * .45)) ** 2); k.add(G3.ring(.09, PI * 1.5, 12), a.st, 0, y, z, { s: [R * 1.005 * q, R * .96 * q, .5], r: [0, 0, -PI / 4] }); }
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sz], i) => { const x = sx * R * .55, z = sz * L * .4; k.cap(leg, lr * 1.25, lr, H * .92 - lr, x, y - R * .4, z, { b: i + 2 }); k.cap(leg, lr, lr * .9, Math.max(.05, H - lr * 1.4), x, H, z, { b: i + 2 }); k.ball(a.L > 1.2 ? '#4b3f3c' : m, [lr * 1.25, lr * .7, lr * 1.5], x, lr * .6, z + lr * .3, { b: i + 2, n: 8, m: 5 }); });
  // szyja i głowa
  if (nk > .2) { const len = Math.hypot(hy - y, hz - L / 2 + R * .3); k.cap(c, h * .72, R * .62, len, 0, hy, hz, { b: 1, r: [Math.atan2(hz - (L / 2 - R * .3), hy - y), 0, 0], n: 10 }); if (a.sp && !a.small) for (let i = 0; i < 8; i++) { const t = i / 8; k.ball(a.sp, .13, (i % 2 ? 1 : -1) * h * .72, hy + (y - hy) * t, hz + (L / 2 - R * .3 - hz) * t + (i % 3 - 1) * .1, { b: 1, n: 6, m: 5 }); } if (a.mane) for (let i = 0; i < 8; i++) { const t = i / 8; k.ball(a.mane, [.07, .17, .15], 0, hy + .22 + (y - hy) * t, hz - h * .7 + (L / 2 - R * .6 - hz) * t * .9, { b: 1, n: 7, m: 5 }); } }
  if (a.big) for (let i = 0; i < 14; i++) { const t = i / 14 * 2 * PI; k.ball(a.big, h * .5, Math.cos(t) * h * .95, hy + Math.sin(t) * h * .95, hz - .12, { b: 1, n: 7, m: 5 }); }
  k.ball(hc, [h, h * .95, h * 1.02], 0, hy, hz, { b: 1, n: 12, m: 9 }); if (a.sn) { k.ball(a.face || m, [h * .58, h * .46, a.sn * 1.15], 0, hy - h * .22, hz + h * .72, { b: 1 }); k.ball('#2f2528', [h * .2, h * .14, h * .12], 0, hy - h * .05, hz + h * .7 + a.sn * 1.05, { b: 1, n: 7, m: 5 }); }
  for (const s of [1, -1]) {
    k.ball('#ffffff', [h * .2, h * .25, h * .12], s * h * .46, hy + h * .25, hz + h * .8, { b: 1, n: 8 }); k.ball('#2b2326', [h * .13, h * .18, h * .1], s * h * .46, hy + h * .24, hz + h * .87, { b: 1, n: 7, m: 6 });
    const E = (g, col, x, yy, z, o) => k.add(g, col, s * x, hy + yy, hz + z, { b: 1, ...o }), ec = a.ec || hc;
    if (a.ear === 'up') { E(G3.cyl(0, 5), ec, h * .55, h * 1.05, -.02, { s: [h * .32, h * .75, h * .2], r: [0, 0, -s * .25] }); E(G3.cyl(0, 5), m, h * .53, h, h * .12, { s: [h * .18, h * .5, h * .14], r: [0, 0, -s * .25] }); }
    if (a.ear === 'flop') E(G3.ball(8, 6), ec, h * .95, h * .1, 0, { s: [h * .2, h * .6, h * .34], r: [0, 0, s * .25] }); if (a.ear === 'side') E(G3.ball(8, 6), ec, h * 1.15, h * .35, -.05, { s: [h * .5, h * .18, h * .26], r: [0, 0, s * .2] }); if (a.ear === 'round') E(G3.ball(8, 6), hc, h * .7, h * .85, 0, { s: [h * .34, h * .34, h * .18] });
    if (a.ear === 'long') E(G3.ball(8, 6), ec, h * .85, h * .95, -.05, { s: [h * .22, h * .62, h * .16], r: [0, 0, -s * .7] }); if (a.ear === 'rabbit') { E(G3.ball(8, 6), hc, h * .42, h * 1.7, -.05, { s: [h * .26, h * .95, h * .16], r: [-.15, 0, -s * .15] }); E(G3.ball(8, 6), '#f5b5b0', h * .42, h * 1.7, .0, { s: [h * .14, h * .7, h * .12], r: [-.15, 0, -s * .15] }); } if (a.ear === 'ele') E(G3.ball(12, 8), c, h * 1.35, .1, -.15, { s: [h * .85, h * .95, h * .12], r: [0, -s * .5, 0] });
    if (a.horn) k.cyl(a.horn, h * .13, h * .6, s * h * .4, hy + h * 1.1, hz - .05, { t: .4, b: 1, r: [a.beard ? -.6 : 0, 0, -s * .3], n: 6 }); if (a.ant) { k.cap(a.ant, .035, .05, .75, s * .48, hy + .95, hz - .1, { b: 1, r: [0, 0, s * .5], n: 5 }); for (const t of [.25, .5]) k.cap(a.ant, .025, .035, .3, s * (.62 - t * .5), hy + 1.05 - t * .6 + .22, hz + .1, { b: 1, r: [-.7, 0, -s * .4], n: 5 }); }
    if (a.trunk) k.cap('#fffaf0', .06, .1, .5, s * .4, hy - .3, hz + .75, { b: 1, r: [-1.1, 0, 0], n: 6 });
  }
  if (a.trunk) { let ty = hy - .1, tz = hz + h * .85; for (let i = 0; i < 9; i++) { k.ball(c, .27 - i * .018, 0, ty, tz, { b: 1, n: 8, m: 6 }); ty -= .23 - (i > 5 ? .12 : 0); tz += .07 + (i > 5 ? .12 : 0); } } if (a.beard) k.cyl('#fff', .08, .3, 0, hy - h - .05, hz + .25, { t: 1.6, b: 1, n: 6 }); if (a.col) k.add(G3.ring(.16), a.col, 0, hy - h * .75, hz - h * .35, { s: h * .72, r: [PI / 2 - .5, 0, 0], b: 1 });
  const tz = -L / 2 - R * .4, ty = y + R * .35, tc = a.mane && a.tail === 'hair' ? a.mane : c;
  if (a.tail === 'up') k.cap(c, .05, .08, .4, 0, ty + .35, tz - .15, { b: 6, r: [.4, 0, 0], n: 6 }); if (a.tail === 'long') for (let i = 0; i < 6; i++) k.ball(c, .065, 0, ty + i * .11, tz - .06 - Math.sin(i * .6) * .13, { b: 6, n: 6, m: 5 }); if (a.tail === 'puff') k.ball(m, R * .3, 0, ty, tz + .05, { b: 6, n: 7, m: 6 }); if (a.tail === 'tuft') { k.cap(c, .05, .04, y * .42, 0, ty, tz, { b: 6, r: [.25, 0, 0], n: 5 }); k.ball(a.big || '#4b3f3c', [.09, .15, .09], 0, ty - y * .42, tz - .15, { b: 6, n: 6 }); } if (a.tail === 'hair') k.ball(tc, [.12, .48, .14], 0, ty - .35, tz - .1, { b: 6 }); if (a.tail === 'bush') { k.ball(c, [.15, .15, .4], 0, ty + .05, tz - .3, { b: 6 }); k.ball('#fff3e2', [.1, .1, .18], 0, ty + .07, tz - .62, { b: 6 }); }
  k.bones = [[-1, 0, y, 0], [0, 0, y + R * .2, L / 2 - R * .2], ...[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz]) => [0, sx * R * .55, y - R * .4, sz * L * .4]), [0, 0, ty, tz + .1]]; return k;
}
const FOWL = { kaczka: { n: 'Kaczka', c: '#fff6df', h: '#3f9a63', b: '#f0a02c', r: .3, s: 'duck', v: 1.6 }, kura: { n: 'Kura', c: '#fff6e6', h: '#fff6e6', b: '#f0a02c', r: .3, comb: '#e5483a', s: 'hen', v: 2 }, pingwin: { n: 'Pingwin', c: '#34405a', h: '#34405a', b: '#f0a02c', r: .38, tall: 1, s: 'duck', v: 1.4 }, gesia: { n: 'Gęś', c: '#ffffff', h: '#ffffff', b: '#f08a24', r: .36, long: 1, s: 'duck', v: 1.8 }, flaming: { n: 'Flaming', c: '#ff9fb2', h: '#ff9fb2', b: '#3a3230', r: .36, long: 2, s: 'duck', v: 1.3 } };
function fowlKit(a) {
  const k = new Kit(), r = a.r, lg = a.long === 2 ? 1.1 : a.tall ? .1 : .24, y = lg + r * (a.tall ? 1.35 : .9), hy = y + r * (a.tall ? 1.55 : 1.15) + (a.long || 0) * .42, hz = r * (a.tall ? .1 : .85);
  k.ball(a.c, a.tall ? [r, r * 1.4, r * .9] : [r * .85, r * .85, r * 1.25], 0, y, 0, { n: 12 }); if (a.tall) k.ball('#fffaf2', [r * .8, r * 1.2, r * .5], 0, y - .05, r * .48); else k.cyl(a.c, r * .45, r, 0, y + r * .35, -r * 1.25, { t: 0, r: [-1.1, 0, 0], n: 6 });
  if (a.long) k.cap(a.c, .09, .13, hy - y - .1, 0, hy, hz, { b: 1, r: [.35, 0, 0] }); k.ball(a.h, r * .62, 0, hy, hz, { b: 1 }); k.cyl(a.b, r * .24, r * .6, 0, hy - r * .1, hz + r * .8, { t: .4, r: [PI / 2, 0, 0], b: 1, n: 6 }); if (a.comb) { for (const z of [-.08, .02, .12]) k.ball(a.comb, .07, 0, hy + r * .65, hz + z, { b: 1, n: 6, m: 5 }); k.ball(a.comb, [.05, .09, .05], 0, hy - r * .5, hz + r * .6, { b: 1, n: 6 }); }
  for (const s of [1, -1]) { k.ball('#2b2326', r * .13, s * r * .38, hy + r * .16, hz + r * .46, { b: 1, n: 6, m: 5 }); k.ball(a.c, [r * .18, r * (a.tall ? .9 : .5), r * (a.tall ? .4 : .85)], s * r * .95, y, -.02, { b: s > 0 ? 4 : 5 }); k.cap(a.b, .035, .035, lg + .05, s * r * .4, lg + .08, 0, { b: s > 0 ? 2 : 3, n: 5 }); k.ball(a.b, [.09, .03, .14], s * r * .4, .035, .07, { b: s > 0 ? 2 : 3, n: 6, m: 5 }); }
  k.bones = [[-1, 0, y, 0], [0, 0, y + r * .4, hz * .7], [0, r * .4, lg + .1, 0], [0, -r * .4, lg + .1, 0], [0, r * .85, y + r * .35, 0], [0, -r * .85, y + r * .35, 0]]; return k;
}
const beast = (name, s = 1) => { const f = FOWL[name], a = BEASTS[name] || f, k = memo('a' + name, () => f ? fowlKit(a) : beastKit(a)), g = rigged(k, k.bones); g.scale.setScalar(s); g.userData.kind = f ? 'fowl' : 'beast'; g.userData.spec = a; return g; };
function moveBeast(u, dt, v, rest) {
  const B = u.bones, a = u.spec, s = u.s || (u.s = { ph: Math.random() * 6, t: Math.random() * 20, a: 0 }); s.t += dt; s.a += ((v > .1 ? Math.min(.75, .35 + v * .1) : 0) - s.a) * Math.min(1, dt * 8); s.ph += dt * (v > .1 ? 3 + v * 2.2 / Math.sqrt(a.H || .4) : 0); const A = s.a, q = Math.sin(s.ph), k = Math.min(1, dt * 7), eat = !v && Math.sin(s.t * .35) > .35;
  if (u.kind === 'fowl') { B[2].rotation.x = q * A * 1.2; B[3].rotation.x = -q * A * 1.2; B[0].rotation.z = q * A * (a.tall ? .3 : .12); B[1].rotation.x += ((eat && !a.tall && !u.swim ? 1 + Math.sin(s.t * 9) * .25 : Math.sin(s.ph * 2) * A * .3) - B[1].rotation.x) * k; const f = u.flap || (Math.sin(s.t * .5) > .96) ? Math.abs(Math.sin(s.t * 16)) * 1.3 : 0; B[4].rotation.z += (f - B[4].rotation.z) * .4; B[5].rotation.z += (-f - B[5].rotation.z) * .4; return 0; }
  if (a.hop) { const j = Math.abs(q); B[2].rotation.x = B[3].rotation.x = -j * A; B[4].rotation.x = B[5].rotation.x = j * A * 1.4; B[1].rotation.x += ((eat ? .4 : 0) - B[1].rotation.x) * k; return j * A * .55; }
  B[2].rotation.x = -q * A; B[5].rotation.x = -q * A; B[3].rotation.x = q * A; B[4].rotation.x = q * A; B[1].rotation.x += ((eat && a.s !== 'lion' && !a.trunk ? (a.neck > .5 ? (a.neck > 2 ? .35 : 1.25) : .7) : Math.sin(s.ph) * A * .1) - B[1].rotation.x) * k; B[1].rotation.y += ((eat ? 0 : Math.sin(s.t * .7) * .35) - B[1].rotation.y) * k; B[6].rotation.y = Math.sin(s.t * (a.s === 'dog' ? 11 : 2.2)) * .45; B[6].rotation.x = Math.sin(s.t * 1.4) * .12; return Math.abs(q) * A * .06;
}
const birdKit = () => memo('ptak', () => { const k = new Kit(); k.ball('#ffffff', [.16, .15, .38], 0, 0, 0, { b: 0 }); k.ball('#ffffff', .14, 0, .06, .36, { b: 0 }); k.cyl('#f0a02c', .05, .18, 0, .05, .54, { t: 0, r: [PI / 2, 0, 0], b: 0, n: 5 }); k.box('#8fa3b5', .2, .03, .25, 0, .02, -.45, { b: 0 }); for (const s of [1, -1]) k.rb('#dfe8ee', .85, .05, .3, .02, s * .5, .05, 0, { b: s > 0 ? 1 : 2 }); k.bones = [[-1, 0, 0, 0], [0, .1, .05, 0], [0, -.1, .05, 0]]; return k; });
const bird = () => rigged(birdKit(), birdKit().bones);

// ---------- pojazdy: przód w stronę +z, kości: 0 nadwozie, 1-4 koła ----------
function wheelSet(k, r, w, x, zf, zr, rr = r, xr = x) { const at = [[x, r, zf, r], [-x, r, zf, r], [xr, rr, zr, rr], [-xr, rr, zr, rr]]; at.forEach(([X, Y, Z, q], i) => { const o = { b: i + 1 }, s = Math.sign(X); k.cyl('#38333a', q, w, X, Y, Z, { r: [0, 0, PI / 2], n: 16, ...o }); k.cyl('#e9e4dc', q * .62, w + .05, X, Y, Z, { r: [0, 0, PI / 2], n: 12, ...o }); k.box('#8f8a90', w + .09, q * 1.05, q * .16, X, Y, Z, o); k.box('#8f8a90', w + .09, q * .16, q * 1.05, X, Y, Z, o); k.cyl('#e5483a', q * .14, w + .13, X, Y, Z, { r: [0, 0, PI / 2], n: 6, ...o }); }); k.bones = [[-1, 0, .5, 0], ...at.map(a => [-1, a[0], a[1], a[2]])]; k.r = r; k.at = at; }
const shade = (c, f) => new TH.Color(c).multiplyScalar(f).getStyle(), tintUp = (c, f) => new TH.Color(c).lerp(new TH.Color('#fff'), f).getStyle();
function lampsAt(k, W, y, zf, zr, r = .17) { for (const s of [1, -1]) { k.ball('#fff3b8', [r, r, .09], s * W, y, zf, { n: 10 }); k.add(G3.ring(.16), '#e9e4dc', s * W, y, zf, { s: r * 1.05 }); k.rb('#d8322a', .3, .18, .08, .03, s * W, y + .02, zr); k.ball('#ffa630', .07, s * (W + .22), y - .02, zf - .06, { n: 6 }); } }
function dummy(k, x, y, z, c = '#f1c39f', t = '#7a6fd0', h = '#5a3b28') { k.ball(c, .3, x, y + .55, z, { n: 10 }); k.ball(h, [.32, .24, .32], x, y + .68, z - .05, { n: 10 }); k.cap(t, .22, .26, .3, x, y + .2, z); }
const CARS = {
  auto: { n: 'auto', L: 2.3, top: 70, seat: [.42, .72, .05] }, sport: { n: 'wyścigówkę', L: 2.3, top: 110, seat: [0, .5, -.25] }, van: { n: 'furgonetkę', L: 2.8, top: 65, seat: [.45, 1.05, 1.25] }, bus: { n: 'autobus', L: 4.4, top: 60, seat: [.6, 1.15, 3.3], big: 1 },
  straz: { n: 'wóz strażacki', L: 3.7, top: 80, seat: [.5, 1.15, 2.4], big: 1, siren: 1 }, policja: { n: 'radiowóz', L: 2.3, top: 90, seat: [.42, .72, .05], siren: 1 }, karetka: { n: 'karetkę', L: 2.8, top: 85, seat: [.45, 1.05, 1.25], siren: 1 }, taxi: { n: 'taksówkę', L: 2.3, top: 70, seat: [.42, .72, .05] },
  traktor: { n: 'traktor', L: 2.1, top: 35, seat: [0, 1.45, -.55], slow: 1 }, koparka: { n: 'koparkę', L: 2.8, top: 35, seat: [0, 1.4, -.4], slow: 1 },
};
function carKit(kind, col, driver) {
  const k = new Kit(), D = shade(col, .72), U = tintUp(col, .45), dk = '#38333a', gr = '#cfcac4'; k.glass = [];
  const gl = (...a) => k.glass.push(a);
  if (kind === 'auto' || kind === 'taxi' || kind === 'policja') {
    k.rb(col, 2.15, .62, 4.5, .24, 0, .86, 0); k.rb(col, 1.96, .34, 1.5, .14, 0, 1.2, 1.32, { tx: .94, tz: .92 }); k.rb(col, 1.96, .34, .9, .14, 0, 1.2, -1.72, { tx: .94 }); k.box(D, 2.17, .07, 3.9, 0, .72, 0); gl(1.88, .82, 2.5, 0, 1.62, -.22, .84, .66); k.rb(col, 1.62, .15, 1.62, .07, 0, 2.05, -.22);
    for (const s of [1, -1]) { for (const [z1, z2] of [[1, .55], [-1.42, -.98]]) { const l = Math.hypot(z1 - z2, .82, .13); k.box(col, .11, l, .13, s * .85, 1.64, (z1 + z2) / 2, { r: [-Math.atan2(z1 - z2, .82), 0, s * .15] }); } k.box(col, .1, .8, .13, s * .87, 1.63, -.3, { r: [0, 0, s * .15] }); k.box(D, .02, .6, .04, s * 1.08, .95, .72); k.box(D, .02, .6, .04, s * 1.08, .95, -.42); k.rb(gr, .05, .07, .26, .02, s * 1.09, 1.08, .4); k.rb(col, .22, .18, .14, .05, s * 1.14, 1.4, .85); for (const z of [1.42, -1.42]) k.add(G3.ring(.13, PI, 10), D, s * 1.05, .62, z, { s: [.62, .62, .5], r: [0, PI / 2, 0] }); k.rb('#6d4d3c', .62, .75, .2, .07, s * .42, 1.35, -.42); }
    k.rb(gr, 2.12, .2, .22, .08, 0, .66, 2.24); k.rb(gr, 2.12, .2, .22, .08, 0, .66, -2.24); k.rb(dk, .9, .22, .06, .03, 0, .95, 2.24); k.rb('#fff', .6, .17, .04, .02, 0, .67, 2.37); k.rb('#fff', .6, .17, .04, .02, 0, .67, -2.37); lampsAt(k, .78, .98, 2.25, -2.25); k.add(G3.ring(.13), dk, .42, 1.42, .52, { s: .2, r: [-.5, 0, 0] }); k.cyl(dk, .07, .3, -.7, .5, -2.25, { r: [PI / 2, 0, 0], n: 8 });
    if (driver) dummy(k, .42, 1.05, -.15); if (kind === 'taxi') { k.rb('#fffaf0', .8, .26, .3, .08, 0, 2.24, -.1); for (let i = 0; i < 12; i++) for (const s of [1, -1]) k.box(i % 2 ? dk : '#fff', .02, .12, .3, s * 1.085, 1.02, -1.65 + i * .3); } if (kind === 'policja') { for (const s of [1, -1]) k.rb('#fff', .03, .42, 2.1, .01, s * 1.075, .92, .15); k.rb(dk, 1.2, .1, .32, .04, 0, 2.16, -.1); } wheelSet(k, .5, .36, .95, 1.42, -1.42);
  } else if (kind === 'sport') {
    k.rb(col, 2.2, .5, 4.7, .2, 0, .72, 0, { tx: .95 }); k.rb(col, 1.7, .26, 1.9, .1, 0, 1.02, 1.1, { tx: .85, tz: .8 }); k.box('#fff', .34, .03, 4.4, 0, .985, 0); k.box('#fff', .3, .03, 1.8, 0, 1.16, 1.1); gl(1.5, .42, .12, 0, 1.3, .42, .85, 1); k.rb(dk, 1.2, .2, 1.1, .08, 0, 1, -.35); k.rb('#fffaf0', .8, .6, .2, .08, 0, 1.2, -.75); k.rb(col, 2.2, .1, .5, .04, 0, 1.62, -2.1); for (const s of [1, -1]) { k.box(D, .1, .7, .3, s * .75, 1.28, -2.05); k.rb(D, .3, .3, 1.6, .1, s * 1.05, .7, -.2); k.cyl(gr, .1, .4, s * .5, .55, -2.4, { r: [PI / 2, 0, 0], n: 8 }); } k.rb(dk, 1.8, .16, .2, .05, 0, .5, 2.32); lampsAt(k, .75, .85, 2.3, -2.33, .15); if (driver) dummy(k, 0, .85, -.4, '#f1c39f', '#fff', col); wheelSet(k, .5, .42, 1, 1.5, -1.5);
  } else if (kind === 'van' || kind === 'karetka') {
    k.rb(col, 2.3, 2.15, 3.7, .2, 0, 1.75, -.85); k.rb(col, 2.24, .95, 1.9, .2, 0, 1.12, 1.75); gl(2.1, .95, 1.5, 0, 2.02, 1.3, .93, .72); k.rb(col, 1.96, .16, 1.15, .07, 0, 2.55, 1.2); for (const s of [1, -1]) { k.box(col, .12, 1.05, .12, s * 1, 2.04, 1.95, { r: [-.35, 0, s * .06] }); k.rb(dk, .14, .36, .2, .05, s * 1.24, 1.75, 1.95); k.box(D, .02, 1.7, .04, s * 1.16, 1.8, .55); k.box(D, 2.34, .1, 3.6, 0, .95, -.85); for (const z of [1.75, -1.75]) k.add(G3.ring(.13, PI, 10), D, s * 1.12, .62, z, { s: [.64, .64, .5], r: [0, PI / 2, 0] }); k.rb('#6d4d3c', .6, .8, .2, .07, s * .45, 1.7, .9); }
    k.rb(gr, 2.26, .22, .24, .08, 0, .68, 2.72); k.rb(gr, 2.26, .22, .24, .08, 0, .68, -2.72); k.rb(dk, 1, .24, .06, .03, 0, 1.05, 2.7); k.rb('#fff', .6, .17, .04, .02, 0, .68, 2.86); lampsAt(k, .84, 1.1, 2.7, -2.72); k.box(D, .04, 1.7, .03, 0, 1.8, -2.71); if (kind === 'karetka') { for (const s of [1, -1]) { k.box('#e5483a', .03, .3, 3.5, s * 1.16, 1.4, -.85); k.box('#e5483a', .03, .7, .22, s * 1.17, 2.2, -.9); k.box('#e5483a', .03, .22, .7, s * 1.17, 2.2, -.9); } k.rb(dk, 1.3, .1, .32, .04, 0, 2.66, 1.1); } if (driver) dummy(k, .45, 1.35, 1.1); wheelSet(k, .54, .38, 1.02, 1.75, -1.75);
  } else if (kind === 'bus') {
    k.rb(col, 2.6, 2.75, 8.6, .28, 0, 2, 0); k.box(U, 2.64, .3, 8, 0, 1.2, 0); for (const s of [1, -1]) { for (let i = 0; i < 5; i++) { k.rb('#c9ecf5', .06, 1.05, 1.15, .02, s * 1.3, 2.35, -3.2 + i * 1.42); k.box('#ffffff', .02, .8, .12, s * 1.335, 2.35, -3.4 + i * 1.42, { r: [.5, 0, 0] }); } for (const z of [2.7, -2.5]) k.add(G3.ring(.13, PI, 10), D, s * 1.28, .7, z, { s: [.74, .74, .5], r: [0, PI / 2, 0] }); k.rb(dk, .14, .5, .2, .05, s * 1.42, 2.4, 4.3); } k.rb('#c9ecf5', .06, 2, .9, .02, -1.31, 1.75, 3.6); gl(2.34, 1.35, .3, 0, 2.35, 4.2, .95, 1); k.rb(dk, 1.7, .34, .1, .04, 0, 3.15, 4.3); k.rb('#ffd23f', 1.4, .2, .06, .02, 0, 3.15, 4.36); k.rb('#c9ecf5', 2, .9, .06, .02, 0, 2.5, -4.3); k.rb(gr, 2.5, .24, .24, .08, 0, .72, 4.28); k.rb(gr, 2.5, .24, .24, .08, 0, .72, -4.28); lampsAt(k, .95, 1.1, 4.3, -4.32); k.rb(U, 1.6, .25, 2.4, .1, 0, 3.45, -1); if (driver) dummy(k, .6, 1.7, 3.6); wheelSet(k, .62, .42, 1.12, 2.7, -2.5);
  } else if (kind === 'straz') {
    k.rb(col, 2.4, 1.5, 2, .2, 0, 1.35, 2.5); gl(2.2, 1, 1.5, 0, 2.5, 2.35, .95, .85); k.rb(col, 2.2, .2, 1.6, .08, 0, 3.05, 2.35); k.rb(col, 2.4, 2, 4.9, .14, 0, 1.75, -1); for (const s of [1, -1]) { k.box(col, .12, 1.05, .12, s * 1.03, 2.5, 3.05, { r: [-.12, 0, 0] }); k.box('#fff', .03, .22, 6.6, s * 1.215, 1.05, -.1); for (let i = 0; i < 3; i++) { k.rb(gr, .05, 1.05, 1.2, .02, s * 1.2, 1.95, -2.5 + i * 1.45); for (let j = 0; j < 4; j++) k.box('#a9a4a0', .02, .04, 1.1, s * 1.235, 1.6 + j * .24, -2.5 + i * 1.45); } k.box('#e9e4dc', .1, .1, 5.4, s * .38, 3.1, -.9); for (const z of [2.3, -2]) k.add(G3.ring(.13, PI, 10), D, s * 1.18, .66, z, { s: [.72, .72, .5], r: [0, PI / 2, 0] }); } for (let i = 0; i < 9; i++) k.box('#e9e4dc', .76, .08, .08, 0, 3.1, -3.4 + i * .62); k.rb(gr, 2.44, .3, .3, .08, 0, .75, 3.5); k.rb(dk, 1.1, .4, .06, .03, 0, 1.2, 3.5); lampsAt(k, .9, 1.2, 3.5, -3.46); k.rb(dk, 1.5, .12, .34, .04, 0, 3.2, 2.5); if (driver) dummy(k, .5, 1.85, 2.2, '#f1c39f', '#2f2a33', '#ffd23f'); wheelSet(k, .62, .42, 1.06, 2.3, -2);
  } else if (kind === 'traktor') {
    k.rb(col, 1.1, .9, 2, .16, 0, 1.4, .85); k.rb(dk, .7, .5, 2.6, .1, 0, .95, 0); for (let i = 0; i < 4; i++) k.box(dk, .7, .06, .04, 0, 1.15 + i * .15, 1.86); k.cyl(dk, .09, 1, .3, 2.2, 1.2, { n: 8 }); k.rb(D, .75, .2, .7, .08, 0, 1.55, -.7); k.rb(D, .75, .7, .18, .07, 0, 1.9, -1.05); for (const s of [1, -1]) { k.cap(gr, .05, .05, 1.7, s * .75, 3.15, -1.15, { n: 5 }); k.cap(gr, .05, .05, 1.7, s * .75, 3.15, .05, { n: 5 }); k.add(G3.ring(.2, PI, 10), col, s * .98, 1, -.85, { s: [1.05, 1.05, 1.2], r: [0, PI / 2, 0] }); k.ball('#fff3b8', .15, s * .32, 1.55, 1.87, { n: 8 }); } k.rb(col, 1.8, .14, 1.6, .06, 0, 3.2, -.55); k.add(G3.ring(.13), dk, 0, 2.05, -.1, { s: .25, r: [-.8, 0, 0] }); if (driver) dummy(k, 0, 1.85, -.7); wheelSet(k, .55, .35, .85, 1.35, -.85, .98, .98);
  } else {
    k.rb(col, 1.7, .9, 3.2, .16, 0, 1.45, -.2); k.rb(D, 1.75, .3, 3.3, .1, 0, 1, -.2); gl(1.5, 1.3, 1.5, 0, 2.55, -.45, .95, .95); k.rb(col, 1.7, .18, 1.75, .07, 0, 3.25, -.45); for (const s of [1, -1]) { k.box(dk, .1, 1.35, .1, s * .72, 2.55, .25); k.box(dk, .1, 1.35, .1, s * .72, 2.55, -1.15); k.box(D, .2, .24, 2.1, s * .6, 1.5, 1.9, { r: [.28, 0, 0] }); k.ball('#fff3b8', .15, s * .5, 1.7, 1.42, { n: 8 }); } k.rb('#a9a4a0', 2.4, .9, .16, .05, 0, .85, 2.85, { r: [-.25, 0, 0] }); k.rb('#bdb8b2', 2.4, .16, .8, .05, 0, .5, 3.2); for (let i = 0; i < 6; i++) k.cyl('#8f8a90', .08, .25, -1 + i * .4, .5, 3.7, { t: 0, r: [PI / 2, 0, 0], n: 5 }); k.cyl(dk, .08, .7, -.5, 2.2, .9, { n: 7 }); k.ball('#ffa630', .13, 0, 3.45, -.45, { n: 8 }); if (driver) dummy(k, 0, 1.75, -.5, '#e9b48c', '#f08a24', '#ffc93c'); wheelSet(k, .72, .45, 1, 1.1, -1.35);
  }
  return k;
}
function car(kind, col, label, driver) {
  const k = memo(`c${kind}${col}${driver ? 1 : 0}`, () => carKit(kind, col, driver)), g = rigged(k, k.bones, Mat.inkCar), u = g.userData, b = u.bones[0]; Object.assign(u, { kind: 'car', car: kind, len: CARS[kind].L, wr: k.at.map(a => a[3]), spec: CARS[kind], spin: 0 }); for (let i = 1; i < 5; i++) u.bones[i].rotation.order = 'YXZ';
  for (const [w, h, d, x, y, z, tx, tz] of k.glass) { const r = geo3(G3.rbox(w, h, d, .09, tx, tz)), m = new TH.Mesh(r, Mat.glass); m.position.set(x, y - .5, z); m.renderOrder = 2; b.add(m); }
  if (label) { const t = pic2(label), [x, y, z, w] = kind === 'bus' ? [1.36, 3.08, -.6, 5] : kind === 'straz' ? [1.24, 2.62, -1, 2.6] : [1.18, 1.75, -.9, 2.9]; for (const s of [1, -1]) { const m = new TH.Mesh(new TH.PlaneGeometry(w, w / 5), new TH.MeshBasicMaterial({ map: t, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(s * x, y - .5, z); m.rotation.y = s * PI / 2; b.add(m); } }
  if (CARS[kind].siren) { const y = { straz: 3.38, policja: 2.3, karetka: 2.8 }[kind], z = { straz: 2.5, policja: -.1, karetka: 1.1 }[kind]; u.beacon = [0x2f7dff, 0x2f7dff].map((c, i) => { const m = new TH.Mesh(new TH.SphereGeometry(.17, 8, 6), new TH.MeshBasicMaterial({ color: c })); m.position.set(i ? .4 : -.4, y - .5, z); b.add(m); return m; }); }
  return g;
}
const geo3 = d => d.g || (d.g = (() => { const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(Float32Array.from(d.p), 3)); g.setAttribute('normal', new TH.BufferAttribute(Float32Array.from(d.n), 3)); g.setIndex(Array.from(d.i)); return g; })());
const pic2 = t => memo('L' + t, () => new TH.CanvasTexture(pen(500, 100, g => { g.font = '800 74px Grandstander,"Comic Sans MS",sans-serif'; g.textAlign = 'center'; g.lineWidth = 12; g.strokeText(t, 250, 76, 480); g.fillStyle = '#fffaf0'; g.fillText(t, 250, 76, 480); })));
function moveCar(u, dt, v, steer, acc, siren, t) {
  const B = u.bones; if (!B) return; u.spin += v * dt; for (let i = 1; i < 5; i++) { B[i].rotation.x = u.spin / u.wr[i - 1]; if (i < 3) B[i].rotation.y = steer * .5; } const b = B[0], k = Math.min(1, dt * 7), av = Math.min(1, Math.abs(v) / 12);
  b.rotation.z += (steer * av * .075 - b.rotation.z) * k; b.rotation.x += (clamp(-acc, -1, 1) * .035 - b.rotation.x) * k; b.position.y = .5 + Math.sin(t * 21) * .012 * (.4 + av) + Math.sin(u.spin * 1.7) * .018 * av; if (u.beacon) u.beacon.forEach((m, i) => { const on = siren && (t * 3 + i * .5) % 1 < .5; m.material.color.set(on ? 0x7fd0ff : 0x23509e); m.scale.setScalar(on ? 1.5 : 1); });
}

// ---------- rośliny ----------
const PLANTS = {
  drzewo: k => { k.cap('#a9744c', .38, .5, 2.6, 0, 3, 0); for (const [x, y, z, r, c] of [[0, 5.6, 0, 2.1, '#86c25c'], [1.3, 4.5, .5, 1.5, '#7ab552'], [-1.4, 4.6, .3, 1.5, '#8fca66'], [.1, 4.3, -1.3, 1.5, '#74ad4e'], [.2, 4.2, 1.3, 1.35, '#93cf6a']]) k.add(G3.blob(), c, x, y, z, { s: r }); },
  sosna: k => { k.cap('#8f6040', .3, .42, 1.8, 0, 2, 0); for (let i = 0; i < 4; i++) k.cyl(['#3f8a62', '#479468', '#509e70', '#5cab7c'][i], 2.4 - i * .5, 2.4, 0, 2.7 + i * 1.55, 0, { t: .12, n: 9, r: [0, i, 0] }); },
  brzoza: k => { k.cap('#fbf8ee', .22, .3, 3.6, 0, 3.8, 0); for (let i = 0; i < 5; i++) k.box('#3a3230', .3, .07, .16, .1 * (i % 2 ? 1 : -1), .7 + i * .65, .2); for (const [x, y, z, r, c] of [[0, 6, 0, 1.6, '#f2b84b'], [.6, 4.7, .4, 1.25, '#eaa93c'], [-.7, 4.9, -.2, 1.2, '#f7c763']]) k.add(G3.blob(), c, x, y, z, { s: [r, r * 1.2, r] }); },
  wisnia: k => { k.cap('#7d5140', .34, .46, 2.3, 0, 2.7, 0); for (const [x, y, z, r, c] of [[0, 4.8, 0, 1.9, '#ffb7c9'], [1.4, 4, .3, 1.35, '#ff9fb8'], [-1.4, 4.1, -.1, 1.4, '#ffc9d8'], [.2, 3.9, 1.2, 1.2, '#ffd9e3']]) k.add(G3.blob(), c, x, y, z, { s: r }); },
  jablon: k => { PLANTS.drzewo(k); for (let i = 0; i < 9; i++) k.ball('#e5483a', .22, Math.cos(i * 2.2) * 2.2, 3.8 + (i % 4) * .7, Math.sin(i * 2.2) * 2, { n: 7, m: 5 }); },
  palma: k => { for (let i = 0; i < 6; i++) k.cyl('#c79a62', .36 - i * .025, .95, i * i * .035, .5 + i * .88, 0, { t: .82, n: 8 }); for (let i = 0; i < 8; i++) { const a = i * .785; k.ball(i % 2 ? '#5fae5a' : '#74c268', [1.6, .12, .42], 1.05 + Math.cos(a) * 1.4, 5.4, Math.sin(a) * 1.4, { r: [0, -a, -.32], n: 8, m: 5 }); } for (const a of [0, 2, 4]) k.ball('#7d5140', .24, 1.05 + Math.cos(a) * .3, 5.1, Math.sin(a) * .3, { n: 7 }); },
  zimowa: k => { PLANTS.sosna(k); for (let i = 0; i < 4; i++) k.cyl('#ffffff', 1.9 - i * .42, 1.5, 0, 3.24 + i * 1.55, 0, { t: .1, n: 9, r: [0, i, 0] }); },
  kaktus: k => { k.cap('#5fae6a', .5, .5, 2.6, 0, 3, 0, { n: 9 }); for (const s of [1, -1]) { k.cap('#5fae6a', .28, .28, .7, s * .4, 1.9 + s * .2, 0, { r: [0, 0, s * 1.5], n: 7 }); k.cap('#6dbd78', .28, .28, .8, s * 1.15, 2.8 + s * .2, 0, { n: 7 }); } k.ball('#ff8fa3', .28, 0, 3.55, 0, { n: 7 }); },
  krzak: k => { for (const [x, y, z, r, c] of [[0, .7, 0, .9, '#79b35a'], [.8, .5, .2, .65, '#86c062'], [-.8, .55, -.1, .7, '#6fa952']]) k.add(G3.blob(), c, x, y, z, { s: r }); for (let i = 0; i < 7; i++) k.ball('#ff8fa3', .1, Math.cos(i * 2.1) * .85, .75 + (i % 3) * .24, Math.sin(i * 2.1) * .7, { n: 6, m: 4 }); },
  kwiatek: k => { k.cap('#5a9a48', .05, .06, .8, 0, .85, 0, { n: 5 }); for (let i = 0; i < 6; i++) k.ball('#ff00ff', [.17, .06, .13], Math.cos(i * 1.05) * .2, .95, Math.sin(i * 1.05) * .2, { r: [0, -i * 1.05, .3], n: 6, m: 4 }); k.ball('#ffc93c', [.13, .1, .13], 0, .98, 0, { n: 7 }); k.ball('#6fae58', [.2, .04, .08], .16, .4, 0, { r: [0, 0, .5], n: 6, m: 4 }); },
  grzybek: k => { k.cap('#fff3da', .16, .2, .4, 0, .55, 0); k.ball('#e5483a', [.5, .34, .5], 0, .72, 0, { n: 10 }); for (let i = 0; i < 6; i++) k.ball('#fff', .08, Math.cos(i * 1.05) * .34, .92 - (i % 2) * .1, Math.sin(i * 1.05) * .34, { n: 6, m: 4 }); },
  trzcina: k => { for (let i = 0; i < 6; i++) { const x = Math.cos(i * 2) * .4, z = Math.sin(i * 2) * .3; k.cap('#7fae58', .04, .05, 1.3 + i % 3 * .3, x, 1.5 + i % 3 * .3, z, { n: 5 }); if (i % 2) k.cap('#8a5a3a', .1, .1, .3, x, 1.8 + i % 3 * .3, z, { n: 6 }); } },
  akacja: k => { k.cap('#8f6a48', .3, .42, 3.6, 0, 4, 0); k.cap('#8f6a48', .18, .24, 1.8, 1.2, 4.6, 0, { r: [0, 0, -.7], n: 6 }); for (const [x, y, r] of [[0, 4.9, 2.9], [1.5, 5.4, 2], [-1.3, 5.3, 1.8]]) k.ball('#a5b84f', [r, .6, r * .9], x, y, 0, { n: 10 }); },
};
const plant = n => memo('p' + n, () => { const k = new Kit(), [a, t] = n.split('|'); if (t) return k.put(plant(a), 0, 0, 0, 1, 0, t); PLANTS[a](k); return k; });
PLANTS.trawa = k => { for (let i = 0; i < 7; i++) k.add(G3.cyl(0, 3), i % 2 ? '#8cc063' : '#79b053', Math.cos(i * 2.4) * .3, .3, Math.sin(i * 2.4) * .3, { s: [.07, .55 + i % 3 * .16, .07], r: [Math.sin(i * 2.4) * .35, i, -Math.cos(i * 2.4) * .35] }); };
PLANTS.glaz = k => { k.add(G3.blob(), '#b9b4ae', 0, .5, 0, { s: [1.2, .85, 1] }); k.add(G3.blob(), '#a9a49e', .9, .3, .4, { s: .5 }); };
// wiele takich samych modeli jednym rysowaniem; list: [x, z, skala, y, obrót]
function many(k, list, o = {}) {
  if (typeof k === 'string') k = plant(k); const g = new TH.Group(), q = new TH.Object3D(), bx = new TH.Box3(), bs = new TH.Sphere();
  const mk = m => { const im = new TH.InstancedMesh(k.geo(), m, list.length); im.frustumCulled = false; list.forEach(([x, z, s = 1, y = 0, r], i) => { q.position.set(x, y, z); q.rotation.y = r ?? (Math.abs(x * 7.3 + z * 3.1) % 6.28); q.scale.setScalar(s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); }); return im; };
  const a = mk(o.sway ? Mat.tree : Mat.toon); a.castShadow = o.shadow !== false; a.receiveShadow = !o.sway; g.add(a); let b = null; if (o.ink !== false) { b = mk(o.sway ? Mat.inkTree : Mat.ink); g.add(b); }
  for (const [x, z, , y = 0] of list) bx.expandByPoint(new TH.Vector3(x, y + 4, z)); bx.getBoundingSphere(bs); bs.radius += o.pad || 10; g.userData = { sphere: bs, ink: b, small: o.small }; return g;
}
const grove = (n, l) => many(n, l, { sway: 1 });

// ---------- budynki ----------
function houseKit(o) {
  const k = new Kit(), { w, d, h, rh = 3.6, wall, roof, door = '#f08a24', flat, tower } = o, dk = shade(wall, .8), rd = shade(roof, .86), W = '#fffaf0';
  k.box(wall, w, h, d, 0, h / 2, 0); k.box(dk, w + .24, .6, d + .24, 0, .3, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(W, .36, h, .36, x * w / 2, h / 2, z * d / 2);
  const win = (x, y, z, ry, fl) => { const c = Math.cos(ry), s = Math.sin(ry), P = (col, a, b, e, dx, dy, dz) => k.box(col, a, b, e, x + dx * c + dz * s, y + dy, z - dx * s + dz * c, { r: [0, ry, 0] }); P(W, 1.55, 1.75, .16, 0, 0, .04); P('#a9dbe8', 1.25, 1.45, .1, 0, 0, .1); if (tower) return; P('#e3f6fa', .2, 1.2, .04, -.3, 0, .16); P(W, .1, 1.45, .06, 0, 0, .16); P(W, 1.25, .1, .06, 0, .1, .16); P(shade(door, .9), .3, 1.7, .1, -.98, 0, .06); P(shade(door, .9), .3, 1.7, .1, .98, 0, .06); if (fl) { P('#b9835a', 1.8, .32, .4, 0, -1, .2); for (let i = 0; i < 5; i++) k.ball(['#ff8fa3', '#ffc93c', '#fff', '#e5483a', '#c58af0'][i], .17, x + (-.7 + i * .35) * c + .24 * s, y - .74, z - (-.7 + i * .35) * s + .24 * c, { n: 6, m: 4 }); } };
  const fl = Math.max(1, Math.floor((h - .6) / 3)), n = Math.max(2, Math.floor(w / 3)), m = Math.max(1, Math.floor(d / 3.4)); for (let f = 0; f < fl; f++) { const y = 2.25 + f * 3; for (let i = 0; i < n; i++) { const x = w * ((i + .5) / n - .5); if (!(f === 0 && Math.abs(x) < 1.9)) win(x, y, d / 2, 0, f === 0 || i % 2 === 0); win(x, y, -d / 2, PI, 0); } for (let i = 0; i < m; i++) { const z = d * ((i + .5) / m - .5); win(w / 2, y, z, PI / 2, 0); win(-w / 2, y, z, -PI / 2, 0); } }
  for (let i = 0; i < w * h / 5; i++) { const x = ((i * 3.7) % 1.02 - .5) * (w - 1.2), y = 1 + (i * 1.93) % (h - 1.6), s = i % 2 ? 1 : -1; k.box(dk, .55, .2, .05, x * .98, y, s * (d / 2 + .005)); }
  k.box(W, 1.9, 2.75, .2, 0, 1.4, d / 2 + .03); k.rb(door, 1.5, 2.45, .16, .04, 0, 1.28, d / 2 + .12); k.box('#cdeef6', .9, .8, .06, 0, 1.85, d / 2 + .2); k.ball('#ffd23f', .09, .5, 1.15, d / 2 + .25, { n: 6 }); k.box('#cfc6b8', 2.4, .2, 1, 0, .1, d / 2 + .6); k.box(roof, 2.5, .16, 1.2, 0, 3, d / 2 + .6, { r: [.22, 0, 0] });
  if (flat) { k.box(roof, w + .7, .6, d + .7, 0, h + .3, 0); k.box(rd, w - .3, .1, d - .3, 0, h + .62, 0); k.box('#d8d2c8', 1.6, 1, 1.4, w * .25, h + 1.1, -d * .15); k.cyl('#d8d2c8', .4, 1.4, -w * .28, h + 1.2, -d * .2); }
  else { const L = Math.hypot(d / 2, rh) + .7, a = Math.atan2(rh, d / 2), R = 5; k.add(G3.prism(), wall, 0, h, 0, { s: [d, rh, w], r: [0, PI / 2, 0] }); for (const s of [1, -1]) for (let i = 0; i < R; i++) { const t = (i + .5) / R * L - .7 + .0, dz = Math.cos(a) * (L - .7 - t), dy = Math.sin(a) * t; k.box(i % 2 ? roof : rd, w + 1.1, .22, L / R + .16, 0, h + dy + .16, s * dz, { r: [s * (a + .06), 0, 0] }); } k.cyl(rd, .2, w + 1.2, 0, h + rh + .22, 0, { r: [0, 0, PI / 2], n: 7 }); for (const s of [1, -1]) { k.add(G3.ring(.16), W, s * (w / 2 + .02), h + rh * .4, 0, { s: .62, r: [0, PI / 2, 0] }); k.cyl('#a9dbe8', .55, .06, s * (w / 2 + .02), h + rh * .4, 0, { r: [0, 0, PI / 2] }); } k.box('#c77d5e', 1, 2.2, 1, w * .28, h + rh * .8, -d * .18); k.box('#8f5a44', 1.2, .25, 1.2, w * .28, h + rh * .8 + 1.15, -d * .18); }
  return k;
}
const HOUSES = [['#f7d08a', '#c8553d', '#3f8fd2'], ['#f3b7a6', '#7a5c58', '#7fb74e'], ['#bfe0d4', '#d98a3d', '#e5483a'], ['#e9d8f0', '#4f7f8a', '#f08a24'], ['#fbe9b0', '#a4506a', '#3f8fd2'], ['#cfe3f3', '#c8553d', '#f08a24'], ['#fff3e2', '#5b8f6a', '#e5483a'], ['#f9c6cf', '#6a5c98', '#1f8a8c']].map(([wall, roof, door], i) => ({ w: 9 + i % 3, d: 7.5, h: i % 3 === 1 ? 7 : 4.2, rh: 3.4 + i % 2 * .6, wall, roof, door }));
const homeKit = i => memo('dom' + i % 8, () => houseKit(HOUSES[i % 8]));
const PROPS = {
  lawka: k => { for (const s of [1, -1]) { k.box('#4b5560', .12, .8, .7, s * .95, .4, 0); k.box('#4b5560', .12, .9, .12, s * .95, 1.1, -.32); } for (let i = 0; i < 3; i++) k.rb('#c98d5b', 2.4, .1, .2, .03, 0, .82, -.22 + i * .24); for (let i = 0; i < 2; i++) k.rb('#c98d5b', 2.4, .22, .09, .03, 0, 1.12 + i * .3, -.34); },
  latarnia: k => { k.cyl('#4b5560', .3, .5, 0, .25, 0, { n: 8 }); k.cap('#4b5560', .1, .13, 4.4, 0, 4.7, 0); k.rb('#ffe38a', .6, .75, .6, .1, 0, 5.2, 0); k.cyl('#4b5560', .5, .4, 0, 5.75, 0, { t: .1, n: 8 }); },
  pacholek: k => { k.box('#f08a24', .9, .12, .9, 0, .06, 0); k.cyl('#f08a24', .36, 1.2, 0, .7, 0, { t: .25, n: 10 }); k.cyl('#fff', .27, .26, 0, .78, 0, { t: .8, n: 10 }); },
  zapora: k => { for (const s of [1, -1]) k.box('#d8d2c8', .16, 1.9, .16, s * 1.3, .95, 0); for (const y of [1.6, .95]) for (let i = 0; i < 7; i++) k.box(i % 2 ? '#fff' : '#e5483a', .5, .4, .12, -1.5 + i * .5, y, 0); },
  belka: k => { k.cyl('#e8c566', .8, 1.5, 0, .8, 0, { r: [0, 0, PI / 2], n: 14 }); for (const x of [-.4, .4]) k.add(G3.ring(.04), '#c79a3c', x, .8, 0, { s: .81, r: [0, PI / 2, 0] }); },
  plot: k => { for (let i = 0; i < 3; i++) { k.rb('#fffaf0', .2, 1.2, .14, .04, -1.33 + i * 1.33, .6, 0); } for (const y of [.45, .9]) k.box('#fffaf0', 4, .14, .08, 0, y, 0); },
  skrzynka: k => { k.rb('#d9a066', 1.2, .95, 1.1, .05, 0, .5, 0); k.box('#e5483a', .28, .98, 1.13, 0, .5, 0); for (const s of [1, -1]) k.add(G3.ring(.2), '#e5483a', s * .22, 1.14, 0, { s: .22 }); },
  hydrant: k => { k.cap('#e5483a', .24, .28, .7, 0, 1, 0); k.cyl('#e5483a', .14, .8, 0, .75, 0, { r: [0, 0, PI / 2], n: 7 }); k.cyl('#c2331f', .36, .14, 0, .07, 0); },
  domekdrz: k => { k.put(plant('drzewo'), 0, 0); k.box('#c98d5b', 3, .2, 3, 0, 3.6, 0); k.box('#e2b07c', 2.2, 1.8, 2.2, 0, 4.6, 0); k.add(G3.prism(), '#e5483a', 0, 5.5, 0, { s: [2.8, 1.3, 2.8] }); for (let i = 0; i < 6; i++) k.box('#8f6040', .8, .1, .1, 0, .5 + i * .55, 1.75); },
  hustawka: k => { for (const s of [1, -1]) for (const z of [-1, 1]) k.cap('#e5483a', .1, .1, 3.5, s * 1.9, 3.4, 0, { r: [z * .3, 0, 0], n: 6 }); k.cyl('#ffc93c', .1, 4, 0, 3.4, 0, { r: [0, 0, PI / 2], n: 6 }); for (const x of [-.8, .8]) { k.rb('#3f8fd2', .8, .1, .4, .04, x, 1, .3); for (const s of [1, -1]) k.box('#4b5560', .04, 2.4, .04, x + s * .33, 2.2, .15, { r: [-.12, 0, 0] }); } },
  slizg: k => { for (const x of [-.7, .7]) for (const z of [-2.6, -1.4]) k.box('#e5483a', .18, 3.2, .18, x, 1.6, z); k.box('#ffc93c', 1.7, .15, 1.6, 0, 2.6, -2); k.box('#1f8a8c', 1.3, .12, 4.4, 0, 1.4, .5, { r: [.6, 0, 0] }); for (const s of [1, -1]) k.box('#1f8a8c', .1, .35, 4.4, s * .65, 1.55, .5, { r: [.6, 0, 0] }); for (let i = 0; i < 5; i++) k.box('#ffc93c', 1.2, .1, .1, 0, .4 + i * .5, -2.75); k.add(G3.prism(), '#f08a24', 0, 3.9, -2, { s: [2, .9, 1.9] }); for (const x of [-.7, .7]) k.box('#e5483a', .14, 1.3, .14, x, 3.3, -2); },
};
const prop = n => memo('r' + n, () => { const k = new Kit(); PROPS[n](k); return k; });

// ---------- rysunek zamieniony w wypukły model ----------
function inflate(canvas, h, thick, mode, walk) {
  const w = h * canvas.width / canvas.height, cell = Math.max(w, h) / 58, nx = Math.max(6, Math.round(w / cell)), ny = Math.max(6, Math.round(h / cell)), c = cv(nx + 1, ny + 1), g = c.getContext('2d'); g.drawImage(canvas, 0, 0, nx + 1, ny + 1); const d = g.getImageData(0, 0, nx + 1, ny + 1).data, W = nx + 1, N = W * (ny + 1), D = new Float32Array(N);
  for (let i = 0; i < N; i++) { const x = i % W, y = i / W | 0; D[i] = d[i * 4 + 3] > 90 && x && y && x < nx && y < ny ? 99 : 0; } const rel = (i, j, v) => { if (D[j] + v < D[i]) D[i] = D[j] + v; };
  for (let i = W + 1; i < N; i++) { rel(i, i - 1, 1); rel(i, i - W, 1); rel(i, i - W - 1, 1.414); rel(i, i - W + 1, 1.414); } for (let i = N - W - 2; i >= 0; i--) { rel(i, i + 1, 1); rel(i, i + W, 1); rel(i, i + W + 1, 1.414); rel(i, i + W - 1, 1.414); }
  let mx = 0; for (const v of D) if (v < 99) mx = Math.max(mx, v); const R = mode === 'flat' ? Math.min(mx, 2.8) : Math.max(1, mx * .95), Z = v => thick * Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, Math.max(0, v - 1.05) / R)) ** 2)), P = [], U = [], I = [];
  for (const s of [1, -1]) for (let i = 0; i < N; i++) { const x = i % W, y = i / W | 0; P.push((x / nx - .5) * w, (1 - y / ny) * h, s * Z(D[i])); U.push(x / nx, 1 - y / ny); }
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * W + x, b = a + 1, e = a + W, f = e + 1; let any = D[a] || D[b] || D[e] || D[f]; for (const q of [a - 1, b + 1, a - W, e + W]) any = any || D[q] > 0; if (!any) continue; I.push(a, e, b, b, e, f); const n = N; I.push(a + n, b + n, e + n, b + n, f + n, e + n); }
  const G = new TH.BufferGeometry(); G.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new TH.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); const t = new TH.CanvasTexture(canvas); t.anisotropy = 4; const m = Mat.pic(t), u = { ph: { value: 0 }, amp: { value: 0 } };
  // boki biorą główny kolor rysunku, przód i tył pokazują sam rysunek
  const bins = {}; for (let i = 0; i < N; i++) if (d[i * 4 + 3] > 200) { const a = d[i * 4], b = d[i * 4 + 1], e = d[i * 4 + 2], hi = Math.max(a, b, e), sat = hi - Math.min(a, b, e); if (hi < 70) continue; const q = bins[(a >> 5) + '|' + (b >> 5) + '|' + (e >> 5)] ||= [0, 0, 0, 0]; const wt = sat < 26 ? .15 : 1; q[0] += a * wt; q[1] += b * wt; q[2] += e * wt; q[3] += wt; } const top = Object.values(bins).sort((a, b) => b[3] - a[3])[0] || [230, 220, 200, 1], side = new TH.Color(top[0] / top[3] / 255, top[1] / top[3] / 255, top[2] / top[3] / 255);
  const legs = !walk ? '' : `float lk = max(0., 1. - position.y / ${(h * .36).toFixed(3)}), sd = sign(position.x);\n${walk === 'person' ? `transformed.z += sd * sin(uPh) * uAmp * lk * ${(h * .28).toFixed(3)}; transformed.y += max(0., sd * cos(uPh)) * uAmp * lk * ${(h * .1).toFixed(3)}; float ak = smoothstep(.22, .5, abs(position.x) / ${w.toFixed(3)}) * step(${(h * .36).toFixed(3)}, position.y) * step(position.y, ${(h * .72).toFixed(3)}); transformed.z -= sd * sin(uPh) * uAmp * ak * ${(h * .16).toFixed(3)};` : `transformed.x += sin(uPh + (sd > 0. ? 3.14 : 0.)) * uAmp * lk * ${(h * .16).toFixed(3)};`}`;
  m.onBeforeCompile = s => { s.uniforms.uPh = u.ph; s.uniforms.uAmp = u.amp; s.uniforms.uSide = { value: side }; s.vertexShader = 'uniform float uPh; uniform float uAmp; varying float vNz; varying float vZ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvZ = abs(position.z); vNz = abs(normal.z)' + (mode === 'flat' ? ` * step(${(thick * .2).toFixed(3)}, abs(position.z))` : '') + ';\n' + legs); s.fragmentShader = 'uniform vec3 uSide; varying float vNz; varying float vZ;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(uSide, diffuseColor.rgb, smoothstep(.3, .55, vNz)); if (vZ > .02) diffuseColor.a = 1.;'); }; m.customProgramCacheKey = () => 'soft' + walk + (mode === 'flat' ? thick : '') + (walk ? h + '|' + w : '');
  const mesh = new TH.Mesh(G, m); mesh.castShadow = true; mesh.customDepthMaterial = new TH.MeshDepthMaterial({ depthPacking: TH.RGBADepthPacking, map: t, alphaTest: .5 }); const o = new TH.Group(); o.add(mesh); o.userData = { w, h, kind: 'soft', u }; return o;
}
