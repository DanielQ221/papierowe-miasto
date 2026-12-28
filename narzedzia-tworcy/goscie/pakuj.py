"""Postacie i zwierzęta Quaterniusa (CC0) w formacie gry: jeden plik goscie/paczka.bin.
Ludzi ustawia w pozie spoczynkowej naszego szkieletu i przepina na nasze kości, więc działają wszystkie ruchy gry (chód, siadanie, jazda, praca, upadki).
Klipy z paczki przelicza na obroty naszych kości. Zwierzęta zostają przy swoich kościach i klipach.
Użycie: python3 -I pakuj.py FOLDER_LUDZI FOLDER_ZWIERZAT FOLDER_PIRATOW PLIK_WYNIKOWY"""
import sys, os, json, struct, zlib, glob, io
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gltf import *
from PIL import Image
LU, ZW, PI, CEL = sys.argv[1:5]
kaw = []; poz = 0
def dodaj(b):
    global poz
    z = zlib.compress(b, 9); kaw.append(z); r = [poz, len(z)]; poz += len(z); return r
norm = lambda a: a / np.maximum(1e-9, np.linalg.norm(a, axis=-1, keepdims=True))
def obrot(a, b):  # najkrótszy obrót kierunku a na b
    a, b = norm(np.array(a, float)), norm(np.array(b, float)); v = np.cross(a, b); c = a @ b
    if c < -.9999: return np.diag([-1., -1, 1])
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)

# ---------- barwy ----------
def srgb(c): return np.clip(np.where(c < .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055), 0, 1)
def lin(c): return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def zywiej(c, j=1.22, n=1.35):  # kolory z paczki są ciemne i szare, gra jest jasna i kolorowa
    s = srgb(np.array(c, float)); l = s @ [.3, .59, .11]; s = l + (s - l) * n; k = (l ** .8 * j * .92 + .02) / max(l, 1e-3); return np.clip(s * min(k, 2), 0, 1)
SKORA = ['#f3cfb2', '#eab890', '#c98d62', '#8d5a3a', '#f6d6bd', '#dba47a']
hexy = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
atlasy = {}
def barwy(g, pr, V, nr, spec):
    """barwa każdego punktu (sRGB 0-1) i rodzaj: 1 oczy i usta, 2 skóra, 4 włosy, 8 bluzka, 16 spodnie"""
    M = g.d['materials'][pr['material']]; n = M['name']; p = M['pbrMetallicRoughness']
    if 'baseColorTexture' in p:
        im = g.d['images'][g.d['textures'][p['baseColorTexture']['index']]['source']]; k = id(g)
        if k not in atlasy:
            b = g.bv(im['bufferView'])[0] if 'bufferView' in im else base64.b64decode(im['uri'].split(',', 1)[1]) if im['uri'].startswith('data:') else open(os.path.join(g.kat, os.path.basename(im['uri'])), 'rb').read(); atlasy[k] = np.asarray(Image.open(io.BytesIO(b)).convert('RGB')) / 255.
        A = atlasy[k]; uv = g.acc(pr['attributes']['TEXCOORD_0']); H, W = A.shape[:2]; C = A[np.clip((uv[:, 1] % 1 * H).astype(int), 0, H - 1), np.clip((uv[:, 0] % 1 * W).astype(int), 0, W - 1)]; l = C @ [.3, .59, .11]; return np.clip(l[:, None] + (C - l[:, None]) * 1.12, 0, 1), np.zeros(V, int)
    c = np.array(p.get('baseColorFactor', [1, 1, 1, 1])[:3], float); rd = 1 if n == 'Face' else 0
    if n == 'Skin' and spec is None and c.max() < .02: s = hexy(SKORA[nr % len(SKORA)])
    elif n == 'Face': s = hexy('#2b2326')
    else: s = zywiej(c)
    rd |= {'Skin': 2 if spec is None and c.max() < .02 else 0, 'Hair': 4, 'Shirt': 8, 'Clothes': 8, 'Pants': 16}.get(n, 0) if not spec else 0
    return np.repeat(s[None], V, 0), np.full(V, rd)

