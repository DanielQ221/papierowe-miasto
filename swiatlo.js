// Światło świata: wędrówka słońca i księżyca, płynne barwy doby (noc, świt, dzień, zachód) oraz prawdziwe lampy:
// latarnie, reflektory aut, halogeny budowlane, kinkiety przy drzwiach i ogień. Każda lampa oświetla ziemię, ściany i ludzi,
// a najważniejsze z nich rzucają cień. W dzień lampy nic nie kosztują, bo cały ich rachunek jest pomijany.
const Swiatlo = (() => {
  const TH = window.THREE; if (!TH) return {}; const PI = Math.PI, cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  // ile lamp naraz i ile z nich rzuca cień; zależy od siły urządzenia przy starcie gry
  const st = Jakosc.start, N = st.cienie > 2 ? 12 : st.cienie > 1 ? 8 : st.cienie > 0 ? 6 : 4, NC = st.cienie > 2 ? 2 : st.cienie > 1 ? 1 : 0, MAPA = st.cienie > 2 ? 1024 : 512;

  // ---------- barwy doby ----------
  // godzina: zenit, horyzont, góry, las, tarcza, chmury [od jakiej gęstości, ile, jasność], światło nieba [siła, z góry, z dołu], słońce [siła, barwa], okna i lampy
  const D = [
    [0, '#0a1233', '#23376d', '#1a2647', '#131f33', '#d4e0ff', [.55, .55, .17], .42, '#8ba6ff', '#3d4878', .5, '#a5beff', 1],
    [4.7, '#0c1639', '#2c3d74', '#1f2b4e', '#17243a', '#d4e0ff', [.55, .55, .18], .42, '#8ba6ff', '#3d4878', .48, '#a5beff', 1],
    [5.6, '#2f4688', '#e79a8e', '#5a5880', '#36424f', '#ff9a6a', [.5, .8, .55], .55, '#b9b4e8', '#6d6374', .5, '#ff9e78', .8],
    [6.6, '#3f74c4', '#ffcf9a', '#7e87a6', '#4f6a48', '#ffc080', [.5, .88, .86], .6, '#ccd3f2', '#8d7c68', 1.7, '#ffbd82', .22],
    [8.2, '#2f7fdc', '#c9e4f6', '#7597b8', '#4d7a42', '#ffeec8', [.5, .94, .99], .64, '#c4deff', '#93895f', 2.3, '#ffe6bd', 0],
    [12, '#1f74dc', '#bfe2fa', '#6f94b8', '#4a8040', '#fff6da', [.5, .95, 1.02], .66, '#c2deff', '#968c62', 2.55, '#fff2d8', 0],
    [16.3, '#2878d8', '#cbe3f4', '#7596b4', '#4d7c40', '#ffeec6', [.5, .94, 1], .64, '#c6dcfb', '#968860', 2.4, '#ffe8bf', 0],
    [18.4, '#3f74c0', '#ffd9a0', '#80869f', '#566f42', '#ffc478', [.48, .9, .94], .6, '#d6d3ea', '#94805f', 2.05, '#ffc98a', .08],
    [19.7, '#45569f', '#ff9f66', '#76658a', '#4f5146', '#ff8646', [.47, .86, .78], .56, '#d9b6cf', '#7c6666', 1.5, '#ff9c5c', .5],
    [20.6, '#26326f', '#c96f78', '#4a4670', '#2b3344', '#ff7a4c', [.5, .7, .38], .52, '#a79ae0', '#575272', .5, '#ff8f68', .95],
    [21.6, '#0d1740', '#2f4078', '#212c52', '#18243b', '#d4e0ff', [.54, .58, .19], .42, '#8ba6ff', '#3d4878', .42, '#a5beff', 1],
    [24, '#0a1233', '#23376d', '#1a2647', '#131f33', '#d4e0ff', [.55, .55, .17], .42, '#8ba6ff', '#3d4878', .5, '#a5beff', 1]
  ].map(q => q.map(v => typeof v === 'string' ? new TH.Color(v) : v));
  const CH = [0, '#8094a8', '#d3dce3', '#84939f', '#5b7853', '#f2f5f8', [.24, .95, .88], .95, '#dfeaf5', '#989380', 1.15, '#f6f6f2', 0].map(v => typeof v === 'string' ? new TH.Color(v) : v);
  // wynik na tę chwilę: jeden obiekt używany stale od nowa
  const W = { G: new TH.Color(), H: new TH.Color(), go: new TH.Color(), las: new TH.Color(), sc: new TH.Color(), ch: [0, 0, 0], h: 1, hc: new TH.Color(), gc: new TH.Color(), s: 1, slc: new TH.Color(), dusk: 0 };
  function barwy(h, chm) {
    h = ((h % 24) + 24) % 24; let i = 1; while (D[i][0] < h) i++; const A = D[i - 1], B = D[i], k = ss(A[0], B[0], h), L = (n, o) => o.copy(A[n]).lerp(B[n], k), l = n => A[n] + (B[n] - A[n]) * k;
    L(1, W.G); L(2, W.H); L(3, W.go); L(4, W.las); L(5, W.sc); for (let e = 0; e < 3; e++) W.ch[e] = A[6][e] + (B[6][e] - A[6][e]) * k; W.h = l(7); L(8, W.hc); L(9, W.gc); W.s = l(10); L(11, W.slc); W.dusk = l(12);
    const dz = 1 - W.dusk, c = chm * (.25 + .75 * dz), j = .35 + .65 * dz; // chmury zasłaniają słońce: światło robi się rozproszone, ale nie ponure
    if (c > .001) { const M = (o, n) => { q0.copy(CH[n]).multiplyScalar(j); o.lerp(q0, c * .9); }; M(W.G, 1); M(W.H, 2); M(W.go, 3); M(W.las, 4); W.sc.lerp(CH[5], c * .8); W.ch[0] += (CH[6][0] - W.ch[0]) * chm; W.ch[1] += (CH[6][1] - W.ch[1]) * chm; W.ch[2] += (CH[6][2] * j - W.ch[2]) * c; W.h += (CH[7] * (.45 + .55 * dz) - W.h) * c; W.hc.lerp(CH[8], c * dz); W.gc.lerp(CH[9], c * dz); W.s += (CH[10] * j - W.s) * c; W.slc.lerp(CH[11], c * dz); W.dusk = Math.min(1, W.dusk + chm * W.dusk * .5); }
    return W;
  }
  const q0 = new TH.Color();

  // ---------- słońce i księżyc ----------
  // słońce wstaje na wschodzie o 5:30, w południe stoi wysoko od południa i zachodzi na zachodzie o 20:30; w nocy tę samą drogę robi księżyc
  const WS = 5.5, ZA = 20.5, slonce = new TH.Vector3(0, 1, 0), ksiezyc = new TH.Vector3(0, 1, 0), kier = new TH.Vector3(.4, .7, .5); let godz = -1, noc = 0, wys = 1, moc = 0;
  function droga(t, naj, o) { const a = t * PI, e = Math.sin(a) * naj, c = Math.cos(e); return o.set(Math.cos(a) * c, Math.sin(e), (.35 + .65 * Math.sin(a)) * c).normalize(); }
  function idz(h, k) {
    if (godz < 0 || k >= 1) godz = h; else { let d = h - godz; d -= Math.round(d / 24) * 24; godz = ((godz + d * (Math.abs(d) < .08 ? 1 : k)) % 24 + 24) % 24; }
    const g = godz, t = (g - WS) / (ZA - WS); if (t > -.06 && t < 1.06) droga(t, 1.06, slonce); else slonce.set(0, -1, .1).normalize(); const n = ((g - ZA + 24) % 24) / (24 - ZA + WS); droga(cl(n, 0, 1), .92, ksiezyc);
    noc = g >= ZA || g < WS ? 1 : 0; wys = noc ? ksiezyc.y : slonce.y; kier.copy(noc ? ksiezyc : slonce); // przy samym horyzoncie cień byłby nieskończony, więc nisko stojące słońce świeci trochę z góry
    if (kier.y < .2) { const p = Math.hypot(kier.x, kier.z) || 1, q = Math.sqrt(1 - .04) / p; kier.set(kier.x * q, .2, kier.z * q); }
    zmierzch = noc ? ss(.0, .16, ksiezyc.y) : ss(-.02, .12, slonce.y);
  }
  let zmierzch = 1;

  // ---------- lampy ----------
  // wspólne dla wszystkich materiałów: miejsce i zasięg, barwa z siłą, kierunek i szerokość snopa; miejsca liczone względem kamery
  const V4 = n => Array.from({ length: n }, () => new TH.Vector4()), U = { uLP: { value: V4(N) }, uLK: { value: V4(N) }, uLD: { value: V4(N) }, uLN: { value: new TH.Vector2(0, 0) } }; for (let i = 0; i < NC; i++) { U['uLM' + i] = { value: null }; U['uLX' + i] = { value: new TH.Matrix4() }; } if (NC) U.uLC = { value: new TH.Vector4(-1, 0, -1, 0) };
  const f1 = v => v.toFixed(5), GLSL = `uniform vec4 uLP[${N}]; uniform vec4 uLK[${N}]; uniform vec4 uLD[${N}]; uniform vec2 uLN;
${NC ? 'uniform vec4 uLC; ' + Array.from({ length: NC }, (_, i) => `uniform highp sampler2D uLM${i}; uniform highp mat4 uLX${i};`).join(' ') + `
float cienL(highp sampler2D m, vec4 q) { if (q.w <= 0.) return 1.; q.xyz /= q.w; if (q.x < .01 || q.x > .99 || q.y < .01 || q.y > .99 || q.z > 1.) return 1.; q.z -= .0005; const float e = ${f1(1.1 / MAPA)};
  return (step(q.z, unpackRGBAToDepth(texture2D(m, q.xy + vec2(-e, -e)))) + step(q.z, unpackRGBAToDepth(texture2D(m, q.xy + vec2(e, -e)))) + step(q.z, unpackRGBAToDepth(texture2D(m, q.xy + vec2(-e, e)))) + step(q.z, unpackRGBAToDepth(texture2D(m, q.xy + vec2(e, e)))) + step(q.z, unpackRGBAToDepth(texture2D(m, q.xy)))) * .2; }` : ''}
vec3 lampy(vec3 P, vec3 nn) { vec3 s = vec3(0.); if (uLN.x < .5) return s;
  for (int i = 0; i < ${N}; i++) { if (float(i) > uLN.x - .5) break; vec3 L = uLP[i].xyz - P; float d2 = dot(L, L), r = uLP[i].w; if (d2 > r * r || uLK[i].w < .004) continue; L *= inversesqrt(d2 + .0001); float a = 1. - d2 / (r * r); a *= a * uLK[i].w * smoothstep(uLD[i].w, mix(uLD[i].w, 1., .45), dot(-L, uLD[i].xyz)) * clamp(dot(nn, L) * .86 + .14, 0., 1.); if (a < .003) continue;
${Array.from({ length: NC }, (_, i) => `    if (abs(float(i) - uLC.${'xz'[i]}) < .5) a *= mix(1., cienL(uLM${i}, uLX${i} * vec4(P + nn * .05, 1.)), uLC.${'yw'[i]});\n`).join('')}    s += uLK[i].rgb * a; }
  return s * uLN.y; }
`;
  const POZ = 'varying highp vec3 vPL; varying vec3 vNL;\n';
  { const L = TH.ShaderLib.lambert, T = TH.ShaderLib.toon;
    L.vertexShader = POZ + L.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvPL = mvPosition.xyz; vNL = transformedNormal;'); L.fragmentShader = POZ + L.fragmentShader.replace('void main() {', GLSL + 'void main() {').replace('#include <aomap_fragment>', 'reflectedLight.directDiffuse += diffuseColor.rgb * lampy(vPL, normalize(vNL));\n\t#include <aomap_fragment>');
    T.fragmentShader = T.fragmentShader.replace('void main() {', GLSL + 'void main() {').replace('#include <aomap_fragment>', 'reflectedLight.directDiffuse += diffuseColor.rgb * lampy(-vViewPosition, normal);\n\t#include <aomap_fragment>'); }

  let g = null, zT = 0, T = 0, klatka = 0, bezS = 0; const sloty = Array.from({ length: N }, () => ({ z: null, v: 0, cel: 0, p: new TH.Vector3(), d: new TH.Vector3(0, -1, 0), k: new TH.Color(), r: 1, m: 0, sn: -2, c: 0 })), halogeny = [], cienie = [];
  // źródło: { x, y, z, r zasięg, m siła, k barwa, sn cosinus połowy snopa (-2 świeci wszędzie), dx dy dz kierunek, c czy może rzucać cień, id }
  const BL = new Map(), zr = (id, x, y, z, r, m, k, o) => { let q = BL.get(id); if (!q) BL.set(id, q = { id, dx: 0, dy: -1, dz: 0, sn: -2, c: 0 }); q.x = x; q.y = y; q.z = z; q.r = r; q.m = m; q.k = k; if (o) Object.assign(q, o); q.t = T; return q; };
  const LAT = { sn: .1, c: 1 }, KIN = { sn: -.45, c: 0 }, HAL = { sn: .35, c: 1, dy: -.62 }, v1 = new TH.Vector3(), v2 = new TH.Vector3();
  function auta() { // reflektory: jeden szeroki snop z obu lamp, a z tyłu czerwona poświata
    const L = g.traffic(), you = g.you, d = (x, z) => Math.abs(x - you.x) + Math.abs(z - you.z); const daj = (t, moje) => { if (!t.g || !t.g.visible || !moje && d(t.x, t.z) > 62) return; const w = moje ? Podz.swiatla(t) : null, s = Math.sin(t.h), c = Math.cos(t.h), l = t.g.userData.len || 1.9, y = (t.gy ?? t.y ?? World.y(t.x, t.z)) + .85, p = w ? (w[0] + w[1]) / 2 : 1, wd = t.g.userData.two ? .7 : 1; if (p > .05) zr(t, t.x + s * (l + .35), y, t.z + c * (l + .35), 34, 7 * p * wd, '#fff0cc', { sn: .8, c: moje ? 2 : 1, dx: s, dy: -.15, dz: c }); };
    for (const t of L) if (t !== you.car) daj(t, 0); for (const t of City.cops) if (t.pol && t.g) daj(t, 0); if (you.car && !you.car.g.userData.spec.fly) daj(you.car, 1);
  }
  function zbierz() {
    const you = g.you, blisko = (x, z, r = 58) => Math.abs(x - you.x) < r && Math.abs(z - you.z) < r;
    for (const t of World.tiles.values()) { if (Math.abs(t.x - you.x) > 175 || Math.abs(t.z - you.z) > 175) continue; for (const l of t.lights || []) if (blisko(l[0], l[2])) zr(l, l[0], l[1] - .1, l[2], 20, 3.4, l[4] || '#ffc987', LAT); for (const q of t.doors || []) if (blisko(q.x, q.z, 40)) { const s = Math.sin(q.h), c = Math.cos(q.h); zr(q, q.x + s * .75, World.y(q.x, q.z) + 2.35, q.z + c * .75, 9, 1.7, '#ffd08c', KIN); } if (t.fire && blisko(t.fire[0], t.fire[2])) zr(t, t.fire[0], t.fire[1] + 1, t.fire[2], 15, 2.1 + Math.sin(T * 11) * .25 + Math.sin(T * 17.3) * .2, '#ff9440', { c: 1 }); }
    for (const q of [...(Rysunki.swiatla || []), ...(Bud.swiatla || [])]) if (blisko(q[0], q[2])) zr(q[0] + ',' + q[2], q[0], q[1], q[2], 9 + (q[3] || 6) * .8, 1.9, '#ffd9a0', { c: 1 });
    for (let i = halogeny.length; i--;) { const h = halogeny[i]; let p = h.o; while (p.parent) p = p.parent; if (p !== g.S) { if (T - h.t > 20) halogeny.splice(i, 1); continue; } h.t = T; v1.set(0, 4.02, .3).applyMatrix4(h.o.matrixWorld); if (!blisko(v1.x, v1.z)) continue; v2.set(0, 0, 1).transformDirection(h.o.matrixWorld); zr(h, v1.x, v1.y, v1.z, 26, 4, '#f4f6ff', Object.assign(HAL, { dx: v2.x * .78, dz: v2.z * .78 })); }
    if (g.ogien) g.ogien((id, x, y, z, m) => blisko(x, z) && zr(id, x, y, z, 9 + m * 6, 1.5 + m, '#ff8c3a', null)); auta();
  }
  const waga = q => { const you = g.you, dx = q.x - you.x - Math.sin(you.yaw || 0) * 5, dz = q.z - you.z - Math.cos(you.yaw || 0) * 5; return q.c === 2 ? 1e6 : q.m * q.r / (30 + dx * dx + dz * dz); };
  function przydziel(ile) {
    const L = []; for (const [id, q] of BL) if (q.t !== T) BL.delete(id); else { q.w = waga(q); L.push(q); } L.sort((a, b) => b.w - a.w); L.length = Math.min(L.length, ile); const S = new Set(L);
    for (const s of sloty) { s.cel = s.z && S.has(s.z) ? 1 : 0; if (s.cel) S.delete(s.z); } for (const q of S) { const s = sloty.find(s => !s.cel && s.v < .03); if (!s) break; s.z = q; s.cel = 1; s.v = q.c === 2 ? 1 : s.v; s.nowy = 1; }
    // cień dostają te lampy, które najmocniej oświetlają okolicę gracza
    const K = sloty.filter(s => s.cel && s.z.c).sort((a, b) => b.z.w - a.z.w).slice(0, NC); for (const c of cienie) { if (c.s && !K.includes(c.s)) c.cel = 0; else if (c.s) K.splice(K.indexOf(c.s), 1); } for (const c of cienie) if (K.length && (!c.s || !c.cel && c.v < .05)) { c.s = K.shift(); c.z = c.s.z; c.cel = 1; c.v = 0; c.swiezy = 1; }
  }
  // co klatkę: pora dnia, siła lamp i to, które z nich się palą
  function tick(dt, h, k) {
    T += dt; idz(h, k); const cel = ss(.25, .9, dusk.value) * (g.wSrodku() ? 0 : 1); moc += (cel - moc) * Math.min(1, dt * 3); if (moc < .01 && !cel) { if (U.uLN.value.x) { U.uLN.value.set(0, 0); for (const s of sloty) { s.z = null; s.v = s.cel = 0; } for (const c of cienie) { c.s = null; c.v = 0; } BL.clear(); } return; }
    if ((zT -= dt) < 0 || !BL.size) { zT = .16; zbierz(); przydziel(Math.max(3, Math.round(N * cl(Jakosc.q.zasieg, .5, 1)))); } else auta(); // auta jadą, więc ich snopy przesuwają się w każdej klatce
    for (const s of sloty) { s.v += ((s.cel ? 1 : 0) - s.v) * Math.min(1, dt * 5); if (!s.cel && s.v < .03) s.v = 0; const q = s.z; if (!q) continue; s.p.set(q.x, q.y, q.z); s.d.set(q.dx, q.dy, q.dz).normalize(); s.k.set(q.k); s.k.r = Math.pow(s.k.r, 2.2); s.k.g = Math.pow(s.k.g, 2.2); s.k.b = Math.pow(s.k.b, 2.2); s.r = q.r; s.m = q.m; s.sn = q.sn; }
    for (const c of cienie) { if (c.s && c.s.z !== c.z) c.cel = 0; c.v += ((c.cel ? 1 : 0) - c.v) * Math.min(1, dt * 6); if (!c.cel && c.v < .05) { c.v = 0; c.s = null; } }
  }
  // tuż przed rysowaniem: miejsca lamp względem kamery i mapy cieni; zwraca listę świateł, których cienie mają się teraz policzyć
  const ukryte = [];
  function przed(sm, f0, L, scena, cam) {
    if (!g || scena !== g.S || moc < .01) { const v = U.uLN.value.x; U.uLN.value.x = 0; f0.call(sm, L, scena, cam); if (scena === (g && g.S)) return; if (v) przywroc = v; return; }
    let n = 0; const vm = cam.matrixWorldInverse, map = []; sloty.forEach((s, i) => { if (!s.v) return; map[i] = n; v1.copy(s.p).applyMatrix4(vm); U.uLP.value[n].set(v1.x, v1.y, v1.z, s.r); U.uLK.value[n].set(s.k.r, s.k.g, s.k.b, s.m * s.v); v2.copy(s.d).transformDirection(vm); U.uLD.value[n].set(v2.x, v2.y, v2.z, s.sn); n++; }); U.uLN.value.set(n, moc);
    // w nocy cienie księżyca i cienie lamp liczą się na zmianę, więc noc kosztuje tyle co dzień
    klatka++; const chce = sm.needsUpdate, swiezy = cienie.some(c => c.swiezy), slonceT = chce && (NC === 0 || klatka % 2 === 0 || g.wszystko), lampT = NC && (klatka % 2 === 1 || swiezy || g.wszystko);
    if (slonceT) f0.call(sm, L, scena, cam); if (lampT && Jakosc.q.cienie > 1) cienie.forEach((c, i) => { if (!c.s || !c.s.v || !c.v && !c.cel) return; const s = c.s, l = c.l, R = s.r, pion = s.d.y < -.9; l.position.copy(s.p); l.target.position.copy(s.p).add(s.d); l.distance = R; l.angle = pion ? 1.2 : Math.min(1.1, Math.acos(cl(s.sn, -.2, .99)) * 1.04); l.shadow.bias = 0; l.updateMatrixWorld(); l.target.updateMatrixWorld();
      for (const t of World.tiles.values()) for (const o of t.group.children) { const q = o.userData.sphere; if (!q || !o.visible) continue; if (Math.hypot(q.center.x + t.x - s.p.x, q.center.z + t.z - s.p.z) - q.radius > R * .8 || o.userData.small) { o.visible = false; ukryte.push(o); } }
      sm.needsUpdate = true; f0.call(sm, [l], scena, cam); for (const o of ukryte) o.visible = true; ukryte.length = 0; c.swiezy = 0; });
    sm.needsUpdate = false; if (NC) { const C = U.uLC.value; cienie.forEach((c, i) => { const on = c.s && c.l.shadow.map && !c.swiezy && Jakosc.q.cienie > 1; C.setComponent(i * 2, on ? map[sloty.indexOf(c.s)] ?? -1 : -1); C.setComponent(i * 2 + 1, on ? c.v : 0); U['uLM' + i].value = c.l.shadow.map ? c.l.shadow.map.texture : null; U['uLX' + i].value.multiplyMatrices(c.l.shadow.matrix, cam.matrixWorld); }); }
  }
  let przywroc = 0;

  // kierunkowe światło idzie za graczem; jego mapa cieni przesuwa się o całe punkty, żeby krawędzie cieni nie drżały
  const r1 = new TH.Vector3(), r2 = new TH.Vector3(), UP = new TH.Vector3(0, 1, 0);
  function ustawSlonce(sun, x, z, yaw) { const c = sun.shadow.camera, px = (c.right - c.left) / sun.shadow.mapSize.x, w = 12; x += Math.sin(yaw) * w; z += Math.cos(yaw) * w; const y = World.y(x, z); r1.crossVectors(UP, kier).normalize(); r2.crossVectors(kier, r1); v1.set(x, y, z); const a = v1.dot(r1), b = v1.dot(r2); v1.addScaledVector(r1, Math.round(a / px) * px - a).addScaledVector(r2, Math.round(b / px) * px - b); sun.target.position.copy(v1); sun.position.copy(v1).addScaledVector(kier, 90); }
  return {
    U, D, barwy, W, tick, przed, ustawSlonce, N, NC, halogeny, sloty, cienie, zrodla: BL, get kier() { return kier; }, get slonce() { return slonce; }, get ksiezyc() { return ksiezyc; }, get noc() { return noc; }, get moc() { return moc; }, get zmierzch() { return zmierzch; }, get godz() { return godz; }, halogen(o) { halogeny.push({ o, t: T }); return o; },
    set wszystko(v) { if (g) g.wszystko = v; }, init(G) { g = G; for (let i = 0; i < NC; i++) { const l = new TH.SpotLight(0xffffff, 1, 18, 1.2); l.castShadow = true; l.shadow.mapSize.set(MAPA, MAPA); l.shadow.camera.near = .4; cienie.push({ l, s: null, z: null, v: 0, cel: 0 }); } }
  };
})();
