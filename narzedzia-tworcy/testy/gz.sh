#!/bin/bash
# gz.sh port: przeładuj grę na nowym kodzie i wejdź do świata
{ cat pre.txt; echo 'await p.reload();await graj();out(await stan());'; } | ./g.sh $1