def zbierz(g, nr=0, spec=None, pomin=()):
    """wszystkie części modelu w układzie skóry: punkty, normalne, kości, wagi, barwy, trójkąty"""
    P, N, J, W, C, R, I = [], [], [], [], [], [], []; o = 0
    for i, n in enumerate(g.d['nodes']):
        if 'mesh' not in n or 'skin' not in n: continue
        for pr in g.d['meshes'][n['mesh']]['primitives']:
            a = pr['attributes']; p = g.acc(a['POSITION']); V = len(p); c, r = barwy(g, pr, V, nr, spec); P.append(p); N.append(g.acc(a['NORMAL'])); J.append(g.acc(a['JOINTS_0'])); w = g.acc(a['WEIGHTS_0']); W.append(w / np.maximum(1e-6, w.sum(1, keepdims=True))); C.append(c); R.append(r); I.append(g.acc(pr['indices']).reshape(-1, 3) + o); o += V
    return map(np.concatenate, (P, N, J, W, C, R, I))

def zapisz(P, N, B, W, C, R, I, sk=7000):
    """scala powtórzone punkty i pakuje: polożenie i16, normalna i8, barwa u8 z palety, 3 kości i wagi u8, trójkąty u16"""
    pal, ci = np.unique(np.round(C * 255).astype(int), axis=0, return_inverse=True); ci = ci.reshape(-1)
    if len(pal) > 255: raise SystemExit('za dużo barw: %d' % len(pal))
    q = np.concatenate([np.round(P * sk), np.round(N * 127), ci[:, None], B, np.round(W * 255), R[:, None]], 1).astype(int); u, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.reshape(-1); T = inv[I]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
    # kolejność punktów według trójkątów: lepsza kompresja
    kol = np.full(len(u), -1); n = 0
    for v in T.reshape(-1):
        if kol[v] < 0: kol[v] = n; n += 1
    od = np.argsort(np.where(kol < 0, 1 << 30, kol))[:n]; u = u[od]; T = kol[T]; assert n < 65536 and np.abs(u[:, :3]).max() < 32767
    d = np.diff(T.reshape(-1), prepend=0).astype(np.int16)
    b = b''.join(u[:, k].astype(np.int16).tobytes() for k in range(3)) + b''.join(u[:, 3 + k].astype(np.int8).tobytes() for k in range(3)) + b''.join(u[:, 6 + k].astype(np.uint8).tobytes() for k in range(8)) 
    if len(b) % 2: b += b'\0'
    return dict(k=dodaj(b + d.tobytes()), v=n, t=len(T), p=['#%02x%02x%02x' % tuple(c) for c in pal])

