#!/bin/bash
# całość: łaty -> pieczenie -> eksport -> pakowanie -> pliki gry (ok. 40 s)
P=${ROB:?podaj folder roboczy}; cd $P/gen; ./od_nowa.sh || exit 1; N=14 ./piecz.sh | grep -i "error\|at:\|drzewa\|kolizje\|zapis"; N=3 ./piecz.sh $P/gen/eksport.gd | grep -i "error\|siatki"
(python3 siatki.py wyj out > siatki.log 2>&1; grep "bin\|rror" siatki.log) & python3 wysokosci.py wyj out; wait; python3 dane.py wyj godot out && cp out/* ${GRA:?podaj folder gry}/ventura/
