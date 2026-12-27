# Zdjęcia materiałów z Poly Haven (CC0) zamienione na detal gry: średnia 0.5, trochę barwy ze zdjęcia, a w jezdni i chodniku wysokość w kanale alfa.
# Pozostałe obrazki ziemi nie mają alfy: gra liczy im wysokość z jasności przy wczytywaniu (Tex.pack).
# Użycie: ROB=<folder z pobranymi *_diff.jpg i *_disp.jpg> GRA=<folder gry> python3 -I foto.py
import os, numpy as np
from PIL import Image
R, G = os.environ['ROB'], os.environ['GRA'] + '/tex/'
def wez(n, s): return np.asarray(Image.open(f'{R}/{n}.jpg').convert('RGB').resize((s, s), Image.LANCZOS), float) / 255
def szary(n, s): return np.asarray(Image.open(f'{R}/{n}.jpg').convert('L').resize((s, s), Image.LANCZOS), float) / 255
def rozmyj(a, s): # rozmycie z zawijaniem brzegów, więc płytka dalej się powtarza bez szwu
    n = a.shape[0]; f = np.fft.fftfreq(n); k = np.exp(-2 * np.pi ** 2 * s * s * (f[:, None] ** 2 + f[None, :] ** 2)); return np.real(np.fft.ifft2(np.fft.fft2(a, axes=(0, 1)) * (k if a.ndim == 2 else k[:, :, None]), axes=(0, 1)))
def detal(a, barwa=.35, moc=1., plamy=.6, sd=None): # plamy: ile zostaje dużych, powolnych różnic jasności
    L = a @ np.array([.3, .59, .11]); m = L.mean(); wol = rozmyj(L, a.shape[0] / 9); d = (L - wol) + (wol - m) * plamy; d = d / m * .5
    if sd: d *= sd / d.std()
    c = a / np.maximum(L[:, :, None], .02); c = c / c.mean((0, 1)); return np.clip((.5 + d * moc)[:, :, None] * (1 + (c - 1) * barwa), 0, 1)
def zapisz(n, a, h=None, q=80):
    im = Image.fromarray((a * 255).astype('uint8'))
    if h is not None: h = np.clip((h - np.percentile(h, .5)) / (np.percentile(h, 99.5) - np.percentile(h, .5)), 0, 1); im.putalpha(Image.fromarray(((.4 + .6 * h) * 255).astype('uint8')))
    im.save(G + n + '.webp', quality=q, method=6, **({'alpha_quality': 30, 'exact': True} if h is not None else {})); print(n, os.path.getsize(G + n + '.webp') // 1024, 'KB', round(a.std(), 3))
if not os.path.exists(G + 'z-spekania.webp'): os.rename(G + 'z-asfalt.webp', G + 'z-spekania.webp') # dawna jezdnia zostaje jako rzadkie pęknięcia i łaty
zapisz('z-asfalt', detal(wez('asphalt_02_2k', 1024), .3, 1, .35), szary('asphalt_02_disp', 1024), 74)
h = szary('rectangular_paving_disp', 1024); h = (h - np.percentile(h, 2)) / (np.percentile(h, 90) - np.percentile(h, 2)); fuga = np.clip(h * 1.5, 0, 1)[:, :, None]
zapisz('z-plac', detal(wez('rectangular_paving_2k', 1024), .35, 1.9, .9) * (.5 + .5 * fuga) * 1.04, h, 78)
zapisz('k-beton', detal(wez('concrete_wall_007_diff', 512), .3, 1.1, .9))
zapisz('k-drewno', detal(wez('oak_veneer_01_diff', 512), .35, 1.7, .8))
zapisz('k-farba', detal(wez('brushed_concrete_diff', 512), .15, 1, .8))
zapisz('k-skoraz', detal(wez('fabric_leather_02_diff', 512), .3, 1.1, .7))
