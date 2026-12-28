# Narzędzia twórcy

Nie są potrzebne do gry i nie trafiają do aplikacji. Przydają się przy dalszych zmianach, także Claude.

## Testy (`testy/`)

Potrzebne: Node.js i Playwright z przeglądarką Chromium. Testy same grają w grę z folderu dwa poziomy wyżej. Inny folder wskazuje zmienna `D` (na przykład pliki wyjęte z APK).

### Gotowe sprawdziany
Uruchamia się je w folderze `testy`, na przykład `node niezm.js`. Kilka naraz: `bash multi.sh "niezm.js" "zde.js 12 0"`. Kod wyjścia 0 znaczy, że test doszedł do końca, a wynik trzeba przeczytać.

| Skrypt | Co robi |
| --- | --- |
| `trwa.js 0 16 slaby sa` | 16 minut gry bez przerwy; pierwsza liczba 18 włącza tryb 18+ |
| `pam.js 0 220`, `pamg.js 0 130` | pamięć po odśmieceniu, druga wersja mówi też, co ją zajmuje |
| `kroki.js` | najdłuższe kroki budowania świata podczas jazdy |
| `wcz.js slaby 4` | czas wczytywania na zwolnionym procesorze |
| `niezm.js` | czy nikt nie stoi w rzeczach |
| `slup.js 0 1` | auta a latarnie, znaki, drzewa i ściany |
| `zde.js 12 0` | zderzenia: prędkość w m/s i kąt |
| `karetka3.js`, `interw.js`, `h8.js`, `post.js` | karetka, interwencje policji, pościg, patrole |
| `razem.js` | gra razem: dwie przeglądarki w jednym pokoju (potrzebne `npm i peer`, ścieżka w zmiennej `PEER`) |
| `ekran.js 740 360 1 nazwa`, `uk18.js 740 360 1 0 nazwa` | układ ekranu w obu trybach |
| `stary.js`, `zapis.js`, `dzieci.js` | stare zapisy, osobne zapisy trybów, wydanie dla dzieci |
| `a1`–`a5`, `c1`–`c5`, `m1`–`m3`, `s1`, `pin`, `skl2`, `roz1` | tryb 18+ |
| `sc.js 0 sa plik.js nazwa` | puszcza krótką scenę w wybranym trybie (0 lub 18) i stylu (`sa`, `real`, `rys`, `plusz`); sceny poniżej |
| `runp.sh "0 sa 60,60"`, `runn.sh "18 real 60,60"` | czy bohater, ludzie i zwierzęta nie wchodzą w ściany, płoty i siebie |
| `sc.js … pomiarw.js+wne.js` ze zmienną `ARG=dom:1,SZPITAL` | to samo we wnętrzach; `meb.js` sprawdza dojście do mebli |
| `sc.js … misje.js` ze zmienną `ARG="13,14"` | przechodzi podane misje od początku do końca; kierowca jedzie prosto, więc w mieście potrafi stanąć na domu |
| `sc.js … wsz.js` i `uzy.js` ze zmienną `ARG=SKLEP` | wnętrza: nakładanie się mebli, dojście do nich i użycie każdego |
| `sc.js … law.js`, `per2.js` | siadanie na ławkach; czas rysowania z podziałem na materiały |
| `webgl.js` | komunikat na urządzeniu bez WebGL 2 |
| `rece.js`, `z3.js`, `desz.js` | czy rzeczy leżą w dłoniach, patrol z radarem, służby bez parasoli |
| `hud4.js`, `wsp.js` | przyciski w aucie 18+, wspólne ustawienia i wygląd w obu trybach |

### Testy odbiorowe wersji 4.0 (`testy/odbior/`)
Uruchamia się je z folderu `testy`: `node sc.js 0 sa odbior/t16.js nazwa`. Pierwsza liczba 18 włącza tryb 18+. Samodzielne są `sym23`, `t20`, `t30` i `brak`: `node odbior/t20.js`.

| Skrypt | Numer testu |
| --- | --- |
| `g1`, `g2` | 1–5: szpadel, nawierzchnie, rozbiórka z zapisem, skrzynia, deszcz |
| `t06` | 6: wykop na trasie mieszkańca |
| `w1`, `w2`, `w3`, `w5`, `roz` | 7–14: wsiadanie, świadkowie, zgłoszenia, pościg |
| `j3`, `sw1` | 15: usterki, laweta, kosztorys |
| `t16`–`t18`, `t20`, `t21`, `t25`, `t27`, `t28`, `t30` | te same numery, `t20` obejmuje też 19 i 22 |
| `sym23.js 200 15` | 23: liczba mieszkańców i minuty |
| `j1` | 26: jazda różnymi autami |
| `z2`–`z14` | 29: zajęcia. Rodzaj podaje zmienna `ARG` |
| `oczy`, `nap`, `gl`, `tmp1`, `pia`, `pia3` | widok z oczu, napisy, głośności, temperatura, narzędzia Piaskownicy |
| `brak` | czy każda użyta nazwa istnieje w module |
| `app1.js apk` | gra z plików wskazanych w `D`, z ograniczeniami aplikacji na Androida |
| `pc/proba.js folder` | program na komputer w wersji dla Linuksa |

### Stała przeglądarka
`node serwer.js 7803 1280x640` uruchamia grę i czeka na polecenia (tryb 18+: `node serwer.js 7804 18 900x415`). Polecenia to pliki `.txt`:

