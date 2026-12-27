# LITTLE CITY: SAN VENTURA (silnik Godot): prompt

Przenosisz istniejącą grę Wonderdoodle z obecnego silnika (Three.js w przeglądarce) do **Godot 4.8**. Nowa gra nazywa się **LITTLE CITY: SAN VENTURA**. Gra ma wyglądać jak na dołączonych zdjęciach: realistyczne, słoneczne miasto nad morzem, a w nim bajkowe postacie z obecnej gry. Odpowiadaj po polsku, prostym językiem.

Stary kod jest w repozytorium `papierowe-miasto`, gałąź `main`, wersja 5.0. Nowa gra powstaje obok, w folderze `godot/` na gałęzi `godot`. Stara wersja działa dalej, dopóki nowa jej nie dorówna.

## 1. Wygląd, czyli co jest na zdjęciach

| Zdjęcie | Co ma być w grze |
| --- | --- |
| Centrum i port o zachodzie | Wieżowce w tle, przed nimi niskie kamienice i biała wieża z zegarem. Przy brzegu plaża, kamienny wał i drewniane pomosty z łodziami. Okna świecą na złoto, w oddali góry we mgle |
| Aleja palm | Wysokie palmy po obu stronach ulicy, wille z dachówką, żywopłoty i kwiaty, długie cienie, słońce nisko między pniami |
| Osiedla i ulice | Niskie domki, podjazdy, płoty, latarnie, wiadukt i wieżowce na horyzoncie, ciepłe niebo |
| Prowadzenie auta | Kamera za autem, podwójna żółta linia, pomarańczowe niebo, latarnie i palmy, tablica rejestracyjna i świecące lampy |
| Góry i wieś | Zielone wzgórza, skały, sosny, kręta droga, jezioro i domy z czerwonym dachem |
| Zatoka z wyspami | Turkusowa woda przy brzegu, ciemniejsza dalej, biała plaża, skaliste wzgórza, kolorowe bloki |
| Miasto nocą | Neony, mokry asfalt z odbiciami, światła aut, oświetlone okna wieżowców |
| Bajkowe postacie | Proste, gładkie postacie z dużą głową, w realistycznym mieście i świetle |

**Zasada stylu:** otoczenie realistyczne, postacie bajkowe. Postacie zostają te same co w obecnej grze: twarze, proporcje, ubrania i ruchy.

## 2. Światło i kolory
- Słońce jest nisko i ciepłe przez dużą część dnia. Cienie są długie i miękkie, w cieniu niebieskawe.
- Pełna doba: świt, dzień, złota godzina, zachód, noc. Każda pora ma własne niebo, mgłę i barwy.
- Mgła i dal: góry i wieżowce bledną z odległością. Dzięki temu miasto wygląda na duże.
- Woda: przezroczysta i turkusowa przy piasku, granatowa dalej, z pianą na brzegu i odblaskiem słońca.
- Kolory żywe, ale nie przepalone. Biała ściana o zachodzie jest złota, a nie biała.

## 3. Silnik i jakość
| Sprzęt | Sposób rysowania | Efekty |
| --- | --- | --- |
| Mocny komputer | Forward+ | odbicia, cienie w zakamarkach, światło odbite, mgła przestrzenna, poświata |
| Telefon i zwykły komputer | Mobile | miękkie cienie słońca, mgła, poświata, proste odbicia nieba |
| Słaby telefon i przeglądarka | Compatibility | prostsze cienie, krótszy zasięg, mniej roślin |

- Gra sama wybiera jakość, a gracz może ją zmienić w ustawieniach.
- Cel: 60 klatek na dobrym telefonie, co najmniej 30 na słabym.
- Dalekie budynki, drzewa i ludzie są uproszczone. Powtarzające się rzeczy rysuje się razem (MultiMesh). Świat wczytuje się kawałkami.
- Kod w GDScript, w małych plikach z opisem. Każdy system jest osobną sceną albo skryptem.

