#!/bin/bash
# zr.sh kolumny tryb styl scena nazwa W H zrzuty... : scena + arkusz (tylko gdy się udała)
cd /tmp/claude-0/s/969030545292/scratchpad/t; k=$1 T=$2 s=$3 sc=$4 n=$5 W=$6 H=$7; shift 7; rm -f s_${n}_*.jpg; export D=/tmp/claude-0/s/969030545292/scratchpad/three; timeout ${TT:-70} node sc.js $T $s $sc $n $W $H 2>&1 | head -${GL:-8} | cut -c1-${CW:-900}
f=(); for a in "$@"; do [ -f s_${n}_$a.jpg ] && f+=(s_${n}_$a.jpg); done; [ ${#f[@]} -gt 0 ] && python3 ../skl.py sk_$n.jpg $k "${f[@]}" && echo "arkusz t/sk_$n.jpg"
