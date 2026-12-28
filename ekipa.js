// Ekipa: zaprzyjaźniony mieszkaniec idzie z tobą, wsiada do auta, pomaga w misjach i ma swój talent.
// Naraz mogą iść dwie osoby. Znajomy z jednym serduszkiem może się przejść, a z dwoma może dołączyć na stałe.
const Ekipa = (() => {
  const PI = Math.PI, TH = window.THREE, rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = l => l[Math.random() * l.length | 0], gl = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, obr = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k);
  let g = null, you = null, K = null, S = null; const D = (x, z) => Math.hypot(x - you.x, z - you.z), E = [], ILE = 2, MAX = 8;
  // talent: [nazwa, co daje]
  const TAL = {
    mechanik: ['Mechanik', 'Naprawi twoje auto na miejscu i za darmo. Potem chwilę odpoczywa.'],
    pilot: ['Pilot rajdowy', 'Gdy siedzi w aucie, koła lepiej trzymają się drogi.'],
    nurek: ['Nurek', 'Uczy cię oddychać spokojnie. Wystarcza ci powietrza na dłużej.'],
    biegacz: ['Biegacz', 'Nadaje tempo. Biegniesz dłużej bez zadyszki.'],
    zwiadowca: ['Zwiadowca', 'Zaznacza na mapie sekrety, które są blisko.'],
    malarz: ['Malarz', 'Murale i sprzątanie dzielnic idą dwa razy szybciej.'],
    zbieracz: ['Zbieracz', 'W misjach zbiera rzeczy szybko jak wiatr.'],
    cichy: ['Cichy krok', 'Gdy kogoś śledzicie, trudniej was zauważyć.'],
    silacz: ['Siłacz', 'Podsadza cię, więc wejdziesz na wyższy mur.'],
  };
  const STALI = { Kuba: 'biegacz', Zosia: 'zwiadowca', 'Majster Zbyszek': 'mechanik', Olek: 'pilot', Hania: 'malarz', Lena: 'zbieracz', 'Pan Tadek': 'cichy', 'Strażak Marek': 'silacz', 'Cień': 'cichy' };
  const talent = n => { if (STALI[n]) return STALI[n]; let h = 7; for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0; const L = Object.keys(TAL); return L[h % L.length]; };
  const d = () => Nowe.d('ekipa', { l: [], z: [], mis: 0 }), czlonek = n => d().l.find(q => q.n === n), poziom = q => Math.min(3, 1 + Math.floor((q.m || 0) / 4)), gwiazd = q => ['', 'poziom 1', 'poziom 2', 'poziom 3'][poziom(q)];
  const jest = t => E.find(n => n.eq && n.eq.t === t && !n.odch && !n.down), blisko = (t, r = 40) => { const n = jest(t); return n && (n.sz || !you.car && D(n.x, n.z) < r) ? n : null; };
  // mnożnik talentu: 1, gdy nikogo takiego nie ma; na drugim i trzecim poziomie działa mocniej
  const m = (t, ile) => { if (!g || !E.length) return 1; const n = blisko(t); return n ? 1 + (ile - 1) * (1 + .25 * (poziom(n.eq) - 1)) : 1; };
  const ma = id => id === 'cien' ? E.some(n => n.name === 'Cień') : !!blisko(id);

  // ---------- kto może iść ----------
  const nadaje = n => n && n.p && n.u && n.u.kind === 'human' && !n.cop && !n.zb && !n.zl && !n.mis && !n.inside && !n.down && !n.fr && (!n.n5 || n.n5 === 'watek' && n.wt === 'cien') && !/^(Pieszy|Przechodzień|Kierowca|Pasażer|Robotnik)/.test(n.name);
  function powitanie(n, t) { Snd.giggle(); City.resp(1); g.say(`${n.name}: ${t}`, 3600); }
  function wez(n) {
    if (E.some(q => q.name === n.name)) return null; if (E.length >= ILE) { g.say(`Idą już z tobą dwie osoby. Najpierw pożegnaj się z jedną z nich.`, 3600); return null; }
    const o = postac({ n: n.name, p: n.p, w: n.lines, s: n.wys5 }, n.x, n.z, n.h); if (n.n5 !== 'watek') { if (n.zaj && window.Zycie) try { Zycie.koniec(n); } catch { /* nie miał zajęcia */ } City.dropNpc(n); } return o;
  }
  function postac(q, x, z, h) { const o = g.person(q.p, x, z, q.n, q.w && q.w.length ? q.w : ['Dobrze iść razem.']); o.h = o.rh = h ?? you.h; o.n5 = 'ekipa'; o.buddy = 1; o.eq = czlonek(q.n) || null; o.gad = rnd(25, 50); o.g.position.set(x, g.floor(x, z), z); g.npcs.push(o); E.push(o); zapisz(); return o; }
  const zapisz = () => { d().z = E.filter(n => n.eq && !n.odch).map(n => n.name); Nowe.save(); };
  function przyjmij(n) { // dołącza na stałe
    const L = d().l; if (czlonek(n.name)) return; if (L.length >= MAX) return g.say(`W ekipie jest już ${MAX} osób. W telefonie możesz się z kimś pożegnać.`, 4000);
    const t = talent(n.name), q = { n: n.name, p: n.p, w: (n.lines || []).slice(0, 6), t, m: 0 }; L.push(q); let o = n.n5 === 'ekipa' ? n : E.length < ILE ? wez(n) : null; if (o) o.eq = q; zapisz(); Snd.fanfare(); g.hearts(n.x, World.y(n.x, n.z) + 2.6, n.z); K.toast(`${n.name} dołącza do ekipy!`); setTimeout(() => g.say(`${n.name}: ${TAL[t][0]} do usług! ${TAL[t][1]}`, 6500), 900);
  }
  function odeslij(n) { if (!n || n.odch) return; g.say(`${n.name}: ${pick(['Do zobaczenia!', 'Było super. Zadzwoń, gdy będę potrzebować się przydać!', 'Lecę do domu. Trzymaj się!'].filter((_, i) => i !== 1))}`, 2800); n.odch = .01; n.czeka = 0; zapisz(); }
  function zawolaj(q) { if (E.some(n => n.name === q.n)) return; if (E.length >= ILE) return g.say('Idą już z tobą dwie osoby. Najpierw pożegnaj się z jedną z nich.', 3600); if (Life.inside) return g.say('Wyjdź na dwór i zadzwoń jeszcze raz.', 3000); for (const o of [...g.npcs]) if (o.name === q.n && !o.n5 && !o.mis) City.dropNpc(o); const n = postac(q, you.x, you.z, you.h); daleko(n); g.say(`${q.n}: Już do ciebie biegnę!`, 3000); }
  // odpowiedzi w rozmowie: [napis, funkcja, styl]
  function menu(n, b, L) {
    if (n.n5 === 'ekipa') { L.push([n.czeka ? 'Chodź dalej' : 'Poczekaj tutaj', () => { n.czeka = n.czeka ? 0 : 1; g.say(`${n.name}: ${n.czeka ? 'Dobrze, czekam na ciebie.' : 'Idziemy!'}`, 2600); }]); if (!n.eq && b >= 2) L.unshift(['Dołącz do ekipy', () => przyjmij(n), 'go']); L.push(['Wracaj do siebie', () => odeslij(n)]); return; }
    if (!nadaje(n) || b < 1 && n.wt !== 'cien') return; if ((b >= 2 || n.wt === 'cien') && !czlonek(n.name)) L.unshift(['Dołącz do ekipy', () => przyjmij(n), 'go']); L.push(['Chodź ze mną', () => { const o = wez(n); if (o) powitanie(o, 'Super, idziemy razem!'); }]);
  }

  // ---------- fotele ----------
  // p: miejsce na nadwoziu, s: wielkość, do: kość, drz: wsiada przez drzwi pasażera, przod: siedzi obok kierowcy
  function fotele(r) {
    const u = r.g.userData, s = u.spec; if (r.npc && r.npc.net) return []; if (u.lodz) return (u.pasazer || []).map(p => ({ p, s: u.skala, do: u.nad })); if (!u.bones || !s || !s.seat || u.car === 'rower' || s.slow) return []; const { k, y } = siedzenie(u), L = [], b = u.bones[0], F = (x, z, o) => L.push({ p: [x, y + (o && o.dy || 0), z], s: k, do: b, ...o });
    if (u.two) { if (/^(motocykl|motor|quad)$/.test(u.car)) F(0, s.seat[2] - .42, { dwa: 1, dy: .06 }); return L; }
    if (u.drz) { const wolnyP = !r.pasaz && !r.npc; if (wolnyP) F(-s.seat[0], s.seat[2], { drz: 1, przod: 1 }); if (!/^(sport|pickup)$/.test(u.car)) for (const e of [-1, 1]) F(e * s.seat[0], s.seat[2] - .86, { drz: 1, tyl: 1 }); return L; }
    if (u.car === 'bus') { F(-.62, 1.35, { bok: 1, dy: .02 }); F(.62, 1.35, { bok: 1, dy: .02 }); return L; } if (u.car === 'heli') return L; if (!r.pasaz) F(-s.seat[0], s.seat[2], { bok: 1, przod: 1 }); return L;
  }
  const zajete = (r, i) => E.some(n => n.fr5 === r && n.fi === i) || Net.zajete(Net.ja, i) && you.car === r, OBOK = new TH.Vector3();
  // gdzie stanąć przy pojeździe: z prawej strony, a przy łodzi tam, gdzie jest brzeg
  function przy(r, f) { const u = r.g.userData, w = (u.wd || 1) + .7, z = f.p[2]; for (const e of [-1, 1]) { const x = r.x + Math.cos(r.h) * e * w + Math.sin(r.h) * z, q = r.z - Math.sin(r.h) * e * w + Math.cos(r.h) * z; if (g.free(x, q, .36, r)) return [x, q]; } return null; }

  // ---------- wsiadanie, jazda, wysiadanie ----------
  function posadz(n, r, i, f) {
    n.sz = { r, i, f }; n.wsi = null; n.sk5 = null; if (n.g.parent !== f.do) f.do.add(n.g); if (f.przod && r.g.userData.bones) { mount(r.g, n.g, 1); } else { n.g.scale.setScalar(f.s); n.g.rotation.set(0, 0, 0); n.g.position.set(...f.p); n.u.grip = null; }
    n.g.visible = true; if (f.dwa) { const k = f.s, u = r.g.userData; n.u.grip = [1, -1].map(e => new TH.Vector3(e * .2 / k, .62 / k, .3 / k)); n.u.ped = [1, -1].map(e => new TH.Vector3(e * .24 / k, (.36 - f.p[1]) / k, .16 / k)); n.u.lean = .22; dajKask(u, n.u); }
  }
  function zdejmij(n) { const s = n.sz; if (!s) return; if (s.f.przod) dismount(s.r.g, 1); if (s.f.dwa) zdejmijKask(n.u); n.u.grip = n.u.ped = null; n.sz = null; n.fr5 = null; n.g.parent && n.g.parent.remove(n.g); S.add(n.g); n.g.scale.setScalar(n.g.userData.sk0 || LUDZ); n.g.rotation.set(0, n.h, 0); }
  function naZiemi(n, x, z) { zdejmij(n); n.x = x; n.z = z; n.stoi = 0; n.g.position.set(x, g.floor(x, z), z); }
  const pelny = r => fotele(r).length === 0;
  function siedzi(n, dt) {
    const { r, i, f } = n.sz; if (!r.g.parent || n.g.parent !== f.do) { zdejmij(n); daleko(n); return; } n.x = r.x; n.z = r.z; n.h = n.rh = r.h; n.g.visible = r.g.visible; if (f.tyl && n.tylT < 1) { n.tylT = Math.min(1, n.tylT + dt * 2.6); const e = gl(n.tylT), x0 = -r.g.userData.spec.seat[0], z0 = r.g.userData.spec.seat[2]; n.g.position.set(x0 + (f.p[0] - x0) * e, f.p[1], z0 + (f.p[2] - z0) * e); }
    moveHuman(n.u, dt, 0, f.dwa ? 'bike' : 'sit'); if (you.car === r) return; if (you.wsi && you.wsi.r === r && you.wsi.tryb === 'wsiada') return;
    // gracz wysiadł: ekipa też, gdy auto stoi i jest gdzie stanąć
    if (Math.abs(r.v || 0) > 1.2 || r.alt > .5) { if (D(r.x, r.z) > 30) { zdejmij(n); daleko(n); } return; } if ((n.wyT = (n.wyT || 0) + dt) < .25) return; n.wyT = 0;
    if (f.drz) { const q = Wsiad.miejsce(r.g, n.g, -1); if (f.tyl && E.some(o => o !== n && (o.sz && o.sz.r === r && o.sz.f.przod || o.wsi && o.fr5 === r))) return; if (q && g.free(q.x, q.z, .34, r)) { if (f.przod) dismount(r.g, 1); n.g.position.set(-r.g.userData.spec.seat[0], f.p[1], r.g.userData.spec.seat[2]); n.sz = null; const W = Wsiad.wysiada(r.g, n.g, { st: -1, pas: 1, szybko: 1.35, gotowe: () => { n.wsi = null; n.fr5 = null; n.x = n.g.position.x; n.z = n.g.position.z; n.h = n.rh = n.g.rotation.y; n.g.scale.setScalar(n.g.userData.sk0 || LUDZ); } }); if (W) { n.wsi = W; return; } zdejmij(n); n.fr5 = null; } }
    const p = r.g.userData.lodz ? kolo(1.2, 3) : przy(r, f) || kolo(1.4, 4); if (!p) return; skok(n, null, p);
  }
  // krótki krok albo skok: na siodło, do łodzi i z powrotem
  function skok(n, cel, p) { const a = n.g.getWorldPosition(new TH.Vector3()); if (n.sz) { const r = n.sz.r; zdejmij(n); n.fr5 = null; n.h = r.h; } n.g.position.copy(a); n.sk5 = { t: 0, a, cel, p, s0: n.g.scale.x }; }
  function leci(n, dt) {
    const q = n.sk5, k = q.t = Math.min(1, q.t + dt * 2.3), e = gl(k); if (q.cel) { const { r, f } = q.cel; if (!r.g.parent) { n.sk5 = null; n.fr5 = null; return; } f.do.updateWorldMatrix(true, false); OBOK.set(...f.p).applyMatrix4(f.do.matrixWorld); n.g.scale.setScalar(q.s0 + (f.s - q.s0) * e); n.h = obr(n.h, r.h, dt * 9); } else { const w = mokro(...q.p); OBOK.set(q.p[0], w ? -.44 - 1.1 * LUDZ : g.floor(...q.p), q.p[1]); n.g.scale.setScalar(q.s0 + ((n.g.userData.sk0 || LUDZ) - q.s0) * e); }
    const x = q.a.x + (OBOK.x - q.a.x) * e, z = q.a.z + (OBOK.z - q.a.z) * e, y = q.a.y + (OBOK.y - q.a.y) * e + Math.sin(k * PI) * .42; n.x = x; n.z = z; n.g.visible = true; n.rh = n.h; g.pose(n, 0, y, dt, null); const B = n.u.bones, w = Math.sin(k * PI); B[7].rotation.x = -1.1 * w; B[8].rotation.x = 1.2 * w; B[9].rotation.x = -.5 * w; B[10].rotation.x = .9 * w;
    if (k >= 1) { n.sk5 = null; if (q.cel) { posadz(n, q.cel.r, q.cel.i, q.cel.f); Snd.put(); } else { n.x = q.p[0]; n.z = q.p[1]; if (mokro(n.x, n.z)) g.splash(n.x, n.z, 8); else Snd.land(); } }
  }
  function wsiadaj(n, r, dt) {
    const F = fotele(r); if (n.fr5 !== r) { const L = F.map((f, i) => i).filter(i => !zajete(r, i)); if (!L.length) { n.bez = r; return 0; } const drugi = E.length > 1 && F.length > 1 && E.indexOf(n) === 1; n.fi = L.find(i => drugi ? !F[i].przod : 1) ?? L[0]; n.fr5 = r; n.wsT = 0; } const f = F[n.fi]; if (!f) { n.fr5 = null; return 0; }
    const d = Math.hypot(r.x - n.x, r.z - n.z), v = Math.abs(r.v || 0); n.wsT += dt; if (v > 1.4 || d > 13 && !r.g.userData.lodz) return 0;
    if (f.drz) { if (f.przod && E.some(o => o !== n && o.fr5 === r && !o.sz && !o.czeka && !o.sk5 && Math.hypot(r.x - o.x, r.z - o.z) < 11)) return 0; if (E.some(o => o !== n && o.wsi && o.fr5 === r)) return 0; if (Klucze.zajety && you.wsi && you.wsi.P && you.wsi.P.st === -1) return 0;
      n.g.position.set(n.x, g.floor(n.x, n.z), n.z); const W = Wsiad.wsiada(r.g, n.g, { st: -1, bieg: 6.4, szybko: 1.45, wolno: 1, gotowe: () => { n.wsi = null; if (n.fr5 !== r || !g.npcs.includes(n)) return; n.tylT = f.tyl ? 0 : 1; posadz(n, r, n.fi, f); if (f.tyl) n.g.position.set(-r.g.userData.spec.seat[0], f.p[1], r.g.userData.spec.seat[2]); } }); if (!W) { skok(n, { r, f, i: n.fi }); return 1; } n.wsi = W; n.wsR = r; return 1; }
    const p = przy(r, f), e = p ? Math.hypot(p[0] - n.x, p[1] - n.z) : d; if (e < .7 || r.g.userData.lodz && d < 4.6 || n.wsT > 3.5 && d < 5) { if (f.bok) { Snd.door(); posadz(n, r, n.fi, f); } else skok(n, { r, f, i: n.fi }); return 1; } if (p) { ruch(n, p[0], p[1], 5.2, dt); return 1; } return 0;
  }

  // ---------- chodzenie ----------
  const mokro = (x, z) => World.wet(x, z) && !g.deck(x, z);
  function kolo(a, b, ukryte) { const y0 = (you.sy || 0); void y0; for (let i = 0; i < 36; i++) { const k = you.h + PI + (i % 2 ? 1 : -1) * i * .17, R = a + (b - a) * ((i * .37) % 1), x = you.x + Math.sin(k) * R, z = you.z + Math.cos(k) * R; if (g.free(x, z, .5) && (!mokro(x, z) || you.wet) && (!ukryte || g.kryte(x, z, 125))) return [x, z]; } return null; }
  function daleko(n) { n.dal = .01; n.g.visible = false; n.fr5 = null; n.x = you.x; n.z = you.z; }
  function wroc(n) { const p = kolo(13, 24, 1); if (!p) return false; n.dal = 0; n.x = p[0]; n.z = p[1]; n.stoi = 0; n.h = n.rh = Math.atan2(you.x - n.x, you.z - n.z); return true; }
  // ---------- pociąg: ekipa dobiega do drzwi, zajmuje wolne fotele i wysiada razem z graczem ----------
  function fotelPoc(p, w0) { const W = [w0, ...p.wag].filter((w, i, L) => w.ms.length && L.indexOf(w) === i); for (const w of W) { const L = w.ms.map((m, i) => i).filter(i => !(w.osoby || []).some(o => o[0] === i) && !(you.poc && you.poc.w === w && you.poc.i === i)); if (!L.length) continue; const m = you.poc && you.poc.w === w && w.ms[you.poc.i]; if (m) L.sort((a, b) => Math.hypot(w.ms[a][0] - m[0], w.ms[a][2] - m[2]) - Math.hypot(w.ms[b][0] - m[0], w.ms[b][2] - m[2])); return { w, i: L[0] }; } return null; }
  function doPoc(n, dt, d0) {
    const p = you.poc.p, stoi = p.st && p.v < .05, f = d0 < 16 && fotelPoc(p, you.poc.w); if (!f) { if (d0 > 30 || g.kryte(n.x, n.z, 60)) return daleko(n); return stan(n, dt, 'wave'); }
    n.pocT = (n.pocT || 0) + dt; const q = Kolej.P(p.s - f.w.off + 2), nx = stoi ? p.st.nx * 1.9 : 0, nz = stoi ? p.st.nz * 1.9 : 0; if (stoi && n.pocT < 5 && Math.hypot(q.x + nx - n.x, q.z + nz - n.z) > .9) { ruch(n, q.x + nx, q.z + nz, 4.6, dt); return stan(n, dt); }
    n.pocT = 0; n.poc5 = { w: f.w, e: [f.i, null], t: 0 }; (f.w.osoby ||= []).push(n.poc5.e); if (n.g.parent !== S) S.add(n.g); if (E.indexOf(n) === 0) g.say(`${n.name}: ${pick(['Zajmuję miejsce przy oknie!', 'Lubię pociągi. Ciekawe, co będzie za oknem.', 'Jedziemy! Tylko nie przegapmy stacji.'])}`, 3000); wPoc(n, dt);
  }
  function wPoc(n, dt) { const { w, e } = n.poc5, k = LUDZ * .94, m = w.ms[e[0]], o = w.obr ? -1 : 1, s = Math.sin(w.h), c = Math.cos(w.h), X = m[0] * o, Z = m[2] * o; n.x = w.x + X * c + Z * s; n.z = w.z - X * s + Z * c; n.h = n.rh = w.h + (o < 0 ? PI : 0); n.g.visible = true; n.u.grip = null; n.g.scale.setScalar(k); n.g.position.set(n.x, w.gy + m[1] - 1.1 * k + .06, n.z); n.g.rotation.set(0, n.h, 0); moveHuman(n.u, dt, 0, 'sit'); }
  function zPoc(n) { const { w, e } = n.poc5, i = (w.osoby || []).indexOf(e); if (i >= 0) w.osoby.splice(i, 1); n.poc5 = null; n.g.scale.setScalar(n.g.userData.sk0 || LUDZ); n.x = you.x; n.z = you.z; const y0 = g.floor(you.x, you.z); for (const R of [1.3, 1.9, 2.6]) for (let j = 0; j < 12; j++) { const a = you.h + PI + (j % 2 ? 1 : -1) * j * .27, x = you.x + Math.sin(a) * R, z = you.z + Math.cos(a) * R; if (g.free(x, z, .4) && Math.abs(g.floor(x, z) - y0) < .3 && !E.some(q => q !== n && Math.hypot(q.x - x, q.z - z) < .8)) { n.x = x; n.z = z; n.h = n.rh = you.h; return; } } daleko(n); }
  const RUCH = { v: 0 }; function ruch(n, x, z, v, dt) { if (mokro(n.x, n.z) || you.wet && mokro(x, z)) { const dx = x - n.x, dz = z - n.z, q = Math.hypot(dx, dz) || 1, s = Math.min(q, 2.9 * dt); n.h = obr(n.h, Math.atan2(dx, dz), dt * 6); [n.x, n.z] = g.push(n.x + dx / q * s, n.z + dz / q * s, .45); RUCH.v = 2.9; } else { Zycie.idz(n, x, z, v, dt); RUCH.v = v; if (n.stoi > .35) { n.obj5 = g.T + .8; n.ob5 = -(n.ob5 || 1); n.stoi = 0; } if (n.obj5 > g.T) { const a = Math.atan2(x - n.x, z - n.z) + n.ob5 * 1.25; Zycie.idz(n, n.x + Math.sin(a) * 2, n.z + Math.cos(a) * 2, v, dt); } } }
  function stan(n, dt, klip) { // ustawia postać: na lądzie albo w wodzie
    n.g.visible = D(n.x, n.z) < 125; if (mokro(n.x, n.z)) { const f = Math.sin(g.T * 1.9 + n.x) * .035, p = RUCH.v > 0; g.pose(n, 0, (p ? .04 : -.44) - 1.1 * LUDZ + f, dt, p ? 'plynie' : 'wodaStoi'); } else g.pose(n, RUCH.v, g.floor(n.x, n.z), dt, klip || (n.talk > g.T ? 'talk' : null)); }
  function idzie(n, dt) {
    RUCH.v = 0; const i = E.indexOf(n), R = Story.run, s = R && R.s, d0 = D(n.x, n.z); if (n.poc5) { if (you.poc && !n.odch) return wPoc(n, dt); if (!n.odch && (n.poc5.t += dt) < .5 + i * .6 && d0 < 30) return wPoc(n, dt); zPoc(n); return; } if (!you.poc) n.pocT = 0;
    if (n.odch) { n.odch += dt; const a = Math.atan2(n.x - you.x, n.z - you.z); ruch(n, n.x + Math.sin(a) * 5, n.z + Math.cos(a) * 5, 3.4, dt); stan(n, dt, n.odch < 1.2 ? 'wave' : null); if (n.odch > 2 && (g.kryte(n.x, n.z, 60) || n.odch > 25)) usun(n); return; }
    if (n.dal) { n.g.visible = false; n.x = you.x; n.z = you.z; n.dal += dt; if (Life.inside || you.sky || you.poc || you.tum || n.dal < 1) return; if (you.car && (Math.abs(you.car.v) > 1 || you.car.alt > .5 || pelny(you.car) || n.dal < 3)) return; if (you.wet && !you.car) return; wroc(n); return; }
    if (n.czeka) { if (d0 > 160) { n.g.visible = false; return; } if (d0 < 9) n.h = obr(n.h, Math.atan2(you.x - n.x, you.z - n.z), dt * 5); return stan(n, dt, g.T % 23 < 3 ? 'rozglad' : null); }
    if (you.poc && !n.odch) return doPoc(n, dt, d0); if (you.poc || you.sky) { if (d0 > 30 || g.kryte(n.x, n.z, 60)) return daleko(n); return stan(n, dt, 'wave'); }
    const cel = you.car || you.wsi && you.wsi.tryb === 'wsiada' && you.wsi.r; if (cel) {
      if (n.bez !== cel) { const q = wsiadaj(n, cel, dt); if (n.wsi || n.sz || n.sk5) return; if (q) return stan(n, dt); } else if (!n.bezT || g.T - n.bezT > 40) { n.bezT = g.T; if (i === 0 || fotele(cel).length) g.say(`${n.name}: Tu nie ma dla mnie miejsca. Dogonię cię!`, 3200); }
      const v = Math.abs(cel.v || 0); if (d0 > 14 && !n.wolal && n.bez !== cel) { n.wolal = 1; g.say(`${n.name}: Hej! Poczekaj na mnie!`, 2600); } if (d0 > 46) { n.wolal = 0; return daleko(n); } if (d0 > 5) ruch(n, cel.x, cel.z, d0 > 9 ? 6.2 : 4.4, dt); else if (v < 1.5) n.h = obr(n.h, Math.atan2(cel.x - n.x, cel.z - n.z), dt * 6); return stan(n, dt);
    }
    n.fr5 = null; n.bez = null; n.wolal = 0; if (d0 > 38) return daleko(n); if (s && s.cicho) { if (d0 < 12 || n.cich) { n.cich = 1; n.h = obr(n.h, Math.atan2(you.x - n.x, you.z - n.z), dt * 4); return stan(n, dt); } } else n.cich = 0;
    if (pomoc(n, dt, R, s)) return stan(n, dt, n.pk); const T = window.Dzielnice && Dzielnice.praca && Dzielnice.praca(n, dt, ruch); if (T) return T === 2 ? 1 : stan(n, dt, null);
    // idzie luźno za graczem: rusza, gdy zostaje w tyle, i zatrzymuje się obok
    if (d0 > 3.3) n.id5 = 1; else if (d0 < 2) n.id5 = 0; if (n.id5) { const a = you.h + PI + (i ? .75 : -.75), x = you.x + Math.sin(a) * 1.6, z = you.z + Math.cos(a) * 1.6; ruch(n, x, z, d0 > 11 ? 7.4 : d0 > 5 ? Math.max(4.6, (you.v || 0) + .8) : Math.max(1.9, Math.min(6, (you.v || 0))), dt); if (n.stT === undefined) n.stT = 0; n.stT = Math.hypot(n.x - (n.ox || 0), n.z - (n.oz || 0)) < RUCH.v * dt * .3 ? n.stT + dt : 0; if (n.stT > 2.4 && g.kryte(n.x, n.z, 60)) { n.stT = 0; daleko(n); } n.ox = n.x; n.oz = n.z; }
    else { const o = E.find(q => q !== n && !q.sz && Math.hypot(q.x - n.x, q.z - n.z) < .9); if (o) { const a = Math.atan2(n.x - o.x, n.z - o.z) + .01; [n.x, n.z] = g.push(n.x + Math.sin(a) * dt * 1.4, n.z + Math.cos(a) * dt * 1.4, .45); } if (d0 < .85) { const a = Math.atan2(n.x - you.x, n.z - you.z); [n.x, n.z] = g.push(n.x + Math.sin(a) * dt * 2, n.z + Math.cos(a) * dt * 2, .45); RUCH.v = 1.6; } const spokoj = (you.v || 0) < .3; n.h = obr(n.h, spokoj && Math.sin(g.T * .21 + i * 2) > .2 ? you.h + Math.sin(g.T * .4 + i) * .6 : Math.atan2(you.x - n.x, you.z - n.z), dt * 4); }
    stan(n, dt, !n.id5 && !(n.talk > g.T) && (g.T + i * 9) % 26 < 3 ? 'rozglad' : null);
  }

  // ---------- pomoc w misjach ----------
  function pomoc(n, dt, R, s) {
    n.pk = null; if (!s || Life.inside) { oddaj(n); return false; } const szyb = n.eq && n.eq.t === 'zbieracz' ? 6.6 : 4.4;
    if (s.get && s.get > 1 && R.bits.length) { let b = n.bz; if (!b || !R.bits.includes(b)) { b = null; let bd = 26; for (const q of R.bits) { if (q.wz || E.some(o => o !== n && o.bz === q) || D(q.x, q.z) > 48 || D(q.x, q.z) < 3.5) continue; const e = Math.hypot(q.x - n.x, q.z - n.z); if (e < bd) { bd = e; b = q; } } n.bz = b; n.bzT = 0; } if (b) { n.bzT += dt; ruch(n, b.x, b.z, szyb, dt); if (Math.hypot(b.x - n.x, b.z - n.z) < 1.1) { b.wz = 1; n.bz = null; n.zeb = (n.zeb || 0) + 1; if (n.zeb % 3 === 1) g.say(`${n.name}: ${pick(['Mam jeden!', 'Tu był następny!', 'Znalezione!'])}`, 2000); } else if (n.bzT > 11) { b.wz5 = 1; n.bz = null; } return true; } }
    if (s.nos && R.A) { const zost = R.n - R.k - (R.nies ? 1 : 0) - E.filter(o => o.nies5).length; if (n.nies5) { const [x, z] = R.B; ruch(n, x, z, 2.3, dt); n.pk = 'carry'; if (Math.hypot(x - n.x, z - n.z) < 1.8) { const o = n.nies5; oddaj(n, 1); const k = Kroki5.model(s.nos.kit), a = R.k * 2.1; k.position.set(x + Math.cos(a) * .7, World.y(x, z), z + Math.sin(a) * .7); S.add(k); R.kpl.push(k); R.k++; Snd.put(); Snd.get(); void o; } return true; }
      if (zost > (R.nies ? 0 : 1) || zost > 0 && R.nies) { const [x, z] = R.A; ruch(n, x, z, 3.4, dt); if (Math.hypot(x - n.x, z - n.z) < 1.8) { const q = R.kpl.shift(); if (q) S.remove(q); const o = Kroki5.model(s.nos.kit), k = 1 / n.g.scale.x; o.scale.setScalar(k); o.position.set(0, .86, .52); n.g.add(o); n.nies5 = o; Snd.put(); } return true; } }
    if (s.gon && R.u && !R.u.mam) { const q = R.u, e = Math.hypot(q.x - n.x, q.z - n.z); if (q.ucieka && e < 40) { if (e > 1.6) ruch(n, q.x, q.z, 5.3, dt); return true; } }
    return false;
  }
  function oddaj(n) { if (n.nies5) { n.nies5.parent && n.nies5.parent.remove(n.nies5); n.nies5 = null; } n.bz = null; }

  // ---------- gadanie po drodze ----------
  const MOWI = [
    [() => Life.night ? Life.night() : Zycie.noc, ['Popatrz, ile gwiazd!', 'Nocą to miasto wygląda jak z pudełka z brokatem.', 'Trzymajmy się latarni, dobrze?']], [() => Pogoda.s.opad > .4, ['Mam kalosze, a ty?', 'Lubię, jak deszcz bębni o dach.', 'Po deszczu będzie tęcza. Zobaczysz!']],
    [() => you.car && Math.abs(you.car.v) > 24, ['Trochę szybko, co?', 'Trzymam się mocno!', 'Pasy zapięte? Pasy zapięte!']], [() => you.car, ['Świetnie się z tobą jeździ.', 'Zagrasz coś w radiu?', 'Za rogiem jest ładny widok.', 'Zielone! Możemy jechać.']], [() => you.wet, ['Zimna!', 'Kto pierwszy na brzegu?']],
    [() => !!Story.run, ['Damy radę, jest nas więcej.', 'Powiedz, co mam robić.', 'Taka robota to ja rozumiem!']], [() => 1, ['Dokąd teraz?', 'Lubię takie spacery.', 'Wiesz, że na dachach też bywają skarby?', 'Zgłodniałam trochę. Zjemy coś?', 'Pamiętasz, jak się poznaliśmy?', 'Fajnie jest iść razem.']],
  ];
  let gadT = 40; function gadanie(dt) { if ((gadT -= dt) > 0) return; gadT = rnd(38, 80); if (g.open || Life.inside || you.wsi || Life.rozmowa && Life.rozmowa()) return; const L = E.filter(n => !n.odch && !n.dal && !n.down && !n.wsi && (n.sz || D(n.x, n.z) < 9)); if (!L.length) return; const n = pick(L), w = MOWI.filter(q => { try { return q[0](); } catch { return 0; } }), T = Math.random() < .3 && n.lines ? n.lines : pick(w)[1]; let t = pick(T); if (/łam\b/.test(t) && Zycie.ona && !Zycie.ona(n)) t = t.replace(/łam\b/g, 'łem'); n.talk = g.T + 2.6; g.say(`${n.name}: ${t}`, 3600); }

  // ---------- mechanik i misje ----------
  function naprawa() { const n = blisko('mechanik', 25); if (!n) return null; const L = g.rides.filter(r => !r.g.userData.lodz && Math.hypot(r.x - you.x, r.z - you.z) < 5 && (r.hp < 92 || r.dead || r.fire)); return L.length ? [n, L[0]] : null; }
  function misja() { d().mis++; for (const n of E) if (n.eq && !n.odch) { const a = poziom(n.eq); n.eq.m = (n.eq.m || 0) + 1; if (Life.friend) Life.friend(n, 6); if (poziom(n.eq) > a) setTimeout(() => { Snd.level(); K.toast(`${n.name}: ${TAL[n.eq.t][0].toLowerCase()}, ${gwiazd(n.eq)}!`); }, 2500); } if (E.length) Nowe.save(); }

  // ---------- telefon ----------
  function okno() {
    const b = K.win('Ekipa'), L = d().l; b.append(K.el('p', '', L.length ? 'Zadzwoń, a przybiegnie. Naraz mogą iść z tobą dwie osoby. Po czterech wspólnych misjach talent działa mocniej.' : 'Nikogo tu jeszcze nie ma. Rozmawiaj z mieszkańcami, żartuj z nimi i pomagaj im. Kto ma dwa serduszka, może dołączyć do ekipy: w rozmowie pojawi się przycisk „Dołącz do ekipy”.')); const G = K.el('div', 'list ekipa'); b.append(G);
    for (const q of L) { const w = K.el('div'), t = K.el('div'), z = E.find(n => n.name === q.n && !n.odch); try { w.append(g.snap(human(q.p), 72)); } catch { /* bez portretu */ } t.append(K.el('b', '', `${q.n}${z ? ' (idzie z tobą)' : ''}`), K.el('p', '', `${TAL[q.t][0]}, ${gwiazd(q)}. ${TAL[q.t][1]}`)); const P = K.el('div', 'rz'); P.append(z ? K.btn('Wracaj do domu', () => { g.hide(); odeslij(z); }, 'alt') : K.btn('Zadzwoń', () => { g.hide(); zawolaj(q); }, 'go'), K.btn('Pożegnaj', () => K.pie(`Pożegnać się na dobre? ${q.n}`, [['Tak, odchodzi z ekipy', () => { if (z) odeslij(z); L.splice(L.indexOf(q), 1); zapisz(); okno(); }], ['Nie, zostaje', () => okno(), 'go']]))); t.append(P); w.append(t); G.append(w); }
    const idzie = E.filter(n => !n.eq && !n.odch); if (idzie.length) b.append(K.el('p', '', `Na spacerze: ${idzie.map(n => n.name).join(', ')}.`)); const moga = Object.entries(Life.d.fr || {}).filter(([n, v]) => v >= 40 && !czlonek(n)).map(q => q[0]).slice(0, 8); if (moga.length) b.append(K.el('p', '', `Lubią cię i chętnie dołączą, gdy ich odwiedzisz: ${moga.join(', ')}.`)); return b;
  }

  function usun(n) { oddaj(n); if (n.poc5) zPoc(n); if (n.sz) zdejmij(n); if (n.wsi) { Wsiad.przerwij(n.wsi); n.wsi = null; } const i = E.indexOf(n); if (i >= 0) E.splice(i, 1); City.dropNpc(n); n.g.parent && n.g.parent.remove(n.g); }
  let start = 0, sprT = 1; const od = () => { for (const n of [...E]) usun(n); E.length = 0; start = 0; }; Nowe.dodaj('ekipa', {
    nlicz: 'Przyjaciele w ekipie', init(G) { g = G; you = G.you; K = Life.kit; S = G.S; },
    npc(n, dt) { if (n.n5 !== 'ekipa' || n.down) return false; if (Life.inside) return true; if (n.nies5 && !(Story.run && Story.run.s && Story.run.s.nos)) oddaj(n); if (window.Akcja && window.Teren && Teren.bron && Teren.bron(n, dt)) return true; if (n.sk5) { leci(n, dt); return true; } if (n.sz) { siedzi(n, dt); return true; } idzie(n, dt); return true; },
    tick(dt) {
      if (!start && g.started !== false && !Life.inside && you.x) { start = 1; for (const q of d().z.slice(0, ILE)) { const o = czlonek(q); if (o && !E.some(n => n.name === q)) { const n = postac(o, you.x, you.z, you.h), p = kolo(2, 5); if (p) { n.x = p[0]; n.z = p[1]; } } } }
      if ((sprT -= dt) < 0) { sprT = .8; for (const n of [...E]) { if (!g.npcs.includes(n)) { const i = E.indexOf(n); E.splice(i, 1); oddaj(n); zapisz(); K.toast(`${n.name} odpoczywa w domu.`); } } if (E.length) for (const o of [...g.npcs]) if (!o.n5 && !o.mis && !o.menu && E.some(n => n.name === o.name) && !(D(o.x, o.z) < 25 && !g.kryte(o.x, o.z))) City.dropNpc(o); }
      for (const n of E) { if (n.wsi && n.wsR && n.wsi.tryb === 'wsiada' && n.wsi.faza === 0 && Math.abs(n.wsR.v || 0) > 1.4) { Wsiad.przerwij(n.wsi); n.wsi = null; n.x = n.g.position.x; n.z = n.g.position.z; n.g.scale.setScalar(n.g.userData.sk0 || LUDZ); } if (n.wsi && !Wsiad.L.includes(n.wsi)) { n.wsi = null; n.fr5 = null; n.g.scale.setScalar(n.g.userData.sk0 || LUDZ); if (!n.g.parent) S.add(n.g); } if (n.wsi) { n.x = n.g.position.x; n.z = n.g.position.z; } }
      gadanie(dt);
    },
    nearby() { if (you.car || Life.inside) return null; const q = naprawa(); if (!q || q[0].odp > g.T) return null; const [n, r] = q; return [[2.2, `Poproś o naprawę: ${n.name}`, () => { n.odp = g.T + 150; Snd.hammer(); setTimeout(Snd.hammer, 500); K.fade(() => { g.repair(r); for (let i = 0; i < 3; i++) g.spark(r.x + rnd(-2, 2), 1.6, r.z + rnd(-2, 2), 8); g.say(`${n.name}: Gotowe! Jeździ jak nowe.`, 3500); }, 1200, `${n.name} naprawia auto`); }, 1]]; },
    licz: () => [Math.min(6, d().l.length), 6],
  });
  return { lista: () => d().l, E, TAL, m, ma, blisko, menu, wez, przyjmij, odeslij, zawolaj, misja, okno, fotele, daleko, usun, od, gon: () => E.filter(n => !n.odch && !n.dal && !n.sz).length };
})();
window.Ekipa = Ekipa;