## 4. Mapa
Jedno duże miasto nad zatoką i okolice, bez ekranów ładowania między nimi:
1. **Centrum:** wieżowce, szerokie ulice, neony.
2. **Stare miasto:** kamienice, plac i wieża z zegarem.
3. **Nabrzeże:** promenada, plaża, pomosty, łodzie, wesołe miasteczko.
4. **Aleja palm i wille.**
5. **Osiedla:** małe domki, boiska, sklepy.
6. **Port i przemysł:** żurawie, kontenery, magazyny.
7. **Wzgórza i wieś:** lasy, skały, jezioro, farmy.
8. **Wyspy** z krainami bajkowymi z obecnej gry: zamek, Cukierkowo, zima, dżungla.

Dom gracza, szkoła, szpital, straż, policja i sklepy z obecnej gry dostają miejsca w nowym mieście.

## 5. Co przechodzi ze starej gry
- Postacie z ruchami, zwierzęta, auta i inne modele. Wyeksportuj je z obecnej gry do plików GLB, nie rób ich od nowa.
- Dźwięki i polskie głosy.
- Zasady: jazda, kolizje, wsiadanie, upadki, policja, przepisy ruchu, praca, budowa, dom, sklepy, pogoda, pory roku.
- Fabuła i misje, umiejętności, ekipa, dzielnice, szkoły, rozrywka i sekrety z wersji 5.0.
- Rysunki dzieci zamieniane w modele i zasady gry pisane na kartce.
- Gra razem z kodem pokoju.
- Zapis: przenosi się plikiem ze starej gry: monety, domy, auta, ubrania, znajomi, postęp.

## 6. Czego nie wolno
- Żadnych plików, map, logo, nazw ani postaci z GTA i innych gier. Zdjęcia pokazują nastrój, a nie rzeczy do skopiowania. Szyldy i marki są wymyślone.
- Tylko własne modele i tekstury albo wolne licencje (najlepiej CC0). Każdą obcą rzecz wpisz do `ZASOBY.md`.
- Zwykła gra jest dla dzieci: bez broni, walki, krwi i kasyn. Tryb 18+ jest osobny, wyłączony na starcie, z PIN-em i samymi dorosłymi.
- Nie kasuj i nie psuj wersji 5.0. Do testów użyj osobnej nazwy aplikacji, żeby obie wersje mogły być na telefonie obok siebie.
- Klucza podpisu i hasła nigdy nie wysyłaj do repozytorium.

## 7. Sterowanie
- Najważniejszy jest telefon w poziomie. Pieszo: gałka z prawej. W aucie: skręt z lewej, gaz i hamulec z prawej. Do wyboru w ustawieniach.
- Przyciski nie zasłaniają środka ani siebie nawzajem. Działa też pion, klawiatura z myszą i pad.
- Napisy w lewym górnym rogu, mapa w prawym górnym.

## 8. Etapy
Każdy etap kończy się grywalną wersją na telefon.

1. **Pierwsza część (gotowa, wersja 0.1):** fragment miasta nad morzem, bajkowa postać, chodzenie, bieg, skok, jedno i więcej aut do prowadzenia, ruch uliczny, przechodnie, doba z zachodem i nocą, sterowanie dotykiem.
2. **Żywe miasto (gotowe, wersja 0.2):** kamera i sterowanie w stylu San Andreas, wnętrza, prace, sklepy, wyścigi, zwierzęta, rowery i łodzie, farma i obozowisko, radio.
3. **Życie:** mieszkańcy z planem dnia, policja i przepisy, wczytywanie kawałkami, więcej głosów, przeniesienie starego zapisu.
4. **Fabuła:** wszystkie misje, ekipa, dzielnice, szkoły, umiejętności.
5. **Reszta:** krainy bajkowe, budowa, rysunki dzieci, gra razem, tryb 18+.
6. **Zamiana:** nowa wersja zastępuje starą na telefonie, komputerze i stronie.

## 9. Kiedy etap jest gotowy
- Zrzut z gry położony obok zdjęcia ma ten sam nastrój: światło, mgłę, kolory, palmy i wodę.
- Wszystko naprawdę działa, bez atrap. Nikt nie przenika przez ściany, auta ani ziemię.
- Zagrałeś sam, sprawdziłeś każdą porę dnia i naprawiłeś znalezione błędy.
- Powstał plik na Androida i na Windows, a liczba klatek jest zmierzona.
- Na końcu piszesz krótko, co działa, czego jeszcze nie ma i czego nie dało się sprawdzić.
