#!/bin/bash
cd "$(dirname "$0")"
timeout 57 bash g.sh $1 | python3 -c "
import sys,base64
for l in sys.stdin:
    if l.startswith('IMG '):
        _,n,d=l.split(' ',2); open('gr/'+n+'.jpg','wb').write(base64.b64decode(d)); print('obraz',n)
    else: print(l,end='')
"
