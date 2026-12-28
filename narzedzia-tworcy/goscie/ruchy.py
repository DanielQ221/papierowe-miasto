"""Ruchy z Universal Animation Library 1 i 2 (Quaternius, CC0) przeliczone na kości naszych postaci: goscie/ruchy.bin.
Użycie: python3 -I ruchy.py ual1.glb ual2.glb plik_wynikowy   (pliki bez kompresji meshopt)"""
import sys, os, json, struct
U1, U2, CEL = sys.argv[1:4]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.argv = ['x', '', '', '', CEL]
import pakuj as P; import numpy as np
NAZ = {'pelvis': 'Hips', 'spine_02': 'Brzuch', 'spine_03': 'Torso', 'neck_01': 'Neck'}
for s in 'lr':
    for a, b in (('upperarm', 'UpperArm'), ('lowerarm', 'LowerArm'), ('thigh', 'UpperLeg'), ('calf', 'LowerLeg'), ('foot', 'Foot')): NAZ[f'{a}_{s}'] = f'{b}.{s.upper()}'
# nazwa w bibliotece: (nazwa w grze, pętla)
K1 = {'Sitting_Enter': ('u_siada', 0), 'Sitting_Idle_Loop': ('u_siedzi', 1), 'Sitting_Talking_Loop': ('u_siedzi_mowi', 1), 'Sitting_Exit': ('u_wstaje_krz', 0), 'PickUp_Table': ('u_bierze', 0), 'Interact': ('u_klika', 0), 'Push_Loop': ('u_pcha', 1), 'Fixing_Kneeling': ('u_naprawia', 1),
      'Crouch_Idle_Loop': ('u_kuca', 1), 'Crouch_Fwd_Loop': ('u_skrada', 1), 'Swim_Fwd_Loop': ('u_plynie', 1), 'Swim_Idle_Loop': ('u_w_wodzie', 1), 'Dance_Loop': ('u_tanczy', 1), 'Idle_Talking_Loop': ('u_mowi', 1), 'Driving_Loop': ('u_jedzie', 1), 'Idle_Loop': ('u_stoi', 1), 'Walk_Formal_Loop': ('u_dumnie', 1), 'Walk_Loop': ('u_idzie', 1), 'Jog_Fwd_Loop': ('u_biegnie', 1), 'Sprint_Loop': ('u_sprint', 1),
      'Roll': ('u_przewrot', 0), 'Hit_Chest': ('u_trafiony', 0), 'Hit_Head': ('u_trafiony2', 0), 'Death01': ('u_pada', 0), 'Punch_Cross': ('u_cios', 0), 'Punch_Jab': ('u_prosty', 0), 'Spell_Simple_Shoot': ('u_wskazuje', 0), 'Jump_Land': ('u_laduje', 0)}
K2 = {'LayToIdle': ('u_wstaje', 0), 'Walk_Carry_Loop': ('u_niesie', 1), 'OverhandThrow': ('u_rzuca', 0), 'Consume': ('u_je', 0), 'Idle_TalkingPhone_Loop': ('u_telefon', 1), 'Idle_FoldArms_Loop': ('u_rece', 1), 'Idle_No_Loop': ('u_nie', 1), 'Yes': ('u_tak', 0), 'Idle_Rail_Loop': ('u_oparty', 1), 'Idle_Rail_Call': ('u_wola', 0),
      'Farm_Harvest': ('u_zbiera', 0), 'Farm_PlantSeed': ('u_sadzi', 0), 'Farm_Watering': ('u_podlewa', 0), 'TreeChopping_Loop': ('u_rabie', 1), 'Chest_Open': ('u_otwiera', 0), 'ClimbUp_1m': ('u_wspina', 0), 'Hit_Knockback': ('u_odrzut', 0), 'Melee_Hook': ('u_hak', 0)}
H = {}
for plik, KK in ((U1, K1), (U2, K2)):
    g = P.G(plik)
    for n in g.d['nodes']: n['name'] = NAZ.get(n.get('name'), n.get('name', ''))
    # plik ma same ruchy bez siatki, więc pozą spoczynkową są położenia węzłów
    W0 = P.swiat(g); nw = [i for i, n in enumerate(g.d['nodes']) if n['name'] in P.ZRO.values() or n['name'] == 'Neck']; ST = ([g.d['nodes'][i]['name'] for i in nw], nw, [W0[i] for i in nw]); P.stawy = lambda g, skin=0, ST=ST: ST
    im, idx, BM = ST; st = {n: b[:3, 3] for n, b in zip(im, BM)}
    if plik == U1: print('biodra', st['UpperLeg.L'].round(3), 'lewa reka', st['UpperArm.L'].round(3), st['LowerArm.L'].round(3), 'szyja', st['Neck'].round(3), 'stopa', st['Foot.L'].round(3))
    noga = 1.08 / st['UpperLeg.L'][1]; tul = .94 / (st['Neck'][1] - st['UpperLeg.L'][1])
    for a, (n, pe) in KK.items():
        q = P.ruch(g, a, 0, 20); I = np.frombuffer(P.zlib.decompress(P.kaw[-1]), np.int16).copy(); m = q['n']; Y = I[-3 * m:].astype(float).reshape(3, m) / 8192 * noga / tul
        # inne proporcje nóg: wysokość bioder liczona tak, żeby stopy stały na ziemi (im bardziej postać stoi, tym mocniej)
        Q = I[:-3 * m].reshape(13, 4, m) / 32767; _a = next(x for x in g.d['animations'] if x['name'] == a); X, _ = P.klatki(g, _a, 20); wz = dict(zip(im, idx))
        for f in range(m):
            W = P.swiat(g, X[f]); o = min(W[wz['Foot.L']][1, 3], W[wz['Foot.R']][1, 3]) * noga; R0 = P.kw(Q[0, :, f]); n2 = []
            for u, l in ((7, 8), (9, 10)): R1 = R0 @ P.kw(Q[u, :, f]); R2 = R1 @ P.kw(Q[l, :, f]); n2.append((R0 @ [.2 if u == 7 else -.2, -.02, 0] + R1 @ [0, -.46, 0] + R2 @ [0, -.5, 0])[1])
            w = np.clip((-min(n2) - .25) / .3, 0, 1); Y[1, f] += (o - min(n2) - 1.1 - Y[1, f]) * w * w * (3 - 2 * w)
        z0 = Y[2, -1] if n in ('u_wstaje', 'u_wstaje_krz') else 0; Y[2] -= z0; Y[0] -= Y[0, -1] if z0 else 0; I[-3 * m:] = np.round(np.clip(Y * 8192, -32000, 32000)).reshape(-1); P.kaw.pop(); P.poz -= q['k'][1]; q['k'] = P.dodaj(I.tobytes()); q['p'] = pe; q.pop('y'); H[n] = q
h = json.dumps(H, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(CEL, 'wb').write(struct.pack('<II', 0x59484352, len(h)) + h + b''.join(P.kaw)); print(len(H), 'ruchów', os.path.getsize(CEL) // 1024, 'KB')
