# Projekt gry

Opis zasad i mechanik wersji 6.5. Wszystkie opcje rozgrywki są w `USTAWIENIA.md`. Budowa kodu jest w `ARCHITECTURE.md`, a pełna lista funkcji w `README.md`.

## Rozgrywka w kilku zdaniach

Gracz ma dom, rower, auto i kieszonkowe. Może chodzić, jeździć i zwiedzać świat bez granic, pracować, urządzać dom, kupować działki i auta, pomagać ludziom, wykonywać misje albo zasady spisane z kartki. Gra na bieżąco tłumaczy przepisy. Można nic nie robić „na punkty”: świat i tak żyje.

## Sterowanie

### Telefon
- **Pieszo:** gałka z prawej, obok „Skok” i przycisk działania („Wejdź”, „Jedź”, „Porozmawiaj”). Przesunięcie palca po ekranie obraca kamerę, dwa palce ją przybliżają.
- **W aucie:** skręt z lewej, gaz i hamulec z prawej, ręczny osobno. Zamiast strzałek można wybrać joystick, a stronę gałki zmienić.
- **Góra ekranu:** Menu, Telefon (praca, domy, auta, pory roku), Mapa, Dodaj rysunek. Napisy w lewym górnym rogu, mapa i pieniądze w prawym.

### Komputer i pad
| Klawisz | Działanie |
| --- | --- |
| WSAD lub strzałki | ruch i jazda |
| Spacja | skok, w aucie hamulec ręczny |
| E lub F | działanie obok postaci |
| H | klakson albo sygnał |
| Q | tempo jazdy (w łatwym prowadzeniu) |
| N, R | nitro, radio |
| C, K | odległość kamery, widok (zza pleców, z kabiny, z oczu) |
| F6, F9 | szybki zapis i jego wczytanie |
| J, przecinek, kropka | tempomat, bieg niżej i wyżej |
| M, T, G | mapa, telefon, gra razem |
| P, F11 (program) | pełny ekran |
| Esc | menu lub zamknięcie okna |

Pad: lewa gałka to ruch, prawa kamera (wciśnięcie zmienia widok), spusty to gaz i hamulec.

Tryb 18+ dodaje: lewy przycisk myszy lub X strzał, prawy przycisk celowanie, Q następna broń, Tab koło broni, cyfry wybór broni, R przeładowanie, Z lub lewy Ctrl kucnięcie, V osłona, B apteczka. W aucie strzela X albo lewy Ctrl.

## Postać gracza
- Potrzeby jak w The Sims (jedzenie, sen, higiena, zabawa, towarzystwo). Można je wyłączyć.
- Kreator wyglądu, ubrania do kupienia, strój do pracy zakładany za parawanem.
- Monety z pracy, zleceń, wynajmu i firm. Wydatki: jedzenie, paliwo, naprawy, mandaty, meble, auta, działki.
- Upadek i uderzenie to ragdoll: ciało leci bezwładnie, stawy mają naturalne granice, a po chwili postać sama wstaje.

## Ludzie w mieście
- Ponad sto stałych postaci, każda z własnym głosem dobranym do wieku i płci.
- Chodzą chodnikami do swoich celów, czekają na zielone, siadają, rozmawiają, noszą parasole, wchodzą do domów przez drzwi.
- Słyszą i widzą: odwracają głowę do dźwięku po 0,4–0,7 s, uciekają od zagrożenia, pomagają, nagrywają telefonem, wracają do zajęć.
- Uraz nogi daje utykanie, uraz ręki jej trzymanie.
- Można z nimi rozmawiać, wybierać odpowiedzi i brać zlecenia.

### Wypowiedzi i ból
- Klasy urazu od 0 (muśnięcie) do 4 (nieprzytomność) według obrażeń 3, 10, 25, 55 i 80 procent.
- Lekki uraz zwykle bez głosu, mocny prawie zawsze. Słowa pasują do miejsca trafienia. Nieprzytomni nie mówią.
- Przerwy: 25 s na postać, 120 s na tę samą kwestię, 90 s na tę samą kończynę, 5 s między głosami w okolicy, najwyżej dwie pełne reakcje bólowe na 30 s.
- Profile częstotliwości: minimalny, realistyczny, rozbudowany.

### Dźwięk przestrzenny
Pełna głośność do 2 m, potem 75 % na 3 m, 45 % na 5 m, 20 % na 7 m, 5 % na 9 m, a od 10 m cisza. Krzyk słychać do 22 m. Ściana ścisza i tłumi wysokie tony. Działa kierunek i pogłos wnętrz.

