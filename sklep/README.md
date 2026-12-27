# LITTLE CITY: SAN VENTURA w Sklepie Play

W tym katalogu jest wszystko do strony gry w sklepie. Plik `.aab` do wysłania powstaje poleceniem `gradle -Pdzieci :app:bundleRelease` w katalogu `android`. To wydanie dla dzieci: nie ma w nim trybu 18+.

**Nie wysyłaj do sklepu pliku z trybem 18+ jako gry dla dzieci.** Wydanie pełne (bez `-Pdzieci`) ma broń i krew. Gdyby miało trafić do sklepu, trzeba zaznaczyć to w ankiecie o treści, przyjąć ocenę dla dorosłych i nie wybierać dzieci w grupie docelowej. Najlepiej wydać je wtedy jako osobną aplikację.

| Pole w Play Console | Co wpisać lub wgrać |
| --- | --- |
| Nazwa | LITTLE CITY: SAN VENTURA |
| Krótki opis | Słoneczne miasto nad morzem, auta i twoje rysunki w otwartym świecie 3D. |
| Ikona | `ikona-512.png` |
| Grafika główna | `grafika-1024x500.png` |
| Zrzuty ekranu telefonu | `zrzut-1.png` … `zrzut-8.png` |
| Polityka prywatności | https://danielq221.github.io/papierowe-miasto/prywatnosc.html |
| Kategoria | Gra → Symulacje |

## Pełny opis

Witaj w San Venturze, słonecznym mieście nad morzem! Jeździj, pracuj, buduj dom i zapraszaj do świata własne rysunki.

• Narysuj zwierzaka, auto albo potwora na ekranie lub na kartce, a stanie w świecie jako model 3D.
• Zwiedzaj miasto i kolejne krainy bez końca: Krainę Czarów, Cukierkowo, zamek, dżunglę, śnieg i pustynię.
• Jeździj autem, jeepem, autobusem, motocyklem i rowerem. Lataj śmigłowcem i skacz ze spadochronem.
• Uważaj na drodze! Auta mają prawdziwą fizykę: blacha się gnie, motocykl się przewraca, a w warsztacie wszystko naprawisz.
• Podziwiaj świat: prawdziwe światło, góry, chmury i woda z odbiciami. Możesz też włączyć styl bajkowy, rysunkowy albo pluszowy.
• Posłuchaj mieszkańców: sto różnych polskich głosów.
• Ugaś pożar wodą z węża i patrz, jak rosną bloki na wielkich budowach.
• Zjedź z asfaltu: drogi polne, piasek, śnieg i błoto prowadzą się inaczej, a koła zostawiają ślady.
• Kup auto i zmień je po swojemu: lakier, felgi, spojler, neon i nitro.
• Zbuduj dom z pustaków i cegieł, od fundamentu po dach.
• Weź łopatę i kop, gdzie chcesz. Beton rozkujesz młotem udarowym!
• Usiądź za sterami koparki i wywrotki na placu budowy.
• Przebierz się do pracy: kask, czapka kucharza albo strój strażaka.
• Pogadaj z mieszkańcami i pomóż im w małych sprawach.
• Wybierz porę roku: wiosnę, lato, jesień albo zimę.
• Pomagaj, gdy coś się dzieje: zgubiony piesek, stłuczka, drzewo na drodze.
• Urządź własny dom: meble, lampy, dywany, szafa z ubraniami i lodówka pełna jedzenia.
• Gotuj, łów ryby, załóż ogródek i zaprzyjaźnij się z mieszkańcami.
• Pracuj, zbieraj monety i kupuj ubrania, meble i pojazdy.
• Ucz się polskich znaków i przepisów: pasy, światła, pierwszeństwo i egzamin.
• Graj razem ze znajomymi po wpisaniu kodu pokoju.

Bez reklam. Bez zakupów za prawdziwe pieniądze. Bez zakładania konta. Działa bez internetu (oprócz wspólnej gry).

## Odpowiedzi w formularzach

- **Reklamy:** nie. **Zakupy w aplikacji:** nie. **Logowanie:** nie jest potrzebne.
- **Bezpieczeństwo danych:** gra nie ma własnego serwera, reklam ani statystyk. W „Graj razem” pseudonim, wygląd i położenie postaci idą do innych urządzeń w pokoju, szyfrowanym połączeniem i tylko po wpisaniu kodu.
- **Ocena treści** (wydanie dla dzieci)**:** łagodne, rysunkowe potrącenia i upadki bez krwi. Jest policja, pościgi i kradzieże aut (można je wyłączyć w ustawieniach). Nie ma broni, hazardu, alkoholu ani straszenia. Gracze widzą pseudonimy innych i gotowe zdania, nie ma pisania wiadomości.
- **Grupa docelowa:** jeśli zaznaczysz dzieci, obowiązują też zasady programu dla rodzin.

## Nowa wersja

1. W `android/app/build.gradle` zwiększ `versionCode` o 1 i zmień `versionName`.
2. Zbuduj plik `.aab` (z `-Pdzieci`) podpisany tym samym kluczem (`android/klucz.properties` i plik `.jks` nie są w repozytorium).
3. W Play Console: Wydania → Utwórz nową wersję.
