import re,sys
G=sys.argv[1]
def zam(s,a,b,n=1):
    c=s.count(a)
    if c<1 or (n and c!=n): raise SystemExit(f'nie pasuje ({c}): {a[:100]}')
    return s.replace(a,b)
f=G+'/narzedzia/piecz.gd'; t=open(f).read()
t=zam(t,'const XS := [-330.0, -220.0, -110.0, 0.0, 110.0, 220.0, 330.0]\nconst ZS := [-340.0, -255.0, -170.0, -85.0, 0.0]','''const XS := [-770.0, -660.0, -550.0, -440.0, -330.0, -220.0, -110.0, 0.0, 110.0, 220.0, 330.0, 440.0, 550.0, 660.0, 770.0]
const ZS := [-595.0, -510.0, -425.0, -340.0, -255.0, -170.0, -85.0, 0.0]
const SZX := [-440.0, 0.0, 440.0]     # aleje: po dwa pasy w każdą stronę
const SZZ := [-680.0, -340.0, 0.0]
const ZO := -680.0                    # obwodnica na północ od miasta
# kwartały zajmujące kilka pól siatki: [i, j od północy, ile pól w bok, ile w dół, rodzaj]
const DUZE := [[1, 1, 2, 2, "park2"], [5, 1, 2, 2, "stadion"], [2, 5, 2, 1, "galeria"], [11, 1, 2, 1, "zaklad"]]
const UKLAD := [   # wiersze od północy; litery: rodzaj zabudowy; # pole dużego kwartału; . stare śródmieście
	["wille", "wille", "wille", "wille", "domki", "domki", "szereg", "szereg", "domki", "domki", "straz", "magazyny", "magazyny", "budowa"],
	["wille", "#", "#", "wille", "domki", "#", "#", "osiedle", "osiedle", "domki", "magazyny", "#", "#", "magazyny"],
	["domki", "#", "#", "pastel", "szereg", "#", "#", "krem", "osiedle", "mix", "drapacze", "drapacze", "mix", "stacja"],
	["domki", "szereg", "stacja", "mix", ".", ".", ".", ".", ".", ".", "drapacze", "plac", "drapacze", "osiedle"],
	["osiedle", "pastel", "szpital", "cegla", ".", ".", ".", ".", ".", ".", "drapacze", "drapacze", "budowa", "mix"],
	["domki", "cegla", "#", "#", ".", ".", ".", ".", ".", ".", "centrum", "drapacze", "krem", "osiedle"],
	["apart", "pastel", "pastel", "domki", ".", ".", ".", ".", ".", ".", "apart", "krem", "apart", "pastel"]]''')
t=zam(t,'func hx(x: float) -> float: return 7.0 if x == 0.0 else 6.4\nfunc hz(z: float) -> float: return 7.0 if z == 0.0 else 6.4','''func hx(x: float) -> float: return 7.0 if x in SZX else 6.4
func hz(z: float) -> float: return 7.0 if z in SZZ else 6.4
var KOM := []      # pole siatki -> numer kwartału (wypełnia uklad())
var KW := []       # [i, j, w, h, rodzaj, ziarno losowe, stary numer]
func uklad() -> void:
	for q in 98: KOM.append(-1)
	for j in 4: for i in 6: KW.append([i + 4, j + 3, 1, 1, "", 0, j * 10 + i])
	for d: Array in DUZE: KW.append([d[0], d[1], d[2], d[3], d[4], 2000 + d[1] * 20 + d[0], -1])
	for j in 7: for i in 14: if not UKLAD[j][i] in ["#", "."]: KW.append([i, j, 1, 1, UKLAD[j][i], 1000 + j * 20 + i, -1])
	for n in KW.size(): var q: Array = KW[n]; for b in q[3]: for a in q[2]: assert(KOM[(q[1] + b) * 14 + q[0] + a] == -1); KOM[(q[1] + b) * 14 + q[0] + a] = n
	assert(not KOM.has(-1))
func pole(i: int, j: int) -> int: return KOM[j * 14 + i] if i >= 0 and i < 14 and j >= 0 and j < 7 else -1 - (absi(i) + absi(j)) % 2 - (2 if j < 0 else (4 if j > 6 else (6 if i < 0 else 8)))
func jestP(i: int, j: int) -> bool: return j >= 0 and j < 7 and pole(i - 1, j) != pole(i, j)          # ulica z północy na południe, linia i, wiersz j
func jestK(i: int, j: int) -> bool: return i >= 0 and i < 14 and (j == 0 or j == 7 or pole(i, j - 1) != pole(i, j))   # ulica z zachodu na wschód, linia j, kolumna i''')
# ulice
t=zam(t,'''	for j in ZS.size():
		for i in XS.size(): dane.wezly.append(''','''	for j in ZS.size():
		for i in XS.size():
			var zywy := jestP(i, j - 1) or jestP(i, j) or jestK(i - 1, j) or jestK(i, j)
			if not zywy: dane.wezly.append(null); continue
			dane.wezly.append(''')