## Zwierzęta
Ponad trzydzieści gatunków i odmian w prawdziwych rozmiarach. Mają własny chód dopasowany do nóg, bryłę kolizji i zachowanie: pasą się, siadają, kładą się, śpią, uciekają, dają się głaskać. Potrącone kładą się na boku, a po kilku sekundach wstają.

## Pojazdy
- Prowadzenie „jak w prawdziwym aucie” albo „łatwe: gra pomaga”.
- Masa, moc, napęd, sprężyny, przyczepność i skrzynia biegów osobno dla każdego rodzaju.
- Nawierzchnia pod każdym kołem osobno: asfalt, polna droga, trawa, piasek, śnieg, błoto, lód.
- Zderzenia liczą masę i miejsce uderzenia. Blacha się gnie, części odpadają, opony pękają, silnik słabnie, a w końcu się pali.
- Każda część ma stan od 0 do 100 procent. Warsztat robi diagnozę, kosztorys i naprawia w czasie gry.
- Paliwo, warsztat, pomoc drogowa, ubezpieczenie, oświadczenie po stłuczce.
- Tuning: felgi, spojlery, naklejki, neony, silnik, hamulce, nitro, klakson, kolor.
- Rodzaje: rower, motocykl, małe auto, sedan, kombi, SUV, jeep, pick-up, sportowe, van, taksówka, autobus, traktor, koparka, wywrotka, betoniarka, radiowozy, karetka, straż, śmigłowiec.

## Policja i prawo
- Przestępczość ustawia się od wyłączonej do wysokiej. Zależy też od dzielnicy, pory i liczby patroli.
- Zabranie auta nie daje od razu gwiazdek. Ktoś musi to zobaczyć i zgłosić albo właściciel musi zauważyć brak. Policja szuka według opisu, a nie wie wszystkiego.
- Gwiazdki od 1 do 5: radiowozy, blokady, kolczatka, pościg pieszy, śmigłowiec.
- Przekroczenie prędkości daje kontrolę: radiowóz na sygnale, zjazd na pobocze, mandat i punkty. 24 punkty zabierają prawo jazdy do zdanego egzaminu.
- Zamiast płacić, można odpracować: kopanie, sadzenie, murowanie, malowanie, sprzątanie.
- Policja zabezpiecza też wypadki, kieruje ruchem i goni złodziei aut.

## Praca i budowa
- Kurier, taksówkarz, dźwigowy, strażak, policjant, sprzątanie, drogowiec, ogrodnik, murarz i krótkie prace w budynkach.
- Ziemia ma warstwy, a każde narzędzie działa tylko na to, na co powinno. Szpadel nie ruszy betonu, asfaltu ani kostki.
- Kopanie zmienia prawdziwą siatkę ziemi. Kopiec rośnie z wybranej ziemi i nią się zasypuje.
- Hałda piasku ma objętość: ubywa z niej garść po garści, robotnicy wołają, gdy brakuje.
- Dom buduje się z fundamentu, pustaków, cegieł, okien, stropu i dachu, samemu albo z ekipą.

## Dom
Ponad osiemdziesiąt mebli, tapety, powiększanie, ogródek. Każda lampa świeci osobno, lodówka i szafa się otwierają. Postać siada i kładzie się dokładnie na meblu, bo wysokość siedziska jest odczytywana z jego modelu.

## Misje i zdarzenia
- 21 misji w dwóch rozdziałach: zaginione kolory i Szary Baron (13), potem Festiwal Kolorów (8). Do tego rajdy na trzech trasach i pierścienie w powietrzu.
- Rozdział drugi ma nowe rodzaje zadań: przewieź tort bez wstrząsów, oswój zwierzaki, rozstaw lampiony, zbierz gości z przystanków, ułóż worki przed burzą, prowadź paradę, odpal fajerwerki, zatańcz. Scena w parku pojawia się i rośnie z postępem fabuły (`misje.js`, funkcja `park`).
- Kilkanaście losowych sytuacji: stłuczka, drzewo na drodze, zgubiony pies, portfel, pożar, pęknięta rura.
- Zasady z kartki: zdania typu „Przejdź 3 razy przez pasy” zamieniają się w zadania.

