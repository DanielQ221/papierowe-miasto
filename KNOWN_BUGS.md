# Znane błędy i ograniczenia

Stan na wersję 6.5. Błędów, które zatrzymują grę, nie znaleziono. W 6.1: wejście do wszystkich 71 rodzajów budynków, dojście do 399 drzwi, około godziny losowej jazdy po całym mieście, długie gry w obu trybach i na trzech poziomach grafiki, wczytanie zapisu z 6.0. W 6.0: długie gry w obu trybach, losowa jazda po San Venturze i starych krainach, wejście do dziesięciu budynków miasta, pościg policji, wczytanie zapisu z 5.0. W 5.0: po 7 minut ciągłej gry w obu trybach bez błędu, przejście starych i nowych misji, wszystkie skoki, lunety i kredki, wczytanie zapisu z 4.2. W 4.2: po 9 minut ciągłej gry w obu trybach, przejście nowych misji, wszystkie rodzaje wnętrz i krain. W 4.1: cztery długie gry po 3–4 minuty w obu trybach i przejście wszystkich krain. W 4.0: 70 minut symulacji z różną liczbą mieszkańców i po 12 minut ciągłej gry w każdym trybie. Szczegóły są w `RAPORT-4.0.md`.

## Do sprawdzenia lub poprawy

| Nr | Co | Ważność | Gdzie szukać |
| --- | --- | --- | --- |
| 1 | Stopa dużego zwierzęcia (słoń, miś, smok) w kroku wchodzi w ziemię o 4–7 cm | mała | `fauna.js`, chód |
| 2 | Część upadków (około 8 %) uspokaja się dłużej niż 6 sekund | mała | `silnik/ragdoll.js` |
| 3 | Rzecz z rysunku, na której można usiąść, używa starych wysokości siedziska | mała | `usiadz` w `rysunki.js`; nowe zasady są w `siadanie.js` |
| 4 | Kura i jeż widziane z daleka: uproszczona siatka po ostatniej zmianie skóry nie była oglądana | mała | `fauna.js`, `Kit.dal` |
| 5 | Przy pierwszym spotkaniu nowej osoby lub gatunku zdarza się pojedyncza klatka dłuższa o 20–40 ms | mała | `person`, `folk` w `world.js` |
| 6 | Na bardzo słabym telefonie pierwsze wczytanie trwa długo, bo świat przygotowuje się z góry | średnia | `Jakosc`, `grzejAuta`, `Kier.grzej` |
| 7 | Ramię pracującej koparki może przejść przez osobę o kilkanaście centymetrów | mała | `maszyny.js` |
| 8 | Sekator jest trzymany około 11 cm od środka dłoni | mała | `narzedzia.js` |
| 9 | W widoku z oczu wnętrza, upadki i bohater z rysunku zostają pokazane zza pleców | mała | `oczy` w `game.js` |
| 10 | Przy przytrzymaniu drugiej osoby między dłonią a ciałem bywa do 13 cm odstępu | mała | `models.js` |
| 11 | Start gry trwa około 0,7 s dłużej niż w 4.0, bo dochodzi 3,5 MB modeli (pomiar na wolnym komputerze testowym) | mała | `zasoby-dane.js` |
| 12 | W centrum scena ma o około 15 % więcej trójkątów niż w 4.0 | mała | `kolorowe.js`, `zasoby.js` |
| 14 | Ekipa nie mieści się w samolocie, śmigłowcu i na skuterze wodnym. Czeka i dołącza po wyjściu gracza | mała | `ekipa.js`, `fotele` |
| 13 | Przez okna nowych aut nie widać kierowcy, bo szyby są ciemne | mała | `zasoby.js` |
| 15 | San Ventura jest skończonym miastem, a nie krainą bez końca. Dalej jedzie się autobusem albo przez mapę | mała | `ventura.js` |
| 16 | Pociąg, ekipa, dzielnice i większość misji są w starych krainach, nie w San Venturze | średnia | `krainy.js`, `watki.js` |
| 18 | Ciężarówki ekipy sprzątającej po budowie oraz pojazdów w trakcie akcji ratunkowej i misji nie można przejąć, dopóki nie skończą | mała | `sprzatanie.js`, `przejmij` w `city.js` |
| 20 | W grze razem ruch uliczny i przechodnie są u każdego gracza inni | średnia | `net.js` |
| 21 | W San Venturze są dwie wielkie budowy. Małe domy powstają tylko w Starym Mieście i krainach | mała | `budowy.js`, `dostawy.js` |
| 17 | Na skrzyżowaniu dwa auta sterowane przez grę czasem na chwilę się dotykają (poniżej 0,3 % pomiarów) | mała | `przed` w `miasto.js` |
| 18 | Do części sklepów trzeba podejść bliżej drzwi, bo przed wejściem stoi drzewo albo latarnia | mała | `ventura/dane.js` |
| 19 | Przechodnie wracają do San Ventury dopiero blisko gracza. Z wysokiego punktu dalekie ulice są puste | mała | `nowyPieszy` w `miasto.js` |

