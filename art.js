// Rysunki: wszystkie obrazki w grze powstają tutaj, na płótnie canvas.
const INK = '#3a3230';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function pen(w, h, fn) { const c = cv(w, h), g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 5; fn(g); return c; }
const ell = (g, x, y, a, b, f) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); if (f) { g.fillStyle = f; g.fill(); } g.stroke(); };
const path = (g, d, f) => { const p = new Path2D(d); if (f) { g.fillStyle = f; g.fill(p); } g.stroke(p); };
const box = (g, x, y, w, h, f) => { g.beginPath(); g.rect(x, y, w, h); if (f) { g.fillStyle = f; g.fill(); } g.stroke(); };
const dot = (g, x, y, r) => { g.fillStyle = INK; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

// Biała obwódka jak przy wycinaniu nożyczkami
function sticker(src, r = 9) {
  const w = src.width + r * 2, h = src.height + r * 2, sil = cv(src.width, src.height), s = sil.getContext('2d');
  s.drawImage(src, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#fffdf6'; s.fillRect(0, 0, w, h);
  const c = cv(w, h), g = c.getContext('2d');
  for (let i = 0; i < 28; i++) g.drawImage(sil, r + Math.cos(i / 28 * 6.283) * r, r + Math.sin(i / 28 * 6.283) * r);
  g.drawImage(src, r, r); return c;
}

const PEOPLE = [
  { name: 'Hania', skin: '#f6cfb0', hair: '#8a4b2a', top: '#e5483a', leg: '#3f5f9e', style: 'kitki', size: .8 },
  { name: 'Kuba', skin: '#f1c39f', hair: '#e0a63c', top: '#1f8a8c', leg: '#6b4a3a', style: 'czapka', cap: '#ffc93c', size: .84 },
  { name: 'Zosia', skin: '#b97a50', hair: '#2f2320', top: '#ffc93c', leg: '#a4478f', style: 'loki', size: .82 },
  { name: 'Olek', skin: '#f6d2b8', hair: '#3b2a24', top: '#7fb74e', leg: '#4a4a66', style: 'jez', size: .86 },
  { name: 'Pani Basia', skin: '#f3c7a6', hair: '#c9c3bd', top: '#8e5aa8', leg: '#8e5aa8', style: 'kok', size: .95 },
  { name: 'Pan Tadek', skin: '#eebb95', hair: '#6d625c', top: '#f0f0ea', leg: '#46506b', style: 'wasy' },
  { name: 'Majster Zbyszek', skin: '#e9b48c', hair: '#5a3b28', top: '#f08a24', leg: '#355070', style: 'kask', cap: '#ffc93c', size: 1.03 },
  { name: 'Policjantka Anna', skin: '#f3c7a6', hair: '#7a4a2c', top: '#23407a', leg: '#1d2c4d', style: 'czapka', cap: '#23407a', size: .98 },
  { name: 'Lena', skin: '#8d5a3a', hair: '#1f1715', top: '#ff8fa3', leg: '#2e7f86', style: 'kitki', size: .78 },
  { name: 'Pani doktor Ewa', skin: '#f6cfb0', hair: '#a63f22', top: '#ffffff', leg: '#6fb7c8', style: 'loki', size: .97 },
  { name: 'Strażak Marek', skin: '#eebb95', hair: '#3b2a24', top: '#b52a22', leg: '#2f2a33', style: 'kask', cap: '#e5483a', size: 1.05 },
];
Dorosli.ludzie(PEOPLE);
function drawPerson(p) {
  return sticker(pen(170, 300, g => {
    const { skin: S, hair: H, top: T, leg: L } = p;
    if (p.style === 'kitki') { ell(g, 28, 84, 17, 25, H); ell(g, 142, 84, 17, 25, H); }
    if (p.style === 'loki') for (const [x, y] of [[40, 50], [32, 82], [42, 112], [130, 50], [138, 82], [128, 112]]) ell(g, x, y, 21, 21, H);
    if (p.style === 'kok') ell(g, 85, 16, 19, 13, H);
    path(g, 'M58 208 L56 276 L80 276 L85 222 L90 276 L114 276 L112 208Z', L);
    path(g, 'M50 288 q-4-14 12-15 h18 v15z', '#e8e2da'); path(g, 'M120 288 q4-14-12-15 h-18 v15z', '#e8e2da');
    path(g, 'M56 146 L24 196 L38 206 L62 176Z', T); path(g, 'M114 146 L146 196 L132 206 L108 176Z', T);
    ell(g, 28, 206, 9, 9, S); ell(g, 142, 206, 9, 9, S);
    path(g, 'M58 138 Q85 128 112 138 L116 216 L54 216Z', T);
    g.save(); g.globalAlpha = .28; for (const y of [160, 184]) { g.fillStyle = '#fff'; g.fillRect(58, y, 54, 10); } g.restore();
    ell(g, 85, 80, 48, 52, S);
    g.fillStyle = '#ef8d7d88'; g.beginPath(); g.ellipse(55, 96, 9, 6, 0, 0, 7); g.ellipse(115, 96, 9, 6, 0, 0, 7); g.fill();
    dot(g, 68, 82, 5.5); dot(g, 102, 82, 5.5);
    path(g, 'M72 102 Q85 114 98 102');
    if (p.style === 'wasy') path(g, 'M64 100 Q75 90 85 98 Q95 90 106 100 Q95 106 85 102 Q75 106 64 100Z', H);
    if (p.style === 'kask' || p.style === 'czapka') { path(g, 'M37 62 Q40 18 85 18 Q130 18 133 62Z', p.cap); path(g, p.style === 'kask' ? 'M28 62 H142' : 'M80 62 Q130 52 160 68 Q130 74 80 62Z', p.cap); }
    else if (p.style === 'jez') path(g, 'M36 74 L34 48 L46 50 L48 28 L62 36 L72 14 L86 30 L102 14 L110 34 L126 30 L124 50 L137 50 L134 74 Q110 48 85 52 Q58 50 36 74Z', H);
    else path(g, 'M36 78 Q34 24 85 24 Q136 24 134 78 Q122 48 92 46 Q60 50 36 78Z', H);
  }), 9);
}
const pic = {
  drzewo: () => sticker(pen(230, 320, g => { path(g, 'M100 200 L92 312 H138 L130 200Z', '#a9744c'); path(g, 'M115 12 C160 4 190 40 186 68 C226 84 228 140 194 160 C190 206 140 220 115 204 C90 220 40 206 36 160 C2 140 4 84 44 68 C40 40 70 4 115 12Z', '#8cc063'); g.strokeStyle = '#5f9642'; for (const [x, y] of [[80, 70], [140, 60], [70, 130], [125, 120], [160, 140], [110, 175]]) path(g, `M${x} ${y} q10 12 22 0`); })),
  sosna: () => sticker(pen(200, 340, g => { path(g, 'M86 280 V332 H114 V280Z', '#8f6040'); path(g, 'M100 150 L186 290 Q100 310 14 290Z', '#3f8a62'); path(g, 'M100 80 L166 200 Q100 216 34 200Z', '#4c9a6e'); path(g, 'M100 10 L148 114 Q100 128 52 114Z', '#5cab7c'); })),
  brzoza: () => sticker(pen(190, 330, g => { path(g, 'M84 170 L80 322 H110 L106 170Z', '#fbf8ee'); for (const y of [215, 245, 275, 300]) path(g, `M84 ${y} h13`); ell(g, 95, 110, 78, 98, '#f2b84b'); g.strokeStyle = '#c98820'; for (const [x, y] of [[60, 70], [105, 60], [65, 130], [115, 115], [90, 165]]) path(g, `M${x} ${y} q9 11 20 0`); })),
  krzak: () => sticker(pen(200, 120, g => { path(g, 'M10 112 Q-2 70 36 66 Q42 18 88 28 Q130 0 150 48 Q200 54 188 112Z', '#79b35a'); for (const [x, y] of [[50, 80], [95, 58], [140, 85], [105, 95]]) ell(g, x, y, 7, 7, '#ff8fa3'); })),
  kwiatek: () => sticker(pen(120, 190, g => { g.strokeStyle = '#4c8a3f'; g.lineWidth = 9; path(g, 'M60 70 Q66 120 60 184 M60 150 Q90 140 98 118 M61 160 Q34 150 26 130'); g.strokeStyle = INK; g.lineWidth = 5; for (let i = 0; i < 6; i++) ell(g, 60 + Math.cos(i * 1.047) * 28, 56 + Math.sin(i * 1.047) * 28, 18, 18, '#ff8fa3'); ell(g, 60, 56, 17, 17, '#ffc93c'); })),
  kot: () => sticker(pen(220, 190, g => { path(g, 'M170 130 Q216 120 200 60', null); path(g, 'M70 90 Q170 70 178 180 H70Z', '#f3a04c'); path(g, 'M24 70 L22 14 L52 34 H86 L114 14 L112 70 Q110 114 68 114 Q26 114 24 70Z', '#f3a04c'); dot(g, 50, 66, 6); dot(g, 88, 66, 6); path(g, 'M60 84 Q69 92 78 84 M10 78 H34 M104 78 H128'); box(g, 82, 150, 18, 34, '#f3a04c'); box(g, 146, 150, 18, 34, '#f3a04c'); })),
  pies: () => sticker(pen(240, 190, g => { path(g, 'M196 96 Q230 80 226 46'); path(g, 'M80 84 H190 Q208 90 206 182 H184 V140 H112 V182 H88Z', '#c98d5b'); ell(g, 66, 66, 46, 42, '#dba877'); path(g, 'M30 40 Q4 60 16 100 Q34 100 42 60Z', '#8a5a3a'); path(g, 'M96 32 Q124 44 118 90 Q100 90 92 56Z', '#8a5a3a'); dot(g, 54, 60, 6); dot(g, 82, 60, 6); ell(g, 68, 78, 9, 6, INK); path(g, 'M56 90 Q68 100 80 90'); })),
  krowa: () => sticker(pen(300, 210, g => { path(g, 'M90 60 H250 Q276 70 270 150 L266 200 H240 V150 H130 V200 H104 V150 Q80 120 90 60Z', '#fffdf6'); g.save(); g.fillStyle = INK; g.beginPath(); g.ellipse(180, 90, 30, 20, .3, 0, 7); g.ellipse(238, 120, 18, 24, 0, 0, 7); g.ellipse(120, 126, 14, 16, 0, 0, 7); g.fill(); g.restore(); path(g, 'M30 40 Q24 20 34 10 M96 40 Q104 20 94 10'); ell(g, 63, 66, 42, 44, '#fffdf6'); ell(g, 63, 92, 30, 20, '#f5b5b0'); dot(g, 48, 56, 6); dot(g, 80, 56, 6); dot(g, 54, 92, 4); dot(g, 72, 92, 4); path(g, 'M270 80 Q296 100 286 150'); })),
  owca: () => sticker(pen(240, 180, g => { box(g, 84, 130, 16, 44, '#5a5048'); box(g, 166, 130, 16, 44, '#5a5048'); path(g, 'M60 60 Q70 20 110 34 Q140 8 170 34 Q214 30 212 74 Q238 100 206 128 Q190 158 150 144 Q110 164 84 140 Q44 130 60 60Z', '#fffaf0'); ell(g, 48, 78, 30, 34, '#75685e'); g.fillStyle = '#fff'; g.beginPath(); g.arc(38, 72, 7, 0, 7); g.arc(58, 72, 7, 0, 7); g.fill(); dot(g, 38, 73, 3.5); dot(g, 58, 73, 3.5); })),
  kaczka: () => sticker(pen(170, 140, g => { path(g, 'M40 60 Q60 90 110 74 Q150 70 160 50 Q166 128 90 130 Q30 130 40 60Z', '#ffc93c'); ell(g, 52, 42, 30, 30, '#ffc93c'); path(g, 'M24 44 L2 52 L26 58Z', '#f08a24'); dot(g, 46, 36, 5); path(g, 'M84 96 Q110 112 134 90'); })),
  pacholek: () => sticker(pen(120, 150, g => { path(g, 'M50 10 H70 L98 126 H22Z', '#f08a24'); path(g, 'M43 44 H77 L84 72 H36Z', '#fff'); path(g, 'M6 126 H114 V144 H6Z', '#f08a24'); })),
  zapora: () => sticker(pen(240, 150, g => { box(g, 34, 20, 14, 124, '#d8d2c8'); box(g, 192, 20, 14, 124, '#d8d2c8'); for (const y of [28, 78]) { box(g, 8, y, 224, 34, '#fff'); g.fillStyle = '#e5483a'; g.save(); g.beginPath(); g.rect(10, y + 2, 220, 30); g.clip(); for (let x = 0; x < 260; x += 52) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26, y); g.lineTo(x + 6, y + 34); g.lineTo(x - 20, y + 34); g.fill(); } g.restore(); } })),
  latarnia: () => sticker(pen(110, 360, g => { path(g, 'M48 90 L44 350 H66 L62 90Z', '#4b5560'); path(g, 'M24 84 L34 30 H76 L86 84Z', '#ffe38a'); path(g, 'M20 30 Q55 0 90 30Z', '#4b5560'); })),
  lawka: () => sticker(pen(240, 130, g => { box(g, 30, 60, 12, 64, '#4b5560'); box(g, 198, 60, 12, 64, '#4b5560'); for (const y of [10, 34, 66]) box(g, 10, y, 220, 17, '#c98d5b'); })),
  gwiazdka: () => sticker(pen(150, 150, g => { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 32 : 68, a = i * .628 - 1.571; g.lineTo(75 + r * Math.cos(a), 78 + r * Math.sin(a)); } g.closePath(); g.fillStyle = '#ffc93c'; g.fill(); g.stroke(); dot(g, 62, 74, 5); dot(g, 88, 74, 5); path(g, 'M64 88 Q75 98 86 88'); })),
  jablko: () => sticker(pen(130, 150, g => { path(g, 'M65 46 Q64 22 78 8'); path(g, 'M72 28 Q100 4 114 20 Q100 40 72 28Z', '#7fb74e'); path(g, 'M65 48 Q100 26 118 62 Q130 110 86 140 Q65 134 44 140 Q0 110 12 62 Q30 26 65 48Z', '#e5483a'); })),
  grzyb: () => sticker(pen(150, 150, g => { path(g, 'M52 74 L46 140 H104 L98 74Z', '#fff3da'); path(g, 'M8 80 Q14 10 75 10 Q136 10 142 80Z', '#e5483a'); for (const [x, y] of [[48, 48], [84, 32], [108, 60], [74, 66]]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } })),
  serce: () => sticker(pen(150, 140, g => path(g, 'M75 40 Q90 6 122 14 Q160 34 128 86 Q104 118 75 132 Q46 118 22 86 Q-10 34 28 14 Q60 6 75 40Z', '#ff6b81'))),
  moneta: () => sticker(pen(140, 140, g => { ell(g, 70, 70, 62, 62, '#f0b429'); ell(g, 70, 70, 46, 46, '#ffd75e'); g.fillStyle = INK; g.font = '800 48px Grandstander,sans-serif'; g.textAlign = 'center'; g.fillText('zł', 68, 86); })),
  paczka: () => sticker(pen(150, 130, g => { box(g, 8, 20, 134, 102, '#d9a066'); box(g, 60, 20, 30, 102, '#e5483a'); path(g, 'M75 20 Q40-8 48 20 M75 20 Q110-8 102 20'); })),
  chmura: () => sticker(pen(330, 170, g => path(g, 'M50 156 Q6 150 14 112 Q20 80 58 84 Q66 24 128 32 Q160-4 206 34 Q262 26 270 84 Q318 84 316 124 Q310 158 270 156Z', '#ffffff'))),
  dom: () => sticker(pen(230, 230, g => { box(g, 26, 100, 178, 122, '#a8d5e2'); path(g, 'M8 104 L115 10 L222 104Z', '#e5483a'); box(g, 94, 150, 42, 72, '#f08a24'); box(g, 42, 128, 36, 36, '#ffe38a'); box(g, 152, 128, 36, 36, '#ffe38a'); dot(g, 126, 188, 4); })),
  autko: () => sticker(pen(300, 150, g => { path(g, 'M14 110 V78 Q18 62 56 60 L92 20 H188 L232 60 Q284 64 288 86 V110Z', '#3f8fd2'); path(g, 'M74 60 L100 30 H134 V60Z', '#dff1f3'); path(g, 'M146 60 V30 H182 L212 60Z', '#dff1f3'); for (const x of [76, 224]) { ell(g, x, 112, 28, 28, INK); ell(g, x, 112, 12, 12, '#e8e2da'); } ell(g, 278, 82, 7, 8, '#ffe38a'); })),
};

