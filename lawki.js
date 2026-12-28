// Ławki, przystanki i leżaki: gracz podchodzi, odwraca się, siada, a potem wstaje. Zawsze przed ławką, nigdy w jej środku.
const Lawki = (() => {
  const PI = Math.PI; let g = null, you = null, K = null, on = null, pam = { t: -1, L: [] };
  const gl = k => k * k * (3 - 2 * k), kat = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  // rodzaj ławki: miejsca (w bok od środka), siedzisko: [wysokość deski, głębokość w głąb], model do odczytania kształtu
  const RODZ = { lawka: { o: [-.62, 0, .62], k: () => prop('lawka'), at: [0, .2, 0] }, przystanek: { o: [-.72, 0, .72], k: () => prop('przystanek'), at: [0, .05, -.2] }, sv: { o: [-.42, .42] } };
  function lista() { // ławki w pobliżu gracza, odświeżane dwa razy na sekundę
    if (g.T - pam.t < .5 && pam.t <= g.T) return pam.L; pam.t = g.T; const L = [], X = you.x, Z = you.z, dod = (r, x, z, h) => { if (Math.hypot(x - X, z - Z) < 3.4) L.push({ r, x, z, h }); };
    if (Ventura.tu(X, Z)) { for (const [x, , z, h] of VENTURA.lawki) dod('sv', x + Ventura.OX, z + Ventura.OZ, h); for (const [, x, z, h] of Miasto.PRZYSTANKI) dod('przystanek', x, z, h); }
    const w = new Set(); for (const [a, b] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) { const t = World.tile(X + a, Z + b); if (!t || w.has(t)) continue; w.add(t); for (const o of t.kr || []) if ((o.n === 'lawka' || o.n === 'przystanek') && !o.off) dod(o.n, o.x, o.z, o.ry); }
    return pam.L = L;
  }
  const wolne = (x, z) => ![...g.npcs, ...Street.state.peds, ...g.walkers].some(n => n !== g.hero && n.g && n.g.visible && Math.hypot(n.x - x, n.z - z) < .5);
  function siedzisko(m, s) { const R = RODZ[m.r], sn = Math.sin(m.h), cs = Math.cos(m.h); let q = null, y = -.12, f = 0; if (R.k && g.hero.u.kind === 'human') { q = Siad.na('gr' + m.r, R.k(), R.at, {}, 'rest', g.hero.g.scale.y); y = q.y; f = q.z; } return { q, y, x: m.x + cs * s + sn * f, z: m.z - sn * s + cs * f, px: m.x + cs * s + sn * (f + .72), pz: m.z - sn * s + cs * (f + .72), h: m.h }; }
  function najblizsze() { let b = null, bd = 2.6; for (const m of lista()) for (const s of RODZ[m.r].o) { const w = siedzisko(m, s), q = Math.hypot(w.px - you.x, w.pz - you.z); if (q < bd && wolne(w.x, w.z)) { bd = q; b = { m, w }; } } return b && { ...b, d: bd }; }
  function siadaj() { const b = najblizsze(); if (!b || on) return; g.keys.clear(); on = { ...b.w, f: 'do', t: 0, r: b.m.r }; Nies.N && Nies.odloz && Nies.odloz(); }
  const wstan = () => { if (on && on.f === 'siedzi') { on.f = 'wstaje'; on.t = 0; } };
  function koniec() { const h = g.hero; if (h.u.kind === 'human') { h.u.sat = 0; h.u.siad = null; } on = null; you.by = you.sy = undefined; you.y = you.vy = 0; [you.x, you.z] = g.push(you.x, you.z, .4); }
  // zamiast zwykłego chodzenia; prawda, gdy ławka zajmuje się postacią
  function trzyma(dt, mag) {
    if (!on) return false; const s = on, h = g.hero, hum = h.u.kind === 'human'; s.t += dt; if (you.car || you.down || you.tum || Life.inside || !hum && s.t > 12) { koniec(); return false; }
    const Y = World.y(s.px, s.pz); let v = 0, how = null, y = Y;
    if (s.f === 'do') { const dx = s.px - you.x, dz = s.pz - you.z, q = Math.hypot(dx, dz); if (mag > .5 && s.t > .3) { koniec(); return false; } if (q > .1 && s.t < 2.6) { v = Math.min(3, .8 + q * 2.2); const k = Math.min(q, v * dt); [you.x, you.z] = g.push(you.x + dx / q * k, you.z + dz / q * k, .22); you.h += kat(Math.atan2(dx, dz), you.h) * Math.min(1, dt * 9); } else { const d = kat(s.h, you.h); you.h += d * Math.min(1, dt * 8); s.x0 = you.x; s.z0 = you.z; if (Math.abs(d) < .12 || s.t > 4) { s.f = 'siada'; s.t = 0; } else v = .6; } }
    else {
      const T1 = .72, T2 = .58, e = s.f === 'siada' ? gl(Math.min(1, s.t / T1)) : s.f === 'wstaje' ? 1 - gl(Math.min(1, s.t / T2)) : 1; you.x = s.x0 + (s.x - s.x0) * e; you.z = s.z0 + (s.z - s.z0) * e; you.h += kat(s.h, you.h) * Math.min(1, dt * 9); y = Y + s.y * e; if (hum) { h.u.siad = s.q; h.u.sat = e > .42 ? 1 : 0; } how = e >= 1 ? h.u.talk > 0 && Ruchy.jest ? 'rest' : 'rest' : null;
      if (s.f === 'siada' && s.t >= T1) { s.f = 'siedzi'; s.t = 0; Snd.put && Snd.put(); if (!s.info) { s.info = 1; g.say(s.r === 'przystanek' ? 'Czekasz na autobus. Rusz gałką, żeby wstać.' : 'Odpoczywasz. Rusz gałką, żeby wstać.', 2600); } } if (s.f === 'siedzi') { K && K.gain({ e: dt * 1.4, z: dt * .6 }); if (mag > .3 && s.t > .4) { s.f = 'wstaje'; s.t = 0; } } if (s.f === 'wstaje' && s.t >= T2) { koniec(); g.pose(h, 0, Y, dt); return true; }
    }
    you.y = you.vy = 0; you.by = you.sy = Y; h.x = you.x; h.z = you.z; h.h = h.rh = you.h; if (you.howT > g.T && how) how = you.how; g.pose(h, v, y, dt, how); return true;
  }
  function nearby() { if (on) return on.f === 'siedzi' ? [[-2, 'Wstań', wstan]] : []; if (you.car || you.down || you.tum || you.y > .3 || !g.hero || g.hero.u.kind !== 'human') return []; const b = najblizsze(); return b ? [[1.2 + b.d * .4, 'Usiądź', siadaj, 2]] : []; }
  return { init(G) { g = G; you = G.you; K = Life.kit; }, trzyma, nearby, siadaj, wstan, lista, siedzisko, get on() { return on; } };
})();
