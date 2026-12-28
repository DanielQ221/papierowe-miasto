// Noszenie rzeczy: podnoszenie z ziemi, przenoszenie, odkładanie, rzucanie, wkładanie do bagażnika i podawanie ludziom.
// Rzeczy to zwykłe przedmioty z fizyką (silnik/rzeczy.js), więc odłożone zachowują się jak każde inne.
const Nies = (() => {
  const PI = Math.PI, TH = window.THREE, rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.random() * l.length | 0]; let g = null, you = null, K = null, N = null, akcja = 0, tik = 0; const lot = [], porozk = new Map(), bylo = new Set();
  const R = Silnik.rzeczy.RODZAJE, D = o => Math.hypot(o.x - you.x, o.z - you.z);
  Object.assign(R, {
    skrzynka: { r: .46, h: .62, masa: .02, odbicie: .2, tarcie: .7, pol: [.44, .31, .32], dzwiek: 'chop', kit: k => { for (const y of [-.24, 0, .24]) { for (const z of [-.3, .3]) k.box('#b98a55', .86, .16, .04, 0, y, z, { mt: 'drewno' }); for (const x of [-.42, .42]) k.box('#a97c4a', .04, .16, .6, x, y, 0, { mt: 'drewno' }); } k.box('#8f6a40', .84, .04, .6, 0, -.29, 0, { mt: 'drewno' }); for (let i = 0; i < 12; i++) k.ball(['#d8322a', '#e5583a', '#7fb74e'][i % 3], .1, -.3 + i % 4 * .2, .16 + (i % 2) * .05, -.18 + (i / 4 | 0) * .18, { n: 9, m: 7 }); } },
    worek: { r: .42, h: .62, masa: .015, odbicie: .05, tarcie: .9, pol: [.36, .31, .3], dzwiek: 'land', kit: k => { k.ball('#2c3038', [.4, .3, .36], 0, -.03, 0, { n: 14, m: 10 }); k.cyl('#2c3038', .1, .16, 0, .27, 0, { n: 10, t: 1.5 }); k.cyl('#e0b93a', .075, .04, 0, .22, 0, { n: 10 }); } },
    arbuz: { r: .3, h: .6, masa: .02, odbicie: .15, tarcie: .4, kula: 1, dzwiek: 'land', kit: k => { k.ball('#3f7d3a', .3, 0, 0, 0, { n: 18, m: 12 }); for (let i = 0; i < 6; i++) k.add(G3.ring(.07, 2 * PI, 22), '#23512a', 0, 0, 0, { r: [0, i * PI / 6, 0], s: [.296, .296, .3] }); k.cyl('#6b5344', .02, .08, 0, .31, 0, { n: 6 }); } },
    walizka: { r: .42, h: .6, masa: .02, odbicie: .15, tarcie: .6, pol: [.4, .3, .13], dzwiek: 'chop', kit: k => { k.rb('#7a4a2e', .8, .56, .25, .05, 0, 0, 0, { mt: 'skora' }); for (const x of [-.24, .24]) k.box('#54301c', .07, .57, .262, x, 0, 0); k.cap('#38241a', .02, .02, .2, 0, .33, 0, { r: [0, 0, PI / 2] }); for (const x of [-.24, .24]) k.box('#d9b24a', .06, .05, .02, x, .16, .135); } },
    krzeslo: { r: .42, h: .96, masa: .02, odbicie: .15, tarcie: .6, pol: [.27, .48, .27], dzwiek: 'chop', kit: k => { for (const x of [-.22, .22]) for (const z of [-.22, .22]) k.cyl('#e9ecef', .025, .46, x, -.25, z, { n: 8, mt: 'metal' }); k.rb('#1f8a8c', .54, .06, .52, .02, 0, .0, 0, { mt: 'plastik' }); k.rb('#1f8a8c', .54, .4, .05, .02, 0, .27, -.24, { mt: 'plastik' }); for (const x of [-.22, .22]) k.cyl('#e9ecef', .022, .3, x, .12, -.24, { n: 8, mt: 'metal' }); } },
    pizza: { r: .3, h: .09, masa: .006, odbicie: .1, tarcie: .8, pol: [.3, .045, .3], dzwiek: 'tap', kit: k => { k.rb('#f3e6cf', .6, .08, .6, .012, 0, 0, 0); k.cyl('#e5483a', .2, .004, 0, .043, 0, { n: 20, f: 1 }); k.box('#e5483a', .6, .02, .012, 0, 0, .3, { f: 1 }); } },
    portfel: { r: .12, h: .08, masa: .003, odbicie: .1, tarcie: .9, pol: [.12, .04, .09], dzwiek: 'tap', kit: k => { k.rb('#5a3420', .24, .055, .18, .02, 0, 0, 0, { mt: 'skora' }); k.box('#7fae6a', .2, .012, .15, .012, .034, .01); k.box('#3d2212', .244, .012, .184, 0, 0, 0, { mt: 'skora' }); } },
  });
  // nazwa, szerokość chwytu, czy ciężkie, gdzie leży względem dłoni
  const OPIS = { karton: ['Karton', .5, 1], pacholek: ['Pachołek', .3], beczka: ['Beczka', .46, 1], opona: ['Opona', .46], pilka: ['Piłka', .36], skrzynka: ['Skrzynka jabłek', .46], worek: ['Worek', .32], arbuz: ['Arbuz', .28], walizka: ['Walizka', .4], krzeslo: ['Krzesło', .28], pizza: ['Pizza', .3], portfel: ['Portfel', .12] };
  // model do ręki; g ma środek w środku rzeczy
  const rzecz = n => { const m = still(memo('nies_' + n, () => { const k = new Kit(); R[n].kit(k); return k; }), Mat.inkFine); const q = new TH.Group(); q.add(m); return q; };
  const wolne = () => !N && !akcja && !you.car && !Life.inside && !Prace.nosi && !Prace.robi && !Lopata.on && !you.down && !you.tum && g.hero.u.kind === 'human' && !(window.Akcja && Akcja.bron && Akcja.bron !== 'piesc');
  const kier = d => [you.x + Math.sin(you.h) * d, you.z + Math.cos(you.h) * d], ziemia = () => World.y(you.x, you.z);

  // ---------- podnieś, odłóż, rzuć ----------
  function podnies(o) {
    if (!wolne() || !OPIS[o.n]) return; akcja = 1; const [, sz] = OPIS[o.n], wys = o.p.y - o.t.h / 2 - ziemia(); you.h = Math.atan2(o.p.x - you.x, o.p.z - you.z); let ma = 0; Snd.tap(); const how = wys > .45 ? 'u_bierze' : 'u_zbiera', len = wys > .45 ? .8 : 1.15;
    Warsztat.zrob({ t: 0, len, how: Ruchy.jest ? how : 'use', x: you.x, z: you.z, f(q) { if (q > .52 && !ma) { ma = 1; Silnik.rzeczy.usun(o); chwyc(o.n, sz); Snd.pop(); } }, stop() { akcja = 0; }, end() { akcja = 0; you.howT = 0; } });
  }
  function chwyc(n, sz = OPIS[n][1]) { const m = rzecz(n); Prace.wez(m, sz, 'rzecz'); N = { n, m, t: 0 }; }
  function pusc() { if (!N) return; const n = N.n; N = null; if (Prace.nosi) Prace.odloz(); return n; }
  function odloz() {
    if (!N || akcja) return; const [x0, z0] = kier(.85), wolno = g.free(x0, z0, .3), [x, z] = wolno ? [x0, z0] : [you.x, you.z]; if (!wolno) return g.say('Tu nie ma miejsca. Odsuń się od ściany.', 2200); akcja = 1; let ma = 0; const h = you.h;
    Warsztat.zrob({ t: 0, len: 1.05, how: Ruchy.jest ? 'u_zbiera' : 'use', x: you.x, z: you.z, f(q) { if (q > .5 && !ma) { ma = 1; const n = pusc(); if (n) { const o = Silnik.rzeczy.dodaj(n, x, z, h); porozk.set(o, 1); o.moje = 1; Snd[R[n].dzwiek] && Snd[R[n].dzwiek](); } } }, stop() { akcja = 0; }, end() { akcja = 0; you.howT = 0; } });
  }
  function rzuc() {
    if (!N || akcja) return; akcja = 1; let ma = 0; const ciez = OPIS[N.n][2];
    Warsztat.zrob({ t: 0, len: .95, how: Ruchy.jest ? 'u_rzuca' : 'use', x: you.x, z: you.z, f(q) { if (q > .46 && !ma) { ma = 1; const n = pusc(); if (!n) return; const s = ciez ? 5.2 : n === 'pilka' ? 12 : 8.6, [x, z] = kier(.7), o = Silnik.rzeczy.dodaj(n, x, z, you.h); o.p.set(x, ziemia() + 1.7, z); o.budz(); const cel = n === 'pilka' && lapacz(); let dx = Math.sin(you.h), dz = Math.cos(you.h), v = s, vy = ciez ? 3 : 4.4; if (cel) { const d = D(cel); dx = (cel.x - you.x) / d; dz = (cel.z - you.z) / d; v = Math.max(5, d * 1.35); vy = 5.4; } o.v.set(dx * v, vy, dz * v); o.w.set(rnd(-4, 4), rnd(-3, 3), rnd(-4, 4)); o.moje = 1; porozk.set(o, 1); lot.push({ o, t: 0, tr: 0, cel }); Snd.swish ? Snd.swish() : Snd.jump && Snd.jump(); } }, stop() { akcja = 0; }, end() { akcja = 0; you.howT = 0; } });
  }
  // kto złapie piłkę: człowiek w pobliżu, na którego patrzy gracz
  const ludzie = () => g.npcs.filter(n => n.g.visible && n.u.kind === 'human' && !n.down && !n.tum && !n.wsi && !n.jedzie && !(n.hp <= 0)), lapacz = () => ludzie().filter(n => { const d = D(n); return d > 2 && d < 13 && !n.cop && !n.siedzi && Math.abs(Math.atan2(Math.sin(Math.atan2(n.x - you.x, n.z - you.z) - you.h), Math.cos(Math.atan2(n.x - you.x, n.z - you.z) - you.h))) < .5; }).sort((a, b) => D(a) - D(b))[0];
  function lataja(dt) {
    for (const q of [...lot]) {
      const { o } = q; q.t += dt; if (!Silnik.rzeczy.wszystkie.includes(o) || q.t > 5 || o.spi) { lot.splice(lot.indexOf(q), 1); continue; } if (q.oddaje) { if (q.t > .25 && !N && !akcja && !you.car && Math.hypot(o.p.x - you.x, o.p.z - you.z) < 1.3 && o.p.y - ziemia() < 2.4) { lot.splice(lot.indexOf(q), 1); Silnik.rzeczy.usun(o); chwyc(o.n); Snd.pop(); K.gain({ z: 3 }); } continue; } if (q.t < .12 || q.tr) continue;
      const v = o.v.length(), y = o.p.y; for (const n of ludzie()) { if (Math.hypot(n.x - o.p.x, n.z - o.p.z) > .62 + o.t.r * .5 || y - World.y(n.x, n.z) > 2.2 || v < 2) continue; q.tr = 1; if (o.n === 'pilka') { zlap(n, o, q); break; } o.v.multiplyScalar(-.25); o.v.y = 1.5; Snd.land(); n.h = Math.atan2(you.x - n.x, you.z - n.z); Zycie.dymek(n, pick(KW.ulica.rzut), 2.6); City.resp(-1); n.steruj ||= trafiony(); if (TRYB18 && window.Akcja && Akcja.uderzony) Akcja.uderzony(n, v * 1.6); break; }
    }
  }
  const trafiony = () => { let t = 0; return (n, dt) => { t += dt; g.pose(n, 0, World.y(n.x, n.z), dt, Ruchy.jest && t < .7 ? 'u_trafiony' : 'grozi'); return t > 2.2; }; };
  // człowiek łapie piłkę i odrzuca ją z powrotem
  function zlap(n, o, q) {
    Silnik.rzeczy.usun(o); lot.splice(lot.indexOf(q), 1); Snd.pop(); const m = rzecz('pilka'); let t = 0; Narz.wez(n.g, m, .34); K.gain({ z: 4, p: 4 }); if (Math.random() < .6) Zycie.dymek(n, pick([...KW.mecz.podaj, ...KW.ulica.brawo]), 2); if (n.zaj) Zycie.koniec(n);
    n.steruj = (n, dt) => { t += dt; n.h = Math.atan2(you.x - n.x, you.z - n.z); const y = World.y(n.x, n.z); if (t < 1) { g.pose(n, 0, y, dt); Narz.nies(n.u, dt, 0); return false; } if (n.u.rzecz && t > 1.42) { Narz.wez(n.g, null); const x = n.x + Math.sin(n.h) * .7, z = n.z + Math.cos(n.h) * .7, p = Silnik.rzeczy.dodaj('pilka', x, z), d = Math.max(1, D(n)); p.p.set(x, y + 1.7, z); p.budz(); const v = Math.max(5, d * 1.25); p.v.set((you.x - x) / d * v, 5.2, (you.z - z) / d * v); p.moje = 1; porozk.set(p, 1); lot.push({ o: p, t: 0, tr: 0, oddaje: 1 }); } g.pose(n, 0, y, dt, Ruchy.jest ? 'u_rzuca' : 'use'); return t > 2.1; };
  }

  // ---------- bagażnik ----------
  const tyl = r => [r.x - Math.sin(r.h) * (r.g.userData.len + .7), r.z - Math.cos(r.h) * (r.g.userData.len + .7)], MA = r => r.g.userData.bones && !r.g.userData.two && !/rower|heli|traktor|koparka/.test(r.kind), bag = r => r.bag ||= (r.own && (City.card.cars.find(q => q.id === r.own) || {}).bag || []).slice();
  const zapB = r => { const q = r.own && City.card.cars.find(q => q.id === r.own); if (q) { q.bag = r.bag; K.save(); } };
  function doBagaznika(r) { if (!N || akcja) return; const B = bag(r); if (B.length >= 4) return g.say('Bagażnik jest pełny.', 2200); you.h = Math.atan2(r.x - you.x, r.z - you.z); akcja = 1; let ma = 0; Warsztat.zrob({ t: 0, len: .9, how: Ruchy.jest ? 'u_bierze' : 'use', x: you.x, z: you.z, f(q) { if (q > .5 && !ma) { ma = 1; const n = pusc(); if (n) { B.push(n); zapB(r); Snd.door(); K.toast(`W bagażniku: ${OPIS[n][0].toLowerCase()}`); } } }, stop() { akcja = 0; }, end() { akcja = 0; you.howT = 0; } }); }
  function zBagaznika(r) { const B = bag(r); if (!B.length || !wolne()) return; you.h = Math.atan2(r.x - you.x, r.z - you.z); akcja = 1; let ma = 0; Warsztat.zrob({ t: 0, len: .9, how: Ruchy.jest ? 'u_bierze' : 'use', x: you.x, z: you.z, f(q) { if (q > .5 && !ma) { ma = 1; const n = B.pop(); zapB(r); chwyc(n); Snd.door(); } }, stop() { akcja = 0; }, end() { akcja = 0; you.howT = 0; } }); }
  // podanie rzeczy komuś obok
  function podaj(n) { if (!N || akcja) return; akcja = 1; you.h = Math.atan2(n.x - you.x, n.z - you.z); n.h = you.h + PI; let ma = 0; Warsztat.zrob({ t: 0, len: .9, how: Ruchy.jest ? 'u_bierze' : 'use', x: you.x, z: you.z, f(q) { if (q > .5 && !ma) { ma = 1; const k = pusc(); if (!k) return; const m = rzecz(k); Narz.wez(n.g, m, OPIS[k][1]); if (n.zaj) Zycie.koniec(n); K.friend(n, 5); City.resp(1); K.gain({ p: 6 }); Zycie.dymek(n, k === 'portfel' && Rozum.oddany(n) || 'Dla mnie? Dziękuję!', 2.8); let t = 0; const a = rnd(0, 6.28); n.steruj = (n, dt) => { t += dt; if (t < 1.6) g.pose(n, 0, World.y(n.x, n.z), dt); else Street.idz(n, n.x + Math.sin(a) * 4, n.z + Math.cos(a) * 4, 1.6, dt); Narz.nies(n.u, dt, t < 1.6 ? 0 : 1.6); if (t < 9) return false; Narz.wez(n.g, null); const [x, z] = [n.x + Math.sin(n.h) * .8, n.z + Math.cos(n.h) * .8]; if (g.free(x, z, .3)) porozk.set(Silnik.rzeczy.dodaj(k, x, z, n.h), 1); return true; }; } }, stop() { akcja = 0; }, end() { akcja = 0; you.howT = 0; } }); }

  // ---------- rzeczy na ulicach: przed sklepami stoją skrzynki i kartony, przed domami worki, na plaży piłki ----------
  const PRZED = { SKLEP: ['skrzynka', 'karton', 'arbuz'], PIEKARNIA: ['karton', 'worek'], cukiernia: ['krzeslo', 'karton'], POCZTA: ['karton', 'karton'], LAKIERNIA: ['opona', 'opona', 'beczka'], dom: ['worek'], 'ODZIEŻ': ['karton', 'walizka'], BIBLIOTEKA: ['karton'], 'SZKOŁA': ['pilka'], 'SALON AUT': ['opona'] }, los = (x, z, i) => { const s = Math.sin(x * 12.9898 + z * 78.233 + i * 37.7) * 43758.5453; return s - Math.floor(s); };
  function rozstaw() {
    for (const [o, w] of porozk) { const d = Math.hypot(o.p.x - you.x, o.p.z - you.z); if (!Silnik.rzeczy.wszystkie.includes(o)) porozk.delete(o); else if (d > (o.moje ? 170 : 105)) { Silnik.rzeczy.usun(o); porozk.delete(o); if (w !== 1) bylo.delete(w); } } if (Life.inside || porozk.size > 34) return; const t = World.tile(you.x, you.z); if (!t) return;
    for (const o of t.doors || []) { const L = PRZED[o.kind], id = `${o.x | 0},${o.z | 0}`; if (!L || bylo.has(id) || Math.hypot(o.x - you.x, o.z - you.z) > 85 || g.widac && g.widac(o.x, o.z) && D(o) < 26) continue; bylo.add(id); if (los(o.x, o.z, 1) > (o.kind === 'dom' ? .3 : .75)) continue; const s = Math.sin(o.h), c = Math.cos(o.h), ile = 1 + (los(o.x, o.z, 2) * 2 | 0); for (let i = 0; i < ile; i++) { const k = L[los(o.x, o.z, 3 + i) * L.length | 0], b = (los(o.x, o.z, 5) < .5 ? -1 : 1) * (1.9 + i * 1.05), f = .1 + los(o.x, o.z, 6 + i) * .5, x = o.x + s * f + c * b, z = o.z + c * f - s * b; if (g.free(x, z, R[k].r * .8) && Road.at(x, z).d > 5.2) porozk.set(Silnik.rzeczy.dodaj(k, x, z, o.h + rnd(-.3, .3)), id); } }
  }

  function nearby() {
    const L = []; if (you.car || Life.inside) return L;
    if (N) { if (akcja) return L; const r = g.rides.find(r => MA(r) && (r.own || Klucze.wolno(r)) && Math.hypot(tyl(r)[0] - you.x, tyl(r)[1] - you.z) < 1.7), n = ludzie().filter(n => D(n) < 1.9 && !n.cop && !n.siedzi).sort((a, b) => D(a) - D(b))[0]; if (r) L.push([-5.2, 'Do bagażnika', () => doBagaznika(r)]); if (N.n === 'portfel') { const w = Rozum.wl && Rozum.wl.n; if (w && D(w) < 2.6) L.push([-5.6, 'Oddaj portfel', () => podaj(w)]); L.push([-4.7, 'Zatrzymaj', () => Rozum.zatrzymaj(), 1]); } L.push([-5, 'Odłóż', odloz], [-4.9, 'Rzuć', rzuc, 1]); if (n && !r) L.push([-4.8, 'Podaj', () => podaj(n), 1]); return L; }
    if (!wolne()) return L; let b = null, bd = 1.5; for (const o of Silnik.rzeczy.wszystkie) { if (!OPIS[o.n] || !o.spi && o.v.lengthSq() > 2 || o.p.y - ziemia() > 1.6 || o.p.y - ziemia() < -.6) continue; const d = Math.hypot(o.p.x - you.x, o.p.z - you.z) - o.t.r * .5; if (d < bd) { bd = d; b = o; } } if (b) L.push([1.1 + bd * .2, 'Podnieś', () => podnies(b)]);
    const r = g.rides.find(r => MA(r) && (r.own || r.bag) && bag(r).length && Math.hypot(tyl(r)[0] - you.x, tyl(r)[1] - you.z) < 1.7); if (r) L.push([1.3, 'Bagażnik', () => zBagaznika(r)]); return L;
  }
  function tick(dt) {
    if (lot.length) lataja(dt); if (N) { N.t += dt; if (!Prace.nosi) N = null; else if (you.down || you.tum || you.wet && !you.car || Life.inside || you.sky) { const n = pusc(), [x, z] = kier(.6); if (n && !Life.inside) porozk.set(Silnik.rzeczy.dodaj(n, x, z, you.h), 1); } else if (you.car) { const n = pusc(), r = you.car; if (MA(r) && bag(r).length < 4) { bag(r).push(n); zapB(r); } else porozk.set(Silnik.rzeczy.dodaj(n, you.car.x + 2.4, you.car.z), 1); } } if (akcja && !Warsztat.praca) akcja = 0;
    if ((tik -= dt) < 0) { tik = 1.1; rozstaw(); }
  }
  return { OPIS, init(G) { g = G; you = G.you; K = Life.kit; }, tick, nearby, rzecz, podnies, odloz, rzuc, chwyc, pusc, podaj, lapacz, get N() { return N; }, get lot() { return lot; }, porozk };
})();
