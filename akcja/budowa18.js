// Budowa w trybie dla dorosłych: robotnicy popijają piwo za paletami, a kierownik ich łapie.
// Przekleństwa są ucięte w tekście i zagłuszone piskiem w nagraniu.
(() => {
  if (typeof RozBud === 'undefined') return;
  RozBud.przerwa = {
    piwo: 1,
    start: ['Kierownik pojechał po kołki. Polewaj!', 'Małe piwko przed robotą nie zaszkodzi.'], odp: ['Ja stoję na czatach. Zostawcie mi łyk!', 'Na budowie to się liczy jak śniadanie.'],
    trakt: [[[0, 'Lej równo, jak od poziomicy!', ''], [1, 'Bąbelek pokazuje, że prosto.', '']], [[0, 'Po dwóch piwach ściana sama się prostuje.', ''], [1, 'A po trzech są już dwie ściany.', ''], [0, 'To podwójna stawka!', '']], [[0, 'Zdrowie inspektora!', ''], [1, 'Oby nigdy nie przyszedł!', '']], [[0, 'Szwagier pędzi taką, że rdza schodzi z rusztowania.', ''], [1, 'To jej nie pij, tylko maluj.', '']], [[0, 'Od jutra nie piję.', ''], [1, 'Mówisz to od osiemdziesiątego szóstego.', '']]],
    alarm: ['Kierownik idzie! Chowaj flaszkę!', 'Biały kask na horyzoncie!'], chowa: ['Do wiadra! Do wiadra z tym!', 'Łopaty w garść, panowie!'],
    udaje: ['O, jaka prosta ściana! Aż dwie!', 'Macham, macham! Robota wre!', 'Właśnie gruntujemy, szefie!'],
    nic: ['Czuję piwo.', 'No, wreszcie ktoś tu pracuje.'], uf: ['To nowy grunt, szefie. Chmielowy.', 'Mało brakowało!'],
    zlapal: ['Co to, kur…, jest?! Bar czy budowa?!', 'Pijecie na mojej budowie?!'], groźba: ['Albo do roboty, albo wypier… stąd!'],
    wym: ['Szefie, to jest płyn do szyb!', 'To na rozgrzewkę! Tylko trzydzieści stopni w cieniu!', 'Urodziny ma… betoniarka!', 'Ja tylko trzymałem koledze!', 'To do betonu, żeby szybciej wiązał!'], ok: ['Dobra, dobra, już idziemy.', 'Zaraz wracam do pionu, szefie.'],
    precz: ['I tak miałem to rzucić. Robotę, nie picie.', 'Jeszcze zatęsknicie za moją kielnią!'], pa: ['Po piwie nikt nie wejdzie na rusztowanie. Do domu!'],
  };
  RozBud.gracz = { dolacz: 'Siadaj! Kufla nie mamy, ale jest wiaderko.', dzieki: 'Swój człowiek! Nic nie widziałeś!', kabel: 'Kto nas podkablował?!', dziekuje: 'Dzięki za cynk. Już ja im zrobię bar.' };
  RozBud.wspolne.push(
    [[0, 'Kto wczoraj stawiał ten komin?', 'mowi'], [1, 'My. Po fajrancie.', 'wzrusz'], [0, 'To widać. Stoi na baczność, ale obok domu.', 'smiech']],
    [[0, 'Głowa mi pęka.', 'glowa'], [1, 'To nie głowa. To młot udarowy.', 'smiech']],
    [[0, 'Kto podpisał ten odbiór?', 'biodra'], [1, 'Inspektor. Po trzeciej kolejce.', 'smiech']],
    [[0, 'Wypłata miała być w piątek.', 'mowi'], [1, 'A nie mówili, w który.', 'wzrusz']]);
  // nagrania tych kwestii leżą osobno, bo wersja dla dzieci ich nie zawiera
  if (window.GLOSY && window.GLOSY_BUD18) for (const k in GLOSY_BUD18) { const [f, a, b] = GLOSY_BUD18[k]; GLOSY.t[k] = ['../../akcja/glosy/' + f, a, b]; }
})();
