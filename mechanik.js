// Mechanik na drodze: wysiada, ogląda auto i mówi, co dalej. Drobiazgi naprawia od ręki, a gdy się nie da,
// decyduje gracz: warsztat, laweta pod dom, próba mimo wszystko, sprzedaż wraku albo zostawienie auta.
const Mechanik = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.random() * l.length | 0]; let g = null, you = null, K = null, M = null;
  const n = () => M && M.e.L[0], T = k => pick(KW.mechanik[k]), mow = (k, s) => { const o = n(), t = T(k); if (!o) return 0; o.name = 'Mechanik'; const d = Zycie.dymek(o, t, s || Math.max(3, t.length * .075)); M.mowi = g.T + Math.max(2.2, t.length * .068); return d; };
  const D = o => Math.hypot(o.x - you.x, o.z - you.z), kuc = () => Ruchy.jest ? 'u_naprawia' : 'kneel', rece = () => Ruchy.jest ? 'u_rece' : 'biodra';
  function start(e, r, el) { if (M) koniec(); M = { e, r, el, st: 'wita', t: 0, pr: 0, x0: r.x, z0: r.z }; if (e.L[0]) e.L[0].name = 'Mechanik'; mow('wita'); }
  // co się stało z autem: 'pal' pusty bak, 'kolo' kapeć, 'da' drobiazg, 'nie' trzeba na warsztat, 'spal' spalone
  function ocena(r, el) { const s = Silnik.zniszczenia.stan(r.g), hp = r.hp ?? 100; if (r.spalony) return 'spal'; if (hp <= 0 && Podz.ma(r) && Podz.stan(r).sil !== undefined && hp < -1) return 'nie'; if (s.czesci >= 3 || s.h.length > 11 || hp <= 0 && s.h.length > 4 || r.fireT > 0) return 'nie'; if (el) return 'pal'; if (Warsztat.flak(r)) return 'kolo'; return hp <= 0 && Math.random() < .55 ? 'nie' : 'da'; }
  const cel = () => { const { r } = M, i = M.oc === 'kolo' ? Warsztat.flak(r) : 0, s = Math.sin(r.h), c = Math.cos(r.h), u = r.g.userData; if (i) { const a = u.at[i - 1], b = Math.sign(a[0]) * (Math.abs(a[0]) + .75); return [r.x + c * b + s * a[2], r.z - s * b + c * a[2]]; } return [r.x + s * (u.len + .75), r.z + c * (u.len + .75)]; };
  const dalej = st => { M.st = st; M.t = 0; };
  const zabierz = (Z, kw) => () => { if (Serwis.holowanie) return g.say('Laweta już jedzie.', 2500); mow(kw); const r = M.r; if (Serwis.zamow(r, Z)) dalej('konczy'); };
  function pyta() {
    if (!M || !n()) return; const { r } = M, W = Serwis.zaklad(), H = Serwis.podDom(), wl = r.own && City.card.cars.find(q => q.id === r.own), L = [[`Na warsztat: ${K.money(Serwis.cenaL(r, W))}`, zabierz(W, 'warsztat'), 'go'], [`Pod mój dom: ${K.money(Serwis.cenaL(r, H))}`, zabierz(H, 'dom')]];
    if (!M.pr && M.oc !== 'spal') L.push(['Spróbuj mimo wszystko', () => { M.pr = 1; mow('probuj'); dalej('probuje'); }]); if (wl) { const c = Math.max(5, Math.round((TRYB18 ? .12 : .15) * City.wartosc(r.kind))); L.push([`Sprzedaj wrak: ${K.money(c)}`, () => { mow('zlom'); K.pie('Mechanik odkupi wrak na części.', [[`Zgoda, ${K.money(c)}`, () => { mow('zlomTak'); sprzedaj(r, wl, c); dalej('konczy'); }, 'go'], ['Jednak nie', pyta]], n()); }]); }
    L.push(['Taksówka dla mnie', () => { mow('taxi'); Telefon.taxi(1); dalej('konczy'); }], ['Zostaw auto', () => { mow('zostaw'); dalej('konczy'); }]); K.pie('Mechanik czeka na decyzję.', L, n());
  }
  function sprzedaj(r, q, c) { const L = City.card.cars; L.splice(L.indexOf(q), 1); if (you.car === r) g.leave(); setTimeout(() => { if (!g.rides.includes(r)) return; K.fade(() => { g.noRide(r); K.pay(c); K.save(true); g.say(`Wrak sprzedany za ${K.money(c)}.`, 3500); }, 900, 'Mechanik zabiera wrak…'); }, 2600); }
  function co(dt, e) {
    if (!M || M.e !== e) return; const o = n(), { r } = M; if (!o) { e.czas = 0; return; } M.t += dt; const y = () => World.y(o.x, o.z), twarz = q => { o.h += Math.atan2(Math.sin(Math.atan2(q.x - o.x, q.z - o.z) - o.h), Math.cos(Math.atan2(q.x - o.x, q.z - o.z) - o.h)) * Math.min(1, dt * 7); }, poza = h => g.pose(o, 0, y(), dt, h);
    if (M.st !== 'konczy' && (!g.rides.includes(r) || Math.hypot(r.x - M.x0, r.z - M.z0) > 5 && !Serwis.holowanie)) { mow('zostaw'); dalej('konczy'); }
    const praca = (len, how) => { const c = cel(); if (Math.hypot(o.x - c[0], o.z - c[1]) > .35 && M.t < 7 && !M.doszedl) { Warsztat.idz(o, c[0], c[1], 2.2, dt); M.t0 = M.t; return 0; } M.doszedl = 1; twarz(r); poza(how); if ((M.sn = (M.sn || 0) - dt) < 0) { M.sn = rnd(.5, .9); M.oc === 'pal' ? Snd.pour && M.t % 2 < 1 && Snd.pour() : Snd.hammer(); if (M.oc !== 'pal' && Math.random() < .5) g.spark(o.x + Math.sin(o.h) * .7, y() + .9, o.z + Math.cos(o.h) * .7, 3); } return M.t - (M.t0 || 0) > len; };
    if (M.st === 'wita') { twarz(D(you) < 1 && !you.car ? you : r); poza(M.t < 2.4 ? 'mowi' : 'rozglad'); if (M.t > 2.6) { M.doszedl = 0; dalej('oglada'); } }
    else if (M.st === 'oglada') { if (praca(3.4, kuc())) { M.oc = ocena(r, M.el); M.doszedl = 0; mow(M.oc === 'pal' ? 'paliwo' : M.oc === 'spal' ? 'spalone' : M.oc); dalej('mowi'); } }
    else if (M.st === 'mowi') { twarz(you); poza(/nie|spal/.test(M.oc) && M.t > .6 && Ruchy.jest ? 'u_nie' : 'mowi'); if (g.T > M.mowi + .3) dalej(/nie|spal/.test(M.oc) ? 'pyta' : 'naprawia'); }
    else if (M.st === 'naprawia') { if (praca(M.oc === 'da' ? 6.5 : 5, M.oc === 'pal' ? 'use' : M.oc === 'kolo' ? 'kneel' : kuc())) { Warsztat.gotowe(r, M.oc === 'pal'); mow('gotowe'); dalej('konczy'); } }
    else if (M.st === 'probuje') { if (g.T < M.mowi) { twarz(you); poza('mowi'); M.t = 0; M.doszedl = 0; } else if (praca(6, kuc())) { if (Math.random() < .42) { Warsztat.gotowe(r, 0, 1); Snd.start(); mow('probaOk'); dalej('konczy'); } else { Snd.bad(); mow('probaNie'); M.oc = 'nie'; dalej('pyta'); } } }
    else if (M.st === 'pyta') { twarz(you); poza(rece()); if (!M.py && g.T > (M.mowi || 0)) { M.py = 1; mow('decyzja'); } if (M.py && !M.okno && g.T > M.mowi && D(o) < 16 && !g.open && !Life.pie) { M.okno = 1; pyta(); } if (M.t > 50 && !M.pono) { M.pono = 1; mow('czeka'); } if (M.t > 110) { mow('zostaw'); dalej('konczy'); } }
    else if (M.st === 'konczy') { twarz(you); poza('mowi'); if (g.T > (M.mowi || 0) + .2) { e.czas = 0; r.g.userData.warn = Serwis.holowanie ? 1 : 0; } }
  }
  function koniec() { M = null; }
  function nearby() { const o = n(); if (!o || M.st !== 'pyta' || D(o) > 4.5) return []; return [[-3, 'Mechanik', pyta]]; }
  return { init(G) { g = G; you = G.you; K = Life.kit; }, start, co, koniec, nearby, ocena, pyta, get M() { return M; } };
})();