### Historie, krainy i ekipa (od 5.0)
- Cztery historie czekają jednocześnie na mapie: detektyw, kapitanka, pilotka i maszynista. Gracz sam decyduje, do kogo iść. Wybór w misji zmienia zakończenie.
- Każda kraina ma gospodarza i dwie misje. Ukończone krainy odblokowują domy, pojazdy, zniżki i tytuły. Mapa jest otwarta od początku.
- Ekipa: do dwóch zaprzyjaźnionych osób. Każda ma talent, na przykład mechanik albo zwiadowca.
- Dzielnica jest odzyskana, gdy ma trzy murale, cztery posprzątane miejsca i wygrany pojedynek. Płaci codziennie, ale Szara Ekipa może zamalować mural.

### Umiejętności, szkoły i sekrety (od 5.0)
- Umiejętność rośnie od używania. Jazda daje przyczepność, kondycja dłuższy bieg i wyższy skok, pływanie więcej powietrza.
- Szkoły dają medale za dokładność i czas. Medale odblokowują nagrody.
- 60 kredek, 12 lunet i 22 skoki. Nagrody są przy 15, 30, 45 i 60 kredkach.

## Rysunki
Zdjęcie kartki albo rysunek na ekranie staje się rzeczą: auto jeździ, rower ma pedały, dom ma drzwi, zwierzę chodzi. Rodzaj wybiera się przy dodawaniu, a wielkość jest rozsądna.

## Gra razem
Do dwunastu osób. Są dwa sposoby łączenia: internet z kodem pokoju oraz wspólne Wi-Fi lub hotspot (tylko aplikacja na telefon, bez internetu). Gdy gospodarz wyjdzie, pokój przejmuje następna osoba.
- Widać postacie, pojazdy, zniszczenia, ruchy przy pracy i trzymane rzeczy. Znajomy może wsiąść do auta jako pasażer.
- Gospodarz ustala godzinę, pogodę i postęp budów.
- Wspólne akcje: sprzątanie okolicy, szukanie skarbów, wielka budowa, konwój, berek i wyścig. Wynik to suma pracy wszystkich.
- Praca obok siebie daje premię. Ruch uliczny i monety każdy ma własne.

## Po wypadku (od 6.5)
- Po potrąceniu albo upadku pojawia się wybór: wstaję, spisuję oświadczenie, dzwonię po policję albo po karetkę. Szpital jest tylko wtedy, gdy gracz sam go wybierze albo nic nie wybierze przy ciężkich obrażeniach.
- Mechanik ogląda auto i mówi głosem, co dalej: naprawa na miejscu, próba za mniejsze pieniądze, warsztat, laweta do domu albo sprzedaż wraku.

## Telefon (od 6.5)
- Książka telefoniczna: znajomi mieszkańcy, taksówka, laweta, mechanik, jedzenie, 112 i inne usługi. Mieszkańcy sami też dzwonią. Częstotliwość ustawia się w opcjach.
- W trybie 18+ dochodzą dwa numery: mecenas, który za opłatą kończy pościg, i Gruby, który daje zlecenia.

## Zabawy (od 6.5)
- Mecz: trzech na trzech, trzy minuty albo pięć goli. Wejście w piłkę to prowadzenie, przyciski „Strzał” i „Podaj”. Wygrana, remis i przegrana dają różne nagrody.
- Mecz przez sieć: kto zaczyna, ten liczy czas i ruch zawodników z miasta, a piłką steruje ten, kto ostatni ją kopnął. Dołączający zastępują zawodników po kolei w obu drużynach.
- Bilard przez sieć: zaproszenie z okna „Gra razem” albo przy stole. Ułożenie bil po uderzeniu wysyła ten, kto uderzał.
- Berek i chowany z piątką dzieci w parku, tylko poza trybem 18+ i za dnia.

## Radio i własna muzyka (od 6.5)
- Stacje grają od środka utworu, jak prawdziwe radio. Własne pliki MP3 wgrywa się w oknie „Moja muzyka”: na telefonie z pamięci, na Windows z folderu, w przeglądarce z dysku.

## Ślady zniszczeń (od 6.5)
- Po uderzeniu lakier ma rysy dokładnie tam, gdzie coś uderzyło. Auto po pożarze staje się osmalonym, zardzewiałym wrakiem. Naprawa usuwa jedno i drugie.

## Życie na ulicach (od 6.4)
- W pobliżu gracza dzieje się naraz do sześciu scen, zależnie od sprzętu, pory dnia, pogody i ustawienia „Życie na ulicach”.
- Osiemnaście rodzajów: dostawa, przeprowadzka, kolejka po lody, kontrola drogowa, kłótnia o stłuczkę, spotkanie z kwiatami, wycieczka, żongler, mycie okien, sadzenie kwiatów, mandat, karetka, telewizja, gołębie, piłka, wymiana koła, stoliki przed kawiarnią, malarz.
- Ludzie po scenie wtapiają się w tłum, a auta odjeżdżają z kierowcą. Gdy gracz weźmie auto ze sceny albo kogoś przewróci, scena się rozchodzi.
- W trybie 18+ biorą w nich udział tylko dorośli.

