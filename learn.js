// Nauka przepisów: znaki, pytania, statystyki. Stan prawny sprawdzony w grudniu 2026.
const tri = (g, f) => { path(g, 'M64 8 Q70 0 76 8 L134 112 Q138 122 126 122 H14 Q2 122 6 112Z', '#d8232a'); path(g, 'M70 28 L116 108 H24Z', '#ffd21f'); f && f(g); };
const ring = (g, f) => { ell(g, 70, 68, 60, 60, '#d8232a'); ell(g, 70, 68, 44, 44, '#fff'); f && f(g); };
const blueO = (g, f) => { ell(g, 70, 68, 60, 60, '#1c63b7'); f && f(g); };
const blueQ = (g, f) => { box(g, 10, 8, 120, 120, '#1c63b7'); f && f(g); };
const word = (g, t, y, s, c = INK) => { g.fillStyle = c; g.font = `800 ${s}px Grandstander,Arial,sans-serif`; g.textAlign = 'center'; g.fillText(t, 70, y); };
const line = (g, c, w, d) => { g.save(); g.strokeStyle = c; g.lineWidth = w; g.stroke(new Path2D(d)); g.restore(); };
const man = (g, x, y, s, c) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = c; g.beginPath(); g.arc(0, -30, 8, 0, 7); g.fill(); line(g, c, 8, 'M0 -18 V6 M0 6 L-12 30 M0 6 L13 28'); line(g, c, 6, 'M0 -14 L-15 2 M0 -14 L16 0'); g.restore(); };
const bike = (g, y, c) => line(g, c, 6, `M36 ${y} a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M76 ${y} a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M51 ${y} L62 ${y - 28} H84 L91 ${y} M62 ${y - 28} L74 ${y} L84 ${y - 28} M51 ${y} H74 M56 ${y - 32} H68 M84 ${y - 28} L82 ${y - 38} H94`);
const SIGNS = {
  'B-20': ['Stop', 'Kierowca musi się zatrzymać i ustąpić pierwszeństwa, nawet gdy nic nie jedzie.', g => { g.beginPath(); for (let i = 0; i < 8; i++) g.lineTo(70 + 62 * Math.cos(i * .785 + .393), 68 + 62 * Math.sin(i * .785 + .393)); g.closePath(); g.fillStyle = '#d8232a'; g.fill(); g.stroke(); word(g, 'STOP', 82, 38, '#fff'); }],
  'A-7': ['Ustąp pierwszeństwa', 'Zwolnij i przepuść pojazdy na drodze, na którą wjeżdżasz.', g => { path(g, 'M64 126 Q70 134 76 126 L134 22 Q138 12 126 12 H14 Q2 12 6 22Z', '#d8232a'); path(g, 'M70 106 L116 26 H24Z', '#ffd21f'); }],
  'A-14': ['Roboty na drodze', 'Uwaga, na drodze pracują ludzie i maszyny.', g => tri(g, g => { man(g, 60, 82, .62, INK); path(g, 'M78 104 Q90 78 104 104Z', INK); line(g, INK, 4, 'M64 74 L86 98'); })],
  'A-16': ['Przejście dla pieszych', 'Ostrzega kierowcę: zbliżasz się do przejścia dla pieszych.', g => tri(g, g => { man(g, 70, 76, .72, INK); line(g, INK, 5, 'M40 104 h10 M58 104 h10 M76 104 h10 M92 104 h8'); })],
  'A-17': ['Dzieci', 'Uwaga, w pobliżu są dzieci, na przykład przy szkole.', g => tri(g, g => { man(g, 57, 82, .62, INK); man(g, 83, 86, .5, INK); })],
  'A-30': ['Inne niebezpieczeństwo', 'Uważaj, przed tobą może być coś niebezpiecznego.', g => tri(g, g => { line(g, INK, 11, 'M70 52 V82'); dot(g, 70, 98, 7); })],
  'A-9': ['Przejazd kolejowy z zaporami', 'Przed tobą tory. Nie wjeżdżaj, gdy zapory się opuszczają lub są opuszczone.', g => tri(g, g => line(g, INK, 6, 'M44 66 H96 M44 86 H96 M50 56 V102 M70 56 V102 M90 56 V102'))],
  'G-3': ['Krzyż św. Andrzeja', 'Stoi tuż przed torami. Tu zatrzymujesz się, gdy jedzie pociąg albo migają czerwone światła.', g => { for (const s of [1, -1]) { g.save(); g.translate(70, 68); g.rotate(s * .55); box(g, -64, -13, 128, 26, '#fff'); box(g, -30, -13, 60, 26, '#fff'); for (const e of [-1, 1]) { g.fillStyle = '#d8232a'; g.fillRect(e * 45 - 17, -11, 34, 22); } g.restore(); } }],
  'B-1': ['Zakaz ruchu w obu kierunkach', 'Pojazdy nie mogą tu wjeżdżać z żadnej strony.', g => ring(g)],
  'B-2': ['Zakaz wjazdu', 'Z tej strony nie wolno wjeżdżać.', g => { ell(g, 70, 68, 60, 60, '#d8232a'); box(g, 28, 56, 84, 24, '#fff'); }],
  'B-9': ['Zakaz wjazdu rowerów', 'Nie wolno tu jeździć rowerem.', g => ring(g, g => bike(g, 78, INK))],
  'B-41': ['Zakaz ruchu pieszych', 'Piesi nie mogą tędy chodzić.', g => ring(g, g => man(g, 70, 68, .95, INK))],
  'B-33': ['Ograniczenie prędkości', 'Nie wolno jechać szybciej, niż pokazuje liczba.', g => ring(g, g => word(g, '40', 87, 52))],
  'B-43': ['Strefa ograniczonej prędkości', 'W całej strefie nie wolno jechać szybciej niż 30 km/h.', g => { box(g, 16, 4, 108, 128, '#fff'); word(g, 'STREFA', 28, 22); ell(g, 70, 82, 44, 44, '#d8232a'); ell(g, 70, 82, 32, 32, '#fff'); word(g, '30', 96, 38); }],
  'C-12': ['Ruch okrężny', 'Tu jest rondo. Objeżdżamy wyspę zgodnie ze strzałkami.', g => blueO(g, g => { for (let i = 0; i < 3; i++) { g.save(); g.translate(70, 68); g.rotate(i * 2.094); line(g, '#fff', 9, 'M30 -8 A31 31 0 0 0 -4 -31'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-20, -31); g.lineTo(-1, -44); g.lineTo(-1, -18); g.fill(); g.restore(); } })],
  'C-13': ['Droga dla rowerów', 'Tą drogą jadą rowery. Pieszy nie powinien po niej chodzić, gdy ma chodnik.', g => blueO(g, g => bike(g, 80, '#fff'))],
  'C-16': ['Droga dla pieszych', 'To miejsce dla pieszych.', g => blueO(g, g => man(g, 70, 70, 1.2, '#fff'))],
  'D-1': ['Droga z pierwszeństwem', 'Jadący tą drogą ma pierwszeństwo na skrzyżowaniach.', g => { path(g, 'M70 4 L134 68 L70 132 L6 68Z', '#fff'); path(g, 'M70 28 L110 68 L70 108 L30 68Z', '#ffd21f'); }],
  'D-6': ['Przejście dla pieszych', 'Tu przechodzimy przez jezdnię. Kierowca musi zwolnić i uważać na pieszych.', g => blueQ(g, g => { path(g, 'M70 18 L118 116 H22Z', '#fff'); man(g, 70, 78, .78, INK); line(g, INK, 5, 'M38 108 h12 M58 108 h12 M78 108 h12'); })],
  'D-15': ['Przystanek autobusowy', 'Tu zatrzymuje się autobus. Czekaj z dala od krawężnika.', g => blueQ(g, g => { box(g, 28, 36, 84, 52, '#fff'); for (let i = 0; i < 4; i++) box(g, 34 + i * 19, 44, 14, 18, '#1c63b7'); ell(g, 48, 92, 9, 9, '#fff'); ell(g, 92, 92, 9, 9, '#fff'); })],
  'D-18': ['Parking', 'Miejsce do zostawiania samochodów. Uważaj na auta, które cofają.', g => blueQ(g, g => word(g, 'P', 104, 104, '#fff'))],
  'D-40': ['Strefa zamieszkania', 'Pieszy może tu iść całą szerokością drogi i ma pierwszeństwo. Auta jadą najwyżej 20 km/h.', g => { box(g, 4, 20, 132, 100, '#1c63b7'); path(g, 'M72 100 V58 L98 38 L124 58 V100Z', '#fff'); box(g, 90, 76, 16, 24, '#1c63b7'); man(g, 26, 78, .66, '#fff'); man(g, 52, 84, .5, '#fff'); }],
  'D-41': ['Koniec strefy zamieszkania', 'Kończy się strefa. Wyjeżdżając z niej, trzeba przepuścić wszystkich innych.', g => { SIGNS['D-40'][2](g); line(g, '#d8232a', 10, 'M8 116 L132 24'); }],
  'D-42': ['Obszar zabudowany', 'Wjeżdżasz do miejscowości. Wolno jechać najwyżej 50 km/h.', g => { box(g, 4, 26, 132, 88, '#fff'); path(g, 'M16 100 V74 H34 V60 L46 48 L58 60 V74 H66 V40 L74 26 L82 40 V68 H92 V58 H122 V100Z', INK); }],
  'D-43': ['Koniec obszaru zabudowanego', 'Wyjeżdżasz z miejscowości. Na zwykłej drodze poza nią auto może jechać najwyżej 90 km/h.', g => { SIGNS['D-42'][2](g); line(g, '#d8232a', 10, 'M10 110 L130 30'); }],
  'D-46': ['Droga wewnętrzna', 'Zaczyna się droga wewnętrzna, na przykład polna lub leśna. Wyjeżdżając z niej, przepuść wszystkich.', g => { box(g, 4, 34, 132, 70, '#1c63b7'); word(g, 'DROGA', 64, 26, '#fff'); word(g, 'WEWNĘTRZNA', 90, 18, '#fff'); }],
  'A-18b': ['Zwierzęta dzikie', 'Uwaga, na drogę może wybiec sarna, jeleń albo dzik. Zwolnij i obserwuj pobocze.', g => tri(g, g => line(g, INK, 7, 'M46 102 L56 84 L52 74 L84 70 L96 54 L90 44 M96 54 L104 50 M84 70 L92 88 L88 102 M56 84 L64 102 M80 74 L76 100'))],
  'A-18a': ['Zwierzęta gospodarskie', 'Uwaga, przez drogę mogą przechodzić krowy, owce lub konie.', g => tri(g, g => { path(g, 'M46 72 H86 L98 64 L104 74 L92 82 V88 H46Z', INK); line(g, INK, 6, 'M50 86 V104 M60 86 V104 M80 86 V104 M89 86 V104'); })],
};
const signCache = {}; const signPic = k => signCache[k] || (signCache[k] = pen(140, 138, SIGNS[k][2]));
for (const k in SIGNS) pic['znak' + k] = () => sticker(pen(140, 300, g => { box(g, 63, 110, 14, 184, '#c8ccd0'); SIGNS[k][2](g); }));
// znak, x, z, kierunek patrzenia kierowcy; stoją po prawej stronie jezdni
const SIGN_AT = [['B-20', 44.6, 9, 0], ['A-7', -7.4, -30, 0], ['C-12', 7.4, 30, 0], ['C-12', -7.4, -33, 0], ['C-12', -31, 7.4, 1], ['A-17', 5.8, -47, 0], ['B-43', 9.5, -31.4, 1], ['B-43', 69, -44.6, 1], ['D-40', -44.6, -69, 0], ['D-40', -31.4, -8.2, 0], ['D-41', -31.4, -69, 0], ['D-41', -44.6, -8.2, 0], ['D-18', 26, -8.4, 1], ['D-15', -20, 8.2, 1], ['A-14', 31.4, 24, 0], ['B-41', 27, 36, 0], ['C-16', -9, 32.5, 1], ['C-13', -9, 62, 1], ['A-30', 82.6, 50, 0], ['B-33', 82.6, -50, 0], ['D-43', 106, 7.4, 1], ['D-43', -106, -7.4, 1], ['D-43', 7.4, -106, 0], ['D-43', -7.4, 96, 0], ['D-42', 106, -7.4, 1], ['D-42', -106, 7.4, 1], ['D-42', -7.4, -106, 0], ['D-42', 7.4, 96, 0]];

