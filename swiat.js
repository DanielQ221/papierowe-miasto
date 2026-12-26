// Świat w czasie: kalendarz, zagęszczenie ruchu i ludzi, pogoda i temperatura.
// Z tych liczb korzystają opony, świadkowie, ogród, zdrowie i obraz, więc wszystkie systemy widzą tę samą pogodę.
const Swiat = (() => {
  const DNI = ['poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota', 'niedziela'], SKR = ['pon', 'wt', 'śr', 'czw', 'pt', 'sob', 'ndz'];
  const dzien = () => Life.d ? Life.d.day : 1, tyg = (d = dzien()) => ((d - 1) % 7 + 7) % 7, godz = () => Life.d ? Life.d.t / 60 % 24 : 12, weekend = () => tyg() > 4;
  // krzywa dnia: rano i po południu szczyt, nocą pustki
  const KR = [[0, .3], [4, .18], [6, .55], [7.5, 1.3], [9, 1.05], [12, 1], [15, 1.15], [16.5, 1.35], [18.5, 1], [21, .7], [23, .4], [24, .3]];
  function krzywa(h, L) { for (let i = 1; i < L.length; i++) if (h <= L[i][0]) { const [a, x] = L[i - 1], [b, y] = L[i]; return x + (y - x) * (h - a) / (b - a || 1); } return L[0][1]; }
  const KW = [[0, .45], [5, .2], [9, .5], [12, 1], [17, 1.1], [21, .95], [24, .45]], szczyt = () => krzywa(godz(), weekend() ? KW : KR);
  const ruch = () => Poz.w.ruch * szczyt(), piesi = () => Poz.w.piesi * Math.min(1.2, szczyt() * (Pogoda.s.opad > .5 ? .7 : 1));
  // jak szybko biegnie zegar: 1 przy dobie trwającej ok. 12 minut
  const zegar = () => Poz.w.stopczas ? 0 : 12 / Math.max(3, Poz.w.doba);
  // przeskok czasu (sen, czekanie w warsztacie): wszystkie systemy przeżywają te same minuty
  const skokL = []; function skok(min) { if (!(min > 0)) return; Pogoda.przeskocz(min); if (typeof Ogrod !== 'undefined') Ogrod.minuty(min); for (const f of skokL) f(min); }
  // czas mija naraz: zegar, a potem wszystko, co od niego zależy
  function uplynie(min) { if (!(min > 0)) return; const d = Life.d; d.t += min; while (d.t >= 1440) { d.t -= 1440; d.day++; } skok(min); }
  return { uplynie, skok, poSkoku: f => skokL.push(f), DNI, SKR, tyg, godz, dzien, weekend, szczyt, ruch, piesi, zegar, nazwa: () => DNI[tyg()], skrot: () => SKR[tyg()] };
})();

