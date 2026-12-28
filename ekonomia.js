// Pieniądze: pensje, rachunki, dług, oszczędności w banku i ubezpieczenie zdrowotne.
// Każda opłata zapisuje się razem ze skutkiem, więc wczytanie gry niczego nie powtarza.
const Kasa = (() => {
  let g, you, K; const c = () => Life.d.city, w = () => Poz.w, bank = () => c().bank ||= { osz: 0, dlug: 0, zdr: 0, hist: [] }, wpis = (t, n) => { const h = bank().hist; h.unshift([Life.d.day, t, Math.round(n)]); h.length = Math.min(h.length, 24); };
  // ile naprawdę dostajesz za pracę: poziom wynagrodzeń, trudność i jakość wykonania
  const stawka = (n, jak = 1) => n > 0 ? Math.max(1, Math.round(n * w().place * (Poz.t.zaplata || 1) * jak)) : 0;
  function wyplata(k, za = 'Praca') { if (typeof Razem !== 'undefined') k += Razem.premia(k); const b = bank(), s = b.dlug > 0 ? Math.min(b.dlug, Math.round(k * .3)) : 0; if (s) { b.dlug -= s; k -= s; K.toast(`Spłata zaległości: ${K.money(s)}`); } wpis(za, k); K.pay(k); return k; }
  const pensja = (n, za, jak) => wyplata(stawka(n, jak), za);
  const presja = s => w().presja ? s * w().presja * (Poz.t.czas || 1) : Infinity;
  // ---------- rachunki raz dziennie ----------
  function rachunki(dni = 1) {
    const C = c(), b = bank(), L = []; if (b.osz > 0) { const o = Math.min(40, Math.floor(b.osz * .01 * dni)); if (o) { b.osz += o; wpis('Odsetki', o); } } if (!w().rach) return 0;
    const dom = Object.keys(C.prop || {}).filter(k => !C.prop[k].rent).length + Object.keys(C.plot || {}).filter(k => !C.plot[k].rent).length, au = (C.cars || []).length; L.push(['Prąd i woda', 2 + dom * 2]); if (dom) L.push(['Podatek od domów', dom * 3]); if (au > 1) L.push(['Opłaty za auta', (au - 1) * 2]); if (b.zdr) L.push(['Ubezpieczenie zdrowotne', 2]);
    const ile = Math.max(1, Math.round(L.reduce((a, q) => a + q[1], 0) * w().rach * dni)); if (ile <= Life.d.coin) { Life.d.coin -= ile; wpis('Rachunki', -ile); K.toast(`Rachunki: ${K.money(ile)}`); } else { const br = ile - Life.d.coin; if (Life.d.coin) wpis('Rachunki', -Life.d.coin); Life.d.coin = 0; b.dlug = Math.min(400, b.dlug + br); City.mail('Zaległe rachunki', `Brakuje ${K.money(br)}. Spłacisz je w banku w telefonie albo po trochu z każdej wypłaty.`); } K.hud(); return ile;
  }
  // ---------- bank w telefonie ----------
  function okno() {
    const B = K.win('Bank'), b = bank(), d = Life.d, R = K.el('div', 'row'); B.append(K.el('p', '', `W portfelu: ${K.money(d.coin)}. Na koncie oszczędnościowym: ${K.money(b.osz)}. Odsetki to 1 procent dziennie, najwyżej 40.`)); if (b.dlug) B.append(K.el('p', '', `Zaległości: ${K.money(b.dlug)}.`));
    for (const n of [10, 50]) { if (d.coin >= n) R.append(K.btn('Wpłać ' + n, () => { d.coin -= n; b.osz += n; wpis('Wpłata', n); Snd.spend(); K.hud(); K.save(true); okno(); })); if (b.osz >= n) R.append(K.btn('Wypłać ' + n, () => { b.osz -= n; d.coin += n; wpis('Wypłata', -n); Snd.coin(); K.hud(); K.save(true); okno(); })); } if (b.dlug && d.coin) R.append(K.btn('Spłać zaległości', () => { const n = Math.min(b.dlug, d.coin); b.dlug -= n; d.coin -= n; wpis('Spłata zaległości', -n); Snd.spend(); K.hud(); K.save(true); okno(); }, 'go')); B.append(R);
    B.append(K.btn(b.zdr ? 'Zrezygnuj z ubezpieczenia zdrowotnego' : 'Ubezpieczenie zdrowotne: 2 monety dziennie', () => { b.zdr = b.zdr ? 0 : 1; Snd.tap(); K.save(true); okno(); }, 'alt wide')); B.append(K.el('p', '', 'Z ubezpieczeniem wypis ze szpitala nic nie kosztuje.')); if (b.hist.length) { const L = K.el('div', 'list'); for (const [dz, t, n] of b.hist.slice(0, 10)) { const r = K.el('div'), q = K.el('div'); q.append(K.el('b', '', `${n > 0 ? '+' : ''}${n}`), K.el('span', '', `Dzień ${dz}. ${t}`)); r.append(q); L.append(r); } B.append(K.el('h3', '', 'Ostatnie operacje'), L); }
  }
  // nieograniczone środki: prawdziwy stan portfela czeka z boku i wraca po wyłączeniu
  function bezkon() { if (!Life.d) return; const b = bank(); if (w().bezkon && b.kasa0 === undefined) { b.kasa0 = Life.d.coin; Life.d.coin = 999999; K.hud(); } else if (!w().bezkon && b.kasa0 !== undefined) { Life.d.coin = b.kasa0; delete b.kasa0; K.hud(); } else if (w().bezkon && Life.d.coin < 900000) Life.d.coin = 999999; }
  return { stawka, pensja, wyplata, ulep: n => Math.max(1, Math.round(n * w().culep)), presja, rachunki, okno, bezkon, wpis, get bank() { return bank(); }, init(G) { g = G; you = G.you; K = Life.kit; Poz.na('bezkon', bezkon); Swiat.poSkoku(() => bezkon()); } };
})();
