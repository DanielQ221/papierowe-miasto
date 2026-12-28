// Efekty obrazu dla mocnego sprzętu: poświata lamp, cienie w zakamarkach i odbicia świata w mokrym asfalcie, kałużach i wodzie.
// Poziom daje Jakosc.q.post: 0 gra rysuje prosto na ekran jak dotąd, 1 poświata, 2 także cienie, 3 także odbicia.
// Scena trafia najpierw do obrazka z głębią. Mokra jezdnia i woda zapisują w kanale alfa, jak mocno mają odbijać (Tex.odb).
const Obraz = (() => {
  const TH = window.THREE; let A = null, zle = 0, stat = null, n = 0;
  const PEL = 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0., 1.); }', G = 'precision highp float; varying vec2 vU;\n';
  const POZ = 'uniform highp sampler2D tG; uniform mat4 uIP; uniform vec2 uR; float gl0(vec2 u) { return texture2D(tG, u).r; }\nvec3 poz(vec2 u, float d) { vec4 c = uIP * vec4(u * 2. - 1., d * 2. - 1., 1.); return c.xyz / c.w; }\nvec3 pz(vec2 u) { u = (floor(u / uR) + .5) * uR; return poz(u, gl0(u)); }\nfloat ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }\n';
  // jasne miejsca do poświaty: w dzień tylko oślepiające, w nocy także lampy, okna i światła aut
  const JASNE = G + 'uniform sampler2D tK; uniform float uNo; uniform vec2 uR; void main() { vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec3 q = texture2D(tK, vU + (vec2(i & 1, i >> 1) * 2. - 1.) * uR).rgb; float m = max(q.r, max(q.g, q.b)); c += q * smoothstep(mix(.94, .78, uNo), 1.02, m) / (1. + m); } gl_FragColor = vec4(c * .5, 1.); }';
  const DOL = G + 'uniform sampler2D tK; uniform vec2 uR; void main() { vec3 c = texture2D(tK, vU).rgb * 4.; for (int i = 0; i < 4; i++) c += texture2D(tK, vU + (vec2(i & 1, i >> 1) * 2. - 1.) * uR).rgb; gl_FragColor = vec4(c / 8., 1.); }';
  const GORA = G + 'uniform sampler2D tK; uniform vec2 uR; void main() { vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec2 o = vec2(i & 1, i >> 1) * 2. - 1.; c += texture2D(tK, vU + o * uR).rgb * 2. + texture2D(tK, vU + vec2(o.x + o.y, o.y - o.x) * uR).rgb; } gl_FragColor = vec4(c / 12., 1.); }';
  // cienie w zakamarkach: 12 próbek wokół punktu, w promieniu ok. pół metra świata
  const CIEN = G + POZ + `uniform mat4 uP; uniform float uS; void main() { vec2 U0 = (floor(vU / uR + .25) + .5) * uR; float d = gl0(U0); if (d > .99999) { gl_FragColor = vec4(1.); return; } vec3 p = poz(U0, d); float od = -p.z; if (od > 70.) { gl_FragColor = vec4(1.); return; }
    vec3 a = pz(U0 + vec2(uR.x, 0.)) - p, b = p - pz(U0 - vec2(uR.x, 0.)), e = pz(U0 + vec2(0., uR.y)) - p, f = p - pz(U0 - vec2(0., uR.y)); vec3 N = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(e.z) < abs(f.z) ? e : f));
    float R = .55, pr = clamp(R * uP[1][1] * .5 / od, uR.y * 2., .11), kr = ign(gl_FragCoord.xy) * 6.2832, s = 0.; vec2 asp = vec2(uP[0][0] / uP[1][1], 1.);
    for (int i = 0; i < 12; i++) { float r = (float(i) + .5) / 12., k = kr + float(i) * 2.39996; vec3 v = pz(U0 + vec2(cos(k), sin(k)) * asp * pr * sqrt(r)) - p; float vv = dot(v, v), vn = dot(v, N); s += max(0., vn - .02 - od * .002) / (vv + .02) * max(0., 1. - vv / (R * R * 2.2)); }
    gl_FragColor = vec4(vec3(mix(clamp(1. - s * .16 * uS, 0., 1.), 1., smoothstep(38., 70., od))), 1.); }`;
  // odbicia: promień odbity od mokrej ziemi idzie po ekranie krokami coraz dłuższymi, a trafienie jest doprecyzowane połowieniem
  const ODBIC = G + POZ + `uniform sampler2D tK, tM; uniform mat4 uP, uW; uniform float uT;
float hn(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float fn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hn(i), hn(i + vec2(1., 0.)), f.x), mix(hn(i + vec2(0., 1.)), hn(i + vec2(1., 1.)), f.x), f.y); }
void main() { float m = 1. - texture2D(tK, vU).a; gl_FragColor = vec4(0.); if (m < .02) return; vec2 U0 = (floor(vU / uR + .25) + .5) * uR; float d = gl0(U0); vec3 p = poz(U0, d), v = normalize(p); vec3 w = (uW * vec4(p, 1.)).xyz; float od = -p.z, fal = (.01 + .035 * smoothstep(.62, .3, m)) / (1. + od * .06); vec3 N = normalize(vec3((fn(w.xz * 4. + uT * .4) - .5) * fal, 1., (fn(w.zx * 4. - uT * .35) - .5) * fal)); N = normalize(transpose(mat3(uW)) * N); vec3 r = reflect(v, N);
      float t = .1 + od * .008, t0 = 0.; t *= .85 + .3 * ign(gl_FragCoord.xy);
      for (int i = 0; i < 40; i++) { vec3 a = p + r * t; if (a.z > -.3) break; vec4 k = uP * vec4(a, 1.); vec2 u = k.xy / k.w * .5 + .5; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) break; float sz = poz(u, gl0(u)).z, dz = sz - a.z; if (dz > .02 && dz < .5 + (t - t0) * 2.) { float lo = t0, hi = t; for (int j = 0; j < 6; j++) { float mi = (lo + hi) * .5; vec4 kk = uP * vec4(p + r * mi, 1.); u = kk.xy / kk.w * .5 + .5; if (poz(u, gl0(u)).z > (p + r * mi).z) hi = mi; else lo = mi; } vec2 br = smoothstep(vec2(0.), vec2(.12, .1), u) * smoothstep(vec2(0.), vec2(.12, .1), 1. - u); float ok = br.x * br.y * (1. - smoothstep(26., 60., t)); vec3 hit = mix(texture2D(tK, u).rgb, texture2D(tM, u).rgb, clamp((1. - m) * .9 + t * .03, 0., 1.)); gl_FragColor = vec4(hit * ok, ok); return; } t0 = t; t *= 1.17; } }`;
  const RAZEM = G + POZ + `uniform sampler2D tK, tC, tP, tO; uniform mat4 uW; uniform float uSi; uniform vec2 uRC;
void main() { vec4 q = texture2D(tK, vU); vec3 c = q.rgb;
#ifdef CIENIE
    { float d = gl0(vU); if (d < .99999) { float z = poz(vU, d).z, s = 0., w = 0.; for (int i = 0; i < 9; i++) { vec2 u = vU + (vec2(i % 3, i / 3) - 1.) * uRC * 1.4; float dz = abs(poz(u, gl0(u)).z - z), k = 1. / (.02 + dz / (1. - z * .03)); s += texture2D(tC, u).r * k; w += k; } float o = s / w, l = dot(c, vec3(.33)); float zi = smoothstep(.02, .12, c.g - max(c.r, c.b)); o = mix(1., max(o, .35), mix(.82, .3, zi)); c *= mix(vec3(1.), pow(vec3(o), vec3(.9, 1., 1.06)), 1. - smoothstep(.75, 1., l) * .6); } }
#endif
#ifdef ODBICIA
    float m = 1. - q.a; if (m > .02) { float w = 0.; vec4 o = vec4(0.); float rr = 1.2 + 2.6 * smoothstep(.6, .3, m); for (int i = 0; i < 13; i++) { float a = float(i) * 2.39996, e = sqrt(float(i) / 13.) * rr; o += texture2D(tO, vU + vec2(cos(a), sin(a) * 1.6) * e * uRC); w += 1.; } o /= w; if (o.a > .004) { vec3 p = poz(vU, gl0(vU)), v = normalize(p), N = normalize(transpose(mat3(uW)) * vec3(0., 1., 0.)); float fr = .08 + .92 * pow(1. - max(dot(-v, N), 0.), 4.); c = mix(c, o.rgb / o.a, o.a * clamp(m * (.35 + fr) * 1.15, 0., .9)); } }
#endif
#ifdef BLASK
    vec3 b = texture2D(tP, vU).rgb * uSi; c += b * (1. - c * .72);
#endif
    c += (ign(gl_FragCoord.xy + 7.) - .5) / 255.; gl_FragColor = vec4(c, 1.); }`;

  function cel(w, h, o = {}) { const t = new TH.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: TH.LinearFilter, magFilter: TH.LinearFilter, ...o }); t.texture.generateMipmaps = false; return t; }
  function mat(f, u, d) { return new TH.ShaderMaterial({ vertexShader: PEL, fragmentShader: f, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), defines: d || {}, depthTest: false, depthWrite: false, toneMapped: false }); }
  function zrob(ren, w, h, poz) {
    usun(); const V2 = (a, b) => new TH.Vector2(a, b), gl = ren.getContext(), pr = Jakosc.start.aa ? Math.min(4, gl.getParameter(gl.MAX_SAMPLES) || 0) : 0, a = A = { w, h, poz, T: [], M: [] }, T = (...q) => { const t = cel(...q); a.T.push(t); return t; }, M = (...q) => { const m = mat(...q); a.M.push(m); return m; };
    a.k = T(w, h, { depthBuffer: true, stencilBuffer: true, samples: pr }); if (poz > 1) { const g = new TH.DepthTexture(w, h, TH.UnsignedInt248Type); g.format = TH.DepthStencilFormat; g.minFilter = g.magFilter = TH.NearestFilter; a.k.depthTexture = g; }
    const g = poz > 1 ? a.k.depthTexture : null; a.p = []; let pw = w, ph = h; for (let i = 0; i < 5; i++) { pw = Math.max(2, pw >> 1); ph = Math.max(2, ph >> 1); a.p.push(T(pw, ph)); } a.g = a.p.slice(0, 4).map(t => T(t.width, t.height)); a.mg = poz > 2 ? T(a.p[1].width, a.p[1].height) : null;
    a.mJ = M(JASNE, { tK: a.k.texture, uNo: 0, uR: V2(1 / w, 1 / h) }); a.mD = M(DOL, { tK: null, uR: V2(0, 0) }); a.mG = M(GORA, { tK: null, uR: V2(0, 0) }); a.mG.blending = TH.AdditiveBlending; a.mG.transparent = true; a.mK = M(DOL, { tK: null, uR: V2(0, 0) });
    if (poz > 1) { a.c = T(w >> 1, h >> 1); a.mC = M(CIEN, { tG: g, uIP: new TH.Matrix4(), uP: new TH.Matrix4(), uR: V2(1 / w, 1 / h), uS: 1 }); }
    if (poz > 2) { a.od = T(w >> 1, h >> 1); a.mO = M(ODBIC, { tK: a.k.texture, tM: a.mg.texture, tG: g, uIP: new TH.Matrix4(), uP: new TH.Matrix4(), uW: new TH.Matrix4(), uR: V2(1 / w, 1 / h), uT: 0 }); }
    const D = { BLASK: 1 }; if (poz > 1) D.CIENIE = 1; if (poz > 2) D.ODBICIA = 1;
    a.mR = M(RAZEM, { tK: a.k.texture, tG: g, tC: a.c ? a.c.texture : null, tP: a.g[0].texture, tO: a.od ? a.od.texture : null, uIP: new TH.Matrix4(), uW: new TH.Matrix4(), uR: V2(1 / w, 1 / h), uRC: V2(2 / w, 2 / h), uSi: 0 }, D);
    a.s = new TH.Scene(); a.s.matrixWorldAutoUpdate = false; a.o = new TH.OrthographicCamera(-1, 1, 1, -1, 0, 1); const q = new TH.BufferGeometry(); q.setAttribute('position', new TH.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); q.setAttribute('uv', new TH.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2)); a.q = new TH.Mesh(q, a.mR); a.q.frustumCulled = false; a.s.add(a.q); return a;
  }
  function usun() { if (!A) return; for (const t of A.T) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); } for (const m of A.M) m.dispose(); A.q.geometry.dispose(); A = null; Tex.odb.value = 0; }
  function przejscie(ren, m, cel) { A.q.material = m; ren.setRenderTarget(cel); ren.render(A.s, A.o); }
  const rozm = TH && new TH.Vector2();
  function rysuj(ren, S, cam) {
    if (Czuwaj.padl) return; Czuwaj.kamera(cam);
    const poz = zle ? 0 : Jakosc.q.post | 0; if (!poz) { usun(); stat = null; ren.render(S, cam); return; }
    ren.getDrawingBufferSize(rozm); const w = rozm.x, h = rozm.y; if (w < 16 || h < 16) { ren.render(S, cam); return; }
    if (!A || A.w !== w || A.h !== h || A.poz !== poz) { try { zrob(ren, w, h, poz); } catch (e) { padlo(e); ren.render(S, cam); return; } }
    const U = Graf.u, noc = Life.inside ? .35 : U.uNo.value, wnetrze = !!Life.inside, auto = ren.autoClear; Tex.odb.value = poz > 2 ? 1 : 0;
    ren.setRenderTarget(A.k); ren.render(S, cam); stat = { calls: ren.info.render.calls, triangles: ren.info.render.triangles };
    if (n++ === 0) { const gl = ren.getContext(); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { ren.setRenderTarget(null); padlo('bufor'); ren.render(S, cam); return; } }
    const sm = ren.shadowMap.needsUpdate; ren.shadowMap.needsUpdate = false; ren.autoClear = false;
    A.mJ.uniforms.uNo.value = noc; przejscie(ren, A.mJ, A.p[0]); for (let i = 1; i < 5; i++) { const z = A.p[i - 1], u = A.mD.uniforms; u.tK.value = z.texture; u.uR.value.set(1 / z.width, 1 / z.height); przejscie(ren, A.mD, A.p[i]); }
    for (let i = 3; i >= 0; i--) { const z = i === 3 ? A.p[4] : A.g[i + 1], c = A.g[i], u = A.mK.uniforms; u.tK.value = A.p[i].texture; u.uR.value.set(.5 / c.width, .5 / c.height); przejscie(ren, A.mK, c); const v = A.mG.uniforms; v.tK.value = z.texture; v.uR.value.set(1 / z.width, 1 / z.height); przejscie(ren, A.mG, c); }
    cam.updateMatrixWorld(); if (poz > 1) { const u = A.mC.uniforms; u.uP.value.copy(cam.projectionMatrix); u.uIP.value.copy(cam.projectionMatrixInverse); u.uS.value = wnetrze ? .5 : 1; przejscie(ren, A.mC, A.c); }
    if (poz > 2) { const u = A.mD.uniforms; u.tK.value = A.k.texture; u.uR.value.set(2 / w, 2 / h); przejscie(ren, A.mD, A.mg); if (!wnetrze) { const o = A.mO.uniforms; o.uP.value.copy(cam.projectionMatrix); o.uIP.value.copy(cam.projectionMatrixInverse); o.uW.value.copy(cam.matrixWorld); o.uT.value = performance.now() / 1000 % 1000; przejscie(ren, A.mO, A.od); } }
    const u = A.mR.uniforms; u.uIP.value.copy(cam.projectionMatrixInverse); u.uW.value.copy(cam.matrixWorld); u.uSi.value = wnetrze ? .16 : .1 + noc * .34; przejscie(ren, A.mR, null); ren.autoClear = auto; ren.shadowMap.needsUpdate = sm;
  }
  function padlo(e) { zle = 1; usun(); console.warn('Efekty obrazu wyłączone:', e && e.message || e); }
  return { rysuj, info: ren => stat || ren.info.render, get poziom() { return A ? A.poz : 0; }, get zle() { return zle; }, padlo };
})();
