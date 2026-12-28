// Poziomy świata: jedno miejsce, w którym opisany jest każdy regulowany parametr rozgrywki.
// Kod gry pyta o wartość przez Poz.w.nazwa (liczba, 0 = wyłączone) i nigdy nie trzyma własnej kopii.
// Trzy niezależne wybory: tryb gry (baza), trudność i poszczególne poziomy. Środkowy poziom jest zawsze domyślny.
const Poz = (() => {
  const st = window.localStorage, czyt = k => { try { return JSON.parse(st.getItem(k)); } catch { return null; } }, pisz = (k, v) => { try { st.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const KAT = [
    ['swiat', 'Świat i czas', 'Ruch, ludzie, zdarzenia i długość dnia.'], ['ludzie', 'Mieszkańcy', 'Jak ludzie myślą, widzą i pamiętają.'], ['crime', 'Przestępczość', 'Losowe przestępstwa mieszkańców. Reakcja na to, co robisz ty, zostaje.'], ['sluzby', 'Policja i ratownictwo', 'Patrole, kontrole, karetki i straż.'],
    ['wsiad', 'Wsiadanie', 'Jak postać wchodzi do aut i z nich wychodzi.'], ['auta', 'Pojazdy', 'Prowadzenie, usterki, paliwo i naprawy.'], ['ogrod', 'Ogród i teren', 'Kopanie, narzędzia i uprawy.'], ['zdrowie', 'Zdrowie', 'Obrażenia, głód, sen i odpoczynek.'], ['pogoda', 'Pogoda', 'Deszcz, mgła, wiatr i ich wpływ.'], ['praca', 'Zlecenia i pieniądze', 'Zapłata, ceny i terminy.'],
    ['dzwiek', 'Dźwięk', 'Głośności i odgłosy.'], ['napisy', 'Napisy', 'Wielkość i wygląd tekstów.'], ['ekran', 'Ekran i podpowiedzi', 'Przyciski, mapa i wskazówki.'], ['ster', 'Sterowanie i kamera', 'Czułość, układ przycisków i widok.'], ['graf', 'Grafika', 'Styl, jakość i płynność.'], ['inne', 'Profile i zapisy', 'Własne zestawy ustawień i kopie gry.'],
  ];
  const P = {}, KOL = [];
  const dod = (id, o) => { P[id] = { id, ...o }; KOL.push(id); };
  // poziom z trzema nazwami; o: { wyl: można wyłączyć, zak: [min, max, krok], jed: jednostka, moc: wpływ na płynność 0-2, sprzet: nie rusza go zmiana zbiorcza }
  const N = (id, kat, n, e, w, op, o = {}) => dod(id, { rodz: 'poz', kat, n, e, w, op, zak: [Math.min(...w) / 2, Math.max(...w) * 1.5, .05], jed: '×', ...o });
  const B = (id, kat, n, d, op, o = {}) => dod(id, { rodz: 'tak', kat, n, d, op, ...o });
  const W = (id, kat, n, op1, d, op, o = {}) => dod(id, { rodz: 'wybor', kat, n, opcje: op1, d, op, ...o });
  const NSW = ['Niska', 'Średnia', 'Wysoka'], MSD = ['Mała', 'Średnia', 'Duża'], KSD = ['Krótki', 'Średni', 'Długi'], NSWe = ['Niskie', 'Średnie', 'Wysokie'], RUC = ['Rzadkie', 'Umiarkowanie częste', 'Częste'];

  N('ruch', 'swiat', 'Natężenie ruchu', ['Małe', 'Średnie', 'Duże'], [.55, 1, 1.5], 'Ile aut jeździ po ulicach.', { moc: 2, zak: [.1, 2, .05] });
  N('sceny', 'swiat', 'Życie na ulicach', MSD, [.5, 1, 1.6], 'Jak często obok ciebie dzieją się zwykłe sceny: dostawy, przeprowadzki, kolejki, kontrole, spotkania, żonglerzy i inne.', { moc: 2, zak: [0, 2, .1] });
  N('piesi', 'swiat', 'Liczba przechodniów', MSD, [.55, 1, 1.5], 'Ilu ludzi chodzi po mieście. Rano i po południu jest ich więcej, a nocą mniej.', { moc: 2, zak: [.1, 2, .05] });
  N('rozum', 'swiat', 'Mądrzejsi mieszkańcy', MSD, [.5, 1, 1.8], 'Jak często ludzie reagują na to, co robisz, i mają własne sprawy: kłótnie, spotkania, zgubione portfele. Zero wyłącza.', { zak: [0, 2.5, .1] });
  B('dzwonia', 'swiat', 'Znajomi dzwonią do ciebie', 1, 'Co jakiś czas dzwoni telefon: ktoś zaprasza na spacer albo na pierogi. Możesz odebrać albo nie.');
  N('goscie', 'swiat', 'Nowe postacie na ulicach', MSD, [.5, 1, 1.8], 'Ilu mieszkańców i ile zwierząt ma wygląd z nowych paczek (przebierańcy, piraci, husky, alpaki). Zero wyłącza.', { zak: [0, 2.5, .1] });
  N('zwierz', 'swiat', 'Liczba zwierząt', MSD, [.5, 1, 1.5], 'Ile zwierząt żyje w okolicy.', { moc: 1, zak: [.1, 2, .05] });
  N('zdarz', 'swiat', 'Losowe zdarzenia', RUC, [.5, 1, 1.8], 'Stłuczki, zgubione psy, roboty drogowe i inne sprawy, w których możesz pomóc.', { wyl: 1 });
  N('doba', 'swiat', 'Długość doby', ['Krótka', 'Średnia', 'Długa'], [12, 24, 48], 'Ile minut trwa jeden dzień razem z nocą.', { zak: [6, 120, 1], jed: ' min' });
  B('godzotw', 'swiat', 'Godziny otwarcia', true, 'Sklepy, urzędy i domy bywają zamknięte. Po wyłączeniu wszystkie drzwi są zawsze otwarte.');
  B('tabl', 'swiat', 'Tabliczki na drzwiach', true, 'Na drzwiach wiszą napisy „Otwarte” i „Zamknięte”.');
  B('niedz', 'swiat', 'Niedziele bez handlu', true, 'W niedzielę sklepy są zamknięte. Kiosk i bar działają. Ostatnia niedziela miesiąca jest handlowa.');
  B('rachT', 'swiat', 'Rachunki w skrzynce', true, 'Raz w tygodniu przychodzi list z rachunkiem. Zapłacisz go w kiosku albo w urzędzie.');
  N('dziury', 'swiat', 'Dziury w jezdni', RUC, [.4, 1, 1.7], 'Ile dziur jest na ulicach. Każdą możesz zgłosić, a drogowcy ją załatają.', { wyl: 1 });
  B('stopczas', 'swiat', 'Zatrzymany czas', false, 'Zegar stoi. Pora dnia się nie zmienia, a rośliny i naprawy czekają.');
  N('trwal', 'swiat', 'Trwałość zmian terenu', MSD, [.4, 1, 4], 'Jak długo zostają dziury w jezdni, zanim naprawią je drogowcy. Wykopy na trawie zostają zawsze.');

  N('npcint', 'ludzie', 'Inteligencja NPC', NSW, [.6, 1, 1.5], 'Jak szybko ludzie i kierowcy zauważają zmiany i jak dobrze planują drogę. Nikt nie widzi przez ściany.');
  N('npcagr', 'ludzie', 'Agresja NPC', NSW, [.35, 1, 1.8], 'Jak łatwo ktoś się zdenerwuje, zatrąbi albo zacznie się kłócić.');
  N('npcodw', 'ludzie', 'Odwaga', NSW, [.5, 1, 1.6], 'Czy ludzie uciekają od zagrożenia, czy podchodzą bliżej.');
  N('npcemp', 'ludzie', 'Empatia', NSW, [.5, 1, 1.6], 'Jak często ktoś pomaga rannym i proszącym.');
  N('npcpam', 'ludzie', 'Pamięć NPC', ['Krótka', 'Średnia', 'Długa'], [2, 6, 20], 'Po ilu dniach ludzie zapominają o drobnych sprawach.', { zak: [1, 60, 1], jed: ' dni' });
  N('npcwzr', 'ludzie', 'Wzrok', ['Słaby', 'Średni', 'Bystry'], [.7, 1, 1.35], 'Z jak daleka ludzie coś zauważą. Ciemność i mgła dodatkowo skracają wzrok.', { zak: [.4, 2, .05] });
  N('npcslu', 'ludzie', 'Słuch', ['Słaby', 'Średni', 'Czuły'], [.7, 1, 1.35], 'Z jak daleka ludzie odwracają się na hałas.', { zak: [.4, 2, .05] });
  N('swiad', 'ludzie', 'Gotowość świadków do zgłoszeń', NSW, [.5, 1, 1.6], 'Jak chętnie ktoś, kto widział coś złego, dzwoni pod 112. Zwykłe wsiadanie do auta nikogo nie dziwi.');
  B('plan', 'ludzie', 'Plan dnia mieszkańców', true, 'Rano praca i szkoła, w południe zakupy, wieczorem lokale, nocą sen.');

  N('crime', 'crime', 'Przestępczość', NSW, [.5, 1, 1.75], 'Jak często mieszkańcy łamią prawo. Bez losowych przestępstw policja dalej reaguje na to, co zrobisz ty.', { wyl: 1 });
  N('noc', 'crime', 'Przestępczość nocą', ['Bez zmian', 'Większa', 'Dużo większa'], [1, 1.5, 2.4], 'O ile częściej coś się dzieje po zmroku.');
  B('krauta', 'crime', 'Kradzieże aut', true, 'Złodziej może odjechać cudzym albo twoim autem.');
  B('krkies', 'crime', 'Kieszonkowcy', true, 'Ktoś może wyrwać przechodniowi torebkę i uciec.');
  B('wandal', 'crime', 'Wandalizm', true, 'Mazanie po ścianach i niszczenie rzeczy.');
  B('bojki', 'crime', 'Kłótnie i bójki', true, 'Spory między mieszkańcami.');

  N('polakt', 'sluzby', 'Aktywność policji', NSW, [.6, 1, 1.5], 'Jak dokładnie patrole się rozglądają i ile sił wysyłają. Policja wie tylko to, co ktoś zobaczył.');
  N('patrole', 'sluzby', 'Liczba patroli', MSD, [.5, 1, 1.5], 'Ile radiowozów stoi i jeździ po okolicy.', { wyl: 1, moc: 1 });
  N('reakcja', 'sluzby', 'Czas reakcji służb', KSD, [.6, 1, 1.6], 'Ile trwa przyjęcie zgłoszenia i wyjazd. Dojazd zależy od drogi i ruchu.');
  N('kontrole', 'sluzby', 'Kontrole drogowe', RUC, [.5, 1, 1.8], 'Jak często patrol zatrzymuje za prędkość i brak pasów albo prosi o dokumenty.', { wyl: 1 });
  N('szukaj', 'sluzby', 'Długość poszukiwań', ['Krótka', 'Średnia', 'Długa'], [.6, 1, 1.8], 'Jak długo policja szuka, gdy straci kogoś z oczu.');
  N('mandaty', 'sluzby', 'Wysokość mandatów', ['Niska', 'Średnia', 'Wysoka'], [.6, 1, 1.5], 'Ile płacisz za wykroczenia. Wyłączone: tylko pouczenia.', { wyl: 1 });
  B('pogot', 'sluzby', 'Pogotowie', true, 'Karetka przyjeżdża do rannych. Bez niej ludzie po chwili wstają sami.');
  B('strazp', 'sluzby', 'Straż pożarna', true, 'Straż gasi pożary i pomaga po wypadkach.');
  B('lawety', 'sluzby', 'Pomoc drogowa', true, 'Można wezwać mechanika albo lawetę.');
  N('dojazdp', 'sluzby', 'Czas dojazdu pomocy', ['Krótki', 'Zwykły', 'Długi'], [8, 32, 70], 'Ile trzeba czekać na lawetę albo mechanika.');

  W('wsiadtr', 'wsiad', 'Przycisk „Wsiądź”', [['raz', 'Jedno naciśnięcie'], ['trzym', 'Przytrzymanie'], ['pyt', 'Z potwierdzeniem']], 'raz', 'Domyślnie jedno naciśnięcie wystarczy i gra o nic nie pyta.');
  W('fotel', 'wsiad', 'Który fotel', [['kier', 'Zawsze kierowca'], ['drzwi', 'Według drzwi'], ['recz', 'Wybieram sam']], 'kier', '„Zawsze kierowca”: postać sama obchodzi auto i siada za kierownicą. „Według drzwi”: przy drzwiach pasażera siadasz jako pasażer i możesz się przesiąść.');
  B('podejdz', 'wsiad', 'Samodzielne podejście', true, 'Postać sama obchodzi auto i podchodzi do drzwi. Wyłączone: trzeba stanąć przy drzwiach.');
  B('silnika', 'wsiad', 'Silnik rusza sam', true, 'Po zajęciu miejsca silnik uruchamia się sam. Wyłączone: uruchamia go przycisk albo gaz po chwili.');
  B('zamki', 'wsiad', 'Zamki i kluczyki', false, 'Część obcych aut jest zamknięta albo nie ma w nich kluczyków. Wyłączone: każde auto jest otwarte.');
  B('pasy', 'wsiad', 'Pasy zapinane same', true, 'Zapięte pasy zmniejszają obrażenia przy zderzeniu.');
  W('wyjscie', 'wsiad', 'Wysiadanie', [['auto', 'Bezpieczna strona'], ['swoje', 'Zawsze moje drzwi']], 'auto', '„Bezpieczna strona” wybiera drzwi, przy których jest miejsce i nic nie jedzie.');

  N('jazda', 'auta', 'Realizm jazdy', ['Uproszczony', 'Zbalansowany', 'Pełny'], [0, 1, 2], 'Uproszczony: gra pilnuje prędkości i pasa. Pełny: opony i masa działają bez łagodzenia.', { sam: 1 });
  N('wspom', 'auta', 'Wspomaganie kierowania', ['Słabe', 'Średnie', 'Silne'], [.5, 1, 1.6], 'Pomaga skręcać na parkingu i łagodzi ruchy kierownicą przy dużej prędkości.');
  N('stab', 'auta', 'Stabilizacja (ESP)', ['Słaba', 'Średnia', 'Silna'], [.5, 1, 1.8], 'Przyhamowuje pojedyncze koła, gdy auto zaczyna się obracać.', { wyl: 1 });
  B('abs', 'auta', 'ABS', true, 'Koła nie blokują się przy mocnym hamowaniu, więc da się wtedy skręcać.');
  B('tcs', 'auta', 'Kontrola trakcji', true, 'Koła nie kręcą się w miejscu przy ruszaniu.');
  W('skrzyn', 'auta', 'Skrzynia biegów', [['auto', 'Automatyczna'], ['recz', 'Ręczna']], 'auto', 'W ręcznej zmieniasz biegi przyciskami + i − albo klawiszami , i . (przecinek i kropka).');
  B('tempo', 'auta', 'Tempomat', true, 'Przycisk w aucie utrzymuje wybraną prędkość. Hamulec go wyłącza.');
  N('uszk', 'auta', 'Uszkodzenia pojazdów', ['Lekkie', 'Średnie', 'Poważne'], [.5, 1, 1.7], 'Jak mocno zderzenie niszczy blachę i części.', { wyl: 1 });
  N('silnikt', 'auta', 'Wytrzymałość silnika', ['Duża', 'Zwykła', 'Mała'], [.35, 1, 2.2], 'Ile silnik znosi uderzeń, przegrzania i kilometrów. Wyłączone: silnik się nie psuje.', { wyl: 1 });
  N('awar', 'auta', 'Awaryjność', NSW, [.4, 1, 2.2], 'Jak szybko zużywają się części i jak często coś się psuje.', { wyl: 1 });
  N('opony', 'auta', 'Zużycie opon', ['Powolne', 'Umiarkowane', 'Szybkie'], [.5, 1, 2], 'Poślizgi i zła nawierzchnia ścierają bieżnik.', { wyl: 1 });
  N('paliwo', 'auta', 'Zużycie paliwa', NSWe, [.6, 1, 1.5], 'Ile auto pali. Wyłączone: bak jest zawsze pełny.', { wyl: 1 });
  N('kosztn', 'auta', 'Koszty napraw', NSWe, [.6, 1, 1.5], 'Ile bierze warsztat za części i pracę.');
  N('czasn', 'auta', 'Czas napraw', KSD, [.6, 1, 1.5], 'Ile trwa naprawa w warsztacie.');
  N('cpal', 'auta', 'Ceny paliwa', NSWe, [.7, 1, 1.5], 'Ile kosztuje tankowanie.');

  N('opor', 'ogrod', 'Opór podłoża', ['Mały', 'Średni', 'Duży'], [.7, 1, 1.5], 'Ile ruchów trzeba, żeby wybrać ziemię. Betonu i asfaltu nie przebije szpadel na żadnym poziomie.');
  N('wysil', 'ogrod', 'Wysiłek przy pracy', ['Mały', 'Średni', 'Duży'], [.5, 1, 1.6], 'Jak bardzo męczy kopanie i noszenie.', { wyl: 1 });
  N('narz', 'ogrod', 'Zużycie narzędzi', ['Powolne', 'Umiarkowane', 'Szybkie'], [.5, 1, 2], 'Tępe narzędzie kopie wolniej. Naostrzysz je w warsztacie albo w domu.', { wyl: 1 });
  N('wzrost', 'ogrod', 'Tempo wzrostu roślin', ['Wolne', 'Umiarkowane', 'Szybkie'], [.5, 1, 2], 'Mnoży naturalne tempo gatunku. Liczy się też pora roku, woda i gleba.');
  N('uprawa', 'ogrod', 'Trudność uprawy', ['Łatwa', 'Średnia', 'Trudna'], [.5, 1, 1.6], 'Jak bardzo szkodzi susza, zimno, nadmiar wody i chwasty.');
  N('choroby', 'ogrod', 'Choroby i szkodniki', RUC, [.4, 1, 1.9], 'Jak często rośliny chorują.', { wyl: 1 });
  N('plony', 'ogrod', 'Plony', ['Małe', 'Średnie', 'Duże'], [.7, 1, 1.4], 'Ile zbierasz z jednej rośliny.');

  B('potrz', 'zdrowie', 'Potrzeby postaci', true, 'Jedzenie, sen, czystość, zabawa i przyjaciele. Wyłączone znikają z ekranu.');
  N('glod', 'zdrowie', 'Głód i pragnienie', ['Wolne', 'Średnie', 'Szybkie'], [.5, 1, 1.6], 'Jak szybko trzeba coś zjeść i wypić.', { wyl: 1 });
  N('zmecz', 'zdrowie', 'Zmęczenie', ['Wolne', 'Średnie', 'Szybkie'], [.5, 1, 1.6], 'Jak szybko postać robi się śpiąca.', { wyl: 1 });
  B('zadysz', 'zdrowie', 'Zadyszka po biegu', true, 'Długi bieg męczy i postać na chwilę zwalnia. Trening wydłuża bieg.');
  N('obrg', 'zdrowie', 'Obrażenia gracza', ['Lekkie', 'Średnie', 'Poważne'], [.6, 1, 1.5], 'Jak mocno bolą upadki i uderzenia.');
  N('obrn', 'zdrowie', 'Obrażenia NPC', ['Lekkie', 'Średnie', 'Poważne'], [.6, 1, 1.5], 'Jak mocno upadki i uderzenia szkodzą innym.');
  B('niesm', 'zdrowie', 'Nic ci nie może się stać', false, 'Postać nie traci zdrowia i nie trafia do szpitala.');
  B('urazy', 'zdrowie', 'Skutki urazów', true, 'Uraz nogi utrudnia bieg, a uraz ręki spowalnia pracę.');
  N('regen', 'zdrowie', 'Powrót do zdrowia', ['Wolny', 'Średni', 'Szybki'], [.5, 1, 2], 'Jak szybko mijają urazy.');
  N('tempz', 'zdrowie', 'Wpływ temperatury', ['Mały', 'Średni', 'Duży'], [.5, 1, 1.7], 'Mróz i upał męczą, a strój i cień pomagają.', { wyl: 1 });

  W('pogtr', 'pogoda', 'Pogoda', [['dyn', 'Zmienia się sama'], ['slonce', 'Słońce'], ['chmury', 'Chmury'], ['deszcz', 'Deszcz'], ['burza', 'Burza'], ['mgla', 'Mgła'], ['snieg', 'Śnieg']], 'dyn', 'Możesz zostawić jedną pogodę na stałe.');
  W('tempr', 'pogoda', 'Temperatura', [['dyn', 'Zmienia się sama'], ['mroz', 'Mróz, −8°C'], ['chlod', 'Chłód, 6°C'], ['cieplo', 'Ciepło, 20°C'], ['upal', 'Upał, 33°C']], 'dyn', 'Mróz zamienia deszcz w śnieg i robi lód na drogach. W upale szybciej chce się pić i przegrzewa się silnik.');
  N('chm', 'pogoda', 'Chmury', ['Mało', 'Średnio', 'Dużo'], [.5, 1, 1.6], 'Więcej chmur to chłodniejszy dzień i słabsze słońce. Wyłączone: niebo bez chmur, także w deszczu.', { wyl: 1 });
  N('zmien', 'pogoda', 'Zmienność pogody', NSW, [.5, 1, 1.8], 'Jak często zmienia się niebo.');
  N('opady', 'pogoda', 'Opady', ['Słabe', 'Umiarkowane', 'Intensywne'], [.5, 1, 1.6], 'Ile pada, jak rosną kałuże i jak mokra jest ziemia.', { wyl: 1, moc: 1 });
  N('mgla', 'pogoda', 'Mgła', ['Lekka', 'Umiarkowana', 'Gęsta'], [.5, 1, 1.7], 'Gęsta mgła skraca widok tobie, kierowcom i świadkom.', { wyl: 1 });
  N('wiatr', 'pogoda', 'Wiatr', ['Słaby', 'Umiarkowany', 'Silny'], [.5, 1, 1.8], 'Porusza drzewami, taśmami i dymem, a silny spycha auta.', { wyl: 1 });
  N('burze', 'pogoda', 'Burze', RUC, [.4, 1, 2], 'Jak często deszcz zamienia się w burzę z piorunami.', { wyl: 1 });
  N('slisk', 'pogoda', 'Wpływ pogody na jazdę', ['Mały', 'Średni', 'Duży'], [.5, 1, 1.4], 'Mokra, oblodzona i zaśnieżona droga gorzej trzyma koła.', { wyl: 1 });

  N('wspczas', 'swiat', 'Wspólna godzina i pogoda w grze razem', ['Nie', 'Tak'], [0, 1], 'Gdy gracie razem, godzinę, pogodę i porę roku ustala osoba, która założyła pokój. Po wyjściu wraca twoja pogoda.');
  N('ekipa', 'praca', 'Ekipa na budowie', ['Mała', 'Różna', 'Duża'], [0, 1, 2], 'Ilu ludzi pracuje na placach. Różna: raz garstka, raz cały tłum, a wieczorem mniej.');
  N('zlec', 'praca', 'Liczba dostępnych zleceń', MSD, [.6, 1, 1.5], 'Ile ofert czeka na tablicy naraz.');
  N('presja', 'praca', 'Presja czasu', NSW, [1.5, 1, .75], 'Ile masz czasu na zlecenie. Wyłączone: zlecenia bez zegara.', { wyl: 1, zak: [.5, 3, .05], odwr: 1 });
  N('place', 'praca', 'Wynagrodzenia', NSWe, [.7, 1, 1.4], 'Ile dostajesz za pracę.');
  N('ceny', 'praca', 'Ceny towarów', NSWe, [.7, 1, 1.4], 'Ile kosztują jedzenie, ubrania i rzeczy.');
  N('culep', 'praca', 'Ceny ulepszeń', NSWe, [.7, 1, 1.4], 'Ile kosztuje tuning, garaż i narzędzia.');
  N('rach', 'praca', 'Rachunki', NSWe, [.5, 1, 1.6], 'Czynsz, prąd i podatki od domów i aut, raz dziennie.', { wyl: 1 });
  N('startk', 'praca', 'Pieniądze na start', ['Mało', 'Średnio', 'Dużo'], [10, 40, 400], 'Ile monet ma nowa postać. Nie zmienia pieniędzy, które już masz.', { zak: [0, 5000, 10], jed: ' monet' });
  B('bezkon', 'praca', 'Nieograniczone środki', false, 'Pieniędzy nigdy nie brakuje. Przydatne w piaskownicy.');

  N('glosn', 'dzwiek', 'Głośność', NSW, [.5, 1, 1.5], 'Wszystkie dźwięki naraz. Osobne grupy ustawisz niżej.', { sprzet: 1, zak: [0, 2, .05] });
  N('gradio', 'dzwiek', 'Radio w aucie', NSWe, [.5, 1, 1.5], 'Głośność stacji i twojej muzyki w pojazdach. Zmienia ją też suwak „Muzyka”.', { sprzet: 1, wyl: 1, zak: [0, 2, .05] });
  B('muztlo', 'dzwiek', 'Melodie w tle poza autem', false, 'Cicha muzyczka podczas chodzenia. Wyłączona: słychać samo miasto, a muzyka gra z radia w autach.', { sprzet: 1 });
  N('gsil', 'dzwiek', 'Silniki i pojazdy', NSWe, [.5, 1, 1.5], 'Silniki, opony, hamulce i klaksony.', { sprzet: 1, wyl: 1, zak: [0, 2, .05] });
  N('gsyr', 'dzwiek', 'Syreny', NSWe, [.45, 1, 1.5], 'Radiowozy, karetki i straż.', { sprzet: 1, wyl: 1, zak: [0, 2, .05] });
  N('gnarz', 'dzwiek', 'Narzędzia i prace', NSWe, [.5, 1, 1.5], 'Łopata, młot, wiertarka, piła i sypanie ziemi.', { sprzet: 1, wyl: 1, zak: [0, 2, .05] });
  N('gpog', 'dzwiek', 'Deszcz, wiatr i burza', NSWe, [.5, 1, 1.5], 'Odgłosy pogody.', { sprzet: 1, wyl: 1, zak: [0, 2, .05] });
  N('ggra', 'dzwiek', 'Twoje kroki i ruchy', NSWe, [.5, 1, 1.5], 'Kroki, skoki i lądowanie twojej postaci.', { sprzet: 1, wyl: 1, zak: [0, 2, .05] });
  N('mowa', 'dzwiek', 'Wypowiedzi w tle', RUC, [70, 35, 21], 'Jak długo przechodzień milczy, zanim znowu coś powie. Zawsze musi mieć powód. Ważne ostrzeżenia nie czekają.', { sprzet: 1, zak: [10, 120, 1], jed: ' s', odwr: 1 });
  N('grafj', 'graf', 'Jakość grafiki', NSW, [-1, 0, 1], 'Średnia dobiera wygląd do twojego urządzenia. Niska jest o stopień lżejsza, a wysoka o stopień ładniejsza.', { sprzet: 1, moc: 2, zak: [-2, 2, 1], jed: ' st.' });
  N('szczeg', 'graf', 'Widoczność szczegółów otoczenia', MSD, [.7, 1, 1.35], 'Z jak daleka widać trawę, ludzi, auta i drobne rzeczy.', { sprzet: 1, moc: 2, zak: [.5, 1.6, .05] });

  N('napr', 'napisy', 'Wielkość napisów', ['Małe', 'Średnie', 'Duże'], [.85, 1, 1.3], 'Napisy w grze i na przyciskach akcji.', { sprzet: 1, zak: [.7, 1.8, .05] });
  B('napimie', 'napisy', 'Imię mówiącego', true, 'Przed kwestią widać, kto mówi.', { sprzet: 1 });
  B('naptlo', 'napisy', 'Ciemne tło napisów', true, 'Napisy łatwiej przeczytać na jasnym niebie.', { sprzet: 1 });
  W('napkol', 'napisy', 'Kolor napisów', [['bialy', 'Biały'], ['zolty', 'Żółty'], ['nieb', 'Błękitny']], 'bialy', '', { sprzet: 1 });
  B('napkon', 'napisy', 'Mocny kontrast', false, 'Czarne tło bez przezroczystości, ramka i grubsze litery.', { sprzet: 1 });
  N('napcz', 'napisy', 'Czas wyświetlania', KSD, [.7, 1, 1.7], 'Jak długo napis zostaje na ekranie.', { sprzet: 1, zak: [.5, 3, .1] });
  W('napgdz', 'napisy', 'Miejsce napisów', [['prawo', 'Z prawej strony'], ['gora', 'U góry z lewej'], ['dol', 'Na dole pośrodku']], 'prawo', '', { sprzet: 1 });
  B('infop', 'napisy', 'Krótkie informacje', true, 'Zarobek, biegi, tempomat i podobne dymki z prawej strony ekranu.', { sprzet: 1 });
  B('napodg', 'napisy', 'Opisy odgłosów', false, 'Ważne dźwięki pojawiają się jako tekst, na przykład [syrena z lewej].', { sprzet: 1 });

  N('hud', 'ekran', 'Wielkość przycisków', ['Małe', 'Średnie', 'Duże'], [.86, 1, 1.15], 'Przyciski, mapa i liczniki.', { sprzet: 1, zak: [.7, 1.3, .02] });
  N('przezr', 'ekran', 'Widoczność przycisków', NSW, [.55, 1, 1.4], 'Jak mocno widać przyciski w czasie gry.', { sprzet: 1, zak: [.3, 1.5, .05] });
  B('minimap', 'ekran', 'Mapka na ekranie', true, '', { sprzet: 1 });
  W('wnwidok', 'ster', 'Widok we wnętrzach', [['srodek', 'W środku, za postacią'], ['gora', 'Z góry, jak domek dla lalek']], 'srodek', '„W środku”: pokój ma pełne ściany, sufit i drzwi, a kamera idzie za tobą. „Z góry”: widzisz cały pokój naraz.');
  B('znajdz', 'swiat', 'Znajdźki na mapie', false, 'Monety, skrzynie, złote kredki, skocznie oraz stosy pudeł i opon porozstawiane po świecie. Wyłączone: ulice wyglądają zwyczajnie.');
  B('znaczn', 'ekran', 'Znaczniki miejsc', true, 'Kropki usług i celów na mapach.', { sprzet: 1 });
  B('trasa', 'ekran', 'Podpowiedź trasy', true, 'Fioletowa linia prowadzi do celu.', { sprzet: 1 });
  B('podpow', 'ekran', 'Wskazówki', true, 'Krótkie podpowiedzi, na przykład jakie narzędzie jest potrzebne.', { sprzet: 1 });
  B('wskaz', 'ekran', 'Wskaźniki auta', true, 'Prędkość, paliwo, stan auta i ograniczenie prędkości.', { sprzet: 1 });
  B('podloze', 'ekran', 'Opis podłoża', true, 'Przy kopaniu pokazuje, co leży pod narzędziem i jak głęboki jest dół.', { sprzet: 1 });
  B('zdrw', 'ekran', 'Zdrowie i potrzeby', true, 'Kółka potrzeb i znak urazu pod mapką.', { sprzet: 1 });
  B('hudoff', 'ekran', 'Czysty ekran', false, 'Chowa mapę, liczniki i pieniądze. Zostają tylko przyciski sterowania.', { sprzet: 1 });

  N('sczul', 'ster', 'Czułość skrętu', NSW, [.7, 1, 1.35], 'Jak szybko kierownica reaguje na palec.', { sprzet: 1, zak: [.4, 2, .05] });
  N('gczul', 'ster', 'Czułość gazu', NSW, [.7, 1, 1.4], 'Jak szybko rośnie gaz po naciśnięciu.', { sprzet: 1, zak: [.4, 2, .05] });
  N('kczul', 'ster', 'Czułość kamery', NSW, [.65, 1, 1.5], 'Jak szybko obraca się widok.', { sprzet: 1, zak: [.3, 3, .05] });
  W('widok', 'ster', 'Widok', [['za', 'Zza pleców'], ['auto', 'W aucie z kabiny'], ['oczy', 'Zawsze z oczu postaci']], 'za', 'Na klawiaturze przełącza go klawisz K, a na padzie wciśnięcie prawej gałki. W budynkach i w czasie upadku kamera jest zawsze z boku.', { sprzet: 1 });
  N('kwys', 'ster', 'Wysokość kamery', NSW, [-.6, 0, 1.2], 'Podnosi albo obniża kamerę za plecami.', { sprzet: 1, zak: [-1, 3, .1], jed: ' m' });
  N('kplyn', 'ster', 'Szybkość kamery za postacią', NSW, [.5, 1, 1.9], 'Jak szybko kamera wraca za plecy i dogania auto. Niska jest najłagodniejsza.', { sprzet: 1, zak: [.2, 3, .1] });
  N('kdys', 'ster', 'Odległość kamery', MSD, [.75, 1, 1.35], 'Jak daleko za postacią i autem jest kamera.', { sprzet: 1, zak: [.55, 1.8, .05] });
  N('fov', 'ster', 'Kąt widzenia', ['Wąski', 'Średni', 'Szeroki'], [.88, 1, 1.15], 'Szeroki pokazuje więcej, ale wszystko wygląda na dalsze.', { sprzet: 1, zak: [.75, 1.35, .01] });
  N('gal', 'ster', 'Wielkość gałki', ['Mała', 'Średnia', 'Duża'], [.85, 1, 1.25], 'Rozmiar okrągłej gałki do chodzenia i jazdy.', { sprzet: 1, zak: [.7, 1.5, .05] });
  B('kwroc', 'ster', 'Kamera sama wraca za plecy', true, '', { sprzet: 1 });
  B('drgan', 'ster', 'Drgania', true, 'Wstrząsy ekranu i telefonu przy uderzeniach.', { sprzet: 1 });

  // ---------- trudność: osobna od poziomów, zmienia tolerancję, pomoc i konsekwencje ----------
  const TRUD = [
    { n: 'Łatwy', czas: 1.35, kara: .6, obr: .65, tol: 1.5, zaplata: 1, op: 'Więcej czasu, łagodniejsze kary i więcej podpowiedzi.' },
    { n: 'Średni', czas: 1, kara: 1, obr: 1, tol: 1, zaplata: 1, op: 'Naturalne wymagania.' },
    { n: 'Trudny', czas: .8, kara: 1.5, obr: 1.35, tol: .7, zaplata: 1.15, op: 'Mało czasu, dotkliwe skutki błędów i mniej wskazówek, za to lepsza zapłata za jakość.' },
  ];
  // ---------- tryby gry: tylko to, co różni się od średnich wartości ----------
  const BAZY = {
    rekre: { n: 'Rekreacyjny', op: 'Łatwiejsza jazda, tanie usługi i mało usterek.', p: { jazda: 0, wspom: 2, stab: 2, uszk: 0, awar: 0, opony: 0, paliwo: 0, kosztn: 0, czasn: 0, cpal: 0, opor: 0, wysil: 0, narz: 0, uprawa: 0, choroby: 0, glod: 0, zmecz: 0, obrg: 0, presja: 0, rach: 0, crime: 0, npcagr: 0 } },
    zbal: { n: 'Zbalansowany', op: 'Domyślny. Wszystkie poziomy są średnie.', p: {} },
    real: { n: 'Realistyczny', op: 'Dokładna fizyka, diagnoza usterek, trwałe skutki i pełna ekonomia.', p: { jazda: 2, wspom: 0, stab: 0, uszk: 2, awar: 1, opony: 1, kosztn: 2, czasn: 2, trwal: 2, npcint: 2, npcpam: 2, obrg: 2, regen: 0, slisk: 2, rach: 1, tempz: 1 } },
    symul: { n: 'Symulator', op: 'Wszystko robisz sam: potrzeby, długie usługi i mało podpowiedzi.', p: { jazda: 2, wspom: 0, stab: { wyl: 1, l: 0 }, abs: false, tcs: false, uszk: 2, awar: 2, opony: 2, paliwo: 2, kosztn: 2, czasn: 2, opor: 2, wysil: 2, narz: 2, uprawa: 2, choroby: 2, glod: 2, zmecz: 2, obrg: 2, regen: 0, tempz: 2, rach: 2, slisk: 2, trwal: 2, doba: 2, silnika: false, podpow: false, trasa: false } },
    spok: { n: 'Spokojny świat', op: 'Bez losowych przestępstw, z życzliwymi ludźmi. Dobry do zwiedzania.', p: { crime: { wyl: 1, l: 1 }, npcagr: 0, npcemp: 2, kontrole: 0, presja: { wyl: 1, l: 1 }, burze: 0 } },
    piask: { n: 'Piaskownica', op: 'Sterujesz czasem, pogodą, pieniędzmi i pojazdami. Narzędzia są w telefonie.', p: { bezkon: true, niesm: true, awar: { wyl: 1, l: 1 }, paliwo: { wyl: 1, l: 1 }, rach: { wyl: 1, l: 1 }, presja: { wyl: 1, l: 1 } } },
    wlasny: { n: 'Własny', op: 'Dowolna kombinacja ustawień.', p: {} },
  };

  // ---------- stan: { v, baza, trud, p: { id: 0|1|2|true|'tekst'|{ x: liczba }|{ wyl: 1, l: poziom } } } ----------
  const GLOWNY = 'pm-swiat', SWOJ = 'pm18-swiat', w18 = !!window.TRYB18, wlasne18 = id => P[id] && P[id].kat === 'crime' || id === 'potrz' || id === 'polakt'; // w trybie 18+ osobna jest tylko przestępczość
  const nowy = () => ({ v: 1, baza: 'zbal', trud: 1, p: {} }); let stan = nowy(), W_ = {}, slu = {};
  const dom = (id, s = stan) => { const o = P[id], b = BAZY[s.baza] && BAZY[s.baza].p[id]; if (b !== undefined) return b; return o.rodz === 'poz' ? 1 : o.d; };
  const wart = (id, s = stan) => s.p[id] !== undefined ? s.p[id] : dom(id, s);
  const wylaczone = v => !!v && typeof v === 'object' && !!v.wyl, poziom = v => typeof v === 'number' ? v : v && typeof v === 'object' ? v.l ?? (v.x !== undefined ? -1 : 1) : 1;
  const liczba = (id, v) => { const o = P[id]; if (o.rodz !== 'poz') return v; if (wylaczone(v)) return 0; if (v && typeof v === 'object' && v.x !== undefined) return v.x; return o.w[Math.max(0, Math.min(2, v | 0))]; };
  // przyjmuje tylko sensowne wartości, bo profil może przyjść z cudzego telefonu
  function czysc(id, v) { const o = P[id]; if (!o) return undefined; if (o.rodz === 'tak') return typeof v === 'boolean' ? v : undefined; if (o.rodz === 'wybor') return o.opcje.some(q => q[0] === v) ? v : undefined; if (v === 0 || v === 1 || v === 2) return v; if (v && typeof v === 'object') { const r = {}; if (v.wyl && o.wyl) r.wyl = 1; if (typeof v.x === 'number' && isFinite(v.x)) r.x = Math.max(o.zak[0], Math.min(o.zak[1], Math.round(v.x * 100) / 100)); else if (v.l === 0 || v.l === 1 || v.l === 2) r.l = v.l; return r.wyl || r.x !== undefined ? r : undefined; } return undefined; }
  function sprawdz(q) { const s = nowy(); if (!q || typeof q !== 'object') return s; if (BAZY[q.baza]) s.baza = q.baza; if (q.trud === 0 || q.trud === 1 || q.trud === 2) s.trud = q.trud; for (const id in q.p || {}) { const v = czysc(id, q.p[id]); if (v !== undefined) s.p[id] = v; } return s; }
  function licz() { const st0 = W_; W_ = {}; for (const id of KOL) W_[id] = liczba(id, wart(id)); api.w = W_; const T = TRUD[stan.trud] || TRUD[1]; api.t = T; for (const id in slu) if (st0[id] !== W_[id]) for (const f of slu[id]) try { f(W_[id], st0[id]); } catch (e) { console.warn(e); } }
  function zapisz() { if (!w18) return pisz(GLOWNY, stan); const g = czyt(GLOWNY) ? sprawdz(czyt(GLOWNY)) : nowy(), s = { v: 1, p: {} }; g.baza = stan.baza; g.trud = stan.trud; for (const id of KOL) if (wlasne18(id)) { if (stan.p[id] !== undefined) s.p[id] = stan.p[id]; } else if (stan.p[id] !== undefined) g.p[id] = stan.p[id]; else delete g.p[id]; pisz(GLOWNY, g); return pisz(SWOJ, s); }
  // pierwsze uruchomienie po aktualizacji: dotychczasowe wybory zostają, a brakujące poziomy są średnie
  function przenies(o, istnieje) { const s = nowy(); if (!istnieje) return s; if (o.help) s.p.jazda = 0; if (o.czest === 'min') s.p.mowa = 0; if (o.czest === 'rozb') s.p.mowa = 2; if (o.pal === false) s.p.paliwo = { wyl: 1, l: 1 }; if (o.zd === false) s.p.zdarz = { wyl: 1, l: 1 }; if (o.needs === false) s.p.potrz = false; if (o.crime !== undefined) s.p.crime = o.crime === 0 ? { wyl: 1, l: 1 } : Math.max(0, Math.min(2, o.crime - 1)); if (s.p.crime === 1) delete s.p.crime; return s; }
  function wczytaj() {
    const q = czyt(GLOWNY); let nowyGracz = false; if (q) stan = sprawdz(q); else { const o = czyt('pm-set'); nowyGracz = !o; stan = przenies(o || {}, !!o && Object.keys(o).length > 0); if (!w18) zapisz(); }
    if (w18) { const s = czyt(SWOJ), o = czyt('pm18-set'); for (const id of KOL) if (wlasne18(id)) delete stan.p[id]; if (s && s.p) for (const id in s.p) { const v = czysc(id, s.p[id]); if (wlasne18(id) && v !== undefined) stan.p[id] = v; } else { stan.p.crime = o && o.crime !== undefined ? (o.crime === 0 ? { wyl: 1, l: 1 } : Math.min(2, o.crime - 1)) : 1; stan.p.potrz = !!(o && o.needs); } }
    licz(); return nowyGracz;
  }
  const kopia = () => JSON.parse(JSON.stringify(stan));
  // przyjmuje cały nowy stan naraz: zapis, przeliczenie i powiadomienia tylko o tym, co się zmieniło
  function przyjmij(s) { stan = sprawdz(s); zapisz(); licz(); for (const f of slu['*'] || []) f(); }
  const ustaw = (id, v) => { const q = czysc(id, v); if (q === undefined) return false; const s = kopia(); if (rowne(q, dom(id, { ...s, p: {} }))) delete s.p[id]; else s.p[id] = q; przyjmij(s); return true; };
  const rowne = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const wlasna = (kat, s = stan) => KOL.some(id => P[id].kat === kat && s.p[id] !== undefined && !rowne(s.p[id], dom(id, { ...s, p: {} })));
  // poziomy zmieniane zbiorczo: bez języka, napisów, sterowania, grafiki i wsiadania
  const zbiorcze = () => KOL.filter(id => P[id].rodz === 'poz' && !P[id].sprzet && P[id].kat !== 'wsiad');
  function wszystkie(s, l) { for (const id of zbiorcze()) { const v = s.p[id] !== undefined ? s.p[id] : dom(id, s); s.p[id] = wylaczone(v) ? { wyl: 1, l } : l; if (rowne(s.p[id], dom(id, { ...s, p: {} }))) delete s.p[id]; } return s; }
  // nazwa bieżącej wartości po ludzku
  function opis(id, v = wart(id)) { const o = P[id]; if (o.rodz === 'tak') return v ? 'Tak' : 'Nie'; if (o.rodz === 'wybor') return (o.opcje.find(q => q[0] === v) || o.opcje[0])[1]; if (wylaczone(v)) return 'Wyłączone'; if (v && typeof v === 'object') return 'Własne: ' + liczb(o, v.x); return o.e[v]; }
  const liczb = (o, x) => String(Math.round(x * 100) / 100).replace('.', ',') + o.jed;

  // ---------- profile gracza ----------
  const PROF = 'pm-profile', profile = () => { const q = czyt(PROF); return Array.isArray(q) ? q.filter(p => p && typeof p.n === 'string').map(p => ({ n: p.n.slice(0, 32), s: sprawdz(p.s) })) : []; };
  function zapiszProfil(n, s = stan) { n = String(n || '').trim().slice(0, 32); if (!n) return false; const L = profile().filter(p => p.n !== n); L.unshift({ n, s: sprawdz(s) }); return pisz(PROF, L.slice(0, 20)); }
  const usunProfil = n => pisz(PROF, profile().filter(p => p.n !== n));
  // tekst do skopiowania: litery i cyfry z sumą kontrolną
  const suma = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h.toString(36); };
  const eksport = (s = stan) => { const t = btoa(unescape(encodeURIComponent(JSON.stringify(sprawdz(s))))); return 'WD1.' + suma(t) + '.' + t; };
  function import_(t) { const m = /WD1\.([0-9a-z]+)\.([A-Za-z0-9+/=]+)/.exec(String(t || '').replace(/\s+/g, '')); if (!m || suma(m[2]) !== m[1]) return null; try { return sprawdz(JSON.parse(decodeURIComponent(escape(atob(m[2]))))); } catch { return null; } }

  const api = { P, KAT, KOL, BAZY, TRUD, w: W_, t: TRUD[1], get stan() { return stan; }, kopia, przyjmij, ustaw, wart, dom, liczba, liczb, opis, poziom, wylaczone, wlasna, zbiorcze, wszystkie, sprawdz, czysc, wczytaj, zapisz, profile, zapiszProfil, usunProfil, eksport, import: import_, rowne, nowy,
    // powiadomienie o zmianie: Poz.na('ruch', nowa => …) albo Poz.na('*', …) po każdej zmianie
    na(id, f) { (slu[id] ||= []).push(f); return f; },
    get piaskownica() { return stan.baza === 'piask'; } };
  api.nowyGracz = wczytaj(); return api;
})();
