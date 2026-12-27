// Trasy: jeden wspólny mechanizm bramek na lądzie, na wodzie, w powietrzu i pod wodą.
// Korzystają z niego szkoły z medalami, wyścigi i misje. Krok misji: { tor: { typ, P: [[x, z, y], …], … } }.
// typ: lad (maszty), woda (boje), lot (duże obręcze), nur (małe obręcze pod wodą).
// Zamiast bramek krok może mieć: zbierz (rzeczy do zebrania), pole (zatrzymaj się w polu) albo ladowanie (usiądź na znaku).
const Trasy = (() => {
  const TH = window.THREE, PI = Math.PI, SZ = { lad: 3.1, woda: 4.6, lot: 7, nur: 1.75 }, H0 = { lad: 0, woda: 0, lot: 18, nur: -2 }; let g = null, you = null, K = null, S = null, slisko = 1;
  const D = (x, z) => Math.hypot(x - you.x, z - you.z), tekst = (r, t) => { if (r.text !== t) { r.text = t; City.ui(); } }, cz = t => t.toFixed(1).replace('.', ',') + ' s';
  const RZ = {
    maszt: a => k => { k.cyl('#5a5262', .26, .08, 0, .04, 0, { n: 14, mt: 'metal' }); k.cyl('#fffaf0', .05, 2.5, 0, 1.3, 0, { n: 8 }); for (let i = 0; i < 3; i++) k.cyl(a ? '#ff5a2a' : '#9fb4c4', .056, .3, 0, .5 + i * .7, 0, { n: 8, f: 1 }); k.box(a ? '#ffc93c' : '#d5dde4', .72, .46, .03, .38, 2.26, 0, { mt: 'plotno', r: [0, 0, -.06] }); k.ball(a ? '#ffc93c' : '#d5dde4', .09, 0, 2.58, 0, { n: 8 }); },
    boja: (a, c) => k => { k.cyl(a ? c : '#c9d3da', .62, .5, 0, .1, 0, { n: 18, mt: 'plastik' }); k.cyl(a ? c : '#c9d3da', .5, 1.1, 0, .85, 0, { t: .24, n: 16, mt: 'plastik' }); k.cyl('#fffaf0', .4, .22, 0, .8, 0, { n: 16, t: .82, f: 1 }); k.ball(a ? '#fff3b8' : '#e8edf0', .16, 0, 1.52, 0, { n: 10 }); },
    obrecz: (a, R) => k => { k.add(G3.ring(.055, 2 * PI, 34), a ? '#ffc93c' : '#cfe0ea', 0, 0, 0, { s: R }); if (a) for (let i = 0; i < 8; i++) k.ball(['#e5483a', '#7fb74e', '#3f8fd2', '#ff8fb8'][i % 4], R * .1, Math.cos(i * .785) * R, Math.sin(i * .785) * R, 0, { n: 8 }); },
    perla: k => { k.ball('#ffd23f', [.42, .42, .42], 0, .45, 0, { n: 16 }); k.ball('#fff6cf', [.15, .15, .1], -.14, .6, .32, { n: 8, f: 1 }); k.add(G3.ring(.1, 2 * PI, 18), '#ff8a1f', 0, .06, 0, { s: .5, r: [PI / 2, 0, 0] }); },
  };
  const model = (n, f) => still(memo('trasa' + n, () => { const k = new Kit(); f(k); return k; }), Mat.inkFine);
  // perły pod wodą świecą, żeby było je widać z daleka
  const perla = () => { const k = memo('trperla', () => { const k = new Kit(); RZ.perla(k); return k; }), G = new TH.Group(); G.add(new TH.Mesh(k.geo(), perla.m ||= new TH.MeshBasicMaterial({ vertexColors: true, fog: false }))); return G; };
  const pole = (a, b, c = '#4fe06a') => still(memo('trpole' + a + '|' + b + c, () => { const k = new Kit(); k.box(c, a * 2, .012, b * 2, 0, .07, 0, { f: 1 }); k.box('#fffaf0', a * 2 + .3, .01, b * 2 + .3, 0, .06, 0, { f: 1 }); return k; }), null);

  function bramka(s, i) { // jedna bramka w dwóch wyglądach: ta, przez którą trzeba teraz przejechać, i ta następna
    const o = s.b[i], w = s.w; if (o.m) return; const G = new TH.Group(); o.m = G; o.a = new TH.Group(); o.c = new TH.Group(); G.add(o.a, o.c); G.position.set(o.x, 0, o.z); G.rotation.y = o.h;
    for (const [q, a] of [[o.a, 1], [o.c, 0]]) if (s.typ === 'lot' || s.typ === 'nur') { const m = model('ob' + a + w, RZ.obrecz(a, w)); m.position.y = o.y; q.add(m); } else for (const e of [1, -1]) { const m = s.typ === 'lad' ? model('ma' + a, RZ.maszt(a)) : model('bo' + a + e, RZ.boja(a, e > 0 ? '#2fae5a' : '#e5483a')); m.position.set(e * w, s.typ === 'lad' ? World.y(o.x + Math.cos(o.h) * e * w, o.z - Math.sin(o.h) * e * w) : .1, 0); if (e < 0 && s.typ === 'lad') m.rotation.y = PI; q.add(m); (o.p ||= []).push(m); }
    S.add(G); }
  function pokaz(s) { s.b.forEach((o, i) => { const on = i >= s.k && i < s.k + 3; if (on) bramka(s, i); if (o.m) { o.m.visible = on; o.a.visible = i === s.k; o.c.visible = i !== s.k; } }); }
  const wys = () => { const c = you.car; return c ? c.g.userData.plat ? (c.ab || 0) + 1.3 : World.y(you.x, you.z) + (c.alt || 0) + 1.4 : you.nur ? .1 - you.nur : (you.sy || 0) + you.y + .8; };

  Misje.KROK.tor = {
    start(r, s) {
      const q = s.tor, t = r.tr = { typ: q.typ || 'lad', w: q.w || SZ[q.typ || 'lad'], k: 0, t: 0, kary: 0, licz: q.licz === 0 ? 0 : 3.2, b: [], z: [], px: you.x, pz: you.z }; slisko = q.slisko || 1; r.wyn = null;
      if (q.P) { const L = q.P.map(p => [...p]); L.forEach((p, i) => { const a = L[i - 1] || [q.od ? q.od[0] : you.x, q.od ? q.od[1] : you.z], b = L[i + 1] || p, h = Math.atan2(b[0] - a[0], b[1] - a[1]); t.b.push({ x: p[0], z: p[1], h: p[3] ?? h, y: t.typ === 'lad' || t.typ === 'woda' ? 0 : (p[2] ?? H0[t.typ]) + (t.typ === 'lot' ? Math.max(0, World.y(p[0], p[1])) : 0) }); }); pokaz(t); }
      if (q.zbierz) for (const p of q.zbierz) { const m = q.kit ? Kroki5.model(q.kit) : perla(), y = p[2] ?? (World.zat(p[0], p[1]) > 0 ? World.dno(p[0], p[1]) : World.y(p[0], p[1])); m.position.set(p[0], y, p[1]); S.add(m); t.z.push({ m, x: p[0], z: p[1], y }); } t.n = q.P ? t.b.length : t.z.length;
      if (q.pole || q.ladowanie) { const p = q.pole || q.ladowanie; t.pm = pole(p.a, p.b, q.pole ? '#4fe06a' : '#ffd23f'); t.pm.position.set(p.x, Math.max(p.y ?? 0, World.y(p.x, p.z)) + (p.woda ? .06 : 0), p.z); t.pm.rotation.y = p.h || 0; S.add(t.pm); t.lad0 = Flota.lad.t; } r.text = q.text || 'Przygotuj się';
    },
    tick(r, s, dt) {
      const q = s.tor, t = r.tr, c = you.car, autem = !!r.veh && !q.pieszo; if (r.veh && !g.rides.includes(r.veh)) { r.powod = 'Pojazd zniknął.'; return 'fail'; }
      if (autem && c !== r.veh) { t.poza = (t.poza || 0) + dt; r.st = r.veh; tekst(r, 'Wróć do pojazdu'); if (t.poza > 30) { r.powod = 'Pojazd został bez ciebie.'; return 'fail'; } return false; } t.poza = 0;
      if (t.licz > 0) { const a = Math.ceil(t.licz); t.licz -= dt; const b = Math.ceil(t.licz); if (autem && !q.wlocie) c.v = 0; if (a !== b) { Snd.beep(); K.toast(b > 0 ? String(b) : 'Start!'); } r.st = cel(t, q); t.px = you.x; t.pz = you.z; t.py = wys(); return false; }
      t.t += dt; if (q.lim && t.t > q.lim) { r.powod = q.zle || 'Skończył się czas.'; return 'fail'; } const y = wys(), kon = () => { r.wyn = { t: t.t + t.kary, kary: t.kary, d: t.d }; slisko = 1; return true; };
      if (t.b.length) { const o = t.b[t.k], sn = Math.sin(o.h), cs = Math.cos(o.h), a0 = (t.px - o.x) * sn + (t.pz - o.z) * cs, a1 = (you.x - o.x) * sn + (you.z - o.z) * cs, b = Math.abs((you.x - o.x) * cs - (you.z - o.z) * sn), dy = o.y ? Math.abs(y - o.y) : 0;
        if (a0 * a1 <= 0 && a0 !== a1 && b < t.w + 13 && dy < t.w + 16) { const dob = t.typ === 'lot' || t.typ === 'nur' ? Math.hypot(b, dy) < t.w * 1.04 + .3 : b < t.w + (t.typ === 'nur' ? 0 : .5); if (dob) { Snd.level(); g.spark(o.x, Math.max(y, .4), o.z, 14); } else { t.kary += 5; Snd.bad(); K.toast('Ominięta: +5 s'); } t.k++; if (t.k >= t.b.length) { for (const e of t.b) if (e.m) e.m.visible = false; return kon(); } pokaz(t); }
        // potrącony maszt przewraca się i dolicza dwie sekundy
        if (t.typ === 'lad' && c) for (const e of t.b.slice(Math.max(0, t.k - 1), t.k + 2)) if (e.p && !e.pad && D(e.x, e.z) < t.w + 5) for (const f of [1, -1]) if (Silnik.bryly.wsrod(Silnik.bryly.z(c), [e.x + Math.cos(e.h) * f * t.w, e.z - Math.sin(e.h) * f * t.w], .06)) { e.pad = 1; e.f = f; t.kary += 2; Snd.crash(2); K.toast('Maszt: +2 s'); }
        for (const e of t.b) if (e.pad && e.pad < 2) { e.pad = Math.min(2, e.pad + dt * 3); for (const m of e.p) if (Math.sign(m.position.x) === e.f) m.rotation.x = (e.pad - 1) * PI / 2.1; } if (t.typ === 'woda') for (const e of t.b.slice(t.k, t.k + 3)) if (e.p) for (const m of e.p) { m.position.y = .1 + Math.sin(g.T * 1.8 + e.x) * .08; m.rotation.z = Math.sin(g.T * 1.4 + e.z) * .1; } }
      for (const e of [...t.z]) { e.m.rotation.y += dt * 1.6; if (Math.hypot(e.x - you.x, e.z - you.z) < 1.9 && Math.abs(y - e.y) < 1.9) { S.remove(e.m); t.z.splice(t.z.indexOf(e), 1); t.k++; Snd.get(); g.spark(e.x, Math.max(e.y, 0) + .5, e.z, 10); if (!t.z.length) return kon(); } }
      if (q.pole) { const p = q.pole; if (Math.hypot(you.x - t.px, you.z - t.pz) > .01) t.rusz = (t.rusz || 0) + Math.hypot(you.x - t.px, you.z - t.pz); if (t.rusz > 6 && c && Math.abs(c.v) < .25) { t.sto = (t.sto || 0) + dt; if (t.sto > .7) { t.d = D(p.x, p.z); if (t.d < 9 || !p.wroc) return kon(); } } else t.sto = 0; }
      if (q.ladowanie && Flota.lad.t > t.lad0) { const p = q.ladowanie, l = Flota.lad; t.d = Math.hypot(l.x - p.x, l.z - p.z); t.vz = l.vz; if (!(c.alt > .1)) { const v = kon(); r.wyn.vz = l.vz; return v; } }
      t.px = you.x; t.pz = you.z; r.st = cel(t, q); tekst(r, q.pole || q.ladowanie ? (q.text || 'Zatrzymaj się na polu') : `${q.text || (t.typ === 'nur' || t.typ === 'lot' ? 'Obręcz' : 'Bramka')} ${t.k + (q.zbierz ? 0 : 1)}/${t.n} · ${Math.floor(t.t + t.kary)} s${q.lim ? ' z ' + q.lim : ''}`); return false;
    },
    koniec(r) { sprzataj(r); }
  };
  const cel = (t, q) => { if (t.b.length) { const o = t.b[t.k]; return { x: o.x, z: o.z }; } if (t.z.length) { const e = t.z.reduce((a, b) => D(a.x, a.z) < D(b.x, b.z) ? a : b); return { x: e.x, z: e.z }; } const p = q.pole || q.ladowanie; return p ? { x: p.x, z: p.z } : null; };
  function sprzataj(r) { const t = r.tr; slisko = 1; if (!t) return; for (const o of t.b) if (o.m) S.remove(o.m); for (const e of t.z) S.remove(e.m); if (t.pm) S.remove(t.pm); r.tr = null; }
  return { init(api) { g = api; you = g.you; S = g.S; K = Life.kit; }, sprzataj, cz, model, pole, get chwyt() { return slisko; }, RZ };
})();
Nowe.dodaj('trasy', { init: api => Trasy.init(api) });
