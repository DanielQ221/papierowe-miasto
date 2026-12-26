# Znane błędy i ograniczenia

Stan na wersję 4.0. Błędów, które zatrzymują grę, nie znaleziono: 70 minut symulacji z różną liczbą mieszkańców i po 12 minut ciągłej gry w każdym trybie na gotowym kodzie. Szczegóły są w `RAPORT-4.0.md`.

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

## Ograniczenia, z którymi trzeba się liczyć

- **Nie sprawdzono na prawdziwym telefonie.** Płynność oceniano na symulowanym, ośmiokrotnie zwolnionym procesorze i w przeglądarce bez karty graficznej.
- **Programu dla Windows nie uruchomiono na prawdziwym Windows.** Instalator i odinstalowanie działają w wine. Sama gra działa w tej samej powłoce Electron na Linuksie. W wine Electron zatrzymuje się na utworzeniu nawet pustego okna, więc tam nie dało się jej obejrzeć.
- **Instalator nie ma płatnego podpisu**, więc Windows może pokazać ostrzeżenie SmartScreen. Trzeba wybrać „Więcej informacji”, a potem „Uruchom mimo to”.
- **Gra razem poza artefaktem** potrzebuje publicznego serwera PeerJS. W sieciach z mocną zaporą połączenie może się nie udać.
- **Gra razem między dwoma prawdziwymi urządzeniami** nie była sprawdzana w wersji 4.0. Działa między dwiema przeglądarkami na jednym komputerze, przez lokalny serwer (`razem.js`).
- **Sklep Play** wymaga konta dewelopera i ręcznego wysłania pliku AAB.
- **GitHub nie przyjmie plików powyżej 100 MB**, dlatego instalatora nie ma w repozytorium.
- Pamięć przeglądarki przy 200 mieszkańcach to około 340 MB i nie rośnie z czasem.

## Komunikaty w testach, które nie są błędami

- „osoba w ścianie” w `niezm.js`: dwie osoby stoją przy drzwiach, w obrysie wnęki.
- Nakładanie się na `pelny18` w `uk18.js`: to przezroczysta warstwa celownika na cały ekran. Tak samo `lewo` to przezroczysty pojemnik.
- „nalot brak” w `c2.js` oraz odrzucone połączenia do `appassets.androidplatform.net` w dzienniku sieci.
- Brak budynków na zrzucie, gdy test nie wywołał `World.update`.

## Błędy naprawione w 4.0, 3.1 i 3.0
Lista jest w `CHANGELOG.md`.