// ---------- skrzyżowania, pasy, jezdnia ----------
const PASY = [[0, -62, 0], [0, 52, 0], [38, -38, 1], [-54, 0, 1], [58, 0, 1], [38, 46, 0], [76, -20, 0], [76, 30, 0], [-76, -40, 0], [-76, 40, 0], [-22, -76, 1], [40, -76, 1], [-38, 76, 1], [18, 76, 1]];
const NODES = [[-76, -76], [76, -76], [76, 76], [-76, 76], [0, -76], [0, 76], [-76, 0], [76, 0], [-38, -76], [-38, 0], [0, -38], [76, -38], [38, 0], [38, 76]];
// poza środkiem miasta każdy kwadrat świata ma dwie drogi krzyżujące się w jego środku
const TILE = 224, loc = v => v - TILE * Math.round(v / TILE), inCore = (x, z) => Math.abs(x) <= HALF && Math.abs(z) <= HALF;
const Road = {
  at(x, z) { if (Ventura.tu(x, z)) return Ventura.droga(x, z); if (!inCore(x, z)) { const a = loc(x), b = loc(z), v = Math.abs(a) < Math.abs(b); return { d: Math.min(Math.abs(a), Math.abs(b)), v, off: v ? a : b }; } let b = null, d = 1e9; for (const r of ROADS) { const v = r[0] === r[2], lo = v ? Math.min(r[1], r[3]) : Math.min(r[0], r[2]), hi = v ? Math.max(r[1], r[3]) : Math.max(r[0], r[2]), a = v ? z : x, e = Math.max(lo - a, a - hi, 0), q = Math.hypot(v ? x - r[0] : z - r[1], e); if (q < d) { d = q; b = { d: q, v, off: v ? x - r[0] : z - r[1] }; } } return b; },
  node: (x, z, r = 9) => Ventura.tu(x, z) ? Ventura.wezel(x, z, r) : inCore(x, z) ? Math.hypot(x, z) < 18.5 || NODES.some(n => Math.abs(n[0] - x) < r && Math.abs(n[1] - z) < r) : Math.abs(loc(x)) < r + 2 && Math.abs(loc(z)) < r + 2,
  home: (x, z) => Math.abs(x + 38) < 7.2 && z > -69 && z < -7, slow: (x, z) => Math.abs(z + 38) < 7.2 && x > 7 && x < 69,
  limit(x, z) { if (Ventura.tu(x, z)) return World.urban(x, z) ? 50 : 70; return this.home(x, z) ? 20 : this.slow(x, z) ? 30 : World.urban(x, z) ? 50 : 90; },
  zebra(x, z, reach, along = 2.6) { if (Ventura.tu(x, z)) return Ventura.zebra(x, z, reach, along); if (inCore(x, z)) for (const c of [...ZEBRA, ...PASY]) { const s = c[2] ? z - c[1] : x - c[0], l = c[2] ? x - c[0] : z - c[1]; if (Math.abs(s) < reach && Math.abs(l) < along) return { c, s, light: ZEBRA.includes(c) }; } return null; },
};
const Light = { t: 0, car(v) { const s = (this.t + (v ? 12 : 0)) % 24; return s < 10 ? 'g' : s < 12 ? 'y' : s < 22.5 ? 'r' : 'ry'; }, walk(v) { const s = (this.t + (v ? 12 : 0)) % 24; return s > 13 && s < 19 ? 'g' : s >= 19 && s < 21 ? 'm' : 'r'; } };

