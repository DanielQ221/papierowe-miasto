# runp.sh "tryb styl x,z[,licz,ziarno]" … : test chodzenia równolegle
for a in "$@"; do set -- $a; (ARG=$3 timeout 58 node sc.js $1 $2 pomiar.js+prz1.js p_$$_$3 2>&1 | head -${LIN:-14} | sed "s|^|[$1 $3] |") & done; wait 2>/dev/null
