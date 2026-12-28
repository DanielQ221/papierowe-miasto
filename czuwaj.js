// Czuwaj: pilnuje obrazu. Gdy telefon odbierze grze kartę graficzną (zwykle po powrocie z innej aplikacji), ekran robił się biały.
// Teraz gra zapisuje postęp, wczytuje obraz od nowa i wraca w to samo miejsce. Pilnuje też, żeby kamera nigdy nie trafiła w nicość.
const Czuwaj = (() => {
  let g = null, plansza = null, padl = 0; const KL = 'pm-wroc', ok = { p: null, q: null };
  function pokaz(t) { if (!plansza) { plansza = document.createElement('div'); plansza.id = 'czuwaj'; plansza.setAttribute('role', 'status'); document.body.append(plansza); } plansza.textContent = t; plansza.hidden = false; }
  // dwa razy w ciągu trzech minut to znak, że grafika jest za ciężka: następnym razem gra rusza poziom niżej
  function wroc() {
    let ile = 0; try { const o = JSON.parse(sessionStorage[KL] || '{}'); ile = Date.now() - (o.t || 0) < 180000 ? (o.n || 0) + 1 : 1; sessionStorage[KL] = JSON.stringify({ t: Date.now(), n: ile, graj: 1 }); } catch {}
    if (ile > 1) try { const k = typeof TRYB18 !== 'undefined' && TRYB18 ? 'pm18-set' : 'pm-set', s = JSON.parse(localStorage[k] || '{}'), L = ['minimalny', 'slaby', 'telefon', 'mocny', 'pc', 'mocnypc'], i = L.indexOf(Jakosc.tryb || s.gfx); if (i > 0) { s.gfx = L[i - 1]; localStorage[k] = JSON.stringify(s); } } catch {}
    location.reload();
  }
  function init(G, canvas) {
    g = G; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (padl) return; padl = 1; pokaz('Chwileczkę, obraz zaraz wróci…'); try { if (Life.d && G.started) Life.save(true); } catch {} const T = setTimeout(wroc, 3500); canvas.addEventListener('webglcontextrestored', () => { clearTimeout(T); setTimeout(wroc, 150); }, { once: true }); });
  }
  // po ponownym wczytaniu gra sama wraca do miejsca zapisu
  function start(graj) { try { const o = JSON.parse(sessionStorage[KL] || '{}'); if (o.graj && Date.now() - o.t < 60000) { o.graj = 0; sessionStorage[KL] = JSON.stringify(o); setTimeout(graj, 60); return true; } } catch {} return false; }
  // kamera z błędną liczbą pokazałaby pusty ekran; bierzemy wtedy ostatnie dobre ustawienie
  function kamera(cam) { const p = cam.position, q = cam.quaternion; if (isFinite(p.x + p.y + p.z + q.x + q.y + q.z + q.w)) { (ok.p ||= p.clone()).copy(p); (ok.q ||= q.clone()).copy(q); } else if (ok.p) { p.copy(ok.p); q.copy(ok.q); cam.updateMatrixWorld(); } }
  const bylo = () => { try { return JSON.parse(sessionStorage[KL] || '{}').n > 0; } catch { return false; } };
  return { init, start, kamera, bylo, get padl() { return padl; } };
})();
