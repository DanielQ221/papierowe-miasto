// Teksty z budowy. Każda rozmowa to lista kwestii: [kto (0, 1, 2 to robotnicy, 'K' to kierownik), tekst, gest].
// Rozmowy są wspólne albo należą do jednego rodzaju budowy, dlatego na każdej słychać co innego.
const RozBud = {
  wspolne: [
    [[0, 'Kto mi schował poziomicę?', 'rozglad'], [1, 'Leży tam, gdzie wczoraj.', 'wzrusz'], [0, 'Wczoraj też jej szukałem!', 'nie']],
    [[0, 'Krzywo stoi ta ściana.', 'wskaz'], [1, 'Ściana jest prosta. To Ziemia jest okrągła.', 'mowi']],
    [[0, 'Ile jeszcze do piętnastej?', 'zegarek'], [1, 'Dopiero dziewiąta.', 'wzrusz'], [0, 'Niemożliwe! Ten zegarek stoi!', 'zdziwiony']],
    [[0, 'Trzy razy ciąłem i dalej za krótka!', 'mowi'], [1, 'Bo najpierw się mierzy, a potem tnie.', 'smiech']],
    [[0, 'Podaj trzynastkę.', 'wskaz'], [1, 'Klucz czy wiertło?', 'mysli'], [0, 'Kanapkę! Tę z numerem trzynaście.', 'smiech']],
    [[0, 'Te drzwi na piętrze prowadzą w powietrze!', 'wskaz'], [1, 'To jest wyjście dla ptaków.', 'mowi'], [0, 'Kto to projektował?', 'biodra']],
    [[0, 'Mój szwagier zrobiłby to w jeden dzień.', 'mowi'], [1, 'To czemu go tu nie ma?', 'wzrusz'], [0, 'Trzeci rok kończy u siebie łazienkę.', 'smiech']],
    [[0, 'Betoniarka znowu się zacięła.', 'biodra'], [1, 'Klepnij ją z lewej strony.', 'wskaz'], [0, 'Działa! Fachowiec!', 'klaszcz']],
    [[0, 'Po ile teraz cement?', 'mowi'], [1, 'Lepiej usiądź, zanim powiem.', 'nie']],
    [[0, 'Miało dziś padać.', 'rozglad'], [1, 'Nie pada, bo wziąłem kalosze.', 'wzrusz']],
    [[0, 'Miała być kuchnia, a wyszła łazienka.', 'mysli'], [1, 'Przynajmniej będzie blisko do kranu.', 'smiech']],
    [[0, 'Śniadanie!', 'wola'], [1, 'Przecież było o dziewiątej.', 'zegarek'], [0, 'To było pierwsze. Teraz jest drugie.', 'kiwa']],
    [[0, 'Kto mierzył tę windę?', 'mowi'], [1, 'Rysiek, na oko.', 'wzrusz'], [0, 'A oko miał zamknięte!', 'smiech']],
    [[0, 'Urząd przysłał nowe pozwolenie.', 'mowi'], [1, 'I co w nim jest?', 'mysli'], [0, 'Że mamy zaczynać od dachu.', 'wzrusz']],
    [[0, 'Pamiętasz, jak cegły woziło się nocą?', 'mowi'], [1, 'Pamiętam. I tamte mury stoją do dziś.', 'kiwa']],
    [[0, 'Na oko będzie dobrze.', 'mowi'], [1, 'Na oko to chłop w szpitalu umarł.', 'nie']],
    [[0, 'Zrobione na sztywno!', 'biodra'], [1, 'A czemu się rusza?', 'wskaz'], [0, 'Bo jeszcze nie wyschło.', 'wzrusz']],
    [[0, 'Kto tu przede mną robił?', 'biodra'], [1, 'Ty, w zeszły piątek.', 'smiech'], [0, 'To bardzo dobra robota!', 'kiwa']],
  ],
  // jeden kopie, reszta patrzy
  patrza: [
    [[0, 'Kopie dobrze, tylko trochę za wolno.', 'wskaz'], [1, 'Ktoś musi go pilnować.', 'kiwa'], [2, 'Może by mi ktoś pomógł?', 'mowi'], [0, 'Łopata jest jedna, a nas trzech.', 'wzrusz']],
    [[0, 'Głębiej! Tam jest kabel.', 'wskaz'], [2, 'Kabel? Jaki kabel?!', 'zdziwiony'], [1, 'Na planie był po drugiej stronie.', 'mysli']],
    [[0, 'Po co kopiemy ten dołek?', 'mowi'], [1, 'Żeby mieć ziemię do tamtego dołka.', 'wskaz'], [0, 'A, to teraz rozumiem.', 'kiwa']],
    [[0, 'Ja bym to zrobił koparką.', 'biodra'], [2, 'To przynieś koparkę!', 'nie']],
  ],
  blok: [[[0, 'Winda ma działać jutro.', 'mowi'], [1, 'A szyb do windy?', 'mysli'], [0, 'Szyb będzie pojutrze.', 'wzrusz']], [[0, 'Dwadzieścia cztery mieszkania i jedno miejsce do parkowania.', 'wskaz'], [1, 'Kto pierwszy, ten lepszy!', 'smiech']], [[0, 'Balkon wyszedł na metr.', 'mowi'], [1, 'Krzesło się zmieści, ale bez człowieka.', 'smiech']]],
  silikat: [[[0, 'Te białe bloczki są jak klocki.', 'mowi'], [1, 'Tylko klocki tak nie ważą.', 'rozciaga']], [[0, 'Pod Lipami, a lipy nie widać.', 'rozglad'], [1, 'Lipa jest w kosztorysie.', 'smiech']], [[0, 'Garaż miał być na dwa auta.', 'mysli'], [1, 'Jest na dwa. Tylko jedno na drugim.', 'wzrusz']]],
  dom: [[[0, 'Inwestor chce wannę na balkonie.', 'mowi'], [1, 'Przecież tu nie ma balkonu!', 'zdziwiony'], [0, 'Też mu to mówiłem.', 'wzrusz']], [[0, 'Teść inwestora znowu patrzy zza płotu.', 'rozglad'], [1, 'Niech patrzy. Za patrzenie nie płacimy.', 'smiech']], [[0, 'Więźba stoi, czas na wiechę!', 'wola'], [1, 'Bez wiechy dach się obrazi.', 'kiwa']]],
  styropian: [[[0, 'Jaki kolor na elewację?', 'mowi'], [1, 'Łosoś i pistacja.', 'wzrusz'], [0, 'Całe osiedle wygląda jak lodziarnia!', 'smiech']], [[0, 'Pani z trzeciego pyta, kiedy zdejmiemy siatkę.', 'mowi'], [1, 'Powiedz, że jutro.', 'wzrusz'], [0, 'Mówię tak od marca!', 'nie']], [[0, 'Ile kołków na płytę?', 'mysli'], [1, 'Sześć. I ani jednego mniej!', 'wskaz']], [[0, 'Styropian mi odleciał!', 'wola'], [1, 'To goń, bo wiatr go zabierze do sąsiada.', 'wskaz']]],
  stal: [[[0, 'Iskry lecą jak w sylwestra!', 'wskaz'], [1, 'Nie patrz na łuk bez maski!', 'nie']], [[0, 'Ta belka waży tyle co słoń.', 'rozciaga'], [1, 'Słoń by chociaż sam przyszedł.', 'smiech']], [[0, 'Brama szeroka jak stodoła.', 'biodra'], [1, 'Bo wóz strażacki brzucha nie wciągnie.', 'smiech']]],
  szkola: [[[0, 'Dzieci pytają, czy zdążymy do września.', 'mowi'], [1, 'A którego roku?', 'mysli']], [[0, 'Tablice już wiszą.', 'wskaz'], [1, 'A ścian do nich jeszcze nie ma.', 'smiech']], [[0, 'W tej szkole dostałem jedynkę z geometrii.', 'mowi'], [1, 'Widać. Po tym narożniku.', 'smiech']]],
  kamienica: [[[0, 'Konserwator każe robić jak sto lat temu.', 'mowi'], [1, 'To gdzie jest mój koń?', 'rozglad']], [[0, 'Ten gzyms rzeźbię trzeci tydzień.', 'rozciaga'], [1, 'Gołębie będą zachwycone.', 'smiech']], [[0, 'Znalazłem w murze gazetę z tysiąc dziewięćset siódmego!', 'zdziwiony'], [1, 'I co piszą?', 'mysli'], [0, 'Że będzie padać.', 'smiech']]],
  drewno: [[[0, 'Krzywy ten bal.', 'wskaz'], [1, 'Bal jest prosty, ino świat krzywy.', 'mowi']], [[0, 'Bez gwoździ to się trzyma?', 'mysli'], [1, 'Trzyma się, bo nikt mu nie powiedział, że nie może.', 'smiech']], [[0, 'Pachnie jak w lesie.', 'rozciaga'], [1, 'Bo wczoraj to jeszcze był las.', 'wzrusz']]],
  wies: [[[0, 'Koparka dziś jakaś nerwowa.', 'wskaz'], [1, 'Bo Kazik pierwszy raz siedzi z tej strony.', 'smiech']], [[0, 'Tu miał być basen.', 'mowi'], [1, 'Poczekaj, aż popada.', 'smiech']]],
  // kierownik obchodzi budowę i kogoś zaczepia
  obchod: [
    [['K', 'To miało stać na wczoraj!', 'zegarek'], [0, 'Szefie, wczoraj było wolne.', 'wzrusz']],
    [['K', 'Gdzie jest Rysiek?', 'rozglad'], [0, 'Pojechał po kołki.', 'wskaz'], ['K', 'We wtorek?!', 'zdziwiony']],
    [['K', 'Czemu nikt nie pracuje?', 'biodra'], [0, 'Bo szef przyszedł tak cicho.', 'wzrusz']],
    [['K', 'Kto stawiał tę ścianę?', 'wskaz'], [0, 'Nocna zmiana, szefie.', 'wzrusz'], ['K', 'Przecież nie mamy nocnej zmiany!', 'zdziwiony']],
    [['K', 'Ile jeszcze zostało?', 'mowi'], [0, 'Zrobione dziewięćdziesiąt procent.', 'kiwa'], ['K', 'A co zostało?', 'mysli'], [0, 'Drugie dziewięćdziesiąt.', 'smiech']],
    [['K', 'Kask na głowę, a nie pod pachę!', 'wskaz'], [0, 'Już, już, tylko się wietrzy.', 'kiwa']],
    [['K', 'Jutro przyjeżdża inspektor!', 'wola'], [0, 'To jutro będzie prosto.', 'kiwa']],
    [['K', 'Ładnie to wychodzi. Tak trzymać!', 'klaszcz'], [0, 'Szef dobrze się czuje?', 'zdziwiony']],
  ],
  // przerwa, o której kierownik nie wie: w zwykłym trybie oranżada i drzemka w taczce
  przerwa: {
    start: ['Kierownik poszedł na drugą stronę. Przerwa!', 'Szybka oranżadka i pięć minut drzemki!'], odp: ['To ja stoję na czatach.', 'Tylko cicho, bo się wyda.'],
    trakt: [[[0, 'No to na zdrowie! Z bąbelkami!', ''], [1, 'Kto otwierał, ten myje szklanki.', '']], [[0, 'Obudźcie mnie, jak ściana sama się postawi.', ''], [1, 'Śpij, śpij. Beton też odpoczywa.', '']], [[0, 'Oranżada z czasów mojej babci!', ''], [1, 'Smak ten sam, tylko my starsi.', '']], [[0, 'Od tej roboty bolą mnie nawet włosy.', ''], [1, 'Pod kaskiem ich przecież nie masz!', '']]],
    alarm: ['Kierownik idzie!', 'Uwaga, biały kask na horyzoncie!'], chowa: ['Chowaj oranżadę!', 'Łopaty w dłoń, panowie!'],
    udaje: ['O, jaka prosta ściana!', 'Macham, macham! Robota wre!', 'Właśnie mieliśmy zaczynać drugą zmianę!'],
    nic: ['No proszę, jak pięknie pracują!', 'Dziwne. Coś tu pachnie oranżadą.'], uf: ['Uff, było blisko.', 'Mało brakowało!'],
    zlapal: ['A co to ma być? Piknik?!', 'Kto śpi w mojej taczce?!'], groźba: ['Albo do pracy, albo do domu!'],
    wym: ['Szefie, ja tylko sprawdzam, czy taczka wytrzyma.', 'Ja nie śpię! Ja mierzę na leżąco.', 'Oranżada jest do betonu, żeby miał bąbelki.'], ok: ['Dobrze, dobrze, już idziemy.', 'I tak miałem właśnie wstawać.'],
    precz: ['To ja idę do domu. Obiad czeka.'], pa: ['Jutro o siódmej! Wyspany!'],
  },
  // gracz przy tej scenie
  gracz: { dolacz: 'Siadaj z nami! Miejsca dosyć.', dzieki: 'Dobry z ciebie człowiek. Nic nie widziałeś!', kabel: 'Kto nas wydał?!', dziekuje: 'Dziękuję za sygnał. Już ja tam zajrzę.' },
};
