import re
def edit(f,L):
    s=open(f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:110]); s=s.replace(a,b)
    open(f,'w').write(s)
edit('learn.js',[
("m.exams = ex.sort((x, y) => x.t - y.t).slice(-20); return m;","m.exams = ex.sort((x, y) => x.t - y.t).slice(-20); const l = [a.life, b.life].filter(q => q && q.d).sort((x, y) => y.u - x.u)[0]; if (l) m.life = l; else delete m.life; return m;"),
("['stats', 'hero', 'card', 'prog']","['stats', 'hero', 'card', 'prog', 'life']"),
])
edit('art.js',[
("R(44, 44, 26, 26, '#b98a5a'); for (let i = 0; i < 9; i++) { R(45, 45.2 + i * 2.8, 24, 1.1, '#8fae4b'); }",
 "R(44, 44, 26, 26, '#b9e58f'); for (const [x, z] of [[62, 66], [48, 66], [66, 48]]) blob(x, z, 3.2, '#c8ee9f'); g.fillStyle = '#d9b48a'; g.beginPath(); g.roundRect ? g.roundRect(45.4, 44.7, 8.2, 9.8, 1) : g.rect(45.4, 44.7, 8.2, 9.8); g.fill(); g.strokeStyle = '#f2dcae'; g.lineWidth = 3; path(g, 'M44 57 H56'); g.strokeStyle = '#fff6dd'; g.lineWidth = .5; for (let x = 45; x < 56; x += 1.8) path(g, `M${x} 56 q.7 1 0 2`);"),
])
G=[
("/^(hero|card|prog)$/","/^(hero|card|prog|life)$/"),
("gfx: 'auto', day: 'dzien',","gfx: 'auto', day: 'auto', needs: true,"),
("x: 11.5, z: 27.5, y: 0, vy: 0, yaw: Math.PI, dist: 13, pitch: .42, car: null, speed: 0, h: Math.PI,","x: 50.2, z: 57, y: 0, vy: 0, yaw: Math.PI / 2, dist: 13, pitch: .42, car: null, speed: 0, h: Math.PI / 2,"),
("const n = { g, u: g.userData, x, z, hx: x,","const n = { g, u: g.userData, p: soft ? null : p, x, z, hx: x,"),
("[46, 60], [70, 72], [10, 62]","[47, 67], [70, 72], [10, 62]"),
("  // znaki stoją przodem do kierowcy\n","""  // twój dom z ogródkiem
  { const o = { w: 12, d: 9, h: 5, rh: 4.8, wall: '#ffe3ec', roof: '#8e7cc3', door: '#ffd23f', kind: 'moj', nm: 'Twój dom' }; B.home(0, 61, 57, -PI / 2, houseKit(o), o); B.put('skrzynkal', 46, 59.6, -PI / 2, 1, .5); B.put('lawka', 54.6, 62.6, -PI / 2, 1, 1); B.put('latarnia', 53.4, 54.9, 0, .8, .4); B.put('studnia', 66, 47.5, .5, 1, 1.7); for (let j = 0; j < 5; j++) { B.tree('krzak', 46.4 + j * 5.2, 69.4, .8); B.tree('krzak', 69.6, 49 + j * 4.6, .8); } B.tree('jablon', 65, 65.5, 1); B.tree('magiczne', 57, 47.6, .85); for (const [x, z, c] of [[55.4, 53.2, '#ff8fa3'], [55.4, 60.8, '#c58af0'], [50, 60, '#ffc93c'], [48, 59.6, '#ffffff'], [52.4, 60.2, '#ff8fa3'], [57, 65, '#8fd3ff'], [59, 66, '#ffc93c']]) B.tree('kwiatek|' + c, x, z, 1.2); }
  // znaki stoją przodem do kierowcy
"""),
("P('traktor', '#5aa04a', 47, 11, PI);","P('traktor', '#5aa04a', 47, 11, PI); P('auto', '#ff8fb8', 49.5, 63.6, -PI / 2);"),
("S.fog = new T3.Fog(0xd6f1fb, 85, 225);","S.fog = new T3.Fog(0xd6f1fb, 85, 225); S.fog.color = World.fog;"),
("  const lk = World.disc(","  Life.init(api);\n  const lk = World.disc("),
("function hold(o, isNew) { hide(); if (placing) drop();","function hold(o, isNew) { hide(); if (Life.inside) Life.exit(true); if (placing) drop();"),
("hero = person(o ? o.canvas : PEOPLE[+you.id] || PEOPLE[0],","hero = person(o ? o.canvas : you.id === 'me' && Life.look || PEOPLE[+you.id] || PEOPLE[0],"),
("if (old) old.g.parent.remove(old.g); if (you.car) sit(you.car); }","if (old) old.g.parent && old.g.parent.remove(old.g); if (Life.inside) Life.scene().add(hero.g); if (you.car) sit(you.car); }"),
("  if (you.car) {\n    const r = you.car, u = r.g.userData, spec","  if (Life.inside) { Life.tickIn(dt, { mx, mz, mag }); if (started && !open && (statT += dt) > 10) { Stats.time(statT, Math.round(statM)); statT = statM = 0; } return; }\n  if (you.car) {\n    const r = you.car, u = r.g.userData, spec"),
("hop ? 'jump' : you.wave > T ? 'wave' : null);\n  }","hop ? 'jump' : you.howT > T && mag < .1 ? you.how : you.wave > T ? 'wave' : null);\n  }\n  if (started) Life.tickOut(dt, !!you.car || mag > .1);"),
("dt, n.talk > T || (dy < 5.5 && T % 9 < 1.6) ? 'wave' : null); }","dt, (n.howT = (n.howT || 0) - dt) > 0 ? n.how : n.talk > T || (dy < 5.5 && T % 9 < 1.6) ? 'wave' : null); }"),
("if (k !== land) { land = k; const nw","if (k !== land) { land = k; Life.song(); const nw"),
("/centrum|las|zamek|wies|lunapark/.test(land) && !w &&","/centrum|las|zamek|wies|lunapark|bajka|slodycze/.test(land) && !w &&"),
("c: land === 'las' ? pick(['#f2b84b', '#8fca66']) : pick(","k: land === 'bajka' ? 2 : 0, c: land === 'las' ? pick(['#f2b84b', '#8fca66']) : land === 'bajka' ? pick(['#fff08a', '#e4d2ff', '#a8f0e6']) : pick("),
("function skyNow() { const W = G.world, m = W.night ? 'noc' : W.weather ? 'chmury' : set.day, n = m === 'noc', z = m === 'zachod'; S.fog.color.copy(World.dress(m)); hemi.intensity = n ? .46 : z ? .7 : .78; hemi.color.set(n ? 0x9fb4ff : z ? 0xffe3cf : 0xffffff); sun.intensity = n ? .14 : W.weather ? .24 : .38; sun.color.set(z ? 0xffc48a : 0xfff1d8); lamp.intensity = n ? 1.1 : 0; }",
 """let glim = null; // światło zmienia się powoli razem z niebem
function skyNow() { const W = G.world, m = W.night ? 'noc' : W.weather ? 'chmury' : set.day === 'auto' ? Life.phase() : set.day, n = m === 'noc', z = m === 'zachod', first = !World.mode; World.dress(m); glim = { h: n ? .5 : z ? .72 : .78, hc: new T3.Color(n ? 0xa8b4ff : z ? 0xffe3cf : 0xffffff), s: n ? .14 : W.weather ? .24 : .38, sc: new T3.Color(z ? 0xffc48a : 0xfff1d8), l: n ? 1.1 : 0, d: n ? 1 : z ? .55 : 0 }; if (first) shine(1); if (!Life.inside) Life.song(); }
function shine(k) { const q = glim; if (!q) return; hemi.intensity += (q.h - hemi.intensity) * k; hemi.color.lerp(q.hc, k); sun.intensity += (q.s - sun.intensity) * k; sun.color.lerp(q.sc, k); lamp.intensity += (q.l - lamp.intensity) * k; dusk.value += (q.d - dusk.value) * k; }"""),
("function scenery(dt) {\n","function scenery(dt) {\n  shine(Math.min(1, dt * 1.2));\n"),
("  near = null; const j = c ?","  near = null; if (Life.inside) { $('act').hidden = Life.build || !started; if (started && !Life.build) { const l = Life.near().sort((a, b) => a[0] - b[0])[0]; if (l) near = { t: l[1], f: l[2] }; $('act').hidden = !near; if (near && $('act').textContent !== near.t) $('act').textContent = near.t; } if ($('jump').textContent !== 'Skok') $('jump').textContent = 'Skok'; return; }\n  const j = c ?"),
(": { t: 'Pogadaj', f: () => { sfx.talk(); n.talk = T + 3.5; you.wave = T + 1.4; n.li = ((n.li ?? -1) + 1) % n.lines.length; say(n.name + ': ' + n.lines[n.li], 5500); if (n.met !== G) { n.met = G; step('talk'); } } }; } }",": { t: 'Porozmawiaj', f: () => { sfx.talk(); n.talk = T + 2; you.wave = T + 1.4; Life.talk(n); } }; } }"),
("b.said = T; say(b.n + pick([' bardzo się cieszy!', ' cię lubi!', ' chce jeszcze!']), 2600); }","b.said = T; say(b.n + pick([' bardzo się cieszy!', ' cię lubi!', ' chce jeszcze!']), 2600); } Life.petted(b);"),
("    if (!near) for (const o of mine)","    for (const [d, t, f] of Life.near()) if (d < best || (d < 0)) { best = d; near = { t, f }; } if (Life.pie) near = null;\n    if (!near && !Life.pie) for (const o of mine)"),
("if (!open || !started) { tick(dt); World.update(dt, you, cam); } if (frame++ % 6 === 0 && started) { context(); minimap(); } if (!(open && started && frame % 8)) ren.render(S, cam);","if (!open || !started) { tick(dt); if (!Life.inside) World.update(dt, you, cam); } if (frame++ % 6 === 0 && started) { context(); if (!Life.inside) minimap(); } if (!(open && started && frame % 8)) ren.render(Life.scene(), cam);"),
("if (e.key === 'Escape') return hide();","if (e.key === 'Escape') { Life.closePie(); return hide(); }"),
("you.vy = 10.5 * (G.world.jump || 1); you.y = .06;","if (Life.act || Life.build) return; you.vy = 10.5 * (Life.inside ? .8 : (G.world.jump || 1) * Life.jumpBoost); you.y = .06;"),
("const v = $('view'), P = new Map(); let gap = 0; v.onpointerdown = e => { P.set(e.pointerId, [e.clientX, e.clientY]); v.setPointerCapture(e.pointerId); gap = 0; };","const v = $('view'), P = new Map(); let gap = 0, held3 = null, tap3 = null; v.onpointerdown = e => { P.set(e.pointerId, [e.clientX, e.clientY]); v.setPointerCapture(e.pointerId); gap = 0; if (started && P.size === 1) { tap3 = [e.clientX, e.clientY, performance.now()]; if (Life.ptr('down', e.clientX, e.clientY)) held3 = e.pointerId; } else tap3 = null; };"),
("if (!p || !started) return; const dx","if (!p || !started) return; if (tap3 && Math.hypot(e.clientX - tap3[0], e.clientY - tap3[1]) > 12) tap3 = null; if (held3 === e.pointerId) { Life.ptr('move', e.clientX, e.clientY); return; } const dx"),
("v.onpointerup = v.onpointercancel = e => { P.delete(e.pointerId); gap = 0; };","v.onpointerup = v.onpointercancel = e => { P.delete(e.pointerId); gap = 0; if (held3 === e.pointerId) { held3 = null; Life.ptr('up', e.clientX, e.clientY); } else if (tap3 && e.type === 'pointerup' && performance.now() - tap3[2] < 450) { if (Life.pie) Life.closePie(); else Life.ptr('tap', e.clientX, e.clientY); } tap3 = null; };"),
("day: [['dzien', 'Dzień'],","needs: [[true, 'Włączone'], [false, 'Wyłączone']], day: [['auto', 'Zmienia się sama'], ['dzien', 'Dzień'],"),
("if (k === 'day') skyNow();","if (k === 'day') { skyNow(); if (Life.inside) Life.light(); } if (k === 'needs') Life.hud();"),
("$('bHome').onclick = () => { hide(); if (you.car) leave(); Object.assign(you, { x: 11.5, z: 27.5, y: 0, vy: 0, by: undefined, sy: undefined, yaw: Math.PI, cd: 0 }); say('Jesteś z powrotem w Papierowym mieście.', 3000); };","$('bHome').onclick = () => { if (placing) drop(); Life.fly(null); };"),
("function loadPlayer() { named(); setHero(","function loadPlayer() { named(); Life.load(); setHero("),
("function swap(id) { if (placing) drop(); flush();","function swap(id) { if (placing) drop(); flush(); if (started) Life.save();"),
("$('bAlbum').onclick = () => {","$('bWear').onclick = () => Life.wardrobe();\n$('bAlbum').onclick = () => {"),
("if (ls.get('ver', '') !== '2') { ls.set('ver', '2'); ls.set('card', CARDS[0]); ls.set('prog', '[]'); }","{ const v = ls.get('ver', ''); if (v !== '3') { ls.set('ver', '3'); set.day = 'auto'; keep(); if (v !== '2') { ls.set('card', CARDS[0]); ls.set('prog', '[]'); } } }"),
("if (Players.me().id !== shown) loadPlayer();","if (Players.me().id !== shown) { shown = Players.me().id; loadPlayer(); } else if (Life.newer) { Life.load(); setHero(ls.get('hero', '0')); }"),
("say(coarse ? 'Chodź gałką, a palcem po ekranie rozglądaj się dookoła. Wsiądź do auta albo idź zobaczyć krainy za miastem!' : 'Chodź strzałkami lub WASD, skacz spacją, działaj klawiszem E. Za miastem czekają nowe krainy!', 7500);","say(coarse ? 'To twój dom! Chodź gałką i wejdź do środka. Palcem po ekranie rozglądasz się dookoła.' : 'To twój dom! Chodź strzałkami lub WASD, skacz spacją, działaj klawiszem E. Wejdź do środka.', 7500);"),
("tick, set, World, leave,","tick, set, World, Life, Inn, get cam() { return cam; }, get hero() { return hero; }, get S() { return S; }, context, leave,"),
("tick(dt); World.update(dt, you, cam, 60); } context(); minimap(); }","tick(dt); if (!Life.inside) World.update(dt, you, cam, 60); } context(); if (!Life.inside) minimap(); ren.render(Life.scene(), cam); }"),
("// ---------- własne rysunki ----------\n","""// ---------- to, z czego korzysta life.js ----------
const api = { $, ls, set, say, show, hide, you, step, push, free, hearts, spark, dust, splash, confetti, pose, skyNow, keys, leave: () => leave(), drop: () => drop(), setHero: id => setHero(id), snap: (g, px) => snap(g, px), met: n => { if (n.met !== G) { n.met = G; step('talk'); } }, get S() { return S; }, get cam() { return cam; }, get puff() { return puff; }, get hero() { return hero; }, get T() { return T; }, get started() { return started; }, get open() { return open; }, get npcs() { return npcs; }, get mine() { return mine; }, get placing() { return placing; }, get frame() { return frame; } };

// ---------- własne rysunki ----------
"""),
]
edit('game.js',G)
H=[
("farma, las, góry, śnieg, pustynia, safari, wesołe miasteczko, zamek, lotnisko). Chodzi się postacią 3D, jeździ autami, głaszcze zwierzęta.","farma, las, Kraina Czarów z jednorożcami i smokiem, Cukierkowo, góry, śnieg, pustynia, safari, wesołe miasteczko, zamek, lotnisko). Dziecko ma własny dom do urządzenia, dba o potrzeby postaci, wchodzi do budynków, gotuje, sadzi ogródek, pracuje w krótkich grach za monety, poznaje przyjaciół i tworzy wygląd postaci. Chodzi się postacią 3D, jeździ autami, głaszcze zwierzęta."),
("open world, drawing sandbox.","open world life sim, dollhouse, drawing sandbox."),
("@media(max-width:600px){#top","""#side{position:fixed;top:66px;left:10px;display:flex;flex-direction:column;align-items:flex-start;gap:9px;pointer-events:none}#side>*{pointer-events:auto}#side #card{position:static}
#wallet{min-height:34px;padding:4px 12px;font-size:15px;border-radius:17px;background:var(--sun);box-shadow:0 2px 0 var(--ink)}#bBuild{background:#c9b8f2;min-height:44px}
#needs{position:fixed;top:134px;right:12px;display:flex;flex-direction:column;gap:6px}#needs button{width:44px;height:44px;min-height:0;padding:0;border-radius:50%;box-shadow:none;border-width:2.5px;position:relative;background:conic-gradient(var(--c) calc(var(--v)*1turn),#efe6d6 0)}#needs button::before{content:"";position:absolute;inset:5px;border-radius:50%;background:var(--paper)}#needs svg{position:relative;width:21px;height:21px;color:var(--ink)}#needs .low{animation:pulse 1s infinite}#needs .low::before{background:#ffd2c9}
@keyframes pulse{50%{transform:scale(1.13)}}@keyframes pop{from{transform:scale(.6);opacity:0}}@keyframes up{from{transform:translate(-50%,16px);opacity:0}}
#hud.in #map,#hud.in #card{display:none}#hud.in #needs{top:12px}#hud.edit :is(#stick,#padW,#acts,#needs,#side,#top){display:none!important}
#pie{position:fixed;left:50%;bottom:176px;transform:translateX(-50%);width:min(400px,calc(100vw - 20px));z-index:3;pointer-events:none}#pie p{margin:0 auto 8px;width:max-content;max-width:100%;background:var(--paper);border:2.5px solid var(--ink);border-radius:14px;padding:3px 14px;font-weight:700}#pie div{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}#pie button{pointer-events:auto;border-radius:26px;min-height:50px;padding:6px 18px;animation:pop .22s backwards}#pie button:nth-child(2){animation-delay:.03s}#pie button:nth-child(3){animation-delay:.06s}#pie button:nth-child(4){animation-delay:.09s}#pie button:nth-child(5){animation-delay:.12s}#pie .x{background:#e9e1d2}
#build{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);width:min(560px,calc(100vw - 16px));background:var(--paper);border:2.5px solid var(--ink);border-radius:18px;padding:8px 10px 10px;text-align:center}#build p{margin:0 0 6px;font-weight:700}#build div{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
#toast{position:fixed;left:50%;top:32%;transform:translateX(-50%);z-index:3;font-size:26px;font-weight:800;color:#fff;-webkit-text-stroke:6px var(--ink);paint-order:stroke fill;animation:up .25s;pointer-events:none;white-space:nowrap}
#fade{position:fixed;inset:0;z-index:6;background:#6b5aa8;opacity:0;transition:opacity .3s;display:flex;align-items:center;justify-content:center;color:#fff;font-size:28px;font-weight:800;text-align:center;padding:20px}#fade.on{opacity:1}
.grid b{line-height:1.2}.grid span{font-size:14px;line-height:1.25}.grid>div>button{margin-top:auto}.tiles small{font-size:13px;font-weight:500}.basket{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin:14px 0;text-align:center}.basket canvas{height:84px;display:block;margin:0 auto}.big{min-width:78px;min-height:68px;font-size:30px;font-weight:800}
.orb{width:104px;height:104px;border-radius:50%;transition:transform .12s,filter .12s}.orb.hot{transform:scale(1.14);filter:brightness(1.25);outline:6px solid #fff;outline-offset:-10px}.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-width:440px;margin:12px auto}.cards button{aspect-ratio:1;padding:4px;background:#c9b8f2}.cards .up{background:#fff}.cards canvas{width:100%;height:100%;object-fit:contain}
.word{font-size:46px;font-weight:800;letter-spacing:.12em;text-align:center;line-height:1.1}.letter{width:200px;height:128px;margin:16px auto;background:#fff;border:9px dashed;border-radius:12px;display:flex;align-items:center;justify-content:center;transition:transform .35s,opacity .35s}.letter canvas{max-height:84px;max-width:120px}.letter.gone{transform:translateY(90px) scale(.3);opacity:0}.letter.shake{transform:rotate(9deg)}.slot{width:82px;height:82px;padding:6px}.slot canvas{max-width:100%;max-height:100%;height:auto;object-fit:contain}
.fires{position:relative;height:320px;border:2.5px solid var(--ink);border-radius:14px;background:linear-gradient(#cfeaff 60%,#b9e58f 60%);overflow:hidden;touch-action:none}.fire{position:absolute;width:76px;height:84px;padding:0;border:0;background:none;box-shadow:none;animation:grow 2.1s linear}.fire svg{width:100%;height:100%}.fire.out{transform:scale(.1);opacity:0;transition:.25s}@keyframes grow{from{transform:scale(.45)}to{transform:scale(1.15)}}
.meter{position:relative;height:46px;margin:14px 0;border:2.5px solid var(--ink);border-radius:23px;background:#f7c1b8;overflow:hidden}.meter i{position:absolute;inset-block:0;background:#8fd06a}.meter b{position:absolute;inset-block:0;width:9px;margin-left:-4px;background:var(--ink);border-radius:4px}
.keys{display:grid;grid-template-columns:repeat(8,1fr);gap:5px;margin-top:14px}.keys button{height:170px;padding:0 0 12px;align-items:flex-end;border-radius:6px 6px 14px 14px;font-size:20px;touch-action:none}.keys .lit{outline:5px solid var(--red);outline-offset:-7px}.tale{font-size:22px;line-height:1.45;padding:6px 2px;min-height:190px}
.dots{display:flex;flex-wrap:wrap;gap:8px}.dots button{width:44px;height:44px;min-height:0;padding:0;border-radius:50%;box-shadow:none}.dots [aria-pressed=true]{outline:4px solid var(--teal);outline-offset:2px}.pv{position:sticky;top:-16px;z-index:1;background:#dff1f3;border-radius:14px;text-align:center}.pv canvas{height:190px;display:block;margin:auto}
@media(prefers-reduced-motion:reduce){#needs .low,#pie button,#toast,.fire{animation:none}}
@media(max-width:600px){#top"""),
("#say{position:fixed;left:50%;top:134px;transform:translateX(-50%);width:max-content;max-width:min(430px,calc(100vw - 24px));","#say{position:fixed;left:50%;top:150px;transform:translateX(-50%);width:max-content;max-width:min(430px,calc(100vw - 132px));"),
("#say{top:12px;max-width:calc(100vw - 480px);font-size:15px}","#say{top:64px;max-width:calc(100vw - 480px);font-size:15px}#needs,#hud.in #needs{flex-direction:row;top:10px;right:114px}#hud.in #needs{right:12px}#needs button{width:40px;height:40px}#pie{bottom:14px;width:calc(100vw - 420px)}#pie button{min-height:44px;padding:4px 14px}#build{bottom:6px}.pv canvas{height:120px}.fires{height:200px}.keys button{height:110px}"),
(""" <button id="card" aria-label="Zwiń lub rozwiń zadania"></button>""",""" <div id="side"><button id="card" aria-label="Zwiń lub rozwiń zadania"></button><button id="wallet" aria-label="Moje życie"></button><button id="bBuild" hidden><svg class="i"><path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4"/></svg>Urządź dom</button></div>
 <div id="needs" aria-label="Potrzeby"></div>
 <div id="build" hidden><p id="bBar">Wybierz mebel</p><div><button id="bCat" class="alt">Katalog</button><button id="bRot">Obróć</button><button id="bCol">Kolor</button><button id="bSell">Sprzedaj</button><button id="bDone" class="go">Gotowe</button></div></div>"""),
("""</div>
<div id="say" hidden""","""</div>
<div id="pie" hidden role="group" aria-label="Co robimy?"></div><div id="toast" hidden role="status"></div><div id="fade" hidden><span id="fadeT"></span></div>
<div id="say" hidden"""),
("""  <button id="bRules" class="alt">""","""  <button id="bLife" class="go"><svg class="i"><path d="M12 20s-8-5-8-11a4.300 4.300 0 018-2.200A4.300 4.300 0 0120 9c0 6-8 11-8 11z"/></svg>Moje życie</button>
  <button id="bLook"><svg class="i"><path d="M8 4l4 3 4-3 5 4-3 4-1-1v9H7v-9l-1 1-3-4z"/></svg>Wygląd postaci</button>
  <button id="bFly"><svg class="i"><path d="M12 3a6.500 6.500 0 016.500 6.500C18.500 13 15 15 14 17h-4c-1-2-4.500-4-4.500-7.500A6.500 6.500 0 0112 3zM10 21h4M10 17v4M14 17v4"/></svg>Podróż balonem</button>
  <button id="bRules" class="alt">"""),
("</svg>Wróć do miasta</button>","</svg>Wróć do domu</button>"),
("""<div id="heroes"></div>""","""<div id="heroes"></div><button id="bWear" class="wide" style="margin:0 0 10px">Stwórz własną postać</button>"""),
(""" <div class="set"><h3>Pora dnia</h3>""",""" <div class="set"><h3>Potrzeby postaci</h3><div class="opt" id="o-needs"></div><p>Jedzenie, sen, czystość, zabawa i przyjaciele. Wyłączone znikają z ekranu i niczego nie wymagają.</p></div>
 <div class="set"><h3>Pora dnia</h3>"""),
("""<div id="who" class="full panel" hidden>""","""<div id="life" class="full panel" hidden><div role="dialog" aria-labelledby="lifeH"><div class="head"><h2 id="lifeH"></h2><button data-x>Zamknij</button></div><div id="lifeB"></div></div></div>
<div id="who" class="full panel" hidden>"""),
("""<script src="world.js"></script>""","""<script src="world.js"></script><script src="inside.js"></script><script src="life.js"></script>"""),
]
edit('index.html',H)
