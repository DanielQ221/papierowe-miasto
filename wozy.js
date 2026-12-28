// Ludzie i auta na ulicy. Przechodnie podchodzą do zaparkowanych aut, wsiadają, zapalają silnik, czekają na wolną drogę i odjeżdżają.
// Kierowcy z ruchu parkują przy krawężniku, wysiadają i idą chodnikiem, a w krainach stają na poboczu, rozprostowują nogi i jadą dalej.
const Wozy = (() => {
  const PI = Math.PI, rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)), los = a => a[Math.random() * a.length | 0], kat = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  let g = null, you = null, S = null, cz = 7; const E = [], NIE = /rower|heli|lodz|^own$|slizgacz|motorowka|awionetka|lazik|traktor|koparka/, MOWA = ['Wracam do domu.', 'Jadę na zakupy.', 'Zaraz jadę do pracy.', 'Nie pamiętam, gdzie zaparkowałem.'];
  const D = (x, z) => Math.hypot(x - you.x, z - you.z), sv = () => Ventura.wlaczone && Ventura.tu(you.x, you.z), glos = (x, z) => Math.max(0, 1 - D(x, z) / 42) ** 2 * .8;
  // czy przechodzień może ruszyć tym autem: nie bierze auta gracza ani takiego, z którego gracz korzystał
  const wolne = r => r !== you.car && !r.own && !r.job && !r.ok && !r.sale && !r.lezy && !r.hol && !r.from && !r.uz && !r.alarm && !r.dead && !(r.hp < 25) && !(r.rez && r.rez.do > g.T) && !NIE.test(r.kind) && !!r.g.userData.bones && !!r.g.parent && !E.some(e => e.r === r);
  const imie = p => FOLK.W.some(q => q.style === p.style && q.top === p.top) ? los(['Pani Marta', 'Pani Ewa', 'Pani Kasia', 'Pani Iwona', 'Pani Beata', 'Pani Kinga']) : los(['Pan Adam', 'Pan Tomek', 'Pan Leszek', 'Pan Marek', 'Pan Jacek', 'Pan Robert']);
  const TR = () => World.TILE || 224;
  // pas ruchu tuż obok auta stojącego przy krawężniku albo na poboczu; null, gdy nie da się od razu wyjechać
  function pas(x, z, h) {
    if (sv()) return Miasto.pasObok(x, z, h); if (g.wCentrum(x, z)) return null; const q = TR(), i = Math.round(x / q), j = Math.round(z / q), lx = x - i * q, lz = z - j * q, s = Math.sin(h), c = Math.cos(h), d = Math.abs(s) > Math.abs(c) ? [Math.sign(s), 0] : [0, Math.sign(c)]; if (Math.max(Math.abs(s), Math.abs(c)) < .93) return null;
    const bok = d[0] ? lz * d[0] : -lx * d[1], wz = d[0] ? lx * d[0] : lz * d[1]; if (bok < 1 || bok > 9 || Math.abs(wz) < 45 || Math.abs(wz) > q / 2 - 4) return null; const n = d[0] ? [i + (wz > 0 ? d[0] : 0), j] : [i, j + (wz > 0 ? d[1] : 0)]; if (!n[0] && !n[1]) return null;
    return { d, node: n, pkt: a => d[0] ? [x + d[0] * a, j * q + d[0] * 2.5, d[0], 0] : [i * q - d[1] * 2.5, z + d[1] * a, 0, d[1]] };
  }
  // łagodny łuk z miejsca (x, z, h) do punktu q = [x, z, kierunek]
  function luk(x, z, h, q, n = 14) { const l = Math.hypot(q[0] - x, q[1] - z), s = Math.sin(h) * l, c = Math.cos(h) * l, u = q[2] * l, v = q[3] * l, P = []; for (let i = 1; i <= n; i++) { const t = i / n, a = 2 * t ** 3 - 3 * t * t + 1, b = t ** 3 - 2 * t * t + t, e = -2 * t ** 3 + 3 * t * t, f = t ** 3 - t * t; P.push([a * x + b * s + e * q[0] + f * u, a * z + b * c + e * q[1] + f * v]); } return P; }
  // ---------- kto wsiada ----------
  function kto(x, z, R) {
    let b = null, bd = R; const L = sv() ? Miasto.piesi : g.npcs; for (const n of L) {
      if (n.wsi || n.down || !n.g.visible || n.talk > g.T || n.buddy || !n.p || (n.p.size || 1) < .9 || n.p.cane || n.u.kind !== 'human') continue; if (sv() ? n.mia.st !== 'idzie' || n.mia.os >= 0 || n.pary || n.co && (n.co.pies || /biega|sprzata|polic|kurier/.test(n.co.r)) : n.cop || n.n5 || n.mis || n.zb || n.sw || n.fr || n.name && /^(Szef|Burmistrz|Sołtys|Mistrz)/.test(n.name)) continue;
      const d = Math.hypot(n.x - x, n.z - z); if (d < bd) { bd = d; b = n; } } return b;
  }
  function odjazd() {
    const L = g.rides.filter(r => { const d = D(r.x, r.z); return d > 7 && d < 88 && wolne(r); }).sort(() => Math.random() - .5).slice(0, 14); for (const r of L) { const p = pas(r.x, r.z, r.h); if (!p) continue; const n = kto(r.x, r.z, 24); if (!n || !Wsiad.miejsce(r.g, n.g, 1)) continue; const e = { f: 'idzie', t: 0, r, g: r.g, x: r.x, z: r.z, h: r.h, v: 0, n, kind: r.kind, col: r.g.userData.col, nrr: Klucze.numer(r) }; r.rez = { st: 1, kto: 'npc', do: g.T + 40 }; pozycz(n); obejscie(e, 1); E.push(e); return true; } return false;
  }
  // wskazany człowiek wsiada do wskazanego auta i odjeżdża (koniec sceny z ulicy)
  function wez(r, n) { if (!wolne({ ...r, rez: null }) || n.down || !Wsiad.miejsce(r.g, n.g, 1)) return false; const e = { f: 'idzie', t: 0, r, g: r.g, x: r.x, z: r.z, h: r.h, v: 0, n, kind: r.kind, col: r.g.userData.col, nrr: Klucze.numer(r) }; r.rez = { st: 1, kto: 'npc', do: g.T + 40 }; pozycz(n); obejscie(e, 1); E.push(e); return true; }
  // przechodzień przestaje należeć do ruchu na chodniku i słucha tylko tego pliku
  function pozycz(n) { n.wsi = 1; if (n.mia) { const i = Miasto.piesi.indexOf(n); if (i >= 0) Miasto.piesi.splice(i, 1); n.mia = null; } }
  function oddaj(n) { n.wsi = null; n.vv = 0; if (!g.npcs.includes(n)) return; if (sv()) Miasto.dolacz(n); else { n.hx = n.tx = n.x; n.hz = n.tz = n.z; n.wait = 1; } }
  function znika(n) { if (n.co) Codz.zabierz(n); if (n.g.parent) n.g.parent.remove(n.g); const i = g.npcs.indexOf(n); if (i >= 0) g.npcs.splice(i, 1); }
  // droga dookoła auta: do drzwi kierowcy (do = 1) albo od nich na chodnik
  function obejscie(e, wte) {
    const m = e.n.g, P = Wsiad.miejsce(e.g, m, 1), c = Math.cos(e.h), s = Math.sin(e.h), u = e.g.userData, sw = (a, b) => [e.x + c * a + s * b, e.z - s * a + c * b], lok = (x, z) => [(x - e.x) * c - (z - e.z) * s, (x - e.x) * s + (z - e.z) * c], [px, pz] = lok(P.x, P.z), w = Math.abs(px) + .25, l = u.len + .85, a = lok(e.n.x, e.n.z), T = [];
    if (wte) { const k = a[1] >= 0 ? 1 : -1; if (a[0] < w * .7) { if (Math.abs(a[1]) < l) T.push(sw(-w - .3, k * l)); T.push(sw(w, k * l)); } T.push([P.x, P.z]); } else { T.push(sw(w, -l), sw(-w - .6, -l - .2), sw(-w - 1.4, -l + .6)); }
    e.tr = T; e.trT = 0;
  }
  // idzie po punktach e.tr; zwraca true, gdy doszedł. Na jezdnię wchodzi dopiero wtedy, gdy nic nie jedzie
  function chod(e, dt, stoiNaRogu) {
    const n = e.n; e.trT += dt; if (!e.tr.length) return true; const [x, z] = e.tr[0], dx = x - n.x, dz = z - n.z, d = Math.hypot(dx, dz); let v = n.sp ? cl(n.sp, 1.3, 1.9) : 1.6;
    if (stoiNaRogu && e.tr.length === 2 && d > .3 && e.trT < 14 && jedzie(x, z, 24)) v = 0; if (!you.car && Math.hypot(you.x - n.x, you.z - n.z) < .75 && (you.x - n.x) * dx + (you.z - n.z) * dz > 0 && e.trT < 20) v = 0;
    if (d < .16) { e.tr.shift(); return !e.tr.length; } n.h += kat(Math.atan2(dx, dz), n.h) * Math.min(1, dt * 9); const k = Math.min(d, v * dt); n.x += dx / d * k; n.z += dz / d * k; n.vv = v; g.pose(n, v, World.y(n.x, n.z), dt, null); return false;
  }
  const jedzie = (x, z, R) => g.traffic.concat(you.car ? [you.car] : []).some(t => { const v = Math.abs(t.v || 0); if (v < 1.2) return false; const dx = x - t.x, dz = z - t.z, a = dx * Math.sin(t.h) + dz * Math.cos(t.h); return a > -3 && a < Math.min(R, 5 + v * 2.4) && Math.abs(dx * Math.cos(t.h) - dz * Math.sin(t.h)) < 2.2; });
  // ---------- parkowanie ----------
  const pusto = (x, z, r, bez) => !g.rides.some(o => Math.hypot(o.x - x, o.z - z) < r) && !g.traffic.some(o => o !== bez && Math.hypot(o.x - x, o.z - z) < r) && !E.some(o => o.t0 !== bez && Math.hypot(o.x - x, o.z - z) < r) && !(!you.car && D(x, z) < 3);
  function przyjazd() {
    const L = g.traffic.filter(t => { const d = D(t.x, t.z); return d > 9 && d < 95 && t.rover && t.v > 2.5 && !NIE.test(t.kind) && !/bus|policja|straz|karetka/.test(t.kind) && !t.obj && !t.pass && !(t.mad > g.T) && !t.stan && !t.siren && !t.b && !t.wrak && !(t.gap < 24) && t.g.visible && !!Wsiad.DRZWI && (t.g.userData.drz || Wsiad.DRZWI[t.kind]); }).sort(() => Math.random() - .5);
    for (const t of L) { const s = Math.sin(t.h), c = Math.cos(t.h); let M = null; if (t.vt) { for (const [x, , z, h] of VENTURA.parking) { const X = x + Ventura.OX, Z = z + Ventura.OZ, dx = X - t.x, dz = Z - t.z, a = dx * s + dz * c, b = dz * s - dx * c; if (a < 13 || a > 34 || b < 1.2 || b > 6.5 || Math.cos(h - t.h) < .96 || !pusto(X, Z, 5.6, t)) continue; M = [X, Z, h]; break; } } else if (!g.wCentrum(t.x, t.z)) { const p = pas(t.x, t.z, t.h), a = 24; if (p) { const [x, z, ux, uz] = p.pkt(a), X = x - uz * 2.75, Z = z + ux * 2.75, kon = pas(X, Z, Math.atan2(ux, uz)); if (kon && g.free(X, Z, 1.7) && !World.wet(X, Z) && Math.abs(World.y(X, Z)) < .25 && g.free(X - uz * 2.6, Z + ux * 2.6, .6) && pusto(X, Z, 6, t)) M = [X, Z, Math.atan2(ux, uz)]; } }
      if (!M) continue; g.traffic.splice(g.traffic.indexOf(t), 1); E.push({ f: 'zjazd', t: 0, t0: t, g: t.g, x: t.x, z: t.z, h: t.h, v: t.v, kind: t.kind, col: t.col, nrr: Klucze.numer(t), M, postoj: !t.vt, P: [[t.x, t.z], ...luk(t.x, t.z, t.h, [M[0], M[1], Math.sin(M[2]), Math.cos(M[2])], 22)], s: 0 }); return true; } return false;
  }
  function tor(P, s) { for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s <= d || i === P.length - 1) { const k = Math.min(1, s / (d || 1)); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k, Math.atan2(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])]; } s -= d; } }
  const dlug = P => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; }, stoiPrzed = (e, m) => { const s = Math.sin(e.h), c = Math.cos(e.h), L = e.g.userData.len, w = o => { const a = (o.x - e.x) * s + (o.z - e.z) * c; return a > 0 && a < L + m && Math.abs((o.x - e.x) * c - (o.z - e.z) * s) < 1.4; }; return !you.car && w(you) || you.car && you.car.npc !== e && w(you.car) || g.npcs.some(n => n !== e.n && w(n)) || g.traffic.some(w); };
  // ---------- jeden krok zdarzenia; zwraca true, gdy się skończyło ----------
  function krok(e, dt) {
    const u = e.g.userData, n = e.n, d = D(e.x, e.z); e.t += dt; const auto = (v, st = 0, a = 0) => { if (d < 95) moveCar(u, dt, v, st, a, 0, g.T); }; if (d > 230) { porzuc(e); return true; }
    if (n && n.down && /idzie|spacer|wraca|odchodzi/.test(e.f)) { if (e.r) e.r.rez = null; else if (e.postoj) zostaw(e); oddaj(n); return true; }
    if (e.f === 'idzie') { if (you.car === e.r || !g.rides.includes(e.r) || e.t > 45) { if (e.r.rez) e.r.rez = null; oddaj(n); return true; } (e.r.rez ||= { st: 1, kto: 'npc' }).do = g.T + 6; n.g.visible = D(n.x, n.z) < 125; if (chod(e, dt, 1)) wsiada(e); return false; }
    if (e.f === 'wsiada') { auto(0); if (e.t > 9 && !e.siedzi) siedzi(e); if (e.siedzi) { e.f = 'pali'; e.t = 0; } return false; }
    if (e.f === 'pali') { if (!e.pal && e.t > .5) { e.pal = 1; const v = glos(e.x, e.z); if (v > .02) Snd.start(v, g.panOf(e.x, e.z)); } u.zgas = e.t < 1.2; auto(0); if (e.t > 2) { e.f = 'czeka'; e.t = 0; u.zgas = false; } return false; }
    if (e.f === 'czeka') { u.turn = 1; auto(0); if (e.t < 1.2 || (tlok(e) || stoiPrzed(e, 5)) && e.t < 40) return false; rusza(e); return true; }
    if (e.f === 'zjazd') { const l = dlug(e.P), r = l - e.s, st0 = e.h; u.turn = -1; const cel = stoiPrzed(e, 3.5) ? 0 : Math.min(e.v0 ??= Math.max(4, e.v), Math.sqrt(2 * 1.9 * Math.max(0, r)) + .22), v0 = e.v; e.v += cl(cel - e.v, -6 * dt, 2.5 * dt); e.s += e.v * dt; const [x, z, h] = tor(e.P, e.s); e.x = x; e.z = z; e.h += kat(r < 1.4 ? e.M[2] : h, e.h) * Math.min(1, dt * 7); Miasto.poloz(e.g, e.x, e.z, e.h, u.len * .7); auto(e.v, cl(kat(e.h, st0) / dt * .8, -1, 1), (e.v - v0) / dt / 8); if (r < .12 || e.t > 25) { e.v = 0; e.h = e.M[2]; Miasto.poloz(e.g, e.x, e.z, e.h, u.len * .7); e.f = 'stoi'; e.t = 0; u.turn = 0; } return false; }
    if (e.f === 'stoi' && e.bus) { auto(0); if (Przyst.postoj(e, dt)) { e.f = 'czeka'; e.t = 0; } return false; }
    if (e.f === 'stoi') { auto(0); if (e.t > 1) { u.zgas = true; wysiada(e); } return false; }
    if (e.f === 'wysiada') { auto(0); if (e.t > 7 && e.anim && !e.anim.ok) Wsiad.skroc(e.anim); if (e.wyszedl) { n.x = n.g.position.x; n.z = n.g.position.z; n.h = n.g.rotation.y; n.g.rotation.order = 'XYZ'; obejscie(e, 0); if (!e.postoj) zostaw(e); e.f = e.postoj ? 'spacer' : 'odchodzi'; e.t = 0; } return false; }
    if (e.f === 'odchodzi') { n.g.visible = D(n.x, n.z) < 125; if (!chod(e, dt) && e.t < 14) return false; oddaj(n); return true; }
    if (e.f === 'spacer') { auto(0); if (!e.byl) { if (chod(e, dt) || e.t > 14) { e.byl = 1; e.t = 0; e.dl = rnd(9, 20); e.co = los(['telefon', 'rozglada', 'ciagnie']); } return false; } n.h += kat(e.h - PI / 2 + Math.sin(g.T * .5) * .7, n.h) * Math.min(1, dt * 2); g.pose(n, 0, World.y(n.x, n.z), dt, n.talk > g.T ? 'rozmowa' : null); if (e.t > e.dl && !(n.talk > g.T)) { obejscie(e, 1); e.f = 'wraca'; e.t = 0; } return false; }
    if (e.f === 'wraca') { auto(0); if (chod(e, dt, 1) || e.t > 20) wsiada(e); return false; }
    return true;
  }
  // na pasie obok ktoś nadjeżdża z tyłu albo stoi: jeszcze nie wyjeżdżamy
  const tlok = e => { const s = Math.sin(e.h), c = Math.cos(e.h); return g.traffic.concat(you.car && you.car.npc !== e ? [you.car] : []).some(t => { if (Math.cos(t.h - e.h) < .3) return false; const a = (t.x - e.x) * s + (t.z - e.z) * c; if (a < -4 && Math.abs(t.v || 0) < 1.2) return false; const b = (t.x - e.x) * c - (t.z - e.z) * s; return b > -.5 && b < 6.5 && a < 11 && a > -9 - Math.abs(t.v || 0) * 2.6; }); };
  function wsiada(e) { const n = e.n; e.f = 'wsiada'; e.t = 0; n.g.position.set(n.x, World.y(n.x, n.z), n.z); if (n.co) Codz.zabierz(n); n.wsi = e.anim = Wsiad.wsiada(e.g, n.g, { st: 1, bieg: 1.8, gotowe: () => siedzi(e) }) || 1; if (n.wsi === 1) siedzi(e); }
  function siedzi(e) { if (e.siedzi) return; e.siedzi = 1; const n = e.n, i = g.npcs.indexOf(n); if (i >= 0) g.npcs.splice(i, 1); if (e.r) { e.r.rez = null; g.noRide(e.r); S.add(e.g); e.r = null; } mount(e.g, n.g); e.g.userData.kier = n.p; e.g.userData.auto = 1; e.g.userData.hand = 0; }
  function wysiada(e) {
    const u = e.g.userData, p = { ...(u.kier || someone(Math.random, 'Kierowca')) }; if (u.kierM) { u.bones[0].remove(u.kierM.m); u.kierM = null; } if (u.rider) { const m = u.rider; dismount(e.g); if (m.parent) m.parent.remove(m); } u.kier = null; const st = Wsiad.miejsce(e.g, g.hero.g, 1) || { x: e.x, z: e.z }, n = e.n = g.person(p, st.x, st.z, imie(p), [los(MOWA), los(MOWA)]); g.npcs.push(n); n.sp = rnd(1.4, 1.8); e.siedzi = 0; e.f = 'wysiada'; e.t = 0; n.wsi = e.anim = Wsiad.wysiada(e.g, n.g, { st: 1, gotowe: () => { e.wyszedl = 1; } }) || 1; if (n.wsi === 1) e.wyszedl = 1;
  }
  // auto zostaje przy krawężniku i od tej chwili może nim odjechać każdy: gracz albo inny przechodzień
  function zostaw(e) { const r = g.ride(e.g, e.x, e.z, e.h, ''); Miasto.poloz(e.g, e.x, e.z, e.h, e.g.userData.len * .7); r.nrr = e.nrr; e.g.userData.auto = 0; const T = World.tile(e.x, e.z); if (T && T.rides) T.rides.push(r); e.zost = 1; }
  function rusza(e) { if (e.bus) { const t = Przyst.rusza(e); if (t) return Przyst.odjazd(e, t); } const p = pas(e.x, e.z, e.h); e.g.userData.turn = 0; e.g.userData.warn = 0; if (!p) return zostaw2(e); const q = p.pkt(12), t = { x: e.x, z: e.z, h: e.h, g: e.g, p: luk(e.x, e.z, e.h, q, 7), i: 0, v: 0, car: 1, rover: 1, kind: e.kind, col: e.col, lab: '', node: p.node || [0, 0], d: p.d || [0, 1], nrr: e.nrr, zj: g.T }; if (p.vt) t.vt = { ...p.vt, d: p.vt.d + 12 }; g.plan(t); g.traffic.push(t); if (e.bus) Przyst.odjazd(e, t); }
  function zostaw2(e) { const u = e.g.userData, m = u.rider; if (m) { dismount(e.g); m.parent && m.parent.remove(m); } u.kier = null; zostaw(e); }
  function porzuc(e) { if (e.anim && !e.anim.ok && e.anim !== 1) Wsiad.przerwij(e.anim); if (e.n) znika(e.n); if (e.r) e.r.rez = null; else if (!e.zost) S.remove(e.g); }
  function tick(dt) {
    if (!g) return; for (let i = E.length - 1; i >= 0; i--) { let k; try { k = krok(E[i], dt); } catch (b) { console.error('wozy', b); porzuc(E[i]); k = true; } if (k) E.splice(i, 1); }
    if ((cz -= dt) > 0 || Life.inside || !(g.world.cars > 0)) return; const ruch = cl(Swiat.ruch(), .3, 1.4); cz = rnd(5, 12) / ruch; if (E.length >= (Jakosc.q.zasieg >= .8 ? 3 : 2)) return; (Math.random() < .5 ? odjazd() || przyjazd() : przyjazd() || odjazd()) || (cz = 2.5);
  }
  return { init(G) { g = G; you = G.you; S = G.S; }, tick, odjazd, wez, przyjazd, luk, pusto, oddaj, imie, E, get solids() { return E.filter(e => !e.r && !e.zost); }, get auta() { return E.filter(e => !e.r && !e.zost && (e.f === 'zjazd' || e.f === 'czeka' || e.f === 'pali' && e.pal)).map(e => ({ x: e.x, z: e.z, v: e.v, kind: e.kind, kto: e })); } };
})();
