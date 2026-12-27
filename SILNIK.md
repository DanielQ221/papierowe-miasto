# Silnik gry LITTLE CITY: SAN VENTURA

Silnik to folder `silnik/`. Liczy ruch, zderzenia, upadki i animacje. Obraz rysuje biblioteka Three.js. Kod powstał od zera na potrzeby tej gry. Wzorem był sposób działania gier z otwartym światem z epoki GTA San Andreas: dane pojazdów w jednej tabeli, świat wczytywany kwadratami, animacje jako osobne klipy. Nie ma w nim kodu ani plików z tamtej gry.

## Części

| Plik | Co robi |
| --- | --- |
| `rdzen.js` | stały krok fizyki (120 razy na sekundę), lista systemów, zdarzenia |
| `kolizje.js` | wysokość terenu, skocznie, wypychanie z przeszkód |
| `pojazdy.js` | nadwozie z masą, cztery sprężyny, opony, stłuczki, dachowanie |
| `ragdoll.js` | bezwładne ciało z 14 punktów, stawy, lądowanie |
| `animacje.js` | klipy z klatek kluczowych i płynne przejścia |
| `rzeczy.js` | kartony, pachołki, beczki, opony, piłki |
| `zniszczenia.js` | wgniecenia, odpadające części, opony i przewracanie latarni, znaków, płotów |
| `zderzenia.js` | auto uderza w auto: masa, odepchnięcie, obrót, przewracanie motocykli i rowerów |
| `nawierzchnie.js` | po czym toczy się każde koło: asfalt, ziemia, trawa, piasek, śnieg, błoto, lód |
| `bryly.js` | auta i przedmioty jako obrócone prostokąty, budynki i schody z bloków |
| `scena.js` | sektory świata, stopnie szczegółów, punkty modeli, słownik grafiki |
| `place.js` | rozstawianie skoczni i przedmiotów w świecie |
| `podglad.js` | podgląd dla twórcy |
| `droga.js` | szukanie drogi dla ludzi i pojazdów wokół przeszkód |
| `rozpad.js` | rozpadanie się przedmiotów na kawałki, siano |
| `tasma.js` | taśma ostrzegawcza i wiatr |
| `skora.js` | gładka skóra ludzi i zwierząt z brył „mięśni” |

`game.js` łączy silnik z grą w funkcji `Silnik.start({...})`: podaje wysokość terenu, przeszkody i scenę.

## Jak dodać coś nowego

**Pojazd.** Dopisz wiersz w `DANE` w `silnik/pojazdy.js`:

```js
terenowka: { masa: 2, srodek: .7, naped: '4', dol: .28, gora: .3, tlum: .3, przechyl: .4, strata: .9, bh: .6, wys: 2, szer: 2.1 },
```

`masa` w tonach, `srodek` to wysokość środka ciężkości, `naped` to `'P'` (przód), `'T'` (tył) albo `'4'`, `dol` i `gora` to skok sprężyn, `tlum` tłumienie, `przechyl` kładzenie się w zakrętach, `strata` przyczepność w poślizgu, `bh` udział przednich hamulców. Przyspieszenie, hamowanie, przyczepność i skręt są w `CARS` w `cars.js`, w polu `hd`. Tam też dodaje się wygląd auta.

**Przedmiot.** Dopisz wpis w `RODZAJE` w `silnik/rzeczy.js` (rozmiar, masa, odbicie, tarcie, wygląd), a potem postaw go w świecie:

```js
Silnik.rzeczy.dodaj('beczka', x, z);
```

**Skocznia.**

```js
Silnik.kolizje.ramp({ x, z, h: 0, w: 5, l: 10, up: 3 });
```

`h` to kierunek wjazdu w radianach, `w` szerokość, `l` długość, `up` wysokość. To sama kolizja, a deski rysuje `place.js`.

**Animacja.** Klip to same liczby: czas i obrót każdej kości.

```js
Silnik.animacje.klip('salut', { len: 1, k: { 5: [[0, 0, 0, -.1], [.3, -2.4, 0, -.4], [1, 0, 0, -.1]] } });
```

Potem `you.how = 'salut'; you.howT = T + 1;`.

**Nowy system**, na przykład wiatr:

