# LITTLE CITY: SAN VENTURA

Bajkowe postacie w słonecznym mieście nad morzem. Silnik Godot 4.8, etap 1 z 6. Poprzednia gra, Wonderdoodle 5.0, zostaje bez zmian na gałęzi `main`.

## Co działa w etapie 1

- Miasto San Ventura: promenada, plaża, molo z diabelskim młynem, przystań, stare miasto, wieżowce, wille, cypel z latarnią, wzgórza z jeziorem.
- Pora dnia: poranek, południe, zachód, noc z neonami i mokrą jezdnią (deszcz jeszcze nie pada sam).
- Chodzenie, bieg, skok, pływanie, upadek po potrąceniu.
- Własne auto i auta zaparkowane do prowadzenia. Zawieszenie, poślizg, hamulec ręczny, klakson.
- Ruch uliczny ze światłami i pierwszeństwem, przechodnie z polskimi głosami.
- 12 miejsc do odkrycia, mapa, 11 postaci do wyboru, zapis gry, 4 poziomy grafiki.
- Sterowanie: palce, klawiatura z myszą, pad.

## Uruchomienie i budowanie

1. Otwórz folder `godot/` w Godot 4.8 i wciśnij F5.
2. Po zmianach w `narzedzia/piecz.gd` zbuduj miasto od nowa: `godot --headless --path . -s narzedzia/piecz.gd`.
3. Po zmianie układu ulic zrób też mapę: `narzedzia/mapa.gd`, potem `narzedzia/mapa.py`.
4. Po zmianie napisów na szyldach uruchom `python3 narzedzia/napisy.py .`.
5. Windows: `godot --headless --path . --export-release Windows budowa/win/LittleCity.exe`.
6. Android: `godot --headless --path . --export-release Android budowa/LittleCity.apk`. Klucz podaj tylko przez zmienne `GODOT_ANDROID_KEYSTORE_RELEASE_PATH`, `GODOT_ANDROID_KEYSTORE_RELEASE_USER` i `GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD`. Nie zapisuj go w repozytorium.

## Foldery

| Folder | Zawartość |
| --- | --- |
| `skrypty/` | gra: `gra.gd` łączy całość, `gracz`, `auto`, `ruch`, `ludzie`, `swiat`, `hud`, `menu`, `dzwiek`, `postac`, `teren` |
| `narzedzia/` | budowanie miasta, modeli, tekstur, dźwięków i mapy, nie trafia do gotowej gry |
| `shadery/` | materiały |
| `swiat/` | gotowe miasto i dane ulic |
| `testy/` | automatyczne próby |

## Próby

`godot --headless --path . --fixed-fps 60 -s testy/calosc.gd -- b` (`b` woda i dachowanie, `c` gwiazdki i zapis, `d` ludzie). Część `a` (dotyk) i `testy/klik.gd` (menu) wymagają okna 1520×720. `testy/ruchtest.gd -- 1 0 -80 120` sprawdza ruch uliczny, `testy/jazda.gd -- sport bus` jazdę. `testy/wsiadanie.gd -- 1` wsiada i wysiada 14 razy, `testy/wyjazd.gd` sprawdza wyjazd z miejsca postojowego.

## Pułapki

- `if a: ...; if b: ...` w jednej linii i `elif` w następnej: `elif` należy do drugiego warunku. Przez to nie działała gałka na telefonie.
- Kod potrzebny w grze musi leżeć w `skrypty/`. Folder `narzedzia/` nie trafia do paczki.
- `SPECULAR` na liściach daje czarne plamy w trybie telefonowym.
- Tryb zapasowy (Compatibility) liczy kolory w sRGB, dlatego materiały używają `shadery/kolor.gdshaderinc`.
- Zderzenia postaci po wysiadaniu włączaj po kilku klatkach (`_twardy()` w `gra.gd`), inaczej silnik przeciąga ją przez karoserię i przewraca auto.

## Plan

1. Pierwsza część: miasto nad morzem, chodzenie, auta, ruch, przechodnie, doba, dotyk (**gotowe**)
2. Całe miasto: wejścia do budynków, wczytywanie kawałkami, więcej dźwięków i głosów
3. Życie: plan dnia mieszkańców, policja i przepisy, praca, sklepy, dom, przeniesienie starego zapisu
4. Fabuła: misje, ekipa, dzielnice, szkoły, umiejętności
5. Reszta: krainy bajkowe, budowa, rysunki dzieci, gra razem, tryb 18+
6. Zamiana: nowa wersja zastępuje starą
