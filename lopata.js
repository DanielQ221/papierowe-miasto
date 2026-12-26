// Kopanie gdzie się chce. Łopata zabiera prawdziwą objętość ziemi, kopiec rośnie obok, a zasypywanie bierze ziemię z kopca.
// Beton i asfalt trzeba najpierw rozbić: kilofem albo młotem udarowym na baterię.
const Lopata = (() => {
  const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.random() * l.length | 0], TH = window.THREE;
  let g = null, you = null, S = null, K = null, tr = null, kolo = null, saveT = 0, uiT = 0, seria = 0; const leje = [], NA = { szpadel: 'Łopata', kilof: 'Kilof', mlot: 'Młot udarowy' }, c = () => Life.d && Life.d.city, Y = (x, z) => World.y(x, z);
  // 0 miękko, 1 beton, 2 asfalt
  const twardo = (x, z) => { const d = Road.at(x, z).d; return d < 5.1 ? 2 : d < 7.2 ? 1 : g.miekko && !g.miekko(x, z) ? 1 : 0; };
  const typ = (x, z) => { const s = World.surf(x, z); return s === 'sand' ? 'piasek' : s === 'snow' || s === 'ice' ? 'snieg' : 'trawa'; };
  const pole = (x, z) => Ziemia.wolne(x, z, { typ: typ(x, z), twardo: [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].some(([a, b]) => twardo(x + a, z + b)) || Road.at(x, z).d < 16 || g.wCentrum(x, z) ? twardo : null });
  const jest = (x, z) => Ziemia.POLA.find(p => p.wol && Math.abs(p.x - x) < p.sz / 2 - .3 && Math.abs(p.z - z) < p.dl / 2 - .3);
  const tw = (x, z) => { const p = jest(x, z); return p ? (p.T ? p.twardy(x, z) > 0 : false) : !!twardo(x, z); };
  const cel = (d = .66) => [you.x + Math.sin(you.h) * d, you.z + Math.cos(you.h) * d];
  function zakaz(x, z) {
    if (World.wet(x, z) || g.deck(x, z)) return 'W wodzie i na moście nie da się kopać.'; if (Ziemia.POLA.some(p => !p.wol && Math.abs(p.x - x) < p.sz / 2 + .4 && Math.abs(p.z - z) < p.dl / 2 + .4)) return 'Tu jest już ogródek albo inna robota.';
    const L = g.lists(x, z); if (L.solid.some(s => Math.abs(x - s.x) < s.a + .35 && Math.abs(z - s.z) < s.b + .35) || L.round.some(s => Math.hypot(x - s.x, z - s.z) < s.r + .3)) return 'Coś tu stoi. Odsuń się kawałek.'; if (Bud.B.length && Bud.bryly(x, z).some(q => Silnik.bryly.kolo(q, x, z, .3))) return 'Tu stoi budowla.'; return '';
  }

  // ---------- co się sypie ----------
  const kolor = new (TH ? TH.Color : Object)(); function barwa(p, x, z, gl) { const [a, b] = p.lok(x, z), i = Math.round((a + p.sz / 2) / Ziemia.K), j = Math.round((b + p.dl / 2) / Ziemia.K), t = p.R && p.R[j * p.n + i] ? p.R[j * p.n + i] === 3 ? 'piasek' : 'bruk' : p.typ; return '#' + Ziemia.warstwa(t, gl, kolor).getHexString(); }
  const grudki = (x, y, z, n, col, o = {}) => { for (let i = 0; i < n; i++) g.puff.add(x + rnd(-.14, .14), y + rnd(0, .1), z + rnd(-.14, .14), { vx: (o.vx || 0) + rnd(-.7, .7), vz: (o.vz || 0) + rnd(-.7, .7), vy: (o.vy ?? 1.2) * rnd(.6, 1.3), g: 9, s: rnd(.05, .15), grow: 0, life: o.life || rnd(.35, .6), c: i % 3 ? col : '#' + kolor.set(col).multiplyScalar(.8).getHexString() }); };
  // garść ziemi w locie: kopiec rośnie dopiero, gdy na niego spadnie
  function lej(x, z, v, col, gl, y0) { leje.push({ x, z, v, v0: v, t: -.26, gl, col }); const h = you.h, sx = you.x + Math.sin(h) * .5, sz = you.z + Math.cos(h) * .5, T0 = .42, y1 = Y(x, z) + Ziemia.h(x, z); y0 ??= (you.sy || 0) + .75; const vx = (x - sx) / T0, vz = (z - sz) / T0, vy = (y1 - y0) / T0 + 4.5 * T0; for (let i = 0; i < 16; i++) { const q = rnd(.7, 1.12); g.puff.add(sx + rnd(-.12, .12), y0 + rnd(-.1, .12), sz + rnd(-.12, .12), { vx: vx * q + rnd(-.3, .3), vz: vz * q + rnd(-.3, .3), vy: vy * rnd(.85, 1.1), g: 9, s: rnd(.06, .17), grow: 0, life: T0 * rnd(.9, 1.15), c: col }); } }
  function sypia(dt) { for (let i = leje.length - 1; i >= 0; i--) { const q = leje[i]; q.t += dt; if (q.t < 0) continue; if (!q.s) { q.s = 1; const d = Math.hypot(q.x - you.x, q.z - you.z); Snd.piach(Math.max(.2, 1 - d / 30), g.panOf(q.x, q.z)); g.dust(q.x, Y(q.x, q.z) + Math.max(0, Ziemia.h(q.x, q.z)), q.z, q.col, 2, .5); } const p = jest(q.x, q.z); if (!p) { leje.splice(i, 1); continue; } const [a, b] = p.lok(q.x, q.z), w = Math.min(q.v, q.v0 * dt / .3); q.v -= w; p.syp(clamp(a, -p.sz / 2 + .5, p.sz / 2 - .5), clamp(b, -p.dl / 2 + .5, p.dl / 2 - .5), w, .55, q.gl); if (q.v < 1e-4) leje.splice(i, 1); } }
  // dokąd rzucić: na lewo, a z głębokiego dołu na brzeg
  function zrzut() { const L = [PI / 2, PI / 2 + .5, PI / 2 - .5, -PI / 2, PI, -PI / 2 - .5]; for (const q of [1.15, 1.6, 2.1, 2.7]) for (const a of L) { const x = you.x + Math.sin(you.h + a) * q, z = you.z + Math.cos(you.h + a) * q, h = Ziemia.h(x, z); if (h > -.16 && h < .75 && !zakaz(x, z)) { pole(x, z); return [x, z]; } } return [you.x + Math.cos(you.h) * 1.2, you.z - Math.sin(you.h) * 1.2]; }

  // ---------- łopata ----------
  const ZNAL = [['Stara moneta', 6], ['Bursztyn', 14], ['Kość dinozaura', 22], ['Butelka z listem', 18], ['Zgubiony kluczyk', 5], ['Kryształ górski', 16], ['Stara podkowa', 9]];
  const robi = (n, o) => Prace.zacznij({ n, x: you.x, z: you.z, h: you.h, zostaw: 1, stop: () => { seria = 0; Prace.naLopacie(0); if (tr) tr.v = 0; }, ...o });
  function kop(ile = 3) {
    const [x, z] = cel(), bl = zakaz(x, z); if (bl) return g.say(bl, 2500); if (tw(x, z)) return tr.n === 'szpadel' ? wybor() : kuj(); if (tr.n !== 'szpadel') zmien('szpadel'); const p = pole(x, z); if (!p) return g.say('Ten dół jest już ogromny. Zacznij nowy kawałek dalej.', 3000);
    if (p.y(x, z) <= p.min + .12) return g.say('Głębiej się nie da. Tu zaczyna się skała.', 2800); let gl = 0, vol = 0, col = '#7a5236', gdzie = null;
    robi('kop', { ile, szyb: 1.15, zd: e => {
      const q = jest(x, z); if (!q) return; const [a, b] = q.lok(x, z), h0 = q.y(x, z); if (e === 'wbij') { Snd.szpadel(1); grudki(x, Y(x, z) + h0 + .05, z, 4, barwa(q, x, z, Math.max(0, -h0)), { vy: .8 }); }
      if (e === 'nabierz') { gl = Math.max(0, -h0); col = barwa(q, x, z, h0 > .05 ? .5 : gl + .1); vol = q.kop(a, b, .62, .27); Prace.naLopacie(vol > .01); grudki(x, Y(x, z) + h0 + .1, z, 6, col); if (gl > .5 && Math.random() < .045) { const w = pick(ZNAL); setTimeout(() => { K.pay(w[1]); Snd.chest(); g.spark(x, Y(x, z) + h0 + .4, z, 14); g.say(`${w[0]}! Znalezisko warte ${K.money(w[1])}.`, 4000); }, 350); } }
      if (e === 'wysyp') { Prace.naLopacie(0); if (vol > .005) { gdzie = zrzut(); lej(gdzie[0], gdzie[1], vol * 1.05, col, gl); } }
    }, po: () => { K.xp && K.xp('ogrod', .15); zapisz(); } });
  }
  // ---------- zasypywanie ----------
  const znajdz = (r, zn) => { let b = null; for (const p of Ziemia.POLA) if (p.wol && Math.abs(p.x - you.x) < p.sz / 2 + r && Math.abs(p.z - you.z) < p.dl / 2 + r) { const q = p.skrajny(you.x, you.z, r, zn); if (q && Math.abs(q.h) > (zn > 0 ? .05 : .07) && (!b || q.h * zn > b.h * zn)) b = q; } return b; };
  const stan = (q, d) => { const h = Math.atan2(q.x - you.x, q.z - you.z), dl = Math.hypot(q.x - you.x, q.z - you.z); let x = q.x - Math.sin(h) * d, z = q.z - Math.cos(h) * d; if (dl < .15 || !g.free(x, z, .32)) { x = you.x; z = you.z; } return { x, z, h: dl < .15 ? you.h : Math.atan2(q.x - x, q.z - z) }; };
  function zasyp(n = 10) {
    if (!tr || Prace.robi) return; if (tr.n !== 'szpadel') zmien('szpadel'); const dol = znajdz(4.2, -1); if (!dol) { seria = 0; return g.say('Nie ma tu dołu do zasypania.', 2400); } const kup = znajdz(5.2, 1); if (!kup) { seria = 0; return g.say('W pobliżu nie ma już ziemi na kopcu.', 2600); }
    let v = 0, gl = .4, col = '#8a5f3e'; seria = n; const s1 = stan(kup, .92); robi('nabierz', { ...s1, ile: 1, szyb: 1.35, zd: e => { if (e !== 'nabierz') return; const p = jest(kup.x, kup.z); if (!p) return; const [a, b] = p.lok(kup.x, kup.z); col = barwa(p, kup.x, kup.z, .5); v = p.bierz(a, b, 1, .2); Snd.szpadel(.7); Prace.naLopacie(v > .004); tr && (tr.v = v); grudki(kup.x, Y(kup.x, kup.z) + kup.h, kup.z, 5, col); },
      po: () => { if (!tr) return; const d2 = znajdz(5.5, -1) || dol, s2 = stan(d2, 1); robi('sypnij', { ...s2, ile: 1, szyb: 1.35, pelna: 1, zd: e => { if (e !== 'wysyp') return; Prace.naLopacie(0); tr && (tr.v = 0); if (v > .003) lej(d2.x, d2.z, v, col, gl); }, po: () => { zapisz(); if (tr && seria > 1 && znajdz(4.2, -1) && znajdz(5.2, 1)) zasyp(seria - 1); else { seria = 0; if (!znajdz(4.2, -1)) { K.toast('Dół zasypany'); Snd.get(); wyrownaj(); } } } }); } });
  }
  function ubij() { if (!tr || Prace.robi) return; if (tr.n !== 'szpadel') zmien('szpadel'); const [x, z] = cel(.86); robi('klep', { ile: 2, szyb: 1.2, zd: e => { if (e !== 'klep') return; Snd.ubij(1); const p = jest(x, z); g.dust(x, Y(x, z) + Math.max(0, Ziemia.h(x, z)), z, '#b08a62', 3, .5); if (p) { const [a, b] = p.lok(x, z); p.ubij(a, b, .75); } }, po: zapisz }); }
  // prawie równe pole znika, a trawa wraca
  function wyrownaj() { for (const p of [...Ziemia.POLA]) if (p.wol && !(p.R && p.R.some((r, i) => r && !p.T[i])) && !p.H.some(h => Math.abs(h) > .055) && !leje.length) p.usun(); }

  // ---------- beton ----------
  function wybor(po) { const M = moc(); K.pie('Tu jest twardo. Czym rozbijasz?', [['Kilof', () => { zmien('kilof'); (po || kuj)(); }, 'go'], [`Młot udarowy (bateria ${Math.round(M.bat)}%)`, () => { zmien('mlot'); (po || kuj)(); }, 'go'], ['Nic', () => { }]]); }
  const moc = () => { const q = c() || {}; return q.mlot ||= { bat: 100 }; };
  const odlamki = (x, z, n, r) => { const col = r === 2 ? '#5a5962' : '#b9b1a4'; grudki(x, Y(x, z) + .08, z, n, col, { vy: 2.4, life: .5 }); };
  function kuj() {
    const [x, z] = cel(tr.n === 'mlot' ? .5 : .72), bl = zakaz(x, z); if (bl) return g.say(bl, 2500); const p = pole(x, z); if (!p) return; const M = moc(); if (tr.n === 'mlot' && M.bat <= 0) return bateria();
    const mlot = tr.n === 'mlot'; robi(mlot ? 'mlot' : 'kilof', { ile: mlot ? 7 : 3, szyb: mlot ? 1 : 1.1, zd: (e, i) => { const q = jest(x, z); if (q) cios(q, x, z, e, i, twardo(x, z)); }, po: () => { zapisz(); if (!tw(x, z)) { K.toast('Nawierzchnia rozbita. Teraz łopata.'); zmien('szpadel'); } } });
  }
  // jedno uderzenie w beton: pęknięcie, odłamki, pył i dźwięk; młot zużywa baterię
  function cios(q, x, z, e, i, rr) {
      const M = moc(), [a, b] = q.lok(x, z); if (e === 'kuj') { Snd.kilof(1); const n = q.kuj(a, b, .42, .5); g.spark(x, Y(x, z) + .1, z, 3); odlamki(x, z, 7, rr); g.dust(x, Y(x, z) + .1, z, '#d8d2c8', 3, .6); g.trzes && g.trzes(.1); if (n > 5) Snd.lamie('skorupy', .7, 0, 7); }
      if (e === 'udar') { Snd.udar(.26, 1); M.bat = Math.max(0, M.bat - .8); const an = i * 1.9, n = q.kuj(a + Math.cos(an) * .22, b + Math.sin(an) * .22, .5, .3); odlamki(x, z, 3, rr); g.dust(x, Y(x, z) + .05, z, '#d8d2c8', 2, .7); g.trzes && g.trzes(.05); if (n > 4) Snd.lamie('skorupy', .5, 0, 5); if (M.bat <= 0) { setTimeout(() => { if (!tr) { M.bat = 100; g.say('Bateria się skończyła, więc zakładasz naładowaną.', 2600); return; } if (Prace.robi) Prace.przerwij(); g.say('Bateria się skończyła. Załóż naładowaną.', 3000); }, 0); } }
  }
  function bateria() { if (tr.n !== 'mlot') zmien('mlot'); robi('bateria', { ile: 1, zd: e => { if (e === 'klik') Snd.click(); }, po: () => { moc().bat = 100; Snd.magic && Snd.beep(); K.toast('Bateria pełna'); pasek(); zapisz(); } }); }

  // ---------- w rękach ----------
  function start(n = 'szpadel') { if (you.car) return g.say('Najpierw wysiądź z auta.', 2500); if (Life.inside) return g.say('Kopać można tylko na dworze.', 2500); if (g.hero.u.kind !== 'human') return g.say('Do kopania potrzebne są ręce. Zmień postać.', 3000); Bud.koniec(); g.hide(); tr = { n, v: 0 }; g.$('kop').hidden = false; Narz.daj(g.hero.g, n); if (!kolo) { kolo = new TH.Mesh(new TH.RingGeometry(.36, .47, 28).rotateX(-PI / 2), new TH.MeshBasicMaterial({ transparent: true, opacity: .85, depthWrite: false, depthTest: false })); kolo.renderOrder = 6; S.add(kolo); } pasek(); g.say('Kop, gdzie chcesz. Na betonie wybierzesz kilof albo młot. „Zasyp” wrzuca ziemię z powrotem.', 5200); Stroj.praca('kopanie'); }
  function zmien(n) { if (!tr) return; if (Prace.robi) Prace.przerwij(); tr.n = n; tr.v = 0; Prace.naLopacie(0); Narz.daj(g.hero.g, n); Snd.click(); pasek(); }
  function koniec() { if (!tr) return; tr = null; seria = 0; g.$('kop').hidden = true; if (kolo) kolo.visible = false; if (Prace.robi) Prace.przerwij(); if (g.hero.u.kind === 'human' && !Prace.nosi) Narz.pusc(g.hero.g); zapisz(); }
  function pasek() { if (!tr) return; const $ = g.$, [x, z] = cel(), h = Ziemia.h(x, z), t = tw(x, z) ? (twardo(x, z) === 2 ? 'Asfalt' : 'Beton') : { sand: 'Piasek', snow: 'Śnieg i ziemia', ice: 'Lód' }[World.surf(x, z)] || 'Ziemia', o = h < -.04 ? `, dół ${(-h).toFixed(1).replace('.', ',')} m` : h > .06 ? `, kopiec ${h.toFixed(1).replace('.', ',')} m` : '', b = tr.n === 'mlot' ? ` · bateria ${Math.round(moc().bat)}%` : '', s = t + o + b; if ($('kopT').textContent !== s) $('kopT').textContent = s; if ($('kopN').textContent !== NA[tr.n]) $('kopN').textContent = NA[tr.n]; $('kopB').hidden = tr.n !== 'mlot' || moc().bat > 60; }
  function chod(u, dt, v) { if (!tr || you.car || Life.inside) return false; return Narz.chodZ(u, g.hero.g, tr.n, dt, v, tr.v > 0); }
  function nearby() { if (!tr || Prace.robi || you.car) return []; const [x, z] = cel(); return [[-7, tw(x, z) ? tr.n === 'szpadel' ? 'Rozbij' : 'Kuj' : 'Kop', () => kop()]]; }

  // ---------- czas ----------
  let dz = []; function tick(dt) {
    sypia(dt); if (tr) { if (you.car || Life.inside || you.down || you.tum || you.sky) koniec(); else { const [x, z] = cel(tr.n === 'mlot' ? .5 : .66); kolo.visible = !Prace.robi; if (kolo.visible) { kolo.position.set(x, Y(x, z) + Ziemia.h(x, z) + .05, z); kolo.material.color.set(zakaz(x, z) ? 0xe5483a : tw(x, z) ? 0xffc93c : 0x5fd06a); } if ((uiT -= dt) < 0) { uiT = .2; pasek(); } } }
    if ((saveT -= dt) < 0) { // dziury w jezdni: omijają je auta, a po czasie naprawiają drogowcy
      saveT = 1; dz = []; for (const p of [...Ziemia.POLA]) { if (!p.wol || !p.R) continue; let n = 0, X = 0, Z = 0, r = 0; const L = []; for (let k = 0; k < p.H.length; k++) if (p.R[k] === 2 && (p.H[k] < -.15 || p.H[k] > .15)) { const q = p.sw(k % p.n * Ziemia.K - p.sz / 2, (k / p.n | 0) * Ziemia.K - p.dl / 2); L.push(q); X += q[0]; Z += q[1]; n++; } if (n > 3) { X /= n; Z /= n; for (const q of L) r = Math.max(r, Math.hypot(q[0] - X, q[1] - Z)); dz.push({ x: X, z: Z, len: r + .4, stat: 1 }); } const d = Math.hypot(p.x - you.x, p.z - you.z); if (n > 3 && d > 55) { p.t0 = (p.t0 || 0) + 1; if (p.t0 > 150) { p.usun(); zapisz(); } } else p.t0 = 0; }
      const m = c() && c().mlot; if (m && m.bat < 100 && !(tr && tr.n === 'mlot')) m.bat = Math.min(100, m.bat + .5); }
  }
  // ---------- zapis: wysokości co 2,5 cm i to, co zostało z betonu ----------
  const NAJ = 10; let zapT = 0; function zapisz() { clearTimeout(zapT); zapT = setTimeout(() => { const q = c(); if (!q || !g) return; const L = Ziemia.POLA.filter(p => p.wol && p.H.some(h => Math.abs(h) > .03)).slice(-NAJ); q.kop = L.map(p => [p.x, p.z, p.sz, p.dl, p.typ, String.fromCharCode(...Array.from(p.H, h => 260 + Math.round(clamp(h, -2.5, 2.4) * 40))), p.T ? Array.from(p.T, t => Math.round(clamp(t, 0, 1) * 9)).join('') : '']); K.save(); }, 900); }
  function wczytaj() { koniec(); leje.length = 0; for (const p of [...Ziemia.POLA]) if (p.wol) p.usun(); for (const q of (c() && c().kop) || []) try { const p = new Ziemia.Pole(q[0], q[1], 0, q[2], q[3], { wol: 1, min: -2.4, typ: q[4], twardo: q[6] ? twardo : null }); for (let i = 0; i < p.H.length && i < q[5].length; i++) { const h = (q[5].charCodeAt(i) - 260) / 40; p.H[i] = Math.abs(h) < .013 ? 0 : h; p.G[i] = .45; if (p.T && p.R[i]) p.T[i] = +q[6][i] / 9; } p.zm = 1; } catch (e) { console.warn(e); } }
  return {
    init(G) { g = G; you = G.you; S = G.S; K = Life.kit; const $ = G.$, on = (i, f) => { $(i).onclick = () => { $(i).blur(); f(); }; }; on('kopN', () => K.pie('Co bierzesz do ręki?', [['Łopata', () => zmien('szpadel'), 'go'], ['Kilof', () => zmien('kilof'), 'go'], [`Młot udarowy (bateria ${Math.round(moc().bat)}%)`, () => zmien('mlot'), 'go']])); on('kopZ', () => zasyp()); on('kopU', ubij); on('kopB', bateria); on('kopK', koniec); },
    start, koniec, cios, zmien, kop, zasyp, ubij, kuj, wybor, bateria, moc, lej, grudki, barwa, twardo, pole, tw, cel, chod, nearby, tick, wczytaj, zapisz, wyrownaj, get on() { return !!tr; }, get niesie() { return !!tr && tr.v > 0; }, get dziury() { return dz; }, get tr() { return tr; }, NA
  };
})();