t=zam(t,'''	var wz := func(i, j): return j * XS.size() + i
''','''	for x: float in [-440.0, 0.0, 220.0, 440.0]: dane.wezly.append([x, Y, ZO, hx(x), hz(ZO)]); var a: float = hx(x) + RN; var b: float = hz(ZO) + RN; S.q("droga", Vector3(x - a, Y, ZO + b), Vector3(x + a, Y, ZO + b), Vector3(x + a, Y, ZO - b), Vector3(x - a, Y, ZO - b), Color(.4, 0, 0, 0))
	var wz := func(i, j): return j * XS.size() + i if j >= 0 else ZS.size() * XS.size() + i   # j = -1: skrzyżowania na obwodnicy
''')
t=zam(t,'''		for i in XS.size() - 1:
			var a: float = XS[i] + hx(XS[i]) + RN; var b''','''		for i in XS.size() - 1:
			if not jestK(i, j): continue
			var a: float = XS[i] + hx(XS[i]) + RN; var b''')
t=t.replace('odcinek(S, P, hz(ZS[j]), .66 if ZS[j] == 0.0 else .4, true, true)','odcinek(S, P, hz(ZS[j]), .66 if ZS[j] in SZZ else .4, true, true)').replace('hw = hz(ZS[j]), pasy = 2 if ZS[j] == 0.0 else 1, v = 13.0 if ZS[j] == 0.0 else 11.0}','hw = hz(ZS[j]), pasy = 2 if ZS[j] in SZZ else 1, v = 13.0 if ZS[j] in SZZ else 11.0, z = [1, 1]}')
t=zam(t,'''		for j in ZS.size() - 1:
			var a: float = ZS[j] + hz(ZS[j]) + RN''','''		for j in ZS.size() - 1:
			if not jestP(i, j): continue
			var a: float = ZS[j] + hz(ZS[j]) + RN''')
