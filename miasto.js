// Życie San Ventury: auta na pasach, światła, przechodnie na chodnikach i pasach, ludzie na plaży i ławkach,
// auta przy krawężnikach oraz wejścia do budynków. Mapę ulic i chodników podaje ventura/dane.js.
const Miasto = (() => {
  const TH = window.THREE, V = VENTURA, OX = Ventura.OX, OZ = Ventura.OZ, PI = Math.PI, cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), los = a => a[Math.random() * a.length | 0], kat = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  let g = null, you = null, S = null;

  // ---------- pasy ruchu ----------
  const seg = V.odcinki.map(o => { const L = [0]; for (let k = 1; k < o.p.length; k++) L.push(L[k - 1] + Math.hypot(o.p[k][0] - o.p[k - 1][0], o.p[k][2] - o.p[k - 1][2])); return { a: o.a, b: o.b, P: o.p, L, dl: L[L.length - 1], hw: o.hw, n: o.n, v: o.v, m: o.p[o.p.length >> 1], sz: L[L.length - 1] / 2 }; }), wyj = V.wezly.map(() => []);
  seg.forEach((s, i) => { wyj[s.a].push([i, 1]); wyj[s.b].push([i, -1]); });
  // punkt na pasie: d metrów od wjazdu na odcinek, jedziemy prawą stroną
  function pkt(i, kie, pas, d) {
    const s = seg[i], t = cl(kie > 0 ? d : s.dl - d, 0, s.dl), L = s.L, P = s.P; let a = 0, b = L.length - 1; while (b - a > 1) { const m = a + b >> 1; if (L[m] <= t) a = m; else b = m; }
    const w = (t - L[a]) / Math.max(1e-3, L[b] - L[a]), k0 = Math.max(0, a - 1), k1 = Math.min(P.length - 1, b + 1); let dx = (P[b][0] - P[k0][0]) * (1 - w) + (P[k1][0] - P[a][0]) * w, dz = (P[b][2] - P[k0][2]) * (1 - w) + (P[k1][2] - P[a][2]) * w; const l = Math.hypot(dx, dz) || 1; dx *= kie / l; dz *= kie / l;
    const of = s.hw < 5 ? 2.05 : s.n === 1 ? 2 : pas ? 5.1 : 1.95; return [P[a][0] + (P[b][0] - P[a][0]) * w - dz * of + OX, P[a][2] + (P[b][2] - P[a][2]) * w + dx * of + OZ, dx, dz];
  }
  // dopisuje autu dalszą drogę: resztę odcinka, łuk na skrzyżowaniu i wjazd w następną ulicę
  function plan(t) {
    const q = t.vt, s = seg[q.s], kr = s.P.length > 2 ? 5 : 9; for (let d = q.d + kr; d < s.dl - 2; d += kr) { const p = pkt(q.s, q.k, q.p, d); t.p.push([p[0], p[1]]); }
    const A = pkt(q.s, q.k, q.p, s.dl), w = q.k > 0 ? s.b : s.a, L = wyj[w].filter(e => e[0] !== q.s), prosto = L.filter(e => { const b = pkt(e[0], e[1], 0, 0); return b[2] * A[2] + b[3] * A[3] > .7; }); let n = prosto.length && Math.random() < .45 ? los(prosto) : los(L.length ? L : wyj[w]);
    if (t.cel6 && L.length) { let bd = 1e9; for (const e of L) { const s2 = seg[e[0]], k = V.wezly[e[1] > 0 ? s2.b : s2.a], d = Math.hypot(k[0] + OX - t.cel6[0], k[2] + OZ - t.cel6[1]); if (d < bd) { bd = d; n = e; } } }
    const b0 = pkt(n[0], n[1], 0, 0), krz = A[2] * b0[3] - A[3] * b0[2], typ = Math.abs(krz) < .5 ? 'P' : krz > 0 ? 'R' : 'L', p2 = seg[n[0]].n < 2 ? 0 : typ === 'R' ? 1 : typ === 'L' ? 0 : q.p, B = pkt(n[0], n[1], p2, 0);
    // punkt, w którym przecinają się oba pasy, prowadzi łuk
    let M; if (typ === 'P') M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; else { const u = ((B[0] - A[0]) * B[3] - (B[1] - A[1]) * B[2]) / (A[2] * B[3] - A[3] * B[2]); M = [A[0] + A[2] * u, A[1] + A[3] * u]; }
    for (let k = 0; k <= 8; k++) { const v = k / 8, r = 1 - v; t.p.push([r * r * A[0] + 2 * r * v * M[0] + v * v * B[0], r * r * A[1] + 2 * r * v * M[1] + v * v * B[1]]); }
    (q.kol = q.kol || []).push([w, typ]); if (q.kol.length > 5) q.kol.shift(); q.s = n[0]; q.k = n[1]; q.p = p2; q.d = 0;
  }
  // nowe auto rusza tam, gdzie gracz tego nie widzi
  function start(mn = 60, mx = 215) {
    const X = you.x - OX, Z = you.z - OZ, BL = []; for (let i = 0; i < seg.length; i++) if (Math.hypot(seg[i].m[0] - X, seg[i].m[2] - Z) - seg[i].sz < mx) BL.push(i); if (!BL.length) return null;
    for (let i = 0; i < 26; i++) { const s = los(BL), k = Math.random() < .5 ? 1 : -1, p = Math.random() * seg[s].n | 0, d = rnd(3, Math.max(4, seg[s].dl - 16)), q = pkt(s, k, p, d), e = Math.hypot(q[0] - you.x, q[1] - you.z); if (e < mn || e > mx || e < 120 && !g.kryte(q[0], q[1])) continue; if (g.traffic.some(t => Math.hypot(t.x - q[0], t.z - q[1]) < 15) || g.rides.some(t => Math.hypot(t.x - q[0], t.z - q[1]) < 7)) continue; return { x: q[0], z: q[1], h: Math.atan2(q[2], q[3]), vt: { s, k, p, d } }; } return null;
  }
  // droga za graczem albo przed nim, używana przez pościgi i zlecenia
  function blisko(x, z, od, do_) { let b = null, bd = 1e9; for (let s = 0; s < seg.length; s++) for (let d = 2; d < seg[s].dl; d += 12) { const k = Math.random() < .5 ? 1 : -1, q = pkt(s, k, 0, d), e = Math.hypot(q[0] - x, q[1] - z), w = e < od ? od - e + 40 : e > do_ ? e - do_ : Math.random() * 20; if (w < bd) { bd = w; b = { x: q[0], z: q[1], h: Math.atan2(q[2], q[3]), vt: { s, k, p: 0, d } }; } } return b; }
  const ileAut = () => Math.round((Jakosc.q.zasieg >= 1 ? 15 : Jakosc.q.zasieg >= .8 ? 12 : 8) * cl(Swiat.ruch(), .25, 1.35));

  // co jest przed autem: światła, pasy z pieszym, skrzyżowanie. Zwraca { gap, wez, skret }
  const ODP = { gap: 99, wez: 99, skret: '', sw: false };
  function przed(t, fx, fz, L) {
    const o = ODP; o.gap = 99; o.wez = 99; o.skret = ''; o.sw = false; const X = t.x - OX, Z = t.z - OZ, os = Math.abs(fx) > Math.abs(fz); if (Math.max(Math.abs(fx), Math.abs(fz)) < .75) return o; let n = null, a = 0;
    for (const w of V.wezly) { const dx = w[0] - X, dz = w[2] - Z, q = dx * fx + dz * fz; if (q < 1 || q > 52 || Math.abs(dx * fz - dz * fx) > 7) continue; if (!n || q < a) { n = w; a = q; } } if (!n) return o;
    const hd = os ? n[3] : n[4], stop = a - hd - 10.4 - L; o.wez = a; const kol = t.vt && t.vt.kol; if (kol) for (let i = 0; i < kol.length; i++) if (kol[i][0] === n.nr) { o.skret = kol[i][1]; break; } o.sw = n.sw;
    if (n.sw) { const c = Light.car(os ? 1 : 0); if (c !== 'g' && stop > -.8 && (c !== 'y' || t.v * t.v / 9 < stop + 1)) o.gap = Math.max(0, stop); }
    else if (stop > -.6 && a < 40) { for (const r of g.traffic) if (r !== t && Math.abs(r.x - OX - n[0]) < n[3] + 1.5 && Math.abs(r.z - OZ - n[2]) < n[4] + 1.5 && Math.abs(Math.cos(r.h - t.h)) < .8) { o.gap = Math.max(0, stop); break; } }
    // w lewo skręcamy dopiero wtedy, gdy z naprzeciwka nic nie jedzie
    if (o.skret === 'L' && a < hd + 7 && a > 2 && t.v < 7) for (const r of g.traffic) { if (r === t || r.v < 1.5 || Math.cos(r.h - t.h) > -.7) continue; const q = (r.x - t.x) * fx + (r.z - t.z) * fz, l = Math.abs((r.x - t.x) * fz - (r.z - t.z) * fx); if (q > 4 && q < 30 && l < 9 && !(r.vt && r.vt.kol && r.vt.kol.some(k => k[0] === n.nr && k[1] === 'L'))) { o.gap = Math.min(o.gap, Math.max(0, a - 3.2 - L)); break; } }
    // pieszy przy pasach bez świateł ma pierwszeństwo
    if (!n.sw) for (const p of piesi) if (p.want && !p.down) { const q = (p.want[0] - t.x) * fx + (p.want[1] - t.z) * fz; if (q > 2.5 && q < 30 && Math.abs((p.want[0] - t.x) * fz - (p.want[1] - t.z) * fx) < 7 && t.v * t.v / 14 < q - 3 - L) o.gap = Math.min(o.gap, Math.max(0, q - 3.4 - L)); }
    return o;
  }
  // auto leży na jezdni także na wzniesieniu: przód i tył mają własną wysokość
  function poloz(o, x, z, h, L = 1.6) { const s = Math.sin(h), c = Math.cos(h), a = World.y(x + s * L, z + c * L), b = World.y(x - s * L, z - c * L); o.position.set(x, (a + b) / 2, z); o.rotation.order = 'YXZ'; o.rotation.set(-Math.atan2(a - b, L * 2), h, 0); }

  // ---------- sygnalizatory ----------
  let lampy = null, stan = ''; const KOL = [[.95, .07, .04], [1, .55, .03], [.06, .95, .3]], ZGAS = [[.12, .02, .02], [.12, .08, .01], [.01, .09, .03]];
  function sygnaly() {
    if (!Ventura.gotowe) return; if (!lampy) { const ile = V.swiatla.reduce((a, s) => a + s.g.length * 3, 0); const kr = new TH.SphereGeometry(.13, 8, 2, 0, PI * 2, 0, PI * .5); kr.rotateX(PI / 2); lampy = new TH.InstancedMesh(kr, new TH.MeshBasicMaterial({ color: 0xffffff }), ile); const m = new TH.Matrix4(); let i = 0; for (const s of V.swiatla) for (const q of s.g) for (let k = 0; k < 3; k++) lampy.setMatrixAt(i++, m.makeRotationY(q[3]).setPosition(q[0] + OX, q[1] + .98 - k * .38, q[2] + OZ)); lampy.frustumCulled = false; lampy.name = 'sygnaly'; S.add(lampy); stan = ''; }
    lampy.visible = Ventura.wlaczone; if (!lampy.visible) return; const a = Light.car(0), b = Light.car(1); if (a + b === stan) return; stan = a + b; const c = new TH.Color(); let i = 0; for (const s of V.swiatla) for (const q of s.g) { const w = q[4] ? b : a; for (let k = 0; k < 3; k++) lampy.setColorAt(i++, c.setRGB(...((k === 0 ? w[0] === 'r' : k === 1 ? w === 'y' || w === 'ry' : w === 'g') ? KOL : ZGAS)[k])); } lampy.instanceColor.needsUpdate = true;
  }

  // ---------- chodniki ----------
  // punkty chodnika i ich sąsiedzi: [punkt, oś ulicy do przejścia albo -1, skrzyżowanie]; WB to numer kwartału punktu (-1: promenada)
  const W = [], SA = [], WK = []; let ileK = 0;
  { const ln = (a, b, o, w) => { (SA[a] = SA[a] || []).push([b, o, w]); (SA[b] = SA[b] || []).push([a, o, w]); }, OB = V.kwartaly.map(q => { const a = 1.9, c = 4.3, [x0, z0, x1, z1] = q; return [[x0 + c, z0 + a], [x1 - c, z0 + a], [x1 - a, z0 + c], [x1 - a, z1 - c], [x1 - c, z1 - a], [x0 + c, z1 - a], [x0 + a, z1 - c], [x0 + a, z0 + c]]; }), prom = [], lacz = [];
    // koniec pasów trafia na róg kwartału albo, przy skrzyżowaniu typu T, w środek dłuższego boku: wtedy dokładamy tam punkt
    const punkt = (x, z) => { if (z > 0) { let p = prom.find(q => Math.abs(q[0] - x) < 1); if (!p) prom.push(p = [x, 10.6]); return p; } const q = Ventura.kwartal(x, z); if (!q) return null; const L = OB[q.nr]; let b = L.find(p => Math.hypot(p[0] - x, p[1] - z) < 1.2); if (b) return b; let n = 0, nd = 1e9; for (let i = 0; i < L.length; i++) { const p = L[i], r = L[(i + 1) % L.length], dx = r[0] - p[0], dz = r[1] - p[1], l = dx * dx + dz * dz || 1, u = cl(((x - p[0]) * dx + (z - p[1]) * dz) / l, 0, 1), d = Math.hypot(p[0] + dx * u - x, p[1] + dz * u - z); if (d < nd) { nd = d; n = i; } } if (nd > 1.5) return null; L.splice(n + 1, 0, b = [x, z]); return b; };
    V.wezly.forEach((n, w) => { for (const [f, ax, az] of [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]]) { if (!(n.zb & f)) continue; const cx = n[0] + ax * (n[3] + 7.2), cz = n[2] + az * (n[4] + 7.2), s = (ax ? n[4] : n[3]) + 1.9, A = ax ? punkt(cx, cz - s) : punkt(cx - s, cz), B = ax ? punkt(cx, cz + s) : punkt(cx + s, cz); if (A && B) lacz.push([A, B, ax ? 1 : 0, w]); } });
    const nrP = new Map(); OB.forEach((L, k) => { const n0 = W.length; L.forEach((p, i) => { nrP.set(p, W.length); W.push([p[0] + OX, p[1] + OZ]); WK.push(k); }); for (let i = 0; i < L.length; i++) ln(n0 + i, n0 + (i + 1) % L.length, -1, -1); }); ileK = W.length;
    prom.sort((a, b) => a[0] - b[0]); let pop = -1; for (const p of prom) { nrP.set(p, W.length); W.push([p[0] + OX, p[1] + OZ]); WK.push(-1); if (pop >= 0) ln(pop, W.length - 1, -1, -1); pop = W.length - 1; } for (const [A, B, o, w] of lacz) ln(nrP.get(A), nrP.get(B), o, w); }
  const srodek = V.kwartaly.map(q => [(q[0] + q[2]) / 2 + OX, (q[1] + q[3]) / 2 + OZ]);
  // długie boki dużych kwartałów: do którego boku należy punkt i w którą stronę są domy
  const doDomow = (a, x, z) => { const q = V.kwartaly[WK[a]], X = x - OX, Z = z - OZ, d = [X - q[0], q[2] - X, Z - q[1], q[3] - Z], m = Math.min(...d), i = d.indexOf(m), s = [...d].sort((a, b) => a - b); if (s[1] - s[0] < 3) { const c = [(q[0] + q[2]) / 2 - X, (q[1] + q[3]) / 2 - Z], l = Math.hypot(...c) || 1; return [c[0] / l, c[1] / l]; } return [[1, 0], [-1, 0], [0, 1], [0, -1]][i]; };
  const piesi = []; let pt = 0, nr = 0;
  const MOWA = ['Ładny dziś dzień, prawda?', 'Idę na promenadę popatrzeć na morze.', 'Lody na promenadzie są najlepsze.', 'Z wieży zegarowej słychać dzwon co godzinę.', 'Wieczorem na molo świeci diabelski młyn.', 'Śpieszę się do pracy!', 'W parku pachnie kwiatami.', 'Uważaj na auta!', 'Lubię to miasto.', 'Na wzgórzach jest jezioro. Byłeś tam?'], IMIONA = ['Pani Ola', 'Pan Staś', 'Ania', 'Franek', 'Maciek', 'Julka', 'Pan Wojtek', 'Kacper', 'Pani Zofia', 'Tosia', 'Pan Edek', 'Nela', 'Babcia Hela', 'Antek', 'Pani Kasia', 'Pan Leszek', 'Maja', 'Dziadek Henio', 'Pani Gosia', 'Tymek', 'Pola', 'Pan Rysiek'];
  const D = (x, z) => Math.hypot(x - you.x, z - you.z);
  // odsunięcie od linii chodnika w stronę domów (przy promenadzie w stronę morza)
  function bok(m) { if (m.os >= 0) { const a = W[m.a], b = W[m.b], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * (m.bok - .4) * 1.5, (b[0] - a[0]) / l * (m.bok - .4) * 1.5]; } const c = W[m.a][0] + (W[m.b][0] - W[m.a][0]) * m.t, e = W[m.a][1] + (W[m.b][1] - W[m.a][1]) * m.t; if (m.a >= ileK) return [0, 1 + m.bok * .3]; const s = doDomow(m.a, c, e), w = m.bok * (s[0] && s[1] ? .4 : 1); return [s[0] * w, s[1] * w]; }
  const miejsce = m => { const a = W[m.a], b = W[m.b], o = bok(m); return [a[0] + (b[0] - a[0]) * m.t + o[0], a[1] + (b[1] - a[1]) * m.t + o[1]]; };
  let okol = [], okX = 1e9, okZ = 1e9; const okolica = () => { if (Math.hypot(you.x - okX, you.z - okZ) > 12) { okX = you.x; okZ = you.z; okol = []; for (let i = 0; i < W.length; i++) if (Math.hypot(W[i][0] - okX, W[i][1] - okZ) < 175) okol.push(i); } return okol; };
  function nowyTor(blisko) { const O = okolica(); if (!O.length) return null; for (let i = 0; i < 30; i++) { const a = los(O), q = los(SA[a]); if (q[1] >= 0) continue; const m = { a, b: q[0], os: -1, sk: -1, t: Math.random(), bok: rnd(0, 1), st: 'idzie' }, p = miejsce(m), d = D(p[0], p[1]); if (d < (blisko ? 7 : 16) || d > (i < 18 ? 74 : 112) || !blisko && d < 95 && !g.kryte(p[0], p[1])) continue; if (piesi.some(n => Math.hypot(n.x - p[0], n.z - p[1]) < 2.5)) continue; m.p = p; return m; } return null; }
  function nowyPieszy(blisko) { const m = nowyTor(blisko); if (!m) return; const nm = IMIONA[nr++ % IMIONA.length], n = g.person(someone(Math.random, nm), m.p[0], m.p[1], nm, [los(MOWA), los(MOWA)]); n.mia = m; n.sp = rnd(1.35, 1.95); n.h = rnd(0, 6); g.npcs.push(n); piesi.push(n); return n; }
  function zabierz(n) { S.remove(n.g); piesi.splice(piesi.indexOf(n), 1); const i = g.npcs.indexOf(n); if (i >= 0) g.npcs.splice(i, 1); }
  function dalej(n, m) { const pop = m.a; m.a = m.b; m.t = 0; const L = SA[m.a].filter(q => q[0] !== pop), q = los(L.length ? L : SA[m.a]); m.b = q[0]; m.os = q[1]; m.sk = q[2]; }
  function wolno(n, m) { const w = V.wezly[m.sk]; if (w && w.sw) return Light.walk(m.os) === 'g'; const c = n.want; return !g.traffic.concat(you.car ? [you.car] : []).some(o => { const v = Math.abs(o.v || 0); if (v < 1.2) return false; const dx = c[0] - o.x, dz = c[1] - o.z, a = dx * Math.sin(o.h) + dz * Math.cos(o.h), e = Math.abs(dx * Math.cos(o.h) - dz * Math.sin(o.h)); return a > -2 && a < 4 + v * 2.2 && e < 7.5; }); }
  // jeden przechodzień; zwraca true, gdy sam się nim zajął
  function krok(n, dt) {
    const m = n.mia, near = D(n.x, n.z); let v = 0, how = null; n.g.visible = near < 125; if (n.u) n.u.talk = 0; if (m.st === 'usiadl') { n.on = n.want = null; if (near < 95) { n.x = m.x; n.z = m.z; n.h = n.rh = m.h; g.pose(n, 0, m.y, dt, m.how || 'sit'); if (near < 3 && (m.mt || 0) < g.T && !you.car) { m.mt = g.T + 40; Glosy.mow(n, 'czesc'); } } return true; }
    if (m.st === 'wchodzi' || m.st === 'wychodzi') { if (Drzwi.przejdz(n, m.o, dt, m.st === 'wchodzi')) { if (m.st === 'wchodzi') { m.st = 'srodek'; m.cz = rnd(9, 28); n.g.visible = false; } else { m.st = 'idzie'; } } return true; }
    if (m.st === 'srodek') { n.g.visible = false; if ((m.cz -= dt) < 0) { m.st = 'wychodzi'; n.g.visible = true; } return true; }
    if (n.talk > g.T) { n.h = Math.atan2(you.x - n.x, you.z - n.z); how = 'wave'; }
    else if (n.gawk > 0) { n.gawk -= dt; }
    else if (m.st === 'gada') { const o = m.o; n.h = Math.atan2(o.x - n.x, o.z - n.z); if (n.u) n.u.talk = (g.T + (m.ja ? 0 : 1.6)) % 3.2 < 1.6; how = n.u && n.u.talk && g.T % 5 < 1.1 ? 'wave' : null; if ((m.cz -= dt) < 0 || o.down) { m.st = 'idzie'; m.no = g.T + 30; } }
    else if (m.st === 'do') { const dx = m.o.x - n.x, dz = m.o.z - n.z, q = Math.hypot(dx, dz); v = n.sp; if (q < .5) m.st = 'wchodzi'; else { n.h = Math.atan2(dx, dz); const k = Math.min(q, v * dt); n.x += dx / q * k; n.z += dz / q * k; } if ((m.cz -= dt) < 0) m.st = 'idzie'; }
    else {
      const A = W[m.a], B = W[m.b], dl = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, wej = m.os >= 0 && m.t * dl < 1.1; n.on = m.os >= 0 && m.t * dl > 1.2 && (1 - m.t) * dl > 1; n.want = m.os >= 0 && !n.on && wej ? [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, m.os] : null; const stoi = wej && !wolno(n, m); m.v = (m.v ?? n.sp) + cl((stoi ? 0 : n.sp * (m.os >= 0 ? 1.25 : 1) * (Pogoda.s.opad > .3 ? 1.35 : 1)) - (m.v ?? n.sp), -5 * dt, 4 * dt); v = m.v;
      if (stoi) { n.h += kat(Math.atan2(B[0] - A[0], B[1] - A[1]) + Math.sin(g.T * 1.1 + n.sp * 9) * .6, n.h) * Math.min(1, dt * 4); }
      if (v > .05) { m.t += v * dt / dl; if (m.t >= 1) dalej(n, m); const [x, z] = miejsce(m); let dx = x - n.x, dz = z - n.z; const q = Math.hypot(dx, dz), k = Math.min(q, (v + .7) * dt); if (q > .02) { n.h += kat(Math.atan2(dx, dz), n.h) * Math.min(1, dt * 8); n.x += dx / q * k; n.z += dz / q * k; } if (q > 3.5) m.t = Math.max(0, m.t - v * dt / dl); }
      // nie wchodzi na gracza ani na innych ludzi
      if (near < .8 && !you.car && Math.abs(you.y) < 1.4) { const q = near || .01; n.x = you.x + (n.x - you.x) / q * .8; n.z = you.z + (n.z - you.z) / q * .8; }
      if (near < 70 && (m.os < 0 || stoi)) for (const o of piesi) { if (o === n || Math.abs(o.x - n.x) > .75 || Math.abs(o.z - n.z) > .75 || !o.g.visible) continue; const e = Math.hypot(o.x - n.x, o.z - n.z) || .01; if (e < .72) { n.x += (n.x - o.x) / e * (.72 - e) * .5; n.z += (n.z - o.z) / e * (.72 - e) * .5; m.bok = cl(m.bok + (m.bok >= (o.mia.bok ?? .5) ? .4 : -.4) * dt, 0, 1.05); } }
      if (m.os < 0 && near < 60 && (m.no || 0) < g.T && Math.random() < dt * .3) { const o = piesi.find(o => o !== n && !o.down && o.mia.st === 'idzie' && o.mia.os < 0 && !(o.mia.no > g.T) && Math.hypot(o.x - n.x, o.z - n.z) < 2.6 && Math.hypot(o.x - n.x, o.z - n.z) > .9); if (o) { const cz = rnd(4, 9); Object.assign(m, { st: 'gada', o, ja: 1, cz }); Object.assign(o.mia, { st: 'gada', o: n, ja: 0, cz }); if (near < 22) Glosy.mow(n, 'czesc'); } }
      // czasem ktoś wchodzi do sklepu, obok którego przechodzi
      if (m.os < 0 && near < 90 && (m.dr || 0) < g.T) { m.dr = g.T + 1.2; if (Math.random() < .16) { const T = World.tile(n.x, n.z), o = T && T.doors.find(o => o.mia && Math.hypot(o.x - n.x, o.z - n.z) < 5.5); if (o && Math.abs(Math.sin(o.h) * (n.x - o.x) + Math.cos(o.h) * (n.z - o.z)) > .4) { m.st = 'do'; m.o = o; m.cz = 7; } } }
    }
    if (n.g.visible) g.pose(n, how ? 0 : v, World.y(n.x, n.z), dt, how); return true;
  }

  // ---------- rzeczy na kawałku świata: wejścia, auta przy krawężnikach, ludzie na plaży i ławkach ----------
  const WN = { KOMENDA: 'KOMENDA', SZPITAL: 'SZPITAL', POCZTA: 'POCZTA', 'SZKOŁA': 'SZKOŁA', 'SALON AUT': 'SALON AUT', 'SIŁOWNIA': 'SIŁOWNIA', FRYZJER: 'FRYZJER', PIEKARNIA: 'PIEKARNIA', MODA: 'ODZIEŻ', WARSZTAT: 'LAKIERNIA', 'KSIĄŻKI': 'BIBLIOTEKA', CUKIERNIA: 'cukiernia', SKLEP: 'SKLEP', WARZYWA: 'SKLEP', APTEKA: 'SKLEP', KWIATY: 'SKLEP', ZABAWKI: 'SKLEP', MUZYKA: 'SKLEP', 'PŁYTY': 'SKLEP', ZEGARKI: 'SKLEP', OPTYK: 'SKLEP', ROWERY: 'SKLEP', HERBATA: 'cukiernia', KAWA: 'cukiernia', 'KAWIARNIA MEWA': 'cukiernia', LODY: 'cukiernia', 'WATA CUKROWA': 'cukiernia', SOKI: 'cukiernia', PIZZA: 'PIEKARNIA', BURGERY: 'PIEKARNIA', TACOS: 'PIEKARNIA', PASTA: 'PIEKARNIA', 'RYBY I FRYTKI': 'PIEKARNIA', ARKADA: 'KLUB', 'BAR SURFER': 'KLUB', TEATR: 'KLUB', 'KINO MEWA': 'KLUB', 'RADIO MEWA': 'POCZTA', MUZEUM: 'BIBLIOTEKA', GALERIA: 'BIBLIOTEKA', RATUSZ: 'NIERUCHOMOŚCI', 'BANK VENTURA': 'NIERUCHOMOŚCI', 'HOTEL PALMA': 'NIERUCHOMOŚCI', 'HOTEL MEWA': 'NIERUCHOMOŚCI', BIURA: 'NIERUCHOMOŚCI', 'WIEŻA VENTURA': 'NIERUCHOMOŚCI', TELEWIZJA: 'POCZTA', KLINIKA: 'SZPITAL', RESTAURACJA: 'PIEKARNIA', KEBAB: 'PIEKARNIA', SUSHI: 'PIEKARNIA', RAMEN: 'PIEKARNIA', BISTRO: 'PIEKARNIA', PIEROGI: 'PIEKARNIA', 'NALEŚNIKI': 'cukiernia', 'PĄCZKI': 'cukiernia', LODZIARNIA: 'cukiernia', DELIKATESY: 'SKLEP', MEBLE: 'SKLEP', ELEKTRONIKA: 'SKLEP', PRALNIA: 'SKLEP', KRAWIEC: 'ODZIEŻ', ANTYKI: 'SKLEP', ZOOLOGICZNY: 'SKLEP', SPORT: 'SIŁOWNIA', MAGAZYN: 'POCZTA', 'ELEKTROCIEPŁOWNIA': 'POCZTA', PALIWO: 'SKLEP', MYJNIA: 'LAKIERNIA', 'STRAŻ POŻARNA': 'KOMENDA', 'GALERIA VENTURA': 'ODZIEŻ' };
  const nazwa = s => { const m = s.toLowerCase(); return m[0].toUpperCase() + m.slice(1).replace(/ (mewa|ventura|palma|surfer)/g, (_, q) => ' ' + q[0].toUpperCase() + q.slice(1)); };
  const PLAZA = ['Woda jest dzisiaj cieplutka!', 'Nie zapomnij o kremie z filtrem.', 'Zbudujemy zamek z piasku?', 'Ratownik pilnuje, więc jest bezpiecznie.', 'Kąpiemy się tylko tam, gdzie jest ratownik.'];
  function* kafel(t, B) {
    const X = t.x - OX, Z = t.z - OZ, moje = (x, z) => x >= X - 112 && x < X + 112 && z >= Z - 112 && z < Z + 112, r = seeded(t.i * 7919 + t.j * 104729 + 11);
    for (const [n, x, y, z, h] of V.drzwi) if (moje(x, z)) { B.door(WN[n] || 'SKLEP', x - X, z - Z, h, nazwa(n)); t.doors[t.doors.length - 1].mia = 1; } for (const [x, y, z, h] of V.domy) if (moje(x, z)) { B.door(x === DOM[0] && z === DOM[2] ? 'moj' : 'dom', x - X, z - Z, h); if (x === DOM[0] && z === DOM[2]) t.doors[t.doors.length - 1].nm = 'Twój dom'; else t.doors[t.doors.length - 1].mia = 1; } if (moje(PRZYST[0][0] - OX, PRZYST[0][1] - OZ)) B.put('przystanek', PRZYST[0][0] - t.x, PRZYST[0][1] - t.z, PI, 1, 0); yield;
    const ile = Jakosc.q.zasieg >= 1 ? .42 : .26; for (const [x, y, z, h] of V.parking) if (moje(x, z) && r() < ile) { const [k, c] = Auta.losowe(); B.ride(k, c, x - X, z - Z, h); yield; }
    const sl = Jakosc.q.zasieg >= 1 ? 1 : .55; let n = 0; for (const [x, y, z, h] of V.lawki) if (moje(x, z) && r() < .34 * sl && n < 5) { n++; siedzi(B, x + Math.cos(h) * (r() < .5 ? .42 : -.42), z - Math.sin(h) * .42 * (r() < .5 ? 1 : -1), y, h, r); yield; }
    let p = 0; for (const [x, y, z] of V.lezaki) if (moje(x, z) && r() < .06 * sl && p < 6) { p++; B.person(x - X + 1.6 + r(), z - Z + .8 + r(), [PLAZA[r() * PLAZA.length | 0], PLAZA[r() * PLAZA.length | 0]]); yield; }
  }
  function siedzi(B, x, z, y, h, r) { const n = B.person(x + OX - B.X, z + OZ - B.Z, [MOWA[r() * MOWA.length | 0], MOWA[r() * MOWA.length | 0]]); n.mia = { st: 'usiadl', x: x + OX, z: z + OZ, y: World.y(x + OX, z + OZ) - .12, h }; }


  // ---------- mapa i trasy ----------
  const obr = new Image(); obr.src = 'ventura/mapa.webp'; const WB = V.wezly.map(w => [w[0] + OX, w[2] + OZ]), nrW = new Map(WB.map((p, i) => [p[0] + ',' + p[1], i])), KM = Ventura.KX, KN = Ventura.KZ;
  // rysuje całą krainę w układzie świata; jeden punkt obrazka to jeden metr
  function naMapie(c) { c.fillStyle = '#2479aa'; c.fillRect(KM[0] - 160, KN[0] - 160, KM[1] - KM[0] + 320, KN[1] - KN[0] + 460); const [px, pz, nx, nz] = V.pole; if (obr.complete && obr.naturalWidth) c.drawImage(obr, OX + px, OZ + pz, nx, nz); }
  // najbliższe miejsce na jezdni: numer ulicy i metry od jej początku
  function naUlicy(x, z) { x -= OX; z -= OZ; let b = null; for (let i = 0; i < seg.length; i++) { const P = seg[i].P; for (let k = 1; k < P.length; k++) { const a = P[k - 1], e = P[k], dx = e[0] - a[0], dz = e[2] - a[2], l2 = dx * dx + dz * dz || 1, t = cl(((x - a[0]) * dx + (z - a[2]) * dz) / l2, 0, 1), X = a[0] + dx * t, Z = a[2] + dz * t, d = Math.hypot(X - x, Z - z); if (!b || d < b.d) b = { d, i, m: seg[i].L[k - 1] + Math.sqrt(l2) * t, q: [X + OX, Z + OZ] }; } } return b; }
  const zaczep = (x, z) => { const u = naUlicy(x, z), s = seg[u.i]; return { q: u.q, L: [WB[s.a], WB[s.b]], u }; }, obok = p => wyj[nrW.get(p[0] + ',' + p[1])].map(([i, k]) => WB[k > 0 ? seg[i].b : seg[i].a]);
  // dokłada punkty łuku, żeby linia trasy szła po krętej drodze, a nie na skróty
  function luki(P) { const O = [P[0]]; for (let n = 1; n < P.length; n++) { const a = O[O.length - 1], b = P[n], A = nrW.get(a[0] + ',' + a[1]), B = nrW.get(b[0] + ',' + b[1]), od = (i, m0, m1) => { const s = seg[i]; if (s.P.length < 3) return; const L = []; s.L.forEach((m, k) => { if (m > Math.min(m0, m1) + 2 && m < Math.max(m0, m1) - 2) L.push([s.P[k][0] + OX, s.P[k][2] + OZ]); }); if (m1 < m0) L.reverse(); O.push(...L); }; if (A !== undefined && B !== undefined) { const e = wyj[A].find(([i, k]) => (k > 0 ? seg[i].b : seg[i].a) === B); if (e) od(e[0], e[1] > 0 ? 0 : seg[e[0]].dl, e[1] > 0 ? seg[e[0]].dl : 0); } else if ((A !== undefined) !== (B !== undefined)) { const u = naUlicy(...(A === undefined ? a : b)); if (u.d < 1.5) { const s = seg[u.i], w = A ?? B; if (s.a === w || s.b === w) { const k = s.a === w ? 0 : s.dl; A === undefined ? od(u.i, u.m, k) : od(u.i, k, u.m); } } } O.push(b); } return O; }
  const OPIS = { KOMENDA: ['Komenda', '#3f6fb5'], SZPITAL: ['Szpital', '#e5483a'], POCZTA: ['Poczta', '#3f6f9e'], 'SZKOŁA': ['Szkoła', '#f2b632'], 'SALON AUT': ['Salon aut', '#e5483a'], 'SIŁOWNIA': ['Siłownia', '#3f6fd2'], FRYZJER: ['Fryzjer', '#c56aa8'], PIEKARNIA: ['Piekarnia', '#e08a5a'], MODA: ['Ubrania', '#c56aa8'], WARSZTAT: ['Warsztat', '#e08a2a'], SKLEP: ['Sklep', '#5aa7d6'], RATUSZ: ['Ratusz: domy', '#4f7f8a'], 'KINO MEWA': ['Kino', '#7a5c98'], ARKADA: ['Salon gier', '#7a5c98'], 'KSIĄŻKI': ['Biblioteka', '#7a5c98'], 'HOTEL PALMA': ['Hotel Palma', '#2f9e6a'] };
  const wDrzwiach = (x, z, h) => [x + OX + Math.sin(h) * 2.2, z + OZ + Math.cos(h) * 2.2, h];
  // drzwi rodzaju k najbliżej gracza (do powrotu z komendy albo szpitala); w starych krainach zwraca null
  function przyDrzwiach(k) { if (!Ventura.tu(you.x, you.z)) return null; let b = null, bd = 1e9; for (const [n, x, y, z, h] of V.drzwi) if (WN[n] === k) { const d = D(x + OX, z + OZ); if (d < bd) { bd = d; b = wDrzwiach(x, z, h); } } return b; }
  const DOM = V.domy.reduce((a, b) => Math.hypot(b[0] + 400, b[2] + 60) < Math.hypot(a[0] + 400, a[2] + 60) ? b : a), dom = () => wDrzwiach(DOM[0], DOM[2], DOM[3]), START = [-14 + OX, 10.4 + OZ, -PI * .5], PRZYST = [[24 + OX, 11.4 + OZ, PI], [46.6, 56, -PI / 2]];
  const miejsca = (() => { const w = new Set(), L = []; for (const [n, x, y, z] of V.drzwi) if (OPIS[n] && !w.has(n)) { w.add(n); L.push([x + OX, z + OZ, ...OPIS[n]]); } L.push([DOM[0] + OX, DOM[2] + OZ, 'Mój dom', '#ff8fb8'], [PRZYST[0][0], PRZYST[0][1], 'Autobus', '#2f9e6a'], [-164 + OX, 92 + OZ, 'Molo', '#e5483a'], [140 + OX, 70 + OZ, 'Przystań', '#3f8fd2'], [V.farma.x + OX, V.farma.z + OZ, 'Farma', '#8f5a3c'], [V.kemping.x + OX, V.kemping.z + OZ, 'Kemping', '#2f9e6a'], [V.jezioro[0] + OX, V.jezioro[2] + OZ, 'Jezioro', '#3f8fd2'], ...['stadion', 'park2', 'galeria', 'plac'].map((k, i) => { const q = V.kwartaly.find(q => q.typ === k); return [(q[0] + q[2]) / 2 + OX, (k === 'galeria' ? q[3] - 20 : k === 'plac' ? q[3] - 14 : (q[1] + q[3]) / 2) + OZ, ['Stadion', 'Park Miejski', 'Galeria handlowa', 'Wieża Ventura'][i], ['#3f8f4a', '#2f9e6a', '#c56aa8', '#4f7f8a'][i]]; }), ...V.stacje.filter((_, i) => i % 3 === 1).map(s => [s[0] + OX, s[1] + OZ, 'Stacja paliw', '#e5483a'])); return L; })();

  // ---------- podróże między San Venturą a starymi krainami ----------
  function przenies(x, z, h, auto) { Kolej.porzuc(); if (you.car && !auto) g.leave(); const c = you.car; if (c) { Object.assign(c, { x, z, h, v: 0, sl: 0, b: null, gy: undefined }); c.g.position.set(x, World.y(x, z), z); } Object.assign(you, { x, z, y: 0, vy: 0, by: undefined, sy: undefined, yaw: h, h, cd: 0, touch: 0 }); by6 = Ventura.tu(x, z); for (let n = 0; n < 40; n++) World.update(.02, you, g.cam, 40); if (!c) { const p = g.push(you.x, you.z, .5); you.x = p[0]; you.z = p[1]; } zmiana(); }
  function jedz(gdzie, napis) { g.hide(); Snd.door && Snd.door(); Life.kit.fade(() => { przenies(...gdzie); if (Ventura.tu(you.x, you.z)) Stats.land('ventura'); Life.song(); }, 1100, napis); }
  // nowa gra zaczyna się na promenadzie
  function naStart() { const [x, z, h] = START; Object.assign(you, { x, z, h, yaw: h, y: 0, vy: 0, by: undefined, sy: undefined }); by6 = true; }
  // gdy plików miasta nie da się pobrać (na przykład brak internetu), gramy w Starym Mieście, a przy podróży próbujemy jeszcze raz
  function bezMiasta(powiedz) { przenies(44.8, 58.6, -PI / 2); if (powiedz) g.say(BRAK, 9000); }
  const BRAK = 'San Ventura nie wczytała się. Sprawdź internet i spróbuj jeszcze raz autobusem. Na razie grasz w Starym Mieście.';
  let czeka6 = false; const gdyGotowe = f => () => { if (Ventura.gotowe) return f(); if (czeka6) return; czeka6 = true; g.hide(); g.say('Wczytuję San Ventura…', 4000); Ventura.wczytaj().then(f, () => g.say(BRAK, 9000)).finally(() => czeka6 = false); };
  const doVentury = gdyGotowe(() => jedz([PRZYST[0][0] - 2.4, PRZYST[0][1] - 1, PI], 'Jedziemy do San Ventura…')), doStarego = () => jedz([44.8, 58.6, -PI / 2], 'Jedziemy do Starego Miasta…'), doDomu = gdyGotowe(() => { const q = dom(); jedz(q, 'Wracamy do domu…'); });
  function blisko2() { const L = []; for (const [i, p] of PRZYST.entries()) { const q = D(p[0], p[1]); if (q < 3.4 && !you.car) L.push([q * .8, i ? 'Do San Ventura' : 'Do Starego Miasta', i ? doVentury : doStarego]); } return L; }
  let by6 = null, grT = -99; function zmiana() { Pory.odswiez(); if (Ventura.wlaczone !== by6 || by6) { if (by6 && Pogoda.rodzaj === 'snieg') Pogoda.ustaw('slonce', 20); } }
  // koniec krainy: góry i pełne morze zatrzymują, a z obcej krainy wjeżdża się prosto na drogę nadmorską
  function granica() {
    const tu = Ventura.tu(you.x, you.z); if (tu && Ventura.brak) return bezMiasta(true); if (by6 === null) by6 = tu; if (tu && !by6) { by6 = tu; let ns = 0, nd = 1e9; seg.forEach((s, i) => { if (s.P.length < 3) return; const d = Math.hypot(s.m[0] + OX - you.x, s.m[2] + OZ - you.z); if (d < nd) { nd = d; ns = i; } }); const q = pkt(ns, 1, 0, seg[ns].sz); Life.kit.fade(() => { przenies(q[0], q[1], Math.atan2(q[2], q[3]), 1); Stats.land('ventura'); }, 900, 'San Ventura'); return; } if (tu !== by6) { by6 = tu; zmiana(); } if (!tu) return;
    const X = you.x - OX, Z = you.z - OZ, [px, pz, pw, ph] = V.pole, nx = cl(X, px + 40, px + pw - 40), nz = cl(Z, pz + 40, pz + ph + 20); if (nx === X && nz === Z) return; const c = you.car; if (c) { c.x += nx - X; c.z += nz - Z; c.v *= .6; } you.x += nx - X; you.z += nz - Z; if (g.T - grT > 14) { grT = g.T; g.say(nz < Z ? 'Dalej jest już tylko otwarte morze. Wracaj na plażę!' : 'Dalej są wysokie góry. Do innych krain zabierze cię autobus z promenady albo balon.', 5000); }
  }

  // ---------- co klatkę ----------
  function tick(dt) {
    if (!g) return; granica(); sygnaly(); if (!Ventura.wlaczone) { if (piesi.length) for (const n of [...piesi]) zabierz(n); return; } if ((pt -= dt) > 0 || Life.inside) return; pt = .35;
    const want = Math.round((Jakosc.q.zasieg >= 1 ? 17 : Jakosc.q.zasieg >= .8 ? 13 : 8) * cl(Swiat.piesi(), .2, 1.3)); for (const n of [...piesi]) if (!n.down && !(n.talk > g.T) && !n.sw && !n.buddy && D(n.x, n.z) > 122) { const m = nowyTor(); if (!m || piesi.length > want) { zabierz(n); continue; } n.mia = m; n.x = m.p[0]; n.z = m.p[1]; n.hx = n.x; n.hz = n.z; } if (piesi.length < want) nowyPieszy(piesi.length < 3);
  }
  return { init(api) { g = api; you = g.you; S = g.S; }, plan, start, ileAut, przed, poloz, krok, tick, kafel, piesi, pkt, seg, W, SA, naMapie, zaczep, obok, luki, miejsca, przyDrzwiach, dom, START, PRZYST, naStart, przenies, doVentury, doStarego, doDomu, bezMiasta, blisko: blisko, wPoblizu: blisko2, innyKraj: (x, z) => Ventura.tu(x, z) !== Ventura.tu(you.x, you.z), cel: () => Ventura.tu(you.x, you.z) ? PRZYST[0] : PRZYST[1], get stan() { return stan; } };
})();
