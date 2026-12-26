for a in "$@"; do set -- $a; (ARG=$3 timeout 58 node sc.js $1 $2 pomiar.js+npc1.js n_$$ 2>&1 | head -${LIN:-26} | sed "s|^|[$1 $3] |") & done; wait 2>/dev/null
