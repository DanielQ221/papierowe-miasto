// Dojazd: auta służb i lawety jadą po prawdziwej drodze, także krętej i górskiej, swoim pasem i z normalną prędkością.
// Droga powstaje z osi jezdni (Road.at), więc działa tak samo w Starym Mieście, w krainach i w San Venturze.
const Dojazd = (() => {
  const PI = Math.PI, cl = (v, a, b) => v < a ? a : v > b ? b : v, katD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), KR = 5;
  let g, you;
  // najbliższy punkt na osi drogi i jej kierunek
  function os(x, z) { const a = Road.at(x, z); if (a.o) return { x: x - a.off * Math.cos(a.h), z: z + a.off * Math.sin(a.h), h: a.h, d: a.d, hw: a.hw }; return a.v ? { x: x - a.off, z, h: 0, d: a.d, hw: a.hw || 5 } : { x, z: z - a.off, h: PI / 2, d: a.d, hw: a.hw || 5 }; }
  // idzie osią drogi od punktu w stronę h; na skrzyżowaniu prosto, a gdy się nie da, skręca
  function idz(x, z, h, dl) {
    const P = []; let luz = 0; for (let s = 0; s < dl; s += KR) {
      let nx = x + Math.sin(h) * KR, nz = z + Math.cos(h) * KR, a = os(nx, nz), w = Math.abs(katD(a.h, h)) > PI / 2 ? a.h + PI : a.h; const zle = a.d > 7 || Math.abs(katD(w, h)) > .9;
      if (zle) { if (++luz > 3 || a.d > 9) { let ok = 0; for (const k of [PI / 2, -PI / 2]) { const X = x + Math.sin(h + k) * 13, Z = z + Math.cos(h + k) * 13, b = os(X, Z); if (b.d < 4 && Math.abs(Math.cos(b.h - h - k)) > .8) { h += k; ok = 1; break; } } if (!ok) break; luz = 0; continue; } } else { luz = 0; nx = a.x; nz = a.z; h = katD(w, 0); }
      if (World.wet(nx, nz) && a.d > 5) break; x = nx; z = nz; P.push([x, z]);
    } return P;
  }
  const gladko = P => { for (let n = 0; n < 2; n++) P = P.map((p, i) => i && i < P.length - 1 ? [(P[i - 1][0] + p[0] * 2 + P[i + 1][0]) / 4, (P[i - 1][1] + p[1] * 2 + P[i + 1][1]) / 4] : p); return P; };
  // cała droga przejazdu: z daleka, obok miejsca zdarzenia i dalej; auto z miejsca zdarzenia ma być po prawej
  function trasa(X, Z, dal = 200) {
    const a = os(X, Z); if (a.d > 34) return null; let best = null; for (const h of [a.h, a.h + PI]) { const T = idz(a.x, a.z, h + PI, dal), bok = -(X - a.x) * Math.cos(h) + (Z - a.z) * Math.sin(h), w = Math.min(T.length * KR, 130) + (bok > .5 ? 60 : 0); if (!best || w > best.w) best = { w, h, T, bok }; }
    const D = idz(a.x, a.z, best.h, 170); if (best.T.length < 4) return null; const P = gladko([...best.T.reverse(), [a.x, a.z], ...D]), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, L, dl: L[L.length - 1], s0: L[best.T.length], bok: best.bok, hw: a.hw, h: best.h };
  }
  // miejsce na trasie: s metrów od początku, o metrów w prawo od osi
  function pkt(t, s, o = 0) { const L = t.L, P = t.P; s = cl(s, 0, t.dl - .01); let a = 0, b = L.length - 1; while (b - a > 1) { const m = a + b >> 1; if (L[m] <= s) a = m; else b = m; } const w = (s - L[a]) / Math.max(.01, L[b] - L[a]), k = (i, j) => { const A = P[Math.max(0, i)], B = P[Math.min(P.length - 1, j)]; return Math.atan2(B[0] - A[0], B[1] - A[1]); }, h0 = k(a - 1, b), h1 = k(a, b + 1), h = h0 + katD(h1, h0) * w; return [P[a][0] + (P[b][0] - P[a][0]) * w - Math.cos(h) * o, P[a][1] + (P[b][1] - P[a][1]) * w + Math.sin(h) * o, h]; }
  // gdzie auto ma się pojawić: najbliżej, ale tam, gdzie gracz go nie widzi
  function skad(t, cel, mn = 95) { for (let s = cel - mn; s > 6; s -= 8) { const p = pkt(t, s, 2.3); if (g.kryte(p[0], p[1], 170) && Math.hypot(p[0] - you.x, p[1] - you.z) > 45) return s; } return 3; }
  // czy pas o metrów od osi jest wolny od s1 do s2; zwraca odległość do przeszkody
  function wolne(e, t, o, dal) { let w = 99; const L = [you, ...g.traffic, ...g.rides, ...City.cops, ...Warsztat.ekipy, ...Miasto.piesi]; for (const q of L) { if (q === e || q === you && Life.inside || q === e.pomin && e.minal) continue; const x = q.x, z = q.z; if (x === undefined || Math.abs(x - e.x) > dal + 12 || Math.abs(z - e.z) > dal + 12) continue; for (let s = 3; s <= dal; s += 3) { const p = pkt(t, e.s + s, o), l = q.len || .4; if (Math.hypot(p[0] - x, p[1] - z) < 1.7 + Math.min(1.4, l * .6)) { w = Math.min(w, s - l); break; } } } return w; }
  // jeden krok jazdy: e ma t (trasę), s (postęp), o (odsunięcie od osi) i cel (metr trasy, na którym staje)
  function jedz(e, dt, cel, oC, vm = 14) {
    const t = e.tr, v0 = e.v, q = cel - e.s, a = pkt(t, e.s), b = pkt(t, e.s + 9), kr = Math.abs(katD(b[2], a[2])); let top = Math.min(vm, 3.4 / Math.sqrt(Math.max(.02, kr * .11)));
    if (q < 60) top = Math.min(top, Math.sqrt(Math.max(0, q - .15) * 5.2)); e.omT = Math.max(0, (e.omT || 0) - dt); let o = e.omT > 0 ? -2.1 : oC; const w = wolne(e, t, o, 8 + e.v * 1.5); if (w < 90) { top = Math.min(top, Math.max(0, w - 5) * 1.1); if (e.v < 1 && q > 14) { if ((e.stoi = (e.stoi || 0) + dt) > 1.4 && o > -1 && wolne(e, t, -2.1, 26) > 24) { e.omT = 6; e.stoi = 0; } } } else e.stoi = 0;
    e.v += cl(top - e.v, -9 * dt, 3.2 * dt); if (e.v < .02 && q < .3) e.v = 0; e.s += e.v * dt; e.o += cl(o - e.o, -1, 1) * Math.min(1, e.v / 5) * 1.9 * dt; const p = pkt(t, e.s, e.o), h = p[2] - Math.atan2(cl(o - e.o, -1, 1) * 1.9 * Math.min(1, e.v / 5), Math.max(4, e.v)) * .8, dh = katD(h, e.h); e.h += cl(dh, -1.6 * dt, 1.6 * dt); e.x = p[0]; e.z = p[1]; poloz(e); moveCar(e.g.userData, dt, e.v, cl(dh * 3, -1, 1), (e.v - v0) / Math.max(dt, .001) / 9, !!e.siren, g.T); return q < .6 && e.v < .3;
  }
  // auto stoi czterema kołami na ziemi: przechyla się razem z drogą i poboczem
  function poloz(e) { const w = stok(e.x, e.z, e.h, e.len || 2.2); e.gy = w[0]; e.g.position.set(e.x, w[0], e.z); e.g.rotation.order = 'YXZ'; e.g.rotation.set(w[1], e.h, w[2]); }
  // pochylenie ziemi pod autem: wysokość, przód-tył, bok-bok
  function stok(x, z, h, len) { const L = len * .62, B = .75, s = Math.sin(h), c = Math.cos(h), y = (a, b) => World.y(x + s * a + c * b, z + c * a - s * b), p = y(L, 0), t = y(-L, 0), l = y(0, B), r = y(0, -B); return [Math.max((p + t + l + r) / 4, (p + t) / 2), -Math.atan2(p - t, 2 * L), Math.atan2(l - r, 2 * B)]; }
  // auto zepchnięte z toru jazdy wraca na trasę z miejsca, w którym stoi
  function wroc(e) { const t = e.tr; let b = 1e9, bs = e.s; for (let s = Math.max(0, e.s - 25); s < Math.min(t.dl, e.s + 25); s += 1) { const p = pkt(t, s), d = Math.hypot(p[0] - e.x, p[1] - e.z); if (d < b) { b = d; bs = s; } } const p = pkt(t, bs); e.s = bs; e.o = -(e.x - p[0]) * Math.cos(p[2]) + (e.z - p[1]) * Math.sin(p[2]); e.v = 0; }
  return { init(G) { g = G; you = G.you; }, os, trasa, pkt, skad, jedz, poloz, wolne, stok, wroc };
})();
