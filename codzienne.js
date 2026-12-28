// Codzienne czynności mieszkańców San Ventury: zakupy, telefon w ręku, torebka, kawa, lody, teczka, spacer z psem, wystawy, zdjęcia, bieganie, sprzątanie, kurier.
// Każdy człowiek dostaje rolę (n.co). Rzeczy leżą w dłoniach w układzie postaci, a ręka, która coś trzyma, nie macha i nie gestykuluje.
// Uderzony albo przewrócony człowiek upuszcza to, co niósł.
const Codz = (() => {
  const TH = window.THREE, PI = Math.PI, rnd = (a, b) => a + Math.random() * (b - a), los = L => L[Math.random() * L.length | 0], cl = (x, a, b) => Math.max(a, Math.min(b, x)), kat = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  let g = null, you = null; const D = (x, z) => Math.hypot(x - you.x, z - you.z), v1 = new TH.Vector3(), v2 = new TH.Vector3(), v3 = new TH.Vector3(), q1 = new TH.Quaternion();

  // ---------- rzeczy ----------
  // punkt zerowy to dłoń; wymiary w jednostkach postaci (jedna to około 77 cm)
  const ucha = (k, c, sz, wy, z, y = 0) => { for (const s of [1, -1]) k.add(G3.ring(.09, PI, 12), c, 0, y - wy, s * z, { s: [sz, wy + .012, .11], mt: 'skora' }); };
  const KSZT = {
    torebka(k, c) { const d = shade(c, .72); ucha(k, d, .1, .16, .03); k.rb(c, .36, .23, .13, .035, 0, -.28, 0, { mt: 'skora' }); k.rb(shade(c, .88), .365, .13, .14, .03, 0, -.215, .004, { mt: 'skora' }); k.box('#d8b45a', .05, .032, .02, 0, -.275, .074, { mt: 'metal' }); for (const s of [1, -1]) k.ball('#d8b45a', .016, s * .1, -.17, .055, { n: 6, m: 5, mt: 'metal' }); },
    kuferek(k, c) { const d = shade(c, .7); ucha(k, d, .085, .13, .0); k.cap(c, .1, .1, .19, 0, -.23, 0, { r: [0, 0, PI / 2], n: 12, mt: 'skora' }); k.rb(c, .33, .15, .19, .05, 0, -.255, 0, { mt: 'skora' }); k.box(d, .33, .014, .02, 0, -.14, 0, { mt: 'skora' }); k.box('#d8b45a', .035, .026, .02, .11, -.145, .012, { mt: 'metal' }); },
    torba(k, c) { const j = c === '#c9a273' ? '#8a6a44' : '#ffffff'; for (const s of [1, -1]) k.add(G3.ring(.05, PI, 10), j, 0, -.12, s * .06, { s: [.085, .125, .1], mt: 'plotno' }); k.box(c, .36, .42, .15, 0, -.33, 0, { mt: 'plotno' }); k.box(shade(c, .8), .33, .012, .125, 0, -.119, 0); k.box(j, .2, .1, .156, 0, -.3, 0); k.box(c, .15, .055, .16, 0, -.3, 0); },
    siatka(k, c) { for (const s of [1, -1]) k.add(G3.ring(.07, PI, 10), c, 0, -.14, s * .05, { s: [.075, .145, .12], mt: 'plotno' }); k.ball(c, [.17, .2, .115], 0, -.33, 0, { n: 12, m: 9, mt: 'plotno' }); k.cap('#d9a05a', .034, .034, .3, .07, -.12, 0, { r: [0, 0, -.28], n: 8 }); k.ball('#5f9a3f', [.055, .08, .05], -.075, -.15, .01, { n: 8, m: 6 }); k.ball('#d8483a', .045, 0, -.17, .045, { n: 8, m: 6 }); },
    zakupy(k) { k.box('#c39a68', .32, .36, .21, 0, -.02, 0, { mt: 'plotno' }); k.box('#7d5f3a', .29, .01, .18, 0, .158, 0); k.cap('#d9a05a', .034, .03, .34, .07, .25, .01, { r: [.1, 0, -.2], n: 8 }); k.cap('#e8efe2', .022, .022, .2, -.06, .2, .03, { r: [.05, 0, .12], n: 7 }); k.ball('#5f9a3f', [.05, .1, .035], -.085, .34, .03, { n: 8, m: 6 }); k.ball('#d8483a', .042, -.02, .175, -.05, { n: 8, m: 6 }); k.ball('#e8a03a', .042, .02, .175, .06, { n: 8, m: 6 }); },
    aktowka(k, c) { k.add(G3.ring(.13, PI, 10), shade(c, .6), 0, -.05, 0, { s: [.07, .055, .16], mt: 'skora' }); k.rb(c, .5, .34, .11, .025, 0, -.225, 0, { mt: 'skora' }); k.box(shade(c, .7), .505, .014, .115, 0, -.17, 0, { mt: 'skora' }); for (const s of [1, -1]) k.box('#cdb06a', .05, .035, .02, s * .15, -.165, .056, { mt: 'metal' }); },
    kubek(k, c) { k.cyl('#f7f4ee', .046, .15, 0, .0, 0, { n: 12, t: 1.25 }); k.cyl(c, .054, .06, 0, .0, 0, { n: 12, t: 1.1 }); k.cyl('#3a2b22', .06, .018, 0, .083, 0, { n: 12 }); k.cyl('#3a2b22', .05, .014, 0, .098, 0, { n: 12 }); },
    lod(k, c) { k.cyl('#d9a05a', .012, .15, 0, .01, 0, { n: 9, t: 3.6 }); k.ball(c, [.052, .05, .052], 0, .115, 0, { n: 10, m: 8 }); k.ball('#fff3df', [.043, .042, .043], .006, .172, 0, { n: 10, m: 8 }); },
    telefon(k, c) { k.rb(c, .098, .2, .016, .008, 0, .03, 0); k.box('#bfe6f2', .086, .182, .003, 0, .03, .0085, { f: 1 }); k.box('#ffffff', .066, .03, .002, 0, .085, .0105, { f: 1 }); k.box('#5a9ad8', .066, .055, .002, 0, .025, .0105, { f: 1 }); k.box('#1b1d22', .034, .036, .006, -.02, .1, -.0095); },
    gazeta(k) { for (const s of [1, -1]) { k.box('#efece2', .27, .37, .006, s * .13, .08, -.02, { r: [0, s * .32, 0] }); k.box('#55534e', .2, .035, .004, s * .13, .21, -.013, { r: [0, s * .32, 0] }); for (let i = 0; i < 4; i++) k.box('#a5a29a', .2, .012, .004, s * .13, .13 - i * .045, -.013, { r: [0, s * .32, 0] }); k.box('#55534e', .2, .05, .004, s * .13, .2, -.027, { r: [0, s * .32, 0] }); k.box('#8d95a0', .19, .13, .004, s * .13, .06, -.027, { r: [0, s * .32, 0] }); } },
    paczka(k) { k.box('#c39a68', .5, .32, .38, 0, 0, 0, { mt: 'plotno' }); k.box('#a88352', .504, .322, .06, 0, 0, 0); k.box('#f2efe6', .14, .1, .384, .1, .02, 0); },
    pilka(k, c) { k.ball(c, .13, 0, -.1, 0, { n: 12, m: 9 }); k.cyl('#ffffff', .1305, .03, 0, -.1, 0, { n: 14 }); }
  };
  const KOL = { torebka: ['#7a3b2e', '#2b2a30', '#b98a5a', '#8c2f3a', '#355a6b', '#d8c6a4'], kuferek: ['#a65a3a', '#2f2a33', '#d3b48a', '#5a6b4a', '#c25a6a'], torba: ['#c9a273', '#2f8f8a', '#e0563f', '#2f3b57', '#e8b23a', '#c86f9a'], siatka: ['#7fae6a', '#e9e4d6', '#6f97c4'], aktowka: ['#5a3726', '#24252b', '#7a5233'], kubek: ['#8a5a36', '#2f7d5a', '#b5483a'], lod: ['#f28fae', '#8a5a3c', '#9fd08a', '#f7d774'], telefon: ['#1f2126', '#e8e8ea', '#2f3f5f'], pilka: ['#e5483a', '#3f8fd2', '#ffc93c'] };
  const rzecz = (t, c) => { const m = doReki(still(memo('codz' + t + (c || ''), () => { const k = new Kit(); KSZT[t](k, c || '#888888'); return k; }), REAL ? null : Mat.inkFine)); for (const q of m.children) q.castShadow = t === 'paczka'; return m; };
  const nowa = (t, c) => ({ t, c: c || (KOL[t] ? los(KOL[t]) : ''), m: null });

  // ---------- gesty ----------
  // rozmowa: mówi się jedną ręką, potem drugą, z przerwami; słuchacz przenosi ciężar ciała, kiwa głową, krzyżuje ręce
  Object.assign(Gest, {
    rozmowa(set, s, sn, A, u) {
      const o = u.osb ??= Math.random() * 9, t = s.t + o; if (u.talk || u.gadaT > 0) { const f = Math.floor(t / 2.3), r = Math.abs(Math.sin(f * 12.9898 + o) * 43758.5) % 1, b = Math.sin((t / 2.3 % 1) * PI), q = Math.sin(t * 5.2) * .13 * b; set(1, .03 + b * .03, Math.sin(t * .8) * .1, Math.sin(t * .37) * .03); set(2, .02 + Math.sin(t * 3.7) * .06 * b, Math.sin(t * .9) * .14, Math.sin(t * .7) * .06);
        const L = r < .3 || r > .72, P = r > .22; set(3, -.08 - (L ? b * (.42 + r * .3) : 0) + q * .5, 0, .07 + (L ? b * .2 : 0)); set(4, -.22 - (L ? b * 1.05 : 0) + q, 0, L ? b * .35 : 0); set(5, -.08 - (P ? b * (.45 + (1 - r) * .3) : 0) - q * .5, 0, -.07 - (P ? b * .18 : 0)); set(6, -.22 - (P ? b * 1.1 : 0) - q, 0, P ? b * -.35 : 0); return; }
      const w = Math.sin(t * .31), poza = (o * 7 | 0) % 4, ki = Math.max(0, Math.sin(t * .9)) ** 6 * Math.sin(t * 7) * .12; set(1, .0, w * .06, w * .05); set(2, .04 + ki, Math.sin(t * .5) * .08, w * -.05);
      if (poza === 0) { set(3, -.52, 0, -.36); set(4, -1.62); set(5, -.56, 0, .36); set(6, -1.66); } else if (poza === 1) { set(3, .3, 0, .62); set(4, -1.25, 0, -1); set(5, 0, 0, -.07); set(6, -.2); } else if (poza === 2) { set(3, -.3, 0, -.2); set(4, -.95, 0, -.35); set(5, -.3, 0, .2); set(6, -.95, 0, .35); } else { set(3, .02, 0, .08); set(4, -.2); set(5, .02, 0, -.08); set(6, -.2); }
    },
    // poprawia włosy albo czapkę
    wlosy(set, s) { set(1, 0, .05); set(2, .06 + Math.sin(s.t * 2) * .04, -.12, -.12); set(5, -1.75, 0, -.42 + Math.sin(s.t * 5) * .06); set(6, -2.05); set(3, 0, 0, .08); set(4, -.2); },
    // zdjęcie telefonem: obie ręce przed twarzą
    fotka(set, s, sn, A, u) { set(1, -.02); set(2, .02); reach(u.bones, 5, -.1, 1.9, .6, .35, .6); reach(u.bones, 3, .1, 1.9, .6, .35, .6); },
    selfie(set, s, sn, A, u) { set(1, -.05, .12); set(2, -.06, .2, .13); reach(u.bones, 5, -.2, 2.06, .66, .35, .5); set(3, .02, 0, .1); set(4, -.25); },
    pozuje(set, s, sn, A, u) { const o = u.osb ??= Math.random() * 9; set(1, -.03, .1, .04); set(2, -.04, 0, .09); if (o < 4.5) { set(3, .3, 0, .62); set(4, -1.25, 0, -1); set(5, -.25, 0, -2.45); set(6, -.3, 0, Math.sin(s.t * 6) * .25); } else { set(3, .3, 0, .62); set(4, -1.25, 0, -1); set(5, .3, 0, -.62); set(6, -1.25, 0, 1); } },
    // przygląda się wystawie: pochyla się, patrzy to na jedno, to na drugie, czasem pokaże palcem
    wystawa(set, s, sn, A, u) { const t = s.t + (u.osb ??= Math.random() * 9), p = t % 9 < 1.7; set(1, .09 + Math.sin(t * .4) * .04, Math.sin(t * .35) * .08); set(2, .14 + Math.sin(t * .7) * .12, Math.sin(t * .55) * .42, .05); if (p) { set(5, -1.35, 0, -.05); set(6, -.18); } else { set(5, .24, 0, .32); set(6, -.5, 0, .5); } set(3, p ? 0 : .24, 0, p ? .08 : -.32); set(4, p ? -.2 : -.5, 0, p ? 0 : -.5); }
  });
  // pozy, które same ustawiają nogi (oparcie o ścianę)
  const POZY = {
    oparty(set, u, s) { const B = u.bones, t = s.t; B[0].position.y += (1.07 - B[0].position.y) * .2; set(1, -.02, Math.sin(t * .3) * .05); set(7, .13, 0, .05); set(8, .0); set(9, -.52, 0, -.04); set(10, 1.22); if (B[16]) { set(16, -.13); set(17, -.55); } if (!u.co || !(u.zaj & 2)) { set(5, .16, 0, -.3); set(6, -.75, 0, .7); } if (!(u.zaj & 1)) { set(3, .16, 0, .3); set(4, -.75, 0, -.7); } set(2, .04, Math.sin(t * .45) * .45); }
  };

  // ---------- ręce ----------
  // które ręce są zajęte: 1 lewa, 2 prawa
  function przed(u, how) { const c = u.co; let z = 0; if (u.par) c.tel = c.foto = 0; if (c.L && !c.schow) z |= 1; if (c.P && !c.schow && (c.P.t !== 'telefon' || c.tel)) z |= 2; if (c.P && c.P.t === 'gazeta' && !c.schow || c.dwie && !c.schow) z = 3; if (how === 'fotka' || how === 'selfie') z &= c.L && how === 'selfie' ? 1 : 0; const gl = z & 2 && c.P && c.P.t === 'telefon' && c.tel === 1 ? .34 : 0; if (u.par) z &= 1; u.gx = (u.gx || 0) + (gl - (u.gx || 0)) * .12; return u.zaj = z; }
  // gest nie rusza ręką, która coś niesie
  const sito = (set, z) => (i, x, y, r) => { if (z & 1 && (i === 3 || i === 4) || z & 2 && (i === 5 || i === 6)) return; set(i, x, y, r); };
  const usta = u => { const B = u.bones; return v3.set(0, LU ? .205 : .3, LU ? .47 : .5).multiplyScalar(B[2].scale.x).applyQuaternion(B[2].quaternion).add(B[2].position).applyQuaternion(B[1].quaternion).add(B[1].position).applyQuaternion(B[0].quaternion).add(B[0].position); };
  function rece(u, set, s, sn, A) {
    const c = u.co, z = u.zaj, t = s.t + c.faza, L = c.L, P = c.P, B = u.bones, bieg = A > .85 ? 1 : 0; if (c.dwie) { reach(B, 3, .27, 1.33, .4, .3, .5); reach(B, 5, -.27, 1.33, .4, .3, .5); return; }
    if (z & 1 && L && (!P || P.t !== 'gazeta')) { if (L.t === 'zakupy') { reach(B, 3, .1, 1.36, .33, .3, .55); } else if (L.zgiety) { set(3, -.12 + sn * A * .06, 0, .1); set(4, -1.5 + Math.sin(t * .7) * .03, 0, -.12); } else { set(3, sn * A * .2 + .01, 0, .075); set(4, -.07 - bieg * .5); } }
    if (!(z & 2)) return; const k = P.t;
    if (k === 'telefon') { if (c.tel === 1) { const w = Math.sin(t * 2.1) * .015; set(5, -.58 + w, 0, .2); set(6, -1.5 - w * 2, 0, .1); } else { set(5, -.95, 0, -.42 + Math.sin(t * .8) * .03); set(6, -2.32); } }
    else if (k === 'kubek' || k === 'lod') { const okr = k === 'lod' ? 4.2 : 9, f = (t % okr) / okr, d = k === 'lod' ? .3 : .24, p = f < d ? ss(0, .3, f / d) * ss(1, .72, f / d) : 0; c.pije = p; const m = usta(u), kz = k === 'lod' ? .14 : .055; reach(B, 5, -.24 + (m.x + .02 + .24) * p, 1.44 + sn * A * .02 + (m.y - kz * 1.2 - 1.44) * p, .4 + (m.z + .055 - .4) * p, .28, .45 + p * .35); }
    else if (k === 'gazeta') { reach(B, 5, -.2, 1.5, .44, .3, .5); reach(B, 3, .2, 1.5, .44, .3, .5); }
    else if (k === 'laska') { set(5, -sn * A * .28 - .1, 0, -.1); set(6, -.2 - Math.max(0, sn) * A * .15); }
    else if (k === 'smycz') { const pr = c.pies ? cl(c.pies.nap || 0, 0, 1) : 0; set(5, -.28 - pr * .35 + sn * A * -.05, 0, -.1); set(6, -.55 + pr * .3); }
    else { set(5, -sn * A * .2 + .01, 0, -.075); set(6, -.07 - bieg * .5); }
  }
  // punkt na przedramieniu (y od łokcia w dół) w układzie postaci
  function naRece(B, i, y, o) { const sd = i === 3 ? 1 : -1; return o.set(sd * .02, y, .03).applyQuaternion(B[i + 1].quaternion).add(B[i + 1].position).applyQuaternion(B[i].quaternion).add(B[i].position).applyQuaternion(B[1].quaternion).add(B[1].position).applyQuaternion(B[0].quaternion).add(B[0].position); }
  // po ustawieniu postaci: rzeczy trafiają do dłoni, a wiszące torby bujają się w rytm kroku
  // nastrój: drobne zmiany wyrazu twarzy zależnie od tego, co ktoś robi; biegacz oddycha ustami, rozmówcy się śmieją, mijana osoba czasem się uśmiechnie
  function nastroj(n, c, dt, v) {
    const u = n.u; if (u.lod && u.lod.l > 1 || n.down || n.rea) return; if (c.r === 'biega' && v > 1.5) u.otw = .16 + .13 * Math.sin((g.T + c.faza) * 5.2);
    if ((c.nT_ = (c.nT_ ?? rnd(0, 4)) - dt) > 0) return; c.nT_ = rnd(2.5, 8); if (u.mina || u.bol) return; const m = n.mia || {}, r = Math.random(), mina = (k, t) => { u.mina = k; u.minaT = t; }, d = Math.hypot(you.x - n.x, you.z - n.z);
    if (d < 6 && !you.car && r < .45 && !c.tel) { Reakcje.patrz(n, you.x, you.z, rnd(1, 2)); mina('mily', rnd(1.4, 2.4)); }
    else if (m.st === 'gada' || m.para) { if (r < .34) mina('rad', rnd(1.5, 3)); else if (r < .5) mina('smiech', rnd(1.2, 2.2)); else if (r < .62) mina('zdziw', .9); else if (r < .74) mina('mysli', 1.6); }
    else if (c.tel) { if (r < .22) mina('mily', rnd(1.5, 3)); else if (r < .32) mina('mysli', 1.8); } else if (r < .16) mina('mily', rnd(1.5, 3.5)); else if (r < .3) mina('mysli', rnd(1.2, 2.6)); else if (r < .36) mina('zmeczony', rnd(1.5, 3));
  }
  function po(n, dt, v) {
    if (n.co) nastroj(n, n.co, dt, v);
    const u = n.u, c = u.co, B = u.bones; if (!c || !B) return; const blisko = n.g.visible && D(n.x, n.z) < (Jakosc.q.zasieg >= 1 ? 62 : 42), s = u.s || { ph: 0, a: 0, t: 0 }; if (c.pies) piesek(n, c, dt, v);
    for (const [r, i, bit] of [[c.L, 3, 1], [c.P, 5, 2]]) {
      if (!r) continue; const w = blisko && !c.schow && !(u.par && bit === 2) && (r.t !== 'telefon' || c.tel || c.foto) && r.t !== 'smycz' && r.t !== 'laska'; if (!w) { if (r.m) r.m.visible = false; continue; }
      if (!r.m) { r.m = rzecz(r.t, r.c); n.g.add(r.m); } const m = r.m, sd = i === 3 ? 1 : -1, sn = Math.sin(s.ph), A = s.a; m.visible = true;
      if (r.zgiety) { naRece(B, 3, -.13, m.position); m.position.y += .012; m.rotation.set(sn * A * .1, .25, 0, 'YXZ'); continue; }
      dlon(B, i, m.position); if (r.t === 'telefon') { if (c.foto === 1) { m.position.x = 0; m.position.y += .05; m.rotation.set(-.08, PI, PI / 2, 'YXZ'); } else if (c.foto === 2) m.rotation.set(-.1, PI - .3, 0, 'YXZ'); else if (c.tel === 1) { m.position.y += .03; m.position.z += .02; m.rotation.set(-.85, PI + .12, 0, 'YXZ'); } else m.rotation.set(.42, PI / 2 - .25, 0, 'YXZ'); }
      else if (r.t === 'kubek') m.rotation.set(-(c.pije || 0) * .95, 0, 0, 'YXZ'); else if (r.t === 'lod') { m.rotation.set(-.2 - (c.pije || 0) * .5, 0, .06, 'YXZ'); m.position.y += .03; } else if (r.t === 'zakupy') { m.position.set(.13, 1.47, .33); m.position.x += B[0].position.x; m.position.y += B[0].position.y - 1.09; m.rotation.set(-.12, .2, .04, 'YXZ'); }
      else if (r.t === 'gazeta') { m.position.x = 0; m.rotation.set(-.42, PI, 0, 'YXZ'); } else { const cw = cl(-(u.s && u.s.ac || 0) * .02, -.25, .25); r.b = (r.b || 0) + (sn * A * .16 * sd + cw - (r.b || 0)) * Math.min(1, dt * 7); m.position.z -= .015; m.rotation.set(r.b, PI / 2 + sd * -.12, 0, 'YXZ'); if (r.t !== 'pilka') m.rotation.set(0, PI / 2 + sd * -.12, r.b, 'YXZ'); }
    }
    if (c.dwie) { if (!c.dwie.m) { c.dwie.m = rzecz(c.dwie.t, c.dwie.c); n.g.add(c.dwie.m); } const m = c.dwie.m; m.visible = blisko && !c.schow; m.position.set(B[0].position.x, 1.42 + B[0].position.y - 1.09, .43); m.rotation.set(-.05, 0, 0); }
    if (c.opis) return;
  }

  // ---------- upuszczanie ----------
  // czy prawa ręka może trzymać parasol
  const wolna = c => !c || !(c.dwie || c.pies || c.P && /smycz|laska|gazeta/.test(c.P.t) || c.r === 'sprzata' || c.r === 'biega');
  const LEZA = []; const jest = c => c && (c.L || c.P && !/smycz|laska/.test(c.P.t) || c.dwie);
  function upusc(n, kt = 3) {
    const c = n.co; if (!c) return; for (const [k, bit] of [['L', 1], ['P', 2], ['dwie', 4]]) { const r = c[k]; if (!r || !(kt & bit) && k !== 'dwie' || r.t === 'smycz' || r.t === 'laska') continue; if (r.m && r.m.visible) { const m = r.m; m.getWorldPosition(v1); const sk = n.g.scale.x, y = m.rotation.y + n.g.rotation.y; g.S.add(m); m.scale.setScalar(sk); m.position.copy(v1); m.rotation.set(0, y, 0); const v = n.tum && n.tum.v || 0; LEZA.push({ m, t: 0, vy: 1, vx: rnd(-1, 1) + Math.sin(n.h) * .6, vz: rnd(-1, 1) + Math.cos(n.h) * .6, r: r.t, kr: rnd(-3, 3), x0: r.t === 'telefon' || r.t === 'gazeta' ? -PI / 2 : /kubek|lod/.test(r.t) ? PI / 2 : r.t === 'aktowka' ? PI / 2 : rnd(-.25, .25), h: /telefon|gazeta/.test(r.t) ? .015 : /kubek|lod/.test(r.t) ? .05 : r.t === 'aktowka' ? .05 : r.t === 'zakupy' ? .16 : r.t === 'paczka' ? .14 : .4 }); } else if (r.m) n.g.remove(r.m); if (k === 'dwie') c.dwie = null; else c[k] = null; } if (kt & 2) c.tel = c.foto = 0;
  }
  function leza(dt) { for (let i = LEZA.length - 1; i >= 0; i--) { const q = LEZA[i], p = q.m.position; q.t += dt; if (q.vy !== 0) { q.vy -= 9.8 * dt; p.x += q.vx * dt; p.y += q.vy * dt; p.z += q.vz * dt; const y = World.y(p.x, p.z) + q.h; q.m.rotation.x += (q.x0 - q.m.rotation.x) * Math.min(1, dt * 7); q.m.rotation.y += q.kr * dt; if (p.y < y) { p.y = y; if (q.vy < -2.2) { q.vy *= -.22; q.vx *= .5; q.vz *= .5; q.kr *= .4; } else { q.vy = 0; q.m.rotation.x = q.x0; } } } if (q.t > 40 || LEZA.length > 14 && q.t > 4 || D(p.x, p.z) > 110) { g.S.remove(q.m); LEZA.splice(i, 1); } } }

  // ---------- pies na smyczy ----------
  const RASY = [['pies', .72], ['pies', .5], ['pies', .86]]; let psy = 0;
  function dajPsa(n) { const c = n.co, [k, s] = los(RASY), G = beast(k, s); g.S.add(G); c.pies = Fauna.nowe(G, n.x + .8, n.z + .4, { h: n.h }); psy++; const m = c.linka = new TH.Mesh(memo('smyczL', () => { const k = new Kit(); k.cyl('#3a3f4a', .011, 1, 0, .5, 0, { n: 5 }); return k; }).geo(), Mat.toon); g.S.add(m); c.P = { t: 'smycz' }; }
  function zabierzPsa(c) { if (!c.pies) return; g.S.remove(c.pies.g); g.S.remove(c.linka); c.pies = c.linka = null; psy--; if (c.P && c.P.t === 'smycz') c.P = null; }
  function piesek(n, c, dt, v) {
    const b = c.pies, wid = n.g.visible && D(n.x, n.z) < 85; b.g.visible = wid; c.linka.visible = wid && D(n.x, n.z) < 45; if (!wid) { b.x = n.x + .8; b.z = n.z; return; } const h = n.rh ?? n.h, s = Math.sin(h), co = Math.cos(h); if ((b.wac = (b.wac ?? rnd(2, 6)) - dt) < -2.2) b.wac = rnd(4, 11);
    const w = b.wac < 0, prz = v > .3 ? 1.05 : .75, tx = n.x + s * prz - co * -.62 * -1, tz = n.z + co * prz + s * -.62 * -1, dx = tx - b.x, dz = tz - b.z, q = Math.hypot(dx, dz), od = Math.hypot(b.x - n.x, b.z - n.z); if (od > 6) { b.x = tx; b.z = tz; } const cel = w && od < 1.9 ? 0 : q > .35 ? Math.min(6, .4 + q * 2.4) : v > .3 ? v : 0; b.v += (cel - b.v) * Math.min(1, dt * 6); b.nap = ss(1.3, 2, od);
    if (b.v > .12) { b.h += kat(q > .3 ? Math.atan2(dx, dz) : h, b.h) * Math.min(1, dt * 6); b.x += Math.sin(b.h) * b.v * dt; b.z += Math.cos(b.h) * b.v * dt; } if (od > 2) { b.x += (n.x - b.x) / od * (od - 2); b.z += (n.z - b.z) / od * (od - 2); } b.u.wesz = w ? 1 : 0;
    const up = moveBeast(b.u, dt, b.v) || 0; b.g.position.set(b.x, World.y(b.x, b.z) + up * b.s, b.z); b.g.rotation.y = b.h; if (!c.linka.visible) return;
    dlon(n.u.bones, 5, v1); n.g.updateMatrixWorld(); v1.applyMatrix4(n.g.matrixWorld); v2.set(b.x + Math.sin(b.h) * b.L * .36, b.g.position.y + b.wys * .8, b.z + Math.cos(b.h) * b.L * .36); v3.copy(v2).sub(v1); const l = v3.length() || .01; c.linka.position.copy(v1); c.linka.scale.set(1, l, 1); c.linka.quaternion.setFromUnitVectors(q1ozY, v3.divideScalar(l));
  }
  const q1ozY = new TH.Vector3(0, 1, 0);

  // ---------- kim jest przechodzień ----------
  // stroje do ról: biegacze, pracownicy biur, porządkowi, kurierzy; dołączają do spisu mieszkańców, więc szyją się w wolnej chwili
  const ROLE = { biega: [], biuro: [], sprzata: [], kurier: [] };
  { const P = (r, p) => ROLE[r].push({ size: 1, fat: 1, shoe: '#2f2f3a', eye: '#4a3020', ...p });
    P('biega', { kind: 'M', skin: '#e2a97e', hair: '#2f2320', top: '#2f7fc4', leg: '#23262e', style: 'jez', short: 1, shoe: '#f5f1e8', rob: '' }); P('biega', { kind: 'W', skin: '#f1c39f', hair: '#8a4b2a', top: '#d8547e', leg: '#2a2c36', style: 'kucyk', short: 1, shoe: '#f5f1e8', size: .95 }); P('biega', { kind: 'M', skin: '#8d5a3a', hair: '#1d1a1f', top: '#e8a63a', leg: '#3a4456', style: 'lysy', short: 1, shoe: '#e5483a' }); P('biega', { kind: 'W', skin: '#b97a50', hair: '#2f2320', top: '#4fae9a', leg: '#23262e', style: 'kok', short: 1, shoe: '#f5f1e8', size: .94 }); for (const p of ROLE.biega) p.rob = 'z';
    P('biuro', { kind: 'M', skin: '#f1c39f', hair: '#5a3b28', top: '#eef1f5', leg: '#2c3346', style: 'bok', coat: '#2c3346', tie: '#8c2f3a', shoe: '#241d1a' }); P('biuro', { kind: 'M', skin: '#b97a50', hair: '#1d1a1f', top: '#dfe8f2', leg: '#3b3a40', style: 'krotkie', coat: '#3b3a40', tie: '#2f5a8c', shoe: '#1d1a1f', glasses: '#38333a' }); P('biuro', { kind: 'W', skin: '#f6cfb0', hair: '#2f2320', top: '#f4efe6', leg: '#33364a', style: 'bob', coat: '#33364a', shoe: '#241d1a', size: .95 }); P('biuro', { kind: 'W', skin: '#8d5a3a', hair: '#1d1a1f', top: '#e9e3f0', leg: '#5a4a4a', style: 'kok', coat: '#6b4a4a', shoe: '#2a2024', size: .96 }); P('biuro', { kind: 'M', skin: '#e2a97e', hair: '#c9c3bd', top: '#e8edf2', leg: '#4a4f5a', style: 'krotkie', tie: '#3f6f5a', shoe: '#241d1a', old: 1 });
    P('sprzata', { kind: 'M', skin: '#d79a6c', hair: '#5a3b28', top: '#e08a2a', leg: '#3a4a3a', style: 'krotkie', vest: 1, cap: '#e08a2a', hat: 'bejsbol' }); P('sprzata', { kind: 'W', skin: '#b97a50', hair: '#2f2320', top: '#e08a2a', leg: '#3a4a3a', style: 'kucyk', vest: 1, size: .95 });
    P('kurier', { kind: 'M', skin: '#f1c39f', hair: '#8a4b2a', top: '#7a4a2a', leg: '#4a3324', style: 'krotkie', cap: '#7a4a2a', hat: 'bejsbol', short: 1 }); P('kurier', { kind: 'W', skin: '#e2a97e', hair: '#1d1a1f', top: '#7a4a2a', leg: '#4a3324', style: 'kucyk', short: 1, size: .96 });
    for (const r in ROLE) { const L = FOLK['_' + r] = ROLE[r]; L.at = 0; } }
  const SKLEP = /SKLEP|ODZIEŻ|SALON|BIBLIOTEKA|cukiernia|PIEKARNIA|KLUB/, godz = () => Life.d ? Life.d.t / 60 % 24 : 12;
  const TYP = m => WK(m) >= 0 ? Miasto.typ(WK(m)) : 'promenada', WK = m => Miasto.wk(m.a);
  // rola przed stworzeniem postaci: [rola, strój albo null, imię albo null]
  function rola(m, nm) {
    const t = TYP(m), h = godz(), r = Math.random(), L = Miasto.piesi, ile = k => L.filter(n => n.co && n.co.r === k).length, ranek = h > 5.5 && h < 10, wiecz = h > 16 && h < 21, daj = (k, im) => { const F = ROLE[k]; F.at = (F.at + 1 + (Math.random() * 2 | 0)) % F.length; const p = { ...F[F.at] }; return [k, p, los(im[p.kind === 'W' ? 1 : 0])]; };
    if (/promenada|park|wille|domki|rynek/.test(t) && Pogoda.s.opad < .3 && r < (ranek || wiecz ? .16 : .06) && ile('biega') < 3) return daj('biega', [['Pan Radek', 'Pan Damian'], ['Pani Magda', 'Pani Karina']]);
    if (/centrum|drapacze|plac|mix|zegar|cegla|krem/.test(t) && h > 6.5 && h < 19 && r < (/drapacze|centrum|plac/.test(t) ? .3 : .12)) return daj('biuro', [['Pan Artur', 'Pan Robert', 'Pan Kamil'], ['Pani Monika', 'Pani Ewelina']]);
    if (h > 5 && h < 20 && r > .955 && !ile('sprzata')) return daj('sprzata', [['Pan Mietek'], ['Pani Jadzia']]);
    if (h > 8 && h < 19 && r > .91 && !ile('kurier') && !/promenada|park/.test(t)) return daj('kurier', [['Kurier Adam'], ['Kurierka Iza']]);
    return ['zwykly', null, null];
  }
  // co ma w rękach: zależy od osoby, dzielnicy i pory dnia
  function ubierz(n, m, r, bezPsa) {
    const p = n.p || {}, dz = (p.size || 1) < .9, kob = p.kind === 'W', t = TYP(m), h = godz(), c = n.co = n.u.co = { r, faza: rnd(0, 9), tel: 0, foto: 0, schow: 0, nT: rnd(3, 14), cT: g.T + rnd(4, 22), ma: !dz && Math.random() < .72 }, q = Math.random(), lato = Pory.p === 'lato' || Pory.p === 'wiosna', cie = Pogoda.s.opad < .3;
    if (r === 'biega') { n.sp = rnd(3, 3.7); c.ma = 0; return c; } if (r === 'sprzata') { c.ma = 0; n.sp = 1.2; return c; } if (r === 'kurier') { c.dwie = nowa('paczka'); c.ma = 0; n.sp = 1.7; return c; }
    if (dz) { if (q < .2 && cie) c.P = nowa('lod'); else if (q < .34) c.L = nowa('pilka'); return c; }
    if (r === 'biuro') { if (kob && q < .65) c.L = Object.assign(nowa('torebka'), { zgiety: Math.random() < .4 }); else if (q < .8) c.L = nowa('aktowka'); if (h < 11 && Math.random() < .45) c.P = nowa('kubek'); return c; }
    if (p.cane) { c.P = { t: 'laska' }; c.ma = 0; if (kob && !p.purse && q < .5) c.L = nowa('torebka'); else if (q < .4) c.L = nowa('siatka'); return c; }
    const przySklepach = /promenada|rynek|galeria|centrum|pastel|krem|zegar|cegla|mix|apart|hotel/.test(t);
    if (kob && !p.purse && q < .5) c.L = Object.assign(nowa(Math.random() < .6 ? 'torebka' : 'kuferek'), { zgiety: Math.random() < .45 }); else if (h > 9 && h < 21 && Math.random() < (przySklepach ? .3 : .16)) c.L = nowa(los(['torba', 'torba', 'siatka', 'zakupy']));
    const q2 = Math.random(); if (h > 6 && h < 12 && q2 < .16) c.P = nowa('kubek'); else if (t === 'promenada' && cie && lato && h > 11 && h < 20 && q2 < .2) c.P = nowa('lod'); else if (/domki|wille|szereg|osiedle|park|promenada/.test(t) && cie && !bezPsa && q2 > .9 && psy < (Jakosc.q.zasieg >= 1 ? 2 : 1)) dajPsa(n);
    if (!c.P && c.ma) c.P = nowa('telefon'); return c;
  }
  // wyszedł ze sklepu: niesie zakupy, kawę albo lody
  function poSklepie(n, o) { const c = n.co; if (!c || c.r === 'biega' || c.r === 'sprzata') return; if (c.dwie) { c.dwie.m && n.g.remove(c.dwie.m); c.dwie = null; return; } const dz = (n.p && n.p.size || 1) < .9; if (/cukiernia/.test(o.kind || '')) { if (!c.P || c.P.t === 'telefon' && !c.tel) { if (c.P && c.P.m) n.g.remove(c.P.m); c.P = nowa(dz || Math.random() < .5 ? 'lod' : 'kubek'); c.tel = 0; } } else if (/SKLEP|ODZIEŻ|PIEKARNIA/.test(o.kind || '') && !dz) { if (!c.L) c.L = nowa(/ODZIEŻ/.test(o.kind) ? 'torba' : los(['torba', 'siatka', 'zakupy'])); else if (!c.P || c.P.t === 'telefon' && !c.tel) { if (c.P && c.P.m) n.g.remove(c.P.m); c.P = nowa('torba'); } } }

  // ---------- telefon, picie, rozglądanie w marszu ----------
  function wMarszu(n, m, dt, v) {
    const c = n.co, u = n.u; if (!c) return; if (c.P && c.P.t === 'telefon' && !(n.talk > g.T)) { if ((c.nT -= dt) < 0) { if (c.tel) { c.tel = 0; c.nT = rnd(9, 34); } else { c.tel = Math.random() < .68 ? 1 : 2; c.nT = c.tel === 1 ? rnd(8, 26) : rnd(12, 30); } } if (m.os >= 0 && c.tel === 1) c.schowT = 1; } // na pasach patrzy na drogę, a nie w ekran
    if (n.talk > g.T || m.os >= 0 && c.tel === 1) c.tel = 0; if (c.tel === 2) { const f = (g.T + c.faza * 3) % 8.6; u.talk = f < 4.8; } else if (c.tel === 1) { u.oczyY = -1; if (Math.random() < dt * .05) { u.mina = 'rad'; u.minaT = 2.4; } }
  }

  // ---------- czynności na postoju ----------
  const BUDKI = VENTURA.budki;
  // wolne miejsce obok drzwi: przy szybie albo pod ścianą
  function przyScianie(o, od, bokiem) { const s = Math.sin(o.h), c = Math.cos(o.h); for (const b of Math.random() < .5 ? [1, -1] : [-1, 1]) for (const e of bokiem) { const x = o.x + s * od + c * b * e, z = o.z + c * od - s * b * e, p = g.push(x, z, .24); if (Math.hypot(p[0] - x, p[1] - z) > .06) continue; const w = g.push(x - s * (od + .15), z - c * (od + .15), .2); if (Math.hypot(w[0] - x + s * (od + .15), w[1] - z + c * (od + .15)) < .05) continue; if (Math.abs(World.y(x, z) - World.y(o.x + s * 1.2, o.z + c * 1.2)) > .12 || Miasto.piesi.some(n => Math.hypot(n.x - x, n.z - z) < 1.1 || n.mia.st === 'czyn' && Math.hypot(n.mia.cx - x, n.mia.cz_ - z) < 1.1)) continue; return [x, z]; } return null; }
  const start = (n, m, o) => { Object.assign(m, { st: 'czyn', na: 0, czT: 9, cz: rnd(6, 14) }, o); n.on = n.want = null; if (n.co) n.co.tel = 0; };
  function zacznij(n, m) {
    const c = n.co, r = Math.random(), t = TYP(m), T = World.tile(n.x, n.z), h = godz(); if (!c || m.para) return false; c.cT = g.T + rnd(14, 46); if (c.r === 'biega') { if (r < .25) { start(n, m, { k: 'rozciaga', cx: n.x, cz_: n.z, ch: n.h, cz: rnd(5, 9) }); return true; } return false; }
    if (c.r === 'sprzata') { start(n, m, { k: 'zamiata', cx: n.x, cz_: n.z, ch: n.h + rnd(-.6, .6), cz: rnd(9, 18) }); c.cT = g.T + rnd(4, 8) + m.cz; return true; }
    const drzwi = T && T.doors ? T.doors.filter(o => o.mia && Math.hypot(o.x - n.x, o.z - n.z) < 8.5) : [], O = drzwi.length ? los(drzwi) : null;
    if (c.r === 'kurier') { if (O && c.dwie) { m.st = 'do'; m.o = O; m.cz = 9; return true; } c.cT = g.T + 2; return false; }
    if (t === 'promenada' && !c.pies && r < .5 && Pogoda.s.opad < .3) { // kolejka po lody, sok albo gofry
      const x = n.x - Ventura.OX, z = n.z - Ventura.OZ, b = BUDKI.find(b => Math.abs(b[1] - x) < 13 && Math.abs(b[3] - z) < 7), ile = b ? Miasto.piesi.filter(q => q.mia.st === 'czyn' && q.mia.bu === b).length : 9; if (b && ile < 3 && (!c.P || c.P.t === 'telefon')) { const kx = b[1] + Ventura.OX, kz = b[3] + Ventura.OZ; for (const s of [1, -1]) { const px = kx, pz = kz + s * (1.75 + ile * .95), p = g.push(px, pz, .26); if (Math.hypot(p[0] - px, p[1] - pz) < .08) { start(n, m, { k: 'kolejka', bu: b, nr: ile, s, cx: px, cz_: pz, ch: s > 0 ? PI : 0, cz: 6 + ile * 5 }); return true; } } }
    }
    if (O && r < .42 && SKLEP.test(O.kind) && h > 7.5) { const p = przyScianie(O, 1.25, [2, 2.6, 3.2]); if (p) { start(n, m, { k: 'wystawa', o: O, cx: p[0], cz_: p[1], ch: O.h + PI, cz: rnd(6, 15) }); return true; } }
    if (O && r > .42 && r < .62 && !c.pies && (n.p && n.p.size || 1) > .9 && !(n.p && n.p.old)) { const p = przyScianie(O, .43, [2.2, 2.8, 3.4]); if (p) { start(n, m, { k: 'oparty', cx: p[0], cz_: p[1], ch: O.h, cz: rnd(14, 34) }); return true; } }
    if (/promenada|rynek|plac|zegar|park|stadion|hotel/.test(t) && c.P && c.P.t === 'telefon' && r > .7 && !n.par) { const sel = Math.random() < .4, ku = t === 'promenada' ? rnd(-.6, .6) : n.h + rnd(-1.6, 1.6); start(n, m, { k: sel ? 'selfie' : 'fotka', cx: n.x, cz_: n.z, ch: ku, cz: rnd(3.5, 7) }); return true; }
    if (n.par) return false; const L = ['rozglad', 'zegarek', 'wlosy']; if (c.P && c.P.t === 'telefon') L.push('telefon', 'telefon', 'dzwoni'); if (!c.L && !c.P) L.push('but', 'biodra'); if (n.p && n.p.style === 'lysy') L.splice(2, 1); start(n, m, { k: los(L), cx: n.x, cz_: n.z, ch: n.h, cz: rnd(3, 8) }); if (m.k === 'but') m.cz = 3.4; return true;
  }
  // co klatkę w trakcie czynności; zwraca [prędkość, poza]
  function czyn(n, m, dt) {
    const c = n.co, u = n.u, wroc = () => { m.st = 'idzie'; m.no = g.T + 5; c.foto = 0; c.tel = 0; c.cT = g.T + rnd(12, 40); if (m.k === 'zamiata') Narz.pusc(n.g); m.k = null; m.bu = null; n.hop = 0; }; if (!c) { wroc(); return [0, null]; }
    const dx = m.cx - n.x, dz = m.cz_ - n.z, q = Math.hypot(dx, dz); if (!m.na) { if (q < .1) m.na = 1; else { const v = Math.min(n.sp, .5 + q * 1.6), k = Math.min(q, v * dt); if (q > .35) n.h += kat(Math.atan2(dx, dz), n.h) * Math.min(1, dt * 7); else n.h += kat(m.ch, n.h) * Math.min(1, dt * 6); n.x += dx / q * k; n.z += dz / q * k; if ((m.czT -= dt) < 0) wroc(); return [v, null]; } }
    if (n.par && /telefon|dzwoni|fotka|selfie|oparty|wlosy|biodra|but/.test(m.k)) m.cz = 0; n.x += dx * Math.min(1, dt * 8); n.z += dz * Math.min(1, dt * 8); n.h += kat(m.ch, n.h) * Math.min(1, dt * 6); const obr = Math.abs(kat(m.ch, n.rh ?? n.h)) < .5; if (obr) m.cz -= dt; if (m.cz < 0) { if (m.k === 'wystawa' && Math.random() < .4) { wroc(); m.st = 'do'; m.cz = 9; return [0, null]; } if (m.k === 'kolejka') { const b = m.bu; if (c.P && c.P.m) n.g.remove(c.P.m); c.P = nowa(b[0] === 'SOKI' ? 'kubek' : 'lod'); } wroc(); return [0, null]; }
    if (D(n.x, n.z) < 1.1 && !you.car && m.k !== 'zamiata' && Math.random() < dt) { m.cz = Math.min(m.cz, .6); }
    switch (m.k) {
      case 'oparty': if (c.P && c.P.t === 'telefon') c.tel = (g.T + c.faza * 5) % 22 < 14 ? 1 : 0; if (c.tel) u.oczyY = -1; return [0, obr ? 'oparty' : null];
      case 'telefon': c.tel = 1; u.oczyY = -1; return [0, null];
      case 'dzwoni': c.tel = 2; u.talk = (g.T + c.faza * 3) % 8.6 < 4.8; return [0, null];
      case 'fotka': c.foto = obr ? 1 : 0; return [0, obr ? 'fotka' : null];
      case 'selfie': c.foto = obr ? 2 : 0; if (obr) { u.mina = 'rad'; u.minaT = .4; } return [0, obr ? 'selfie' : null];
      case 'but': return [0, obr ? 'kneel' : null];
      case 'kolejka': { const w = Miasto.piesi.filter(o => o !== n && o.mia.st === 'czyn' && o.mia.bu === m.bu && o.mia.s === m.s && o.mia.nr < m.nr).length; if (w < m.nr) { m.nr = w; m.cz_ = m.bu[3] + Ventura.OZ + m.s * (1.75 + w * .95); m.na = 0; m.czT = 5; m.cz = Math.max(m.cz, 4); } if (m.nr > 0) m.cz = Math.max(m.cz, 1); else { u.talk = m.cz > 3 && m.cz < 4.6; } return [0, m.nr === 0 && u.talk ? 'rozmowa' : null]; }
      case 'zamiata': { n.S0 ||= { t: 0 }; for (const e of Narz.graj(n.g, 'zamiataj', n.S0, dt, {})) if (e === 'szur' && D(n.x, n.z) < 22 && g.puff) g.puff.add(n.x + Math.sin(n.h) * .9, World.y(n.x, n.z) + .06, n.z + Math.cos(n.h) * .9, 2, '#b9b2a4', .3); if (Math.sin(g.T * .5 + c.faza) > .9) m.ch += dt * .8; return [0, 'narz']; }
      default: return [0, m.k];
    }
  }

  // ---------- spacer we dwoje ----------
  // m.para: osoba prowadząca; druga idzie obok niej, po przeciwnej stronie chodnika
  function paraKrok(n, m, dt) {
    const z = m.para, M = z.mia, u = n.u; if (!Miasto.piesi.includes(z) || z.down || z.tum || z.rea || M.para) { n.mia = { a: M.a, b: M.b, os: M.os, sk: M.sk, t: M.t, bok: .9, st: 'idzie', no: g.T + 20 }; z.pary = null; return [0, null]; }
    const [tx, tz] = Miasto.miejsce({ ...M, bok: M.bok < .5 ? M.bok + .82 : M.bok - .82 }); const dx = tx - n.x, dz = tz - n.z, q = Math.hypot(dx, dz), zv = z.vv || 0; if (q > 14) { if (g.kryte(n.x, n.z) || D(n.x, n.z) > 90) { n.x = tx; n.z = tz; } }
    const f = (g.T + n.co.faza) % 7; if (M.st !== 'idzie' || zv < .2) { if (q > .5 && M.st === 'idzie' && M.os < 0) { const v = Math.min(1.4, q * 2); n.h += kat(Math.atan2(dx, dz), n.h) * Math.min(1, dt * 7); n.x += dx / q * Math.min(q, v * dt); n.z += dz / q * Math.min(q, v * dt); return [v, null]; } if (M.st === 'idzie' && M.os >= 0) { n.h += kat(z.h, n.h) * Math.min(1, dt * 5); return [0, null]; } if (M.st === 'srodek') { u.talk = 0; n.h += kat(z.h + PI, n.h) * Math.min(1, dt * 2); return [0, 'rozglad']; } n.h += kat(Math.atan2(z.x - n.x, z.z - n.z), n.h) * Math.min(1, dt * 5); u.talk = f < 3; return [0, 'rozmowa']; }
    u.talk = f < 2.4; Reakcje.patrz(n, z.x, z.z, .5, 4); if (f > 3 && f < 5.6) { z.u.talk = 1; Reakcje.patrz(z, n.x, n.z, .5, 4); } const v = Math.min(zv + cl(q * 1.4 - .25, -.4, 1.6), 4), k = Math.min(q, v * dt); if (q > .02) { n.x += dx / q * k; n.z += dz / q * k; } n.h += kat(q > .8 ? Math.atan2(dx, dz) : z.h, n.h) * Math.min(1, dt * 7); return [Math.max(0, v), null];
  }

  // ---------- na ławkach i na plaży ----------
  function naLawce(n, r) { const p = n.p || {}; if (p.cane) return; const dz = (p.size || 1) < .9, c = n.co = n.u.co = { r: 'lawka', faza: r() * 9, tel: 0, foto: 0, schow: 0, nT: 5, cT: 1e9, ma: 1 }, q = r(); if (dz) { if (q < .5) c.P = nowa('lod'); return c; } if (q < .38) { c.P = nowa('telefon'); c.tel = 1; } else if (q < .52) { c.P = nowa('telefon'); c.tel = 2; } else if (q < .72) c.P = nowa('gazeta'); else if (q < .86) c.P = nowa('kubek'); return c; }

  // ---------- co klatkę ----------
  function tick(dt) { if (!g) return; if (LEZA.length) leza(dt); for (const n of Miasto.piesi) { const c = n.co; if (!c) continue; if ((n.tum || n.down || n.trup) && (jest(c) || c.foto)) upusc(n, 7); if (n.rea && c.P && (/kubek|lod/.test(c.P.t) || c.tel) && (n.u.s && n.u.s.a > .8)) c.tel ? c.tel = 0 : upusc(n, 2); } }
  function zabierz(n) { const c = n.co; if (!c) return; zabierzPsa(c); n.co = n.u.co = null; }
  return { init(G) { g = G; you = G.you; }, wolna, POZY, przed, sito, rece, po, rola, ubierz, zabierz, wMarszu, zacznij, czyn, paraKrok, poSklepie, naLawce, upusc, tick, zabierzPsa, nowa, KSZT, rzecz, LEZA, dajPsa, ROLE };
})();
