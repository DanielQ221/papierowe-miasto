# Raport z wersji 4.0

Data: 26 grudnia 2026. Dotyczy dokumentu „Modernizacja istniejącej gry” (33 punkty, 30 testów odbiorowych).

## Na czym sprawdzano

- Komputer w chmurze: 4 rdzenie, **bez karty graficznej**, przeglądarka Chromium z programowym rysowaniem obrazu.
- Ekran telefonu był udawany: 844×390 i 390×844, z dotykiem.
- **Nie było prawdziwego telefonu, emulatora Androida ani prawdziwego Windows.** Liczby klatek z tych testów nie mówią, ile będzie na telefonie.
- Większość testów to skrypty, które grają w prawdziwą grę: chodzą, wsiadają, jeżdżą i odczytują stan świata. Część wyników obejrzano też na zrzutach.

## Trzydzieści testów odbiorowych

| Nr | Test | Wynik | Co wyszło |
| --- | --- | --- | --- |
| 1 | Szpadel na betonie, asfalcie i kostce | dobrze | Nie wchodzi w żadną z nich. Gra mówi, czego użyć |
| 2 | Gracz stoi na trawie, a celuje w drogę | dobrze | Liczy się miejsce, w które trafia narzędzie |
| 3 | Rozbiórka nawierzchni, zapis w połowie | dobrze | Po wczytaniu prace idą od tego samego miejsca |
| 4 | Skrzynia z ziemią na betonie | dobrze | Można sadzić, beton zostaje cały |
| 5 | Ziemia po deszczu | dobrze | Zmienia się wilgotność i opór |
| 6 | Wykop na trasie mieszkańców | dobrze | Omijają go i do niego nie wpadają |
| 7 | Wejście do otwartego auta | dobrze | Jedno działanie, bez pytań, około 2 s |
| 8 | Zamknięte albo zastawione drzwi | dobrze | Inne drzwi albo jasny powód |
| 9 | Odjazd cudzym autem bez świadków | dobrze | Brak zgłoszenia i pościgu |
| 10 | Świadek za ścianą | dobrze | Nic nie widzi, nic nie zgłasza |
| 11 | Świadek bierze to za zwykły odjazd | dobrze | Brak zgłoszenia |
| 12 | Właściciel zauważa brak później | dobrze | Zgłoszenie dopiero wtedy |
| 13 | Znany tylko kolor i kierunek | dobrze | Policja szuka według opisu, nie zna miejsca |
| 14 | Auto wypożyczone | dobrze | Traktowane jako legalne |
| 15 | Chłodnica, koło, laweta, kosztorys | dobrze | Naprawa i rozliczenie wracają po wczytaniu |
| 16 | Ściany, drzwi, wysiadanie, szybkie zderzenia | dobrze | 60 wejść w ściany, 28 zderzeń przy 40–60 m/s, 24 wysiadania: zero przeniknięć |
| 17 | Dwadzieścia rannych osób naraz | dobrze | 169 urazów w 120 s, 4–5 głosów, najwyżej dwa na 30 s, bez powtórek |
| 18 | Zwierzęta i ludzie | dobrze | Dorośli 170–184 cm, słoń 163 cm |
| 19 | Czysta instalacja | dobrze | Zbalansowany, Średni, 123 opcje na środkowym poziomie, bajkowe postacie |
| 20 | Łatwa trudność i ponowne uruchomienie | dobrze | Ustawienia zostają |
| 21 | Każda opcja nisko, średnio, wysoko | dobrze | 123 opcje, każda zmienia wartość i wraca do domyślnej |
| 22 | Wyłączanie systemów, reset, import, stary zapis | dobrze | Wczytują się zapisy z 1.2 i 1.3 |
| 23 | 10, 50, 100 i 200 mieszkańców | dobrze | **70 minut symulacji**: 15 min na każdą liczbę oraz 10 min w trybie 18+ (100 osób). Pamięć 322–364 MB, auta stały najwyżej 30 s. Jeden błąd w napisach dźwięków znaleziony w trakcie i poprawiony |
| 24 | Postacie przed zmianą i po niej | dobrze | Obsada identyczna, stary zapis wczytuje tę samą postać |
| 25 | Regiony i granice sektorów | dobrze | 22 regiony, uskok na granicy 0,00 m |
| 26 | Cztery auta na suchym, mokrym i szutrze | dobrze | Do 50 km/h: wyścigowe 1,3 s, jeep 2,3 s, miejskie 2,8 s, furgonetka 3,1 s. Hamowanie 11–18 m |
| 27 | Pieszo, auto, garaż, kamera, lądowanie | dobrze | Kamera bez skoków, gaz i skręt naraz działają |
| 28 | Start bez pieniędzy i auta | dobrze | Są zajęcia piesze i z autem na czas pracy |
| 29 | Dwanaście rodzajów zajęć | dobrze | Zapis, rezygnacja i jedna nagroda |
| 30 | Tuning, parkowanie, wyjazd, wczytanie | dobrze | Części, kolor, uszkodzenia, paliwo i numer zostają |

Do tego osobno długie granie bez przerw: 25 minut w zwykłym trybie i 25 minut w trybie 18+. W zwykłym trybie wyszedł jeden powtarzający się błąd w napisach dźwięków. Po poprawce zagrano jeszcze po 12 minut w każdym trybie: zero błędów. Po tej próbie zmieniono już tylko okno „Narzędzia świata” w Piaskownicy, sprawdzone osobnymi testami.

## Wydajność

| Miejsce | Wersja 3.1 | Wersja 4.0 |
| --- | --- | --- |
| Miasto | 3,95 ms | 2,93 ms |
| Wieś | 2,18 ms | 1,71 ms |
| Jazda | 3,15 ms | 3,67 ms |
| Tłum | 4,83 ms | 4,11 ms |

