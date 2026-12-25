// Ekran: obrót do poziomu (także wtedy, gdy telefon sam nie obraca strony), pełny ekran, mysz i pad.
const View = (() => {
  const app = document.getElementById('app'), root = document.documentElement, L = []; let rot = false, want = false, mouse = matchMedia('(hover:hover) and (pointer:fine)').matches; try { want = localStorage.getItem('pm-obrot') === '1'; } catch {}
  const V = {
    app, get w() { return rot ? innerHeight : innerWidth; }, get h() { return rot ? innerWidth : innerHeight; }, get rot() { return rot; }, get mouse() { return mouse; }, get touch() { return !mouse; },
    // punkt i prostokąt przeliczone na układ gry
    x: e => rot ? e.clientY : e.clientX, y: e => rot ? innerWidth - e.clientX : e.clientY,
    rect(el) { const r = el.getBoundingClientRect(); return rot ? { left: r.top, top: innerWidth - r.right, width: r.height, height: r.width, right: r.bottom, bottom: innerWidth - r.left } : r; },
    on(f) { L.push(f); }, fit, turn, full,
  };
  function fit() { rot = want && innerWidth < innerHeight && !mouse; app.classList.toggle('rot', rot); root.classList.toggle('mouse', mouse); app.style.width = V.w + 'px'; app.style.height = V.h + 'px'; app.style.transform = rot ? `translateX(${innerWidth}px) rotate(90deg)` : ''; for (const f of L) f(); }
  const save = () => { try { localStorage.setItem('pm-obrot', want ? '1' : '0'); } catch {} };
  async function full(on) { try { if (on === false || document.fullscreenElement && on !== true) await document.exitFullscreen(); else if (!document.fullscreenElement) await root.requestFullscreen({ navigationUI: 'hide' }); return true; } catch { return false; } }
  // najpierw prosimy telefon o prawdziwy obrót, a gdy odmówi, obracamy samą grę
  async function turn() { const wide = V.w > V.h; want = !wide; save(); if (wide) { try { screen.orientation.unlock(); } catch {} if (document.fullscreenElement) await full(false); } else if (await full(true)) { try { await screen.orientation.lock('landscape'); } catch {} } fit(); return !wide; }
  addEventListener('resize', fit); document.addEventListener('fullscreenchange', () => setTimeout(fit, 60)); try { screen.orientation.addEventListener('change', () => setTimeout(fit, 60)); } catch {}
  // laptop z ekranem dotykowym: liczy się to, czego ktoś właśnie używa
  addEventListener('pointerdown', e => { const m = e.pointerType === 'mouse'; if (m !== mouse) { mouse = m; fit(); } }, true); addEventListener('keydown', e => { if (!mouse && e.isTrusted && /^(Key|Arrow|Space)/.test(e.code) && matchMedia('(any-pointer:fine)').matches) { mouse = true; fit(); } });
  fit(); return V;
})();
