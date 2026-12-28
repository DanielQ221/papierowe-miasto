// Leczenie: lekarze, pielęgniarki i ratownicy naprawdę zajmują się pacjentem. Dłonie sięgają do konkretnego miejsca na ciele
// (kolano, nadgarstek, klatka, czoło), w ręku jest właściwy sprzęt, a droga do łóżka prowadzi dookoła mebli.
const Leczenie = (() => {
  let g = null, you = null; const PI = Math.PI, cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), V = () => new TH.Vector3(), a = V(), b = V(), c = V(), gl = k => k * k * (3 - 2 * k);
  // ---------- sprzęt ----------
  const SP = {
    stetoskop: k => { k.cyl('#c3ced6', .06, .03, 0, 0, 0, { n: 14 }); k.cyl('#2f3a55', .066, .012, 0, .02, 0, { n: 14 }); k.cap('#2f3a55', .014, .014, .3, 0, .32, .07, { r: [.25, 0, 0], n: 6 }); },
    slowka: k => { k.add(G3.ring(.1, PI * 1.25, 14), '#2f3a55', 0, -.05, 0, { s: [.2, .3, .2], r: [.3, 0, PI * .875] }); k.cap('#2f3a55', .014, .014, .22, 0, -.34, .06, { n: 6, r: [-.2, 0, 0] }); },
    mankiet: k => { k.cyl('#3f6fa8', .17, .24, 0, 0, 0, { n: 16 }); k.cyl('#2f4f7a', .175, .05, 0, .1, 0, { n: 16 }); k.rb('#d9e6ee', .1, .1, .03, .02, .02, 0, .17); },
    gruszka: k => { k.ball('#2b2f36', [.055, .08, .055], 0, 0, 0, { n: 10 }); k.cap('#2b2f36', .012, .012, .2, 0, .14, 0, { n: 5 }); k.cyl('#e8eef4', .05, .03, 0, -.12, .03, { r: [PI / 2, 0, 0], n: 14 }); },
    termometr: k => { k.rb('#ffffff', .07, .07, .22, .025, 0, 0, 0); k.rb('#5ec8f2', .045, .02, .08, .008, 0, .04, -.03); k.cyl('#c3ced6', .025, .03, 0, 0, .12, { r: [PI / 2, 0, 0], n: 10 }); },
    latarka: k => { k.cyl('#c3ced6', .018, .2, 0, 0, 0, { n: 8 }); k.cyl('#fff3b8', .022, .02, 0, -.11, 0, { n: 8 }); },
    wacik: k => { k.cap('#c3ced6', .008, .008, .2, .012, .11, 0, { n: 5, r: [0, 0, .06] }); k.cap('#c3ced6', .008, .008, .2, -.012, .11, 0, { n: 5, r: [0, 0, -.06] }); k.ball('#ffffff', .042, 0, -.01, 0, { n: 8 }); },
    miska: k => { k.cyl('#c3ced6', .13, .06, 0, 0, 0, { t: 1.25, n: 18 }); k.cyl('#8fd3ff', .125, .02, 0, .03, 0, { n: 18 }); },
    rolka: k => { k.cyl('#fdfbf4', .06, .1, 0, 0, 0, { n: 14, r: [0, 0, PI / 2] }); k.cyl('#e8dfcc', .022, .105, 0, 0, 0, { n: 10, r: [0, 0, PI / 2] }); },
    opatrunek: k => { k.cyl('#fdfbf4', .165, .3, 0, 0, 0, { n: 16 }); for (let i = 0; i < 5; i++) k.add(G3.ring(.025, 2 * PI, 16), '#e6dcc6', 0, -.12 + i * .06, 0, { r: [PI / 2 + .12, 0, 0], s: [.168, .168, .3] }); },
    plaster: k => { k.rb('#f7c9a0', .2, .02, .08, .01, 0, 0, 0); k.rb('#fbe3cb', .07, .024, .08, .008, 0, 0, 0); },
    tabliczka: k => { k.rb('#a9744c', .3, .4, .02, .01, 0, 0, 0); k.rb('#ffffff', .26, .33, .012, .004, 0, -.02, .012); k.rb('#c3ced6', .12, .04, .03, .01, 0, .19, .015); for (let i = 0; i < 6; i++) k.box('#8f9aa6', .2 - i % 3 * .03, .012, .004, -.01, .1 - i * .045, .02); },
    dlugopis: k => { k.cap('#2f56a8', .01, .008, .14, 0, .06, 0, { n: 5, r: [.35, 0, .2] }); },
    klisza: k => { k.rb('#14202e', .42, .54, .015, .01, 0, 0, 0); k.cap('#d9ecf5', .04, .03, .16, -.02, .13, .01, { n: 7 }); k.cap('#d9ecf5', .03, .035, .16, .01, -.13, .01, { n: 7 }); k.ball('#eef8ff', [.055, .045, .012], 0, 0, .012, { n: 9 }); },
    kubek: k => { k.cyl('#ff8f80', .06, .12, 0, 0, 0, { n: 14 }); k.cyl('#a9744c', .054, .01, 0, .058, 0, { n: 14 }); k.add(G3.ring(.2, PI, 10), '#ff8f80', .06, 0, 0, { s: .035, r: [0, 0, -PI / 2] }); },
    maska: k => { k.cyl('#dff3fb', .085, .1, 0, 0, 0, { t: .6, n: 14 }); k.add(G3.ring(.16, 2 * PI, 14), '#8fd3ff', 0, -.05, 0, { r: [PI / 2, 0, 0], s: .085 }); },
    worek: k => { k.ball('#8fd3ff', [.09, .09, .16], 0, 0, 0, { n: 12 }); k.cyl('#e8eef4', .03, .08, 0, 0, .18, { r: [PI / 2, 0, 0], n: 10 }); },
    pilot: k => { k.rb('#e8eef4', .07, .14, .03, .015, 0, 0, 0); k.ball('#f2495c', .016, 0, .03, .02, { n: 7 }); },
  };
  const uzyte = new Set(); function rzecz(n, k) { const M = n.sprz ||= {}; if (!M[k]) { M[k] = still(memo('lek_' + k, () => { const q = new Kit(); SP[k](q); return q; }), Mat.inkFine); } const m = M[k]; if (!m.parent) (n.g.parent || g.S).add(m); m.visible = true; m.userData.t = n.klatka; uzyte.add(n); return m; }
  const sprzatnij = n => { for (const k in n.sprz || {}) { const m = n.sprz[k]; m.parent && m.parent.remove(m); } n.sprz = null; n.dl = null; uzyte.delete(n); };

  // ---------- miejsca na ciele pacjenta ----------
  const CZ = { kolanoL: [8, 0, 0, .13], kolanoP: [10, 0, 0, .13], kostkaL: [8, 0, -.42, .02], kostkaP: [10, 0, -.42, .02], klatka: [1, 0, .62, .32], brzuch: [1, 0, .22, .33], czolo: [2, 0, .62, .5], usta: [2, 0, .2, .52], glowa: [2, 0, .5, .3], skron: [2, .45, .45, .25], ramieL: [3, .06, -.22, .1], ramieP: [5, -.06, -.22, .1], nadgL: [4, .02, -.36, .05], nadgP: [6, -.02, -.36, .05], barkL: [3, 0, .05, .14], barkP: [5, 0, .05, .14] };
  const miejsce = (P, k, o = V()) => { const [i, x, y, z] = CZ[k]; const B = P.u.bones[i]; B.updateWorldMatrix(true, false); return B.localToWorld(o.set(x, y, z)); };

  // ---------- ręce ----------
  // L i R to cele dłoni w świecie, wychyl: pochylenie tułowia, glo: [skłon, skręt] głowy
  function rece(n, dt, L, R, wychyl = .3, glo = [.35, 0], bok = 0) {
    const B = n.u.bones, D = n.dl ||= { l: V().copy(L), r: V().copy(R), w: 0, h: [0, 0], b: 0, nowe: 1 }; n.g.updateWorldMatrix(true, false); if (D.nowe) { D.nowe = 0; for (const [q, s] of [[D.l, 1], [D.r, -1]]) n.g.localToWorld(q.set(s * .5, 1.35, .25)); } const k = 1 - Math.exp(-dt * 8.5); D.l.lerp(L, k); D.r.lerp(R, k); D.w += (wychyl - D.w) * (1 - Math.exp(-dt * 5)); D.h[0] += (glo[0] - D.h[0]) * (1 - Math.exp(-dt * 5)); D.h[1] += (glo[1] - D.h[1]) * (1 - Math.exp(-dt * 5)); D.b += (bok - D.b) * (1 - Math.exp(-dt * 5));
    B[1].rotation.set(D.w, D.b, 0); B[2].rotation.set(D.h[0], D.h[1], 0); a.copy(D.l); n.g.worldToLocal(a); reach(B, 3, a.x, a.y, a.z, 1, .45); b.copy(D.r); n.g.worldToLocal(b); reach(B, 5, b.x, b.y, b.z, 1, .45); return D;
  }
  // punkt przed postacią: w bok (lewa +), w górę, do przodu
  const przed = (n, x, y, z, o = V()) => { n.g.updateWorldMatrix(true, false); return n.g.localToWorld(o.set(x, y, z)); };
  const trzymaj = (n, k, p, rx = 0, ry = 0, rz = 0) => { const m = rzecz(n, k); m.position.copy(p); m.rotation.set(rx, n.g.rotation.y + ry, rz, 'YXZ'); return m; };
  const l1 = V(), r1 = V(), t1 = V(), t2 = V();

  // ---------- czynności: (n lekarz, P pacjent, t czas, dt) ----------
  const CO = {
    osluchuje(n, P, t, dt) { const L = [[0, .06], [.13, -.02], [-.12, .1], [.04, -.16]], i = t / 1.5 | 0, q = L[i % 4], f = t / 1.5 % 1; miejsce(P, 'klatka', r1); t1.set(0, 0, 0); P.u.bones[1].localToWorld(t1.set(q[0], .62 + q[1], .32)); r1.copy(t1); r1.y += .05 + (f < .3 ? Math.sin(f / .3 * PI) * .12 : 0); przed(n, .16, 1.5, .34, l1); if (t % 6 > 4.6) l1.copy(miejsce(P, 'barkL', t2)).y += .08; rece(n, dt, l1, r1, .42, [.3 + Math.sin(t * 1.2) * .06, .22]); trzymaj(n, 'stetoskop', n.dl.r); const h = n.u.bones[2]; h.updateWorldMatrix(true, false); const s = rzecz(n, 'slowka'); h.localToWorld(s.position.set(0, .05, .28)); s.rotation.set(.35, n.g.rotation.y, 0, 'YXZ'); if (f < dt / 1.5 && t > 1) Snd.click(); },
    cisnienie(n, P, t, dt) { const m = rzecz(n, 'mankiet'), st = n.strona || 'L'; miejsce(P, 'ramie' + st, t1); const B = P.u.bones[st === 'L' ? 3 : 5]; m.position.copy(t1); B.getWorldQuaternion(m.quaternion); m.visible = t > .9; const pom = Math.sin(t * 7.5), np = t > 2.2 && t < 5.6; m.scale.setScalar(1 + (np ? (t - 2.2) * .035 : t >= 5.6 ? Math.max(0, .12 - (t - 5.6) * .08) : 0)); if (t < 2.2) { l1.copy(t1); l1.y += .06; r1.copy(t1); r1.y += .02 + Math.sin(t * 6) * .04; r1.x += Math.cos(t * 6) * .1; r1.z += Math.sin(t * 6) * .1; rece(n, dt, l1, r1, .45, [.42, 0]); return; } l1.copy(miejsce(P, 'nadg' + st, t2)); l1.y += .05; przed(n, -.22, 1.38 + (np ? pom * .015 : 0), .42, r1); rece(n, dt, l1, r1, .3, [.45, -.2]); const q = trzymaj(n, 'gruszka', n.dl.r, 0, 0, .2); q.scale.setScalar(np ? 1 - Math.max(0, pom) * .2 : 1); if (np && pom > .95 && (n.pT = (n.pT || 0) - dt) < 0) { n.pT = .4; Snd.sapie ? Snd.sapie() : Snd.click(); } if (t > 5.6 && !n.pip) { n.pip = 1; Snd.beep(); } if (t < .2) n.pip = 0; },
    zginaKolano(n, P, t, dt) { const w = gl(cl(Math.min(t / 1.2, 1), 0, 1)) * (.55 + Math.sin(t * 1.5) * .45); P.u.noga = Math.max(.02, w); miejsce(P, 'kolanoL', r1); r1.y += .07; r1.x += Math.sin(t * 2.2) * .05; miejsce(P, 'kostkaL', l1); l1.y -= .02; const x = n.glowaL ? 1 : 0; rece(n, dt, x ? r1 : l1, x ? l1 : r1, .5, [.4, Math.sin(t * .7) * .12]); },
    uciska(n, P, t, dt) { P.u.noga = .3; miejsce(P, 'kolanoL', r1); const q = Math.sin(t * 3.4); r1.y += .1 - Math.max(0, q) * .05; r1.z += Math.sin(t * .85) * .08; l1.copy(r1); l1.z += .13; l1.y -= .05; rece(n, dt, l1, r1, .5, [.38, 0]); if (q > .97) P.u.bol = .4; },
    termometr(n, P, t, dt) { miejsce(P, 'czolo', t1); if (t < 3) { r1.copy(t1); r1.y += .16 - Math.min(1, t) * .06; miejsce(P, 'skron', l1); l1.y += .06; rece(n, dt, l1, r1, .42, [.38, 0]); const m = trzymaj(n, 'termometr', n.dl.r, PI / 2); m.position.y += .02; if (t > 2.6 && !n.pip) { n.pip = 1; Snd.beep(); } } else { n.pip = 0; przed(n, -.12, 1.72, .5, r1); przed(n, .3, 1.35, .3, l1); rece(n, dt, l1, r1, .08, [.2 + Math.max(0, Math.sin(t * 5)) * .12, -.15]); trzymaj(n, 'termometr', n.dl.r, .9, .4); } },
    latarka(n, P, t, dt) { miejsce(P, 'czolo', t1); const q = Math.sin(t * 2.4); r1.copy(t1); r1.y += .24; r1.x += q * .16; miejsce(P, 'skron', l1); l1.y += .1; rece(n, dt, l1, r1, .5, [.42, q * .1]); const m = trzymaj(n, 'latarka', n.dl.r, 0, 0, q * .35); void m; if (P.u.bones[11]) { P.u.wzrok = q; } if (Math.random() < dt * 9) g.puff.add(t1.x + q * .1, t1.y + .02, t1.z, { s: .2, life: .18, c: '#fff6c8', k: 2, a: .6 }); },
    przemywa(n, P, t, dt) { P.u.noga = .32; miejsce(P, 'kolanoL', t1); const f = t % 2.6; if (f < 1.9) { r1.copy(t1); r1.x += Math.cos(t * 5) * .05; r1.z += Math.sin(t * 5) * .06; r1.y += .1 + Math.abs(Math.sin(t * 5)) * .03; } else { r1.copy(n.dl ? n.dl.l : t1); r1.y += .14; } l1.copy(t1); l1.x += (n.x - t1.x) * .42; l1.z += .22; l1.y += .12; rece(n, dt, l1, r1, .46, [.42, 0]); trzymaj(n, 'miska', n.dl.l); trzymaj(n, 'wacik', n.dl.r); if (f < 1.9 && Math.random() < dt * 5) g.puff.add(t1.x + rnd(-.08, .08), t1.y + .08, t1.z + rnd(-.08, .08), { s: rnd(.04, .09), vy: .25, life: .7, c: '#ffffff' }); if (f > 1.9 && f - dt <= 1.9) Snd.click(); },
    bandazuje(n, P, t, dt) { P.u.noga = .5; miejsce(P, 'kolanoL', t1); const B = P.u.bones[8], k = cl(t / 6.2, 0, 1), an = t * 5.2, o = rzecz(P, 'opatrunek'); B.updateWorldMatrix(true, false); B.localToWorld(o.position.set(0, -.02, .02)); B.getWorldQuaternion(o.quaternion); o.scale.set(.9 + k * .2, .15 + k * .85, .9 + k * .2).multiplyScalar(.84); P.opat = o; if (t < 6.2) { B.localToWorld(r1.set(Math.sin(an) * .24, .1 - k * .22, Math.cos(an) * .24)); miejsce(P, 'kostkaL', l1); l1.y -= .03; if (Math.sin(an) > .55) B.localToWorld(l1.set(.2, -.1, -.2)); rece(n, dt, l1, r1, .5, [.44, 0]); trzymaj(n, 'rolka', n.dl.r, 0, an * .2); } else { l1.copy(t1); l1.y += .06; r1.copy(t1); r1.y += .07; r1.z += .08; const q = Math.abs(Math.sin(t * 4)) * .04; r1.y += q; rece(n, dt, l1, r1, .44, [.4, 0]); } },
    plaster(n, P, t, dt) { P.u.noga = .3; miejsce(P, 'kolanoL', t1); const d = t < 1.4; if (d) { przed(n, .12, 1.45, .45, l1); przed(n, -.12, 1.45, .45, r1); } else { l1.copy(t1); l1.y += .09; l1.x += .05; r1.copy(t1); r1.y += .09 + (t > 2.4 ? Math.abs(Math.sin(t * 6)) * .05 : 0); r1.x -= .05; } const D = rece(n, dt, l1, r1, d ? .15 : .48, [.4, 0]); if (t < 2.4) trzymaj(n, 'plaster', t2.copy(D.l).add(D.r).multiplyScalar(.5)); },
    notuje(n, P, t, dt) { przed(n, .14, 1.36, .34, l1); const pisz = t % 3.4 < 2.3; if (pisz) { przed(n, -.02 + Math.sin(t * 9) * .035 + (t % 1.1) * .06 - .03, 1.42 - (t % 3.4) * .03 + Math.sin(t * 17) * .008, .42, r1); } else przed(n, -.2, 1.5, .36, r1); const D = rece(n, dt, l1, r1, .06, pisz ? [.5, .05] : [.12, Math.sin(t) * .1]); const m = trzymaj(n, 'tabliczka', D.l, -.95); m.position.y += .05; m.translateY(.08); trzymaj(n, 'dlugopis', D.r); },
    klisza(n, P, t, dt) { const pok = t > 3.4; przed(n, .24, pok ? 1.55 : 1.95, .5, l1); if (pok) { przed(n, .02 + Math.sin(t * 2.2) * .07, 1.62 + Math.sin(t * 1.6) * .1, .52, r1); } else przed(n, -.2, 1.95, .5, r1); const D = rece(n, dt, l1, r1, pok ? .1 : -.08, pok ? [.1, Math.sin(t * 1.3) * .15] : [-.3, 0]); const m = trzymaj(n, 'klisza', t2.copy(D.l)); m.rotation.set(pok ? -.15 : .3, n.g.rotation.y + (pok ? PI : 0), 0, 'YXZ'); m.translateX(pok ? .2 : -.2); },
    tlumaczy(n, P, t, dt) { const s = Math.sin; P = P && P.u ? P : null; przed(n, .34 + s(t * 1.7) * .08, 1.36 + s(t * 2.3) * .14, .4 + s(t * 1.1) * .06, l1); przed(n, -.32 - s(t * 1.9 + 1) * .1, 1.42 + s(t * 2.7 + 2) * .16, .42 + s(t * 1.4) * .08, r1); if (P && t % 5 > 3.6) { miejsce(P, 'barkL', t1); if (Math.hypot(t1.x - n.x, t1.z - n.z) < 1.5) { r1.copy(t1); r1.y += .08; } } rece(n, dt, l1, r1, .12, [.14 + s(t * 4) * .05, s(t * .9) * .14]); },
    kubek(n, P, t, dt) { miejsce(P, 'usta', t1); const k = gl(cl((t - .8) / 1.4, 0, 1)) * (1 - gl(cl((t - 4.2) / 1, 0, 1))); przed(n, -.2, 1.4, .42, r1); t2.copy(t1); t2.y += .13; r1.lerp(t2, k); miejsce(P, 'glowa', l1); l1.y -= .05; if (k < .3) przed(n, .3, 1.3, .3, l1); rece(n, dt, l1, r1, .2 + k * .25, [.35, 0]); P.u.pije = k; trzymaj(n, 'kubek', n.dl.r, k * .7); if (Math.random() < dt * 3 && k < .5) g.puff.add(n.dl.r.x, n.dl.r.y + .12, n.dl.r.z, { s: .08, grow: .15, vy: .4, life: .9, c: '#ffffff', a: .4, k: -1 }); },
    poprawia(n, P, t, dt) { const q = n.lozko || { x: n.x, z: n.z }; t1.set(q.x + Math.sin(t * 2) * .25, 1.02, q.z - .95 + Math.cos(t * 1.4) * .12); l1.copy(t1); l1.x += .2; r1.copy(t1); r1.x -= .2; l1.y += Math.max(0, Math.sin(t * 6)) * .08; r1.y += Math.max(0, -Math.sin(t * 6)) * .08; rece(n, dt, l1, r1, .5, [.35, 0]); },
    pilot(n, P, t, dt) { przed(n, .1, 1.4, .36, l1); przed(n, -.06, 1.45, .4, r1); r1.y += Math.max(0, Math.sin(t * 3)) * .03; rece(n, dt, l1, r1, .05, [.15, Math.sin(t * .8) * .2]); trzymaj(n, 'pilot', n.dl.l, -.6); },
    bierze(n, P, t, dt) { const s = Math.sin; przed(n, .2 + s(t * 2.1) * .1, 1.32 + Math.max(0, s(t * 3)) * .1, .58, l1); przed(n, -.2 + s(t * 2.6 + 1) * .12, 1.32 + Math.max(0, s(t * 3 + 2)) * .14, .58, r1); rece(n, dt, l1, r1, .28, [.42, s(t * 1.3) * .15]); if (t % 1.4 < dt) Snd.click(); },
    myje(n, P, t, dt) { const s = Math.sin(t * 8) * .05; przed(n, .06, 1.26 + s, .55 + s, l1); przed(n, -.06, 1.26 - s, .55 - s, r1); rece(n, dt, l1, r1, .28, [.4, 0]); if (Math.random() < dt * 10) g.puff.add(n.dl.l.x + rnd(-.1, .1), n.dl.l.y, n.dl.l.z + rnd(-.1, .1), { s: rnd(.04, .1), vy: .1, life: .6, c: '#eafaff' }); if (t % 1.2 < dt) Snd.wash && Snd.wash(); },
    // na ulicy, na kolanach
    puls(n, P, t, dt) { const st = n.strona || 'L'; miejsce(P, 'nadg' + st, l1); l1.y += .05; const zeg = t % 4 > 1.6 && t % 4 < 3; if (zeg) przed(n, .02, 1.2, .3, r1); else { miejsce(P, 'nadg' + st, r1); r1.y += .1; r1.z += .06; } rece(n, dt, l1, r1, .5, zeg ? [.55, .2] : [.45, 0]); },
    tlen(n, P, t, dt) { miejsce(P, 'usta', t1); l1.copy(t1); l1.y += .1; r1.copy(t1); r1.y += .3 - Math.max(0, Math.sin(t * 2.6)) * .04; const m = trzymaj(n, 'maska', t1); m.rotation.set(0, 0, 0); m.position.y += .05; const w = trzymaj(n, 'worek', t2.copy(t1).setY(t1.y + .24)); const s = 1 - Math.max(0, Math.sin(t * 2.6)) * .3; w.scale.set(s, s, 1); rece(n, dt, l1, r1, .5, [.4, 0]); if (Math.sin(t * 2.6) > .97 && (n.pT = (n.pT || 0) - dt) < 0) { n.pT = 1; Snd.sapie && Snd.sapie(); } },
    uciskaKlatke(n, P, t, dt) { miejsce(P, 'klatka', t1); const q = Math.sin(t * 11) * .05, pr = t % 7 > 5.4; if (pr) { miejsce(P, 'usta', l1); l1.y += .1; miejsce(P, 'nadgL', r1); r1.y += .05; rece(n, dt, l1, r1, .55, [.5, .3]); return; } l1.copy(t1); l1.y += .1 + q; r1.copy(t1); r1.y += .15 + q; P.u.bones[1].scale.z = 1 - Math.max(0, -q) * 1.4; rece(n, dt, l1, r1, .55 - q * 1.5, [.35, 0]); },
  };
  const DLUGO = { osluchuje: 6.2, cisnienie: 7.4, zginaKolano: 6, uciska: 4, termometr: 4.6, latarka: 4.6, przemywa: 6.6, bandazuje: 7.2, plaster: 3.6, notuje: 6.5, klisza: 6.4, tlumaczy: 5.5, kubek: 5.4, poprawia: 5, pilot: 6, bierze: 3.6, myje: 5 };

  // ---------- chodzenie: dookoła mebli i ludzi ----------
  const R = .3; function idz(n, x, z, dt, v = 1.75) {
    const q = Math.hypot(x - n.x, z - n.z); if (q < .07) { n.tr = null; n.vv = 0; return true; } if (!n.tr || n.tr.x !== x || n.tr.z !== z || (n.trT = (n.trT || 0) - dt) < 0) { n.trT = 1.1; const S = 2, w = (a, b) => Inn.free(a / S, b / S, R); const P = Silnik.droga.szukaj(n.x * S, n.z * S, x * S, z * S, w, 24, 1500); n.tr = { x, z, P: P && P.length ? P.map(p => [p[0] / S, p[1] / S]) : [[x, z]] }; n.tr.P[n.tr.P.length - 1] = [x, z]; }
    const P = n.tr.P; while (P.length > 1 && Math.hypot(P[0][0] - n.x, P[0][1] - n.z) < .22) P.shift(); const dx = P[0][0] - n.x, dz = P[0][1] - n.z, d = Math.hypot(dx, dz) || .001, h = Math.atan2(dx, dz); n.vv = Math.min(v, (n.vv || 0) + dt * 5, .5 + q * 2.4); n.h += angD(h, n.h) * Math.min(1, dt * 9); const k = Math.min(d, n.vv * dt * Math.max(.25, Math.cos(angD(h, n.h)))), p = Inn.push(n.x + dx / d * k, n.z + dz / d * k, R - .02, n); n.x = p[0]; n.z = p[1];
    for (const o of Inn.folk) if (o !== n && !o.bed) { const e = Math.hypot(o.x - n.x, o.z - n.z); if (e < .78 && e > .01) { const s = (.78 - e) / e * .5, r = Inn.push(n.x + (n.x - o.x) * s + dz / d * .012, n.z + (n.z - o.z) * s - dx / d * .012, R - .02, n); n.x = r[0]; n.z = r[1]; } } return false;
  }
  // jedna klatka pracy osoby w pokoju: dojście, obrót do pacjenta, czynność. plan: { x, z, do: 'nazwa', P, h }
  function pracuj(n, plan, dt) {
    const u = n.u; n.klatka = (n.klatka || 0) + 1; for (const k in n.sprz || {}) if (k !== 'opatrunek') n.sprz[k].visible = false; n.g.position.set(n.x, 0, n.z); n.g.rotation.set(0, n.h, 0);
    if (n.plan !== plan) { n.plan = plan; n.cz = 0; n.dl = null; } if (!n.cz && !idz(n, plan.x, plan.z, dt)) { n.g.position.set(n.x, 0, n.z); n.g.rotation.y = n.h; moveHuman(u, dt, n.vv || 0, plan.nosi ? 'carry' : null); return false; }
    const P = plan.P, t = P && P.u ? miejsce(P, plan.na || 'klatka', c) : null, h = plan.h ?? (t ? Math.atan2(t.x - n.x, t.z - n.z) : n.h), k = angD(h, n.h); n.h += k * Math.min(1, dt * 7); n.g.rotation.y = n.h; if (Math.abs(k) > .5 && !n.cz) { moveHuman(u, dt, .6, null); return false; }
    moveHuman(u, dt, 0, null); n.cz += dt; if (CO[plan.do]) CO[plan.do](n, P, n.cz, dt); return n.cz >= (plan.ile || DLUGO[plan.do] || 5);
  }

  // ---------- zabieg gracza ----------
  // d: lekarz, p: pielęgniarka; każdy krok trwa, aż lekarz skończy swoją czynność
  const X = 1.13, KROKI = [
    { say: 'Doktor Karol osłuchuje serce i płuca, a pielęgniarka Ola mierzy ciśnienie.', d: { x: X, z: -.42, do: 'osluchuje', ile: 7.4 }, p: { x: -X, z: -.35, do: 'cisnienie', na: 'ramieL' } },
    { say: 'Doktor bada kolano: delikatnie zgina i prostuje nogę.', d: { x: X, z: .75, do: 'zginaKolano', na: 'kolanoL', ile: 6.5 }, p: { x: -X, z: -.95, do: 'termometr', na: 'czolo', ile: 5.5 }, bol: 1 },
    { say: 'Prześwietlenie. Leż spokojnie, aparat robi zdjęcie kości.', d: { x: 4.1, z: -1.6, do: 'notuje', ile: 7, h: -PI / 2 }, p: { x: -4.6, z: 2.6, do: 'pilot', ile: 9, na: 'kolanoL' }, rtg: 1 },
    { say: 'Na zdjęciu widać, że kość jest cała. To tylko stłuczenie!', d: { x: X, z: -.2, do: 'klisza', na: 'klatka' }, p: { x: 2.1, z: 1.75, do: 'bierze', h: PI * .72, ile: 6 }, snd: 'win' },
    { say: 'Doktor przemywa kolano. Trochę szczypie, ale zaraz przestanie.', d: { x: X, z: .7, do: 'przemywa', na: 'kolanoL' }, p: { x: -X, z: -.85, do: 'tlumaczy', na: 'barkL', ile: 6 }, bol: 1 },
    { say: 'Teraz bandaż. Pielęgniarka trzyma nogę, a doktor owija kolano.', d: { x: X, z: .75, do: 'bandazuje', na: 'kolanoL' }, p: { x: -X, z: .95, do: 'uciska', na: 'kostkaL', ile: 7 } },
    { say: 'Kubek ciepłej herbaty na koniec. Świetnie sobie radzisz!', d: { x: X, z: -.1, do: 'tlumaczy', na: 'klatka', ile: 6.2 }, p: { x: -X, z: -.95, do: 'kubek', na: 'usta' } },
  ];
  function zabieg(w, dt) {
    const [doc, nur] = Inn.folk; if (!doc || !nur || !g.hero) return true; const P = w.P ||= { u: g.hero.u, g: g.hero.g, x: you.x, z: you.z }; P.klatka = 1; if (!w.d) { w.i = 0; w.nowy = 1; } const s = KROKI[w.i]; if (!s) return true; if (w.nowy) { w.nowy = 0; g.say(s.say, 5600); if (s.snd && Snd[s.snd]) Snd[s.snd](); Glosy.mow(doc, 'lekarz', { dialog: 1 }); w.d = { ...s.d, P }; w.p = { ...s.p, P }; w.dk = w.pk = 0; doc.strona = 'P'; nur.strona = 'L'; P.u.pije = 0; }
    doc.busy = nur.busy = 1; doc.praca = nur.praca = 1; if (!s.d || !/Kolano|uciska|przemywa|bandaz|plaster/.test(s.d.do)) P.u.noga = Math.max(0, (P.u.noga || 0) - dt); P.u.boli = s.bol && doc.cz > 1 ? .5 : 0;
    const a1 = pracuj(doc, w.d, dt), b1 = pracuj(nur, w.p, dt); w.dk ||= a1; w.pk ||= b1; const xr = Inn.its.find(q => q.k === 'rentgen'); if (xr) { const cel = s.rtg && doc.cz > .4 ? 1 : 0; w.xr = (w.xr || 0) + (cel - (w.xr || 0)) * Math.min(1, dt * 1.6); xr.g.position.x = xr.x + w.xr * .9; xr.g.position.z = xr.z + w.xr * (2.2 + Math.sin(g.T * .9) * .25); if (w.xr > .8) { const p = miejsce(P, 'kolanoL', c); if (Math.random() < dt * 14) g.puff.add(p.x + rnd(-.3, .3), rnd(1.25, 2.4), p.z + rnd(-.3, .3), { s: .22, life: .4, c: '#a8ecff', k: 2 }); if ((w.bz = (w.bz || 0) - dt) < 0) { w.bz = 1.5; Snd.beep(); } } }
    if (w.dk && w.pk) { w.i++; w.nowy = 1; if (!KROKI[w.i]) { posprzataj(); return true; } } return false;
  }
  function posprzataj() { for (const n of [...uzyte]) sprzatnij(n); if (g.hero && g.hero.u) { const u = g.hero.u; u.noga = 0; u.boli = 0; u.pije = 0; u.bones[1].scale.set(1, 1, 1); } for (const n of Inn.folk) { n.busy = 0; n.praca = 0; n.plan = null; } }

  // ---------- obchód na oddziale ----------
  // Personel podchodzi tylko do łóżek, w których ktoś leży. Gdy nie ma pacjentów, zajmuje się zwykłą pracą: myje ręce, układa leki, pisze w karcie, rozmawia ze sobą.
  function zajecia(n, i, Z) {
    const L = [], przy = (k, x, z) => { const o = Inn.its.filter(q => q.k === k).sort(() => Math.random() - .5)[0]; if (!o) return null; const [a2, b2] = Inn.rot2(x, z, o.r * PI / 2); return { x: o.x + a2, z: o.z + b2, h: Math.atan2(-a2, -b2) }; };
    const um = przy('umywalka', 0, 1.05), sz = przy('apteczka', 0, 1.05) || przy('szafkasz', 0, 1.05) || przy('regal', 0, 1.1), bi = przy('recepcja', 0, -1.1) || przy('biurko', 0, -1.1) || przy('lada', 0, -1.1);
    if (um && Inn.free(um.x, um.z, R)) L.push({ ...um, do: 'myje' }); if (sz && Inn.free(sz.x, sz.z, R)) L.push({ ...sz, do: 'bierze', ile: 5 }); if (bi && Inn.free(bi.x, bi.z, R)) L.push({ ...bi, do: 'notuje' });
    let x = 0, z = 0; for (let q = 0; q < 24; q++) { x = rnd(-Inn.room.w / 2 + 1.4, Inn.room.w / 2 - 1.4); z = rnd(-.5, Inn.room.d / 2 - 2); if (Inn.free(x, z, .5)) break; } L.push({ x, z, do: 'notuje', ile: 5 });
    const k = Z.find(o => o !== n && !(o.zad && o.zad.P)); if (k && Math.random() < .4) { const a2 = Math.atan2(n.x - k.x, n.z - k.z), X = k.x + Math.sin(a2) * 1.15, Y2 = k.z + Math.cos(a2) * 1.15; if (Inn.free(X, Y2, R)) L.push({ x: X, z: Y2, do: 'tlumaczy', h: a2 + PI, kol: k, ile: 6 }); }
    return L.sort(() => Math.random() - .5).slice(0, 2);
  }
  function oddzial(dt) {
    if (!Inn.room || Inn.room.kind !== 'SZPITAL') return; const Z = Inn.folk.filter(n => n.obchod), LO = Inn.its.filter(o => o.k === 'lozkosz'); if (!Z.length) return; const chory = o => Inn.folk.find(q => q.bed && Math.abs(q.x - o.x) < .6), ZA = LO.filter(chory);
    Z.forEach((n, i) => {
      if (n.talk > 0) { n.praca = 0; for (const k in n.sprz || {}) n.sprz[k].visible = false; n.plan = null; return; } n.praca = 1; n.busy = 1;
      if (!n.zad || n.zad.kon || n.zad.P && !Inn.folk.includes(n.zad.P)) {
        const wol = ZA.filter(o => o !== n.lozko && !Z.some(m => m !== n && m.zad && !m.zad.kon && m.zad.o === o)); n.zad = null;
        if (wol.length && Math.random() < .75) { const o = wol[Math.random() * wol.length | 0], P = chory(o), s = i % 2 ? 1 : -1; n.lozko = o; const bok = o.x + s * 1.26, B = Inn.free(bok, o.z, R) ? bok : o.x - s * 1.26; n.strona = B > o.x ? 'P' : 'L'; const L = [pick(['osluchuje', 'cisnienie', 'termometr', 'latarka']), pick(['tlumaczy', 'zginaKolano', 'kubek']), 'notuje'], na = { osluchuje: 'klatka', cisnienie: 'ramie' + (B > o.x ? 'P' : 'L'), termometr: 'czolo', latarka: 'czolo', zginaKolano: 'kolanoL', kubek: 'usta', tlumaczy: 'klatka' }, dz = { osluchuje: -.35, cisnienie: -.3, termometr: -.9, latarka: -.9, zginaKolano: .55, kubek: -.95, tlumaczy: -.2, notuje: .3 }; n.zad = { o, P, i: 0, L: L.map(k => ({ x: B, z: o.z + dz[k], do: k, P, na: na[k] })) }; }
        else { n.lozko = null; n.zad = { o: null, P: null, i: 0, L: zajecia(n, i, Z) }; }
      }
      const z = n.zad, p = z.L[z.i]; if (!p) { z.kon = 1; return; } if (pracuj(n, p, dt)) { if (z.P && z.P.u) { z.P.u.noga = 0; z.P.u.pije = 0; } if (z.P && z.P.sprz) sprzatnij(z.P); z.i++; if (z.P && z.i === 1 && P1(n) < 8) Glosy.mow(n, 'lekarz'); if (!z.L[z.i]) z.kon = 1; } else if (p.do !== 'zginaKolano' && z.P) z.P.u.noga = Math.max(0, (z.P.u.noga || 0) - dt);
    });
  }
  const P1 = n => Math.hypot(n.x - you.x, n.z - you.z);

  // ---------- ratownicy na ulicy ----------
  // klęczą po obu stronach: jeden bada puls i osłuchuje, drugi podaje tlen albo uciska klatkę
  function ratuj(n, i, P, t, dt, ciezko) { n.klatka = 1; for (const k in n.sprz || {}) n.sprz[k].visible = false; n.strona = i ? 'P' : 'L'; const f = i ? (ciezko ? 'uciskaKlatke' : t % 7 < 4 ? 'puls' : 'osluchuje') : ciezko || t % 9 < 6 ? 'tlen' : 'latarka'; if (n.co !== f) { n.co = f; } CO[f](n, P, t, dt); }
  return { init(G) { g = G; you = G.you; }, zabieg, oddzial, pracuj, ratuj, idz, posprzataj, sprzatnij, miejsce, rece, przed, rzecz, trzymaj, CO, KROKI, get uzyte() { return uzyte; } };
})();
