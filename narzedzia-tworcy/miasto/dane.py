# Składa ventura/dane.js i mapę. python3 dane.py <surowe dane> <generator godot> <wyjście>
import json, sys, math, os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter as gf
S = sys.argv[1] + '/'; G = sys.argv[2] + '/'; W = sys.argv[3] + '/'
R = json.load(open(S + 'surowe.json')); D = json.load(open(G + 'swiat/dane.json')); H = np.load(S + 'H.npy').astype(np.float64); X0, Z0 = -1350, -1240; NZ, NX = H.shape
K = []; POK = []; BR = []
for b in R['bryly']:
    cx, cy, cz, sx, sy, sz = b[:6]; ax = b[6:9]; ay = b[9:12]; az = b[12:15]
    if abs(sy - .8) < .01 and min(sx, sz) > 1.5 and abs(ay[1] - 1) < 1e-3 and abs(ax[0]) > .99 and cz > 0: POK.append([round(cx, 2), round(cz, 2), round(sx / 2, 2), round(sz / 2, 2), round(cy + .4, 2)]); continue
    y = (abs(ax[1]) * sx + abs(ay[1]) * sy + abs(az[1]) * sz) / 2; lx = math.hypot(ax[0], ax[2]); lz = math.hypot(az[0], az[2]); ry = math.atan2(az[0], az[2]) if lz > .3 else math.atan2(-ax[2], ax[0])
    if sx * sz > 14: BR.append([cx, cz, sx, sz, ry, cy + sy / 2])
    a, c = sx * max(lx, .1) / 2, sz * max(lz, .1) / 2; n = round(ry / (math.pi / 2))
    if abs(ry - n * math.pi / 2) < .002:
        if n % 2: a, c = c, a
        ry = 0
    K.append([round(cx, 2), round(cz, 2), round(a, 2), round(c, 2), round(ry, 3), round(cy - y, 2), round(cy + y, 2)])
print('bryly', len(K), 'poklady', len(POK))
TYPY = [t.split('_')[3] for t in dict.fromkeys(d['p'].split('/')[0] for d in R['siatki'] if d['p'].startswith('Blok'))]; assert len(TYPY) == len(D['bloki_mapa']); print(len(TYPY), TYPY)
r2 = lambda L: [r2(v) if isinstance(v, list) else round(v, 2) if isinstance(v, float) else v for v in L]
nr = {}; WZ = []   # skrzyżowania bez tych, które zniknęły pod dużymi kwartałami
for i, w in enumerate(D['wezly']):
    if w is not None: nr[i] = len(WZ); WZ.append(r2(w))