// Ściana domu
function facade(w, h, o, back) {
  const S = 40, W = Math.round(w * S), H = Math.round(h * S);
  return pen(W, H, g => {
    g.fillStyle = o.wall; g.fillRect(0, 0, W, H); g.lineWidth = 2; g.strokeStyle = '#3a323030';
    for (let i = 0; i < W * H / 3800; i++) { const x = (i * 97) % W, y = 14 + ((i * 61) % (H - 30)); path(g, `M${x} ${y} h16 v8 h-16z`); }
    g.strokeStyle = INK; g.lineWidth = 4;
    const top = o.label && !back ? 62 : 26, floors = Math.max(1, Math.floor((H - top) / 130));
    const n = Math.max(2, Math.floor(W / 92)), dw = 62, mid = W / 2;
    for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) {
      const x = W * (i + .5) / n, y = top + f * 122, low = f === floors - 1;
      if (low && !back && Math.abs(x - mid) < 78) continue;
      box(g, x - 27, y, 54, 60, '#fff'); box(g, x - 21, y + 6, 42, 48, '#bfe3ee'); path(g, `M${x} ${y + 6} v48 M${x - 21} ${y + 28} h42`);
      g.fillStyle = '#ffffff90'; g.beginPath(); g.moveTo(x - 18, y + 50); g.lineTo(x + 8, y + 9); g.lineTo(x + 16, y + 9); g.lineTo(x - 10, y + 50); g.fill();
      if (low) { box(g, x - 30, y + 60, 60, 12, '#c98d5b'); for (let k = -20; k < 28; k += 13) ell(g, x + k, y + 56, 6, 6, ['#ff8fa3', '#ffc93c', '#fff'][(k + 20) % 3]); }
    }
    if (!back) {
      box(g, mid - dw / 2 - 5, H - 116, dw + 10, 118, '#fff'); box(g, mid - dw / 2, H - 110, dw, 112, o.door || '#f08a24'); box(g, mid - 18, H - 98, 36, 34, '#dff1f3'); dot(g, mid + 21, H - 48, 4);
      if (o.label) { g.font = '800 34px Grandstander,"Comic Sans MS",sans-serif'; const t = Math.min(W - 24, g.measureText(o.label).width + 34); box(g, mid - t / 2, 8, t, 44, '#fffaf0'); g.fillStyle = INK; g.textAlign = 'center'; g.fillText(o.label, mid, 42, t - 14); }
    }
    g.fillStyle = '#7fb05c'; for (let x = 0; x < W; x += 9) if (back || Math.abs(x - mid) > 44) g.fillRect(x, H - 7 - (x * 7 % 9), 5, 18);
    g.lineWidth = 6; g.strokeRect(1, 1, W - 2, H - 2);
  });
}
function roofTex(col) { return pen(128, 128, g => { g.fillStyle = col; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#3a323066'; g.lineWidth = 3; for (let y = 0; y < 5; y++) for (let x = -1; x < 5; x++) { g.beginPath(); g.arc(x * 32 + (y % 2) * 16 + 16, y * 32 - 16, 16, 0, 3.142); g.stroke(); } }); }

// Podłoga świata: R = [x1,z1,x2,z2] w jednostkach świata
const HALF = 112;
const ROADS = [[-76, -76, 76, -76], [76, -76, 76, 76], [76, 76, -76, 76], [-76, 76, -76, -76], [-112, 0, 112, 0], [0, -112, 0, 112], [-38, -76, -38, 0], [0, -38, 76, -38], [38, 0, 38, 76]];
const ZEBRA = [[0, -24, 0], [0, 24, 0], [-24, 0, 1], [24, 0, 1]];
// miejsca postojowe w Starym Mieście: x, z, szerokość, długość i zjazd przez chodnik
const ZATOKI = [[7.1, 20.6, 3.7, 8.2, [5.2, 22, 1.9, 5.4]], [-10.8, -38.4, 3.7, 9, [-7.1, -36.6, 1.9, 5.4]], [10.4, 7.1, 7.4, 4, [11.4, 5.2, 5.4, 1.9]], [-11.2, 38.4, 3.6, 5.2, [-7.6, 39.2, 2.4, 3.6]], [84.2, -66.6, 4, 31, [82.6, -54, 1.6, 6]], [84.2, 48.6, 4.4, 27.4, [82.6, 60, 1.6, 6]]];
function drawGround(size) {
  return pen(size, size, g => {
    const k = size / (HALF * 2); g.scale(k, k); g.translate(HALF, HALF);
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const C = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
    const blob = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.283, q = r * (1 + .09 * Math.sin(a * 3 + x) + .06 * Math.sin(a * 5)); g.lineTo(x + Math.cos(a) * q * 1.25, y + Math.sin(a) * q); } g.fill(); };
    R(-HALF, -HALF, 224, 224, '#bcdc88'); let q7 = 11; const rr = () => (q7 = q7 * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) blob(rr() * 224 - 112, rr() * 224 - 112, 4 + rr() * 9, i % 2 ? '#b2d57d' : '#c8e498');
    R(-71, 5, 66, 66, '#aed878'); R(6, -70, 64, 64, '#bdd683');
    g.fillStyle = '#f7e0a4'; g.beginPath(); g.moveTo(-HALF, 113); for (let x = -HALF; x <= HALF; x += 2) g.lineTo(x, 88 + Math.sin(x / 11) * 2 + Math.abs(x) / 112 * 8); g.lineTo(HALF, 113); g.fill();
    // park
    g.strokeStyle = '#f7e8bd'; g.lineWidth = 3; path(g, 'M-6 6 Q-24 40 -20 70 M-70 20 Q-40 26 -6 30 M-60 70 Q-66 40 -40 24');
    blob(-42, 48, 12.5, '#f3e2ae'); blob(-42, 48, 11, '#c9b68c'); blob(-42, 48, 8.4, '#7cc7d8'); g.strokeStyle = '#ffffffb0'; g.lineWidth = .35; path(g, 'M-50 46 q2-1.5 4 0 t4 0 M-42 53 q2-1.5 4 0 t4 0 M-38 43 q2-1.5 4 0');
    C(-18, 20, 11, 10, '#f5cf9b');
    g.strokeStyle = '#d98a72'; g.lineWidth = 3.4; path(g, 'M-7 65 Q-36 71 -69 66');
    // budowa, farma
    blob(19, 40, 11, '#dcb983'); blob(19, 42, 6.5, '#a87a4f'); blob(19, 42.5, 4.8, '#7d573a');
    R(44, 44, 26, 26, '#b9e58f'); for (const [x, z] of [[62, 66], [48, 66], [66, 48]]) blob(x, z, 3.2, '#c8ee9f'); g.fillStyle = '#d9b48a'; g.beginPath(); g.roundRect ? g.roundRect(45.4, 44.7, 8.2, 9.8, 1) : g.rect(45.4, 44.7, 8.2, 9.8); g.fill(); g.strokeStyle = '#f2dcae'; g.lineWidth = 3; path(g, 'M44 57 H56'); g.fillStyle = '#ece6da'; for (let x = 44.5; x < 55; x += 1.72) { g.beginPath(); g.roundRect ? g.roundRect(x, 56, 1.3, 2, .16) : g.rect(x, 56, 1.3, 2); g.fill(); };
    R(44, 8, 26, 32, '#c5dd84');
    // trawka
    
    // ulice
    const seg = (w, c, dash) => { g.lineWidth = w; g.strokeStyle = c; g.setLineDash(dash || []); g.lineCap = dash ? 'butt' : 'round'; for (const r of ROADS) { g.beginPath(); g.moveTo(r[0], r[1]); g.lineTo(r[2], r[3]); g.stroke(); } };
    seg(14.4, '#a9a498'); seg(14.1, '#e6ddd0'); seg(10.6, '#bcb8b0'); seg(10, '#55525c'); seg(.32, '#f8fbff', [2.2, 1.8]); g.setLineDash([]);
    C(0, 0, 18.95, 18.95, '#a9a498'); C(0, 0, 18.8, 18.8, '#e6ddd0'); C(0, 0, 16.8, 16.8, '#bcb8b0'); C(0, 0, 16.5, 16.5, '#55525c');
    g.strokeStyle = '#f8fbff'; g.lineWidth = .32; g.setLineDash([2.2, 1.8]); g.beginPath(); g.arc(0, 0, 11.5, 0, 7); g.stroke(); g.setLineDash([]);
    C(0, 0, 6.8, 6.8, '#bcb8b0'); C(0, 0, 6.5, 6.5, '#a9d873');
    for (const [a, b] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) R(a ? (a > 0 ? 16 : -21) : -5, b ? (b > 0 ? 16 : -21) : -5, a ? 5 : 10, b ? 5 : 10, '#55525c');
    for (const [x, z, v] of [...ZEBRA, ...PASY]) for (let i = -4; i <= 4; i += 2) v ? R(x - 2, z + i - .5, 4, 1, '#f8fbff') : R(x + i - .5, z - 2, 1, 4, '#f8fbff');
    // parking
    // parkingi i zatoki: asfalt, krawężnik dookoła, wjazd od ulicy i linie między miejscami
    const postoj = (x, z, w, h, od) => { R(x - .22, z - .22, w + .44, h + .44, '#a9a498'); R(x - .14, z - .14, w + .28, h + .28, '#bcb8b0'); R(x, z, w, h, '#56535c'); if (od) R(...od, '#c9c3b8'); };
    for (const q of ZATOKI) postoj(...q);
    postoj(28, -17, 32, 10.1); g.strokeStyle = '#f8fbff'; g.lineWidth = .3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(28 + i * 4, -17); g.lineTo(28 + i * 4, -11); g.stroke(); }
  });
}
// Przykładowa kartka z rysunkami, na niej można sprawdzić wycinanie
function samplePhoto() {
  const c = cv(900, 640), g = c.getContext('2d'), a = g.createLinearGradient(0, 0, 900, 640);
  a.addColorStop(0, '#f4efe2'); a.addColorStop(1, '#cfc8ba'); g.fillStyle = a; g.fillRect(0, 0, 900, 640);
  g.lineJoin = g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = '#2b2b3a';
  const P = (d, f) => path(g, d, f);
  P('M70 240 L74 150 Q90 130 150 132 L190 78 L300 74 L346 130 Q410 134 414 170 L410 244Z', '#f06a9b'); P('M176 130 L204 92 L240 90 L242 130Z', '#d8eef6'); ell(g, 150, 244, 36, 36, '#4a4a5a'); ell(g, 338, 246, 36, 36, '#4a4a5a');
  ell(g, 620, 130, 66, 62, '#8ed081'); dot(g, 598, 120, 9); dot(g, 642, 122, 9); P('M590 150 Q620 178 652 148'); P('M580 80 L560 34 M660 80 L684 36'); P('M584 188 L566 300 L590 300 L614 250 L640 302 L668 298 L652 186Z', '#8ed081'); P('M570 210 L520 180 M664 206 L716 168');
  P('M120 590 V430 H350 V592Z', '#ffd36b'); P('M94 434 L236 330 L378 430Z', '#7a6fd0'); P('M206 590 V504 H262 V590Z', '#d8643f'); P('M144 460 H188 V500 H144Z', '#d8eef6'); P('M284 460 H328 V500 H284Z', '#d8eef6');
  P('M560 560 Q540 440 640 452 L660 410 L690 440 L728 412 L738 470 Q760 500 730 530 L726 590 H700 L694 556 H610 L604 592 H578Z', '#f3a04c'); dot(g, 684, 476, 7); dot(g, 716, 478, 7); P('M560 520 Q500 500 520 430');
  return c;
}
