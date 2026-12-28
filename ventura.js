// San Ventura: słoneczne miasto nad morzem. Gotowe siatki domów, ulic, plaży i wzgórz wczytują się z folderu ventura/,
// a tu powstają z nich obrazy: ściany, okna z wnętrzami sklepów, wieżowce, neony, mokre ulice, morze i rośliny.
// Miasto leży daleko od pozostałych krain (środek w OX, OZ). Ulice mają wysokość 2 m, morze 0 m.
const Ventura = (() => {
  const TH = window.THREE, OX = 5376, OZ = 5376, V = VENTURA, PI = Math.PI, cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const [PX0, PZ0, NX, NZ] = V.pole, KX = [OX + PX0 - 40, OX + PX0 + NX + 40], KZ = [OZ + PZ0 - 40, 5930]; // cały kawałek świata zajęty przez miasto, góry i morze
  const tu = (x, z) => x > KX[0] && x < KX[1] && z > KZ[0] && z < KZ[1];
  let S = null, G = null, gotowe = false, H = null, wlaczone = false, T = 0;

  // ---------- czytanie plików ----------
  const jeszcze = async (f, n) => { for (let i = 0; ; i++) try { return await f(n); } catch (e) { if (i > 1) throw e; await new Promise(r => setTimeout(r, 600 * (i + 1))); } }; // przy słabym internecie próbujemy trzy razy
  const plik = n => jeszcze(plik1, n), obraz = n => jeszcze(obraz1, n);
  async function plik1(n) { const r = await fetch('ventura/' + n); if (!r.ok) throw Error(n + ' ' + r.status); if (n === 'blisko.bin') return new Uint8Array(await r.arrayBuffer()); const b = await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); return new Uint8Array(b); }
  const rozpakuj = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  // liczby zapisane są jako różnice; k mówi, ile bajtów ma każda
  function ciag(B, p, n, k, out, st = 1, o = 0) { let v = 0; if (k === 1) for (let i = 0; i < n; i++) { v = v + B[p + i] & 255; out[o + i * st] = v; } else { const n2 = n * 2; for (let i = 0; i < n; i++) { const z = B[p + i] | B[p + n + i] << 8 | (k > 2 ? B[p + n2 + i] << 16 : 0); v += z >>> 1 ^ -(z & 1); out[o + i * st] = v; } } return p + n * k; }

  // ---------- wysokości ----------
  const XS = V.xs, ZS = V.zs, KOL = XS.length - 1, WIE = ZS.length - 1, SX = XS[1] - XS[0], SZ = ZS[1] - ZS[0], GX0 = XS[0], GX1 = XS[KOL], GZ0 = ZS[0], hx = x => V.szx.includes(x) ? 7 : 6.4, hz = z => V.szz.includes(z) ? 7 : 6.4, HX = XS.map(hx), HZ = ZS.map(hz), JEZ = V.jezioro;
  function wysokosci(B) { const n = NX * NZ; H = new Int16Array(n); let v = 0; for (let i = 0; i < n; i++) { const z = B[i] | B[n + i] << 8; v += z >>> 1 ^ -(z & 1); H[i] = v; } for (let i = NX; i < n; i++) H[i] += H[i - NX]; }
  // kwartał z zaokrąglonymi rogami: chodnik leży 14 cm nad jezdnią
  function kwartal(x, z) { const i = Math.floor((x - GX0) / SX), j = Math.floor((z - GZ0) / SZ); if (i < 0 || j < 0 || i >= KOL || j >= WIE) return null; const q = V.kwartaly[V.kom[j * KOL + i]]; if (x > q[0] && x < q[2] && z > q[1] && z < q[3]) { const a = Math.max(q[0] + 4 - x, x - q[2] + 4, 0), b = Math.max(q[1] + 4 - z, z - q[3] + 4, 0); return a * a + b * b < 16 ? q : null; } return null; }
  V.kwartaly.forEach((q, i) => { q.typ = V.typy[i]; q.nr = i; });
  function dno(x, z) { if (!H) return x > GX0 - 15 && x < GX1 + 15 && z > GZ0 - 10 && z < 13 ? 2 : z > 45 ? -3 : 2; const a = cl(x - PX0, 0, NX - 1.001), b = cl(z - PZ0, 0, NZ - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * NX + i; return ((H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + NX] * (1 - u) + H[k + NX + 1] * u) * v) / 100; }
  function wys(x, z) { x -= OX; z -= OZ; if (x > GX0 - 6.4 && x < GX1 + 6.4 && z > GZ0 - 6.4 && z < 6.9) return kwartal(x, z) ? 2.14 : 2; if (x > GX0 - 10 && x < GX1 + 10 && z >= 6.9 && z < 13) return 2.14; return dno(x, z); }
  const naJeziorze = (x, z) => Math.hypot(x - JEZ[0], z - JEZ[2]) < 95;
  // poziom wody w tym miejscu
  const poziom = (x, z) => naJeziorze(x - OX, z - OZ) ? JEZ[1] : 0;
  const mokro = (x, z) => { const h = wys(x, z); return naJeziorze(x - OX, z - OZ) ? h < JEZ[1] - .4 : h < -.4; };

  // ---------- ulice ----------
  // ulice między kwartałami: jestP(i, j) to ulica z północy na południe na linii i w wierszu j, jestK(i, j) ulica z zachodu na wschód na linii j w kolumnie i
  const kom = (i, j) => i < 0 || j < 0 || i >= KOL || j >= WIE ? -1 : V.kom[j * KOL + i], jestP = (i, j) => j >= 0 && j < WIE && (i === 0 || i === KOL || kom(i - 1, j) !== kom(i, j)), jestK = (i, j) => i >= 0 && i < KOL && (j === 0 || j === WIE || kom(i, j - 1) !== kom(i, j));
  // drogi za miastem w kratkach po 20 m, razem z ich odcinkami na skrzyżowaniach
  const KR = 20, siatka = new Map(); { const dod = (x0, z0, x1, z1, o, k) => { const q = [x0, z0, x1, z1, o, k]; for (let I = Math.floor((Math.min(x0, x1) - 16) / KR); I <= Math.floor((Math.max(x0, x1) + 16) / KR); I++) for (let J = Math.floor((Math.min(z0, z1) - 16) / KR); J <= Math.floor((Math.max(z0, z1) + 16) / KR); J++) { const w = I * 4096 + J; siatka.has(w) ? siatka.get(w).push(q) : siatka.set(w, [q]); } };
    V.odcinki.forEach((o, i) => { o.nr = i; if (!o.o) return; const L = o.p, n = L.length; for (let k = 0; k < n - 1; k++) dod(L[k][0], L[k][2], L[k + 1][0], L[k + 1][2], o, k); for (const [w, p] of [[V.wezly[o.a], L[0]], [V.wezly[o.b], L[n - 1]]]) if (w[2] < GZ0 - 20) dod(w[0], w[2], p[0], p[2], o, 0); }); }
  // najbliższa ulica: d od osi, off ze znakiem, v czy biegnie z północy na południe, hw pół szerokości, h kierunek
  function droga(x, z) {
    x -= OX; z -= OZ; let b = null; if (x > GX0 - 15 && x < GX1 + 15 && z > GZ0 - 15 && z < 15) { let d = 11; const i = cl(Math.round((x - GX0) / SX), 0, KOL), j = cl(Math.round((z - GZ0) / SZ), 0, WIE), kr = Math.floor((z - GZ0) / SZ), kk = Math.floor((x - GX0) / SX), wz = Math.abs(z - ZS[j]) < HZ[j] + 4, wx = Math.abs(x - XS[i]) < HX[i] + 4;
      if (jestP(i, kr) || wz && (jestP(i, j) || jestP(i, j - 1))) { const e = Math.max(GZ0 - 6 - z, z - 7, 0), r = Math.hypot(x - XS[i], e); if (r < d) { d = r; b = { d: r, v: true, off: x - XS[i], hw: HX[i], h: 0, os: XS[i] }; } }
      if (jestK(kk, j) || wx && (jestK(i, j) || jestK(i - 1, j))) { const e = Math.max(GX0 - 6 - x, x - GX1 - 6, 0), r = Math.hypot(z - ZS[j], e); if (r < d) { d = r; b = { d: r, v: false, off: z - ZS[j], hw: HZ[j], h: PI / 2, os: ZS[j] }; } } if (b) return b; }
    const L = siatka.get(Math.floor(x / KR) * 4096 + Math.floor(z / KR)); if (L) for (const q of L) { const dx = q[2] - q[0], dz = q[3] - q[1], l = dx * dx + dz * dz || 1, t = cl(((x - q[0]) * dx + (z - q[1]) * dz) / l, 0, 1), ex = x - q[0] - dx * t, ez = z - q[1] - dz * t, d = Math.hypot(ex, ez); if (!b || d < b.d) { const s = ex * dz - ez * dx > 0 ? 1 : -1; b = { d, v: Math.abs(dz) > Math.abs(dx), off: d * s, hw: q[4].hw, h: Math.atan2(dx, dz), o: q[4] }; } } return b || { d: 99, v: true, off: 99, hw: 5, h: 0 };
  }
  const wezel = (x, z, r = 9) => { x -= OX; z -= OZ; return V.wezly.some(n => Math.abs(n[0] - x) < r && Math.abs(n[2] - z) < r); };
  // przejścia leżą przy każdym skrzyżowaniu, 3,2 m od rogu; c[2] mówi, że ulica biegnie wzdłuż osi x (pieszy idzie wzdłuż z)
  function zebra(x, z, zas, wzdluz = 2.6) { const X = x - OX, Z = z - OZ; for (const n of V.wezly) { const dx = X - n[0], dz = Z - n[2]; if (Math.abs(dx) > 34 || Math.abs(dz) > 34) continue; for (const e of [-1, 1]) { const c = n[4] + 7.2, a = dz - e * c; if (Math.abs(a) < wzdluz && Math.abs(dx) < Math.max(zas, 3) + 1.6 && jest(n, 0, e)) return { c: [n[0] + OX, n[2] + e * c + OZ, 0], s: dx, light: swiatlo(n) }; const c2 = n[3] + 7.2, b = dx - e * c2; if (Math.abs(b) < wzdluz && Math.abs(dz) < Math.max(zas, 3) + 1.6 && jest(n, e, 0)) return { c: [n[0] + e * c2 + OX, n[2] + OZ, 1], s: dz, light: swiatlo(n) }; } } return null; }
  // ramiona skrzyżowania z pasami dla pieszych: bity 1 północ, 2 wschód, 4 południe, 8 zachód
  V.wezly.forEach(n => { n.zb = 0; }); for (const o of V.odcinki) for (const [w, p, f] of [[o.a, o.p[0], o.z[0]], [o.b, o.p[o.p.length - 1], o.z[1]]]) if (f) { const n = V.wezly[w], dx = p[0] - n[0], dz = p[2] - n[2]; n.zb |= Math.abs(dx) > Math.abs(dz) ? dx > 0 ? 2 : 8 : dz < 0 ? 1 : 4; }
  const jest = (n, a, b) => !!(n.zb & (a > 0 ? 2 : a < 0 ? 8 : b < 0 ? 1 : 4)), SW = new Set(V.swiatla.map(s => s.w)); V.wezly.forEach((n, i) => { n.nr = i; n.sw = SW.has(i); }); const swiatlo = n => n.sw;
  function nawierzchnia(x, z) {
    if (mokro(x, z)) return 'water'; const X = x - OX, Z = z - OZ; if (X > GX0 - 10 && X < GX1 + 10 && Z > GZ0 - 7 && Z < 13.2) { const q = kwartal(X, Z); if (q && q.typ === 'stadion') return Math.hypot((X - (q[0] + q[2]) / 2) / 48, (Z - (q[1] + q[3]) / 2) / 30) < 1 ? 'grass' : 'road'; if (q && /wille|domki|park|boisko|osiedle|apart|szpital/.test(q.typ)) { const e = 3.7; return X > q[0] + e && X < q[2] - e && Z > q[1] + e && Z < q[3] - e ? 'grass' : 'road'; } return 'road'; }
    const d = droga(x, z); if (d.d < d.hw + .4) return 'road'; if (d.d < d.hw + 1.8) return 'dirt'; const h = wys(x, z); if (Z > -120 && h < 2.1) return 'sand'; if (naJeziorze(X, Z) && h < JEZ[1] + .5) return 'dirt'; return 'grass';
  }

  // ---------- obrazki ----------
  const WAR = ['tynk', 'cegla', 'dachowka', 'chodnik', 'beton', 'deski', 'palma', 'kamien', 'kora', 'trawa', 'piasek', 'skala', 'asfalt', 'spekany', 'gruz'];
  // średnia barwa obrazka w świetle; przez nią dzielimy, żeby kolor ściany zostawał taki, jaki ma być
  const SR = { tynk: [.674, .646, .625], cegla: [.371, .158, .079], dachowka: [.262, .071, .019], chodnik: [.164, .114, .076], beton: [.224, .187, .147], deski: [.071, .05, .036], palma: [.331, .281, .221], kamien: [.371, .286, .171], kora: [.12, .075, .043] };
  // numer materiału z pliku -> warstwa obrazka
  const NA = V.warstwy.map(n => WAR.indexOf(n === 'dachpl' ? 'beton' : n));
  const u = { uVK: { value: null }, uVN: { value: null }, uVF: { value: null }, uVS: { value: null }, uVL: { value: null }, uVP: { value: null }, uVD: { value: null }, uT: { value: 0 }, uWi: { value: .5 }, uMokV: null, uNoc: null };
  async function obraz1(n) { const r = await fetch('ventura/' + n + '.webp'), i = new Image(), a = URL.createObjectURL(await r.blob()); i.src = a; await i.decode(); URL.revokeObjectURL(a); return i; }
  function plotno(i, s) { const c = document.createElement('canvas'); c.width = s; c.height = s; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, s, s); return g.getImageData(0, 0, s, s).data; }
  function tekst(i, o = {}) { const t = new TH.Texture(i); t.wrapS = t.wrapT = o.raz ? TH.ClampToEdgeWrapping : TH.RepeatWrapping; t.flipY = false; t.anisotropy = o.an || 4; t.minFilter = TH.LinearMipmapLinearFilter; t.needsUpdate = true; return t; }
  async function obrazki() {
    // ostre obrazki (1024) biorą sporo pamięci karty, więc na telefonie tylko wtedy, gdy ma jej dużo, i nigdy po utracie obrazu
    const kom = /Android|iPhone|iPad|Mobile/.test(navigator.userAgent), hd = Jakosc.start.tekstury > 512 && !Czuwaj.bylo() && (!kom || (navigator.deviceMemory || 0) >= 8), s0 = Jakosc.start.tekstury > 256 ? 512 : 256, N = WAR.length, norm = Jakosc.start.tekstury > 256, czek = () => new Promise(r => setTimeout(r, 0));
    const daj = async (p, s) => { if (s > 512) p = p[0] + '2-'; const D = new Uint8Array(s * s * 4 * N), I = await Promise.all(WAR.map(n => obraz(p + n))); for (let k = 0; k < N; k++) { D.set(plotno(I[k], s), k * s * s * 4); if (k % 4 === 3) await czek(); } const t = new TH.DataArrayTexture(D, s, s, N); t.format = TH.RGBAFormat; t.type = TH.UnsignedByteType; t.wrapS = t.wrapT = TH.RepeatWrapping; t.minFilter = TH.LinearMipmapLinearFilter; t.magFilter = TH.LinearFilter; t.generateMipmaps = true; t.anisotropy = s > 256 ? 8 : 4; t.needsUpdate = true; return t; };
    const ostre = async (p, tak) => { if (tak && !window.claude) try { return await daj(p, 1024); } catch (e) { console.warn('ostre obrazki', p, e && e.message); } return daj(p, s0); }; // strona w Claude mieści do 512 plików, więc nie ma tam obrazków 1024
    const [k, n, f, sz, l, p] = await Promise.all([ostre('k-', hd), norm ? ostre('n-', hd && !kom) : null, obraz('fale'), obraz('szum'), obraz('liscie'), obraz('napisy')]);
    u.uVK.value = k; u.uVN.value = n; u.uVF.value = tekst(f); u.uVS.value = tekst(sz); u.uVL.value = tekst(l, { raz: 1, an: 8 }); u.uVP.value = tekst(p, { raz: 1, an: 8 }); u.norm = !!n;
  }
  // głębokość morza w siatce co 4 m
  function glebia() { const w = Math.ceil(NX / 4), h = Math.ceil(NZ / 4), D = new Uint8Array(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = H[Math.min(NZ - 1, j * 4) * NX + Math.min(NX - 1, i * 4)] / 100, k = (j * w + i) * 4; D[k] = cl((v + 14) / 16 * 255, 0, 255); D[k + 3] = 255; } const t = new TH.DataTexture(D, w, h, TH.RGBAFormat); t.minFilter = t.magFilter = TH.LinearFilter; t.needsUpdate = true; u.uVD.value = t; }

  // ---------- materiały ----------
  const f1 = v => v.toFixed(4), GL = { };
  const WSP = `uniform vec3 uG, uH, uS, uSC, uCh, uKam; uniform float uNoc, uMokV, uT; uniform sampler2D uVS; varying vec3 vWp; varying vec3 vWn;
vec3 vlin(vec3 c) { return pow(c, vec3(2.2)); }
vec3 vnieb(vec3 R) { vec3 n = vlin(mix(uH, uG, pow(smoothstep(0., .75, R.y), .6))); vec3 z = vlin(uH) * vec3(.34, .31, .27); return mix(z, n, smoothstep(-.1, .05, R.y)); }
float vh2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
`;
  // ostatni krok: odbite niebo, błysk słońca, przyciemnienie zakamarków
  const KONIEC = `{ vec3 V = normalize(vWp - uKam), N = normalize((vec4(normal, 0.) * viewMatrix).xyz), R = reflect(V, N); float nv = max(dot(-V, N), 0.), f0 = mix(.04, .8, vMet), fr = f0 + (1. - f0) * pow(1. - nv, 5.) * (1. - vRou * .9), al = max(dot(diffuseColor.rgb, vec3(.333)), .004), sh = clamp(dot(reflectedLight.directDiffuse, vec3(.333)) / al * 1.1, 0., 1.4); vec3 env = vnieb(R) * mix(vec3(1.), diffuseColor.rgb, vMet * .75);
  outgoingLight = mix(outgoingLight, env, fr * (1. - vRou * .82)); outgoingLight += vlin(uSC) * uCh.z * pow(max(dot(R, uS), 0.), mix(420., 7., sqrt(vRou))) * mix(5., .16, sqrt(vRou)) * sh * mix(.35, 1., fr); outgoingLight *= mix(.72, 1., vAo); outgoingLight += vEm; }
gl_FragColor = vec4(outgoingLight, diffuseColor.a);`;
  const MGLA = `#ifdef USE_FOG
 float mg = smoothstep(fogNear, fogFar, vFogDepth); mg = min(mg, MGMAX); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, mg);
#endif`;
  // wspólny szkielet: wierzchołek liczy miejsce i kierunek w świecie, piksel dostaje barwę w świetle liniowym
  function mat(nazwa, o) {
    const m = new TH.MeshLambertMaterial({ color: 0xffffff, side: o.dwa ? TH.DoubleSide : TH.FrontSide, transparent: !!o.prze, depthWrite: !o.prze }); m.name = 'v' + nazwa;
    m.onBeforeCompile = s => {
      const U = Graf.u; Object.assign(s.uniforms, u, { uG: U.uG, uH: U.uH, uS: U.uS, uSC: U.uSC, uCh: U.uCh, uKam: U.uKam, uNoc: dusk, uMokV: Tex.mokro });
      s.vertexShader = 'varying vec3 vWp; varying vec3 vWn;\n' + (o.vp || '') + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.ruch || ''}\n#ifdef USE_INSTANCING\n vWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz; vWn = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);\n#else\n vWp = (modelMatrix * vec4(transformed, 1.)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);\n#endif\n${o.v || ''}`);
      s.fragmentShader = WSP + (o.fp || '') + s.fragmentShader.replace('#include <color_fragment>', `float vMet = 0., vRou = .7, vAo = 1.; vec3 vEm = vec3(0.), vAl = vec3(.5), vNn = normalize(vWn); ${o.dwa ? 'if (!gl_FrontFacing) vNn = -vNn;' : ''}\n${o.f}\n{ float mk = max(vAl.r, max(vAl.g, vAl.b)); vAl *= mix(.97, .5, smoothstep(.2, .8, mk)); vAl = mix(vec3(dot(vAl, vec3(.3, .55, .15))), vAl, mix(1., .82, smoothstep(.3, .8, mk))); vAl *= mix(1., .7, smoothstep(.55, .95, vNn.y) * smoothstep(.12, .3, mk)); } diffuseColor.rgb = pow(clamp(vAl, 0., 1.), vec3(.45455));`)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize((viewMatrix * vec4(vNn, 0.)).xyz);').replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', o.koniec || KONIEC).replace('#include <fog_fragment>', MGLA.replace('MGMAX', o.mg || '1.'));
      if (o.znika) Mat.przes(s, 0, o.znika > 1 ? 1 : 0);
    }; m.customProgramCacheKey = () => 'ventura' + nazwa + (o.znika || '') + (u.norm ? 1 : 0) + (Jakosc.start.cienie > 1 ? 1 : 0); return m;
  }
  const PROBKA = () => `precision highp sampler2DArray; uniform sampler2DArray uVK, uVN;
vec3 vk(int l, vec2 q, vec2 a, vec2 b) { return vlin(textureGrad(uVK, vec3(q, float(l)), a, b).rgb); }
vec3 vn(int l, vec2 q, vec2 a, vec2 b) { ${u.norm ? 'return textureGrad(uVN, vec3(q, float(l)), a, b).rgb;' : 'return vec3(.5, .5, .85);'} }
`;
  // normalna z obrazka: T wzdłuż ściany w poziomie
  const NORMALKA = (n, sila) => `{ vec3 T = cross(vec3(0., 1., 0.), vNn); T = dot(T, T) > .02 ? normalize(T) : vec3(1., 0., 0.); vec3 Bn = cross(vNn, T); vec2 e = (${n}.xy - .5) * 2. * ${sila}; vNn = normalize(vNn + T * e.x + Bn * e.y); }`;
  let M = {};
  function materialy() {
    const srg = V.warstwy.map(n => SR[n === 'dachpl' ? 'beton' : n] || [1, 1, 1]);
    // MZ: te same ściany i słupy tuż przy graczu, które robią się dziurkowane, gdy go zasłaniają
    const OM = { mg: 'vLay > 13.5 ? .84 : 1.', vp: 'attribute vec4 kol; attribute float lay; attribute vec2 uvv; varying vec4 vKol; varying vec2 vUv2; flat varying float vLay;\n', v: 'vKol = kol; vUv2 = uvv; vLay = lay;', fp: PROBKA() + `varying vec4 vKol; varying vec2 vUv2; flat varying float vLay; uniform sampler2D uVF; const int NA[${NA.length}] = int[](${NA.join(', ')}); const vec3 SR[${NA.length}] = vec3[](${srg.map(q => `vec3(${q.map(f1).join(', ')})`).join(', ')});\n`,
      f: `int L = int(vLay + .5); vec2 dX = dFdx(vUv2), dY = dFdy(vUv2); vec3 kl = vlin(vKol.rgb); vAl = kl; vAo = vKol.a; float od = length(vWp - uKam);
 if (L == 0) { vRou = .62; vec3 sz = texture2D(uVS, (abs(vNn.y) > .6 ? vWp.xz : vec2(vWp.x + vWp.z, vWp.y)) * .19).rgb; vAl *= .9 + .2 * sz.r; }
 else if (L == 1) { vMet = .55; vRou = .36; }
 else if (L == 2) { vec3 k = pow(vKol.rgb, vec3(2.8)); vEm = k * mix(.55 + .5 * vKol.a, 2.3, smoothstep(.05, .7, uNoc)); vAl = vec3(0.); vRou = 1.; vAo = 1.; }
 else if (L == 3) { vRou = .06; vec2 q = vWp.xz * .35; vec2 e = texture2D(uVF, q + uT * vec2(.02, .013)).xy + texture2D(uVF, q.yx * .43 - uT * vec2(.011, .017)).xy - 1.; vNn = normalize(vNn + vec3(e.x, 0., e.y) * .22); vAl = kl * (.85 + .5 * smoothstep(.2, .5, e.x + e.y)); }
 else if (L == 14) { vRou = 1.; }
 else { int l = NA[L]; vec3 t = vk(l, vUv2, dX, dY) / SR[L], n = vn(l, vUv2, dX, dY); float g = dot(vk(l, vUv2 * .137 + .31, dX * .137, dY * .137) / SR[L], vec3(.333)); if (l == 3 && vNn.y > .8) { vec3 m = texture2D(uVS, vWp.xz * .017).rgb; float zn = smoothstep(.52, .6, m.r * .7 + texture2D(uVS, vWp.xz * .13).g * .3) * smoothstep(80., 45., od); if (zn > .01) { vec2 q = vWp.xz * .24, d1 = dFdx(q), d2 = dFdy(q); t = mix(t, vk(14, q, d1, d2) / vec3(.118), zn); n = mix(n, vn(14, q, d1, d2), zn); } } vAl = kl * mix(vec3(1.), t, 1.) * mix(1., g, .5); if (abs(vNn.y) < .3) { float hz = vWp.x + vWp.z; float z1 = texture2D(uVS, vec2(hz * .13, vWp.y * .011)).r, z2 = texture2D(uVS, vec2(hz * .021 + .3, vWp.y * .043)).g; vAl *= mix(1., .87 + .17 * smoothstep(.3, .62, z1), smoothstep(90., 40., od) * .7) * (.88 + .22 * z2); } vRou = clamp(n.b - uMokV * .4 * max(0., vNn.y), .12, 1.); ${NORMALKA('n', 'mix(1., .2, smoothstep(20., 90., od))')}
  if (vNn.y > .8) { float ka = smoothstep(.45, .62, texture2D(uVS, vWp.xz * .021).r) * uMokV; vAl *= 1. - .35 * uMokV; vRou = mix(vRou, .08, ka); } }` }; M.M = mat('mur', OM); M.MZ = mat('mur', { ...OM, znika: 2 });
    M.D = mat('droga', { vp: 'attribute vec4 kol; attribute vec2 uvv; attribute vec2 uvw; varying vec4 vKol; varying vec2 vUv2; varying vec2 vUv3;\n', v: 'vKol = kol; vUv2 = uvv; vUv3 = uvw;', fp: PROBKA() + `varying vec4 vKol; varying vec2 vUv2; varying vec2 vUv3; float ln(float x, float g, float w) { return 1. - smoothstep(g - w, g + w, abs(x)); }\n`,
      f: `vec2 q = vWp.xz * .21, dX = dFdx(q), dY = dFdy(q); vec3 t = vk(12, q, dX, dY), n = vn(12, q, dX, dY), sz = texture2D(uVS, vWp.xz * .013).rgb, s2 = texture2D(uVS, vWp.xz * .11).rgb; vec4 vc = vKol; float od = length(vWp - uKam);
 float spk = smoothstep(.5, .6, sz.g * .75 + s2.b * .25 + (vh2(floor(vWp.xz * .019)) - .5) * .16) * smoothstep(95., 55., od); if (spk > .01) { vec2 q3 = vWp.xz * .155, d3 = dX * .738, e3 = dY * .738; t = mix(t, vk(13, q3, d3, e3) * 1.12, spk); n = mix(n, vn(13, q3, d3, e3), spk); }
 vec3 a = mix(vec3(.115, .115, .12), t * .62, mix(.55, .85, spk)) * (.72 + .5 * sz.r); float x = vUv2.x, ax = abs(x), H = vc.r * 20., w = fwidth(x) * .7 + .003, wy = fwidth(vUv2.y) * .7 + .003, B = min(vUv3.x, vUv3.y);
 { vec2 c = abs(fract(vWp.xz * .047 + (sz.gb - .5) * .5) - .5); float pek = smoothstep(.012, .0, min(c.x, c.y) * (.6 + s2.r)) * smoothstep(.5, .7, sz.g) * smoothstep(50., 15., od); a *= 1. - .55 * pek; float lat = step(.93, vh2(floor(vWp.xz * .13))) * smoothstep(.2, .8, s2.g); a *= 1. - .2 * lat; }
 if (vc.g > .1) { float pas = vc.g > .5 ? H * .5 : H, sl = abs(mod(ax, pas) - pas * .5); a *= 1. - .16 * exp(-pow((sl - .82) * 2.2, 2.)) + .05 * exp(-pow(sl * 1.4, 2.));
  float st = smoothstep(.25, .62, s2.g + .24), bi = 0., zo = 0., pz = max(vc.b * step(vUv3.x, 9.), vc.a * step(vUv3.y, 9.)), wol = 1. - pz * step(B, 7.1); bi = ln(ax - H + .38, .07, w) * wol;
  if (vc.g > .5) { bi = max(bi, ln(ax - .16, .065, w) * wol); bi = max(bi, ln(ax - H * .5, .065, w) * wol * smoothstep(-wy, wy, .17 - abs(fract(vUv2.y / 9.) - .5))); } else if (vc.g > .3) bi = max(bi, ln(ax, .065, w) * wol * smoothstep(-wy, wy, .18 - abs(fract(vUv2.y / 6.) - .5))); else bi = max(bi, ln(ax - .15, .06, w) * wol);
  if (pz > .5) { float zb = smoothstep(1.2 - wy, 1.2 + wy, B) * (1. - smoothstep(5.2 - wy, 5.2 + wy, B)); bi = max(bi, zb * smoothstep(-w, w, .25 - abs(fract(x) - .5)) * step(ax, H - .5)); bool pr = vUv3.x < vUv3.y ? x > 0. : x < 0.; if (pr) bi = max(bi, ln(B - 6.6, .22, wy) * step(ax, H - .3)); }
  a = mix(a, vec3(.74, .74, .71) * (.86 + .2 * s2.b), bi * st * .9); }
 float kal = smoothstep(.5, .66, sz.r * .6 + s2.r * .4 + uMokV * .3) * uMokV; vAl = a * (1. - .42 * uMokV); vRou = mix(mix(.86, .42, uMokV), .05, kal); vec2 e = (n.xy - .5) * 1.4 * (1. - kal) * smoothstep(60., 10., od); vNn = normalize(vNn + vec3(e.x, 0., -e.y));` });
    M.T = mat('ziemia', { vp: 'attribute vec4 kol; varying vec4 vKol;\n', v: 'vKol = kol;', fp: PROBKA() + 'varying vec4 vKol;\n',
      f: `vec3 p = vWp; float od = length(p - uKam); vec3 s1 = texture2D(uVS, p.xz * .0052).rgb, s2 = texture2D(uVS, p.xz * .043).rgb; vec4 k = vKol; vec2 dX = dFdx(p.xz), dY = dFdy(p.xz);
 vec3 tr = vk(9, p.xz * .27, dX * .27, dY * .27); float jt = dot(tr, vec3(.3, .6, .1)) / .19; float jt2 = dot(vk(9, p.zx * .061, dX.yx * .061, dY.yx * .061), vec3(.3, .6, .1)) / .19; vec3 g = mix(vec3(.075, .135, .026), vec3(.21, .235, .05), clamp(s1.r * 1.5 - .3 + (s2.g - .5) * .5, 0., 1.)) * mix(1., mix(jt, jt * .4 + jt2 * .6, smoothstep(12., 60., od)), .75);
 vec3 pi = vk(10, p.xz * .23, dX * .23, dY * .23) / vec3(.216, .165, .101) * vec3(.63, .50, .32) * (.8 + .3 * s2.r) * (.86 + .28 * s1.g); { float fa = sin(p.x * 2.1 + p.z * 5.3 + s2.g * 9.); pi *= 1. + .07 * fa * smoothstep(40., 8., od) * smoothstep(.35, .6, s1.r); } float mok = smoothstep(.75, .15, p.y + (s2.r - .5) * .3) * step(-120., p.z - ${f1(OZ)}); pi *= mix(1., .55, mok);
 vec3 st = abs(vNn); vec3 sk = st.x > st.z ? vk(11, p.zy * .085, dFdx(p.zy) * .085, dFdy(p.zy) * .085) : vk(11, p.xy * .085, dFdx(p.xy) * .085, dFdy(p.xy) * .085); sk = mix(sk, vk(11, p.xz * .085, dX * .085, dY * .085), smoothstep(.6, .95, vNn.y)) * vec3(1.18, 1.1, 1.);
 vec3 sc = vk(10, p.xz * .19, dX * .19, dY * .19) / vec3(.216, .165, .101) * vec3(.3, .22, .14); float wp = smoothstep(.35, .65, k.r + (s2.g - .5) * .35), ws = smoothstep(.35, .62, k.g + (s2.r - .5) * .5), wd = smoothstep(.35, .65, k.b + (s2.g - .5) * .4);
 vAl = mix(mix(mix(g, sc, wd), sk, ws), pi, wp); vRou = mix(.95, .4, wp * mok); { vec3 na = mix(vec3(.5), vn(11, p.xz * .085, dX * .085, dY * .085), ws); na = mix(na, vn(10, p.xz * .23, dX * .23, dY * .23), wp); na = mix(vn(9, p.xz * .27, dX * .27, dY * .27), na, max(ws, wp)); vec2 e = (na.xy - .5) * 1.7 * smoothstep(70., 15., od); vNn = normalize(vNn + vec3(e.x, 0., -e.y)); }` });
    const OKNO = 'attribute vec4 kol; attribute vec2 uvv; attribute vec2 uvw; flat varying vec4 vKol; varying vec2 vUv2; flat varying vec2 vUv3;\n';
    M.O = mat('okno', { vp: OKNO, v: 'vKol = kol; vUv2 = uvv; vUv3 = uvw.x < .01 ? vec2(4., 4.2) : uvw;', fp: `flat varying vec4 vKol; varying vec2 vUv2; flat varying vec2 vUv3; float ram(vec2 p, vec2 s, float g, vec2 w) { vec2 d = min(p, s - p); vec2 k = smoothstep(vec2(g) - w, vec2(g) + w, d); return 1. - k.x * k.y; } float slup(float x, float g, float w) { return 1. - smoothstep(g - w, g + w, abs(x)); }\n`,
      f: `vec4 vc = vKol; vec2 vs = vUv3, p = vUv2, w = fwidth(vUv2) * .7 + .002; bool wit = vc.g > .3 && vc.g < .7, drz = vc.g > .7; float r1 = fract(vc.r * 7.31), r2 = fract(vc.r * 13.7), r3 = fract(vc.r * 29.3), g = wit ? .06 : .055, f = ram(p, vs, g, w);
 if (!wit && vs.x > .85) f = max(f, slup(p.x - vs.x * .5, .028, w.x)); if (!wit && vs.y > 1.3) f = max(f, slup(p.y - vs.y * .68, .024, w.y)); if (wit) { float k = max(1., floor(vs.x / 1.9 + .3)), q = vs.x / k; f = max(f, slup(mod(p.x + q * .5, q) - q * .5, .035, w.x)); f = max(f, slup(p.y - vs.y * .8, .03, w.y)); }
 vec3 wn = mix(vec3(.05, .06, .075), vec3(.13, .12, .11), p.y / vs.y); float zas = 0.;
 if (!wit && !drz) { float sz = vs.x * (.1 + .2 * r1); zas = max(1. - smoothstep(sz - .02, sz + .02, p.x), smoothstep(vs.x - sz - .02, vs.x - sz + .02, p.x)); if (r2 > .72) zas = max(zas, smoothstep(vs.y * (.35 + .5 * r3), vs.y * (.35 + .5 * r3) + .02, p.y)); }
 vec3 kz = mix(vec3(.62, .57, .48), mix(vec3(.55, .3, .25), vec3(.35, .45, .5), r3), step(.6, r1)) * (.8 + .2 * sin(p.x * 46.)); wn = mix(wn, kz * .5, zas); float gl = 0.;
 if (wit) { vec3 V = normalize(vWp - uKam), up = vec3(0., 1., 0.), pr = normalize(cross(up, vNn)); vec3 d = vec3(dot(V, pr), V.y, max(-dot(V, vNn), .04)); const float D = 3.4; float tz = D / d.z, tx = ((d.x > 0. ? vs.x + .5 : -.5) - p.x) / (abs(d.x) < 1e-3 ? 1e-3 : d.x), ty = ((d.y > 0. ? vs.y + .15 : -.45) - p.y) / (abs(d.y) < 1e-3 ? 1e-3 : d.y); float t = min(tz, min(tx, ty)); vec3 q = vec3(p, 0.) + d * t; gl = clamp(q.z / D, 0., 1.);
  vec3 sc = mix(vec3(.62, .52, .4), mix(vec3(.36, .5, .5), vec3(.62, .4, .36), r3), step(.45, r1)); if (t == ty) wn = d.y > 0. ? vec3(.55, .53, .5) + .9 * step(.8, sin(q.z * 4.5)) : vec3(.3, .19, .11) * (.85 + .15 * step(.5, fract(q.x * 3.)));
  else { float uu = t == tz ? q.x : q.z, pk = q.y / .62, k = floor(pk), fy = fract(pk), ku = floor(uu / .27 + k * 3.), los = fract(sin(ku * 12.9 + k * 78.2 + r1 * 40.) * 437.5); wn = sc * (.7 + .1 * sin(q.y * 9.));
   if (r2 < .42) { if (q.y < vs.y * .74 && fract(uu / 2.2 + r2) < .8) { wn *= .5; if (fy < .09) wn = vec3(.42, .27, .15); else if (fy < .32 + .5 * los && abs(fract(uu / .27 + k * 3.) - .5) < .4) wn = mix(vec3(.6, .5, .4), .5 + .4 * cos(6.28 * (vec3(.0, .28, .55) + los * 1.7)), .35) * .75; } }
   else if (r2 < .72) { vec2 z = vec2(fract(uu / 1.3 + r1) - .5, (q.y - vs.y * .5) / 1.1); float l2 = fract(sin(floor(uu / 1.3 + r1) * 17.3 + r1 * 90.) * 97.1); if (abs(z.x) < .33 && abs(z.y) < .5) wn = abs(z.x) < .28 && abs(z.y) < .43 ? mix(sc, .45 + .4 * cos(6.28 * (vec3(.05, .3, .5) + l2 + z.y * .4)), .6) * .85 : vec3(.16, .11, .08); if (q.y < .8) wn = vec3(.34, .2, .12); }
   else { wn *= .75; if (q.y < .95) wn = vec3(.3, .17, .1) * (.8 + .3 * step(.5, fract(uu / .5))); vec2 z = vec2((fract(uu / 1.1) - .5) * 1.1, q.y - vs.y * .72); wn += vec3(1.5, 1.05, .55) * (step(length(z), .15) + .25 * exp(-dot(z, z) * 7.)); } } wn *= mix(1., .5, gl) * .34; }
 vec3 rama = mix(vec3(.9, .89, .86), vec3(.09, .1, .11), step(vc.a, .5)); vAl = mix(wn + vec3(.1, .14, .17) * (wit ? .25 : .6), rama, f); float szk = 1. - f; vMet = 0.; vRou = mix(.6, .05, szk); vec3 T = normalize(cross(vec3(0., 1., 0.), vNn) + 1e-4); vNn = normalize(vNn + (T * (r1 - .5) + vec3(0., r2 - .5, 0.)) * .03 * szk);
 float sw = step(1. - vc.b * smoothstep(.02, .9, uNoc), r2); vec3 cie = mix(vec3(1., .62, .26), vec3(1., .84, .58), r3); if (r1 > .9) cie = vec3(.55, .72, 1.); vec3 em = cie * (wit ? 1.15 : .7 + .5 * r1) * mix(1., .5, zas) * (.55 + .6 * p.y / vs.y); if (wit) em = mix(vec3(1.), cie, .55) * wn * 5.2; vEm = em * sw * szk * .8; vSzk = szk * (wit ? .55 : 1.);`,
      koniec: KONIEC.replace('fr = f0', 'fr = vSzk * .22 + f0') });
    { const f = M.O.onBeforeCompile.f0 || M.O.onBeforeCompile; M.O.onBeforeCompile = (s, r) => { f.call(M.O, s, r); s.fragmentShader = s.fragmentShader.replace('float vMet = 0.', 'float vSzk = 0., vMet = 0.'); }; }
    M.W = mat('wieza', { vp: OKNO, v: 'vKol = kol; vUv2 = uvv; vUv3 = max(uvw, vec2(.5));', fp: 'flat varying vec4 vKol; varying vec2 vUv2; flat varying vec2 vUv3;\n',
      f: `vec2 vs = vUv3; vec4 vc = vec4(vlin(vKol.rgb), vKol.a); vec2 q = vUv2 / vs, c = floor(q), f = fract(q), w = fwidth(q) + .0001; vec2 sz = vec2(mix(.52, .93, vc.a), mix(.5, .9, vc.a)) * .5, d = abs(f - .5), k = 1. - smoothstep(sz - w * .7, sz + w * .7, d); float da = smoothstep(.35, 1.1, max(w.x, w.y)), m = mix(k.x * k.y, sz.x * sz.y * 4., da); float r = vh2(c + floor(vc.rg * 90.)), r2 = vh2(c.yx + 7.3), zal = smoothstep(.25 + .6 * r, .27 + .6 * r, f.y) * step(.55, r2);
 vec3 szk = mix(vec3(.2, .27, .33), vc.rgb * .55 + vec3(.05, .08, .1), .4) * mix(.75 + .5 * r, 1., da) * .5; szk = mix(szk, vec3(.5, .48, .43), zal * .5 * (1. - da)); vAl = mix(vc.rgb * (.9 + .12 * step(.12, f.y)), szk, m); vMet = 0.; vRou = mix(.78, .07 + .05 * r, m); vec3 T = normalize(cross(vec3(0., 1., 0.), vNn) + 1e-4); vNn = normalize(vNn + (T * (r - .5) + vec3(0., r2 - .5, 0.)) * .035 * m * (1. - da)); vSzk = m * 1.6;
 float bi = step(.62, vh2(vec2(c.y, floor(c.x / 5.)))), sw = step(1. - .52 * smoothstep(.05, 1., uNoc), r2 * .7 + bi * .3); vec3 cie = mix(vec3(1., .72, .38), vec3(.82, .9, 1.), step(.66, vh2(vec2(c.y, 3.)))); vEm = cie * mix(sw, .3 * uNoc, da) * m * (.45 + .6 * r) * 1.2 * step(.02, uNoc);`,
      koniec: KONIEC.replace('fr = f0', 'fr = vSzk * .22 + f0') });
    { const f = M.W.onBeforeCompile.f0 || M.W.onBeforeCompile; M.W.onBeforeCompile = (s, r) => { f.call(M.W, s, r); s.fragmentShader = s.fragmentShader.replace('float vMet = 0.', 'float vSzk = 0., vMet = 0.'); }; }
    M.Z = mat('szyld', { prze: 1, vp: 'attribute vec4 kol; attribute vec2 uvv; varying vec4 vKol; varying vec2 vUv2;\n', v: 'vKol = kol; vUv2 = uvv;', fp: 'varying vec4 vKol; varying vec2 vUv2; uniform sampler2D uVP;\n', f: `vec3 t = texture2D(uVP, vUv2).rgb, k = pow(vKol.rgb, vec3(2.4)); float n = smoothstep(.05, .7, uNoc), l = smoothstep(.3, .62, t.r); vec3 li = mix(k * .92, mix(k * 2.3, vec3(1.4, 1.3, 1.2), t.b * .28), n); float po = t.g * t.g * .55 * n; vEm = mix(k * 1.5, li, l); diffuseColor.a = max(l, po); vAl = vec3(0.);`, koniec: 'gl_FragColor = vec4(vEm, diffuseColor.a);' });
    M.S = mat('szklo', { prze: 1, vp: 'attribute vec4 kol; varying vec4 vKol;\n', v: 'vKol = kol;', fp: 'varying vec4 vKol;\n', f: 'vAl = vlin(vKol.rgb); vRou = .05; diffuseColor.a = .38;' });
    M.R = mat('rosliny', { dwa: 1, znika: 1, vp: 'attribute vec4 kol; attribute float lay; attribute vec2 uvv; varying vec4 vKol; varying vec2 vUv2; flat varying float vLay; uniform float uT, uWi;\n', ruch: `#ifdef USE_INSTANCING\n if (lay < 1.5) { vec3 o = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz; float f = o.x * .11 + o.z * .13; vec3 r = vec3(sin(uT * 1.1 + f) + .4 * sin(uT * 2.7 + f * 3. + position.y), .35 * sin(uT * 1.9 + f * 2.), cos(uT * .9 + f * 1.3)) * kol.a * uWi * .16; transformed += (transpose(mat3(instanceMatrix)) * r) / max(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), 1e-12); }\n#endif`, v: 'vKol = kol; vUv2 = uvv; vLay = lay;\n#ifdef USE_INSTANCING_COLOR\n if (lay < 1.5) vKol.rgb *= instanceColor;\n#endif',
      fp: PROBKA() + 'varying vec4 vKol; varying vec2 vUv2; flat varying float vLay; uniform sampler2D uVL;\n',
      f: `vec3 kl = vlin(vKol.rgb); if (vLay < 1.5) { vec4 t = texture2D(uVL, vUv2); vec2 a = dFdx(vUv2) * vec2(2048., 1024.), b = dFdy(vUv2) * vec2(2048., 1024.); float ml = max(0., .5 * log2(max(dot(a, a), dot(b, b)))); if (t.a * (1. + ml * .22) < .42) discard; vAl = min(vlin(t.rgb) * kl * vec3(1.7, 1.6, 1.25), vec3(.95)); vNn = normalize(vNn + uS * .45); vec3 V = normalize(uKam - vWp); float nv = dot(vNn, V); if (nv < .15) vNn = normalize(vNn + V * (.15 - nv)); vRou = .9; vEm = vAl * vlin(uSC) * .16 * uCh.z * (1. - uNoc) * pow(max(dot(-V, uS), 0.), 3.); }
 else if (vLay > 3.5) { vAl = kl; } else { int l = vLay < 2.5 ? 8 : 6; vec2 dX = dFdx(vUv2), dY = dFdy(vUv2); vAl = kl * vk(l, vUv2, dX, dY) / (l == 8 ? vec3(.12, .075, .043) : vec3(.331, .281, .221)); vec3 n = vn(l, vUv2, dX, dY); ${NORMALKA('n', '1.')} vRou = .95; }` });
    M.H = mat('morze', { fp: PROBKA() + 'uniform sampler2D uVF, uVD; uniform float uPoz;\n',
      f: `vec2 p = vWp.xz - vec2(${f1(OX)}, ${f1(OZ)}); float od = length(vWp - uKam); vec2 uu = (p - vec2(${f1(PX0)}, ${f1(PZ0)})) / vec2(${f1(NX - 1)}, ${f1(NZ - 1)}), br = smoothstep(vec2(0.), vec2(.02), uu) * smoothstep(vec2(0.), vec2(.02), 1. - uu); float gl = mix(14., -(texture2D(uVD, uu).r * 16. - 14.), br.x * br.y);
 vec2 a = texture2D(uVF, p * .11 + uT * vec2(.021, .016)).xy - .5, b = texture2D(uVF, p.yx * .037 - uT * vec2(.009, .013)).xy - .5, c = texture2D(uVF, p * .009 + uT * vec2(.003, -.002)).xy - .5, n = a * .55 + b * .85 + c * .9; float dal = smoothstep(30., 500., od), fala = sin(uT * .7 + texture2D(uVS, p * .01).r * 7.) * .5 + .5, g2 = gl - fala * .16 + n.x * .12;
 vec2 qp = (p + n * 3.) * .23; vec3 pi = vk(10, qp, dFdx(qp), dFdy(qp)) / vec3(.216, .165, .101) * vec3(.34, .26, .16), pl = vec3(.015, .33, .34), gle = vec3(.004, .075, .13); float t1 = 1. - exp(-max(g2, 0.) * .95), t2 = 1. - exp(-max(gl - .8, 0.) * .27); vec3 k = mix(mix(pi, pl, t1), gle, t2);
 float s = texture2D(uVS, p * .16 + n * .3 + uT * .012).g, pn = smoothstep(.34, .0, g2) * smoothstep(.36, .6, s + .16 * smoothstep(.2, 0., g2)), li = smoothstep(.11, 0., abs(g2 - .5 - .5 * fala)) * smoothstep(.45, .62, s) * .75, pia = clamp(pn + li, 0., 1.) * step(gl, 3.);
 vAl = mix(k * .85, vec3(.86, .9, .9), pia); vNn = normalize(vec3(n.x, 0., n.y) * mix(1.1, .3, dal) * .55 + vec3(0., 1., 0.)); vRou = mix(mix(.04, .16, dal), .8, pia);`,
      koniec: `{ vec3 V = normalize(vWp - uKam), R = reflect(V, vNn); R.y = abs(R.y); float nv = max(dot(-V, vNn), 0.), fr = (.02 + .98 * pow(1. - nv, 5.)) * (1. - pia); vec3 L2 = vlin(uSC) * uCh.z; float so = max(dot(R, uS), 0.); outgoingLight = mix(outgoingLight, vnieb(R) * 1.02, clamp(fr, 0., .85)) + L2 * (pow(so, 380.) * 8. + pow(so, 30.) * .16) * (1. - pia); }\ngl_FragColor = vec4(outgoingLight, 1.);` });
    M.P = new TH.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: TH.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); M.P.onBeforeCompile = s => { s.uniforms.uNoc = dusk; s.vertexShader = 'varying vec2 vQ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position.xz;'); s.fragmentShader = 'uniform float uNoc; varying vec2 vQ;\n' + s.fragmentShader.replace('#include <map_fragment>', 'float d = max(0., 1. - dot(vQ, vQ)); diffuseColor.rgb *= d * d * .2 * smoothstep(.1, .8, uNoc);').replace('#include <fog_fragment>', '#ifdef USE_FOG\n gl_FragColor.rgb *= 1. - smoothstep(fogNear, fogFar, vFogDepth);\n#endif'); };
    // tylko cień: widoczny jedynie wtedy, gdy liczy się mapa cieni
    M.C = new TH.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); M.C.visible = false; M.CR = new TH.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: TH.DoubleSide }); M.CR.visible = false; Graf.cien.push(M.C, M.CR);
    M.cr = new TH.MeshDepthMaterial({ side: TH.DoubleSide }); M.cr.onBeforeCompile = s => { s.uniforms.uVL = u.uVL; s.vertexShader = 'attribute float lay; attribute vec2 uvv; varying vec2 vQ; flat varying float vLay;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = uvv; vLay = lay;'); s.fragmentShader = 'uniform sampler2D uVL; varying vec2 vQ; flat varying float vLay;\n' + s.fragmentShader.replace('#include <alphatest_fragment>', 'if (vLay < 1.5 && texture2D(uVL, vQ).a < .3) discard;\n#include <alphatest_fragment>'); };
  }

  // ---------- siatki ----------
  const kaw = [], wzory = {}; let sad = {};
  function* geometria(B, e) {   // po kawałku, żeby gra nie przycinała przy doczytywaniu
    const n = e.nv, P = new Int16Array(n * 4), N = new Int8Array(n * 4), K = new Uint8Array(n * 4), g = new TH.BufferGeometry(); let p = e.b; const t = new Uint8Array(n);
    for (let k = 0; k < 3; k++) { p = ciag(B, p, n, 3, P, 4, k); yield; } for (let k = 0; k < 3; k++) p = ciag(B, p, n, 1, N, 4, k); yield; for (let k = 0; k < 4; k++) p = ciag(B, p, n, 1, K, 4, k);
    if (e.s === 'M' || e.s === 'R') p = ciag(B, p, n, 1, P, 4, 3); yield;
    const ib = new TH.InterleavedBuffer(P, 4); g.setAttribute('position', new TH.InterleavedBufferAttribute(ib, 3, 0)); if (e.s === 'M' || e.s === 'R') g.setAttribute('lay', new TH.InterleavedBufferAttribute(ib, 1, 3)); g.setAttribute('normal', new TH.InterleavedBufferAttribute(new TH.InterleavedBuffer(N, 4), 3, 0, true)); g.setAttribute('kol', new TH.BufferAttribute(K, 4, true));
    if (e.uq) { const q = new Int32Array(n * 2), U = new Float32Array(n * 2); for (let k = 0; k < 2; k++) { p = ciag(B, p, n, 3, q, 2, k); yield; } for (let i = 0; i < n * 2; i++) U[i] = q[i] * e.uq; g.setAttribute('uvv', new TH.BufferAttribute(U, 2)); } else if ('MOWZ'.includes(e.s)) g.setAttribute('uvv', new TH.BufferAttribute(new Float32Array(n * 2), 2));
    if (e.s === 'O' || e.s === 'W') { const q = new Int32Array(n * 2), U = new Float32Array(n * 2); for (let k = 0; k < 2; k++) p = ciag(B, p, n, 2, q, 2, k); for (let i = 0; i < n * 2; i++) U[i] = q[i] / 100; g.setAttribute('uvw', new TH.BufferAttribute(U, 2)); }
    if (e.s === 'D') { const F = new Float32Array(B.slice(p, p + n * 16).buffer); p += n * 16; g.setAttribute('uvv', new TH.BufferAttribute(F.subarray(0, n * 2), 2)); g.setAttribute('uvw', new TH.BufferAttribute(F.subarray(n * 2), 2)); }
    const I = n < 65536 ? new Uint16Array(e.ni) : new Uint32Array(e.ni); ciag(B, p, e.ni, 3, I); g.setIndex(new TH.BufferAttribute(I, 1)); g.boundingSphere = new TH.Sphere(new TH.Vector3(), e.r / e.q); return g;
  }
  const caly = g => { let r; do r = g.next(); while (!r.done); return r.value; };
  let mlyn = null; const gond = [];
  async function siatki(B) {
    let t0 = performance.now(); const oddech = async () => { if (performance.now() - t0 > 14) { await new Promise(r => setTimeout(r, 0)); t0 = performance.now(); } };
    mlyn = new TH.Group(); mlyn.position.set(-164, 15.8, 112); G.add(mlyn);
    for (const e of V.siatki) {
      if (e.w === 'B') { bliski(e); continue; } const g = caly(geometria(B, e)); if (e.s === 'M' && LIT.test(e.g)) wytnij(e, g); if (e.s === 'M' && e.w === 'A' && PLACE[e.g]) naMiejsce(e, g); await oddech(); if (e.s === 'R') { wzory[e.w] = { g, e }; continue; }
      const m = new TH.Mesh(g, M[e.s]); m.scale.setScalar(e.q); m.position.set(...e.o); m.receiveShadow = !/[ZS]/.test(e.s) && e.w !== 'dal'; m.name = e.g + e.w + e.s;
      if (e.g === 'KoloMlyna') { mlyn.add(m); continue; } if (e.g === 'Gondola') { const kol = ['#e8604c', '#ffd24a', '#2fa6d0', '#f08fb0', '#7bc86c', '#b48cff']; const GK = kol.map(c => { const d = new TH.Color(c), q = g.clone(), a = q.getAttribute('kol').array.slice(); for (let i = 0; i < a.length; i += 4) { a[i] *= d.r; a[i + 1] *= d.g; a[i + 2] *= d.b; } q.setAttribute('kol', new TH.BufferAttribute(a, 4, true)); q.boundingSphere = g.boundingSphere; return q; }); for (let i = 0; i < 12; i++) { const h = new TH.Group(), q = m.clone(); q.geometry = GK[i % 6]; h.add(q); h.a = i / 12 * PI * 2; mlyn.add(h); gond.push(h); } continue; }
      if (e.s === 'Z' || e.s === 'S') m.renderOrder = 2; m.updateMatrix(); m.matrixAutoUpdate = false; G.add(m); kaw.push(wpis(e, m));
    }
    litery();
  }
  // Wielki napis na zboczu stał dawniej w poprzek górskiej drogi. Litery wycinamy z siatek kafelków i ustawiamy wyżej, każdą na jej kawałku ziemi.
  const LIT = /^K[12]995$/, LITX = [-70, -57, -44, -18, -4.8, 8, 21, 34, 47, 60], LITS = [90, -770, 0], wyc = [], wzL = new Set();
  // Betonowe place dwóch stacji paliw zapisały się w pliku miasta w złym miejscu: wisiały płasko nad ulicą kilkaset metrów dalej.
  const PLACE = { Blok_13_4_stacja: [676.7, -408.5], Blok_2_3_stacja: [-531.7, -322.9] };
  function naMiejsce(e, g) {
    const A = g.attributes.position, [a, b] = PLACE[e.g], q = e.q, [ox, oy, oz] = e.o;
    for (let i = 0; i < A.count; i++) { const x = A.getX(i) * q + ox, z = A.getZ(i) * q + oz; if (x > -90 && x < 9 && z > -60 && z < 0) A.setXYZ(i, Math.round((a - x - ox) / q), Math.round((A.getY(i) * q - 2.14) / q), Math.round((b - z - oz) / q)); } A.data.needsUpdate = true;
  }
  function wytnij(e, g) {
    const P = g.attributes.position, K = g.attributes.kol, L = g.attributes.lay, N = g.attributes.normal, I = g.index.array, q = e.q, moje = i => { const X = P.getX(i) * q + e.o[0], Y = P.getY(i) * q + e.o[1], Z = P.getZ(i) * q + e.o[2]; if (X < -74 || X > 64 || Z < -798 || Z > -787 || Y < 12) return 0; const l = L.getX(i), a = K.getX(i), b = K.getZ(i); return l === 0 && a > .93 && b > .88 || l === 1 && Math.abs(a - .47) < .02 && Math.abs(b - .47) < .02; };
    const daj = e.w === 'A' && !wzL.has(e.g); if (daj) wzL.add(e.g); for (let i = 0; i < I.length; i += 3) { if (!(moje(I[i]) && moje(I[i + 1]) && moje(I[i + 2]))) continue; if (daj) for (let k = 0; k < 3; k++) { const j = I[i + k]; wyc.push([P.getX(j) * q + e.o[0], P.getY(j) * q + e.o[1], P.getZ(j) * q + e.o[2], N.getX(j), N.getY(j), N.getZ(j), K.getX(j), K.getY(j), K.getZ(j), K.getW(j), L.getX(j)]); } I[i] = I[i + 1] = I[i + 2] = 0; }
  }
  function litery() {
    if (!wyc.length) return; const [sx, sz, kat] = LITS, c = Math.cos(kat), s = Math.sin(kat), nr = w => LITX.reduce((b, x, i) => Math.abs(x - w[0]) < Math.abs(LITX[b] - w[0]) ? i : b, 0), dolL = LITX.map(() => 1e9), z0 = LITX.map(() => [0, 0]); for (const w of wyc) { const i = nr(w); if (w[10] === 0) { dolL[i] = Math.min(dolL[i], w[1]); z0[i][0] += w[2]; z0[i][1]++; } }
    const ust = LITX.map((x, i) => { const X = sx + x * c, Z = sz - x * s; let y = -99; for (const a of [-3, 0, 3]) for (const b of [-1, 1]) y = Math.max(y, dno(X + a, Z + b)); for (const a of [-2, 2]) V.bryly.push([X + a * c, Z - a * s - .8, .16, .16, 0, y - 3, y + 6]); return [X, y + 2.1 - dolL[i], Z, z0[i][0] / Math.max(1, z0[i][1])]; });
    const n = wyc.length, P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n * 4), L = new Float32Array(n), S0 = new TH.Sphere(new TH.Vector3(), 80); wyc.forEach((w, k) => { const i = nr(w), u0 = ust[i], a = w[0] - LITX[i], b = w[2] - u0[3]; P.set([u0[0] - sx + a * c + b * s, w[1] + u0[1] - 45, u0[2] - sz - a * s + b * c], k * 3); N.set([w[3] * c + w[5] * s, w[4], w[5] * c - w[3] * s], k * 3); K.set(w.slice(6, 10), k * 4); L[k] = w[10]; });
    const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(P, 3)); g.setAttribute('normal', new TH.BufferAttribute(N, 3)); g.setAttribute('kol', new TH.BufferAttribute(K, 4)); g.setAttribute('lay', new TH.BufferAttribute(L, 1)); g.setAttribute('uvv', new TH.BufferAttribute(new Float32Array(n * 2), 2)); g.boundingSphere = S0; const m = new TH.Mesh(g, M.M); m.position.set(sx, 45, sz); m.name = 'NapisNaZboczu'; m.receiveShadow = true; m.updateMatrix(); m.matrixAutoUpdate = false; G.add(m); kaw.push({ m, g: 'Napis', w: 'dal', s: 'N', x: sx, z: sz, r: 80, sx, sz, sr: 80, blok: 0, cien: false }); wyc.length = 0;
  }
  // środek i promień, od których liczy się poziom szczegółów: wspólne dla wszystkich siatek tego samego kwartału albo kawałka ziemi
  function osrodek(e) { let q = /^Blok_(\d+)_(\d+)/.exec(e.g); if (q) { q = V.kwartaly[V.kom[(WIE - 1 - q[2]) * KOL + +q[1]]]; return [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2, Math.hypot(q[2] - q[0], q[3] - q[1]) / 2]; } if (e.s === 'T') { const n = +e.g.slice(1); let b = (n % 1000 + 1000) % 1000; if (b > 500) b -= 1000; return [((n - b) / 1000 + .5) * 200, (b + .5) * 200, 141]; } return [e.o[0], e.o[2], e.r]; }
  function wpis(e, m) { const blok = e.g.startsWith('Blok') ? 1 : 0, [sx, sz, sr] = osrodek(e); return { m, g: e.g, w: e.w, s: e.s, x: e.o[0], z: e.o[2], r: e.r, sx, sz, sr, blok, cien: e.w === 'A' && 'MO'.includes(e.s) || e.w === 'B' && !blok || e.s === 'T' && e.w === 'A' || e.s === 'W' && e.w === 'A' }; }
  // ---------- bliskie detale: okna, balkony, gzymsy, drzwi. Trzymane ściśnięte, rozpakowywane tylko wokół gracza ----------
  const BLI = new Map(), wBloku = new Map(); let KB = null, prac = null, bt = 0;
  function bliski(e) { let b = BLI.get(e.g); if (!b) { const [x, z, r] = osrodek(e); BLI.set(e.g, b = { g: e.g, x, z, r, blok: e.g.startsWith('Blok') ? 1 : 0, L: [], st: 0, k: [] }); } b.L.push(e); if (!b.blok) { b.x = b.L.reduce((a, q) => a + q.o[0], 0) / b.L.length; b.z = b.L.reduce((a, q) => a + q.o[2], 0) / b.L.length; b.r = Math.max(...b.L.map(q => q.r)); } }
  function* wstaw(b, B) { const K = []; for (const e of b.L) { const g = yield* geometria(B, e), m = new TH.Mesh(g, M[e.s]); m.scale.setScalar(e.q); m.position.set(...e.o); m.receiveShadow = !/[ZS]/.test(e.s); m.name = e.g + e.w + e.s; if (e.s === 'Z' || e.s === 'S') m.renderOrder = 2; m.updateMatrix(); m.matrixAutoUpdate = false; m.visible = false; K.push(wpis(e, m)); yield; } for (const k of K) { G.add(k.m); kaw.push(k); } b.k = K; b.st = 2; }
  function wyrzuc(b) { for (const k of b.k) { G.remove(k.m); k.m.geometry.dispose(); const i = kaw.indexOf(k); if (i >= 0) { kaw[i] = kaw[kaw.length - 1]; kaw.pop(); } } b.k = []; b.st = 0; }
  // co klatkę pracuje najwyżej kilka milisekund; naraz tylko jeden kwartał
  function doczytaj(cx, cz, bl, ms = 4) {
    if (prac && prac.gen) { const t0 = performance.now(); let r; do r = prac.gen.next(); while (!r.done && performance.now() - t0 < ms); if (r.done) prac = null; }
    if ((bt -= 1) > 0 && prac) return; if (bt > 0) return; bt = 8; let naj = null, nd = 1e9; for (const b of BLI.values()) { const d = Math.hypot(b.x - cx, b.z - cz) - b.r * .8, m = b.blok ? bl : bl * 1.6; if (b.st === 2 && d > m + 130) wyrzuc(b); else if (!b.st && d < m + 75 && d < nd) { nd = d; naj = b; } }
    if (!prac && naj) { const b = naj, p = prac = { b, gen: null }; b.st = 1; const [o, n] = V.bliskie[b.g]; rozpakuj(KB.subarray(o, o + n)).then(B => { p.gen = wstaw(b, B); }, () => { b.st = 0; if (prac === p) prac = null; }); }
  }

  // ---------- rośliny ----------
  const ZAS = { palma: 90, kokos: 80, drzewo: 75, sosna: 62, krzew: 42, kwiat: 40, trawa: 70 }, KON = { krzew: 260, kwiat: 190, trawa: 70 }; const rosl = [];
  function rosliny(B) {
    for (const k in V.sadz) { const [n, b] = V.sadz[k], q = new Int32Array(n * 3), r = new Uint8Array(n * 5); let p = b; for (let i = 0; i < 3; i++) p = ciag(B, p, n, 3, q, 3, i); for (let i = 0; i < 5; i++) p = ciag(B, p, n, 1, r, 5, i);
      const A = new Float32Array(n * 16), C = new Float32Array(n * 3), P = new Float32Array(n * 4), bl = wzory[k], da = wzory[k + '_d'], kr = i => Math.floor(q[i * 3] / 5000) * 1000 + Math.floor(q[i * 3 + 2] / 5000), O = Array.from({ length: n }, (_, i) => i).sort((a, b) => kr(a) - kr(b)), KK = []; let pk = null; for (let i = 0; i < n; i++) { const j = O[i], x = q[j * 3] / 50, y = q[j * 3 + 1] / 50, z = q[j * 3 + 2] / 50, a = (r[j * 5] > 126 ? r[j * 5] - 256 : r[j * 5]) / 40, s = r[j * 5 + 1] / 50, c = Math.cos(a) * s, d = Math.sin(a) * s; A.set([c, 0, -d, 0, 0, s, 0, 0, d, 0, c, 0, x, y, z, 1], i * 16); C.set([r[j * 5 + 2] / 200, r[j * 5 + 3] / 200, r[j * 5 + 4] / 200], i * 3); P.set([x, y, z, s], i * 4); const w = kr(j); if (w !== pk) { pk = w; if (KK.length) KK[KK.length - 1].b = i; KK.push({ a: i, b: n, x: (Math.floor(x / 100) + .5) * 100, z: (Math.floor(z / 100) + .5) * 100 }); } }
      const im = (w, mt) => { const Q = w.e.q, g = w.g, m = new TH.InstancedMesh(g, mt, n); m.instanceColor = new TH.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.count = 0; m.frustumCulled = false; m.userData.q = Q; m.receiveShadow = mt === M.R && k !== 'trawa'; G.add(m); return m; };
      const o = { k, n, A, C, P, KK, bl: im(bl, M.R), da: da ? im(da, M.R) : null, ci: null, zas: ZAS[k], kon: KON[k] || 1e9, h: bl.e.h, qb: bl.e.q, qd: da ? da.e.q : 1 }; if (da && Jakosc.start.cienie > 1) { o.ci = im(da, M.CR); o.ci.customDepthMaterial = M.cr; o.ci.castShadow = true; } rosl.push(o); }
  }
  const wid = { x: 1e9, z: 1e9, f: [0, 0], t: 0 };
  function wybierz(cam, you, si) {
    const e = cam.matrixWorldInverse.elements, f = cam.projectionMatrix.elements, dx = -e[2], dz = -e[10], l = Math.hypot(dx, dz) || 1, fx = dx / l, fz = dz / l, cx = cam.position.x - OX, cz = cam.position.z - OZ; wid.t++; if (!si && fx * wid.f[0] + fz * wid.f[1] > .996 && Math.hypot(cx - wid.x, cz - wid.z) < 3 && wid.t < 40) return; wid.x = cx; wid.z = cz; wid.f = [fx, fz]; wid.t = 0;
    const kat = Math.cos(Math.min(1.5, Math.atan(1 / Math.max(.2, f[0]) / Math.max(.25, l)) + .22)), wsz = l < .55, q = Jakosc.q, zr = cl(q.rosliny, .3, 1.3), zz = cl(q.zasieg, .5, 1.3), dal = S.fog.far, ux = you.x - OX, uz = you.z - OZ;
    for (const r of rosl) { const zas = (r.zas * zr) ** 2, kon = Math.min(r.kon * zz, dal) ** 2, B = r.bl.instanceMatrix.array, D = r.da && r.da.instanceMatrix.array, C = r.ci && r.ci.instanceMatrix.array, BC = r.bl.instanceColor.array, DC = r.da && r.da.instanceColor.array, P = r.P; let b = 0, d = 0, c = 0;
      const daj = (A, i, k, Q) => { const s = i * 16, t = k * 16, R = r.A; for (let j = 0; j < 12; j++) A[t + j] = R[s + j] * Q; A[t + 12] = R[s + 12]; A[t + 13] = R[s + 13]; A[t + 14] = R[s + 14]; A[t + 15] = 1; };
      const kd = Math.sqrt(kon) + 71; for (const w of r.KK) { const X0 = w.x - cx, Z0 = w.z - cz, D0 = Math.hypot(X0, Z0); if (D0 > kd || D0 > 150 && !wsz && X0 * fx + Z0 * fz < kat * D0 - 80) continue; const co = D0 > 1100 ? 6 : D0 > 520 ? 3 : 1; for (let i = w.a; i < w.b; i += co) { const x = P[i * 4] - cx, z = P[i * 4 + 2] - cz, d2 = x * x + z * z; if (d2 > kon) continue; const widac = wsz || d2 < 400 || (x * fx + z * fz) > kat * Math.sqrt(d2) - 7; if (widac) { if (d2 < zas) { if (r.k === 'trawa' && zr < .9 && i % 10 > zr * 10) continue; daj(B, i, b, r.qb); BC.set(r.C.subarray(i * 3, i * 3 + 3), b * 3); b++; } else if (D) { daj(D, i, d, r.qd); DC.set(r.C.subarray(i * 3, i * 3 + 3), d * 3); d++; } } if (C) { const X = P[i * 4] - ux, Z = P[i * 4 + 2] - uz; if (X * X + Z * Z < 3000) { daj(C, i, c, r.qd); c++; } } } }
      for (const [m, k] of [[r.bl, b], [r.da, d], [r.ci, c]]) if (m) { m.count = k; m.visible = k > 0; if (k) { zakres(m.instanceMatrix, 0, k * 16); zakres(m.instanceColor, 0, k * 3); } } }
  }

  // ---------- co widać ----------
  const fr = TH ? new TH.Frustum() : null, pm = TH ? new TH.Matrix4() : null, kul = TH ? new TH.Sphere() : null;
  function widok(cam, you) {
    pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm); const q = cl(Jakosc.q.zasieg, .5, 1.4), bl = 118 * q, sz = 300 * q, cien = Jakosc.q.cienie > 1, cx = cam.position.x - OX, cz = cam.position.z - OZ, ux = you.x - OX, uz = you.z - OZ, far = S.fog.far;
    const dA = Math.max(260, 430 * q), dT = Math.max(230, 340 * q); doczytaj(cx, cz, bl, zegar.start ? 4 : 12);
    for (const k of kaw) { const m = k.m, d = Math.hypot(k.sx - cx, k.sz - cz) - k.sr * .8, du = Math.hypot(k.x - ux, k.z - uz) - k.r * .9; let on = k.w === 'dal' || d < far + 20; if (on) { kul.center.set(k.x + OX, m.position.y, k.z + OZ); kul.radius = k.r; on = k.w === 'dal' || fr.intersectsSphere(kul); } const rzuca = cien && du < 40;
      if (k.s === 'T') { m.visible = on && (k.w === 'D') === (d >= dT) || k.w === 'A' && rzuca && du < 12; if (k.w === 'A') m.castShadow = rzuca; continue; }
      if (k.w === 'E') { m.visible = on && d >= dA; continue; }
      if (k.w === 'B') on = on && d < (k.blok ? bl : bl * 1.6); else if (k.w === 'S') on = on && d < sz; else if (k.w === 'D') { const daleko = d >= bl || BLI.get(k.g)?.st !== 2; m.material = daleko ? M[k.s] : M.C; m.castShadow = !daleko && rzuca; on = daleko ? on && d < dA : rzuca; } else if (k.blok && k.w === 'A') on = on && d < dA; if (k.cien) { m.castShadow = rzuca; } m.visible = on || k.cien && rzuca && du < 12; if (k.s === 'M' && (m.material === M.M || m.material === M.MZ)) m.material = du < 16 ? M.MZ : M.M; }
  }
  let morze = null, tafla = null;
  function woda() {
    const g = new TH.PlaneGeometry(1, 1, 1, 1); g.rotateX(-PI / 2); morze = new TH.Mesh(g, M.H); morze.scale.set(9000, 1, 9000); morze.frustumCulled = false; morze.receiveShadow = false; G.add(morze);
    const j = new TH.CircleGeometry(98, 48); j.rotateX(-PI / 2); const mt = new TH.MeshLambertMaterial({ color: 0x3f8fa0, transparent: true, opacity: .93 }); mt.onBeforeCompile = Tex.sea ? s => Tex.sea(s, u.uT) : null; tafla = new TH.Mesh(j, mt); tafla.position.set(JEZ[0], JEZ[1], JEZ[2]); G.add(tafla);
  }
  function plamy() { // kręgi światła pod latarniami i neonami, żeby nocą świeciły wszystkie w okolicy, a nie tylko najbliższe
    const g = new TH.CircleGeometry(1, 16); g.rotateX(-PI / 2); const zl = new TH.Color('#ffb765'), L = [...V.lampy.map(l => [l[5] ?? l[0], l[3] + .06, l[6] ?? l[2], l[4], zl.r, zl.g, zl.b]), ...V.neony.map(l => [l[0], wys(l[0] + OX, l[2] + OZ) + .07, l[2], 4.2, l[3] * .7, l[4] * .7, l[5] * .7])], m = new TH.InstancedMesh(g, M.P, L.length), o = new TH.Matrix4(), c = new TH.Color(); m.setColorAt(0, c); m.count = 0; m.frustumCulled = false; m.renderOrder = 1; G.add(m); let px = 1e9, pz = 1e9;
    m.odnow = (x, z) => { if (Math.hypot(x - px, z - pz) < 25) return; px = x; pz = z; const R = Math.min(S.fog.far, 700) ** 2; let k = 0; for (const l of L) { if ((l[0] - x) ** 2 + (l[2] - z) ** 2 > R) continue; o.makeScale(l[3], 1, l[3]); o.setPosition(l[0], l[1], l[2]); m.setMatrixAt(k, o); m.setColorAt(k++, c.setRGB(l[4], l[5], l[6])); } m.count = k; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }; return m;
  }
  let pla = null;

  // ---------- wczytanie ----------
  let prace = null, brak = false; const zegar = {};
  function wczytaj(scena, postep) {
    if (prace) return prace; S = scena || S; brak = false; return prace = (async () => {
      const t0 = performance.now(); G = new TH.Group(); G.position.set(OX, 0, OZ); G.visible = false; G.name = 'San Ventura'; S.add(G); const [B, W, K] = await Promise.all([plik('miasto.bin'), plik('wysokosci.bin'), plik('blisko.bin'), obrazki()]); KB = K; zegar.pliki = performance.now() - t0; postep && postep(.4); wysokosci(W); glebia(); materialy(); await siatki(B); zegar.siatki = performance.now() - t0; postep && postep(.9); rosliny(B); woda(); pla = plamy(); gotowe = true; zegar.koniec = performance.now() - t0; setTimeout(() => zegar.start = 1, 6000); postep && postep(1);
    })().catch(e => { brak = true; prace = null; if (G) S.remove(G); throw e; }); // można spróbować jeszcze raz
  }
  const zakr = { near: 95, far: 235 };
  function tick(dt, you, cam) {
    if (!gotowe) return; const on = tu(you.x, you.z); if (on !== wlaczone) { wlaczone = on; G.visible = on; if (Graf.gory) Graf.gory.visible = !on && Graf.real; cam.far = on ? 5200 : 900; cam.updateProjectionMatrix(); wid.t = 99; } if (!on) return;
    T += dt; u.uT.value = T; u.uWi.value = .35 + Math.min(1.6, Pogoda.s.wiatr); mlyn.rotation.z = T * .07; for (const h of gond) { h.position.set(Math.cos(h.a) * 11, Math.sin(h.a) * 11, 0); h.rotation.z = -mlyn.rotation.z; } pla.visible = dusk.value > .1; if (pla.visible) pla.odnow(cam.position.x - OX, cam.position.z - OZ); morze.position.set(cam.position.x - OX, 0, Math.max(cam.position.z - OZ, 0) + 4400); widok(cam, you); wybierz(cam, you);
  }
  // ---------- gdzie naprawdę rośnie trawa: chodniki, boiska i parkingi leżą płytami na trawniku kwartału ----------
  const TRW = new Map(), TK = 1; let PLY = null; const tw = new TH.Vector3();
  function plyty(q) {
    if (!PLY) { PLY = []; G.updateMatrixWorld(true); G.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.geometry.index || /ziemia|rosl|morze|szklo|szyld/.test(m.material.name || '') || m.material === M.C || m.material === M.CR) return; const P = m.geometry.attributes.position; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < P.count; i += 3) { tw.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); a = Math.min(a, tw.x); b = Math.max(b, tw.x); c = Math.min(c, tw.z); d = Math.max(d, tw.z); } if (b - a < 420 && d - c < 420) PLY.push([m, a - OX, c - OZ, b - OX, d - OZ]); }); }
    const nx = Math.ceil((q[2] - q[0]) / TK), nz = Math.ceil((q[3] - q[1]) / TK), B = new Uint8Array(nx * nz), a = new TH.Vector3(), b = new TH.Vector3(), c = new TH.Vector3(); for (const [m, x0, z0, x1, z1] of PLY) { if (x1 < q[0] || x0 > q[2] || z1 < q[1] || z0 > q[3]) continue; const P = m.geometry.attributes.position, I = m.geometry.index.array, W = m.matrixWorld; for (let i = 0; i < I.length; i += 3) { a.fromBufferAttribute(P, I[i]).applyMatrix4(W); if (a.y < 2.144 || a.y > 2.75) continue; b.fromBufferAttribute(P, I[i + 1]).applyMatrix4(W); c.fromBufferAttribute(P, I[i + 2]).applyMatrix4(W); if (b.y < 2.144 || b.y > 2.75 || c.y < 2.144 || c.y > 2.75) continue; for (const v of [a, b, c]) { v.x -= OX + q[0]; v.z -= OZ + q[1]; } const po = (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x); if (Math.abs(po) < .02) continue; const zn = Math.sign(po), E = [[a, b], [b, c], [c, a]].map(([u, v]) => { const dx = v.x - u.x, dz = v.z - u.z, l = Math.hypot(dx, dz) || 1; return [u.x, u.z, dx / l, dz / l]; });
      for (let j = Math.max(0, Math.floor(Math.min(a.z, b.z, c.z) / TK - 1)); j <= Math.min(nz - 1, Math.max(a.z, b.z, c.z) / TK + 1); j++) for (let k = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x) / TK - 1)); k <= Math.min(nx - 1, Math.max(a.x, b.x, c.x) / TK + 1); k++) { const x = (k + .5) * TK, z = (j + .5) * TK; if (E.every(e => zn * (e[2] * (z - e[1]) - e[3] * (x - e[0])) > -.62)) B[j * nx + k] = 1; } } }
    return { nx, nz, B };
  }
  function trawnik(x, z) { const X = x - OX, Z = z - OZ, q = kwartal(X, Z); if (!q || !gotowe) return !q; let t = TRW.get(q.nr); if (!t) TRW.set(q.nr, t = plyty(q)); const i = Math.floor((X - q[0]) / TK), j = Math.floor((Z - q[1]) / TK); return i >= 0 && j >= 0 && i < t.nx && j < t.nz && !t.B[j * t.nx + i]; }
  // ---------- kawałek miasta dla gry: bryły zderzeń, pomosty, drzwi, lampy ----------
  const miasto = (x, z) => { x -= OX; z -= OZ; return x > GX0 - 15 && x < GX1 + 15 && z > GZ0 - 15 && z < 20; };
  const przyWodzie = (x, z) => { const X = x - OX, Z = z - OZ; if (naJeziorze(X, Z)) return 1; let d = 80; for (let i = 0; i < 80; i += 8) if (dno(X, Z + i) < -.3) { d = i; break; } return cl(1 - d / 70, 0, 1); };
  function* kafel(t, B) {
    const X = t.x - OX, Z = t.z - OZ, w = (x, z, r = 0) => Math.abs(x - X) <= 112 + r && Math.abs(z - Z) <= 112 + r, moje = (x, z) => x >= X - 112 && x < X + 112 && z >= Z - 112 && z < Z + 112;
    // duże proste domy to bryły budynków (zna je kamera i policja), a reszta to obrócone prostokąty
    const br = []; let n = 0; for (const q of V.bryly) { const r = Math.hypot(q[2], q[3]); if (!w(q[0], q[1], r)) continue; if (++n % 200 === 0) yield; if (!q[4] && q[2] > 1.6 && q[3] > 1.6 && q[6] - q[5] > 2.4) t.solid.push({ x: q[0] + OX, z: q[1] + OZ, a: q[2], b: q[3], h: q[6] }); else br.push([q[0] - X, q[1] - Z, q[2], q[3], q[4], q[5], q[6]]); }
    for (const p of V.poklady) if (w(p[0], p[1], Math.max(p[2], p[3]))) { (t.deck = t.deck || []).push([p[0] + OX, p[1] + OZ, p[2], p[3], p[4]]); br.push([p[0] - X, p[1] - Z, p[2] - .05, p[3] - .05, 0, p[4] - .6, p[4] - .02]); }
    t.vbr = br; for (const s of V.stacje) if (moje(s[0], s[1])) (t.stacje = t.stacje || []).push([s[0] + OX, s[1] + OZ]); yield;
    for (const l of V.lampy) if (moje(l[0], l[2])) t.lights.push([l[0] + OX, l[1], l[2] + OZ, 0, '#ffc684', l[4] > 8 ? 1.5 : 1.2, l[4] > 8 ? 20 : 13]);
  }
  // bryły wchodzą do siatki zderzeń po zbudowaniu kawałka świata
  function poKaflu(t) { Silnik.bryly.kwadrat(t, t.kbr ? t.vbr.concat(t.kbr) : t.vbr, t.x, t.z, (x, z) => { const y = wys(x, z); return y; }, (x, z, e) => false); t.vbr = t.kbr = null;
    // niski murek (na przykład przy plaży) liczymy od wyższej strony: można na niego wejść i zejść na piasek
    for (const L of t.siatka.values()) for (const q of L) if (!q.st && !q.m6) { q.m6 = 1; if (Math.min(q.a, q.b) > .5) continue; const o = q.a < q.b ? q.a + .4 : q.b + .4, nx = (q.a < q.b ? q.c : q.s) * o, nz = (q.a < q.b ? -q.s : q.c) * o, g = Math.max(wys(q.x + nx, q.z + nz), wys(q.x - nx, q.z - nz)); if (q.y1 - g < .55) q.st = .5; }
  }
  // jak daleko sięga wzrok w mieście
  const mgla = q => { zakr.near = 160 * q; zakr.far = q < .6 ? 420 : q < .9 ? 900 : q < 1.05 ? 1500 : 2200; return zakr; };
  // dozwolona prędkość: obwodnica 100, ulice w mieście 50, drogi w górach 70
  const limit = (x, z) => { const d = droga(x, z); return d.o && d.o.v > 18 && d.d < 16 ? 100 : miasto(x, z) ? 50 : 70; };
  return { trawnik, limit, BLI, jestP, jestK, GX: [GX0, GX1], GZ: [GZ0, 0], miasto, przyWodzie, kafel, poKaflu, OX, OZ, KX, KZ, V, tu, wys, dno, mokro, poziom, droga, wezel, zebra, nawierzchnia, kwartal, wczytaj, tick, mgla, XS, ZS, zegar, kaw, rosl, M, u, swiatlo, get G() { return G; }, get gotowe() { return gotowe; }, get wlaczone() { return wlaczone; }, get brak() { return brak; }, get T() { return T; }, lok: (x, z) => [x - OX, z - OZ], get morze() { return morze; } };
})();
