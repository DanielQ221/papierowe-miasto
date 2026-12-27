// Centralny menedżer dźwięku. Decyduje, kto może się odezwać, i umieszcza każdy głos w przestrzeni:
// odległość, kierunek, wysokość, ściany, teren, wnętrze, pogłos. Słuchaczem jest głowa postaci gracza.
// Każda wypowiedź musi mieć powód, a cisza jest czymś zwyczajnym.
const Dzwiek = (() => {
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.random() * l.length | 0]; let g = null, you = null, T = 0, A = null;
  // ---------- ustawienia ----------
  const DOM = { gDial: 1, gBol: .8, gNpc: .8, gZw: .8, gOto: .8, slych: 1, emo: 1 }, ust = k => { const v = g && g.set[k]; return v === undefined ? DOM[k] : v; };
  // profil: jak często ludzie mówią bez rozmowy z graczem, ile razy częściej słychać ból i ile trwają przerwy
  // środek suwaka „Wypowiedzi w tle” to 35 sekund ciszy jednej osoby (losowo 25-45), rzadkie to 50-90, a częste 15-30
  let profX = 0, profW = null; const prof = () => { const x = Poz.w.mowa; if (x !== profX) { profX = x; const f = 35 / x; profW = { przerwa: x / 35, tlo: cl(f, .3, 1.8), bol: cl(Math.sqrt(f), .5, 1.4), zw: cl(f, .5, 1.6) }; } return profW; };
  // priorytety: 1 fabuła, 2 zagrożenie gracza, 3 ważna reakcja gracza, 4 rozmowa z graczem, 5 ludzie w pobliżu, 6 zwierzęta, 7 tło
  // R: zasięg w metrach; tlo: mówi tylko czasem; gr: grupa głośności
  const KAT = {
    policja: { p: 2, R: 24 }, stoj: { p: 2, R: 24 }, gliny: { p: 2, R: 22 }, napad: { p: 2, R: 20 }, gang: { p: 5, R: 20 }, uwaga: { p: 5, R: 16 }, klakson: { p: 5, R: 16 }, kradziez: { p: 5, R: 20 }, strach: { p: 5, R: 22 }, strzaly: { p: 5, R: 22 }, ogien: { p: 5, R: 20 }, swiadek: { p: 5, R: 14 }, zlosc: { p: 5, R: 13 }, ucieka: { p: 5, R: 18 }, przekl: { p: 5, R: 14 },
    polradio: { p: 4, R: 8 }, gonimy: { p: 4, R: 18 }, mandat: { p: 4, R: 10, gr: 'gDial' }, mamgo: { p: 4, R: 16 }, brawo: { p: 4, R: 12, gr: 'gDial' }, odp: { p: 4, R: 10, gr: 'gDial' }, dziekuje: { p: 4, R: 11, gr: 'gDial' }, narazie: { p: 4, R: 10, gr: 'gDial' }, sklep: { p: 4, R: 10, gr: 'gDial' }, zbrojownia: { p: 4, R: 10, gr: 'gDial' }, medyk: { p: 4, R: 12, gr: 'gDial' }, lekarz: { p: 4, R: 10, gr: 'gDial' }, przepraszam: { p: 4, R: 10 }, wstaje: { p: 5, R: 10 },
    strazak: { p: 5, R: 18 }, cofaj: { p: 5, R: 18 }, malo: { p: 5, R: 18 }, duzo: { p: 5, R: 18 }, zapelna: { p: 5, R: 16 }, jest: { p: 5, R: 14 }, zamawia: { p: 5, R: 14 }, gotowa: { p: 5, R: 14 }, tempo: { p: 5, R: 16, tlo: .6 }, dosyp: { p: 5, R: 14, tlo: .6 }, odzew: { p: 5, R: 13, tlo: .6 }, robota: { p: 5, R: 13, tlo: .5 }, budowa: { p: 5, R: 14, tlo: .5 }, pomoc: { p: 4, R: 12 },
    czesc: { p: 5, R: 10, tlo: .7 }, zwierz: { p: 5, R: 10, tlo: .5 }, dzieci: { p: 5, R: 14, tlo: .4 }, _: { p: 5, R: 10, tlo: .55 },
  };
  // ---------- pamięć ----------
  const LOG = [], TEKST = new Map(), GRA = []; let ostNpc = -99, ostPrz = 5, ostNpcN = null, ostKto = null; const BOL = [];
  const zapis = (n, kat, t, d, wynik) => { LOG.push({ t: Math.round(T * 100) / 100, kto: n && (n.name || n.n) || (n === you ? 'gracz' : '-'), n, kat, tekst: t || '', d: Math.round(d * 10) / 10, wynik }); if (LOG.length > 600) LOG.shift(); return wynik === 'gra'; };
  const cichoOd = s => T - s, dawno = t => T - (TEKST.get(t) ?? -999);
  const gracz = n => !n || n === you || g && (n === g.hero), odl = n => gracz(n) || !isFinite(n.x + n.z) ? 0 : Math.hypot(n.x - you.x, n.z - you.z);
  // nieprzytomny albo martwy nie mówi
  const niemy = n => !!n && !gracz(n) && (n.martwy || n.trup || n.nieprz > T || n.hp !== undefined && n.hp <= 0 || n.down && (n.down.koniec || n.down.st === 'leci' && n.down.v > 14)) || gracz(n) && !!(you.down && you.down.st === 'szok');
  const slychac = d => ust('slych') * (d || 10);

  // ---------- kto może się teraz odezwać ----------
  // o.dialog: rozmowa z graczem albo fabuła; o.para: odpowiedź w tej samej pogawędce; o.p: inny priorytet
  function wolno(n, kat, o = {}) {
    const K = KAT[kat] || KAT._, p = o.p ?? K.p, R = slychac(o.R || (o.moc ? Math.max(K.R, 20) : K.R)), d = n && n.inside ? odl(n) : odl(n), W = { p, R, gr: o.gr || (p <= 2 || o.dialog ? 'gDial' : K.gr || 'gNpc'), kat };
    if (n && n.inside && !Life.inside || n && !n.inside && Life.inside && !gracz(n)) return zapis(n, kat, '', d, 'inne miejsce') || null;
    if (d > R) return zapis(n, kat, '', d, 'za daleko') || null; if (niemy(n)) return zapis(n, kat, '', d, 'nieprzytomny') || null; const P = prof();
    if (!o.dialog && GRA.some(e => e.n === (n || you) && e.do_ > T)) return zapis(n, kat, '', d, 'już mówi') || null;
    if (!o.dialog) {
      if (n && p > 2 && T < (n.mwN || -1)) return zapis(n, kat, '', d, 'przerwa postaci') || null; if (n && p <= 2 && T < (n.mwP || -1)) return zapis(n, kat, '', d, 'przerwa postaci') || null;
      const odp = o.para && n && (ostKto === n || ostKto && ostKto === n.rozmZ); // odpowiedź rozmówcy nie czeka, ale tylko wtedy, gdy nikt inny nie odezwał się po drodze
      if (p >= 5 && n !== ostNpcN && !odp && cichoOd(ostNpc) < ostPrz * P.przerwa) return zapis(n, kat, '', d, 'przerwa między ludźmi') || null;
      if (K.tlo && !o.pewne && Math.random() > K.tlo * P.tlo) return zapis(n, kat, '', d, 'woli milczeć') || null;
    }
    // kilka głosów naraz: słychać najważniejszy; równie ważny czeka, a mniej ważny cichnie
    W.precz = []; for (const e of GRA) { if (e.do_ < T) continue; if (e.n === (n || you)) { W.precz.push(e); continue; } if (e.p < p || e.p === p && !(o.dialog && p <= 4)) return zapis(n, kat, '', d, 'ważniejszy głos') || null; W.precz.push(e); }
    return W;
  }
  // po decyzji: zapamiętuje, kto, co i kiedy powiedział
  function powiedzial(n, kat, t, ile, W, o = {}) { for (const e of W.precz || []) e.stop && e.stop(); zapis(n, kat, t, odl(n), 'gra'); if (t) { TEKST.set(t, T); if (TEKST.size > 400) TEKST.delete(TEKST.keys().next().value); } const P = prof().przerwa; if (n) { n.mwN = T + ile + 25 * P * rnd(1, 1.75); n.mwP = T + ile + 7 * rnd(1, 1.4); (n.mwH ||= []).push([T, t]); if (n.mwH.length > 12) n.mwH.shift(); } if (W.p >= 5) { ostNpc = T + ile; ostPrz = 5 * rnd(1, 1.35); ostNpcN = o.para ? null : n; ostKto = n; } const e = { n, p: W.p, kat, t, od: T, do_: T + ile, W }; GRA.push(e); return e; }
  // zdanie, którego nikt w okolicy nie mówił od dwóch minut
  const swieze = t => dawno(t) >= 120;

  // ---------- ból ----------
  // klasy: 0 znikomy, 1 lekki, 2 średni, 3 poważny, 4 krytyczny; szansa na głos
  const SZANSA = [.03, .10, .25, .55, .80], EV = new Map(), KON = { reka: 'reka', noga: 'noga', nogi: 'noga', glowa: 'glowa', tulow: 'tulow', cialo: 'tulow', brzuch: 'tulow', plecy: 'tulow', twarz: 'glowa', udo: 'noga' };
  const zPredkosci = v => v < 2.6 ? 0 : v < 4.6 ? 1 : v < 7.5 ? 2 : v < 12 ? 3 : 4, zObrazen = (f, zost) => zost < .12 && f > .04 ? 4 : f < .05 ? 0 : f < .14 ? 1 : f < .32 ? 2 : f < .55 ? 3 : 4;
  // zgłoszenie obrażeń; kilka trafień w krótkim czasie to jedno zdarzenie
  function uraz(n, o = {}) {
    if (gracz(n)) { if (Poz.w.niesm) return; Zdrowie.zran(o.klasa || 0, o.gdzie); }
    if (!n) return; const k = o.klasa ?? 0, m = KON[o.gdzie] || null; let e = EV.get(n); if (e) { e.ile++; e.suma += k; const kk = Math.min(4, Math.max(e.k, k) + (e.ile > 3 && e.suma > 5 && Math.max(e.k, k) < 3 ? 1 : 0)); if (k >= e.k && m) e.gdzie = m; e.k = kk; e.T = T; return e; }
    const os = n.bolE; if (os && T - os.T < 9 && k <= os.k) { os.T = T; os.ile++; os.k = Math.max(os.k, k); return os; } // ta sama seria: ciało reaguje, głos już nie
    e = { n, k, gdzie: m, ile: 1, suma: k, od: T, T, gotowe: T + rnd(.16, .42), lezy: o.lezy }; EV.set(n, e); return e;
  }
  function rozlicz(e) {
    const n = e.n, k = e.k, P = prof(); n.bolE = e; n.bolI = (n.bolI || 0) + 1; const u = gracz(n) ? g.hero && g.hero.u : n.u, d = odl(n); if (u && u.kind === 'human' && !niemy(n)) { u.mina = 'bol'; u.minaT = .5 + k * .7; }
    // noga: utyka; ręka: trzyma się za ramię; tułów: zgina się
    if (k >= 2 && e.gdzie === 'noga') { n.kuleje = Math.max(n.kuleje || 0, T + 6 + k * 5); n.kulS ||= Math.random() < .5 ? 1 : -1; } if (k >= 2 && !gracz(n)) { n.trzyma = e.gdzie; n.trzymaT = T + 1.6 + k; }
    if (niemy(n)) return zapis(n, 'ból', '', d, 'nieprzytomny'); const charakter = n.char ??= .75 + ((n.name || 'x').length * 7 + (n.name || 'x').charCodeAt(0)) % 11 / 20, oswojony = (n.mwH || []).filter(q => T - q[0] < 60).length ? .6 : 1;
    let sz = SZANSA[k] * P.bol * ust('emo') * (k < 4 ? charakter : 1) * oswojony; if (Math.random() > Math.min(.95, sz)) { zapis(n, 'ból', '', d, 'tylko ciało'); return oddech(n, k, d); }
    const R = slychac(k >= 3 ? 22 : k === 2 ? 14 : 9); if (d > R) return zapis(n, 'ból', '', d, 'za daleko'); if (Life.inside && !n.inside && !gracz(n)) return; while (BOL.length && T - BOL[0] > 30) BOL.shift(); if (BOL.length >= 2) { zapis(n, 'ból', '', d, 'dość krzyków'); return oddech(n, k, d); }
    if (T < (n.mwN || -1)) { zapis(n, 'ból', '', d, 'przerwa postaci'); return oddech(n, k, d); }
    const p = gracz(n) ? 3 : 5; if (p === 5 && cichoOd(ostNpc) < ostPrz * P.przerwa) { zapis(n, 'ból', '', d, 'przerwa między ludźmi'); return oddech(n, k, d); } if (GRA.some(q => q.do_ > T && q.p <= p)) { zapis(n, 'ból', '', d, 'ważniejszy głos'); return oddech(n, k, d); }
    // co powie: lekkie to krótkie jęknięcie, średnie i poważne mówią o miejscu, krytyczne wołają o pomoc
    const lezy = n.down || gracz(n) && you.down, m = e.gdzie, bylo = (n.bolM ||= {})[m], tenSam = m && T - (bylo ?? -999) < 90; let L; if (k <= 1) L = ['jek']; else if (k === 2) L = m && !tenSam && Math.random() < .6 ? [m, 'jek'] : m === 'tulow' ? ['jek'] : ['jek', 'ala']; else if (k === 3) L = lezy && Math.random() < .3 ? ['wolanie', 'jek'] : m && !tenSam ? [m, 'ala', 'jek'] : ['ala', 'jek']; else L = lezy || Math.random() < .5 ? ['wolanie', 'ala'] : m && !tenSam ? [m, 'wolanie'] : ['ala', 'wolanie'];
    for (const kat of L) { const q = Glosy.uraz(n, kat, { p, R, gr: 'gBol', cicho: k <= 1 }); if (q) { BOL.push(T); if (kat === m) n.bolM[m] = T; for (const z of [...GRA]) if (z.p > p && z !== q && z.do_ > T) z.stop && z.stop(); if (k >= 3) halas(n.x, n.z, 18, 'krzyk', n); return; } }
    zapis(n, 'ból', '', d, 'nic nowego do powiedzenia'); oddech(n, k, d);
  }
  // samo ciało: krótki wydech albo ciężki oddech, słyszalny tylko z bliska
  function oddech(n, k, d) { if (k < 1 || d > 6 || !Snd.gotowy() || T < (n.oddT || 0)) return; n.oddT = T + rnd(7, 12); przy(n, { R: 7, gr: 'gBol', vol: .5 + k * .1, p: 6 }, () => { Snd.burst(.22 + k * .05, 620, { vol: .16, a: .03, q: .9, to: 300 }); if (k >= 3) for (let i = 1; i < 4; i++) { Snd.burst(.34, 900, { vol: .07, a: .14, q: .7, at: i * .85, to: 1300 }); Snd.burst(.38, 700, { vol: .08, a: .06, q: .7, at: i * .85 + .42, to: 340 }); } }, 4); }

  // ---------- tor dźwięku w przestrzeni ----------
  const KAN = {}, AKT = []; let pog = null, pogA = 0, pogK = '', miejsceT = 0; const ZAN = [[0, 1], [.2, 1], [.3, .75], [.5, .45], [.7, .2], [.86, .07], [1, 0]];
  // głośność zależna od odległości: do 2 m pełna, około 3 m 75%, 5 m 45%, 7 m 20%, od 10 m cisza (dla zasięgu 10 m)
  function zanik(d, R) { const t = d / R; if (t >= 1) return 0; for (let i = 1; i < ZAN.length; i++) if (t <= ZAN[i][0]) { const [a, u] = ZAN[i - 1], [b, w] = ZAN[i], k = (t - a) / (b - a); return u + (w - u) * k; } return 0; }
  function kanal(k) { const q = KAN[k] ||= (() => { const n = A.createGain(); n.connect(Snd.fx); return n; })(); const v = ust(k); if (q.v !== v) { q.v = v; q.gain.setTargetAtTime(v / .8, A.currentTime, .05); } return q; }
  function poglos() { // jeden wspólny pogłos: pokój albo ulica między domami
    if (Jakosc.q.efekty < .6) return null; if (!pog) { pog = A.createConvolver(); const o = A.createGain(); o.gain.value = .9; pog.connect(o).connect(Snd.fx); } const k = Life.inside ? 'pokoj' : 'ulica'; if (k !== pogK) { pogK = k; const L = k === 'pokoj' ? .38 : .95, sr = A.sampleRate, N = Math.round(sr * L), b = A.createBuffer(2, N, sr); for (let c = 0; c < 2; c++) { const D = b.getChannelData(c); let lp = 0; for (let i = 0; i < N; i++) { const t = i / N, w = (Math.random() * 2 - 1) * Math.exp(-t * (k === 'pokoj' ? 6 : 5)) * (k === 'ulica' && t < .06 ? 0 : 1); lp += (w - lp) * (k === 'pokoj' ? .55 : .3); D[i] = lp * .8; } } pog.buffer = b; } return pog;
  }
  const oczy = n => n.down ? .35 : n.siedzi || n.sat ? 1.1 : n.u && n.u.oko || 1.55;
  function polozenie(n) { const x = n.x, z = n.z, y = n.inside ? oczy(n) : n.g && n.g.position && isFinite(n.g.position.y) ? n.g.position.y + (n.u ? oczy(n) : .6) : World.y(x, z) + 1; return [x, y, z]; }
  const ucho = () => [you.x, (you.sy || 0) + (you.y || 0) + (Life.inside ? 1.55 : 1.55), you.z];
  // ściany i teren między źródłem a słuchaczem; zwraca [głośność, jasność w Hz, ile przeszkód]
  const stat = { promienie: 0, pamiec: 0 };
  function zaslona(P, U, zrodlo) {
    stat.promienie++; let v = 1, hz = 20000, ile = 0; if (Life.inside) return [1, 12000, 0]; const [ax, ay, az] = P, [bx, by, bz] = U, dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); if (you.car && !(zrodlo && zrodlo.wsrodku) && !you.car.g.userData.two && !you.car.g.userData.open) { v *= .62; hz = Math.min(hz, 1500); } if (L < .6) return [v, hz, 0];
    const byl = new Set(); for (const t of new Set([g.lists(ax, az), g.lists(bx, bz)])) for (const s of t.solid || []) { if (byl.has(s) || !(s.h > 2)) continue; byl.add(s); if (Math.abs(s.x - (ax + bx) / 2) > Math.abs(dx) / 2 + s.a || Math.abs(s.z - (az + bz) / 2) > Math.abs(dz) / 2 + s.b) continue; let t0 = 0, t1 = 1, ok = 1; for (const [p, d, c, h] of [[ax, dx, s.x, s.a], [az, dz, s.z, s.b]]) { if (Math.abs(d) < 1e-6) { if (Math.abs(p - c) > h) { ok = 0; break; } continue; } let a = (c - h - p) / d, b = (c + h - p) / d; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 >= t1) { ok = 0; break; } } if (!ok) continue; const yL = ay + (by - ay) * (t0 + t1) / 2; if (yL > (s.y ?? World.y(s.x, s.z)) + s.h) continue; const cieciwa = (t1 - t0) * L, k = cl(cieciwa / 1.4, .15, 1); ile++; v *= 1 - .64 * k; hz = Math.min(hz, 5200 - 4500 * k) / (ile > 1 ? 1.7 : 1); }
    if (L > 6) for (const t of [.3, .5, .7]) { const x = ax + dx * t, z = az + dz * t, y = ay + (by - ay) * t; if (World.y(x, z) > y + .25) { ile++; v *= .5; hz = Math.min(hz, 900); break; } } if (Drzwi.otwarte && ile && zrodlo && zrodlo.dw === undefined && Drzwi.otwarte.size) hz *= 1; return [v, Math.max(260, hz), ile];
  }
  // szybka wersja dla zwykłych dźwięków świata: pamięta wynik dla kratki terenu przez pół sekundy
  const MUR = new Map(); let ray = 0; function mur(x, z) { if (!g || !A || Life.inside) return 1; const d = Math.hypot(x - you.x, z - you.z); if (d < 4) return 1; const k = (x / 3 | 0) + ',' + (z / 3 | 0), m = MUR.get(k); if (m && T - m[1] < .5) { stat.pamiec++; return m[0]; } if (ray > 4) return m ? m[0] : 1; ray++; const v = Math.max(.4, zaslona([x, World.y(x, z) + 1, z], ucho())[0]); MUR.set(k, [v, T]); if (MUR.size > 160) MUR.delete(MUR.keys().next().value); return v; }
  function tor(n, o) {
    A = Snd.A; const k = kanal(o.gr || 'gNpc'), we = A.createGain(), f = A.createBiquadFilter(), v = A.createGain(), e = { n, o, we, f, v, R: o.R || 10, vol: o.vol ?? 1, zas: [1, 20000, 0], zT: 0 }; f.type = 'lowpass'; f.frequency.value = 20000; v.gain.value = 0; we.connect(f).connect(v); const wlasny = gracz(n) || o.bezMiejsca || !isFinite(n.x + n.z); if (wlasny) v.connect(k); else { const p = e.pan = A.createPanner(); p.panningModel = Jakosc.q.efekty < .6 ? 'equalpower' : 'HRTF'; p.distanceModel = 'linear'; p.rolloffFactor = 0; v.connect(p).connect(k); } e.wlasny = wlasny; const r = poglos(); if (r && !o.suchy) { e.rs = A.createGain(); e.rs.gain.value = 0; v.connect(e.rs).connect(r); } ustaw(e, 1); AKT.push(e); return e;
  }
  function ustaw(e, od) {
    const t = A.currentTime, q = od ? .001 : .06, S = (p, v) => od ? p.setValueAtTime(v, t) : p.setTargetAtTime(v, t, q); if (e.wlasny) { S(e.v.gain, e.vol); if (e.rs) S(e.rs.gain, Life.inside ? .3 : pogA * .5); e.g0 = e.vol; return; } const P = polozenie(e.n), U = ucho(), dx = P[0] - U[0], dy = P[1] - U[1], dz = P[2] - U[2], d = Math.hypot(dx, dy, dz); if (T >= e.zT) { e.zT = T + (d < 10 ? .25 : .6); e.zas = zaslona(P, U, e.n); }
    const a = Math.atan2(dx, dz) - you.yaw, dh = Math.hypot(dx, dz), X = -Math.sin(a) * dh, Z = -Math.cos(a) * dh, tyl = Z > 0 ? cl(Z / Math.max(1, dh), 0, 1) : 0, gl = e.vol * zanik(d, e.R) * e.zas[0] * (1 - tyl * .1), n1 = Math.max(.5, d); e.d = d; e.g0 = gl; e.X = X; e.Z = Z; S(e.v.gain, gl); S(e.f.frequency, Math.min(e.zas[1], 20000 - tyl * 11000, Life.inside ? 14000 : 20000)); if (e.pan.positionX) { S(e.pan.positionX, X / n1); S(e.pan.positionY, dy / n1); S(e.pan.positionZ, Z / n1); } else e.pan.setPosition(X / n1, dy / n1, Z / n1); if (e.rs) S(e.rs.gain, Life.inside ? .38 : pogA * (.5 + .5 * Math.min(1, d / 10)) + (e.zas[2] ? .08 : 0));
  }
  function koniec(e) { const i = AKT.indexOf(e); if (i >= 0) AKT.splice(i, 1); try { e.we.disconnect(); e.f.disconnect(); e.v.disconnect(); e.pan && e.pan.disconnect(); e.rs && e.rs.disconnect(); } catch {} }
  // dźwięk robiony w kodzie, na przykład szczeknięcie, przypięty do miejsca w świecie
  function przy(n, o, f, sek = 2) { if (!Snd.gotowy() || !gracz(n) && odl(n) > (o.R || 10) || AKT.length > (Jakosc.q.efekty < .6 ? 5 : 9)) return null; const e = tor(n, o); e.do_ = T + sek; Snd.przez(e.we, f); return e; }
  // nagranie: zwraca funkcję, która je ucisza
  function nagranie(F, sr, n, o) { if (!Snd.gotowy()) return null; const e = tor(n, o); e.do_ = T + F.length / sr + 1; const s = Snd.glos(F, sr, { ...o, vol: 1, wyj: e.we, koniec: () => { koniec(e); o.koniec && o.koniec(); } }); return () => s(); }

  // ---------- zwierzęta ----------
  // odzywają się tylko z powodem: strach, ból, złość, głaskanie, powitanie; każde rzadko i nigdy chórem
  const ZAS = { cat: 9, hog: 5, pig: 16, hen: 14, duck: 16, sheep: 26, dog: 30, fox: 26, cow: 38, horse: 34, lion: 45, elephant: 48, deer: 26, camel: 26, monkey: 24, uni: 24, dragon: 40, bird: 22, owl: 28 }, WAGA = { bol: 1, zly: .9, strach: .55, glask: .8, wita: .5, zew: .3, klakson: .35 }; let zwT = -9;
  function zwierz(b, powod = 'zew', moc = 1) { if (!b || !b.k || !g) return 0; const R = slychac(ZAS[b.k] || 14), d = odl(b), n = b; if (d > R || T < (b.glT || 0) && powod !== 'bol' || T - zwT < (powod === 'bol' ? .4 : 3) || Math.random() > (WAGA[powod] || .3) * prof().zw * (powod === 'bol' ? 2 : 1)) return 0; if (powod !== 'bol' && GRA.some(e => e.do_ > T && e.p < 4)) return 0; b.glT = T + rnd(16, 40) / Math.max(.6, prof().zw); zwT = T; zapis(b, 'zwierzę', powod, d, 'gra'); przy(b, { R, gr: 'gZw', vol: moc * 1.3 * (b.wys ? cl(.55 + b.wys * .5, .6, 1.25) : 1), p: 6 }, () => Snd.voice(b.k, 1, 0), 2.5); return 1; }

  // ---------- hałas: ludzie i zwierzęta odwracają głowę do źródła, z naturalnym opóźnieniem ----------
  // opis słyszalnego dźwięku jako tekst, z kierunkiem liczonym od kamery; tylko to, co naprawdę słychać z miejsca postaci
  const ODG = { huk: 'huk', krzyk: 'krzyk', wypadek: 'trzask blachy', klakson: 'klakson', pol: 'syrena policji', kar: 'syrena karetki', str: 'syrena straży', grom: 'grzmot', pies: 'szczekanie psa' }, ODT = {}; let odE = null, odT = 0;
  function opis(rodz, x, z, R = 30) { if (!Poz.w.napodg || !g || !ODG[rodz]) return; const t = performance.now(), d = x === undefined ? 0 : Math.hypot(x - you.x, z - you.z); if (d > R || t - (ODT[rodz] || -1e9) < 6000) return; ODT[rodz] = t; let k = ''; if (d > 3) { const a = Math.atan2(x - you.x, z - you.z) - you.yaw, c = Math.cos(a), s = Math.sin(a); k = Math.abs(s) > .5 ? s > 0 ? ' z lewej' : ' z prawej' : c > 0 ? ' z przodu' : ' z tyłu'; } odE ||= document.getElementById('odg'); if (!odE) return; odE.textContent = `[${ODG[rodz]}${k}]`; odE.hidden = false; clearTimeout(odT); odT = setTimeout(() => { odE.hidden = true; }, 2600); }
  const HAL = []; function halas(x, z, R = 20, rodz = 'huk', kto = null) { if (!g || Life.inside) return; if (!kto || kto !== you.car) opis(rodz, x, z, R); if (HAL.some(h => T - h.t < 1.2 && Math.hypot(h.x - x, h.z - z) < 5 && h.R >= R)) return; HAL.push({ x, z, R, t: T }); while (HAL.length && T - HAL[0].t > 3) HAL.shift(); for (const n of g.npcs) { if (n === kto || !n.u || n.u.kind !== 'human' || n.down || n.cop && rodz === 'klakson') continue; const d = Math.hypot(n.x - x, n.z - z); if (d > R || d < .5) continue; n.slysz = { x, z, t: T + .22 + d / 340 + rnd(0, .5) + (n.talk > T ? .4 : 0), rodz, sila: 1 - d / R }; } for (const b of World.beasts) { const d = Math.hypot(b.x - x, b.z - z); if (d < R * 1.1 && !b.tum) b.slysz = { x, z, t: T + .12 + rnd(0, .25), rodz, sila: 1 - d / (R * 1.1) }; } }

  // ---------- co klatkę ----------
  let napT = 0; function tick(dt) {
    T = g.T; A = Snd.A || null; ray = 0; for (let i = GRA.length - 1; i >= 0; i--) if (GRA[i].do_ < T - .05) GRA.splice(i, 1); for (const [n, e] of EV) if (T >= e.gotowe) { EV.delete(n); rozlicz(e); } if (!A) return; Kroki.grzej();
    for (const e of [...AKT]) { if (e.do_ < T) { koniec(e); continue; } if (!e.wlasny && e.n.g && e.n.g.parent === null) { koniec(e); continue; } ustaw(e); }
    if ((miejsceT -= dt) < 0) { miejsceT = .8; let k = 0; if (!Life.inside) for (const s of g.lists(you.x, you.z).solid || []) if (s.h > 3 && Math.abs(s.x - you.x) < s.a + 13 && Math.abs(s.z - you.z) < s.b + 13) k++; pogA = Math.min(.17, k * .045); if (pog) poglos(); for (const q in KAN) kanal(q); }
    // ważna wypowiedź lekko przycisza tło, ale nigdy go nie wyłącza
    const w = GRA.some(e => e.do_ > T && e.p <= 4) ? .72 : 1; if (Math.abs(napT - w) > .01) { napT = w; Snd.tlo(ust('gOto') / .8 * w); }
  }
  // próbka po przesunięciu suwaka, żeby od razu słychać różnicę
  function probka(k) { if (!Snd.gotowy()) return; for (const e of [...GRA]) e.stop && e.stop(); GRA.length = 0; if (k === 'gZw') przy(you, { gr: k, vol: 1, bezMiejsca: 1 }, () => Snd.voice('dog', 1, 0), 2); else if (k === 'gBol') Glosy.uraz(you, 'jek', { p: 3, R: 10, gr: k }); else if (k !== 'gOto') Glosy.mow(you, 'czesc', { dialog: 1, gr: k }); }
  function cisza() { for (const e of [...GRA]) e.stop && e.stop(); GRA.length = 0; EV.clear(); for (const e of [...AKT]) koniec(e); }
  return { init(G) { g = G; you = G.you; T = g.T || 0; }, tick, wolno, powiedzial, swieze, uraz, zPredkosci, zObrazen, zwierz, halas, opis, mur, przy, nagranie, zanik, zaslona, polozenie, ucho, cisza, probka, prof, KAT, SZANSA, DOM, ust, odswiez() { napT = 0; for (const q in KAN) kanal(q); }, get log() { return LOG; }, get gra() { return GRA; }, get tory() { return AKT; }, get bol() { return BOL; }, get zdarzenia() { return EV; }, stat, niemy, zeruj() { TEKST.clear(); BOL.length = 0; ostNpc = -99; ostNpcN = ostKto = null; zwT = -9; LOG.length = 0; } };
})();
