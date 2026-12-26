// Wsiadanie i wysiadanie. Postać podchodzi do drzwi, łapie klamkę, otwiera, siada i zamyka za sobą.
// Na motocykl i rower wchodzi z boku: chwyta kierownicę i przerzuca nogę przez siodło.
// Ten sam ruch wykonuje gracz, policjanci i kierowcy.
const Wsiad = (() => {
  const TH = window.THREE, PI = Math.PI, V = () => new TH.Vector3(), a = V(), b = V(), q1 = new TH.Quaternion(), L = [];
  const DZ = []; // drzwi, które mają się same domknąć
  const lerp = (x, y, k) => x + (y - x) * k, gladko = k => k * k * (3 - 2 * k), obr = (x, y, k) => x + Math.atan2(Math.sin(y - x), Math.cos(y - x)) * k;
  // drzwi aut, które nie mają skrzydła w modelu: [bok, tył, przód, dół, góra, rodzaj, kolor ramy]
  const DRZWI = { van: [1.175, .34, 1.02, .5, 1.56, 0], karetka: [1.185, .34, 1.02, .5, 1.56, 0], straz: [1.235, 1.6, 2.5, 1.02, 1.98, 0], bus: [-1.345, 2.87, 3.97, .72, 2.84, 1], heli: [1.02, .05, 1.05, .85, 1.6, 0] };
  const O = 1.12; // jak szeroko otwierają się drzwi
  function drzwi(u) { // dorobione skrzydło: ciemne wnętrze i płat na zawiasie
    if (u.drzD) return u.drzD; const D = DRZWI[u.car]; if (!D) return null; const [x, z0, z1, y0, y1, har] = D, w = z1 - z0, h = y1 - y0, s = Math.sign(x), g = new TH.Group(), M = u.drzD = { g, el: [], har };
    const m1 = (w1, c, mt) => { const k = new Kit(); k.mt = { [c]: mt }; k.rb(c, .05, h, w1, .02, 0, h / 2, -w1 / 2, { mt }); if (!har) { k.rb('#cfcac4', .04, .05, .2, .015, s * .035, h * .84, -w1 + .16, { f: 1 }); k.rb('#33323a', .03, h - .2, w1 - .14, .02, -s * .03, h / 2, -w1 / 2, { f: 1 }); } else k.box('#8b8f98', .06, h, .04, 0, h / 2, -w1 + .02, { f: 1 }); return still(k, Mat.inkFine); };
    const tlo = new TH.Mesh(new TH.PlaneGeometry(w - .03, h - .03), new TH.MeshBasicMaterial({ color: '#15141a' })); tlo.position.set(x - s * .012, y0 + h / 2, (z0 + z1) / 2); tlo.rotation.y = s * PI / 2; g.add(tlo); M.x = x; M.s = s;
    if (har) for (const e of [1, -1]) { const p = m1(w / 2, '#1b1d22', 'szkloc'); p.position.set(x + s * .02, y0, e > 0 ? z1 : z0); if (e < 0) p.scale.z = -1; g.add(p); M.el.push([p, -e * s]); } else { const p = m1(w, u.col || '#e5483a', 'lakier'); p.position.set(x + s * .015, y0, z1); g.add(p); M.el.push([p, s > 0 ? -1 : 1]); }
    g.position.y = -u.by; g.visible = false; u.bones[0].add(g); return M;
  }
  function uchyl(g, k, st = 1) { const u = g.userData; if (u.drz) { u.drz[st > 0 ? 0 : 1].rotation.y = (st > 0 ? -1 : 1) * O * k; return; } const D = drzwi(u); if (!D) return; D.g.visible = k > .004; for (const [p, e] of D.el) p.rotation.y = e * (D.har ? 1.45 : O) * k; }
  // gdzie stanąć, gdzie jest próg i gdzie siedzenie (w układzie auta)
  function plan(g, m, st) {
    const u = g.userData, s = u.spec, k0 = m.userData.sk0 || LUDZ; if (!u.bones || !s.seat || m.userData.kind !== 'human') return null; const { k: k1, y: ys } = siedzenie(u), sy = ys + (u.by || 0), P = { u, k0, k1, dwa: !!u.two, siad: [s.seat[0], sy, s.seat[2]] };
    if (P.dwa) return Object.assign(P, { st: 1, stoi: [.78, s.seat[2] + .16], h: PI, prog: [.42, s.seat[2] + .06], og: .35 });
    if (u.drz) { const [sx, , sz, hx, z0, z1] = u.sam, w = st < 0 ? -1 : 1; P.siad[0] *= w; return Object.assign(P, { st: w, stoi: [w * (hx + .62), z0 + .1], uchwyt: [w * (hx + .04), 1.0, z0 + .16], prog: [w * (hx + .3), (z0 + z1) / 2 - .12], og: .5, hx }); }
    const D = DRZWI[u.car]; if (D) { const w = Math.sign(D[0]), h = (D[1] + D[2]) / 2; return Object.assign(P, { st: w, stoi: [D[0] + w * .75, D[5] ? h : D[1] + .05], uchwyt: [D[0] + w * .05, Math.min(1.35, D[4] - .2), D[1] + .15], prog: [D[0] + w * .34, h], og: .5, wys: D[3] }); }
    return Object.assign(P, { st: 1, stoi: [(u.wd || 1.1) + .8, s.seat[2] + .3], prog: [(u.wd || 1) + .2, s.seat[2] + .1], og: .4, wys: .7 });
  }
  const ziemia = (x, z) => window.gra ? Math.max(World.y(x, z), 0) : 0, naSw = (g, x, y, z, o) => g.localToWorld(o.set(x, y, z));
  // punkt świata dla dłoni postaci
  function dlon(m, i, p, k) { const h = m.userData, s = m.scale.x; b.copy(p).sub(m.position).applyQuaternion(q1.copy(m.quaternion).conjugate()).divideScalar(s); reach(h.bones, i, b.x, b.y, b.z, k, .35); }
  function start(g, m, tryb, o = {}) {
    const P = plan(g, m, o.st); if (!P) return null; g.updateMatrixWorld(true); const E = { g, m, P, tryb, t: 0, o, faza: 0, x: m.position.x, y: m.position.y, z: m.position.z, h: m.rotation.y, tras: [], v: 0 }; m.rotation.order = 'YXZ'; m.visible = true;
    const [sx, sz] = P.stoi; naSw(g, sx, 0, sz, a);
    if (tryb === 'wsiada') { // obejście auta dookoła, gdy trzeba
      const l = g.worldToLocal(b.set(E.x, E.y, E.z)).clone(), wd = Math.abs(sx) + .15, len = P.u.len + .75; if (l.x * P.st < Math.abs(sx) - .9 && Math.abs(l.z) < len + .4 && !P.dwa || P.dwa && l.x < 0) { const e = Math.abs(l.z - len) < Math.abs(l.z + len) ? 1 : -1; if (l.x * P.st < 0) E.tras.push([-P.st * wd, e * len]); E.tras.push([P.st * wd, e * len]); } E.tras.push([sx, sz]); E.tras = E.tras.map(([x, z]) => { const p = naSw(g, x, 0, z, V()); return [p.x, p.z]; }); E.dl = 0;
    } else { E.faza = 1; dismount(g, o.pas); m.parent && m.parent.remove(m); g.parent && g.parent.add(m); m.visible = true; }
    L.push(E); return E;
  }
  const FZ = { otw: .42, sia: .95, zam: .4 }; // czasy ruchów w sekundach
  // k: 0 postać stoi przy drzwiach, 1 siedzi w środku
  function ustaw(E, k, dt, reka) {
    const { g, m, P } = E, h = m.userData, gh = g.rotation.y, [x0, z0] = P.stoi, [x1, z1] = P.prog, S = P.siad, c = gladko(Math.min(1, k / .45)), e = gladko(Math.max(0, (k - .4) / .6)); let x = lerp(lerp(x0, x1, c), S[0], e), z = lerp(lerp(z0, z1, c), S[2], e); naSw(g, x, 0, z, a); const gy = ziemia(a.x, a.z); naSw(g, x, S[1], z, b); const luk = P.wys || P.dwa ? Math.sin(e * PI) * (P.dwa ? .22 : .16) : 0; m.position.set(lerp(a.x, b.x, e), lerp(gy, b.y, P.wys ? Math.min(1, e * 1.5) : e) + luk, lerp(a.z, b.z, e)); m.scale.setScalar(lerp(P.k0, P.k1, e));
    const twarz = P.dwa ? gh - .25 : gh - P.st * PI / 2; m.rotation.set(P.dwa ? 0 : Math.sin(Math.min(1, k * 1.15) * PI) * .1, obr(twarz, gh, gladko(Math.min(1, k * 1.5))), P.dwa ? -Math.sin(e * PI) * .2 : 0);
    if (P.dwa) { h.grip = null; moveHuman(h, dt, 0, e > .55 ? 'sit' : null); const B = h.bones; if (e > .02 && e < .75) { B[9].rotation.set(-.35, 0, -1.25 * Math.sin(e / .75 * PI)); B[10].rotation.x = .9 * Math.sin(e / .75 * PI); } B[1].rotation.x = lerp(.12, .3, k); g.updateMatrixWorld(true); const G = P.u.gr; for (const i of [0, 1]) if (i === 0 || e > .4) { naSw(g, G[i].x, G[i].y + P.u.by, G[i].z, a); dlon(m, i ? 5 : 3, a, Math.min(1, .3 + k)); } return; }
    E.tryb === 'wsiada' ? wchodzi(E, k, dt, gh) : wychodzi(E, k, dt, gh); if (reka && P.uchwyt) klamka(E, reka, k);
  }
  const fala = (k, a, b) => { const e = clamp01((k - a) / (b - a)); return Math.sin(e * PI); }, clamp01 = v => Math.max(0, Math.min(1, v)), noga = (B, i, x, z, kolano) => { B[i].rotation.set(x, 0, z); B[i + 1].rotation.set(kolano, 0, 0); };
  // miejsce postaci na drodze stój przy drzwiach -> próg -> fotel; w to przejście bokiem, y to wysokość bioder
  function tor(E, x, z, w, sc) { const { g, m, P } = E; naSw(g, x, 0, z, a); const gy = ziemia(a.x, a.z); naSw(g, x, P.siad[1], z, b); m.position.set(lerp(a.x, b.x, w), lerp(gy, b.y, w), lerp(a.z, b.z, w)); m.scale.setScalar(lerp(P.k0, P.k1, sc)); }
  // wsiadanie: twarzą do przodu auta, najpierw bliższa noga za próg, potem biodra na fotel, głowa pod dach i druga noga
  function wchodzi(E, k, dt, gh) {
    const { m, P } = E, h = m.userData, B = h.bones, s = P.st, we = s > 0 ? 9 : 7, zew = s > 0 ? 7 : 9, [x0, z0] = P.stoi, [x1, z1] = P.prog, S = P.siad, c = gladko(clamp01(k / .32)), e = gladko(clamp01((k - .26) / .5)); tor(E, lerp(lerp(x0, x1, c), S[0], e), lerp(lerp(z0, z1 - .1, c), S[2], e), gladko(clamp01((k - .3) / .42)), e);
    m.rotation.set(0, obr(gh - s * PI / 2, gh, gladko(clamp01(k / .42)) * .82 + e * .18), 0); moveHuman(h, dt, 0, k > .72 ? 'sit' : null); if (k > .97) return; const siad = gladko(clamp01((k - .34) / .36));
    B[0].position.y = lerp(1.08, .8, siad); const w1 = clamp01((k - .1) / .22), w2 = clamp01((k - .62) / .3); // bliższa noga, dalsza noga
    noga(B, we, lerp(-1.05 * w1, -1.4, siad), -s * .5 * fala(k, .1, .6), lerp(1.25 * fala(k, .06, .5), 1.25, siad)); noga(B, zew, lerp(-1.35 * siad, -1.4, w2), s * (.55 * siad * (1 - w2)), lerp(1.1 * siad, 1.25, w2) + .5 * fala(k, .62, .95));
    B[1].rotation.set(fala(k, .1, .85) * .42, 0, -s * .3 * fala(k, .16, .74)); B[2].rotation.set(fala(k, .14, .8) * .3, 0, -s * .14 * fala(k, .16, .74));
  }
  // wysiadanie: najpierw obrót i nogi na zewnątrz, potem wstaje i robi krok przodem od auta, na końcu odwraca się do drzwi
  function wychodzi(E, k, dt, gh) {
    const { m, P } = E, h = m.userData, B = h.bones, s = P.st, t = 1 - k, we = s > 0 ? 9 : 7, zew = s > 0 ? 7 : 9, [x0, z0] = P.stoi, [x1, z1] = P.prog, S = P.siad, e = gladko(clamp01(t / .5)), c = gladko(clamp01((t - .5) / .5)); tor(E, lerp(lerp(S[0], x1, e), x0, c), lerp(lerp(S[2], z1 - .05, e), z0, c), 1 - gladko(clamp01((t - .3) / .4)), 1 - gladko(clamp01((t - .2) / .5)));
    m.rotation.set(0, obr(gh, gh + s * PI / 2, gladko(clamp01(t / .4))), 0); const v = t > .62 ? 2.6 : 0; moveHuman(h, dt, v, t < .4 ? 'sit' : null); if (t > .8) return; const wst = gladko(clamp01((t - .34) / .36)); B[0].position.y = lerp(.8, 1.08, wst);
    const o1 = clamp01(t / .22), o2 = clamp01((t - .12) / .24); if (t < .72) { noga(B, zew, lerp(lerp(-1.4, -1.05, o1), -.05, wst), s * .35 * fala(t, 0, .4), lerp(lerp(1.25, .95, o1), .05, wst)); noga(B, we, lerp(lerp(-1.4, -1.15, o2), -.05, wst), 0, lerp(1.25 + .4 * fala(t, .1, .36), .05, wst)); }
    B[1].rotation.set(.1 + .5 * fala(t, .1, .72), 0, 0); B[2].rotation.set(.22 * fala(t, .1, .6) - .1, 0, 0); if (t > .1 && t < .62) { const q = fala(t, .1, .62); for (const i of [3, 5]) { B[i].rotation.set(-.5 * q, 0, (i === 3 ? 1 : -1) * .3 * q); B[i + 1].rotation.set(-.9 * q, 0, 0); } }
  }
  // dłoń na klamce albo na boczku drzwi, które właśnie się ruszają
  function klamka(E, mu, k) { const { g, m, P } = E, u = P.u, i = P.st > 0 ? k > .5 ? 3 : 5 : k > .5 ? 5 : 3; const o = E.kat || 0, zz = u.drz ? u.sam[5] : DRZWI[u.car][2], xx = P.uchwyt[0], r = zz - P.uchwyt[2]; naSw(g, xx + P.st * Math.sin(o * O) * r, P.uchwyt[1], zz - Math.cos(o * O) * r, a); dlon(m, i, a, mu); }
  function koniec(E) { const i = L.indexOf(E); if (i >= 0) L.splice(i, 1); uchyl(E.g, 0, E.P.st); E.m.scale.setScalar(E.tryb === 'wsiada' ? E.P.k1 : E.P.k0); E.m.rotation.x = E.m.rotation.z = 0; const f = E.o.gotowe; E.ok = 1; if (f) f(E); }
  function krok(E, dt) {
    const { g, m, P } = E, slysz = E.o.glos !== 0; if (!g.parent && !E.o.wolno || !m.parent) { const i = L.indexOf(E); if (i >= 0) L.splice(i, 1); return; } dt *= E.o.szybko || 1; E.t += dt; g.updateMatrixWorld(true);
    if (E.tryb === 'wsiada') {
      if (E.faza === 0) { // dojście
        const [x, z] = E.tras[0] || [m.position.x, m.position.z], dx = x - m.position.x, dz = z - m.position.z, d = Math.hypot(dx, dz), v = E.o.bieg || (E.t > .5 ? 7 : 5), s = Math.min(d, v * dt); if (d > .05 && E.t < 3.2) { m.position.x += dx / d * s; m.position.z += dz / d * s; m.rotation.y = obr(m.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 14)); m.position.y = ziemia(m.position.x, m.position.z); moveHuman(m.userData, dt, v); return; } E.tras.shift(); if (E.tras.length && E.t < 3.2) return; E.faza = 1; E.t = 0; E.x = m.position.x; E.z = m.position.z; E.h = m.rotation.y; return;
      }
      if (E.faza === 1 && E.o.tylko) { ustaw(E, 0, dt, Math.min(1, E.t * 4)); if (E.t > .3) koniec(E); return; } if (E.faza === 1) { const k = Math.min(1, E.t / (P.dwa ? .22 : FZ.otw)); if (!P.dwa) { E.kat = gladko(Math.max(0, (k - .3) / .7)); if (E.kat > 0 && !E.d1) { E.d1 = 1; slysz && Snd.door(); } uchyl(g, E.kat, P.st); } ustaw(E, 0, dt, Math.min(1, k * 3)); const w = 1 - Math.min(1, k * 3); m.position.x = lerp(m.position.x, E.x, w); m.position.z = lerp(m.position.z, E.z, w); m.rotation.y = obr(m.rotation.y, E.h, w); if (k >= 1) { E.faza = 2; E.t = 0; } return; }
      if (E.faza === 2) { const k = Math.min(1, E.t / (P.dwa ? .7 : FZ.sia)); ustaw(E, k, dt); if (k >= 1) { E.faza = 3; E.t = 0; if (P.dwa || !P.uchwyt) koniec(E); } return; }
      const k = Math.min(1, E.t / FZ.zam); E.kat = 1 - gladko(k); uchyl(g, E.kat, P.st); ustaw(E, 1, dt, 1 - k * .6); if (k > .8 && !E.d2) { E.d2 = 1; slysz && Snd.door(); } if (k >= 1) koniec(E); return;
    }
    // wysiadanie: to samo od końca
    if (E.faza === 1) { const k = P.dwa || !P.uchwyt ? 1 : Math.min(1, E.t / .34); if (P.uchwyt) { E.kat = gladko(k); if (!E.d1) { E.d1 = 1; slysz && Snd.door(); } uchyl(g, E.kat, P.st); } ustaw(E, 1, dt, 1); if (k >= 1) { E.faza = 2; E.t = 0; } return; }
    if (E.faza === 2) { const k = Math.min(1, E.t / (P.dwa ? .6 : FZ.sia)); ustaw(E, 1 - k, dt); if (k >= 1) { E.faza = 3; E.t = 0; if (P.dwa || !P.uchwyt) koniec(E); } return; }
    const k = Math.min(1, E.t / (FZ.zam + .22)), zk = clamp01((k - .38) / .5), gh = g.rotation.y, s = P.st; E.kat = 1 - gladko(zk); uchyl(g, E.kat, s); naSw(g, P.stoi[0], 0, P.stoi[1], a); m.position.set(a.x, ziemia(a.x, a.z), a.z); m.scale.setScalar(P.k0); m.rotation.set(0, obr(gh + s * PI / 2, gh, gladko(Math.min(1, k * 2.2))), 0); moveHuman(m.userData, dt, k < .4 ? 1.4 : 0, null); if (k > .3 && P.uchwyt) klamka(E, Math.min(1, (k - .3) * 5) * (1 - Math.max(0, k - .85) * 5), 0); if (k > .8 && !E.d2) { E.d2 = 1; slysz && Snd.door(); } if (k >= 1) koniec(E);
  }
  return {
    L, uchyl, plan, DRZWI, get jest() { return L.length; },
    wsiada: (g, m, o) => start(g, m, 'wsiada', o), wysiada: (g, m, o) => start(g, m, 'wysiada', o),
    // koniec od razu, na przykład gdy gracz nacisnął przycisk drugi raz
    skroc(E) { if (E && !E.ok) koniec(E); }, przerwij(E) { const i = L.indexOf(E); if (i >= 0) L.splice(i, 1); if (E && E.kat) DZ.push([E.g, E.kat, E.P.st]); if (E) { E.m.rotation.x = E.m.rotation.z = 0; if (E.P.u.rider !== E.m) E.m.scale.setScalar(E.P.k0); } },
    miejsce: (g, m, st) => { const P = plan(g, m, st); return P ? naSw(g, P.stoi[0], 0, P.stoi[1], V()) : null; },
    domknij(g, st, k = 1) { DZ.push([g, k, st]); },
    tick(dt) { for (const E of [...L]) krok(E, dt); for (let i = DZ.length - 1; i >= 0; i--) { const d = DZ[i]; d[1] -= dt * 2.6; uchyl(d[0], Math.max(0, d[1]), d[2]); if (d[1] <= 0) { DZ.splice(i, 1); if (window.gra && Math.hypot(d[0].position.x - gra.you.x, d[0].position.z - gra.you.z) < 14) Snd.door(); } } }
  };
})();
