# wysokości co 1 m: najwyższy trójkąt podłoża (ziemia, ulice, chodniki, promenada). python3 wysokosci.py <surowe dane> <wyjście>
import json, sys, zlib, numpy as np
S = sys.argv[1] + '/'; W = sys.argv[2] + '/'; R = json.load(open(S + 'surowe.json')); B = np.memmap(S + 'surowe.bin', dtype=np.uint8, mode='r')
X0, Z0, NX, NZ = -1350, -1240, 2701, 1691; H = np.full(NZ * NX, -99., np.float32)
TR = np.concatenate([np.frombuffer(B[q[0]:q[0] + q[1]].tobytes(), dtype='<f4').reshape(-1, 3, 3) for q in R['podloze']]).astype(np.float64)
mn = TR.min(1); mx = TR.max(1); e = 1e-4
i0 = np.maximum(0, np.ceil(mn[:, 0] - X0 - e)).astype(int); i1 = np.minimum(NX - 1, np.floor(mx[:, 0] - X0 + e)).astype(int); j0 = np.maximum(0, np.ceil(mn[:, 2] - Z0 - e)).astype(int); j1 = np.minimum(NZ - 1, np.floor(mx[:, 2] - Z0 + e)).astype(int)
D = (TR[:, 1, 2] - TR[:, 2, 2]) * (TR[:, 0, 0] - TR[:, 2, 0]) + (TR[:, 2, 0] - TR[:, 1, 0]) * (TR[:, 0, 2] - TR[:, 2, 2]); ok = (i1 >= i0) & (j1 >= j0) & (np.abs(D) > 1e-6)
ns = i1 - i0 + 1; ms = j1 - j0 + 1; duze = ok & ((ns > 12) | (ms > 12)); male = ok & ~duze
def licz(t, d, X, Z): a, b, c = t[..., 0, :], t[..., 1, :], t[..., 2, :]; u = ((b[..., 2] - c[..., 2]) * (X - c[..., 0]) + (c[..., 0] - b[..., 0]) * (Z - c[..., 2])) / d; v = ((c[..., 2] - a[..., 2]) * (X - c[..., 0]) + (a[..., 0] - c[..., 0]) * (Z - c[..., 2])) / d; w = 1 - u - v; return (u > -e) & (v > -e) & (w > -e), u * a[..., 1] + v * b[..., 1] + w * c[..., 1]
I = np.where(male)[0]   # małe trójkąty wszystkie naraz, po jednym punkcie kratki
for q in range(int(ms[I].max())):
    for p in range(int(ns[I].max())):
        J = I[(ns[I] > p) & (ms[I] > q)]
        if not len(J): continue
        i = i0[J] + p; j = j0[J] + q; m, y = licz(TR[J], D[J], i + X0, j + Z0); np.maximum.at(H, (j * NX + i)[m], y[m].astype(np.float32))
H = H.reshape(NZ, NX)
for k in np.where(duze)[0]:
    X = np.arange(i0[k], i1[k] + 1) + X0; Z = (np.arange(j0[k], j1[k] + 1) + Z0)[:, None]; m, y = licz(TR[k], D[k], X, Z); P = H[j0[k]:j1[k] + 1, i0[k]:i1[k] + 1]; np.copyto(P, np.maximum(P, y), where=m, casting='unsafe')
x = np.arange(NX) + X0; z = np.arange(NZ) + Z0; X, Z = np.meshgrid(x, z); m = H < -90; mi = (np.abs(X) < 778) & (Z > -603) & (Z < 13); print('puste', m.sum(), 'dziury w miescie', (m & mi).sum(), 'male', male.sum(), 'duze', duze.sum())
H[m & mi] = 2.0; H[m & ~mi] = -14; H = np.maximum(H, -14); np.save(S + 'H.npy', H)
def zyg(x, b): x = x.astype(np.int64); d = np.diff(x, prepend=0); q = (d << 1) ^ (d >> 63); return b''.join(((q >> (8 * k)) & 255).astype(np.uint8).tobytes() for k in range(b))
h = np.round(H.astype(np.float64) * 100).astype(np.int64); d2 = h.copy(); d2[1:, :] -= h[:-1, :]; q = zlib.compress(zyg(d2.reshape(-1), 2), 9); open(W + 'wysokosci.bin', 'wb').write(q); print('wysokosci', len(q), H.min(), H.max())
