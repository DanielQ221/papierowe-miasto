// Kraksy: co dzieje się po zderzeniu. Blacha gnie się na obu autach, motocyklista spada z siodła, wstaje i podnosi maszynę,
// ludzie odskakują przed odbitym autem, a kierowca trafionego auta wysiada, ogląda szkody i chce spisać oświadczenie.
const Kraksy = (() => {
  const PI = Math.PI, TH = window.THREE, rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.random() * l.length | 0], cl = (v, a, b) => Math.max(a, Math.min(b, v)), gl = k => k * k * (3 - 2 * k);
  let g = null, you = null, K = null, kol = null, znakT = 0; const spadli = [], potem = [], po = (t, f) => potem.push([t, f]), zp = new TH.Vector3(), zd = new TH.Vector3(), q1 = new TH.Quaternion(), D = o => Math.hypot(o.x - you.x, o.z - you.z), W = () => Silnik.pojazdy.wolne, ZN = () => Silnik.zniszczenia, wolny = t => !!t.b && W().has(t.b);
  const policyjne = t => /^policja/.test(t.g.userData.car || '');

  // ---------- skutki dla auta, którym nie kieruje gracz ----------
  // stan 100 to auto nowe; poniżej 45 dymi, przy 0 silnik nie odpala
  function rani(t, v, x, z) { if (t === you.car || g.rides.includes(t)) return g.hurt(t, v, x, z); if (v < 8) return; t.hp = Math.max(0, (t.hp ?? 100) - (v - 7) * (policyjne(t) ? 1.1 : 1.6)); if (t.hp <= 0 && !t.wrak) { t.wrak = 1; t.g.userData.warn = 1; if (D(t) < 60) { Snd.hiss && Snd.hiss(); para(t, 10); } } }
  function para(t, n) { const u = t.g.userData, s = Math.sin(t.h), c = Math.cos(t.h), y = (t.gy ?? t.g.position.y) + 1; for (let i = 0; i < n; i++) g.puff2(t.x + s * u.len * .75 + rnd(-.5, .5), y, t.z + c * u.len * .75 + rnd(-.5, .5), { vy: rnd(1.2, 2.6), vx: rnd(-.5, .5), vz: rnd(-.5, .5), s: rnd(.45, .8), grow: 1.4, life: rnd(.8, 1.7), k: -1, c: pick(['#ffffff', '#eef2f5', '#d9dde2']), a: .85 }); }
  // odłamki: szkło, lakier i plastik
  function odlamki(x, y, z, v, kol2) { const n = Math.min(26, 4 + v * 1.1 | 0); for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), q = rnd(1, 3 + v * .28); g.puff2(x, y + rnd(-.2, .4), z, { vx: Math.sin(a) * q, vz: Math.cos(a) * q, vy: rnd(1.4, 3.4 + v * .12), g: 11, s: rnd(.05, .13), grow: 0, life: rnd(.7, 1.6), c: pick(['#dff3fb', '#bfe6f2', '#ffd9a0', ...kol2]), a: 1 }); } }
  // jedno zderzenie: a uderza, b dostaje; e.n pokazuje od a do b
  function zderzenie(e) {
    const { a, b, sila: v } = e, ja = a === you.car || b === you.car, d = D(e); if (d > 75 || Life.inside) return; const T = g.T; if (T - (b.hitT || -9) < .6 && v < (b.hitV || 0) * 1.5) return; if (v < 1.2) return; b.hitT = T; b.hitV = v; const gl2 = ja ? 1 : g.volOf(e.x, e.z, 70);
    Snd.crash(v * gl2); if (ja) g.trzes(Math.min(.55, v * .036)); else if (d < 18) g.trzes(Math.min(.12, v * .01)); if (v < 2.4) return; g.spark(e.x, e.y, e.z, Math.min(16, 3 + v * .8 | 0)); g.dust(e.x, e.y - .8, e.z, '#fffaf0', Math.min(9, 2 + v * .5 | 0), .9);
    const ma = a.b ? a.b.m : 1.4, mb = b.b ? b.b.m : 1.4, fa = cl(2 * mb / (ma + mb), .45, 1.4), fb = cl(2 * ma / (ma + mb), .45, 1.4), [nx, nz] = e.n, C = [a, b].map(o => o.g.userData.col || '#cfd4da'); if (v > 4) odlamki(e.x, e.y, e.z, v, C);
    ZN().uderz(a, zp.set(e.x, e.y, e.z), zd.set(-nx, 0, -nz), v * fa * .95); ZN().uderz(b, zp.set(e.x, e.y, e.z), zd.set(nx, 0, nz), v * fb * 1.05); rani(a, v * fa * .9, e.x, e.z); if (!Net.solids.includes(b)) rani(b, v * fb * .95, e.x, e.z); if (v > 6) for (const o of [a, b]) o.ogl = Math.max(o.ogl || 0, T + Math.min(2.8, .35 + v * .11));
    os(a, e, v * fa); os(b, e, v * fb); if (ja && v * (a === you.car ? fa : fb) > 10) poduszka();
    // gracz na dwóch kołach spada, inni kierowcy jednośladów też
    for (const [o, s, x, z] of [[a, -1, nx, nz], [b, 1, nx, nz]]) if (o.g.userData.two) { if (o === you.car) { if (v > (g.set.help ? 9 : 6)) g.zrzuc(o, v); } else if (o.g.userData.rider && v > 3) zrzuc(o, x * s * v, z * s * v, v); }
    if (ja) moje(a === you.car ? b : a, v); swiadkowie(e, v);
  }
  // mocne trafienie w przednie koło krzywi oś, a w bok: drzwi przestają się domykać
  function os(t, e, v) {
    const u = t.g.userData; if (u.two || !u.at || !u.bones || v < 7) return; const s = Math.sin(t.h), c = Math.cos(t.h), dx = e.x - t.x, dz = e.z - t.z, lx = dx * c - dz * s, lz = dx * s + dz * c, L = u.len;
    if (lz > L * .3 && Math.random() < .25 + v * .03) { ZN().skrzyw(t.g, (Math.sign(lx) || 1) * Math.min(.18, .04 + (v - 7) * .012)); if (t === you.car && !t.zbM && !g.set.help) { t.zbM = 1; g.say('Uderzenie skrzywiło koło. Auto ściąga na bok, więc kontruj kierownicą i jedź do warsztatu.', 5500); } }
    const w = u.lod && u.lod.wl; if (w && u.drz && Math.abs(lz) < L * .55 && Math.abs(lx) > .7 && v > 8.5) (w.drz ||= {})[lx > 0 ? 0 : 1] = 1;
  }
  // poduszka powietrzna w aucie gracza
  let pod = null; function poduszka() {
    const r = you.car, u = r && r.g.userData; if (!r || pod || u.two || !u.sw || u.spec.slow || u.spec.big || r.pdT > g.T - 20) return; r.pdT = g.T; const m = still(memo('poduszka', () => { const k = new Kit(); k.ball('#fbfaf6', [.3, .28, .2], 0, 0, 0, { n: 16, m: 10 }); return k; }), Mat.inkFine), [X, Y, Z] = u.sw; m.position.set(X, Y - u.by + .02, Z - .16); m.scale.setScalar(.05); u.bones[0].add(m); pod = { m, t: 0 }; Snd.pop(); if (!you.pdM) { you.pdM = 1; g.say('Zadziałała poduszka powietrzna. Razem z zapiętymi pasami chroni kierowcę.', 5000); }
  }
  // stłuczka z udziałem gracza: kogo to obchodzi
  function moje(t, v) {
    if (v < 2.8 || Net.solids.includes(t)) return; const ruch = g.traffic.includes(t), City1 = City.state.W, lv = g.set.crime ?? 2; if (ruch) { t.mad = g.T + 6; City.hit(t); }
    if (policyjne(t) && !t.own && !g.rides.includes(t)) { if (!City1 && v > 4.5 && lv && !Story.on && t !== Street.tail) City.crime(1, 'Uderzasz w radiowóz! Policja chce cię zatrzymać.'); else if (!City1) po(2.6, () => Street.told('hit')); return; }
    if (ruch && v > 4.6 && !kol && !City1 && !Story.on && !g.set.help && you.car && !you.car.siren && !/bus|traktor/.test(t.kind)) { kol = { t, st: 'staje', t0: 0, v }; t.mad = g.T + 60; g.say('Stłuczka! Zatrzymaj się, włącz światła awaryjne i porozmawiaj z drugim kierowcą.', 6500); return; }
    if (!t.own) po(1.2, () => Street.told('hit'));
  }
  function swiadkowie(e, v) { if (v < 5) return; let n = 0, kto = null; for (const o of g.npcs) { if (o.down || o.cop || n > 5 || Math.hypot(o.x - e.x, o.z - e.z) > 20 || !o.g.visible) continue; n++; if (!kto || D(o) < D(kto)) kto = o; o.gawk = 5; if (o.u && !o.u.wow) { o.u.wow = 1; setTimeout(() => { o.u.wow = 0; }, 1800); } } Reakcje.scena('wypadek', e.x, e.z, v > 9 ? 16 : 7, v > 9 ? 20 : 11); if (kto && D(e) < 30) Glosy.mow(kto, 'swiadek'); }

  // ---------- kto spadł z siodła ----------
  function zrzuc(t, vx, vz, v) {
    const u = t.g.userData, m = u.rider; if (!m || m === g.hero.g) return null; t.g.updateMatrixWorld(true); m.getWorldPosition(zp); m.getWorldQuaternion(q1); dismount(t.g); m.parent && m.parent.remove(m); g.S.add(m); m.position.copy(zp); m.quaternion.copy(q1); m.scale.setScalar(LUDZ); m.visible = true;
    const s = Math.sin(t.h), c = Math.cos(t.h), v0 = t.v || 0, b = t.b, wx = b ? b.v.x : s * v0, wz = b ? b.v.z : c * v0, n = { g: m, u: m.userData, x: zp.x, z: zp.z, h: t.h, hx: t.x, hz: t.z, tx: t.x, tz: t.z, wait: 0, sp: 3, ph: 0, amp: 0, v: 0, name: 'Motocyklista', lines: ['Dobrze, że mam kask!'], cop: t.pol ? 1 : 0, tum: 1 }; n.u.os = n; n.u.wow = 1;
    n.lalka = Silnik.ragdoll.upadek(n, { x: wx * .45 + vx * .35, y: 2.6 + Math.min(3.4, v * .22), z: wz * .45 + vz * .35 }, Math.min(9, v * .5) * (Math.random() < .5 ? 1 : -1), rnd(-2, 2)); Snd.boing(); if (t.pol) { n.st = 'wraca'; n.sil = 9; t.no = n; } else { t.jez = n; t.mad = g.T + 90; } spadli.push({ n, t, st: 'leci', t0: 0 }); return n;
  }
  function spada(e, dt) {
    const { n, t } = e, l = n.lalka, m = n.g; e.t0 += dt; if (!m.parent) return true;
    if (e.st === 'leci') { n.x = l.x; n.z = l.z; if (!l.spi) return false; const { wznak, h } = l.lezy; l.koniec(); e.st = 'wstaje'; e.t0 = 0; n.h = wznak ? h + PI : h; e.q = m.quaternion.clone(); e.p = m.position.clone(); [n.x, n.z] = g.push(l.x, l.z, .5); e.y = World.y(n.x, n.z); return false; }
    const k = Math.min(1, e.t0 / .55), w = gl(k); q1.setFromAxisAngle(m.up, n.h); m.quaternion.copy(e.q).slerp(q1, w); m.position.set(e.p.x + (n.x - e.p.x) * w, e.p.y + (e.y - e.p.y) * w, e.p.z + (n.z - e.p.z) * w); const trwa = Silnik.animacje.graj(n.u, 'wstaje', dt) || k < 1; Silnik.ragdoll.oprzyj(m, n.u, e.y); if (trwa) return false;
    m.rotation.set(0, n.h, 0); n.u.wow = 0; n.rh = undefined; n.wx = undefined; n.tum = 0; n.lalka = null; return true;
  }
  const zapomnij = n => { if (!n) return; if (n.lalka) n.lalka.koniec(); n.lalka = null; const i = spadli.findIndex(e => e.n === n); if (i >= 0) spadli.splice(i, 1); n.g.parent && n.g.parent.remove(n.g); };

  // ---------- podnoszenie przewróconej maszyny ----------
  // kto: osoba (stoi obok) albo null dla gracza; zwraca prawdę, gdy już stoi
  function podnies(t, dt) {
    if (!t.lezy) return true; if (!t.pod) { Silnik.pojazdy.zabierz(t); t.pod = { k: 0, q: t.g.quaternion.clone(), p: t.g.position.clone() }; if (D(t) < 25) Snd.land(); } const e = t.pod, y = World.y(t.x, t.z); e.k = Math.min(1, e.k + dt / 1.05); const w = gl(e.k); q1.setFromAxisAngle(t.g.up, t.h); t.g.quaternion.copy(e.q).slerp(q1, w); t.g.position.set(e.p.x + (t.x - e.p.x) * w, e.p.y + (y - e.p.y) * w, e.p.z + (t.z - e.p.z) * w); if (e.k < 1) return false; stawia(t); if (D(t) < 25) Snd.click(); return true;
  }
  // przerwane podnoszenie: prawie pionowa maszyna zostaje na nóżce, a niżej opada z powrotem
  function pusc(t) { const e = t.pod; if (!e) return; if (e.k > .6) return stawia(t); t.g.quaternion.copy(e.q); t.g.position.copy(e.p); t.pod = null; }
  function stawia(t) { t.lezy = 0; t.pod = null; if (t.b) t.b.lezy = 0; g.bezsil(t); t.v = t.sl = 0; t.y = undefined; const y = World.y(t.x, t.z); t.g.position.set(t.x, y, t.z); t.g.rotation.set(0, t.h, 0, 'YXZ'); if (g.rides.includes(t)) t.gy = y; }
  // miejsce, w którym staje osoba podnosząca
  const obok = t => [t.x + Math.cos(t.h) * 1.15, t.z - Math.sin(t.h) * 1.15];
  // osoba podchodzi do przewróconej maszyny i stawia ją na koła; prawda, gdy skończone
  function ratuj(t, n, dt) {
    if (!t.lezy) return true; if (n.tum || n.wsi) return false; const [x, z] = obok(t), dx = x - n.x, dz = z - n.z, q = Math.hypot(dx, dz); if (wolny(t)) { g.pose(n, 0, World.y(n.x, n.z), dt); return false; }
    if (q > .35 && !t.pod) { const k = Math.min(q, 3.2 * dt); [n.x, n.z] = g.push(n.x + dx / q * k, n.z + dz / q * k, .3, t); n.h = Math.atan2(dx, dz); if ((n.dojT = (n.dojT || 0) + dt) > 9) { n.x = x; n.z = z; } g.pose(n, 3.2, World.y(n.x, n.z), dt); return false; }
    n.dojT = 0; n.h = Math.atan2(t.x - n.x, t.z - n.z); g.pose(n, 0, World.y(n.x, n.z), dt, 'use'); return podnies(t, dt);
  }
  // zwykły motocyklista: wstaje, podchodzi, podnosi i odjeżdża
  function jezdziec(t, dt) {
    const n = t.jez; if (!n || n.tum) return; if (!n.g.parent) { t.jez = null; return; } if (!ratuj(t, n, dt)) return;
    n.g.parent.remove(n.g); n.g.rotation.set(0, 0, 0); mount(t.g, n.g); t.jez = null; t.mad = g.T + 1.2; t.g.userData.warn = 0; if (D(t) < 30) Snd.horn(t.kind || 'motocykl', .3);
  }

  // ---------- stłuczka z kierowcą z ulicy ----------
  const model = (t, kto) => { const m = t.g, u = m.userData, n = car(t.kind, t.col || u.col, t.lab || '', kto), st = ZN().stan(m); n.position.copy(m.position); n.rotation.copy(m.rotation); if (st.h.length || st.flak) ZN().odtworz(n, st); n.userData.ro = u.ro; n.visible = m.visible; m.parent && m.parent.remove(m); g.S.add(n); t.g = n; t.b = null; return n; };
  const ZLY = ['Ojej, moje auto! Trzeba uważać na drodze!', 'Halo! Nie widziałeś mnie? Zachowuj odstęp!', 'No pięknie, cały zderzak do wymiany!'];
  function stluczka(dt) {
    const k = kol, t = k.t, n = k.n; k.t0 += dt; if (!g.traffic.includes(t) || City.state.W || Life.inside) { odpusc(k); return; } t.mad = g.T + 60; t.v = 0; t.g.userData.warn = 1;
    if (k.st === 'staje') { if (wolny(t) || k.t0 < 1.1) return; if (D(t) > 40) { odpusc(k); return; } k.kto = t.g.userData.kier; const m = model(t, 0); m.updateMatrixWorld(true); const o = k.n = g.person(k.kto ? { ...k.kto } : someone(Math.random), t.x, t.z, 'Kierowca', k.pieszy ? Wypadki.KIER : ZLY); o.zajety = 1; k.st = 'wysiada'; k.t0 = 0; o.wsi = Wsiad.wysiada(m, o.g, { gotowe: () => { o.wsi = null; o.x = o.g.position.x; o.z = o.g.position.z; o.h = o.rh = o.g.rotation.y; k.st = 'idzie'; k.t0 = 0; } }); if (!o.wsi) { const q = g.push(t.x + Math.cos(t.h) * 1.9, t.z - Math.sin(t.h) * 1.9, .5); o.x = q[0]; o.z = q[1]; k.st = 'idzie'; } return; }
    if (!n || n.wsi) return; const y = World.y(n.x, n.z), idz = (x, z, v) => { const dx = x - n.x, dz = z - n.z, q = Math.hypot(dx, dz); if (q < .3) return true; const r = Math.min(q, v * dt), p = g.push(n.x + dx / q * r, n.z + dz / q * r, .32); n.x = p[0]; n.z = p[1]; n.h = Math.atan2(dx, dz); g.pose(n, v, World.y(n.x, n.z), dt); return false; };
    if (k.st === 'idzie') { const s = Math.sin(t.h), c = Math.cos(t.h), [px, pz] = k.pieszy ? (() => { const a = Math.atan2(n.x - you.x, n.z - you.z); return [you.x + Math.sin(a) * 1.7, you.z + Math.cos(a) * 1.7]; })() : k.pkt ||= (() => { const o = you.car || you, e = Math.sign((o.x - t.x) * s + (o.z - t.z) * c) || 1, L = t.g.userData.len + .8; return [t.x + s * L * e + c * 1.1, t.z + c * L * e - s * 1.1]; })(); if (idz(px, pz, 2.8) || k.t0 > 4) { k.st = 'czeka'; k.t0 = 0; if (k.pieszy) { Wypadki.mow(n, pick(Wypadki.KIER), 3.5); return; } Glosy.mow(n, 'zlosc'); if (k.v > 7) Interwencje.wezwij('kolizja', n.x, n.z); if (D(n) < 30) g.say('Kierowca: „' + pick(ZLY) + '”', 4500); } return; }
    if (k.st === 'czeka' && k.pieszy) { const q = D(n), pisze = k.pisze > g.T; n.h = Math.atan2(you.x - n.x, you.z - n.z); if (you.down && k.t0 > 60) k.t0 = 60; n.u.mina = 'strach'; n.u.minaT = .5; if (!you.down && !you.tum && q > 2.4 && q < 9 && !pisze) { idz(you.x + Math.sin(n.h + Math.PI) * 1.7, you.z + Math.cos(n.h + Math.PI) * 1.7, 2.4); return; } g.pose(n, 0, y, dt, pisze ? 'notuje' : you.down && !Wypadki.pol ? (Ruchy.jest ? 'u_kuca' : 'kneel') : k.t0 % 6 < 2.6 ? 'blaga' : k.t0 % 6 < 4 ? 'glowa' : null); if (q > 45 || k.t0 > 90) { k.st = 'wraca'; k.t0 = 0; } return; }
    if (k.st === 'czeka') { const q = D(n); n.h = q < 16 ? Math.atan2(you.x - n.x, you.z - n.z) : Math.atan2(t.x - n.x, t.z - n.z); g.pose(n, 0, y, dt, k.t0 % 7 < 2.4 ? 'grozi' : k.t0 % 7 < 4 ? 'glowa' : q < 6 ? 'blaga' : null); n.u.mina = 'zly'; n.u.minaT = .5; if (k.t0 > 2 && k.t0 < 2.1 && you.car && q < 20) g.say('Podejdź do kierowcy albo podjedź bliżej i wybierz „Oświadczenie”.', 5000);
      if (q > 52 && !k.ok) { k.ok = 1; Wiedza.zajscie('stluczka', { x: n.x, z: n.z, r: you.car, kto: n }); k.st = 'wraca'; k.t0 = 0; } else if (k.t0 > 75) { k.st = 'wraca'; k.t0 = 0; } return; }
    if (k.st === 'wraca') { const s = Math.sin(t.h), c = Math.cos(t.h); if (idz(t.x + c * 1.9, t.z - s * 1.9, 2.8) || k.t0 > 6) { const m = t.g; k.st = 'wsiada'; m.updateMatrixWorld(true); const go = () => { n.wsi = null; n.g.parent && n.g.parent.remove(n.g); wrocil(k); k.n = null; odpusc(k); }; n.wsi = Wsiad.wsiada(m, n.g, { gotowe: go }); if (!n.wsi) go(); } }
  }
  // auto potrąciło gracza: kierowca wysiada, sprawdza, co się stało, i czeka na decyzję
  function potracil(t, v) { if (kol || !g.traffic.includes(t) || /bus|karetka|policja|straz|tramwaj|traktor/.test(t.kind) || t.g.userData.two || City.state.W || !Silnik.pojazdy.DANE[t.g.userData.car]) return; kol = { t, st: 'staje', t0: 0, v, pieszy: 1 }; t.mad = g.T + 60; }
  const wrocil = k => { model(k.t, 1); if (k.kto) Kier.daj(k.t.g, k.t.g.userData.car, k.kto); }; // za kierownicą siada z powrotem ta sama osoba
  function odpusc(k) { if (k.n) { if (k.n.wsi) Wsiad.przerwij(k.n.wsi); k.n.g.parent && k.n.g.parent.remove(k.n.g); if (g.traffic.includes(k.t)) wrocil(k); } if (!k.t.wrak) { k.t.mad = g.T + 1; k.t.g.userData.warn = 0; } if (kol === k) kol = null; }
  function oswiadczenie() {
    const k = kol; if (!k || k.st !== 'czeka') return; if (k.pieszy) return Wypadki.menu(k); const oc = Warsztat.polisa(), n = Math.min(Life.d.coin, Math.round(4 + k.v * 1.1)), zgoda = (t, o) => { k.ok = 1; k.st = 'wraca'; k.t0 = 0; Snd.get(); City.resp(o); g.say(t, 6000); Life.kit.hud(); };
    K.pie('Stłuczka: co robisz?', [['Spisujemy oświadczenie', () => { if (oc) zgoda('Oświadczenie spisane: kto, gdzie, kiedy i co uszkodzone. Za szkodę zapłaci twoje ubezpieczenie OC.', 3); else { Life.d.coin -= n; zgoda(`Oświadczenie spisane. Nie masz ubezpieczenia OC, więc naprawa kosztuje cię ${K.money(n)}.`, 3); } }, 'go'], ['Przepraszam', () => { Snd.talk && Snd.talk(); City.resp(1); g.say('Kierowca: „Dziękuję, każdemu może się zdarzyć. Spiszmy jeszcze oświadczenie.”', 5000); }], ['To nie moja wina!', () => { Snd.bad(); k.ok = 1; k.st = 'wraca'; k.t0 = 0; City.resp(-2); g.say('Kierowca: „W takim razie dzwonię po policję.”', 4000); po(2.5, () => Street.told('hit', 1)); }]], k.n);
  }

  // ---------- ludzie odskakują przed odbitym albo rozpędzonym autem ----------
  function uniki(dt) {
    const Z = []; for (const b of W()) if (b.r.g.parent && b.v.x * b.v.x + b.v.z * b.v.z > 6) Z.push([b.r, b.v.x, b.v.z]); const r = you.car; if (r && r.b && Math.abs(r.v) > 4) Z.push([r, r.b.v.x, r.b.v.z]); for (const c of City.cops) if (c.pol && !c.no && c.b && Math.abs(c.v) > 5) Z.push([c, c.b.v.x, c.b.v.z]);
    if (Z.length) for (const m of g.ludnosc()) { const n = m.userData.os; if (!n || n === g.hero || n.down || n.tum || n.wsi || n.unik || n.leap > 0 || n.jedzie || n.siedzi) continue; const pie = g.npcs.includes(n) || g.walkers.includes(n); for (const [t, vx, vz] of Z) { if (pie && t === r) continue; const dx = m.position.x - t.x, dz = m.position.z - t.z; if (Math.abs(dx) > 18 || Math.abs(dz) > 18) continue; const v = Math.hypot(vx, vz), fx = vx / v, fz = vz / v, f = dx * fx + dz * fz, e = dx * fz - dz * fx, L = t.g.userData.len || 2; if (f < -.5 || f > L + 1 + v * .75 || Math.abs(e) > (t.g.userData.two ? 1 : 1.9)) continue; const s = Math.sign(e) || 1; if (pie && !n.zb) { n.leap = .62; n.lx = fz * s * 5.4; n.lz = -fx * s * 5.4; } else n.unik = { t: .55, x: fz * s * 5.2, z: -fx * s * 5.2 }; if (n.u) { n.u.wow = 1; setTimeout(() => { n.u.wow = 0; }, 900); } break; } }
    for (const m of g.ludnosc()) { const n = m.userData.os, k = n && n.unik; if (!k) continue; k.t -= dt; const p = g.push(n.x + k.x * dt, n.z + k.z * dt, .4); n.x = p[0]; n.z = p[1]; if (k.t <= 0) n.unik = null; }
  }

  // blacha szoruje po blasze albo po asfalcie: iskry i zgrzyt
  let tarT = 0; function tarcie(x, y, z, v) { if (g.T - tarT < .07) return; tarT = g.T; const d = Math.hypot(x - you.x, z - you.z); if (d > 45) return; for (let i = 0; i < 3; i++) g.puff2(x + rnd(-.2, .2), y, z + rnd(-.2, .2), { vx: rnd(-2.5, 2.5), vz: rnd(-2.5, 2.5), vy: rnd(.8, 3), g: 9, s: rnd(.05, .11), grow: 0, life: rnd(.25, .6), c: pick(['#ffe38a', '#ffb52e', '#fff6d8']), a: 1 }); Snd.zgrzyt && Snd.zgrzyt(Math.min(1, v / 14) * g.volOf(x, z, 45), g.panOf(x, z)); }

  // ---------- co klatkę ----------
  function tick(dt) {
    if (pod) { pod.t += dt; const k = pod.t; pod.m.scale.setScalar(k < .08 ? .05 + k / .08 : k < 1.6 ? 1.05 : Math.max(.02, 1.05 - (k - 1.6) * .7)); if (k > 3 || !pod.m.parent) { pod.m.parent && pod.m.parent.remove(pod.m); pod = null; } }
    for (const b of you.car && you.car.b ? [...W(), you.car.b] : W()) if (b.dotyk && (b.lezy || b.styk < 2) && D(b.r) < 45) { const v = Math.hypot(b.v.x, b.v.z); if (v > 2.5) tarcie(b.p.x, b.gleba + .1, b.p.z, v); }
    for (const m of ZN().ranne) { const u = m.userData, w = u.lod && u.lod.wl; if (!w || !w.drz || !u.drz || Wsiad.L.some(e => e.g === m)) continue; const v = u.vsw ? 1 : 0; for (const i of [0, 1]) if (w.drz[i]) u.drz[i].rotation.y = (i ? 1 : -1) * (.1 + v * .16 * Math.abs(Math.sin(u.spin * .55 + i))); }
    for (let i = spadli.length - 1; i >= 0; i--) if (spada(spadli[i], dt)) spadli.splice(i, 1); for (const t of g.traffic) if (t.jez) jezdziec(t, dt); if (Street.tail && Street.tail.jez) jezdziec(Street.tail, dt); for (let i = potem.length - 1; i >= 0; i--) if ((potem[i][0] -= dt) < 0) potem.splice(i, 1)[0][1](); if (kol) stluczka(dt); uniki(dt);
    // odbite auta niszczą płoty, znaki i latarnie, a rozbite dymią
    for (const b of W()) { const t = b.r; if (t === you.car || g.traffic.includes(t) || D(t) > 95) continue; if (b.v.lengthSq() > 1) { ZN().taran(t, b, dt); if (D(t) < 60) Silnik.rzeczy.auto(t.x, t.gy, t.z, t.h, b.v.x, b.v.z, t.g.userData.two ? .4 : .95, t.g.userData.len, 0, b); } }
    if ((znakT -= dt) < 0) { znakT = .16; for (const t of [...g.traffic, ...City.cops, ...Street.solids]) if ((t.hp ?? 100) < 45 && t.g && t.g.visible && D(t) < 60 && Math.random() < (t.hp <= 0 ? .9 : .4)) { const u = t.g.userData; Ogien.dym(t.x + Math.sin(t.h) * u.len * .7 + rnd(-.3, .3), (t.gy ?? t.g.position.y) + 1.15, t.z + Math.cos(t.h) * u.len * .7 + rnd(-.3, .3), { s: .35, c: t.hp <= 0 ? '#4a4644' : '#c9c7c9', a: .5, life: rnd(1.3, 2.3) }); } }
    for (const r of g.rides) if (r.lezy && !wolny(r) && !r.pod) { const e = r.lp ||= [r.x, r.z]; if (Math.hypot(r.x - e[0], r.z - e[1]) > .5 || r === you.car) { r.lp = null; stawia(r); } } else if (!r.lezy) r.lp = null; else r.lp = null;
  }
  // punkty trasy, które zostały za autem, już się nie liczą, więc nikt nie zawraca na środku drogi
  function trasa(t) { const s = Math.sin(t.h), c = Math.cos(t.h), tyl = q => (q[0] - t.x) * s + (q[1] - t.z) * c < 1 && Math.hypot(q[0] - t.x, q[1] - t.z) < 60; if (t.rover) while (t.p.length > 2 && tyl(t.p[0])) t.p.shift(); else for (let i = 0; i < 14 && tyl(t.p[(t.i + 1) % t.p.length]); i++) t.i = (t.i + 1) % t.p.length; }
  // pojazd stanął: wraca pod opiekę tej części gry, która nim kieruje
  function stanal(t) { t.v = t.sl = 0; if (t.lezy) { if (g.rides.includes(t)) City.parked(t); else if (g.traffic.includes(t)) trasa(t); return; } if (g.traffic.includes(t)) { g.bezsil(t); t.g.rotation.set(0, t.h, 0); t.kx = t.kz = 0; t.mad = Math.max(t.mad || 0, g.T + 2); trasa(t); } else if (g.rides.includes(t)) City.parked(t); else { g.bezsil(t); t.g.rotation.reorder('YXZ'); t.y = undefined; } }
  function nearby() { const L = []; if (kol && kol.st === 'czeka' && kol.n && !kol.ok) { const q = D(kol.n); if (q < (you.car ? 8 : 3.4)) L.push([kol.pieszy ? -3 : you.car ? -2 : q - 2.5, kol.pieszy ? 'Rozmawiaj' : 'Oświadczenie', oswiadczenie]); } return L; }
  function init(G) { g = G; you = G.you; K = Life.kit; Silnik.on('zderzenie', zderzenie); Silnik.on('otarcie', e => tarcie(e.x, e.y, e.z, e.sila)); Silnik.on('przewrocony', e => { const t = e.r; if (t === you.car) return; if (t.g.userData.rider) zrzuc(t, t.b.v.x * .4, t.b.v.z * .4, Math.max(3, e.sila)); if (D(t) < 40) Snd.crash(3); }); }
  return { init, tick, potracil, stanal, podnies, pusc, ratuj, stawia, zrzuc, zapomnij, obok, nearby, rani, para, get kol() { return kol; }, spadli, clear() { potem.length = 0; for (const e of [...spadli]) zapomnij(e.n); if (kol) odpusc(kol); } };
})();