Czas obliczeń jednego kroku gry w trybie „Telefon”, na komputerze opisanym wyżej. To porównanie obu wersji, a nie wynik telefonu.

## Ukończone

- Ustawienia: siedem trybów, trzy trudności, 123 opcje, profile, wyszukiwarka, cofanie, eksport i import.
- Podłoże i narzędzia, ogród, wsiadanie, własność aut, świadkowie i zgłoszenia, policja działająca na podstawie wiedzy.
- Mieszkańcy z cechami, pamięcią, reputacją i planem dnia, ruch uliczny, służby.
- Części aut, awarie, warsztat, asystenci jazdy, zdrowie, pogoda, temperatura, ekonomia.
- Mapa z trasą, nowe rejony, dwanaście rodzajów zajęć.
- Zapis w sześciu miejscach, szybki zapis, kopie, odzyskiwanie, przenoszenie starych zapisów.
- Kamera zza pleców, z kabiny i z oczu, osobne głośności, wygląd napisów.
- Bajkowe postacie z poprzedniej wersji są domyślne w obu trybach.

## Zrobione częściowo

| Co | Czego brakuje |
| --- | --- |
| Ustawienia grafiki | Nie ma rozmycia w ruchu, głębi ostrości, poświaty, cieniowania zakamarków, osobnych odbić i synchronizacji pionowej. Silnik ich nie ma, więc nie ma też przełączników |
| Sterowanie | Klawiszy i przycisków pada nie można jeszcze przypisać po swojemu |
| Widok z oczu | We wnętrzach, przy upadku i dla bohatera z rysunku kamera zostaje za plecami |
| Dłonie | Sekator jest około 11 cm od środka dłoni, a przy przytrzymaniu drugiej osoby zostaje do 13 cm odstępu |
| Koparka | Ramię może przejść przez osobę o około 14 cm |

## Niesprawdzone

- Prawdziwy telefon z Androidem: płynność, dotyk, dźwięk, temperatura telefonu. Powód: w tej pracy nie było telefonu.
- Prawdziwy Windows. Instalator sprawdzono w wine, a grę w tej samej powłoce Electron na Linuksie.
- Gra razem między dwoma prawdziwymi urządzeniami w wersji 4.0.
- Tempo wzrostu roślin na każdym z trzech poziomów w długiej grze, ogród w trybie 18+, koparka na nowych warstwach ziemi oraz przeniesienie dużych wykopów ze starego zapisu.

## Pozostałe prace

Są w `ROADMAP.md`. Najpierw wrażenia z telefonu, potem przypisanie klawiszy i efekty obrazu dla mocnych komputerów.

## Uruchomienie

- **Telefon:** zainstaluj `Wonderdoodle-4.0.apk` na starą wersję. Zapis zostanie.
- **Windows:** uruchom `Wonderdoodle-4.0-instalator.exe`. Przy ostrzeżeniu SmartScreen wybierz „Więcej informacji”, potem „Uruchom mimo to”.
- **Przeglądarka:** otwórz `index.html` z folderu projektu.
- **Budowanie:** `BUILD_INSTRUCTIONS.md`.

## Punkt wznowienia

Wszystko jest w gałęzi `main`, znacznik `v4.0` jest w pliku `Wonderdoodle-historia.bundle`. Nic nie zostało przerwane w połowie. Zacznij od `CONTINUE_PROJECT.md`.

## Zmienione pliki

W stosunku do wersji 3.1.

**Nowe (18):** `RAPORT-4.0.md`, `USTAWIENIA.md`, `ekonomia.js`, `grunt.js`, `klucze.js`, `mieszkancy.js`, `narzedzia-tworcy/ustawienia.js`, `ogrod.js`, `podzespoly.js`, `poziomy.js`, `regiony.js`, `serwis.js`, `swiat.js`, `ustawienia.js`, `wiedza.js`, `zajecia.js`, `zapisy.js`, `zdrowie.js`, testy w `narzedzia-tworcy/testy/odbior/`.

**Zmienione (63):** `ARCHITECTURE.md`, `BUILD_INSTRUCTIONS.md`, `CHANGELOG.md`, `CONTINUE_PROJECT.md`, `GAME_DESIGN.md`, `KNOWN_BUGS.md`, `PROJECT_CONTEXT.md`, `PROJECT_MANIFEST.json`, `README.md`, `ROADMAP.md`, `akcja/akcja.js`, `akcja/chaos.js`, `akcja/sklepy.js`, `akcja/walka.js`, `akcja/zlecenia.js`, `android/app/build.gradle`, `auta.js`, `cars.js`, `city.js`, `dorosli.js`, `dzwiek.js`, `ekran.css`, `fauna.js`, `game.js`, `grafika.js`, `halda.js`, `index.html`, `jakosc.js`, `kraksy.js`, `learn.js`, `life.js`, `lopata.js`, `mapa.js`, `maszyny.js`, `models.js`, `narzedzia-tworcy/CZYTAJ.md`, `narzedzia-tworcy/manifest.py`, `narzedzia.js`, `pc/package.json`, `plac.js`, `policja.js`, `pory.js`, `potracenia.js`, `prace.js`, `reakcje.js`, `rozmowy.js`, `silnik/nawierzchnie.js`, `silnik/pojazdy.js`, `silnik/ragdoll.js`, `silnik/tasma.js`, `sound.js`, `story.js`, `street.js`, `stroj.js`, `tex.js`, `tuning.js`, `view.js`, `warsztat.js`, `world.js`, `wsiadanie.js`, `zdarzenia.js`, `ziemia.js`, `zycie.js`.