```js
Silnik.system('wiatr', {
  krok(h) { /* fizyka, 120 razy na sekundę */ },
  klatka(dt) { /* raz na klatkę obrazu */ },
});
```

**Zdarzenia.** `Silnik.on('uderzenie', e => { ... })`. Dostępne: `uderzenie`, `ladowanie`, `podniesione`, `zgrzyt`, `stuk`.

### Scena: sektory, szczegóły i punkty modelu

`scena.js` układa obraz podobnie jak RenderWare:

- `Silnik.scena.sektory(kit, materiał, obrys)` dzieli dużą siatkę na kwadraty 56 na 56 metrów. Rysują się tylko te, które widać. Daleki sektor traci drobiazgi, obrys i cień.
- Postacie i auta mają trzy stopnie szczegółów. Zmieniają się same, gdy kamera się oddala.
- `Silnik.scena.punkt(auto.g, 'wydech')` podaje miejsce w świecie. Inne punkty: `przod`, `tyl`, `wydech2`, `dach`, `maska`, `bak`, `kolo0` do `kolo3`. Nowy punkt dopisz do `Silnik.scena.PKT`.
- `Silnik.scena.slownik` co 24 sekundy zwalnia z karty graficznej modele, których nie ma w scenie. Wspólny model wczyta się sam, gdy wróci. Obrazek albo szkielet spoza sceny można dopisać przez `wpisz(zasób)`.

### Rzecz, którą można przewrócić

Dopisz ją do tabeli `KRUCHE` w `zniszczenia.js`: nazwa, prędkość potrzebna do przewrócenia, masa, opór, cena i dźwięk. W `world.js` postaw model przez `B.put`, a gra sama zapamięta, które punkty wspólnej siatki do niego należą. `Silnik.zniszczenia.zlam` chowa te punkty i tworzy w ich miejscu przedmiot z fizyką, a `postaw` przywraca oryginał.

### Uszkodzenie auta

`Silnik.zniszczenia.uderz(r, punkt, kierunek, sila)` wgniata blachę, `napraw(r.g)` cofa wszystko, a `stan` i `odtworz` służą do zapisu. Części, które mają odpadać, oznacza się w `cars.js` w `k.cz`.

`skrzyw(r.g, w)` krzywi koło, a gra sama ściąga wtedy auto na bok.

### Zderzenie dwóch pojazdów

`Silnik.zderzenia.para(a, b)` liczy uderzenie. Lżejszy pojazd leci dalej, trafiony w róg się obraca, a stojący przestaje być przeszkodą i dostaje własne ciało z fizyką. Gdy się zatrzyma, wraca do gry przez `koniec(t)`. Silnik ogłasza `'zderzenie'` (`a`, `b`, `sila`, miejsce), `'otarcie'` i `'przewrocony'`. Skutki, czyli wgniecenia, iskry, reakcję kierowcy i motocyklistę lecącego z siodła, opisuje `kraksy.js`. Nowy rodzaj ruchomego pojazdu wystarczy dodać do listy `pojazdy.lista` w `Silnik.start`.

### Nawierzchnia

Dopisz wiersz do `T` w `silnik/nawierzchnie.js`:

```js
zwir: { n: 'żwir', chwyt: .72, opor: .08, wyb: .02, cap: 60, slad: [.3, .27, .24, .2], kurz: '#cfc8bd', ile: 1, dz: [1.8, 2], twarda: 1 },
```

`chwyt` to trzymanie opon, `opor` hamuje toczenie, `wyb` to wysokość nierówności w metrach, `slad` kolor i moc kolein, `kurz` to, co leci spod kół. Nazwę nawierzchni w danym miejscu zwraca `World.surf(x, z)`. Tabela `TEREN` mówi, jak dany pojazd radzi sobie poza asfaltem. Drogi polne układa `B.polna()` w `world.js`.

### Losowe zdarzenie

Dopisz obiekt do `LISTA` w `zdarzenia.js`. Do sprawdzenia uruchom je w konsoli: `Zdarzenia.zacznij('piesek')`.

### Kopanie w ziemi

`ziemia.js` trzyma pola wysokości. `Lopata.pole(x, z)` daje pole w danym miejscu, a `kop`, `bierz` i `syp` zwracają objętość ziemi w metrach sześciennych, więc z dołu na kopiec trafia tyle samo, ile wybrano. Zbocza osypują się same. Warstwa `T` to twardy beton albo asfalt: trzeba go skuć metodą `kuj`.

