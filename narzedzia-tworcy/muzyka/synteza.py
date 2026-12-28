# Mały syntezator do muzyki w grze. Wszystkie barwy liczone są tutaj, bez próbek i cudzych nagrań.
import numpy as np, subprocess
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
SR = 44100
R = np.random.default_rng(7)
N = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}; N.update({'Db': 1, 'Eb': 3, 'Gb': 6, 'Ab': 8, 'Bb': 10})
def nu(s):  # 'A#3' -> numer midi
    if isinstance(s, (int, float)): return s
    return N[s[:-1]] + 12 * (int(s[-1]) + 1)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
CH = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], 'M7': [0, 4, 7, 11], 'm9': [0, 3, 7, 10, 14], '9': [0, 4, 7, 10, 14], 'M9': [0, 4, 7, 11, 14], '6': [0, 4, 7, 9], 'sus': [0, 5, 7], 'dim': [0, 3, 6], '5': [0, 7, 12]}
def ak(s, okt=4):  # 'F#m7' -> nuty
    i = 2 if len(s) > 1 and s[1] in '#b' else 1; return [N[s[:i]] + 12 * (okt + 1) + q for q in CH[s[i:]]]
def env(n, a, d, s, r):  # n próbek dźwięku i r wybrzmienia
    a, d, r = max(1, int(a * SR)), max(1, int(d * SR)), max(1, int(r * SR)); m = n + r; t = np.arange(m)
    e = np.where(t < a, t / a, s + (1 - s) * np.exp(-(t - a) / d * 3)); k = e[min(n, m - 1)]; e[n:] = k * np.linspace(1, 0, m - n) ** 2; return e
def lp(x, f, q=2): return sosfilt(butter(q, min(f, SR * .45), 'low', fs=SR, output='sos'), x)
def hp(x, f, q=2): return sosfilt(butter(q, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, q=2): return sosfilt(butter(q, [a, b], 'band', fs=SR, output='sos'), x)
def pila(f, n, faza=0, ile=None):  # piła bez przydźwięków: suma składowych
    t = np.arange(n) / SR; y = np.zeros(n); K = min(ile or 40, int(SR * .42 / max(f, 1)))
    for k in range(1, K + 1): y += np.sin(2 * np.pi * f * k * t + faza * k) / k
    return y * .6
def kwadrat(f, n, ile=24):
    t = np.arange(n) / SR; y = np.zeros(n)
    for k in range(1, ile * 2, 2):
        if f * k > SR * .42: break
        y += np.sin(2 * np.pi * f * k * t) / k
    return y
# ---- barwy: każda bierze (nuta midi, sekundy, głośność) i oddaje mono albo stereo ----
def bas(m, s, v, jasny=520, r=.05):
    n = int(s * SR); e = env(n, .004, .5, .62, r); L = len(e); f = hz(m); y = pila(f, L, ile=16) * .7 + kwadrat(f / 1, L, 5) * .25 + np.sin(2 * np.pi * f * np.arange(L) / SR) * .8; a, b = lp(y, jasny * .45), lp(y, jasny * 2.2); w = np.exp(-np.arange(L) / SR * 9); return np.tanh((a * (1 - w * .7) + b * w * .7) * 1.3) * e * v * .62
def sub(m, s, v):
    n = int(s * SR); e = env(n, .006, 1.2, .5, .1); t = np.arange(len(e)) / SR; return np.tanh(np.sin(2 * np.pi * (hz(m) * t + 6 * (1 - np.exp(-t * 26)) / 26 * hz(m) / 60)) * 1.7) * e * v * .7
def ep(m, s, v):  # pianino elektryczne
    n = int(s * SR); e = env(n, .003, 1.7, .12, .35); t = np.arange(len(e)) / SR; f = hz(m); a = np.sin(2 * np.pi * f * t + 1.5 * v * np.exp(-t * 4) * np.sin(2 * np.pi * f * t)) + .22 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 3) + .16 * np.exp(-t * 16) * np.sin(2 * np.pi * f * 13.7 * t); tr = .16 * np.sin(2 * np.pi * 4.6 * t); y = a * e * v * .3; return np.stack([y * (1 + tr), y * (1 - tr)])
