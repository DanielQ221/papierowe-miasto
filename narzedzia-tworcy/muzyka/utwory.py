# Utwory do radia i na ekran ładowania. Uruchom: python3 utwory.py folder [nazwa…]. Własne kompozycje;
# w „salon” są utwory z domeny publicznej (Bach, Beethoven, Pachelbel), w „dzieci” dawne melodie ludowe, wszystkie zagrane tutaj od nowa.
import sys; from synteza import *
def mel(txt):  # 'A4 1 D5 .5 - 1' -> [(nuta, długość)]
    q = txt.replace('|', ' ').split(); return [(None if a == '-' else nu(a), float(b)) for a, b in zip(q[::2], q[1::2])]
def tytul(o):
    U = Utwor(94, 34, swing=.16); G = ['Dm9', 'Gm9', 'BbM9', 'A7']; B = [('D2', 'F2', 'C2'), ('G1', 'A#1', 'F1'), ('A#1', 'D2', 'F1'), ('A1', 'C#2', 'E1')]
    for t in range(32):
        c, (b1, b2, b3) = ak(G[t % 4], 3), B[t % 4]
        for q, s, v in ((0, 1.3, .8), (1.75, .35, .5), (2.5, 1.2, .65)):
            for m in c[1:]: U.daj('ep', ep(m + 12, s * U.q, v), U.m(t, q) + int(R.integers(0, 400)))
        if t >= 2:
            for q, m, s in ((0, b1, .7), (.75, b1, .2), (1.5, b2, .4), (2, b1, .45), (2.75, b3, .25), (3, b1, .3), (3.5, b2, .22), (3.75, b3, .2)): U.daj('bas', bas(nu(m), s * U.q, .9, 480), U.m(t, q))
        if t >= 6:
            for m in c: U.daj('pad', pad(m + 12, 4 * U.q, .8, 1100), U.m(t, 0))
        if t % 2 and t >= 10:
            for q in (1.5, 1.75, 3.5): 
                for m in c[1:4]: U.daj('git', szarp(m + 12, .1, .5, .97), U.m(t, q), .35)
    U.rytm('stopa', stopa, 'x..x ..x. ..x. ...o', 4, 32); U.rytm('klask', klask, '.... x... .... x..o', 2, 32); U.rytm('hat', talerz, 'x.oo x.oo x.oo xoxo', 2, 32, .8, .25); U.rytm('hat', lambda v: talerz(v, 1), '.... .... .... ..x.', 5, 32, .7, .25); U.rytm('grz', grzech, 'oxoo oxoo oxoo oxoo', 6, 32, .8, -.35)
    A = 'A5 1.5 G5 .25 F5 .25 E5 .5 D5 1.5 | F5 1 D5 .5 A#4 1.5 A4 1 | D5 1.5 F5 .5 A5 1 C6 1 | A#5 .75 A5 .75 G5 .5 E5 2 |'; B2 = 'D6 .5 C6 .5 A5 1 - .5 F5 .5 A5 1 | A#5 1.5 A5 .25 G5 .25 F5 1 D5 1 | F5 .5 G5 .5 A5 .5 C6 .5 D6 2 | C#6 1 A5 .5 G5 .5 E5 1 - 1 |'
    L = mel(A + B2); U.daj('sol', solo(L, .8, 94, 'syn', .06, .007), U.m(8, 0), .1); U.daj('sol', solo(L, .8, 94, 'syn', .06, .007), U.m(24, 0), .1)
    for t in (16, 20):
        for k, q in enumerate(('D5 F5 A5', 'D5 G5 A#5', 'D5 F5 A5', 'C#5 E5 G5')):
            for q2 in (0, 1.5, 2.5):
                for m in q.split(): U.daj('bl', blacha(nu(m) - 12, (.9 if q2 == 0 else .3) * U.q, .6), U.m(t + k, q2), -.2)
    for t in (4, 8, 16, 24): U.daj('hat', blaszka(.8), U.m(t, 0), -.3)
    U.zapisz(o + 'tytul.mp3', dict(ep=.7, bas=.95, pad=.55, git=.35, stopa=.9, klask=.6, hat=.45, grz=.45, sol=.62, bl=.5), dict(stopa=.02, bas=.02, sol=.35, klask=.2))
