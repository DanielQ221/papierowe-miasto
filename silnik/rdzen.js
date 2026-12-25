// Silnik gry, część 1: rdzeń. Stały krok fizyki, lista systemów i zdarzenia.
// Nowy moduł dodaje się jednym wywołaniem: Silnik.system('nazwa', { krok(h) {}, klatka(dt) {} }).
const Silnik = (() => {
  const H = 1 / 120, MAX = 7, systems = [], ears = {}, stat = { kroki: 0, ms: 0, ciala: 0 }; let acc = 0, on = true;
  const S = {
    H, G: 13, stat, env: null, wersja: 1,
    // env podaje gra: { teren(x, z), przeszkody(x, z), push(x, z, r, pomin, y), scena, ty, dzwiek }
    start(env) { S.env = env; for (const s of systems) if (s.start) s.start(env); },
    system(name, s) { s.name = name; s.order ??= 10; const i = systems.findIndex(q => q.name === name); if (i >= 0) systems.splice(i, 1); systems.push(s); systems.sort((a, b) => a.order - b.order); if (S.env && s.start) s.start(S.env); return s; },
    daj: name => systems.find(s => s.name === name), get systemy() { return systems.map(s => s.name); },
    on(ev, f) { (ears[ev] ||= []).push(f); return () => { ears[ev] = ears[ev].filter(q => q !== f); }; }, emit(ev, a) { for (const f of ears[ev] || []) f(a); },
    // jedna klatka: fizyka idzie równymi krokami bez względu na szybkość telefonu
    tick(dt) { if (!on || !S.env) return; const t0 = performance.now(); acc = Math.min(acc + dt, H * MAX); let n = 0; while (acc >= H) { acc -= H; n++; for (const s of systems) if (s.krok) s.krok(H); } for (const s of systems) if (s.klatka) s.klatka(dt); stat.kroki = n; stat.ms += (performance.now() - t0 - stat.ms) * .05; },
    // liczba równych kroków na podaną chwilę, dla ciał prowadzonych osobno
    kroki(dt, f) { const n = Math.max(1, Math.min(MAX, Math.round(dt / H))), h = dt / n; for (let i = 0; i < n; i++) f(h); }, set wlaczony(v) { on = v; }, get wlaczony() { return on; },
  };
  return S;
})();
