// Tryb 18+, część 8: style walki i osłony. Ciosy z krokiem do przodu, garda, blok i kontra, unik z przewrotem,
// przyklejanie się do murów i aut, wychylanie zza rogu, strzał na ślepo, przeskakiwanie niskich przeszkód.
const Styl = (() => {
  const PI = Math.PI, TH = window.THREE, rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = l => l[Math.random() * l.length | 0], angD = Bron.angD, V = (x = 0, y = 0, z = 0) => new TH.Vector3(x, y, z);
  let g = null, you = null, O = null, P = null, S = null; const A = () => Walka.A, J = () => Walka.J, heroA = () => g.hero.u.ak;

  // ---------- ciosy ----------
  // k: kość: [czas, x, y, z]; y: obniżenie bioder; moc: siła; zas: zasięg; pad: szansa, że ktoś upadnie; gdzie trafia; ob: obie dłonie na broni; lam: przebija gardę
  const G3L = [[0, -1.1, 0, -.12], [9, -1.1, 0, -.12]], G4 = [[0, -1.95], [9, -1.95]], G5R = [[0, -1.15, 0, .12], [9, -1.15, 0, .12]];
  Object.assign(Bron.CIOSY, {
    jab: { len: .29, traf: .1, moc: 8, zas: 1.35, pad: 0, gdzie: 'glowa', k: { 1: [[0, .08, .12], [.1, .14, -.42], [.29, .08, .1]], 3: [[0, -1.1, 0, -.12], [.1, -1.62, 0, -.14], [.29, -1.1, 0, -.12]], 4: [[0, -1.9], [.1, -.05], [.29, -1.9]], 5: G5R, 6: G4 } },
    sierp: { len: .42, traf: .18, moc: 15, zas: 1.25, pad: .12, gdzie: 'glowa', k: { 1: [[0, .06, .15], [.09, .1, .62], [.18, .18, -.75], [.42, .06, 0]], 3: [[0, -1.1, 0, 0], [.09, -1.05, 0, .85], [.18, -1.52, 0, -.55], [.42, -1.1, 0, -.1]], 4: [[0, -1.9], [.09, -1.35], [.18, -1.2], [.42, -1.9]], 5: G5R, 6: G4 } },
    podbrodkowy: { len: .52, traf: .24, moc: 23, zas: 1.2, pad: .55, gdzie: 'glowa', lam: 1, y: [[0, 0], [.13, .3], [.24, -.05], [.52, 0]], k: { 1: [[0, .05, -.1], [.13, .5, -.6], [.24, -.14, .55], [.52, .05, 0]], 5: [[0, -1.1, 0, .1], [.13, -.2, 0, -.05], [.24, -2.1, 0, .28], [.34, -2.35, 0, .28], [.52, -1.1, 0, .1]], 6: [[0, -1.9], [.13, -1.5], [.24, -1.35], [.52, -1.9]], 3: G3L, 4: G4 } },
    niski: { len: .48, traf: .22, moc: 12, zas: 1.35, pad: .1, gdzie: 'nogi', k: { 0: [[0, 0, 0], [.12, 0, -.25], [.22, 0, .5], [.48, 0, 0]], 1: [[0, .05, 0], [.12, .08, -.3], [.22, 0, .15], [.48, .05, 0]], 9: [[0, 0], [.12, .3, 0, -.35], [.22, -.72, 0, .12], [.48, 0]], 10: [[0, 0], [.12, 1.2], [.22, .12], [.48, .05]], 3: G3L, 4: G4, 5: [[0, -1.1, 0, .1], [.22, -.3, 0, -.5], [.48, -1.1, 0, .1]], 6: G4 } },
    kolano: { len: .5, traf: .22, moc: 19, zas: 1.1, pad: .25, gdzie: 'brzuch', lam: 1, k: { 1: [[0, .1], [.1, -.12], [.22, .5], [.5, .05]], 9: [[0, .1], [.1, .4], [.22, -1.85], [.5, 0]], 10: [[0, .1], [.1, .8], [.22, 2.15], [.5, .1]], 3: [[0, -1.3, 0, 0], [.1, -1.95, 0, -.1], [.22, -.95, 0, -.2], [.5, -1.1, 0, -.1]], 4: [[0, -1.2], [.1, -.4], [.22, -1.1], [.5, -1.9]], 5: [[0, -1.3, 0, 0], [.1, -1.95, 0, .1], [.22, -.95, 0, .2], [.5, -1.1, 0, .1]], 6: [[0, -1.2], [.1, -.4], [.22, -1.1], [.5, -1.9]] } },
    okrezny: { len: .72, traf: .31, moc: 27, zas: 1.6, pad: .7, gdzie: 'glowa', lam: 1, k: { 0: [[0, 0, 0], [.15, 0, -.45], [.31, 0, 1.35], [.44, 0, 1.5], [.72, 0, 0]], 1: [[0, 0, 0, 0], [.15, .1, -.3, 0], [.31, 0, -.25, -.5], [.44, 0, -.2, -.45], [.72, .05, 0, 0]], 2: [[0, 0, 0], [.31, 0, -.75], [.72, 0, 0]], 9: [[0, 0], [.15, .1, 0, -.5], [.31, -.35, 0, -1.6], [.44, -.3, 0, -1.35], [.72, 0]], 10: [[0, 0], [.15, 1.7], [.31, .08], [.44, .35], [.72, .05]], 3: [[0, -1.1, 0, 0], [.31, -1.2, 0, .1], [.72, -1.1, 0, -.1]], 4: G4, 5: [[0, -1.1, 0, .1], [.31, .35, 0, -.6], [.72, -1.1, 0, .1]], 6: [[0, -1.8], [.31, -.5], [.72, -1.9]] } },
    lokiec: { len: .4, traf: .17, moc: 17, zas: 1.05, pad: .2, gdzie: 'glowa', k: { 1: [[0, .05, -.1], [.08, .05, -.6], [.17, .16, .75], [.4, .05, 0]], 5: [[0, -1.1, 0, .1], [.08, -1.3, 0, -.8], [.17, -1.62, 0, .5], [.4, -1.1, 0, .1]], 6: [[0, -2.2], [.4, -2.2]], 3: G3L, 4: G4 } },
    bark: { len: .55, traf: .2, moc: 20, zas: 1.3, pad: .85, gdzie: 'cialo', lam: 1, y: [[0, 0], [.2, .22], [.55, 0]], k: { 0: [[0, 0, 0], [.2, 0, .55], [.55, 0, 0]], 1: [[0, .2, 0], [.2, .55, .5], [.55, .1, 0]], 2: [[0, 0, 0], [.2, -.3, -.9], [.55, 0, 0]], 5: [[0, -.6, 0, 0], [.2, -.45, 0, .5], [.55, -.6, 0, 0]], 6: [[0, -1.9], [.2, -2.2], [.55, -1.2]], 3: [[0, -.4, 0, .1], [.2, .5, 0, .4], [.55, -.4, 0, .1]], 4: [[0, -1.2], [.55, -1]] } },
    wyskok: { len: .66, traf: .24, moc: 26, zas: 1.7, pad: 1, gdzie: 'cialo', lam: 1, y: [[0, 0], [.13, -.5], [.32, -.55], [.55, .1], [.66, 0]], k: { 1: [[0, .15], [.24, -.35], [.42, -.2], [.66, .1]], 9: [[0, 0], [.13, -1.2], [.24, -1.6], [.4, -1.5], [.66, 0]], 10: [[0, .4], [.13, 1.5], [.24, .05], [.4, .1], [.66, .2]], 7: [[0, 0], [.24, -.35], [.4, -.3], [.66, 0]], 8: [[0, .2], [.24, 2.1], [.4, 1.9], [.66, .2]], 3: [[0, -.5, 0, .3], [.24, -.2, 0, 1.1], [.66, -.6, 0, .1]], 4: [[0, -.6], [.66, -.8]], 5: [[0, -.5, 0, -.3], [.24, .2, 0, -1.1], [.66, -.6, 0, -.1]], 6: [[0, -.6], [.66, -.8]] } },
    powrot: { len: .6, traf: .26, moc: 33, zas: 1.75, pad: .5, gdzie: 'cialo', kij: 1, ob: 1, k: { 1: [[0, .1, .5], [.12, 0, 1], [.26, .2, -.5], [.37, .2, -.85], [.6, .05, 0]], 5: [[0, -1.2, 0, .6], [.12, -1.55, 0, 1.05], [.26, -1.5, 0, -.15], [.37, -1.2, 0, -.9], [.6, -.6, 0, 0]], 6: [[0, -.9], [.12, -1.5], [.26, -.12], [.37, -.3], [.6, -.9]], 3: [[0, -1.2, 0, 0], [.6, -.8, 0, 0]], 4: [[0, -1.2], [.6, -1.2]] } },
    zgory: { len: .72, traf: .34, moc: 44, zas: 1.7, pad: .85, gdzie: 'glowa', kij: 1, ob: 1, lam: 1, y: [[0, 0], [.18, -.05], [.34, .24], [.72, 0]], k: { 1: [[0, 0, 0], [.18, -.32, -.25], [.34, .6, .12], [.45, .66, .12], [.72, .05, 0]], 5: [[0, -1, 0, 0], [.18, -2.95, 0, .12], [.34, -1.25, 0, .25], [.45, -.9, 0, .25], [.72, -.6, 0, 0]], 6: [[0, -.9], [.18, -1.75], [.34, -.08], [.72, -.9]], 3: [[0, -1, 0, 0], [.72, -.8, 0, 0]], 4: [[0, -1.2], [.72, -1.2]] } },
    pchniecie: { len: .46, traf: .19, moc: 22, zas: 1.8, pad: .1, gdzie: 'brzuch', kij: 1, pch: 1, k: { 1: [[0, .1, -.3], [.09, .1, -.6], [.19, .25, .5], [.46, .05, 0]], 5: [[0, -.9, 0, 0], [.09, -.3, 0, -.1], [.19, -1.35, 0, .2], [.46, -.7, 0, 0]], 6: [[0, -1.4], [.09, -1.9], [.19, -.2], [.46, -1]], 3: [[0, -1, 0, -.1], [.46, -.9, 0, 0]], 4: G4 } },
    zbroni: { len: .5, traf: .21, moc: 24, zas: 1.35, pad: .35, gdzie: 'glowa', k: { 1: [[0, .05, -.2], [.12, -.1, -.6], [.21, .3, .45], [.5, .05, 0]], 5: [[0, -1.2, 0, 0], [.12, -2.5, 0, -.35], [.21, -1.35, 0, .25], [.5, -.6, 0, 0]], 6: [[0, -.8], [.12, -1.5], [.21, -.25], [.5, -.6]], 3: G3L, 4: G4 } },
    kolba: { len: .52, traf: .2, moc: 28, zas: 1.4, pad: .5, gdzie: 'glowa', lam: 1, k: { 1: [[0, .05, -.35], [.1, 0, -.7], [.2, .28, .5], [.52, .08, -.2]] } },
  });
  Object.assign(Bron.CIOSY.prosty, { moc: 13, zas: 1.4, pad: .06, gdzie: 'glowa' }); Object.assign(Bron.CIOSY.lewy, { moc: 12, zas: 1.3, pad: .05, gdzie: 'glowa' }); Object.assign(Bron.CIOSY.kopniak, { moc: 18, zas: 1.5, pad: .5, gdzie: 'brzuch' }); Object.assign(Bron.CIOSY.zamach, { moc: 36, zas: 1.75, pad: .5, gdzie: 'cialo', kij: 1, ob: 1 });
  const STYLE = {
    uliczny: { n: 'Uliczny', opis: 'Pięści, łokieć i kopniak. Z rozbiegu uderza barkiem.', s: ['prosty', 'lewy', 'lokiec', 'kopniak'], bieg: 'bark', L: [.2, 1.92, .62], R: [-.2, 1.88, .46], t: [.1, -.35] },
    boks: { n: 'Boks', opis: 'Szybkie ręce, na końcu podbródkowy. Najlepszy blok.', s: ['jab', 'prosty', 'sierp', 'podbrodkowy'], bieg: 'prosty', L: [.15, 2.08, .6], R: [-.12, 2.06, .44], t: [.2, -.5], blok: .1, szyb: 1.12 },
    kopacz: { n: 'Kopnięcia', opis: 'Niskie kopnięcie, kolano i obrotowe. Z rozbiegu wyskok.', s: ['jab', 'niski', 'kolano', 'okrezny'], bieg: 'wyskok', L: [.26, 2.02, .62], R: [-.26, 1.94, .42], t: [-.02, -.45] },
  }, KIJ = ['zamach', 'powrot', 'zgory'];
  const styl = n => STYLE[n === g.hero || n.hero ? J().styl : n.styl ||= pick(['uliczny', 'uliczny', 'boks', 'kopacz'])] || STYLE.uliczny;
  const T1 = (B, i, x, y, z, w) => { const r = B[i].rotation; r.x += (x - r.x) * w; r.y += (y - r.y) * w; r.z += (z - r.z) * w; };
  const kl1 = (L, t) => { let a = L[0], b = L[L.length - 1]; for (let k = 0; k < L.length - 1; k++) if (t >= L[k][0] && t <= L[k + 1][0]) { a = L[k]; b = L[k + 1]; break; } if (t <= L[0][0]) return L[0][1]; if (t >= L[L.length - 1][0]) return L[L.length - 1][1]; let q = (t - a[0]) / Math.max(.001, b[0] - a[0]); q = q * q * (3 - 2 * q); return a[1] + (b[1] - a[1]) * q; };

  const biodra = a => { const c = Bron.CIOSY[a.cios.k]; return c.y ? kl1(c.y, a.cios.t) : 0; };
  // garda i blok; ck: jak mocno ręce są w górze, bl: zasłona
  function garda(n, a, dt, ck, off) {
    const B = n.u.bones, q = styl(n), t = g.T * (q === STYLE.kopacz ? 6 : 7.5) + (n.fazaG ??= Math.random() * 6), bo = a.kk < .1 ? Math.abs(Math.sin(t)) * .035 * ck : 0; a.bl = (a.bl || 0) + ((a.blok ? 1 : 0) - (a.bl || 0)) * Math.min(1, dt * 16); a.bt = Math.max(0, (a.bt || 0) - dt * 4); const b = a.bl, ud = Math.sin(a.bt * PI) * .1; B[0].position.y += bo - .1 * b;
    T1(B, 1, q.t[0] + .2 * b + a.kk * .3 + ud, q.t[1] * (1 - b * .75), 0, ck); T1(B, 2, -q.t[0] + .18 * b, -q.t[1] * (1 - b * .75), 0, ck); const mx = (u, w) => u + (w - u) * b;
    reach(B, 5, mx(q.R[0], -.12), mx(q.R[1], 2.25) + off + bo * .6, mx(q.R[2], .46) - ud, ck, mx(.4, .2)); reach(B, 3, mx(q.L[0], .13), mx(q.L[1], 2.28) + off + bo * .6, mx(q.L[2], .48) - ud, ck, mx(.4, .2));
  }
  // cios prowadzi całe ciało; na kiju i kolbie są obie dłonie
  const pw = V(); function cios(n, a, dt, doDloni) {
    const c = Bron.CIOSY[a.cios.k], B = n.u.bones, sz = (n === g.hero ? styl(n).szyb : 0) || 1; a.cios.t += dt * sz; const t = a.cios.t; Bron.klucze(B, c.k, t);
    if (a.cios.k === 'kolba') return kolba(n, a, t); if (a.m) { doDloni(); if (c.kij) { const T = c.traf, q = c.pch ? [[0, .3], [T - .1, 1.1], [T, 1.5], [c.len, .4]] : [[0, .3], [T - .13, .15], [T, 1.2], [T + .11, 1.25], [c.len, .3]]; a.m.rotation.set(kl1(q, t), 0, 0); } if (c.ob) { B[6].updateWorldMatrix(true, false); n.g.updateWorldMatrix(true, false); pw.set(0, -.36, .02); B[6].localToWorld(pw); n.g.worldToLocal(pw); reach(B, 3, pw.x, pw.y + .06, pw.z + .02, 1, .4); } }
  }
  const e2 = TH ? new TH.Euler(0, 0, 0, 'YXZ') : null; function kolba(n, a, t) { const m = a.m, B = n.u.bones; if (!m) return; if (a.gdzie !== 'g') { n.g.attach(m); a.gdzie = 'g'; m.scale.setScalar(1); } const f = kl1([[0, 0], [.1, -.25], [.2, 1], [.3, .85], [.52, 0]], t), z = .3 + Math.max(0, f) * .42 + Math.min(0, f) * .3; const p = Math.max(0, f); m.position.set(-.2 - .06 * p, 1.5 + .22 * p, z - .12 * p); m.quaternion.setFromEuler(e2.set(-.35 - p * 2.3, .8 * (1 - p), 0)); const d = m.userData.d, L = d.b || [0, 0, .3]; reach(B, 5, m.position.x, m.position.y, m.position.z, 1, .7); m.updateMatrix(); pw.set(...L).applyMatrix4(m.matrix); reach(B, 3, pw.x, pw.y, pw.z, 1, .5); }
  // krok w stronę celu, dopóki cios nie dojdzie
  function doskok(n, a, dt) { const c = a.cios; if (!c || !(c.d > 0)) return; const C = Bron.CIOSY[c.k], hero = n === g.hero, h = hero ? you.h : n.h, k = Math.min(c.d, c.v * dt); if (c.t > C.traf + .04) { c.d = 0; return; } c.d -= k; const x = (hero ? you.x : n.x) + Math.sin(h) * k, z = (hero ? you.z : n.z) + Math.cos(h) * k, p = g.push(x, z, .42); if (hero) { [you.x, you.z] = p; n.x = you.x; n.z = you.z; n.g.position.x = you.x; n.g.position.z = you.z; } else [n.x, n.z] = p; }
  function zacznij(n, k, cel) { const C = Bron.cios(n, k), a = n.u.ak, x = n === g.hero ? you.x : n.x, z = n === g.hero ? you.z : n.z; let d = cel ? Math.hypot(cel.x - x, cel.z - z) - Math.min(.95, C.zas * .72) : .28; d = cl(d, 0, C.traf * 7.5); a.cios.d = d; a.cios.v = d / C.traf * 1.1; if (n === g.hero || g.volOf(n.x, n.z, 14) > .3) Bron.DZ.zamach(); return C; }

  // ---------- skutki uderzenia ----------
  const REAK = { glowa: { 1: [-.24, .42, 0], 2: [-.45, .7, .22], 3: [-.4, 0, .45], 5: [-.4, 0, -.45] }, brzuch: { 1: [.75, 0, 0], 2: [.35, 0, 0], 3: [-1, 0, -.35], 5: [-1, 0, .35], 4: [-1.3, 0, 0], 6: [-1.3, 0, 0] }, nogi: { 1: [.3, .25, .12], 9: [-.55, 0, 0], 10: [1, 0, 0] }, cialo: { 1: [-.2, .5, .1], 2: [.1, .3, 0], 3: [-.3, 0, .5], 5: [-.3, 0, -.5] } };
  function zachwiej(n, gdzie = 'glowa', t = .45) { const u = n.u || g.hero.u; u.reak = { k: gdzie, t: 0, len: Math.max(.35, t), s: Math.random() < .5 ? 1 : -1 }; n.osz = g.T + t; }
  function reakcja(n, dt) { const r = n.u.reak; if (!r) return; r.t += dt; if (r.t > r.len || n.down || n.tum) { n.u.reak = null; return; } const w = r.t < .07 ? r.t / .07 : 1 - (r.t - .07) / (r.len - .07), R = REAK[r.k] || REAK.cialo; for (const i in R) { const q = R[i]; T1(n.u.bones, i, q[0], q[1] * r.s, q[2] * (i === '3' || i === '5' ? 1 : r.s), cl(w * 1.15, 0, 1)); } }
  // zwraca, jaka część siły przejdzie przez blok
  function przezBlok(n, o) {
    const hero = !!n.hero, a = hero ? heroA() : n.u.ak; if (!a || !a.blok || a.cios || !o.kto) return 1; const h = hero ? you.h : n.h, k = Math.atan2(o.kto.x - n.x, o.kto.z - n.z); if (Math.abs(angD(k, h)) > 1.25) return 1; a.bt = 1; Bron.DZ.blok(hero ? 1 : g.volOf(n.x, n.z, 20), g.panOf(n.x, n.z)); if (!hero && n.b) { n.b.zasl = Math.min(n.b.zasl || 0, g.T + .22); n.b.pauza = 0; }
    if (hero && g.T - (A().blokT || -9) < .32) { A().kontra = g.T + 1.3; zachwiej(o.kto, 'cialo', 1); if (g.T - (A().konT || -99) > 8) { A().konT = g.T; Life.kit.toast('Kontra! Teraz uderz.'); } return 0; } return o.lam ? .55 : hero ? styl(n).blok || .2 : .25;
  }
  function trafiony(n, o) { const c = o.cios ? Bron.CIOSY[o.cios] : null, gd = c ? c.gdzie : 'cialo'; if (n.down || n.tum) return; const T = g.T, tw = n.tward > T; zachwiej(n, gd, tw ? .12 : c ? .22 + c.moc * .011 : .4);
    // po trzech ciosach z rzędu przeciwnik zbiera się w sobie: zasłania się i oddaje
    if (!n.hero && n.b) { n.trN = T - (n.trT || -9) < 1.2 ? (n.trN || 0) + 1 : 1; n.trT = T; if (n.trN >= 3 && !tw) { n.trN = 0; n.tward = T + 2.2; n.osz = 0; n.b.zasl = T + rnd(.45, .9); n.b.pauza = 0; n.b.ser = 0; } } if (tw) return; if (n.u.ak && !n.hero && n.u.ak.cios && !n.u.ak.cios.bylo) n.u.ak.cios = null; }

  // ---------- jak walczą przeciwnicy ----------
  function walcz(n, dt, C, d, kat, a, idz) {
    const b = n.b, T = g.T, L = n.b0 === 'kij' ? KIJ : styl(n).s; let v = 0; n.h = kat; a.yaw = kat; a.cel = d < 5 ? 1 : 0; a.blok = 0; const bok = () => { const s = (b.kier ?? kat) - kat; n.h = kat; a.lx = Math.sin(s); a.lz = Math.cos(s); };
    if (a.cios) { doskok(n, a, dt); const q = Bron.CIOSY[a.cios.k]; if (!a.cios.bylo && a.cios.t >= q.traf) { a.cios.bylo = 1; Walka.uderz(n, a.w, a.cios.k, n.h); } return 0; }
    if (n.osz > T) { b.ser = 0; v = idz(n, n.x - Math.sin(kat) * 2, n.z - Math.cos(kat) * 2, 1.3, dt); bok(); return v; }
    if (d > 4) { v = idz(n, C.x, C.z, 6, dt); n.h = b.kier ?? kat; a.cel = 0; return v; }
    const ca = C.u && C.u.ak && C.u.ak.cios; if (ca && !ca.bylo && ca !== b.widz && d < 2.1) { b.widz = ca; const r = Math.random(), um = n.um ?? (n.cop ? .4 : .3); if (r < um) b.zasl = T + rnd(.35, .75); else if (r < um + .13) b.odsk = T + .2; }
    if (b.zasl > T) { a.blok = 1; a.lx = 0; a.lz = 1; return 0; } if (b.odsk > T) { v = idz(n, n.x - Math.sin(kat) * 2, n.z - Math.cos(kat) * 2, 5, dt); bok(); return v; }
    if (b.pauza > T) { b.str ||= Math.random() < .5 ? 1 : -1; if (Math.random() < dt * .5) b.str *= -1; const k = d < 1.7 ? 2.5 : d > 2.5 ? .7 : 1.57, h = kat + b.str * k; v = idz(n, n.x + Math.sin(h) * 2, n.z + Math.cos(h) * 2, 1.6, dt); bok(); return v; }
    if (d > 2) { v = idz(n, C.x, C.z, d > 3 ? 4.6 : 3.4, dt); bok(); return v; }
    if (a.cz <= 0) { if (!b.ser && Ludzie.L.filter(q => q !== n && q.cel === C && q.b.atT > T).length >= (C.hero ? 1 : 2)) { b.pauza = T + rnd(.4, .9); return 0; } b.ser = (b.ser || 0) + 1; b.atT = T + .9; const k = L[(b.ser - 1) % L.length], q = zacznij(n, k, C); a.cz = q.len + rnd(.04, .2); if (b.ser >= 2 + Math.random() * 3) { b.ser = 0; b.pauza = T + rnd(.7, 1.8); } } return 0;
  }

  // ---------- osłony ----------
  // wszystkie ściany, murki, drzewa i auta w pobliżu jako prostokąty albo koła
  function sciany(x, z, R) {
    const W = [], t = g.lists(x, z), y = World.y(x, z), dod = (q, o) => { if (q.y1 - y >= .62 && q.y0 - y < .6) W.push({ q, ...o }); };
    for (const s of t.solid) if (Math.abs(s.x - x) < s.a + R && Math.abs(s.z - z) < s.b + R) dod({ x: s.x, z: s.z, a: s.a, b: s.b, s: 0, c: 1, y0: y - 1, y1: y + (s.h || 3) }, {});
    const by = new Set(); for (const [i, j] of [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R]]) for (const q of Silnik.bryly.stale(g.lists(x + i, z + j), x + i, z + j)) if (!by.has(q)) { by.add(q); if (q.o && q.o.off || Math.max(q.a || q.r, q.b || q.r) < .3) continue; dod(q, { rz: q.o }); } if (Bud.B.length) for (const q of Bud.bryly(x, z, 0) || []) if (Math.max(q.a || q.r, q.b || q.r) >= .3) dod(q, {});
    for (const r of t.round) if (!r.plot && r.r > .28 && Math.hypot(r.x - x, r.z - z) < r.r + R) dod({ x: r.x, z: r.z, r: r.r * (r.tall ? .5 : .85), y0: y - 1, y1: y + 3 }, {});
    for (const c of Walka.pojazdy(x, z, R + 4)) if (Math.abs(c.v || 0) < 1.2 && !c.spalony && c !== you.car && !Walka.SPAL.has(c)) { const q = Silnik.bryly.z(c); if (!q.r && !q.dwa) dod({ ...q }, { auto: c }); } return W;
  }
  // miejsce na ścianie: n wskazuje od ściany do człowieka, t wzdłuż ściany, al położenie na niej
  function sciana(w, x, z) {
    const q = w.q, dx = x - q.x, dz = z - q.z; let n, t, dep, len; if (q.r) { const d = Math.hypot(dx, dz) || 1; n = [dx / d, dz / d]; t = [n[1], -n[0]]; dep = q.r; len = q.r * .6; }
    else { const a = dx * q.c - dz * q.s, b = dx * q.s + dz * q.c; if (Math.abs(a) - q.a > Math.abs(b) - q.b) { const i = Math.sign(a) || 1; n = [q.c * i, -q.s * i]; t = [q.s, q.c]; dep = q.a; len = q.b; } else { const j = Math.sign(b) || 1; n = [q.s * j, q.c * j]; t = [q.c, -q.s]; dep = q.b; len = q.a; } }
    const al = dx * t[0] + dz * t[1], od = dx * n[0] + dz * n[1] - dep; return { ...w, n, t, dep, len, al, od, bok: q.a >= q.b ? 0 : 1 };
  }
  const OD = .44, punkt = (o, al, od = OD) => [o.q.x + o.n[0] * (o.dep + od) + o.t[0] * al, o.q.z + o.n[1] * (o.dep + od) + o.t[1] * al];
  const wzdluz = o => o.auto && o.len > o.q.b - .01, wys = (o, al = o.al) => { const h = o.q.y1 - World.y(...punkt(o, al)); return o.auto ? wzdluz(o) && Math.abs(al) < o.len * .6 ? h - .42 : .95 : h; };
  // najlepsza osłona w zasięgu; gd: kierunek, z którego grozi niebezpieczeństwo
  function naj(R, gd, x = you.x, z = you.z) {
    let b = null, bd = 1e9; for (const w of sciany(x, z, R + .6)) { const o = sciana(w, x, z); if (o.od > R || o.od < -.3 || Math.abs(o.al) > o.len + R * .6 || (o.q.r ? o.q.r < .3 : o.len < .36)) continue; const m = Math.max(0, o.len - .2); o.al = cl(o.al, -m, m); const [px, pz] = punkt(o, o.al), d = Math.hypot(px - x, pz - z), zg = gd ? o.n[0] * gd[0] + o.n[1] * gd[1] : -1; if (zg > .35) continue; const k = d + (zg > -.3 ? 1.2 : 0) + (o.len < .5 ? .4 : 0); if (k < bd && g.free(px, pz, .3)) { bd = k; b = o; } } return b;
  }
  const grozi = () => { const w = Ludzie.L.filter(n => Ludzie.zyje(n) && n.cel === Walka.HERO).sort((a, b) => Math.hypot(a.x - you.x, a.z - you.z) - Math.hypot(b.x - you.x, b.z - you.z))[0]; return w ? (d => [(w.x - you.x) / d, (w.z - you.z) / d])(Math.hypot(w.x - you.x, w.z - you.z) || 1) : [Math.sin(you.yaw), Math.cos(you.yaw)]; };
  function schowaj(R = 1.7, gd = grozi()) { if (you.car || you.tum || you.y > .3) return false; const o = naj(R, gd); if (!o) return false; wejdz(o); return true; }
  function wejdz(o) { O = o; O.wy = 0; O.kk = 0; O.odch = 0; O.kier = 1; O.t0 = g.T; const m = Math.abs(o.al) > .01 ? Math.sign(o.al) : 1; O.kier = m; A().kuca = 0; A().on = 0; Bron.DZ.oprzyj(); if (!J().porO) { J().porO = 1; g.say(View.mouse ? 'Jesteś za osłoną. Prawy przycisk myszy: wychylenie. Lewy: strzał na ślepo.' : 'Jesteś za osłoną. Celownik: wychylenie i strzał. Sam strzał: na ślepo, znad osłony.', 6500); } }
  function wyjdz() { if (!O) return; O = null; const a = heroA(); if (a) { a.osl = null; a.gora = 0; } }
  // dokąd się wychylić, żeby strzelać: nad niską osłoną w miejscu, przy wysokiej i przy kabinie auta do najbliższego rogu
  function wychyl(o) { const h = wys(o); if (o.auto && wzdluz(o) && Math.abs(o.al) < o.len * .64) { const s = Math.sign(o.al) || o.kier; return { al: s * o.len * .72, s, wys: 0 }; } if (h <= 1.32) return { al: o.al, s: 0, wys: 0 }; const s = o.len - Math.abs(o.al) < 1.9 ? Math.sign(o.al) || o.kier : 0; if (!s) return null; for (const q of [s, -s]) { if (q !== s && o.len * 2 > 2.4) break; const al = q * (o.len + .4), [x, z] = punkt(o, al); if (g.free(x, z, .3)) return { al, s: q, wys: 1 }; } return null; }

  // ---------- unik i przeskok ----------
  function skok(mx, mz, mag) { // przycisk skoku: w walce przewrót, przy niskiej przeszkodzie przeskok
    if (you.car || you.tum || you.y > .1 || Life.inside || P || S) return !!(P || S); const a = heroA(), kier = mag > .25 ? [mx, mz] : null; if (O) { if (przeskocz(O, O.al)) return true; if (!kier) { wyjdz(); return true; } }
    const h = kier || [Math.sin(you.h), Math.cos(you.h)]; if (!O) { const o = naj(.95, h); if (o && o.n[0] * h[0] + o.n[1] * h[1] < -.6 && przeskocz(o, o.al)) return true; }
    if (!a || a.cios && !a.cios.bylo) return false; const walka = Walka.celuje() || a.blok || O || a.cel || Ludzie.L.some(n => n.cel === Walka.HERO && Math.hypot(n.x - you.x, n.z - you.z) < 14); if (!walka || !kier) return false; wyjdz(); P = { t: 0, len: .62, dx: kier[0], dz: kier[1], on: A().on }; a.cios = null; a.prz = 0; a.prw = P; you.touch = performance.now(); Snd.jump(); return true;
  }
  function przeskocz(o, al) { const h = o.q.y1 - World.y(you.x, you.z), gl = o.dep * 2, maska = o.auto && (!wzdluz(o) ? 0 : Math.abs(al) > o.len * .62); if (o.q.r && o.q.r > .7 || (o.auto ? !maska : h > 1.38) || gl > (o.auto ? 2.3 : 1.5)) return false; const [x1, z1] = [o.q.x - o.n[0] * (o.dep + .62) + o.t[0] * al, o.q.z - o.n[1] * (o.dep + .62) + o.t[1] * al]; if (!g.free(x1, z1, .36) || World.wet(x1, z1) || Math.abs(World.y(x1, z1) - World.y(you.x, you.z)) > .9) return false; wyjdz(); S = { t: 0, len: .5 + gl * .13, x0: you.x, z0: you.z, x1, z1, h: o.auto ? .95 : h, dx: -o.n[0], dz: -o.n[1] }; you.h = Math.atan2(S.dx, S.dz); Snd.jump(); return true; }
  // co ma robić ruch: null oddaje sterowanie grze
  function ruch(dt, mx, mz, mag) {
    if (you.car || you.tum || you.down) { P = S = null; O = null; return null; } if (P) return [P.dx, P.dz, 1]; if (S) return [S.dx, S.dz, 0]; if (!O) return null; if (Walka.celuje() || O.wy > .3) return [0, 1, 0];
    const al = mx * O.t[0] + mz * O.t[1], od = mx * O.n[0] + mz * O.n[1]; if (mag > .35 && od > .74) { if ((O.odch += dt) > .2) { wyjdz(); return null; } } else O.odch = 0; if (mag < .15 || Math.abs(al) < .35) return [O.t[0], O.t[1], 0]; const s = Math.sign(al), m = Math.max(0, O.len - .2); O.kier = s; if (s * O.al >= m - .02) return [O.t[0], O.t[1], 0]; return [O.t[0] * s, O.t[1] * s, Math.min(1, mag)];
  }
  const tempo = () => P ? .7 : O ? (O.kk > .8 ? .26 : .34) : 1;
  // po ruchu gracza: pilnuje miejsca przy ścianie i przysiadu
  function gracz(dt, h, a, ok) {
    if (S) { S.t += dt; const p = Math.min(1, S.t / S.len), e = p * p * (3 - 2 * p), y = World.y(S.x0, S.z0) + (World.y(S.x1, S.z1) - World.y(S.x0, S.z0)) * e + Math.sin(PI * Math.min(1, p * 1.04)) * (S.h * .52 + .1); you.x = S.x0 + (S.x1 - S.x0) * e; you.z = S.z0 + (S.z1 - S.z0) * e; you.h = Math.atan2(S.dx, S.dz); h.g.position.set(you.x, y, you.z); przeskokPoza(h.u.bones, p); you.y = you.vy = 0; you.by = undefined; if (p >= 1) { S = null; you.sy = World.y(you.x, you.z); Snd.land(); Kroki.lad(g.hero, 8); } return; }
    if (P) { P.t += dt; you.h = Math.atan2(P.dx, P.dz); you.unikT = P.t > .04 && P.t < .46 ? g.T + .05 : 0; if (P.t >= P.len || !ok) { P = null; a.prw = null; h.u.bones[0].rotation.x = 0; you.unikT = 0; } return; }
    const Q = A(); if (Q.blok && a.w && a.w.typ === 'biala') { const n = Walka.najblizszy(PI, 4, you.h, 1); if (n) you.h += angD(Math.atan2(n.x - you.x, n.z - you.z), you.h) * Math.min(1, dt * 14); }
    if (!O) { a.osl = null; a.gora = 0; Q.ramC = 1; return; } if (!ok || you.y > .3) { wyjdz(); return; } if (O.auto) { if (Math.abs(O.auto.v || 0) > 1.2 || O.auto.spalony || !O.auto.g.parent) { wyjdz(); return; } } if (O.rz && O.rz.off) { wyjdz(); return; }
    const on = Walka.celuje(), dx = you.x - O.q.x, dz = you.z - O.q.z; if (on && !O.cel) { O.cel = wychyl(O); if (!O.cel) { wyjdz(); return; } } if (!on && O.wy < .05) { O.cel = null; if (Math.abs(dx * O.n[0] + dz * O.n[1] - O.dep - OD) > 1.5) { wyjdz(); return; } const m = Math.max(0, O.len - .2), al = cl(dx * O.t[0] + dz * O.t[1], -m, m); O.al = al; }
    O.wy += ((on ? 1 : 0) - O.wy) * Math.min(1, dt * 11); const cel = O.cel, al = cel ? O.al + (cel.al - O.al) * O.wy : O.al, [x, z] = punkt(O, al), k = Math.min(1, dt * 16); you.x += (x - you.x) * k; you.z += (z - you.z) * k; const hh = wys(O, al), nis = hh <= 1.5 || !!O.auto; O.kk = nis ? cl((1.82 - hh) / .28, 1.1, 1.6) : .14; O.wysoka = !nis; const kk = on ? hh <= 1.32 && !cel.wys ? cl((1.06 - hh) / .28, 0, 1) : 0 : O.kk; a.kuca = kk;
    Q.ramC = on && cel && cel.s ? (O.t[0] * cel.s * -Math.cos(you.yaw) + O.t[1] * cel.s * Math.sin(you.yaw) > 0 ? 1 : -1) : 1; if (!on) you.h = nis ? Math.atan2(-O.n[0] + O.t[0] * O.kier * .55, -O.n[1] + O.t[1] * O.kier * .55) : Math.atan2(O.n[0] + O.t[0] * O.kier * .45, O.n[1] + O.t[1] * O.kier * .45); if (!on && Q.ruch) you.h = Math.atan2(O.t[0] * O.kier, O.t[1] * O.kier); a.osl = on ? null : { nis, s: O.t[0] * O.kier * O.n[1] - O.t[1] * O.kier * O.n[0] > 0 ? 1 : -1 }; const zb = (O.wysoka && !Q.ruch ? .2 : .1) * (1 - O.wy); h.g.position.x -= O.n[0] * zb; h.g.position.z -= O.n[1] * zb;
  }
  // strzał bez wychylania: ręka idzie nad osłonę albo za róg; duży rozrzut
  function slepo(w) { if (!O) return null; const nis = !O.wysoka, a = heroA(), cel = Walka.najblizszy(1.1, Math.min(35, w.zas), Math.atan2(-O.n[0], -O.n[1])); let x, z, y; if (nis) { const kab = O.auto && wzdluz(O) && Math.abs(O.al) < O.len * .64, h = kab ? .95 : wys(O); [x, z] = punkt(O, kab ? (Math.sign(O.al) || O.kier) * O.len * .72 : O.al, .1); y = World.y(you.x, you.z) + h + .16; a.gora = cl((h + .1) / .6 - 1.93 + .46 * a.kk, 0, .8); } else { const s = O.len - Math.abs(O.al) < 1 ? Math.sign(O.al) || O.kier : 0; if (!s) { if (!(O.pod > g.T)) { O.pod = g.T + 6; g.say('Podejdź do rogu, żeby strzelać zza osłony.', 2200); } return null; } [x, z] = punkt(O, s * (O.len + .2), .3); y = World.y(you.x, you.z) + 1.18; a.gora = 0; O.kier = s; } const P0 = V(x, y, z), Q = cel ? Walka.pktCel(cel) : V(x - O.n[0] * 25, y - .1, z - O.n[1] * 25); return { P: P0, Q }; }

  // ---------- pozy ----------
  function przewrot(n, a) { const B = n.u.bones, p = cl(a.prw.t / a.prw.len, 0, 1), e = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2, w = Math.min(1, Math.sin(PI * p) * 1.9); B[0].rotation.x = 2 * PI * e; B[0].position.y = 1.1 - .58 * w; T1(B, 1, .85, 0, 0, w); T1(B, 2, .75, 0, 0, w); for (const [i, s] of [[3, 1], [5, -1]]) { T1(B, i, -1.35, 0, -.25 * s, w); T1(B, i + 1, -1.7, 0, 0, w); } for (const [i, s] of [[7, 1], [9, -1]]) { T1(B, i, -1.95, 0, .1 * s, w); T1(B, i + 1, 2.2, 0, 0, w); } }
  function przeskokPoza(B, p) { const w = Math.min(1, Math.sin(PI * p) * 2.2); B[0].rotation.set(0, 0, 0); T1(B, 1, .55, .35, -.35, w); T1(B, 2, -.35, -.2, .2, w); T1(B, 3, -.9, 0, .1, w); T1(B, 4, -.1, 0, 0, w); T1(B, 5, .3, 0, -1.2, w); T1(B, 6, -.5, 0, 0, w); T1(B, 7, -1.7, 0, -.35, w); T1(B, 8, 1.1, 0, 0, w); T1(B, 9, -1.25, 0, -.75, w); T1(B, 10, .5, 0, 0, w); }
  // plecy przy wysokiej ścianie: tułów zwrócony od muru, głowa patrzy za róg; przy niskiej osłonie pochylony
  function przyMurze(n, a, w, bron) { if (a.osl) a.osP = a.osl; const q = a.osP, B = n.u.bones; if (!q) return; const s = q.s; if (q.nis) { T1(B, 1, .42, .25 * s, 0, w); T1(B, 2, -.35, -.1 * s, 0, w); if (!bron) { reach(B, 3, .3, 1.0, .5, w, .4); reach(B, 5, -.3, 1.0, .45, w, .4); } } else { T1(B, 1, -.06, -.12 * s, 0, w); T1(B, 2, .02, -1.05 * s, 0, w); if (!bron) { T1(B, 3, .22, 0, .3, w); T1(B, 4, -.12, 0, 0, w); T1(B, 5, .22, 0, -.3, w); T1(B, 6, -.12, 0, 0, w); } } }

  // ---------- długa broń na plecach ----------
  let pl = null, plId = ''; function plecy(h, pokaz) { const L = ['snajperka', 'karabin', 'strzelba', 'pm', 'wyrzutnia'], id = pokaz ? L.find(k => J().bron[k] && k !== J().wyb) || '' : ''; if (id === plId && (!pl || pl.parent === h.u.bones[1])) return; if (pl && pl.parent) pl.parent.remove(pl); pl = null; plId = id; if (!id) return; pl = Bron.model(id); h.u.bones[1].add(pl); pl.position.set(id === 'wyrzutnia' ? .1 : .12, .3, REAL ? -.19 : -.33); pl.rotation.set(-PI / 2, 0, .5, 'ZYX'); pl.rotation.set(-PI / 2 + .02, .5, 0); }

  return { STYLE, KIJ, styl, biodra, garda, cios, zacznij, doskok, zachwiej, reakcja, przezBlok, trafiony, walcz, schowaj, naj, wejdz, wyjdz, wychyl, skok, ruch, tempo, gracz, slepo, przewrot, przyMurze, plecy, sciany, sciana, wys, grozi, get O() { return O; }, get zajety() { return !!(P || S); }, start(G) { g = G; you = G.you; } };
})();

