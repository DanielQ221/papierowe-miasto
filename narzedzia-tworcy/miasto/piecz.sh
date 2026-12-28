#!/bin/bash
# piecz.sh [plik.gd] : piecze miasto w kopii generatora; wypisuje błędy
S=${ROB:?podaj folder roboczy}; cd $S/gen/godot
timeout 110 xvfb-run -a ${GODOT:-godot} --path . -s ${1:-narzedzia/piecz.gd} "${@:2}" 2>&1 | grep -v "alsa\|ALSA\|audio\|AudioDriver\|^ *at: init\|status < 0\|^$" | tail -${N:-30}
