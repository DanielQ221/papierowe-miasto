// Silnik gry: prowadzenie aut. Własne dane każdego auta, wzięte z typowych osiągów prawdziwych klas pojazdów.
// s100: sekundy do 100 km/h (s60 przy wolnych), top km/h, bieg: liczba biegów, mi przyczepność opon na suchym asfalcie, skret największy kąt kół (stopnie),
// ham hamowanie (g), tyl: o ile mocniej trzyma tylna oś (powyżej 1 auto jest spokojniejsze), szczyt: kąt znoszenia, przy którym opona trzyma najlepiej (stopnie)
Silnik.handling = (() => {
  const D = {
    miejski: { s100: 11.8, top: 162, bieg: 5, mi: .98, skret: 38, ham: .98, tyl: 1.07, szczyt: 7.5 }, auto: { s100: 9.8, top: 185, bieg: 5, mi: 1, skret: 36, ham: 1, tyl: 1.06, szczyt: 7.5 }, sedan: { s100: 7.4, top: 215, bieg: 6, mi: 1.03, skret: 36, ham: 1.03, tyl: 1.04, szczyt: 7.5 },
    kombi: { s100: 9.2, top: 195, bieg: 6, mi: 1, skret: 35, ham: 1, tyl: 1.07, szczyt: 7.5 }, suv: { s100: 8.6, top: 200, bieg: 6, mi: .95, skret: 34, ham: .97, tyl: 1.06, szczyt: 8.5 }, jeep: { s100: 10.8, top: 165, bieg: 5, mi: .9, skret: 36, ham: .93, tyl: 1.05, szczyt: 9.5 },
    pickup: { s100: 9.9, top: 170, bieg: 5, mi: .89, skret: 34, ham: .92, tyl: 1.02, szczyt: 9.5 }, sport: { s100: 4.4, top: 262, bieg: 6, mi: 1.24, skret: 35, ham: 1.2, tyl: 1.05, szczyt: 6.5 }, taxi: { s100: 9.4, top: 180, bieg: 5, mi: .96, skret: 38, ham: .98, tyl: 1.03, szczyt: 8 },
    policja: { s100: 6.4, top: 228, bieg: 6, mi: 1.1, skret: 36, ham: 1.1, tyl: 1.05, szczyt: 7.2 }, policjasuv: { s100: 7.2, top: 210, bieg: 6, mi: 1.02, skret: 35, ham: 1.02, tyl: 1.06, szczyt: 8 },
    van: { s100: 14.5, top: 150, bieg: 5, mi: .84, skret: 36, ham: .88, tyl: 1.07, szczyt: 9 }, karetka: { s100: 11.5, top: 160, bieg: 5, mi: .88, skret: 36, ham: .92, tyl: 1.07, szczyt: 9 },
    bus: { s60: 14, top: 100, bieg: 6, mi: .74, skret: 42, ham: .72, tyl: 1.1, szczyt: 9 }, straz: { s60: 10.5, top: 120, bieg: 6, mi: .76, skret: 38, ham: .75, tyl: 1.08, szczyt: 9 }, laweta: { s60: 9.5, top: 115, bieg: 6, mi: .78, skret: 38, ham: .78, tyl: 1.08, szczyt: 9 },
    wywrotka: { s60: 13, top: 95, bieg: 6, mi: .74, skret: 36, ham: .7, tyl: 1.1, szczyt: 9 }, gruszka: { s60: 15, top: 90, bieg: 6, mi: .72, skret: 36, ham: .68, tyl: 1.1, szczyt: 9 },
    lazik: { s100: 10.6, top: 160, bieg: 5, mi: .9, skret: 36, ham: .93, tyl: 1.05, szczyt: 9.5 }, wyprawa: { s100: 11.4, top: 155, bieg: 5, mi: .88, skret: 35, ham: .92, tyl: 1.06, szczyt: 9.5 }, farmer: { s100: 11, top: 155, bieg: 5, mi: .88, skret: 34, ham: .9, tyl: 1.03, szczyt: 9.5 }, busik: { s100: 14, top: 145, bieg: 5, mi: .85, skret: 36, ham: .88, tyl: 1.07, szczyt: 9 },
    retro: { s100: 9.8, top: 178, bieg: 4, mi: .9, skret: 35, ham: .86, tyl: 1.0, szczyt: 9 }, retrohb: { s100: 11, top: 168, bieg: 4, mi: .9, skret: 36, ham: .86, tyl: 1.04, szczyt: 9 }, retrokombi: { s100: 11.6, top: 165, bieg: 4, mi: .88, skret: 35, ham: .85, tyl: 1.05, szczyt: 9 }, retrotaxi: { s100: 11.2, top: 168, bieg: 4, mi: .9, skret: 36, ham: .86, tyl: 1.02, szczyt: 9 },
    maluch: { s100: 28, top: 118, bieg: 4, mi: .84, skret: 40, ham: .78, tyl: .99, szczyt: 9 }, lanek: { s100: 12, top: 172, bieg: 5, mi: .95, skret: 37, ham: .94, tyl: 1.07, szczyt: 8 }, polon: { s100: 14.5, top: 155, bieg: 5, mi: .87, skret: 36, ham: .84, tyl: 1.01, szczyt: 9 }, zuczek: { s60: 11, top: 105, bieg: 4, mi: .8, skret: 38, ham: .76, tyl: 1.07, szczyt: 9 },
    quad: { s60: 5, top: 92, bieg: 5, mi: .88, skret: 34, ham: .85, tyl: 1.02, szczyt: 9 },
  };
  const RATIO = { 4: [.27, .48, .73, 1.03], 5: [.215, .375, .565, .775, 1.03], 6: [.185, .315, .465, .635, .815, 1.03] }, G = 10.4, // ziemia w grze przyciąga mocniej niż prawdziwa, więc przyczepność liczymy osobno, blisko prawdziwej
     cl = (v, a, b) => v < a ? a : v > b ? b : v;
  // moment silnika w zależności od obrotów (0..1): od dołu słabszy, najmocniejszy w środku, przy końcu lekko opada, a dalej odcięcie
  const moment = r => r > 1.04 ? 0 : r < .62 ? .58 + .42 * Math.sin(cl(r / .62, 0, 1) * 1.5708) : 1 - .2 * ((r - .62) / .38) ** 2;
  // przyspieszenie na danym biegu: im wyższy bieg, tym mniejsza siła na kołach
  const sila = (h, bieg, v) => { const r = Math.max(v / h.K[bieg], bieg ? 0 : .34); return h.A1 * h.K[0] / h.K[bieg] * moment(r); };
  function czas(h, do_, A1) { h.A1 = A1; h.cd = opor(h); let v = 0, t = 0, b = 0, z = 0; const gr = h.mi * G * h.os; while (v < do_ && t < 60) { if (z > 0) z -= .02; else if (b < h.K.length - 1 && v > h.K[b] * .97) { b++; z = h.zm; } const a = (z > 0 ? 0 : Math.min(sila(h, b, v), gr)) - .13 - h.cd * v * v; v = Math.max(0, v + a * .02); t += .02; } return t; }
  // opór powietrza dobrany tak, żeby na ostatnim biegu auto osiągało właśnie prędkość top
  const opor = h => Math.max(1e-5, (h.A1 * h.K[0] / h.K[h.K.length - 1] * moment(h.top / 3.6 / h.K[h.K.length - 1]) - .13) / (h.top / 3.6) ** 2);
  function licz(k) { const h = D[k], d = Silnik.pojazdy.DANE[k]; if (!d) return; h.K = RATIO[h.bieg].map(q => q * h.top / 3.6); h.zm = d.masa > 4 ? .42 : k === 'sport' ? .12 : .2; h.os = d.naped === '4' ? 1 : d.naped === 'P' ? .56 : .6; const V = (h.s100 ? 100 : 60) / 3.6, T = h.s100 || h.s60; let a = .5, b = 30; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; czas(h, V, m) > T ? a = m : b = m; } h.A1 = b; h.cd = opor(h); h.lk = h.skret * Math.PI / 180; h.ap = h.szczyt * Math.PI / 180; if (typeof CARS !== 'undefined' && CARS[k]) CARS[k].top = h.top; }
  for (const k in D) licz(k);
  if (typeof CARS !== 'undefined') { CARS.motocykl.top = 205; CARS.policjamoto.top = 212; if (CARS.chopper) CARS.chopper.top = 175; }
  // siła opony w zależności od kąta znoszenia: rośnie, ma szczyt, a za nim opona się ślizga i trzyma słabiej
  const opona = (x, strata) => x < 1 ? x * (1.5 - .5 * x * x) : 1 - (1 - strata) * (1 - Math.exp((1 - x) * .5));
  return { glos() { for (const k in D) if (D[k].K && Snd.ustawBiegi) Snd.ustawBiegi(k, D[k].K); }, D, G, moment, sila, opona, daj: k => (D[k] && !D[k].K && licz(k), D[k] && D[k].K && D[k]) || (Silnik.pojazdy.DANE[k] ? null : D.auto) };
})();