def fort(m, s, v):  # fortepian
    n = int(s * SR); f = hz(m); d = 2.6 * (55 / max(f, 40)) ** .45 + .35; e = env(n, .002, d, .0, .25 if m < 90 else .6); t = np.arange(len(e)) / SR; y = np.zeros(len(e)); B = .0004
    for k in range(1, 15):
        fk = f * k * (1 + B * k * k) ** .5
        if fk > 12000: break
        y += np.sin(2 * np.pi * fk * t + k) * np.exp(-t * (.25 + k * .55) * (f / 260) ** .5) / k ** (1.25 - .35 * v) * (1 if k % 7 else .3)
    y += lp(R.normal(size=len(e)), 1800) * np.exp(-t * 60) * .12; p = np.clip((m - 60) / 60, -.35, .35); return np.stack([y * (1 - p), y * (1 + p)]) * e * v * .3
def pad(m, s, v, jasny=1300, a=.35):
    n = int(s * SR); e = env(n, a, 2, .8, .6); L = len(e); f = hz(m); k = [pila(f * c, L, j * 1.7, 14) for j, c in enumerate((.9965, 1.0032, 1.0001, .9983))]; return np.stack([lp(k[0] + k[2] * .7, jasny), lp(k[1] + k[3] * .7, jasny)]) * e * v * .13
def smyki(m, s, v):
    n = int(s * SR); e = env(n, .09, 2, .85, .35); L = len(e); t = np.arange(L) / SR; out = []
    for j in (0, 1):
        ph = np.cumsum(hz(m) * (1 + .0045 * np.sin(2 * np.pi * (5.3 + j * .3) * t + j)) * (1 + (j - .5) * .003)) / SR; y = sum(np.sin(2 * np.pi * ph * k) / k for k in range(1, 12) if hz(m) * k < 11000); out.append(lp(y, 2600))
    return np.stack(out) * e * v * .2
def szarp(m, s, v, tlum=.996, jasny=5200):  # struna szarpana
    n = int((s + .5) * SR); f = hz(m); p = SR / f; k = int(p); fr = p - k; x = np.zeros(n); x[:k] = lp(R.uniform(-1, 1, k + 60), jasny)[60:]; a = np.zeros(k + 2); a[0] = 1; a[k] = -tlum * (1 - fr); a[k + 1] = -tlum * fr
    y = lfilter([1], a, x); y = lp(y, jasny); e = np.ones(n); q = int(.4 * SR); e[-q:] = np.linspace(1, 0, q) ** 2; w = int(s * SR); e[w:] *= np.exp(-np.arange(n - w) / SR * 9); return hp(y, 60) * e * v * .55
def ostra(ms, s, v, glucho=0):  # gitara przesterowana, kilka strun naraz
    y = sum(szarp(m, s, 1, .985 if glucho else .9985, 3800) for m in ms); y = np.tanh(y * 7) * .5; y = lp(hp(y, 110), 3600, 3); return y * v * .5
def solo(nuty, v, tempo, ksz='syn', gl=.055, wib=.006):  # melodia grana jednym głosem z poślizgiem: [(nuta|None, ćwierćnuty)]
    L = int(sum(d for _, d in nuty) * 60 / tempo * SR) + SR // 2; f = np.zeros(L); g = np.zeros(L); p = 0; o = None
    for m, d in nuty:
        n = int(d * 60 / tempo * SR); 
        if m is not None:
            m = nu(m); f[p:p + n] = m; q = np.ones(n); a = int(.012 * SR); q[:a] = np.linspace(.35 if o else 0, 1, a); k = int(min(.05 * SR, n * .3)); q[-k:] = np.linspace(1, .35, k); g[p:p + n] = q; o = 1
        else: f[p:p + n] = f[p - 1] if p else 60; o = None
        p += n
    f[p:] = f[p - 1]; al = 1 - np.exp(-1 / (gl * SR)); f = lfilter([al], [1, al - 1], f, zi=[f[0] * (1 - al)])[0]; t = np.arange(L) / SR; ph = np.cumsum(hz(f) * (1 + wib * np.sin(2 * np.pi * 5.6 * t))) / SR * 2 * np.pi; g = lp(g, 40, 1)
    y = {'syn': lambda: np.sin(ph) + .16 * np.sin(2 * ph) + .1 * np.sin(3 * ph), 'pila': lambda: lp(sum(np.sin(ph * k) / k for k in range(1, 14)), 3400), 'flet': lambda: np.sin(ph) + .3 * np.sin(2 * ph) + .08 * np.sin(3 * ph) + .05 * bp(R.normal(size=L), 900, 5000), 'kwad': lambda: lp(sum(np.sin(ph * k) / k for k in (1, 3, 5, 7, 9)), 4200), 'sax': lambda: lp(np.tanh(sum(np.sin(ph * k) * w for k, w in enumerate((1, .8, .62, .5, .34, .22, .16, .1), 1)) * .8), 3000), 'harm': lambda: lp(sum(np.sin(ph * k * c) / k ** .7 for k in range(1, 9) for c in (1, 1.004)), 4200) * .4}[ksz]()
    return y * g * v * .3