// ---------- pytania: pierwsza odpowiedź jest dobra ----------
const CATS = { p: 'Pieszy', r: 'Rower i hulajnoga', a: 'W samochodzie', b: 'Bezpieczeństwo', z: 'Znaki' };
const QUIZ = [
  ['p1', 'p', 'Masz czerwone światło, ale nic nie jedzie. Co robisz?', ['Czekam na zielone', 'Szybko przebiegam', 'Przechodzę, jeśli idzie ktoś dorosły'], 'Na czerwonym nie wolno wchodzić na przejście, nawet gdy droga wygląda na pustą.'],
  ['p2', 'p', 'Stoisz przed przejściem, a zielone zaczyna migać. Co robisz?', ['Czekam na następne zielone', 'Wbiegam na pasy', 'Idę bardzo powoli'], 'Migające zielone znaczy, że zaraz będzie czerwone. Kto jest już na pasach, ma jak najszybciej zejść.'],
  ['p3', 'p', 'Czy przechodząc przez jezdnię, można patrzeć w telefon?', ['Nie, telefon odwraca uwagę od drogi', 'Tak, na zielonym świetle', 'Tak, jeśli piszę szybko'], 'Przepisy zabraniają korzystać z telefonu na jezdni i przejściu w sposób, który przeszkadza obserwować drogę (art. 14).'],
  ['p4', 'p', 'Nie ma chodnika ani drogi dla pieszych. Którą stroną drogi idziesz?', ['Lewą, żeby widzieć nadjeżdżające auta', 'Prawą, tak jak samochody', 'Środkiem'], 'Pieszy idzie poboczem, a gdy go nie ma, brzegiem jezdni. Zawsze lewą stroną drogi (art. 11).'],
  ['p5', 'p', 'Jest ciemno, idziesz drogą poza miastem, bez chodnika. Co musisz mieć?', ['Widoczny odblask', 'Czarną kurtkę', 'Parasol'], 'Po zmierzchu poza obszarem zabudowanym pieszy na drodze musi mieć odblask (art. 11). W mieście też warto go nosić.'],
  ['p6', 'p', 'Autobus stoi na przystanku. Chcesz przejść na drugą stronę. Co robisz?', ['Czekam, aż odjedzie, i idę na przejście', 'Wychodzę tuż przed autobusem', 'Wychodzę szybko zza autobusu'], 'Nie wolno wchodzić na jezdnię zza pojazdu, który zasłania widok. Kierowcy cię wtedy nie widzą (art. 14).'],
  ['p7', 'p', 'Do najbliższego przejścia jest 40 metrów. Gdzie przechodzisz?', ['Idę na przejście', 'Od razu przez jezdnię', 'Czekam, aż auta staną'], 'Poza przejściem można przechodzić co do zasady dopiero wtedy, gdy do pasów jest ponad 100 metrów. Trzeba wtedy ustąpić pojazdom (art. 13).'],
  ['p8', 'p', 'Kto może opiekować się na drodze dzieckiem, które nie ma jeszcze 7 lat?', ['Osoba, która ma co najmniej 10 lat', 'Każdy kolega z przedszkola', 'Nikt nie jest potrzebny'], 'Dziecko do 7 lat może korzystać z drogi tylko pod opieką osoby, która ma co najmniej 10 lat. Wyjątkiem jest strefa zamieszkania (art. 43).'],
  ['p9', 'p', 'Jak przechodzisz przez jezdnię?', ['Spokojnie, bez biegania', 'Biegiem, żeby było szybciej', 'Tyłem, żeby widzieć kolegów'], 'Przebieganie przez jezdnię jest zabronione. Można się potknąć, a kierowca nie zdąży zareagować (art. 14).'],
  ['p10', 'p', 'Jak rozglądasz się przed przejściem?', ['W lewo, w prawo i jeszcze raz w lewo', 'Tylko w prawo', 'Patrzę w ziemię'], 'Najbliższe auta nadjeżdżają z lewej, dlatego w lewo patrzymy dwa razy.'],
  ['p11', 'p', 'Pieszy wchodzi na pasy bez świateł. Kto musi poczekać?', ['Samochód', 'Pieszy', 'Kto jest mniejszy'], 'Pieszy wchodzący na przejście ma pierwszeństwo przed autem, ale nie przed tramwajem. Zawsze sprawdź, czy kierowca naprawdę się zatrzymał (art. 13 i 26).'],
  ['p12', 'p', 'Dochodzisz do pasów przez tory, a nadjeżdża tramwaj. Co robisz?', ['Czekam, aż przejedzie', 'Idę, bo mam pierwszeństwo', 'Macham, żeby stanął'], 'Pieszy wchodzący na przejście nie ma pierwszeństwa przed tramwajem. Tramwaj hamuje bardzo długo.'],
  ['r1', 'r', 'Masz 11 lat i jedziesz rowerem. Czy musisz mieć kask?', ['Tak, do ukończenia 16 lat', 'Nie, kask jest tylko dla dorosłych', 'Tylko gdy pada'], 'Od 3 czerwca 2026 kask jest obowiązkowy dla osób, które nie skończyły 16 lat, na rowerze i hulajnodze elektrycznej.'],
  ['r2', 'r', 'Od ilu lat można zdobyć kartę rowerową?', ['Od 10 lat', 'Od 5 lat', 'Od 18 lat'], 'Kartę rowerową można zdobyć po ukończeniu 10 lat. Egzamin zwykle robi się w szkole.'],
  ['r3', 'r', 'Od ilu lat wolno jeździć hulajnogą elektryczną po drogach publicznych?', ['Od 13 lat', 'Od 7 lat', 'Od 10 lat'], 'Od 3 marca 2026 trzeba mieć co najmniej 13 lat. Młodsze dziecko może jechać tylko w strefie zamieszkania, pod opieką dorosłego.'],
  ['r4', 'r', 'Masz kartę rowerową i dojeżdżasz do zwykłych pasów dla pieszych. Co robisz?', ['Zsiadam i przeprowadzam rower', 'Przejeżdżam szybko', 'Przejeżdżam, dzwoniąc'], 'Rowerzysta nie może jechać wzdłuż po przejściu dla pieszych. Przejechać można tylko przejazdem dla rowerów.'],
  ['r5', 'r', 'Jakie światła powinien mieć rower po zmroku?', ['Z przodu białe lub żółte, z tyłu czerwone', 'Z przodu czerwone, z tyłu zielone', 'Wystarczy dzwonek'], 'Światła pokazują innym, gdzie jesteś i w którą stronę jedziesz.'],
  ['r6', 'r', 'Chcesz skręcić rowerem w lewo. Jak to pokazujesz?', ['Wyciągam lewą rękę w bok', 'Dzwonię dwa razy', 'Kiwam głową'], 'Rowerzysta pokazuje skręt wyciągniętą ręką. Najpierw jednak sprawdza, czy za nim nic nie jedzie.'],
  ['r7', 'r', 'Ile osób może jechać na jednej hulajnodze elektrycznej?', ['Jedna', 'Dwie', 'Tyle, ile się zmieści'], 'Na hulajnodze elektrycznej nie wolno przewozić innych osób, zwierząt ani rzeczy.'],
  ['a1', 'a', 'Gdzie w samochodzie trzeba zapiąć pasy?', ['Na każdym miejscu, z tyłu też', 'Tylko z przodu', 'Tylko na autostradzie'], 'Pasy zapinamy zawsze i na każdym miejscu, nawet na krótkiej trasie (art. 39).'],
  ['a2', 'a', 'Do jakiego wzrostu dziecko jeździ w foteliku lub na podstawce?', ['Do 150 cm', 'Do 100 cm', 'Do 180 cm'], 'Dziecko niższe niż 150 cm jedzie co do zasady w foteliku lub innym urządzeniu dla dzieci (art. 39).'],
  ['a3', 'a', 'Jak szybko można najwyżej jechać autem w mieście, gdy znaki nie mówią inaczej?', ['50 km/h', '90 km/h', '20 km/h'], 'W obszarze zabudowanym wolno jechać do 50 km/h, w dzień i w nocy (art. 20).'],
  ['a4', 'a', 'Jak szybko może jechać auto w strefie zamieszkania?', ['Najwyżej 20 km/h', 'Najwyżej 50 km/h', 'Dowolnie szybko'], 'W strefie zamieszkania limit to 20 km/h, bo piesi mogą tam chodzić po całej drodze (art. 20 i 11).'],
  ['a5', 'a', 'Kierowca widzi naraz czerwone i żółte światło. Co robi?', ['Stoi i czeka na zielone', 'Rusza jak najszybciej', 'Trąbi'], 'Czerwone z żółtym znaczy: zaraz będzie zielone. Jechać jeszcze nie wolno.'],
  ['a6', 'a', 'Świeci się czerwone i zielona strzałka w prawo. Co musi zrobić kierowca przed skrętem?', ['Zatrzymać się i przepuścić innych', 'Skręcić bez zatrzymania', 'Cofnąć'], 'Zielona strzałka pozwala skręcić, ale dopiero po zatrzymaniu i tylko wtedy, gdy nikomu się nie przeszkadza.'],
  ['a7', 'a', 'Skrzyżowanie bez znaków i świateł. Kogo przepuszcza kierowca auta?', ['Pojazd z prawej strony', 'Pojazd z lewej strony', 'Większy pojazd'], 'Na skrzyżowaniu równorzędnym pierwszeństwo ma nadjeżdżający z prawej (art. 25).'],
  ['a8', 'a', 'Jedzie karetka z syreną i niebieskimi światłami. Co robią inni kierowcy?', ['Ułatwiają jej przejazd', 'Ścigają się z nią', 'Jadą tuż za nią'], 'Karetce, straży i policji na sygnale trzeba ułatwić przejazd. W korku auta robią korytarz: lewy pas zjeżdża w lewo, pozostałe w prawo (art. 9).'],
  ['a9', 'a', 'Którą stroną jezdni jeżdżą auta w Polsce?', ['Prawą', 'Lewą', 'Obojętnie którą'], 'W Polsce obowiązuje ruch prawostronny (art. 16).'],
  ['a10', 'a', 'Kierowca zbliża się do pasów, a pieszy na nie wchodzi. Co robi kierowca?', ['Zwalnia i ustępuje pieszemu', 'Przyspiesza, żeby zdążyć', 'Trąbi i jedzie'], 'Kierowca musi zachować szczególną ostrożność, zwolnić i ustąpić pieszemu, który jest na pasach albo na nie wchodzi (art. 26).'],
  ['b1', 'b', 'Jaki jest numer alarmowy w całej Unii Europejskiej?', ['112', '911', '100'], 'Numer 112 działa w Polsce i całej Unii. Powiedz, co się stało, gdzie jesteś i jak się nazywasz. Nie rozłączaj się pierwszy.'],
  ['b2', 'b', 'Piłka wypadła na jezdnię. Co robisz?', ['Zatrzymuję się i proszę dorosłego o pomoc', 'Biegnę po nią od razu', 'Wołam kolegę, żeby pobiegł'], 'Kierowca może nie zdążyć zahamować. Piłkę można kupić nową.'],
  ['b3', 'b', 'Dlaczego nie wolno stać tuż obok dużej ciężarówki, która skręca?', ['Kierowca może mnie nie widzieć', 'Bo jest głośna', 'Bo jest brudna'], 'Obok dużych pojazdów jest martwe pole, czyli miejsce, którego kierowca nie widzi w lusterku.'],
  ['b4', 'b', 'Zapory na przejeździe kolejowym zaczynają się opuszczać. Co robisz?', ['Zatrzymuję się przed torami', 'Przechodzę pod zaporą', 'Przebiegam'], 'Nie wolno wchodzić na przejazd, gdy zapory się opuszczają lub są opuszczone. Pociąg nie zdąży zahamować.'],
  ['b5', 'b', 'Którymi drzwiami najbezpieczniej wysiąść z zaparkowanego auta?', ['Od strony chodnika', 'Od strony jezdni', 'Przez okno'], 'Od strony chodnika nie wyjdziesz pod nadjeżdżające auto lub rower.'],
  ['b6', 'b', 'Które ubranie najlepiej widać po zmroku?', ['Jasne, z odblaskami', 'Czarne', 'Granatowe'], 'Odblask kierowca widzi dużo wcześniej niż ciemne ubranie.'],
].map(([id, c, q, a, w]) => ({ id, c, q, a, w }));
for (const k in SIGNS) QUIZ.push({ id: 'z' + k, c: 'z', sign: k, q: 'Co oznacza ten znak?', w: `${k}: ${SIGNS[k][0]}. ${SIGNS[k][1]}` });

