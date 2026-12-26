# par.sh skrypt arg1 arg2 … : równolegle, wynik bez powtórek
s=$1; shift; for m in "$@"; do (timeout 58 node $s $m 2>&1 | awk '!a[$0]++' | cut -c1-700 | head -14 > re_${s%.js}_${m// /_}.txt) & done; wait; for m in "$@"; do echo "== $m"; cat "re_${s%.js}_${m// /_}.txt"; done