def organy(m, s, v):
    n = int(s * SR); e = env(n, .006, 1, .95, .05); t = np.arange(len(e)) / SR; f = hz(m); y = sum(w * np.sin(2 * np.pi * f * k * t) for k, w in ((.5, .5), (1, 1), (1.5, .4), (2, .55), (3, .3), (4, .22))); l = 1 + .16 * np.sin(2 * np.pi * 6.4 * t); return np.stack([y * l, y * (2 - l)]) * e * v * .14
def blacha(m, s, v):  # sekcja dęta
    n = int(s * SR); e = env(n, .02, .6, .75, .08); L = len(e); y = pila(hz(m), L, ile=22) + pila(hz(m) * 1.005, L, 1, 22); w = np.exp(-np.arange(L) / SR * 6); return np.tanh((lp(y, 900) * (1 - w * .6) + lp(y, 4200) * w * .8)) * e * v * .3
def dzwonek(m, s, v):
    t = np.arange(int(1.5 * SR)) / SR; f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 4) + .5 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 11) + .2 * np.sin(2 * np.pi * f * 9.5 * t) * np.exp(-t * 26)) * v * .42
def akord_pila(m, s, v):  # klawisz do muzyki klubowej
    n = int(s * SR); e = env(n, .004, .25, .3, .12); L = len(e); a = lp(sum(pila(hz(m) * c, L, i, 24) for i, c in enumerate((.993, 1, 1.007))), 2600); b = lp(sum(pila(hz(m) * c, L, i + .5, 24) for i, c in enumerate((.996, 1.002, 1.01))), 2600); return np.stack([a, b]) * e * v * .12
# ---- bębny ----
def stopa(v=1, dl=.34, f=47, klik=.5): t = np.arange(int(dl * 1.6 * SR)) / SR; return (np.sin(2 * np.pi * (f * t + 118 * (1 - np.exp(-t * 34)) / 34)) * np.exp(-t / dl * 3) + klik * bp(R.normal(size=len(t)), 1500, 6000) * np.exp(-t * 260)) * v
def werbel(v=1, f=186): t = np.arange(int(.28 * SR)) / SR; return (.6 * np.sin(2 * np.pi * (f * t + 40 * (1 - np.exp(-t * 40)) / 40)) * np.exp(-t * 26) + .55 * hp(R.normal(size=len(t)), 1300) * np.exp(-t * 17)) * v * .8
def klask(v=1):
    t = np.arange(int(.3 * SR)) / SR; e = sum(np.where(t >= d, np.exp(-(t - d) * 150), 0) for d in (0, .011, .022)) + np.where(t >= .031, np.exp(-(t - .031) * 19), 0); return bp(R.normal(size=len(t)), 850, 3400) * e * v * .75
