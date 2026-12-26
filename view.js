// Ekran: obrót do poziomu (także wtedy, gdy telefon sam nie obraca strony), pełny ekran, mysz i pad.
const View = (() => {
  const app = document.getElementById('app'), root = document.documentElement, L = []; let rot = false, want = false, mouse = matchMedia('(hover:hover) and (pointer:fine)').matches; try { want = localStorage.getItem('pm-obrot') === '1'; } catch {}
  let S = 1, dod = 1; // dod: wielkość przycisków z ustawień
  // w aplikacji na Androida pełny ekran i obrót robi sam telefon
  const nat = window.Telefon || null; if (nat) { mouse = false; try { want = localStorage.getItem('pm-obrot') !== '0'; } catch { want = true; } }
  // Wygląd z osobnego pliku. Gdy telefon go nie przyjmie (zerwana sieć, zły typ pliku), treść trafia na stronę wprost.
  async function styl(href) {
    let l = [...document.querySelectorAll('link[rel=stylesheet]')].find(q => q.getAttribute('href') === href);
    if (!l) { l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; await new Promise(ok => { l.onload = l.onerror = ok; document.head.append(l); setTimeout(ok, 8000); }); }
    let jest = false; try { jest = !!l.sheet && l.sheet.cssRules.length > 0; } catch {} if (jest) return true;
    for (let i = 0; i < 3; i++) try { const r = await fetch(href, { cache: 'reload' }); if (!r.ok) throw Error(r.status); const s = document.createElement('style'); s.textContent = await r.text(); l.after(s); dispatchEvent(new Event('resize')); return true; } catch { await new Promise(ok => setTimeout(ok, 700 * (i + 1))); }
    return false;
  }
  const V = {
    nat, styl,
    // w i h to rozmiar układu gry, a s mówi, ile razy jest on powiększony na tym ekranie
    app, get s() { return S; }, get w() { return (rot ? innerHeight : innerWidth) / S; }, get h() { return (rot ? innerWidth : innerHeight) / S; }, get rot() { return rot; }, get mouse() { return mouse; }, get touch() { return !mouse; },
    // punkt i prostokąt przeliczone na układ gry
    x: e => (rot ? e.clientY : e.clientX) / S, y: e => (rot ? innerWidth - e.clientX : e.clientY) / S,
    rect(el) { const r = el.getBoundingClientRect(), [a, b, c, d] = (rot ? [r.top, innerWidth - r.right, r.height, r.width] : [r.left, r.top, r.width, r.height]).map(q => q / S); return { left: a, top: b, width: c, height: d, right: a + c, bottom: b + d }; },
    // kąt kamery: w pionie szerszy, na bardzo szerokich ekranach węższy, żeby boki się nie rozciągały
    kat(a) { const t = Math.min(1, Math.max(0, (a - .6) / .6)), f = 64 - 9 * t * t * (3 - 2 * t); return a > 1.9 ? Math.max(34, 2 * Math.atan(Math.tan(f * Math.PI / 360) * 1.9 / a) * 180 / Math.PI) : f; },
    on(f) { L.push(f); }, fit, turn, graj, caly: () => caly(), full, skala, powieksz(v) { v = v || 1; if (v !== dod) { dod = v; fit(); } },
  };
  // wielkość przycisków i napisów: telefon, tablet, laptop i duży monitor dostają układ tej samej wielkości, powiększony do ekranu
  function skala(w, h) { const c = (v, a, b) => Math.min(b, Math.max(a, v)); return Math.round(100 * (w < h ? w < 520 ? c(w / 400, .75, 1.2) : c(w / 640, 1, 2.4) : h < 520 ? c(Math.min(h / 420, w / 640), .7, 1.2) : c(Math.min(h / 760, w / 1180), 1, 3))) / 100; }
  // ile miejsca przy krawędziach ekranu zajmują paski telefonu i aplikacji: góra, prawo, dół, lewo
  const sonda = document.createElement('div'); sonda.id = 'sonda'; document.body.append(sonda);
  const wApce = () => !!window.claude || parent !== window, caly = () => !!nat || !!document.fullscreenElement || matchMedia('(display-mode:fullscreen)').matches;
  function brzegi() {
    if (nat) return String(nat.brzegi()).split(',').map(x => parseFloat(x) || 0);
    const c = getComputedStyle(sonda), b = [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].map(x => parseFloat(x) || 0);
    // aplikacja rysuje swoje przyciski na stronie, ale nie zawsze podaje ich wysokość
    if (!mouse && !caly() && wApce() && innerWidth < innerHeight && innerHeight >= screen.height - 8) { b[0] = Math.max(b[0], 106); b[2] = Math.max(b[2], 52); }
    return b;
  }
  let lw = 0;
  function fit() {
    // klawiatura na ekranie zmniejsza okno, ale nie zmienia wtedy układu ani obrotu
    const pisze = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '') && !mouse && innerWidth === lw; lw = innerWidth; if (!pisze) { rot = !nat && want && innerWidth < innerHeight && !mouse; S = 1; } const b = brzegi(), [g, p, d, l] = rot ? [b[1], b[2], b[3], b[0]] : b; if (!pisze) S = Math.round(100 * skala(V.w - l - p, V.h - g - d) * dod) / 100;
    for (const [k, x] of [['--g', g], ['--p', p], ['--d', d], ['--l', l]]) app.style.setProperty(k, x / S + 'px'); app.classList.toggle('rama', !mouse && !caly() && wApce() && innerWidth < innerHeight && b.every(x => x < 1));
   
    app.classList.toggle('rot', rot); root.classList.toggle('mouse', mouse); app.style.width = V.w + 'px'; app.style.height = V.h + 'px'; app.style.transform = (rot ? `translateX(${innerWidth}px) rotate(90deg) ` : '') + (S === 1 ? '' : `scale(${S})`); for (const f of L) f();
  }
  const save = () => { try { localStorage.setItem('pm-obrot', want ? '1' : '0'); } catch {} };
  async function full(on) { if (nat) return true; if (window.Komputer) { if (on === undefined) Komputer.pelny(); return true; } try { if (on === false || document.fullscreenElement && on !== true) await document.exitFullscreen(); else if (!document.fullscreenElement) await root.requestFullscreen({ navigationUI: 'hide' }); return true; } catch { return false; } }
  // najpierw prosimy telefon o prawdziwy obrót, a gdy odmówi, obracamy samą grę
  async function turn() { const wide = V.w > V.h; want = !wide; save(); if (nat) { nat.obrot(want); return !wide; } if (wide) { try { screen.orientation.unlock(); } catch {} if (document.fullscreenElement) await full(false); } else if (await full(true)) { try { await screen.orientation.lock('landscape'); } catch {} } fit(); return !wide; }
  // na telefonie gra zaczyna się na pełnym ekranie, jeśli telefon na to pozwala
  async function graj() { if (nat || mouse || !caly() && !await full(true)) return; if (want) try { await screen.orientation.lock('landscape'); } catch {} fit(); }
  addEventListener('load', fit); addEventListener('resize', fit); document.addEventListener('fullscreenchange', () => setTimeout(fit, 60)); try { screen.orientation.addEventListener('change', () => setTimeout(fit, 60)); } catch {}
  // przeniesienie okna na inny monitor albo powiększenie strony
  const gesto = () => { matchMedia(`(resolution:${devicePixelRatio}dppx)`).addEventListener('change', () => { fit(); gesto(); }, { once: true }); }; try { gesto(); } catch {}
  // laptop z ekranem dotykowym: liczy się to, czego ktoś właśnie używa
  addEventListener('pointerdown', e => { const m = e.pointerType === 'mouse'; if (m !== mouse) { mouse = m; fit(); } }, true); addEventListener('keydown', e => { if (!mouse && e.isTrusted && /^(Key|Arrow|Space)/.test(e.code) && matchMedia('(any-pointer:fine)').matches) { mouse = true; fit(); } });
  if (nat) nat.obrot(want); fit(); styl('ekran.css'); return V;
})();