## Lokale (od 6.4)
- Każdy szyld w San Venturze ma własne wnętrze i godziny. Sklepy zamykają się na noc, część także w niedzielę. Domy są zamknięte, gdy nikogo nie ma albo gdy jest noc.
- Tabliczki mają tylko firmy i budynki usługowe. Do domów się puka.
- Zamknięte drzwi: czerwona tabliczka, przycisk „Zamknięte” i napis, kiedy znów otwierają. Misje, własny dom, własna firma i miejsce pracy wpuszczają zawsze. Obie rzeczy można wyłączyć w ustawieniach.
- Czynności: film w kinie, obiad, pranie, rachunek w banku z odsetkami, nocleg w hotelu, eksponaty, badanie wzroku, zakup roweru.

## Laweta i silniki (od 6.4)
- Laweta rusza z daleka, jedzie po drodze, staje przy aucie i dopiero wtedy je wciąga. Tempo zależy od ustawienia.
- Silnik zużywa się wolniej, a trwałość ustawia się na trzech poziomach.

## Polskie życie (od 6.3)
- Miejsca są w Starym Mieście i San Venturze, na mapie mają własne litery. Powstają dopiero blisko gracza.
- Kolejka: „Stań w kolejce”, a gdy ktoś się wpycha, ludzie protestują i odsyłają go na koniec. Gracza także.
- Urząd: numerek, wniosek, pieczątka, opłata. Na końcu jest zaświadczenie i nagroda.
- Kalendarz ma 28 dni: niedziele bez handlu i niedziela handlowa, tłusty czwartek, Dzień Babci, lany poniedziałek, Święto Pieroga i inne.
- Rachunek przychodzi raz w tygodniu, płaci się go w kiosku albo w urzędzie. Można to wyłączyć.
- Dziura w jezdni uszkadza zawieszenie. Zgłoszoną łatają drogowcy.

## Budowy i dostawy (od 6.3)
- Osiem różnych budów w Starym Mieście i dwie wielkie w San Venturze. Każda ma własny budynek, firmę, tablicę, sprzęt i zestaw prac.
- Ekipa jest mała, różna albo duża, do wyboru w ustawieniach.
- Skład budowlany: gracz jest kierowcą albo pomocnikiem. Piasek i żwir wozi wywrotką, beton gruszką, resztę dowolnym autem. Dostawa posuwa budowę naprzód.

## Tryb 18+
- Ta sama mapa, osobny zapis, sami dorośli, inne zdarzenia.
- Broń biała, pistolety, strzelby, karabiny, snajperka, granaty, butelki zapalające, wyrzutnia, strzelanie z auta.
- Osłony, wychylanie, strzał na ślepo, przeskok, przewrót. Trzy style walki wręcz i kij, blok i kontra.
- Życie 100 i kamizelka 100. Trafienie liczy się osobno dla głowy, tułowia i kończyn.
- Gangi, złodzieje, najemnicy i policja z bronią od trzech gwiazdek. Sześć zleceń, tereny gangów, strzelnica.
- Na budowie robotnicy czasem piją piwo za paletami i kierownik ich przyłapuje. Po piwie gracz nie prowadzi przez cztery godziny gry.
- Krew można wyłączyć, pomoc w celowaniu ustawić.

## Style grafiki
| Styl | Wygląd |
| --- | --- |
| Realistyczny | domyślny, klimat San Andreas, światło liczone fizycznie, fotograficzne tekstury |
| Bajkowy | te same światła, żywsze kolory i miękkie kształty |
| Rysunkowy | kontury jak pisakiem, płaskie kolory |
| Pluszowy | dla dzieci: filc, futerko, szwy i guziki. Nie ma go w trybie 18+ |

## Zasady projektowe
1. Rzecz wygląda i działa jak w życiu albo nie ma jej wcale.
2. Nikt nie pojawia się ani nie znika na oczach gracza.
3. Nic nie przenika przez nic: ludzie, auta, meble, ziemia.
4. Każda kara ma wyjście, a gra uczy, zamiast straszyć.
5. Napis jest krótki i nie zasłania środka ekranu.