### Hałda piasku

`new Halda.Kupa(...)` w `halda.js` to siatka wysokości: łopata wybiera z niej garść, brzeg się osypuje, a wywrotka albo taczka dosypuje nowy. `Halda.Brygada` stawia przy niej robotników, którzy kopią, mieszają, wożą i wołają, gdy piasku jest za mało albo za dużo.

### Głosy

`Glosy.mow(osoba, 'temat')` odtwarza zdanie z danego tematu i zwraca jego tekst, więc napis zawsze zgadza się z tym, co słychać. Spis nagrań jest w `glosy/spis.js`: `g/` to głosy ogólne, `b/` budowa, `c/` ulica i policja, `t/` całe kwestie z rozmów.

Każdy głos przechodzi przez `dzwiek.js`. `Dzwiek.wolno` sprawdza przerwy, powtórki, ważność i odległość, a `Dzwiek.przy` ustawia dźwięk w przestrzeni. Nie odtwarzaj nagrań z pominięciem tego pliku, bo ludzie znowu zaczną mówić naraz. Uraz zgłasza się przez `Glosy.uraz`.

### Zwierzę

Gatunki są w `fauna.js`, w tabeli na początku pliku. Wymiary podaje się w metrach i ułamkach wzrostu w kłębie, a model, chód, bryła kolizji i pozy powstają z nich same. Zachowanie gatunku jest w `CH`, a rozmieszczenie w krainach w `KRAINY`. Uszycie nowego gatunku trwa kilkanaście milisekund, dlatego `Fauna.zapas` robi to po kawałku przed zbudowaniem krainy.

### Tryb jakości

Pola trybów są w `Jakosc.TRYBY`. Moduł czyta bieżące wartości z `Jakosc.q`, na przykład `Jakosc.q.zasieg`, i nie zapamiętuje ich na stałe, bo gra zmienia je w trakcie.

### Cios i osłona (tryb 18+)

Cios to wpis w `Bron.CIOSY` (`akcja/styl.js`): klatki ruchu, siła, zasięg i miejsce trafienia. Styl walki to lista ciosów w `STYLE`. Osłony stawia moduł `Zapory` w tym samym pliku: dopisz miejsce do `MIEJSCA`, a bariery, worki i skrzynie ustawią się same na wolnym terenie poza jezdnią.

### Mebel, lampa i jedzenie

Dopisz mebel do `FURN` w `meble.js`. Pole `light: [x, y, z, kolor, moc]` robi z niego lampę, `dz` dodaje drzwiczki na zawiasach, a `suf` wiesza go pod sufitem. Jedzenie i picie to wpisy w `GOODS` i `RECIPES`.

### Strój do pracy

Dopisz wygląd do `STROJE` w `stroj.js` i wywołaj `Stroj.praca('nazwa')`, gdy zaczyna się praca.

### Ogień, woda i dym

`ogien.js` rysuje wszystkie drobiny jednym poleceniem. `Ogien.nowy({ x, y, z, s, pole: [szer, wys, głęb], h })` rozpala ogień, `Ogien.struga(x, y, z, vx, vy, vz, dt)` leje wodę, która go gasi, `Ogien.wybuch(x, y, z, s)` robi wybuch, a `Ogien.dym`, `Ogien.iskry` i `Ogien.kurz` pojedyncze kłęby. `gdyZgasnie` w opisie ognia uruchamia się po ugaszeniu.

### Taśma i wiatr

`Silnik.tasma.nowa(punkty)` rozwiesza taśmę między słupkami. Sama faluje, pęka od auta i ciągnie się za nim. `Silnik.tasma.wiatr(x, z, wynik)` podaje wiatr w danym miejscu, więc mogą z niego korzystać też dym i liście.

## Podgląd

Otwórz grę z dopiskiem `?silnik` w adresie albo wpisz w konsoli `Silnik.podglad(true)`. Zobaczysz liczbę klatek, czas fizyki, sprężyny aut i punkty ragdolla.

## Szybkość

Przedmioty, które leżą, nie są liczone. Kartony i pachołki rysują się jednym wywołaniem na rodzaj. Pełną fizykę mają auto gracza i auta po stłuczce, pozostałe jadą po prostych torach.
