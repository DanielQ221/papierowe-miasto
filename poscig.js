// Pogoń za złodziejem samochodu. Złodziej prowadzi prawdziwe auto i ucieka ulicami, radiowozy jadą jego śladem.
// Gdy auto stanie (staranowane, rozbite albo z przebitą oponą), złodziej wyskakuje i biegnie pieszo.
// Łapie go policjant albo gracz; potem są kajdanki, spacer do radiowozu i odjazd.
const Poscig = (() => {
  const RADIO = { name: 'radio policyjne' }; // głos z radia nie należy do nikogo na ulicy
  const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.random() * l.length | 0], angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  let g = null, you = null, S = null; const D = (x, z) => Math.hypot(x - you.x, z - you.z), od = (a, x, z) => Math.hypot(a.x - x, a.z - z), Y = (x, z) => g.floor(x, z);
  const PORZ = []; // auta zostawione na ulicy po złodziejach
  const VMAX = [0, 11, 14, 16.5], CEL = 5; // prędkość ucieczki i ile sekund trzeba siedzieć mu na ogonie
  const WYGLAD = () => ({ top: pick(['#2b2d33', '#3a3d44', '#4b3a34', '#28384a', '#5a2a2e']), leg: pick(['#22252b', '#2f3a52', '#3a3a3a']), shoe: '#e9e6e2', skin: pick(['#eebb95', '#f6cfb0', '#c98d5b', '#8f5f42']), hair: pick(['#2f2320', '#5a3b28', '#1d1a1f']), style: 'czapka', cap: pick(['#17181b', '#3a3d44', '#4a2a2a']), beard: pick([0, 'broda', 0, 'wasy']), eye: 0 });

  // ---------- ruchy ----------
  Object.assign(Gest, {
    poddaje(set, s) { const w = Math.sin(s.t * 6) * .04; set(1, -.05); set(2, .12); set(3, -2.6 + w, 0, .35); set(4, -.55); set(5, -2.6 - w, 0, -.35); set(6, -.55); },
    zlapany(set, s, sn, A) { set(1, .16); set(2, .3 + Math.sin(s.t * .8) * .05, Math.sin(s.t * .6) * .25); set(3, .62, 0, -.18); set(4, -.55, 0, -.55); set(5, .62, 0, .18); set(6, -.55, 0, .55); },
    prowadzi(set, s, sn, A) { set(1, .06); set(2, .04); set(5, -.95, 0, .12); set(6, -.55); set(3, A > .1 ? sn * A * .7 : 0, 0, .06); set(4, -.3); },
    kajdanki(set, s) { const w = Math.sin(s.t * 6); set(1, .3); set(2, .3); set(3, -.75 + w * .06, 0, -.22); set(4, -.55 + w * .12); set(5, -.75 - w * .06, 0, .22); set(6, -.55 - w * .12); },
    dyszy(set, s) { const w = Math.sin(s.t * 7) * .05; set(1, .62 + w); set(2, -.2 + w); set(3, -.75, 0, .1); set(4, -.2); set(5, -.75, 0, -.1); set(6, -.2); },
  });
  function kleczy(n, dt, reka) { // na kolanach, ręce na głowie albo z tyłu
    const u = n.u, B = u.bones; g.pose(n, 0, Y(n.x, n.z), dt, 'kneel'); const k = 1, s = (i, x, y = 0, z = 0) => B[i].rotation.set(x, y, z); s(7, -.12, 0, .1); s(8, 1.72); s(9, -.12, 0, -.1); s(10, 1.72); s(1, .05); s(2, .22); B[0].position.y = .66 * k; if (reka) { s(3, .62, 0, -.18); s(4, -.55, 0, -.55); s(5, .62, 0, .18); s(6, -.55, 0, .55); } else { s(3, -2.35, 0, .5); s(4, -1.75, 0, 0); s(5, -2.35, 0, -.5); s(6, -1.75, 0, 0); }
  }

  // ---------- chodzenie i bieganie z omijaniem ----------
  function krok(n, h, v, dt) { const x = n.x + Math.sin(h) * v * dt, z = n.z + Math.cos(h) * v * dt, q = g.push(x, z, .38), r = od(n, q[0], q[1]); n.x = q[0]; n.z = q[1]; n.h += angD(h, n.h) * Math.min(1, dt * 12); return r / Math.max(.001, v * dt); }
  function idz(n, x, z, v, dt, how, bl = .5) {
    const q = od(n, x, z); if (q < bl) { g.pose(n, 0, Y(n.x, n.z), dt, how); return true; } if ((n.drT = (n.drT || 0) - dt) < 0) { n.drT = 1.1; const ru = od(n, n.ox ?? 1e9, n.oz ?? 1e9); n.ox = n.x; n.oz = n.z; n.zator = ru < v * .35 ? (n.zator || 0) + 1 : 0; n.dr = q > 4 && inCore(n.x, n.z) && inCore(x, z) && (n.zator || !Policja.linia(n.x, n.z, x, z)) ? Street.route(n.x, n.z, x, z) : null; }
    while (n.dr && n.dr[0] && od(n, n.dr[0][0], n.dr[0][1]) < 1.6) n.dr.shift(); let h = n.dr && n.dr[0] ? Math.atan2(n.dr[0][0] - n.x, n.dr[0][1] - n.z) : Math.atan2(x - n.x, z - n.z);
    if (!g.free(n.x + Math.sin(h) * .9, n.z + Math.cos(h) * .9, .34)) { n.bk = n.bk || (Math.random() < .5 ? 1 : -1); for (const k of [.5, .9, 1.3, 1.8]) for (const e of [n.bk, -n.bk]) if (!n.obe && g.free(n.x + Math.sin(h + k * e) * .9, n.z + Math.cos(h + k * e) * .9, .34)) { n.obe = [k * e, .35]; } } else if (!n.obe) n.bk = 0;
    if (n.obe) { h += n.obe[0]; if ((n.obe[1] -= dt) < 0) n.obe = null; } if (n.zator > 3) { n.sk = (n.sk || 0) + dt; n.x += Math.sin(h) * v * dt; n.z += Math.cos(h) * v * dt; n.h = h; if (n.sk > .7) n.zator = n.sk = 0; g.pose(n, v, Y(n.x, n.z) + Math.sin(Math.min(1, n.sk / .7) * PI) * .9, dt, 'jump'); return false; }
    krok(n, h, Math.min(v, q / Math.max(dt, .001)), dt); g.pose(n, v, Y(n.x, n.z), dt, how); return false;
  }

  // ---------- jazda ----------
  const wolne = p => p.b && Silnik.pojazdy.wolne.has(p.b);
  // po uderzeniu auto leci samo; gdy odzyska przyczepność, kierowca znowu trzyma kierownicę
  function luzem(p, dt, syr) { if (!wolne(p)) { p.luz = 0; return false; } moveCar(p.g.userData, dt, p.v, 0, 0, syr, g.T); if ((p.luz = (p.luz || 0) + dt) > .7 && p.b.styk > 2 && !p.lezy) { Silnik.pojazdy.zabierz(p); p.luz = 0; } return true; }
  function dokad(e, a) { // następny odcinek ulicy, jak najdalej od pogoni
    const q = Road.at(a.x, a.z), k = 44, K = q.v ? [[0, 1], [0, -1]] : [[1, 0], [-1, 0]], wez = Road.node(a.x, a.z, 14); if (wez) K.push([1, 0], [-1, 0], [0, 1], [0, -1]); const cx = q.d < 30 ? (q.v ? a.x - q.off : a.x) : a.x, cz = q.d < 30 ? (q.v ? a.z : a.z - q.off) : a.z; let b = null, bd = -1e9;
    for (const [i, j] of K) { const X = cx + i * k + j * -2.4, Z = cz + j * k + i * 2.4; if (Road.at(X, Z).d > 5 || World.wet(X, Z) || Road.at(cx + i * k / 2, cz + j * k / 2).d > 5) continue; let w = (Math.sin(a.h) * i + Math.cos(a.h) * j) * 34 + rnd(0, 26) + Math.min(60, D(X, Z)) * .5; for (const p of e.C) w += Math.min(50, od(p, X, Z)) * .3; if (Math.max(Math.abs(X - e.x0), Math.abs(Z - e.z0)) > 260) w -= 60; if (w > bd) { bd = w; b = [X, Z]; } }
    a.cel = b || [a.x + Math.sin(a.h) * 30, a.z + Math.cos(a.h) * 30]; a.ct = 9;
  }
  function uskakuja(p) { if (Math.abs(p.v) < 5) return; const s = Math.sin(p.h), c = Math.cos(p.h); for (const n of g.npcs) { if (n.down || n.leap > 0 || n.wsi || !n.g.visible) continue; const dx = n.x - p.x, dz = n.z - p.z; if (Math.abs(dx) > 12 || Math.abs(dz) > 12) continue; const a = dx * s + dz * c, b = dx * c - dz * s; if (a > 0 && a < p.v * .7 && Math.abs(b) < 1.7) { const k = Math.sign(b) || 1; n.leap = .62; n.lx = c * k * 5.4; n.lz = -s * k * 5.4; Glosy.mow(n, 'uwaga'); } } }
  function jazda(e, dt) {
    const a = e.a, L = e.L, dd = D(a.x, a.z), u = a.g.userData; if ((e.sl = (e.sl || 0) - dt) < 0) { e.sl = .22; const T = e.trasa, l = T[T.length - 1]; if (!l || od(a, l[0], l[1]) > 2.5) T.push([a.x, a.z]); if (T.length > 400) { T.splice(0, 100); for (const p of e.C) p.ti = Math.max(0, (p.ti || 0) - 100); } }
    if (a.lezy) return stop(e, 'dach'); if (!luzem(a, dt, false)) { if (!a.cel || od(a, ...a.cel) < 11 || (a.ct -= dt) < 0) dokad(e, a); Policja.jedz(a, a.cel[0], a.cel[1], VMAX[L] * (e.call ? .88 : 1) * (a.ogl > g.T ? .5 : 1) * ((a.hp ?? 100) < 60 ? .85 : 1), dt, null, false); if ((a.zle || 0) > 4 && dd < 60) return stop(e, 'zator'); } uskakuja(a);
    // gracz pomaga: trzyma się blisko albo taranuje
    const moj = you.car, bl = dd < (moj ? 14 : 5), hp = a.hp ?? 100; if (e.hp0 === undefined) e.hp0 = hp; if (hp < e.hp0 - 1.5 && moj && dd < 9 && g.T - (e.bump || -9) > .7) { e.bump = g.T; e.m += .5 + Math.min(2, (e.hp0 - hp) * .05); City.ui(); } e.hp0 = hp;
    if (bl) e.m += dt * (moj && /^policja/.test(moj.kind) ? 1.4 : 1); else e.m = Math.max(0, e.m - dt * .2); if (Math.floor(e.m * 3) !== e.u) { e.u = Math.floor(e.m * 3); City.ui(); }
    if (hp < 38) return stop(e, 'rozbity'); if (e.m >= CEL) return stop(e, 'gracz'); if (e.t > (e.call ? 34 : 70) && (e.C.some(p => od(p, a.x, a.z) < 22) || e.t > 95)) return stop(e, 'policja');
    if (dd > 330) return daleko(e);
  }
  function radiowoz(e, p, i, dt) {
    const c = e.n || e.a, r = od(p, c.x, c.z), syr = true; if (p.no || p.stoi) { Policja.stoj(p, dt, syr); return; } if (luzem(p, dt, syr)) return; if (p.lezy) { Policja.stoj(p, dt, syr); return wysiadaj(e, p); }
    if (e.f !== 'auto' && r < (e.n ? 13 : 9) + i * 4) { Policja.stoj(p, dt, syr); if (Math.abs(p.v) < 1.2) wysiadaj(e, p); return; } const T = e.trasa, W = Policja.linia(p.x, p.z, c.x, c.z); let tx = c.x, tz = c.z; p.ti = p.ti ?? 0;
    if (T.length && !(r < 26 && W)) { while (p.ti < T.length - 1 && od(p, ...T[p.ti]) < 8) p.ti++; [tx, tz] = T[Math.min(T.length - 1, p.ti)]; } else { p.ti = Math.max(0, T.length - 1); if (e.f === 'auto') { const s = i ? 2.2 : 0; tx = c.x - Math.sin(c.h) * (5 + i * 6) + Math.cos(c.h) * s; tz = c.z - Math.cos(c.h) * (5 + i * 6) - Math.sin(c.h) * s; } }
    const vm = e.f === 'auto' ? clamp(VMAX[e.L] + (r - 15 - i * 9) * .5, 3, 24) : clamp(r * .8, 4, 17); Policja.jedz(p, tx, tz, vm, dt, null, true); uskakuja(p); for (const o of e.C) if (o !== p) { const q = od(p, o.x, o.z); if (q < 4.6 && q > .01) p.v *= Math.exp(-dt * 3); }
    // zgubiony radiowóz wyjeżdża z ulicy bliżej, zawsze poza wzrokiem gracza
    if (r > 95 && g.kryte(p.x, p.z) && T.length > 14 && (p.skT = (p.skT || 0) + dt) > 3) { p.skT = 0; for (let k = T.length - 12; k > 0 && k > T.length - 34; k--) if (g.kryte(...T[k]) && D(...T[k]) > 20 && !e.C.some(o => o !== p && od(o, ...T[k]) < 9) && g.free(T[k][0], T[k][1], 2)) { if (p.b) g.bezsil(p); p.y = undefined; Object.assign(p, { x: T[k][0], z: T[k][1], h: Math.atan2(T[k + 1][0] - T[k][0], T[k + 1][1] - T[k][1]), v: 9, ti: k + 1 }); break; } }
  }
  function wysiadaj(e, p) { if (p.no || p.stoi) return; p.stoi = 1; Policja.wysadz(p, n => { p.no = n; n.st = 'biegnie'; n.sil = 14; }); }

  // ---------- auto staje, złodziej wyskakuje ----------
  function stop(e, jak) {
    if (e.f !== 'auto') return; e.f = 'staje'; e.ft = 0; e.jak = jak; const a = e.a; a.g.userData.warn = 1; if (jak === 'policja' || jak === 'gracz') { Silnik.zniszczenia.guma(a.g, pick([1, 2])); Snd.burst && Snd.burst(.18, 700, { to: 120, vol: .5 * g.volOf(a.x, a.z, 70) }); g.dust(a.x, .4, a.z, '#8b8890', 10, 1); }
    const t = { gracz: 'Auto złodzieja ma dość! Zaraz wyskoczy, łap go.', rozbity: 'Rozbity! Złodziej zaraz ucieknie pieszo.', dach: 'Auto złodzieja leży na dachu!', zator: 'Złodziej utknął i rzuca auto!', policja: 'Policja zablokowała auto. Złodziej ucieka pieszo!' }[jak]; if (D(a.x, a.z) < 110) g.say(t, 4500); City.ui();
  }
  function pusty(p) { const u = p.g.userData, m = car(p.kind, p.col, '', 0, p.tu || 0); m.position.copy(p.g.position); m.rotation.copy(p.g.rotation); m.userData.ro = u.ro; try { Silnik.zniszczenia.odtworz(m, Silnik.zniszczenia.stan(p.g)); } catch { } m.userData.warn = 1; if (p.b) g.bezsil(p); S.remove(p.g); S.add(m); p.g = m; m.updateMatrixWorld(true); }
  function wyskakuje(e) {
    const a = e.a; if (a.b) g.bezsil(a); if (a.lezy) a.g.rotation.reorder('YXZ'); const lezy = a.lezy, r = a.g.rotation.clone(), kto = a.g.userData.kier; pusty(a); a.v = 0; if (lezy) a.g.rotation.copy(r); const n = e.n = g.person(kto ? { ...kto } : WYGLAD(), a.x, a.z, 'Złodziej', ['To nie ja!']); n.sil = 4.5 + e.L * 1.5; n.zl = 1; if (window.Akcja) { n.fr = 'zlodzieje'; n.hp = n.hpM = 90; n.kasa = 12; } e.f = 'wysiada'; e.ft = 0; const ok = () => { if (e.n !== n) return; n.wsi = null; n.x = n.g.position.x; n.z = n.g.position.z; n.h = n.g.rotation.y; e.f = 'bieg'; e.ft = 0; Glosy.mow(n, 'ucieka', { moc: 1 }); City.ui(); };
    n.wsi = lezy ? null : Wsiad.wysiada(a.g, n.g, { gotowe: ok }); if (!n.wsi) { const c = Math.cos(a.h), s = Math.sin(a.h), q = g.push(a.x + c * 2, a.z - s * 2, .5); n.g.position.set(q[0], Y(q[0], q[1]), q[1]); n.g.rotation.y = a.h; ok(); }
  }
  // ---------- ucieczka pieszo ----------
  function bieg(e, dt) {
    const n = e.n; if (n.down || n.tum) { e.lezal = (e.lezal || 0) + dt; return; } if (e.lezal > .4 && !(n.hp <= 0)) { n.sil = Math.min(n.sil, 0); }
    const G = []; for (const p of e.C) G.push(p.no || p); if (!you.down) G.push(you); if ((n.wyb = (n.wyb || 0) - dt) < 0) { n.wyb = .16; let best = n.h, bd = -1e9; for (let i = 0; i < 16; i++) { const h = i * PI / 8, s = Math.sin(h), c = Math.cos(h); let w = Math.cos(angD(h, n.h)) * 2.6; for (const o of G) { const q = od(o, n.x, n.z); if (q < 42) w += (od(o, n.x + s * 3, n.z + c * 3) - q) * 9 / (4 + q); } for (const k of [1.1, 2.4, 4.4]) if (!g.free(n.x + s * k, n.z + c * k, .42)) { w -= k < 2 ? 9 : k < 3 ? 4 : 1.6; if (k < 2) break; } if (World.wet(n.x + s * 3, n.z + c * 3)) w -= 12; if (w > bd) { bd = w; best = h; } } n.cu = best; }
    n.sil -= dt; const v = n.sil > 0 ? 6.5 : Math.max(3.4, 6.2 + n.sil * .28); if (n.sil < -11) { e.dysz = 1; return zlap(e, null); } const r = krok(n, n.cu ?? n.h, v, dt); if (r < .3) { n.wyb = 0; n.h += dt * 3; } g.pose(n, v, Y(n.x, n.z), dt); n.u.mina = 'strach'; n.u.minaT = .5;
    if ((e.kz = (e.kz || 2.5) - dt) < 0) { e.kz = rnd(5, 9); Glosy.mow(n, 'ucieka', { moc: 1 }); }
    if (!you.car && !you.down && !you.tum && D(n.x, n.z) < 1.5) return zlap(e, 'gracz'); if (you.car && Math.abs(you.car.v) > 3 && D(n.x, n.z) < 2.6) { e.dysz = 1; return zlap(e, 'gracz'); } for (const p of e.C) if (p.no && !p.no.wsi && !p.no.down && !p.no.tum && od(p.no, n.x, n.z) < 1.25) return zlap(e, p);
    if (D(n.x, n.z) > 190) return daleko(e);
  }
  function gliniarz(e, p, dt) {
    const c = p.no, n = e.n; if (!c || c.wsi || c.tum || c.down || c.trup) return; if (e.f === 'bieg' || e.f === 'wysiada') { const q = od(c, n.x, n.z); c.sil -= dt; idz(c, n.x + Math.sin(n.h) * Math.min(3, q * .2), n.z + Math.cos(n.h) * Math.min(3, q * .2), c.sil > 0 ? 7 : 5.6, dt, null, .3); if ((c.kr = (c.kr ?? rnd(.2, 1.2)) - dt) < 0) { c.kr = rnd(4, 7); if (q < 34) Glosy.mow(c, 'stoj', { moc: 1 }); } return; }
    if (p === e.kuje) return; if (e.f === 'kleczy' || e.f === 'kuje') { const s = n.h + (p === e.C[0] ? 1.9 : -1.9); if (idz(c, n.x + Math.sin(s) * 2.3, n.z + Math.cos(s) * 2.3, od(c, n.x, n.z) > 6 ? 6 : 2.4, dt, null, .6)) { c.h += angD(Math.atan2(n.x - c.x, n.z - c.z), c.h) * Math.min(1, dt * 6); } return; }
    if (p.wraca) return; const m = Wsiad.miejsce(p.g, c.g, 1); if (!m || od(c, m.x, m.z) < 2.6) { p.wraca = 1; Policja.wsadz(p, c, () => { p.no = null; }); } else idz(c, m.x, m.z, 2.4, dt);
  }
  // ---------- zatrzymanie ----------
  function zlap(e, kto) {
    const n = e.n; e.f = 'kleczy'; e.ft = 0; e.kto = kto; n.dr = n.obe = null; Snd.thud && Snd.thud(.6); Glosy.mow(n, 'zlapany', { moc: 1 }); n.u.mina = 'smutny'; n.u.minaT = 30; if (kto && kto !== 'gracz') { const c = kto.no; setTimeout(() => c.g.parent && Glosy.mow(c, 'mamgo', { moc: 1 }), 900); } if (kto === 'gracz') { you.how = 'use'; you.howT = g.T + .9; g.trzes(.12); }
    e.over = .01; City.zlodziej(e, kto === 'gracz' || e.jak === 'gracz' || e.m > CEL * .6);
  }
  function najblizszy(e) { let b = null, bd = 1e9; for (const p of e.C) if (p.no && !p.no.wsi && !p.no.trup && !p.no.down && !p.no.tum) { const q = od(p.no, e.n.x, e.n.z); if (q < bd) { bd = q; b = p; } } return b; }
  function aresztuje(e, dt) {
    const n = e.n; if (e.f === 'kleczy') {
      if (e.ft < 1.3) { n.h += angD(Math.atan2(n.x - you.x, n.z - you.z) + PI, n.h) * Math.min(1, dt * 3); g.pose(n, 0, Y(n.x, n.z), dt, e.dysz ? 'dyszy' : 'poddaje'); return; } kleczy(n, dt); const p = e.kuje ||= najblizszy(e); if (!p) { if (e.ft > 24) { if (g.kryte(n.x, n.z) || D(n.x, n.z) > 60) return daleko(e); if (e.ft > 40) return puscil(e); } return; } const c = p.no; if (!c || c.wsi) { e.kuje = null; return; }
      const tx = n.x - Math.sin(n.h) * .5, tz = n.z - Math.cos(n.h) * .5; if (idz(c, tx, tz, od(c, tx, tz) > 3 ? 5.4 : 2, dt, null, .3)) { e.f = 'kuje'; e.ft = 0; e.kl = 0; } return;
    }
    const p = e.kuje, c = p && p.no; if (!c || c.trup) { e.f = 'kleczy'; e.kuje = null; e.ft = 2; return; }
    if (e.f === 'kuje') { kleczy(n, dt, e.ft > 1.1); c.h += angD(n.h, c.h) * Math.min(1, dt * 8); g.pose(c, 0, Y(c.x, c.z), dt, 'kajdanki'); if (!e.kl && e.ft > 1.2) { e.kl = 1; Snd.click(); setTimeout(() => Snd.click(), 260); } if (e.ft > 2.5) { e.f = 'prowadzi'; e.ft = 0; Glosy.mow(c, 'mamgo', { moc: 1 }); } return; }
    if (e.f === 'prowadzi') { p.g.updateMatrixWorld(true); const m = p.lezy ? null : Wsiad.miejsce(p.g, n.g, -1), q = m ? od(n, m.x, m.z) : 0; if (!m || q < 1.1 || e.ft > 45) { e.f = 'wklada'; e.ft = 0; n.g.position.set(n.x, Y(n.x, n.z), n.z); const ok = () => { n.wsi = null; n.g.parent && n.g.parent.remove(n.g); e.f = 'odjazd'; e.ft = 0; e.n = null; e.nn = n; }; n.wsi = m ? Wsiad.wsiada(p.g, n.g, { st: -1, gotowe: ok }) : null; if (!n.wsi) ok(); return; }
      idz(n, m.x, m.z, 1.75, dt, 'zlapany', .4); const k = n.h; c.x += (n.x - Math.sin(k) * .56 - Math.cos(k) * .3 - c.x) * Math.min(1, dt * 7); c.z += (n.z - Math.cos(k) * .56 + Math.sin(k) * .3 - c.z) * Math.min(1, dt * 7); c.h += angD(k, c.h) * Math.min(1, dt * 7); g.pose(c, 1.75, Y(c.x, c.z), dt, 'prowadzi'); return; }
    if (e.f === 'wklada') { c.h += angD(Math.atan2(p.x - c.x, p.z - c.z), c.h) * Math.min(1, dt * 6); g.pose(c, 0, Y(c.x, c.z), dt, 'use'); }
  }
  function odjazd(e, dt) {
    e.kuje = null; if (!e.brawo && e.ft > .4) { e.brawo = 1; const p = e.C.find(p => p.no && !p.no.wsi); if (p && (e.kto === 'gracz' || e.m > 1) && D(p.no.x, p.no.z) < 16) { p.no.h = Math.atan2(you.x - p.no.x, you.z - p.no.z); Glosy.mow(p.no, 'brawo', { moc: 1 }); } }
    if (e.C.every(p => !p.no) && e.ft > 1 || e.ft > 30) { for (const p of e.C) { if (p.no) Policja.zdejmij(p.no); p.no = null; p.stoi = 0; p.wraca = 0; } Policja.odjazd(e.C.splice(0)); zostaw(e); City.endE(); }
  }
  const puscil = e => { const n = e.n; if (n) { n.g.parent && n.g.parent.remove(n.g); e.n = null; } e.f = 'odjazd'; e.ft = 0; };
  function daleko(e) { if (!e.over) { e.over = .01; City.zlodziej(e, false); } sprzataj(e, 1); City.endE(); }
  function zostaw(e) { const a = e.a; if (!a || !a.g.parent) return; if (e.mine) { S.remove(a.g); if (a.b) g.bezsil(a); City.oddaj(e, a); } else { a.v = 0; a.t = g.T; a.g.userData.warn = 0; PORZ.push(a); } e.a = { x: a.x, z: a.z, h: a.h, g: a.g, kind: a.kind }; }

  // ---------- cała pogoń ----------
  function zacznij(e, L) {
    Object.assign(e, { L, f: 'auto', ft: 0, m: 0, u: 0, trasa: [], C: [e.b], x0: you.x, z0: you.z }); e.a.zl = 1; e.a.hp = e.mine ? e.mine.hp ?? 100 : 100; e.a.col = e.col; e.b.pol = 1; e.b.id = 'z1'; e.a.id = 'z0'; for (const p of [e.a, e.b]) { p.g.position.set(p.x, World.y(p.x, p.z), p.z); p.g.rotation.y = p.h; }
    dodaj(e); setTimeout(() => City.state.E === e && !e.over && Policja.radio('Skradziony samochód ucieka w stronę centrum!', 0), 2600);
  }
  function dodaj(e) { const b = e.b, s = Math.sin(b.h), c = Math.cos(b.h); for (const k of [12, 20, 30]) { const x = b.x - s * k, z = b.z - c * k; if (!g.kryte(x, z) || !g.free(x, z, 2)) continue; const p = { g: Auta.radiowoz(1, 'policjasuv'), x, z, h: b.h, v: 4, pol: 1, id: 'z' + (e.C.length + 1) }; p.g.position.set(x, World.y(x, z), z); p.g.rotation.y = p.h; S.add(p.g); e.C.push(p); return; } }
  function tick(e, dt) {
    e.ft += dt; if (e.over) e.over += dt; if (e.call && !e.dod) { e.dod = 1; if (e.C.length < 3) dodaj(e); }
    if (e.n && (e.n.trup || e.n.hp <= 0) && !/odjazd|wklada/.test(e.f)) { const n = e.n; e.n = null; if (!e.over) { e.over = .01; g.say('Złodziej nie żyje. Policja kończy akcję.', 4000); City.ui(); } e.f = 'odjazd'; e.ft = 0; e.nn = n; }
    if (e.f === 'auto') jazda(e, dt); else if (e.f === 'staje') { if (!luzem(e.a, dt, false)) Policja.stoj(e.a, dt, false); if (Math.abs(e.a.v) < .7 && e.ft > .5 && !wolne(e.a) || e.ft > 5) wyskakuje(e); } else if (e.f === 'bieg') bieg(e, dt); else if (/kleczy|kuje|prowadzi|wklada/.test(e.f)) aresztuje(e, dt); else if (e.f === 'odjazd') odjazd(e, dt);
    if (!e.C.length) return; e.C.forEach((p, i) => { if (e.f === 'odjazd' || /prowadzi|wklada/.test(e.f)) { Policja.stoj(p, dt, true); } else radiowoz(e, p, i, dt); gliniarz(e, p, dt); });
    // radio: policjanci mówią do siebie, co się dzieje
    if (!e.over && D(e.a.x, e.a.z) < 130) { const ra = re => { const t = Glosy.mow(RADIO, 'gonimy', { glos: pick([34, 37, 40, 46, 51, 58]), co: re, radio: 1, cicho: 1 }); return t; }; if (e.f === 'bieg' && !e.raB) { e.raB = 1; ra(/porzucił/) || setTimeout(() => City.state.E === e && ra(/porzucił/), 300); } else if (e.f === 'auto' && (e.ra = (e.ra ?? 7) - dt) < 0) { e.ra = rnd(8, 14); ra(Math.abs(e.a.st || 0) > .4 ? /skręca/ : /Widzę|Zajedź|skręca/); } }
    if ((e.lu = (e.lu ?? 3) - dt) < 0) { e.lu = rnd(4, 8); const c = e.n || e.a, L = g.npcs.filter(n => n.g.visible && !n.down && !n.wsi && !n.cop && od(n, c.x, c.z) < 24 && D(n.x, n.z) < 26); if (L.length && !e.over) { const n = pick(L); Reakcje.patrz(n, c.x, c.z, 4); Glosy.mow(n, 'poscig', { moc: 1 }); } }
  }
  function sprzataj(e, zost) { if (e.n) { if (e.n.wsi) Wsiad.przerwij(e.n.wsi); e.n.g.parent && e.n.g.parent.remove(e.n.g); e.n = null; } for (const p of e.C) { if (p.no) Policja.zdejmij(p.no); if (p.b) g.bezsil(p); S.remove(p.g); } e.C = []; if (e.a.b) g.bezsil(e.a); if (e.a.g.parent) { if (zost && !e.mine && !g.kryte(e.a.x, e.a.z)) PORZ.push(Object.assign(e.a, { v: 0, t: g.T })); else S.remove(e.a.g); } }
  // zostawione auta znikają dopiero, gdy nikt nie patrzy
  function porzucone(dt) { for (let i = PORZ.length - 1; i >= 0; i--) { const a = PORZ[i], q = D(a.x, a.z); if (wolne(a)) { Silnik.zniszczenia.taran(a, a.b, dt); moveCar(a.g.userData, dt, a.v, 0, 0, false, g.T); continue; } if (q > 60 && g.kryte(a.x, a.z) && (q > 130 || g.T - a.t > 40)) { if (a.b) g.bezsil(a); S.remove(a.g); PORZ.splice(i, 1); } } }
  function tekst(e) { const c = e.n || e.a; if (e.f === 'auto') return `Złodziej: ${nazwa(e)}${e.m > .3 ? ` · ${Math.min(99, Math.round(e.m / CEL * 100))}%` : ''}`; if (e.f === 'staje' || e.f === 'wysiada') return 'Złodziej wyskakuje z auta!'; return you.car ? 'Złodziej ucieka pieszo!' : 'Dogoń złodzieja!'; }
  let nazwa = () => 'auto';
  function nearby() { const e = City.state.E; if (!e || e.st || e.f !== 'bieg' || !e.n || you.car) return []; return D(e.n.x, e.n.z) < 3 ? [[-4, 'Łap!', () => { if (e.f === 'bieg' && D(e.n.x, e.n.z) < 3.2) { you.h = Math.atan2(e.n.x - you.x, e.n.z - you.z); zlap(e, 'gracz'); } }]] : []; }
  return { init(G, nz) { g = G; you = G.you; S = G.S; nazwa = nz; }, idz, zacznij, tick, sprzataj, porzucone, tekst, nearby, stop, CEL, get porzuconeAuta() { return PORZ; }, auta: e => e && !e.st && e.C ? [e.a, ...e.C] : [], ludzie: e => e && !e.st && e.C ? [e.n, ...e.C.map(p => p.no)].filter(n => n && n.g.parent) : [], clear() { for (const a of PORZ) { if (a.b) g.bezsil(a); S.remove(a.g); } PORZ.length = 0; } };
})();
