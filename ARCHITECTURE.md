# Architektura

Jak zbudowana jest gra i gdzie czego szukać. Opis silnika z przykładami dodawania nowych rzeczy jest w `SILNIK.md`.

## Zasady

- **Zwykłe pliki, bez budowania.** `index.html` wczytuje po kolei skrypty klasyczne (nie moduły). Każdy plik tworzy jedną stałą globalną, na przykład `Policja` albo `Dzwiek`. Kolejność w `index.html` ma znaczenie.
- **Jedna biblioteka 3D:** Three.js r188 z `lib/three.min.js` (WebGL 2). To własna paczka tylko z potrzebnymi częściami, składa ją `narzedzia-tworcy/three.mjs`. Gdy kod użyje nowej klasy `THREE`, trzeba ją dopisać na liście w tym pliku i zbudować paczkę ponownie. Kolory i siłę świateł do nowej biblioteki dopasowuje `trzy.js`. Gra razem poza artefaktem używa `lib/peerjs.min.js`. Nic nie pobiera się z sieci.
- **Wszystkie modele powstają w kodzie**, a dźwięki poza głosami tworzy WebAudio.
- **Jeden kod na wszystkie platformy.** Aplikacja i program na komputer wczytują te same pliki co strona.
- Nazwy w kodzie są po polsku. Kod jest gęsty: długie linie z krótkimi zmiennymi lokalnymi i komentarzem na początku pliku.

## Przebieg klatki

`game.js` prowadzi pętlę. W każdej klatce:

1. sterowanie (klawisze, dotyk, pad) ustawia zamiar gracza,
2. `Silnik` wykonuje stały krok fizyki dla pojazdów, ragdolli i przedmiotów,
3. moduły dostają `tick(dt)`: ulica, policja, zdarzenia, życie, zwierzęta, tryb 18+,
4. `World.update` dobudowuje i zwalnia kwadraty świata po 224 m,
5. `silnik/scena.js` wybiera stopnie szczegółów i sprząta pamięć,
6. kamera (zza pleców albo `oczy()` z głowy postaci), a potem rysowanie z ustawieniami z `Jakosc`.

Moduły dostają wspólny obiekt `api` z `game.js` (w testach `window.gra.api`): gracza `you`, scenę `S`, listy `npcs`, `traffic`, `rides`, funkcje `push`, `pose`, `person`, `say`.

## Warstwy

### Uruchomienie i ekran
| Plik | Zadanie |
| --- | --- |
| `index.html`, `ekran.css` | okna, przyciski i wygląd |
| `dorosli.js` | wybór trybu, PIN, przedrostek zapisu `Dorosli.PRE`, stałe `TRYB18`, `REAL`, `PLUSZ` |
| `jakosc.js` | tryby grafiki, automatyczny dobór, ustawienia zaawansowane |
| `view.js` | rozmiar, obrót, pełny ekran, mysz |
| `game.js` | pętla, sterowanie, kamera, zadania, ustawienia, wsiadanie do gry |

### Silnik (`silnik/`)
| Plik | Zadanie |
| --- | --- |
| `rdzen.js` | stały krok, systemy, zdarzenia |
| `kolizje.js`, `bryly.js` | teren, rampy, obrysy rzeczy, prostokąty pojazdów |
| `pojazdy.js` | masa, zawieszenie, napęd, dane każdego rodzaju (`DANE`) |
| `zderzenia.js`, `zniszczenia.js`, `rozpad.js` | zderzenia z masą, blacha, przewracane i pękające rzeczy |
| `nawierzchnie.js`, `droga.js` | przyczepność pod kołem, omijanie przeszkód |
| `ragdoll.js`, `animacje.js` | upadek z granicami stawów, wstawanie, mieszanie ruchu |
| `rzeczy.js`, `place.js`, `tasma.js` | przedmioty, ich rozmieszczenie, taśma i wiatr |
| `scena.js` | sektory, stopnie szczegółów, zwalnianie siatek |
| `skora.js` | gładka skóra ludzi i zwierząt z brył „mięśni” |
| `podglad.js` | podgląd dla twórcy: adres z `?silnik` |