```
bash g.sh 7803 < rels.txt     # styl realistyczny i start; relr bajkowy, relp pluszowy, relsl słaby telefon
bash g.sh 7803 < pl1.txt      # płynność jazdy przez wiele krain
```

W poleceniach działają: `E(funkcja)` wykonuje kod w grze, `out(...)` pokazuje wynik, `S('nazwa')` robi zrzut do `gr/`.

Sceny wersji 6.0 leżą w `testy/sceny60/`. Uruchamia je `node sc.js tryb styl scena.js nazwa W H` ze zmienną `D` wskazującą folder gry (na przykład `ARG=12 D=… node sc.js 0 sa sceny60/v20.js widok 700 400`). Najważniejsze: `v12`–`v13` jazda, `v14` uszkodzenia, `v29` wnętrza San Ventury, `v30` pościg, `v31` stare krainy, `v33` długa losowa jazda, `v36` czapki i kaski. `program-pc.js` uruchamia program na komputer i robi zrzut.

Grę dla strony, która przyjmuje najwyżej 512 plików, składa `strona.py KATALOG`: łączy skrypty w trzy paczki i pomija pliki aplikacji.

Sceny wersji 6.5 leżą w `testy/sceny65/`: `pil` mecz, berek i chowany, `zabs` mecz i bilard w sieci, `rys` rysy i wrak, `dro` ulice, `t18` telefon 18+, `kab65` i `rad65` auta od środka i radio, `wsi65` wsiadanie, `wyp65` i `mech65` wypadki i mechanik, `tel65` telefon, `nies65` noszenie, `rozum` i `roz65` mieszkańcy, `wn65` i `drzw65` wnętrza i drzwi.

Sceny wersji 6.4 leżą w `testy/sceny64/`: `law64` laweta, `wzg64` i `wzd64` wzgórza, `jpl64` polskie auta, `tx64` tekstury, `lok64` wnętrza, `akc64` czynności w lokalach, `tab64` tabliczki, `sce64` scenki uliczne, `prz64` ich przerywanie, `gr64` długa gra, `dom64` 400 domów, `cz64` odebranie grafiki, `ui64` i `say64` napisy, `wyd64` koszt klatki. Tekstury San Ventury przygotowuje `tekstury/ventura.py`. Sceny wersji 6.3 leżą w `testy/sceny63/`: `po63` widoki polskich miejsc, `pz63` i `pt63` ich zachowanie, `bil63` bilety, `bot63` gracz losowo klikający, `bg63` jezioro i napisy w pionie, `ds63` i `dp63` skład i dostawy, `br63`, `bz63`, `bw63` budowy i przerwa, `pw63` piwo w trybie 18+. Gra razem: `testy/siec63/` (`raz63.js 1` i `raz63.js 2`, z dopiskiem `siec` przez prawdziwe gniazda). Sceny wersji 6.2 leżą w `testy/sceny62/`: `poj1` wsiadanie do każdego pojazdu, `poj4` i `poj5` zajęte pojazdy i autobus, `prz7` rozkład i podróż, `bud1`, `bud2`, `bud6` i `pl1` etapy budowy, sprzątanie i postęp w czasie, `rel62` zapis w środku budowy, `snd62` głośność silnika, `wid` widoki do oceny grafiki. Sceny wersji 6.1 leżą w `testy/sceny61/`. Uruchamia je `bash zr.sh kolumny tryb styl scena.js nazwa W H zrzuty…` (na przykład `ARG=m bash zr.sh 2 0 sa j11.js ruch 800 380 0 1`). Najważniejsze: `s1` długa stabilność, `mig` wczytanie zapisu z 6.0, `j2` losowa jazda po całym mieście, `j6` trójkąty i czas klatki, `j9`, `j9d`, `j9f` mapa i drzwi, `j11` ruch uliczny, `j12` sami dorośli w 18+ i policja bez dodatków, `c1`–`c4` codzienne czynności, `f1`–`f4` twarze, `r1`–`r3` ubrania.

Pozostałe pliki to jednorazowe próby z poprzednich wersji. Część z nich może już nie pasować do gry.

## Miasto (`miasto/`)
Generator San Ventury. `wszystko.sh` bierze pliki z gałęzi `godot`, nakłada zmiany wersji 6.1 (`lata1`–`lata3`, `nowe.gd`), buduje miasto w programie Godot 4.8 i zapisuje gotowe siatki, wysokości i dane do `ventura/`. Przed startem ustaw zmienne: `ROB` (folder roboczy z podfolderem `gen`, a w nim kopia tych plików i folderu `godot`), `ZRODLO` (folder `godot` z gałęzi `godot`), `GRA` (folder gry) i `GODOT` (program). Sama gra nie potrzebuje Godota.

## Głosy (`glosy/`)
Skrypty, które nagrały głosy programem Piper. Głosy gosia, darkman i mc_speech pobiera się osobno. `dialogi.json` zawiera wszystkie kwestie.

## Tekstury (`tekstury/`)
Skrypty, które przygotowały tekstury ze zdjęć Poly Haven (CC0) i narysowały futro oraz materiały pluszowe.

Ścieżki w skryptach Pythona ustawia się zmiennymi `GRA` (folder gry) i `ROB` (folder roboczy).
