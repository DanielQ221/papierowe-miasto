# multi.sh "skrypt args" …: do 4 naraz
i=0; for c in "$@"; do i=$((i+1)); (timeout 58 node $c 2>&1 | awk '!a[$0]++' | cut -c1-600 | head -${LIN:-16} > mu_$i.txt; echo "kod ${PIPESTATUS[0]}" >> mu_$i.txt) & done; wait; i=0; for c in "$@"; do i=$((i+1)); echo "== $c"; cat mu_$i.txt; done