t=t.replace('odcinek(S, P, hx(XS[i]), .66 if XS[i] == 0.0 else .4, true, true)','odcinek(S, P, hx(XS[i]), .66 if XS[i] in SZX else .4, true, true)').replace('hw = hx(XS[i]), pasy = 2 if XS[i] == 0.0 else 1, v = 13.0 if XS[i] == 0.0 else 11.0}','hw = hx(XS[i]), pasy = 2 if XS[i] in SZX else 1, v = 13.0 if XS[i] in SZX else 11.0, z = [1, 1]}')
t=zam(t,'odcinek(S, P, dr.hw, .25, false, false);','var ps: int = dr.get("pasy", 1); odcinek(S, P, dr.hw, .66 if ps > 1 else (.4 if dr.has("prosta") else .25), false, dr.has("prosta") and dr.b[1] == 0);')
t=zam(t,'hw = dr.hw, pasy = 1, v = 14.0}); _barierki(D, P, dr.hw, dr.bar)','hw = dr.hw, pasy = ps, v = dr.get("v", 14.0), poza = 1, z = [0, 1 if dr.has("prosta") and dr.b[1] == 0 else 0]}); _barierki(D, P, dr.hw, dr.bar)')
a=t.index('	var D := [\n		{a = [6, 4]'); b=t.index('	for d: Dictionary in D:\n		var P := gladz')
t=t[:a]+'''	var D := [
		{a = [14, 7], b = [14, 4], hw = 4.6, bar = 1, pk = [Vector2(780.4, 0), Vector2(825, -3), Vector2(880, -20), Vector2(940, -26), Vector2(996, -2), Vector2(1050, 34), Vector2(1095, 24), Vector2(1130, -30), Vector2(1126, -105), Vector2(1078, -170), Vector2(996, -222), Vector2(890, -250), Vector2(825, -256), Vector2(780.4, -255)]},
		{a = [0, 7], b = [0, 5], hw = 4.6, bar = 1, pk = [Vector2(-780.4, 0), Vector2(-828, -2), Vector2(-886, -16), Vector2(-936, -58), Vector2(-952, -118), Vector2(-926, -168), Vector2(-870, -182), Vector2(-820, -171), Vector2(-780.4, -170)]},
		{a = [1, -1], b = [2, -1], hw = 4.4, bar = 0, pk = [Vector2(0, -691), Vector2(0, -732), Vector2(-28, -780), Vector2(-92, -812), Vector2(-160, -838), Vector2(-196, -900), Vector2(-168, -976), Vector2(-96, -1024), Vector2(0, -1022), Vector2(76, -980), Vector2(140, -926), Vector2(208, -880), Vector2(246, -818), Vector2(228, -750), Vector2(220, -718), Vector2(220, -691)]},
		# obwodnica: od zachodniego krańca, nad miastem, do wschodniego
		{a = [0, -1], b = [0, 3], hw = 7.0, bar = 0, pasy = 2, v = 21.0, pk = [Vector2(-451, ZO), Vector2(-540, ZO), Vector2(-660, -682), Vector2(-770, -672), Vector2(-850, -636), Vector2(-893, -566), Vector2(-892, -470), Vector2(-862, -390), Vector2(-822, -350), Vector2(-780.4, -340)]},
		{a = [0, -1], b = [1, -1], hw = 7.0, bar = 0, pasy = 2, v = 21.0, pk = [Vector2(-429, ZO), Vector2(-300, ZO), Vector2(-150, ZO), Vector2(-11, ZO)]},
		{a = [1, -1], b = [2, -1], hw = 7.0, bar = 0, pasy = 2, v = 21.0, pk = [Vector2(11, ZO), Vector2(110, ZO), Vector2(209.6, ZO)]},
		{a = [2, -1], b = [3, -1], hw = 7.0, bar = 0, pasy = 2, v = 21.0, pk = [Vector2(230.4, ZO), Vector2(330, ZO), Vector2(429, ZO)]},
		{a = [3, -1], b = [14, 3], hw = 7.0, bar = 0, pasy = 2, v = 21.0, pk = [Vector2(451, ZO), Vector2(540, ZO), Vector2(660, -682), Vector2(770, -670), Vector2(850, -630), Vector2(893, -560), Vector2(892, -468), Vector2(862, -390), Vector2(822, -350), Vector2(780.4, -340)]},
		{a = [0, -1], b = [3, 0], hw = 7.0, bar = 0, pasy = 2, v = 14.0, prosta = 1, pk = [Vector2(-440, ZO + 11), Vector2(-440, -605.4)]},
		{a = [1, -1], b = [7, 0], hw = 7.0, bar = 0, pasy = 2, v = 14.0, prosta = 1, pk = [Vector2(0, ZO + 11), Vector2(0, -605.4)]},
		{a = [2, -1], b = [9, 0], hw = 6.4, bar = 0, pasy = 1, v = 12.0, prosta = 1, pk = [Vector2(220, ZO + 11), Vector2(220, -605.4)]},
		{a = [3, -1], b = [11, 0], hw = 7.0, bar = 0, pasy = 2, v = 14.0, prosta = 1, pk = [Vector2(440, ZO + 11), Vector2(440, -605.4)]}]
'''+t[b:]
t=zam(t,'			y = z; for i in 6: y[i] = Y; y[n - 1 - i] = Y','			y = z; for i in 6: y[i] = Y; y[n - 1 - i] = Y\n		if d.has("prosta"): y.fill(Y)')
t=zam(t,'	dane.drogi_poza = D\n','	for x: float in [-440.0, 0.0, 220.0, 440.0]: var W := PackedVector3Array(); for q in range(-12, 13, 3): W.append(Vector3(x + q, Y, ZO)); W.append(Vector3(x, Y, ZO + q))\n	for x: float in [-440.0, 0.0, 220.0, 440.0]:\n		var W := PackedVector3Array(); for q in range(-12, 13, 3): W.append(Vector3(x + q, Y, ZO)); W.append(Vector3(x, Y, ZO + q))\n		te.dodaj_droge(W, 9.0)\n	dane.drogi_poza = D\n')
t=t.replace('	for x: float in [-440.0, 0.0, 220.0, 440.0]: var W := PackedVector3Array(); for q in range(-12, 13, 3): W.append(Vector3(x + q, Y, ZO)); W.append(Vector3(x, Y, ZO + q))\n','')
# kwartały
a=t.index('func bloki() -> void:'); b=t.index("			var ziel := typ in [")
t=t[:a]+'''func bloki() -> void:
	for nr in KW.size():
		if true:
			var kw: Array = KW[nr]; var i: int = kw[0]; var j: int = kw[1]; var rz: int = 6 - j; var x0: float = XS[i] + hx(XS[i]); var x1: float = XS[i + kw[2]] - hx(XS[i + kw[2]]); var z0: float = ZS[j] + hz(ZS[j]); var z1: float = ZS[j + kw[3]] - hz(ZS[j + kw[3]]); var B := Domy.new(); B.R.seed = 100 + kw[6] if kw[6] >= 0 else kw[5]; R.seed = 500 + kw[6] if kw[6] >= 0 else kw[5] + 7; B.czc = czc; var S := B.W; var ch := 3.6; var tr := Color(1, 1, 1)
			dane.bloki_mapa.append([x0, z0, x1, z1]); var typ: String = kw[4]
			if kw[6] >= 0: i -= 4; j -= 3; rz = 3 - j; typ = [["hotel", "pastel", "krem", "zegar", "cegla", "rynek"], ["wille", "wille", "mix", "krem", "mix", "domki"], ["wille", "wille", "centrum", "centrum", "centrum", "boisko"], ["park", "wille", "centrum", "centrum", "mix", "domki"]][rz][i]
			nowe = kw[6] < 0
'''+t[b:]
t=zam(t,'var ziel := typ in ["wille", "domki", "park", "boisko"];','var ziel := typ in ["wille", "domki", "park", "boisko", "park2", "osiedle", "apart", "szpital"];')
t=zam(t,'''Z1 := z1 - ch; var DX := X1 - X0; var DZ := Z1 - Z0; var y := YC
''','''Z1 := z1 - ch; var DX := X1 - X0; var DZ := Z1 - Z0; var y := YC
			B.E.q("gladki", Vector3(x0, YC, z1), Vector3(x1, YC, z1), Vector3(x1, YC, z0), Vector3(x0, YC, z0), Color("7d8f4f") if ziel else Color("b9ab96"))
''')
t=zam(t,'				"pastel", "krem", "cegla", "mix":\n					var g := 13.0; var mi: int = {pastel = 1, krem = 2, cegla = 2, mix = 4}[typ]; var ma: int = {pastel = 3, krem = 4, cegla = 4, mix = 7}[typ]','				"pastel", "krem", "cegla", "mix", "szereg":\n					var g := 13.0; var mi: int = {pastel = 1, krem = 2, cegla = 2, mix = 4, szereg = 1}[typ]; var ma: int = {pastel = 3, krem = 4, cegla = 4, mix = 7, szereg = 2}[typ]')
t=zam(t,'			"mix": pierzeja_mix(st); st = B.styl(_mix(pi))','''			"mix": pierzeja_mix(st); st = B.styl(_mix(pi))
			"szereg": st = B.styl({mat = "cegla" if R.randf() < .45 else "tynk", kol = CEG[R.randi() % CEG.size()] if R.randf() < .45 else PAST[R.randi() % PAST.size()], pi = pi, sklep = false, markizy = false, ph = 3.4, fh = 3.1, gzyms = 1, att = .6, balkony = 0, bw = R.randf_range(2.6, 3.4), okienn = R.randf() < .5, trim = Color("f5f1e8"), jasne = R.randf() < .7})''')
