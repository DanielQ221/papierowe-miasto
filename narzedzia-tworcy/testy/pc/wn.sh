#!/bin/bash
# wn.sh limit polecenie…: wine w czystym środowisku i z ekranem
L=$1; shift; cd ${ROB:-/tmp}/pc; env -i HOME=${ROB:-/tmp}/pc/wdom PATH=/usr/bin:/bin:/usr/local/bin WINEPREFIX=${ROB:-/tmp}/pc/wp LANG=C.UTF-8 WINEDEBUG=-all WINEDLLOVERRIDES="mscoree,mshtml=" timeout $L xvfb-run -a -s "-screen 0 1280x720x24" "$@"
