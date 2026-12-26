// Silnik gry, część 11: nawierzchnie. Każde koło sprawdza, po czym się toczy, więc dwa koła na trawie ściągają auto z asfaltu.
// Nową nawierzchnię dodaje się jednym wpisem w T; gra podaje jej nazwę w env.nawierzchnia(x, z), a pogodę w env.pogoda().
Silnik.nawierzchnie = (() => {
  // chwyt: jak trzymają opony, opor: ile hamuje, wyb: wysokość nierówności w metrach, cap: rozsądna prędkość dla łatwego prowadzenia (km/h)
  // slad: kolor i moc kolein, kurz: co leci spod kół, ile, dz: [jasność, głośność] toczenia
  const T = {
    road: { n: 'asfalt', chwyt: 1, opor: 0, wyb: 0, cap: 999, dz: [1, 1] },
    dirt: { n: 'droga polna', chwyt: .8, opor: .045, wyb: .03, cap: 70, slad: [.3, .19, .09, .22], kurz: '#d2b88c', ile: 1.5, dz: [1.5, 2.1], twarda: 1 },
    grass: { n: 'trawa', chwyt: .64, opor: .2, wyb: .042, cap: 45, slad: [.22, .17, .05, .3], kurz: '#b9cf86', ile: .6, dz: [.8, 1.7] },
    sand: { n: 'piasek', chwyt: .52, opor: .42, wyb: .034, cap: 38, slad: [.36, .22, .08, .32], kurz: '#f3dfa6', ile: 1.7, dz: [2.2, 1.9] },
    snow: { n: 'śnieg', chwyt: .42, opor: .24, wyb: .024, cap: 40, slad: [.2, .28, .42, .3], kurz: '#ffffff', ile: 1.3, dz: [1.9, 1.5] },
    mud: { n: 'błoto', chwyt: .4, opor: .33, wyb: .04, cap: 34, slad: [.16, .09, .03, .5], kurz: '#7a5637', ile: 1, bryzg: 1, dz: [.6, 2.4] },
    ice: { n: 'lód', chwyt: .13, opor: 0, wyb: 0, cap: 24, dz: [2.6, .5], twarda: 1 },
    water: { n: 'woda', chwyt: .4, opor: .9, wyb: .02, cap: 14, dz: [.7, 1.4] },
  };
  // jak pojazd radzi sobie poza asfaltem: 1 terenówka, 0 zwykłe auto, poniżej zera niskie albo ciężkie
  const TEREN = { jeep: 1, pickup: .85, policjasuv: .9, suv: .65, traktor: 1.2, koparka: 1.2, wywrotka: .5, gruszka: .45, motocykl: .2, policjamoto: .2, motor: .05, rower: .6, sport: -.5, bus: -.35, straz: .1, van: -.1 };
  const teren = u => TEREN[u.car || u.kind] ?? (u.spec && u.spec.teren || 0);
  const mokro = { dirt: 'mud', grass: 'mud' }; let desz = 0, asf = 1; // asf: przyczepność asfaltu przy tej pogodzie
  // po czym toczy się koło w tym miejscu
  function pod(x, z) { const e = Silnik.env, k = e.nawierzchnia ? e.nawierzchnia(x, z) : 'road'; return T[desz && mokro[k] || k] ? desz && mokro[k] || k : 'grass'; }
  const chwyt = (k, t) => { const q = T[k]; let c = q.chwyt; if (k === 'road') c = asf; else c += (1 - c) * t * (k === 'ice' ? .1 : t > 0 ? .5 : .25); return c; }, opor = (k, t) => T[k].opor * (t > 0 ? 1 - Math.min(1.2, t) * .62 : 1 - t * .7);
  // nierówności: suma kilku fal, zawsze takie same w tym samym miejscu
  const garb = (k, x, z) => { const a = T[k].wyb; return a ? a * (Math.sin(x * 1.7 + z * .6) + .8 * Math.sin(z * 2.1 - x * .8) + .35 * Math.sin((x + z) * 3.7)) : 0; };
  // wywołuje pojazd raz na klatkę: ustawia koła i zapamiętuje, na czym stoi
  function kola(b) { const u = b.u, t = b.ter ??= teren(u), dwa = b.d.dwa ? .5 : 1; let ile = {}, naj = 'road', m = 0; for (const k of b.kola) { const n = k.naw = pod(k.gx, k.gz); k.ch = chwyt(n, t); k.op = opor(n, t); k.wy = garb(n, k.gx, k.gz) * dwa; const q = ile[n] = (ile[n] || 0) + 1; if (q > m) { m = q; naj = n; } } b.naw = naj; }
  Silnik.system('nawierzchnie', { order: 1, klatka() { const e = Silnik.env, p = e.pogoda ? e.pogoda() : null; desz = p === 'rain' || e.mokro && e.mokro() > .45 ? 1 : 0; asf = e.chwytAsfaltu ? e.chwytAsfaltu() : p === 'rain' ? .75 : 1; } });
  return { T, TEREN, teren, pod, chwyt, opor, garb, kola, cap: (k, u) => { const t = teren(u); return T[k].cap * (t > 0 ? 1 + t * .7 : 1 + t * .3); } };
})();
