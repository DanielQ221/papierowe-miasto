// Malowane tekstury HD (folder tex, licencja CC0) i szkła, które nakładają je na modele i ziemię.
// Pliki k-* i z-* to sam detal: szary obrazek, który mnoży kolor z gry. Pliki o-* mają własne kolory.
const Tex = (() => {
  // nazwa: ile metrów ma jeden obrazek
  const K = { tynk: 5, stiuk: 5, cegla: 2.8, luska: 2.6, dachowka: 3, jade: 3.2, deski: 3, boazeria: 2.6, kamien: 3, bruk: 3, kora: 2.4, skala: 6, liscie: 4.2, siatka: 3, dzianina: .34, paski: .46, kropki: .5, kratka: .5, gwiazdki: .66, serduszka: .6, kwiatki: .62, lakier: 1 };
  const Z = { laka: 9, kwiaty: 9, jesien: 9, mech: 11, lawenda: 9, ziemia: 9, piasek: 8, wisnia: 9, plac: 7, skala: 13, asfalt: 5 }, KN = Object.keys(K), ZN = Object.keys(Z), OK = window.THREE;
  const blankA = () => { const t = new TH.DataTexture2DArray(new Uint8Array([127, 127, 127, 255]), 1, 1, 1); t.format = TH.RGBAFormat; t.type = TH.UnsignedByteType; return t; };
  const uK = { value: null }, uZ = { value: null }, uOn = { value: 0 }, imgs = {}, wait = []; let done = false;
  // materiały liczone w szkle, bez obrazka: metal, chrom, guma z bieżnikiem, plastik, skóra ze szwami, mat, karbon, ciemne szkło, kratka
  const EX = { metal: 100, chrom: 101, opona: 102, plastik: 103, skora: 104, mat: 105, karbon: 106, szkloc: 107, kratka2: 108 }, uNiebo = { value: new (window.THREE ? window.THREE.Vector3 : Object)(1, 1, 1) };
  const id = n => n ? EX[n] || KN.indexOf(n) + 1 : 0, f1 = v => v.toFixed(4);
  // wzory ubrań: przezroczyste miejsca stają się kremowe
  const CLOTH = {
    dzianina: g => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.strokeStyle = '#8f8f8f'; g.lineWidth = 9; g.beginPath(); g.moveTo(x * 32 + 3, y * 32); g.lineTo(x * 32 + 16, y * 32 + 18); g.lineTo(x * 32 + 29, y * 32); g.stroke(); g.strokeStyle = '#6c6c6c'; g.lineWidth = 3; g.beginPath(); g.moveTo(x * 32, y * 32 + 10); g.lineTo(x * 32 + 16, y * 32 + 29); g.lineTo(x * 32 + 32, y * 32 + 10); g.stroke(); } },
    paski: g => g.clearRect(0, 0, 256, 112), kropki: g => { g.globalCompositeOperation = 'destination-out'; for (const [x, y] of [[64, 64], [192, 192]]) { g.beginPath(); g.arc(x, y, 40, 0, 7); g.fill(); } },
    kratka: g => { g.fillStyle = '#5a5a5a'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#00000050'; g.fillRect(0, 0, 256, 128); g.clearRect(184, 0, 14, 256); g.clearRect(0, 184, 256, 14); },
    gwiazdki: g => { g.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of [[70, 70, 46], [196, 188, 46]]) { g.beginPath(); for (let q = 0; q < 10; q++) { const a = q * .6283 - 1.57, s = q % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * s, y - Math.sin(a) * s); } g.fill(); } },
    serduszka: g => { g.globalCompositeOperation = 'destination-out'; for (const [x, y] of [[68, 80], [194, 206]]) { g.save(); g.translate(x, y); g.scale(1.9, -1.9); g.beginPath(); g.moveTo(0, 18); g.bezierCurveTo(-34, -6, -12, -28, 0, -10); g.bezierCurveTo(12, -28, 34, -6, 0, 18); g.fill(); g.restore(); } },
    kwiatki: g => { g.globalCompositeOperation = 'destination-out'; for (const [x, y] of [[68, 68], [194, 194]]) for (let q = 0; q < 5; q++) { g.beginPath(); g.arc(x + Math.cos(q * 1.257) * 24, y + Math.sin(q * 1.257) * 24, 16, 0, 7); g.fill(); } },
    lakier() {},
  };
  async function one(n) { try { const r = await fetch('tex/' + n + '.webp'); if (!r.ok) return null; const b = await r.blob(), u = URL.createObjectURL(b), i = new Image(); i.src = u; await i.decode(); URL.revokeObjectURL(u); return i; } catch { return null; } }
  function pack(names, list, S, uni) { const D = new Uint8Array(S * S * 4 * names.length).fill(127), c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }); let ok = 0; names.forEach((n, i) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, S, S); if (list[i]) { g.drawImage(list[i], 0, 0, S, S); ok++; } else { g.fillStyle = '#7f7f7f'; g.fillRect(0, 0, S, S); if (CLOTH[n]) { g.save(); g.scale(S / 256, S / 256); CLOTH[n](g); g.restore(); } } const d = g.getImageData(0, 0, S, S).data; for (let y = 0; y < S; y++) D.set(d.subarray(y * S * 4, (y + 1) * S * 4), (i * S + (S - 1 - y)) * S * 4); }); const t = new TH.DataTexture2DArray(D, S, S, names.length); t.format = TH.RGBAFormat; t.type = TH.UnsignedByteType; t.wrapS = t.wrapT = TH.RepeatWrapping; t.minFilter = TH.LinearMipmapLinearFilter; t.magFilter = TH.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; uni.value = t; return ok; }
  // pobiera obrazki w tle; gra działa też bez nich
  async function load(gl2, small) {
    const raw = ['woda', 'morze', 'jodelka', 'mozaika', 'kafle', 'deski', 'tatami', 'shoji', 'runy', 'cegla', 'boazeria'], q = [...KN.map(n => CLOTH[n] ? null : 'k-' + n), ...ZN.map(n => 'z-' + n), ...raw.map(n => 'o-' + n)], out = []; let i = 0;
    await Promise.all([0, 1, 2, 3].map(async () => { while (i < q.length) { const j = i++; out[j] = q[j] ? await one(q[j]) : null; } })); raw.forEach((n, j) => { const m = out[KN.length + ZN.length + j]; if (m) imgs[n] = m; });
    if (gl2) { pack(KN, out.slice(0, KN.length), 512, uK); await new Promise(r => setTimeout(r, 30)); pack(ZN, out.slice(KN.length, KN.length + ZN.length), small ? 512 : 1024, uZ); uOn.value = 1; }
    done = true; for (const f of wait) f();
  }
  const head = `precision highp sampler2DArray; uniform float uOn;\n`, arr = (nm, o) => `const float ${nm}[${Object.keys(o).length}] = float[${Object.keys(o).length}](${Object.values(o).map(v => f1(1 / v)).join(', ')});\n`;
  let gl2 = true;
  // pory roku: liście i trawa zmieniają barwę, a na tym, co patrzy w niebo, leży śnieg
  const uPora = { value: window.THREE ? new THREE.Vector4(0, 1, 0, 0) : null }, PORA = `uniform vec4 uPora;
float ph(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float pn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(ph(i), ph(i + vec2(1., 0.)), f.x), mix(ph(i + vec2(0., 1.)), ph(i + vec2(1., 1.)), f.x), f.y); }
vec3 plisc(vec3 c, vec3 w, float d) { float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), sat = mx - mn, igl = 1. - smoothstep(.5, .62, mx); if (sat < .06) return c; float lum = dot(c, vec3(.33)) * 1.55, h = d + (pn(w.xz * 1.3 + w.y * .9) - .5) * .34; vec3 j = h < .4 ? vec3(.93, .66, .16) : h < .75 ? vec3(.89, .43, .13) : h < 1.05 ? vec3(.77, .23, .15) : vec3(.86, .73, .26);
  float kw = smoothstep(.62, .68, pn(w.xz * 4.6 + w.y * 3.3)); vec3 wi = mix(c * vec3(1.06, 1.1, .95), mix(vec3(1., .74, .84), vec3(1., .97, .95), step(.5, d)), kw * .85); return c * uPora.y + mix(wi, c, igl) * uPora.x + mix(j * clamp(lum + .25, .6, 1.15), c * vec3(1.02, .97, .85), igl) * uPora.z + mix(mix(c, vec3(.8, .86, .92), .74), c * .92, igl) * uPora.w; }
float psnieg(vec3 w, float up, float a, float b) { return uPora.w * smoothstep(a, b, up + (pn(w.xz * 1.9) - .5) * .3); }
`;
  const W0 = '\nvPw = (modelMatrix * vec4(position, 1.)).xyz; vPd = .3;\n#ifdef USE_INSTANCING\n vPw = (modelMatrix * instanceMatrix * vec4(position, 1.)).xyz; vPd = fract(sin(dot(instanceMatrix[3].xz, vec2(12.98, 78.23))) * 437.5);\n#endif\n';
  // wariant: 1 drzewa, 0 pozostałe modele
  function pory(s, drzewo) { if (!gl2) return; s.uniforms.uPora = uPora; s.vertexShader = 'varying vec3 vPw; varying float vPd;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + W0); s.fragmentShader = 'varying vec3 vPw; varying float vPd;\n' + PORA + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uPora.y < .999 && vTl < ${id('lakier')}.0 - .5) { ${drzewo ? `if (abs(vTl - ${id('liscie')}.) < .5 || vTl < .5 && diffuseColor.g > max(diffuseColor.r, diffuseColor.b) * 1.08) diffuseColor.rgb = plisc(diffuseColor.rgb, vPw, vPd);` : `if (abs(vTl - ${id('liscie')}.) < .5) diffuseColor.rgb = plisc(diffuseColor.rgb, vPw, vPd);`} float up = (vec4(normal, 0.) * viewMatrix).y; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95, .97, 1.), psnieg(vPw, up, .5, .72) * ${drzewo ? '.95' : 'step(.02, vPw.y)'}); }`); }
  // modele: każda bryła niesie własne współrzędne (tp, tn) i numer materiału
  function solid(s) {
    if (!gl2) return; s.uniforms.uKit = uK; s.uniforms.uOn = uOn; s.uniforms.uNiebo = uNiebo;
    s.vertexShader = 'attribute vec3 tp; attribute vec4 tn; varying vec3 vTp; varying vec3 vTn; flat varying float vTl;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTp = tp; vTn = tn.xyz; vTl = floor(tn.w * 127. + .5);');
    s.fragmentShader = head + `uniform sampler2DArray uKit; uniform vec3 uNiebo; varying vec3 vTp; varying vec3 vTn; flat varying float vTl;
float h31(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
// odbicie świata: niebo, chmury, linia domów i jezdnia
vec3 swiat(vec3 d) { float a = atan(d.x, d.z), dom = .05 + .05 * step(.45, fract(a * 2.3)) + .06 * step(.6, fract(a * 3.7 + .2)) + .03 * sin(a * 5.); vec3 n = mix(vec3(.93, .95, .97), vec3(.36, .6, .9), smoothstep(.05, .75, d.y)); n = mix(n, vec3(1.), smoothstep(.55, .8, sin(a * 3. + d.y * 7.) * .5 + .5) * smoothstep(.12, .3, d.y) * (1. - smoothstep(.45, .7, d.y)) * .75); vec3 z = mix(vec3(.3, .29, .31), vec3(.5, .52, .46), smoothstep(-.35, -.02, d.y)); vec3 r = mix(z, mix(vec3(.4, .42, .44), n, smoothstep(dom - .012, dom + .012, d.y)), smoothstep(-.012, .012, d.y)); return r * uNiebo + vec3(1.4, 1.3, 1.1) * uNiebo * smoothstep(.985, .996, dot(d, normalize(vec3(.45, .72, .4)))); }
` + arr('KS', K) + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (uOn > .5 && vTl > .5 && vTl < ${KN.length}.5) { int li = int(vTl) - 1; vec3 ta = abs(vTn), dx = dFdx(vTp) * KS[li], dy = dFdy(vTp) * KS[li], tq = vTp * KS[li]; vec4 td = ta.x > ta.y && ta.x > ta.z ? textureGrad(uKit, vec3(tq.zy, float(li)), dx.zy, dy.zy) : ta.y > ta.z ? textureGrad(uKit, vec3(tq.xz, float(li)), dx.xz, dy.xz) : textureGrad(uKit, vec3(tq.xy, float(li)), dx.xy, dy.xy); diffuseColor.rgb = mix(vec3(1., .97, .92), diffuseColor.rgb * td.rgb * 2., td.a); }`).replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `vec3 vv = normalize(vViewPosition); float rim = 1. - clamp(dot(normal, vv), 0., 1.); outgoingLight += diffuseColor.rgb * smoothstep(.55, 1., rim) * .22;
      if (vTl > ${id('lakier')}.0 - .5 && vTl < ${id('lakier')}.5 || vTl > 99.5) {
        vec3 wr = (vec4(reflect(-vv, normal), 0.) * viewMatrix).xyz, wn = (vec4(normal, 0.) * viewMatrix).xyz, c = diffuseColor.rgb; float fr = pow(rim, 4.), gora = .5 + .5 * wn.y, lum = clamp(dot(outgoingLight, vec3(.333)) / max(dot(c, vec3(.333)), .02), .25, 1.35); vec3 baza = c * mix(.5, 1.02, gora) * lum;
        if (vTl < 99.5) { float ziarno = h31(floor(vTp * 140.)); outgoingLight = baza * (.96 + ziarno * .06) + swiat(wr) * (.13 + fr * .62); }
        else if (vTl < 100.5) outgoingLight = mix(baza * .8, swiat(wr) * (c * .7 + .3), .45 + fr * .3);
        else if (vTl < 101.5) outgoingLight = swiat(wr) * (c * .6 + .38);
        else if (vTl < 102.5) { float r = length(vTp.xz), a = atan(vTp.z, vTp.x), k = smoothstep(.25, .8, abs(vTn.y)), row = step(.62, fract(vTp.y * 14.)) + step(.78, fract(a * 9. + sign(vTp.y) * vTp.y * 6.)); outgoingLight = c * lum * (mix(1. - .5 * min(1., row), .85 + .25 * step(.86, fract(r * 22.)), k)) + vec3(.05) * fr; }
        else if (vTl < 103.5) outgoingLight = baza * (.9 + .14 * h31(floor(vTp * 130.))) + swiat(wr) * fr * .14;
        else if (vTl < 104.5) { vec2 q = abs(vTn.y) > .5 * 127. ? vTp.xz : vTp.xy; float s = smoothstep(.03, .0, abs(fract(q.x * 7.) - .5)); outgoingLight = baza * (1. - .35 * s) * (.92 + .1 * h31(floor(vTp * 60.))) + vec3(.06) * smoothstep(.3, 1., rim); }
        else if (vTl < 105.5) outgoingLight = baza * 1.02 + swiat(wr) * fr * .18;
        else if (vTl < 106.5) { vec2 q = floor((vTp.xz + vTp.y) * 34.); outgoingLight = c * lum * (.7 + .75 * mod(q.x + q.y, 2.)) + swiat(wr) * (.1 + fr * .5); }
        else if (vTl < 107.5) outgoingLight = vec3(.05, .06, .075) * lum + swiat(wr) * (.26 + fr * .5);
        else { vec2 q = fract(vTp.xy * 17. + vec2(floor(vTp.y * 17.) * .5, 0.)); outgoingLight = c * lum * (.5 + 1.5 * step(.8, max(abs(q.x - .5), abs(q.y - .5)) * 2.)); }
      }
      gl_FragColor = vec4( outgoingLight, diffuseColor.a );`);
  }
  // ziemia: gA i gB mówią, ile jest której trawy; drogi i środek miasta poznajemy po kolorze
  function ground(byColor) { return s => {
    if (!gl2) return; s.uniforms.uZ = uZ; s.uniforms.uOn = uOn; const L = n => ZN.indexOf(n);
    s.vertexShader = (byColor ? '' : 'attribute vec4 gA; attribute vec4 gB; varying vec4 vA; varying vec4 vB;\n') + 'varying vec3 vW; varying float vNy;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz; vNy = normal.y;' + (byColor ? '' : ' vA = gA; vB = gB;')); s.uniforms.uPora = uPora;
    s.fragmentShader = head + PORA + 'uniform sampler2DArray uZ; varying vec3 vW; varying float vNy;' + (byColor ? '' : ' varying vec4 vA; varying vec4 vB;') + '\n' + arr('ZS', Z) + `vec3 zt(int i, vec2 p) { vec3 a = texture(uZ, vec3(p * ZS[i], float(i))).rgb * 2.; vec2 q = mat2(.8, .6, -.6, .8) * p * ZS[i] * .23; vec3 b = texture(uZ, vec3(q, float(i))).rgb * 2.; return a * mix(vec3(1.), b, .3); }\n` + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif (uOn > .5) { vec3 zc = vec3(0.); vec2 zp = vW.xz;\n' + (byColor ? `
      vec3 c = diffuseColor.rgb; float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), sat = (mx - mn) / max(mx, .01), gr = smoothstep(.02, .09, c.g - c.r), dk = 1. - smoothstep(.36, .46, mx), pv = (1. - gr) * (1. - dk) * (1. - smoothstep(.13, .2, sat)) * smoothstep(.7, .78, mx) * (1. - smoothstep(.93, .965, mn)), sd = max(0., 1. - gr - dk - pv) * smoothstep(.16, .24, sat);
      if (gr > .01) zc += gr * zt(${L('kwiaty')}, zp); if (dk > .01) zc += dk * zt(${L('asfalt')}, zp); if (pv > .01) zc += pv * zt(${L('plac')}, zp); if (sd > .01) zc += sd * zt(${L('ziemia')}, zp); zc += max(0., 1. - gr - dk - pv - sd);
      diffuseColor.rgb *= zc;` : `
      float w8 = max(0., 1. - dot(vA + vB, vec4(1.))), rk = smoothstep(.86, .72, vNy) * smoothstep(1., 4., vW.y); ${[0, 1, 2, 3].map(i => `if (vA[${i}] > .01) zc += vA[${i}] * zt(${i}, zp); if (vB[${i}] > .01) zc += vB[${i}] * zt(${i + 4}, zp);`).join(' ')} if (w8 > .01) zc += w8 * zt(8, zp);
      if (rk > .01) { zc = mix(zc, zt(9, zp + vW.y * .4), rk); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .74, .7), rk * .75); }
      diffuseColor.rgb *= zc;`) + ' }\nif (uPora.y < .999) { vec2 zp = vW.xz; vec3 c = diffuseColor.rgb; float tr = smoothstep(.02, .09, c.g - c.r), ' + (byColor ? 'mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), sat = (mx - mn) / max(mx, .01), dk = 1. - smoothstep(.36, .46, mx), jas = (1. - tr) * (1. - dk) * (1. - smoothstep(.93, .965, mn)), sn = clamp(tr + jas * mix(.6, .88, smoothstep(.13, .24, sat)) + dk * .16 * smoothstep(.5, .75, pn(zp * .35)), 0., 1.);' : 'sn = 1. - smoothstep(.12, .3, c.r - c.b) * (1. - tr) * .55;') + ' float ls = smoothstep(.66, .72, pn(zp * 5.3)) * smoothstep(.3, .6, pn(zp * .22)); vec3 je = mix(diffuseColor.rgb * vec3(1.18, .93, .62), mix(vec3(.86, .5, .16), vec3(.78, .28, .16), ph(floor(zp * 2.6) + 9.)), ls * .8), wi = mix(diffuseColor.rgb * vec3(.98, 1.07, .9), vec3(1., .95, .98), smoothstep(.84, .88, pn(zp * 4.1)) * .8); diffuseColor.rgb = mix(diffuseColor.rgb, je, uPora.z * tr); diffuseColor.rgb = mix(diffuseColor.rgb, wi, uPora.x * tr); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .96, 1.) * (.94 + .08 * pn(zp * .9)), uPora.w * sn * .96); }');
  }; }
  // woda: dwie płynące warstwy malowanych fal
  function sea(s, time) { s.uniforms.uT = time; s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = 'varying vec3 vW; uniform float uT;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec2 wp = vW.xz / 9.; vec2 wb = vec2(sin(wp.y * 5. + uT * .9), cos(wp.x * 5. + uT * .8)) * .018; vec3 w1 = texture2D(map, wp + wb + vec2(uT * .014, uT * .008)).rgb, w2 = texture2D(map, wp * .61 - wb - vec2(uT * .011, 0.)).rgb; diffuseColor.rgb *= max(w1, w2) * .62 + min(w1, w2) * .46;'); }
  return { K, KN, Z, ZN, id, niebo: uNiebo, pora: uPora, pory, imgs, uK, uZ, load, solid, ground, sea, blank() { uK.value = blankA(); uZ.value = blankA(); }, set gl2(v) { gl2 = v; }, get gl2() { return gl2; }, get done() { return done; }, ready(f) { done ? f() : wait.push(f); },
    // obrazek z własnymi kolorami jako tekstura; do czasu pobrania zwykły kolor
    pic(n, c = '#cccccc') { const t = new TH.Texture(imgs[n] || pen(8, 8, g => { g.fillStyle = c; g.fillRect(0, 0, 8, 8); })); t.wrapS = t.wrapT = TH.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; if (!imgs[n]) wait.push(() => { if (imgs[n]) { t.image = imgs[n]; t.needsUpdate = true; } }); return t; } };
})();