# ---------- ludzie: nasze kości ----------
# 0 biodra, 1 tułów, 2 głowa, 3/4 lewa ręka, 5/6 prawa, 7/8 lewa noga, 9/10 prawa, 16/17 stopy
def mapa(st, pir):
    """dla każdej kości źródła: nasza kość, macierz przejścia do naszej pozy"""
    J = lambda n: st[n]; sk = 3. / 1.55 if pir else 1; M = {}
    bi, sz = J('UpperLeg.L'), J('Neck'); hy, ny = bi[1], sz[1]; ky = (2.02 - 1.08) / (ny - hy); kx = ky * (1.0 if pir else 1.02); zs = (J('Hips')[2] + J('Neck')[2]) / 2
    T = np.diag([kx, ky, kx, 1.]); T[1, 3] = 1.08 - hy * ky; T[2, 3] = -zs * kx + (0 if pir else -.02)
    ram = lambda s: (T @ [*J('UpperArm.' + s), 1])[:3]
    for n in st:
        if n in ('Root', 'Bone', 'Body', 'Hips'): M[n] = (0, T)
        elif n in ('Abdomen', 'Torso') or n.startswith('Shoulder'): M[n] = (1, T)
        elif n in ('Neck', 'Head'):
            kg = (1.08 if pir else 1) * (kx if pir else 1); G = np.diag([kg, kg, kg, 1.]); h = J('Neck'); G[:3, 3] = np.array([0, 2.02, 0]) - kg * np.array([0, h[1], J('Head')[2]]); M[n] = (2, G)
    A = {}
    for s, z in (('L', 1), ('R', -1)):
        r = ram(s); r[0] = z * np.clip(abs(r[0]), .33, .5); r[1] = min(r[1], 1.84); r[2] = 0; e = r + [z * .1, -.4, 0]; a, b = J('UpperArm.' + s), J('LowerArm.' + s); A[s] = (r, e); gr = kx * (1 if pir else .97)
        def odc(a, d, cel, kier, dl):  # odcinek: obrót z kierunku d na kier, długość razy dl, grubość razy gr
            u = norm(np.array(d, float)); S = np.eye(3) * gr + np.outer(u, u) * (dl - gr); R = obrot(u, kier) @ S; m = np.eye(4); m[:3, :3] = R; m[:3, 3] = cel - R @ a; return m
        d = b - a; dl = np.linalg.norm([.1, .4]) / np.linalg.norm(d); M['UpperArm.' + s] = (3 if z > 0 else 5, odc(a, d, r, [z * .1, -.4, 0], dl))
        dl2 = dl * (1.0 if pir else 1.02); m = odc(b, d, e, [z * .025, -.43, 0], dl2)
        for n in st:
            if n == 'LowerArm.' + s or n == 'Fist.' + s or n[-1] == s and n[:-3] in ('Pinky', 'Middle', 'Index', 'Thumb'): M[n] = (4 if z > 0 else 6, m)
        a, b = J('UpperLeg.' + s), J('LowerLeg.' + s); L = np.diag([kx * .95, .46 / (a[1] - b[1]), kx * .95, 1.]); L[:3, 3] = np.array([z * .2, 1.08, 0]) - L[:3, :3] @ [a[0], a[1], (a[2] + b[2]) / 2]; M['UpperLeg.' + s] = (7 if z > 0 else 9, L)
        D = np.diag([kx * .95, .62 / b[1], kx * .95, 1.]); D[:3, 3] = np.array([z * .2, .62, 0]) - D[:3, :3] @ [b[0], b[1], (a[2] + b[2]) / 2]; M['LowerLeg.' + s] = (8 if z > 0 else 10, D); M['Foot.' + s] = (16 if z > 0 else 17, D)
    for n in st: M.setdefault(n, (0, T))
    return M, A

