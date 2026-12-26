#!/bin/bash
# g.sh port < skrypt
curl -s --noproxy '*' --data-binary @- "http://127.0.0.1:$1/"