t=zam(t,'''		if R.randf() < .85:
			var q: Array = NAZWY[nn % NAZWY.size()]; nn += 1;''','''		if sty == "szereg":
			if dane.domy.size() < 90 and R.randf() < .5: _dom_drzwi(B)
		elif R.randf() < .85:
			var LN: Array = NAZWY + NAZWY2 if nowe else NAZWY; var q: Array = LN[nn % LN.size()]; nn += 1;''')
t=zam(t,'var nn := 0\n','''var nowe := false
# szyldy tylko w nowych dzielnicach
var NAZWY2 := [["KEBAB", "beb"], ["SUSHI", "beb"], ["DELIKATESY", "beb"], ["MEBLE", "beb"], ["ELEKTRONIKA", "beb"], ["BISTRO", "pac"], ["PIEROGI", "gra"], ["PRALNIA", "beb"], ["KRAWIEC", "beb"], ["ANTYKI", "beb"], ["SPORT", "beb"], ["LODZIARNIA", "pac"], ["PĄCZKI", "gra"], ["RAMEN", "beb"], ["ZOOLOGICZNY", "gra"], ["NALEŚNIKI", "gra"]]
const URZEDY2 := ["BIURA", "BANK VENTURA", "HOTEL MEWA", "TELEWIZJA", "GALERIA", "BIURA", "KLINIKA", "POCZTA", "RESTAURACJA", "BIURA", "HOTEL PALMA", "KOMENDA"]
func _dom_drzwi(B: Domy) -> void: var dd: Array = B.drz[-1]; dane.domy.append([snappedf(dd[0].x, .01), snappedf(dd[0].y, .01), snappedf(dd[0].z, .01), snappedf(atan2(dd[1].x, dd[1].z), .001)])
var nn := 0
''')
t=zam(t,'[Color("8c4a34"), Color("6a5a52"), Color("a5583a")][R.randi() % 3]); var dd: Array = B.drz[-1]; dane.domy.append([snappedf(dd[0].x, .01), snappedf(dd[0].y, .01), snappedf(dd[0].z, .01), snappedf(atan2(dd[1].x, dd[1].z), .001)])','[Color("8c4a34"), Color("6a5a52"), Color("a5583a")][R.randi() % 3]); _dom_drzwi(B)')
t=zam(t,'				"centrum":\n					var kl := (j * 7 + i * 3) % 5;','				"centrum", "drapacze":\n					var kl := (j * 7 + i * 3) % 5;')
t=zam(t,'var s := (kl + q * 2 + rz) % 6;','var s := (kl + q * 2 + rz) % 6 if typ == "centrum" else 6 + (i * 5 + rz * 3 + q * 3) % 8;')
t=zam(t,'var un: String = URZEDY[un_ % URZEDY.size()]; un_ += 1; ','var un: String = URZEDY[un_ % URZEDY.size()] if not nowe else URZEDY2[un2 % URZEDY2.size()]; \n						if nowe: un2 += 1\n						else: un_ += 1\n						')
t=zam(t,'var un_ := 0\n','var un_ := 0\nvar un2 := 0\n')
t=zam(t,'''							5: B.wieza([[24, 28, 0, 122]], Color("cfd4d6"), Vector2(2.7, 3.7), .6, 2, 1)
''','''							5: B.wieza([[24, 28, 0, 122]], Color("cfd4d6"), Vector2(2.7, 3.7), .6, 2, 1)
							6: B.wieza([[27, 28, 0, 142], [22, 23, 142, 168]], Color("6fb0ac"), Vector2(3.0, 3.8), .93, 0, 1)
							7: B.wieza([[22, 30, 0, 204]], Color("6d5844"), Vector2(2.8, 3.7), .9, 2, 3)
							8:
								for w: float in [-1.0, 1.0]: B.ust(Transform3D(Basis(), P[q] + Vector3(w * 7.6, 9.6, 0))); B.wieza([[12, 26, 0, 148 + w * 11]], Color("dfe5e8"), Vector2(3.0, 3.7), .86, 0, 3)
								B.ust(Transform3D(Basis(), P[q] + Vector3(0, 9.6, 0))); for u: Siatka in [B.W, B.E]: u.box("wieza", Vector3(0, 92, 0), Vector3(4, 8, 12), Color(.6, .72, .78, .9), 0, true)
							9: B.wieza([[29, 30, 0, 66], [23, 24, 66, 118], [17, 17, 118, 152], [10, 10, 152, 170]], Color("eadfc6"), Vector2(2.5, 3.6), .32, 1, 1)
							10: B.walec(13.5, 0, 158, Color("9fc0cf"), Vector2(2.6, 3.8), .94); B.W.obrot("metal", Vector3(0, 161, 0), [[.5, 0], [.3, 12], [0, 24]], 6, Color("d5d8da"))
							11: B.wieza([[26, 27, 0, 126]], Color("f6f4ee"), Vector2(3.2, 3.7), .62, 3, 2)
							12: B.wieza([[30, 28, 0, 88], [20, 22, 88, 184]], Color("4f86b8"), Vector2(3.1, 3.8), .95, 0, 3)
							13: B.wieza([[30, 15, 0, 112]], Color("c98a5a"), Vector2(3.0, 3.5), .5, 1, 0)
''')
t=zam(t,'				"park":\n','				"stadion", "galeria", "park2", "osiedle", "magazyny", "zaklad", "stacja", "apart", "budowa", "plac", "szpital", "straz": _nowy(B, typ, X0, X1, Z0, Z1, y, i, rz)\n				"park":\n')
t=zam(t,'			_chodnik_rzeczy(B, x0, z0, x1, z1, rz, i, typ)','			_chodnik_rzeczy(B, x0, z0, x1, z1, rz, i, typ, kw)')
t=zam(t,'K.name = "Blok_%d_%d_%s" % [i, rz, typ]','K.name = "Blok_%d_%d_%s" % [kw[0], 6 - kw[1], typ]')
t=zam(t,'			# obwód dla pieszych: 8 punktów','			wezel(B.E.mesh(mat), "zdala", K, 420, 0, false)\n			# obwód dla pieszych: 8 punktów')
# chodnik: skrzyżowania w środku dłuższego boku, aleje
t=zam(t,'rz: int, i: int, typ: String) -> void:\n	B.ust(Transform3D());','rz: int, i: int, typ: String, kw: Array) -> void:\n	B.ust(Transform3D());')
t=zam(t,'var pal := morze or aleja','var sz1: bool = (a.z in [z0, z1] and (snappedf(a.z + (7.0 if s == 0 else -7.0), .1) in SZZ)) if s % 2 == 0 else snappedf(a.x + (7.0 if s == 1 else -7.0), .1) in SZX;\n		var LT := []\n		if s % 2 == 0: for q in range(kw[0] + 1, kw[0] + kw[2]): LT.append(absf(XS[q] - a.x))\n		else: for q in range(kw[1] + 1, kw[1] + kw[3]): LT.append(absf(ZS[q] - a.z))\n		var zle := func(d: float, m: float) -> bool:\n			for e: float in LT: if absf(d - e) < m: return true\n			return false\n		var pal := morze or nowe and sz1 or not nowe and aleja')
t=zam(t,'		while x < L - 12.0:\n			var p := a + r * x - n * .95','		while x < L - 12.0:\n			if zle.call(x, 17.5): x += 1.6; continue\n			var p := a + r * x - n * .95')
t=zam(t,'if (s % 2 == 0 and not morze and not (rz == 3 and s == 2)) or (s % 2 == 1 and absf(a.x) > 8 and absf(a.x) < 325):','if not sz1 and not morze and absf(a.x + n.x * 12.0) < 775.0 and a.z + n.z * 12.0 > -600.0 or (s % 2 == 0 and absf(a.x) > 700 and not sz1 and not morze and a.z + n.z * 12.0 > -600.0):')
t=zam(t,'if R.randf() < .3: var p := a + r * q + n * 1.35;','if not zle.call(q, 21.0) and R.randf() < .3: var p := a + r * q + n * 1.35;')
# sygnalizacja
a=t.index('	for j in ZS.size():\n		for i in range(1, XS.size() - 1):\n			if not (XS[i] == 0.0'); b=t.index('			var zap := []\n')
t=t[:a]+'''	for w: int in dane.wezly.size():
		if true:
			if dane.wezly[w] == null: continue
			var X: float = dane.wezly[w][0]; var ZW: float = dane.wezly[w][2]; var i := XS.find(X); var j := ZS.find(ZW); var ob := j < 0
			var ram := [ob and X in [0.0, 220.0], true, true, true] if ob else [jestP(i, j - 1) or j == 0 and X in [-440.0, 0.0, 220.0, 440.0], jestK(i, j), jestP(i, j), jestK(i - 1, j)]   # północ, wschód, południe, zachód
			if not ob and (i == 0 or i == XS.size() - 1 or not (X in SZX or ZW in SZZ or ZW == -170.0) or ram.count(true) < 3): continue
'''+t[b:]
t=zam(t,'if ZS[j] == 0.0 and s == 2: continue','if not ram[[0, 3, 2, 1][s]]: continue')
l=t[t.index('func sygnalizacja'):t.index('# ---------- nabrzeże')]
l2=l.replace('hx(XS[i])','hx(X)').replace('hz(ZS[j])','hz(ZW)').replace('Vector3(XS[i], YC, ZS[j])','Vector3(X, YC, ZW)').replace('{w = j * XS.size() + i, g = zap}','{w = w, g = zap}')
t=t.replace(l,l2)
# nabrzeże na całą szerokość
t=zam(t,'	for q in 14:\n		var a := -340.0 + q * 680.0 / 14; var b := a + 680.0 / 14;','	for q in 32:\n		var a := -780.0 + q * 1560.0 / 32; var b := a + 1560.0 / 32;')
t=zam(t,'for q in 13: var xs := -312.0 + q * 52.0; if absf(xs + 150) > 14 and absf(xs - 141) > 12: prz','for q in 29: var xs := -728.0 + q * 52.0; if absf(xs + 150) > 14 and absf(xs - 141) > 12 and absf(xs + 560) > 9: prz')
t=zam(t,'var prz := [[-157.0, -143.0, 0], [137.0, 146.0, 0]];','var prz := [[-157.0, -143.0, 0], [137.0, 146.0, 0], [-564.0, -556.0, 0]];')
t=zam(t,'var od := -340.0\n	for q: Array in prz + [[340.0, 340.0, 0]]:','var od := -780.0\n	for q: Array in prz + [[780.0, 780.0, 0]]:')
t=zam(t,'	var x := -330.0; var k := 0\n	while x < 332.0:\n		var p := Vector3(x, y, z + 1.3)\n		if k % 3 == 0:','	var x := -330.0 - 53 * 8.2; var k := -53\n	while x < 772.0:\n		var p := Vector3(x, y, z + 1.3)\n		if posmod(k, 3) == 0:')
t=zam(t,'		if k % 4 == 1: _lawka(B.N, p + Vector3(4, 0, 2.6), PI)\n		if k % 9 == 4: _lada','		if posmod(k, 4) == 1: _lawka(B.N, p + Vector3(4, 0, 2.6), PI)\n		if posmod(k, 9) == 4: _lada')
t=zam(t,'	for q in 150:\n		var px := R.randf_range(-320, 320); if absf(px + 150) < 16','	for q in 380:\n		var px := R.randf_range(-755, 755); if absf(px + 560) < 12 or absf(px + 470) < 44 or absf(px + 150) < 16')
t=zam(t,'for px in [-255.0, -60.0, 40.0, 262.0]:','for px in [-690.0, -610.0, -400.0, -255.0, -60.0, 40.0, 262.0, 400.0, 540.0, 690.0]:')
t=zam(t,'	_molo(B); _przystan(B)\n','	_molo(B); _przystan(B); _plaza_zachod(B)\n')
t=zam(t,'for px in range(-318, 330, 4):','for px in range(-758, 770, 4):'); t=zam(t,'or absf(px) > 300:','or absf(px) > 742:')
t=zam(t,'	for q in 7: dane.lodzie.append([[-240, 95, 0], [30, 110, 0], [60, 150, 2], [250, 120, 2], [-80, 170, 2], [330, 170, 1], [-300, 140, 1]][q])','	for q in [[-240, 95, 0], [30, 110, 0], [60, 150, 2], [250, 120, 2], [-80, 170, 2], [330, 170, 1], [-300, 140, 1], [-640, 150, 2], [-480, 175, 0], [470, 130, 2], [620, 160, 1], [740, 190, 0]]: dane.lodzie.append(q)')
# okolice
t=zam(t,'_plaski(-250, 300, -720, -390, 24, 40, 21.0)','_plaski(-250, 300, -1060, -735, 24, 40, 21.0)'); t=t.replace('_plaski(-150, 130, -700, -430, 14, 34, 11.0) if false else _kemp_miejsce()','_kemp_miejsce()')
t=zam(t,'while n < 16 and pr < 4000:','while n < 30 and pr < 9000:')
t=zam(t,'var x := R.randf_range(-600, -385) if st == 0 else (R.randf_range(400, 660) if st == 1 else R.randf_range(-260, 290)); var z := R.randf_range(-230, -10) if st < 2 else R.randf_range(-720, -400);','var x := R.randf_range(-1040, -825) if st == 0 else (R.randf_range(840, 1100) if st == 1 else R.randf_range(-260, 290)); var z := R.randf_range(-560, -10) if st < 2 else R.randf_range(-1060, -740);')
t=zam(t,'for i in 9000:\n		var x := R.randf_range(-760, 780); var z := R.randf_range(-860, 160);','for i in 23000:\n		var x := R.randf_range(-1200, 1220); var z := R.randf_range(-1190, 160);')
t=zam(t,'var poln := z < -380;','var poln := z < -700;')
t=zam(t,'for i in 2600:   # krzaki i trawa przy drogach\n		var x := R.randf_range(-560, 700); var z := R.randf_range(-700, 60);','for i in 7000:   # krzaki i trawa przy drogach\n		var x := R.randf_range(-1000, 1140); var z := R.randf_range(-1040, 60);')
t=zam(t,'if d < 6.5 or d > 26','if d < 9.0 or d > 28')
t=zam(t,'for i in 150: var x := R.randf_range(-700, 760); var z := R.randf_range(-800, 170);','for i in 330: var x := R.randf_range(-1140, 1200); var z := R.randf_range(-1140, 170);')
t=zam(t,'var z := -452.0 + absf(i - 5) * 1.5;','var z := -796.0 + absf(i - 5) * 1.5;')
# ziemia
t=zam(t,'	for a in range(-9, 9):\n		for b in range(-9, 4):','	var KD := Node3D.new(); KD.name = "TerenD"; kor.add_child(KD); KD.owner = kor\n	for a in range(-14, 14):\n		for b in range(-13, 5):')
t=zam(t,'if absf(x0 + 50) < 330 and z0 + 50 < 0 and z0 + 50 > -340 and mx - mn < .3: continue','if absf(x0 + 50) <= 720.0 and z0 + C <= 0 and z0 >= -595.0 and mx - mn < .3: continue')
t=zam(t,'if cy > .3 and h < 3.0','if cy > .3 and h < 3.0') if False else t
t=zam(t,'var cy := clampf(smoothstep(480.0, 560.0, x) + smoothstep(-500.0, -540.0, x) * .5, 0, 1)\n','var cy := clampf(smoothstep(920.0, 1000.0, x) + smoothstep(-940.0, -980.0, x) * .5, 0, 1)\n')
t=zam(t,'	# mapa dna dla wody\n','			# to samo w rzadszej siatce, na duże odległości\n			if n > 2:\n				var S2 := Siatka.new(); var p2 := S2.pw("teren"); var n2 := 9; var s2 := C / (n2 - 1); var dl := 0.0\n				for j in n2: for i in n2: var x := x0 + i * s2; var z := z0 + j * s2; var kk := roundi(j * (n - 1.0) / (n2 - 1)) * n + roundi(i * (n - 1.0) / (n2 - 1)); p2.v.append(Vector3(x, p.v[kk].y - .25, z)); p2.n.append(p.n[kk]); p2.u.append(Vector2.ZERO); p2.u2.append(Vector2.ZERO); p2.c.append(p.c[kk])\n				for j in n2 - 1: for i in n2 - 1: var q := j * n2 + i; p2.i.append_array(PackedInt32Array([q, q + 1, q + n2, q + 1, q + n2 + 1, q + n2]))\n				for e in 4:\n					for i in n2 - 1:\n						var ia: int = [i, (n2 - 1) * n2 + i, i * n2, i * n2 + n2 - 1][e]; var ib: int = [i + 1, (n2 - 1) * n2 + i + 1, (i + 1) * n2, (i + 1) * n2 + n2 - 1][e]; var k := p2.v.size()\n						for q in [ia, ib]: for d in 2: p2.v.append(p2.v[q] - Vector3(0, 9.0 * d, 0)); p2.n.append(p2.n[q]); p2.u.append(Vector2.ZERO); p2.u2.append(Vector2.ZERO); p2.c.append(p2.c[q])\n						p2.i.append_array(PackedInt32Array([k, k + 1, k + 2, k + 2, k + 1, k + 3, k, k + 2, k + 1, k + 2, k + 3, k + 1]))\n				wezel(S2.mesh(mat, false), "zd_%d_%d" % [a, b], KD, 0, 0, false)\n	# mapa dna dla wody (tylko wersja Godot)\n')
a=t.index('	var W := 900; var H := 600; var im := Image.create'); b=t.index('	# góry i wyspy w oddali'); t=t[:a]+t[b:]
t=zam(t,'_dal(S, sz, 0.0, 0.0, 2300.0, 1500.0, 240)','_dal(S, sz, 0.0, 0.0, 2900.0, 1500.0, 260)'); t=zam(t,'var r := lerpf(880.0, r1 + gr, t); var x := cos(f) * r; var z := sin(f) * r;','var r := lerpf(1330.0, r1 + gr, t); var x := cos(f) * r; var z := sin(f) * r * lerpf(.93, 1.0, t);')
t=zam(t,'	materialy(); rosliny(); drogi_poza();','	uklad(); dane.xs = XS; dane.zs = ZS; dane.kom = KOM; dane.szx = SZX; dane.szz = SZZ; materialy(); rosliny(); drogi_poza();')
t=zam(t,'budki = [], lawki','budki = [], stacje = [], lawki')
t=zam(t,'if mn > -7.0 or blisko: kol_siatki.append','if mx > -6.0 or blisko: kol_siatki.append')
t=t.rstrip('\n')+'\n\n'+open(sys.argv[2]).read()
open(f,'w').write(t); print('ok')
