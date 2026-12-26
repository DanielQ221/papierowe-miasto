// Grafika: światło liczone tak jak w prawdziwym świecie, filmowe odwzorowanie barw, niebo z chmurami,
// góry we mgle, odblaski na wodzie. Styl „rysunkowy” przywraca kontury, twarde cienie i uśmiechnięte słońce.
const Graf = (() => {
  const TH = window.THREE; let styl = 'real', rampa = null, niebo = null, gory = null, ren = null, S = null, tryb = 'dzien', zegar = 0; const TUSZ = [];
  // barwy z gry są zapisane „dla oka”; przed liczeniem światła zamieniamy je na ilość światła, a na końcu z powrotem
  const FILM = 'vec3 film(vec3 x) { x *= .82; float l = dot(x, vec3(.2126, .7152, .0722)); x = max(vec3(0.), mix(vec3(l), x, 1.02)); x = x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14); return pow(clamp(x, 0., 1.), vec3(1. / 2.2)); }\n', LIN = '\ndiffuseColor.rgb = pow(max(diffuseColor.rgb, vec3(0.)), vec3(2.2));\n';
  if (TH) for (const [n, przed] of [['toon', '#include <lights_toon_fragment>'], ['lambert', '#include <emissivemap_fragment>']]) { const L = TH.ShaderLib[n]; L.fragmentShader = L.fragmentShader.replace('void main() {', FILM + 'void main() {').replace(przed, n === 'toon' ? LIN + przed : przed + LIN).replace('#include <tonemapping_fragment>', '#include <tonemapping_fragment>\ngl_FragColor.rgb = film(gl_FragColor.rgb);'); }

  // szum, z którego powstają chmury, fale i las na zboczach: jeden obrazek 256 na 256, który łączy się na brzegach
  function szum() {
    const N = 256, A = new Float32Array(N * N); let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647; let mx = 0;
    for (let o = 0, f = 4, a = 1; o < 6; o++, f *= 2, a *= .55) { const G = Array.from({ length: f * f }, r); mx += a; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / N * f, Y = y / N * f, i = X | 0, j = Y | 0, u = X - i, v = Y - j, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), i1 = (i + 1) % f, j1 = (j + 1) % f; A[y * N + x] += a * ((G[j * f + i] * (1 - p) + G[j * f + i1] * p) * (1 - q) + (G[j1 * f + i] * (1 - p) + G[j1 * f + i1] * p) * q); } }
    const D = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { const v = Math.max(0, Math.min(1, (A[i] / mx - .5) * 1.75 + .5)); D[i * 4] = D[i * 4 + 1] = D[i * 4 + 2] = v * 255; D[i * 4 + 3] = 255; }
    const t = new TH.DataTexture(D, N, N, TH.RGBAFormat); t.wrapS = t.wrapT = TH.RepeatWrapping; t.minFilter = TH.LinearMipmapLinearFilter; t.magFilter = TH.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }
  const C = c => TH ? new TH.Color(c) : null, u = { uG: { value: C('#2f78c8') }, uH: { value: C('#c3dcf0') }, uS: { value: TH ? new TH.Vector3(.4, .6, .6) : null }, uSC: { value: C('#fff0cc') }, uN: { value: null }, uT: { value: 0 }, uCh: { value: TH ? new TH.Vector3(.5, .95, 1) : null }, uKam: { value: TH ? new TH.Vector3() : null }, uGo: { value: C('#6f88a0') }, uLas: { value: C('#4c6a45') }, uSn: { value: 0 } };
  // pora dnia: zenit, horyzont, góry, las, barwa słońca, chmury [od jakiej gęstości, ile, jasność]
  const PORA = { dzien: ['#2a72c4', '#c6def1', '#6f8aa6', '#48693f', '#fff2d2', [.5, .92, 1]], zachod: ['#3f4f93', '#ffb983', '#7a6484', '#4d4a4a', '#ff9a55', [.47, .85, .82]], noc: ['#050a1c', '#1b2a4d', '#141d36', '#0d1626', '#c9d6ff', [.56, .5, .13]], chmury: ['#74828f', '#c3cbd2', '#7d8a94', '#4f6052', '#e8edf2', [.2, .96, .74]] };
  // światło: niebo i ziemia z góry i z dołu, słońce, lampa, świecenie okien
  const SW = { dzien: { h: .62, hc: '#c4dcff', gc: '#8d7c5e', s: 2.9, sc: '#fff0d8' }, zachod: { h: .5, hc: '#ffc7b0', gc: '#6d5a5c', s: 2.3, sc: '#ff9d58' }, noc: { h: .2, hc: '#7d93e6', gc: '#2c3350', s: .3, sc: '#9db4ff' }, chmury: { h: 1.02, hc: '#dfe7ef', gc: '#8b8578', s: .75, sc: '#eef2f6' } };
  let cel = null, ter = null;
  function pora(m) { tryb = m; const p = PORA[m] || PORA.dzien; cel = p; if (!ter) ter = 1; else ter = 0; if (ter === 1) idz(1); }
  function idz(k) { if (!cel) return; const q = C('#000'); ['uG', 'uH', 'uGo', 'uLas', 'uSC'].forEach((n, i) => u[n].value.lerp(q.set(cel[i]), k)); const c = u.uCh.value, e = cel[5]; c.x += (e[0] - c.x) * k; c.y += (e[1] - c.y) * k; c.z += (e[2] - c.z) * k; }

  const NIEBO = `uniform vec3 uG, uH, uS, uSC, uCh; uniform sampler2D uN; uniform float uT; varying vec3 vD;
void main() { vec3 d = normalize(vD); float y = d.y; vec3 c = mix(uH, uG, pow(smoothstep(-.01, .75, y), .6)); float s = max(dot(d, uS), 0.), noc = 1. - smoothstep(.1, .5, uCh.z);
  c += uSC * (pow(s, 6.) * .1 + pow(s, 40.) * .2) * (1. - noc * .8);
  float tarcza = smoothstep(.99895, .99925, s); vec3 kula = mix(uSC * 1.3, vec3(.93, .93, .86) * (.72 + .4 * texture2D(uN, d.xy * 5.).r), noc);
  float g = 0., cien = 1.; if (y > .01) { vec2 p = d.xz / (y + .16); vec2 w = vec2(uT * .0011, uT * .0004); float n = texture2D(uN, p * .085 + w).r * .58 + texture2D(uN, p * .23 + w * 2.1).r * .28 + texture2D(uN, p * .71 - w).r * .14; vec2 q = p + normalize(uS.xz + .001) * .34; float n2 = texture2D(uN, q * .085 + w).r * .58 + texture2D(uN, q * .23 + w * 2.1).r * .28 + .07; g = smoothstep(uCh.x, uCh.x + .24, n) * uCh.y * smoothstep(.015, .2, y); cien = clamp(.76 + (n - n2) * 2.6 - (n - uCh.x) * .5, .42, 1.06); }
  c = mix(c, kula, tarcza * (1. - g * .85)); vec3 ch = mix(mix(uG, uH, .5) * .82, mix(vec3(1.), uSC, .35), cien) * uCh.z; c = mix(c, ch, g * .96); gl_FragColor = vec4(c, 1.); }`;
  const GORY = `uniform vec3 uGo, uLas, uH, uS, uCh; uniform float uSn; uniform sampler2D uN; varying vec3 vQ; varying float vK;
void main() { float a = atan(vQ.x, vQ.z), h = vQ.y; vec2 q = vec2(a * 4., h * .012); float n = texture2D(uN, q * vec2(1., 1.)).r, m = texture2D(uN, q * vec2(3.7, 3.1) + .3).r, sw = texture2D(uN, q + vec2(.012, -.012)).r; float relief = clamp(.86 + (n - sw) * 5. + (m - .5) * .24, .55, 1.25);
  vec3 c = mix(uLas, uGo, vK); c *= relief; float sn = vK * smoothstep(48., 60., h + (n - .5) * 34. + uSn * 40.); c = mix(c, vec3(.93, .95, .99) * uCh.z * relief, clamp(sn + uSn * .75, 0., 1.)); float mg = mix(.38, .6, vK) + (1. - smoothstep(0., 26., h)) * .5; gl_FragColor = vec4(mix(c, uH, clamp(mg, 0., 1.)), 1.); }`;
  function zbuduj(scena, r, m) {
    ren = r; S = scena; u.uN.value = szum(); rampa = m; TUSZ.push(...[Mat.ink, Mat.inkFine, Mat.inkSkin, Mat.inkCar, Mat.inkTree].filter(Boolean));
    niebo = new TH.Mesh(new TH.SphereGeometry(400, 32, 20), new TH.ShaderMaterial({ uniforms: u, side: TH.BackSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: NIEBO })); niebo.renderOrder = -5; niebo.frustumCulled = false; scena.add(niebo);
    { const P = [], K = [], I = [], w = (a, f, s) => { let v = 0, am = 1, t = 0; for (let o = 0; o < 5; o++) { const x = a / 6.28318 * f, i = Math.floor(x), q = x - i, h = k => { const e = Math.sin(((k % f) + f) % f * 127.1 + s * 31.7 + o * 9.1) * 43758.5453; return e - Math.floor(e); }, y = h(i) + (h(i + 1) - h(i)) * q * q * (3 - 2 * q); v += am * (1 - Math.abs(y * 2 - 1)); t += am; am *= .5; f *= 2; } return v / t; };
      for (const [R, H, B, k, f, s] of [[335, 92, 14, 1, 9, 1], [310, 56, 10, .55, 11, 2], [288, 26, 5, 0, 13, 3]]) { const n = 360, o = P.length / 3; for (let i = 0; i <= n; i++) { const a = i / n * 6.28318, h = B + H * Math.pow(w(a, f, s), 1.7); for (let j = 0; j <= 4; j++) { P.push(Math.sin(a) * R, -26 + (h + 26) * j / 4, Math.cos(a) * R); K.push(k); if (i < n && j < 4) { const q = o + i * 5 + j; I.push(q, q + 1, q + 5, q + 1, q + 6, q + 5); } } } }
      const G = new TH.BufferGeometry(); G.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); G.setAttribute('k', new TH.Float32BufferAttribute(K, 1)); G.setIndex(I); gory = new TH.Mesh(G, new TH.ShaderMaterial({ uniforms: u, side: TH.DoubleSide, depthWrite: false, depthTest: false, vertexShader: 'attribute float k; varying vec3 vQ; varying float vK; void main() { vQ = position; vK = k; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: GORY })); gory.renderOrder = -3; gory.frustumCulled = false; scena.add(gory); }
    // kontury rzucają cień (to prostszy model), choć w stylu realistycznym ich nie widać
    const sm = ren.shadowMap, f0 = sm.render; sm.render = function (...a) { const v = TUSZ.map(q => q.visible); for (const q of TUSZ) q.visible = true; f0.apply(sm, a); TUSZ.forEach((q, i) => q.visible = v[i]); };
    ustaw(styl);
  }
  // cieniowanie: łagodne przejście jak na prawdziwej bryle albo cztery płaskie tony jak w kreskówce
  function rampy() { const n = 64, D = new Uint8Array(n * 3); for (let i = 0; i < n; i++) { const l = i / (n - 1) * 2 - 1; for (let c = 0; c < 3; c++) D[i * 3 + c] = 255 * (styl === 'real' ? Math.pow(Math.max(0, (l + .06) / 1.06), [.92, .98, 1.04][c]) : l < -.35 ? 0 : l < .1 ? .22 : l < .55 ? .72 : 1); } return D; }
  function nowaRampa() { const t = new TH.DataTexture(rampy(), 64, 1, TH.RGBFormat); t.minFilter = t.magFilter = TH.LinearFilter; t.generateMipmaps = false; t.unpackAlignment = 1; t.needsUpdate = true; return t; }
  function ustaw(s) { styl = s === 'rys' ? 'rys' : 'real'; if (rampa) { rampa.image.data.set(rampy()); rampa.needsUpdate = true; } for (const q of TUSZ) q.visible = styl === 'rys'; if (niebo) niebo.visible = gory.visible = styl === 'real'; if (typeof World !== 'undefined' && World.przebierz) World.przebierz(); }
  function tick(dt, cam) { zegar += dt; if (ter !== null && ter < 1) { ter = Math.min(1, ter + dt / 3); idz(Math.min(1, dt * 1.6)); if (ter === 1) idz(1); } u.uT.value = zegar; u.uKam.value.copy(cam.position); if (niebo) { niebo.position.copy(cam.position); gory.position.set(cam.position.x, cam.position.y * .75, cam.position.z); } if (typeof Pory !== 'undefined' && Pory.snieg !== undefined) u.uSn.value = Pory.snieg; }
  return { u, SW, zbuduj, nowaRampa, ustaw, tick, pora, get real() { return styl === 'real'; }, get tryb() { return tryb; }, horyzont: u.uH.value, set styl(v) { styl = v; }, get niebo() { return niebo; } };
})();
