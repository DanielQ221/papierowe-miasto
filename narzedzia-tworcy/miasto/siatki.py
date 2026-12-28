# Składa surowy zapis z Godota w małe pliki dla gry: ventura/miasto.bin + miasto.json, wysokosci.bin, rosliny, bryły, dane ulic, obrazki
import json, sys, zlib, numpy as np, math
from PIL import Image
S = sys.argv[1] + '/'; W = sys.argv[2] + '/'   # python3 siatki.py <surowe dane> <wyjście>
R = json.load(open(S + 'surowe.json')); B = np.memmap(S + 'surowe.bin', dtype=np.uint8, mode='r')
def a(q, t, k): return np.frombuffer(B[q[0]:q[0] + q[1]].tobytes(), dtype=t).reshape(-1, k).copy()
SK = dict(tynk=.3, tynk2=.3, cegla=.42, dachowka=.34, chodnik=.3, beton=.33, deski=.4, palma=.7, papa=.3, kamien=.36, kora=.5, dachpl=.12)
LAY = ['gladki', 'metal', 'neon', 'basen', 'tynk', 'cegla', 'dachowka', 'chodnik', 'beton', 'dachpl', 'deski', 'palma', 'kamien', 'kora', 'gora']   # numer w wierzchołku
SH = lambda m: {'okno': 'O', 'wieza': 'W', 'szyld': 'Z', 'droga': 'D', 'teren': 'T', 'szklo': 'S'}.get(m, 'M')

def wczytaj(d):
    m = d['m']; o = dict(m=m, v=a(d['v'], '<f4', 3).astype(np.float64), n=a(d['n'], '<f4', 3), i=a(d['i'], '<i4', 3))
    o['c'] = a(d['c'], '<f4', 4) if 'c' in d else np.ones((len(o['v']), 4), np.float32); o['u'] = a(d['u'], '<f4', 2).astype(np.float64) if 'u' in d else np.zeros((len(o['v']), 2)); o['u2'] = a(d['u2'], '<f4', 2) if 'u2' in d else np.zeros((len(o['v']), 2), np.float32)
    if m in SK: o['u'] *= SK[m]
    if SH(m) == 'M' and m not in SK and m != 'lisc': o['u'][:] = 0
    o['l'] = np.full(len(o['v']), LAY.index(m) if m in LAY else 0, np.int16); return o
def zlacz(L):
    o = {}; k = 0; I = []
    for q in L: I.append(q['i'] + k); k += len(q['v'])
    for n in ['v', 'n', 'c', 'u', 'u2', 'l']: o[n] = np.concatenate([q[n] for q in L])
    o['i'] = np.concatenate(I); return o
def wytnij(o, maska):   # tylko trójkąty z maski, bez nieużywanych wierzchołków
    i = o['i'][maska]; u, inv = np.unique(i.reshape(-1), return_inverse=True); q = {n: o[n][u] for n in ['v', 'n', 'c', 'u', 'u2', 'l']}; q['i'] = inv.reshape(-1, 3).astype(np.int32); return q
def uloz_uv(o):   # przesuwa obrazek na każdej ścianie o całe powtórzenia, żeby liczby były małe
    n = len(o['v']); r = np.arange(n); i = o['i']
    for _ in range(60):
        m = r[i].min(1); r2 = r.copy(); np.minimum.at(r2, i.reshape(-1), np.repeat(m, 3)); r2 = r2[r2]
        if (r2 == r).all(): break
        r = r2
    mn = np.full((n, 2), 1e9); np.minimum.at(mn, r, o['u']); o['u'] = o['u'] - np.floor(mn[r])
def oczysc(o):   # te same wierzchołki zapisane raz
    K = np.concatenate([np.round(o['v'] * 1000), np.round(o['n'] * 100), np.round(o['c'] * 255), np.round(o['u'] * 1000), np.round(o['u2'] * 1000), o['l'][:, None]], 1).astype(np.int64); _, f, inv = np.unique(K, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); ord_ = np.argsort(f); poz = np.empty_like(ord_); poz[ord_] = np.arange(len(ord_)); q = {n: o[n][f[ord_]] for n in ['v', 'n', 'c', 'u', 'u2', 'l']}; i = poz[inv][o['i']]; q['i'] = i[(i[:, 0] != i[:, 1]) & (i[:, 1] != i[:, 2]) & (i[:, 0] != i[:, 2])]; return q