// ---------- gracze ----------
// Pierwszy gracz ma id 'a' i dawne klucze zapisu, dlatego wcześniejsze wyniki zostają.
const Players = (() => {
  let d = { cur: 'a', list: [{ id: 'a', name: 'Gracz 1', u: 0 }] };
  try { const x = JSON.parse(localStorage.getItem(Dorosli.PRE + 'players')); if (x && x.list?.some(p => !p.gone)) d = x; } catch {}
  const live = () => d.list.filter(p => !p.gone), me = () => live().find(p => p.id === d.cur) || live()[0]; d.cur = me().id;
  const save = () => { try { localStorage.setItem(Dorosli.PRE + 'players', JSON.stringify(d)); } catch {} };
  const clean = n => String(n).replace(/\s+/g, ' ').trim().slice(0, 16);
  return {
    live, me, clean, get all() { return d.list; }, key: (k, id = d.cur) => Dorosli.PRE + k + (id === 'a' ? '' : '-' + id),
    pick(id) { d.cur = id; save(); }, add(name) { const p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: clean(name), u: Date.now() }; d.list.push(p); save(); return p; },
    rename(id, name) { const p = d.list.find(q => q.id === id); p.name = clean(name); p.u = Date.now(); save(); }, remove(id) { const p = d.list.find(q => q.id === id); p.gone = 1; p.name = ''; p.u = Date.now(); save(); },
    merge(list) { for (const q of list) { if (!q || typeof q.id !== 'string') continue; const p = d.list.find(x => x.id === q.id); if (!p) d.list.push({ ...q }); else if ((q.u || 0) > (p.u || 0)) Object.assign(p, q); } if (!live().length) this.add('Gracz 1'); d.cur = me().id; save(); },
  };
})();

