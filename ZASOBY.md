# Darmowe zasoby w grze

Wszystkie modele i animacje z tej listy są na licencji **CC0** (domena publiczna). Można ich używać także w grach płatnych, bez podawania autora. Autorów wymieniamy z wdzięczności.

| Źródło | Co z niego jest | Strona |
| --- | --- | --- |
| Poly Haven | rzeczy przy ulicach, meble, narzędzia, rekwizyty w krainach | https://polyhaven.com |
| KayKit, Kay Lousberg | kamienice, część mebli, auta retro, czwórka aktorów na scenie i ich animacje | https://www.kaylousberg.com |
| Kenney | małe domy i garaże Kolorowego Osiedla, łazik, auto wyprawowe, busik, pikap farmera i chopper | https://kenney.nl |

Modele zostały uproszczone, pomalowane barwami na wierzchołkach i zapisane w `zasoby-dane.js` oraz `zasoby-ludzie.js`, dzięki czemu gra działa bez internetu.

| Plik | Rola |
| --- | --- |
| `zasoby-dane.js` | siatki rzeczy, budynków i pojazdów |
| `zasoby-ludzie.js` | aktorzy ze sceny i ich ruchy |
| `zasoby.js` | odczyt siatek, pojazdy, rzeczy przy ulicach |
| `zasoby-dom.js` | nowe meble |
| `kolorowe.js` | Kolorowe Osiedle, scena, rzeczy w krainach, narzędzia w dłoniach |

## Tekstury ze zdjęć (Poly Haven, CC0)

| Plik w `tex/` | Zdjęcie | Gdzie |
| --- | --- | --- |
| `z-asfalt` | asphalt_02 | jezdnie |
| `z-spekania` | stary asfalt | spękania i łaty jezdni |
| `z-plac` | rectangular_paving | chodniki i place |
| `k-beton` | concrete_wall_007 | beton, drobne ziarno tynku |
| `k-drewno` | oak_veneer_01 | meble i lady |
| `k-farba` | brushed_concrete | pomalowane rzeczy |
| `k-skoraz` | fabric_leather_02 | obicia ze skóry |

Pozostałe tekstury opisuje `README.md`. Zmniejsza je i dopasowuje `narzedzia-tworcy/tekstury/foto.py`.

Strony itch.io i kenney.nl nie pozwalają na automatyczne pobieranie, dlatego modele Kenneya i KayKit pochodzą z oficjalnych repozytoriów autorów na GitHubie.

## Little City: San Ventura (folder `godot/`)

| Co | Skąd | Licencja |
| --- | --- | --- |
| Tekstury w `godot/tex/` (tynk, cegła, beton, chodnik, asfalt, deski, piasek, trawa, kora, skała) | Poly Haven, https://polyhaven.com | CC0 |
| `liscie.png`, `napisy.png`, `szum.png`, `fale.png`, mapa miasta, ikony i logo | własne, robią je skrypty z `godot/narzedzia/` | własne |
| Miasto, teren, drogi, budynki, łodzie, młyn | własne, buduje je `godot/narzedzia/piecz.gd` | własne |
| Postacie, auta i ruchy | przeniesione z Wonderdoodle | własne |
| Dźwięki w `godot/dzwieki/` | własne, robi je `godot/narzedzia/dzwieki.py` | własne |
| Głosy w `godot/glosy/` | z Wonderdoodle, syntezator Piper, polskie głosy CC0 | CC0 |
| Wnętrza, towary, zwierzęta, stroje, rowery, łodzie (`godot/modele/`) i tekstury `wn_*` | przeniesione z Wonderdoodle przez `godot/narzedzia/modele2.py`; część mebli pochodzi z Poly Haven i KayKit | własne i CC0 |
| Muzyka w `godot/radio/`, dźwięki zwierząt i sklepów | własne, liczy je `godot/narzedzia/dzwieki2.py` | własne |
| Obrazy `obraz0-5.webp`, miniatury w `godot/modele/mini/` | zdjęcia z samej gry | własne |
| Bebas Neue, Grandstander, Monoton, Pacifico | Google Fonts | SIL OFL 1.1 |

`Grandstander-Gruby.ttf` to ten sam krój z ustaloną grubością 650, bo silnik rysował odmianę zmienną jako puste litery.
