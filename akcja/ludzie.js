// Tryb 18+, część 3: ludzie z bronią. Gangi, złodzieje, ochrona i policja: każdy szuka zasłony, wychyla się,
// strzela seriami, przeładowuje w ukryciu, obchodzi z boku, a ranny czasem ucieka. Przechodnie podnoszą ręce i uciekają.
const Ludzie = (() => {
  const PI = Math.PI, TH = window.THREE, rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = l => l[Math.random() * l.length | 0], V = (x, y, z) => new TH.Vector3(x, y, z), angD = Bron.angD, SKORA = ['#eebb95', '#f6cfb0', '#c98d5b', '#8f5f42', '#e0a67c'], WLOSY = ['#2f2320', '#5a3b28', '#3b2a24', '#8a4b2a', '#1f1715'];
  let g = null, you = null, S = null; const D = (x, z) => Math.hypot(x - you.x, z - you.z), od = (a, x, z) => Math.hypot(a.x - x, a.z - z);
  // zly: można do nich celować automatycznie; w: z kim walczą; b: jaką mają broń
  const FR = {
    czerwoni: { n: 'Czerwoni', zly: 1, w: ['granatowi', 'policja', 'ochrona'], b: ['pistolet', 'pistolet', 'pm', 'strzelba', 'kij', 'rewolwer'], look: () => ({ top: pick(['#a3252b', '#8f1d22', '#b8342f']), leg: pick(['#2b2d36', '#3f5f9e', '#3a3a3a']), chusta: Math.random() < .55 ? '#a3252b' : 0, style: pick(['jez', 'czapka', 'krotkie', 'lysy']), cap: '#a3252b' }) },
    granatowi: { n: 'Zieloni', zly: 1, w: ['czerwoni', 'policja', 'ochrona'], b: ['pistolet', 'pm', 'pm', 'rewolwer', 'kij', 'strzelba'], look: () => ({ top: pick(['#2c6a36', '#23552c', '#3f8a45']), leg: pick(['#22252b', '#4a4a4a', '#5a4a3a']), chusta: Math.random() < .55 ? '#23552c' : 0, style: pick(['jez', 'czapka', 'afro', 'krotkie']), cap: '#23552c' }) },
    zlodzieje: { n: 'Złodzieje', zly: 1, w: ['policja', 'ochrona'], b: ['pistolet', 'strzelba', 'pm', 'rewolwer'], look: () => ({ top: pick(['#1f2125', '#2b2d33', '#3a3d44']), leg: '#22252b', chusta: '#17181b', style: 'czapka', cap: '#17181b' }) },
    najemnicy: { n: 'Najemnicy', zly: 1, w: ['policja', 'ochrona'], b: ['karabin', 'pm', 'karabin', 'strzelba'], look: () => ({ top: '#4a4f38', leg: '#3a3d2e', chusta: '#22252b', style: 'czapka', cap: '#3a3d2e', vest: 1, sun: 1 }), kam: 60 },
    ochrona: { n: 'Ochrona', zly: 0, w: ['czerwoni', 'granatowi', 'zlodzieje', 'najemnicy'], b: ['pistolet', 'rewolwer'], look: () => ({ top: '#22252b', leg: '#22252b', sun: 1, style: 'jez', tie: '#111' }) },
    policja: { n: 'Policja', zly: 0, w: ['czerwoni', 'granatowi', 'zlodzieje', 'najemnicy'], b: ['pistolet'], look: () => ({ top: '#1e3566', leg: '#1d2c4d', shoe: '#26242b', style: 'czapka', cap: '#1e3566', badge: 1, vest: 1 }) },
  };
  const L = [], TY = []; const ZAS = { pistolet: [8, 20], rewolwer: [9, 22], pm: [7, 18], strzelba: [4, 10], karabin: [12, 32], snajperka: [22, 70], kij: [0, 1.3], piesci: [0, 1.2] };

  function nowy(fr, x, z, o = {}) {
    const F = FR[fr], p = { skin: pick(SKORA), hair: pick(WLOSY), shoe: '#26242b', eye: 0, beard: Math.random() < .3 ? pick(['broda', 'wasy']) : 0, ...F.look(), ...(o.look || {}) }, [a, b] = g.push(x, z, .5), n = g.person(p, a, b, o.name || F.n, [pick(['Czego?', 'Idź dalej.', 'Nie twoja sprawa.'])], (o.duzy || 1) * LUDZ); n.g.position.set(a, World.y(a, b), b); n.fr = fr; n.b0 = o.bron || pick(F.b); n.hp = n.hpM = o.hp || (fr === 'policja' ? 125 : 100); n.kam = o.kam ?? F.kam ?? 0; n.maKam = n.kam > 20; n.helm = o.helm || 0; n.kasa = o.kasa ?? Math.round(rnd(2, 12)); n.dom = o.dom || [a, b]; n.wrogG = o.wrogG ? 1e9 : 0; n.cop = fr === 'policja' ? 1 : 0; n.cel = o.cel || null; n.b = { st: 'stoi', t: rnd(0, 1), ct: rnd(0, .3), blad: .09 }; n.sp = 1.8; n.h = o.h ?? rnd(0, 6.28); n.misja = o.misja || 0; n.tmp = 1; n.wsparcie = o.wsparcie; Object.assign(n, o.ext || {}); L.push(n); return n;
  }
  const usun = n => { const i = L.indexOf(n); if (i >= 0) L.splice(i, 1); }, zniknij = n => { usun(n); Bron.zabierz(n); n.usuniety = 1; if (n.down && n.down.l) n.down.l.koniec(); City.dropNpc(n); n.g.parent && n.g.parent.remove(n.g); };
  const tymcz = (n, sek) => TY.push({ n, t: g.T + sek });
  const wrogi = n => !!(FR[n.fr] && FR[n.fr].zly), wrogieAuto = c => !!(c.fr && FR[c.fr].zly);

  // ---------- kto z kim walczy ----------
  const zyje = n => n && !n.trup && !n.usuniety && !(n.hp <= 0) && !n.nokaut;
  function wrogowie(n, o) { if (o === Walka.HERO) return !you.car && !Life.inside && !Walka.koniec && !you.down && (n.wrogG > g.T) || you.car && !Walka.koniec && n.wrogG > g.T; if (!zyje(o) || o === n) return false; const f = o.fr || (o.cop ? 'policja' : null); if (!f || f === n.fr) return false; if (n.fr === 'policja') return FR.policja.w.includes(f) && o.walczy > g.T; if (f === 'policja' && !(n.walczy > g.T) && !(o.walczy > g.T)) return false; return FR[n.fr].w.includes(f); }
  const oko = n => V(n.x, n.g.position.y + 1.38 - (n.u.ak ? n.u.ak.kk * .28 : 0), n.z), klatka = o => o === Walka.HERO ? V(you.x, (you.car ? (you.car.gy ?? 0) + .85 : g.hero.g.position.y + 1.02 - Walka.nizej(g.hero.u)), you.z) : Walka.pktCel(o);
  const autoCelu = o => o === Walka.HERO ? you.car : null, widzi = (n, o) => Walka.linia(oko(n), klatka(o), { auto: autoCelu(o) });
  function szukajCelu(n) { let b = null, bd = 1e9; const K = [...Walka.ludzie(), Walka.HERO]; for (const o of K) { if (!wrogowie(n, o)) continue; const d = od(n, o.x, o.z); if (d > (o === n.cel ? 65 : 46)) continue; const w = d + (o === n.cel ? -7 : 0) + (o === Walka.HERO && !you.car ? -2 : 0); if (w < bd && (d < 4 || widzi(n, o))) { bd = w; b = o; } } return b; }

  // ---------- chodzenie ----------
  let drT = -1; function idz(n, tx, tz, v, dt) {
    const b = n.b, q = Math.hypot(tx - n.x, tz - n.z); if (q < .25) { b.dr = null; return 0; } let ax = tx, az = tz; if (b.dr && b.dr.length) { while (b.dr.length && Math.hypot(b.dr[0][0] - n.x, b.dr[0][1] - n.z) < .9) b.dr.shift(); if (b.dr.length) [ax, az] = b.dr[0]; }
    let h = Math.atan2(ax - n.x, az - n.z); if (b.obj > 0) { b.obj -= dt; h += b.ob * 1; } const k = Math.min(q, v * dt), p = g.push(n.x + Math.sin(h) * k, n.z + Math.cos(h) * k, .4), r = Math.hypot(p[0] - n.x, p[1] - n.z); if (World.wet(p[0], p[1])) { b.obj = .6; b.ob = -(b.ob || 1); return 0; }
    n.x = p[0]; n.z = p[1]; b.kier = h; if (r < k * .45) { b.zator = (b.zator || 0) + dt; if (b.zator > .25 && !(b.obj > 0)) { b.obj = .5; b.ob = b.ob === 1 ? -1 : 1; } if (b.zator > .9 && drT !== g.T && q > 2.5) { drT = g.T; b.zator = 0; b.dr = Silnik.droga.szukaj(n.x, n.z, tx, tz, (x, z) => g.free(x, z, .45) && !World.wet(x, z), Math.min(22, Math.ceil(q / 2) + 8), 420); } } else b.zator = Math.max(0, (b.zator || 0) - dt); return v;
  }

  // ---------- zasłony ----------
  let osT = -1; const ray = V(0, 0, 0);
  function oslona(n, C, max = 13) { // miejsce, w którym cel nie trafi, a po wychyleniu można strzelać
    const K = [], [a0, a1] = ZAS[n.b0] || [8, 20], dodaj = (x, z, nis) => { const d = Math.hypot(x - n.x, z - n.z), dc = Math.hypot(x - C.x, z - C.z); if (d > max || dc < 3.5) return; K.push({ x, z, nis, w: d * 1.1 + (dc < a0 ? (a0 - dc) * 1.3 : dc > a1 ? (dc - a1) * .8 : 0) + rnd(0, 2.5) }); };
    for (const c of Walka.pojazdy(n.x, n.z, 15)) { if (c === you.car && C === Walka.HERO || Math.abs(c.v || 0) > 2 || c.spalony && g.T - c.spalony < 12 || Walka.SPAL.has(c)) continue; const q = Silnik.bryly.z(c); if (q.r) continue; for (const [i, j] of [[1, .7], [1, -.7], [-1, .7], [-1, -.7], [0, 1], [0, -1]]) { const A = i * (q.a + .5), B = j * (Math.abs(j) === 1 ? q.b + .5 : q.b); dodaj(q.x + A * q.c + B * q.s, q.z - A * q.s + B * q.c, 1); } }
    const tl = g.lists(n.x, n.z); for (const s of tl.solid) if (Math.abs(s.x - n.x) < s.a + 13 && Math.abs(s.z - n.z) < s.b + 13) for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { dodaj(s.x + i * (s.a + .5), s.z + j * (s.b - .5), 0); dodaj(s.x + i * (s.a - .5), s.z + j * (s.b + .5), 0); }
    for (const r of tl.round) if (!r.plot && r.r > .28 && Math.abs(r.x - n.x) < 11 && Math.abs(r.z - n.z) < 11) { const l = Math.hypot(r.x - C.x, r.z - C.z) || 1; dodaj(r.x + (r.x - C.x) / l * (r.r + .5), r.z + (r.z - C.z) / l * (r.r + .5), 0); }
    const by = new Set(); for (const [i, j] of [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]]) for (const q of Silnik.bryly.stale(g.lists(n.x + i, n.z + j), n.x + i, n.z + j)) { if (by.has(q) || q.o && q.o.off || q.y1 - q.y0 < .55 || Math.max(q.a || q.r, q.b || q.r) < .45) continue; by.add(q); if (q.zap) { const e = (C.x - q.x) * q.s + (C.z - q.z) * q.c > 0 ? -1 : 1, B = (q.b + .5) * e; for (const f of [0, .5, -.5]) dodaj(q.x + q.c * q.a * f + q.s * B, q.z - q.s * q.a * f + q.c * B, 1); continue; } const l = Math.hypot(q.x - C.x, q.z - C.z) || 1, R = (q.R || q.r) * .75 + .5; dodaj(q.x + (q.x - C.x) / l * R, q.z + (q.z - C.z) / l * R, 1); }
    for (const o of L) if (o !== n && o.b.os) for (const k of K) if (Math.hypot(k.x - o.b.os.x, k.z - o.b.os.z) < 1.5) k.w += 14; K.sort((a, b) => a.w - b.w); const Q = klatka(C); let i = 0;
    for (const k of K) { if (++i > 7) break; if (!g.free(k.x, k.z, .4) || World.wet(k.x, k.z)) continue; const y = World.y(k.x, k.z); if (Walka.linia(V(k.x, y + .62, k.z), Q, { auto: autoCelu(C) })) continue; if (Walka.linia(V(k.x, y + 1.22, k.z), Q, { auto: autoCelu(C) })) return { x: k.x, z: k.z, px: k.x, pz: k.z, kuca: 1 }; const a = Math.atan2(C.x - k.x, C.z - k.z); for (const s of [.85, -.85, 1.4, -1.4]) { const px = k.x + Math.cos(a) * s, pz = k.z - Math.sin(a) * s; if (g.free(px, pz, .35) && Walka.linia(V(px, y + 1.22, pz), Q, { auto: autoCelu(C) })) return { x: k.x, z: k.z, px, pz, kuca: k.nis }; } }
    return null;
  }

  // ---------- strzelanie ----------
  let naraz = 0, narT = -1; function ogien(n, dt) {
    const a = n.u.ak, w = a.w, b = n.b, C = n.cel; if (!w || w.typ === 'biala' || a.cz > 0 || a.prz > 0 || a.ck < .8) return false; if (n.mag === undefined) n.mag = w.mag; if (n.mag <= 0) { Bron.przeladuj(n, w.poj ? 4 : 1); n.mag = w.mag; b.seria = 0; if (Math.random() < .3) Glosy.mow(n, 'gang'); return false; }
    n.mag--; a.cz = w.auto ? w.co * 1.25 : Math.max(w.co, .34) * rnd(1, 1.35); a.kick = w.odrz; const Q = klatka(C), P0 = V(n.x, n.g.position.y + 1.2 - a.kk * .28, n.z), lf = Bron.lufa(n), P = lf.distanceTo(P0) < 1.7 ? lf : P0, d = Q.sub(P), r = d.length(); d.normalize(); const ruch = C === Walka.HERO ? you.car ? Math.abs(you.car.v) * .004 : Walka.A.ruch ? .035 : 0 : .012, bl = (b.blad + ruch) * (n.celny || 1), an = rnd(0, 6.28), e = bl * Math.sqrt(Math.random()); d.x += Math.cos(an) * e * d.z; d.z -= Math.cos(an) * e * d.x; d.y += Math.sin(an) * e * .6; d.normalize();
    Bron.ognik(n, w); Bron.huk(w, n.x, n.z); Walka.strzel(n, w, P, d, { roz: 1.15, auto: null, lufa: P }); b.blad = Math.max(.02, b.blad * .93); n.walczy = g.T + 9; halas(n.x, n.z, n); Reakcje.scena('strzaly', n.x, n.z, 7, 30); return true;
  }
  function halas(x, z, kto) { if (kto === Walka.HERO) { for (const n of L) if (wrogi(n) && od(n, x, z) < 20 && !(n.wrogG > g.T) && !n.misja) { n.wrogG = g.T + 40; n.b.ct = 0; } } }

  // ---------- myślenie ----------
  const ruszaj = (n, st, t) => { n.b.st = st; n.b.t = t; };
  function krok(n, dt) {
    if (n.trup || n.usuniety) return; if (n.wsi) return; if (n.down || n.tum) { n.b.os = null; return; } if (n.nokaut) { if (g.T > n.nokaut) n.nokaut = 0; } if (n.poddal && n.b) { n.poddal = 0; n.wrogG = 0; n.cel = null; n.b.odpusc = g.T + 9; } if (n.b.odpusc > g.T) { const s = Math.atan2(n.x - you.x, n.z - you.z) + Math.sin(g.T * .7 + n.x) * .3; Bron.daj(n, ''); const v = idz(n, n.x + Math.sin(s) * 6, n.z + Math.cos(s) * 6, 4.6, dt); n.h = n.b.kier ?? n.h; return ustaw(n, v, dt, null); } if (n.plonie) { biegnieWogniu(n, dt); return; }
    const b = n.b, d0 = D(n.x, n.z), a = Bron.daj(n, n.b0 === 'piesci' ? '' : n.b0); a.w = Bron.T[n.b0]; Bron.czas(n, dt); n.g.visible = d0 < 130; if (d0 > 130 && !n.misja) return; b.t -= dt; const w = a.w, biala = w.typ === 'biala', [a0, a1] = ZAS[n.b0] || [8, 20]; let v = 0, how = null, kier = null; a.kuca = 0; a.cel = 0; a.osl = null; a.blok = 0; a.pitch *= .9;
    if ((b.ct -= dt) < 0) { b.ct = rnd(.3, .5); const c = szukajCelu(n); if (c) { if (c !== n.cel) { b.blad = .11; if (!n.cel && Math.random() < .5) Glosy.mow(n, n.fr === 'policja' ? 'gliny' : n.fr === 'zlodzieje' ? 'napad' : 'gang', { moc: 1 }); b.os = null; } n.cel = c; n.wid = g.T; n.pam = [c.x, c.z]; n.walczy = g.T + 9; } else if (n.cel && (!wrogowie(n, n.cel) || g.T - (n.wid || -99) > 8)) { n.cel = null; b.os = null; ruszaj(n, 'stoi', 1); } }
    const C = n.cel;
    // wie o graczu, ale go nie widzi (na przykład zza radiowozu): obchodzi przeszkodę i szuka
    if (!C && n.wrogG > g.T && !n.stoj && !Life.inside && !Walka.koniec && !you.down && d0 < 60 && (n.fr === 'policja' || d0 < 34)) { b.st = 'szuka'; v = idz(n, you.x, you.z, d0 > 12 ? 4.8 : 3, dt); n.h = b.kier ?? n.h; return ustaw(n, v, dt, null); } if (b.st === 'szuka') ruszaj(n, 'mysli', 0);
    if (!C) { spokoj(n, dt); return; } const dx = C.x - n.x, dz = C.z - n.z, d = Math.hypot(dx, dz), kat = Math.atan2(dx, dz), wid = g.T - n.wid < .7;
    // ranny bierze nogi za pas
    if (n.hp < n.hpM * .3 && !b.dec && !n.szef) { b.dec = 1; if (Math.random() < (n.fr === 'policja' ? .15 : .4)) { ruszaj(n, 'ucieka', rnd(5, 9)); } }
    if (b.st === 'ucieka') { const s = Math.atan2(n.x - C.x, n.z - C.z) + Math.sin(g.T * .7 + n.x) * .4; v = idz(n, n.x + Math.sin(s) * 6, n.z + Math.cos(s) * 6, 5.4, dt); n.h = b.kier ?? n.h; if (b.t < 0) ruszaj(n, 'mysli', 0); return ustaw(n, v, dt, null); }
    if (biala) return ustaw(n, Styl.walcz(n, dt, C, d, kat, a, idz), dt, null); // kij i pięści: krąży, blokuje, uderza seriami
    // ktoś podszedł za blisko: uderza kolbą; po mocnym ciosie przez chwilę nie może strzelać
    if (a.cios && a.cios.k !== 'rzut') { Styl.doskok(n, a, dt); n.h = kat; if (!a.cios.bylo && a.cios.t >= Bron.CIOSY[a.cios.k].traf) { a.cios.bylo = 1; Walka.uderz(n, w, a.cios.k, n.h); } return ustaw(n, 0, dt, null); }
    if (n.osz > g.T) { v = idz(n, n.x - dx / d, n.z - dz / d, 1.2, dt); bok(n, a, kat); return ustaw(n, v, dt, null); } if (d < 1.2 && a.cz <= 0 && w.typ !== 'ramie' && w.typ !== 'rzut' && Math.random() < dt * 3.5) { const q = Styl.zacznij(n, w.typ === 'dluga' ? 'kolba' : 'zbroni', C); a.cz = q.len + rnd(.4, .9); return ustaw(n, 0, dt, null); }
    a.yaw = kat; a.pitch = cl(Math.atan2(klatka(C).y - n.g.position.y - 1.2, d), -.8, .9);
    if (b.st === 'stoi' || b.st === 'mysli') { if (osT !== g.T && (b.osT || 0) < g.T) { osT = g.T; b.osT = g.T + rnd(1, 2); b.os = oslona(n, C); } if (b.os) ruszaj(n, 'biegnie', 5); else ruszaj(n, d > a1 ? 'podchodzi' : 'walczy', rnd(1.4, 2.6)); }
    if (b.st === 'biegnie') { const o = b.os; if (!o || b.t < 0) ruszaj(n, 'mysli', 0); else { v = idz(n, o.x, o.z, 5.6, dt); n.h = b.kier ?? kat; if (Math.hypot(o.x - n.x, o.z - n.z) < .4) ruszaj(n, 'kryje', rnd(.4, 1.3)); } return ustaw(n, v, dt, null); }
    if (b.st === 'kryje') { const o = b.os; if (!o) ruszaj(n, 'mysli', 0); else { v = idz(n, o.x, o.z, 3, dt); a.kuca = o.kuca ? 1.25 : 0; n.h = kat; { const ex = o.px - o.x, ez = o.pz - o.z, e = Math.hypot(ex, ez); if (Math.hypot(o.x - n.x, o.z - n.z) < .5) { if (o.kuca) a.osl = { nis: 1, s: 1 }; else if (e > .3) { n.h = Math.atan2(-dx / d + ex / e * .45, -dz / d + ez / e * .45); a.osl = { nis: 0, s: ex * -dz - ez * -dx > 0 ? 1 : -1 }; } } } if (n.mag !== undefined && n.mag < w.mag * .35 && !a.prz) { Bron.przeladuj(n, w.poj ? 4 : 1); n.mag = w.mag; } if (b.t < 0 && !a.prz && zeton(n)) { ruszaj(n, 'wychyla', rnd(1.1, 2.4)); b.seria = 2 + (Math.random() * (w.auto ? 8 : 3) | 0); b.wych = (b.wych || 0) + 1; if (Math.random() < .12) Glosy.mow(n, n.fr === 'policja' ? 'gliny' : 'gang'); if (granatem(n, C, d)) return ustaw(n, 0, dt, null); } } a.lx = 0; a.lz = 1; return ustaw(n, v, dt, null); }
    if (b.st === 'wychyla') { const o = b.os; if (!o) { ruszaj(n, 'mysli', 0); return ustaw(n, 0, dt, null); } v = idz(n, o.px, o.pz, 2.6, dt); a.cel = 1; bok(n, a, kat); if (wid && Math.abs(angD(a.yaw, n.rh ?? n.h)) < .5) { if (b.seria > 0 && ogien(n, dt)) b.seria--; } if (b.seria <= 0 && b.t > .35) b.t = .3; if (b.t < 0) { if (b.wych > 3 + Math.random() * 3 || !wid && g.T - n.wid > 2.5) { b.wych = 0; b.os = null; b.osT = 0; ruszaj(n, Math.random() < .5 || !wid ? 'podchodzi' : 'mysli', rnd(1, 2)); } else ruszaj(n, 'kryje', rnd(.5, 1.7)); } return ustaw(n, v, dt, null); }
    // bez zasłony: strzela i schodzi z linii ognia albo podchodzi do ostatnio widzianego miejsca
    if (b.st === 'podchodzi') { const P = wid ? [C.x, C.z] : n.pam || [C.x, C.z]; if (d > (wid ? a1 * .75 : 2)) v = idz(n, P[0], P[1], 4.8, dt); n.h = b.kier ?? kat; if (b.t < 0 || wid && d < a1 * .75) ruszaj(n, 'mysli', 0); return ustaw(n, v, dt, null); }
    if (b.st === 'walczy') { if (!b.bk || Math.random() < dt * .6) b.bk = Math.random() < .5 ? 1 : -1; const s = kat + b.bk * PI / 2 + (d < a0 ? b.bk * .7 : 0); v = d < a0 * .7 || Math.sin(g.T * 1.3 + n.dom[0]) > -.2 ? idz(n, n.x + Math.sin(s) * 2, n.z + Math.cos(s) * 2, 2.3, dt) : 0; a.cel = 1; bok(n, a, kat); if (wid && zeton(n)) ogien(n, dt); if (b.t < 0) ruszaj(n, 'mysli', 0); return ustaw(n, v, dt, null); }
    ustaw(n, v, dt, how); void kier;
  }
  const bok = (n, a, kat) => { n.h = kat; const k = n.b.kier ?? kat, s = k - kat; a.lx = Math.sin(s); a.lz = Math.cos(s); };
  // naraz celuje w gracza najwyżej kilku przeciwników
  const ZET = new Map(); function zeton(n) { if (n.cel !== Walka.HERO) return true; for (const [k, t] of ZET) if (t < g.T) ZET.delete(k); if (ZET.has(n)) { ZET.set(n, g.T + 1.2); return true; } if (ZET.size >= 4) return false; ZET.set(n, g.T + 1.2); return true; }
  function granatem(n, C, d) { if (!(n.granaty > 0) || d < 8 || d > 24 || Math.random() > .5) return false; n.granaty--; const a = n.u.ak; Bron.cios(n, 'rzut'); setTimeout(() => { if (n.trup || n.usuniety || n.down) return; const Q = klatka(C), k = V(Q.x - n.x, 0, Q.z - n.z).normalize(); k.y = .55; k.normalize(); Walka.rzuc(n, n.fr === 'najemnicy' || n.fr === 'policja' ? 'granat' : 'butelka', k, Math.sqrt(d * 11 / .85)); }, 400); void a; return true; }
  function ustaw(n, v, dt, how) { g.pose(n, v, World.y(n.x, n.z), dt, how); }
  function biegnieWogniu(n, dt) { n.plH += rnd(-2, 2) * dt; const p = g.push(n.x + Math.sin(n.plH) * 4.6 * dt, n.z + Math.cos(n.plH) * 4.6 * dt, .4); if (Math.hypot(p[0] - n.x, p[1] - n.z) < 2 * dt) n.plH += 1.8; n.x = p[0]; n.z = p[1]; n.h = n.plH; g.pose(n, 4.6, World.y(n.x, n.z), dt, null); n.u.bones[3].rotation.set(-2.5 + Math.sin(g.T * 17) * .5, 0, .4); n.u.bones[5].rotation.set(-2.5 + Math.cos(g.T * 15) * .5, 0, -.4); }
  // spokój: stoją w grupie, rozmawiają, patrolują albo idą za dowódcą
  function spokoj(n, dt) {
    const b = n.b; let v = 0, how = null; if (n.idzDo) { v = idz(n, n.idzDo[0], n.idzDo[1], n.idzV || 2.2, dt); n.h = b.kier ?? n.h; if (Math.hypot(n.idzDo[0] - n.x, n.idzDo[1] - n.z) < .6) { const f = n.poDojsciu; n.idzDo = null; n.poDojsciu = null; f && f(n); } return ustaw(n, v, dt, null); }
    if (n.za) { const q = n.za === 'you' ? you : n.za, d = od(n, q.x, q.z); if (d > 3.4) v = idz(n, q.x, q.z, d > 7 ? 6 : 3, dt); n.h = v ? b.kier ?? n.h : n.h; return ustaw(n, v, dt, null); }
    if (n.stoj) { const q = Math.hypot(n.dom[0] - n.x, n.dom[1] - n.z); if (q > .5) { v = idz(n, n.dom[0], n.dom[1], 2, dt); n.h = b.kier ?? n.h; } else { const d = D(n.x, n.z), k = d < 6 ? Math.atan2(you.x - n.x, you.z - n.z) : n.hS ?? n.h; n.h += angD(k, n.h) * Math.min(1, dt * 5); how = d < 6 ? null : 'biodra'; if (how && !Gest[how]) how = null; } return ustaw(n, v, dt, how); }
    if (b.t < 0 || !b.co) { b.t = rnd(3, 8); const r = Math.random(); if (r < .35) { b.co = 'idzie'; b.p = [n.dom[0] + rnd(-6, 6), n.dom[1] + rnd(-6, 6)]; if (!g.free(b.p[0], b.p[1], .5) || Road.at(b.p[0], b.p[1]).d < 5.2 && Road.at(n.dom[0], n.dom[1]).d > 5.2) b.co = 'stoi'; } else b.co = r < .7 ? 'rozglad' : r < .85 ? 'biodra' : 'telefon'; const o = L.find(o => o !== n && o.fr === n.fr && od(o, n.x, n.z) < 6); if (o && b.co !== 'idzie') n.h = Math.atan2(o.x - n.x, o.z - n.z); }
    if (b.co === 'idzie') { v = idz(n, b.p[0], b.p[1], 1.6, dt); if (v) n.h = b.kier ?? n.h; else b.co = 'rozglad'; } else how = n.u.ak && n.u.ak.id && Bron.T[n.b0].typ === 'dluga' ? null : b.co === 'telefon' ? null : Gest[b.co] ? b.co : null;
    if (n.fr !== 'policja' && wrogi(n) && !n.misja && D(n.x, n.z) < 4.2 && !you.car && !Life.inside) { n.h = Math.atan2(you.x - n.x, you.z - n.z); if (!(n.zacz > g.T)) { n.zacz = g.T + 12; Glosy.mow(n, 'przekl'); if (Math.random() < .3) n.wrogG = g.T + 30; } } ustaw(n, v, dt, how);
  }

  // ---------- skutki ran ----------
  function raniony(n, o, dmg) {
    const k = o.kto; if (n.b) { n.b.blad = Math.min(.12, n.b.blad + .04); if (n.b.st === 'kryje' || n.b.st === 'wychyla') { n.b.traf = (n.b.traf || 0) + 1; if (n.b.traf > 1) { n.b.traf = 0; n.b.os = null; n.b.osT = 0; ruszaj(n, 'mysli', 0); } } } if (k === Walka.HERO) { if (n.fr) { for (const q of L) if (q.fr === n.fr && od(q, n.x, n.z) < 42) { q.wrogG = Math.max(q.wrogG, g.T + 60); q.b.ct = Math.min(q.b.ct, rnd(0, .4)); } if (n.nietykalny) return; } else if (!n.cop && !n.trup) { n.rece = 0; if (Math.random() < .12 && !Zycie.dziecko(n) && !n.zl && !/Pani|Babcia/.test(n.name)) uzbroj(n); else Reakcje.scena('strzaly', n.x, n.z, 9, 24); } } else if (k && k.fr && n.fr && n.cel !== k && Math.random() < .6 && wrogowie(n, k)) { n.cel = k; n.wid = g.T; } void dmg;
  }
  // przechodzień, który sam sięga po broń
  function uzbroj(n, br) { if (n.fr || L.includes(n)) return; if (n.zaj) Zycie.koniec(n); n.fr = 'cywil'; FR.cywil ||= { n: 'Przechodzień', zly: 1, w: [], b: ['pistolet'] }; n.b0 = br || pick(['pistolet', 'kij', 'rewolwer']); n.dom = [n.x, n.z]; n.wrogG = g.T + 45; n.b = { st: 'stoi', t: 0, ct: 0, blad: .12 }; n.kasa ??= 5; const i = g.npcs.indexOf(n); if (i >= 0) g.npcs.splice(i, 1); const j = Street.peds.indexOf(n); if (j >= 0) Street.peds.splice(j, 1); n.tmp = 1; n.trip = null; L.push(n); Glosy.mow(n, 'przekl', { moc: 1 }); }
  function padl(n, o, nok) { if (!nok) { ZET.delete(n); if (n.naPadl) { const f = n.naPadl; n.naPadl = null; f(n, o); } Chaos.padl(n, o); } }
  function zostaw() { for (const n of [...L]) { if (!n.misja) n.wrogG = 0; if (n.cel === Walka.HERO) n.cel = null; if (!n.misja && D(n.x, n.z) > 25 && !n.zdarz) zniknij(n); } }

  // ---------- przechodnie w trybie 18+ ----------
  function npc(n, dt) { // zwraca prawdę, gdy sam ustawił postać
    if (n.usuniety) { n.g.visible = false; return true; } if (n.trup) return true; if (n.down) return false; if (n.plonie) { biegnieWogniu(n, dt); return true; } if (n.nokaut && g.T > n.nokaut) n.nokaut = 0;
    if (Walka.A.nad === n && Walka.celuje() && D(n.x, n.z) < 9 && !n.cop && !n.buddy && !(n.rece > g.T) && !n.zl) { if (n.zaj) Zycie.koniec(n); n.rece = g.T + 2.6; if (!n.okrad) Glosy.mow(n, 'strzaly', { moc: 1 }); }
    if (n.rece > g.T) { n.h = Math.atan2(you.x - n.x, you.z - n.z); g.pose(n, 0, g.floor(n.x, n.z), dt, 'rece'); n.u.mina = 'strach'; n.u.minaT = 1; if (!n.okrad && D(n.x, n.z) < 3 && Walka.A.nad === n) { n.okrad = 1; const k = Math.round(rnd(2, 9)); Rzeczy.dodaj('kasa', n.x + Math.sin(n.h) * .9, n.z + Math.cos(n.h) * .9, k); Walka.przestepstwo('strzal', n.x, n.z); } return true; } if (n.rece) { n.rece = 0; Reakcje.scena('strzaly', you.x, you.z, 6, 14); }
    return false;
  }

  // ---------- policja z bronią ----------
  const ostro = w => w && w.stars > 1 && (w.stars > 2 || g.T - (w.strzT ?? -99) < 14 || !!(g.hero.u.ak && g.hero.u.ak.id && !you.car));
  function glina(n, w, p, dt) {
    if (n.trup || n.usuniety) { if (g.T - (n.trup || 0) > 4 && p.no === n) { p.no = null; const i = w.cops.indexOf(p); if (i >= 0) { w.cops.splice(i, 1); w.blocks.push({ g: p.g, x: p.x, z: p.z, h: p.h, block: 1, v: 0, wrak: 1, hp: 0 }); } } return true; } if (n.down) return true; if (!ostro(w) || n.wsi) { if (n.fr === 'policja' && n.u.ak) { Bron.zabierz(n); n.fr = null; n.b = null; } return false; } const d = D(n.x, n.z), v0 = you.car ? Math.abs(you.car.v) : 0; if (d > 55 || you.car && v0 > 5 && d > 18 || n.st === 'wraca') { if (n.u.ak && n.u.ak.id) Bron.zabierz(n); return false; }
    if (n.fr !== 'policja' || !n.b) { n.fr = 'policja'; n.b0 = w.stars > 3 ? pick(['karabin', 'karabin', 'strzelba']) : w.stars > 2 ? pick(['pm', 'strzelba', 'pistolet']) : 'pistolet'; n.kam = w.stars > 3 ? 60 : w.stars > 2 ? 30 : 0; n.helm = w.stars > 3 ? 1 : 0; n.maKam = n.kam > 40; n.granaty = w.stars > 4 ? 1 : 0; n.dom = [n.x, n.z]; n.b = { st: 'stoi', t: 0, ct: rnd(0, .3), blad: .1 }; n.celny = 1.25 - w.stars * .06; n.kasa = 0; } n.wrogG = g.T + 3; krok(n, dt); return true;
  }
  // radiowóz jedzie obok: policjant strzela z okna
  function zOkna(dt) { const w = City.state.W; if (!w || w.stars < 3 || !you.car || Life.inside) return; for (const p of w.cops) { if (p.no || p.wrak || p.spalony || !p.los) continue; const d = D(p.x, p.z); if (d > 26 || d < 3) continue; if ((p.strT = (p.strT ?? rnd(1, 3)) - dt) > 0) continue; p.ser = (p.ser || 0) + 1; p.strT = p.ser % 4 ? .22 : rnd(1.8, 3.6); const W = w.stars > 3 ? Bron.T.pm : Bron.T.pistolet, y = (p.gy ?? World.y(p.x, p.z)) + 1.15, b = Math.sign((you.x - p.x) * Math.cos(p.h) - (you.z - p.z) * Math.sin(p.h)) || 1, P = V(p.x + Math.cos(p.h) * b * 1.05, y, p.z - Math.sin(p.h) * b * 1.05), Q = klatka(Walka.HERO), k = Q.sub(P).normalize(); k.x += rnd(-.05, .05); k.z += rnd(-.05, .05); k.normalize(); Ogien.blysk(P.x + k.x * .3, P.y, P.z + k.z * .3, .35, { life: .05 }); Bron.huk(W, P.x, P.z); Walka.strzel(p, W, P, k, { auto: p, roz: 1.2, mnoz: .8 }); } }

  function tick(dt) {
    for (const n of [...L]) { if (n.cop && n.wCops) continue; krok(n, dt); if (!n.misja && !n.zdarz && !n.trup && D(n.x, n.z) > 170) zniknij(n); } for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d < .75 && d > .01 && !a.down && !b.down) { const q = (.75 - d) / 2 / d; a.x -= dx * q; a.z -= dz * q; b.x += dx * q; b.z += dz * q; } }
    // nikt nie wchodzi w gracza
    if (!you.car && !Life.inside) for (const n of L) { const dx = n.x - you.x, dz = n.z - you.z, d = Math.hypot(dx, dz); if (d < .8 && d > .01 && !n.down && !n.trup) { n.x = you.x + dx / d * .8; n.z = you.z + dz / d * .8; } }
    for (let i = TY.length - 1; i >= 0; i--) { const q = TY[i]; if (q.n.usuniety || g.T > q.t && !q.n.trup && !g.widac(q.n.x, q.n.z)) { TY.splice(i, 1); if (!q.n.usuniety) { q.n.usuniety = 1; if (q.n.down && q.n.down.l) q.n.down.l.koniec(); City.dropNpc(q.n); } } } zOkna(dt);
  }
  return { L, FR, ZAS, nowy, usun, zniknij, tymcz, wrogi, wrogieAuto, wrogowie, zyje, idz, oslona, krok, raniony, uzbroj, padl, zostaw, npc, glina, ostro, halas, tick, klatka, start(G) { g = G; you = G.you; S = G.S; void S; } };
})();
