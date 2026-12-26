// Reakcje: ludzie patrzą na to, co się dzieje, i zachowują się stosownie do sytuacji. Tu jest też głaskanie zwierząt.
const Reakcje = (() => {
  let g = null, you = null, T = 0, zeg = 0; const PI = Math.PI, cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), V = () => new TH.Vector3(), gl = k => k * k * (3 - 2 * k), a = V(), l1 = V(), r1 = V(), D = (n, m) => Math.hypot(n.x - m.x, n.z - m.z);
  Object.assign(Gest, {
    glowa(set, s) { const w = Math.sin(s.t * 2.2) * .05; set(1, -.04, Math.sin(s.t * 1.3) * .12); set(2, .08, Math.sin(s.t * 1.7) * .25); set(3, -1.2, 0, .55 + w); set(4, -2.25); set(5, -1.2, 0, -.55 - w); set(6, -2.25); },
    nagrywa(set, s) { set(1, -.03, Math.sin(s.t * .7) * .1); set(2, .02, Math.sin(s.t * .7) * .1); set(3, -1.28, 0, -.2); set(4, -.62); set(5, -1.28 + Math.sin(s.t * 1.1) * .03, 0, .2); set(6, -.62); },
    broni(set, s) { const w = Math.sin(s.t * 14) * .03; set(1, -.18 + w, .25); set(2, .2, .35); set(3, -1.7, 0, -.25); set(4, -1.35); set(5, -1.55, 0, .3); set(6, -1.5); },
    grozi(set, s) { set(1, .1, Math.sin(s.t * 3) * .06); set(2, .05, Math.sin(s.t * 2) * .08); set(5, -1.75 + Math.sin(s.t * 10) * .22, 0, -.1); set(6, -.75 + Math.sin(s.t * 10) * .25); set(3, -.15, 0, .75); set(4, -1.5); },
    placze(set, s) { const w = Math.sin(s.t * 9) * .05; set(1, .22 + w); set(2, .42 + w); set(3, -.95, 0, -.35); set(4, -2.1); set(5, -.95, 0, .35); set(6, -2.1); },
    blaga(set, s) { const w = Math.sin(s.t * 5) * .08; set(1, .08, Math.sin(s.t * 2) * .1); set(2, -.1, Math.sin(s.t * 3) * .12); set(3, -.9 + w, 0, -.2); set(4, -1.15); set(5, -.9 - w, 0, .2); set(6, -1.15); },
  });

  // ---------- spojrzenie ----------
  function wzrok(n, dt) { const p = n.pz, u = n.u; if (!p && !(Math.abs(n.pzA || 0) > .02)) return; const cel = p && T < p.t ? cl(angD(Math.atan2(p.x - n.x, p.z - n.z), n.rh ?? n.h), -1.15, 1.15) : 0; if (p && T >= p.t) n.pz = null; n.pzA = (n.pzA || 0) + (cel - (n.pzA || 0)) * Math.min(1, dt * (p && p.sz || 5)); const B = u.bones[2]; B.rotation.y = n.pzA; if (p) u.wzrok = cl(cel * 1.4, -1, 1); }
  // uraz widać w ruchu: utykanie na chorą nogę, trzymanie się za ramię, brzuch albo głowę
  function boli(n, dt, v) {
    const u = n.u, B = u.bones, s = u.s; if (!s || u.sat || n.siedzi) return; if (n.kuleje > T) { const sl = cl((n.kuleje - T) / 3, 0, 1), i = n.kulS > 0 ? 7 : 9, A = s.a, f = Math.sin(s.ph) * (n.kulS > 0 ? 1 : -1), w = A * sl; B[i].rotation.x *= 1 - .45 * sl; B[i + 1].rotation.x = B[i + 1].rotation.x * (1 - .7 * sl) + .1 * sl; B[0].position.y -= Math.max(0, f) * .075 * w; B[1].rotation.z += (n.kulS * -.05 - Math.max(0, f) * .11 * n.kulS) * w; B[1].rotation.x += .07 * sl; }
    if (n.trzymaT > T && !(u.ak && u.ak.id) && n.trzyma !== 'noga') { const k = cl((n.trzymaT - T) / .5, 0, 1) * .9, m = n.trzyma, drz = Math.sin(T * 19) * .012; if (m === 'reka') { reach(B, 5, .27, 1.3 + drz, .14, k, .4); B[3].rotation.z += .1 * k; B[4].rotation.x -= .5 * k; B[1].rotation.z += .06 * k; } else if (m === 'glowa') { reach(B, 5, -.13, 1.62 + drz, .15, k, .5); B[2].rotation.x += .16 * k; } else { reach(B, 5, .05, 1.08 + drz, .22, k, .4); reach(B, 3, -.05, 1.02 + drz, .22, k * .8, .4); B[1].rotation.x += .24 * k; } }
  }
  const patrz = (n, x, z, s = 1.6, sz) => { n.pz = { x, z, t: T + s, sz }; };
  // usłyszał coś: po chwili odwraca głowę do źródła, a gdy jest za plecami, także całe ciało; potem wraca do swoich spraw
  function slyszy(n) {
    const h = n.slysz; if (!h || T < h.t) return; n.slysz = null; if (n.down || n.tum || n.wsi || n.jedzie || n.rea || !n.u || (n.uslT || 0) > T) return; n.uslT = T + rnd(2.5, 5); const kat = Math.abs(angD(Math.atan2(h.x - n.x, h.z - n.z), n.h)), bl = h.sila; patrz(n, h.x, h.z, rnd(1.2, 2.4) + bl * 1.5, 3 + bl * 5);
    if (bl > .45 && (h.rodz === 'huk' || h.rodz === 'krzyk' || h.rodz === 'wypadek')) { n.u.mina = h.rodz === 'huk' ? 'strach' : 'zdziw'; n.u.minaT = 1 + bl; } if (kat > 1.2 && bl > .3 && !n.zaj && !n.talk && !n.buddy && !n.stoiTu && !n.fr) { n.h += angD(Math.atan2(h.x - n.x, h.z - n.z), n.h) * .55; if (n.wait !== undefined && n.wait < 2) n.wait = rnd(1.2, 2.6); }
    // bardzo blisko huku: odskakuje i omija to miejsce
    if (h.rodz === 'huk' && bl > .72 && Zycie.dziecko(n) + Math.random() > .55 && !n.cop && !n.fr) { if (n.zaj) Zycie.koniec(n); ucieka(n, h, rnd(1.4, 2.6)); }
  }

  // ---------- co się dzieje w okolicy ----------
  const SC = []; // { x, z, k: 'ofiara' | 'wypadek' | 'ogien' | 'strzaly', t, r }
  function scena(k, x, z, sek = 14, r = 20) { const s = SC.find(q => q.k === k && Math.hypot(q.x - x, q.z - z) < 7); if (s) { s.t = Math.max(s.t, T + sek); s.x = x; s.z = z; return s; } const q = { k, x, z, t: T + sek, r, L: [] }; SC.push(q); if (SC.length > 6) SC.shift(); if (k === 'ofiara' || k === 'ogien') Interwencje.wezwij(k, x, z); return q; }
  // miejsce w kręgu gapiów: nie na jezdni i nie w ścianie
  function krag(s, n) { const i = s.L.indexOf(n) >= 0 ? s.L.indexOf(n) : s.L.push(n) - 1, a0 = Math.atan2(n.x - s.x, n.z - s.z); for (const d of [0, .5, -.5, 1, -1, 1.6, -1.6]) for (const R of [2.7 + i % 3 * .6, 4.6, 6.4]) { const x = s.x + Math.sin(a0 + d) * R, z = s.z + Math.cos(a0 + d) * R; if (Road.at(x, z).d > 5.3 && g.free(x, z, .45) && !s.L.some(o => o !== n && o.rea && o.rea.c && Math.hypot(o.rea.c[0] - x, o.rea.c[1] - z) < 1)) return [x, z]; } return null; }
  const LIMIT = 6;
  function zareaguj(n, s) {
    if (n.rea || n.reaT > T || n.buddy || n.zl || n.talk > T) return; const dz = Zycie.dziecko(n), d = Math.hypot(n.x - s.x, n.z - s.z); n.reaT = T + rnd(16, 34); s.L = s.L.filter(o => o.rea); if (n.zaj) Zycie.koniec(n);
    if (s.k === 'ofiara' || s.k === 'wypadek') { if (s.L.length >= LIMIT) { patrz(n, s.x, s.z, 3); return; } const c = krag(s, n), r = s.L.length, G = dz ? pick(['glowa', 'wzrusz']) : r === 1 ? 'dzwoni' : r === 2 && s.k === 'wypadek' ? 'nagrywa' : pick(['glowa', 'wskaz', 'nagrywa', 'mysli', 'zdziwiony']); n.rea = { s, c, g: G, t: rnd(8, 15), v: 2.6, m: s.k === 'ofiara' ? 'smutny' : 'zdziw', mow: r === 1 ? 'swiadek' : r === 0 ? 'strach' : null }; }
    else if (s.k === 'poscig') { const q = Math.random(); if (dz || q < .4) ucieka(n, s, rnd(1.6, 3)); else n.rea = { s, g: q < .62 ? 'nagrywa' : q < .8 ? 'glowa' : 'wskaz', t: rnd(2.5, 5), m: q < .8 ? 'zdziw' : 'zly', mow: Math.random() < .4 ? 'swiadek' : null }; }
    else if (s.k === 'ogien') { if (d < 7 || dz) ucieka(n, s, rnd(2.5, 4)); else n.rea = { s, g: s.L.length === 0 ? 'dzwoni' : pick(['glowa', 'wskaz', 'nagrywa']), t: rnd(6, 14), m: 'strach', mow: Math.random() < .5 ? 'ogien' : null }; s.L.push(n); }
    else if (s.k === 'strzaly') { if (d > 9 && Math.random() < .25) n.rea = { s, g: 'broni', t: rnd(3, 6), m: 'strach', kuca: 1, mow: 'strzaly' }; else ucieka(n, s, rnd(5, 9), 5.6); }
  }
  function ucieka(n, s, t, v = 4.8) { const h = Math.atan2(n.x - s.x, n.z - s.z) + rnd(-.5, .5); n.rea = { s, uc: h, t, v, m: 'strach', mow: Math.random() < .5 ? s.k === 'strzaly' ? 'strzaly' : 'strach' : null }; }
  // jedna klatka reakcji; prawda, gdy reakcja sama ustawiła postać
  function krok(n, dt) {
    const r = n.rea; if (!r) return false; if (n.down || n.tum || n.wsi) { n.rea = null; return false; } r.t -= dt; const s = r.s; if (r.t < 0) { n.rea = null; if (n.u) n.u.mina = null; n.wait = rnd(.5, 2); n.tx = n.x; n.tz = n.z; Zycie.telefon(n, false); if (n.trip) n.trip = { st: 'think', t: rnd(.5, 2) }; return false; }
    if (r.zwl === undefined) r.zwl = rnd(.18, .65); if ((r.zwl -= dt) > 0) { n.h += angD(Math.atan2(s.x - n.x, s.z - n.z), n.h) * Math.min(1, dt * 3); if (!n.pz) patrz(n, s.x, s.z, 1.2); g.pose(n, 0, g.floor(n.x, n.z), dt); return true; } if (r.m && n.u) { n.u.mina = r.m; n.u.minaT = .4; } if (r.mow && !r.po) { r.po = 1; Glosy.mow(n, r.mow); } let v = 0, how = null; const y = g.floor(n.x, n.z);
    if (r.uc !== undefined) { v = r.v; let h = r.uc; for (const k of [0, .6, -.6, 1.2, -1.2, 2]) { const x = n.x + Math.sin(r.uc + k) * 1.7, z = n.z + Math.cos(r.uc + k) * 1.7; if (g.free(x, z, .4) && !World.wet(x, z) && (Road.at(x, z).d > 5.2 || Road.at(n.x, n.z).d < 5.2)) { h = r.uc + k; break; } } if (h !== r.uc) r.uc = h; const p = g.push(n.x + Math.sin(h) * v * dt, n.z + Math.cos(h) * v * dt, .42); n.x = p[0]; n.z = p[1]; n.h += angD(h, n.h) * Math.min(1, dt * 9); g.pose(n, v, y, dt); return true; }
    if (r.c && !r.jest) { const dx = r.c[0] - n.x, dz = r.c[1] - n.z, q = Math.hypot(dx, dz); if (q < .3 || (r.dt = (r.dt || 0) + dt) > 7) r.jest = 1; else { v = r.v; const p = g.push(n.x + dx / q * v * dt, n.z + dz / q * v * dt, .42); if (Road.at(p[0], p[1]).d < 5.2 && Road.at(n.x, n.z).d >= 5.2) r.jest = 1; else { n.x = p[0]; n.z = p[1]; } n.h += angD(Math.atan2(dx, dz), n.h) * Math.min(1, dt * 8); } }
    if (!v) { n.h += angD(Math.atan2(s.x - n.x, s.z - n.z), n.h) * Math.min(1, dt * 7); how = r.g; if (r.g === 'dzwoni' || r.g === 'nagrywa') Zycie.telefon(n, true); } g.pose(n, v, y, dt, how); return true;
  }
  function tick(dt) {
    T = g.T; if (Life.inside || (zeg -= dt) > 0) return; zeg = .22; for (const n of g.npcs) if (n.slysz) slyszy(n); for (let i = SC.length - 1; i >= 0; i--) if (SC[i].t < T) SC.splice(i, 1);
    const w = City.state.W, r = you.car, v = r ? Math.abs(r.v) : 0; if (w && w.widac && r && v > 9) scena('poscig', you.x, you.z, .5, 15); const O = Street.state.V; if (O && O.st === 'lie') scena('ofiara', O.x, O.z, 2, 22); for (const e of Potr.leza) if (e.st === 'lezy') scena('ofiara', e.n.x, e.n.z, 1, 16);
    const Z = [...(r ? [r] : []), ...g.traffic.filter(t => t.g.visible && (Math.abs(t.v) > 7 || t.siren)), ...City.cops.filter(c => c.pol)].filter(t => D(t, you) < 45);
    for (const n of [...g.npcs, ...g.walkers]) {
      if (!n.u || n.u.kind !== 'human' || n.down || n.cop || n.wsi || n.jedzie || !n.g.visible) continue; const d = D(n, you); if (d > 34) continue; let zaj = 0; for (const s of SC) if (Math.hypot(n.x - s.x, n.z - s.z) < s.r) { if (!n.rea && !n.zb) zareaguj(n, s); if (!(n.rea && n.rea.uc !== undefined)) patrz(n, s.x, s.z, .6); zaj = 1; break; } if (zaj || n.rea) continue;
      let b = null, bd = 10; for (const t of Z) { const q = D(n, t); if (q < bd && (Math.abs(t.v) > 7 || q < 7 && t.siren)) { bd = q; b = t; } } if (b) { patrz(n, b.x + Math.sin(b.h) * b.v * .15, b.z + Math.cos(b.h) * b.v * .15, .7); if (bd < 4.5 && Math.abs(b.v) > 10 && n.u && !n.u.mina) { n.u.mina = 'zdziw'; n.u.minaT = 1.2; if (Math.random() < .12) Glosy.mow(n, 'uwaga'); } continue; }
      if (d < 7 && !you.car && Math.random() < .2) patrz(n, you.x, you.z, rnd(.8, 2.2));
      if (d < 1.9 && !you.car && !Rozm.on) { n.bli = (n.bli || 0) + .22; if (n.bli > 6 && !(n.zag > T)) { n.zag = T + 90; Glosy.mow(n, Math.random() < .5 ? 'czesc' : pick(['pogoda', 'gadka'])); } if (d < .85 && you.mag > .85 && !(n.pch > T)) { n.pch = T + 7; Glosy.mow(n, Math.random() < .5 ? 'uwaga' : 'przepraszam'); if (n.u) { n.u.mina = 'zly'; n.u.minaT = 2; } } } else n.bli = 0;
    }
  }
  // świadek zniszczeń: grozi palcem albo łapie się za głowę
  function szkoda(x, z, v) { let k = 0; for (const n of g.npcs) { if (k > 1 || !n.u || n.u.kind !== 'human' || n.down || n.cop || n.rea || !n.g.visible || n.reaT > T || Math.hypot(n.x - x, n.z - z) > 15) continue; if (Math.random() < .5) continue; k++; n.reaT = T + 20; if (n.zaj) Zycie.koniec(n); n.rea = { s: { x: you.x, z: you.z }, g: pick(['grozi', 'glowa', 'nie']), t: rnd(2, 3.6), m: v > 9 ? 'wsciekly' : 'zly', mow: Math.random() < .6 ? 'zlosc' : 'swiadek' }; } }

  // ---------- głaskanie zwierząt ----------
  // głowa: dokąd sięga nos; przebieg: poznanie się, głaskanie po grzbiecie, drapanie za uchem, pożegnanie
  const L = 7, GO = { glowa: [0, 0], bok: 0, prz: 0 }; function glaszcz(b, dom) { if (you.gl || you.car || b.tum) return; const s = Math.sin(b.h), c = Math.cos(b.h), sp = b.u.spec, k = Math.sign((you.x - b.x) * c - (you.z - b.z) * s) || 1; you.gl = { b, t: 0, k, d: sp.szer * b.s + (dom ? .5 : .36), dom, h0: b.h }; b.gl = 1; b.pet = L; b.v = 0; b.lot = null; Fauna.stan(b, 'stoi', L); g.hero.dl = null; Snd.love(); }
  function koniec() { const e = you.gl; if (!e) return; you.gl = null; const b = e.b, B = b.u.bones; b.gl = 0; b.pet = .8; Fauna.stan(b, 'stoi', 1.5); b.g.rotation.z = 0; B[0].scale.set(1, 1, 1); B[0].rotation.set(0, 0, 0); if (e.y0 !== undefined) B[0].position.y = e.y0; g.hero.dl = null; g.hero.u.mina = null; for (const i of [1, 2]) g.hero.u.bones[i].rotation.set(0, 0, 0); }
  function glask(dt, mag) {
    const e = you.gl, b = e.b, u = b.u, B = u.bones, sp = u.spec, H = g.hero, ptak = u.kind === 'fowl', R = sp.R * b.s, len = sp.L * b.s, HB = B[11] || B[1]; e.t += dt; if (mag > .35 && e.t > .5 || e.t > L || b.tum || you.car || H.u.kind !== 'human') { const ok = e.t > 1.5; koniec(); if (ok) { if (!e.dom) Life.petted(b); g.hearts(b.x, (e.dom ? 0 : World.y(b.x, b.z)) + b.wys + .25, b.z); } return false; }
    const y0 = e.dom ? 0 : World.y(b.x, b.z), s = Math.sin(b.h), c = Math.cos(b.h), przod = len * .22, tx = b.x + c * e.k * e.d + s * przod, tz = b.z - s * e.k * e.d + c * przod, dx = tx - you.x, dz = tz - you.z, q = Math.hypot(dx, dz), po = e.dom ? (x, z) => Inn.push(x, z, .4) : (x, z) => g.push(x, z, .3);
    if (q > .1 && !e.jest) { const v = Math.min(3, q * 5 + .6), k = Math.min(q, v * dt), p = po(you.x + dx / q * k, you.z + dz / q * k); you.x = p[0]; you.z = p[1]; you.h = Math.atan2(dx, dz); H.x = you.x; H.z = you.z; H.h = you.h; if ((e.d1 = (e.d1 || 0) + dt) > 1.6) e.jest = 1; you.sy = you.by = e.dom ? 0 : g.floor(you.x, you.z); g.pose(H, v, e.dom ? 0 : you.sy, dt); b.g.rotation.y = b.h; moveBeast(u, dt, 0); e.t = Math.min(e.t, .3); return true; } e.jest = 1;
    // zwierzę
    const t = e.t, f = t < 1.5 ? 0 : t < 4.4 ? 1 : t < 6.3 ? 2 : 3, si = Math.sin, k = cl(t / .6, 0, 1) * cl((L - t) / .5, 0, 1), rk = sp.s, st = e.k, W = b.wys; GO.glowa[0] = st * (f === 0 ? 1.1 : f === 2 ? .75 : .25); GO.glowa[1] = 0; GO.bok = 0; GO.prz = 0; let poza = null;
    if (ptak) { poza = 'lezy'; u.flap = f === 3; }
    else if (rk === 'dog' || rk === 'fox') { if (f >= 2) poza = 'siad'; u.mer = .2; GO.glowa[1] = -.15 + si(t * 9) * .04; GO.prz = f === 2 ? st * .4 : 0; }
    else if (rk === 'cat') { u.mer = 0; GO.glowa[1] = -.15 + si(t * 2.6) * .12; GO.prz = st * si(t * 2.6) * .3; GO.bok = -st * .14 * k * (.6 + .4 * si(t * 2.6)); }
    else if (sp.hop || rk === 'hog') { poza = 'lezy'; GO.glowa[1] = .1 + si(t * 8) * .03; }
    else if (rk === 'pig') { const kl = gl(cl((t - 4.2) / .8, 0, 1)) * cl((L - t) / .6, 0, 1); if (f >= 2) poza = 'lezy'; GO.bok = st * 1.1 * kl; u.mer = .2; }
    else { GO.glowa[1] = .3 * k + si(t * 2.4) * .1; GO.bok = rk === 'sheep' ? si(t * 3) * .03 * k : 0; }
    moveBeast(u, dt, 0, poza, GO); if (e.y0 === undefined) e.y0 = B[0].position.y;
    if (f === 1 && !e.gl1) { e.gl1 = 1; Dzwiek.zwierz(b, 'glask', .8); if (!(b.said > T - 90)) { b.said = T; Glosy.mow(you, 'zwierz', { cicho: 1 }); } } if (f === 2 && !e.gl2) { e.gl2 = 1; g.hearts(b.x, y0 + b.wys + .25, b.z); }
    b.g.position.set(b.x, y0, b.z); b.g.rotation.y = b.h; b.g.updateWorldMatrix(true, true);
    // człowiek: klęka przy małych, przy dużych stoi; dłoń sunie po grzbiecie z włosem
    a.set(0, sp.R * .95, 0); B[0].localToWorld(a); const gz = a.y - y0, klek = gz < .66, hd = sp.hd, nos = u.gz && u.gz.NY !== undefined ? [u.gz.py[0] - u.gz.sy - u.gz.NY, u.gz.py[1] - u.gz.szz - u.gz.NZ] : [0, hd * 2]; you.h += angD(Math.atan2(b.x + s * przod * .4 - you.x, b.z + c * przod * .4 - you.z), you.h) * Math.min(1, dt * 7); you.sy = you.by = e.dom ? 0 : g.floor(you.x, you.z); H.x = you.x; H.z = you.z; H.h = you.h; g.pose(H, 0, e.dom ? 0 : you.sy, dt, klek ? 'kneel' : null); H.u.mina = 'rad'; H.u.minaT = .3; const hr = sp.R;
    const bok = .3 * st * sp.szer; HB.updateWorldMatrix(true, false); if (f === 0) { HB.localToWorld(r1.set(0, nos[0] - .02, nos[1] + .07)); r1.y = Math.max(r1.y, y0 + .07); l1.copy(H.g.localToWorld(a.set(.3, klek ? .75 : 1.1, .3))); }
    else if (f === 2) { HB.localToWorld(r1.set(st * hd * .55, hd * .95 + si(t * 15) * .015, -hd * .3 + si(t * 15) * .02)); HB.localToWorld(l1.set(st * hd * .3, -hd * .9, hd * .6)); }
    else { const p = t * .85 % 1, w = p < .72 ? p / .72 : 1 - (p - .72) / .28, up = p < .72 ? 0 : si((p - .72) / .28 * PI) * .1, z = sp.L * (.3 - w * .6); B[0].localToWorld(r1.set(bok, hr + .02, z)); r1.y += up; B[0].localToWorld(l1.set(st * sp.szer * .95, hr * .3, sp.L * .3)); if (f === 3) { r1.y += Math.abs(si(t * 9)) * .05; } }
    if (r1.y > y0 + 1.62) r1.y = y0 + 1.62; if (l1.y > y0 + 1.5) l1.y = y0 + 1.5; Leczenie.rece(H, dt, e.k > 0 ? r1 : l1, e.k > 0 ? l1 : r1, klek ? (gz < .3 ? .66 : .46) : gz < 1 ? .4 : .12, [klek || gz < 1 ? .35 : .05, 0]); return true;
  }
  return { init(G) { g = G; you = G.you; }, tick, krok, wzrok, boli, slyszy, patrz, scena, szkoda, glaszcz, glask, koniec, ucieka, get sceny() { return SC; } };
})();
