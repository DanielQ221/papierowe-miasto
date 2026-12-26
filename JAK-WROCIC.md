# Jak wrócić do projektu

Cała gra to zwykłe pliki tekstowe, obrazki i dźwięki. Nie trzeba nic instalować, żeby je mieć i zmieniać.

## Gdzie jest gra

- Aktualny kod: https://github.com/DanielQ221/papierowe-miasto
- Kopia na dysku: rozpakowany plik ZIP z całym projektem.

## Dalsza praca z Claude

1. Otwórz https://claude.ai/code i zacznij nową sesję.
2. Wybierz repozytorium `papierowe-miasto`.
3. Napisz, co zmienić, na przykład: „Wracamy do gry Wonderdoodle. Przeczytaj README.md, SILNIK.md i JAK-WROCIC.md, a potem dodaj…”.

Plik ZIP to kopia zapasowa. Jest duży, więc może się nie dać dołączyć do rozmowy. Gdyby repozytorium zniknęło, rozpakuj ZIP i wgraj jego zawartość do nowego repozytorium na GitHubie.

## Uruchomienie na komputerze

W folderze gry uruchom `python3 -m http.server 8000` i otwórz w przeglądarce `http://localhost:8000`.

## Nowa wersja aplikacji na Androida

1. W `android/app/build.gradle` zwiększ `versionCode` o 1 i zmień `versionName`.
2. Z archiwum z kluczem skopiuj plik `wonderdoodle-klucz.jks` do folderu `android/` i utwórz obok plik `klucz.properties` z trzema wierszami: `plik=wonderdoodle-klucz.jks`, `haslo=…` i `alias=…`. Hasło i alias są w `HASLO.txt` w tym samym archiwum. Oba pliki git pomija, więc nie trafią na GitHuba.
3. W folderze `android/` uruchom:
   - `gradle :app:assembleRelease`, aby powstał plik APK do instalacji,
   - `gradle -Pdzieci :app:bundleRelease`, aby powstał plik AAB dla Sklepu Play, bez trybu 18+.

**Klucza pilnuj.** Bez niego nie da się wydać aktualizacji aplikacji, która jest już zainstalowana. Przechowuj go w dwóch miejscach i nikomu nie wysyłaj.

## Co gdzie jest

- `README.md`: co jest w grze i który plik za co odpowiada.
- `SILNIK.md`: jak dodać pojazd, przedmiot, zdarzenie, głos, cios albo osłonę.
- `akcja/`: tryb 18+.
- `sklep/`: teksty i grafiki do Sklepu Play.
