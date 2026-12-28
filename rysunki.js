// Rysunki, które działają: każdy rodzaj ma swoją funkcję, rozsądną wielkość i własne przyciski.
// Nowy rodzaj to jeden wpis w RODZAJE i, jeśli coś robi, jedna funkcja w ROBI.
const Rysunki = (() => {
  // nazwa, wysokość: zwykła, najmniejsza, największa, co można z tym zrobić
  const RODZAJE = {
    car: ['Auto', 2.2, 1.5, 3, 'Podejdź i naciśnij „Wsiądź”. Autem jeździ się tak jak każdym innym.'],
    rower: ['Rower', 1.5, 1.2, 1.75, 'Podejdź i naciśnij „Wsiądź”. Pedałujesz, a koła się kręcą.'],
    motor: ['Motor', 1.6, 1.3, 1.9, 'Podejdź i naciśnij „Wsiądź”. Kask zakłada się sam.'],
    lodz: ['Łódka', 2.6, 1.6, 4, 'Postaw ją przy wodzie. Pływa szybko, a po lądzie ledwo się toczy.'],
    samolot: ['Samolot', 2.6, 1.8, 4, 'Wsiądź i naciśnij „W górę”. Kierujesz tak jak autem.'],
    heli: ['Śmigłowiec', 2.8, 2, 4, 'Wsiądź i naciśnij „W górę”. Kierujesz tak jak autem.'],
    rakieta: ['Rakieta', 5, 3, 9, 'Wsiądź i naciśnij „W górę”. Trzy, dwa, jeden, start!'],
    person: ['Postać', 2.1, 1.2, 2.25, 'Chodzi po okolicy i lubi rozmawiać. W albumie możesz nią zagrać.'],
    animal: ['Zwierzak', 1.2, .5, 2.2, 'Biega po okolicy. Podejdź i go pogłaszcz.'],
    house: ['Dom', 7.5, 5, 15, 'Ma prawdziwe drzwi. Podejdź i naciśnij „Wejdź”.'],
    sklep: ['Sklep', 6.5, 5, 12, 'Wejdź do środka i zrób zakupy.'],
    tree: ['Drzewo', 6, 3, 11, 'Potrząśnij nim, a spadną owoce.'],
    kwiat: ['Kwiatek', 1.1, .4, 1.9, 'Powąchaj go albo podlej, a urośnie.'],
    jedzenie: ['Jedzenie', .9, .4, 1.5, 'Można je zjeść. Po chwili pojawi się znowu.'],
    pilka: ['Piłka', .9, .5, 1.5, 'Kopnij ją! Toczy się i odbija.'],
    skrzynia: ['Pudło', 1, .5, 1.8, 'Można je przesuwać i wjechać w nie autem.'],
    krzeslo: ['Krzesło lub ławka', 1.4, .9, 2, 'Usiądź i odpocznij.'],
    lozko: ['Łóżko', 1.4, .9, 2.2, 'Połóż się i wyśpij.'],
    lampa: ['Lampa', 4, 1.2, 6, 'Świeci w nocy. Możesz ją zgasić i zapalić.'],
    trampolina: ['Trampolina', 1, .6, 1.8, 'Wskocz na nią i leć w górę.'],
    radio: ['Radio lub instrument', 1.2, .5, 2, 'Gra muzykę, a ludzie obok tańczą.'],
    znak: ['Znak drogowy', 3, 2, 4, 'Postaw go przy drodze, a auta zwolnią.'],
    skarb: ['Skarb', 1, .4, 1.6, 'Otwórz go. Raz dziennie są w nim monety.'],
    slonce: ['Słońce lub gwiazda', 3.5, 1.5, 6, 'Wisi wysoko i świeci, a w nocy najjaśniej.'],
    chmura: ['Chmura', 3, 1.5, 6, 'Pływa po niebie i podlewa wszystko deszczem.'],
    other: ['Dekoracja', 2, .4, 4.5, 'Stoi tam, gdzie ją postawisz. Lekkie rzeczy przewróci auto.'],
    floor: ['Kartka na ziemi', 14, 4, 24, 'Leży na ziemi jak dywan.'], frame: ['Obraz w ramie', 4.5, 2, 8, 'Twój obraz na wystawie.'], kit: ['Model 3D', 1, .5, 1.6, ''],
  };
  const JADA = /^(car|rower|motor|lodz|samolot|heli|rakieta)$/, FIZ = /^(pilka|skrzynia)$/, NIEBO = /^(slonce|chmura)$/, PI = Math.PI;
  let g = null, you = null, K = null, siad = null; const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v, D = o => Math.hypot(o.x - you.x, o.z - you.z);
  const skala = (t, h) => { const r = RODZAJE[t] || RODZAJE.other; return clamp(+h || r[1], r[2], r[3]); };

  // ---------- co jest na kartce ----------
  // Wzory: proste rysunki każdego rodzaju. Służą za ikony na przyciskach i za przykłady, z którymi porównuje się kartkę.
  // Wpis: szerokość, wysokość i ścieżki [kształt, kolor]. O x y r to koło.
  const O = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, KOLKO = (x, y) => [O(x, y, 17), '#4a4a5a'], B = '#fffaf0', NIEB = '#8fd3ff', BR = '#a9744c', ZO = '#ffc93c', CZ = '#e5483a', ZI = '#7fb74e';
  const WZORY = {
    car: [[200, 104, [['M8 82V56Q14 44 50 42L74 12H132L156 42Q192 46 192 82Z', CZ], ['M80 20H102V42H64ZM108 20H128L144 42H108Z', NIEB], KOLKO(50, 84), KOLKO(150, 84)]], [220, 116, [['M8 92V8H146V92ZM146 34H184L212 62V92H146Z', '#3f8fd2'], KOLKO(46, 96), KOLKO(176, 96)]], [200, 90, [['M6 70V50Q40 34 70 34Q100 6 140 30Q190 36 194 70Z', ZO], KOLKO(46, 70), KOLKO(154, 70)]]],
    rower: [[200, 130, [[O(44, 88, 36), B], [O(156, 88, 36), B], ['M44 88L78 40H138L92 88ZM156 88L132 26H150M78 40L72 26H60H86', '']]], [200, 140, [[O(40, 98, 34), ''], [O(160, 98, 34), ''], ['M40 98L70 50L100 98ZM100 98L140 48L160 98M70 50L64 36H50M140 48L134 28L112 32M70 50H140', '']]]],
    motor: [[210, 130, [[O(42, 92, 32), '#8a8590'], [O(168, 92, 32), '#8a8590'], ['M36 74L60 44L110 52L140 30L156 34L172 82L108 96L72 92Z', '#8e5aa8'], ['M140 30L126 12', '']]]],
    lodz: [[200, 160, [['M12 112H188L160 150H44Z', BR], ['M96 110V8L170 98H96ZM88 100V30L36 100Z', B]]], [220, 100, [['M8 50H212Q190 92 160 92H56Q24 92 8 50Z', CZ], ['M80 50V20H150V50Z', B]]]],
    samolot: [[240, 100, [['M8 14H34L60 42H190Q232 46 232 60Q228 74 186 76H52Q22 74 8 14Z', B], ['M100 58L74 94H106L146 58Z', '#3f8fd2']]], [220, 180, [['M104 8Q116 8 118 60L212 110V126L118 104L114 150L138 168H76L98 150L94 104L8 126V110L92 60Q96 8 104 8Z', NIEB]]]],
    heli: [[220, 130, [['M20 12H190M108 12V34', ''], ['M64 48Q72 32 112 32Q160 34 162 70Q160 102 110 102H92Q62 98 58 66L10 54V38Z', ZI], ['M76 122H154M92 102V122M130 102V122', '']]]],
    rakieta: [[110, 220, [['M55 6Q88 44 86 96V170H24V96Q22 44 55 6Z', B], ['M24 130L6 192H24ZM86 130L104 192H86Z', CZ], [O(55, 82, 15), NIEB], ['M38 172L55 214L72 172Z', '#ffa630']]]],
    person: [[110, 210, [[O(55, 38, 32), '#f3cfae'], ['M34 72H76L84 142H26Z', '#3f8fd2'], ['M36 142V204H50V146M60 146V204H74V142', '#4a4a66'], ['M34 80L8 124M76 80L102 124', '']]], [120, 200, [[O(60, 32, 24), ''], ['M60 56V126L30 192M60 126L90 192M60 76L16 100M60 76L104 100', '']]], [120, 200, [[O(60, 36, 28), '#f3cfae'], ['M60 62L104 150H16Z', '#ff8fa3'], ['M46 150V194M74 150V194M44 82L10 110M76 82L110 110', '']]]],
    animal: [[210, 140, [['M30 54H150V98H30Z', '#f3a04c'], [O(166, 46, 28), '#f3a04c'], ['M148 26L146 6L164 18M172 18L188 6V26', '#f3a04c'], ['M40 98V132M64 98V132M116 98V132M140 98V132M30 60Q10 50 14 24', '']]], [150, 150, [['M34 70Q30 140 76 142Q122 140 116 70Z', '#cfcac4'], ['M36 60Q30 20 40 8L58 26H92L110 8Q120 24 114 60Q104 92 76 92Q44 92 36 60Z', '#cfcac4'], ['M114 120Q144 120 138 90', '']]], [190, 130, [['M20 60Q60 20 110 44L134 14L176 34L170 60L140 70Q130 110 90 108H50Q16 100 20 60Z', B], ['M54 106V124M100 106V124', '']]]],
    house: [[170, 170, [['M28 78V162H142V78Z', '#ffd36b'], ['M8 82L85 10L162 82Z', '#c8553d'], ['M70 162V112H100V162Z', BR], ['M40 96H60V116H40ZM112 96H132V116H112Z', NIEB]]], [200, 150, [['M22 70V142H178V70Z', B], ['M8 72L46 14H154L192 72Z', '#7a6fd0'], ['M84 142V94H116V142Z', BR]]], [120, 200, [['M12 12H108V192H12Z', '#d98a6e'], ['M26 28H50V52H26ZM70 28H94V52H70ZM26 72H50V96H26ZM70 72H94V96H70ZM26 116H50V140H26ZM70 116H94V140H70Z', NIEB], ['M46 192V158H74V192Z', BR]]]],
    sklep: [[210, 150, [['M12 34H198V142H12Z', '#fff3c4'], ['M8 8H202V46H8Z', CZ], ['M30 62H100V112H30Z', NIEB], ['M130 142V68H176V142Z', BR]]]],
    tree: [[130, 180, [['M52 172V96H78V172Z', BR], ['M65 8Q114 12 118 60Q114 110 65 110Q16 110 12 60Q16 12 65 8Z', ZI]]], [120, 190, [['M50 182V150H70V182Z', BR], ['M60 8L88 62H76L102 108H86L112 152H8L34 108H18L44 62H32Z', '#5f9a3c']]], [150, 180, [['M64 172V104H88V172Z', BR], [O(48, 74, 34), ZI], [O(104, 74, 34), ZI], [O(76, 44, 36), ZI]]]],
    kwiat: [[110, 190, [['M55 90V182', ''], ['M55 150Q26 146 30 122Q52 122 55 150Z', ZI], [O(55, 24, 17), '#ff8fa3'], [O(28, 44, 17), '#ff8fa3'], [O(82, 44, 17), '#ff8fa3'], [O(38, 76, 17), '#ff8fa3'], [O(72, 76, 17), '#ff8fa3'], [O(55, 52, 16), ZO]]], [100, 180, [['M50 70V172', ''], ['M50 150Q80 140 78 110Q54 116 50 150Z', ZI], ['M20 14L36 34L50 10L64 34L80 14L78 62Q50 84 22 62Z', CZ]]]],
    jedzenie: [[130, 140, [['M65 38Q108 20 120 70Q116 130 65 132Q14 130 10 70Q22 20 65 38Z', CZ], ['M65 38Q64 18 78 8', '']]], [110, 180, [['M20 74L55 172L90 74Z', '#e9b36c'], [O(55, 46, 38), '#ff8fc4']]], [200, 90, [['M10 20Q30 82 100 82Q170 82 190 20L176 14Q150 50 100 50Q48 50 24 14Z', ZO]]]],
    pilka: [[140, 140, [[O(70, 70, 62), B], ['M70 40L98 60L88 94H52L42 60Z', '#38333a']]], [140, 140, [[O(70, 70, 62), CZ], ['M8 70H132', '']]]],
    skrzynia: [[150, 130, [['M8 8H142V122H8Z', '#d9a96b'], ['M8 8L142 122M142 8L8 122', '']]], [150, 150, [['M8 8H142V142H8Z', '#ff8fa3'], ['M66 8H84V142H66ZM8 66H142V84H8Z', ZO]]]],
    krzeslo: [[120, 170, [['M20 8V162M20 88H98V162M20 8H36V88', BR]]], [200, 110, [['M10 8H190V44H10ZM10 58H190V72H10Z', BR], ['M28 72V104M172 72V104', '']]]],
    lozko: [[230, 110, [['M12 12V102M12 60H218V102M218 44V102', ''], ['M20 40H64V60H20Z', B], ['M64 44H218V76H64Z', '#ff8fa3']]]],
    lampa: [[80, 200, [['M40 58V190M20 192H60', ''], ['M40 10L70 58H10Z', ZO]]], [80, 210, [['M34 60H46V200H34Z', '#5d5762'], [O(40, 34, 26), ZO]]]],
    trampolina: [[220, 90, [['M10 10H210V32H10Z', '#3f8fd2'], ['M28 32V82M192 32V82', '']]]],
    radio: [[190, 130, [['M8 36H182V122H8Z', '#1f8a8c'], [O(54, 80, 25), '#ddd'], ['M106 56H164M106 78H164M34 36L84 6', '']]], [100, 220, [['M50 92Q88 96 82 130Q74 144 86 160Q92 210 50 212Q8 210 14 160Q26 144 18 130Q12 96 50 92Z', '#d98a3c'], ['M44 8H56V96H44Z', '#6b4a3a']]]],
    znak: [[100, 200, [['M46 92H54V194H46Z', '#bdb8b2'], ['M50 8L94 88H6Z', ZO]]], [100, 200, [['M46 90H54V194H46Z', '#bdb8b2'], [O(50, 48, 42), CZ], ['M22 40H78V56H22Z', B]]], [100, 200, [['M46 86H54V194H46Z', '#bdb8b2'], ['M10 8H90V88H10Z', '#3f8fd2']]]],
    skarb: [[170, 130, [['M10 54H160V122H10Z', BR], ['M10 54Q10 10 44 10H126Q160 10 160 54Z', '#c98d5b'], ['M74 46H96V72H74Z', ZO]]]],
    slonce: [[190, 190, [['M95 8V34M95 156V182M8 95H34M156 95H182M32 32L52 52M138 138L158 158M158 32L138 52M52 138L32 158', ''], [O(95, 95, 50), ZO]]], [180, 170, [['M90 8L114 62L172 66L127 104L142 162L90 130L38 162L53 104L8 66L66 62Z', ZO]]], [120, 170, [['M84 12Q24 30 26 86Q28 142 92 158Q8 168 8 86Q12 8 84 12Z', '#ffe38a']]]],
    chmura: [[210, 120, [['M44 108Q8 108 10 76Q14 50 46 52Q56 12 100 16Q140 14 150 50Q200 42 200 78Q198 108 164 108Z', B]]], [210, 130, [['M44 92Q8 92 10 62Q14 40 46 42Q56 8 100 10Q140 8 150 40Q200 34 200 66Q198 92 164 92Z', NIEB], ['M60 100L54 122M106 100L100 122M152 100L146 122', '']]]],
    other: [[170, 160, [['M85 150Q8 96 10 50Q14 12 50 12Q76 14 85 40Q94 14 120 12Q156 12 160 50Q162 96 85 150Z', '#ff5d7a']]], [130, 160, [['M65 8Q112 30 118 90Q112 150 65 152Q18 150 12 90Q18 30 65 8Z', B]]]],
    floor: [[190, 130, [['M10 10H180V120H10Z', B], ['M40 90Q70 20 95 70T150 50', '']]]], frame: [[180, 140, [['M8 8H172V132H8Z', BR], ['M26 26H154V114H26Z', NIEB], ['M26 114L70 62L104 100L124 80L154 114Z', ZI]]]],
  };
  const wzor = memo2((k, i) => { const [w, h, L] = WZORY[k][i], c = cv(w, h), x = c.getContext('2d'); x.lineWidth = 7; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = '#2b2326'; for (const [d, f] of L) { const p = new Path2D(d); if (f) { x.fillStyle = f; x.fill(p); } x.stroke(p); } return c; });
  function memo2(f) { const M = {}; return (...a) => M[a] || (M[a] = f(...a)); }
  // opis kształtu: sylwetka, kontury i kolory w małej siatce, a osobno proporcje
  const S = 16; function opisz(c) {
    const q = cv(S * 4, S * 4), x = q.getContext('2d'); x.drawImage(c, 0, 0, S * 4, S * 4); const d = x.getImageData(0, 0, S * 4, S * 4).data, sil = new Float32Array(S * S), ink = new Float32Array(S * S), kol = new Float32Array(S * S * 3); let peln = 0;
    // środek zamkniętych kształtów liczy się jako pełny, nawet gdy jest pusty na kartce
    const N = S * 4, out = new Uint8Array(N * N), st = []; for (let i = 0; i < N; i++) st.push(i, (N - 1) * N + i, i * N, i * N + N - 1); while (st.length) { const i = st.pop(); if (out[i] || d[i * 4 + 3] > 90) continue; out[i] = 1; const X = i % N; if (X) st.push(i - 1); if (X < N - 1) st.push(i + 1); if (i >= N) st.push(i - N); if (i < N * N - N) st.push(i + N); }
    for (let i = 0; i < N * N; i++) { const X = (i % N) >> 2, Y = (i / N | 0) >> 2, p = Y * S + X; if (out[i]) continue; sil[p] += 1 / 16; peln++; const a = d[i * 4 + 3] / 255, r = d[i * 4] * a + 255 * (1 - a), e = d[i * 4 + 1] * a + 255 * (1 - a), f = d[i * 4 + 2] * a + 255 * (1 - a); if (Math.max(r, e, f) < 90) ink[p] += 1 / 16; else { kol[p * 3] += r / 4080; kol[p * 3 + 1] += e / 4080; kol[p * 3 + 2] += f / 4080; } }
    return { sil, ink, kol, A: Math.log(c.width / c.height), peln: peln / N / N };
  }
  const opisW = memo2((k, i) => opisz(wzor(k, i)));
  function podobne(a, b) { let best = 0; for (const f of [0, 1]) { let mn = 0, mx = 0, k = 0, n = 0, t = 0; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const p = y * S + x, q = y * S + (f ? S - 1 - x : x), u = a.sil[p], v = b.sil[q]; mn += Math.min(u, v); mx += Math.max(u, v); t += Math.abs(a.ink[p] - b.ink[q]); if (u > .3 && v > .3) { n++; k += Math.abs(a.kol[p * 3] - b.kol[q * 3]) + Math.abs(a.kol[p * 3 + 1] - b.kol[q * 3 + 1]) + Math.abs(a.kol[p * 3 + 2] - b.kol[q * 3 + 2]); } } const s = mn / mx * .62 + (1 - Math.min(1, k / Math.max(1, n))) * .26 + (1 - Math.min(1, t / S / S * 3)) * .12; best = Math.max(best, s); } return best * Math.exp(-Math.abs(a.A - b.A) * .55); }
  // styk z ziemią: dwa koła i prześwit między nimi to pojazd, dużo nóg to zwierzę
  function dol(c) { const o = osie(c), N = 80, M = Math.max(12, Math.round(N * c.height / c.width)), q = cv(N, M), x = q.getContext('2d'); x.drawImage(c, 0, 0, N, M); const d = x.getImageData(0, 0, N, M).data; let sty = 0, on = 0; for (let i = 0; i < N; i++) { let t = 0; for (let j = Math.round(M * .9); j < M; j++) if (d[(j * N + i) * 4 + 3] > 90) t = 1; if (t && !on) sty++; on = t; } let wid = 0; if (o) { const y = Math.round((o.y + o.r * .55) / c.height * M), r = Math.min(M - 1, y); const run = X => { let l = X, p = X; const a = i => i >= 0 && i < N && d[(r * N + i) * 4 + 3] > 90; while (a(l - 1)) l--; while (a(p + 1)) p++; return (p - l) / N * c.width; }; wid = Math.min(run(Math.round(o.a / c.width * N)), run(Math.round(o.b / c.width * N))) / o.r; } return { sty, kola: o && sty === 2 && wid > 1.1 && wid < 2.3 && c.width > c.height * 1.05 ? o.r / c.height : 0 }; }
  function zgadnij(c) {
    const a = opisz(c), n = dol(c), L = []; for (const k in WZORY) { if (k === 'floor' || k === 'frame') continue; let s = 0; for (let i = 0; i < WZORY[k].length; i++) s = Math.max(s, podobne(a, opisW(k, i))); if (/^(car|rower|motor)$/.test(k)) s += n.kola ? .12 + (k === 'car' ? (.2 - n.kola) : (n.kola - .22)) : -.16; if (k === 'animal') s += n.sty > 2 ? .1 : n.kola ? -.1 : 0; if (k === 'person') s += n.sty === 2 && a.A < 0 ? .05 : -.03; L.push([k, s]); }
    return L.sort((p, q) => q[1] - p[1]).map(q => q[0]);
  }
  // główny kolor rysunku, bez czerni konturu i bieli kartki
  function kolor(c) { const q = cv(24, 24), x = q.getContext('2d'); x.drawImage(c, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data, B = {}; for (let i = 0; i < 576; i++) { const [r, e, f, a] = d.subarray(i * 4, i * 4 + 4), mx = Math.max(r, e, f), mn = Math.min(r, e, f); if (a < 160 || mx < 80 || mx - mn < 36) continue; const b = B[(r >> 5) + '|' + (e >> 5) + '|' + (f >> 5)] ||= [0, 0, 0, 0]; b[0] += r; b[1] += e; b[2] += f; b[3]++; } const t = Object.values(B).sort((a, b) => b[3] - a[3])[0]; return t ? '#' + [0, 1, 2].map(i => Math.round(t[i] / t[3]).toString(16).padStart(2, '0')).join('') : '#e5483a'; }
  const ikona = k => { const w = wzor(k, 0), c = cv(w.width, w.height); c.getContext('2d').drawImage(w, 0, 0); c.setAttribute('aria-hidden', 'true'); return c; };
  // wybór rodzaju: najpierw trzy najlepsze propozycje, potem cała lista
  function wybor(f, zmiana) {
    const L = zgadnij(f.c), box = document.createElement('div'); box.className = 'rodz'; if (!f.type) f.type = L[0]; let all = false;
    const rys = () => { box.textContent = ''; const l = all ? Object.keys(RODZAJE).filter(k => k !== 'kit') : [...new Set([f.type, ...L])].slice(0, 4); for (const k of l) { const b = document.createElement('button'); b.type = 'button'; b.append(ikona(k), RODZAJE[k][0]); b.setAttribute('aria-pressed', f.type === k); b.onclick = () => { f.type = k; all = false; rys(); zmiana && zmiana(k); }; box.append(b); } if (!all) { const b = document.createElement('button'); b.type = 'button'; b.className = 'alt'; b.textContent = 'Coś innego…'; b.onclick = () => { all = true; rys(); }; box.append(b); } }; rys(); f.pokaz = k => { f.type = k; all = false; rys(); }; return box;
  }

  // ---------- modele ----------
  const szer = o => o.size * o.canvas.width / o.canvas.height;
  // koło wycięte z rysunku: krążek z obrazkiem po obu stronach i prawdziwą oponą
  function kolo(c, cx, cy, r, R, gr) { const s = 128, q = cv(s, s), x = q.getContext('2d'); x.fillStyle = '#f4efe4'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.save(); x.clip(); x.drawImage(c, cx - r, cy - r, r * 2, r * 2, 0, 0, s, s); x.restore(); const t = new TH.CanvasTexture(q), G = new TH.Group(), geo = new TH.CircleGeometry(R * .9, 24), m = new TH.MeshToonMaterial({ map: t, gradientMap: Mat.ramp }); for (const k of [1, -1]) { const e = new TH.Mesh(geo, m); e.position.x = k * gr * .52; e.rotation.y = k * PI / 2; G.add(e); } const o = new Kit(); o.add(G3.ring(.1, 2 * PI, 22), '#332f39', 0, 0, 0, { s: [R * .93, R * .93, gr * 5], r: [0, PI / 2, 0] }); G.add(still(o, Mat.inkFine)); return G; }
  // miejsca kół na rysunku, w pikselach
  function osie(c) { const N = 120, M = Math.max(20, Math.round(N * c.height / c.width)), q = cv(N, M), x = q.getContext('2d'); x.drawImage(c, 0, 0, N, M); const d = x.getImageData(0, 0, N, M).data, bot = []; for (let i = 0; i < N; i++) { let b = -99; for (let j = M - 1; j >= 0; j--) if (d[(j * N + i) * 4 + 3] > 90) { b = j; break; } bot.push(b); } const lo = Math.max(...bot), e = Math.max(1, M * .05), cl = []; let c0 = -1; for (let i = 0; i <= N; i++) { const on = i < N && lo - bot[i] < e; if (on && c0 < 0) c0 = i; if (!on && c0 >= 0) { const l = cl[cl.length - 1]; if (l && c0 - l[1] < N * .06) l[1] = i; else cl.push([c0, i]); c0 = -1; } } const k = c.width / N; if (cl.length < 2 || cl[cl.length - 1][0] - cl[0][1] < N * .16) return null; const A = cl[0], B = cl[cl.length - 1], ch = Math.min(A[1] - A[0], B[1] - B[0]), r = clamp((ch * ch / 4 + e * e) / (2 * e), N * .1, N * .21), a = clamp((A[0] + A[1]) / 2, r, N), b = clamp((B[0] + B[1]) / 2, 0, N - r); return { a: a * k, b: b * k, r: r * k, y: (lo + 1 - r) * k }; }
  // rower i motor: mechanika prawdziwego jednośladu, a rama i koła z kartki
  function jednoslad(o) {
    const n = o.type, c = o.canvas, g0 = car(n, kolor(c), ''), u = g0.userData, zf = u.at[0][2], zr = u.at[2][2], R = u.at[0][3], q = osie(c) || { a: c.width * .22, b: c.width * .78, r: Math.min(c.width * .19, c.height * .3), y: c.height - Math.min(c.width * .19, c.height * .3) }, F = o.flip ? -1 : 1, sx = (zf - zr) / (q.b - q.a), H = c.height * sx, top = (q.y) * sx + R, sy = top > 1.75 ? (1.75 - R) / (q.y * sx) : top < 1.05 ? (1.05 - R) / Math.max(1, q.y * sx) : 1;
    const cut = cv(c.width, c.height), x = cut.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'destination-out'; for (const a of [q.a, q.b]) { x.beginPath(); x.arc(a, q.y, q.r * 1.04, 0, 7); x.fill(); } x.fillRect(0, q.y + q.r * .55, c.width, c.height);
    const body = inflate(cut, H, n === 'rower' ? .055 : .2, 'flat'), W = c.width * sx; body.rotation.y = -F * PI / 2; body.scale.y = sy; const mid = (q.a + q.b) / 2 * sx - W / 2; body.position.set(0, R - u.by - (H - q.y * sx) * sy, (zf + zr) / 2 - mid * F); u.bones[0].add(body);
    for (const i of [1, 2, 3, 4]) u.bones[i].scale.setScalar(.001); u.kola2 = []; [[F > 0 ? q.b : q.a, zf, 5, 1], [F > 0 ? q.a : q.b, zr, 0, 3]].forEach(([cx, z, b, i]) => { const m = kolo(c, cx, q.y, q.r, R, n === 'rower' ? .09 : .17), B = u.bones[b], p = b ? [1.1, .6] : [0, 0]; if (b) p[0] = u.two.piv[0], p[1] = u.two.piv[1]; m.position.set(0, R - p[0], z - p[1]); B.add(m); u.kola2.push([m, i]); }); u.rys = 1; const k = clamp(o.size / RODZAJE[n][1], .85, 1.12); g0.scale.setScalar(k); return g0;
  }
  // maszyny latające i łódka: wypukły rysunek, a do tego śmigło, skrzydła albo dysze
  function lataj(o) {
    const c = o.canvas, h = o.size, w = szer(o), t = o.type, F = o.flip ? -1 : 1, G = new TH.Group(), b = new TH.Group(), T = t === 'rakieta' ? Math.min(w * .42, 1.4) : clamp(Math.min(w, h) * .3, .35, 1.3), m = inflate(c, h, T, t === 'rakieta' ? 'soft' : 'flat'), col = kolor(c), k = new Kit(), u = { kind: 'draw', len: t === 'rakieta' ? 1.4 : w / 2, spec: { top: { lodz: 62, samolot: 210, heli: 150, rakieta: 260 }[t], hd: [6, 9, 8, .9], L: w / 2, n: 'swoją maszynę', big: w > 6 ? 1 : 0 }, h };
    if (t === 'rakieta') m.rotation.y = 0; else m.rotation.y = -F * PI / 2; G.add(b); b.add(m); const pr = memo('smigloR', () => { const q = new Kit(); q.rb('#fffaf0', .16, 2, .06, .03, 0, 0, 0); q.rb('#e5483a', .17, .3, .065, .02, 0, .86, 0); q.rb('#e5483a', .17, .3, .065, .02, 0, -.86, 0); q.ball('#ffc93c', .17, 0, 0, .04, { n: 10 }); return q; });
    if (t === 'samolot') { for (const s of [1, -1]) { k.rb(col, w * .46, .12, w * .2, .05, s * (T + w * .2), h * .45, 0, { r: [0, s * .14, s * .05] }); k.rb('#fffaf0', w * .07, .13, w * .19, .05, s * (T + w * .36), h * .45 + .0, -s * 0, { r: [0, s * .14, s * .05] }); k.rb(col, w * .16, .1, w * .1, .04, s * (T * .6 + w * .07), h * .62, -w * .42); } const q = still(pr, Mat.inkFine); q.position.set(0, h * .42, w / 2 + .1); q.scale.setScalar(clamp(h * .3, .6, 1.1)); b.add(q); u.smiglo = [q, 'z', 26]; for (const [x, z] of [[.5, w * .16], [-.5, w * .16], [0, -w * .36]]) { k.cap('#8f8a90', .05, .05, .5, x, .45, z, { n: 6 }); k.cyl('#332f39', .22, .16, x, .22, z, { r: [0, 0, PI / 2], n: 12 }); } b.position.y = .2; }
    if (t === 'heli') { const q = still(memo('wirnikR', () => { const e = new Kit(); e.box('#fffaf0', .3, .06, 6.4, 0, 0, 0); e.box('#fffaf0', 6.4, .06, .3, 0, 0, 0); for (const [x, z] of [[0, 3], [0, -3], [3, 0], [-3, 0]]) e.box('#e5483a', z ? .32 : .5, .07, z ? .5 : .32, x, 0, z); e.cyl('#8f8a90', .16, .3, 0, -.1, 0, { n: 10 }); return e; }), Mat.inkFine); q.position.y = h + .15; b.add(q); u.smiglo = [q, 'y', 17]; for (const s of [1, -1]) { k.cap('#8f8a90', .07, .07, w * .55, s * (T + .1), .08, 0, { r: [PI / 2, 0, 0], n: 7 }); for (const z of [.16, -.16]) k.cap('#8f8a90', .05, .05, .6, s * T * .8, .36, z * w, { r: [0, 0, s * .5], n: 6 }); } b.position.y = .12; }
    if (t === 'rakieta') { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; k.rb('#e5483a', .1, h * .22, w * .28, .04, Math.sin(a) * w * .3, h * .13, Math.cos(a) * w * .3, { r: [0, a, 0] }); } k.cyl('#5d5762', w * .16, .3, 0, .12, 0, { t: 1.5, n: 14 }); u.ogien = 1; }
    if (t === 'lodz') { k.ball(col, [T * 1.15, h * .2, w * .46], 0, h * .16, 0, { n: 16, m: 8 }); k.rb('#c98d5b', T * 1.7, .1, w * .6, .04, 0, h * .3, 0); u.lodz = 1; }
    if (k.p.length) b.add(still(k, Mat.inkFine)); u.nad = b; if (t !== 'lodz') u.spec.fly = 1; G.userData = u; return G;
  }
  // dom: rysunek z przodu i z tyłu, a między nimi prawdziwa bryła z drzwiami
  function dom(o) { const c = o.canvas, h = o.size, w = szer(o), gl = clamp(w * .62, 3, 7), G = new TH.Group(), m = inflate(c, h, gl / 2, 'flat'); G.add(m); const k = new Kit(), dw = clamp(h * .16, 1.15, 1.7), dh = clamp(h * .3, 2.3, 2.9), z = gl / 2 + .02; k.rb('#fffaf0', dw + .3, dh + .2, .16, .05, 0, dh / 2 + .05, z); k.rb('#a05a2c', dw, dh, .2, .05, 0, dh / 2, z + .02, { mt: 'deski' }); k.ball('#ffc93c', .09, dw * .34, dh * .48, z + .16, { n: 8 }); k.rb('#d9cfc0', dw + .8, .16, .9, .05, 0, .08, z + .4); if (o.type === 'sklep') { for (let i = 0; i < 7; i++) k.rb(i % 2 ? '#fffaf0' : '#e5483a', (w * .7) / 7, .1, 1.1, .03, (i - 3) * w * .1, dh + .55, z + .5, { r: [.35, 0, 0] }); k.rb('#ffc93c', w * .5, .6, .14, .05, 0, dh + 1.15, z + .08); } G.add(still(k, Mat.inkFine)); G.userData = m.userData; o.box = [Math.max(1.2, w * .44), gl / 2]; o.solid = 0; o.gl = gl; return G; }
  // rzecz z fizyką: leży, a po kopnięciu leci
  function rzecz(o) { const h = o.size, w = szer(o), kula = o.type === 'pilka', r = kula ? h / 2 : Math.max(w, h) / 2, gr = kula ? h * .46 : Math.min(w, h) * .4, m = inflate(o.canvas, h, gr, kula ? 'soft' : 'flat'), G = new TH.Group(); m.position.y = -h / 2; G.add(m); G.userData = { ...m.userData, fizR: { r: kula ? r : Math.min(r, .9), h, masa: kula ? .008 : .02, odbicie: kula ? .7 : .22, tarcie: kula ? .25 : .7, kula: kula ? 1 : 0, pol: [w / 2, h / 2, gr], dzwiek: kula ? 'boing' : 'chop' } }; return G; }
  function zwykly(o) { const c = o.canvas, h = o.size, w = szer(o), t = o.type, G = new TH.Group(), m = inflate(c, h, t === 'lozko' ? clamp(w * .22, .5, .9) : t === 'krzeslo' ? clamp(w * .32, .3, .6) : t === 'trampolina' ? w * .42 : t === 'chmura' ? h * .4 : Math.min(w, h) * (t === 'tree' ? .34 : .2), /^(lozko|krzeslo|skarb|radio|trampolina)$/.test(t) ? 'flat' : 'soft'); G.add(m); G.userData = m.userData; if (o.flip) m.rotation.y = PI; o.solid = NIEBO.test(t) || t === 'jedzenie' || t === 'kwiat' || t === 'trampolina' ? 0 : t === 'tree' ? clamp(w * .12, .3, .9) : t === 'lampa' || t === 'znak' ? .3 : Math.min(w * .32, 2.5); return G; }
  // stawia model; zwraca grupę albo null, gdy tym rodzajem zajmuje się gra
  function model(o) {
    o.box = null; if (/^(rower|motor)$/.test(o.type)) return jednoslad(o); if (/^(lodz|samolot|heli|rakieta)$/.test(o.type)) return lataj(o); if (o.type === 'house' || o.type === 'sklep') return dom(o); if (FIZ.test(o.type)) return rzecz(o);
    return zwykly(o);
  }
  const drzwi = () => g ? g.mine.filter(o => (o.type === 'house' || o.type === 'sklep') && o !== g.placing && o.g).map(o => o.drzwi && o.drzwi.r === o.rot && o.drzwi.a === o.x ? o.drzwi : (o.drzwi = { r: o.rot, a: o.x, x: o.x + Math.sin(o.rot) * (o.gl / 2 + 1.5), z: o.z + Math.cos(o.rot) * (o.gl / 2 + 1.5), h: o.rot, kind: o.type === 'sklep' ? 'SKLEP' : 'dom', seed: [...o.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) / 9973, nm: o.type === 'sklep' ? 'Twój sklep' : 'Dom z twojego rysunku', rys: 1 })) : [];

  // ---------- co robią ----------
  const podbij = (o, v = 1) => { o.dyg = v; }, ukryj = o => o.znikl > g.T;
  const ROBI = {
    tree: o => [(o.czeka || 0) > g.T ? 'Drzewo rośnie' : 'Potrząśnij', () => { podbij(o, 1.4); Snd.sypie ? Snd.sypie() : Snd.paper(); const y = World.y(o.x, o.z), k = kolor(o.canvas); for (let i = 0; i < 18; i++) g.puff2(o.x + rnd(-1.6, 1.6), y + o.size * rnd(.5, .9), o.z + rnd(-1.6, 1.6), { vx: rnd(-1, 1), vz: rnd(-1, 1), vy: rnd(-.5, .5), g: 1.8, s: rnd(.12, .24), life: rnd(1.2, 2.2), c: k, a: 1 }); if ((o.czeka || 0) > g.T) return g.say('Owoce jeszcze rosną. Wróć za chwilę.', 2600); o.czeka = g.T + 45; setTimeout(() => { K.gain({ z: 4 }); Life.give('jablko', 2); Snd.get && Snd.pop(); g.say('Spadły dwa jabłka. Są w twoim plecaku.', 3200); }, 500); }],
    kwiat: o => [(o.czeka || 0) > g.T ? 'Powąchaj' : 'Podlej', () => { if ((o.czeka || 0) > g.T) { podbij(o); K.gain({ z: 5 }); g.hearts(o.x, World.y(o.x, o.z) + o.size + .3, o.z); Snd.love(); return g.say('Pachnie jak wakacje.', 2400); } o.czeka = g.T + 60; Snd.pour(); g.splash(o.x, o.z, 6); const m = RODZAJE.kwiat[3]; if (o.size < m) { o.size = Math.min(m, o.size * 1.18); setTimeout(() => { g.rysuj(o); podbij(o, 1.5); Snd.toon(); }, 700); g.say('Kwiatek urósł!', 2600); } else g.say('Kwiatek jest już największy na świecie.', 2800); }],
    jedzenie: o => ['Zjedz', () => { o.znikl = g.T + 60; o.g.visible = false; Snd.bite(); you.how = 'eat'; you.howT = g.T + 1.6; K.gain({ j: 22, z: 4 }); g.spark(o.x, World.y(o.x, o.z) + .6, o.z, 8); g.say('Mniam! Za minutę pojawi się nowa porcja.', 3000); }],
    krzeslo: o => ['Usiądź', () => usiadz(o, 'rest')], lozko: o => ['Połóż się', () => usiadz(o, 'lie')],
    lampa: o => [o.zgas ? 'Zapal' : 'Zgaś', () => { o.zgas = !o.zgas; Snd.click(); podbij(o, .6); }],
    trampolina: o => ['Wskocz', () => { you.x = o.x; you.z = o.z; you.vy = 14; you.y = .3; Snd.boing(); podbij(o, 1.4); }],
    radio: o => [o.gra ? 'Wyłącz' : 'Włącz', () => { o.gra = !o.gra; Snd.gramy = o.gra; Snd.click(); if (o.gra) { Snd.song('lunapark'); g.say('Gra muzyka! Zobacz, kto tańczy.', 3000); } else Life.song(); }],
    skarb: o => ['Otwórz', () => { podbij(o, 1.5); Snd.chest(); const d = Life.d, s = d.seen.skarby ||= {}; if (s[o.id] === d.day) return g.say('Dziś już tu zaglądałeś. Jutro będzie coś nowego.', 3200); s[o.id] = d.day; const n = 8 + (Math.random() * 13 | 0); setTimeout(() => { K.pay(n); g.spark(o.x, World.y(o.x, o.z) + 1, o.z, 16); g.say(`W skarbie było ${K.money(n)}.`, 3200); }, 500); }],
    znak: o => ['Przeczytaj', () => { podbij(o, .6); g.say('To twój znak. Kierowcy go szanują i zwalniają, gdy stoi blisko drogi.', 4500); }],
    slonce: o => ['Popatrz', () => { podbij(o, 1.5); K.gain({ z: 6 }); Snd.magic(); g.say('Świeci tylko dla ciebie.', 2400); }], chmura: o => [o.sucho ? 'Niech pada' : 'Niech nie pada', () => { o.sucho = !o.sucho; Snd.poof(); }],
    pilka: o => ['Kopnij', () => { const s = Math.sin(you.h), c = Math.cos(you.h); o.cialo && o.cialo.kop(s * 11, 5.5, c * 11); Snd.boing(); K.gain({ z: 3 }); }], skrzynia: o => ['Popchnij', () => { const s = Math.sin(you.h), c = Math.cos(you.h); o.cialo && o.cialo.kop(s * 5, 2, c * 5); Snd.chop(); }],
    other: o => ['Dotknij', () => { podbij(o, 1.6); Snd.toon(); g.spark(o.x, World.y(o.x, o.z) + o.size * .7, o.z, 6); }], frame: o => ['Obejrzyj', () => { K.gain({ z: 5 }); Snd.magic(); g.say('Piękny obraz. Wisi tu na stałej wystawie.', 3000); }], floor: () => null,
  };
  function usiadz(o, how) { const lie = how === 'lie', y = World.y(o.x, o.z), w = szer(o); siad = { o, how, t: 0, x: o.x + Math.sin(o.rot) * (lie ? 0 : .25), z: o.z + Math.cos(o.rot) * (lie ? 0 : .25), y: y + (lie ? o.size * .55 : Math.max(.05, o.size * .42 - .52)), h: lie ? o.rot + PI / 2 : o.rot, l: Math.min(w * .35, 1) }; g.hero.u.sat = lie ? 0 : 1; Snd.tap(); if (lie) Snd.yawn(); g.say(lie ? 'Śpij dobrze. Rusz gałką, żeby wstać.' : 'Odpoczywasz. Rusz gałką, żeby wstać.', 3200); }
  function wstan() { const s = siad; siad = null; if (!s) return; const h = g.hero; h.u.sat = 0; h.g.rotation.set(0, you.h, 0); const [x, z] = g.push(s.o.x + Math.sin(s.o.rot) * 1.6, s.o.z + Math.cos(s.o.rot) * 1.6, .55); you.x = x; you.z = z; you.by = undefined; you.y = 0; }
  // bohater siedzi albo leży; true, gdy gra ma nie ruszać postaci
  function trzyma(dt, mag) {
    if (!siad) return false; const s = siad, h = g.hero; if (mag > .25 && s.t > .4 || !g.mine.includes(s.o) || you.car || h.u.kind !== 'human') { wstan(); return false; } s.t += dt; you.x = s.x; you.z = s.z; you.sy = you.by = World.y(s.x, s.z); you.y = 0; you.vy = 0; you.h = s.h; h.x = s.x; h.z = s.z; h.h = s.h; h.rh = s.h; g.pose(h, 0, s.y, dt, s.how); if (s.how === 'lie') { h.g.rotation.set(-PI / 2, s.h, 0, 'YXZ'); h.g.position.set(s.x + Math.sin(s.h) * .95, s.y + .2, s.z + Math.cos(s.h) * .95); K.gain({ e: dt * 5 }); } else K.gain({ e: dt * 1.6, z: dt * .8 }); return true;
  }
  let deszcz = 0, tanT = 0; function tick(dt) {
    const T = g.T, noc = World.mode === 'noc';
    for (const o of g.mine) {
      if (!o.g || o === g.placing) continue; const t = o.type, d = D(o);
      if (o.dyg) { o.dyg = Math.max(0, o.dyg - dt * 1.6); const k = Math.sin(T * 22) * o.dyg * .06; o.g.scale.set(1 + k, 1 - k, 1 + k); if (!o.dyg) o.g.scale.set(1, 1, 1); }
      if (o.znikl && !ukryj(o)) { o.znikl = 0; o.g.visible = true; Snd.toon && d < 20 && Snd.pop(); podbij(o, 1.2); } if (t === 'jedzenie' && !o.znikl) { o.g.rotation.y += dt; }
      if (o.cialo) { const c = o.cialo; o.x = c.p.x; o.z = c.p.z; if (c.spi !== o.spal) { o.spal = c.spi; if (c.spi) g.zapisz(); } }
      if (NIEBO.test(t)) { const y = World.y(o.x, o.z) + (t === 'chmura' ? 9.5 : 12) + Math.sin(T * .7 + o.x) * .5; o.g.position.set(o.x + (t === 'chmura' ? Math.sin(T * .11 + o.z) * 5 : 0), y, o.z); if (t === 'slonce') { o.g.rotation.y = o.rot + Math.sin(T * .5) * .5; if (d < 60 && Math.random() < dt * 3) g.puff2(o.x + rnd(-2, 2), y + rnd(0, o.size), o.z + rnd(-1, 1), { vy: -.3, s: .35, life: 1.2, c: '#fff3a8', k: 2 }); } else if (!o.sucho && d < 60) { deszcz -= dt; if (deszcz < 0) { deszcz = .03; const w = szer(o) * .42, x = o.g.position.x + rnd(-w, w), z = o.z + rnd(-1.2, 1.2); g.puff2(x, y - .2, z, { vy: -9, s: .16, life: 1, c: '#8fd3ff', a: .9 }); } } }
      if (o.gra && d < 26 && (tanT -= dt) < 0) { tanT = .35; g.puff2(o.x + rnd(-.4, .4), World.y(o.x, o.z) + o.size, o.z, { vy: 1.6, vx: rnd(-.8, .8), s: .3, life: 1.1, c: ['#ff8fb8', '#ffd76b', '#8fd3ff'][Math.random() * 3 | 0], k: 2 }); for (const n of g.npcs) if (!n.buddy && !n.zb && n.u.kind === 'human' && Math.hypot(n.x - o.x, n.z - o.z) < 9 && !(n.howT > 0)) { n.how = 'dance'; n.howT = 3; n.wait = 3; } }
      if (t === 'chmura' && !o.sucho && d < 3 && !you.car && T - (o.myj || -20) > 15) { o.myj = T; K.gain({ h: 10 }); }
    }
    for (const r of g.rides) { const u = r.g.userData; if (u.smiglo) { const [m, os, v] = u.smiglo; m.rotation[os] = g.T * (you.car === r || r.alt > .1 ? v : 0) % 6.283; } if (u.ogien && you.car === r && (r.alt > .2 || Math.abs(r.v) > 1)) { for (let i = 0; i < 2; i++) g.puff2(r.x + rnd(-.3, .3), (r.gy || 0) - .1, r.z + rnd(-.3, .3), { vy: rnd(-6, -3), vx: rnd(-1, 1), vz: rnd(-1, 1), s: rnd(.5, .9), grow: .5, life: .5, c: ['#ffb52e', '#ff7a2e', '#ffe38a', '#f4f1ec'][Math.random() * 4 | 0], a: .95 }); } if (u.lodz) r.g.rotation.z = Math.sin(g.T * 1.6) * .04; }
  }
  // przyciski przy rysunkach: zawsze najpierw to, do czego rzecz służy
  function nearby() { const L = []; if (siad) return [[-.5, 'Wstań', wstan]]; for (const o of g.mine) { if (o === g.placing || o.npc || o.ride || o.pet || !o.g || ukryj(o) || o.type === 'kit' || o.type === 'house' || o.type === 'sklep') continue; const d = D(o) - (o.solid || (o.type === 'floor' ? 1 : .4)); if (d > (NIEBO.test(o.type) ? 5 : 2.4)) continue; const q = ROBI[o.type] && ROBI[o.type](o); if (q) L.push([Math.max(.1, d + .6), q[0], q[1]]); } return L; }
  const swiatla = () => g ? g.mine.filter(o => o.g && !o.zgas && (o.type === 'lampa' || o.type === 'slonce')).map(o => [o.x, o.type === 'slonce' ? o.g.position.y + o.size / 2 : World.y(o.x, o.z) + o.size * .86, o.z, o.type === 'slonce' ? 15 : 8]) : [];
  const tramp = (x, z) => { const o = g.mine.find(o => o.type === 'trampolina' && o !== g.placing && Math.hypot(o.x - x, o.z - z) < Math.max(1, szer(o) * .42)); if (o) o.dyg = Math.max(o.dyg || 0, .01); return o ? o.size * .6 : 0; };
  const wolno = (x, z) => g.mine.some(o => o.type === 'znak' && Math.hypot(o.x - x, o.z - z) < 16);
  // wypychanie z domów z rysunku: pudełko obrócone tak jak dom
  function sciana(o, x, z, r) { const s = Math.sin(o.rot), c = Math.cos(o.rot), dx = x - o.x, dz = z - o.z; let a = dx * c - dz * s, b = dx * s + dz * c; const pa = o.box[0] + r - Math.abs(a), pb = o.box[1] + r - Math.abs(b); if (pa <= 0 || pb <= 0) return null; if (pa < pb) a += Math.sign(a || 1) * pa; else b += Math.sign(b || 1) * pb; return [o.x + a * c + b * s, o.z - a * s + b * c]; }
  return { RODZAJE, JADA, FIZ, NIEBO, init(G) { g = G; you = G.you; K = Life.kit; }, zgadnij, kolor, wybor, wzor, model, skala, tick, nearby, trzyma, wstan, get siad() { return siad; }, get drzwi() { return drzwi(); }, get swiatla() { return swiatla(); }, tramp, wolno, sciana, opis: t => RODZAJE[t] ? RODZAJE[t][4] : '' };
})();
