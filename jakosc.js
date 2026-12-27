// Jakość obrazu i płynność: tryby dla słabych i mocnych telefonów oraz komputerów,
// ustawienia zaawansowane, samoczynne dopasowanie i licznik klatek.
const Jakosc = (() => {
  const L = { get(k, d) { try { return localStorage.getItem(Dorosli.PRE + k) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(Dorosli.PRE + k, v); } catch {} } }, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  // ostrosc: najwyżej tyle punktów obrazu na punkt ekranu; pkt: najwyżej tyle milionów punktów w sumie
  // cienie: 0 brak, 1 miękkie plamy, 2 zwykłe, 3 ładne, 4 bardzo ładne; zasieg: jak daleko widać; ruch: ile aut i ludzi
  const TRYBY = {
    minimalny: { ostrosc: .8, pkt: .42, cienie: 0, zasieg: .5, rosliny: .15, ruch: .4, tekstury: 256, efekty: .35, post: 0, fps: 30, aa: false, dyn: true },
    slaby: { ostrosc: 1, pkt: .72, cienie: 1, zasieg: .65, rosliny: .35, ruch: .6, tekstury: 256, efekty: .5, post: 0, fps: 30, aa: false, dyn: true },
    telefon: { ostrosc: 1.35, pkt: 1.25, cienie: 2, zasieg: .85, rosliny: .7, ruch: .8, tekstury: 512, efekty: .8, post: 0, fps: 60, aa: true, dyn: true },
    mocny: { ostrosc: 1.8, pkt: 2.6, cienie: 3, zasieg: 1, rosliny: 1, ruch: 1, tekstury: 1024, efekty: 1, post: 1, fps: 60, aa: true, dyn: true },
    pc: { ostrosc: 1.25, pkt: 2.4, cienie: 3, zasieg: 1.1, rosliny: 1, ruch: 1, tekstury: 1024, efekty: 1, post: 3, fps: 0, aa: true, dyn: true },
    mocnypc: { ostrosc: 2, pkt: 8.4, cienie: 4, zasieg: 1.4, rosliny: 1.5, ruch: 1, tekstury: 1024, efekty: 1, post: 3, fps: 0, aa: true, dyn: false },
  }, DRABINA = ['minimalny', 'slaby', 'telefon', 'mocny', 'mocnypc'];
  const NAZWY = [['auto', 'Sama dobiera'], ['minimalny', 'Bardzo niska'], ['slaby', 'Niska'], ['telefon', 'Średnia'], ['mocny', 'Wysoka'], ['pc', 'Wysoka na komputer'], ['mocnypc', 'Realistyczna'], ['wlasne', 'Własne']];
  const POLA = {
    ostrosc: ['Ostrość obrazu', [[.6, 'Bardzo niska'], [.8, 'Niska'], [1, 'Średnia'], [1.35, 'Dobra'], [1.8, 'Wysoka'], [2, 'Pełna']], 'Najmocniej wpływa na płynność.'],
    dyn: ['Ostrość zmienia się sama', [[true, 'Tak'], [false, 'Nie']], 'Gdy robi się ciasno, obraz na chwilę traci trochę ostrości zamiast się przycinać.'],
    cienie: ['Cienie', [[0, 'Brak'], [1, 'Proste'], [2, 'Zwykłe'], [3, 'Ładne'], [4, 'Bardzo ładne']], 'Proste to miękkie plamy pod ludźmi i autami. Na słabym telefonie dają najwięcej.'],
    zasieg: ['Jak daleko widać', [[.5, 'Blisko'], [.65, 'Średnio'], [.85, 'Dalej'], [1, 'Daleko'], [1.4, 'Bardzo daleko']]],
    rosliny: ['Trawa i rośliny', [[.15, 'Mało'], [.35, 'Trochę'], [.7, 'Średnio'], [1, 'Dużo'], [1.5, 'Bardzo dużo']]],
    ruch: ['Auta, ludzie i zwierzęta', [[.4, 'Mało'], [.6, 'Trochę'], [.8, 'Średnio'], [1, 'Dużo']], 'Zmiana działa po ponownym uruchomieniu gry.', 1],
    post: ['Poświata, cienie w zakamarkach i odbicia', [[0, 'Brak'], [1, 'Poświata lamp'], [2, 'Poświata i cienie'], [3, 'Wszystko']], 'Dla mocnych telefonów i komputerów. Odbicia widać w mokrym asfalcie, kałużach i wodzie.'],
    efekty: ['Dym, iskry i deszcz', [[.35, 'Mało'], [.7, 'Średnio'], [1, 'Dużo']]],
    tekstury: ['Tekstury', [[256, 'Lekkie'], [512, 'Zwykłe'], [1024, 'Ostre']], 'Lekkie zajmują dużo mniej pamięci. Zmiana działa po ponownym uruchomieniu gry.', 1],
    aa: ['Gładkie krawędzie', [[true, 'Tak'], [false, 'Nie']], 'Zmiana działa po ponownym uruchomieniu gry.', 1],
    fps: ['Najwięcej klatek na sekundę', [[30, '30'], [45, '45'], [60, '60'], [0, 'Bez granicy']], '30 równych klatek wygląda lepiej niż 40 nierównych, a telefon mniej się grzeje.'],
    licznik: ['Licznik klatek', [[false, 'Nie'], [true, 'Tak']]],
  };

  // ---------- co to za sprzęt ----------
  function karta() { const z = L.get('gpu', ''); if (z) return z; let n = '?'; try { const c = document.createElement('canvas').getContext('webgl'), e = c.getExtension('WEBGL_debug_renderer_info'); n = String(c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER)); const k = c.getExtension('WEBGL_lose_context'); k && k.loseContext(); } catch {} L.set('gpu', n); return n; }
  // zwraca stopień drabiny: 0 bardzo słaby telefon, 1 słaby, 2 zwykły, 3 mocny telefon, 4 mocny komputer; komputer ma ułamek 2.5
  function rozpoznaj(o = {}) {
    const n = o.gpu ?? karta(), tel = o.tel ?? matchMedia('(pointer:coarse)').matches, pam = o.pam ?? navigator.deviceMemory ?? 0, rdz = o.rdz ?? navigator.hardwareConcurrency ?? 0, A = /Adreno[^\d]*(\d{3})/.exec(n), M = /Mali-([TG]?)(\d+)/.exec(n); let p = 2;
    if (/SwiftShader|llvmpipe|Software|Basic Render/i.test(n)) return 0;
    if (A) { const q = +A[1]; p = q >= 730 ? 3 : q >= 640 ? 2 : q >= 610 ? 1 : 0; if (q >= 700 && q < 720) p = 1; if (q >= 720 && q < 730) p = 2; }
    else if (M) { const q = +M[2]; p = M[1] !== 'G' ? 0 : q >= 600 ? 3 : q >= 76 ? 2 : q >= 71 ? 2 : q >= 57 ? 1 : 0; if (M[1] === 'G' && (q === 610 || q === 615)) p = 2; if (M[1] === 'G' && (q === 51 || q === 52) && pam >= 4) p = 1; }
    else if (/PowerVR/i.test(n)) p = /BXM|DXT/i.test(n) ? 1 : 0; else if (/Xclipse/i.test(n)) p = 3; else if (/Apple/i.test(n)) p = tel ? 3 : 4;
    else if (!tel) p = /RTX|GTX 1[0-9]|GTX 9[78]|RX [5-9]\d{2,3}|Arc\W+A|Quadro/i.test(n) ? 4 : /NVIDIA|GeForce|Radeon|AMD|Iris|Arc/i.test(n) ? 2.5 : /Intel|HD Graphics|UHD/i.test(n) ? 2 : 2.5;
    if (tel) { if (pam && pam <= 2) p = Math.min(p, 0); else if (pam && pam <= 3) p = Math.min(p, 1); else if (pam && pam <= 4) p = Math.min(p, 2); if (rdz && rdz <= 4) p = Math.max(0, p - 1); } else if (rdz && rdz <= 2) p = Math.min(p, 1);
    return p;
  }
  const zp = p => p === 2.5 ? 'pc' : DRABINA[p];

  // ---------- co jest teraz włączone ----------
  const zap = Dorosli.ustaw(); let tryb = zap.gfx || 'auto', wl = zap.gz || null, st = 2, skala = 1, licz = !!zap.fpsl; if (tryb === 'ladna') tryb = 'mocny'; if (tryb === 'szybka') tryb = 'slaby'; if (!NAZWY.some(q => q[0] === tryb)) tryb = 'auto';
  const q = { nazwa: '' }; let surowe = {}, sprzet = 2, sufit = 9;
  function wez() { let n = tryb; if (tryb === 'auto') n = zp(st); if (tryb !== 'wlasne' && Poz.w.grafj) { const i = n === 'pc' ? 3 : DRABINA.indexOf(n), k = Math.max(0, Math.min(4, i + Math.round(Poz.w.grafj))); if (k !== i) n = DRABINA[k]; } const T = surowe = tryb === 'wlasne' ? { ...TRYBY.telefon, ...wl } : TRYBY[n]; Object.assign(q, T); q.zasieg = Math.max(.4, Math.min(1.7, T.zasieg * Poz.w.szczeg)); q.rosliny = Math.min(1.6, T.rosliny * Poz.w.szczeg); q.nazwa = n; if (tryb === 'wlasne') q.pkt = q.ostrosc >= 1.8 ? 8.4 : q.ostrosc >= 1.35 ? 2.6 : q.ostrosc >= 1 ? 1.5 : q.ostrosc >= .8 ? .72 : .42; q.licznik = licz; return q; }
  sprzet = rozpoznaj(); { const u = JSON.parse(L.get('gfxauto', 'null') || 'null'); st = u && u.s === sprzet ? u.p : sprzet; } wez(); const start = { ...q };

  // ---------- samoczynne dopasowanie ----------
  // mierzy 45 klatek naraz; najpierw zmienia ostrość, potem cały tryb. Raz sprawdzony za ciężki tryb nie wraca.
  const M = { t: 0, n: 0, praca: 0, dobrze: 0, spokoj: 3, gora: 0, max: 0, cz: 0 }; let zmiana = () => {};
  const cel = () => q.fps ? 1 / q.fps : 1 / 60, SZ = [];
  function klatka(raw, praca) {
    M.cz += raw; if (raw > .5) return; SZ.push(raw); if (SZ.length > 240) SZ.shift(); M.t += raw; M.praca += praca; M.n++; if (M.spokoj > 0) { M.spokoj -= raw; M.t = M.n = M.praca = 0; return; } if (M.n < 45) return; const a = M.t / M.n, p = M.praca / M.n; M.t = M.n = M.praca = 0; const c = cel(), wolno = a > Math.max(.0235, c * 1.28), luz = a < c * 1.12 && p < c * .55;
    if (wolno) { M.dobrze = 0; const ile = a > c * 2 ? .2 : .1; if (q.dyn && skala > .72) { skala = Math.max(.7, skala - ile); M.spokoj = 1.2; zmiana('ostrosc'); } else if (tryb === 'auto' && st > 0) { if (M.gora && M.cz - M.gora < 60) sufit = Math.min(sufit, st - .1); st = st === 2.5 ? 2 : Math.max(0, Math.floor(st) - (a > .06 && st > 1 ? 2 : 1)); skala = .9; pamietaj(); wez(); M.spokoj = 3; zmiana('tryb'); } }
    else if (luz) { if (++M.dobrze < 5) return; M.dobrze = 0; if (skala < 1) { skala = Math.min(1, skala + .1); M.spokoj = 1; zmiana('ostrosc'); } else if (tryb === 'auto' && st < Math.min(sprzet, sufit) && M.cz > 40) { st = st === 2 && sprzet === 2.5 ? 2.5 : Math.min(sprzet, Math.floor(st) + 1); M.gora = M.cz; pamietaj(); wez(); M.spokoj = 3; zmiana('tryb'); } } else M.dobrze = Math.max(0, M.dobrze - 1);
  }
  const pamietaj = () => L.set('gfxauto', JSON.stringify({ s: sprzet, p: st }));
  function ustaw(n, w) { if (n === 'wlasne' && tryb !== 'wlasne' && !w) w = Object.fromEntries(Object.keys(TRYBY.telefon).filter(k => k !== 'pkt').map(k => [k, surowe[k]])); tryb = n; if (w) wl = w; skala = 1; if (n === 'auto') { st = sprzet; sufit = 9; pamietaj(); } wez(); M.spokoj = 3; M.dobrze = 0; zmiana('tryb'); }
  // po zmianie poziomu „Jakość grafiki” albo „Widoczność szczegółów”
  function przelicz() { skala = 1; wez(); M.spokoj = 3; M.dobrze = 0; zmiana('tryb'); }
  // ile punktów obrazu na punkt ekranu, dla okna w × h
  const gestosc = (w, h) => Math.max(.4, Math.min(window.devicePixelRatio || 1, q.ostrosc, Math.sqrt(q.pkt * 1e6 / Math.max(1, w * h))) * skala);
  // ile zmian czeka na ponowne uruchomienie
  const czeka = () => ['tekstury', 'aa', 'ruch'].filter(k => q[k] !== start[k]).length;

  // ---------- licznik klatek ----------
  let el = null, lt = 0; function licznik(info) { if (!licz) { if (el) { el.remove(); el = null; } return; } const t = performance.now(); if (t - lt < 500) return; lt = t; if (!el) { el = document.createElement('div'); el.id = 'fpsl'; (document.getElementById('hud') || document.body).append(el); } if (!SZ.length) return; const S = SZ.slice(-90), a = S.reduce((x, y) => x + y, 0) / S.length, m = [...S].sort((x, y) => y - x)[Math.floor(S.length * .03)]; el.textContent = `${Math.round(1 / a)} kl./s · najwolniejsza ${Math.round(m * 1000)} ms · ${info || ''}`; }

  // ---------- cienie dla słabych telefonów: miękka plama pod każdą postacią i autem ----------
  const TH = window.THREE; let pl = null, plG = null, plM = null; const mx = TH && new TH.Matrix4(), qt = TH && new TH.Quaternion(), up = TH && new TH.Vector3(0, 1, 0), po = TH && new TH.Vector3(), sk = TH && new TH.Vector3();
  function plamaMat() { if (plM) return plM; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 4, 32, 32, 32); gr.addColorStop(0, 'rgba(20,18,26,.62)'); gr.addColorStop(.55, 'rgba(20,18,26,.36)'); gr.addColorStop(1, 'rgba(20,18,26,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); plG = new TH.PlaneGeometry(2, 2); plG.rotateX(-Math.PI / 2); return plM = new TH.MeshBasicMaterial({ map: new TH.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); }
  // lista: [x, y, z, obrót, pół szerokości, pół długości]
  function plamy(S, lista) { const on = q.cienie === 1; if (!on) { if (pl) pl.visible = false; return; } if (!pl) { const m = plamaMat(); pl = new TH.InstancedMesh(plG, m, 140); pl.frustumCulled = false; pl.renderOrder = 1; pl.instanceMatrix.setUsage(TH.DynamicDrawUsage); S.add(pl); } let n = 0; for (const [x, y, z, h, a, b] of lista) { if (n >= 140) break; mx.compose(po.set(x, y + .04, z), qt.setFromAxisAngle(up, h), sk.set(a, 1, b)); pl.setMatrixAt(n++, mx); } pl.count = n; pl.visible = n > 0; pl.instanceMatrix.needsUpdate = true; }
  // plamy pod drzewami, robione razem z terenem
  function podDrzewa(L, r) { const m = plamaMat(), im = new TH.InstancedMesh(plG, m, L.length); L.forEach(([x, z, s = 1, y = 0], i) => { mx.compose(po.set(x + .8 * s, y + .05, z - .5 * s), qt.set(0, 0, 0, 1), sk.set(r * s, 1, r * s)); im.setMatrixAt(i, mx); }); im.frustumCulled = false; im.renderOrder = 1; return im; }

  return { TRYBY, NAZWY, POLA, DRABINA, q, start, rozpoznaj, karta, get surowe() { return surowe; }, klatka, ustaw, przelicz, gestosc, licznik, czeka, plamy, podDrzewa, get tryb() { return tryb; }, get wl() { return wl; }, get skala() { return skala; }, get stopien() { return st; }, get sprzet() { return sprzet; }, set licz(v) { licz = v; q.licznik = v; }, get licz() { return licz; }, set zmiana(f) { zmiana = f; }, get SZ() { return SZ; }, M };
})();
