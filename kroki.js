// Kroki: każda nawierzchnia brzmi inaczej, a dźwięk pada dokładnie wtedy, gdy but dotyka ziemi.
// Próbki powstają w kodzie, raz na nawierzchnię: pięta, podeszwa i to, co się pod nią dzieje (ziarna żwiru, źdźbła, śnieg, woda, deska).
const Kroki = (() => {
  const SR = 24000, los = (a, b) => a + Math.random() * (b - a); let g = null, you = null, budzet = 0, budT = 0; const bufory = {}, LOG = [];
  // stuk: [Hz, jak szybko gaśnie, siła] pudła pod nogą; pieta i palce: [jasność szumu 0..1, jak szybko gaśnie, siła]; odst: po ilu sekundach dochodzi przód buta
  // ziarna: [ile, od ilu do ilu sekund, Hz od, Hz do, siła]; szelest: [narastanie, gaśnięcie, jasność, siła]; glos: głośność
  const T = {
    asfalt: { stuk: [[105, 70, .5], [240, 95, .25]], pieta: [.34, 95, .75], palce: [.26, 60, .42], odst: .075, ziarna: [5, .02, .14, 1800, 3800, .07], glos: 1 },
    plyty: { stuk: [[150, 60, .45], [420, 80, .3], [930, 120, .14]], pieta: [.52, 120, .85], palce: [.4, 80, .45], odst: .07, ziarna: [2, .03, .12, 2400, 4400, .05], glos: 1.05 },
    beton: { stuk: [[128, 62, .5], [310, 85, .26]], pieta: [.44, 110, .8], palce: [.34, 70, .4], odst: .072, ziarna: [3, .02, .12, 2000, 4200, .05], glos: 1 },
    plytki: { stuk: [[210, 75, .35], [1150, 110, .22], [2300, 170, .16]], pieta: [.8, 190, .9], palce: [.62, 130, .5], odst: .066, glos: .95 },
    deski: { stuk: [[92, 26, .8], [168, 34, .55], [286, 44, .4], [530, 70, .2]], pieta: [.24, 75, .5], palce: [.18, 60, .3], odst: .07, skrzyp: .16, glos: 1.1 },
    pomost: { stuk: [[74, 20, .9], [132, 26, .6], [236, 36, .42], [410, 55, .22]], pieta: [.26, 60, .5], palce: [.2, 48, .34], odst: .078, skrzyp: .3, glos: 1.2 },
    dywan: { stuk: [[82, 60, .6]], pieta: [.09, 50, .8], palce: [.08, 40, .5], odst: .085, szelest: [.03, 26, .3, .1], glos: .6 },
    metal: { stuk: [[196, 15, .5], [523, 13, .34], [1240, 18, .2], [2110, 26, .12]], pieta: [.5, 90, .5], palce: [.4, 70, .3], odst: .07, glos: .9 },
    trawa: { stuk: [[78, 60, .4]], pieta: [.12, 60, .45], palce: [.1, 50, .3], odst: .09, szelest: [.03, 21, .74, .42], ziarna: [22, 0, .17, 2300, 6500, .16], glos: .85 },
    ziemia: { stuk: [[84, 55, .7]], pieta: [.16, 55, .75], palce: [.13, 42, .5], odst: .082, szelest: [.02, 30, .35, .12], ziarna: [10, .01, .14, 1100, 3000, .13], glos: .9 },
    szutr: { stuk: [[88, 60, .4]], pieta: [.24, 60, .4], palce: [.22, 46, .3], odst: .08, szelest: [.015, 24, .5, .16], ziarna: [58, 0, .19, 1300, 5200, .42], glos: 1 },
    piasek: { stuk: [[70, 50, .35]], pieta: [.1, 40, .4], palce: [.1, 34, .3], odst: .1, szelest: [.045, 17, .55, .5], ziarna: [46, 0, .22, 2200, 6000, .1], glos: .8 },
    snieg: { stuk: [[72, 45, .35]], pieta: [.1, 40, .35], palce: [.1, 34, .3], odst: .11, szelest: [.03, 18, .4, .2], ziarna: [120, .005, .23, 900, 2900, .34], glos: 1 },
    lod: { stuk: [[190, 55, .3], [1650, 60, .16], [2700, 75, .12]], pieta: [.72, 150, .7], palce: [.6, 90, .4], odst: .08, ziarna: [8, .02, .2, 3000, 6500, .12], glos: .8 },
    bloto: { stuk: [[66, 40, .6]], pieta: [.08, 34, .7], palce: [.08, 26, .5], odst: .12, mlask: .5, ziarna: [6, .1, .26, 500, 1400, .14], glos: .95 },
    woda: { stuk: [[60, 30, .3]], pieta: [.12, 30, .3], palce: [.12, 22, .3], odst: .1, plusk: .8, glos: 1.1 },
    kaluza: { stuk: [[105, 70, .35]], pieta: [.32, 90, .55], palce: [.26, 55, .35], odst: .075, plusk: .3, glos: 1 },
  };
  // podłogi we wnętrzach
  const PODLOGA = { deski: 'deski', jodelka: 'deski', plytki: 'plytki', szachy: 'plytki', marmur: 'plytki', kafle: 'plytki', mozaika: 'plytki', runy: 'plytki', trawka: 'trawa', chmura: 'dywan', tatami: 'dywan', beton: 'beton' };
  const GR = { darn: 'trawa', ziemia: 'ziemia', nasyp: 'ziemia', piasek: 'piasek', podsypka: 'piasek', glina: 'ziemia', zwir: 'szutr', podbudowa: 'szutr', zmarzlina: 'ziemia', skala: 'beton', snieg: 'snieg', gruz: 'szutr', plyty: 'plyty', beton: 'beton', asfalt: 'asfalt' };

  function fala(n) {
    const q = T[n], N = Math.round(SR * .36), d = new Float32Array(N), P2 = 2 * Math.PI, uderz = (od, sila, br) => {
      const s = od * SR | 0; for (const [f, g2, a] of q.stuk) { const f2 = f * los(.93, 1.07), g3 = g2 * los(.9, 1.15); for (let i = s; i < N; i++) { const t = (i - s) / SR, e = Math.exp(-t * g3); if (e < .002) break; d[i] += Math.sin(P2 * f2 * t * (1 + .25 * Math.exp(-t * 60))) * e * a * sila; } }
      let lp = 0, l2 = 0; const [jas, gas, a] = br; for (let i = s; i < N; i++) { const t = (i - s) / SR, e = Math.min(1, t * 900) * Math.exp(-t * gas); if (t > .01 && e < .002) break; lp += (Math.random() * 2 - 1 - lp) * jas; l2 += (lp - l2) * Math.min(1, jas * 1.8); d[i] += l2 * e * a * sila * (1 + .9 * (1 - jas)); }
    };
    uderz(.002, 1, q.pieta); uderz(q.odst * los(.9, 1.12), .62, q.palce);
    if (q.szelest) { const [na, ga, jas, a] = q.szelest; let lp = 0, hp = 0, m = 1; for (let i = 0; i < N; i++) { const t = i / SR, w = Math.random() * 2 - 1; lp += (w - lp) * jas; hp += (lp - hp) * .12; if (i % 90 === 0) m = los(.35, 1.2); d[i] += (lp - hp) * Math.min(1, t / na) * Math.exp(-Math.max(0, t - na) * ga) * a * m; } }
    if (q.ziarna) { const [ile, a, b, f0, f1, sila] = q.ziarna; for (let k = 0; k < ile; k++) { const u = Math.random(), od = a + (b - a) * (ile > 40 ? u : u ** 1.4), s = od * SR | 0, f = los(f0, f1), gg = los(260, 700), v = sila * los(.25, 1) * Math.sin(Math.PI * Math.min(1, .25 + u * .75)), fi = Math.random() * 6; for (let i = s; i < N; i++) { const t = (i - s) / SR, e = Math.exp(-t * gg); if (e < .01) break; d[i] += Math.sin(P2 * f * t + fi) * e * v * (.6 + .4 * Math.random()); } } }
    if (q.skrzyp && Math.random() < .55) { let ph = 0; const s = los(.05, .1) * SR | 0, L = los(.09, .17) * SR | 0, f = los(300, 520); for (let i = 0; i < L && s + i < N; i++) { const t = i / L; ph += f * (1 + .5 * t + .06 * Math.sin(i * .02)) / SR; const p = ph % 1; d[s + i] += (p < .12 ? 1 - p / .12 : 0) * Math.sin(Math.PI * t) * q.skrzyp * .3 * (.5 + .5 * Math.random()); } }
    if (q.mlask) { let l1 = 0, b1 = 0; const s = .09 * SR | 0, L = .17 * SR | 0; for (let i = 0; i < L && s + i < N; i++) { const t = i / L, f = 2 * Math.sin(Math.PI * (320 + 900 * t * t) / SR), w = (Math.random() * 2 - 1) * .5; l1 += f * b1; const h = w - l1 - .22 * b1; b1 += f * h; d[s + i] += b1 * Math.sin(Math.PI * t) * q.mlask * .5; } }
    if (q.plusk) { let l1 = 0, b1 = 0; for (let i = 0; i < N; i++) { const t = i / SR, f = 2 * Math.sin(Math.PI * (420 + 2300 * Math.exp(-t * 11)) / SR), w = Math.random() * 2 - 1; l1 += f * b1; b1 += f * (w - l1 - .9 * b1); d[i] += b1 * Math.min(1, t * 90) * Math.exp(-t * 13) * q.plusk * .42; } for (let k = 0; k < 7; k++) { const s = los(.03, .24) * SR | 0, f = los(420, 1100), L = los(.018, .04), v = q.plusk * los(.1, .3); for (let i = s; i < N; i++) { const t = (i - s) / SR; if (t > L * 3) break; d[i] += Math.sin(P2 * f * t * (1 + t * 14)) * Math.exp(-t / L) * v; } } }
    let e = 0, mx = 0; for (let i = 0; i < N; i++) { d[i] *= Math.min(1, (N - i) / 900); mx = Math.max(mx, Math.abs(d[i])); } for (let i = 0; i < N; i++) e += d[i] * d[i]; e = Math.sqrt(e / N); const k = Math.min(.95 / mx, .085 / e); for (let i = 0; i < N; i++) d[i] *= k; return d;
  }
  function bufor(n) { const B = bufory[n] ||= []; if (B.length < 5) { const A = Snd.A, d = fala(n), b = A.createBuffer(1, d.length, SR); b.getChannelData(0).set(d); B.push(b); return b; } let i = Math.random() * 5 | 0; if (i === B.ost) i = (i + 1) % 5; B.ost = i; return B[i]; }

  // po czym się teraz idzie
  function pod(x, z, y = 0) {
    if (Life.inside) { const R = Inn.room; for (const o of Inn.its) if (o.k === 'dywan' || o.f.mata) { const [a, b] = Inn.size(o); if (Math.abs(x - o.x) < a / 2 && Math.abs(z - o.z) < b / 2) return 'dywan'; } return PODLOGA[R.floor] || 'plytki'; }
    if (g.deck(x, z)) return Road.at(x, z).d < 7.2 ? mokro('asfalt') : 'pomost'; const s = World.surf(x, z); if (s === 'water') return y > .6 ? 'pomost' : 'woda'; if (y - World.y(x, z) > .7) return 'beton'; // dach, murek, schody
    if (s === 'ice') return 'lod'; if (Pory.snieg > .5 && s !== 'sand') return 'snieg'; if (s === 'dirt' && Pogoda.s.gleba > .72) return 'bloto'; if (s === 'dirt') return 'szutr'; let m = 'ziemia'; try { m = GR[Grunt.co(x, z).id] || 'ziemia'; } catch {} if (m === 'trawa' && Pory.snieg > .5) m = 'snieg'; if (m === 'ziemia' && Pogoda.s.gleba > .8) m = 'bloto'; return /asfalt|plyty|beton/.test(m) ? mokro(m) : m;
  }
  const mokro = m => Pogoda.s.mokro > .5 && Math.random() < .3 + .5 * Pogoda.s.mokro ? 'kaluza' : m;

  // jeden krok: n osoba, v prędkość, mn dodatkowa siła (lądowanie)
  function krok(n, v, mn = 1) {
    if (!g || g.open || !Snd.gotowy || !Snd.gotowy() || !Snd.A) return; const moj = n === g.hero, A = Snd.A; let vol, pan = 0, lp = 0;
    const x = moj ? you.x : n.wx ?? n.x, z = moj ? you.z : n.wz ?? n.z; if (moj) { if (you.car) return; vol = (v < 1 ? .3 : v < 4 ? .55 : v < 6.6 ? .8 : 1) * (you.ku ? .35 : 1) * Poz.w.ggra; }
    else { if (!!n.inside !== !!Life.inside || n.car) return; const dx = x - you.x, dz = z - you.z, d = Math.hypot(dx, dz); if (d > 10 || Jakosc.q.efekty < .5) return; const t = g.T; if (t - budT > .25 || t < budT) { budT = t; budzet = Jakosc.q.efekty < .8 ? 2 : 4; } if (budzet-- <= 0) return; vol = .62 * (1 - d / 10) ** 1.6 * (v > 4 ? 1 : .6) * (g.set.gOto ?? .8) * 1.25; if (d > .6) { const a = Math.atan2(dx, dz) - you.yaw; pan = -Math.sin(a) * Math.min(.8, d / 5); } lp = 9000 - d * 650; if (d > 4 && !Life.inside) vol *= Dzwiek.mur(x, z); }
    const y = moj ? (you.sy || 0) + (you.y || 0) : n.g ? n.g.position.y : 0, k = pod(x, z, y), q = T[k]; if (moj) { LOG.push(k); if (LOG.length > 40) LOG.shift(); } vol *= .5 * q.glos * mn * (PLUSZ ? .7 : 1) * los(.86, 1.1); if (vol < .004) return;
    const s = A.createBufferSource(), G = A.createGain(); s.buffer = bufor(k); s.playbackRate.value = los(.94, 1.07) * (v > 6 ? 1.06 : 1) * (moj ? 1 : 1 + ((n.g ? n.g.scale.y : 1) < .6 ? .14 : 0)); G.gain.value = vol; let w = s; if (lp) { const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; w = w.connect(f); } w = w.connect(G); if (pan && A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = pan; w = w.connect(p); } w.connect(Snd.fx); s.start(); s.onended = () => { try { s.disconnect(); G.disconnect(); w.disconnect(); } catch {} };
  }
  // woła się co klatkę po ułożeniu ciała: pięta dotyka ziemi, gdy faza kroku mija ćwierć i trzy czwarte obrotu; zwraca stronę (-1, 1) albo 0
  function faza(n, u, v) { v = Math.abs(v); if (!(v > .4) || !u.s) return 0; const k = Math.floor((u.s.ph - 1.5708) / Math.PI); if (k === u.krk) return 0; const nowy = u.krk !== undefined; u.krk = k; if (nowy) krok(n, v); return k & 1 ? -1 : 1; }
  // obie stopy naraz po skoku
  const lad = (n, sila) => { krok(n, 7, Math.min(2.2, .9 + sila * .07)); setTimeout(() => krok(n, 4, Math.min(1.3, .5 + sila * .04)), 34); };
  // próbki liczą się zawczasu, po jednej na wywołanie, żeby pierwszy krok nie zatrzymał gry
  function grzej() { if (!Snd.A) return false; for (let i = 0; i < 3; i++) for (const n in T) if ((bufory[n] || []).length <= i) { bufor(n); return true; } return false; }
  return { T, PODLOGA, pod, krok, faza, lad, fala, grzej, LOG, init(G) { g = G; you = G.you; } };
})();
