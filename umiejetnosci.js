// Umiejętności, które naprawdę czuć: przyczepność, siły do biegu, skok, wspinanie, pływanie i nurkowanie.
// Im więcej coś robisz, tym lepiej idzie. Poziomy trzyma Life.d.sk (1-10), a tu są ich skutki.
const Um = (() => {
  const PI = Math.PI, cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), gl = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); };
  let g = null, you = null, K = null, pas = null, zm = 0, zmecz = 0, tch = 1, trz = { g: 0, d: 0 }, m = { b: 0, p: 0, l: 0, s: 0, dwa: 0 }, wart = 0, ruch = 0, alarmT = 0;
  const L = k => K ? K.lvl(k) : 1, D = () => Nowe.d('um', { nur: 0, pn: 0 });

  // ---------- animacje: kości 0 biodra, 1 tułów, 2 głowa, 3-4 lewa ręka, 5-6 prawa, 7-8 lewa noga, 9-10 prawa ----------
  const klip = Silnik.animacje.klip;
  klip('wspina', { len: 1.15, wejscie: .12, y: [[0, 1.1], [.3, 1.14], [.62, 1.0], [.85, .72], [1.15, 1.1]], k: { 1: [[0, -.12], [.3, -.1], [.62, .55], [.85, .8], [1.15, 0]], 2: [[0, -.5], [.3, -.45], [.7, -.2], [1.15, 0]], 3: [[0, -2.95, 0, .12], [.3, -2.75, 0, .2], [.62, -1.2, 0, .45], [.85, -.5, 0, .4], [1.15, 0, 0, .06]], 5: [[0, -2.95, 0, -.12], [.3, -2.75, 0, -.2], [.62, -1.2, 0, -.45], [.85, -.5, 0, -.4], [1.15, 0, 0, -.06]], 4: [[0, -.1], [.3, -.7], [.62, -.9], [.85, -.15], [1.15, -.1]], 6: [[0, -.1], [.3, -.7], [.62, -.9], [.85, -.15], [1.15, -.1]], 7: [[0, .05], [.3, -.5], [.62, -1.7, 0, .15], [.85, -1.7, 0, .1], [1.15, 0]], 8: [[0, .2], [.3, .9], [.62, 1.7], [.85, 1.9], [1.15, 0]], 9: [[0, .1], [.3, .15], [.62, .25], [.85, -1.1, 0, -.1], [1.15, 0]], 10: [[0, .3], [.3, .5], [.62, .35], [.85, 1.7], [1.15, 0]] } });
  klip('przeskok', { len: .62, wejscie: .08, y: [[0, 1.05], [.2, 1.16], [.42, 1.12], [.62, 1.05]], k: { 1: [[0, .3], [.2, .55], [.42, .35], [.62, .15]], 2: [[0, -.2], [.62, -.1]], 3: [[0, -1.1, 0, .2], [.2, -.75, 0, .35], [.42, .1, 0, .7], [.62, .1, 0, .3]], 4: [[0, -.3], [.2, -.05], [.62, -.4]], 5: [[0, -.6, 0, -.5], [.2, -.4, 0, -1.1], [.42, -.2, 0, -1], [.62, 0, 0, -.3]], 6: [[0, -.5], [.62, -.4]], 7: [[0, -.9, 0, .1], [.2, -1.6, 0, .5], [.42, -1.2, 0, .4], [.62, -.4, 0, .06]], 8: [[0, 1.2], [.2, 1], [.42, .6], [.62, .5]], 9: [[0, .2], [.2, -1.1, 0, .2], [.42, -1.5, 0, .1], [.62, -.2, 0, -.06]], 10: [[0, .4], [.2, 1.5], [.42, 1.1], [.62, .4]] } });
  klip('plynie', { len: 1.2, petla: 1, wejscie: .35, k: { 0: [[0, 1.42, 0, .16], [.6, 1.42, 0, -.16], [1.2, 1.42, 0, .16]], 1: [[0, .02, .12, 0], [.6, .02, -.12, 0], [1.2, .02, .12, 0]], 2: [[0, -.75, .15, 0], [.6, -.75, -.35, 0], [1.2, -.75, .15, 0]], 3: [[0, -3, 0, .15], [.3, -1.6, 0, .1], [.6, -.1, 0, .12], [.9, 1.5, 0, .5], [1.2, 3.28, 0, .15]], 4: [[0, -.15], [.3, -.7], [.6, -.25], [.9, -1.1], [1.2, -.15]], 5: [[0, -.1, 0, -.12], [.3, 1.5, 0, -.5], [.6, 3.28, 0, -.15], [.601, -3, 0, -.15], [.9, -1.6, 0, -.1], [1.2, -.1, 0, -.12]], 6: [[0, -.25], [.3, -1.1], [.6, -.15], [.9, -.7], [1.2, -.25]], 7: [[0, .22], [.2, -.2], [.4, .22], [.6, -.2], [.8, .22], [1, -.2], [1.2, .22]], 9: [[0, -.2], [.2, .22], [.4, -.2], [.6, .22], [.8, -.2], [1, .22], [1.2, -.2]], 8: [[0, .12], [.2, .3], [.4, .12], [.6, .3], [.8, .12], [1, .3], [1.2, .12]], 10: [[0, .3], [.2, .12], [.4, .3], [.6, .12], [.8, .3], [1, .12], [1.2, .3]] } });
  klip('wodaStoi', { len: 1.8, petla: 1, wejscie: .4, k: { 0: [[0, .12]], 1: [[0, .08, .05, 0], [.9, .1, -.05, 0]], 2: [[0, -.2]], 3: [[0, -.75, 0, .5], [.45, -.7, 0, 1.15], [.9, -.75, 0, .5], [1.35, -.7, 0, 1.15]], 5: [[0, -.7, 0, -1.15], [.45, -.75, 0, -.5], [.9, -.7, 0, -1.15], [1.35, -.75, 0, -.5]], 4: [[0, -.7]], 6: [[0, -.7]], 7: [[0, -.9, 0, .35], [.45, -.5, 0, .3], [.9, -.3, 0, .15], [1.35, -.6, 0, .3]], 8: [[0, 1.4], [.45, .9], [.9, .5], [1.35, 1]], 9: [[0, -.3, 0, -.15], [.45, -.6, 0, -.3], [.9, -.9, 0, -.35], [1.35, -.5, 0, -.3]], 10: [[0, .5], [.45, 1], [.9, 1.4], [1.35, .9]] } });
  klip('podwoda', { len: 1.7, petla: 1, wejscie: .3, k: { 0: [[0, 1.48], [.85, 1.4]], 1: [[0, 0], [.85, .12]], 2: [[0, -.6]], 3: [[0, -2.95, 0, .1], [.35, -2.6, 0, .9], [.7, -1.1, 0, 1], [.95, -.25, 0, .3], [1.25, -1.5, 0, .1], [1.7, -2.95, 0, .1]], 5: [[0, -2.95, 0, -.1], [.35, -2.6, 0, -.9], [.7, -1.1, 0, -1], [.95, -.25, 0, -.3], [1.25, -1.5, 0, -.1], [1.7, -2.95, 0, -.1]], 4: [[0, -.1], [.7, -.8], [1.25, -1.6], [1.7, -.1]], 6: [[0, -.1], [.7, -.8], [1.25, -1.6], [1.7, -.1]], 7: [[0, .05, 0, .04], [.8, .05, 0, .04], [1.1, -.75, 0, .45], [1.4, -.2, 0, .5], [1.7, .05, 0, .04]], 9: [[0, .05, 0, -.04], [.8, .05, 0, -.04], [1.1, -.75, 0, -.45], [1.4, -.2, 0, -.5], [1.7, .05, 0, -.04]], 8: [[0, .08], [.8, .08], [1.1, 1.6], [1.4, .4], [1.7, .08]], 10: [[0, .08], [.8, .08], [1.1, 1.6], [1.4, .4], [1.7, .08]] } });
  klip('siegaDno', { len: 1.1, wejscie: .15, k: { 0: [[0, 1.5], [.5, 1.75], [1.1, 1.45]], 2: [[0, -.5]], 3: [[0, -1.6, 0, .1], [.5, -1.9, 0, .05], [1.1, -.6, 0, .2]], 5: [[0, -1.6, 0, -.1], [.5, -1.9, 0, -.05], [1.1, -.6, 0, -.2]], 4: [[0, -.3], [.5, -.05], [1.1, -1.2]], 6: [[0, -.3], [.5, -.05], [1.1, -1.2]], 7: [[0, .15], [.5, .3], [1.1, .1]], 9: [[0, -.05], [.5, .1], [1.1, .1]], 8: [[0, .4], [1.1, .3]], 10: [[0, .3], [1.1, .3]] } });

  // ---------- jazda ----------
  const dwa = r => !!r.g.userData.two, chwyt = r => (1 + .017 * (L(dwa(r) ? 'motocykl' : 'jazda') - 1)) * Trasy.chwyt * Ekipa.m('pilot', 1.06), skokMoc = () => 1 + .017 * (L('kondycja') - 1);

  // ---------- siły do biegu ----------
  // bieg męczy: na początku starcza na pół minuty, z treningiem na dwie; po zmęczeniu postać biegnie wolniej, dopóki nie złapie oddechu
  const zapas = () => (30 + 10 * (L('kondycja') - 1)) * Ekipa.m('biegacz', 1.6);
  function tempo() { if (!Poz.w.zadysz) return 1; return zmecz ? .7 : 1; }
  function sily(dt, bieg) { if (!Poz.w.zadysz) { zm = 0; zmecz = 0; return; } zm = cl(zm + (bieg && !zmecz ? dt / zapas() : -dt / (you.v > .3 || bieg ? 13 : 7)), 0, 1); if (zm >= 1 && !zmecz) { zmecz = 1; if (Snd.sapie) Snd.sapie(); } if (zmecz && zm < .62) zmecz = 0; }

  // ---------- wspinanie ----------
  // najwyższy wierzch twardej rzeczy w tym miejscu, liczony od poziomu wody
  function wierzch(x, z) {
    const t = g.lists(x, z), Br = Silnik.bryly, q = [x, z]; let y = -99; for (const s of t.solid) if (s.h && Math.abs(x - s.x) < s.a + .03 && Math.abs(z - s.z) < s.b + .03) y = Math.max(y, g.szczyt(s, x, z)); else if (!s.h && Math.abs(x - s.x) < s.a && Math.abs(z - s.z) < s.b) return 99;
    for (const c of t.round) if (Math.hypot(x - c.x, z - c.z) < c.r && !c.plot) return 99; for (const s of Br.stale(t, x, z)) if (!(s.o && s.o.off) && (s.r ? Math.hypot(x - s.x, z - s.z) < s.r + .03 : Br.wsrod(s, q, .03))) y = Math.max(y, s.y1);
    if (Bud.B.length) for (const s of Bud.bryly(x, z, 0)) if (Br.wsrod(s, q, .03)) y = Math.max(y, s.y1); for (const c of g.ruchome()) { if (c === you.car) continue; const s = Br.z(c); if (!s.r && !s.dwa && Math.abs(c.v || 0) < 1 && Br.wsrod(s, q, .02)) y = Math.max(y, s.y1); }
    const d = g.deck(x, z); return d ? Math.max(y, d) : y;
  }
  const maks = () => 2.45 + .12 * (L('sila') - 1) + 1.2 * (Ekipa.m('silacz', 1.3) - 1);
  function cel() {
    if (you.car || Life.inside || g.hero.u.kind !== 'human') return null; const y0 = (you.sy || 0) + you.y, s = Math.sin(you.h), c = Math.cos(you.h); let a = 0, top = -99; for (let d = .3; d <= (you.wet ? 1.7 : 1.25); d += .08) { const q = wierzch(you.x + s * d, you.z + c * d); if (q > y0 + .5) { a = d; top = q; break; } } if (!a || top - y0 > maks() || top > 90) return null;
    // jak głęboka jest przeszkoda: przez wąską się przeskakuje, na szerokiej się staje
    let b = 0; for (let d = a + .1; d <= a + 1; d += .1) { const q = wierzch(you.x + s * d, you.z + c * d); if (q > top) { if (q - y0 > maks()) return null; top = q; } if (q < y0 + .5 && q < top - .5) { b = d; break; } }
    if (b) { const x = you.x + s * (b + .5), z = you.z + c * (b + .5); if (!g.free(x, z, .42)) return null; const y = World.wet(x, z) && !g.deck(x, z) ? -.75 : g.floor(x, z); if (y > top || top - y > 6) return null; return { x, z, y: top, pod: y, top, xm: you.x + s * (a - .38), zm: you.z + c * (a - .38), xt: you.x + s * (a + b) / 2, zt: you.z + c * (a + b) / 2, nad: 1 }; }
    const x = you.x + s * (a + .55), z = you.z + c * (a + .55), y = wierzch(x, z); if (y > 90 || y - y0 > maks() + .5 || y < y0) return null; return { x, z, y, top: Math.max(top, y), xm: you.x + s * (a - .38), zm: you.z + c * (a - .38) };
  }
  // true, gdy zamiast skoku zaczęło się wspinanie
  function skok() { if (you.wsp || you.y > 1.4 || you.down || you.tum || you.nur > .6) return !!you.wsp; const q = cel(); if (!q) return false; const y0 = (you.sy || 0) + you.y, w = q.top - y0; Object.assign(q, { t: 0, y0, x0: you.x, z0: you.z, w, len: w < 1.35 ? .62 : 1.15 * (1 - .025 * (L('sila') - 1)), kl: w < 1.35 ? 'przeskok' : 'wspina' }); you.wsp = q; you.nur = 0; Nowe.podWoda = 0; if (you.ku) you.ku = you.kk = 0; Snd.jump(); K.xp('sila', w > 1.35 ? 1 : .4); return true; }
  function wspinaj(dt) {
    const q = you.wsp, H = g.hero; q.t += dt; const u = Math.min(1, q.t / q.len), niski = q.kl === 'przeskok'; let x, z, y; const X = q.nad ? q.xt : q.x, Z = q.nad ? q.zt : q.z;
    // najpierw w górę przy ścianie, potem do przodu ponad krawędzią; nigdy przez środek przeszkody
    const a = niski ? .5 : .62, e = gl(u / a), f = gl((u - a * .86) / (1 - a * .86)); x = q.x0 + (q.xm - q.x0) * Math.min(1, u * 5); z = q.z0 + (q.zm - q.z0) * Math.min(1, u * 5); y = q.y0 + (q.top - q.y0) * e; if (!q.nad) { x += (X - x) * f; z += (Z - z) * f; if (u > .9) y += (q.y - q.top) * gl((u - .9) / .1); } else { const v = gl((u - a * .8) / (1 - a * .8)); x += (q.x - x) * v; z += (q.z - z) * v; y = Math.max(y, q.top * e + q.y0 * (1 - e)); if (niski) y += .12 * Math.sin(u * PI); }
    you.x = x; you.z = z; you.sy = y; you.y = 0; you.vy = 0; H.x = x; H.z = z; H.h = you.h; const s = H.u.kl; if (s && s.n === q.kl && q.t < dt * 1.5) s.kon = 1; g.pose(H, 0, y, dt * (niski ? 1 : 1.15 / q.len), q.kl);
    if (u >= 1) { you.wsp = null; if (q.nad) { you.by = q.pod; you.sy = q.pod; you.y = Math.max(0, y - q.pod); you.vy = -1; } else { you.by = you.sy = q.y; you.y = 0; } you.how = null; }
  }

  // ---------- woda ----------
  const glab = (x, z) => World.zat(x, z) > 0 ? -World.dno(x, z) : 0, moznaNur = () => you.wet && glab(you.x, you.z) > 1.9, plywaM = () => .62 + .045 * (L('plywanie') - 1), powietrze = () => (24 + 6 * (L('plywanie') - 1)) * (Um.nurek ? 1.5 : 1) * Ekipa.m('nurek', 1.4) * (Life.d.n5 && Life.d.n5.szk && Life.d.n5.szk.nag && Life.d.n5.szk.nag.plyw ? 1.5 : 1);
  function plynie(dt, mx, mz, mag) {
    const H = g.hero; if (you.sky || you.down || you.car || you.y > .12 || (you.sy || 0) - World.poziom(you.x, you.z) > .6 || !World.wet(you.x, you.z) || g.deck(you.x, you.z) && !(you.nur > 1.2)) { if (you.nur) wynurz(); return false; }
    const gb = glab(you.x, you.z), kr = 5.3 * plywaM() * mag * Zdrowie.tempo(), px = you.x, pz = you.z; if (!you.wet) { you.wet = true; Snd.splash(); g.splash(you.x, you.z, 14); } if (you.ku) you.ku = you.kk = 0;
    // zanurzanie i wynurzanie: przytrzymane przyciski albo klawisze Spacja i C
    const k = g.keys, gora = trz.g || k.has('Space') || tch <= 0 ? 1 : 0, dol = !gora && (trz.d || k.has('KeyC')) ? 1 : 0, n0 = you.nur || 0; you.nv = (you.nv || 0) + ((dol ? 2.3 : gora ? -2.9 : n0 > .5 ? -.12 : 0) * (.8 + .06 * L('plywanie')) - (you.nv || 0)) * Math.min(1, dt * 3.4); let nur = cl(n0 + you.nv * dt, 0, Math.max(0, gb - .55)); if (gb < 1.4) nur = Math.max(0, n0 - 4 * dt); if (nur <= 0 && !dol) you.nv = 0;
    you.nur = nur; const pod = nur > .75; if (pod !== !!Nowe.podWoda) { Nowe.podWoda = pod ? 1 : 0; Snd.splash(); g.splash(you.x, you.z, pod ? 10 : 14); document.documentElement.classList.toggle('podwoda', pod); if (!pod && tch < .5) Snd.oddech && Snd.oddech(); }
    const v = kr * (pod ? .82 : 1); if (mag > .1) { const N = Math.ceil(v * dt / .2), s = v * dt / N; for (let i = 0; i < N; i++) { const p = you.x, r = you.z; [you.x, you.z] = g.push(you.x + mx * s, you.z + mz * s, .46, null, pod ? -nur : 0); if (pod && glab(you.x, you.z) < 1) { you.x = p; you.z = r; break; } } const a = Math.atan2(mx, mz), q = wrap(a - you.yaw); you.h += wrap(a - you.h) * Math.min(1, dt * 6); if (performance.now() - you.touch > 1600 && Poz.w.kwroc) you.yaw += Math.sin(q) * dt * .8 * Poz.w.kplyn; } else [you.x, you.z] = g.push(you.x, you.z, .44, null, pod ? -nur : 0);
    // z głębokiej wody na płyciznę: nie wchodzi się pod dno
    you.nur = Math.min(you.nur, Math.max(0, glab(you.x, you.z) - .55)); you.y = 0; you.vy = 0; const P = World.poziom(you.x, you.z); /* lustro jeziora w górach leży wyżej niż morze */ you.by = P - .75; you.v = v; you.run = 0; const fala = Math.sin(g.T * 1.9 + you.x * .3) * .035; you.sy = P - .75 - you.nur + (pod ? 0 : fala);
    const plyw = mag > .1, bio = pod ? -.17 - you.nur : (plyw ? .04 : -.44) - you.nur, yr = P + bio - 1.1 * LUDZ + (pod ? 0 : fala); H.x = you.x; H.z = you.z; H.h = you.h; const kl = you.siegT > g.T ? 'siegaDno' : pod ? 'podwoda' : plyw ? 'plynie' : 'wodaStoi'; g.pose(H, 0, yr, dt * (pod ? plyw ? .9 + mag * .4 : .55 : plyw ? .75 + mag * .45 : 1), kl);
    you.poch = (you.poch || 0) + ((pod ? cl(you.nv * .42, -.75, .75) * (plyw ? 1 : 1.5) : 0) - (you.poch || 0)) * Math.min(1, dt * 5); if (pod && H.u.bones) H.u.bones[0].rotation.x += you.poch;
    if (!g.hero.g.visible) H.g.visible = true; D().pn += Math.hypot(you.x - px, you.z - pz);
    // powietrze
    if (pod) { tch = Math.max(0, tch - dt / powietrze()); if (tch < .25 && g.T - alarmT > 2.4) { alarmT = g.T; Snd.tick && Snd.click(); K.toast('Płyń po powietrze!'); } if (tch <= 0 && !you.brak) { you.brak = 1; g.say('Zabrakło powietrza! Wracasz na powierzchnię.', 3500); K.gain({ z: -8, e: -6 }); } if (Math.random() < dt * (plyw ? 5 : 2.4)) g.puff2(you.x + Math.sin(you.h) * .7 + rnd(-.1, .1), -nur + .15, you.z + Math.cos(you.h) * .7 + rnd(-.1, .1), { vy: rnd(.9, 1.5), vx: rnd(-.15, .15), s: rnd(.07, .17), grow: .05, life: Math.min(2, nur / 1.1), c: '#e9fbff', a: .75 }); }
    else { tch = Math.min(1, tch + dt / 3.5); if (tch > .3) you.brak = 0; if (plyw && (wart -= dt) < 0) { wart = .28; g.splash(you.x + mx * .7, you.z + mz * .7, 2); Kroki.woda ? Kroki.woda(mag) : 0; } } if (nur > D().nur) D().nur = Math.round(nur * 10) / 10; return true;
  }
  function wynurz() { you.nur = 0; you.nv = 0; you.poch = 0; trz.g = trz.d = 0; if (Nowe.podWoda) { Nowe.podWoda = 0; document.documentElement.classList.remove('podwoda'); } }
  // przyciski: w wodzie „Skok” wynurza, a „Kucnij” zanurza, dopóki palec je trzyma
  const wWodzie = () => !!you && !!you.wet && !you.car && !you.sky && !Life.inside && World.wet(you.x, you.z) && !g.deck(you.x, you.z);
  function trzymaj(id, k) { const b = g.$(id), w = () => trz[k] = 0; b.addEventListener('pointerdown', e => { if (wWodzie() && moznaNur()) { trz[k] = 1; try { b.setPointerCapture(e.pointerId); } catch { /* starszy telefon */ } } }); for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(e, w); addEventListener('blur', w); }
  function napisy() { const w = wWodzie(), n = w && moznaNur(); return { woda: w, nur: n, jump: n && you.nur > .5 ? 'W górę' : 'Skok', kuc: you.nur > .5 ? 'W dół' : 'Nurkuj' }; }

  // ---------- pasek sił i powietrza ----------
  function paski() { if (!pas) return; const nur = you.wet && tch < .995 && !you.car && !Life.inside, sil = !nur && Poz.w.zadysz && zm > .02 && !you.car && !Life.inside; pas.hidden = !(nur || sil) || g.open || !g.started; if (pas.hidden) return; const v = nur ? tch : 1 - zm; pas.className = 'paski ' + (nur ? 'tlen' : 'sily') + (v < .25 || !nur && zmecz ? ' malo' : ''); pas.firstChild.textContent = nur ? 'Powietrze' : 'Siły'; pas.lastChild.firstChild.style.width = Math.round(v * 100) + '%'; pas.setAttribute('aria-label', (nur ? 'Powietrze ' : 'Siły ') + Math.round(v * 100) + ' procent'); }

  // ---------- doświadczenie za robienie rzeczy ----------
  function licz(dt) {
    const q = Math.hypot(you.x - (m.x ?? you.x), you.z - (m.z ?? you.z)); m.x = you.x; m.z = you.z; if (q > 5) return; const r = you.car, s = r && r.g.userData.spec;
    const dod = (k, na, um) => { m[k] = (m[k] || 0) + q; if (m[k] > na) { m[k] = 0; K.xp(um); } }; if (r && !r.pasaz) { if (s.fly) { if (r.alt > 2) dod('l', 420, 'latanie'); } else if (r.g.userData.lodz) dod('b', 420, 'lodz'); else if (dwa(r) && r.kind !== 'rower' || r.kind === 'quad') dod('dwa', 700, 'motocykl'); } else if (you.wet) dod('p', 45, 'plywanie');
  }
  function tick(dt) { sily(dt, !you.car && !you.wet && !!you.run && !Life.inside && !you.wsp); licz(dt); if (Nowe.podWoda && (you.car || Life.inside || !you.wet)) wynurz(); paski(); }

  return Nowe.dodaj('um', {
    init(api) { g = api; you = g.you; K = Life.kit; Object.assign(K.SK, { motocykl: 'Motocykl i quad', latanie: 'Latanie', lodz: 'Łodzie', plywanie: 'Pływanie i nurkowanie', sila: 'Siła i wspinanie' }); trzymaj('jump', 'g'); trzymaj('kuc', 'd'); pas = document.createElement('div'); pas.hidden = true; pas.innerHTML = '<b></b><i><u></u></i>'; pas.setAttribute('role', 'img'); g.$('hud').append(pas); },
    tick, chwyt, skokMoc, tempo, skok, wspinaj, plynie, wWodzie, moznaNur, napisy, celWsp: cel, wierzch, glab, powietrze, nurek: 0, klatkaKam: 0, zanurz: v => trz.d = v, wynurzaj: v => trz.g = v,
    get tlen() { return tch; }, set tlen(v) { tch = v; }, get zmeczenie() { return zm; }, set zmeczenie(v) { zm = v; if (!v) zmecz = 0; },
  });
})();