def palmy(o):  # Zatoka FM: leniwy funk
    U = Utwor(98, 34, swing=.2); G = ['Am7', 'D9', 'Am7', 'E7']; r = ['A1', 'D2', 'A1', 'E2']
    for t in range(32):
        c = ak(G[t % 4], 3); b = nu(r[t % 4])
        for q, d, s in ((0, 0, .5), (.5, 12, .15), (1.25, 7, .25), (1.75, 10, .2), (2, 12, .3), (2.75, 7, .2), (3.25, 0, .3), (3.75, 3, .2)): U.daj('bas', bas(b + d, s * U.q, .9, 700), U.m(t, q))
        for q in (.5, .75, 1.75, 2.5, 3.25):
            if t >= 4:
                for m in c[1:]: U.daj('git', szarp(m + 12, .09, .7, .975, 6500), U.m(t, q), .4)
        for m in c: U.daj('org', organy(m + 12, (3.6 if t % 4 != 3 else 1.4) * U.q, .55 if t < 16 else .75), U.m(t, 0), -.3)
    U.rytm('stopa', stopa, 'x... ..x. x..o ....', 1, 32); U.rytm('wer', werbel, '.... x..o .o.. x...', 1, 32); U.rytm('hat', talerz, 'xoxo xoxo xoxo xoxo', 0, 32, .7, .2); U.rytm('kon', lambda v: konga(v, 240 if R.random() < .6 else 180), '..x. .xx. ..x. x.x.', 8, 32, .7, -.45)
    L = mel('E5 .75 G5 .25 A5 1 - .5 G5 .5 E5 .5 D5 .5 | E5 1.5 C5 .5 D5 2 | A5 .5 C6 .5 A5 .5 G5 .5 E5 .5 G5 .5 E5 1 | G#5 1 B5 1 E5 1 - 1 | C6 .75 B5 .25 A5 1 - .5 E5 .5 G5 .5 A5 .5 | F#5 1.5 E5 .5 D5 1 E5 1 | A4 .5 C5 .5 D5 .5 E5 .5 G5 .5 E5 .5 D5 .5 C5 .5 | B4 1 D5 1 E5 1.5 - .5 |')
    U.daj('sol', solo(L, .85, 98, 'sax', .03, .005), U.m(8, 0)); U.daj('sol', solo(L, .85, 98, 'sax', .03, .005), U.m(20, 0))
    U.zapisz(o + 'palmy.mp3', dict(bas=1, git=.5, org=.5, stopa=.85, wer=.6, hat=.4, kon=.45, sol=.55), dict(stopa=.02, bas=.02, sol=.3, wer=.2))
def nocna(o):  # Zatoka FM: spokojny bit do nocnej jazdy
    U = Utwor(84, 30, swing=.22); G = ['CM9', 'Em7', 'Am9', 'Fm9']; r = ['C2', 'E2', 'A1', 'F1']
    for t in range(28):
        c = ak(G[t % 4], 3); b = nu(r[t % 4])
        for q, s, v in ((0, 1.9, .75), (2.25, 1.5, .55)):
            for i, m in enumerate(c[1:]): U.daj('ep', ep(m + 12, s * U.q, v), U.m(t, q) + i * 500)
        if t >= 4:
            for q, d, s in ((0, 0, 1.4), (1.75, 0, .4), (2.5, 7, .9), (3.5, 12, .3)): U.daj('sub', sub(b + d, s * U.q, .9), U.m(t, q))
        if t >= 12:
            for m in c[1:4]: U.daj('smy', smyki(m + 24, 4 * U.q, .5), U.m(t, 0))
    U.rytm('stopa', lambda v: stopa(v, .42, 44), 'x... ..o. ..x. ....', 4, 28); U.rytm('wer', lambda v: werbel(v, 170), '.... x... .... x...', 4, 28, .9); U.rytm('hat', talerz, 'x.x. x.xo x.x. xoxx', 4, 28, .7, .3)
    L = mel('G5 1 E5 .5 D5 .5 B4 2 | - .5 D5 .5 E5 .5 G5 .5 B5 2 | A5 1 G5 .5 E5 .5 C5 2 | - .5 G#4 .5 C5 .5 D#5 .5 G5 2 |')
    for t in (8, 16, 20): U.daj('fl', solo(L, .7, 84, 'flet', .04, .006), U.m(t, 0), .15)
    U.zapisz(o + 'nocna.mp3', dict(ep=.8, sub=.95, smy=.45, stopa=.95, wer=.55, hat=.4, fl=.5), dict(stopa=.02, sub=.01, fl=.45, wer=.3), pog=.22)
