// Wspólna baza modułów z wersji 5.0. Moduł to obiekt z dowolnymi z tych funkcji:
// init(api), tick(dt), nearby() → [[odległość, napis, funkcja, dodatkowy], …], pins() → [[x, z, kolor, litera], …],
// wAucie() → dodatkowe przyciski w pojeździe: [[kolejność, napis, funkcja], …],
// buduj(B) dokłada rzeczy do kwadratu świata, naMapie(c, X, Z) rysuje na mapie, npc(n, dt) przejmuje postać, licz() → [zrobione, wszystkie].
// Błąd w jednym module nie zatrzymuje gry: moduł zgłasza go raz w konsoli i gra działa dalej.
const Nowe = (() => {
  const M = [], zle = new Set(); let g = null;
  const blad = (m, f, e) => { const k = m.id + f; if (!zle.has(k)) { zle.add(k); console.error('Moduł ' + m.id + '.' + f, e); } };
  const wsz = (f, ...a) => { for (const m of M) if (m[f]) try { m[f](...a); } catch (e) { blad(m, f, e); } };
  const zbierz = f => { const L = []; for (const m of M) if (m[f]) try { const q = m[f](); if (q) L.push(...q); } catch (e) { blad(m, f, e); } return L; };
  // zapis: osobna szuflada dla każdego modułu, z wartościami początkowymi; stare zapisy dostają brakujące pola
  const d = (k, start) => { const D = Life.d.n5 ||= {}, q = D[k] ||= {}; if (start) for (const n in start) if (q[n] === undefined) q[n] = typeof start[n] === 'object' && start[n] ? JSON.parse(JSON.stringify(start[n])) : start[n]; return q; };
  const save = () => Life.kit && Life.kit.save();
  // osoba stoi na swoim miejscu, patrzy na gracza, gdy jest blisko, i rozmawia
  function stoj(n, dt, klip, hh = n.hh || 0) { const y = g.you, d = Math.hypot(n.x - y.x, n.z - y.z); n.g.visible = d < 115; if (d > 85) { n.g.position.set(n.x, g.floor(n.x, n.z), n.z); return d; } const c = d < 6 ? Math.atan2(y.x - n.x, y.z - n.z) : hh + Math.sin(g.T * .3 + n.x) * .25; n.h += Math.atan2(Math.sin(c - n.h), Math.cos(c - n.h)) * Math.min(1, dt * 4); if (n.howT > 0) n.howT -= dt; g.pose(n, 0, n.yy ?? g.floor(n.x, n.z), dt, n.howT > 0 ? n.how : n.talk > g.T ? 'talk' : klip || (d < 14 && d > 5 && g.T % 9 < 1.6 ? 'wave' : null)); return d; }
  return {
    stoj, podWoda: 0, /* kam: chwilowa kamera modułu (luneta) */ kam: null, M, d, save, wsz,
    dodaj(id, m) { m.id = id; M.push(m); return m; },
    init(api) { g = api; wsz('init', api); },
    tick(dt) { wsz('tick', dt); },
    buduj(B) { wsz('buduj', B); }, naMapie(c, X, Z) { wsz('naMapie', c, X, Z); },
    nearby: () => g ? zbierz('nearby') : [], wAucie: () => g ? zbierz('wAucie') : [], pins: () => g ? zbierz('pins') : [], cel() { for (const m of M) if (m.cel) try { const q = m.cel(); if (q) return q; } catch (e) { blad(m, 'cel', e); } return null; },
    tekst() { for (const m of M) if (m.tekst) try { const q = m.tekst(); if (q) return q; } catch (e) { blad(m, 'tekst', e); } return ''; },
    npc(n, dt) { for (const m of M) if (m.npc) try { if (m.npc(n, dt)) return true; } catch (e) { blad(m, 'npc', e); } return false; },
    zajety: () => M.some(m => m.zajety && m.zajety()),
  };
})();
