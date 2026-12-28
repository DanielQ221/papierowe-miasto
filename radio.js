// Radio w autach: stacje z własnymi nagraniami gry oraz „Moja muzyka” z utworami gracza.
// Stacje grają cały czas, jak w prawdziwym radiu: po powrocie na stację trafiasz w środek utworu, a nie na jego początek.
// Własne utwory: w telefonie folder wskazany w oknie albo folder gry, na komputerze folder „Little City - moja muzyka”, w przeglądarce pliki zapamiętane na tym urządzeniu.
const Radio = (() => {
  const ST = [
    { id: 'zatoka', n: 'Zatoka FM', op: 'słoneczne granie znad morza', u: [['palmy', 'Palmy nad zatoką', 79], ['nocna', 'Nocna promenada', 81]] },
    { id: 'neon', n: 'Radio Neon', op: 'elektroniczne rytmy', u: [['neon', 'Neonowe ulice', 87], ['autostrada', 'Autostrada o świcie', 94]] },
    { id: 'rock', n: 'Rock na Molo', op: 'gitary i mocna perkusja', u: [['fala', 'Wielka fala', 74], ['gaz', 'Gaz do dechy', 74]] },
    { id: 'tropik', n: 'Radio Tropik', op: 'leniwe wyspiarskie granie', u: [['hamak', 'Hamak', 90], ['targ', 'Targ owocowy', 94]] },
    { id: 'salon', n: 'Radio Salon', op: 'spokojna klasyka', u: [['preludium', 'Preludium C-dur (Bach)', 127], ['elizy', 'Dla Elizy (Beethoven)', 63], ['kanon', 'Kanon (Pachelbel)', 165]] },
    { id: 'skak', n: 'Radio Skakanka', op: 'melodie, które zna każde dziecko', dzieci: 1, u: [['kotek', 'Wlazł kotek na płotek', 55], ['janie', 'Panie Janie', 57], ['gwiazdka', 'Gwiazdka', 89]] },
    { id: 'moja', n: 'Moja muzyka', op: 'twoje utwory', moja: 1 },
    { id: 'cisza', n: 'Radio wyłączone', op: '', cisza: 1 },
  ].filter(q => !(TRYB18 && q.dzieci));
  const t0 = Date.now() - 1e6 * Math.random(); let g, A = null, gra = null, url = null, prosba = 0, moje = [], poz = 0, gl = 0, panel = null, tP = 0, blad = 0, wczyt = false, los = false;
  const ls = { get(k, d) { try { const v = localStorage['pm-radio-' + k]; return v === undefined ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage['pm-radio-' + k] = JSON.stringify(v); } catch {} } };
  let nr = Math.max(0, ST.findIndex(q => q.id === ls.get('st', 'zatoka'))); los = ls.get('los', false);
  const st = () => ST[nr], ma = r => !!r && !!r.g.userData.spec && !r.g.userData.two && !/rower|motor|motocykl|quad|policjamoto|heli/.test(r.kind) && !r.g.userData.lodz;
  // co i od której sekundy gra teraz stacja
  function teraz(s) { const c = s.u.reduce((a, q) => a + q[2], 0); let t = (Date.now() - t0) / 1000 % c; for (const q of s.u) { if (t < q[2]) return [q, t]; t -= q[2]; } return [s.u[0], 0]; }

  // ---------- własne utwory ----------
  const nazwa = n => { try { n = decodeURIComponent(n); } catch {} return n.replace(/^.*[\/\\]/, '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[_]+/g, ' ').trim().slice(0, 60) || 'Utwór'; }, MUZ = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|webm)$/i;
  let bz = null; const baza = () => bz ||= new Promise((ok, zle) => { const q = indexedDB.open('little-city-muzyka', 1); q.onupgradeneeded = () => q.result.createObjectStore('u', { keyPath: 'id', autoIncrement: true }); q.onsuccess = () => ok(q.result); q.onerror = () => zle(q.error); });
  const akcja = (tryb, f) => baza().then(b => new Promise((ok, zle) => { const t = b.transaction('u', tryb), q = f(t.objectStore('u')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => zle(t.error); }));
  async function lista() {
    const L = []; try { if (window.Telefon && Telefon.muzykaLista) for (const q of JSON.parse(Telefon.muzykaLista() || '[]')) L.push({ n: nazwa(q.n), u: q.u, gdzie: 'telefon' }); } catch {}
    try { if (window.Komputer && Komputer.muzyka) for (const n of await Komputer.muzyka()) L.push({ n: nazwa(n), u: 'moja-muzyka/' + encodeURIComponent(n), gdzie: 'komputer' }); } catch {}
    try { for (const q of await akcja('readonly', s => s.getAll())) L.push({ n: q.n, b: q.b, id: q.id, gdzie: 'gra' }); } catch {}
    for (const q of moje) if (q.tmp) L.push(q); moje = L; wczyt = true; if (poz >= L.length) poz = 0; if (okno) okno(); return L;
  }
  async function dodaj(pliki) { let n = 0; for (const f of pliki) { if (!/^audio\//.test(f.type) && !MUZ.test(f.name)) continue; n++; try { await akcja('readwrite', s => s.add({ n: nazwa(f.name), b: f })); } catch { moje.push({ n: nazwa(f.name), b: f, tmp: 1, gdzie: 'gra' }); } } await lista(); Life.kit.toast(n ? `Dodano utwory: ${n}` : 'W tych plikach nie ma muzyki'); if (n && !st().moja) na('moja'); return n; }
  async function usun(q) { if (q.id !== undefined) try { await akcja('readwrite', s => s.delete(q.id)); } catch {} else moje = moje.filter(e => e !== q); if (gra && gra.q === q) stop(); await lista(); }

  // ---------- odtwarzanie ----------
  function stop() { prosba++; if (A) A.pause(); gra = null; if (url) { URL.revokeObjectURL(url); url = null; } }
  async function start(co, tytul, od, q) {
    const p = ++prosba; if (!A) { A = new Audio(); A.preload = 'auto'; A.addEventListener('ended', () => nastepny(1)); A.addEventListener('error', () => { if (gra && gra.q && ++blad < 8) nastepny(1); }); }
    gra = { co, tytul, q }; let src = co, kon = null; if (typeof co !== 'string') src = kon = URL.createObjectURL(co); else try { const r = await fetch(co); if (r.ok) src = kon = URL.createObjectURL(await r.blob()); } catch {} // z pamięci można zacząć od dowolnego miejsca
    if (p !== prosba) { if (kon) URL.revokeObjectURL(kon); return; } if (url) URL.revokeObjectURL(url); url = kon; A.src = src; A.volume = 0; gl = 0;
    if (od > 1) A.addEventListener('loadedmetadata', () => { try { if (p === prosba && od < A.duration - 2) A.currentTime = od; } catch {} }, { once: true }); try { await A.play(); if (p === prosba) blad = 0; } catch {} rysuj();
  }
  function pusc() { const s = st(); if (s.cisza) return stop(); if (s.moja) { if (!wczyt) return void lista().then(() => jestem && pusc()); const q = moje[poz]; if (!q) return stop(); return start(q.b || q.u, q.n, 0, q); } const [q, t] = teraz(s); start(`muzyka/${q[0]}.mp3`, q[1], t); }
  function nastepny(k = 1) { const s = st(); if (s.moja) { if (moje.length) { poz = los && moje.length > 2 ? (poz + 1 + Math.floor(Math.random() * (moje.length - 1))) % moje.length : (poz + k + moje.length) % moje.length; ls.set('poz', poz); } return pusc(); } pusc(); }
  function na(id) { const i = ST.findIndex(q => q.id === id); if (i < 0) return; nr = i; ls.set('st', id); if (jestem) pusc(); rysuj(); }
  function zmien(k = 1) { nr = (nr + k + ST.length) % ST.length; if (st().moja && wczyt && !moje.length && !panel) nr = (nr + k + ST.length) % ST.length; ls.set('st', st().id); if (jestem) pusc(); pokaz(); }

  // ---------- panel radia na ekranie ----------
  function pokaz(sek = 7) { tP = sek; if (!panel) { const K = Life.kit; panel = K.el('div', 'radio'); panel.id = 'radio'; const P = panel.p = {}; P.l = K.btn('‹', () => zmien(-1), 'str'); P.r = K.btn('›', () => zmien(1), 'str'); P.l.setAttribute('aria-label', 'Poprzednia stacja'); P.r.setAttribute('aria-label', 'Następna stacja'); P.t = K.el('div', 'tx'); P.n = K.el('b'); P.u = K.el('span'); P.t.append(P.n, P.u); P.m = K.btn('Moja muzyka', okienko, 'moja'); P.nx = K.btn('Następny', () => { nastepny(1); pokaz(); }, 'nast'); panel.append(P.l, P.t, P.r, P.nx, P.m); (document.getElementById('hud') || document.body).append(panel); } panel.hidden = false; rysuj(); }
  function rysuj() { if (!panel || panel.hidden) return; const s = st(), P = panel.p; P.n.textContent = s.n; P.u.textContent = s.cisza ? 'cisza' : s.moja ? moje.length ? gra ? gra.tytul : '' : 'nie ma jeszcze utworów' : teraz(s)[0][1]; P.nx.hidden = !s.moja || moje.length < 2; P.m.hidden = !s.moja; }

  // ---------- okno „Moja muzyka” ----------
  let okno = null;
  function okienko() {
    if (panel) panel.hidden = true; const K = Life.kit, b = K.win('Moja muzyka'), info = K.el('p'), rz = K.el('div', 'rzad'), L = K.el('div', 'lista-m'); lista();
    if (window.Telefon && Telefon.muzykaFolder) { info.textContent = 'Wybierz folder z muzyką w telefonie. Gra zapamięta go i zagra z niego każdy utwór. Nowe pliki wgrane do tego folderu pojawią się tu same.'; rz.append(K.btn('Wybierz folder', () => Telefon.muzykaFolder(), 'go'), K.btn('Dodaj pojedyncze utwory', () => Telefon.muzykaPliki(), 'alt')); }
    else if (window.Komputer && Komputer.folder) { info.textContent = 'Wrzuć swoje utwory do folderu „Little City - moja muzyka”. Otworzysz go tym przyciskiem, a po powrocie do gry lista odświeży się sama.'; rz.append(K.btn('Otwórz folder', () => Komputer.folder(), 'go'), K.btn('Odśwież listę', () => lista(), 'alt')); }
    else { const wej = (atr, t, kl) => { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.accept = 'audio/*,.mp3,.m4a,.ogg,.wav,.flac'; if (atr) i.setAttribute(atr, ''); i.hidden = true; i.onchange = () => { dodaj([...i.files]); i.value = ''; }; b.append(i); return K.btn(t, () => i.click(), kl); }; info.textContent = 'Dodaj utwory z tego urządzenia. Zostają w pamięci gry i nigdzie nie są wysyłane.'; rz.append(wej('', 'Dodaj utwory', 'go')); if ('webkitdirectory' in document.createElement('input') && !matchMedia('(pointer:coarse)').matches) rz.append(wej('webkitdirectory', 'Dodaj cały folder', 'alt')); }
    b.append(info, rz, L); okno = () => { if (!L.isConnected) { okno = null; return; } L.textContent = ''; if (!moje.length) { L.append(K.el('p', 'pusto', 'Lista jest pusta. Obsługiwane pliki: MP3, M4A, OGG, WAV i FLAC.')); return; } const c = K.el('div', 'rzad'); c.append(K.btn(los ? 'Kolejność: losowa' : 'Kolejność: po kolei', () => { los = !los; ls.set('los', los); okno(); }, 'alt')); L.append(c); moje.forEach((q, i) => { const r = K.el('div', 'poz' + (gra && gra.q === q ? ' gra' : '')); r.append(K.el('span', '', `${i + 1}. ${q.n}`), K.btn('Graj', () => { poz = i; ls.set('poz', i); nr = ST.findIndex(e => e.moja); ls.set('st', 'moja'); probnie = jestem ? 0 : 1; pusc(); setTimeout(okno, 60); }, 'go')); if (q.gdzie === 'gra') r.append(K.btn('Usuń', () => usun(q), 'alt')); L.append(r); }); }; okno();
  }
  window.mojaMuzyka = () => { lista().then(L => { if (L.length && !st().moja) na('moja'); Life.kit.toast(L.length ? `Utwory na liście: ${L.length}` : 'W tym folderze nie ma muzyki'); }); };

  // ---------- co klatkę ----------
  let jestem = false, probnie = 0, wart = 1;
  function tick(dt) {
    const c = g.you.car, w = ma(c) && c.siln !== 0 && !(c.hp <= 0) && g.started && !document.hidden; if (w !== jestem) { jestem = w; Snd.wRadiu = w && !st().cisza; if (w) { probnie = 0; pusc(); if (!st().cisza) pokaz(5); } else if (!probnie) wart = 0; if (!w && panel) panel.hidden = true; }
    Snd.wRadiu = jestem && !st().cisza; if (panel && !panel.hidden && ((tP -= dt) <= 0 || g.open)) panel.hidden = true; if (probnie && !okno) { probnie = 0; } if (!A || !gra) return;
    const cel = (jestem || probnie) && g.dzwieki && !document.hidden ? Math.min(1, (g.set.mus ?? .35) * 1.9 * Poz.w.gradio * Math.min(1.3, Poz.w.glosn)) * (Dzwon.on || Dzwiek.gra.some(e => e.mowa && e.do_ > g.T) ? .35 : 1) * (g.widok ? 1 : .72) : 0; gl += (cel - gl) * Math.min(1, dt * (cel > gl ? 1.6 : 4)); A.volume = Math.max(0, Math.min(1, gl));
    if (!jestem && !probnie && gl < .01) return stop(); if (!st().moja && gra && !A.ended && A.duration && Math.abs(A.duration - A.currentTime) < .05) nastepny();
  }
  function init(api) { g = api; poz = ls.get('poz', 0); const b = document.getElementById('bRadio'); if (b) { let t = 0, dl = 0; b.onpointerdown = () => { dl = 0; t = setTimeout(() => { dl = 1; okienko(); }, 550); }; b.onpointerup = b.onpointercancel = b.onpointerleave = () => clearTimeout(t); b.onclick = () => { b.blur(); if (dl) { dl = 0; return; } panel && !panel.hidden ? zmien(1) : pokaz(); }; } document.addEventListener('visibilitychange', () => { if (!A || !gra) return; if (document.hidden) A.pause(); else { if (st().moja || !jestem) A.play().catch(() => {}); else pusc(); if (okno) lista(); } }); addEventListener('focus', () => { if (okno && window.Komputer) lista(); }); }
  return { init, tick, zmien, na, nastepny, okienko, lista, dodaj, pokaz, ST, get stacja() { return st(); }, get utwor() { const s = st(); return s.cisza ? '' : s.moja ? gra ? gra.tytul : '' : teraz(s)[0][1]; }, get gra() { return !!(A && gra && !A.paused); }, get audio() { return A; }, get moje() { return moje; }, get jestem() { return jestem; } };
})();
