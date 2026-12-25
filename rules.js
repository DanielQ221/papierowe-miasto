// Zasady z kartki: zwykłe zdania po polsku zamieniane na zadania
const PLACES = {
  sklep: { s: 'sklep', do: 'do sklepu', na: 'sklep', x: 16, z: -42 }, szkola: { s: 'szkol', do: 'do szkoły', na: 'szkołę', x: 38, z: -42 },
  szpital: { s: 'szpital', do: 'do szpitala', na: 'szpital', x: 61, z: -42 }, piekarnia: { s: 'piekar', do: 'do piekarni', na: 'piekarnię', x: 14, z: -32 },
  poczta: { s: 'poczt', do: 'na pocztę', na: 'pocztę', x: 30, z: -32 }, straz: { s: 'straz', do: 'do straży', na: 'straż pożarną', x: 46, z: -32 },
  biblioteka: { s: 'bibliot', do: 'do biblioteki', na: 'bibliotekę', x: 63, z: -32 }, zabaw: { s: 'zabaw', do: 'na plac zabaw', na: 'plac zabaw', x: -18, z: 20, r: 9 },
  budowa: { s: 'budow', do: 'na budowę', na: 'budowę', x: 19, z: 27, r: 11 }, farma: { s: 'farm|gospodarst|wies|wsi', do: 'na farmę', na: 'farmę', x: 57, z: 33, r: 11 },
  plaza: { s: 'plaz|morz', do: 'na plażę', na: 'plażę', x: 24, z: 92, r: 12 }, staw: { s: 'staw|jezior', do: 'nad staw', na: 'staw', x: -42, z: 32, r: 9 },
  las: { s: '\\blas\\b|\\blasu|\\blesie', do: 'do lasu', na: 'las', x: -95, z: -40, r: 13 }, kemping: { s: 'kemping|namiot|camping', do: 'na kemping', na: 'kemping', x: 95, z: 10, r: 12 },
  rondo: { s: 'rond', do: 'na rondo', na: 'rondo', x: 0, z: 0, r: 18 }, park: { s: 'park', do: 'do parku', na: 'park', x: -26, z: 40, r: 16 },
};
const THINGS = { gwiazdka: ['gwiazd', 'gwiazdek'], kwiatek: ['kwiat', 'kwiatków'], jablko: ['jabl', 'jabłek'], grzyb: ['grzyb', 'grzybów'], serce: ['serc|serdu', 'serc'], moneta: ['monet|pieni', 'monet'] };
const NUM = { jeden: 1, jedna: 1, jedno: 1, dwa: 2, dwie: 2, dwiema: 2, trzy: 3, trzema: 3, cztery: 4, piec: 5, szesc: 6, siedem: 7, osiem: 8, dziewiec: 9, dziesiec: 10, sto: 100 };
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function parseRules(text) {
  const tasks = [], world = { cars: 1 }, lines = [];
  for (const raw of text.split('\n')) {
    const line = raw.replace(/^\s*(\d+\s*[.)]|[-*•])\s*/, '').trim(); if (!line) continue;
    if (tasks.length >= 8) { lines.push([line, false]); continue; }
    const t = plain(line), has = r => new RegExp(r).test(t), m = t.match(/\d+/), w = t.split(/[^a-z]+/).find(x => NUM[x]);
    const n = m ? +m[0] : w ? NUM[w] : 0, spot = Object.keys(PLACES).find(k => has(PLACES[k].s)), thing = Object.keys(THINGS).find(k => has(THINGS[k][0]));
    let ok = true; const add = (type, need, label, x) => tasks.push({ type, need, label, have: 0, ...x });
    if (has('czerwon')) world.red = true;
    else if (has('znak')) { const q = clamp(n || 5, 1, 20); add('signs', q, `Podejdź do znaków: ${q}`); }
    else if (has('pytan|egzamin|quiz')) { const q = clamp(n || 5, 1, 30); add('quiz', q, `Dobre odpowiedzi: ${q}`); }
    else if (has('ustap|przepusc')) { const q = clamp(n || 1, 1, 10); add('yield', q, `Autem ustąp pieszym: ${q}`); }
    else if (has('przejdz|pasy|pasach|zebr')) { const q = clamp(n || 3, 1, 20); add('cross', q, `Przejdź dobrze przez pasy: ${q}`); }
    else if (has('minut|sekund')) world.time = clamp((n || 5) * (has('minut') ? 60 : 1), 30, 3600);
    else if (has('paczk|dostarcz|zawiez|zanies|list')) { const k = spot || 'szkola'; add('deliver', 1, 'Zawieź paczkę ' + PLACES[k].do, { spot: k }); }
    else if (has('porozmawiaj|pogadaj|rozmaw|przywitaj|poznaj|powiedz')) { const q = clamp(n || 3, 1, 8); add('talk', q, `Porozmawiaj z ${q} ${q === 1 ? 'osobą' : 'osobami'}`); }
    else if (has('metr|kilomet|\\bkm\\b')) { const q = clamp((n || 1) * (has('kilomet|km') ? 1000 : 1), 50, 5000); add('drive', q, `Przejedź autem ${q} metrów`); }
    else if (has('postaw|zbuduj|narysuj|dodaj|rysun')) { const q = clamp(n || 1, 1, 10); add('build', q, `Postaw swoje rysunki: ${q}`); }
    else if (thing || has('zbierz|zbieraj')) { const k = thing || 'gwiazdka', q = clamp(n || 5, 1, 30); add('collect', q, `Zbierz ${THINGS[k][1]}: ${q}`, { item: k }); }
    else if (has('\\bnoc')) world.night = true;
    else if (has('snieg|zim')) world.weather = 'snow';
    else if (has('deszcz|leje')) world.weather = 'rain';
    else if (has('bez aut|nie ma aut|bez samochod')) world.cars = 0;
    else if (has('wysok|skacz|skok')) world.jump = 1.5;
    else if (has('szybk')) world.speed = 1.5;
    else if (has('woln|powoli')) world.speed = .7;
    else if (spot) add('visit', 1, 'Odwiedź ' + PLACES[spot].na, { spot });
    else ok = false;
    lines.push([line, ok]);
  }
  return { tasks, world, lines };
}
const CARDS = [
  'Przejdź 3 razy przez pasy\nPoznaj 5 znaków\nOdpowiedz na 5 pytań\nUstąp 1 raz pieszemu\nZbierz 5 gwiazdek',
  'Zbierz 8 gwiazdek\nOdwiedź sklep\nPrzejdź 2 razy przez pasy\nZawieź paczkę do szkoły\nPostaw 1 rysunek',
  'Jest noc\nZbierz 6 serc\nOdwiedź las\nPrzejedź 400 metrów\nPrzejdź 3 razy przez pasy',
  'Pada śnieg\nZbierz 10 jabłek\nZawieź paczkę do szpitala\nOdwiedź plac zabaw\nWysoki skok',
  'Szybkie auta\nPrzejedź 800 metrów\nOdwiedź plażę\nOdwiedź farmę\nZbierz 5 monet',
  'Zbierz 7 grzybów\nPorozmawiaj z 5 osobami\nPostaw 2 rysunki\nZawieź paczkę na farmę\nCzas 8 minut',
];
