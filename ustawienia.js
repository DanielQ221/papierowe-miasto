// Ekran ustawień: tryb gry, trudność, poziomy wszystkich systemów, wyszukiwarka, profile i kopie.
// Opisy i wartości trzyma poziomy.js. Tu jest tylko okno: szkic zmian, „Zastosuj” i „Anuluj”.
const Ust = (() => {
  const $ = id => document.getElementById(id), P = Poz.P, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, btn = (x, f, c) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; };
  const MOC = ['', 'Lekko wpływa na płynność.', 'Mocno wpływa na płynność.'], PO = ['Niskie', 'Średnie', 'Wysokie'], bez = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
  let g = null, szkic = Poz.kopia(), kat = 'gra', dokl = false, zakres = '', ostrz = false, dod = {}, wpis = '';
  const ZAKL = [['gra', 'Rozgrywka', 'Tryb gry, trudność i wszystkie poziomy naraz.'], ...Poz.KAT];

  const zmiany = () => { const L = []; if (szkic.baza !== Poz.stan.baza) L.push(['Tryb gry', Poz.BAZY[Poz.stan.baza].n, Poz.BAZY[szkic.baza].n]); if (szkic.trud !== Poz.stan.trud) L.push(['Trudność', Poz.TRUD[Poz.stan.trud].n, Poz.TRUD[szkic.trud].n]); for (const id of Poz.KOL) { const a = Poz.wart(id), b = Poz.wart(id, szkic); if (!Poz.rowne(a, b)) L.push([P[id].n, Poz.opis(id, a), Poz.opis(id, b)]); } return L; };
  function ust(id, v) { const d = Poz.dom(id, { ...szkic, p: {} }); if (Poz.rowne(v, d)) delete szkic.p[id]; else szkic.p[id] = v; ostrz = false; rys(); }

  // ---------- jeden parametr ----------
  function wiersz(id, zKat) {
    const o = P[id], v = Poz.wart(id, szkic), d = Poz.dom(id, { ...szkic, p: {} }), w = el('div', 'uP'), h = el('div', 'uN'), wl = !Poz.rowne(v, d); h.append(el('b', '', o.n)); if (zKat) h.append(el('i', '', (ZAKL.find(q => q[0] === o.kat) || [])[1]));
    const b = el('div', 'opt'), P1 = (t, on, f) => { const x = btn(t, f); x.setAttribute('aria-pressed', !!on); b.append(x); return x; };
    if (o.rodz === 'tak') { P1('Tak', v === true, () => ust(id, true)); P1('Nie', v === false, () => ust(id, false)); }
    else if (o.rodz === 'wybor') for (const [k, t] of o.opcje) P1(t, v === k, () => ust(id, k));
    else {
      const off = Poz.wylaczone(v), l = Poz.poziom(v); if (o.wyl) P1('Wyłącz', off, () => ust(id, off ? (v.x !== undefined ? { x: v.x } : l < 0 ? 1 : l) : v && v.x !== undefined ? { wyl: 1, x: v.x } : { wyl: 1, l: l < 0 ? 1 : l })).classList.add('wyl');
      o.e.forEach((t, i) => P1(t, !off && l === i, () => ust(id, i))); const x = Poz.liczba(id, v); h.append(el('span', '', off ? 'wyłączone' : l < 0 ? 'własne: ' + Poz.liczb(o, x) : dokl ? Poz.liczb(o, x) : ''));
      if (dokl && !off) { const s = el('label', 'uS'), i = el('input'), n = el('em', '', Poz.liczb(o, x)); i.type = 'range'; [i.min, i.max, i.step] = o.zak; i.value = x; i.setAttribute('aria-label', o.n); i.oninput = () => { n.textContent = Poz.liczb(o, +i.value); }; i.onchange = () => { const y = Math.round(+i.value * 100) / 100, k = o.w.indexOf(y); ust(id, k >= 0 ? k : { x: y }); }; s.append(el('small', '', Poz.liczb(o, o.zak[0])), i, el('small', '', Poz.liczb(o, o.zak[1])), n); w.dod = s; }
    }
    if (wl) h.append(btn('Przywróć', () => ust(id, d), 'uR')); w.append(h, b); if (w.dod) w.append(w.dod); const op = [o.op, MOC[o.moc || 0]].filter(Boolean).join(' '); if (op) w.append(el('p', '', op)); return w;
  }

  // ---------- zakładki ----------
  function gra(B) {
    const wl = Object.keys(szkic.p).length, K = el('div', 'uK'); B.append(el('h3', '', 'Tryb gry'));
    for (const k in Poz.BAZY) { const q = Poz.BAZY[k], x = btn('', () => { szkic.baza = k; if (k === 'piask' || k === 'wlasny') {} for (const id in szkic.p) if (Poz.rowne(szkic.p[id], Poz.dom(id, { ...szkic, p: {} }))) delete szkic.p[id]; ostrz = false; rys(); }); x.append(el('b', '', q.n + (k === 'zbal' ? ' (domyślny)' : '')), el('span', '', q.op)); x.setAttribute('aria-pressed', szkic.baza === k); K.append(x); } B.append(K);
    if (wl) { const r = el('div', 'uI'); r.append(el('span', '', `Masz ${wl} ${wl === 1 ? 'własną zmianę' : wl < 5 ? 'własne zmiany' : 'własnych zmian'}. Tryb bazowy: ${Poz.BAZY[szkic.baza].n}. Zmiana trybu ich nie kasuje.`), btn('Usuń własne zmiany', () => { szkic.p = {}; rys(); })); B.append(r); }
    B.append(el('h3', '', 'Trudność')); const T = el('div', 'opt'); Poz.TRUD.forEach((t, i) => { const x = btn(t.n, () => { szkic.trud = i; ostrz = false; rys(); }); x.setAttribute('aria-pressed', szkic.trud === i); T.append(x); }); B.append(T, el('p', '', Poz.TRUD[szkic.trud].op + ' Trudność nie zmienia ustawień, które wybierzesz osobno.'));
    B.append(el('h3', '', 'Ustaw wszystkie poziomy symulacji')); const W = el('div', 'opt'), Z = Poz.zbiorcze(), ile = l => Z.every(id => { const v = Poz.wart(id, szkic); return Poz.wylaczone(v) || Poz.poziom(v) === l; }); PO.forEach((t, l) => { const x = btn(t, () => { Poz.wszystkie(szkic, l); ostrz = false; zakres = 'Zmieni się ' + zmiany().length + ' ustawień. Napisy, dźwięk, sterowanie, grafika i wsiadanie zostają bez zmian. Naciśnij „Zastosuj”, żeby to potwierdzić.'; rys(); }); x.setAttribute('aria-pressed', ile(l)); W.append(x); }); B.append(W, el('p', '', zakres || 'Jednym ruchem ustawia ruch, ludzi, policję, usterki, ogród, pogodę i ceny.'));
  }
  function grupa(B, k) {
    const L = Poz.KOL.filter(id => P[id].kat === k), N = L.filter(id => P[id].rodz === 'poz'), I = ZAKL.find(q => q[0] === k); B.append(el('p', 'uO', I[2])); if (!L.length) return;
    if (N.length > 1 && !/^(ster|ekran|napisy|dzwiek)$/.test(k)) { const r = el('div', 'uP uG'), o = el('div', 'opt'), h = el('div', 'uN'); h.append(el('b', '', 'Cała grupa')); const w = L.some(id => szkic.p[id] !== undefined); if (w) h.append(el('span', '', 'własne'), btn('Przywróć grupę', () => { for (const id of L) delete szkic.p[id]; rys(); }, 'uR')); PO.forEach((t, l) => { const x = btn(t, () => { for (const id of N) { const v = Poz.wart(id, szkic), n = Poz.wylaczone(v) ? { wyl: 1, l } : l; if (Poz.rowne(n, Poz.dom(id, { ...szkic, p: {} }))) delete szkic.p[id]; else szkic.p[id] = n; } ostrz = false; rys(); }); x.setAttribute('aria-pressed', N.every(id => { const v = Poz.wart(id, szkic); return Poz.wylaczone(v) || Poz.poziom(v) === l; })); o.append(x); }); r.append(h, o); B.append(r); }
    for (const id of L) B.append(wiersz(id)); if (N.length) { const x = btn(dokl ? 'Ukryj dokładne wartości' : 'Zaawansowane: dokładne wartości', () => { dokl = !dokl; rys(); }, 'wide'); x.setAttribute('aria-pressed', dokl); B.append(x); }
  }
  let kod = '', kom = '';
  function profile(B) {
    B.append(el('h3', '', 'Moje profile')); const r = el('div', 'row uF'), i = el('input'); i.type = 'text'; i.maxLength = 32; i.placeholder = 'Nazwa profilu'; i.setAttribute('aria-label', 'Nazwa profilu'); r.append(i, btn('Zapisz obecne ustawienia', () => { kom = Poz.zapiszProfil(i.value, szkic) ? 'Profil zapisany.' : 'Wpisz nazwę profilu.'; rys(); }, 'go')); B.append(r); if (kom) B.append(el('p', 'uO', kom));
    const L = Poz.profile(), G = el('div', 'list'); for (const q of L) { const w = el('div'), t = el('div'); t.append(el('b', '', q.n), el('span', '', `${Poz.BAZY[q.s.baza].n} · ${Poz.TRUD[q.s.trud].n} · zmian: ${Object.keys(q.s.p).length}`)); w.append(t, btn('Wczytaj', () => { szkic = Poz.sprawdz(q.s); kom = `Wczytano „${q.n}”. Naciśnij „Zastosuj”.`; rys(); }, 'go'), btn('Kod', () => { kod = Poz.eksport(q.s); kom = 'Kod profilu jest w polu niżej. Skopiuj go i wyślij.'; rys(); }), btn('Usuń', () => { Poz.usunProfil(q.n); kom = 'Profil usunięty.'; rys(); })); G.append(w); } if (!L.length) G.append(el('p', '', 'Nie masz jeszcze własnych profili.')); B.append(G);
    B.append(el('h3', '', 'Przeniesienie na inne urządzenie'), el('p', '', 'Kod zawiera same ustawienia. Nie ma w nim postępu gry ani żadnych danych o tobie.')); const a = el('textarea'); a.rows = 3; a.value = kod; a.spellcheck = false; a.placeholder = 'Tu pojawi się kod albo wklej kod od kogoś'; a.setAttribute('aria-label', 'Kod ustawień'); a.oninput = () => { kod = a.value; }; const q = el('div', 'opt'); q.append(btn('Zrób kod z obecnych', () => { kod = Poz.eksport(szkic); kom = 'Kod gotowy.'; rys(); }), btn('Kopiuj', async () => { a.select(); let ok = false; try { await navigator.clipboard.writeText(a.value); ok = true; } catch { try { ok = document.execCommand('copy'); } catch {} } kom = ok ? 'Skopiowano.' : 'Zaznaczyłem kod. Przytrzymaj go palcem i wybierz „Kopiuj”.'; if (ok) rys(); }), btn('Wczytaj kod', () => { const s = Poz.import(a.value); if (!s) kom = 'Ten kod jest niepełny albo zmieniony. Nic się nie zmieniło.'; else { szkic = s; kom = 'Kod wczytany. Naciśnij „Zastosuj”.'; } rys(); })); B.append(a, q);
  }
  function szukaj(B, t) { const q = bez(t).split(/\s+/).filter(Boolean), pas = s => { const b = bez(s); return q.every(x => b.includes(x)); }; let n = 0; for (const id of Poz.KOL) { const o = P[id], K = ZAKL.find(z => z[0] === o.kat); if (pas(o.n + ' ' + (o.op || '') + ' ' + K[1])) { B.append(wiersz(id, 1)); n++; } } for (const s of document.querySelectorAll('#uStare>[data-k]')) { const ok = !s.dataset.zawsze && pas(s.textContent + ' ' + (ZAKL.find(z => z[0] === s.dataset.k) || ['', ''])[1]); s.hidden = !ok; if (ok) n++; } if (!n) B.append(el('p', 'uO', 'Nic nie pasuje. Spróbuj innego słowa, na przykład „policja” albo „napisy”.')); }

  function rys() {
    const N = $('uNav'), B = $('uPoz'), sz = wpis.trim(), top = $('uTr').scrollTop; N.textContent = ''; for (const [k, n] of ZAKL) { const x = btn(n + (k !== 'gra' && Poz.wlasna(k, szkic) ? ' •' : ''), () => { kat = k; wpis = $('uSz').value = ''; kom = ''; rys(); $('uTr').scrollTop = 0; }); x.setAttribute('aria-pressed', !sz && k === kat); N.append(x); }
    B.textContent = ''; $('uTr').classList.toggle('szuka', !!sz); if (sz) szukaj(B, sz); else { B.append(el('h2', 'uH', ZAKL.find(q => q[0] === kat)[1])); if (kat === 'gra') gra(B); else { grupa(B, kat); if (kat === 'inne') { profile(B); if (dod.zapisy) dod.zapisy(B); } } for (const s of document.querySelectorAll('#uStare>[data-k]')) s.hidden = s.dataset.k !== kat || !!s.dataset.brak; }
    if (dod.po) dod.po(kat, sz); const Z = zmiany(), F = $('uSt'); F.hidden = !Z.length; if (Z.length) { $('uIle').textContent = ostrz ? 'Masz niezapisane zmiany. Zastosować je?' : Z.length === 1 ? `${Z[0][0]}: ${Z[0][1]} → ${Z[0][2]}` : `Zmiany: ${Z.length}. ${Z.slice(0, 2).map(z => z[0] + ': ' + z[2]).join(', ')}${Z.length > 2 ? '…' : ''}`; F.classList.toggle('uwaga', ostrz); } $('uTr').scrollTop = top;
  }
  function zastosuj() { const n = zmiany().length; Poz.przyjmij(szkic); szkic = Poz.kopia(); ostrz = false; zakres = ''; g.sfx(); rys(); return n; }
  function anuluj() { szkic = Poz.kopia(); ostrz = false; zakres = ''; kom = ''; rys(); }

  // ---------- ekran: rzeczy, które zmieniają sam wygląd ----------
  function stosuj() { const w = Poz.w, a = View.app; View.powieksz(w.hud); a.style.setProperty('--nap', w.napr); a.style.setProperty('--gal', w.gal); a.style.setProperty('--prz', Math.min(1, w.przezr)); for (const [k, v] of [['mocneP', w.przezr > 1.05], ['czysty', w.hudoff], ['bezmapy', !w.minimap], ['beztla', !w.naptlo], ['bezimion', !w.napimie], ['napzol', w.napkol === 'zolty'], ['napnieb', w.napkol === 'nieb'], ['napkon', w.napkon], ['napdol', w.napgdz === 'dol'], ['napprawo', w.napgdz === 'prawo'], ['bezwsk', !w.wskaz], ['bezpodl', !w.podloze], ['bezzdr', !w.zdrw]]) a.classList.toggle(k, !!v); }

  function init(G) {
    g = G; $('uTak').onclick = zastosuj; $('uNie').onclick = anuluj; $('uSz').oninput = () => { wpis = $('uSz').value; rys(); $('uTr').scrollTop = 0; }; $('uSz').onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { wpis = $('uSz').value = ''; rys(); } };
    // zamknięcie z niezapisanymi zmianami najpierw pyta na dolnym pasku, a za drugim razem odrzuca je
    $('sets').addEventListener('click', e => { if (!e.target.closest('[data-x]') || ostrz || !zmiany().length) return; e.stopPropagation(); e.preventDefault(); ostrz = true; rys(); }, true); Poz.na('*', stosuj); stosuj();
  }
  function otworz(k) { szkic = Poz.kopia(); ostrz = false; zakres = kom = wpis = ''; $('uSz').value = ''; if (k) kat = k; rys(); $('uTr').scrollTop = 0; }
  return { init, otworz, rys, dod, zastosuj, anuluj, zmiany, get szkic() { return szkic; }, set szkic(s) { szkic = s; rys(); }, get kat() { return kat; }, ZAKL, wiersz };
})();