// ---------- statystyki ----------
const FAULT = { redP: ['Wejście na czerwonym', ['p1', 'p2']], jay: ['Przechodzenie poza pasami', ['p7', 'p9']], redC: ['Jazda na czerwonym', ['a5', 'a6']], speed: ['Za szybka jazda', ['a3', 'a4']], ped: ['Nieustąpienie pieszemu', ['p11', 'a10']], side: ['Jazda lewą stroną', ['a9']], round: ['Rondo w złą stronę', ['zC-12']], stop: ['Brak zatrzymania na STOP', ['zB-20']], walk: ['Jazda po chodniku', ['zC-16']], wlacz: ['Wyjazd z drogi wewnętrznej', ['zD-46', 'zA-7']] };
const Stats = (() => {
  const blank = e => ({ v: 1, epoch: e || 0, time: 0, dist: 0, pts: 0, cross: 0, look: 0, yield: 0, lands: {}, bad: {}, signs: {}, q: {}, days: {}, exams: [] });
  const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  let s = blank(), doc = null, db = null, uid = null, turn = 0, busy = false, dirty = false, last = 0, where = 'local';
  const read = id => { try { const x = JSON.parse(localStorage.getItem(Players.key('stats', id))); if (x && x.v === 1) return { ...blank(), ...x }; } catch {} return blank(); };
  s = read(Players.me().id);
  const ref = id => db.doc(`data/users/${uid}/stats${id === 'a' ? '' : '-' + id}`), plain = x => JSON.parse(JSON.stringify(x));
  const max = (a, b) => { const o = { ...a }; for (const k in b) o[k] = !(k in a) ? b[k] : typeof b[k] === 'number' ? Math.max(a[k], b[k]) : Array.isArray(b[k]) ? b[k].map((x, i) => Math.max(x, a[k][i] || 0)) : b[k] && typeof b[k] === 'object' ? max(a[k], b[k]) : a[k]; return o; };
  const merge = (a, b) => { if ((b.epoch || 0) !== (a.epoch || 0)) return (b.epoch || 0) > (a.epoch || 0) ? { ...blank(), ...b } : a; const ex = [...a.exams]; for (const e of b.exams || []) if (!ex.some(x => x.t === e.t)) ex.push(e); const m = max({ ...a, exams: 0 }, { ...b, exams: 0 }); m.exams = ex.sort((x, y) => x.t - y.t).slice(-20); const l = [a.life, b.life].filter(q => q && q.d).sort((x, y) => y.u - x.u)[0]; if (l) m.life = l; else delete m.life; return m; };
  function local() { s = merge(read(Players.me().id), s); try { localStorage.setItem(Players.key('stats'), JSON.stringify(s)); if (where === 'none') where = 'local'; } catch { if (where === 'local') where = 'none'; } }
  async function push(force) { if (!doc || busy || !dirty || (!force && Date.now() - last < 20000)) return; busy = true; dirty = false; last = Date.now(); const to = doc; try { await to.set(plain(s)); where = 'cloud'; } catch { if (doc === to) doc = null; where = 'local'; } busy = false; }
  // wyniki gracza z konta łączą się z tymi z przeglądarki
  async function link() { if (!db) return; const t = ++turn, id = Players.me().id; doc = null; try { const d = ref(id), g = await d.get(); if (t !== turn || (g.metadata?.fromCache && !g.exists)) return; if (g.exists) s = merge(s, plain(g.data())); doc = d; where = 'cloud'; local(); dirty = true; push(true); } catch {} }
  async function people() { if (!db) return; try { await db.doc(`data/users/${uid}/players`).set({ list: plain(Players.all) }); } catch {} }
  const save = () => { dirty = true; local(); push(); };
  (async () => { if (TRYB18) return; try { const [b, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]); const id = await user?.id(); if (!b || !id) return; db = b; uid = id; const was = Players.me().id, g = await db.doc(`data/users/${uid}/players`).get(); if (g.exists) { const l = plain(g.data()).list || [], fresh = Players.all.length === 1 && !Players.all[0].u; Players.merge(l); if (fresh && Players.live().length > 1) Stats.pickMe = true; } if (g.exists || !g.metadata?.fromCache) people(); if (Players.me().id !== was) s = read(Players.me().id); await link(); await Promise.all(Players.live().filter(p => p.id !== Players.me().id).map(async p => { try { const g = await ref(p.id).get(); if (g.exists && p.id !== Players.me().id) localStorage.setItem(Players.key('stats', p.id), JSON.stringify(merge(read(p.id), plain(g.data())))); } catch {} })); Stats.synced = true; Stats.onSync && Stats.onSync(); } catch {} })();
  addEventListener('visibilitychange', () => { if (document.hidden) { local(); push(true); } });
  const today = () => { const k = day(); if (!s.days[k]) { s.days[k] = { ok: 0, n: 0, t: 0, bad: 0 }; const ks = Object.keys(s.days).sort(); while (ks.length > 60) delete s.days[ks.shift()]; } return s.days[k]; };
  return {
    get s() { return s; }, get where() { return where; }, day, save, push,
    add(k, n = 1, pts = 0) { s[k] += n; s.pts += pts; save(); },
    bad(k) { s.bad[k] = (s.bad[k] || 0) + 1; today().bad++; save(); },
    sign(k) { if (s.signs[k]) return false; s.signs[k] = 1; s.pts += 10; save(); return true; },
    land(k) { if (s.lands[k]) return false; s.lands[k] = 1; s.pts += 10; save(); return true; },
    answer(id, ok) { const a = s.q[id] || [0, 0, 0]; a[ok ? 0 : 1]++; a[2] = ok ? Math.min(3, a[2] + 1) : 0; s.q[id] = a; const t = today(); t.n++; if (ok) { t.ok++; s.pts += 5; } save(); },
    exam(good, n) { s.exams.push({ t: Date.now(), good, n }); s.exams = s.exams.slice(-20); save(); push(true); },
    time(sec, m) { s.time += sec; s.dist += m; today().t += sec; dirty = true; local(); push(); },
    reset() { s = blank(Date.now()); save(); push(true); },
    peek: id => id === Players.me().id ? s : read(id), people,
    swap(id) { local(); push(true); turn++; doc = null; dirty = false; Players.pick(id); s = read(id); if (!db) where = 'local'; link(); },
    async forget(id) { for (const k of ['stats', 'hero', 'card', 'prog', 'life']) try { localStorage.removeItem(Players.key(k, id)); } catch {} try { Zapisy.zapomnij(id); } catch {} people(); if (db) try { await ref(id).delete(); } catch {} },
  };
})();

