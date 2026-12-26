// Drzwi domów: mieszkaniec podchodzi, drzwi się otwierają, wchodzi do środka i drzwi się zamykają.
// Tak samo wychodzi. Nikt nie znika ani nie pojawia się na oczach gracza.
const Drzwi = (() => {
  const TH = window.THREE, PI = Math.PI, OT = new Map(); let g = null, ciemno = null, ksz = null;
  const gladko = k => k * k * (3 - 2 * k);
  // płat drzwi z łukiem, zawias po lewej stronie
  const plat = kol => memo('drzwi' + kol, () => { const k = new Kit(); k.mt = { [kol]: 'boazeria' }; k.box(kol, 1.62, 2, .07, .81, 1.03, 0, { mt: 'boazeria' }); k.cyl(kol, .81, .07, .81, 2.03, 0, { r: [PI / 2, 0, 0], n: 18 }); for (const x of [.39, .81, 1.23]) k.box(shade(kol, .8), .045, 2.3, .09, x, 1.36, 0); k.ball('#ffe38a', [.24, .24, .06], .81, 2.12, 0, { n: 10 }); for (const s of [1, -1]) k.ball('#ffd23f', .08, 1.42, 1.15, s * .07, { n: 8 }); return k; });
  function wneka() { // ciemny otwór w kształcie drzwi, ze światłem z korytarza
    if (!ciemno) { const c = document.createElement('canvas'); c.width = 64; c.height = 112; const x = c.getContext('2d'), q = x.createLinearGradient(0, 0, 0, 112); q.addColorStop(0, '#3a2a1c'); q.addColorStop(.55, '#6b4c2e'); q.addColorStop(1, '#2a1d14'); x.fillStyle = q; x.fillRect(0, 0, 64, 112); x.fillStyle = 'rgba(255,214,140,.28)'; x.fillRect(20, 26, 24, 60); x.fillStyle = 'rgba(20,12,8,.5)'; x.fillRect(0, 96, 64, 16); const t = new TH.CanvasTexture(c); t.encoding = TH.sRGBEncoding; ciemno = new TH.MeshBasicMaterial({ map: t }); const s = new TH.Shape(); s.moveTo(-.8, 0); s.lineTo(.8, 0); s.lineTo(.8, 2.02); s.absarc(0, 2.02, .8, 0, PI, false); s.lineTo(-.8, 0); ksz = new TH.ShapeGeometry(s, 14); const uv = ksz.attributes.uv, p = ksz.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.6 + .5, p.getY(i) / 2.85); }
    return new TH.Mesh(ksz, ciemno);
  }
  // o to wpis z listy drzwi świata: { x, z, h, kol }
  function otworz(o, ile = 1.6) {
    let d = OT.get(o); if (d) { d.do = Math.max(d.do, g.T + ile); return d; } d = { k: 0, do: g.T + ile, g: null }; OT.set(o, d); if (Math.hypot(o.x - g.you.x, o.z - g.you.z) < 42) Snd.creak();
    if (o.kol) { const m = d.g = new TH.Group(), w = wneka(); w.position.z = .3; m.add(w); const p = d.p = still(plat(o.kol), Mat.inkFine); p.position.set(-.81, 0, .36); m.add(p); m.position.set(o.x - Math.sin(o.h) * 1.5, World.y(o.x, o.z), o.z - Math.cos(o.h) * 1.5); m.rotation.y = o.h; g.S.add(m); } return d;
  }
  function tick(dt) { for (const [o, d] of OT) { d.k = Math.max(0, Math.min(1, d.k + (g.T < d.do ? 1 : -1) * dt * 2.6)); if (d.p) d.p.rotation.y = -1.62 * gladko(d.k); if (g.T >= d.do && d.k <= 0) { if (d.g) g.S.remove(d.g); OT.delete(o); if (Math.hypot(o.x - g.you.x, o.z - g.you.z) < 30) Snd.door(); } } }
  const W = 2.15; // tyle trzeba przejść od progu, żeby zniknąć za ścianą
  // prowadzi osobę przez drzwi; zwraca prawdę, gdy już jest po drugiej stronie
  function przejdz(n, o, dt, wejscie) {
    const s = Math.sin(o.h), c = Math.cos(o.h); if (n.dw === undefined) { n.dw = wejscie ? -.35 : W; if (!wejscie) { n.x = o.x - s * W; n.z = o.z - c * W; } } const d = otworz(o, .7); n.stoiTu = 1; let v = 0; if (d.k > .72 || !o.kol) { v = 1.9; n.dw += (wejscie ? 1 : -1) * v * dt; } const e = Math.max(0, n.dw), cx = o.x - s * e, cz = o.z - c * e; if (wejscie) { const q = Math.min(1, dt * 6); n.x += (cx - n.x) * (e > .2 ? q * 2 : q); n.z += (cz - n.z) * (e > .2 ? q * 2 : q); } else { n.x = cx; n.z = cz; }
    const h = wejscie ? o.h + PI : o.h; n.h += Math.atan2(Math.sin(h - n.h), Math.cos(h - n.h)) * Math.min(1, dt * 9); g.pose(n, v, World.y(o.x, o.z), dt); if (wejscie ? n.dw >= W : n.dw <= 0) { n.dw = undefined; n.stoiTu = 0; return true; } return false;
  }
  return { init(G) { g = G; }, tick, otworz, przejdz, get otwarte() { return OT; }, przerwij(n) { if (n.dw !== undefined) { n.dw = undefined; n.stoiTu = 0; } } };
})();
