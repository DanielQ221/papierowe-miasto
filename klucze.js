// Dostęp do aut: czyje jest auto, czy jest zamknięte, gdzie są kluczyki, który fotel jest wolny i po której stronie da się wysiąść.
const Klucze = (() => {
  const PI = Math.PI; let g = null, you = null, S = null, K = null, wyb = null; const D = (x, z) => Math.hypot(x - you.x, z - you.z), kryt = () => !!g.set.crime || TRYB18;
  const LIT = 'ABCDEFGHJKLMNPRSTUWXYZ';
  // numer rejestracyjny wynika z miejsca i rodzaju auta, więc po wczytaniu jest ten sam
  function numer(r) { if (r.nrr) return r.nrr; const k = r.own ? 'moj' + r.own : `${r.kind}${Math.round(r.hx ?? r.x)}|${Math.round(r.hz ?? r.z)}${r.nr ?? ''}`, L = i => Mieszk.los(k, i); return r.nrr = (r.own ? 'WD ' : ['WD', 'KR', 'PO', 'GD', 'LU', 'WD', 'WD'][L(1) * 7 | 0] + ' ') + (L(2) * 10 | 0) + LIT[L(3) * 22 | 0] + (L(4) * 10 | 0) + (L(5) * 10 | 0) + LIT[L(6) * 22 | 0]; }
  // wl: moj, zlec, wyp (udostępnione), sluz, obcy
  function stan(r) {
    if (r.kl) { if (r.ok && r.kl.wl === 'obcy') r.kl.wl = 'poz'; return r.kl; } const k = 'auto' + Math.round(r.hx ?? r.x) + '|' + Math.round(r.hz ?? r.z) + r.kind, L = i => Mieszk.los(k, i), wl = r.own || r.kind === 'own' ? 'moj' : r.job ? 'zlec' : r.ok ? 'poz' : /policja|straz|karetka/.test(r.kind) ? 'sluz' : r.kind === 'rower' || r.g.userData.lodz || Math.hypot((r.hx ?? r.x) - 20, (r.hz ?? r.z) - 20) < 62 || L(1) < .16 ? 'wyp' : 'obcy';
    const z = Poz.w.zamki && wl === 'obcy'; return r.kl = { wl, zam: z && L(2) < .24 ? 1 : 0, klucz: !z || L(3) > .18 ? 1 : 0, schow: L(4) < .55 ? 1 : 0, wlasc: Mieszk.los(k, 5) < .5 ? 'Pan ' + ['Adam', 'Marek', 'Piotr', 'Jacek', 'Roman', 'Darek'][L(6) * 6 | 0] : 'Pani ' + ['Ewa', 'Iza', 'Beata', 'Magda', 'Renata', 'Jola'][L(6) * 6 | 0] };
  }
  const obce = r => { const s = stan(r); return s.wl === 'obcy' || s.wl === 'sluz'; }, wolno = r => !obce(r);
  // ---------- fotele i drzwi ----------
  const plaski = r => { const u = r.g.userData; return !u.drz; };
  function strona(r) { return (you.x - r.x) * Math.cos(r.h) - (you.z - r.z) * Math.sin(r.h) >= 0 ? 1 : -1; }
  // miejsce przy drzwiach jest wolne: ściana, słup, woda, przepaść i nadjeżdżające auto odpadają; zwraca powód albo ''
  function przyDrzwiach(r, st, ruch) { const p = Wsiad.miejsce(r.g, g.hero.g, st); if (!p) return ''; if (!g.free(p.x, p.z, .36, r)) return 'sciana'; if (World.wet(p.x, p.z) && !r.g.userData.lodz) return 'woda'; if (Math.abs(World.y(p.x, p.z) - World.y(r.x, r.z)) > 1.1) return 'spad'; for (const w of [.5]) { const x = r.x + (p.x - r.x) * w, z = r.z + (p.z - r.z) * w; if ((g.lists(x, z).solid || []).some(s => s.h > .8 && Math.abs(x - s.x) < s.a && Math.abs(z - s.z) < s.b)) return 'sciana'; }
    if (ruch) for (const t of [...g.traffic, ...City.cops]) { if (!t.g.visible || Math.abs(t.v) < 2) continue; const dx = p.x - t.x, dz = p.z - t.z, a = dx * Math.sin(t.h) + dz * Math.cos(t.h), e = Math.abs(dx * Math.cos(t.h) - dz * Math.sin(t.h)); if (a > -2 && a < 3 + Math.abs(t.v) * 1.6 && e < 1.7) return 'ruch'; } return ''; }
  const zajety = (r, st) => { const u = r.g.userData; if (r.rez && r.rez.st === st && r.rez.kto !== 'ty' && r.rez.do > g.T) return 1; return st > 0 ? !!(u.kier || u.rider && u.rider !== g.hero.g) : !!(r.pasazer); };
  const lekko = t => Poz.w.podpow !== false && g.say(t, 2200);
  // ---------- jedno naciśnięcie ----------
  function wsiadz(r, sam) {
    if (you.wsi || you.car) return; const k = stan(r), two = r.g.userData.two; if (Poz.w.wsiadtr === 'pyt' && !sam) return K.pie(g.nazwa(r), [['Wsiądź', () => wsiadz(r, 1), 'go']], r);
    if (Math.abs(r.v || 0) > 1.5) return lekko('Auto jeszcze się toczy.'); if (r.g.userData.lodz || plaski(r) && !two && !Wsiad.plan(r.g, g.hero.g)) return g.enter(r);
    let st = 1; if (r.g.userData.drz) { const f = Poz.w.fotel; if (f === 'recz' && !sam) return K.pie('Który fotel?', [['Kierowca', () => idz(r, 1), 'go'], ['Pasażer', () => idz(r, -1)]], r); st = f === 'drzwi' ? strona(r) : 1; if (f === 'drzwi' && zajety(r, st)) st = -st; }
    idz(r, st);
  }
  function idz(r, st) {
    const u = r.g.userData, k = stan(r), drz = !!u.drz; if (zajety(r, st)) return lekko('To miejsce jest zajęte.'); let pow = przyDrzwiach(r, st); if (pow && drz) { const inny = przyDrzwiach(r, -st); if (!inny && !zajety(r, -st)) { st = -st; pow = ''; } else return lekko(pow === 'woda' ? 'Drzwi są nad wodą.' : 'Drzwi są zastawione.'); }
    const p = Wsiad.miejsce(r.g, g.hero.g, st); if (!Poz.w.podejdz && p && D(p.x, p.z) > 1.5) return lekko('Podejdź do drzwi.'); r.rez = { st, kto: 'ty', do: g.T + 8 };
    if (k.zam) return szarpnij(r, st); const przes = st < 0 && Poz.w.fotel !== 'drzwi' && !(Poz.w.fotel === 'recz'); g.wsiadz(r, st, () => { r.rez = null; if (przes) przesiadka(r); }, () => { r.rez = null; });
  }
  // zamknięte: klamka nie puszcza, krótka reakcja i koniec
  function szarpnij(r, st) { const p = Wsiad.miejsce(r.g, g.hero.g, st); g.dojdz(r, st, () => { you.how = 'use'; you.howT = g.T + .55; you.h = r.h - st * PI / 2; Snd.click(); setTimeout(() => Snd.click(), 170); K.toast('Zamknięte'); r.rez = null; r.szarp = g.T; Wiedza.zajscie('szarpie', { r, x: r.x, z: r.z }); }, p); }
  function przesiadka(r) { if (you.car !== r) return; if (zajety(r, 1)) return lekko('Za kierownicą ktoś siedzi.'); r.pasaz = 0; g.sit(r); Snd.click(); zasiada(r); }
  // za kierownicą: silnik rusza sam albo czeka na kluczyk
  const pasow = r => !r.pasaz && !r.g.userData.two && !r.g.userData.lodz && !r.g.userData.spec.fly && r.kind !== 'traktor' && r.kind !== 'own';
  function zapnij() { you.pasy = true; Snd.click(); }
  function zasiada(r) { const k = stan(r); r.siln = 0; if (!r.pasaz) r.uz = g.T + 1; you.pasy = !pasow(r) || !!Poz.w.pasy || !!g.set.help; if (you.pasy && pasow(r)) setTimeout(() => you.car === r && Snd.click(), 420); if (r.pasaz || r.kind === 'rower' || r.kind === 'own' || r.g.userData.lodz) { r.siln = r.pasaz ? 0 : 1; return; } if (!k.klucz) { lekko('Nie ma kluczyków.'); return; } if (Poz.w.silnika) setTimeout(() => you.car === r && !r.pasaz && odpal(r), 160); }
  function odpal(r) { if (r.siln || !stan(r).klucz) return; Podz.rozruch(r); }
  let szuk = null;
  function szukaj(r) { szuk = { r, t: 2.4, co: 'klucz' }; you.how = 'use'; you.howT = g.T + 2.4; Snd.papier ? Snd.papier() : Snd.click(); }
  function naKrotko(r) { szuk = { r, t: 6 * Poz.t.czas, co: 'drut' }; Snd.click(); Wiedza.zajscie('drut', { r, x: r.x, z: r.z, dl: szuk.t }); }
  function szyba(r) { const st = strona(r); g.dojdz(r, st, () => { you.how = 'use'; you.howT = g.T + .5; stan(r).zam = 0; Snd.lamie ? Snd.lamie('szklo', 1, 0, 20) : Snd.crash(6); Wiedza.zajscie('wlamanie', { r, x: r.x, z: r.z, halas: 34 }); if (Mieszk.los(numer(r), 40) < .5) r.alarm = g.T + 22; if (Silnik.zniszczenia.szyba) Silnik.zniszczenia.szyba(r.g, st); }, Wsiad.miejsce(r.g, g.hero.g, st)); }
  // ---------- czynności obok „Wsiądź” ----------
  function obok(r) { const L = [], k = stan(r); if (k.zam && r.szarp && kryt() && TRYB18) L.push([1.1, 'Wybij szybę', () => szyba(r), 1]); const w = obce(r) && Wiedza.wlasciciel(r); if (w) L.push([1.2, 'Poproś właściciela', () => pros(r, w), 1]); return L; }
  // rozmowa z właścicielem jest osobna i dobrowolna
  function pros(r, n) { n.talk = g.T + 3; n.h = Math.atan2(you.x - n.x, you.z - n.z); const o = Mieszk.opinia(n), c = Mieszk.wzor(n), ok = o * .012 + c.emp * .6 * Poz.w.npcemp + (K.lvl ? K.lvl('charyzma') || 0 : 0) * .03 > .3 + Math.random() * .25; Snd.babble(1, 5, ok ? 1 : -1); if (ok) { const s = stan(r); s.wl = 'poz'; s.zam = 0; s.klucz = 1; r.ok = 1; r.pozycz = n.name; g.say(`${n.name}: Dobrze, bierz. Kluczyki są w środku, tylko oddaj całe.`, 4000); Wiedza.uprawniony(r); } else g.say(`${n.name}: Przepraszam, ale auta nie pożyczam.`, 3500); }
  function wAucie() {
    const r = you.car, L = []; if (!r) return L; if (r.npc && r.npc.net) return L; if (r.npc) { L.push([1, r.npc.stan ? 'Jedźmy dalej' : 'Proszę stanąć', () => { r.npc.stan = r.npc.stan ? 0 : 1; }, 1]); return L; } if (r.pasaz) { if (!zajety(r, 1)) L.push([.5, 'Za kierownicę', () => przesiadka(r), 1]); return L; } const k = stan(r);
    if (!r.siln && Math.abs(r.v) < 1 && r.kind !== 'rower') { if (k.klucz) L.push([.5, 'Uruchom silnik', () => odpal(r), 1]); else if (!szuk) { if (!k.szukane) L.push([.5, 'Poszukaj kluczyków', () => szukaj(r), 1]); else if (kryt()) L.push([.6, 'Odpal bez kluczyka', () => naKrotko(r), 1]); } }
    if (you.pasy === false) L.push([.4, 'Zapnij pasy', zapnij, 1]); if (r.siln && Podz.ma(r) && !g.set.help) { if (Poz.w.skrzyn === 'recz' && r.b && !r.g.userData.two) { L.push([.7, 'Bieg +', () => bieg(1), 1], [.8, 'Bieg −', () => bieg(-1), 1]); } else if (Poz.w.tempo && Math.abs(r.v) > 8 && Silnik.nawierzchnie.pod(r.x, r.z) === 'road' || r.tmp) L.push([.9, r.tmp ? 'Wyłącz tempomat' : 'Tempomat', tempomat, 1]); } return L;
  }
  function bieg(d) { const r = you.car; if (!r || !r.b || Poz.w.skrzyn !== 'recz') return; if (r.b.zmien(d)) { Snd.click(); K.toast('Bieg ' + (r.b.bieg + 1)); } }
  function tempomat() { const r = you.car; if (!r || g.set.help || !Poz.w.tempo) return; if (r.tmp) { r.tmp = 0; K.toast('Tempomat wyłączony'); } else if (r.v > 8) { r.tmp = r.v; Snd.beep(); K.toast('Tempomat ' + Math.round(r.v * 3.6) + ' km/h'); } }
  // ---------- auto z kierowcą w środku ----------
  // Do każdego pojazdu da się wsiąść. Zwykłe auto kierowca oddaje na przejażdżkę, taksówka i autobus najpierw proponują miejsce pasażera.
  function zajete(t) {
    const L = [], pas = /taxi|bus/.test(t.kind), sluz = /policja|straz|karetka/.test(t.kind), sam = () => TRYB18 ? City.zabierz(t) : City.pozycz(t), blisko = f => () => przyDrzwiach({ ...t, r: 2 }, 1) && t.g.userData.drz && przyDrzwiach({ ...t, r: 2 }, -1) ? lekko('Drzwi są zastawione.') : f();
    if (pas) L.push([1, t.kind === 'bus' ? 'Wsiądź do autobusu' : 'Wsiądź', () => t.kind === 'bus' ? Przyst.wsiadz(t) : podwoz(t)], [2, 'Prowadź', blisko(sam), 1]); else L.push([1, 'Wsiądź', blisko(sam)]);
    if (!pas && !sluz && !t.g.userData.two && t.g.userData.drz) L.push([2, 'Jako pasażer', () => przyDrzwiach({ ...t, r: 2 }, -1) ? lekko('Drzwi są zastawione.') : podwoz(t), 1]); if (kryt() && !TRYB18 && !pas) L.push([3, 'Zabierz auto', () => City.zabierz(t), 1]); return L;
  }
  // kierowca zabiera gracza jako pasażera i jedzie dalej swoją trasą
  function podwoz(t) { const os = t.g.userData.kier || {}, zly = !/taxi|bus/.test(t.kind) && Mieszk.los(numer(t), 50) > .72; if (zly) { Snd.babble(.9, 4, -1); t.mad = 0; return g.say('Kierowca: Przepraszam, spieszę się.', 2500); } if (t.kind === 'taxi' && !K.buy(Math.round(4 * Poz.w.ceny))) return; const r = { g: t.g, x: t.x, z: t.z, h: t.h, hx: t.x, hz: t.z, hh: t.h, v: 0, st: 0, r: 1.8, kind: t.kind, ok: 1, npc: t, pasaz: 1, rez: null }; t.stan = 1; r.kl = { wl: 'poz', klucz: 1 }; g.wsiadz(r, -1, () => { t.stan = 0; g.say(`Kierowca: ${t.kind === 'taxi' ? 'Dzień dobry! Powiedz, gdzie stanąć.' : t.kind === 'bus' ? 'Dzień dobry! Powiedz, na którym przystanku.' : 'Wsiadaj, podwiozę cię kawałek.'}`, 3000); Snd.babble(.95, 5, 1); }, () => { t.stan = 0; }); }
  function jazdaNpc(r, dt) { const t = r.npc; if (t.net ? !Net.jedzie(t) : !g.traffic.includes(t) && !Wozy.E.includes(t) && !Warsztat.ekipy.includes(t)) { g.leave(); return; } r.x = t.x; r.z = t.z; r.h = t.h; r.v = t.v; you.x = r.x; you.z = r.z; you.h = r.h; }
  // ---------- wysiadanie ----------
  // najpierw własne drzwi, potem druga strona; gdy jedzie auto, chwilę czeka
  function wyjscie(r) { const u = r.g.userData, st0 = r.pasaz ? -1 : 1, L = u.drz ? Poz.w.wyjscie === 'swoje' ? [st0] : [st0, -st0] : [1]; let ruch = 0; for (const s of L) { if (s !== st0 && zajety(r, s)) continue; const p = przyDrzwiach(r, s, 1); if (!p) return { st: s }; if (p === 'ruch') ruch = s; } return ruch ? { st: ruch, czeka: 1 } : { st: 0 }; }
  function tick(dt) {
    if (szuk) { const q = szuk; if (you.car !== q.r || Math.abs(q.r.v) > 1) szuk = null; else if ((q.t -= dt) < 0) { szuk = null; const k = stan(q.r); k.szukane = 1; if (q.co === 'drut') { k.klucz = 1; k.drut = 1; odpal(q.r); } else if (k.schow) { k.klucz = 1; Snd.pop(); K.toast('Są za osłoną!'); Poz.w.silnika && odpal(q.r); } else K.toast('Tu ich nie ma'); } }
    for (const r of g.rides) if (r.alarm) { if (g.T > r.alarm) { r.alarm = 0; r.g.userData.warn = 0; } else { r.g.userData.warn = 1; if ((r.alT = (r.alT || 0) - dt) < 0 && D(r.x, r.z) < 60) { r.alT = .8; Snd.honk && Snd.honk(D(r.x, r.z) < 25 ? .4 : .15); } } }
  }
  // wyróżnienie auta, do którego się wsiada, gdy obok stoi kilka
  let zn = null; function wskaz(r, kilka) { if (!zn) { zn = new THREE.Mesh(new THREE.ConeGeometry(.16, .34, 4).rotateX(PI), new THREE.MeshBasicMaterial({ color: 0xffd23f, fog: false })); S.add(zn); } zn.visible = !!(r && kilka && Poz.w.podpow); if (zn.visible) { const u = r.g.userData, st = u.drz ? Poz.w.fotel === 'drzwi' ? strona(r) : 1 : 0, w = u.drz ? 1.05 : 0; zn.position.set(r.x + Math.cos(r.h) * st * w, (r.gy ?? World.y(r.x, r.z)) + (u.two ? 1.7 : 1.95) + Math.sin(g.T * 4) * .06, r.z - Math.sin(r.h) * st * w); zn.rotation.y = g.T * 2; } }
  return { pasow, init(G) { g = G; you = G.you; S = G.S; K = Life.kit; }, bieg, tempomat, numer, stan, obce, wolno, strona, zajety, przyDrzwiach, wsiadz, idz, zasiada, odpal, przesiadka, obok, wAucie, zajete, podwoz, jazdaNpc, wyjscie, wskaz, szyba, tick, get szuk() { return szuk; } };
})();
