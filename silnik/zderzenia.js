// Silnik gry, część 10: zderzenia pojazdów. W świecie nie ma aut z kamienia: wszystko, co stoi na kołach, ma masę,
// więc trafione zostaje odepchnięte, obraca się i samo może uderzyć w następne. Jednoślady przewracają się na bok.
// Gra podaje: lista() pojazdy w pobliżu, moje() auto gracza, prowadzone() auta, którymi ktoś kieruje przez fizykę,
// sztywne(t) prawda dla pojazdu, którego położenie ustala ktoś inny (auto innego gracza z sieci), koniec(t) gdy pojazd stanie.
Silnik.zderzenia = (() => {
  let G = null; const P = Silnik.pojazdy, W = P.wolne, V = () => new TH.Vector3(), n = V(), up = V(0, 1, 0), o = V(); up.set(0, 1, 0);
  // pojazd z sieci: ma masę i prędkość, ale przesunąć może go tylko komputer, na którym jedzie
  const obcy = { m: 1, v: V(), p: V(), opor() { return 1.25 / this.m; }, wPunkcie(_, w) { return w.copy(this.v); }, pchnij() { }, zapisz() { }, wczytaj() { } };
  const zywe = t => !!t.b && t.b.r === t && t.g.userData === t.b.u;
  // pojazd dostaje ciało w chwili uderzenia, z prędkością, jaką miał
  function cialo(t) {
    if (zywe(t) && (W.has(t.b) || t.lezy || G.prowadzi(t))) return t.b; t.b = null; if (t.gy === undefined || t.gy === null) t.gy = t.g.position.y || World.y(t.x, t.z); t.sl = 0; t.v = t.v || 0; t.h ??= t.g.rotation.y; return P.zrob(t);
  }
  // jednoślad traci równowagę: góra leci tam, dokąd go popchnięto
  function przewroc(t, nx, nz, v) {
    const b = t.b; if (!b || !b.d.dwa) return false; const bok = nx * Math.cos(t.h) - nz * Math.sin(t.h), s = Math.abs(bok) > .25 ? Math.sign(bok) : Math.random() < .5 ? 1 : -1, x = Math.cos(t.h) * s, z = -Math.sin(t.h) * s;
    if (!b.lezy) { b.lezy = t.lezy = 1; Silnik.emit('przewrocony', { r: t, sila: v }); } o.set(x, 0, z); n.copy(up).cross(o); b.o.addScaledVector(n, 2.1 + Math.min(5, v * .3)); b.v.y += Math.min(3.2, .5 + v * .14); return true;
  }
  // a ma już ciało; b to dowolny pojazd. Zwraca siłę uderzenia (m/s) albo 0
  function para(a, b) {
    if (a === b || !b.g || Math.abs(b.x - a.x) > 11 || Math.abs(b.z - a.z) > 11) return 0; const B = Silnik.bryly, p = B.z(a), q = B.z(b); if (p.r || q.r) return 0; const s = B.styk(p, q); if (!s) return 0;
    const A = a.b, [nx, nz] = s.n, szt = G.sztywne(b), pr = !szt && G.prowadzi(b), was = !szt && zywe(b) && W.has(b.b); let C, v; A.wczytaj(); s.g = Math.min(s.g, .6);
    if (szt) { C = obcy; const d = P.DANE[b.g.userData.car] || P.DANE.auto; C.m = d.masa; C.v.set(Math.sin(b.h) * (b.v || 0), 0, Math.cos(b.h) * (b.v || 0)); a.x -= nx * s.g; a.z -= nz * s.g; A.wczytaj(); v = P.zderz(A, C, s); }
    else { C = cialo(b); C.wczytaj(); const M = C.m / (C.m + A.m); a.x -= nx * s.g * M; a.z -= nz * s.g * M; b.x += nx * s.g * (1 - M); b.z += nz * s.g * (1 - M); A.wczytaj(); C.wczytaj(); v = P.zderz(A, C, s); if (!pr && !was || pr && v > 3.4) P.pusc(b, k => G.koniec(b, k)); }
    const kto = a.b.d.dwa && !G.prowadzi(a) || a.lezy; if (b.b && C !== obcy && C.d.dwa && !b.lezy && v > (C.m < .2 ? .9 : 1.5) && !(G.prowadzi(b) && v < 3)) przewroc(b, nx, nz, v); if (A.d.dwa && kto && !a.lezy && v > 1.5) przewroc(a, -nx, -nz, v);
    if (v <= .8 && C.d) { const vs = Math.abs((A.v.x - C.v.x) * nz - (A.v.z - C.v.z) * nx); if (vs > 3) Silnik.emit('otarcie', { a, b, sila: vs, x: s.x, z: s.z, y: (a.gy || 0) + .7 }); } if (v > .8) Silnik.emit('zderzenie', { a, b, sila: v, x: s.x, z: s.z, y: (a.gy || 0) + .85, n: s.n }); return v;
  }
  // auto gracza sprawdza się zaraz po swoim ruchu, reszta w kroku silnika
  function auto(r) { for (const t of G.lista()) if (t !== r) para(r, t); }
  Silnik.system('zderzenia', { order: 4, start(e) { G = e.pojazdy; }, klatka() {
    if (!G) return; const moje = G.moje(), Z = []; for (const b of W) if (b.r !== moje && b.r.g.parent && b.v.lengthSq() > .02) Z.push(b.r); for (const t of G.prowadzone()) if (t !== moje && zywe(t) && !Z.includes(t)) Z.push(t); if (!Z.length) return; const L = G.lista();
    for (let i = 0; i < Z.length; i++) { let ruszony = 0; for (const t of L) { if (t === moje) continue; const j = Z.indexOf(t); if (j >= 0 && j <= i) continue; if (para(Z[i], t) > 0) ruszony = 1; } if (ruszony && !W.has(Z[i].b)) Z[i].b.pokaz(); }
  } });
  return { para, auto, cialo, przewroc, zywe };
})();
