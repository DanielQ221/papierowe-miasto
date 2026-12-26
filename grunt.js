// Grunt: z czego naprawdę jest podłoże w miejscu, w które trafia narzędzie, i co da się z nim zrobić.
// Jedna tabela materiałów dla gracza, koparki, ogrodu i zapisu. Szpadel na betonie nie robi nic, niezależnie od trudności.
const Grunt = (() => {
  // kop: jak szybko nabiera dane narzędzie; kuj: rozbijanie nawierzchni; dem: zdejmowanie w całości; luz: rozluźnianie zbitej warstwy
  // zb: warstwa zbita, najpierw trzeba ją rozluźnić; naw: nawierzchnia; gr: grubość; masz: jakiego narzędzia potrzeba; wys: wysiłek
  const MAT = {
    darn: { n: 'Darń', kop: { szpadel: 1, koparka: 1.5 }, wsk: 'Darń. Przetnij ją szpadlem.', masz: 'szpadel', wys: 1, kol: ['#4c5a2c', '#6b4a30'] },
    ziemia: { n: 'Ziemia', kop: { szpadel: 1, lopata: .75, koparka: 1.6 }, masz: 'szpadel', wys: 1, kol: ['#6b4a30', '#7d5638'] },
    nasyp: { n: 'Luźna ziemia', kop: { szpadel: 1.15, lopata: 1.45, koparka: 1.8 }, masz: 'lopata', wys: .8, kol: ['#8a5f3e', '#8a5f3e'] },
    piasek: { n: 'Piasek', kop: { szpadel: .85, lopata: 1.35, koparka: 1.8 }, masz: 'lopata', wys: .8, kol: ['#e8cf96', '#c9a063'] },
    podsypka: { n: 'Podsypka z piasku', kop: { szpadel: .85, lopata: 1.35, koparka: 1.8 }, masz: 'lopata', wys: .8, kol: ['#dcbb7a', '#d0ae70'] },
    glina: { n: 'Glina', kop: { szpadel: .65, koparka: 1.3 }, luz: { kilof: 1, mlot: 1.2, koparka: 1.5 }, wsk: 'Glina. Weź szpadel.', wskZ: 'Sucha, twarda glina. Rozluźnij ją kilofem.', masz: 'szpadel', wys: 1.5, kol: ['#b98a4e', '#a8713f'] },
    zwir: { n: 'Żwir', kop: { szpadel: .4, lopata: 1, koparka: 1.6 }, masz: 'lopata', wys: 1.2, kol: ['#a39b8c', '#958c7c'] },
    podbudowa: { n: 'Podbudowa', zb: 1, kop: { szpadel: .45, lopata: 1, koparka: 1.4 }, luz: { kilof: 1, mlot: 1.5, koparka: 1.2 }, wskZ: 'Zbita podbudowa. Rozluźnij ją kilofem.', masz: 'lopata', wys: 1.3, kol: ['#8f8b84', '#9a9284'] },
    zmarzlina: { n: 'Zmarznięta ziemia', zb: 1, kop: { szpadel: .7, lopata: .8, koparka: 1.2 }, luz: { kilof: 1, mlot: 1.4, koparka: 1 }, wskZ: 'Zmarznięta ziemia. Rozluźnij ją kilofem.', masz: 'szpadel', wys: 1.7, kol: ['#6b5a4a', '#7a6450'] },
    skala: { n: 'Skała', zb: 1, kop: { szpadel: .35, lopata: .8, koparka: 1 }, luz: { kilof: .3, mlot: .7, koparka: .3 }, wskZ: 'Skała. Rozbij ją kilofem albo młotem.', masz: 'lopata', wys: 2, kol: ['#8f8a80', '#7d786f'] },
    snieg: { n: 'Śnieg', kop: { szpadel: 1, lopata: 1.7, koparka: 2 }, masz: 'lopata', wys: .5, kol: ['#f4f8ff', '#dfe8f2'] },
    gruz: { n: 'Gruz', kop: { szpadel: .5, lopata: 1.1, koparka: 1.7 }, wsk: 'Najpierw usuń gruz łopatą.', masz: 'lopata', wys: 1.3, kol: ['#a8a296', '#a8a296'] },
    plyty: { n: 'Płyty chodnikowe', naw: 4, gr: .07, dem: { lom: 1, kilof: .6 }, kuj: { mlot: 1.6, koparka: 1.2 }, wsk: 'Płyty chodnikowe. Podważ je łomem.', masz: 'lom', wys: 1.2, kol: ['#c9c1b2', '#b9b1a2'], cena: 8 },
    beton: { n: 'Beton', naw: 1, gr: .16, kuj: { mlot: 1, kilof: .28, koparka: .7 }, wsk: 'Beton. Potrzebny młot wyburzeniowy.', masz: 'mlot', wys: 1.4, kol: ['#b9b1a4', '#a39b8c'], cena: 10 },
    asfalt: { n: 'Asfalt', naw: 2, gr: .12, kuj: { mlot: 1.15, kilof: .3, koparka: 1 }, wsk: 'Asfalt. Potrzebny młot wyburzeniowy.', masz: 'mlot', wys: 1.4, kol: ['#55545c', '#3f3e46'], cena: 14 }
  };
  const NAW = { 1: 'beton', 2: 'asfalt', 4: 'plyty' };
  // co leży pod wierzchnią warstwą: w jednych miejscach glina, w innych piasek albo żwir
  const SPOD = { glina: [[.42, 'ziemia'], [1.5, 'glina'], [9, 'skala']], piasek: [[.36, 'ziemia'], [1.7, 'piasek'], [9, 'zwir']], zwir: [[.32, 'ziemia'], [1.25, 'zwir'], [9, 'skala']] };
  const pod = (x, z) => { const s = Math.sin(Math.round(x / 26) * 12.9898 + Math.round(z / 26) * 78.233) * 43758.5453, q = s - Math.floor(s); return q < .5 ? 'glina' : q < .8 ? 'piasek' : 'zwir'; };
  // przekrój: [dolna granica w metrach, materiał]
  const PR = {}; function przekroj(naw, typ, sp) {
    const key = naw + typ + sp; if (PR[key]) return PR[key]; const S = SPOD[sp] || SPOD.glina, dalej = od => S.filter(q => q[0] > od + .04 && q[1] !== 'ziemia');
    return PR[key] = naw === 2 ? [[.12, 'asfalt'], [.48, 'podbudowa'], ...dalej(.48)] : naw === 4 ? [[.07, 'plyty'], [.14, 'podsypka'], [.38, 'podbudowa'], ...dalej(.38)] : naw === 1 ? [[.16, 'beton'], [.36, 'podbudowa'], ...dalej(.36)] : typ === 'piasek' ? [[9, 'piasek']] : typ === 'szutr' ? [[.26, 'podbudowa'], ...dalej(.26)] : typ === 'snieg' ? [[.18, 'snieg'], ...S] : [[.09, 'darn'], ...S];
  }
  const typWarstw = (p, k) => { const r = p.R ? p.R[k] : 0; return r === 3 ? ['', 'piasek'] : [r, p.typ]; };
  // co jest teraz na wierzchu w punkcie siatki: { id, d głębokość, dno, luz }
  function wPunkcie(p, k) {
    const H = p.H[k], F = p.F ? p.F[k] : 0, U = p.U ? p.U[k] : 0; if (U > .012) return { id: 'gruz', d: 0, dno: U, luz: 1 }; if (F > .012) return { id: 'nasyp', d: 0, dno: F, luz: 1 }; const [r, typ] = typWarstw(p, k); if (r && p.T[k] > 0) return { id: NAW[r] || 'beton', d: 0, dno: 0, luz: 0 };
    const d = Math.max(0, -H), L = przekroj(r, typ, p.sp); let w = L[L.length - 1]; for (const q of L) if (d < q[0] - .004) { w = q; break; } if (MAT[w[1]].naw) w = L[1]; let id = w[1], dno = w[0], zb = MAT[id].zb; const po = typeof Pogoda !== 'undefined' ? Pogoda.s : null, lu = p.L ? p.L[k] : 0;
    if (!r && d < .05 && typeof Pory !== 'undefined' && Pory.snieg > .4 && typ !== 'piasek') return { id: 'snieg', d, dno: .05, luz: 1 }; if (po && d < po.mroz && /darn|ziemia|glina/.test(id)) { id = 'zmarzlina'; dno = Math.min(dno, po.mroz); zb = 1; } else if (id === 'glina' && po && po.gleba + (p.W ? p.W[k] : 0) < .24) zb = 1;
    const luz = !zb || lu > d + .008; return { id, d, dno: zb && luz ? Math.min(dno, lu) : dno, luz: luz ? 1 : 0 };
  }
  const idx = (p, x, z) => { const [a, b] = p.lok(x, z), i = Math.round((a + p.sz / 2) / Ziemia.K), j = Math.round((b + p.dl / 2) / Ziemia.K); return i < 0 || j < 0 || i >= p.n || j >= p.m ? -1 : j * p.n + i; };
  // to samo w miejscu świata; bez wykopu liczy z mapy
  function co(x, z) { const p = Lopata.jest(x, z), k = p ? idx(p, x, z) : -1; if (k >= 0) return wPunkcie(p, k); const t = Lopata.twardo(x, z); if (t) return { id: NAW[t], d: 0, dno: 0, luz: 0 }; const f = { typ: Lopata.typ(x, z), sp: pod(x, z), H: [0], W: [0] }; return wPunkcie(f, 0); }
  // co narzędzie może tu zrobić: t = 'kop' | 'luz' | 'kuj' | 'dem' albo '' i jedna wskazówka
  function akcja(m, n) {
    const M = MAT[m.id]; if (M.naw) return M.dem && M.dem[n] ? { t: 'dem', v: M.dem[n], M } : M.kuj[n] ? { t: 'kuj', v: M.kuj[n], M } : { t: '', wsk: M.wsk, narz: M.masz, M };
    if (!m.luz) return M.luz && M.luz[n] ? { t: 'luz', v: M.luz[n], M } : { t: '', wsk: M.wskZ, narz: 'kilof', M };
    const v = M.kop[n]; return v ? { t: 'kop', v, M } : { t: '', wsk: M.wsk || `${M.n}. ${M.masz === 'lopata' ? 'Weź łopatę.' : 'Weź szpadel.'}`, narz: M.masz, M };
  }
  // wybiera to, co narzędzie potrafi nabrać; każda warstwa z własnym oporem, zbitej i nawierzchni nie ruszy
  // ziemia wyjęta z miejsca zajmuje więcej, a przerzucana drugi raz już nie rośnie
  const SPULCH = 1.17, ost = { uf: 0, id: '' };
  function wykop(p, a, b, r, ile, n) {
    let v = 0, gz = 0; const wg = {}; p.kazdy(a, b, r, (k, e) => { let s = ile * (1 - e * e * e); for (let i = 0; i < 5 && s > .003; i++) { const m = wPunkcie(p, k), q = akcja(m, n); if (q.t !== 'kop') break; const naw = p.T && p.T[k] > 0, zap = m.id === 'gruz' || m.id === 'nasyp' ? m.dno : Math.max(.004, m.dno - m.d); let w = Math.min(s * q.v, zap + .001, p.H[k] - p.min); if (naw) w = Math.min(w, p.H[k]); if (w <= .0005) break; p.H[k] -= w; if (m.id === 'gruz') { p.U[k] = Math.max(0, p.U[k] - w); if (p.U[k] < .006) p.U[k] = 0; gz += w; } else { if (m.id === 'nasyp') { p.F[k] = Math.max(0, p.F[k] - w); if (p.F[k] < .006) p.F[k] = 0; } v += m.id === 'nasyp' ? w : w * SPULCH; } wg[m.id] = (wg[m.id] || 0) + w; s -= w / q.v; } });
    p.osyp(); p.zm = 1; const K = Ziemia.K * Ziemia.K; ost.id = ''; ost.id = Object.keys(wg).sort((x, y) => wg[y] - wg[x])[0] || ''; ost.uf = v + gz > 0 ? gz / (v + gz) : 0; ost.col = ost.id && ost.id !== 'nasyp' ? MAT[ost.id].kol[0] : ost.col || '#8a5f3e'; return { v: (v + gz) * K, gz: gz * K, id: ost.id };
  }
  // kucie, rozluźnianie i podważanie; oddaje, ile punktów puściło
  function luzuj(p, a, b, r, sila, n) {
    let naw = 0, luz = 0, dem = 0, gruz = 0, id = ''; p.kazdy(a, b, r, (k, e) => { const m = wPunkcie(p, k), q = akcja(m, n); if (m.id === 'gruz') gruz++; if (!q.t || q.t === 'kop') return; const h = .7 + hsh(k) * .6, w = sila * q.v * (1.15 - e * e) * h; id ||= m.id;
      if (q.t === 'luz') { p.L[k] = Math.max(p.L[k], m.d) + .24 * w; luz++; return; } p.T[k] -= w; if (p.T[k] > 0) return; p.T[k] = 0; const gr = q.M.gr; if (q.t === 'dem') { p.H[k] = -gr; dem++; } else { p.H[k] = .015 + hsh(k + 7) * .05; p.U[k] = gr + p.H[k]; p.uk = p.R[k]; naw++; } }); p.zm = 1; return { naw, luz, dem, gruz, id };
  }
  const hsh = k => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // kolory przekroju dla ścian wykopu
  const paleta = (naw, typ, sp) => { const L = przekroj(naw, typ, sp), o = []; let t = 0; for (const [d, id] of L) { const [a, b] = MAT[id].kol, e = Math.min(d, 2.6); o.push([t, a], [Math.max(t + .01, e - .03), b]); t = e; } return o; };
  return { MAT, NAW, pod, przekroj, paleta, wPunkcie, co, akcja, wykop, luzuj, ost, idx };
})();
