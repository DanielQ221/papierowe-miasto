// Tryb 18+: osobna gra dla dorosłych. Domyślnie jest wyłączony, a otwiera go PIN ustawiony przez dorosłego.
// Ma własny zapis i własne pokoje, nie ma w nim dzieci, a jego kod leży w folderze „akcja” i wczytuje się dopiero po podaniu PIN-u.
// Wydanie dla dzieci może nie mieć tego folderu: wtedy gra mówi, że ta wersja nie ma trybu 18+.
const Dorosli = (() => {
  const WEJSCIE = 'pm-18-wejscie', DANE = 'pm-18', WAZNE = 120000, st = window.localStorage;
  const czyt = k => { try { return st.getItem(k); } catch { return null; } }, pisz = (k, v) => { try { v === null ? st.removeItem(k) : st.setItem(k, v); } catch {} };
  // wejście jest jednorazowe: znacznik z godziną żyje dwie minuty i znika przy starcie
  const swiezy = v => { const t = +v; return t > 0 && Math.abs(Date.now() - t) < WAZNE; };
  // wydanie do sklepu dla dzieci ma w index.html data-wydanie="dzieci" i nie zawiera folderu „akcja”
  const DZIECI = document.documentElement.dataset.wydanie === 'dzieci'; let on = false; if (!DZIECI) { const a = czyt(WEJSCIE), b = /^pm18:(\d+)$/.exec(window.name || ''); if (swiezy(a) || b && swiezy(b[1])) on = true; if (a) pisz(WEJSCIE, null); if (b) window.name = ''; }
  window.TRYB18 = on;
  const dane = () => { try { return JSON.parse(czyt(DANE)) || {}; } catch { return {}; } }, zapisz = o => pisz(DANE, JSON.stringify(o));

  // ---------- PIN: na urządzeniu zostaje tylko skrót z losową solą ----------
  const hex = b => [...b].map(v => v.toString(16).padStart(2, '0')).join('');
  async function skrot(pin, sol) {
    const t = 'wonderdoodle|' + sol + '|' + pin; try { if (window.crypto && crypto.subtle) { let b = new TextEncoder().encode(t); for (let i = 0; i < 200; i++) b = new Uint8Array(await crypto.subtle.digest('SHA-256', b)); return 's' + hex(b); } } catch {}
    let a = 2166136261, c = 5381; for (let r = 0; r < 4000; r++) for (let i = 0; i < t.length; i++) { a = Math.imul(a ^ t.charCodeAt(i) ^ r, 16777619) >>> 0; c = (Math.imul(c, 33) ^ a) >>> 0; } return 'f' + a.toString(16) + c.toString(16);
  }
  const nowaSol = () => { try { return hex(crypto.getRandomValues(new Uint8Array(8))); } catch { return Math.random().toString(16).slice(2); } };

  // ---------- czy ta wersja gry ma tryb 18+ ----------
  let probka = null; const skrypt = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = () => ok(1); s.onerror = () => no(Error(src)); document.head.append(s); });
  const jest = () => probka ||= skrypt('akcja/spis.js').then(() => Array.isArray(window.AKCJA_PLIKI), () => false);
  async function wczytaj(S, api) {
    if (!on) return false; if (!await jest()) { api.say('Ta wersja gry nie ma trybu 18+.', 5000); return false; }
    try { await Promise.all(window.AKCJA_PLIKI.map(f => skrypt('akcja/' + f))); } catch (e) { console.error(e); api.say('Nie udało się wczytać trybu 18+. Sprawdź internet i spróbuj jeszcze raz.', 6000); return false; }
    await View.styl('akcja/akcja.css'); document.documentElement.classList.add('t18'); window.Akcja.start(S, api); return true;
  }

  // ---------- okna ----------
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, btn = (x, f, c) => { const b = el('button', c, x); b.onclick = f; return b; };
  let okno = null; const win = t => okno(t);
  function pole(etyk, o = {}) { const w = el('label', 'pin'), i = el('input'); w.append(el('span', '', etyk)); i.type = o.haslo ? 'password' : 'text'; i.inputMode = 'numeric'; i.maxLength = 4; i.autocomplete = 'off'; i.placeholder = '••••'; if (o.ph) i.placeholder = o.ph; i.oninput = () => { i.value = i.value.replace(/\D/g, '').slice(0, 4); }; w.append(i); w.i = i; return w; }
  function wejdz() { pisz(WEJSCIE, String(Date.now())); try { window.name = 'pm18:' + Date.now(); } catch {} const b = win('Tryb 18+'); b.append(el('p', '', 'Uruchamiam grę w trybie 18+…')); setTimeout(() => { b.append(el('p', '', 'Jeśli gra nie ruszy sama, odśwież stronę w ciągu dwóch minut.')); }, 5000); setTimeout(() => location.reload(), 150); }
  const wyjdz = () => { pisz(WEJSCIE, null); try { window.name = ''; } catch {} location.reload(); };
  async function menu() {
    if (on) { const b = win('Tryb 18+'); b.append(el('p', '', 'Grasz w trybie 18+. Po wyjściu wraca zwykła gra z jej własnym zapisem.'), btn('Wyjdź z trybu 18+', wyjdz, 'go wide'), btn('Zmień PIN', () => nowyPin('Zmień PIN'), 'wide')); if (window.Akcja) Akcja.opcje(b); return; }
    const b = win('Tryb 18+'), p = el('p', '', 'Sprawdzam…'); b.append(p); if (!await jest()) { p.textContent = 'Ta wersja gry nie ma trybu 18+. To wydanie dla dzieci.'; return; }
    const d = dane(); if (d.blok && Date.now() < d.blok) { p.textContent = 'Tryb 18+ jest teraz zablokowany na tym urządzeniu.'; return; }
    d.pin && !(d.reset && Date.now() > d.reset) ? spytaj() : wiek();
  }
  // pytanie o rok jest neutralne; samego roku gra nie zapisuje
  function wiek() {
    const b = win('Tryb 18+'), f = pole('W którym roku się urodziłeś lub urodziłaś?', { ph: 'RRRR' }), z = el('p', 'zle'); b.append(el('p', '', 'Ta część gry jest tylko dla osób pełnoletnich. Jest w niej broń, strzelaniny, krew, pożary i przestępczość. Ma osobny zapis, a zwykła gra się nie zmienia.'), f, z, btn('Dalej', () => { const r = +f.i.value, t = new Date().getFullYear(); if (!(r > t - 120 && r <= t)) { z.textContent = 'Wpisz rok czterema cyframi.'; return; } if (t - r < 19) { zapisz({ ...dane(), blok: Date.now() + 864e5 }); menu(); return; } nowyPin('Ustaw PIN'); }, 'go wide'));
  }
  function nowyPin(tyt) {
    const b = win(tyt), a = pole('Nowy PIN, cztery cyfry', { haslo: 1 }), c = pole('Powtórz PIN', { haslo: 1 }), z = el('p', 'zle'), para = el('div', 'pin2'); para.append(a, c); b.append(el('p', '', 'PIN jest potrzebny przy każdym wejściu do trybu 18+. Nie podawaj go dzieciom. Gra nie zna go w całości, więc go zapamiętaj.'), para, z, btn('Zapisz PIN', async () => { if (a.i.value.length < 4) return z.textContent = 'PIN ma cztery cyfry.'; if (a.i.value !== c.i.value) return z.textContent = 'Te dwa PIN-y się różnią.'; if (/^(\d)\1{3}$|^1234$|^4321$/.test(a.i.value)) return z.textContent = 'Ten PIN łatwo zgadnąć. Wybierz inny.'; const sol = nowaSol(); zapisz({ sol, pin: await skrot(a.i.value, sol), zle: 0 }); if (on) { const q = win('Tryb 18+'); q.append(el('p', '', 'PIN zmieniony.')); return; } wejdz(); }, 'go wide'));
  }
  function spytaj() {
    const d0 = dane(), b = win('Tryb 18+'), f = pole('PIN', { haslo: 1 }), z = el('p', 'zle'), ok = btn('Wejdź', async () => {
      const d = dane(), cz = (d.do || 0) - Date.now(); if (cz > 0) return z.textContent = `Za dużo prób. Poczekaj ${Math.ceil(cz / 1000)} s.`; if (f.i.value.length < 4) return z.textContent = 'PIN ma cztery cyfry.'; ok.disabled = true; const h = await skrot(f.i.value, d.sol); ok.disabled = false; f.i.value = '';
      if (h === d.pin) { zapisz({ ...d, zle: 0, do: 0, reset: 0 }); return wejdz(); } const n = (d.zle || 0) + 1; zapisz({ ...d, zle: n, do: n >= 4 ? Date.now() + 30000 * 2 ** Math.min(6, n - 4) : 0 }); z.textContent = n >= 4 ? 'Zły PIN. Następna próba za chwilę.' : 'Zły PIN.';
    }, 'go wide'); f.i.onkeydown = e => { if (e.key === 'Enter') ok.click(); }; b.append(f, z, ok, ...(d0.reset ? [el('p', 'nick', `Poproszono o nowy PIN. Będzie można go ustawić za ${Math.max(1, Math.ceil((d0.reset - Date.now()) / 3600000))} godz. Wpisanie dobrego PIN-u anuluje tę prośbę.`)] : [btn('Nie pamiętam PIN-u', () => { const q = win('Nowy PIN'); q.append(el('p', '', 'Żeby nikt nie obszedł blokady od razu, nowy PIN można ustawić dopiero po 24 godzinach. Do tego czasu działa stary PIN, a zapis gry zostaje.'), btn('Poproś o nowy PIN', () => { zapisz({ ...dane(), reset: Date.now() + 864e5 }); spytaj(); }, 'wide'), btn('Wróć', spytaj, 'go wide')); }, 'wide')])); f.i.focus && f.i.focus();
  }

  // ---------- wspólny wygląd obu trybów ----------
  // obraz, dźwięk, sterowanie i wygląd bohatera są wspólne; osobne jest tylko to, co dotyczy samej rozgrywki
  const SWOJE = /^(przepisy|needs|crime|zd|help|day)$/, js = k => { try { return JSON.parse(czyt(k)) || {}; } catch { return {}; } };
  function ustaw() { let z = js('pm-set'); if (!on) return z; const o = js('pm18-set'); if (!Object.keys(z).length) return o; if (!z.v62) z = { ...z, v30: 1, v60: 1, v61: 1, v62: 1, styl: z.styl === 'plusz' ? 'plusz' : 'sa', post: 'bajka' }; for (const k in z) if (!SWOJE.test(k)) o[k] = z[k]; return o; }
  function zapiszUstaw(s) { pisz(on ? 'pm18-set' : 'pm-set', JSON.stringify(s)); if (!on) return; const z = js('pm-set'); for (const k in s) if (!SWOJE.test(k)) z[k] = s[k]; pisz('pm-set', JSON.stringify(z)); }
  // bohater z trybu zwykłego przechodzi do 18+ w tym samym wyglądzie; zmieniony tylko tutaj zostaje, dopóki tamten się nie zmieni
  const dorosly = L => L && L.style === 'kitki' ? { ...L, style: 'kucyk' } : L;
  function wyglad() { if (!on) return null; const id = js('pm-players').cur || 'a', q = id === 'a' ? '' : '-' + id, L = js('pm-life' + q).look || null, h = czyt('pm-hero' + q) ?? (L ? 'me' : null); if (h === null || h !== 'me' && !/^\d+$/.test(h)) return null; const znak = h + '|' + JSON.stringify(L); if (czyt('pm18-wyglad') === znak) return null; pisz('pm18-wyglad', znak); return { hero: h, look: dorosly(L) }; }

  // ---------- w trybie 18+ są sami dorośli ----------
  // ci sami mieszkańcy co w zwykłej grze: te same twarze, włosy i ubrania, tylko dorosłe imiona i nikogo z dziecięcą fryzurą
  const NOWE = { 0: 'Nina', 1: 'Kamil', 2: 'Daria', 3: 'Oskar', 8: 'Monika' };
  const IMIE = { Hania: 'Nina', Kuba: 'Kamil', Zosia: 'Daria', Olek: 'Oskar', Lena: 'Monika' };
  const MOWA = { Nina: ['Po zmroku trzymaj się oświetlonych ulic.', 'Wczoraj znowu strzelali przy rondzie.'], Kamil: ['Dobre auto trzymaj w garażu, bo zniknie.', 'Zbrojownia? Czerwony szyld, blisko komendy.'], Daria: ['Policja nie nadąża. Miej oczy dookoła głowy.', 'Słyszałam syreny całą noc.'], Oskar: ['Jak zaczną strzelać, chowaj się za autem.', 'Kamizelka to najlepszy zakup w tym mieście.'], Monika: ['Straż gasi dziś trzeci pożar.', 'Uważaj na ludzi w czerwonych bluzach.'] };
  const ludzie = L => { if (on) for (const i in NOWE) L[i] = { ...dorosly(L[i]), name: NOWE[i], size: Math.max(.95, L[i].size || 1) }; return L; };

  return { DZIECI, get on() { return on; }, PRE: on ? 'pm18-' : 'pm-', menu, wejdz, wyjdz, jest, wczytaj, ustaw, zapiszUstaw, wyglad, ludzie, imie: n => on && IMIE[n] || n, mowa: n => MOWA[n], gotowe: () => !!dane().pin, init(w) { okno = w; }, skrot };
})();
// Styl zapisany w ustawieniach: 'sa' realistyczny, 'plusz' pluszowy (dla dzieci), 'real' bajkowy (dotychczasowy), 'rys' rysunkowy.
const REAL = (() => { try { const q = Dorosli.ustaw(); return !q.v62 || (q.v30 ? q.styl === 'sa' || q.styl === 'plusz' : q.styl !== 'rys'); } catch { return true; } })();
// Styl pluszowy: ta sama budowa ciała co w realistycznym, ale grube, miękkie sylwetki, guziki zamiast oczu i filc na wszystkim.
const PLUSZ = REAL && Dorosli.ustaw().styl === 'plusz';
// Wygląd ludzi jest osobno od grafiki świata. Od wersji 6.2 w całej grze są małe, bajkowe postacie, a realistycznych można wybrać w ustawieniach grafiki.
// post: 'bajka' (małe postacie) albo 'sa' (realistyczni); v62: gracz grał już w 6.2, więc jego wybór się liczy; pierwsze uruchomienie 6.2 raz ustawia realistyczny świat i małe postacie (styl pluszowy zostaje). W stylu pluszowym ludzie są pluszowi.
const LU = PLUSZ || REAL && (q => !!q.v62 && q.post === 'sa')(Dorosli.ustaw());
// świat w naturalnych barwach: trawa i liście bez neonu, spokojniejszy piasek i asfalt, niezależnie od wyglądu ludzi
const NAT = REAL && !PLUSZ;
