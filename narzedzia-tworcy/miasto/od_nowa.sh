#!/bin/bash
# odtwarza pliki generatora z repozytorium i nakłada zmiany 6.1
P=${ROB:?podaj folder roboczy}; G=$P/gen/godot; R=${ZRODLO:?podaj folder godot z gałęzi godot}
cp $R/narzedzia/{piecz,domy,siatka}.gd $G/narzedzia/; cp $R/skrypty/teren.gd $G/skrypty/; python3 $P/gen/lata1.py $G && python3 $P/gen/lata2.py $G $P/gen/nowe.gd && python3 $P/gen/lata3.py $G
