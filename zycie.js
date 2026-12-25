// Życie miasta: naturalne gesty, zajęcia mieszkańców, pogawędki z dymkami, parasole i reakcje na gracza.
// Gest to krótka funkcja, która ustawia tułów, głowę i ręce. Nogi dalej liczy zwykły chód.
const Gest = {
  // set(kość, x, y, z), s: stan postaci (s.t to czas), sn: faza kroku, A: jak szybko idzie
  mowi(set, s) { const t = s.t, f = Math.sin(t * .37) > 0; set(1, .03, Math.sin(t * .9) * .1); set(2, Math.sin(t * 4.2) * .07, Math.sin(t * 1.1) * .2, Math.sin(t * .8) * .06); set(3, -.55 + Math.sin(t * 2.3) * .3, 0, f ? .3 : .08); set(4, -1.05 + Math.sin(t * 3.1) * .3); set(5, f ? -.15 : -.6 + Math.sin(t * 1.9 + 1) * .35, 0, f ? -.08 : -.3); set(6, f ? -.2 : -1 + Math.sin(t * 2.7) * .35); },
  kiwa(set, s) { const t = s.t; set(1, .04); set(2, .1 + Math.max(0, Math.sin(t * 6)) * .24, 0, .04); set(3, -.45, 0, -.3); set(4, -1.5); set(5, -.45, 0, .3); set(6, -1.55); },
  nie(set, s) { set(1, 0); set(2, .05, Math.sin(s.t * 7) * .35); set(3, 0, 0, .1); set(4, -.2); set(5, -.9, 0, -.15); set(6, -1.4 + Math.sin(s.t * 7) * .1, 0, Math.sin(s.t * 7) * .3); },
  wzrusz(set, s) { const w = Math.max(0, Math.sin(s.t * 2.4)); set(1, -.03); set(2, -.05, 0, .16); set(3, -.45, 0, .35 + w * .25); set(5, -.45, 0, -.35 - w * .25); set(4, -1.25, 0, .5); set(6, -1.25, 0, -.5); },
  mysli(set, s) { set(1, .04, .06); set(2, .1, Math.sin(s.t * .5) * .3, -.1); set(3, -.6, 0, -.4); set(4, -1.6); set(5, -1.05, 0, .22); set(6, -2.15 + Math.sin(s.t * 3) * .05); },
  smiech(set, s) { const w = Math.sin(s.t * 13) * .06; set(1, .12 + Math.sin(s.t * 1.7) * .16 + w); set(2, -.14 + w * 2, 0, .05); set(3, -.5, 0, -.28); set(4, -1.5 + w); set(5, -.5, 0, .28); set(6, -1.5 - w); },
  wskaz(set, s) { set(1, 0, .15); set(2, 0, .1); set(5, -1.52 + Math.sin(s.t * 3) * .04, 0, .02); set(6, -.04); set(3, .15, 0, .55); set(4, -1.35); },
  telefon(set, s, sn, A) { set(1, .05 + A * .05); set(2, .38, .08 + Math.sin(s.t * .7) * .06); set(5, -.72, 0, .12); set(6, -1.5 + Math.sin(s.t * 9) * .03); set(3, A > .1 ? sn * A * .8 : -.7, 0, A > .1 ? .06 : -.2); set(4, A > .1 ? -.5 : -1.35); },
  dzwoni(set, s, sn, A) { set(1, .02, Math.sin(s.t * .8) * .1); set(2, .04 + Math.sin(s.t * 3.4) * .05, Math.sin(s.t * .9) * .2, -.14); set(5, -.75, 0, -.35); set(6, -2.45); set(3, A > .1 ? sn * A * .8 : -.35 + Math.sin(s.t * 2) * .25, 0, .15); set(4, -.7); },
  zegarek(set, s) { set(1, .05); set(2, .4, .22); set(3, -.85, 0, -.45); set(4, -1.5); set(5, s.t % 3 < 1 ? -.7 : -.1, 0, s.t % 3 < 1 ? .3 : -.06); set(6, s.t % 3 < 1 ? -1.4 : -.2); },
  rozciaga(set, s) { const w = Math.sin(s.t * 1.6); set(1, -.14, 0, w * .22); set(2, -.2, 0, w * .1); set(3, -2.85, 0, .25); set(5, -2.85, 0, -.25); set(4, -.25 + w * .1); set(6, -.25 - w * .1); },
  rozglad(set, s) { const w = Math.sin(s.t * .9); set(1, 0, w * .3); set(2, Math.sin(s.t * .5) * .1, w * .75); set(3, .05, 0, .07); set(4, -.15); if (Math.sin(s.t * .33) > .4) { set(5, -1.7, 0, .5); set(6, -1.75); } else { set(5, .05, 0, -.07); set(6, -.15); } },
  klaszcz(set, s) { const w = Math.abs(Math.sin(s.t * 8)) * .32; set(1, .03, 0, Math.sin(s.t * 4) * .04); set(2, -.06); set(3, -1.05, 0, -.42 + w); set(5, -1.05, 0, .42 - w); set(4, -.85); set(6, -.85); },
  parasol(set, s, sn, A) { set(1, A * .08, sn * A * .06); set(2, -.02, Math.sin(s.t * .5) * .3 * (1 - A)); set(5, -.5, 0, -.05); set(6, -1.75); set(3, sn * A * .8, 0, .07); set(4, -.2 - A * .6); },
  zimno(set, s, sn, A) { const w = Math.sin(s.t * 30) * .02; set(1, .12 + w); set(2, .16, Math.sin(s.t * .6) * .25 * (1 - A)); set(3, -.62 + w, 0, -.48); set(5, -.62 - w, 0, .48); set(4, -1.65); set(6, -1.65); },
  biodra(set, s) { set(1, -.04, Math.sin(s.t * .7) * .1); set(2, 0, Math.sin(s.t * .6) * .3); set(3, .35, 0, .8); set(5, .35, 0, -.8); set(4, -1.3, 0, -1.1); set(6, -1.3, 0, 1.1); },
  zdziwiony(set, s) { set(1, -.1); set(2, -.1, 0, .05); set(3, -1.2, 0, -.1); set(4, -2, 0, .2); set(5, -1.2, 0, .1); set(6, -2, 0, -.2); }
};
const Zycie = (() => {
  const TH = window.THREE, PI = Math.PI, pick = l => l[Math.random() * l.length | 0], rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let g = null, you = null, T = 0, dl = [], pog = null, chat = 0, zal = 0; const godz = () => Life.d ? Life.d.t / 60 % 24 : 12, Y = (x, z) => World.y(x, z), noc = () => { const h = godz(); return h >= 22 || h < 5.5; };
  const DZIECI = /Hania|Kuba|Zosia|Olek|Lena|Ala|Bartek|Staś|Nela|Iga|Tosia|Ignacy|Ania|Franek|Maciek|Julka|Kacper/, dziecko = n => DZIECI.test(n.name || ''), ona = n => /a$/.test((n.name || '').split(' ')[0]) && !/^Kuba/.test(n.name || '') || /^Pani|^Królowa|^Babcia/.test(n.name || '');
  // „Zrobił{|a}” zmienia się zależnie od tego, kto mówi
  const plec = (s, n) => s.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, a, b) => ona(n) ? b : a);

  // ---------- dymki z tekstem ----------
  function dymek(o, text, sek = 2.6) {
    if (!text || dl.length > 7) return; for (const q of [...dl]) if (q.o === o) zdejmij(q); const c = document.createElement('canvas'), x = c.getContext('2d'), F = '700 30px Grandstander,"Comic Sans MS",sans-serif'; x.font = F; const S = []; let l = ''; for (const w of text.split(' ')) { if (l && x.measureText(l + ' ' + w).width > 330) { S.push(l); l = w; } else l = l ? l + ' ' + w : w; } S.push(l); const W = Math.max(...S.map(q => x.measureText(q).width)) + 44, H = S.length * 36 + 26; c.width = Math.ceil(W) + 8; c.height = H + 30; x.font = F; x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = '#38333a'; x.fillStyle = '#fffaf0'; const m = c.width / 2; x.beginPath(); const r = 20, a = 4, b = c.width - 4; x.moveTo(a + r, 4); x.arcTo(b, 4, b, H, r); x.arcTo(b, H, m, H, r); x.lineTo(m + 14, H); x.lineTo(m, H + 22); x.lineTo(m - 14, H); x.arcTo(a, H, a, 4, r); x.arcTo(a, 4, b, 4, r); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#38333a'; x.textAlign = 'center'; S.forEach((q, i) => x.fillText(q, m, 42 + i * 36));
    const t = new TH.CanvasTexture(c), s = new TH.Sprite(new TH.SpriteMaterial({ map: t, transparent: true, depthTest: false, fog: false })); s.renderOrder = 9; s.center.set(.5, 0); g.S.add(s); dl.push({ o, s, t: 0, sek, w: c.width / 105, h: c.height / 105 });
  }
  const zdejmij = q => { q.s.parent && q.s.parent.remove(q.s); q.s.material.map.dispose(); q.s.material.dispose(); dl.splice(dl.indexOf(q), 1); };
  function dymki(dt) { for (const q of [...dl]) { q.t += dt; if (q.t > q.sek || !q.o.g.visible) { zdejmij(q); continue; } const k = Math.min(1, q.t * 7, (q.sek - q.t) * 7) + .001, d = Math.hypot(q.o.x - g.cam.position.x, q.o.z - g.cam.position.z), e = clamp(d / 10, .8, 2.2); q.s.position.set(q.o.x, q.o.g.position.y + (q.o.siedzi ? 1.75 : 2.3), q.o.z); q.s.scale.set(q.w * k * e, q.h * k * e, 1); } }

  // ---------- rzeczy w ręku ----------
  const RZ = { telefon: k => { k.rb('#22252b', .13, .24, .03, .02, 0, 0, 0); k.box('#a9dbe8', .1, .19, .01, 0, .005, .018, { f: 1 }); }, parasol: k => { const c = k.kolor || '#e5483a', n = 8; k.cyl('#6b5344', .03, 2, 0, .9, 0, { n: 6 }); k.add(G3.cyl(.06, n), c, 0, 1.86, 0, { s: [1.2, .5, 1.2] }); k.cyl('#fffaf0', .035, .16, 0, 2.16, 0, { n: 6 }); }, pilka: k => { k.ball('#fffaf0', .2, 0, 0, 0, { n: 12 }); for (const [x, y, z] of [[.16, .06, .08], [-.12, .1, .12], [0, -.14, .13], [.05, .18, -.05], [-.1, -.05, -.16]]) k.ball('#38333a', .07, x, y, z, { n: 6, f: 1 }); } };
  const rzecz = (n, kol) => still(memo('zyc' + n + (kol || ''), () => { const k = new Kit(); k.kolor = kol; RZ[n](k); return k; }), Mat.inkFine);
  function telefon(n, on) { if (on === !!n.tel) return; if (on) { n.tel = rzecz('telefon'); n.tel.position.set(0, -.47, .1); n.tel.rotation.x = -.5; n.u.bones[6].add(n.tel); } else { n.tel.parent && n.tel.parent.remove(n.tel); n.tel = null; } }
  function parasol(n, on) { if (on === !!n.par) return; if (on) { n.par = rzecz('parasol', ['#e5483a', '#3f8fd2', '#ffc93c', '#7fb74e', '#8e5aa8', '#ff8fb8'][(n.name || 'a').length % 6]); n.par.position.set(-.3, 1.42, .42); n.par.rotation.x = -.08; n.g.add(n.par); } else { n.par.parent && n.par.parent.remove(n.par); n.par = null; } }
  // co robią ręce, gdy nikt nie wybrał gestu: deszcz, mróz, telefon w marszu
  function domyslna(n, v, how) { if (!n.u || n.u.kind !== 'human' || !g || n === g.hero || Life.inside || !n.name) return how; if (n.dsz === undefined) { let h = 0; for (const c of n.name) h = (h * 31 + c.charCodeAt(0)) % 97; n.dsz = h % 10; } const pada = g.pogoda() === 'rain'; parasol(n, pada && n.dsz < 8 && !n.siedzi && !n.jedzie); if (n.par && (!how || Gest[how] || how === 'wave')) return 'parasol'; if (!how && Pory.zima && v < .3 && n.dsz > 6) return 'zimno'; return how; }

  // ---------- pogawędki: [kto (0 albo 1), tekst, gest] ----------
  const ROZM = [
    [[0, 'Są już nowe pasy przy szkole!', 'mowi'], [1, 'Tak! Wreszcie bezpiecznie.', 'kiwa'], [0, 'Auta naprawdę się zatrzymują.', 'mowi']], [[0, 'Co dziś na obiad?', 'mowi'], [1, 'Naleśniki z serem!', 'mowi'], [0, 'Mniam, już lecę do domu!', 'smiech']], [[0, 'Szukam kluczy od wczoraj.', 'mysli'], [1, 'A w kieszeni sprawdzone?', 'mowi'], [0, 'O, są! Dzięki!', 'smiech']],
    [[0, 'Słyszysz te ptaki?', 'rozglad'], [1, 'To szpaki. Mieszkają w parku.', 'mowi'], [0, 'Pięknie śpiewają.', 'kiwa']], [[0, 'Ktoś buduje dom z pustaków!', 'wskaz'], [1, 'Naprawdę? Muszę to zobaczyć.', 'zdziwiony'], [0, 'Murarka to ciężka praca.', 'mowi']], [[0, 'Autobus znów się spóźnia.', 'zegarek'], [1, 'Pewnie stoi na światłach.', 'wzrusz'], [0, 'To pójdę pieszo. Zdrowiej!', 'mowi']],
    [[0, 'Zgadnij, co mam w kieszeni.', 'mowi'], [1, 'Kamyk?', 'mysli'], [0, 'Skąd wiesz?!', 'zdziwiony'], [1, 'Zawsze masz tam kamyk.', 'smiech']], [[0, 'Widać dziś tęczę?', 'rozglad'], [1, 'Jeszcze nie, ale czekam.', 'wzrusz']], [[0, 'Mój kot otwiera już lodówkę.', 'mowi'], [1, 'Niemożliwe!', 'zdziwiony'], [0, 'Wczoraj zniknęła szynka.', 'wzrusz'], [1, 'Sprytny kot!', 'smiech']],
    [[0, 'Uczę się jeździć na rowerze.', 'mowi'], [1, 'Pamiętaj o kasku!', 'mowi'], [0, 'Mam czerwony w gwiazdki.', 'kiwa']]
  ], PORA = { zima: [[0, 'Ale mróz!', 'zimno'], [1, 'Czas na gorącą herbatę.', 'mowi'], [0, 'Z malinami!', 'kiwa']], wiosna: [[0, 'Czujesz, jak pachną drzewa?', 'mowi'], [1, 'Wiśnie już kwitną.', 'wskaz']], lato: [[0, 'Gorąco dzisiaj.', 'mowi'], [1, 'Idziemy na lody?', 'mowi'], [0, 'Biegnę!', 'smiech']], jesien: [[0, 'Zbieram kasztany.', 'mowi'], [1, 'Zrobimy z nich ludziki!', 'smiech']] };
  const wolny = n => !n.cop && !n.zb && !n.buddy && !n.down && !n.trip && !n.zaj && !n.zl && n.u && n.u.kind === 'human' && n.g.visible && !(n.talk > T);
  function idz(n, x, z, v, dt) { const dx = x - n.x, dz = z - n.z, q = Math.hypot(dx, dz); if (q < .12) return 0; const s = Math.min(q, v * dt), X = n.x + dx / q * s, Z = n.z + dz / q * s, p = g.push(X, Z, .5); n.h = Math.atan2(dx, dz); n.stoi = Math.hypot(p[0] - n.x, p[1] - n.z) < s * .4 ? (n.stoi || 0) + dt : 0; n.x = p[0]; n.z = p[1]; return q; }
  function lawka(n) { const t = g.lists(n.x, n.z); let b = null, bd = 17; for (const o of t.kr || []) { if (o.n !== 'lawka' || o.off || o.zajete && o.zajete !== n && o.zajete.zaj) continue; const q = Math.hypot(o.x - n.x, o.z - n.z); if (q < bd) { bd = q; b = o; } } return b; }
  const PRACE = { 'Pani Basia': ['podlej', 'Rosną jak na drożdżach!'], 'Majster Zbyszek': ['zamiataj', 'Porządek na budowie musi być.'], 'Pan Tadek': ['zamiataj', 'Zamiatam przed pocztą.'], 'Strażak Marek': ['rozciaga', 'Strażak musi być w formie.'], 'Pani doktor Ewa': ['dzwoni', 'Halo, przychodnia? Już idę!'] };
  function wybierz(n) {
    const r = Math.random(), dy = Math.hypot(n.x - you.x, n.z - you.z); if (dy > 60) return;
    if (r < .3) { const m = g.npcs.find(o => o !== n && wolny(o) && Math.hypot(o.x - n.x, o.z - n.z) < 17); if (m) { const a = Math.atan2(m.x - n.x, m.z - n.z), R = Math.random() < .3 && PORA[Pory.p] || pick(ROZM); n.zaj = { k: 'gada', m, R, i: -1, t: 0, x: n.x, z: n.z }; m.zaj = { k: 'sluch', m: n, x: n.x + Math.sin(a) * 1.35, z: n.z + Math.cos(a) * 1.35, t: 0 }; return; } }
    if (r < .5) { const l = lawka(n); if (l) { l.zajete = n; const s = Math.random() < .5 ? .5 : -.5; n.zaj = { k: 'lawka', l, t: rnd(12, 26), s, tel: Math.random() < .5 }; return; } }
    if (r < .62 && dziecko(n) && !noc()) { const m = g.npcs.find(o => o !== n && wolny(o) && dziecko(o) && Math.hypot(o.x - n.x, o.z - n.z) < 24); if (m) { n.zaj = { k: 'berek', m, t: 16, on: 1 }; m.zaj = { k: 'berek', m: n, t: 16 }; dymek(n, 'Berek! Gonisz!', 1.8); return; } }
    if (r < .78 && PRACE[n.name] && g.pogoda() !== 'rain') { const [k, s] = PRACE[n.name]; n.zaj = { k: Gest[k] ? 'gest' : 'narz', g: k, t: rnd(7, 13), s }; if (dy < 16 && Math.random() < .5) dymek(n, s, 2.8); return; }
    const L = ['rozglad', 'telefon', 'dzwoni', 'mysli', 'zegarek', 'rozciaga', 'biodra']; n.zaj = { k: 'gest', g: dziecko(n) ? pick(['rozglad', 'rozciaga', 'biodra', 'smiech']) : pick(L), t: rnd(3.5, 8) };
  }
  function koniec(n) { const z = n.zaj; if (!z) return; n.zaj = null; telefon(n, false); n.siedzi = 0; if (n.u) n.u.sat = 0; if (z.k === 'narz') Narz.pusc(n.g); if (z.l) z.l.zajete = null; if (z.m && z.m.zaj && z.m.zaj.m === n) koniec(z.m); n.wait = rnd(.5, 3); n.tx = n.x; n.tz = n.z; n.stoi = 0; }
  // zwraca prawdę, gdy zajęcie samo ustawiło postać
  function npc(n, dt, dy) {
    if (n.u.kind !== 'human' || n.cop) return false; if (n.zl) return Zlecenia.npc(n, dt, dy);
    // wieczorem mieszkańcy wracają do domów
    if (noc() && !n.zaj && dy > 24 && (n.dsz ?? 5) > 2) { n.g.visible = false; n.spi = 1; return true; } if (n.spi) { if (noc()) { n.g.visible = false; return true; } n.spi = 0; n.g.visible = true; }
    if (n.talk > T) { if (n.zaj) koniec(n); return false; }
    if (dy < 5.5) powitaj(n, dy); if (n.wita > 0) { n.wita -= dt; n.h = Math.atan2(you.x - n.x, you.z - n.z); g.pose(n, 0, g.floor(n.x, n.z), dt, n.witaG || 'wave'); return true; }
    const z = n.zaj; if (!z) { if (n.wait > 0 && !n.byl) { n.byl = 1; if (Math.random() < .8) wybierz(n); } else if (n.wait <= 0) n.byl = 0; return false; }
    if (n.stoi > 1.2 || (z.t -= dt) < 0 && z.k !== 'gada' && z.k !== 'sluch') { if (z.k === 'lawka' && n.siedzi) { n.x = z.l.x + Math.sin(z.l.ry) * .9; n.z = z.l.z + Math.cos(z.l.ry) * .9; } koniec(n); return false; }
    let v = 0, how = null;
    if (z.k === 'gest') { if (z.g === 'telefon' || z.g === 'dzwoni') telefon(n, true); how = z.g; }
    else if (z.k === 'narz') { z.S0 ||= { t: 0, i: 0, szyb: 1 }; if (!z.dal) { z.dal = 1; Narz.daj(n.g, z.g === 'podlej' ? 'konewka' : 'miotla'); } n.g.position.set(n.x, g.floor(n.x, n.z), n.z); n.rh = n.h; n.g.rotation.y = n.h; for (const e of Narz.graj(n.g, z.g, z.S0, dt, {})) if (e === 'koniec' && z.S0.i % 3 === 0) n.h += rnd(-.8, .8); return true; }
    else if (z.k === 'lawka') { const l = z.l; if (!n.siedzi) { const x = l.x + Math.sin(l.ry) * 1.05 + Math.cos(l.ry) * z.s, zz = l.z + Math.cos(l.ry) * 1.05 - Math.sin(l.ry) * z.s; z.t += dt; if (idz(n, x, zz, n.sp, dt) > .25) v = n.sp; else { n.siedzi = 1; n.u.sat = 1; } } if (n.siedzi) { n.x = l.x + Math.sin(l.ry) * .12 + Math.cos(l.ry) * z.s; n.z = l.z + Math.cos(l.ry) * .12 - Math.sin(l.ry) * z.s; n.h = l.ry; telefon(n, z.tel); g.pose(n, 0, g.floor(n.x, n.z) + .3, dt, z.tel ? 'telefon' : 'rest'); return true; } }
    else if (z.k === 'berek') { const m = z.m; if (!m.zaj) { koniec(n); return false; } const q = Math.hypot(m.x - n.x, m.z - n.z); if (z.on) { v = 4.1; idz(n, m.x, m.z, v, dt); if (q < 1.1) { z.on = 0; m.zaj.on = 1; m.zaj.stop = 1.1; dymek(n, pick(['Mam cię!', 'Berek!', 'Teraz ty!']), 1.4); Math.hypot(n.x - you.x, n.z - you.z) < 22 && Snd.giggle(); } } if (z.stop > 0) { z.stop -= dt; v = 0; how = 'smiech'; } else if (!z.on) { if (!z.p || Math.hypot(z.p[0] - n.x, z.p[1] - n.z) < .6 || (z.pt -= dt) < 0) { z.pt = 2.5; for (let i = 0; i < 9; i++) { const x = n.hx + rnd(-9, 9), y = n.hz + rnd(-9, 9); if (g.free(x, y, .7) && Road.at(x, y).d > 6.4 && !World.wet(x, y) && Math.hypot(x - m.x, y - m.z) > 4) { z.p = [x, y]; break; } } z.p ||= [n.hx, n.hz]; } v = 3.8; idz(n, z.p[0], z.p[1], v, dt); } }
    else { // rozmowa: jeden prowadzi, drugi podchodzi i słucha
      const m = z.m; if (!m.zaj || m.zaj.m !== n) { koniec(n); return false; } if (z.k === 'sluch' && !z.jest) { if (idz(n, z.x, z.z, 2, dt) > .3) v = 2; else z.jest = 1; if ((z.dl = (z.dl || 0) + dt) > 14) { koniec(n); return false; } }
      else if (z.k === 'gada' && m.zaj.jest) { if ((z.t -= dt) < 0) { if (++z.i >= z.R.length) { n.wita = m.wita = 1.1; n.witaG = m.witaG = 'wave'; koniec(n); return false; } const [k, s, ge] = z.R[z.i], o = k ? m : n; z.t = 2.9; n.zaj.ge = k ? 'kiwa' : ge; m.zaj.ge = k ? ge : 'kiwa'; if (ge === 'smiech') n.zaj.ge = m.zaj.ge = 'smiech'; if (dy < 26) { dymek(o, plec(s, o), 2.7); if (dy < 13 && !Rozm.on) Snd.babble(dziecko(o) ? 1.5 : ona(o) ? 1.2 : .75, 4, ge === 'smiech' ? 1 : 0); } } }
      if (!v) { n.h = Math.atan2(m.x - n.x, m.z - n.z); how = z.k === 'gada' && !m.zaj.jest ? 'wave' : z.ge || 'kiwa'; } }
    g.pose(n, v, g.floor(n.x, n.z), dt, how); return true;
  }
  // ---------- reakcje na gracza ----------
  const DZIEN = () => { const h = godz(); return h < 5 || h >= 18 ? 'Dobry wieczór!' : 'Dzień dobry!'; };
  function powitaj(n, dy) {
    if (you.car || n.wita > 0 || T - (n.wit || -99) < 45 || T - pog < 2.5 || Rozm.on) return; n.wit = T; pog = T; const s = Life.d.fr[n.name] || 0, dz = dziecko(n); let t = dz ? pick(['Hej!', 'Cześć!', 'Siemka!']) : DZIEN(), G = 'wave';
    if (you.how === 'dance') { t = pick(['Ale taniec!', 'Super ruchy!']); G = 'klaszcz'; } else if (Prace.robi || Prace.nosi) { t = pick(['Ale praca wre!', 'Dobra robota!', 'Tak trzymać!']); G = 'klaszcz'; } else if (s >= 40) t = pick(['O, to ty! Miło cię widzieć!', 'Mój ulubiony człowiek!', 'Hej, przyjacielu!']); else if (Math.random() < .4) t = { zima: 'Brrr, uważaj, ślisko!', lato: 'Pamiętaj o wodzie i czapce!', jesien: 'Ładne te liście, prawda?', wiosna: 'Ale słońce!' }[Pory.p] || t; if (n.siedzi || n.zaj && n.zaj.k === 'berek') { dymek(n, t, 2.2); return; } n.wita = 1.5; n.witaG = G; dymek(n, t, 2.4);
  }
  // gracz pędzi, trąbi, skacze: ludzie to widzą
  function zdarzenie(co) { if (T - zal < 4 || !g) return; const S = { pedzi: ['Hej, wolniej!', 'Tu chodzą ludzie!', 'Uwaga!'], trabi: ['Co się stało?', 'Już schodzę!', 'Ale głośno!'], bum: ['Ojej!', 'Nic ci nie jest?', 'Trzeba zadzwonić po pomoc!'], nitro: ['Wooow!', 'Ale odlot!'], tuning: ['Ale fura!', 'Piękne auto!'] }[co]; let b = null, bd = co === 'bum' ? 24 : 15; for (const n of [...g.npcs, ...Street.peds]) { if (!n.g.visible || n.down || n.cop) continue; const q = Math.hypot(n.x - you.x, n.z - you.z); if (q < bd) { bd = q; b = n; } } if (!b) return; zal = T; dymek(b, pick(S), 2.2); if (!b.trip && !b.zb && !b.zl) { b.wita = 1.6; b.witaG = { pedzi: 'nie', trabi: 'zdziwiony', bum: 'zdziwiony', nitro: 'klaszcz', tuning: 'wskaz' }[co]; } }
  const MIJA = ['Ładna dziś pogoda.', 'Gdzie ja mam klucze…', 'Mleko, chleb, jabłka…', 'La, la, la!', 'Spóźnię się!', 'Ciekawe, co na obiad.', 'Zielone! Idziemy.', 'Najpierw w lewo, potem w prawo.'];
  function tick(dt) {
    if (!g) return; T = g.T; dymki(dt); if (Life.inside) return; if ((chat -= dt) < 0) { chat = rnd(5, 11); const L = Street.peds.filter(n => n.g.visible && !n.down && Math.hypot(n.x - you.x, n.z - you.z) < 15); if (L.length && !Rozm.on) { const n = pick(L); dymek(n, pick(MIJA), 2.3); } }
    const c = you.car; if (c && Math.abs(c.v) > 21 && !c.siren) zdarzenie('pedzi'); if (c && c.nit > 2.4) zdarzenie('nitro'); if (c && Math.abs(c.v) < 9 && c.g.userData.tu && T % 23 < .05) zdarzenie('tuning');
  }
  return { init(G) { g = G; you = G.you; }, tick, npc, domyslna, dymek, zdarzenie, koniec, plec, ona, dziecko, telefon, idz, godz, DZIEN, get noc() { return noc(); }, rzecz, wybierz };
})();