## Ograniczenia, z którymi trzeba się liczyć

- **Gra wymaga WebGL 2.** Ma go większość telefonów z ostatnich lat z aktualnym Chrome i „Android System WebView”. Gdy go brakuje, pojawia się wskazówka, co zaktualizować.
- **Nie sprawdzono na prawdziwym telefonie.** Płynność oceniano na symulowanym, ośmiokrotnie zwolnionym procesorze i w przeglądarce bez karty graficznej.
- **Programu dla Windows nie uruchomiono na prawdziwym Windows.** Instalator i odinstalowanie działają w wine. Sama gra działa w tej samej powłoce Electron na Linuksie. W wine Electron zatrzymuje się na utworzeniu nawet pustego okna, więc tam nie dało się jej obejrzeć.
- **Instalator nie ma płatnego podpisu**, więc Windows może pokazać ostrzeżenie SmartScreen. Trzeba wybrać „Więcej informacji”, a potem „Uruchom mimo to”.
- **Gra razem poza artefaktem** potrzebuje publicznego serwera PeerJS. W sieciach z mocną zaporą połączenie może się nie udać.
- **Gra razem między dwoma prawdziwymi urządzeniami** nie była sprawdzana w wersjach od 4.0 do 6.5. Działa między dwiema przeglądarkami na jednym komputerze, przez lokalny serwer, oraz między trzema odbiorcami przez prawdziwe gniazda sieciowe z kodu aplikacji (`testy/siec63/`). Tryb Wi-Fi zależy od telefonu i sieci: niektóre publiczne sieci blokują połączenia między urządzeniami, wtedy pomaga hotspot.
- **Sklep Play** wymaga konta dewelopera i ręcznego wysłania pliku AAB.
- **GitHub nie przyjmie plików powyżej 100 MB**, dlatego instalatora nie ma w repozytorium.
- Pamięć przeglądarki przy 200 mieszkańcach to około 340 MB i nie rośnie z czasem.

## Komunikaty w testach, które nie są błędami

- „osoba w ścianie” w `niezm.js`: dwie osoby stoją przy drzwiach, w obrysie wnęki.
- Nakładanie się na `pelny18` w `uk18.js`: to przezroczysta warstwa celownika na cały ekran. Tak samo `lewo` to przezroczysty pojemnik.
- „nalot brak” w `c2.js` oraz odrzucone połączenia do `appassets.androidplatform.net` w dzienniku sieci.
- Brak budynków na zrzucie, gdy test nie wywołał `World.update`.

- **Biały ekran** sprawdzono przez sztuczne odebranie grafiki w przeglądarce: gra pokazuje wtedy ekran wznowienia. Samo ponowne wczytanie na telefonie, któremu system naprawdę zabrał pamięć grafiki, nie było sprawdzane.
- **Dźwięki odpalania** sprawdzono pomiarem, a nie słuchem.

- **Wybór plików muzyki na prawdziwym telefonie i folder muzyki na Windows** są napisane i zbudowane, ale sprawdzono je tylko w przeglądarce.
- **Mecz i bilard przez internet** sprawdzono między trzema przeglądarkami przez lokalny serwer, nie między prawdziwymi telefonami.
- **Tekstury z ambientCG** (Metal 005, Metal 018, Scratches 001) nie weszły, bo ta strona była zablokowana w środowisku pracy. Zastępują je zdjęcie Poly Haven i własny rysunek rys.

## Błędy naprawione w 6.5, 6.4, 6.3, 6.2, 6.1, 6.0, 5.0, 4.2, 4.1, 4.0, 3.1 i 3.0
Lista jest w `CHANGELOG.md`.
