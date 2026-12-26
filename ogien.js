// Ogień, dym i woda. Wszystkie drobiny (płomienie, kłęby dymu, krople, iskry, błyski) rysują się jednym
// poleceniem, od najdalszej do najbliższej, więc telefon sobie z nimi radzi. Płomień faluje dzięki szumowi z grafika.js.
const Ogien = (() => {
  const TH = window.THREE, N = 760, rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.min(b, Math.max(a, v)); let g = null, S = null, mesh = null, T = 0, malo = 1, wsk = 0;
  // rodzaje drobin: 0 płomień, 1 dym i kurz, 2 woda, 3 iskra, 4 błysk
  const L = Array.from({ length: N }, () => ({ zyje: false, t: 0 })), KOL = [], F = new Set(), A = new Float32Array(N * 4), B = new Float32Array(N * 4), C = new Float32Array(N * 4), D = new Float32Array(N * 4), barwa = {}, W3 = { x: 0, y: 0, z: 0 };
  const VS = `attribute vec4 A, B, C; attribute vec4 D; varying vec2 vP; varying vec4 vB, vC; varying float vM, vZ; uniform float uF0, uF1;
void main() { vec4 m = modelViewMatrix * vec4(A.xyz, 1.); vec2 p = position.xy; vP = p; vB = B; vC = C; float s = A.w;
  if (C.x > 1.5 && C.x < 3.5) { vec2 v = (modelViewMatrix * vec4(D.xyz, 0.)).xy; float l = length(v); vec2 d = l > .01 ? v / l : vec2(0., 1.); m.xy += d * p.y * (s + l * (C.x < 2.5 ? .035 : .022)) + vec2(-d.y, d.x) * p.x * s; }
  else if (C.x < .5) { float a = C.w * .35; mat2 r = mat2(cos(a), sin(a), -sin(a), cos(a)); m.xy += r * vec2(p.x * s, p.y * s * 1.45); }
  else { float a = C.w; mat2 r = mat2(cos(a), sin(a), -sin(a), cos(a)); m.xy += r * p * s; }
  // przy samej ziemi drobiny łagodnie znikają, więc nie widać ostrej linii przecięcia
  vZ = (dot(viewMatrix[1].xyz, m.xyz) + cameraPosition.y - D.w) / max(.05, s * .55); if (C.x > 1.5) vZ = 1.; vM = clamp((-m.z - uF0) / (uF1 - uF0), 0., 1.); m.z += min(.5, s * .3); gl_Position = projectionMatrix * m; }`;
  const FS = `uniform sampler2D uN; uniform float uT; uniform vec3 uH, uSC, uCh, uG; varying vec2 vP; varying vec4 vB, vC; varying float vM, vZ;
void main() { float r = length(vP), z = vC.z; vec2 o = vec2(vC.y, vC.y * 1.7); vec4 k;
  if (vC.x < .5) { // płomień: strzępi się od góry i stygnie od białego przez żółty do ciemnej czerwieni
    vec2 p = vec2(vP.x * (1. + .75 * smoothstep(-.4, 1., vP.y)), vP.y); float n = texture2D(uN, p * vec2(.24, .15) + o + vec2(0., -uT * .42)).r * .65 + texture2D(uN, p * vec2(.6, .36) + o * 2. + vec2(uT * .05, -uT * .85)).r * .35;
    float d = 1. - length(p * vec2(1.25, 1.)); float f = smoothstep(0., .42, d + (n - .52) * 1.5 - z * .55); float h = f * (1.12 - z * .85) * (.75 + .5 * n); if (f < .01) discard;
    vec3 c = mix(vec3(.32, .03, .005), vec3(.95, .24, .02), smoothstep(.08, .42, h)); c = mix(c, vec3(1., .56, .1), smoothstep(.42, .82, h)); c = mix(c, vec3(1., .88, .5), smoothstep(.84, 1.2, h)); f *= smoothstep(1., .82, r); float a = f * vB.a; k = vec4(c * a * .95 * vB.rgb, a * .7); k.rgb *= 1. - vM * .8; }
  else if (vC.x < 1.5) { // dym: kłęby oświetlone z góry
    float n = texture2D(uN, vP * .17 + o + vec2(uT * .012, -uT * .02)).r * .6 + texture2D(uN, vP * .42 + o * 1.7 - uT * .015).r * .4; float f = smoothstep(.02, .75, 1. - r + (n - .5) * 1.25 - z * .25) * smoothstep(1., .72, r); if (f < .01) discard;
    float w = cos(vC.w) * vP.y + sin(vC.w) * vP.x; vec3 s = vB.rgb * (mix(uG, uH, .6) * .55 + uSC * uCh.z * (.42 + .4 * w + .5 * (n - .5))) * clamp(uCh.z + .12, .16, 1.); s = mix(s, uH, vM * .75); float a = f * vB.a; k = vec4(s * a, a); }
  else if (vC.x < 2.5) { float n = texture2D(uN, vP * .2 + o - uT * .7).r; float f = smoothstep(0., .6, 1. - r + (n - .5) * .9) * smoothstep(1., .8, r); if (f < .02) discard; vec3 c = mix(uH * .62, vec3(1.), .25 + .9 * n) * clamp(uCh.z + .1, .25, 1.) * vB.rgb; float a = f * vB.a; k = vec4(c * a, a * .85); }
  else if (vC.x < 3.5) { float f = smoothstep(1., .1, r); k = vec4(mix(vB.rgb, vec3(1., .96, .8), smoothstep(.5, 0., r) * (1. - z)) * f * vB.a * 1.5, f * vB.a * .3); }
  else { float f = pow(max(0., 1. - r), 2.2); k = vec4(vB.rgb * f * vB.a, 0.); }
  gl_FragColor = k * clamp(vZ, 0., 1.); }`;
  function start(scena, G) {
    g = G; S = scena; const q = new TH.InstancedBufferGeometry(); q.setAttribute('position', new TH.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]);
    for (const [n, a, i] of [['A', A, 4], ['B', B, 4], ['C', C, 4], ['D', D, 4]]) { const b = new TH.InstancedBufferAttribute(a, i); b.setUsage(TH.DynamicDrawUsage); q.setAttribute(n, b); } q.instanceCount = 0;
    const m = new TH.ShaderMaterial({ uniforms: { ...Graf.u, uF0: { value: 80 }, uF1: { value: 235 } }, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: TH.DoubleSide, blending: TH.CustomBlending, blendEquation: TH.AddEquation, blendSrc: TH.OneFactor, blendDst: TH.OneMinusSrcAlphaFactor });
    mesh = new TH.Mesh(q, m); mesh.frustumCulled = false; mesh.renderOrder = 6; S.add(mesh); Plamy.start();
  }
  const kol = c => barwa[c] || (barwa[c] = new TH.Color(c));
  // jedna drobina: rodzaj, miejsce i ustawienia (prędkość, wielkość, wzrost, czas życia, barwa, krycie, ciążenie, opór powietrza, wiatr)
  function dodaj(k, x, y, z, o) { let a = null; for (let i = 0; i < N; i++) { wsk = (wsk + 1) % N; if (!L[wsk].zyje) { a = L[wsk]; break; } } if (!a) a = L[wsk = (wsk + 1) % N]; a.vx = a.vy = a.vz = a.grow = a.gr = a.op = a.wi = a.obr = 0; a.s = .5; a.life = 1; a.a = 1; a.c = '#ffffff'; a.pad = null; a.wch = .08; Object.assign(a, o); a.k = k; a.x = x; a.y = y; a.z = z; a.t = 0; a.zyje = true; a.sd = Math.random() * 9; a.y0 = k < 2 ? World.y(x, z) - .06 : 0; a.r = o.r ?? rnd(0, 6.28); return a; }
  const daleko = (x, z) => { const c = g.cam.position; return Math.hypot(x - c.x, z - c.z); };
  const dym = (x, y, z, o = {}) => dodaj(1, x, y, z, { vx: rnd(-.25, .25), vz: rnd(-.25, .25), vy: rnd(1.2, 2.1), s: .5, grow: .85, life: rnd(1.8, 3), c: '#3a3634', a: .6, op: .25, wi: .55, obr: rnd(-.4, .4), ...o });
  const plomien = (x, y, z, s, o = {}) => dodaj(0, x, y, z, { vx: rnd(-.2, .2) * s, vz: rnd(-.2, .2) * s, vy: rnd(1, 1.9) * (.5 + s * .5), s: s * rnd(.62, 1.05), grow: -s * .42, life: rnd(.45, .85) * (.7 + s * .3), a: .92, wi: .22, r: rnd(-1, 1), ...o });
  function iskry(x, y, z, n = 8, o = {}) { n = Math.ceil(n * malo); for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(1.5, 6); dodaj(3, x, y, z, { vx: Math.cos(a) * v + (o.vx || 0), vz: Math.sin(a) * v + (o.vz || 0), vy: rnd(1, 5.5) + (o.vy || 0), s: rnd(.022, .05), life: rnd(.25, .7), c: o.c || '#ff9a3a', gr: 11, odb: .35 }); } }
  const blysk = (x, y, z, s, o = {}) => dodaj(4, x, y, z, { s, life: .1, c: '#ffc46a', a: 1, ...o });
  function kurz(x, y, z, n = 4, s = .6, c = '#b9a78a', o = {}) { n = Math.ceil(n * malo); for (let i = 0; i < n; i++) dodaj(1, x + rnd(-.3, .3), y + .1, z + rnd(-.3, .3), { vx: rnd(-1.4, 1.4), vz: rnd(-1.4, 1.4), vy: rnd(.3, 1.4), s: s * rnd(.5, 1), grow: s * 1.3, life: rnd(.6, 1.4), c, a: .5, op: 1.6, wi: .4, obr: rnd(-.6, .6), ...o }); }
  // wybuch: błysk, kula ognia, czarny dym, iskry, kurz przy ziemi i osmalona ziemia
  function wybuch(x, y, z, s = 1) {
    const d = daleko(x, z), y0 = World.y(x, z); blysk(x, y + s, z, 9 * s, { life: .22, a: 1 }); blysk(x, y + s, z, 4 * s, { life: .4, c: '#ff7a24', a: .9 }); if (d > 160) return;
    const n = Math.ceil(24 * malo); for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), e = rnd(-.15, 1.2), v = rnd(3, 9) * s; dodaj(0, x, y + .4 * s, z, { vx: Math.cos(a) * Math.cos(e) * v, vz: Math.sin(a) * Math.cos(e) * v, vy: Math.sin(e) * v + 1.5, s: rnd(.7, 1.5) * s, grow: 1.1 * s, life: rnd(.4, .95), op: 3.4, r: rnd(-2, 2) }); }
    for (let i = 0; i < 16 * malo; i++) { const a = rnd(0, 6.28), v = rnd(1, 5) * s; dodaj(1, x, y + rnd(.2, 1.4) * s, z, { t0: 0, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: rnd(1.5, 5) * s, s: rnd(.7, 1.3) * s, grow: 1.5 * s, life: rnd(1.8, 4.2), c: i % 3 ? '#2b2725' : '#54493f', a: .8, op: 1.7, wi: .6, obr: rnd(-.7, .7) }); }
    for (let i = 0; i < 9 * malo; i++) { const a = i / 9 * 6.28; dodaj(1, x + Math.cos(a) * s, y0 + .3, z + Math.sin(a) * s, { vx: Math.cos(a) * 9 * s, vz: Math.sin(a) * 9 * s, vy: .5, s: .8 * s, grow: 1.7 * s, life: rnd(.7, 1.3), c: '#a8957a', a: .5, op: 3.2 }); }
    iskry(x, y + .6, z, 26, { vy: 4 }); Plamy.dodaj('sadza', x, z, 2.6 * s); g.trzes(cl(1.5 * s * (1 - d / 70), 0, 1.6)); Snd.wybuch && Snd.wybuch(cl(1.25 - d / 130, .06, 1), g.panOf(x, z), d);
  }

  // ---------- pożary ----------
  // f: miejsce, s wielkość, moc od 0 do 1, cel do jakiej mocy rośnie, pole [szer., wys., głęb.] i kąt h, gdy pali się większa rzecz
  function nowy(o) { const f = { x: 0, y: 0, z: 0, s: 1, moc: .15, cel: 1, wzrost: .12, pole: null, h: 0, e: 0, ed: 0, czas: 0, ...o }; F.add(f); return f; }
  const zgas = f => { if (!F.has(f)) return; F.delete(f); if (f.gdyZgasnie) f.gdyZgasnie(f); };
  const usun = f => F.delete(f);
  // woda trafiła obok ognia
  function lej(x, y, z, ile) { let tr = 0; for (const f of F) { const p = f.pole || [f.s, f.s, f.s], dx = x - f.x, dz = z - f.z, c = Math.cos(f.h), s = Math.sin(f.h), a = Math.abs(dx * c - dz * s), b = Math.abs(dx * s + dz * c); if (a < p[0] / 2 + 1.1 && b < p[2] / 2 + 1.1 && y > f.y - 1.4 && y < f.y + p[1] + 1.4) { f.moc -= ile / Math.max(.6, f.s * (f.pole ? 1.6 : 1)); f.mokry = 1.4; tr = 1; if (Math.random() < .3 && daleko(x, z) < 70) dym(x, y, z, { c: '#e6e6e4', s: .4, a: .45, life: rnd(1, 1.9) }); if (f.moc <= 0) zgas(f); } } return tr; }
  // strumień wody z węża: skąd, dokąd prędkość, na ile sekund
  function struga(x, y, z, vx, vy, vz, dt, moc = 1) { let n = dt * 120 * malo; n = Math.floor(n + Math.random()); for (let i = 0; i < n; i++) { const q = Math.random() * dt, v = Math.hypot(vx, vy, vz) * .035; dodaj(2, x + vx * q, y + vy * q, z + vz * q, { vx: vx + rnd(-v, v), vy: vy + rnd(-v, v), vz: vz + rnd(-v, v), s: rnd(.06, .13), grow: .2, life: 2.6, a: .46, gr: 9.8, woda: moc * .62 }); } if (Math.random() < dt * 14) dodaj(1, x + vx * .1, y + vy * .1, z + vz * .1, { vx: vx * .7, vy: vy * .7, vz: vz * .7, s: .16, grow: .9, life: .8, c: '#eef6fa', a: .22, gr: 6, op: .6 }); }
  const wplusk = (x, y, z, n = 3) => { for (let i = 0; i < n; i++) dodaj(2, x, y + .06, z, { vx: rnd(-1.8, 1.8), vz: rnd(-1.8, 1.8), vy: rnd(.8, 2.8), s: rnd(.03, .07), life: rnd(.2, .45), a: .5, gr: 9.8 }); };
  function plonie(f, dt) {
    f.czas += dt; if (f.mokry > 0) f.mokry -= dt; else f.moc += cl(f.cel - f.moc, -dt * f.wzrost, dt * f.wzrost); if (f.moc <= 0) return zgas(f); const d = daleko(f.x, f.z); if (d > 170) return; const p = f.pole || [f.s * .7, f.s * .25, f.s * .7], P = Math.max(1, f.pole ? Math.sqrt(p[0] * Math.max(p[1], p[2])) * .75 : 1), lod = d < 45 ? 1 : d < 90 ? .55 : .28, c = Math.cos(f.h), s = Math.sin(f.h), w = f.s * (.35 + .65 * f.moc) * (lod < 1 ? 1.25 : 1);
    const los = q => { const a = rnd(-.5, .5) * p[0], b = rnd(-.5, .5) * p[2]; return [f.x + a * c + b * s, f.y + rnd(0, 1) * p[1] * q, f.z - a * s + b * c]; };
    f.e += dt * 17 * P * lod * malo * (.4 + .6 * f.moc); while (f.e > 1) { f.e--; plomien(...los(1), w); } f.ed += dt * 4.4 * P * lod * malo * (f.dymi ?? 1) * (.5 + .5 * f.moc); while (f.ed > 1) { f.ed--; const q = los(1); dym(q[0], q[1] + w * 1.3, q[2], { s: w * .75, grow: .95, vy: rnd(1.8, 3), life: rnd(2.2, 4.4), a: .52 }); }
    if (lod === 1 && Math.random() < dt * 5 * f.moc) { const q = los(1); dodaj(3, q[0], q[1] + w * .5, q[2], { vx: rnd(-.6, .6), vz: rnd(-.6, .6), vy: rnd(2, 4.5), s: .025, life: rnd(.7, 1.6), c: '#ff8a2a', gr: -.6, wi: .8 }); }
    if ((f.bT = (f.bT || 0) - dt) < 0) { f.bT = .07; blysk(f.x, f.y + p[1] * .5 + w * .4, f.z, (2.2 + P) * w * rnd(.9, 1.15), { life: .16, c: '#ff7a1e', a: .34 * f.moc }); }
  }

  // ---------- plamy na ziemi: sadza, woda i inne ----------
  const Plamy = (() => {
    const M = 200, P = new Float32Array(M * 12), U = new Float32Array(M * 8), K = new Float32Array(M * 16), I = [], T0 = Array.from({ length: M }, () => null); let m = null, i = 0, zm = false; const ROD = { sadza: 0, woda: 1, krew: 2, zar: 3 }, CZAS = { sadza: 90, woda: 22, krew: 70, zar: 3 };
    function start() {
      const q = new TH.BufferGeometry(); for (let j = 0; j < M; j++) { I.push(j * 4, j * 4 + 1, j * 4 + 2, j * 4, j * 4 + 2, j * 4 + 3); U.set([-1, -1, -1, 1, 1, 1, 1, -1], j * 8); } q.setAttribute('position', new TH.BufferAttribute(P, 3)); q.setAttribute('uv', new TH.BufferAttribute(U, 2)); q.setAttribute('K', new TH.BufferAttribute(K, 4)); q.setIndex(I);
      m = new TH.Mesh(q, new TH.ShaderMaterial({ uniforms: Graf.u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, blending: TH.CustomBlending, blendEquation: TH.AddEquation, blendSrc: TH.OneFactor, blendDst: TH.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 K; varying vec2 vU; varying vec4 vK; varying float vD; varying vec3 vW; void main() { vU = uv; vK = K; vW = position; vec4 q = modelViewMatrix * vec4(position, 1.); vD = -q.z; gl_Position = projectionMatrix * q; }',
        fragmentShader: `uniform sampler2D uN; uniform vec3 uH, uCh, uS, uKam; varying vec2 vU; varying vec4 vK; varying float vD; varying vec3 vW;
void main() { float r = length(vU), n = texture2D(uN, vU * .16 + vK.z).r * .6 + texture2D(uN, vU * .5 + vK.z * 2.).r * .4, a = vK.y * (1. - smoothstep(110., 170., vD)); vec3 c; float j = clamp(uCh.z, .15, 1.);
  if (vK.x < .5) { float f = smoothstep(0., .55, 1. - r + (n - .5) * .9); a *= f * .82; c = vec3(.035, .03, .028) * j; }
  else if (vK.x < 1.5) { float f = smoothstep(.0, .12, 1. - r + (n - .5) * 1.1); vec3 v = normalize(uKam - vW); float fr = pow(1. - clamp(v.y, 0., 1.), 3.), b = pow(max(dot(reflect(-v, normalize(vec3((n - .5) * .16, 1., (n - .5) * .16))), uS), 0.), 90.); a *= f; gl_FragColor = vec4((uH * fr * .55 + b * .7) * a, a * (.42 + fr * .3)); return; }
  else if (vK.x < 2.5) { float b = texture2D(uN, vU * .9 + vK.z * 3.).r, f = smoothstep(.0, .1, .72 - r + (n - .5) * 1.5) + smoothstep(.70, .74, b) * step(r, .98) * .9; f = min(f, 1.); vec3 v = normalize(uKam - vW); float q = pow(max(dot(reflect(-v, normalize(vec3((n - .5) * .3, 1., (b - .5) * .3))), uS), 0.), 40.); a *= f * .93; c = mix(vec3(.5, .02, .018), vec3(.27, .012, .012), smoothstep(.25, .8, f * n * 1.6)) * j + q * .3 * j * vK.w; }
  else { float f = pow(max(0., 1. - r), 2.); gl_FragColor = vec4(vec3(1., .45, .1) * f * a, 0.); return; }
  gl_FragColor = vec4(c * a, a); }` })); m.frustumCulled = false; m.renderOrder = 2; S.add(m);
    }
    // układa plamę zgodnie z pochyłością ziemi; o.rosnie: od jakiej części wielkości się zaczyna
    function rogi(p, r) { const s = Math.sin(p.h) * r, c = Math.cos(p.h) * r; [[-c - s, s - c], [-c + s, s + c], [c + s, -s + c], [c - s, -s - c]].forEach((q, j) => { const o = p.i * 12 + j * 3, x = p.x + q[0], z = p.z + q[1]; P[o] = x; P[o + 1] = (p.y0 ?? g.floor(x, z)) + .035; P[o + 2] = z; }); zm = true; }
    function dodaj(k, x, z, r, o = {}) { if (!m) return null; if (k === 'woda') for (const q of T0) if (q && q.k === k && Math.hypot(q.x - x, q.z - z) < q.R * .6) { q.t = 0; if (q.R < 3.2) { q.R += .03; } return q; } const p = T0[i] = { i, k, x, z, R: r, r: r * (o.rosnie || 1), h: rnd(0, 6.28), t: 0, sd: rnd(0, 9), a: o.a ?? 1, zycie: o.zycie || CZAS[k], y0: o.y }; i = (i + 1) % M; rogi(p, p.r); maluj(p); return p; }
    function maluj(p) { const z = p.t / p.zycie, a = p.a * (z > .7 ? 1 - (z - .7) / .3 : 1), e = p.k === 'woda' ? Math.min(1, p.t * 3 + .3) : 1; for (let j = 0; j < 4; j++) K.set([ROD[p.k], a * e, p.sd, Math.max(0, 1 - p.t / 25)], p.i * 16 + j * 4); zm = true; }
    let mT = 0; function tick(dt) { if (!m) return; mT -= dt; const maz = mT < 0; if (maz) mT = .25; for (const p of T0) { if (!p) continue; p.t += dt; if (p.t > p.zycie) { K.fill(0, p.i * 16, p.i * 16 + 16); T0[p.i] = null; zm = true; continue; } if (p.r < p.R - .01) { p.r += (p.R - p.r) * Math.min(1, dt * 1.1); rogi(p, p.r); } if (maz && (p.t < 1 || p.t / p.zycie > .7 || p.k !== 'sadza')) maluj(p); } if (zm) { zm = false; m.geometry.attributes.position.needsUpdate = m.geometry.attributes.K.needsUpdate = true; } }
    return { start, dodaj, tick, czysc() { T0.fill(null); K.fill(0); zm = true; }, get ile() { return T0.filter(Boolean).length; } };
  })();

  function tick(dt) {
    if (!mesh) return; T += dt; malo = matchMedia('(prefers-reduced-motion: reduce)').matches ? .4 : 1; let naj = 0, pan = 0; for (const f of [...F]) { if (f.idz) f.idz(f); plonie(f, dt); if (Snd.ogien) { const v = f.moc * Math.min(1.6, f.s) * cl(1 - daleko(f.x, f.z) / 48, 0, 1); if (v > naj) { naj = v; pan = g.panOf(f.x, f.z); } } } if (Snd.ogien) Snd.ogien(naj, pan);
    const wi = Silnik.tasma.wiatr, c = g.cam.position; KOL.length = 0; let wT = 0;
    for (const a of L) { if (!a.zyje) continue; a.t += dt; if (a.t > a.life) { a.zyje = false; continue; } a.vy -= a.gr * dt; if (a.op) { const k = Math.exp(-a.op * dt); a.vx *= k; a.vz *= k; a.vy = a.k === 1 ? 1.1 + (a.vy - 1.1) * k : a.vy * k; } if (a.wi) { if (!wT) { wi(c.x, c.z, W3); wT = 1; } a.x += W3.x * a.wi * dt * .5; a.z += W3.z * a.wi * dt * .5; } a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; a.s = Math.max(.005, a.s + a.grow * dt); a.r += a.obr * dt;
      if (a.gr > 0) { const y = World.y(a.x, a.z); if (a.woda && a.t > .12 && Math.random() < .5 && F.size && lej(a.x, a.y, a.z, .011 * a.woda)) { a.zyje = false; wplusk(a.x, a.y, a.z, 1); continue; } if (a.y < y + .02) { if (a.odb && a.vy < -1) { a.y = y + .02; a.vy *= -a.odb; a.vx *= .6; a.vz *= .6; } else { a.zyje = false; if (a.woda) { if (Math.random() < .3) wplusk(a.x, y, a.z, 2); if (Math.random() < .1) Plamy.dodaj('woda', a.x, a.z, rnd(.6, 1.1)); lej(a.x, y + .3, a.z, .016 * a.woda); } if (a.pad) a.pad(a.x, y, a.z); continue; } } }
      a.d = (a.x - c.x) ** 2 + (a.y - c.y) ** 2 + (a.z - c.z) ** 2; KOL.push(a); }
    KOL.sort((a, b) => b.d - a.d); let i = 0; for (const a of KOL) { const z = a.t / a.life, q = kol(a.c), wej = Math.min(1, a.t / a.wch), al = a.a * wej * (a.k === 1 ? Math.min(1, (1 - z) * 1.6) : a.k === 4 ? 1 - z : Math.min(1, (1 - z) * 3)); A[i * 4] = a.x; A[i * 4 + 1] = a.y; A[i * 4 + 2] = a.z; A[i * 4 + 3] = a.s; B[i * 4] = q.r; B[i * 4 + 1] = q.g; B[i * 4 + 2] = q.b; B[i * 4 + 3] = al; C[i * 4] = a.k; C[i * 4 + 1] = a.sd; C[i * 4 + 2] = z; C[i * 4 + 3] = a.r; D[i * 4] = a.vx; D[i * 4 + 1] = a.vy; D[i * 4 + 2] = a.vz; D[i * 4 + 3] = a.k < 2 ? a.y0 : 0; i++; }
    const G = mesh.geometry; G.instanceCount = i; mesh.visible = i > 0; for (const n of ['A', 'B', 'C', 'D']) { const b = G.attributes[n]; b.updateRange.offset = 0; b.updateRange.count = i * b.itemSize; b.needsUpdate = i > 0; } if (S.fog) { mesh.material.uniforms.uF0.value = S.fog.near; mesh.material.uniforms.uF1.value = S.fog.far; } Plamy.tick(dt);
  }
  // większe ogniska oświetlają okolicę (swiatlo.js)
  const zrodla = f => { for (const o of F) if (o.moc > .12) f(o, o.x, o.y + 1.1, o.z, Math.min(2.2, o.s * .5 + o.moc) * (.88 + Math.sin(T * 13 + o.x) * .08 + Math.sin(T * 21) * .06)); };
  return { zrodla, start, tick, dodaj, dym, plomien, iskry, blysk, kurz, wybuch, nowy, zgas, usun, lej, struga, wplusk, plamy: Plamy, F, czysc() { F.clear(); for (const a of L) a.zyje = false; Plamy.czysc(); }, get ile() { return KOL.length; } };
})();