BUF = bytearray(); SPIS = []; PLIK = []   # PLIK: gotowe, osobno ściśnięte kawałki bliskich detali [początek, długość]
def delta(x): x = x.astype(np.int64); d = np.diff(x, prepend=0); return d
def zygz(d): return ((d << 1) ^ (d >> 63))
def strumien(x, bajty):   # różnice kolejnych liczb, bajty osobno: dobrze się ściskają
    if bajty == 1: return (delta(x) & 255).astype(np.uint8).tobytes()
    z = zygz(delta(x)); return b''.join(((z >> (8 * b)) & 255).astype(np.uint8).tobytes() for b in range(bajty))
def kierunek(o):   # trójkąty przodem w stronę, w którą patrzą ich normalne (przeciwnie do wskazówek zegara)
    v = o['v'][o['i']]; g = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]); zle = (g * o['n'][o['i']].sum(1)).sum(1) < 0; o['i'][zle] = o['i'][zle][:, [0, 2, 1]]
def dodaj(o, meta):
    kierunek(o)
    if not len(o['i']): return
    mn = o['v'].min(0); mx = o['v'].max(0); sr = (mn + mx) / 2; r = max((mx - mn).max() / 2, .5); q = r / 32000; p = np.round((o['v'] - sr) / q).astype(np.int64); g = np.round(o['n'] * 127).astype(np.int64); c = np.round(np.clip(o['c'], 0, 1) * 255).astype(np.int64)
    s = meta['s']; e = dict(meta, nv=len(p), ni=int(o['i'].size), o=[round(float(x), 4) for x in sr], q=float(q), r=round(float(np.linalg.norm(o['v'] - sr, axis=1).max()), 2), b=len(BUF))
    for k in range(3): BUF.extend(strumien(p[:, k], 3))
    for k in range(3): BUF.extend(strumien(g[:, k], 1))   # modulo 256
    for k in range(4): BUF.extend(strumien(c[:, k], 1))
    if s == 'M': BUF.extend(strumien(o['l'], 1))
    if s in 'MOWZ' and np.abs(o['u']).max() > 0:
        uq = max(np.abs(o['u']).max(), .01) / 32000; e['uq'] = float(uq)
        for k in range(2): BUF.extend(strumien(np.round(o['u'][:, k] / uq), 3))
    if s in 'OW':
        for k in range(2): BUF.extend(strumien(np.round(o['u2'][:, k] * 100), 2))
    if s == 'D': BUF.extend(o['u'].astype('<f4').tobytes()); BUF.extend(o['u2'].astype('<f4').tobytes())
    BUF.extend(strumien(o['i'].reshape(-1), 3)); SPIS.append(e)

# sektory: kwartały osobno, reszta w kratkach
G_ = {}
KRATKA = 110.0
for d in R['siatki']:
    p = d['p'].split('/'); g = p[0]
    if g in ('KoloMlyna', 'Gondola'): G_.setdefault((g, 'ruch', SH(d['m'])), []).append(wczytaj(d)); continue
    if len(p) > 1 and p[1] == 'cien': continue
    w = 'A'
    if g == 'TerenD': g = 'Teren'; w = 'D'
    if g.startswith('Blok') or g in ('Nabrzeze', 'Okolice'): w = {'stale': 'A', 'blisko': 'B', 'daleko': 'D', 'szyldy': 'S', 'zdala': 'E'}.get(p[1].rstrip('0123456789'), 'A')
    if g == 'Sygnalizacja': w = 'S'
    o = wczytaj(d); s = SH(d['m'])
    if g.startswith('Blok'): G_.setdefault((g, w, s), []).append(o); continue
    if g == 'Oddal': G_.setdefault((g, 'dal', s), []).append(o); continue
    kr = 200.0 if g == 'Teren' else KRATKA; sr = o['v'][o['i']].mean(1); k = np.floor((sr[:, [0, 2]] + (0 if g == 'Teren' else 330)) / kr).astype(int); kk = k[:, 0] * 1000 + k[:, 1]
    for u in np.unique(kk): G_.setdefault((('T' if g == 'Teren' else 'K') + str(u), w if g != 'Okolice' else w, s), []).append(wytnij(o, kk == u))