// ---------- zapory: bariery, worki z piaskiem i skrzynie w miejscach strzelanin ----------
const Zapory = (() => {
  const PI = Math.PI; let g = null, you = null, sT = 0; const Q = [], KR = 8;
  // a, b: pół szerokości i pół długości; h: wysokość
  const RO = {
    bariera: { a: 1.15, b: .3, h: .98, kit: k => { k.rb('#b9b6ae', 2.3, .3, .6, .03, 0, .15, 0, { mt: 'beton' }); k.rb('#c4c1b8', 2.3, .3, .42, .05, 0, .4, 0, { mt: 'beton' }); k.rb('#cbc8bf', 2.3, .5, .26, .04, 0, .74, 0, { mt: 'beton' }); for (const s of [-.75, 0, .75]) k.box(s ? '#c8553d' : '#efe9dc', .5, .12, .27, s, .82, 0, { f: 1 }); } },
    worki: { a: 1.1, b: .36, h: .95, kit: k => { for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r % 2; i++) k.rb(['#b59a6b', '#a98f61', '#bda274'][(i + r) % 3], .56, .25, .42 - r * .03, .1, -.82 + i * .55 + (r % 2) * .27, .13 + r * .235, (i % 2 ? .03 : -.02), { r: [0, (i * 7 + r * 3) % 5 * .03 - .06, 0], mt: 'mat' }); } },
    skrzynia: { a: .56, b: .56, h: 1.1, kit: k => { k.box('#a9794a', 1.04, 1.04, 1.04, 0, .55, 0, { mt: 'deski' }); for (const y of [.09, 1.02]) for (const s of [1, -1]) { k.box('#8a5f38', 1.12, .13, .06, 0, y, s * .53, { mt: 'deski' }); k.box('#8a5f38', .06, .13, 1.12, s * .53, y, 0, { mt: 'deski' }); } for (const s of [1, -1]) for (const q of [1, -1]) k.box('#8a5f38', .12, 1, .06, s * .5, .55, q * .535, { mt: 'deski' }); } },
    stos: { a: .9, b: .56, h: 1.95, kit: k => { const s = (x, y, z, w) => { k.box('#a9794a', w, .94, .98, x, y + .48, z, { mt: 'deski' }); for (const q of [.06, .9]) k.box('#8a5f38', w + .06, .11, 1.05, x, y + q, z, { mt: 'deski' }); }; s(-.44, 0, 0, .86); s(.46, 0, .03, .86); s(.05, .97, 0, .86); } },
  }, kity = {};
  const MIEJSCA = () => [...Chaos.TER.map(t => [t.x, t.z]), [97, 22], [82, -34], [238, 16]];
  function dodaj(t, x, z, h) {
    const R = RO[t], m = still(kity[t] ||= (() => { const k = new Kit(); R.kit(k); return k; })(), Mat.inkFine), y = World.y(x, z); m.position.set(x, y, z); m.rotation.y = h; m.castShadow = true; g.S.add(m); const q = { x, z, a: R.a, b: R.b, s: Math.sin(h), c: Math.cos(h), r: 0, y0: y - .2, y1: y + R.h, o: null, zap: t }; q.R = Math.hypot(q.a, q.b); const e = { q, m, t: new Set() }; wstaw(e); return e;
  }
  // bryła trafia do tej samej siatki co ławki i płoty, więc działa na ludzi, auta i pociski
  function wstaw(e) { const q = e.q, R = q.R + 1.4; for (let i = Math.floor((q.x - R) / KR); i <= Math.floor((q.x + R) / KR); i++) for (let j = Math.floor((q.z - R) / KR); j <= Math.floor((q.z + R) / KR); j++) { const t = World.tile(i * KR + KR / 2, j * KR + KR / 2); if (!t) continue; const S = t.siatka ||= new Map(), w = i * 4096 + j, L = S.get(w); if (L) { if (!L.includes(q)) L.push(q); } else S.set(w, [q]); } }
  function wyjmij(e) { const q = e.q; g.S.remove(e.m); q.o = { off: 1 }; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const t = World.tile(q.x + i * KR, q.z + j * KR); if (t && t.siatka) for (const L of t.siatka.values()) { const k = L.indexOf(q); if (k >= 0) L.splice(k, 1); } } }
  function zbuduj(M) { // stałe miejsca: te same przy każdej wizycie
    let s = Math.abs(M.x * 73 + M.z * 179) % 997 + 1; const los = () => (s = s * 16807 % 2147483647) / 2147483647, T = ['bariera', 'worki', 'skrzynia', 'bariera', 'stos', 'worki', 'skrzynia']; M.L = []; const a0 = los() * 6.28;
    for (let i = 0; i < 90 && M.L.length < 7; i++) { const a = a0 + i * 2.4, r = 3.2 + los() * (i < 40 ? 7.5 : 11), x = M.x + Math.sin(a) * r, z = M.z + Math.cos(a) * r, t = T[M.L.length]; let h = a + (los() - .5) * .5; const R = RO[t]; if (Road.at(x, z).d < 8.2 || World.wet(x, z) || Math.hypot(x - you.x, z - you.z) < 3 || M.L.some(e => Math.hypot(e.q.x - x, e.q.z - z) < 3.1)) continue; let ok = 1; for (const f of [-1, -.5, 0, .5, 1]) for (const w of [-1, 1]) if (!g.free(x + Math.cos(h) * f * (R.a + .5) + Math.sin(h) * w * .8, z - Math.sin(h) * f * (R.a + .5) + Math.cos(h) * w * .8, .5)) ok = 0; if (!ok || Math.abs(World.y(x + 1, z) - World.y(x - 1, z)) > .35) continue; M.L.push(dodaj(t, x, z, h)); }
  }
  function tick(dt) { if ((sT -= dt) > 0 || Life.inside) return; sT = .8; if (!Q.length) for (const [x, z] of MIEJSCA()) Q.push({ x, z, L: null }); for (const M of Q) { const d = Math.hypot(M.x - you.x, M.z - you.z); if (!M.L && d < 130 && World.tile(M.x, M.z) && (d > 45 || !M.byl || !g.widac(M.x, M.z))) { M.byl = 1; zbuduj(M); } else if (M.L && d > 190) { for (const e of M.L) wyjmij(e); M.L = null; } else if (M.L && d < 130) for (const e of M.L) wstaw(e); } }
  return { RO, Q, dodaj, wyjmij, tick, get wszystkie() { return Q.flatMap(M => M.L ? M.L.map(e => e.q) : []); }, start(G) { g = G; you = G.you; } };
})();
