"""Tekstury San Ventury z Poly Haven (CC0). Pobiera obrazki 1k, wyrównuje średnią barwę do dawnej (szkło w ventura.js dzieli przez nią kolor),
skleja normalną z szorstkością i zapisuje: ventura/k-*, n-* (512, telefony) oraz k2-*, n2-* (1024, mocny sprzęt).
Użycie: python3 -I ventura.py FOLDER_NA_POBRANE FOLDER_VENTURA"""
import os, subprocess, sys
import numpy as np
from PIL import Image

# nasza nazwa: (tekstura Poly Haven, ile razy powtórzyć w obrazku, siła normalnej)
SPIS = {'asfalt': ('aerial_asphalt_01', 1, 1), 'cegla': ('red_brick', 2, .8), 'chodnik': ('pavement_03', 1, .9), 'beton': ('concrete_pavement', 1, 1), 'dachowka': ('clay_roof_tiles_03', 1, 1),
        'tynk': ('painted_plaster_wall', 1, 1), 'piasek': ('sand_01', 1, .9), 'trawa': ('leafy_grass', 1, 1), 'skala': ('rock_face_03', 1, 1), 'deski': ('weathered_planks', 1, 1), 'palma': ('palm_tree_bark', 1, 1)}
POB, CEL = sys.argv[1:3]


def plik(n, m):
    d = os.path.join(POB, n); os.makedirs(d, exist_ok=True); p = os.path.join(d, m + '.jpg')
    if not os.path.exists(p) or os.path.getsize(p) < 3000:
        subprocess.run(['curl', '-sS', '-f', '-A', 'Mozilla/5.0 game-asset-fetch', '--max-time', '60', '-o', p, f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{n}/{n}_{m}_1k.jpg'], check=True)
    return Image.open(p)


lin, srgb = lambda a: (a / 255.) ** 2.2, lambda a: np.clip(a, 0, 1) ** (1 / 2.2) * 255


def kafel(im, ile, bok):  # powtórzenie wzoru i zmniejszenie
    q = im.resize((bok // ile, bok // ile), Image.LANCZOS)
    if ile == 1: return q
    o = Image.new(q.mode, (bok, bok))
    for i in range(ile):
        for j in range(ile): o.paste(q, (i * q.width, j * q.height))
    return o


for nasza, (n, ile, sila) in SPIS.items():
    wzor = os.path.join(CEL, f'k-{nasza}.webp'); sr = os.path.join(POB, f'sr-{nasza}.npy')
    if not os.path.exists(sr): np.save(sr, lin(np.asarray(Image.open(wzor).convert('RGB')).astype(float)).mean((0, 1)))
    cel, dif, nor, rou = np.load(sr), plik(n, 'diff').convert('RGB'), plik(n, 'nor_gl').convert('RGB'), plik(n, 'rough').convert('L')
    for pre, bok, jk, jn in (('', 512, 82, 84), ('2', 1024, 78, 80)):
        k = lin(np.asarray(kafel(dif, ile, bok)).astype(float))
        # bardzo duże plamy łagodzę, żeby powtórzeń nie było widać z daleka
        male = np.asarray(Image.fromarray(np.uint8(np.clip(srgb(k), 0, 255))).resize((8, 8), Image.BOX).resize((bok, bok), Image.BICUBIC)).astype(float)
        sr0 = lin(male); k = k / (1 + .55 * (sr0 / sr0.mean((0, 1)) - 1)); k *= cel / k.mean((0, 1))
        Image.fromarray(np.uint8(srgb(k).round())).save(os.path.join(CEL, f'k{pre}-{nasza}.webp'), quality=jk, method=6)
        N = np.asarray(kafel(nor, ile, bok)).astype(float); N[..., :2] = 127.5 + (N[..., :2] - 127.5) * sila; N[..., 2] = np.asarray(kafel(rou, ile, bok))
        Image.fromarray(np.uint8(np.clip(N, 0, 255))).save(os.path.join(CEL, f'n{pre}-{nasza}.webp'), quality=jn, method=6)
    print(nasza, n, cel.round(3), sum(os.path.getsize(os.path.join(CEL, f'{p}-{nasza}.webp')) for p in ('k', 'n', 'k2', 'n2')) // 1024, 'KB')