### Modele i świat
| Plik | Zadanie |
| --- | --- |
| `grafika.js`, `tex.js`, `tex/` | światło, niebo, materiały, tekstury |
| `obraz.js` | efekty obrazu na mocnym sprzęcie: poświata, odbicia, cienie w zakamarkach. Poziom z `Jakosc.q.post` |
| `codzienne.js` | role i codzienne czynności przechodniów San Ventury, przedmioty w dłoniach, parasole |
| `chod.js`, `kroki.js` | ruch ludzi z krokiem dopasowanym do prędkości, stawy skokowe, odgłosy kroków |
| `wnetrza.js` | meble i towary sklepów, plany pomieszczeń |
| `misje.js` | drugi rozdział fabuły i dekoracje festiwalu w parku |
| `nowe.js` | wspólna podstawa modułów 5.0: `Nowe.dodaj(id, { init, tick, nearby, pins, … })`, zapis w `Life.d.n5`, chwilowa kamera |
| `umiejetnosci.js`, `zatoka.js` | umiejętności, wspinanie, nurkowanie; woda i dno zatoki |
| `flota.js`, `pociag.js` | łodzie, samolot i quad; tor, stacje, przejazdy i pociągi |
| `trasy.js`, `szkoly.js` | trasy z bramkami i szkoły z medalami |
| `kroki5.js`, `krainy.js`, `watki.js` | nowe kroki misji, gospodarze krain i cztery historie |
| `ekipa.js`, `dzielnice.js` | znajomi, którzy idą z graczem; odzyskiwanie dzielnic |
| `goscie.js` | postacie i zwierzęta z plików `goscie/*.bin` (Quaternius, CC0), `SPIS`, `podmien`, obóz piratów |
| `ruchy.js` | wspólne ruchy z `goscie/ruchy.bin` (Universal Animation Library, CC0) dla bajkowych postaci, nazwy `u_*` |
| `telefon.js` | `Dzwon`: rozmowy i usługi. Nazwa `Telefon` jest zajęta przez mostek Androida |
| `wypadki.js`, `kwestie.js`, `mechanik.js` | wybór po wypadku, teksty i głosy, decyzje mechanika |
| `rozum.js` | spostrzeżenia i reakcje mieszkańców, `n.steruj` przejmuje ruch osoby |
| `nies.js` | podnoszenie, noszenie, rzucanie |
| `kabina.js`, `radio.js` | wnętrza aut, zegary, stacje, własna muzyka (IndexedDB, Android, Windows) |
| `zabawy.js` | mecz (`BOISKA`, sieć: klucze `pm`, `pb`, `pg`), berek i chowany |
| `intro.js` | filmik z miasta i melodia przy wczytywaniu |
| `akcja/telefon18.js` | mecenas, Gruby i ich zlecenia, tylko 18+ |
| `rozrywka.js`, `sekrety.js` | kosz, taniec, bilard, wyścigi, fryzjer; kredki, lunety i skoki |
| `akcja/teren.js` | tylko 18+: tereny gangów |
| `models.js` | klasa `Kit` (budowanie siatek), materiały `Mat`, `human`, `rigged`, ruch postaci, pamięć modeli `memo` |
| `real.js`, `siadanie.js`, `stroj.js` | sylwetki ludzi, siadanie i leżenie, ubrania do pracy |
| `fauna.js` | zwierzęta: wymiary, chód, zachowanie |
| `cars.js`, `auta.js`, `kierowcy.js`, `maszyny.js`, `tuning.js`, `wsiadanie.js` | pojazdy, kierowcy w autach, maszyny, części, wsiadanie |
| `world.js`, `otoczenie.js`, `pory.js` | kwadraty świata, krainy, drzewa i domy, pory roku |
| `ogien.js` | ogień, dym, woda i wybuchy jednym rysowaniem |

### Życie miasta
| Plik | Zadanie |
| --- | --- |
| `city.js` | telefon w grze, praca, nieruchomości, przestępstwa i gwiazdki |
| `street.js`, `policja.js`, `poscig.js`, `interwencje.js` | potrącenia, karetka, mandaty, patrole, pościgi, pomoc policji |
| `kraksy.js`, `warsztat.js` | skutki stłuczek, paliwo, naprawy, ubezpieczenie |
| `zycie.js`, `reakcje.js`, `potracenia.js`, `drzwi.js`, `rozmowy.js` | zajęcia, reakcje, urazy, domy, rozmowy |
| `zdarzenia.js`, `plac.js`, `budowy.js`, `halda.js` | losowe sytuacje, place budowy, piasek |
| `prace.js`, `narzedzia.js`, `lopata.js`, `ziemia.js`, `buduj.js` | praca rękami, kopanie, murowanie |
| `leczenie.js` | praca lekarzy |
| `budowy-plany.js`, `budowlancy.js`, `rozmowy-budowa.js` | dane ośmiu budów, ruchy ekipy, rozmowy |
| `dostawy.js` | skład budowlany, towary, dostawy, wielkie budowy w San Venturze |
| `sceny.js` | scenki uliczne: `LISTA` (jedna funkcja na scenę), `WAGA` (jak często i w jakich godzinach), `krok` porusza osobą, `koniec` oddaje ludzi do tłumu |
| `lokale.js` | `PLAN` (wnętrza po nazwie szyldu), `GODZ` (godziny), `stan(drzwi)`, tabliczki, `FN` (czynności) |
| `auta-pl.js` | nadwozia i dane polskich aut |
| `czuwaj.js` | odebranie grafiki przez telefon i wznowienie |
| `polska.js` | miejsca polskiego życia (`SPIS`, `RODZ`), kolejki (`Kolejka`), kalendarz (`KAL`), teksty (`T`), dziury, bilety, rachunki |

