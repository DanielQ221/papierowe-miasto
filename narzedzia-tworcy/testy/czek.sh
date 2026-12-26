#!/bin/bash
# czeka, aż serwer testowy odpowie
for i in $(seq 40); do curl -s --noproxy '*' -o /dev/null http://127.0.0.1:$1/ --data-binary 'out(1)' && exit 0; sleep 1; done; exit 1
