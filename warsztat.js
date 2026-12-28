// Auto jak w życiu: stan i paliwo, warsztat, pomoc drogowa, zmiana koła, gaśnica, rachunki za szkody i ubezpieczenie.
const Warsztat = (() => {
  let g, $, you, K, hudT = 0, rach = {}, rachT = 0, zapT = 0, praca = null, trojkat = null; const ekipy = [], Z = () => Silnik.zniszczenia;
  const D = (x, z) => Math.hypot(x - you.x, z - you.z), money = n => K.money(n), c = () => City.card, rnd = (a, b) => a + Math.random() * (b - a), angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), right = q => [-q[1], q[0]], pick = a => a[Math.random() * a.length | 0];
  const MIEJSCE = [-30, -87], BAK = { sport: 1.5, van: 1.3, karetka: 1.3, bus: 1.9, straz: 1.9, motor: .5, traktor: 1.4, koparka: 1.6 }, PAN = { skin: '#f1c39f', hair: '#5a3b28', top: '#3f6fd2', leg: '#2f4a7d', style: 'czapka', cap: '#ffc93c', vest: 1 };
  const maBak = r => r && r.g.userData.bones && !/rower|heli/.test(r.kind), paliwo = () => g.set.pal !== false && !g.set.help, moje = r => r.own && c() && c().cars.find(q => q.id === r.own);

  // ---------- stan auta ----------
  function start(r) { if (r.pal === undefined) { const q = moje(r); r.pal = q ? q.pal ?? 100 : rnd(45, 95); } }
  const pusty = r => { if (!paliwo() || !maBak(r)) return false; start(r); return r.pal <= 0; };
  function jazda(r, dt, m, gas) {
    if (!maBak(r)) return; start(r); if (paliwo() && r.pal > 0 && r.siln) { const was = r.pal; r.pal = Math.max(0, r.pal - (m / 130 + (gas ? dt * .05 : dt * .01)) * (BAK[r.kind] || 1) * Poz.w.paliwo); if (was > 18 && r.pal <= 18) { Snd.beep(); g.say('Świeci się rezerwa. Stacja paliw jest na mapie, czerwona litera S.', 5500); } if (!r.pal) { Snd.bad(); g.say('Skończyło się paliwo! Stań na poboczu i wezwij pomoc drogową.', 6000); } }
    Podz.jazda(r, dt, m, gas); if (r.own && (zapT += dt) > 12) { zapT = 0; zapisz(r); }
  }
  function zapisz(r) { const q = r && moje(r); if (!q) return; const s = Z().stan(r.g); q.hp = Math.round(r.hp ?? 100); q.sz = s.h; q.fl = s.flak; q.zb = s.zb; if (r.pal !== undefined) q.pal = Math.round(r.pal); if (r.cze) q.cze = Podz.zapisz(r); K.save(); }
  function wczytaj(r, q) { if (q.hp !== undefined) { r.hp = q.hp; r.dead = q.hp <= 0 ? 1 : 0; r.warn = q.hp < 25 ? 1 : 0; } if (q.pal !== undefined) r.pal = q.pal; if (q.sz && q.sz.length || q.fl || q.zb) Z().odtworz(r.g, { h: q.sz || [], fl: q.fl, zb: +q.zb || 0 }); }
  const flak = r => r.g.userData.flak || 0, zepsute = r => (r.hp ?? 100) < 99 || Z().stan(r.g).h.length || flak(r), polisa = () => c() && c().oc >= Life.d.day;
  const koszt = r => Serwis.wycena(r);

  // ---------- rachunek za to, co przewrócisz ----------
  function szkoda(n, d) { if (!d.cena || n === 'pacholek') return; const o = rach[n] ||= { n: d.n, c: d.cena, i: 0 }; o.i++; if (!rachT) g.say(`Bum! Uszkodzone: ${d.n}. Za naprawę zapłaci kierowca.`, 3500); rachT = 14; if (d.op > 1) { City.hit(); Street.told('hit'); } }
  function rachunek() { const L = Object.values(rach); rach = {}; let s = 0; const t = L.map(o => { s += o.c * o.i; return o.n + (o.i > 1 ? ' × ' + o.i : ''); }).join(', '), oc = polisa(), n = Math.min(oc ? 0 : Math.min(s, 45), Life.d.coin); if (n) { Life.d.coin -= n; K.hud(); } City.mail('Rachunek za szkody', `Miasto naprawia: ${t}. ${oc ? 'Całość zapłaciło twoje ubezpieczenie OC.' : `Zapłacono ${money(n)}. Ubezpieczenie OC z warsztatu pokrywa takie rachunki.`} Ekipa niedługo postawi wszystko na nowo.`); }

  // ---------- warsztat ----------
  // to, co warsztat robi poza naprawą
  function inne(r) {
    const L = []; if (Tun.ok(r)) L.push(['Tuning i lakier', () => Tun.otworz(r)]); if (paliwo() && maBak(r) && r.pal < 92) L.push(['Zatankuj', () => tankuj(r)]); if (!polisa()) L.push(['Ubezpieczenie za 25', () => { if (!K.buy(25)) return; c().oc = Life.d.day + 6; Snd.get(); K.save(true); City.mail('Polisa OC i AC', 'Auto jest ubezpieczone na 7 dni. Za przewrócone znaki i latarnie płaci ubezpieczenie, a naprawy w warsztacie są o połowę tańsze.'); }]); return L;
  }
  function napraw(r, t, s) { Snd.hammer(); setTimeout(Snd.hammer, 500); K.fade(() => { g.repair(r); for (let i = 0; i < 3; i++) g.spark(r.x + rnd(-2, 2), 1.6, r.z + rnd(-2, 2), 8); g.say(s, 4000); zapisz(r); K.hud(); }, 1300, t); }
  function lakier(r) { const b = K.win('Nowy lakier'), o = K.el('div', 'dots big'); b.append(K.el('p', '', 'Wybierz kolor. Lakierowanie kosztuje 15 monet.'), o); for (const p of PAINT) { const y = K.el('button'); y.style.background = p; y.setAttribute('aria-label', 'Kolor ' + p); y.onclick = () => { g.hide(); City.maluj(r, p); }; o.append(y); } }

  // ---------- paliwo ----------
  const stacja = () => { const t = World.tile(you.x, you.z); return t && t.stacje.find(q => D(q[0], q[1]) < 5.4); };
  function tankuj(r) { start(r); const n = Math.max(1, Math.round((100 - r.pal) * .1 * Poz.w.cpal)); K.pie(`Do pełna: ${money(n)}`, [[`Tankuj za ${n}`, () => { if (Math.abs(r.v) > 1) return g.say('Najpierw się zatrzymaj i wyłącz silnik.', 3000); let k = n; if (Life.d.coin < n) k = Life.d.coin; if (!k) { r.pal = Math.max(r.pal, 25); return g.say('Nie masz monet, więc obsługa nalała ci trochę paliwa za uśmiech.', 4500); } if (!K.buy(k)) return; Snd.pour(); const do_ = r.pal + (100 - r.pal) * k / n, p0 = r.pal; praca = { t: 0, len: 2.6, f(q) { r.pal = p0 + (do_ - p0) * q; }, end() { zapisz(r); Snd.get(); g.say('Bak pełny. Szerokiej drogi!', 2500); } }; }, 'go']]); }

  // ---------- pomoc drogowa ----------
  function pomoc(r) {
    if (!Poz.w.lawety) return g.say('Pomoc drogowa jest wyłączona w ustawieniach gry.', 3500); const el = r.pal <= 0 && paliwo(), n = Math.max(1, Math.round(12 * Poz.w.kosztn)); K.pie('Pomoc drogowa: „Słuchamy, co się stało?”', [[`Mechanik na miejsce (${n})`, () => { const k = Math.min(n, Life.d.coin); if (k && !K.buy(k)) return; laweta(r, el); if (k < n) setTimeout(() => g.say('Dyspozytor: „Nie martw się o pieniądze. Zapłacisz, ile masz”.', 3000), 5200); }, 'go'], ['Laweta do warsztatu', () => Serwis.laweta(r)], ...(you.car === r ? [['Wysiądź', () => g.leave()]] : [])]);
  }
  // ile sekund mija, zanim auto wyjedzie z bazy
  const czekanie = () => Poz.w.dojazdp * rnd(.8, 1.25);
  // przewinięcie czekania: zegar gry idzie naprzód, a auto rusza od razu
  const czeka = () => ekipy.find(e => e.st === 'zamow' && e.za > 3), przewin = () => { const e = czeka(); if (!e) return; K.fade(() => { Swiat.uplynie(e.za * 2); e.za = .1; }, 900, 'Czekasz na pomoc…'); };
  function laweta(r, el) {
    const za = czekanie(); Snd.beep(); g.say(`Dyspozytor: „Mechanik będzie około ${Serwis.doGodz(za * 2 + 15)}. Światła awaryjne już migają”.`, 6000); r.g.userData.warn = 1;
    const e = ekipa({ kind: 'van', col: '#ffc93c', label: 'POMOC DROGOWA', x: r.x, z: r.z, ludzie: [PAN], czas: 1e9, za, kto: r, sam: 1, przed: r.g.userData.len + 5.5, start: e => Mechanik.start(e, r, el), miejsca: () => [[r.x + Math.sin(r.h) * (r.g.userData.len + .9), r.z + Math.cos(r.h) * (r.g.userData.len + .9)]], co: (dt, e) => Mechanik.co(dt, e), koniec: () => Mechanik.koniec() }); if (!e) K.fade(() => Mechanik.ocena(r, el) === 'nie' ? Serwis.laweta(r) : gotowe(r, el), 1200, 'Pomoc drogowa…'); return e;
  }
  function gotowe(r, el, slabo) { r.g.userData.warn = 0; r.fire = 0; r.dead = 0; r.hp = Math.max(r.hp ?? 100, slabo ? 20 : 62); r.warn = 0; const f = flak(r); if (r.pal !== undefined) r.pal = Math.max(r.pal, 35); if (f) nowaGuma(r); Podz.prowizorka(r); zapisz(r); Snd.get(); if (!slabo) g.say(el ? 'Mechanik dolał paliwa. Najbliższa stacja jest na mapie.' : f ? 'Nowe koło założone, silnik działa. Wgniecenia naprawi warsztat.' : 'Silnik znów działa! Wgniecenia naprawi warsztat.', 5000); }
  function nowaGuma(r) { const u = r.g.userData; if (!u.flak) return; { const q = Podz.stan(r), i = u.flak - 1; q['op' + i] = Math.max(q['op' + i], 85); q['ci' + i] = 100; q['fe' + i] = Math.max(q['fe' + i], 80); } u.bones[u.flak].scale.set(1, 1, 1); u.flak = 0; }

  // ---------- samodzielna zmiana koła i gaśnica ----------
  function znak3(r) { if (trojkat) g.S.remove(trojkat.m); const m = still(memo('trojkat', () => { const k = new Kit(); for (let i = 0; i < 3; i++) { const a = i * 2.0944, x = Math.sin(a) * .2, y = Math.cos(a) * .2; k.box('#e5483a', .74, .13, .05, x, .42 + y, 0, { r: [0, 0, -a] }); } k.box('#38333a', .5, .05, .3, 0, .03, 0); return k; }), Mat.inkFine), s = Math.sin(r.h), k = Math.cos(r.h), x = r.x - s * 9, z = r.z - k * 9; m.position.set(x, World.y(x, z), z); m.rotation.y = r.h + Math.PI; g.S.add(m); trojkat = { m, t: 45 }; }
  function kolo(r) { const i = flak(r); if (!i) return; { const q = Podz.stan(r), R = Podz.rzeczy(); if (!g.set.help && Podz.ma(r)) { if (q.zap > 0) q.zap = 0; else if (R.kolo > 0) R.kolo--; else return g.say('Nie masz drugiego koła zapasowego. Kupisz je na półce w warsztacie albo wezwij pomoc drogową.', 4500); } } const a = r.g.userData.at[i - 1], s = Math.sin(r.h), k = Math.cos(r.h), sx = Math.sign(a[0]) * 1.9; you.x = r.x + k * sx + s * a[2]; you.z = r.z - s * sx + k * a[2]; you.h = Math.atan2(r.x + s * a[2] - you.x, r.z + k * a[2] - you.z); znak3(r); g.say('Najpierw trójkąt ostrzegawczy, potem lewarek i zapasowe koło.', 4500); r.g.userData.warn = 1; praca = { t: 0, len: 5, how: 'kneel', x: you.x, z: you.z, e: 0, f(q, dt) { if ((this.e -= dt) < 0) { this.e = .7; Snd.click(); g.dust(you.x, .3, you.z, '#e9ddcf', 1, .4); } }, stop: () => { r.g.userData.warn = 0; }, end() { nowaGuma(r); r.g.userData.warn = 0; zapisz(r); Snd.win(); K.xp('jazda', 1); g.say('Koło zmienione! Umiesz już to, co każdy kierowca.', 4000); } }; }
  function gas(r) { const x = r.x + Math.sin(r.h) * r.g.userData.len * .7, z = r.z + Math.cos(r.h) * r.g.userData.len * .7; you.h = Math.atan2(x - you.x, z - you.z); Snd.hiss2 ? Snd.hiss2() : Snd.shower(); piana(x, World.y(x, z) + 1.2, z, () => { r.fire = r.fireT = 0; r.hp = Math.max(r.hp, 6); g.say('Ogień zgaszony! Teraz wezwij pomoc drogową.', 4500); K.xp('nauka', 1); City.resp(1); }); }
  // strumień piany z gaśnicy w wybrane miejsce
  function piana(x, y, z, end) { praca = { t: 0, len: 2.2, how: 'use', x: you.x, z: you.z, f() { for (let i = 0; i < 2; i++) { const a = rnd(0, 1); g.puff2(you.x + (x - you.x) * a * .3, 1.3, you.z + (z - you.z) * a * .3, { vx: (x - you.x) * 1.6 + rnd(-.6, .6), vz: (z - you.z) * 1.6 + rnd(-.6, .6), vy: (y - 1.3) * 1.5 + rnd(-.3, .5), s: .25, grow: .9, life: .6, c: '#ffffff', a: .85 }); } }, end }; }

  // ---------- ekipa: auto służb przyjeżdża drogą, ludzie wysiadają, pracują i odjeżdżają ----------
  // o: { kind, col, label, x, z, ludzie: [opis], miejsca: [[x, z]], czas, how, siren, co(dt, e), po(e), przed: odległość przed miejscem }
  function ekipa(o) {
    if (o.kind === 'straz' && !Poz.w.strazp || o.kind === 'karetka' && !Poz.w.pogot) return null;
    const tr = Dojazd.trasa(o.x, o.z); if (!tr) return null; const m = car(o.kind, o.col, o.label || '', 1), e = { ...o, xo: o.x, zo: o.z, g: m, v: 0, o: 2.3, len: m.userData.len, st: 'zamow', t: 0, za: o.za || 0, L: [], x: 9e5, z: 9e5, h: 0, dir: [0, 1], cel: [o.x, o.z] }; m.visible = false; g.S.add(m); ekipy.push(e); if (!e.za) rusz(e); return e;
  }
  // auto wyrusza z miejsca, którego gracz nie widzi; tu liczy się, gdzie i jak blisko krawężnika stanie
  function rusz(e) {
    const k = e.kto, tr = Dojazd.trasa(k ? k.x : e.xo, k ? k.z : e.zo) || e.tr; if (k) { e.xo = k.x; e.zo = k.z; e.pomin = k; } e.tr = tr; const p = e.przed ?? 9; e.sc = Math.min(tr.dl - 6, tr.s0 - p + (p < 0 && tr.bok < tr.hw + 1.4 ? 7.5 : 0)); e.oS = e.kraw ? Math.max(2, tr.hw - 1.3) : p < 0 ? clamp(tr.bok, 1.9, Math.max(2, tr.hw - 1.35)) : 2.4; e.s = Dojazd.skad(tr, e.sc, e.siren ? 90 : 120); e.o = 2.2; const q = Dojazd.pkt(tr, e.s, e.o), c = Dojazd.pkt(tr, e.sc, e.oS);
    e.x = q[0]; e.z = q[1]; e.h = q[2]; e.v = 9; e.dir = [Math.sin(c[2]), Math.cos(c[2])]; e.cel = [c[0], c[1]]; e.st = 'jedzie'; e.t = 0; e.max = (e.sc - e.s) / 6 + 40; e.g.visible = true; Dojazd.poloz(e);
  }
  // którym pasem jechać: laweta objeżdża stojące auto z lewej i staje przed nim
  const pas = e => { if ((e.przed ?? 9) >= 0 || !e.bokiem) return e.sc - e.s < 12 ? e.oS : 2.2; const d = e.tr.s0 - e.s, b = e.tr.bok; return d < 20 && d > -(e.kto ? e.kto.g.userData.len : 2.3) - e.len - .5 ? b > e.tr.hw + 1.4 ? 2 : Math.min(2, b - 3.3) : d <= 0 ? e.oS : 2.2; };
  const zgin = e => { const r = e.kto; return r && (!g.rides.includes(r) || Math.hypot(r.x - e.xo, r.z - e.zo) > 6); };
  function idz(n, x, z, v, dt, how) { const dx = x - n.x, dz = z - n.z, q = Math.hypot(dx, dz), go = q > .15; if (go) { const k = Math.min(q, v * dt); n.x += dx / q * k; n.z += dz / q * k; n.h = Math.atan2(dx, dz); } g.pose(n, go ? v : 0, World.y(n.x, n.z), dt, go ? null : how); return q < .3; }
  function ekipaTick(e, dt) {
    if (e.b && Silnik.pojazdy.wolne.has(e.b)) { e.t += dt * .3; e.zep = 1; e.g.userData.warn = 1; moveCar(e.g.userData, dt, e.v, 0, 0, !!e.siren, g.T); return; } if (e.zep) { e.zep = 0; Dojazd.wroc(e); }
    if (e.st === 'zamow') { if (zgin(e) && !g.rides.includes(e.kto)) return usunEkipe(e); if ((e.za -= dt) <= 0) rusz(e); return; }
    e.t += dt; e.g.userData.warn = e.st !== 'jedzie' && e.st !== 'wyjazd' ? 1 : 0; const tyl = () => [e.x - Math.sin(e.h) * (e.len + .9), e.z - Math.cos(e.h) * (e.len + .9)];
    if (e.st === 'jedzie') { if (zgin(e)) { g.say(e.kind === 'laweta' ? 'Laweta nie zastała auta i wraca do bazy.' : 'Pomoc drogowa nie zastała auta i wraca do bazy.', 4000); e.st = 'wyjazd'; e.t = 0; e.pusta = 1; return; } if (Dojazd.jedz(e, dt, e.sc, pas(e), e.siren ? 19 : 14) || e.t > e.max) { if (e.t > e.max && e.sc - e.s > 3) { e.s = e.sc; e.o = e.oS; const c = Dojazd.pkt(e.tr, e.s, e.o); [e.x, e.z, e.h] = c; Dojazd.poloz(e); } e.v = 0; e.st = 'idzie'; e.t = 0; Snd.door(); const s = right(e.dir); e.L = (e.ludzie || []).map((p, i) => { const n = g.person(p, e.x + s[0] * (1.7 + i * .2) * (i % 2 ? -1 : 1), e.z + s[1] * 1.7 * (i % 2 ? -1 : 1), '', []); n.cel = (typeof e.miejsca === 'function' ? e.miejsca(e) : e.miejsca || [])[i] || [e.cel[0] + e.dir[0] * 4 + i * .9, e.cel[1] + e.dir[1] * 4 + i * .9]; return n; }); } return; }
    if (e.st === 'kurs') return e.kurs(dt, e);
    if (e.st !== 'wyjazd') moveCar(e.g.userData, dt, 0, 0, 0, !!e.siren, g.T);
    if (e.st === 'idzie') { let all = true; for (const n of e.L) if (!idz(n, ...n.cel, 3.4, dt)) all = false; if (all || e.t > 12) { e.st = 'pracuje'; e.t = 0; e.start && e.start(e); } }
    else if (e.st === 'pracuje') { if (!e.sam) for (const n of e.L) { const q = e.patrz || [e.xo, e.zo]; n.h = Math.atan2(q[0] - n.x, q[1] - n.z); g.pose(n, 0, World.y(n.x, n.z), dt, e.how || 'use'); } e.co && e.co(dt, e); if (e.t > (e.czas || 5)) { e.po && e.po(e); e.st = 'wraca'; e.t = 0; } }
    else if (e.st === 'wraca') { let all = true; const b = tyl(); for (const n of e.L) if (!idz(n, b[0], b[1], 3.4, dt)) all = false; if (all || e.t > 10) { for (const n of e.L) g.S.remove(n.g); e.L = []; Snd.door(); e.st = 'wyjazd'; e.t = 0; e.siren = 0; } }
    else { const kon = e.s > e.tr.dl - 9, daleko = D(e.x, e.z); if (!kon) Dojazd.jedz(e, dt, e.tr.dl + 80, 2.2, 14); if (daleko > 125 || e.t > 9 && daleko > 45 && g.kryte(e.x, e.z, 200) || kon && (daleko > 60 || e.t > 60)) usunEkipe(e); }
  }
  function usunEkipe(e) { g.S.remove(e.g); for (const n of e.L) g.S.remove(n.g); const i = ekipy.indexOf(e); if (i >= 0) ekipy.splice(i, 1); if (e.koniec) e.koniec(e); }

  // ---------- co klatkę ----------
  function hud() { const r = you.car, e = $('stanA'); e.hidden = !r || !maBak(r); if (e.hidden) return; const p = paliwo(), A = $('stH'), B = $('stP'); start(r); const h = Math.round(r.hp ?? 100), q = Math.round(r.pal); A.style.setProperty('--v', h / 100); A.classList.toggle('zle', h < 40); A.setAttribute('aria-label', `Stan auta ${h} na 100`); B.hidden = !p; B.style.setProperty('--v', q / 100); B.classList.toggle('zle', q < 18); B.setAttribute('aria-label', `Paliwo ${q} na 100`); }
  function tick(dt) {
    if ((hudT -= dt) < 0) { hudT = .3; hud(); } if (rachT > 0 && !(you.car && Math.abs(you.car.v) > 14 && rachT < 1) && (rachT -= dt) <= 0) { rachT = 0; rachunek(); }
    for (const e of [...ekipy]) { ekipaTick(e, dt); if (e.wiez) e.wiez(e); } Serwis.tick(dt); if (trojkat && (trojkat.t -= dt) < 0) { g.S.remove(trojkat.m); trojkat = null; }
    for (const r of g.rides) if (r.fire && r !== you.car) g.ogien(r, dt);
    if (praca) { const p = praca; if (p.how) { if (you.car || Math.hypot(you.x - p.x, you.z - p.z) > .7 || you.down || you.tum) { praca = null; you.howT = 0; p.stop && p.stop(); return; } you.how = p.how; you.howT = g.T + .2; } p.t += dt; p.f(Math.min(1, p.t / p.len), dt); if (p.t >= p.len) { praca = null; p.end(); } }
  }
  // najważniejsza czynność w aucie
  function drive() {
    const r = you.car; if (!r || !r.g.userData.bones || r.alt > .5 || praca) return null; const v = Math.abs(r.v); if (r.fire) return null; if (v > 5 && r.g.userData.tu && r.g.userData.tu.ni && !(r.nit > 0) && !(r.nitL > 0)) return { t: 'Nitro', f: Tun.nitro };
    { const s = Serwis.auto(); if (s) return s; }
    if (v < 3 && maBak(r) && stacja() && (r.pal ?? 100) < 96) return { t: 'Zatankuj', f: () => paliwo() ? tankuj(r) : (r.pal = 100, g.say('Bak pełny!', 2000)) };
    if (v < 2 && (r.dead || pusty(r)) && !ekipy.some(e => e.kto === r && e.st !== 'wyjazd')) return { t: 'Pomoc', f: () => pomoc(r) }; if (v < 1 && flak(r)) return { t: 'Zmień koło', f: () => K.pie('Pękła opona', [['Zmienię sam', () => { g.leave(); setTimeout(() => kolo(r), 60); }, 'go'], ['Pomoc drogowa', () => pomoc(r)], ['Wysiądź', () => g.leave()]]) }; return null;
  }
  function nearby() { const L = [...Serwis.nearby(), ...Mechanik.nearby()], cz = czeka(); if (cz && cz.kto && D(cz.kto.x, cz.kto.z) < 14) L.push([1.6, 'Przeczekaj', przewin, 1]); if (you.car) return L; if (praca && praca.how) return [[-9, 'Chwila…', () => {}]]; for (const r of g.rides) { const q = D(r.x, r.z) - (r.r || 1.8); if (q > 2.6 || !r.g.userData.bones || r.spalony) continue; if (r.fire) L.push([-2.6, 'Gaś', () => gas(r)]); else if (flak(r)) L.push([-1.5, 'Zmień koło', () => K.pie('Pękła opona', [['Zmieniam koło', () => kolo(r), 'go'], ['Wsiadam', () => g.enter(r)]])]); else if (r.dead) L.push([-1.4, 'Pomoc', () => pomoc(r)]); } for (const r of g.rides) if (D(r.x, r.z) < 6) L.push(...Podz.obok(r)); return L; }
  function pins() { const L = []; if (you.car && maBak(you.car)) { const r = you.car; L.push(...Serwis.pins()); if (paliwo()) { let b = null, bd = 1e9; for (const t of World.tiles.values()) for (const q of t.stacje || []) { const e = D(q[0], q[1]); if (e < bd) { bd = e; b = q; } } if (b && (r.pal < 40 || bd < 90)) L.push([b[0], b[1], '#ff8f7a', 'S']); } } for (const e of ekipy) if (e.st !== 'zamow') L.push([e.x, e.z, e.col === '#23407a' ? '#3f6fd2' : '#ffc93c', '+']); return L; }
  return { gotowe, wezwij: laweta, PAN, pusto: r => r.pal <= 0 && paliwo(), flak, zrob(p) { praca = p; }, init(G) { g = G; $ = G.$; you = G.you; K = Life.kit; }, tick, drive, nearby, pins, jazda, pusty, zapisz, wczytaj, szkoda, menu: r => Serwis.menu(r, Serwis.blisko(r.x, r.z) || Serwis.zaklad()), inne, ekipa, ekipy, usunEkipe, czekanie, piana, idz, koszt, kolo, gas, pomoc, tankuj, polisa, MIEJSCE, get praca() { return praca; }, set praca(p) { praca = p; }, get solids() { const a = Serwis.auta; return a.length ? [...ekipy, ...a] : ekipy; }, clear() { for (const e of [...ekipy]) usunEkipe(e); praca = null; } };
})();
