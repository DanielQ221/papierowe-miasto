# Jak wznowić pracę

## Gotowe polecenie dla nowej rozmowy

Otwórz https://claude.ai/code, wybierz repozytorium `papierowe-miasto` i wklej:

> Wracamy do gry Wonderdoodle. Kod jest w tym repozytorium, gałąź `main`, wersja 3.0.
>
> Zanim cokolwiek zmienisz, przeczytaj w tej kolejności: `PROJECT_CONTEXT.md` (wymagania i decyzje), `ARCHITECTURE.md`, `GAME_DESIGN.md`, `KNOWN_BUGS.md`, `ROADMAP.md`, `SILNIK.md` i `BUILD_INSTRUCTIONS.md`. Nie buduj gry od nowa i nie usuwaj działających funkcji.
>
> Zasady: odpowiadaj po polsku, krótko i prostym językiem. Zwykła gra jest dla dzieci, a wszystko dla dorosłych zostaje w folderze `akcja/`. Nie dodawaj plików z innych gier. Zapisy graczy muszą się wczytać po aktualizacji. Klucza podpisu i hasła nigdy nie wysyłaj do repozytorium. Na `main` trafia tylko sprawdzona wersja, bo to od razu strona gry.
>
> Zmiany rób naprawdę w kodzie, zagraj sam w grę, poprawiaj znalezione błędy i mów wprost, czego nie dało się sprawdzić.
>
> Moja prośba na teraz: …

Do zbudowania aplikacji na telefon dołącz w rozmowie plik `wonderdoodle-klucz-tajny.zip`. Bez niego nowa wersja nie zainstaluje się na starej.

## Gdy nie ma repozytorium

Rozpakuj `Wonderdoodle-3.0-caly-projekt.zip`, utwórz nowe puste repozytorium na GitHubie, wgraj zawartość i zacznij tak samo. W archiwum jest też folder `stabilna-2.2` z poprzednią wersją i `historia.bundle` z całą historią zmian (`git clone historia.bundle`).

## Co jest gotowe

Wszystkie prośby do 26 grudnia 2026. Nic nie zostało przerwane w połowie. Wersję 3.0 sprawdziły testy automatyczne i granie w przeglądarce, ale nie prawdziwy telefon ani prawdziwy Windows.

## Od czego zacząć

1. Zapytaj o wrażenia z wersji 3.0 na telefonie i komputerze.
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
- Pliki powyżej 100 MB nie wejdą na GitHuba.
