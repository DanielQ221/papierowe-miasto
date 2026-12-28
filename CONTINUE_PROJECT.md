# Jak wznowić pracę

## Gotowe polecenie dla nowej rozmowy

Otwórz https://claude.ai/code, wybierz repozytorium `papierowe-miasto` i wklej:

> Wracamy do gry LITTLE CITY: SAN VENTURA (dawniej Wonderdoodle). Kod jest w tym repozytorium, gałąź `main`, wersja 6.5.
>
> Zanim cokolwiek zmienisz, przeczytaj w tej kolejności: `PROJECT_CONTEXT.md` (wymagania i decyzje), `ARCHITECTURE.md`, `GAME_DESIGN.md`, `USTAWIENIA.md`, `ZASOBY.md`, `RAPORT-4.0.md`, `KNOWN_BUGS.md`, `ROADMAP.md`, `SILNIK.md` i `BUILD_INSTRUCTIONS.md`. Nie buduj gry od nowa i nie usuwaj działających funkcji.
>
> Zasady: odpowiadaj po polsku, krótko i prostym językiem. Zwykła gra jest dla dzieci, a wszystko dla dorosłych zostaje w folderze `akcja/`. Nie dodawaj plików z innych gier. Zapisy graczy muszą się wczytać po aktualizacji. Klucza podpisu i hasła nigdy nie wysyłaj do repozytorium. Na `main` trafia tylko sprawdzona wersja, bo to od razu strona gry.
>
> Zmiany rób naprawdę w kodzie, zagraj sam w grę, poprawiaj znalezione błędy i mów wprost, czego nie dało się sprawdzić.
>
> Moja prośba na teraz: …

Do zbudowania aplikacji na telefon dołącz w rozmowie plik `wonderdoodle-klucz-tajny.zip`. Bez niego nowa wersja nie zainstaluje się na starej.

## Gdy nie ma repozytorium

Rozpakuj `LittleCity-6.5-caly-projekt.zip`, utwórz nowe puste repozytorium na GitHubie, wgraj zawartość i zacznij tak samo. Cała historia zmian, razem z wersjami 2.2, 3.0, 3.1, 4.0, 4.1, 4.2, 5.0, 6.0, 6.1, 6.2, 6.3 i 6.4, jest w pliku `LittleCity-historia.bundle` (`git clone LittleCity-historia.bundle little-city`).

## Zabezpieczone wersje

| Wersja | Gdzie |
| --- | --- |
| 6.5, bieżąca | gałąź `main` na GitHubie, `LittleCity-6.5-caly-projekt.zip`, znacznik `v6.5` w pliku z historią |
| 6.3 | gałąź `wersja-6.3`, zapis `608bb87` |
| 6.2 | gałąź `wersja-6.2`, zapis `4b28d66` |
| 6.1 | gałąź `wersja-6.1`, zapis `1257034` |
| 6.0, poprzednia stabilna | commit `68738d4` na GitHubie, `LittleCity-6.0-caly-projekt.zip`, znacznik `v6.0` w pliku z historią |
| 5.0, starsza | commit `7aac627` na GitHubie, `Wonderdoodle-5.0-caly-projekt.zip`, znacznik `v5.0` w pliku z historią |
| 4.2, starsza | commit `c9250fb` na GitHubie, `Wonderdoodle-4.2-caly-projekt.zip`, znacznik `v4.2` w pliku z historią |
| 4.1, starsza | commit `44b754f` na GitHubie, `Wonderdoodle-4.1-caly-projekt.zip`, znacznik `v4.1` w pliku z historią |
| 4.0, starsza | commit `8d73a4e` na GitHubie, `Wonderdoodle-4.0-caly-projekt.zip`, znacznik `v4.0` w pliku z historią |
| 3.1, starsza | commit `4e48390` na GitHubie, `Wonderdoodle-3.1-caly-projekt.zip`, znacznik `v3.1` w pliku z historią |
| 3.0, starsza | commit `139f5ff` na GitHubie, `Wonderdoodle-3.0-caly-projekt.zip`, znacznik `v3.0` w pliku z historią |
| 2.2, starsza | commit `e866e0b` na GitHubie, `Wonderdoodle-2.2-caly-projekt.zip`, znacznik `v2.2` w pliku z historią |

Powrót do wersji 3.1 na próbę: `git switch --detach 4e48390`, a potem `git switch main`. Znaczników nie ma na GitHubie: sesja Claude nie miała prawa ich tam dodać.

## Co jest gotowe

Wszystkie prośby do 28 grudnia 2026. Co doszło w 5.0, 6.0, 6.1, 6.2, 6.3, 6.4 i 6.5, mówi `CHANGELOG.md`. Próba przeniesienia gry na silnik Godot leży w gałęzi `godot` i jest porzucona na prośbę właściciela. Został z niej tylko generator miasta (`narzedzia-tworcy/miasto/`). Dokładny stan każdego punktu wersji 4.0 (ukończone, częściowe, niesprawdzone) jest w `RAPORT-4.0.md`. Wersję 4.0 sprawdziły testy automatyczne i granie w przeglądarce, ale nie prawdziwy telefon ani prawdziwy Windows.

## Od czego zacząć

1. Zapytaj o wrażenia z wersji 6.5 na telefonie i komputerze.
2. Napraw zgłoszone błędy, a potem weź punkty P1 z `ROADMAP.md`.

## Czego nie wolno zmieniać bez zgody właściciela

Pełna lista jest w `PROJECT_CONTEXT.md`. Najważniejsze: przedrostki zapisu `pm-` i `pm18-`, identyfikator aplikacji `app.wonderdoodle.game`, klucz podpisu, wielkość ludzi, oddzielenie trybu 18+ i brak zawartości z innych gier.

## Pułapki, które już kosztowały czas

- Skrypty mają wspólną przestrzeń nazw. Nowa stała o tej samej nazwie w dwóch plikach zatrzyma grę.
- `person(...)`, `car(...)` i `human(...)` tworzą siatki. Nie wołaj ich w każdej klatce.
- W testach samo `gra.tick()` nie odświeża świata. Trzeba też wywołać `World.update(1/30, gra.you, gra.cam, 60)` i `gra.draw()`.
- Po zderzeniu pola `y`, `gy` i `b` pojazdu bywają puste.
- Zła liczba w pozycji jednej osoby przenosi się na sąsiadów przy mijaniu. Test `trwa.js` to wykrywa (pole `NAN`).
- Zmiana stylu grafiki wymaga ponownego wczytania gry.
- San Ventura leży daleko od starego świata (środek w `Ventura.OX`, `Ventura.OZ`), a jej ulice mają wysokość 2, nie 0. Wysokość podłoża bierz z `World.y`, nigdy z zera.
- Pliki powyżej 100 MB nie wejdą na GitHuba.

## Strona w Claude

Jedna strona mieści najwyżej 512 plików, a gra ma ich więcej. Dlatego nie trafiają tam `ventura/k2-*.webp` i `ventura/n2-*.webp`; gra wczytuje wtedy obrazki 512. Przy kolejnych plikach trzeba najpierw coś połączyć, na przykład nagrania z `glosy/`.