def talerz(v=1, otw=0): t = np.arange(int((.36 if otw else .07) * SR)) / SR; return hp(R.normal(size=len(t)), 7600, 4) * np.exp(-t * (11 if otw else 62)) * v * .3
def blaszka(v=1): t = np.arange(int(1.7 * SR)) / SR; return hp(R.normal(size=len(t)), 4200, 2) * np.exp(-t * 2.6) * v * .3
def tom(v=1, f=110): t = np.arange(int(.4 * SR)) / SR; return np.sin(2 * np.pi * (f * t + f * .7 * (1 - np.exp(-t * 22)) / 22)) * np.exp(-t * 8) * v * .8
def drewno(v=1, f=1650): t = np.arange(int(.06 * SR)) / SR; return np.sin(2 * np.pi * f * t) * np.exp(-t * 90) * v * .5
def grzech(v=1): t = np.arange(int(.09 * SR)) / SR; return bp(R.normal(size=len(t)), 5200, 11000) * np.minimum(t * 70, 1) * np.exp(-t * 42) * v * .34
def konga(v=1, f=220): t = np.arange(int(.26 * SR)) / SR; return (np.sin(2 * np.pi * (f * t + 24 * (1 - np.exp(-t * 60)) / 60)) * np.exp(-t * 15) + .2 * bp(R.normal(size=len(t)), 900, 3200) * np.exp(-t * 130)) * v * .6
class Utwor:
    def __init__(s, tempo, takty, metr=4, swing=0):
        s.t, s.q, s.metr, s.sw = tempo, 60 / tempo, metr, swing; s.L = int((takty * metr * s.q + 3) * SR); s.sciezki = {}
    def m(s, takt, cw):  # miejsce w próbkach: takt od 0, ćwierćnuta od 0; swing przesuwa słabe szesnastki albo ósemki
        if s.sw: k = cw * (4 if s.sw > 0 else 2); 
        if s.sw and abs(k - round(k)) < 1e-6 and round(k) % 2: cw += abs(s.sw) / (4 if s.sw > 0 else 2)
        return int((takt * s.metr + cw) * s.q * SR)
    def daj(s, sc, y, p, pan=0):
        if p < 0 or p >= s.L: return
        b = s.sciezki.setdefault(sc, np.zeros((2, s.L), np.float32)); y = np.asarray(y)
        if y.ndim == 1: y = np.stack([y * min(1, 1 - pan), y * min(1, 1 + pan)])
        n = min(y.shape[1], s.L - p); b[:, p:p + n] += y[:, :n]
    def rytm(s, sc, f, wz, t0, t1, v=1, pan=0, lud=.12):  # 'x...o...' na takt; x mocno, o słabo
        w = wz.replace(' ', '').replace('|', ''); kr = s.metr / (len(w) if len(w) <= 24 else 16); na = max(1, round(len(w) * kr / s.metr))
        for t in range(t0, t1):
            i0 = (t - t0) % na * round(s.metr / kr)
            for i, z in enumerate(w[i0:i0 + round(s.metr / kr)]):
                if z != '.': s.daj(sc, f(v * (1 if z == 'x' else .55) * (1 - lud * R.random())), s.m(t, i * kr) + int(R.integers(0, 90)), pan)
    def sidechain(s, sc, co=1, sila=.6):
        n = int(co * s.q * SR); t = np.arange(s.L) % n / SR; s.sciezki[sc] *= 1 - sila * np.exp(-t * 9)
    def zapisz(s, plik, glosn, wys={}, pog=.16, ogon=1.5, kbps=80, start=0):
        ps = int(ogon * SR); t = np.arange(ps) / SR; ir = np.stack([hp(lp(R.normal(size=ps), 5200), 260) * np.exp(-t * 6.9 / ogon) for _ in 'lr']); ir /= np.sqrt((ir ** 2).sum(1))[:, None]; mix = np.zeros((2, s.L)); mok = np.zeros((2, s.L))
        for k, b in s.sciezki.items():
            g = glosn.get(k, 1); mix += b * g; w = wys.get(k, pog)
            if w: mok += b * g * w
        mix += np.stack([fftconvolve(mok[i], ir[i])[:s.L] for i in (0, 1)]); mix = np.stack([(lambda c: c * .62 + hp(c, 260, 1) * 1.15)(hp(c, 34)) for c in mix]);  # głośniczek telefonu nie gra niskich tonów, więc środek jest wyraźniejszy
        nz = np.abs(mix).max(0) > 1e-3; k = len(nz) - np.argmax(nz[::-1]); mix = mix[:, start:min(s.L, k + 2000)]
        r = np.sqrt((mix ** 2).mean()); mix = np.tanh(mix / r * .19 * 1.05) / 1.02; f = int(.02 * SR); mix[:, -f:] *= np.linspace(1, 0, f)
        p = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-ar', '44100', plik], input=mix.T.astype('<f4').tobytes()); assert not p.returncode
        print(plik, round(mix.shape[1] / SR, 1), 's  szczyt', round(float(np.abs(mix).max()), 2), 'rms', round(float(np.sqrt((mix ** 2).mean())), 3), flush=True)