O = [dict(a=nr[int(o['a'])], b=nr[int(o['b'])], hw=o['hw'], n=int(o['pasy']), v=o['v'], p=[[round(c, 2) for c in p] for p in o['p']], z=[int(v) for v in o['z']], **({'o': 1} if o.get('poza') else {})) for o in D['odcinki']]
print('odcinki', len(O), 'wezly', len(WZ), 'swiatla', len(D['swiatla']), 'drzwi', len(D['drzwi']), 'domy', len(D['domy']), 'stacje', len(D['stacje']))
out = dict(xs=D['xs'], zs=D['zs'], szx=D['szx'], szz=D['szz'], kom=[int(v) for v in D['kom']], pole=[X0, Z0, NX, NZ], odcinki=O, wezly=WZ, swiatla=[dict(w=nr[int(s['w'])], g=r2(s['g'])) for s in D['swiatla']], kwartaly=r2(D['bloki_mapa']), bryly=K, poklady=POK, drzwi=r2(D['drzwi']), parking=r2(D['parking']), lawki=r2(D['lawki']), lezaki=r2(D['lezaki']), stacje=r2(D['stacje']), lampy=[[round(v, 2) for v in l[:3]] + [round(p[1], 2), p[3]] + ([round(p[0], 1), round(p[2], 1)] if abs(p[0] - l[0]) + abs(p[2] - l[2]) > .3 else []) for l, p in zip(D['latarnie'], D['plamy'])], typy=TYPY, neony=r2(D['neony']), budki=r2(D['budki']), hustawki=r2(D['hustawki']), zjezdzalnia=r2(D['zjezdzalnia']), farma=D['farma'], kemping=D['kemping'], jezioro=D['jezioro'], lodzie=D['lodzie'], domy=r2(D['domy']))
q = json.load(open(S + 'spis.json')); out['siatki'] = q['spis']; out['sadz'] = q['sadz']; out['warstwy'] = q['warstwy']; out['bliskie'] = q['bliskie']
open(W + 'dane.js', 'w').write('// San Ventura: ulice, światła, drzwi, bryły zderzeń, latarnie i spis siatek. Plik składa narzedzia-tworcy/miasto (nie zmieniaj ręcznie).\nconst VENTURA = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'); print('dane.js', os.path.getsize(W + 'dane.js'))
im = Image.open(G + 'tex/napisy.png'); im.save(W + 'napisy.webp', quality=80, method=6, exact=True); print('napisy', os.path.getsize(W + 'napisy.webp'))
# mapa: 1 piksel na metr
h = np.where(H <= -13.9, -13, H); h = np.where(h < 0, np.minimum(gf(h, 6), -.05), h); gy, gx = np.gradient(gf(h, 1.2)); sw = np.clip(.92 - (gx * .55 + gy * .4) * .55, .55, 1.25)[..., None]
def mix(a, b, t): t = np.clip(t, 0, 1)[..., None]; return np.array(a) * (1 - t) + np.array(b) * t
trawa = mix((150, 186, 112), (98, 142, 84), (h - 6) / 60); trawa = np.where(h[..., None] > 90, mix((98, 142, 84), (168, 158, 134), (h - 90) / 70), trawa); lad = np.where((h < 1.62)[..., None], np.array((240, 220, 172.)), trawa) * sw
morze = mix((92, 206, 206), (38, 120, 168), -h / 12.); ZZ, XX = np.mgrid[0:NZ, 0:NX].astype(float); XX += X0; ZZ += Z0; JZ = D['jezioro']; jez = (np.hypot(XX - JZ[0], ZZ - JZ[2]) < JZ[3]) & (h < JZ[1]); im = np.where((h < 0)[..., None], morze, lad); im = np.where(jez[..., None], np.array((70, 164, 190.)), im)
im = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).convert('RGB'); d = ImageDraw.Draw(im); P = lambda x, z: (x - X0, z - Z0)
ZIEL = {'wille', 'domki', 'park', 'boisko', 'park2', 'osiedle', 'apart', 'szpital'}
for t, (x0, z0, x1, z1) in zip(TYPY, D['bloki_mapa']):
    d.rectangle([*P(x0 - 4, z0 - 4), *P(x1 + 4, z1 + 4)], fill=(222, 215, 200))
    if t in ZIEL: d.rectangle([*P(x0 + 4, z0 + 4), *P(x1 - 4, z1 - 4)], fill=(150, 190, 116) if 'park' in t else (190, 204, 150))
    if t == 'stadion': cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; d.ellipse([*P(cx - 74, cz - 58), *P(cx + 74, cz + 58)], fill=(200, 190, 176), outline=(150, 122, 104)); d.ellipse([*P(cx - 50, cz - 34), *P(cx + 50, cz + 34)], fill=(110, 180, 90))
    if t == 'park2': cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; d.ellipse([*P(cx - 58, cz - 16), *P(cx + 2, cz + 28)], fill=(70, 164, 190))
d.rectangle([*P(-778, 6), *P(778, 13.5)], fill=(222, 215, 200))
for a in POK: d.rectangle([*P(a[0] - a[2], a[1] - a[3]), *P(a[0] + a[2], a[1] + a[3])], fill=(196, 160, 120))
def droga(g, kol):
    for o in O:
        q = [P(p[0], p[2]) for p in o['p']]; w = int(round((o['hw'] + g) * 2)); d.line(q, fill=kol, width=w, joint='curve')
        for e in (q[0], q[-1]): d.ellipse([e[0] - w / 2, e[1] - w / 2, e[0] + w / 2, e[1] + w / 2], fill=kol)
    for w in WZ: d.rectangle([*P(w[0] - w[3] - g - 3, w[2] - w[4] - g - 3), *P(w[0] + w[3] + g + 3, w[2] + w[4] + g + 3)], fill=kol)
droga(1.4, (120, 112, 108)); droga(0, (250, 246, 236))
for o in O:   # obwodnica na żółto
    if o['v'] > 18: d.line([P(p[0], p[2]) for p in o['p']], fill=(250, 206, 96), width=11, joint='curve')
for x, z, a, b, ry, t in sorted(BR, key=lambda k: k[5]):
    if t < 3.4: continue
    c, s = math.cos(ry), math.sin(ry); q = [P(x + c * u * a / 2 + s * v * b / 2, z - s * u * a / 2 + c * v * b / 2) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; w = min(1, max(0, (t - 8) / 70)); k = (int(206 - 60 * w), int(170 - 30 * w), int(142 + 20 * w)); d.polygon(q, fill=k, outline=(150, 122, 104))
im = im.filter(ImageFilter.UnsharpMask(1, 60, 0)); im.save(W + 'mapa.webp', quality=80, method=6); im.resize((1350, 845), Image.LANCZOS).save(S + 'mapa_podglad.jpg', quality=88); print('mapa', im.size, os.path.getsize(W + 'mapa.webp'))
