#!/usr/bin/env python3
"""Składa grę do katalogu dla strony, która przyjmuje najwyżej 512 plików.

Kolejne skrypty z index.html łączy w kilka plików paczka-N.js (w tej samej kolejności) i pomija pliki
sklepu i narzędzi. Użycie: python3 narzedzia-tworcy/strona.py KATALOG
"""
import os, re, shutil, subprocess, sys

wy = os.path.abspath(sys.argv[1])
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if os.path.exists(wy) and os.listdir(wy):
    sys.exit('Katalog nie jest pusty: ' + wy)
os.makedirs(wy, exist_ok=True)
BEZ = re.compile(r'^(pc|android|narzedzia-tworcy|sklep)/|\.md$|^\.|^PROJECT_MANIFEST|^ikony/(ikona|maska)-512|^manifest\.webmanifest$|^prywatnosc\.html$')
pliki = [f for f in subprocess.run(['git', 'ls-files'], capture_output=True, text=True).stdout.split('\n') if f and not BEZ.search(f)]
html = open('index.html', encoding='utf-8').read()
wziete, nr = set(), 0


def paczka(m):
    global nr
    s = re.findall(r'src="([^"]+)"', m.group(0))
    if len(s) < 2:
        return m.group(0)
    nr += 1
    wziete.update(s)
    with open(f'{wy}/paczka-{nr}.js', 'w', encoding='utf-8') as f:
        for p in s:
            f.write(f';\n// ---- {p}\n' + open(p, encoding='utf-8').read().rstrip() + '\n')
    return f'<script src="paczka-{nr}.js"></script>'


html = re.sub(r'(?:<script src="(?!lib/|http)[^"]+"></script>\s*)+', paczka, html)
for f in pliki:
    if f in wziete or f == 'index.html':
        continue
    os.makedirs(os.path.dirname(f'{wy}/{f}'), exist_ok=True)
    shutil.copyfile(f, f'{wy}/{f}')
open(f'{wy}/index.html', 'w', encoding='utf-8').write(html)
ile = sum(len(p) for _, _, p in os.walk(wy))
print('plików', ile, 'paczek', nr, 'połączone skrypty', len(wziete))
if ile > 512:
    sys.exit('Za dużo plików')
