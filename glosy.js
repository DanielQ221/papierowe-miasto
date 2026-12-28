// Głosy: sto różnych postaci mówi po polsku. Każda osoba dostaje na stałe jeden głos zgodny z wiekiem i płcią,
// a nagrania wczytują się dopiero wtedy, gdy ktoś się odzywa. Spis kwestii jest w glosy/spis.js.
const Glosy = (() => {
  let g = null, wl = true; const KES = new Map(), CZEKA = new Map(), SR = 22050, ost = new Map(), MAX = () => Jakosc.q.tekstury <= 256 ? 9 : Jakosc.q.tekstury <= 512 ? 16 : 26; let dek = null, nr = 0, ostG = -9, swT = -9;
  const spis = () => window.GLOSY || null, hsh = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }, norm = t => t.replace(/[„”"]/g, '').trim().toLowerCase();
  // jaki głos ma ta osoba
  function kto(n) {
    if (!n) return null; if (n.glos !== undefined && n.glos !== null) return n.glos; const S = spis(); if (!S) return null; const im = n.name || '', p = n.p || (n.u && n.u.p) || {}, sz = p.size || 1, dz = Zycie.dziecko(n) || sz < .86, st = /Babcia|Dziadek|Basia|Tadek/.test(im) || p.old || /^#(e|f|d)/.test(p.hair || '') && p.style === 'kok', k = p.kob ?? Zycie.ona(n), r = n.rola || (n.cop ? 'policja' : /Lekarz|Doktor|doktor|Pielęgn/.test(im) ? 'lekarz' : /Ratownik|Medyk/.test(im) ? 'medyk' : n.stoiTu && p.vest ? 'budowa' : /Strażak/.test(im) ? 'strazak' : ''), w = dz ? 'd' : st ? 's' : 'o';
    let L = S.v.map((v, i) => i).filter(i => S.v[i] && (r ? S.v[i].r === r : S.v[i].w === w && !S.v[i].r) && S.v[i].p === (k ? 'k' : 'm')); if (!L.length) L = S.v.map((v, i) => i).filter(i => S.v[i] && S.v[i].p === (k ? 'k' : 'm') && (r ? S.v[i].r === r || S.v[i].w === 'o' : S.v[i].w === w)); if (!L.length) L = S.v.map((v, i) => i).filter(i => S.v[i]); return n.glos = L[(hsh(im) + (im === 'Pieszy' || !im ? nr++ * 7 : 0)) % L.length];
  }
  async function wczytaj(f) {
    if (KES.has(f)) { const b = KES.get(f); KES.delete(f); KES.set(f, b); return b; } if (CZEKA.has(f)) return CZEKA.get(f); const pr = (async () => { try { const r = await fetch('glosy/' + f + '.mp3'); if (!r.ok) throw 0; const a = await r.arrayBuffer(); dek ||= new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, SR); const b = await new Promise((ok, no) => { const q = dek.decodeAudioData(a, ok, no); q && q.then && q.then(ok, no); }), F = b.getChannelData(0), I = new Int16Array(F.length); for (let i = 0; i < F.length; i++) I[i] = Math.max(-1, Math.min(1, F[i])) * 32767; const o = { I, sr: b.sampleRate }; KES.set(f, o); while (KES.size > MAX()) KES.delete(KES.keys().next().value); return o; } catch { ost.set(f, 1); return null; } finally { CZEKA.delete(f); } })(); CZEKA.set(f, pr); return pr;
  }
  // odtwarza kawałek nagrania w miejscu, w którym stoi mówiący; e to wpis menedżera (dzwiek.js).
  // Wypowiedź, która wczytała się za późno albo której autor stracił przytomność, przepada i nie czeka w kolejce.
  async function zagraj(f, od, ile, n, o, e) {
    const nic = () => { e.do_ = 0; return 0; }; if (!wl || !Snd.gotowy() || ost.get(f)) return nic(); const t0 = performance.now(), b = await wczytaj(f); if (!b || e.anul || performance.now() - t0 > (o.czekaj || 900) || Dzwiek.niemy(n) && !o.dialog) return nic();
    const a = Math.max(0, Math.round((od - .045) * b.sr)), z = Math.min(b.I.length, Math.round((od + ile + .11) * b.sr)), F = new Float32Array(z - a); for (let i = 0; i < F.length; i++) F[i] = b.I[a + i] / 32767; const t = ile / (o.tempo || 1), s = Dzwiek.nagranie(F, b.sr, n || g.you, { R: e.W.R, gr: e.W.gr, vol: (o.cicho ? .55 : 1) * (o.vol || 1), bezMiejsca: !n || !!o.radio, tempo: o.tempo || 1, radio: o.radio, megafon: o.megafon, suchy: o.radio, koniec: () => { e.do_ = 0; } }); if (!s) return nic(); e.do_ = g.T + t + .1; ostG = performance.now(); if (n && n.u) n.u.gadaT = t + .1; e.stop = () => { e.do_ = 0; if (n && n.u) n.u.gadaT = 0; s(); }; return t;
  }
  const start = (f, od, ile, n, o, e) => { swT = performance.now(); e.stop = () => { e.anul = 1; e.do_ = 0; }; zagraj(f, od, ile, n, o, e); };
  // głos i twarz idą w parze
  const MINA = { zlosc: 'wsciekly', klakson: 'wsciekly', kradziez: 'wsciekly', ala: 'bol', ranny: 'bol', strach: 'strach', strzaly: 'strach', swiadek: 'zdziw', ogien: 'strach', uwaga: 'zly', dziekuje: 'rad', czesc: 'rad', podziw: 'rad', zart: 'smiech', zwierz: 'rad', przepraszam: 'smutny', narazie: 'rad', gang: 'zly', napad: 'wsciekly', gliny: 'zly', policja: 'zly', stoj: 'zly', ucieka: 'strach', zlapany: 'smutny', mamgo: 'rad', brawo: 'rad', poscig: 'zdziw' }, zTekstu = t => /Ha, ha|żart|Hurra|Wooow|Super|Ale fura|Pycha|kocham/i.test(t) ? 'rad' : /Hej!.*auto|wolniej|Mandat|To kradzież|Jak jedziesz|urwis|stać|Stój/i.test(t) ? 'zly' : /Pomocy|Uwaga|Ojej|Pali się|Alarm/i.test(t) ? 'strach' : /Przepraszam|smut|Boli|zgubi/i.test(t) ? 'smutny' : /\?$/.test(t) ? 'mysli' : null, mina = (n, m, t) => { if (n && n.u && m) { n.u.mina = m; n.u.minaT = t; } };
  // głos gracza: zawsze ten sam, zgodny z postacią
  const glosGracza = () => { const H = g.hero; if (!H || !H.u || H.u.kind !== 'human') return null; const k = (H.p || {}).kob ?? Zycie.ona({ name: '', u: H.u, p: H.p }), S = spis(); if (TRYB18) return k ? 9 : 3; const L = S.v.map((v, i) => i).filter(i => S.v[i].w === 'd' && S.v[i].p === (k ? 'k' : 'm')); return L[2] ?? 3; };
  const linie = (v, kat) => v.a && v.a[kat] ? [v.a[kat], '../akcja/glosy/'] : v.b && v.b[kat] ? [v.b[kat], 'b/'] : v.c && v.c[kat] ? [v.c[kat], 'c/'] : v.k[kat] ? [v.k[kat], 'g/'] : null;
  // okrzyk albo krótka kwestia z podanej grupy, na przykład 'uwaga' albo 'dziekuje'. Pyta menedżera, czy wolno się odezwać,
  // i wybiera zdanie, którego nikt niedawno nie mówił. Zwraca tekst albo null, gdy postać milczy.
  // 'ktos': najbliższy przytomny człowiek, który naprawdę stoi w pobliżu
  const ktos = () => { let b = null, bd = 13; for (const n of g.npcs) if (n.u && n.u.kind === 'human' && n.g.visible && !n.down && !n.tum && !n.trup && !(n.hp <= 0)) { const d = Math.hypot(n.x - g.you.x, n.z - g.you.z); if (d < bd) { bd = d; b = n; } } return b; };
  function mow(n, kat, o = {}) {
    if (n === 'ktos' && !(n = ktos())) return null;
    const S = spis(); if (!S || !g || !wl) return null; const W = Dzwiek.wolno(n, kat, o); if (!W) return null;
    let i = o.glos ?? (n && n !== g.you && n !== g.hero ? kto(n) : glosGracza()), v = S.v[i], z = v && linie(v, kat), t0 = o.tempo; if (!v) return null; if (!z) { const J = S.v.map((q, j) => j).filter(j => S.v[j].p === v.p && linie(S.v[j], kat)); if (!J.length) return null; t0 = .94 + (i % 9) * .015; i = J[(i * 7) % J.length]; z = linie(S.v[i], kat); }
    let L = z[0]; if (o.co) L = L.filter(q => o.co.test(q[2])); let M = L.filter(q => Dzwiek.swieze(q[2])); if (!M.length && W.p <= 2) M = L; if (!M.length) return o.dialog && L.length ? L[Math.random() * L.length | 0][2] : null; const [od, ile, t] = M[Math.random() * M.length | 0], e = Dzwiek.powiedzial(n || g.you, kat, t, ile, W, o); mina(n, MINA[kat], ile + 1.4); start(z[1] + i, od, ile, n, { ...o, tempo: t0 }, e); return t;
  }
  // krótkie stęknięcie bez słów ('jek') po mocnym urazie; decyzję podjął już menedżer
  function uraz(n, kat, W) {
    const S = spis(); if (!S || !g || !wl || !Snd.gotowy()) return null; const ja = n === g.you || n === g.hero, i = ja ? glosGracza() : kto(n), v = S.v[i]; if (!v || !v.u || !v.u[kat]) return null;
    const M = v.u[kat].filter(q => /^(Ach|Och|Uch|Ech|Ych|Mm)/.test(q[2])); if (!M.length) return null; const [od, ile, t] = M[Math.random() * M.length | 0], e = Dzwiek.powiedzial(ja ? g.you : n, 'ból:' + kat, t, ile, { ...W, kat }); start('r/' + (i / 5 | 0), od, ile, ja ? g.you : n, { cicho: 1 }, e); return e;
  }
  // cała kwestia z dialogu: najpierw szuka nagrania tej osoby, potem głosu ogólnego.
  // o.tlo: rozmowa innych ludzi, a nie z graczem
  function tekst(n, t, o = {}) {
    const S = spis(); if (!S || !g || !wl) return 0; const k = norm(t), im = n && n.name || '', dz = n && Zycie.dziecko(n), P = [im, n && n.cop ? 'policjant' : '', dz ? 'd' : n && Zycie.ona(n) ? 'k' : 'm']; for (const q of P) { const e = q && S.t[k + '|' + q]; if (!e) continue; const W = Dzwiek.wolno(n, 'odp', o.tlo ? { para: 1, pewne: 1, p: 5, R: 10, gr: 'gNpc' } : { dialog: 1, p: o.p ?? 4, R: o.R || 14 }); if (!W || o.tlo && !Dzwiek.swieze(t)) return 0; mina(n, zTekstu(t), e[2] + .8); const w = Dzwiek.powiedzial(n, o.tlo ? 'rozmowa ludzi' : 'dialog', t, e[2], W, o.tlo ? { para: 1 } : { dialog: 1 }); start('t/' + e[0], e[1], e[2], n && isFinite(n.x) ? n : null, { ...o, dialog: !o.tlo, czekaj: 2600, tempo: q === im || q === 'policjant' ? 1 : .94 + ((kto(n) || 0) % 13) * .011 }, w); return e[2]; } return 0;
  }
  // napis „Imię: tekst” sam uruchamia głos tej osoby
  const ROLE = /^(Megafon|Policjant|Policjantka|Kierowca|Motocyklista|Mechanik|Majster|Babcia|Dziadek|Lekarz|Doktor|Ratownik|Strażak|Sprzedawca|Sprzedawczyni|Pani|Pan|Turystka|Kurier|Listonosz|Radio policyjne)\b/, brak = new Set();
  function odNapisu(im, t) { if (!g || !spis()) return; let n = null, bd = 60; for (const o of [...g.npcs, ...g.walkers, ...(window.Inn ? Inn.folk : [])]) if (o.name === im) { const d = o.inside ? 1 : Math.hypot(o.x - g.you.x, o.z - g.you.z); if (d < bd) { bd = d; n = o; } } if (!n && !ROLE.test(im)) return; const meg = im === 'Megafon', rad = /^Radio/.test(im); swT = performance.now(); if (!tekst(n || { name: meg || rad ? 'policjant' : im, cop: /Policj|Megafon|Radio/.test(im) }, t, { megafon: meg, radio: rad, p: meg ? 2 : 4, R: meg ? 30 : 14 })) { brak.add(im + '|' + t); swT = -9; } }
  return { init(G) { g = G; }, odNapisu, brak, swieze: () => performance.now() - swT < 260 || Dzwiek.gra.some(e => e.do_ > g.T), kto, mow, uraz, tekst, glosGracza, ma: (t, q) => { const S = spis(); return !!(S && S.t[norm(t) + '|' + q]); }, wczytaj, cisza() { Dzwiek.cisza(); }, get gra() { return Dzwiek.gra; }, get wlaczone() { return wl; }, set wlaczone(v) { wl = v; if (!v) this.cisza(); }, KES };
})();