def neon(o):  # Radio Neon: synthwave
    U = Utwor(112, 42); G = ['Em', 'C', 'G', 'D']; r = ['E2', 'C2', 'G1', 'D2']
    for t in range(40):
        c = ak(G[t // 2 % 4], 3); b = nu(r[t // 2 % 4])
        for k in range(8): U.daj('bas', bas(b + (12 if k % 2 else 0), .4 * U.q, .85, 620 + 500 * (t % 8) / 8), U.m(t, k / 2))
        for m in c: U.daj('pad', pad(m + 12, 4 * U.q, .9, 1500), U.m(t, 0))
        if t >= 8:
            for k in range(16): U.daj('arp', bas(c[(0, 1, 2, 1)[k % 4]] + 24 + (12 if k % 8 > 5 else 0), .16 * U.q, .5, 1500, .12), U.m(t, k / 4), .5 * (-1) ** k)
    U.rytm('stopa', stopa, 'x... x... x... x...', 4, 40); U.rytm('wer', lambda v: werbel(v, 175) , '.... x... .... x...', 8, 40); U.rytm('wer', klask, '.... x... .... x...', 8, 40, .7); U.rytm('hat', talerz, '..x. ..x. ..x. ..xo', 4, 40, .9, .2); U.sidechain('pad')
    L = mel('B5 1.5 G5 .5 E5 1 F#5 1 | G5 2 F#5 1 E5 1 | E5 1.5 G5 .5 C6 1 B5 1 | G5 3 - 1 | D6 1.5 B5 .5 G5 1 A5 1 | B5 2 A5 1 G5 1 | F#5 1.5 A5 .5 D6 1 C6 1 | A5 3 - 1 |')
    U.daj('sol', solo(L, .8, 112, 'pila', .035, .005), U.m(16, 0)); U.daj('sol', solo(L, .8, 112, 'pila', .035, .005), U.m(32, 0))
    for t in (15, 31):
        for k in range(8): U.daj('tom', tom(.9, 190 - k * 14), U.m(t, 2 + k / 4), .6 - k * .15)
    U.zapisz(o + 'neon.mp3', dict(bas=.8, pad=.7, arp=.4, stopa=.95, wer=.5, hat=.4, sol=.5, tom=.7), dict(stopa=.02, bas=.03, sol=.4, wer=.35, arp=.3))
def autostrada(o):  # Radio Neon: klubowo
    U = Utwor(124, 50); G = ['Am7', 'FM7', 'Dm7', 'Em7']; r = ['A1', 'F1', 'D2', 'E2']
    for t in range(48):
        c = ak(G[t // 2 % 4], 3); b = nu(r[t // 2 % 4]); cicho = 24 <= t < 32
        if t >= 8:
            for q in (0, .75, 1.5, 2.5, 3.25) if t % 2 else (0, .75, 1.5, 2.75):
                for m in c: U.daj('stab', akord_pila(m + 12, .22 * U.q, .9), U.m(t, q))
        if t >= 4 and not cicho:
            for q in (.5, 1.5, 2.5, 3.5): U.daj('bas', bas(b + (12 if q == 3.5 else 0), .42 * U.q, .95, 560), U.m(t, q))
        if cicho or t >= 40:
            for m in c: U.daj('pad', pad(m + 12, 4 * U.q, .9, 900 + (t % 8) * 260), U.m(t, 0))
    for a, b in ((0, 24), (32, 48)): U.rytm('stopa', stopa, 'x... x... x... x...', a, b); U.rytm('kl', klask, '.... x... .... x...', max(a, 4), b); U.rytm('hat', lambda v: talerz(v, 1), '..x. ..x. ..x. ..x.', max(a, 4), b, .8, .15); U.rytm('hat', talerz, 'oooo oooo oooo oooo', a, b, .7, -.15)
    U.sidechain('stab', sila=.5); U.sidechain('pad', sila=.55)
    L = mel('E5 .75 E5 .25 G5 .5 A5 1.5 G5 .5 E5 .5 | - .5 C5 .5 E5 .5 D5 1.5 C5 1 | F5 .75 F5 .25 A5 .5 C6 1.5 A5 .5 F5 .5 | G5 1 E5 1 B4 1 - 1 | A5 .75 G5 .25 E5 .5 D5 1.5 E5 1 | C5 .5 D5 .5 E5 .5 G5 1.5 A5 1 | D6 1 C6 .5 A5 1.5 G5 1 | E5 2.5 - 1.5 |')
    U.daj('sol', solo(L, .8, 124, 'kwad', .02, .003), U.m(16, 0)); U.daj('sol', solo(L, .7, 124, 'flet', .02, .004), U.m(24, 0)); U.daj('sol', solo(L, .8, 124, 'kwad', .02, .003), U.m(36, 0))
    U.zapisz(o + 'autostrada.mp3', dict(stab=.7, bas=.95, pad=.7, stopa=1, kl=.5, hat=.4, sol=.42), dict(stopa=.01, bas=.02, sol=.35))
def fala(o):  # Rock na Molo: surf
    U = Utwor(158, 50); F = ['Em', 'Em', 'Em', 'Em', 'Am', 'Am', 'Em', 'Em', 'B7', 'Am', 'Em', 'B7']
    for t in range(48):
        n = F[t % 12]; c = ak(n, 2); b = c[0] - (12 if c[0] > 43 else 0)
        for k, d in enumerate((0, 0, 7, 0, 10 if '7' in n else 12, 7, 0, 7)): U.daj('bas', bas(b + d, .42 * U.q, .8, 900), U.m(t, k / 2))
        for q in (0, 1, 1.5, 2.5, 3):
            for i, m in enumerate(c[:3]): U.daj('git2', szarp(m + 12, .3, .45, .99, 4800), U.m(t, q) + i * 150, -.45)
    U.rytm('stopa', stopa, 'x...x.x.', 0, 48); U.rytm('wer', werbel, '..x..x..', 0, 24); U.rytm('wer', werbel, '..xx..x.', 24, 48); U.rytm('hat', talerz, 'xxxxxxxx', 0, 48, .8, .25)
    for t in range(0, 48, 12): U.daj('hat', blaszka(1), U.m(t, 0), -.3)
    A = 'E4 .5 E4 .5 G4 .5 E4 .5 A4 .5 E4 .5 G4 .5 F#4 .5 | E4 .5 G4 .5 B4 .5 E5 .5 D5 .5 B4 .5 A4 .5 G4 .5 | E5 1 D5 .5 B4 .5 A4 1 G4 1 | E4 2 - 2 | A4 .5 A4 .5 C5 .5 A4 .5 D5 .5 A4 .5 C5 .5 B4 .5 | A4 1 E5 1 D5 .5 C5 .5 A4 1 | E5 1 D5 .5 B4 .5 A4 1 G4 1 | E4 3 - 1 | F#5 1 D#5 1 B4 1 F#5 1 | E5 1 C5 1 A4 1 E5 1 | G5 .5 F#5 .5 E5 .5 D5 .5 B4 .5 G4 .5 E4 1 | D#4 1 F#4 1 B4 2 |'
    for t0, w in ((4, 0), (24, 12)):
        p = 0
        for m, d in mel(A if t0 == 24 else A):
            if m is not None:
                for z in range(max(1, int(d * 4)) if d >= 1 else 1): U.daj('sol', szarp(m + w, (d if d < 1 else .25) * U.q, .8, .9975, 7000), U.m(t0 - 4 + 12 if t0 == 4 else t0, p + z * .25), .15)
            p += d
    U.zapisz(o + 'fala.mp3', dict(bas=.8, git2=.5, stopa=.8, wer=.6, hat=.4, sol=.85), dict(stopa=.03, bas=.03, sol=.5, wer=.25, git2=.3), pog=.2, ogon=2.2)
def gaz(o):  # Rock na Molo: gitary
    U = Utwor(132, 42); X = ['A', 'A', 'D', 'E', 'A', 'G', 'D', 'E']; Z = ['F#', 'D', 'A', 'E']; nn = lambda s: [nu(s + '2') - (12 if nu(s + '2') > 45 else 0) + q for q in (0, 7, 12)]
    for t in range(40):
        ref = 16 <= t < 24 or t >= 32; g = nn(Z[t % 4] if ref else X[t % 8]); b = g[0]
        if ref: U.daj('git', ostra(g + [g[2] + 7], 3.7 * U.q, .9), U.m(t, 0), -.45); U.daj('git', ostra([g[0], g[1], g[2] + .06], 3.7 * U.q, .9), U.m(t, 0) + 300, .45)
        else:
            for k in range(8):
                gl = k not in (0, 3, 6); U.daj('git', ostra(g, (.2 if gl else .45) * U.q, .75 if gl else 1, gl), U.m(t, k / 2), -.45); U.daj('git', ostra([q + .05 for q in g], (.2 if gl else .45) * U.q, .75 if gl else 1, gl), U.m(t, k / 2) + 260, .45)
        for k in range(8): U.daj('bas', bas(b, .42 * U.q, .85, 900), U.m(t, k / 2))
    U.rytm('stopa', stopa, 'x.o. ..x. x... ..o.', 2, 40); U.rytm('wer', werbel, '.... x... .... x...', 2, 40); U.rytm('hat', talerz, 'x.x. x.x. x.x. x.x.', 0, 40, .9, .3)
    for t in (2, 8, 16, 20, 24, 32, 36): U.daj('hat', blaszka(1.1), U.m(t, 0), -.3)
    for k in range(8): U.daj('wer', tom(.8, 200 - k * 13), U.m(15, 2 + k / 4), .5 - k * .12); U.daj('wer', tom(.8, 200 - k * 13), U.m(31, 2 + k / 4), .5 - k * .12)
    L = mel('E5 1 E5 .5 F#5 .5 A5 1.5 F#5 .5 | E5 .5 D5 .5 C#5 1 A4 2 | F#5 1 E5 .5 D5 .5 F#5 1 A5 1 | G#5 1.5 B5 .5 E5 2 |'); 
    U.daj('sol', np.tanh(solo(L, 3, 132, 'pila', .02, .006) * 1.6) * .3, U.m(8, 0)); K = mel('A5 1.5 G#5 .5 F#5 2 | F#5 1 A5 1 D6 2 | C#6 1.5 B5 .5 A5 2 | B5 1 G#5 1 E5 2 |')
    for t in (16, 20, 32, 36): U.daj('sol', np.tanh(solo(K, 3, 132, 'pila', .02, .007) * 1.6) * .3, U.m(t, 0))
    U.zapisz(o + 'gaz.mp3', dict(git=.62, bas=.75, stopa=.95, wer=.7, hat=.4, sol=.6), dict(stopa=.03, bas=.02, sol=.35, wer=.2), pog=.1)
def hamak(o):  # Radio Tropik: reggae
    U = Utwor(76, 30, swing=.1); G = ['G', 'G', 'C', 'D', 'G', 'Em', 'C', 'D']; r = {'G': 'G1', 'C': 'C2', 'D': 'D2', 'Em': 'E2'}
    for t in range(28):
        n = G[t % 8]; c = ak(n, 3); b = nu(r[n])
        for q in (1, 3):
            for m in c: U.daj('git', szarp(m + 12, .12, .9, .98, 5200), U.m(t, q), .35); U.daj('org', organy(m + 12, .2 * U.q, .8), U.m(t, q), -.3)
        for q in (.5, 1.5, 2.5, 3.5):
            for m in c: U.daj('org', organy(m + 12, .13 * U.q, .5), U.m(t, q), -.3)
        if t >= 2:
            for q, d, s in ((0, 0, .9), (1.5, 4 if n != 'Em' else 3, .4), (2, 7, .45), (2.5, 7, .4), (3, 4 if n != 'Em' else 3, .4), (3.5, 0, .4)): U.daj('bas', sub(b + d, s * U.q, .95), U.m(t, q))
    U.rytm('stopa', stopa, '.... .... x... ....', 2, 28); U.rytm('wer', lambda v: drewno(v, 900), '.... .... x... ..o.', 2, 28); U.rytm('hat', talerz, 'x.xo x.xo x.xo x.xo', 2, 28, .8, .2); U.rytm('kon', lambda v: konga(v, 260 if R.random() < .5 else 200), 'x.o. .x.o x.o. xx..', 6, 28, .7, -.4)
    L = mel('B4 .5 D5 .5 G5 1 F#5 .5 E5 .5 D5 1 | B4 1.5 A4 .5 G4 2 | E5 .5 G5 .5 C6 1 B5 .5 A5 .5 G5 1 | F#5 1.5 E5 .5 D5 2 | G5 .5 A5 .5 B5 1 D6 1 B5 1 | G5 1 F#5 .5 E5 .5 B4 2 | C5 .5 E5 .5 G5 1 A5 1 G5 1 | F#5 1 A5 1 G5 2 |')
    for t in (4, 12, 20): U.daj('sol', solo(L, .8, 76, 'harm' if t == 12 else 'flet', .03, .006), U.m(t, 0), .1)
    U.zapisz(o + 'hamak.mp3', dict(git=.7, org=.55, bas=1, stopa=.9, wer=.5, hat=.4, kon=.55, sol=.5), dict(stopa=.03, bas=.02, sol=.4), pog=.2)
def targ(o):  # Radio Tropik: latynoski
    U = Utwor(104, 42); G = ['Am', 'G', 'F', 'E7']; r = ['A1', 'G1', 'F1', 'E1']
    for t in range(40):
        c = ak(G[t % 4], 3); b = nu(r[t % 4])
        for q, w in ((0, 1), (.75, .7), (1.5, .9), (2, .6), (2.5, .8), (3, .9), (3.5, .7)):
            for i, m in enumerate(c[:3] + [c[0] + 12]): U.daj('git', szarp(m + 12, .28 * U.q, .6 * w, .992, 5600), U.m(t, q) + i * (180 if q != 2 else -120) + 600, .3)
        for q, d in ((0, 0), (1.5, 7), (2.5, 7), (3, 12)): U.daj('bas', bas(b + 12 + d - (12 if b + d > 40 else 0), .5 * U.q, .9, 600), U.m(t, q))
        if t >= 16:
            for q in (0, 1.5, 3) if t % 2 else (0,):
                for m in c[:3]: U.daj('bl', blacha(m + 24, .3 * U.q, .6), U.m(t, q), -.35)
    U.rytm('stopa', stopa, 'x... x... x... x...', 4, 40, .9); U.rytm('wer', lambda v: werbel(v, 230), '...x ..x. ...x ..x.', 4, 40, .75); U.rytm('kla', lambda v: drewno(v, 2300), 'x..x ..x. ..x. x...', 2, 40, .9, .4); U.rytm('kon', lambda v: konga(v, 250 if R.random() < .55 else 185), 'x.ox xoxo x.ox xxox', 2, 40, .8, -.4); U.rytm('grz', grzech, 'xoxo xoxo xoxo xoxo', 0, 40, .8, .2)
    A = 'A4 .5 C5 .5 E5 1 D5 .5 C5 .5 B4 .5 C5 .5 | D5 1.5 B4 .5 G4 2 | A4 .5 C5 .5 F5 1 E5 .5 D5 .5 C5 .5 D5 .5 | E5 1.5 D5 .25 C5 .25 B4 1 G#4 1 |'; B = 'A5 1 G5 .5 A5 .5 E5 1 C5 1 | D5 .5 E5 .5 F5 .5 D5 .5 B4 2 | C5 .5 F5 .5 A5 1 G5 .5 F5 .5 E5 .5 F5 .5 | E5 2 G#5 1 B5 1 |'
    for t, z, k in ((4, A + B, 'harm'), (16, B + A, 'sax'), (28, A + B + A, 'harm')): U.daj('sol', solo(mel(z), .85, 104, k, .025, .006), U.m(t, 0))
    U.zapisz(o + 'targ.mp3', dict(git=.75, bas=.85, bl=.5, stopa=.7, wer=.45, kla=.5, kon=.6, grz=.5, sol=.52), dict(stopa=.03, bas=.03, sol=.3))
BACH = '''C4 E4 G4 C5 E5|C4 D4 A4 D5 F5|B3 D4 G4 D5 F5|C4 E4 G4 C5 E5|C4 E4 A4 E5 A5|C4 D4 F#4 A4 D5|B3 D4 G4 D5 G5|B3 C4 E4 G4 C5|A3 C4 E4 G4 C5|D3 A3 D4 F#4 C5|G3 B3 D4 G4 B4|G3 A#3 E4 G4 C#5|F3 A3 D4 A4 D5|F3 G#3 D4 F4 B4|E3 G3 C4 G4 C5|E3 F3 A3 C4 F4|D3 F3 A3 C4 F4|G2 D3 G3 B3 F4|C3 E3 G3 C4 E4|C3 G3 A#3 C4 E4|F2 F3 A3 C4 E4|F#2 C3 A3 C4 D#4|G#2 F3 B3 C4 D4|G2 F3 G3 B3 D4|G2 E3 G3 C4 E4|G2 D3 G3 C4 F4|G2 D3 G3 B3 F4|G2 D#3 A3 C4 F#4|G2 E3 G3 C4 G4|G2 D3 G3 C4 F4|G2 D3 G3 B3 F4|C2 C3 G3 A#3 E4'''
def preludium(o):  # J. S. Bach, Preludium C-dur BWV 846
    U = Utwor(66, 37); X = BACH.split('|')
    for t, w in enumerate(X):
        n = [nu(q) for q in w.split()]; d = .62 + .22 * np.sin(t / len(X) * np.pi)
        for p in (0, 2):
            U.daj('f', fort(n[0], 1.95 * U.q, d), U.m(t, p)); U.daj('f', fort(n[1], 1.7 * U.q, d * .85), U.m(t, p + .25))
            for k in range(6): U.daj('f', fort(n[2 + k % 3], .5 * U.q, d * (.8 + .12 * (k % 3 == 2))), U.m(t, p + .5 + k / 4) + int(R.integers(0, 260)))
    for t, w in ((32, 'C2 C3 F3 A3 C4 F4 C4 A3 C4 A3 F3 A3 F3 D3 F3 D3'), (33, 'C2 B2 G4 B4 D5 F5 D5 B4 D5 B4 G4 B4 D4 F4 E4 D4')):
        for k, q in enumerate(w.split()): U.daj('f', fort(nu(q), (3.6 if k < 2 else .5) * U.q, .65), U.m(t, k / 4))
    for q in 'C2 C3 E4 G4 C5'.split(): U.daj('f', fort(nu(q), 3.8 * U.q, .6), U.m(34, 0))
    U.zapisz(o + 'preludium.mp3', dict(f=1), pog=.2, ogon=2.4)
def elizy(o):  # L. van Beethoven, Dla Elizy (temat)
    U = Utwor(126, 60, 3); A = 'E5 .5 D#5 .5 | E5 .5 D#5 .5 E5 .5 B4 .5 D5 .5 C5 .5 | A4 1.5 C4 .5 E4 .5 A4 .5 | B4 1.5 E4 .5 G#4 .5 B4 .5 | C5 1.5 E4 .5 E5 .5 D#5 .5 | E5 .5 D#5 .5 E5 .5 B4 .5 D5 .5 C5 .5 | A4 1.5 C4 .5 E4 .5 A4 .5 | B4 1.5 E4 .5 C5 .5 B4 .5 |'; B = ' B4 .5 C5 .5 D5 .5 | E5 2.5 G4 .5 F5 .5 E5 .5 - -1 | D5 2.5 F4 .5 E5 .5 D5 .5 - -1 | C5 2.5 E4 .5 D5 .5 C5 .5 - -1 |'
    Am, Ee, C, Gg = ['A2', 'E3', 'A3'], ['E2', 'E3', 'G#3'], ['C3', 'G3', 'C4'], ['G2', 'G3', 'B3']
    def r(tekst, p):
        for m, d in mel(tekst):
            if m is not None: U.daj('f', fort(m, max(.5, d) * U.q * 1.05, .72), U.m(0, p) + int(R.integers(0, 300)))
            p += d
        return p
    def l(ch, p):
        for k, m in enumerate(ch): U.daj('f', fort(nu(m), (1.6 - k * .4) * U.q, .5), U.m(0, p + k / 2))
    p = 2.0
    def czA(p, kon):
        p = r(A.split('|', 1)[0], p); a = p; p = r(A.split('|', 1)[1], p)
        for i, c in ((1, Am), (2, Ee), (3, Am), (5, Am), (6, Ee)): l(c, a + i * 3)
        if kon: U.daj('f', fort(69, 1.4 * U.q, .7), U.m(0, p)); l(Am, p); return p + 2
        U.daj('f', fort(69, .9 * U.q, .7), U.m(0, p)); l(Am, p); return p + 1.5
    def czB(p):
        for (a, b, c, d, e), ch in ((('E5', 'G4', 'F5', 'E5', 'D5'), C), (('D5', 'F4', 'E5', 'D5', 'C5'), Gg), (('C5', 'E4', 'D5', 'C5', 'B4'), Am)):
            U.daj('f', fort(nu(a), 1.5 * U.q, .78), U.m(0, p)); l(ch, p)
            for k, m in enumerate((b, c, d)): U.daj('f', fort(nu(m), .5 * U.q, .66), U.m(0, p + 1.5 + k / 2))
            p += 3
        for k, m in enumerate('B4 E4 E5 E4 E5 E5 E6 D#5 E5 D#5 E5 D#5'.split()): U.daj('f', fort(nu(m), .55 * U.q, .6), U.m(0, p + k / 2))
        return p + 6
    p = czA(p, 1); p = czA(p + 0, 0)
    for k, m in enumerate(('B4', 'C5', 'D5')): U.daj('f', fort(nu(m), .5 * U.q, .66), U.m(0, p + k / 2))
    p = czB(p + 1.5); p = czA(p, 0)
    for k, m in enumerate(('B4', 'C5', 'D5')): U.daj('f', fort(nu(m), .5 * U.q, .66), U.m(0, p + k / 2))
    p = czB(p + 1.5); p = czA(p, 1); U.zapisz(o + 'elizy.mp3', dict(f=1), pog=.2, ogon=2.4)
def kanon(o):  # J. Pachelbel, Kanon D-dur, własne wariacje
    U = Utwor(60, 42); C = [('D', 'D2'), ('A', 'A1'), ('Bm', 'B1'), ('F#m', 'F#1'), ('G', 'G1'), ('D', 'D2'), ('G', 'G1'), ('A', 'A1')]
    for t in range(40):
        for h in (0, 1):
            n, b = C[(t * 2 + h) % 8]; U.daj('b', smyki(nu(b) + 12, 2 * U.q, .8), U.m(t, h * 2)); c = ak(n, 4)
            for k, i in enumerate((0, 1, 2, 1)): U.daj('h', szarp(c[i], .9, .5, .9965, 4200), U.m(t, h * 2 + k / 2), .3)
            if t >= 24:
                for m in c: U.daj('b', smyki(m, 2 * U.q, .28), U.m(t, h * 2))
    V = ['F#5 2 E5 2 D5 2 C#5 2 B4 2 A4 2 B4 2 C#5 2', 'D5 2 C#5 2 B4 2 A4 2 G4 2 F#4 2 G4 2 E4 2', 'D5 1 F#5 1 A5 1 G5 1 F#5 1 D5 1 F#5 1 E5 1 D5 1 B4 1 D5 1 A5 1 G5 1 B5 1 A5 1 G5 1', 'F#5 .5 D5 .5 E5 .5 F#5 .5 E5 .5 C#5 .5 D5 .5 E5 .5 D5 .5 B4 .5 C#5 .5 D5 .5 C#5 .5 A4 .5 B4 .5 C#5 .5 B4 .5 G4 .5 A4 .5 B4 .5 A4 .5 F#4 .5 G4 .5 A4 .5 B4 .5 G4 .5 B4 .5 D5 .5 C#5 .5 A4 .5 B4 .5 C#5 .5', 'A5 1 F#5 .5 G5 .5 A5 1 F#5 .5 G5 .5 A5 .5 A4 .5 B4 .5 C#5 .5 D5 .5 E5 .5 F#5 .5 G5 .5 F#5 1 D5 .5 E5 .5 F#5 1 F#4 .5 G4 .5 A4 .5 B4 .5 A4 .5 G4 .5 A4 .5 D5 .5 C#5 .5 D5 .5']
    for i, v in enumerate(V):
        for gl, (op, pan) in enumerate(((4, -.4), (8, .4))): U.daj('s', solo(mel(v), .75, 60, 'flet' if gl else 'pila', .02, .005), U.m(op + i * 4 + (12 if i > 3 else 0), 0), pan)
    for i in (2, 3): U.daj('s', solo(mel(V[i]), .7, 60, 'pila', .02, .005), U.m(28 + (i - 2) * 4, 0), 0)
    for m in ('D3', 'F#4', 'A4', 'D5'): U.daj('b', smyki(nu(m), 3 * U.q, .6), U.m(40, 0))
    U.zapisz(o + 'kanon.mp3', dict(b=.6, h=.6, s=.5), pog=.3, ogon=2.6)
def dzieci(o, nazwa, tempo, melodia, akordy, takty):
    n = len(akordy); U = Utwor(tempo, takty * 3 + 3); L = mel(melodia)
    for t in range(takty * 3 + 2):
        c = ak(akordy[(t - 2) % n] if t >= 2 else akordy[0], 4); b = c[0] - 24
        for q, m in ((0, b), (2, b + 7)): U.daj('bas', bas(m, .6 * U.q, .8, 420), U.m(t, q))
        for q in (1, 3): 
            for m in c: U.daj('uk', szarp(m, .16, .7, .985, 5200), U.m(t, q), .3); U.daj('uk', szarp(m, .1, .4, .98, 5200), U.m(t, q + .5), .3)
    U.rytm('stopa', lambda v: stopa(v, .2, 60), 'x... .... x... ....', 2, takty * 3 + 2, .8); U.rytm('kl', klask, '.... x... .... x...', 2 + takty, takty * 3 + 2, .7); U.rytm('grz', grzech, 'x.o. x.o. x.o. x.o.', 0, takty * 3 + 2, .8, -.3)
    for z, k in ((0, 'd'), (1, 'flet'), (2, 'd')):
        p = 0
        for m, d in L:
            if m is not None and k == 'd': U.daj('dz', dzwonek(m + 12, 1, .8), U.m(2 + z * takty, p)); U.daj('dz', dzwonek(m, 1, .3), U.m(2 + z * takty, p))
            p += d
        if k != 'd': U.daj('fl', solo(L, .8, tempo, 'flet', .015, .004), U.m(2 + z * takty, 0)); 
    U.zapisz(o + nazwa + '.mp3', dict(bas=.7, uk=.8, stopa=.8, kl=.4, grz=.5, dz=.75, fl=.6), pog=.18)
def kotek(o): dzieci(o, 'kotek', 116, 'G4 1 E4 1 E4 2 F4 1 D4 1 D4 2 C4 .5 E4 .5 G4 1 - 0 G4 2 C4 .5 E4 .5 G4 1 - 0 G4 2 G4 1 E4 1 E4 2 F4 1 D4 1 D4 2 C4 .5 E4 .5 C4 1 - 0 C4 2 C4 .5 E4 .5 C4 1 - 0 C4 2'.replace('- 0', ''), ['C', 'G', 'C', 'C', 'C', 'G', 'C', 'C'], 8)
def janie(o): dzieci(o, 'janie', 112, 'C4 1 D4 1 E4 1 C4 1 C4 1 D4 1 E4 1 C4 1 E4 1 F4 1 G4 2 E4 1 F4 1 G4 2 G4 .5 A4 .5 G4 .5 F4 .5 E4 1 C4 1 G4 .5 A4 .5 G4 .5 F4 .5 E4 1 C4 1 C4 1 G3 1 C4 2 C4 1 G3 1 C4 2', ['C', 'C', 'C', 'C', 'C', 'C', 'G', 'C'], 8)
def gwiazdka(o): dzieci(o, 'gwiazdka', 104, 'C4 1 C4 1 G4 1 G4 1 A4 1 A4 1 G4 2 F4 1 F4 1 E4 1 E4 1 D4 1 D4 1 C4 2 G4 1 G4 1 F4 1 F4 1 E4 1 E4 1 D4 2 G4 1 G4 1 F4 1 F4 1 E4 1 E4 1 D4 2 C4 1 C4 1 G4 1 G4 1 A4 1 A4 1 G4 2 F4 1 F4 1 E4 1 E4 1 D4 1 D4 1 C4 2', ['C', 'F', 'F', 'G', 'C', 'G', 'C', 'G', 'C', 'F', 'F', 'G'], 12)
WSZ = [tytul, palmy, nocna, neon, autostrada, fala, gaz, hamak, targ, preludium, elizy, kanon, kotek, janie, gwiazdka]
if __name__ == '__main__':
    o = sys.argv[1].rstrip('/') + '/'; c = sys.argv[2:]
    for f in WSZ:
        if not c or f.__name__ in c: f(o)