### Gracz
`life.js` (potrzeby, plecak, dom), `inside.js`, `meble.js`, `dom.js` (wnętrza), `story.js` (misje), `learn.js` (przepisy, profile), `rules.js`, `scan.js`, `rysunki.js`, `art.js` (kartki i rysunki), `mapa.js`, `net.js` i `razem.js` (gra razem). Tryb Wi-Fi w aplikacji daje `Siec.java`: jeden telefon otwiera gniazdo, a zasady pokoju są te same co przez internet.

### Zasady kolizji (od 3.1)
- Bryły rzeczy powstają same z części modelu (`k.br` w `Kit`). Część z `f: 1` to drobiazg bez bryły. Gdy kształt jest zrobiony ręcznie, dopisz `k.br.push([x, z, połowa szer., połowa dł., obrót, dół, góra])`.
- Bryła niższa niż pół metra jest stopniem (`st`): człowiek na nią wchodzi, a auto o nią zahacza.
- Zwierzęta to kapsuły (`Fauna.styk`), meble to prostokąty z modelu (`bryla` w `inside.js`).
- Marsz dzieli się na kroki do 22 cm (`game.js`), dlatego cienki płot zatrzymuje także biegnącego.

### Dwa tryby, jeden wygląd (od 3.1)
`dorosli.js` trzyma wspólne ustawienia i wygląd bohatera. Osobne dla trybu 18+ są tylko klucze `przepisy`, `needs`, `crime`, `zd`, `help`, `day` oraz zapis gry. Nowe ustawienie jest wspólne samo z siebie.

### Poziomy rozgrywki (od 4.0)
- Każda liczba, którą może zmienić gracz, jest opisana raz w `poziomy.js`. Kod gry czyta `Poz.w.nazwa` (0 znaczy: wyłączone), a trudność `Poz.t`. Nie trzymaj własnej kopii.
- Nowa opcja: jeden wiersz `N` (trzy poziomy), `B` (tak lub nie) albo `W` (wybór). Ekran, wyszukiwarka, profile i eksport pokażą ją same. `sprzet: 1` chroni opcję przed zmianą zbiorczą.
- Reakcja na zmianę: `Poz.na('nazwa', f)` albo `Poz.na('*', f)`.
- Po dodaniu opcji uruchom `node narzedzia-tworcy/ustawienia.js`, żeby odświeżyć `USTAWIENIA.md`.

### Kto co wie (od 4.0)
- `Percepcja` liczy, co osoba widzi i słyszy (ściany, noc, mgła, odległość). `Wiedza` trzyma świadków, zgłoszenia i sprawy. Policja działa na podstawie sprawy, a nie prawdziwego położenia gracza.
- `Podz` to stan części aut, `Klucze` zamki i silnik, `Grunt` warstwy ziemi, `Mieszk` cechy i plan dnia, `Kasa` ceny i rachunki, `Zapisy` miejsca zapisu.

### Rzeczy w dłoniach
`dlon`, `doReki` i `wDloni` w `models.js` liczą prawdziwe miejsce dłoni z kości. Nowy przedmiot przypinaj nimi, a nie stałą odległością od tułowia.

### Dźwięk
| Plik | Zadanie |
| --- | --- |
| `sound.js` | dźwięki z WebAudio: silniki, syreny, otoczenie, muzyka |
| `glosy.js`, `glosy/` | sto głosów, dobór nagrania do osoby i sytuacji |
| `dzwiek.js` | menedżer: kto może się odezwać, przerwy, priorytety, odległość, ściany, pogłos |

### Tryb 18+ (`akcja/`)
`spis.js` wymienia pliki wczytywane dopiero po PIN-ie. `akcja.js` łączy resztę z grą i jest jedynym miejscem, które gra woła (`window.Akcja`). Dalej: `bron.js`, `walka.js`, `styl.js` (ciosy i osłony), `ludzie.js` (przeciwnicy), `chaos.js` (zdarzenia), `sklepy.js`, `zlecenia.js`, `hud.js`.

