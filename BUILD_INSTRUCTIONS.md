# Budowanie i uruchamianie

## 1. Uruchomienie gry bez budowania

Gra to zwykłe pliki. W folderze projektu:

```
python3 -m http.server 8000
```

Potem otwórz `http://localhost:8000` w przeglądarce. Otwarcie samego pliku `index.html` też działa, ale przeglądarka może wtedy zablokować głosy i tekstury.

Pomocne adresy: `?silnik` włącza podgląd fizyki, a `window.gra` w konsoli daje dostęp do stanu gry.

## 2. Strona

GitHub Pages z gałęzi `main`, katalog główny (Settings → Pages → Deploy from a branch). Każdy push na `main` od razu zmienia stronę, więc wysyłaj tylko sprawdzoną wersję.

Druga strona to artefakt Claude o nazwie „LITTLE CITY: SAN VENTURA” (wcześniej „Wonderdoodle”). Aktualizuje go sesja Claude: wysyła zmienione pliki pod tymi samymi ścieżkami co w repozytorium.

## 3. Android

Potrzebne: JDK 17 lub nowszy, Android SDK 36, Gradle 8.14. Ścieżkę do SDK wpisz w `android/local.properties` jako `sdk.dir=…`.

1. W `android/app/build.gradle` zwiększ `versionCode` o 1 i ustaw `versionName`.
2. Z archiwum z kluczem skopiuj `wonderdoodle-klucz.jks` do folderu `android/`. Utwórz obok `klucz.properties`:
   ```
   plik=wonderdoodle-klucz.jks
   haslo=…
   alias=…
   ```
   Hasło i alias są w `HASLO.txt` w tym samym archiwum. Oba pliki git pomija.
3. W folderze `android/`:
   ```
   gradle :app:assembleRelease             # APK do instalacji, pełna gra
   gradle -Pdzieci :app:bundleRelease      # AAB do Sklepu Play, bez trybu 18+
   ```
4. Wyniki: `android/app/build/outputs/apk/release/app-release.apk` i `android/app/build/outputs/bundle/release/app-release.aab`.

Kontrola po zbudowaniu:
- `apksigner verify --print-certs app-release.apk` musi pokazać odcisk SHA-256 `0d6becf09209d4a4433d0c1c1fc91a88693e1e67437e21693bde1c4d8f1731df`. Inny oznacza zły klucz i aplikacja się nie zaktualizuje.
- W APK jest folder `akcja/`, a w AAB go nie ma, i `index.html` ma w nim `data-wydanie="dzieci"`.

Bez pliku `klucz.properties` powstaje niepodpisany APK, którego telefon nie zainstaluje.

## 4. Windows

Potrzebne: Node.js 20 lub nowszy, `curl`, `unzip`, Python 3 z biblioteką Pillow i `makensis` (pakiet `nsis`). Skrypt działa na Linuksie i nie wymaga Windows.

```
cd pc
npm install
node buduj.mjs win ../gotowe      # instalator LittleCity-6.1-instalator.exe
node buduj.mjs linux              # wersja do sprawdzenia na Linuksie: build/Wonderdoodle-linux
```

- Skrypt sam pobiera Electron z GitHuba i sprawdza jego sumę SHA-256. Przy zmianie wersji Electrona trzeba podmienić też sumy na początku pliku `buduj.mjs`.
- Numer wersji jest w `pc/package.json`.
- Pakowanie instalatora trwa kilka minut, bo kompresja jest mocna.
- Instalator nie pyta o hasło administratora i instaluje do `%LOCALAPPDATA%\Programs\Wonderdoodle`. Zapisy gry są w `%APPDATA%\Wonderdoodle` i zostają po odinstalowaniu. Foldery mają starą nazwę gry celowo: dzięki temu nowa wersja zastępuje starą i widzi jej zapisy.
- Program jest niepodpisany, więc SmartScreen może ostrzec przy pierwszym uruchomieniu.

## 5. Testy

W `narzedzia-tworcy/testy` są skrypty dla Node.js i Playwright, które same grają. Opis jest w `narzedzia-tworcy/CZYTAJ.md`. Najważniejsze przed wydaniem:

| Skrypt | Co sprawdza |
| --- | --- |
| `trwa.js 0 16 slaby sa`, `trwa.js 18 16 slaby sa` | 16 minut gry bez przerwy w obu trybach |
| `pam.js 0 220` | pamięć po odśmieceniu |
| `niezm.js` | czy nikt nie stoi w rzeczach |
| `slup.js 0 1` | auta a latarnie, znaki, drzewa i ściany |
| `zde.js 12 0`, `zde.js 25 60` | zderzenia z każdym rodzajem pojazdu |
| `karetka3.js`, `interw.js`, `h8.js` | służby |
| `ekran.js 740 360 1 nazwa` | układ ekranu |
| `stary.js`, `zapis.js` | stare zapisy |
| `a1.js`–`a5.js`, `c1.js`–`c5.js`, `m1.js`–`m3.js`, `s1.js`, `pin.js` | tryb 18+ |
| `app1.js apk` ze zmienną `D` | pliki wyjęte z APK działają jak w telefonie |

## 6. Głosy i tekstury

Skrypty, które je utworzyły, są w `narzedzia-tworcy/glosy` i `narzedzia-tworcy/tekstury`. Gotowe pliki leżą w `glosy/`, `akcja/glosy/` i `tex/`, więc do budowania gry skrypty nie są potrzebne.
