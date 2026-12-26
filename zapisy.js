// Zapisy gry: miejsca do zapisu, szybki zapis, kopie automatyczne, sprawdzanie i ratowanie uszkodzonych danych.
// Zapis zawiera świat i postępy. Dźwięk, grafika, sterowanie i rysunki należą do urządzenia i nie zmieniają się przy wczytaniu.
const Zapisy = (() => {
  const MIEJSC = 6, KOPII = 3, T18 = !!window.TRYB18, WERSJA = 2; let g = null, you = null, K = null, tK = 0, kolej = 0, ostD = 0, trwa = 0, pelne = 0, wrocil = 0, ratowano = 0;
  const nr = (v, d = 0) => typeof v === 'number' && isFinite(v) ? v : d, ob = v => !!v && typeof v === 'object' && !Array.isArray(v), kopia = v => JSON.parse(JSON.stringify(v));
  const suma = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + '.' + t.length; };

  // ---------- magazyn: IndexedDB, a gdy go brak, pamięć przeglądarki ----------
  const baza = new Promise(ok => { try { const q = indexedDB.open('wonderdoodle-zapisy' + (T18 ? '-18' : ''), 1); q.onupgradeneeded = () => q.result.createObjectStore('z'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch { ok(null); } });
  const klucz = s => Players.me().id + '/' + s, lk = k => Dorosli.PRE + 'zapis-' + k;
  async function czyt(k) { const b = await baza; if (b) try { return await new Promise((ok, zle) => { const q = b.transaction('z').objectStore('z').get(k); q.onsuccess = () => ok(q.result || null); q.onerror = zle; }); } catch {} try { return JSON.parse(localStorage.getItem(lk(k))); } catch { return null; } }
  // zapis jest potwierdzony dopiero wtedy, gdy baza zamknie transakcję
  async function pisz(k, v) { const b = await baza; if (b) try { await new Promise((ok, zle) => { const t = b.transaction('z', 'readwrite'); v ? t.objectStore('z').put(v, k) : t.objectStore('z').delete(k); t.oncomplete = ok; t.onerror = t.onabort = () => zle(t.error); }); return true; } catch {} try { v ? localStorage.setItem(lk(k), JSON.stringify(v)) : localStorage.removeItem(lk(k)); return true; } catch { return false; } }

  // ---------- sprawdzanie danych ----------
  const TRESC = ['d', 'hero', 'card', 'prog', 'pora', 'pogoda', 'swiat'], odcisk = z => suma(TRESC.map(k => typeof z[k] === 'string' ? z[k] : JSON.stringify(z[k] ?? null)).join('\u0001'));
  const dobry = x => ob(x) && x.v === 1 && ob(x.need || {}) && ob(x.inv || {}) && ob(x.city || {});
  function calyZapis(z) { if (!ob(z) || typeof z.d !== 'string' || z.s !== odcisk(z)) return false; try { return dobry(JSON.parse(z.d)); } catch { return false; } }
  // naprawia pojedyncze pola: zły typ albo liczba spoza zakresu wraca do wartości z nowej gry, reszta zostaje
  function popraw(x, wzor) {
    let n = 0; const zle = () => { n++; }; for (const k in wzor) { const a = x[k], b = wzor[k]; if (a === undefined) continue; if (typeof b === 'number' ? !(typeof a === 'number' && isFinite(a)) : Array.isArray(b) ? !Array.isArray(a) : ob(b) ? !ob(a) : false) { x[k] = kopia(b); zle(); } }
    for (const k in wzor.need) if (x.need && x.need[k] !== undefined && !(x.need[k] >= -1 && x.need[k] <= 101)) { x.need[k] = wzor.need[k]; zle(); } for (const k in x.inv || {}) if (!(typeof x.inv[k] === 'number' && isFinite(x.inv[k]))) { delete x.inv[k]; zle(); } if (x.t !== undefined && !(x.t >= 0 && x.t < 1441)) { x.t = 480; zle(); } if (x.day !== undefined && !(x.day >= 1)) { x.day = 1; zle(); }
    const c = x.city; if (ob(c)) { if (c.cars !== undefined) { const L = Array.isArray(c.cars) ? c.cars.filter(q => ob(q) && CARS[q.k] && isFinite(q.x) && isFinite(q.z)) : null; if (!L) { delete c.cars; zle(); } else if (L.length !== c.cars.length) { c.cars = L; zle(); } } for (const k of ['prop', 'plot', 'job', 'map', 'won', 'biz', 'best', 'zdr', 'pam', 'oc', 'rek', 'kurs']) if (c[k] !== undefined && !ob(c[k])) { delete c[k]; zle(); } for (const k of ['mail', 'kop', 'bud', 'ob']) if (c[k] !== undefined && !Array.isArray(c[k])) { delete c[k]; zle(); } for (const k of ['prop', 'plot']) for (const q in c[k] || {}) if (!ob(c[k][q]) || !isFinite(c[k][q].x) || !isFinite(c[k][q].z)) { delete c[k][q]; zle(); } if (c.resp !== undefined && !isFinite(c.resp)) { c.resp = 0; zle(); } }
    if (n) console.warn('zapis: poprawione pola', n); return x;
  }
  // druga kopia obok głównego zapisu; Life sięga po nią, gdy główny jest nie do odczytania
  const ratunek = () => { try { const x = JSON.parse(g.ls.get('life-b', 'null')); return dobry(x) ? x : null; } catch { return null; } };
  function uszkodzony(jest) { ratowano = jest ? 1 : 2; }

  // ---------- gdzie stoi gracz i czym ostatnio jechał ----------
  const obceAuto = r => r.uz && !r.own && !r.job && !r.npc && !r.fold && CARS[r.kind];
  function stan(d) {
    const c = d.city; if (!c || !g || !g.started || trwa) return; const w = Life.dworze, a = you.car, x = w ? w.x : you.x, z = w ? w.z : you.z; if (!isFinite(x) || !isFinite(z)) return;
    const L = g.rides.filter(obceAuto).sort((p, q) => q.uz - p.uz).slice(0, 2); c.ob = L.map(r => { const k = Klucze.stan(r), s = Silnik.zniszczenia.stan(r.g), o = { k: r.kind, c: r.g.userData.col, x: +r.x.toFixed(2), z: +r.z.toFixed(2), h: +r.h.toFixed(3), hx: r.hx, hz: r.hz, nr: Klucze.numer(r), kl: { wl: k.wl, zam: k.zam, klucz: k.klucz, schow: k.schow, wlasc: k.wlasc }, hp: Math.round(r.hp ?? 100), sz: s.h, fl: s.flak, zb: s.zb, ok: r.ok ? 1 : 0, nm: r.name }; if (r.pal !== undefined) o.pal = Math.round(r.pal); if (r.cze) o.cze = Podz.zapisz(r); return o; });
    c.tu = { x: +x.toFixed(2), z: +z.toFixed(2), h: +nr(w ? w.h : you.h).toFixed(3), a: a && !a.pasaz ? a.own ? 'm' + a.own : L.includes(a) ? 'o' + L.indexOf(a) : 0 : 0 }; if (a && !c.tu.a && !g.free(x, z, .5)) c.tu.a = 0;
  }
  // auto wzięte przez gracza nie pojawia się drugi raz na swoim starym miejscu
  const zabrane = (kind, x, z) => !!g && (g.rides.some(r => r.uz && r.kind === kind && r.hx === x && r.hz === z) || !!(Life.d && Life.d.city && Array.isArray(Life.d.city.ob) && Life.d.city.ob.some(o => o.k === kind && o.hx === x && o.hz === z)));
  function wroc() {
    const c = Life.d.city, q = c.tu; wrocil = 0; for (const r of [...g.rides]) if (r.uz && !r.own) g.noRide(r); const S = []; for (const o of Array.isArray(c.ob) ? c.ob : []) { if (!ob(o) || !CARS[o.k] || !isFinite(o.x) || !isFinite(o.z)) continue; for (const r of [...g.rides]) if (!r.own && r.kind === o.k && r.hx === o.hx && r.hz === o.hz) g.noRide(r); const r = City.spawn(o.k, o.c || '#8a9096', o.x, o.z, nr(o.h), '', { ok: o.ok ? 1 : 0, nrr: o.nr }); r.hx = o.hx; r.hz = o.hz; r.uz = 1 + S.length; r.kl = { ...o.kl }; if (o.nm) r.name = o.nm; Warsztat.wczytaj(r, o); if (o.cze) Podz.odczyt(Podz.stan(r), o.cze); S.push(r); }
    if (!ob(q) || !isFinite(q.x) || !isFinite(q.z) || Math.abs(q.x) > 1e6 || Math.abs(q.z) > 1e6) return false; const a = q.a ? q.a[0] === 'm' ? g.rides.find(r => 'm' + r.own === q.a) : S[+q.a.slice(1)] : null; City.jumpTo(q.x, q.z, nr(q.h)); if (a && Math.hypot(a.x - q.x, a.z - q.z) < 4) { a.v = 0; g.wAucie(a); } wrocil = 1; return true;
  }

  // ---------- zapisywanie ----------
  function miejsce() { const w = Life.dworze, x = w ? w.x : you.x, z = w ? w.z : you.z; return LANDS[World.kind(Math.round(x / 224), Math.round(z / 224))]?.[0] || 'Świat'; }
  function mini() { try { const c = document.createElement('canvas'); c.width = 160; c.height = 90; g.draw(); const s = g.canvas, k = Math.max(160 / s.width, 90 / s.height), w = 160 / k, h = 90 / k; c.getContext('2d').drawImage(s, (s.width - w) / 2, (s.height - h) / 2, w, h, 0, 0, 160, 90); return c.toDataURL('image/jpeg', .72); } catch { return ''; } }
  function zbierz(nm, obraz = 1) {
    Life.save(); Pory.zapisz(); Pogoda.zapisz(); const d = Life.d, z = { v: WERSJA, nm, u: Date.now(), d: JSON.stringify(d), hero: g.ls.get('hero', '0'), card: g.ls.get('card', ''), prog: g.ls.get('prog', '[]'), pora: g.ls.get('pora', ''), pogoda: g.ls.get('pogoda', ''), swiat: Poz.kopia(), info: { day: d.day, t: Math.floor(d.t), coin: d.coin, m: miejsce(), czas: Math.round(Stats.s.time / 60) }, mini: obraz ? mini() : '' }; z.s = odcisk(z); return z;
  }
  async function zapisz(s, nm, obraz = 1) { let z; try { z = zbierz(nm, obraz); } catch (e) { console.warn(e); return false; } const ok = await pisz(klucz(s), z); if (!ok) return false; const q = await czyt(klucz(s)); return !!q && q.s === z.s; }
  const usun = s => pisz(klucz(s), null);
  async function nazwij(s, nm) { const z = await czyt(klucz(s)); if (!z) return; z.nm = nm; await pisz(klucz(s), z); }
  const NR = [...Array(MIEJSC).keys()].map(i => 'm' + i), KO = [...Array(KOPII).keys()].map(i => 'k' + i);
  async function lista() { const L = {}; for (const s of [...NR, 'szybki', ...KO, 'przed']) { const z = await czyt(klucz(s)); if (z) L[s] = { ...z, dobry: calyZapis(z), k: s }; } return L; }

  // ---------- wczytywanie ----------
  // ustawienia świata wracają razem z zapisem, a te dotyczące ekranu, napisów i sterowania zostają bieżące
  function swiat(z) { if (!ob(z.swiat)) return; const n = Poz.sprawdz(z.swiat), t = Poz.kopia(); for (const id of Poz.KOL) if (Poz.P[id].sprzet) { if (t.p[id] !== undefined) n.p[id] = t.p[id]; else delete n.p[id]; } Poz.przyjmij(n); }
  function przyjmij(z) {
    const d = JSON.parse(z.d); d.u = Date.now(); const s = JSON.stringify(d); trwa = 1; try { if (you.car) g.leave(); g.keys.clear(); swiat(z); g.ls.set('life', s); Stats.s.life = { u: d.u, d: s }; Stats.save(); for (const k of ['hero', 'card', 'prog', 'pora', 'pogoda']) if (typeof z[k] === 'string' && z[k]) g.ls.set(k, z[k]); if (!/^(me|\d+)$/.test(z.hero) && !g.mine.some(o => o.id === z.hero)) g.ls.set('hero', d.look ? 'me' : '0'); Pory.wczytaj(); Pogoda.wczytaj(); g.nowaGra(); g.skyNow(); g.ludnosc(); } finally { trwa = 0; } Life.save(true);
  }
  async function wczytaj(s, bez) {
    if (trwa) return false; const z = await czyt(klucz(s)); if (!z) { g.say('To miejsce jest puste.'); return false; } if (!calyZapis(z)) { g.say('Ten zapis jest uszkodzony, więc nic nie zmieniam. Wybierz kopię automatyczną.', 6000); return false; }
    if (!bez && s !== 'przed') await zapisz('przed', 'Gra sprzed wczytania'); g.hide(); await new Promise(ok => K.fade(() => { try { przyjmij(z); } catch (e) { console.error(e); } ok(); }, 420, 'Wczytuję…')); Snd.magic(); g.say(`Wczytano: ${z.nm}.`, 3500); return true;
  }
  async function szybki() { if (!g.started || trwa) return; const ok = await zapisz('szybki', 'Szybki zapis'); ok ? (Snd.coin(), K.toast('Gra zapisana')) : brak(); return ok; }
  const brak = () => { g.say('Nie udało się zapisać. W pamięci urządzenia brakuje miejsca albo przeglądarka blokuje zapis.', 7000); };
  // główny zapis nie zmieścił się w pamięci: mówimy o tym raz na jakiś czas
  function nieMa() { if (g && g.started && performance.now() - pelne > 180000) { pelne = performance.now(); brak(); } }
  async function auto(pow = '') { const L = await Promise.all(KO.map(k => czyt(klucz(k)))); let n = L.findIndex(z => !z); if (n < 0) n = L.reduce((m, z, i) => z.u < L[m].u ? i : m, 0); return zapisz(KO[n], 'Kopia automatyczna' + pow, 0); }
  const co = () => { const v = g.set.kopie ?? 5; return v; };
  function tick(dt) {
    if (!g.started || g.open || trwa) return; if (ratowano) { const r = ratowano; ratowano = 0; g.say(r === 1 ? 'Ostatni zapis był uszkodzony. Wczytałem jego kopię sprzed kilku minut.' : 'Zapis gry był uszkodzony. Sprawdź kopie: Menu, Zapisy gry.', 9000); if (r === 2) czysta(); }
    if (!ostD) ostD = Life.d.day; if ((kolej += dt) > 150) { kolej = 0; try { const s = g.ls.get('life', ''); if (s && dobry(JSON.parse(s))) g.ls.set('life-b', s); } catch {} } const m = co(); if (!m) return; if ((tK += dt) > m * 60 || Life.d.day > ostD && tK > 60) { tK = 0; ostD = Life.d.day; auto(); }
  }
  // nie było czego wczytać: jeśli jest dobra kopia, proponujemy ją od razu
  async function czysta() { const L = Object.values(await lista()).filter(z => z.dobry).sort((a, b) => b.u - a.u); if (L[0]) K.pie('Mam dobrą kopię gry', [['Wczytaj: ' + opis(L[0]), () => wczytaj(L[0].k, 1), 'go']]); }

  // ---------- okno ----------
  const godz = t => String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(Math.floor(t) % 60).padStart(2, '0'), opis = z => `dzień ${z.info.day}, godzina ${godz(z.info.t)}`;
  const kiedy = u => { const a = new Date(u), b = new Date(), h = godz(a.getHours() * 60 + a.getMinutes()), q = new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate()); return q === 0 ? 'dzisiaj ' + h : q <= 864e5 ? 'wczoraj ' + h : a.getDate() + '.' + String(a.getMonth() + 1).padStart(2, '0') + '.' + a.getFullYear() + ', ' + h; };
  function dwa(t, t2, f, kl = '') { let n = 0, z = 0; const b = K.btn(t, () => { if (n) { clearTimeout(z); n = 0; b.textContent = t; return f(); } n = 1; b.textContent = t2; z = setTimeout(() => { n = 0; b.textContent = t; }, 3500); }, kl); return b; }
  async function okno() {
    const B = K.win('Zapisy gry', 'zapisy'), el = K.el, btn = K.btn; B.append(el('p', '', 'Gra zapisuje się sama. Tu zostawisz dodatkowe zapisy i do nich wrócisz.')); const L = await lista(); if (!B.isConnected || !B.classList.contains('zapisy') || g.$('lifeH').textContent !== 'Zapisy gry') return; if (B.children.length > 1) return;
    const wiersz = (s, pusty) => { const z = L[s], w = el('div'), t = el('div', 't'); if (z && z.mini && /^data:image\/jpeg;base64,/.test(z.mini)) { const i = el('img'); i.src = z.mini; i.alt = ''; w.append(i); } else { const i = el('i', 'brakO'); w.append(i); } t.append(el('b', '', z ? z.nm : pusty)); if (z) t.append(el('span', '', z.dobry ? `${opis(z)[0].toUpperCase() + opis(z).slice(1)} · ${K.money(z.info.coin)} · ${z.info.m}` : 'Zapis jest uszkodzony. Można go tylko usunąć albo nadpisać.'), el('span', '', kiedy(z.u))); w.append(t); return w; };
    const r = el('div', 'row'); r.append(btn('Zapisz szybko', async () => { await szybki(); okno(); }, 'go')); if (L.szybki && L.szybki.dobry) r.append(btn('Wczytaj szybki zapis', () => wczytaj('szybki'))); B.append(r); if (L.szybki) { const G = el('div', 'list zap'); G.append(wiersz('szybki')); B.append(G); }
    B.append(el('h3', '', 'Miejsca zapisu')); const G = el('div', 'list zap'); NR.forEach((s, i) => { const z = L[s], w = wiersz(s, `Miejsce ${i + 1}: puste`), P = el('div', 'row'), zap = async () => { const ok = await zapisz(s, z && !/^Zapis \d$/.test(z.nm) ? z.nm : 'Zapis ' + (i + 1)); ok ? (Snd.coin(), K.toast('Gra zapisana')) : brak(); okno(); }; if (z && z.dobry) P.append(btn('Wczytaj', () => wczytaj(s), 'go')); P.append(z ? dwa('Nadpisz', 'Na pewno?', zap) : btn('Zapisz tutaj', zap, 'go')); if (z) P.append(btn('Nazwa', () => { const I = el('input'); I.value = z.nm; I.maxLength = 28; I.setAttribute('aria-label', 'Nazwa zapisu'); const b = w.querySelector('b'); b.textContent = ''; b.append(I); I.focus(); const kon = async () => { const n = I.value.trim().slice(0, 28); if (n && n !== z.nm) await nazwij(s, n); okno(); }; I.onchange = kon; I.onblur = () => setTimeout(() => I.isConnected && kon(), 150); }), dwa('Usuń', 'Usunąć?', async () => { await usun(s); okno(); })); w.append(P); G.append(w); }); B.append(G);
    const KL = [...KO, 'przed'].filter(s => L[s]).sort((a, b) => L[b].u - L[a].u); B.append(el('h3', '', 'Kopie automatyczne')); const o = el('div', 'opt'); o.append(el('span', '', 'Nowa kopia')); for (const [v, t] of [[5, 'co 5 minut'], [10, 'co 10 minut'], [20, 'co 20 minut'], [0, 'wyłączone']]) { const b = btn(t, () => { g.set.kopie = v; Dorosli.zapiszUstaw(g.set); okno(); }); b.setAttribute('aria-pressed', co() === v); o.append(b); } B.append(o);
    if (KL.length) { const H = el('div', 'list zap'); for (const s of KL) { const w = wiersz(s), P = el('div', 'row'); if (L[s].dobry) P.append(btn('Wczytaj', () => wczytaj(s))); w.append(P); H.append(w); } B.append(H); } else B.append(el('p', '', 'Pierwsza kopia powstanie po kilku minutach gry.'));
    if (!window.claude && !window.Telefon) { B.append(el('h3', '', 'Kopia w pliku')); const p = el('div', 'row'), F = el('input'); F.type = 'file'; F.accept = '.json,application/json'; F.hidden = true; F.onchange = async () => { const f = F.files[0]; if (!f) return; const ok = f.size < 8e6 && await zPliku(await f.text()); ok ? (g.say('Zapis z pliku czeka w wolnym miejscu.', 4000), okno()) : g.say('Ten plik nie jest dobrym zapisem gry albo nie ma wolnego miejsca.', 5500); }; p.append(btn('Zapisz do pliku', doPliku), btn('Dodaj z pliku', () => F.click()), F); B.append(p); }
    B.append(el('p', 'mid', 'Zapis pamięta świat, postacie, auta, pieniądze i ustawienia rozgrywki. Rysunki, dźwięk, grafika i sterowanie zostają takie, jakie masz teraz.'));
  }
  function doPliku() { const z = zbierz('Zapis z pliku'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ wonderdoodle: T18 ? 18 : 1, z })], { type: 'application/json' })); a.download = `wonderdoodle-dzien-${z.info.day}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  async function zPliku(t) { let q; try { q = JSON.parse(t); } catch { return false; } if (!ob(q) || q.wonderdoodle !== (T18 ? 18 : 1) || !calyZapis(q.z)) return false; const z = q.z, i = z.info; if (!ob(i)) return false; z.nm = String(z.nm || 'Zapis z pliku').slice(0, 28); z.info = { day: nr(i.day, 1), t: nr(i.t), coin: nr(i.coin), m: String(i.m || '').slice(0, 40), czas: nr(i.czas) }; if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]*$/.test(z.mini || '')) z.mini = ''; for (const s of NR) if (!await czyt(klucz(s))) return pisz(klucz(s), z); return false; }
  // usunięty gracz zabiera ze sobą swoje zapisy
  async function zapomnij(id) { for (const s of [...NR, 'szybki', ...KO, 'przed']) await pisz(id + '/' + s, null); try { localStorage.removeItem(Players.key('life-b', id)); } catch {} }

  return { init(G) { g = G; you = G.you; K = Life.kit; G.$('bZap').onclick = okno; }, tick, okno, szybki, wczytaj, zapisz, usun, nazwij, lista, auto, stan, wroc, popraw, dobry, calyZapis, ratunek, uszkodzony, zabrane, nieMa, zapomnij, zPliku, zbierz, czyt: s => czyt(klucz(s)), pisz: (s, z) => pisz(klucz(s), z), get wrocil() { return wrocil; }, get trwa() { return trwa; } };
})();