## Najważniejsze pojęcia

- **`Kit`**: lista punktów z kolorem, normalną, teksturą i kością. `geo()` daje siatkę, `dal(1)` i `dal(2)` uproszczone wersje, `cie()` siatkę cienia, `slim()` zwalnia listy robocze.
- **`memo(klucz, f)`**: model liczony raz. Mapa `kitOf` jest sprzątana przez `Silnik.scena.slownik`: czego nie widać od dwóch przeglądów (co 24 s), znika z karty graficznej. Klucze aut z kolorem są też usuwane z pamięci.
- **Odmiany lakieru**: wszystkie kolory tego samego nadwozia dzielą punkty, własna jest tylko lista barw.
- **`userData`** obiektu: `kind`, `car`, `bones`, `lod`, `len`. Człowiek ma w `u.os` swoje dane.
- **Osoba `n`**: `x, z, h, v, g, u`, stany `down` (leży), `tum` (leci), `wsi` (wsiada), `siedzi`, `trup` (tylko 18+).
- **Pojazd**: `x, z, h, v, g`, a gdy porusza nim silnik, bryła `b`. Pole `y` albo `gy` to wysokość. Po zderzeniu bywa kasowane, więc trzeba je uzupełnić.
- **Rozmiary**: 1 jednostka to 1 metr. Skala ludzi w świecie jest w stałej `LUDZ`, a we wnętrzach w `WNETRZE`.

## Jakość i płynność

`Jakosc.TRYBY` ma sześć trybów, a `Jakosc.POLA` opisuje ustawienia zaawansowane: ostrość, cienie, zasięg widzenia, rośliny, ruch uliczny, tekstury, efekty, limit klatek, wygładzanie. Tryb „Sama dobiera” rozpoznaje sprzęt i obniża albo podnosi jakość w trakcie gry.

Zasady, które trzymają płynność:
- kwadraty świata, budynki i mieszkańcy powstają po kawałku w wolnym czasie klatki,
- modele aut i shadery przygotowują się przy wczytywaniu,
- daleko używa się uproszczonych siatek, a drobiazgi się chowa,
- kierowcy w autach to nieruchome siatki, a nie szkielety,
- cienie odświeżają się rzadziej na słabych telefonach.

## Zapis

| Gdzie | Co |
| --- | --- |
| localStorage, przedrostek `pm-` | ustawienia (`set`), wygląd (`hero`), kartka z zasadami, życie i majątek (`life`), postępy, statystyki |
| localStorage, przedrostek `pm18-` | to samo dla trybu 18+ |
| localStorage `pm-18` | skrót PIN-u z solą i blokady |
| localStorage `pm-swiat`, `pm18-swiat`, `pm-profile` | poziomy rozgrywki i własne profile |
| IndexedDB | rysunki i zdjęcia; tryb 18+ ma osobną bazę |
| IndexedDB `wonderdoodle-zapisy` | miejsca zapisu i kopie (18+ osobno) |

Nowe pole w zapisie musi mieć wartość domyślną, bo stare zapisy go nie znają.

## Gra razem

W artefakcie Claude gra używa pokoju z `window.claude`. Wszędzie indziej łączy przeglądarki bezpośrednio przez PeerJS (serwer pośredniczący `0.peerjs.com`). Każdy gracz liczy własny świat i wysyła swoją pozycję, wygląd, pojazd i zniszczenia.

## Platformy

| Platforma | Jak działa |
| --- | --- |
| Przeglądarka | GitHub Pages z gałęzi `main` albo artefakt Claude |
| Android (`android/`) | WebView pod adresem `https://appassets.androidplatform.net/gra/`, pliki w aplikacji. Obiekt `window.Telefon` obsługuje obrót i ekran |
| Windows (`pc/`) | Electron pod adresem `wonderdoodle://gra/`, instalator NSIS. Obiekt `window.Komputer` zamyka grę i przełącza pełny ekran. Z sieci dopuszczony jest tylko serwer PeerJS |

Wydanie dla dzieci to ta sama gra z `data-wydanie="dzieci"` i bez folderu `akcja/`.

## Rozdzielczości

Układ sam dopasowuje się od 320 px szerokości do dużych monitorów, w pionie i w poziomie, z wycięciem na aparat i paskami systemu. Sprawdzane rozmiary: 740×360, 360×740, 1280×640, 1280×720, 1920×1080.
