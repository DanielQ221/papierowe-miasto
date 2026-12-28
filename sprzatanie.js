// Koniec budowy: przyjeżdża ciężarówka, ekipa zwija taśmę, zdejmuje tablice i rozbiera płot, a dźwig na aucie zabiera kontener.
// Ogrodnik równa ziemię pod trawę i sadzi krzewy. Każda zabrana rzecz jest zapamiętana, więc po powrocie praca idzie dalej od tego miejsca.
const Sprzat = (() => {
  const PI = Math.PI, cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.random() * l.length | 0], obw = a => Math.atan2(Math.sin(a), Math.cos(a));
  let g = null, you = null, S = null, K = null; const Y = (x, z) => World.y(x, z), odl = (x, z) => Math.hypot(x - you.x, z - you.z), V = () => new TH.Vector3(), v1 = V(), v2 = V(), GORA = new TH.Vector3(0, 1, 0);
  // część gotowego modelu: te same kształty bez elementów, które wybiera funkcja bez(rodzaj, argumenty)
  const czesc = (nazwa, f, bez) => memo('sp' + nazwa, () => { const q = new Kit(); for (const n of ['rb', 'box', 'cyl', 'ball']) { const o = q[n]; q[n] = (...a) => bez(n, a) ? undefined : o.apply(q, a); } f(q); for (const n of ['rb', 'box', 'cyl', 'ball']) delete q[n]; return q; });
  const rodzP = C => { const P = C && C.P0 || {}; return P.plot === 'blacha' ? ['plotB', P.plotK] : P.plot === 'deski' ? ['plotD', P.plotK] : ['plot']; }, plotK = C => { const [n, c] = rodzP(C); return memo('plPlot' + n + (c || ''), () => { const q = new Kit(); Maszyny.MOD[n](q, c); return q; }); }, plotGoly = C => { const [n, c] = rodzP(C); return czesc('Plot' + n + (c || ''), k => Maszyny.MOD[n](k, c), (n, a) => n === 'rb' && a[1] < .3); }, kontener = C => czesc('Buda' + (C && C.P0 && C.P0.kont || ''), k => Maszyny.MOD.buda(k, C && C.P0 && C.P0.kont), (n, a) => n === 'rb' && a[7] > 1.5);

  // ---------- płot: jeden segment narysowany wiele razy, każdy można zdjąć osobno ----------
  function plot(C, L, jest = () => true) {
    const y0 = Y(C.x, C.z), m = new TH.InstancedMesh(plotK(C).geo(), Mat.toon, L.length), o = new TH.Object3D(), ust = (i, k) => { const [a, b, r] = L[i]; o.position.set(a, Y(...C.sw(a, b)) - y0, b); o.rotation.set(0, r, 0); o.scale.setScalar(k); o.updateMatrix(); m.setMatrixAt(i, o.matrix); };
    L.forEach((q, i) => ust(i, jest(i) ? 1 : 0)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.position.set(C.x, y0, C.z); m.rotation.y = C.h; S.add(m); return { m, L, zdejmij(i) { ust(i, 0); m.instanceMatrix.needsUpdate = true; } };
  }
  // ---------- ziemia, spod której wychodzi trawa ----------
  let mT = null; const matT = () => { if (!mT) { const z = Plac.mat(); mT = z.clone(); mT.onBeforeCompile = z.onBeforeCompile; mT.customProgramCacheKey = z.customProgramCacheKey; mT.transparent = true; mT.depthWrite = false; } return mT; };
  function trawnik(m) {
    const G = m.geometry, c = G.attributes.color, n = c.count, A = new Float32Array(n * 4), p = G.attributes.position; for (let i = 0; i < n; i++) { A[i * 4] = c.getX(i); A[i * 4 + 1] = c.getY(i); A[i * 4 + 2] = c.getZ(i); A[i * 4 + 3] = 1; } const q = new TH.BufferAttribute(A, 4); G.setAttribute('color', q); m.material = matT(); m.renderOrder = 0;
    return { rosnij(x, z, r, ile) { let zm = 0; for (let i = 0; i < n; i++) { const d = Math.hypot(p.getX(i) - x, p.getZ(i) - z); if (d > r || !A[i * 4 + 3]) continue; A[i * 4 + 3] = Math.max(0, A[i * 4 + 3] - ile * Math.min(1, (r - d) / r * 1.8)); zm = 1; } if (zm) q.needsUpdate = true; }, calosc(k) { for (let i = 0; i < n; i++) A[i * 4 + 3] = Math.min(A[i * 4 + 3], k); q.needsUpdate = true; }, ile: () => { let s = 0; for (let i = 0; i < n; i++) s += A[i * 4 + 3]; return s / n; } };
  }
  // ---------- krzewy, kwiaty i drzewko przy nowym domu ----------
  const ROS = {
    krzew: k => { if (typeof Otoczenie !== 'undefined' && Otoczenie.korona) Otoczenie.korona(k, [[0, .42, 0, .5, '#5a9440'], [.34, .34, .1, .36, '#6aa54a'], [-.3, .32, -.08, .38, '#4f8a3a']], { s: 17, n: 26, k: 1 }); else { k.ball('#5a9440', .5, 0, .42, 0, { n: 10 }); k.ball('#6aa54a', .36, .34, .34, .1, { n: 9 }); k.ball('#4f8a3a', .38, -.3, .32, -.08, { n: 9 }); } },
    kwiaty: k => { k.rb('#6a4c36', 1.5, .12, .7, .05, 0, .05, 0); const c = ['#e8456b', '#ffd23f', '#ffffff', '#b86be0', '#ff7f50']; for (let i = 0; i < 16; i++) { const x = -.62 + i % 8 * .177, z = (i >> 3) * .3 - .15, h = .26 + i * 7 % 5 * .03; k.cyl('#4f9440', .014, h, x, .08 + h / 2, z, { n: 4, f: 1 }); k.ball(c[i % 5], [.07, .05, .07], x, .1 + h, z, { n: 7, m: 5, f: 1 }); } },
    drzewko: k => { k.cyl('#7a5a3c', .05, 1.5, 0, .75, 0, { n: 7 }); k.cyl('#c9a06a', .03, 1.3, .2, .65, 0, { n: 5, f: 1 }); k.box('#8a6a45', .22, .05, .05, .1, 1.05, 0, { f: 1 }); if (typeof Otoczenie !== 'undefined' && Otoczenie.korona) Otoczenie.korona(k, [[0, 1.9, 0, .62, '#6aa54a'], [.3, 1.7, .12, .4, '#7ab558'], [-.28, 1.74, -.1, .42, '#5a9440']], { s: 23, n: 30, k: 1 }); else k.ball('#6aa54a', .7, 0, 1.9, 0, { n: 11 }); }
  };
  function roslina(C, q, skala = 1) { const m = still(memo('spRos' + q.k, () => { const k = new Kit(); k.fine = .3; ROS[q.k](k); return k; }), Mat.inkFine), p = C.sw(q.a, q.b); m.position.set(p[0], Y(...p) - .02, p[1]); m.rotation.y = q.a * 2.1 + q.b; m.scale.setScalar(skala); S.add(m); return m; }
  // ---------- droga dookoła domu ----------
  function okolo([ca, cb, ha, hb], p, q) {
    const w = ha + .35, h = hb + .35, tnie = (P, Q) => { for (let i = 1; i < 20; i++) if (Math.abs(P[0] + (Q[0] - P[0]) * i / 20 - ca) < w && Math.abs(P[1] + (Q[1] - P[1]) * i / 20 - cb) < h) return true; return false; }; if (!tnie(p, q)) return [q];
    const R = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => [ca + i * (ha + .95), cb + j * (hb + .95)]), dl = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]); let best = null, bd = 1e9; for (const a of R) { if (tnie(p, a)) continue; if (!tnie(a, q) && dl(p, a) + dl(a, q) < bd) { bd = dl(p, a) + dl(a, q); best = [a]; } for (const b of R) if (a !== b && !tnie(a, b) && !tnie(b, q) && dl(p, a) + dl(a, b) + dl(b, q) < bd) { bd = dl(p, a) + dl(a, b) + dl(b, q); best = [a, b]; } } return [...(best || []), q];
  }

  // ---------- ciężarówka z dźwigiem ----------
  // jedzie wzdłuż drogi (oś „a” maleje), przed placem zjeżdża na pobocze i staje
  class Auto {
    constructor(C, dr, D, cel, stos) {
      const G = car('laweta', '#e08a2a', '', 1), u = G.userData; Object.assign(this, { C, g: G, u, x: 0, z: 0, h: C.h, v: 0, len: 4.4, kind: 'laweta', st: 'jedzie', cel, vv: 7, cz: 0, stos: 0, max: Math.max(1, stos) }); S.add(G); G.traverse(m => { if (m.isMesh) m.castShadow = true; }); this.pas = dr - 2.1; this.bok = this.wolnePobocze(dr, D, cel);
      const naDrodze = a => [0, 6, 12].every(q => { const p = C.sw(a - Math.sign(a) * q, dr); return World.tile(...p) && Road.at(...p).d < 2.4; }); this.A0 = cel + 66; while (this.A0 > cel + 24 && !naDrodze(this.A0)) this.A0 -= 4; this.A1 = cel - 66; while (this.A1 < cel - 24 && !naDrodze(this.A1)) this.A1 += 4; this.a = this.A0;
      this.ar = new TH.Group(); this.ar.position.set(0, 1.05, 1.86); G.add(this.ar); const M = n => still(memo('spHds' + n, () => { const k = new Kit(); if (n === 'kol') { k.cyl('#d9482f', .26, 1.1, 0, .5, 0, { n: 12, mt: 'metal' }); k.rb('#8f949b', 1.9, .16, .5, .04, 0, .04, 0, { mt: 'metal' }); } else if (n === 'r1') { k.rb('#d9482f', .3, 1, .34, .04, 0, 0, 0, { mt: 'metal' }); } else if (n === 'r2') { k.rb('#e0a020', .2, 1, .24, .03, 0, 0, 0, { mt: 'metal' }); } else k.cyl('#2b2a30', .025, 1, 0, 0, 0, { n: 5, f: 1 }); return k; }), n === 'lin' ? null : Mat.inkFine);
      this.kol = M('kol'); this.r1 = M('r1'); this.r2 = M('r2'); this.lin = M('lin'); this.ar.add(this.kol, this.r1, this.r2, this.lin); this.hak = new TH.Vector3(0, 1.5, -1); this.zloz(1); this.pl = []; this.ust(); this.pokaz();
    }
    // na poboczu staje tylko wtedy, gdy nic tam nie rośnie i nie stoi
    wolnePobocze(dr, D, cel) { const b = Math.max(D + 2.6, dr - 4.5), T = new Set(), P = []; for (let a = cel - 6; a <= cel + 12; a += 2) { const p = this.C.sw(a, b); P.push(p); T.add(World.tile(...p)); } for (const t of T) if (t) for (const [L, r] of [[t.solid, 0], [t.round, 1]]) for (const o of L) if (P.some(p => r ? Math.hypot(o.x - p[0], o.z - p[1]) < o.r + 1.5 : Math.abs(o.x - p[0]) < o.a + 1.5 && Math.abs(o.z - p[1]) < o.b + 1.5)) return dr - 2.1; return Math.abs(b - dr) < 1.9 ? dr - 2.1 : b; }
    b(a) { const k = cl(1 - (Math.abs(a - this.cel) - .2) / 10, 0, 1); return this.pas + (this.bok - this.pas) * k * k * (3 - 2 * k); }
    ust() { const a = this.a, b = this.b(a), p = this.C.sw(a, b), sl = (this.b(a - .4) - this.b(a + .4)) / .8; this.h = this.C.h - PI / 2 + Math.atan(sl); this.x = p[0]; this.z = p[1]; const s = Math.sin(this.h), c = Math.cos(this.h), y0 = Y(p[0] + s * 2.9, p[1] + c * 2.9), y1 = Y(p[0] - s * 2.6, p[1] - c * 2.6); this.g.position.set(p[0], (y0 + y1) / 2, p[1]); this.g.rotation.set(-Math.atan2(y0 - y1, 5.5), this.h, 0, 'YXZ'); }
    wolna() { const s = Math.sin(this.h), c = Math.cos(this.h); return ![you, ...this.C.L, ...g.walkers, ...g.npcs, ...(you.car ? [you.car] : []), ...g.traffic.filter(t => t.g.visible)].some(o => { const dx = o.x - this.x, dz = o.z - this.z, f = dx * s + dz * c; return f > 0 && f < 5.6 + this.vv * .8 + (o.len || 0) && Math.abs(dx * c - dz * s) < 1.7 + (o.len ? .4 : 0); }); }
    laczy(m, p, q) { v1.set(p[0], p[1], p[2]); v2.set(q[0], q[1], q[2]).sub(v1); const L = Math.max(.05, v2.length()); m.position.copy(v1).addScaledVector(v2, .5); m.scale.y = L; m.quaternion.setFromUnitVectors(GORA, v2.multiplyScalar(1 / L)); }
    // ramię: słup, wysięgnik i wysuwana końcówka; x, y, z haka w układzie auta
    ramie(x, y, z) { const X = x, Yh = y - 1.05, Z = z - 1.86, d = Math.hypot(X, Z) || .01, k = Math.min(2.6, d * .34), E = [X / d * k, 2.9, Z / d * k], T = [X, Yh + 1.5, Z]; if (T[1] > E[1] + 2) E[1] = T[1] - 2; this.kol.rotation.y = Math.atan2(X, Z); this.laczy(this.r1, [0, .95, 0], E); this.laczy(this.r2, E, T); this.laczy(this.lin, T, [X, Yh, Z]); this.lin.visible = true; this.hak.set(x, y, z); }
    zloz() { this.kol.rotation.y = 0; this.laczy(this.r1, [0, .95, 0], [.72, 1.75, 0]); this.laczy(this.r2, [.72, 1.75, .06], [-.85, 1.5, .06]); this.lin.visible = false; }
    // ładunek na pace: dwa stosy płotów, obok tablice i stopy betonowe
    pokaz() { const P = this.pl; while (P.length < this.stos) { const i = P.length, m = still(plotGoly(this.C), null), w = i % 2; m.rotation.set(PI / 2, PI / 2, 0, 'YXZ'); m.position.set(-1.04, 1.2 + (i >> 1) * .05, w ? -.02 : -2.86); this.g.add(m); P.push(m); } }
    doloz(m, i) { m.position.set((i % 3 - 1) * .5, 1.24 + (this.stos >> 1) * .05 + (i / 3 | 0) * .16, .6 - i % 2 * 3.1); m.rotation.set(-PI / 2, 0, i % 2 ? .1 : -.06); this.g.add(m); }
    tick(dt) {
      let v = 0; if (this.st === 'jedzie') { const d = this.a - this.cel, c = this.wolna() ? Math.min(8, Math.sqrt(Math.max(0, d)) * 1.75 + .12) : 0; this.vv += (c - this.vv) * Math.min(1, dt * (c < this.vv ? 4 : 1.2)); const s = Math.min(d, this.vv * dt); this.a -= s; v = s / dt; this.ust(); if (this.vv < .3 && d > 1) { if ((this.trab = (this.trab ?? 3) - dt) < 0) { this.trab = 5; if (odl(this.x, this.z) < 45) Snd.honk && Snd.honk(g.volOf(this.x, this.z, 50)); } } else this.trab = 3; if (d < .05) { this.st = 'stoi'; this.vv = 0; this.a = this.cel; if (odl(this.x, this.z) < 40 && Snd.hiss2) Snd.hiss2(); } }
      else if (this.st === 'odjazd') { const c = this.wolna() ? 8 : 0; this.vv += (c - this.vv) * Math.min(1, dt * (c < this.vv ? 4 : .9)); this.a -= this.vv * dt; v = this.vv; this.ust(); if (this.a < this.A1) this.st = 'koniec'; }
      this.v = v * 2.4; const sk = this.h1 === undefined ? 0 : cl(obw(this.h - this.h1) / Math.max(.001, dt) / Math.max(.6, v) * 3, -.6, .6); this.h1 = this.h; moveCar(this.u, dt, v, -sk, 0, false, g.T);
    }
    usun() { S.remove(this.g); }
  }

  // ---------- ekipa ----------
  // C: plac (sw, idz, kier, postaw, osoba, L, h). o: { D, dr, plot, rz, bud, dom, ros, traw, st, ile, kto, po }
  class Ekipa {
    constructor(C, o) {
      Object.assign(this, { C, os: [], auto: null, kurs: 0, t: 0, il: 0 }, o); const st = this.st; st.r = (st.r || '').padEnd(this.plot.L.length + this.rz.length, '0'); this.zad = this.zadania(); for (let i = 0; i < this.plot.L.length; i++) if (this.ma(i)) this.plot.zdejmij(i); this.rz.forEach((q, i) => { if (this.ma(this.plot.L.length + i)) q.zdejmij(); }); if (st.k) this.bud && this.bud.zdejmij();
      const P0 = [[-1.3, -3], [1.4, -3.6], [-1.6, -5], [1.8, -5.4]]; for (let i = 0; i < this.ile; i++) { const n = C.osoba(P0[i][0], this.D + P0[i][1], null, null); n.fz = 'stoj'; n.nr = i; n.S0 = { t: 0, i: 0 }; n.lines = ['Płot już niepotrzebny, dom stoi.', 'Jeszcze tablica i koniec budowy.']; this.os.push(n); }
      this.ogrod(); this.kon = this.zad.every(z => z.ok);
    }
    ma(i) { return this.st.r[i] === '1'; }
    zapisz(i) { const r = this.st.r; this.st.r = r.slice(0, i) + '1' + r.slice(i + 1); }
    zadania() {
      const L = this.plot.L, D = this.D, Z = [], rz = this.rz.map((q, i) => ({ typ: 'rz', q, ids: [L.length + i], a: q.a, b: q.b, sa: q.sa ?? q.a, sb: q.sb ?? q.b + .6, pr: q.pr ?? 0 })), gr = new Map(); L.forEach(([a, b, r], i) => { const n = Math.abs(r) < .1 ? b > 0 ? 'przod' + (a > 0) : 'tyl' : Math.abs(b - (D - 1.3)) < .2 && Math.abs(a) < 4 ? 'brama' + i : a > 0 ? 'pr' : 'le'; (gr.get(n) || gr.set(n, []).get(n)).push(i); });
      for (const [n, I] of gr) { const wz = /tyl|przod/.test(n) ? 0 : 1; I.sort((p, q) => L[p][wz] - L[q][wz]); for (let k = 0; k < I.length; k += 2) { const ids = I.slice(k, k + 2), a = ids.reduce((s, i) => s + L[i][0], 0) / ids.length, b = ids.reduce((s, i) => s + L[i][1], 0) / ids.length, przod = /przod/.test(n), brama = /brama/.test(n); Z.push({ typ: 'panel', ids, a, b, sa: wz ? a - Math.sign(a) * .62 : a, sb: przod ? b - .62 : wz ? b : b + .62, pr: przod ? 1 : brama ? 1 : 2 }); } }
      const W = [...rz, ...Z]; for (const z of W) z.ok = z.ids.every(i => this.ma(i)); return W;
    }
    // cel przy pace: strona od placu
    przyAucie(n) { const A = this.auto; return [A.cel - .6 + n.nr % 4 * 1.35 + (n.nr > 3 ? .7 : 0), A.bok - 1.72]; }
    ruch(n, dt) { const v0 = n.co; return v => { if (v0 === 'panel') { moveHuman(n.u, dt, v, null); const B = n.u.bones; reach(B, 5, -.4, 1.02, .16, 1, .4); reach(B, 3, -.24, 1.16, .4, 1, .3); } else if (v0) Narz.nies(n.u, dt, v); else moveHuman(n.u, dt, v, null); }; }
    trasa(n, T, v, dt, ruch) { n.wp ??= 0; if (n.wp < T.length && this.C.idz(n, T[n.wp][0], T[n.wp][1], v, dt, ruch, n.wp < T.length - 1 ? .35 : .12)) n.wp++; if (n.wp >= T.length) { n.wp = 0; n.T = null; return true; } return false; }
    graj(n, k, dt, w) { let ok = 0; for (const e of Narz.graj(n.g, k, n.S0, dt, w || {})) if (e === 'koniec') { n.S0 = { t: 0, i: 0 }; ok = 1; } this.C.postaw(n); return ok; }
    lok(n) { const d = this.C, dx = n.x - d.x, dz = n.z - d.z, c = Math.cos(d.h), s = Math.sin(d.h); return [dx * c - dz * s, dx * s + dz * c]; }
    wez(n, z) {
      for (const i of z.ids) this.zapisz(i); z.ok = 1; const sk = 1 / (n.g.scale.x || 1), p = this.C.sw(z.a, z.b); if (z.typ === 'panel') { const m = new TH.Group(); z.ids.forEach((i, k) => { this.plot.zdejmij(i); this.zdejmijTw && this.zdejmijTw(i); const q = still(plotK(this.C), null); q.rotation.y = PI / 2; q.position.set(-.09 * k, 0, 0); m.add(q); }); m.scale.setScalar(sk); m.position.set(-.5 * 1, .1 * sk, .1); n.g.add(m); n.m = m; n.co = 'panel'; n.ile = z.ids.length; if (odl(...p) < 30) Snd.metal ? Snd.metal(g.volOf(...p, 34) * .5) : Snd.stuk && Snd.stuk(g.volOf(...p, 34), g.panOf(...p)); }
      else { z.q.zdejmij(); n.m = z.q.nies(); n.co = 'rzecz'; n.ile = 0; Narz.wez(n.g, n.m, z.q.szer || .4); }
    }
    odloz(n) { const A = this.auto; if (n.co === 'panel') { n.g.remove(n.m); A.stos += n.ile; A.pokaz(); } else { Narz.wez(n.g, null); if (n.m) { n.m.scale.setScalar(1); A.doloz(n.m, this.il++); } } n.m = null; n.co = ''; if (odl(n.x, n.z) < 30 && Snd.stuk) Snd.stuk(g.volOf(n.x, n.z, 34) * .8, g.panOf(n.x, n.z)); }
    rob(n, dt) {
      const C = this.C, A = this.auto; if (n.down || n.tum || n.wsi) return; if (n.fz === 'stoj') { C.postaw(n); if (!A || A.st !== 'stoi') { const cel = A ? Math.atan2(A.x - n.x, A.z - n.z) : C.h; C.kier(n, cel, dt, 3); g.pose(n, 0, Y(n.x, n.z), dt, (g.T + n.nr * 3) % 14 < 3 ? ['zegarek', 'rozciaga', 'mysli', 'use'][n.nr % 4] : null); return; }
        let best = null, bd = 1e9; const p = this.lok(n); for (const z of this.zad) { if (z.ok || z.kto || z.q && z.q.gdy && !z.q.gdy()) continue; const d = z.pr * 100 + Math.hypot(z.sa - p[0], z.sb - p[1]); if (d < bd) { bd = d; best = z; } } if (!best) { const q = this.przyAucie(n), e = Math.hypot(q[0] - p[0], q[1] - .9 - p[1]); if (e > .5) { C.idz(n, q[0], q[1] - .9, 1.4, dt, this.ruch(n, dt), .4); return; } C.kier(n, Math.atan2(A.x - n.x, A.z - n.z), dt, 4); g.pose(n, 0, Y(n.x, n.z), dt, g.T % 9 < 2 ? 'klaszcz' : null); return; }
        best.kto = n; n.z = undefined; n.zd1 = best; n.z = n.g.position.z; n.T = okolo(this.dom, p, [best.sa, best.sb]); n.wp = 0; n.fz = 'idzie'; return; }
      const z = n.zd1; if (n.fz === 'idzie') { if (this.trasa(n, n.T, 1.9, dt, this.ruch(n, dt))) { n.fz = 'zdejm'; n.S0 = { t: 0, i: 0 }; } }
      else if (n.fz === 'zdejm') { const p = this.lok(n); C.kier(n, C.h + Math.atan2(z.a - p[0], z.b - p[1]), dt, 9); const k = this.graj(n, 'podnies', dt, {}); if (n.S0.t > .55 && !n.co || k && !n.co) this.wez(n, z); if (k) { z.kto = null; n.T = [...okolo(this.dom, p, this.przyAucie(n))]; n.wp = 0; n.fz = 'niesie'; } }
      else if (n.fz === 'niesie') { if (!A || A.st !== 'stoi') return; if (this.trasa(n, n.T, 1.45, dt, this.ruch(n, dt))) { n.fz = 'kladzie'; n.S0 = { t: 0, i: 0 }; } }
      else if (n.fz === 'kladzie') { C.kier(n, C.h, dt, 9); const k = this.graj(n, 'poloz', dt, { h: 1.05, d: .9 }); if ((n.S0.t > .6 || k) && n.co) this.odloz(n); if (k) { Narz.daj(n.g, null); n.fz = 'stoj'; } }
    }
    // ---------- ogrodnik ----------
    ogrod() {
      const [ca, cb, ha, hb] = this.dom, W = this.W - 1.6, D = this.D - 1.4, P = []; for (let b = D - .6; b > -D; b -= 4.3) for (let a = -W + .8; a < W; a += 4.3) if (Math.abs(a - ca) > ha + 1 || Math.abs(b - cb) > hb + 1) P.push([a, b]); for (let b = this.D + 1.6; b < this.dr - 6; b += 3.6) P.push([.3, b]); const T = []; let c = [1.5, D]; while (P.length) { let k = 0, bd = 1e9; P.forEach((q, i) => { const d = Math.hypot(q[0] - c[0], (q[1] - c[1]) * 1.25); if (d < bd) { bd = d; k = i; } }); c = P.splice(k, 1)[0]; T.push(c); } this.tr = T; const s = this.st; s.t0 = s.t0 || 0; s.s = s.s || 0; for (let i = 0; i < Math.min(s.t0, T.length); i++) { const p = this.C.sw(...T[i]); this.traw && this.traw.rosnij(p[0], p[1], 4.4, 2); }
      this.rosM = this.ros.map((q, i) => i < s.s ? roslina(this.C, q) : null); if (s.t0 >= T.length && s.s >= this.ros.length) { this.ogOk = 1; this.traw && this.traw.calosc(0); return; } const p0 = T[Math.min(s.t0, T.length - 1)], n = this.C.osoba(p0[0], p0[1], 'Ogrodnik Tadek', { ...pick(PEOPLE.filter(p => !p.dress)), style: 'czapka', top: '#4f8a3a', leg: '#4b5560', vest: 0 }); n.lines = ['Tu będzie trawnik jak dywan.', 'Krzewy posadzone, teraz tylko podlewać.']; n.S0 = { t: 0, i: 0 }; n.fz = 'grab'; this.og = n;
    }
    grabi(dt) {
      const n = this.og, C = this.C, s = this.st; if (!n || this.ogOk || n.down || n.tum) return; const ruch = v => Narz.chodZ(n.u, n.g, 'grabie', dt, v); if (s.t0 < this.tr.length) { const q = this.tr[s.t0], p = C.sw(...q); if (n.fz === 'idz') { n.T ||= okolo(this.dom, this.lok(n), q); if (this.trasa(n, n.T, 1.7, dt, ruch)) { n.fz = 'grab'; n.S0 = { t: 0, i: 0 }; } } else { this.traw && this.traw.rosnij(p[0], p[1], 4.4, dt * 1.1); let k = 0; for (const e of Narz.graj(n.g, 'grab', n.S0, dt, {})) if (e === 'koniec') k = 1; C.postaw(n); if (k) { this.traw && this.traw.rosnij(p[0], p[1], 4.4, 1); s.t0++; n.S0 = { t: 0, i: 0 }; n.fz = 'idz'; n.T = null; } } return; }
      if (s.s < this.ros.length) { const q = this.ros[s.s]; if (n.fz !== 'sadzi') { Narz.daj(n.g, null); n.T ||= okolo(this.dom, this.lok(n), [q.a, q.b + .75]); if (this.trasa(n, n.T, 1.5, dt, v => moveHuman(n.u, dt, v, null))) { n.fz = 'sadzi'; n.cz = 0; } } else { n.cz += dt; C.kier(n, C.h + PI, dt, 8); g.pose(n, 0, Y(n.x, n.z), dt, 'kneel'); C.postaw(n); if (n.cz > .7 && !this.rosM[s.s]) { this.rosM[s.s] = roslina(C, q, .05); if (odl(n.x, n.z) < 30) Snd.dig && Snd.dig(); g.dust(...((p) => [p[0], Y(...p) + .1, p[1]])(C.sw(q.a, q.b)), '#8a6a45', 4, .5); } const m = this.rosM[s.s]; if (m) m.scale.setScalar(Math.min(1, m.scale.x + dt * 1.6)); if (n.cz > 1.7) { m && m.scale.setScalar(1); s.s++; n.fz = 'idz'; n.T = null; } } return; }
      this.ogOk = 1; this.traw && this.traw.calosc(0); n.fz = 'koniec';
    }
    // ---------- dźwig zabiera kontener ----------
    dzwig(dt) {
      const A = this.auto, B = this.bud; if (!this.hs) { this.hs = 'nad'; this.ht = 0; const p = this.C.sw(B.a, B.b); A.g.updateMatrixWorld(true); const m = still(kontener(this.C), Mat.inkFine), zw = still(memo('spZaw', () => { const k = new Kit(); for (const x of [-2.6, 2.6]) for (const z of [-1, 1]) { const l = Math.hypot(x, 1.25, z), v = new TH.Vector3(-x, 1.25, -z).normalize(), e = new TH.Euler().setFromQuaternion(new TH.Quaternion().setFromUnitVectors(GORA, v)); k.cyl('#2b2a30', .022, l, x / 2, 2.78 + .62, z / 2, { n: 4, f: 1, r: [e.x, e.y, e.z] }); } return k; }), null); m.add(zw); zw.visible = false; this.zaw = zw; this.km = m; this.kp = { a: B.a, b: B.b, y: 0, r: B.ry, y0: Y(...p) }; m.position.set(p[0], this.kp.y0, p[1]); m.rotation.y = this.C.h + B.ry; m.visible = false; S.add(m); A.ramie(0, 3.6, -.6); this.hk = [0, 3.6, -.6]; }
      this.ht += dt; const k = this.kp, C = this.C, w = (x, y, z) => { v1.set(x, y, z); A.g.worldToLocal(v1); return [v1.x, v1.y, v1.z]; }, dojdz = (T, v) => { const H = this.hk, d = Math.hypot(T[0] - H[0], T[1] - H[1], T[2] - H[2]), s = Math.min(d, v * dt); if (d > 1e-4) for (let i = 0; i < 3; i++) H[i] += (T[i] - H[i]) / d * s; A.ramie(...H); return d < .04; }, p = C.sw(k.a, k.b), ust = () => { const q = C.sw(k.a, k.b), y = k.y0 + k.y; this.km.position.set(q[0], y, q[1]); this.km.rotation.y = C.h + k.r; const t = w(q[0], y + 4.03, q[1]); this.hk = t; A.ramie(...t); };
      if (this.hs === 'nad') { const T = w(p[0], k.y0 + 4.03, p[1]); if (dojdz(this.ht < 1.6 ? [T[0] * .4, 5.2, T[2]] : T, 1.9)) { this.hs = 'zapina'; this.ht = 0; } }
      else if (this.hs === 'zapina') { if (this.ht > 1.6 && !this.zaw.visible) { this.zaw.visible = true; this.km.visible = true; B.zdejmij(); Snd.stuk && Snd.stuk(g.volOf(p[0], p[1], 40), g.panOf(p[0], p[1])); } if (this.ht > 2.4) { this.hs = 'gora'; this.ht = 0; } }
      else { const na = [A.cel + 1.45, A.bok], yp = A.g.position.y + 1.06 - k.y0; if (this.hs === 'gora') { k.y = Math.min(2.7, k.y + dt * .75); ust(); if (k.y >= 2.7) this.hs = 'niesie'; } else if (this.hs === 'niesie') { const d = Math.hypot(na[0] - k.a, na[1] - k.b), s = Math.min(d, dt * 1.15 * Math.min(1, .25 + d)); if (d > 1e-3) { k.a += (na[0] - k.a) / d * s; k.b += (na[1] - k.b) / d * s; } const e = obw(PI - k.r); k.r += cl(e, -dt * .35, dt * .35); ust(); if (d < .02 && Math.abs(e) < .02) this.hs = 'dol'; } else if (this.hs === 'dol') { k.y = Math.max(yp, k.y - dt * .6); ust(); if (k.y <= yp) { this.hs = 'odpina'; this.ht = 0; A.g.attach(this.km); Snd.stuk && Snd.stuk(g.volOf(A.x, A.z, 40), g.panOf(A.x, A.z)); } } else if (this.hs === 'odpina') { if (this.ht > 1.3) { this.zaw.visible = false; this.hs = 'sklada'; this.ht = 0; } } else if (this.hs === 'sklada') { if (dojdz([0, 4.4, 1.2], 2.2)) { A.zloz(); this.hs = 'gotowe'; } } }
      return this.hs === 'gotowe';
    }
    // ---------- przebieg ----------
    tick(dt) {
      this.t += dt; this.grabi(dt); for (const n of this.os) this.rob(n, dt); const A = this.auto; if (A) A.tick(dt); const wsz = this.zad.every(z => z.ok) && this.os.every(n => !n.co);
      if (!A) { if (this.t < 2) return; if (this.wyszli) { if (this.ogOk) this.koniec(); return; } if (!this.zad.every(z => z.ok)) { this.kurs = 1; this.noweAuto(4); } else if (this.bud && !this.st.k) { this.kurs = 2; this.noweAuto(this.bud.a + 2.1); } else this.odejscie(dt); return; }
      if (A.st === 'stoi') { if (this.kurs === 1) { if (wsz && this.os.every(n => n.fz === 'stoj') && (this.cz = (this.cz || 0) + dt) > 2.5) { this.cz = 0; A.st = 'odjazd'; this.zmiana && this.zmiana(); } } else { if (!this.st.k) { if (this.kto) this.kto.prow = { x: this.C.sw(this.bud.a, this.bud.b)[0], z: this.C.sw(this.bud.a, this.bud.b)[1], st: 'cofa' }; if (this.dzwig(dt)) { if (this.kto) this.kto.prow = null; this.st.k = 1; this.zmiana && this.zmiana(); } } else this.odejscie(dt); } }
      else if (A.st === 'koniec') { A.usun(); this.auto = null; this.C.wyw = null; this.t = 0; }
    }
    noweAuto(cel) { this.auto = new Auto(this.C, this.dr, this.D, cel, 1); this.auto.tik = () => { }; this.C.wyw = this.auto; if (this.kurs === 1) { this.auto.stos = [...this.st.r.slice(0, this.plot.L.length)].filter(c => c === '1').length; this.auto.pokaz(); } }
    // dwóch jedzie ciężarówką, reszta idzie do domu pieszo; ogrodnik kończy swoje
    pusc(n) { const C = this.C; Narz.daj(n.g, null); if (n.rf && C.R) { const j = C.R.indexOf(n.rf); if (j >= 0) C.R.splice(j, 1); } const i = C.L.indexOf(n); if (i >= 0) C.L.splice(i, 1); n.stoiTu = 0; n.yb = undefined; if (!n.lines || !n.lines.length) n.lines = ['Robota skończona, idę do domu.']; g.npcs.push(n); if (typeof Wozy !== 'undefined') Wozy.oddaj(n); }
    odejscie(dt) {
      const A = this.auto, C = this.C; if (!this.wych) { this.wych = 1; this.jada = A ? this.os.slice(0, 2) : []; for (const n of [...this.os, this.kto]) if (n && !this.jada.includes(n)) this.pusc(n); this.os = this.jada; this.kto = null; this.cz = 0; }
      this.cz += dt; if (A && this.jada.length) { const n = this.jada[0]; if (!n.wsi) { const M = Wsiad.miejsce(A.g, n.g, -1) || { x: A.x, z: A.z }, q = this.lok(M); if (C.idz(n, q[0], q[1], 1.5, dt, v => moveHuman(n.u, dt, v, null), .3) || this.cz > 14) { this.cz = 0; const po = () => { S.remove(n.g); const i = C.L.indexOf(n); if (i >= 0) C.L.splice(i, 1); this.jada.shift(); this.cz = 0; }; n.wsi = Wsiad.wsiada(A.g, n.g, { st: -1, bieg: 1.8, gotowe: po }) || 0; if (!n.wsi) po(); } } return; }
      this.wyszli = 1; if (A && A.st === 'stoi') A.st = 'odjazd';
    }
    koniec() { if (this.konc) return; this.konc = 1; for (const n of [...this.os, this.og]) if (n && !n.wsi) this.pusc(n); this.os = []; this.og = null; if (this.km) S.remove(this.km); this.po && this.po(); }
    usun() { if (this.auto) this.auto.usun(); if (this.km) S.remove(this.km); for (const n of [...this.os, this.og]) if (n) S.remove(n.g); }
  }
  // reszta pracy zrobiona pod nieobecność gracza: ile rzeczy zniknęło przez podaną liczbę minut gry
  function bez(st, ile, ros, min) { let n = Math.floor(min / 7); const r = (st.r || '').padEnd(ile, '0').split(''); for (let i = r.length - 1; i >= 0 && n > 0; i--) if (r[i] === '0') { r[i] = '1'; n--; } st.r = r.join(''); if (n > 0) st.k = 1; st.t0 = (st.t0 || 0) + Math.floor(min / 9); if (st.t0 > 40) st.s = Math.min(ros, (st.s || 0) + Math.floor(min / 25)); return st; }
  return { init(G) { g = G; you = G.you; S = G.S; K = Life.kit; }, plot, trawnik, roslina, okolo, Ekipa, Auto, bez, kontener };
})();