const Pogoda = (() => {
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), PI = Math.PI;
  // chm zachmurzenie, opad ile pada, mgla gęstość, wiatr w metrach na sekundę
  const TYPY = {
    slonce: { n: 'Pogodnie', chm: .12, opad: 0, mgla: 0, wiatr: 2.5 }, chmury: { n: 'Pochmurno', chm: .85, opad: 0, mgla: .04, wiatr: 5 }, deszcz: { n: 'Deszcz', chm: .95, opad: .55, mgla: .1, wiatr: 6 }, ulewa: { n: 'Ulewa', chm: 1, opad: 1, mgla: .24, wiatr: 9 }, burza: { n: 'Burza', chm: 1, opad: .9, mgla: .14, wiatr: 14, burza: 1 },
    mgla: { n: 'Mgła', chm: .6, opad: 0, mgla: .78, wiatr: .8 }, snieg: { n: 'Śnieg', chm: .92, opad: .5, mgla: .16, wiatr: 4, sn: 1 }, zamiec: { n: 'Zamieć', chm: 1, opad: 1, mgla: .55, wiatr: 15, sn: 1 }
  };
  const SZ = { wiosna: { slonce: 5, chmury: 3, deszcz: 3, ulewa: .7, burza: .6, mgla: 1 }, lato: { slonce: 7, chmury: 2, deszcz: 1, ulewa: .6, burza: 1, mgla: .3 }, jesien: { slonce: 3, chmury: 4, deszcz: 4, ulewa: 1.4, burza: .4, mgla: 2.4 }, zima: { slonce: 3, chmury: 4, snieg: 4, zamiec: .8, deszcz: .5, mgla: 1 } };
  const TEM = { wiosna: [4, 15], lato: [14, 26], jesien: [4, 12], zima: [-9, -1] };
  const s = { typ: 'slonce', chm: .1, opad: 0, mgla: 0, wiatr: 2, kier: .8, temp: 16, wilg: 50, mokro: 0, lod: 0, gleba: .45, mroz: 0 }; let g = null, cel = TYPY.slonce, T = 40, zap = 0, grom = 6, swit = 0, recz = 0, uprz = -999;
  const los = (d, k) => { let h = Math.imul(d * 7 + k, 374761393); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  // temperatura dnia: pora roku, godzina, chmury, a co jakiś czas fala upałów albo przymrozek
  const TS = { mroz: -8, chlod: 6, cieplo: 20, upal: 33 };
  function tempC() { if (TS[Poz.w.tempr] !== undefined) return TS[Poz.w.tempr]; const [a, b] = TEM[Pory.p] || TEM.lato, h = Swiat.godz(), d = Swiat.dzien(), f = .5 - .5 * Math.cos((h - 4) / 24 * 2 * PI), od = (los(d, 3) - .5) * 8 + (Pory.p === 'lato' && los(d, 9) > .8 ? 7 : 0) - (Pory.p === 'wiosna' && los(d, 9) > .85 ? 6 : 0); return a + (b - a) * f + od - s.chm * (h > 7 && h < 19 ? 3 : -2) - s.opad * 2; }
  function losuj() { const L = SZ[Pory.p] || SZ.lato, P = Object.entries(L).map(([k, v]) => [k, k === 'burza' ? v * Poz.w.burze : TYPY[k].opad && !Poz.w.opady ? 0 : k === 'mgla' && !Poz.w.mgla ? 0 : v]); let r = Math.random() * P.reduce((a, q) => a + q[1], 0); for (const [k, v] of P) if ((r -= v) < 0) return k; return 'slonce'; }
  function ustaw(k, sek) { if (!TYPY[k]) return; s.typ = k; cel = TYPY[k]; T = (sek || 70 + Math.random() * 110) / Math.max(.2, Poz.w.zmien); if (cel.wiatr > 3) s.kc = s.kier + (Math.random() - .5) * 1.6; }
  // co ma padać: deszcz poniżej zera zamienia się w śnieg, a śnieg na plusie w deszcz
  const rodzaj = () => s.opad < .1 ? null : s.temp < .6 && (cel.sn || s.temp < -1) ? 'snow' : 'rain';
  let bylo = null, chmB = 0;
  function tick(dt) {
    const w = Poz.w, st = w.pogtr, zeg = Swiat.zegar(); if (st !== 'dyn') { const k = st === 'deszcz' && Pory.zima ? 'snieg' : st; if (s.typ !== k) ustaw(k, 1e9); T = 1e9; } else { if (T > 1e6) T = 20; if ((T -= dt * Math.min(3, Math.max(.4, zeg || .4))) < 0) ustaw(losuj()); }
    const k = Math.min(1, dt / 16), do_ = (n, v, q = k) => { s[n] += (v - s[n]) * q; }; do_('chm', Math.min(1, cel.chm * w.chm)); do_('opad', s.chm > .55 * Math.min(1, w.chm) || !cel.opad ? cel.opad * w.opady : 0); do_('mgla', Math.min(.95, cel.mgla * w.mgla * (cel === TYPY.mgla ? 1 : Math.min(1.2, w.opady || 0)))); do_('wiatr', cel.wiatr * w.wiatr * (.8 + .3 * Math.sin(g.T * .21) + .16 * Math.sin(g.T * .9))); if (s.kc !== undefined) s.kier += (s.kc - s.kier) * Math.min(1, dt / 20);
    do_('temp', tempC(), Math.min(1, dt / 9)); do_('wilg', cl(45 + s.opad * 50 + s.mgla * 45 + s.chm * 12 - Math.max(0, s.temp - 18) * 1.6, 15, 100)); const r = rodzaj(), sch = (.004 + Math.max(0, s.temp) * .00055 + s.wiatr * .0005) * (1 - s.chm * .5);
    s.mokro = cl(s.mokro + dt * (r === 'rain' ? .05 * (.4 + s.opad) : r === 'snow' ? .006 : -sch * 2.4), 0, 1); s.lod = cl(s.lod + dt * (s.temp < -.5 && s.mokro > .12 ? .012 : s.temp > .8 ? -.03 : 0), 0, Math.min(1, s.mokro * 1.2 + (s.temp < 0 ? .2 : 0))); if (s.temp < -.5 && s.lod >= .99 * Math.min(1, s.mokro * 1.2 + .2)) s.mokro = Math.max(.12, s.mokro - dt * .002);
    // głębiej w ziemi wszystko dzieje się wolniej: wilgoć gleby i przemarzanie
    s.gleba = cl(s.gleba + dt * (zeg || 0) * (r === 'rain' ? .0045 * s.opad : -.00045 * Math.max(.2, s.temp / 14) * (1 - s.chm * .5)), .05, 1); s.mroz = cl(s.mroz + dt * (zeg || 0) * (s.temp < -1 ? .0009 * Math.min(3, -s.temp / 3) : -.0022), 0, .45);
    { const c = +(s.chm > .6 || s.mgla > .3); if (r !== bylo || c !== chmB) { bylo = r; chmB = c; g.skyNow(); } }
    if (cel.burza && s.opad > .5 && !Life.inside && (grom -= dt) < 0) piorun(); if (swit > 0) { swit -= dt; g.blysk(Math.max(0, swit > .12 ? 1 : swit * 5)); }
    if (Life.d && g.T - uprz > 240 && !g.open) { const t = s.lod > .45 ? 'Uwaga, gołoledź! Hamuj wcześniej i ruszaj łagodnie.' : s.mgla > .5 ? 'Gęsta mgła. Zwolnij i włącz światła.' : cel.burza && s.opad > .5 ? 'Nadciąga burza. Schowaj się w budynku albo w aucie, nie pod drzewem.' : ''; if (t) { uprz = g.T; if (w.podpow) g.say(t, 4500); } } if ((zap += dt) > 25) { zap = 0; zapisz(); }
  }
  // błysk, a po chwili grzmot: im dalej, tym później
  function piorun() { grom = 7 + Math.random() * 16; const d = .3 + Math.random() * 3.4; swit = .22; setTimeout(() => { if (typeof Snd !== 'undefined' && Snd.grom) Snd.grom(Math.max(.25, 1 - d / 5)); Dzwiek.opis('grom'); }, d * 1000); }
  // czy daleko widać: 1 w jasny dzień, blisko 0 w nocnej mgle; światła latarni pomagają
  function widok(x, z) { const n = World.mode === 'noc' ? (x !== undefined && lampa(x, z) ? .75 : .38) : World.mode === 'zachod' ? .85 : 1; return n * (1 - s.mgla * .8) * (1 - (bylo ? s.opad * .28 : 0)); }
  function lampa(x, z) { return (g.lists(x, z).lights || []).some(q => Math.abs(q[0] - x) < 9 && Math.abs(q[2] - z) < 9); }
  // ile zostaje z przyczepności asfaltu
  const chwyt = () => 1 - cl((s.mokro * .27 + s.lod * .5 + Pory.snieg * .22) * Poz.w.slisk, 0, .78);
  function zapisz() { if (g) g.ls.set('pogoda', JSON.stringify({ typ: s.typ, chm: s.chm, opad: s.opad, mgla: s.mgla, wiatr: s.wiatr, kier: s.kier, temp: s.temp, mokro: s.mokro, lod: s.lod, gleba: s.gleba, mroz: s.mroz, T: Math.min(T, 300) })); }
  function init(G) { g = G; wczytaj(); }
  function wczytaj() { let q = null; try { q = JSON.parse(g.ls.get('pogoda', 'null')); } catch {} if (q && TYPY[q.typ]) { for (const k of ['chm', 'opad', 'mgla', 'mokro', 'lod', 'gleba', 'mroz']) if (isFinite(q[k])) s[k] = cl(+q[k], 0, 1); for (const k of ['wiatr', 'kier', 'temp']) if (isFinite(q[k])) s[k] = +q[k]; s.typ = q.typ; cel = TYPY[q.typ]; T = q.T > 0 ? q.T : 40; } else s.temp = tempC(); }
  const opis = () => `${Math.round(s.temp)}°, ${(TYPY[s.typ] || TYPY.slonce).n.toLowerCase()}`;
  // pogoda zmieniona ręcznie nie każe na siebie czekać
  function odRazu(k) { ustaw(k, 1e9); const w = Poz.w; s.chm = Math.min(1, cel.chm * w.chm); s.opad = cel.opad * w.opady; s.mgla = Math.min(.95, cel.mgla * w.mgla); s.wiatr = cel.wiatr * w.wiatr; s.temp = tempC(); }
  return { TYPY, s, init, wczytaj, tick, ustaw, odRazu, losuj, widok, lampa, chwyt, opis, zapisz, piorun, tempC, get rodzaj() { return bylo; }, get typ() { return s.typ; }, get burza() { return !!cel.burza && s.opad > .5; }, get T() { return T; }, set T(v) { T = v; },
    // przeskok czasu o tyle minut gry: pogoda dogania, zamiast stać w miejscu
    przeskocz(min) { const n = Math.min(60, Math.ceil(min / 12)); for (let i = 0; i < n; i++) { if (Poz.w.pogtr === 'dyn' && Math.random() < .12 * Poz.w.zmien) ustaw(losuj()); const r = s.opad > .1; s.mokro = cl(s.mokro + (r && s.temp > 0 ? .3 : -.12), 0, 1); s.chm += (cel.chm - s.chm) * .5; s.opad += (cel.opad * Poz.w.opady - s.opad) * .5; s.mgla += (cel.mgla * Poz.w.mgla - s.mgla) * .5; s.temp += (tempC() - s.temp) * .5; s.gleba = cl(s.gleba + (r && s.temp > 0 ? .05 : -.006), .05, 1); s.mroz = cl(s.mroz + (s.temp < -1 ? .012 : -.03), 0, .45); } if (s.temp > 1) s.lod = 0; bylo = rodzaj(); g && g.skyNow(); } };
})();