raz = {}; BLI = {}; GL = BUF
def blisko(g):   # bliskie detale jednego kwartału: jeden strumień zlib, wczytywany dopiero w pobliżu gracza
    global BUF; b = BLI.setdefault(g, bytearray()); BUF = b
for (g, w, s), L in sorted(G_.items()):
    BUF = GL
    if w == 'B': blisko(g)
    o = zlacz(L)
    if s in 'M': uloz_uv(o)
    o = oczysc(o)
    if s == 'T':   # ziemia: bez pionowych fartuchów głębiej niż trzeba
        pass
    dodaj(o, dict(g=g, w=w, s=s)); BUF = GL; raz[(w, s)] = raz.get((w, s), 0) + len(o['i'])
print('trojkaty', {str(k): v for k, v in sorted(raz.items())}, 'siatek', len(SPIS))
# rośliny: wzory (bliskie i dalekie) w jednej siatce na gatunek
UV = {}
for k, ws in R['wzory'].items():
    L = []
    for d in ws:
        o = wczytaj(d); m = d['m']; o['l'][:] = {'lisc': 1, 'kora': 2, 'palma': 3, 'gladki': 4}[m]; L.append(o)
    o = zlacz(L); o = oczysc(o); kierunek(o); mn = o['v'].min(0); mx = o['v'].max(0); q = max(np.abs(o['v']).max(), .1) / 32000; uq = max(np.abs(o['u']).max(), 1) / 32000
    e = dict(g='ROS', w=k, s='R', nv=len(o['v']), ni=int(o['i'].size), o=[0, 0, 0], q=float(q), uq=float(uq), r=round(float(np.linalg.norm(o['v'], axis=1).max()), 2), b=len(BUF), h=round(float(mx[1]), 2))
    p = np.round(o['v'] / q).astype(np.int64); n_ = np.round(o['n'] * 127).astype(np.int64); c = np.round(np.clip(o['c'], 0, 1) * 255).astype(np.int64)
    for j in range(3): BUF.extend(strumien(p[:, j], 3))
    for j in range(3): BUF.extend(strumien(n_[:, j], 1))
    for j in range(4): BUF.extend(strumien(c[:, j], 1))
    BUF.extend(strumien(o['l'], 1))
    for j in range(2): BUF.extend(strumien(np.round(o['u'][:, j] / uq), 3))
    BUF.extend(strumien(o['i'].reshape(-1), 3)); SPIS.append(e); print(k, e['nv'], e['ni'] // 3)
# sadzonki: gatunek -> [x, y, z, obrót, wielkość, kolor]
ros = {}
for g, L in R['rosliny']: ros.setdefault(g, []).extend(L)
SAD = {}
for g, L in ros.items():
    A = np.array(L, np.float64); A = A[np.lexsort((np.floor(A[:, 2] / 40), np.floor(A[:, 0] / 40)))]; SAD[g] = [len(A), len(BUF)]; BUF.extend(strumien(np.round(A[:, 0] * 50), 3)); BUF.extend(strumien(np.round(A[:, 1] * 50), 3)); BUF.extend(strumien(np.round(A[:, 2] * 50), 3)); BUF.extend(strumien(np.round(A[:, 3] * 40), 1)); BUF.extend(strumien(np.round(A[:, 4] * 50), 1))
    for j in range(5, 8): BUF.extend(strumien(np.round(np.clip(A[:, j], 0, 1.27) * 200), 1))
KB = bytearray(); bl = {}
for g, b in BLI.items(): q = zlib.compress(bytes(b), 9); bl[g] = [len(KB), len(q)]; KB.extend(q)
open(W + 'blisko.bin', 'wb').write(KB); print('blisko.bin', len(KB), 'kawałków', len(bl), 'surowe', sum(map(len, BLI.values())))
print('surowe', len(BUF)); Z = zlib.compress(bytes(BUF), 9); open(W + 'miasto.bin', 'wb').write(Z); print('miasto.bin', len(Z))

json.dump(dict(spis=SPIS, sadz=SAD, warstwy=LAY, bliskie=bl), open(S + 'spis.json', 'w'))