def stawy(g, skin=0):
    s = g.d['skins'][skin]; IB = g.acc(s['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); return [g.d['nodes'][j]['name'] for j in s['joints']], s['joints'], [np.linalg.inv(m) for m in IB]

def czlowiek(plik, nr, pir=0, spec=None):
    g = G(plik); g.kat = os.path.dirname(plik); im, idx, BM = stawy(g); st = {n: b[:3, 3] for n, b in zip(im, BM)}; M, A = mapa(st, pir); P, N, J, W, C, R, I = zbierz(g, nr, spec)
    TT = np.stack([M[n][1] for n in im]); TI = np.stack([np.linalg.inv(m[:3, :3]).T for m in TT]); KB = np.array([M[n][0] for n in im]); V = len(P); P2 = np.zeros((V, 3)); N2 = np.zeros((V, 3)); H = np.c_[P, np.ones(V)]; Wk = np.zeros((V, 18))
    for k in range(4): w = W[:, k:k + 1]; m = TT[J[:, k]]; P2 += w * np.einsum('nij,nj->ni', m, H)[:, :3]; N2 += w * norm(np.einsum('nij,nj->ni', TI[J[:, k]], N)); np.add.at(Wk, (np.arange(V), KB[J[:, k]]), w[:, 0])
    od = np.argsort(-Wk, 1)[:, :3]; w3 = np.take_along_axis(Wk, od, 1); w3 /= w3.sum(1, keepdims=True); od = np.where(w3 < .02, 0, od)
    if 'Barbarossa' in plik:  # papuga z haka przenosi się na ramię
        pa = (J[:, 0] == im.index('LowerArm.L')) & (P[:, 1] > .955); s0 = np.array([P[pa, 0].mean(), P[pa, 1].min(), P[pa, 2].mean()]); P2[pa] = (P[pa] - s0) * TT[0][0, 0] * .72 + [.56, 1.96, -.03]; N2[pa] = N[pa]; od[pa] = [1, 0, 0]; w3[pa] = [1, 0, 0]
    P2[:, 1] -= min(0, P2[:, 1].min()) if P2[:, 1].min() > -.12 else 0
    q = zapisz(P2, norm(N2), od, w3, C, R, I); ey = (R & 1) == 1
    if ey.any(): q['tw'] = np.round([P2[ey].min(0), P2[ey].max(0)], 3).reshape(-1).tolist()
    gl = Wk[:, 2] > .6; gl = gl if gl.any() else P2[:, 1] > 1.8; q['gl'] = np.round([*P2[gl].min(0), *P2[gl].max(0)], 2).tolist(); q['ra'] = np.round([A['L'][0][0], A['L'][0][1]], 3).tolist(); return q, g

# ---------- klipy ludzi: obroty naszych kości ----------
def klatki(g, a, fps):
    """położenia węzłów w kolejnych klatkach"""
    S = a['samplers']; T = max(g.acc(s['input']).max() for s in S); t0 = 0; n = max(2, int(round((T - t0) * fps)) + 1); X = []
    ch = [(c['target']['node'], c['target']['path'], g.acc(S[c['sampler']]['input'])[:, 0], g.acc(S[c['sampler']]['output']), S[c['sampler']].get('interpolation')) for c in a['channels'] if 'node' in c['target'] and c['target']['path'] in ('translation', 'rotation', 'scale')]
    for f in range(n):
        t = t0 + (T - t0) * f / (n - 1); p = [[*q] for q in g.poz]
        for nd, pa, ti, wy, ip in ch:
            if ip == 'CUBICSPLINE': wy = wy[1::3]
            i = int(np.searchsorted(ti, t, 'right')) - 1; i = max(0, min(len(ti) - 1, i)); j = min(len(ti) - 1, i + 1); k = 0 if j == i or ip == 'STEP' else np.clip((t - ti[i]) / (ti[j] - ti[i]), 0, 1); u, v = wy[i], wy[j]
            if pa == 'rotation' and u @ v < 0: v = -v
            q = u + (v - u) * k; p[nd][('translation', 'rotation', 'scale').index(pa)] = q / np.linalg.norm(q) if pa == 'rotation' else q
        X.append(p)
    return X, T
def ort(m): u, _, v = np.linalg.svd(m); return u @ v
def kwat(m):
    w = np.sqrt(max(0, 1 + m[0, 0] + m[1, 1] + m[2, 2])) / 2
    if w > .05: q = [(m[2, 1] - m[1, 2]) / 4 / w, (m[0, 2] - m[2, 0]) / 4 / w, (m[1, 0] - m[0, 1]) / 4 / w, w]
    else:
        i = int(np.argmax(np.diag(m))); j, k = (i + 1) % 3, (i + 2) % 3; s = np.sqrt(max(1e-9, 1 + m[i, i] - m[j, j] - m[k, k])) * 2; q = [0] * 4; q[i] = s / 4; q[j] = (m[j, i] + m[i, j]) / s; q[k] = (m[k, i] + m[i, k]) / s; q[3] = (m[k, j] - m[j, k]) / s
    q = np.array(q); return q / np.linalg.norm(q)
ZRO = {0: 'Hips', 1: 'Torso', 2: 'Head', 3: 'UpperArm.L', 4: 'LowerArm.L', 5: 'UpperArm.R', 6: 'LowerArm.R', 7: 'UpperLeg.L', 8: 'LowerLeg.L', 9: 'UpperLeg.R', 10: 'LowerLeg.R', 16: 'Foot.L', 17: 'Foot.R'}
ROD = {0: -1, 1: 0, 2: 1, 3: 1, 4: 3, 5: 1, 6: 5, 7: 0, 8: 7, 9: 0, 10: 9, 16: 8, 17: 10}
def ruch(g, nazwa, pir, fps=15):
    a = next(a for a in g.d['animations'] if a['name'] == nazwa); im, idx, BM = stawy(g); st = {n: b[:3, 3] for n, b in zip(im, BM)}; wz = dict(zip(im, idx)); B = {n: ort(b[:3, :3]) for n, b in zip(im, BM)}; X, T = klatki(g, a, fps); K = sorted(ZRO); O = np.zeros((len(X), len(K), 4)); Y = np.zeros((len(X), 3))
    rak = {s: obrot(st['LowerArm.' + s] - st['UpperArm.' + s], [z * .1, -.4, 0]) for s, z in (('L', 1), ('R', -1))}; rak2 = {s: obrot(st['LowerArm.' + s] - st['UpperArm.' + s], [z * .025, -.43, 0]) for s, z in (('L', 1), ('R', -1))}; ky = .94 / (st['Neck'][1] - st['UpperLeg.L'][1])
    for f, p in enumerate(X):
        W = swiat(g, p); S = {}
        for k in K:
            n = ZRO[k]; d = ort(W[wz[n]][:3, :3]) @ B[n].T
            if k in (3, 5): d = d @ rak[n[-1]].T
            if k in (4, 6): d = d @ rak2[n[-1]].T
            S[k] = d; r = ROD[k]; q = kwat(d if r < 0 else S[r].T @ d); O[f, K.index(k)] = q if not f or q @ O[f - 1, K.index(k)] >= 0 else -q
        m = (W[wz['UpperLeg.L']][:3, 3] + W[wz['UpperLeg.R']][:3, 3]) / 2; m0 = (st['UpperLeg.L'] + st['UpperLeg.R']) / 2; Y[f] = (m - m0) * ky
    Y[:, [0, 2]] -= Y[0, [0, 2]]
    b = np.round(O * 32767).astype(np.int16).transpose(1, 2, 0).tobytes() + np.round(Y * 8192).astype(np.int16).T.tobytes(); return dict(k=dodaj(b), n=len(X), T=round(float(T), 3), y=float(Y[0, 1].round(3)))

# ---------- zwierzęta: własne kości ----------
def zwierz(plik, spec, fps=12, klipy=None):
    g = G(plik); g.kat = os.path.dirname(plik); im, idx, BM = stawy(g); P, N, J, W, C, R, I = zbierz(g, 0, 1); V = len(P); n = len(im); uz = np.zeros(n); np.add.at(uz, J.reshape(-1), W.reshape(-1)); W0 = swiat(g)
    wezly = [i for i, q in enumerate(g.d['nodes']) if 'skin' in q]; X = {}
    od = np.argsort(-W, 1)[:, :3]; w3 = np.take_along_axis(W, od, 1); w3 /= np.maximum(1e-6, w3.sum(1, keepdims=True)); j3 = np.where(w3 < .02, 0, np.take_along_axis(J, od, 1))
    mam = sorted(set(j3[w3 > 0].reshape(-1).tolist())); nr = {k: i for i, k in enumerate(mam)}; j3 = np.vectorize(lambda k: nr.get(k, 0))(j3)
    # poza spoczynkowa: pierwsza klatka stania, w metrach
    A = {a['name'].split('|')[-1]: a for a in g.d['animations']}; st = next(A[k] for k in ('Idle', 'Swim', 'Tentacle_Idle') if k in A); IB = [np.linalg.inv(b) for b in BM]; X0, _ = klatki(g, st, fps); S0 = swiat(g, X0[0]); K0 = [S0[idx[k]] @ IB[k] for k in range(n)]
    P0 = sum(W[:, k:k + 1] * np.einsum('nij,nj->ni', np.stack(K0)[J[:, k]], np.c_[P, np.ones(V)])[:, :3] for k in range(4)); N0 = norm(sum(W[:, k:k + 1] * np.einsum('nij,nj->ni', np.stack([np.linalg.inv(m[:3, :3]).T for m in K0])[J[:, k]], N) for k in range(4)))
    mi, ma = P0.min(0), P0.max(0); s = spec['H'] / (ma[1] - max(mi[1], 0) if spec.get('dno') else ma[1] - mi[1]); tr = np.array([-(mi[0] + ma[0]) / 2, 0 if spec.get('dno') else -mi[1], -(mi[2] + ma[2]) / 2]); q = zapisz((P0 + tr) * s, N0, j3, w3, C, R, I, 4096); q['bb'] = np.round([*((mi + tr) * s), *((ma + tr) * s)], 3).tolist()
    # każda klatka: macierz kości względem pozy spoczynkowej (obrót, przesunięcie); skali nie ma
    q['kl'] = {}; q['kosci'] = [im[k] for k in mam]; piv = [((S0[idx[k]][:3, 3] + tr) * s) for k in mam]; q['piv'] = np.round(piv, 3).reshape(-1).tolist()
    for a, an in A.items():
        if klipy and a not in klipy: continue
        XX, T = klatki(g, an, fps); O = np.zeros((len(XX), len(mam), 7))
        for f, p in enumerate(XX):
            S = swiat(g, p)
            for i, k in enumerate(mam):
                m = S[idx[k]] @ np.linalg.inv(S0[idx[k]]); r = ort(m[:3, :3]); c = kwat(r); c = -c if f and c @ O[f - 1, i, :4] < 0 else c; O[f, i, :4] = c; O[f, i, 4:] = (S[idx[k]][:3, 3] - S0[idx[k]][:3, 3]) * s
        b = np.round(O[:, :, :4] * 32767).astype(np.int16).transpose(1, 2, 0).tobytes() + np.round(np.clip(O[:, :, 4:], -7.9, 7.9) * 4096).astype(np.int16).transpose(1, 2, 0).tobytes(); q['kl'][a] = dict(k=dodaj(b), n=len(XX), T=round(float(T), 3))
        if a in ('Walk', 'Gallop'):  # prędkość ziemi pod łapą: ile łapa cofa się na sekundę, gdy jest najniżej
            PP = (P0 + tr) * s; v = []
            for zn in (1, -1):
                M = np.where((np.sign(PP[:, 2]) == zn) & (PP[:, 0] > 0))[0]; i = M[np.argmin(PP[M, 1])]; Q = []
                for f in range(len(XX)):
                    r = np.zeros(3)
                    for k in range(3): R3 = O[f, j3[i, k]]; m3 = kw(R3[:4]); r += w3[i, k] * (m3 @ (PP[i] - piv[j3[i, k]]) + piv[j3[i, k]] + R3[4:])
                    Q.append(r)
                Q = np.array(Q); d = np.diff(Q[:, 2]) / (T / (len(XX) - 1)); y = (Q[1:, 1] + Q[:-1, 1]) / 2; v.append(float(np.median(-d[y <= np.quantile(y, .4)])))
            q['kl'][a]['v'] = round(max(v), 3)
    return q

def rzecz(plik, H, zw=1):
    """nieruchomy przedmiot: wysokość H metrów, środek na podłodze"""
    g = G(plik); g.kat = os.path.dirname(plik); W = swiat(g); P, N, C, I = [], [], [], []; o = 0
    for i, n in enumerate(g.d['nodes']):
        if 'mesh' not in n: continue
        m = W[i]; q = np.linalg.inv(m[:3, :3]).T
        for pr in g.d['meshes'][n['mesh']]['primitives']:
            p = g.acc(pr['attributes']['POSITION']); c, _ = barwy(g, pr, len(p), 0, 1); P.append(p @ m[:3, :3].T + m[:3, 3]); N.append(norm(g.acc(pr['attributes']['NORMAL']) @ q.T)); C.append(c); I.append(g.acc(pr['indices']).reshape(-1, 3).astype(int) + o); o += len(p)
    P, N, C, I = map(np.concatenate, (P, N, C, I)); mi, ma = P.min(0), P.max(0); s = H / (ma[1] - mi[1]); P = (P - [(mi[0] + ma[0]) / 2, mi[1], (mi[2] + ma[2]) / 2]) * s; V = len(P); sk = min(4096, int(32000 / np.abs(P).max()))
    q = zapisz(P, N, np.zeros((V, 3), int), np.tile([1., 0, 0], (V, 1)), C, np.zeros(V, int), I, sk); q['sk'] = sk; q['bb'] = np.round([*P.min(0), *P.max(0)], 2).tolist(); return q

if __name__ == '__main__':
    H = dict(ludzie={}, klipy={}, zwierz={}, rzeczy={}); nr = 0
    for p in sorted(glob.glob(LU + '/*.glb')):
        n = os.path.basename(p)[:-4]; q, g = czlowiek(p, nr, 0, None); nr += 1; H['ludzie'][n] = q
        if n == 'Casual_Male':
            for k in ('Defeat', 'Victory', 'Roll', 'PickUp', 'Punch', 'RecieveHit', 'SitDown', 'StandUp', 'Run_Carry', 'Walk_Carry', 'Jump', 'Idle', 'SwordSlash', 'Death'): H['klipy'][k] = ruch(g, k, 0)
    for n in ('Anne', 'Captain_Barbarossa', 'Henry', 'Mako', 'Sharky', 'Skeleton', 'Skeleton_Headless'):
        p = PI + '/Characters_' + n + '.gltf'; q, g = czlowiek(p, nr, 1); H['ludzie']['P_' + n] = q
        if n == 'Henry':
            for k in ('Wave', 'Yes', 'No', 'Duck'): H['klipy'][k] = ruch(g, k, 1)
    WZ = dict(Alpaca=2.0, Bull=1.75, Cow=1.7, Deer=1.5, Donkey=1.6, Fox=.62, Horse=2.15, Horse_White=2.15, Husky=.78, ShibaInu=.62, Stag=2.2, Wolf=.95)
    for n, h in WZ.items(): H['zwierz'][n] = zwierz(ZW + '/' + n + '.glb', dict(H=h))
    H['zwierz']['Shark'] = zwierz(PI + '/Characters_Shark.gltf', dict(H=1.6)); H['zwierz']['Tentacle'] = zwierz(PI + '/Characters_Tentacle.gltf', dict(H=5.5, dno=1))
    H['rzeczy'] = {k: rzecz(PI + '/' + p + '.gltf', h) for k, p, h in (('statek', 'Ship_Large', 19), ('lodka', 'Ship_Small', 7), ('skrzynia', 'Prop_Chest_Gold', .95), ('skrzyniaZ', 'Prop_Chest_Closed', .75), ('beczka', 'Prop_Barrel', 1.0), ('kotwica', 'Prop_Anchor', 1.7), ('monety', 'Prop_Coins', .22), ('wiadroRyb', 'Prop_Bucket_Fishes', .6), ('lutnia', 'Weapon_Lute', 1.0), ('pomost', 'Environment_Dock', 2.4), ('chatka', 'Environment_House1', 5.5), ('palmaP', 'Environment_PalmTree_1', 6.5))}
    h = json.dumps(H, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
    with open(CEL, 'wb') as f: f.write(struct.pack('<4sI', b'GOSC', len(h)) + h + b''.join(kaw))
    print('plik', os.path.getsize(CEL) // 1024, 'KB, nagłówek', len(h) // 1024, 'KB'); 
    for d in ('ludzie', 'zwierz', 'rzeczy'):
        for n, q in H[d].items(): print(n, q['v'], q['t'], q['k'][1] // 1024, 'KB', q.get('ra'), q.get('gl'), q.get('bb'), sum(k['k'][1] for k in q.get('kl', {}).values()) // 1024)