// ---------- okna: egzamin i postępy ----------
const Learn = (() => {
  const $ = i => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let hook = {}, set = [], at = 0, good = 0, cat = '', exam = false, after = null;
  const weight = q => { const a = Stats.s.q[q.id]; return Math.random() + (!a ? 1.2 : a[2] === 0 ? 2 : 1 - a[2] * .5); };
  function menu() {
    after = null;
    const b = $('quizB'); b.textContent = ''; b.append(el('p', '', 'Pytania dotyczą prawdziwych polskich przepisów. Te, na których się mylisz, wracają częściej.'));
    const g = el('div', 'cats'); for (const [k, n] of [['', 'Wszystko'], ...Object.entries(CATS)]) { const x = el('button', '', n); x.onclick = () => begin(k, 5); g.append(x); } b.append(el('h3', '', 'Ćwicz po 5 pytań'), g);
    const e = el('button', 'go wide', 'Egzamin: 10 pytań'); e.onclick = () => begin('', 10); b.append(el('h3', '', 'Sprawdź się'), el('p', '', 'Żeby zdać, odpowiedz dobrze na co najmniej 8.'), e);
  }
  function begin(k, n, ids) { cat = k; exam = n === 10; at = good = 0; let pool = QUIZ.filter(q => ids ? ids.includes(q.id) : !k || q.c === k); pool = pool.map(q => [weight(q), q]).sort((a, b) => b[0] - a[0]).map(p => p[1]); if (!k && !ids) { const z = pool.filter(q => q.c === 'z').slice(0, Math.round(n * .3)); pool = mix([...z, ...pool.filter(q => q.c !== 'z').slice(0, n - z.length)]); } set = pool.slice(0, n); ask(); }
  function ask() {
    const q = set[at], b = $('quizB'); b.textContent = ''; b.append(el('p', 'num', `Pytanie ${at + 1} z ${set.length}`));
    if (q.sign) { const c = signPic(q.sign), k = cv(c.width, c.height); k.getContext('2d').drawImage(c, 0, 0); k.className = 'bigsign'; k.setAttribute('role', 'img'); k.setAttribute('aria-label', 'Znak drogowy'); b.append(k); }
    b.append(el('h3', 'ask', q.q)); const right = q.sign ? SIGNS[q.sign][0] : q.a[0];
    const opts = q.sign ? [right, ...mix([...new Set(Object.values(SIGNS).map(x => x[0]))].filter(x => x !== right)).slice(0, 2)] : q.a, box = el('div', 'opts'); b.append(box);
    for (const o of mix(opts)) { const x = el('button', '', o); x.onclick = () => { const ok = o === right; if (ok) good++; Stats.answer(q.id, ok); if (q.sign && ok) Stats.sign(q.sign); hook.sfx[ok ? 'get' : 'bad'](); if (ok) hook.step('quiz'); for (const y of box.children) { y.disabled = true; if (y.textContent === right) y.classList.add('yes'); else if (y === x) y.classList.add('nope'); } const w = el('div', 'why'); w.setAttribute('role', 'status'); w.append(el('b', '', ok ? 'Dobrze!' : 'Nie tym razem.'), ' ' + q.w); const nx = el('button', 'go wide', at + 1 < set.length ? 'Dalej' : 'Zobacz wynik'); nx.onclick = () => { at++; at < set.length ? ask() : done(); }; b.append(w, nx); nx.focus(); nx.scrollIntoView({ block: 'nearest' }); }; box.append(x); }
  }
  function done() {
    const b = $('quizB'), pass = good >= Math.ceil(set.length * .8); if (exam) Stats.exam(good, set.length); Stats.push(true); b.textContent = '';
    b.append(el('p', 'score', `${good} / ${set.length}`), el('h3', 'ask', exam ? (pass ? 'Egzamin zdany!' : 'Jeszcze nie tym razem') : pass ? 'Świetnie ci idzie!' : 'Dobra próba!'), el('p', '', pass ? 'Teraz sprawdź się na ulicach miasta.' : 'Trudne pytania wrócą następnym razem. Spróbuj znowu.')); if (pass) hook.sfx.win(); if (pass && exam && after) { const f = after; after = null; setTimeout(f, 900); }
    const r = el('div', 'row'), a = el('button', 'go', 'Jeszcze raz'), m = el('button', '', 'Inne pytania'), s = el('button', '', 'Moje postępy'); a.onclick = () => begin(cat, exam ? 10 : 5); m.onclick = menu; s.onclick = () => { hook.hide(); stats(); }; r.append(a, m, s); b.append(r);
  }
  const hm = t => t < 3600 ? `${Math.round(t / 60)} min` : `${t / 3600 | 0} godz. ${Math.round(t % 3600 / 60)} min`;
  const rank = p => p < 100 ? ['Początkujący', 100] : p < 300 ? ['Uważny pieszy', 300] : p < 700 ? ['Znawca znaków', 700] : p < 1500 ? ['Ekspert drogowy', 1500] : ['Mistrz przepisów', 0];
  function byCat() { const o = {}; for (const k in CATS) o[k] = [0, 0]; for (const q of QUIZ) { const a = Stats.s.q[q.id]; if (a) { o[q.c][0] += a[0]; o[q.c][1] += a[0] + a[1]; } } return o; }
  function report() { const s = Stats.s, c = byCat(), n = Object.values(c).reduce((a, x) => a + x[1], 0), ok = Object.values(c).reduce((a, x) => a + x[0], 0); return [`LITTLE CITY: SAN VENTURA, postępy, ${Players.me().name}`, `Punkty: ${s.pts} (${rank(s.pts)[0]})`, `Czas gry: ${hm(s.time)}`, `Dobre odpowiedzi: ${ok} z ${n}`, ...Object.entries(CATS).filter(([k]) => c[k][1]).map(([k, x]) => `  ${x}: ${Math.round(100 * c[k][0] / c[k][1])}%`), `Poznane znaki: ${Object.keys(s.signs).length} z ${Object.keys(SIGNS).length}`, `Przejścia zgodne z przepisami: ${s.cross}`, `Ustąpienia pieszym: ${s.yield}`, ...Object.entries(s.bad).map(([k, v]) => `Do poprawy, ${FAULT[k][0].toLowerCase()}: ${v}`)].join('\n'); }
  function stats() {
    const s = Stats.s, b = $('statsB'), [rn, nx] = rank(s.pts), c = byCat(), tot = Object.values(c).reduce((a, x) => [a[0] + x[0], a[1] + x[1]], [0, 0]); b.textContent = '';
    const wb = el('button', 'alt', 'Zmień gracza'), wr = el('div', 'row'); wb.onclick = () => { hook.hide(); who(); }; wr.append(el('b', 'nick', Players.me().name), wb); b.append(wr, el('p', 'score', `${s.pts} pkt`), el('p', 'mid', nx ? `${rn}. Do kolejnego poziomu: ${nx - s.pts} pkt` : rn));
    const f = el('div', 'figs'); for (const [v, t] of [[hm(s.time), 'czas gry'], [tot[1] ? Math.round(100 * tot[0] / tot[1]) + '%' : '0', tot[1] ? `dobrych odpowiedzi (${tot[1]})` : 'odpowiedzi'], [s.cross, 'dobrych przejść'], [s.yield, 'razy ustąpiono pieszemu'], [`${Object.keys(s.signs).length}/${Object.keys(SIGNS).length}`, 'poznanych znaków'], [s.exams.filter(e => e.good >= 8).length, 'zdanych egzaminów'], [`${Object.keys(s.lands).length}/${Object.keys(LANDS).length}`, 'odkrytych krain']]) { const d = el('div'); d.append(el('b', '', v), el('span', '', t)); f.append(d); } b.append(f);
    const bar = (n, p, t, col) => { const r = el('div', 'bar'), i = el('i'); i.append(el('em')); i.firstChild.style.width = p + '%'; if (col) i.firstChild.style.background = col; r.append(el('span', '', n), i, el('b', '', t)); return r; };
    b.append(el('h3', '', 'Co już umiesz')); for (const k in CATS) b.append(bar(CATS[k], c[k][1] ? 100 * c[k][0] / c[k][1] : 0, c[k][1] ? Math.round(100 * c[k][0] / c[k][1]) + '%' : 'brak'));
    b.append(el('h3', '', 'Dobre odpowiedzi, ostatnie 7 dni')); const ds = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return [d.toLocaleDateString('pl-PL', { weekday: 'short' }), s.days[Stats.day(d)]?.ok || 0]; }), mx = Math.max(5, ...ds.map(d => d[1])), w = el('div', 'week'); for (const [n, v] of ds) { const d = el('div'), i = el('i'); i.style.height = v / mx * 84 + 'px'; d.append(el('b', '', v || ''), i, el('span', '', n)); w.append(d); } b.append(w);
    b.append(el('h3', '', 'Do poprawy na ulicy')); const bad = Object.entries(s.bad).filter(x => FAULT[x[0]]).sort((a, z) => z[1] - a[1]); if (!bad.length) b.append(el('p', '', 'Żadnych błędów. Oby tak dalej!')); else { const m = bad[0][1]; for (const [k, v] of bad) b.append(bar(FAULT[k][0], 100 * v / m, v, '#e5483a')); const t = el('button', 'alt', 'Poćwicz te przepisy'); t.style.marginTop = '10px'; t.onclick = () => { hook.hide(); hook.show('quiz'); begin('', 5, [...new Set(bad.flatMap(x => FAULT[x[0]][1]))]); }; b.append(t); }
    b.append(el('h3', '', 'Atlas znaków'), el('p', '', 'Znak poznajesz, gdy podejdziesz do niego w mieście albo rozpoznasz go w pytaniu.')); const g = el('div', 'grid atlas'); for (const k in SIGNS) { const d = el('div', s.signs[k] ? '' : 'off'), p = signPic(k), q = cv(p.width, p.height); q.getContext('2d').drawImage(p, 0, 0); d.append(q, el('b', '', s.signs[k] ? `${k} ${SIGNS[k][0]}` : `${k} do odkrycia`)); if (s.signs[k]) d.append(el('span', '', SIGNS[k][1])); g.append(d); } b.append(g);
    b.append(el('p', 'small', Stats.where === 'cloud' ? 'Postępy zapisują się prywatnie na twoim koncie Claude i na tym urządzeniu.' : Stats.where === 'local' ? 'Postępy zapisują się w tej przeglądarce, na tym urządzeniu. Nikt inny ich nie widzi.' : 'Ta przeglądarka nie pozwala zapisać postępów. Wyłącz tryb prywatny.'));
    const r = el('div', 'row'), cp = el('button', '', 'Kopiuj raport dla rodzica'), rs = el('button', '', 'Zacznij od nowa'); cp.onclick = async () => { try { await navigator.clipboard.writeText(report()); cp.textContent = 'Skopiowano'; } catch { const t = el('textarea', 'rep'); t.id = 'rep'; t.readOnly = true; t.value = report(); r.after(t); t.select(); } }; rs.onclick = () => { if (rs.dataset.y) { Stats.reset(); stats(); } else { rs.dataset.y = 1; rs.className = 'go'; rs.textContent = 'Na pewno usunąć postępy?'; } }; r.append(cp, rs); b.append(r);
    if ($('stats').hidden) hook.show('stats');
  }
  // ---------- kto gra ----------
  function who() {
    const b = $('whoB'); b.textContent = '';
    for (const p of Players.live()) {
      const st = Stats.peek(p.id), on = p.id === Players.me().id, d = el('div', 'player' + (on ? ' on' : '')), t = el('div'); t.append(el('b', 'nick', p.name), el('span', '', `${st.pts} pkt, znaki: ${Object.keys(st.signs).length}`)); d.append(t);
      const go = el('button', on ? '' : 'go', on ? 'Gra teraz' : 'Graj'); go.disabled = on; go.onclick = () => { hook.swap(p.id); hook.hide(); }; d.append(go);
      const ed = el('button', '', 'Zmień imię'); ed.onclick = () => { const i = field(p.name, 'nameEdit'), ok = el('button', 'go', 'Zapisz'); const f = () => { if (!Players.clean(i.value)) return i.focus(); Players.rename(p.id, i.value); Stats.people(); hook.named(); who(); }; ok.onclick = f; i.onkeydown = e => e.key === 'Enter' && f(); d.textContent = ''; d.append(i, ok); i.focus(); i.select(); }; d.append(ed);
      if (Players.live().length > 1) { const rm = el('button', '', 'Usuń'); rm.onclick = () => { if (!rm.dataset.y) { rm.dataset.y = 1; rm.className = 'go'; rm.textContent = 'Usunąć wyniki?'; return; } if (on) hook.swap(Players.live().find(q => q.id !== p.id).id); Players.remove(p.id); Stats.forget(p.id); hook.named(); who(); }; d.append(rm); }
      b.append(d);
    }
    if (Players.live().length < 8) { b.append(el('h3', '', 'Nowy gracz')); const r = el('div', 'row'), i = field('', 'nameNew'), ok = el('button', 'go', 'Dodaj'); i.placeholder = 'Imię lub przezwisko'; const f = () => { if (!Players.clean(i.value)) return i.focus(); const p = Players.add(i.value); Stats.people(); hook.swap(p.id); hook.hide(); }; ok.onclick = f; i.onkeydown = e => e.key === 'Enter' && f(); r.append(i, ok); b.append(r); }
    b.append(el('p', 'small', 'Każdy gracz ma własne punkty, znaki, egzaminy, zasady i postać. Miasto z rysunkami jest wspólne. Nie wpisuj nazwiska.'));
    if ($('who').hidden) hook.show('who');
  }
  const field = (v, id) => { const i = el('input', 'name'); i.id = id; i.maxLength = 16; i.value = v; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Imię gracza'); return i; };
  return { who, init(h) { hook = h; }, quiz() { menu(); hook.show('quiz'); }, exam(f) { menu(); hook.show('quiz'); begin('', 10); after = f; }, stats };
})();
