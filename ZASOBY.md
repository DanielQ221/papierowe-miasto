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

Miasto San Ventura (`ventura/k-*`, `n-*` w 512 px oraz `k2-*`, `n2-*` w 1024 px dla mocnego sprzętu), od wersji 6.4:

| Plik | Zdjęcie | Gdzie |
| --- | --- | --- |
| `asfalt` | aerial_asphalt_01 | ulice |
| `cegla` | red_brick | ceglane kamienice |
| `chodnik` | pavement_03 | chodniki |
| `beton` | concrete_pavement | place i mury |
| `dachowka` | clay_roof_tiles_03 | dachy |
| `tynk` | painted_plaster_wall | ściany |
| `piasek`, `trawa`, `skala` | sand_01, leafy_grass, rock_face_03 | teren |
| `deski`, `palma` | weathered_planks, palm_tree_bark | molo, pnie palm |

Pobiera je i przygotowuje `narzedzia-tworcy/tekstury/ventura.py`.

Pozostałe tekstury opisuje `README.md`. Zmniejsza je i dopasowuje `narzedzia-tworcy/tekstury/foto.py`.

Strony itch.io i kenney.nl nie pozwalają na automatyczne pobieranie, dlatego modele Kenneya i KayKit pochodzą z oficjalnych repozytoriów autorów na GitHubie.
