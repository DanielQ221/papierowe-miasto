// Cztery pory roku: barwią świat, zmieniają pogodę, trawę, przyczepność kół i wzrost roślin.
// Barwy liczą materiały (Tex.pora = ile jest wiosny, lata, jesieni i zimy), więc zmiana jest płynna i nic nie trzeba budować od nowa.
const Pory = (() => {
  const L = ['wiosna', 'lato', 'jesien', 'zima'], N = { wiosna: 'Wiosna', lato: 'Lato', jesien: 'Jesień', zima: 'Zima' }, CZAS = [2, 5, 10, 15, 20, 30, 45, 60];
  const OPIS = { wiosna: 'Kwitną drzewa, rośliny rosną szybciej, czasem popada.', lato: 'Zielono i słonecznie.', jesien: 'Złote liście, deszcz i śliska jezdnia.', zima: 'Śnieg na dachach i trawie. Auta wolniej hamują.' };
  let g = null, K = null, s = null, W = [0, 1, 0, 0], T0 = 0, zapT = 0, stara = '';
  const teraz = () => s && !Ventura.wlaczone ? s.p : 'lato'; // w San Ventura zawsze jest ciepło i słonecznie
  function zapisz() { g.ls.set('pora', JSON.stringify(s)); }
  function wczytaj() { let q = null; try { q = JSON.parse(g.ls.get('pora', 'null')); } catch { } s = { p: 'lato', t: 0, auto: 1, d: {}, ...(q || {}) }; if (!L.includes(s.p)) s.p = 'lato'; for (const k of L) if (!(s.d[k] >= 1 && s.d[k] <= 600)) s.d[k] = 15; W = L.map(k => +(k === s.p)); stara = s.p; daj(1); }
  function daj(k) { const w = Life.inside, p6 = teraz(); let ch = 0; L.forEach((n, i) => { const c = +(n === p6); if (Math.abs(c - W[i]) > .001) { W[i] += Math.sign(c - W[i]) * Math.min(Math.abs(c - W[i]), k); ch = 1; } }); w ? Tex.pora.value.set(0, 1, 0, 0) : Tex.pora.value.set(...W); if (ch) World.trawa(); }
  function ustaw(p, cicho) { if (!L.includes(p)) return; s.p = p; s.t = 0; if (Poz.w.pogtr === 'dyn') Pogoda.ustaw('slonce', 14); zapisz(); g.skyNow(); World.trawa(); if (!cicho) { Snd.magic(); g.say({ wiosna: 'Przyszła wiosna! Drzewa kwitną.', lato: 'Zaczęło się lato!', jesien: 'Nadeszła jesień. Liście robią się złote.', zima: 'Zima! Uważaj, na drodze jest ślisko.' }[p], 4500); } }
  function tick(dt) {
    if (!s) return; if (s.auto && !g.open) { s.t += dt; if (s.t > s.d[s.p] * 60) ustaw(L[(L.indexOf(s.p) + 1) % 4]); } daj(dt / 7); if ((zapT += dt) > 20) { zapT = 0; zapisz(); }
    Pogoda.tick(dt);
    if (teraz() === 'zima' && !Life.inside && !g.you.car && (T0 -= dt) < 0) { T0 = 2.6; const y = g.you; g.puff.add(y.x + Math.sin(y.h) * .5, (y.sy || 0) + 1.65, y.z + Math.cos(y.h) * .5, { vx: Math.sin(y.h) * .5, vz: Math.cos(y.h) * .5, vy: .25, s: .16, grow: .35, life: .9, c: '#ffffff', a: .55 }); }
  }
  // okno: która pora teraz i ile trwa każda z nich
  function menu() {
    const b = K.win('Pory roku'), G = K.el('div', 'list'), zost = Math.max(0, Math.ceil(s.d[s.p] - s.t / 60)); b.append(K.el('p', '', s.auto ? `Teraz: ${N[s.p]}. Następna pora za około ${zost} min gry.` : `Teraz: ${N[s.p]}. Zostaje na stałe, dopóki jej nie zmienisz.`));
    const r = K.el('div', 'opt'); for (const [v, t] of [[1, 'Zmieniają się same'], [0, 'Jedna na stałe']]) { const x = K.btn(t, () => { s.auto = v; zapisz(); menu(); }); x.setAttribute('aria-pressed', !!s.auto === !!v); r.append(x); } b.append(r, G);
    for (const k of L) { const q = K.el('div'), o = K.el('div'), c = K.el('div', 'opt'), i = CZAS.reduce((a, v, j) => Math.abs(v - s.d[k]) < Math.abs(CZAS[a] - s.d[k]) ? j : a, 0), zm = n => { s.d[k] = CZAS[Math.max(0, Math.min(CZAS.length - 1, i + n))]; zapisz(); menu(); }; o.append(K.el('b', '', N[k] + (k === s.p ? ' · teraz' : '')), K.el('span', '', `${OPIS[k]} Trwa ${s.d[k]} min.`)); const m = K.btn('Krócej', () => zm(-1)), p = K.btn('Dłużej', () => zm(1)), u = K.btn('Ustaw', () => { ustaw(k); menu(); }, k === s.p ? 'alt' : 'go'); m.disabled = !i; p.disabled = i === CZAS.length - 1; u.disabled = k === s.p; c.append(m, p, u); q.className = 'kol'; q.append(o, c); G.append(q); }
  }
  return { L, N, wczytaj, zapisz, init(G) { g = G; K = Life.kit; wczytaj(); Pogoda.init(G); G.$('bPora').onclick = menu; }, tick, ustaw, menu, odswiez: () => { if (s) daj(1); }, get p() { return teraz(); }, get nazwa() { return N[teraz()]; }, get pogoda() { return Pogoda.rodzaj; }, set pogoda(v) { Pogoda.ustaw(v === 'rain' ? 'deszcz' : v === 'snow' ? 'snieg' : 'slonce', 60); if (v) { Pogoda.s.chm = .95; Pogoda.s.opad = .6; if (v === 'snow') Pogoda.s.temp = -4; } else Pogoda.s.opad = 0; Pogoda.tick(.001); g.skyNow(); }, get zima() { return teraz() === 'zima'; }, get s() { return s; },
    // jak szybko rosną rośliny i jak trzymają opony
    get wzrost() { return { wiosna: 1.5, lato: 1, jesien: .7, zima: .4 }[teraz()]; }, get chwyt() { return Pogoda.chwyt(); },
    trawa(c) { const q = Pory._c ||= new THREE.Color(); if (W[2] > .01) c.lerp(q.set('#cf9f3e'), W[2] * .72); if (W[0] > .01) c.lerp(q.set('#8fdc5e'), W[0] * .45); return c; }, get snieg() { return W[3]; } };
})();
