# ---------- zabudowa nowych dzielnic ----------
func _k(B: Domy, o: Vector3, r: Vector3, ry := 0.0) -> void: kol.append([B.W.T * Transform3D(Basis(Vector3.UP, ry), o + Vector3(0, r.y * .5, 0)), r])   # bryła zderzeń: o środek podstawy
func _parking(B: Domy, x0: float, x1: float, z: float, przod: int, ile := .5) -> void:   # rząd miejsc; białe linie i czasem auto
	var x := x0
	while x <= x1 + .1:
		B.W.box("gladki", Vector3(x, .02, z), Vector3(.12, .012, 5.2), Color("e8e6e0"))
		if x + 2.7 <= x1 + .1 and R.randf() < ile: var p := B.W.T * Vector3(x + 1.35, .02, z); dane.parking.append([p.x, p.y, p.z, 0.0 if przod else PI])
		x += 2.7
func _drzewa(B: Domy, L: Array, ile: int, x0: float, x1: float, z0: float, z1: float, zajete: Array, a := .75, b := 1.1) -> void:   # drzewa tam, gdzie nic nie stoi: zajete [x, z, pół szer., pół gł.]
	var pop := []
	for q in ile * 4:
		if ile <= 0: return
		var x := R.randf_range(x0, x1); var z := R.randf_range(z0, z1); var ok := true
		for w: Array in zajete: if absf(x - w[0]) < w[2] + 1.6 and absf(z - w[1]) < w[3] + 1.6: ok = false; break
		if not ok: continue
		for w: Vector2 in pop: if w.distance_to(Vector2(x, z)) < 3.6: ok = false; break
		if not ok: continue
		pop.append(Vector2(x, z)); B.ro(L[R.randi() % L.size()], Vector3(x, 0, z), R.randf_range(a, b)); _k(B, Vector3(x, 0, z), Vector3(.5, 3, .5)); ile -= 1
func _kontener(B: Domy, o: Vector3, ry: float, c: Color, wys := 1) -> void:
	for h in wys:
		var k: Color = c if h == 0 else [Color("b5452f"), Color("2f6f9e"), Color("d9a23a"), Color("4f7a4a"), Color("8d9296")][(h * 3 + int(absf(o.x))) % 5]; B.W.box("gladki", o + Vector3(0, h * 2.6, 0), Vector3(2.44, 2.58, 6.1), k, ry); var Zz := B.N.T; B.N.T = Zz * Transform3D(Basis(Vector3.UP, ry), o + Vector3(0, h * 2.6, 0))
		for s: float in [-1.0, 1.0]: for q in 10: B.N.box("gladki", Vector3(s * 1.23, .12, -2.75 + q * .61), Vector3(.05, 2.34, .3), k.darkened(.16), 0, false, false)
		B.N.box("metal", Vector3(0, .1, 3.07), Vector3(2.3, 2.4, .04), k.darkened(.08)); for q: float in [-.5, .5]: B.N.box("metal", Vector3(q, .15, 3.12), Vector3(.05, 2.3, .05), Color("c9ccd0"))
		B.N.T = Zz
	_k(B, o, Vector3(2.44, 2.58 * wys, 6.1), ry)
func _komin(B: Domy, o: Vector3, h: float, r: float) -> void:
	var il := 8
	for q in il: var a := lerpf(r, r * .62, float(q) / il); var b := lerpf(r, r * .62, float(q + 1) / il); for u: Siatka in [B.W, B.E]: u.obrot("gladki", o + Vector3(0, h * q / il, 0), [[a, 0], [b, h / il]], 14, Color("d8d3ca") if q < il - 3 or q % 2 else Color("c8412f"))
	B.W.obrot("gladki", o + Vector3(0, h - .1, 0), [[r * .64, 0], [r * .64, .5], [r * .5, .5], [r * .5, -.6]], 14, Color("8d8a85")); B.W.box("neon", o + Vector3(0, h + .6, r * .5), Vector3(.5, .5, .5), Color(1, .1, .06, 0), 0, true); _k(B, o, Vector3(r * 1.75, h, r * 1.75))

func _nowy(B: Domy, typ: String, X0: float, X1: float, Z0: float, Z1: float, y: float, i: int, rz: int) -> void:
	var S := B.W; var N := B.N; var cx := (X0 + X1) * .5; var cz := (Z0 + Z1) * .5; var DX := X1 - X0; var DZ := Z1 - Z0; var BI := Color("f4f2ec"); var M0 := Transform3D(Basis(), Vector3(cx, y, cz)); B.ust(M0)
	match typ:
		"osiedle":   # cztery bloki z balkonami, zieleń, trzepak, ławki
			var KO := [Color("f0e4cc"), Color("d9e4e2"), Color("f2d3b4"), Color("cfdcc0"), Color("e9c9b8")]; var pas := [Color("d9774a"), Color("3f8f9a"), Color("c9a23a"), Color("5f8a56"), Color("a8584a")]; var k0 := R.randi() % 5; var Zj := []
			for q in 4:
				var w := 36.0; var gl := 12.0; var o := Vector3(-23.5 if q % 2 == 0 else 23.5, 0, -24.0 if q < 2 else 17.0); var pi: int = [6, 9, 5, 7][(q + k0) % 4]; B.ust(M0 * Transform3D(Basis(), o)); var st := B.styl({mat = "tynk", kol = KO[(k0 + q / 2) % 5], pi = pi, sklep = false, markizy = false, ph = 3.0, fh = 2.85, gzyms = 0, att = .7, balkony = 1, szklane = false, bw = 3.6, ow = 1.9, oh = 1.55, opaski = false, trim = Color("f1eee6"), bar = pas[(k0 + q / 2) % 5]}); B.dom(w, gl, st); _dom_drzwi(B)
				for s: float in [-1.0, 1.0]: S.box("gladki", Vector3(s * (w * .5 - 1.1), 0, gl * .5 + .04), Vector3(2.1, st.h, .08), pas[(k0 + q / 2) % 5]); B.E.box("gladki", Vector3(s * (w * .5 - 1.1), 0, gl * .5 + .1), Vector3(2.1, st.h, .08), pas[(k0 + q / 2) % 5])
				S.box("beton", Vector3(0, 0, gl * .5 + 1.6), Vector3(3.0, .04, 3.2), Color("c2bbb0")); S.box("beton", Vector3(0, 0, gl * .5 + 3.4), Vector3(w + 4, .04, 1.6), Color("c2bbb0")); Zj.append([o.x, o.z + 1.6, w * .5, gl * .5 + 3.0])
			B.ust(M0); var z := -4.5; S.box("droga", Vector3(0, -.09, z), Vector3(DX - 8, .1, 5.6), Color(.4, 0, 0, 0)); S.box("beton", Vector3(0, -.07, z - 5.3), Vector3(DX - 8, .08, 5.0), Color("8d8a88")); _parking(B, -DX * .5 + 6, DX * .5 - 6, z - 5.4, 1, .42); Zj.append([0.0, z - 2.5, DX * .5, 7.0])
			for q: float in [-1.6, 1.6]: S.rura("metal", Vector3(q, 0, 29.5), Vector3(q, 2.2, 29.5), .05, Color("6b7075"), 6); _k(B, Vector3(q, 0, 29.5), Vector3(.2, 2.2, .2))
			S.rura("metal", Vector3(-1.6, 2.15, 29.5), Vector3(1.6, 2.15, 29.5), .05, Color("6b7075"), 6); S.rura("metal", Vector3(-1.6, 1.4, 29.5), Vector3(1.6, 1.4, 29.5), .04, Color("6b7075"), 6); Zj.append([0.0, 29.5, 3.0, 2.0])
			for q in 4: _lawka(B.N, Vector3(-30 + q * 20, 0, 5.2), PI); Zj.append([-30.0 + q * 20, 5.2, 1.4, 1.2])
			for q in 3: S.box("gladki", Vector3(-3.2 + q * 3.2 + (30 if q == 9 else 0), 0, -31.5), Vector3(1.3, 1.25, 1.0), [Color("3f7a4a"), Color("d9a23a"), Color("2f6fa8")][q]); _k(B, Vector3(-3.2 + q * 3.2, 0, -31.5), Vector3(1.3, 1.25, 1.0))
			Zj.append([0.0, -31.5, 5.0, 1.6]); _drzewa(B, ["drzewo", "drzewo", "kokos"], 20, -DX * .5 + 2, DX * .5 - 2, -DZ * .5 + 2, DZ * .5 - 2, Zj, .7, 1.05)
		"apart":   # apartamentowce nad morzem, basen, palmy
			var Zj := []; var KO: Array = [[Color("fbf7ef"), Color("2f9c95")], [Color("f7e2d2"), Color("e8604c")], [Color("e6f0f2"), Color("3f7fc0")]][i % 3]
			for q in 2:
				var o := Vector3(-24.0 if q == 0 else 24.0, 0, -8.0 + q * 3.0); B.ust(M0 * Transform3D(Basis(), o)); S.box("kamien", Vector3(0, 0, 0), Vector3(36, .3, 22), Color("e3d8c4")); _k(B, Vector3.ZERO, Vector3(36, .3, 22)); B.ust(M0 * Transform3D(Basis(), o + Vector3(0, .3, 0))); var pi := 10 + (q * 3 + i) % 5; B.dom(30, 16, B.styl({kol = KO[0], pi = pi, ph = 4.6, fh = 3.15, balkony = 2, szklane = true, gzyms = 0, att = 1.2, bw = 3.75, ow = 2.7, oh = 2.2, opaski = false, trim = Color("ffffff"), mar = KO[1], jasne = true})); var un: String = ["HOTEL MEWA", "RESTAURACJA"][q]; _wejscie(B, un); B.szyld(un, "mon" if q == 0 else "pac", 1.4 if q == 0 else 1.2, Vector3(0, 5.7, 8.35), NEO[(i + q) % 7]); Zj.append([o.x, o.z, 18.5, 11.5])
			B.ust(M0); S.box("gladki", Vector3(0, .02, 21), Vector3(30, .12, 13), Color("f7f4ec")); S.box("basen", Vector3(0, .05, 21), Vector3(27, .12, 10), Color(.1, .74, .82)); Zj.append([0.0, 21.0, 16.0, 7.5]); Zj.append([-24.0, 14.0, 3.0, 16.0]); Zj.append([24.0, 14.0, 3.0, 16.0])
			for q in 2: S.box("chodnik", Vector3(-24 + q * 48, .01, 18), Vector3(4, .04, 28), Color("e0d3bc"))
			for q in 10: var lx := -12.5 + q * 2.8; B.N.box("gladki", Vector3(lx, .22, 29.2), Vector3(.66, .08, 1.7), [Color("fdf6e6"), KO[1].lightened(.3)][q % 2], 0, true); B.N.box("deski", Vector3(lx, .1, 29.2), Vector3(.5, .14, 1.4), Color("b08a5c")); Zj.append([lx, 29.2, .4, 1.0])
			_drzewa(B, ["palma", "palma", "kokos"], 22, -DX * .5 + 2, DX * .5 - 2, -DZ * .5 + 2, DZ * .5 - 2, Zj, .75, 1.1); for q in 60: var a := R.randf_range(-DX * .5 + 2, DX * .5 - 2); if absf(a) > 17 and absf(absf(a) - 24) > 3.5: B.ro("krzew" if q % 3 else "kwiat", Vector3(a, .3, DZ * .5 - 1.6), R.randf_range(.6, .9))
		"magazyny":   # hale, rampy, kontenery
			B.ust(Transform3D()); plac(S, "beton", X0, Z0, X1, Z1, y + .012, Color("9c9890")); B.ust(M0); var KO := [Color("b9c2c6"), Color("c7b08a"), Color("9fb0a0"), Color("b8745c")]
			for q in 2:
				var o := Vector3(-24.0 if q == 0 else 23.0, 0, -15.0); var c: Color = KO[(i + rz + q) % 4]; B.ust(M0 * Transform3D(Basis(), o)); var st := B.styl({mat = "cegla" if (i + q) % 3 == 0 else "beton", kol = c, pi = 0, ph = 8.0, att = .2, sklep = false, markizy = false, gzyms = 0, bw = 5.0, ow = 2.6, oh = 1.3, opaski = false, jasne = false}); B.dom(40, 28, st, ["pusta", "okna", "okna", "okna"]); B.dwusp(Vector3(0, 8.0, 0), 40, 28, 3.2, Color("8d9498"), "beton", c, .4)
				for g in 4:   # bramy z rampą
					var gx := -15.0 + g * 9.0; if g == 3: continue
					S.box("metal", Vector3(gx, 1.1, 14.02), Vector3(4.4, 4.2, .12), Color("e2e4e2")); for h in 7: N.box("metal", Vector3(gx, 1.2 + h * .58, 14.1), Vector3(4.3, .05, .04), Color("aab0b2")); S.box("beton", Vector3(gx, 0, 15.4), Vector3(5.4, 1.1, 2.6), Color("a9a59c")); _k(B, Vector3(gx, 0, 15.4), Vector3(5.4, 1.1, 2.6)); for s: float in [-2.4, 2.4]: S.box("gladki", Vector3(gx + s, .3, 16.75), Vector3(.3, .7, .16), Color("2a2a2a"))
				B._drzwi(Vector3(15.5, 0, 14.05), Vector3.RIGHT, Vector3.BACK, 2.5, Color("5f7a8c")); _wejscie(B, "MAGAZYN"); B.szyld("MAGAZYN", "beb", 1.5, Vector3(12.5, 5.0, 14.2), NEO[(i + q) % 7], 0, "neon", Color("26221f"))
			B.ust(M0); var KN := [Color("b5452f"), Color("2f6f9e"), Color("d9a23a"), Color("4f7a4a"), Color("8d9296"), Color("a85a3a")]
			for q in 9:
				if q == 4 or q == 5: continue
				_kontener(B, Vector3(-40 + q * 9.4, 0, 25.5 + (q % 2) * 1.2), (R.randf() - .5) * .12 + (0.0 if q % 3 else PI / 2), KN[(q + i) % 6], 1 + (q + rz) % 3)
			for q in 3: var p := M0 * Vector3(-6.0 + q * 6.4, 0, 8.0); if R.randf() < .7: dane.parking.append([p.x, p.y, p.z, PI])
		"zaklad":   # elektrociepłownia: kominy, chłodnie, silosy
			B.ust(Transform3D()); plac(S, "beton", X0, Z0, X1, Z1, y + .012, Color("9c9890")); B.ust(M0 * Transform3D(Basis(), Vector3(-52, 0, -8))); B.dom(56, 34, B.styl({mat = "cegla", kol = Color("a8604a"), pi = 1, ph = 8.0, fh = 8.0, att = 1.0, sklep = false, markizy = false, gzyms = 1, bw = 5.6, ow = 3.0, oh = 5.5, opaski = false, jasne = false}), ["okna", "okna", "okna", "okna"]); B._drzwi(Vector3(0, 0, 17.05), Vector3.RIGHT, Vector3.BACK, 2.6, Color("5f7a8c")); _wejscie(B, "ELEKTROCIEPŁOWNIA"); B.szyld("ELEKTROCIEPŁOWNIA", "beb", 2.2, Vector3(0, 7.4, 17.3), Color("ffb02e"), 0, "neon", Color("26221f"))
			B.ust(M0); for q in 3: _komin(B, Vector3(-68 + q * 14, 0, -28.5), 74 - q * 6, 2.6)
			for q in 2:   # chłodnie kominowe
				var o := Vector3(18 + q * 36, 0, -8); for u: Siatka in [B.W, B.E]: u.obrot("beton" if u == B.W else "gladki", o, [[14.6, 0], [12.2, 9], [10.2, 20], [9.3, 30], [9.7, 38], [10.4, 43], [9.9, 43], [9.0, 36]], 22, Color("cfcac0")); _k(B, o, Vector3(26.5, 43, 20)); _k(B, o, Vector3(20, 43, 26.5))
			for q in 4: var o := Vector3(80 + (q % 2) * 9.5, 0, -22 + (q / 2) * 9.5); for u: Siatka in [B.W, B.E]: u.obrot("metal", o, [[4, 0], [4, 15], [2.4, 17], [0, 17.6]], 16, Color("c9ced0")); _k(B, o, Vector3(7, 17, 7))
			for h: float in [5.4, 6.6]: S.rura("metal", Vector3(-24, h, 6), Vector3(76, h, 6), .42, Color("b8bec2") if h < 6 else Color("c98a3a"), 8)
			for q in 9: S.box("metal", Vector3(-20 + q * 12, 0, 6), Vector3(.35, 7.0, .35), Color("6b7075")); _k(B, Vector3(-20 + q * 12, 0, 6), Vector3(.4, 7, .4))
			for q in 7: _kontener(B, Vector3(-86 + q * 8.0, 0, 26.0), .05 * (q % 3), [Color("b5452f"), Color("2f6f9e"), Color("d9a23a"), Color("8d9296")][q % 4], 1 + q % 2)
			_parking(B, 6, 84, 26.5, 0, .45)
		"stacja":   # stacja paliw z myjnią, z tyłu kamienice
			B.ust(Transform3D()); pierzeja(B, Vector3(X1, y, Z0), Vector3.LEFT, DX, 13, "mix" if rz > 2 else "pastel", 2, 3); plac(S, "beton", X0, Z0 + 14, X1, Z1, y + .012, Color("96928c")); B.ust(M0)
			var o := Vector3(12, 0, 14); S.box("gladki", o + Vector3(0, 5.2, 0), Vector3(30, .9, 15), Color("f6f4ee"), 0, true); S.box("gladki", o + Vector3(0, 5.35, 0), Vector3(30.2, .36, 15.2), Color("e5483a")); B.E.box("gladki", o + Vector3(0, 5.2, 0), Vector3(30, .9, 15), Color("f6f4ee"), 0, true)
			for a: float in [-10.0, 10.0]: for b: float in [-4.6, 4.6]: S.box("gladki", o + Vector3(a, 0, b), Vector3(.5, 5.2, .5), Color("f1efe8")); _k(B, o + Vector3(a, 0, b), Vector3(.5, 5, .5))
			for q in 6: S.box("neon", o + Vector3(-11 + (q % 3) * 11, 5.12, -3.6 + (q / 3) * 7.2), Vector3(3.2, .06, 1.0), Color(1, .97, .9, .1), 0, true)
			for a: float in [-10.0, 0.0, 10.0]:
				S.box("beton", o + Vector3(a, 0, 0), Vector3(1.5, .16, 7.6), Color("d8d3c8")); _k(B, o + Vector3(a, 0, 0), Vector3(1.4, 1.75, 6.2))
				for b: float in [-2.4, 2.4]:
					S.box("gladki", o + Vector3(a, .16, b), Vector3(.62, 1.62, 1.1), Color("f4f2ec")); S.box("gladki", o + Vector3(a, 1.35, b), Vector3(.66, .34, .9), Color("26303a")); S.box("gladki", o + Vector3(a, .16, b), Vector3(.66, .5, 1.12), Color("e5483a")); for s: float in [-1.0, 1.0]: B.N.box("gladki", o + Vector3(a + s * .36, .9, b + .32), Vector3(.1, .34, .16), Color("2f8f4a")); B.N.rura("gladki", o + Vector3(a + s * .36, 1.1, b + .32), o + Vector3(a + s * .42, .35, b - .1), .025, Color("222222"), 5)
				var p := M0 * (o + Vector3(a + 3.0, 0, 0)); dane.stacje.append([p.x, p.z])
			B.ust(M0 * Transform3D(Basis(), Vector3(12, 0, -7.5))); B.dom(20, 9, B.styl({kol = Color("f6efe0"), pi = 0, ph = 4.2, att = .9, mar = Color("e5483a"), markizy = false})); _wejscie(B, "PALIWO"); B.szyld("PALIWO", "beb", 1.2, Vector3(0, 5.0, 4.75), Color("ff5a3c"), 0, "neon", Color("26221f"))
			B.ust(M0 * Transform3D(Basis(), Vector3(-30, 0, 6))); B.dom(12, 20, B.styl({kol = Color("dcebf0"), pi = 0, ph = 4.6, att = .5, sklep = false, markizy = false, gzyms = 0, bw = 4.0, ow = 2.4, oh = 2.2}), ["pusta", "okna", "pusta", "okna"]); S.box("metal", Vector3(0, .02, 10.05), Vector3(4.6, 3.7, .1), Color("3f5a68")); B._drzwi(Vector3(4.2, 0, 10.05), Vector3.RIGHT, Vector3.BACK, 2.4, Color("2f8fd0")); _wejscie(B, "MYJNIA"); B.szyld("MYJNIA", "beb", 1.0, Vector3(0, 4.45, 10.3), Color("2fd6ff"), 0, "neon", Color("1f2c36"))
			B.ust(M0); S.box("metal", Vector3(38, 0, 28), Vector3(.5, 8.6, .5), Color("8d9296")); S.box("gladki", Vector3(38, 5.6, 28), Vector3(4.2, 3.0, .5), Color("e5483a"), 0, true); for s: float in [-1.0, 1.0]: B.szyld("PALIWO", "beb", .8, Vector3(38, 7.5, 28 + s * .3), Color("fff0c0"), 0.0 if s > 0 else PI)
			_k(B, Vector3(38, 0, 28), Vector3(.6, 8, .6)); _parking(B, -20, -4, 26, 0, .5)
		"szpital":
			var Zj := [[0.0, -10.0, 34.0, 13.0], [0.0, 16.0, 26.0, 12.0], [34.0, 14.0, 10.0, 16.0]]; B.ust(M0 * Transform3D(Basis(), Vector3(-6, 0, -12))); B.dom(56, 20, B.styl({kol = Color("f7f8f6"), pi = 5, ph = 4.6, fh = 3.4, att = 1.0, sklep = true, markizy = false, balkony = 0, gzyms = 1, bw = 3.5, ow = 2.4, oh = 1.8, opaski = false, trim = Color("cfe0e2"), mar = Color("d8403a")})); _wejscie(B, "SZPITAL"); B.szyld("SZPITAL", "beb", 2.4, Vector3(0, 20.2, 10.3), Color("ff5a3c"), 0, "neon", Color("f4f6f6"))
			for q in [[4.4, 1.4], [1.4, 4.4]]: S.box("gladki", Vector3(22, 13.0 + (4.4 - q[1]) * .5, 10.12), Vector3(q[0], q[1], .14), Color("d8302a"), 0, true)
			S.obrot("beton", Vector3(-14, 22.0, 0), [[7.5, 0], [7.5, .5], [0, .5]], 24, Color("6b7075")); S.obrot("gladki", Vector3(-14, 22.52, 0), [[6.4, 0], [6.4, .02], [5.9, .02]], 24, Color("f4d23a")); for q in [[-1.5, 0.0, .6, 4.4], [1.5, 0.0, .6, 4.4], [0.0, 0.0, 3.0, .6]]: S.box("gladki", Vector3(-14 + q[0], 22.53, q[1]), Vector3(q[2], .03, q[3]), BI)
			B.ust(M0 * Transform3D(Basis(), Vector3(34, 0, -12))); B.dom(20, 20, B.styl({kol = Color("e8eeee"), pi = 2, ph = 4.6, fh = 3.4, sklep = false, markizy = false, bw = 3.4, ow = 2.2, gzyms = 1, trim = Color("cfe0e2")}))
			B.ust(M0); S.box("beton", Vector3(-4, .005, 15), Vector3(60, .03, 26), Color("a9a59c")); S.box("gladki", Vector3(-6, 3.7, 1.8), Vector3(16, .4, 7), Color("f4f6f6"), 0, true); for a: float in [-13.0, 1.0]: S.box("metal", Vector3(a, 0, 4.8), Vector3(.35, 3.7, .35), Color("9aa1a4")); _k(B, Vector3(a, 0, 4.8), Vector3(.4, 3.7, .4))
			_parking(B, -30, 22, 24.5, 0, .5); _drzewa(B, ["drzewo", "kokos"], 14, -DX * .5 + 2, DX * .5 - 2, -DZ * .5 + 2, DZ * .5 - 2, Zj + [[-4.0, 15.0, 31.0, 14.0]], .7, 1.0)
		"straz":   # straż pożarna i komenda
			B.ust(Transform3D()); plac(S, "beton", X0, Z0, X1, Z1, y + .012, Color("a39f97")); B.ust(M0 * Transform3D(Basis(), Vector3(-24, 0, 4))); B.dom(36, 20, B.styl({mat = "cegla", kol = Color("b5523c"), pi = 1, ph = 5.4, fh = 3.6, sklep = false, markizy = false, gzyms = 1, bw = 4.0, ow = 1.8, oh = 1.9, trim = Color("efe6d4")}), ["pusta", "okna", "okna", "okna"]); for q in 3: S.box("metal", Vector3(-12 + q * 8.6, .02, 10.06), Vector3(6.4, 4.4, .12), Color("d8302a")); for h in 5: B.N.box("gladki", Vector3(-12 + q * 8.6, .7 + h * .8, 10.14), Vector3(6.0, .06, .04), Color("a82420"))
			B._drzwi(Vector3(15.4, 0, 10.05), Vector3.RIGHT, Vector3.BACK, 2.6, Color("d8302a")); _wejscie(B, "STRAŻ POŻARNA"); B.szyld("STRAŻ POŻARNA", "beb", 1.6, Vector3(-2, 6.6, 10.3), Color("ff5a3c"), 0, "neon", Color("26221f")); B.ust(M0 * Transform3D(Basis(), Vector3(-38, 0, -14))); S.box("cegla", Vector3.ZERO, Vector3(6, 24, 6), Color("b5523c")); B.E.box("gladki", Vector3.ZERO, Vector3(6, 24, 6), Color("a8583f")); B.kopert(Vector3(0, 24, 0), 6, 6, 3, Color("6a5a52"), .5); _k(B, Vector3.ZERO, Vector3(6, 24, 6))
			B.ust(M0 * Transform3D(Basis(), Vector3(26, 0, 0))); B.dom(30, 22, B.styl({mat = "kamien", kol = Color("dfe3e4"), pi = 3, ph = 4.8, fh = 3.6, markizy = false, gzyms = 2, bw = 3.4, trim = Color("4f6f96"), mar = Color("2f5fa0")})); _wejscie(B, "KOMENDA"); B.szyld("KOMENDA", "beb", 1.5, Vector3(0, 6.0, 11.3), Color("5fa8ff"), 0, "neon", Color("22303f")); B.ust(M0); _parking(B, 12, 40, 24, 0, .7)
			S.rura("metal", Vector3(2, 0, 20), Vector3(2, 9, 20), .07, Color("e6e8ea"), 7); S.box("gladki", Vector3(3.1, 7.9, 20), Vector3(2.0, .55, .04), Color("f4f2ec"), 0, true); S.box("gladki", Vector3(3.1, 7.35, 20), Vector3(2.0, .55, .04), Color("d8302a"), 0, true); _k(B, Vector3(2, 0, 20), Vector3(.3, 6, .3))
		"budowa":   # szkielet wieżowca i żuraw
			B.ust(Transform3D()); plac(S, "beton", X0, Z0, X1, Z1, y + .012, Color("a8987e")); var o := Vector3(-16, 0, -4); var il := 15; B.ust(M0 * Transform3D(Basis(), o))
			for h in il + 1: for u: Siatka in [B.W, B.E]: if u == B.W or h % 3 == 0 or h == il: u.box("beton" if u == B.W else "gladki", Vector3(0, h * 3.6 + (.0 if h else -.02), 0), Vector3(28, .34, 26), Color("bdb7ab"), 0, true)
			for a in 5: for b in 4: S.box("beton", Vector3(-13.2 + a * 6.6, .3, -12.2 + b * 8.13), Vector3(.7, il * 3.6 + (2.4 if (a + b) % 2 else 1.2), .7), Color("b1aba0"), 0, false); if (a == 0 or a == 4) and b in [0, 3]: B.E.box("gladki", Vector3(-13.2 + a * 6.6, 0, -12.2 + b * 8.13), Vector3(.9, il * 3.6 + 2, .9), Color("a9a398"))
			S.box("beton", Vector3(0, 0, 0), Vector3(8, il * 3.6 + 4.5, 7), Color("a39d92")); B.E.box("gladki", Vector3.ZERO, Vector3(8, il * 3.6 + 4.5, 7), Color("9c968b")); for h in 9: S.box("gladki", Vector3(0, h * 3.6 + .5, 13.1), Vector3(27.4, 2.9, .1), Color("3f8f6a") if h > 5 else Color("cfdde0"))
			_k(B, Vector3.ZERO, Vector3(28.4, il * 3.6, 26.4)); B.ust(M0); var c := Color("f2b632"); var zx := 14.0; var zz := -10.0; var hh := 74.0
			for u: Siatka in [B.W, B.E]:
				for a: float in [-.9, .9]: for b: float in [-.9, .9]: u.box("gladki", Vector3(zx + a, 0, zz + b), Vector3(.24, hh, .24), c)
				u.box("gladki", Vector3(zx - 14, hh, zz), Vector3(52, .3, .3), c, 0, true); u.box("gladki", Vector3(zx - 14, hh + 1.6, zz), Vector3(50, .2, .2), c, 0, true); u.box("gladki", Vector3(zx, hh, zz), Vector3(1.6, 8, 1.6), c); u.box("beton" if u == B.W else "gladki", Vector3(zx + 10.5, hh - 2.2, zz), Vector3(3.4, 2.6, 1.6), Color("8d8a85"), 0, true)
			for h in 24: S.rura("gladki", Vector3(zx - .9, h * 3.05, zz + .9), Vector3(zx + .9, h * 3.05 + 3, zz + .9), .07, c, 4); S.rura("gladki", Vector3(zx + .9, h * 3.05, zz - .9), Vector3(zx - .9, h * 3.05 + 3, zz - .9), .07, c, 4)
			for q in 17: S.rura("gladki", Vector3(zx + 11 - q * 3, hh + .2, zz), Vector3(zx + 9.5 - q * 3, hh + 1.7, zz), .06, c, 4); S.rura("gladki", Vector3(zx + 9.5 - q * 3, hh + 1.7, zz), Vector3(zx + 8 - q * 3, hh + .2, zz), .06, c, 4)
			S.rura("metal", Vector3(zx - 26, hh, zz), Vector3(zx - 26, hh - 13, zz), .04, Color("333333"), 4); S.box("gladki", Vector3(zx - 26, hh - 14, zz), Vector3(3.4, 1.0, 1.4), Color("c9a27a"), 0, true); S.box("neon", Vector3(zx, hh + 8.2, zz), Vector3(.6, .6, .6), Color(1, .1, .06, 0), 0, true); S.box("beton", Vector3(zx, 0, zz), Vector3(5, 1.2, 5), Color("8d8a85")); _k(B, Vector3(zx, 0, zz), Vector3(5, 1.2, 5)); _k(B, Vector3(zx, 0, zz), Vector3(2.2, hh, 2.2))
			var fx := DX * .5 - 1.0; var fz := DZ * .5 - 1.0   # ogrodzenie z bramą od południa
			for e in [[-fx, -fz, fx, -fz], [fx, -fz, fx, fz], [-fx, -fz, -fx, fz], [-fx, fz, 18.0, fz], [28.0, fz, fx, fz]]: var L := Vector2(e[2] - e[0], e[3] - e[1]).length(); var ry := 0.0 if e[1] == e[3] else PI / 2; var m := Vector3((e[0] + e[2]) * .5, 0, (e[1] + e[3]) * .5); S.box("gladki", m + Vector3(0, .1, 0), Vector3(L, 1.95, .06), Color("dfe4e6"), ry); S.box("gladki", m + Vector3(0, 1.2, 0), Vector3(L, .4, .08), Color("f2b632"), ry, true); _k(B, m, Vector3(L, 2.2, .16), ry)
			for q in 3: _kontener(B, Vector3(38, 0, -24 + q * 7.4), 0, [Color("e9e6de"), Color("3f7f9a"), Color("e9e6de")][q], 2)
			for q in 5: S.box("deski", Vector3(24 + (q % 3) * 3.2, 0, 14 + (q / 3) * 4.0), Vector3(2.4, .9 + .3 * (q % 2), 1.6), Color("c49a68")); _k(B, Vector3(24 + (q % 3) * 3.2, 0, 14 + (q / 3) * 4.0), Vector3(2.4, 1.0, 1.6))
			S.obrot("gladki", Vector3(6, 0, 20), [[4.2, 0], [2.4, 1.3], [.8, 2.2], [0, 2.4]], 12, Color("d9bf8a")); _k(B, Vector3(6, 0, 20), Vector3(5, 1.6, 5))
		"plac":   # główny plac z najwyższą wieżą miasta
			B.ust(Transform3D()); plac(S, "chodnik", X0, Z0, X1, Z1, y + .012, Color("dccfb8")); B.ust(M0 * Transform3D(Basis(), Vector3(0, 0, -10))); S.box("kamien", Vector3.ZERO, Vector3(40, .3, 40), Color("d8ccb8")); _k(B, Vector3.ZERO, Vector3(40, .3, 40)); B.ust(M0 * Transform3D(Basis(), Vector3(0, .3, -10)))
			B.dom(34, 34, B.styl({mat = "kamien", kol = Color("e8e2d6"), pi = 1, ph = 6.2, fh = 4.6, bw = 4.2, ow = 3.2, oh = 3.4, markizy = false, opaski = false, gzyms = 1, jasne = true})); _wejscie(B, "WIEŻA VENTURA"); B.szyld("WIEŻA VENTURA", "beb", 1.9, Vector3(0, 7.7, 17.45), Color("ffd24a"), 0, "neon", Color("26221f")); B.ust(M0 * Transform3D(Basis(), Vector3(0, 11.4, -10)))
			B.wieza([[29, 29, 0, 82], [24, 24, 82, 152], [18, 18, 152, 206], [11, 11, 206, 236]], Color("7fa3b8"), Vector2(2.9, 3.8), .92, 0, 1); for u: Siatka in [B.W, B.E]: u.obrot("metal", Vector3(0, 236, 0), [[1.4, 0], [.9, 16], [.3, 40], [0, 46]], 8, Color("dfe3e6"))
			for h: float in [82.0, 152.0, 206.0]: var w: float = {82.0: 29.0, 152.0: 24.0, 206.0: 18.0}[h]; for s: float in [-1.0, 1.0]: S.box("neon", Vector3(0, h + .3, s * (w * .5 + .25)), Vector3(w, .3, .1), Color(1, .82, .4, 0)); S.box("neon", Vector3(s * (w * .5 + .25), h + .3, 0), Vector3(.1, .3, w), Color(1, .82, .4, 0))
			B.ust(M0); for s: float in [-1.0, 1.0]: S.obrot("kamien", Vector3(s * 33, 0, 14), [[6.2, 0], [6.2, .7], [5.6, .7], [5.6, .35]], 26, Color("e2d5bb")); S.obrot("basen", Vector3(s * 33, .5, 14), [[5.7, 0], [0, .01]], 26, Color(.12, .6, .7)); S.obrot("metal", Vector3(s * 33, .3, 14), [[.5, 0], [.35, 2.2], [1.5, 2.9], [.2, 4.6], [0, 4.8]], 12, Color("c9a45c")); _k(B, Vector3(s * 33, 0, 14), Vector3(10.4, .8, 10.4)); _k(B, Vector3(s * 33, 0, 14), Vector3(1.2, 4.4, 1.2))
			for q in 12: var o := Vector3(-41.0 + (q % 6) * 16.4, 0, 28.0 if q < 6 else -31.5); B.ro("palma", o, R.randf_range(.85, 1.05)); _k(B, o, Vector3(.55, 3, .55)); S.box("kamien", o, Vector3(2.4, .45, 2.4), Color("d9c8a6")); _k(B, o, Vector3(2.4, .45, 2.4))
			for q in 6: _lawka(B.N, Vector3(-30 + q * 12, 0, 24.2), 0)
			for s: float in [-1.0, 1.0]: B.ust(M0 * Transform3D(Basis(), Vector3(s * 34, 0, -14))); B.dom(15, 18, B.styl({kol = Color("f6efe0"), pi = 1, ph = 4.4, gzyms = 1, mar = Color("2f6f5a")})); var un: String = "KAWA" if s < 0 else "KSIĄŻKI"; _wejscie(B, un); B.szyld(un, "pac" if s < 0 else "beb", .9, Vector3(0, 5.3, 9.3), NEO[2 if s < 0 else 1])
		"galeria":   # dwupiętrowe centrum handlowe z parkingiem
			B.ust(Transform3D()); plac(S, "beton", X0, Z0 + 38, X1, Z1, y + .012, Color("8d8a88")); var SK := ["ELEKTRONIKA", "MODA", "GALERIA VENTURA", "ZABAWKI", "SPORT"]; var w := 36.0
			for q in 5:
				var sr := q == 2; B.ust(M0 * Transform3D(Basis(), Vector3((q - 2) * w, 0, -DZ * .5 + 17.5 + (1.5 if sr else 0.0)))); var h := 3 if sr else 1; B.dom(w - .04, 32 if not sr else 35, B.styl({kol = [Color("f3ede0"), Color("e8dccb"), Color("fbf8f2")][q % 3], pi = h, ph = 5.6, fh = 4.6, att = 1.3, bw = 4.5, ow = 3.6, oh = 3.6, markizy = false, opaski = false, gzyms = 1, trim = Color("ffffff"), mar = NEO[q], jasne = true}), ["przod", "okna", "okna", "okna"]); _wejscie(B, SK[q]); B.szyld(SK[q], ["beb", "beb", "mon", "gra", "beb"][q] if not sr else "beb", 1.7 if not sr else 2.7, Vector3(0, 7.9 if not sr else 17.4, 16.4 if not sr else 17.95), NEO[(q + 1) % 7], 0, "neon", Color("2a2a30"))
			B.ust(M0 * Transform3D(Basis(), Vector3(0, 20.6, -DZ * .5 + 19))); for u: Siatka in [B.W, B.E]: u.obrot("szklo" if u == B.W else "gladki", Vector3.ZERO, [[9, 0], [8.2, 3.2], [5.6, 5.6], [0, 6.8]], 20, Color("a9d3dc")); u.obrot("gladki", Vector3(0, -.4, 0), [[9.6, 0], [9.6, .8], [8.9, .8]], 20, BI)
			B.ust(M0); for r_ in 2: var zp := DZ * .5 - 6.0 - r_ * 14.0; _parking(B, -94, -10, zp, 0 if r_ == 0 else 1, .5); _parking(B, 10, 94, zp, 0 if r_ == 0 else 1, .5)
			for q in 6: var o := Vector3(-84 + q * 33.6, 0, DZ * .5 - 13.0); S.box("beton", o, Vector3(5, .16, 1.5), Color("cfc8bb")); B.ro("palma", o, .8); _k(B, o, Vector3(.55, 3, .55)); if q % 2: latarnia(S, o + Vector3(1.6, .1, 0), Vector3.BACK)
			for q in 5: _lawka(B.N, Vector3(-60 + q * 30, 0, 6.6), 0)
		"park2":   # wielki park miejski: staw, alejki, altana, polana
			var Zj := [[-28.0, 6.0, 34.0, 27.0], [0.0, 0.0, 2.6, DZ * .5], [0.0, -38.0, DX * .5, 2.6], [0.0, 46.0, DX * .5, 2.6], [58.0, 4.0, 9.0, 9.0], [58.0, -60.0, 20.0, 14.0]]
			for q in [[0.0, 0.0, 4.4, DZ], [0.0, -38.0, DX, 4.4], [0.0, 46.0, DX, 4.4]]: S.box("chodnik", Vector3(q[0], .0, q[1]), Vector3(q[2], .035, q[3]), Color("d9c7a4"))
			for m in ["kamien", "basen"]:   # staw o nieregularnym brzegu
				var s := S.pw(m); var k := s.v.size(); var c := Color("bfae90") if m == "kamien" else Color(.07, .4, .46); var rr := 1.07 if m == "kamien" else 1.0; var hh := .03 if m == "kamien" else .06; s.v.append(S.T * Vector3(-28, hh, 6)); s.n.append(Vector3.UP); s.u.append(Vector2.ZERO); s.u2.append(Vector2.ZERO); s.c.append(c)
				for q in 49: var f := q * TAU / 48; var d := 1.0 + .13 * sin(f * 3.0 + 1.0) + .08 * sin(f * 5.0); var p := Vector3(-28 + cos(f) * 29 * d * rr, hh, 6 + sin(f) * 21 * d * rr); s.v.append(S.T * p); s.n.append(Vector3.UP); s.u.append(Vector2(p.x, p.z)); s.u2.append(Vector2.ZERO); s.c.append(c)
				for q in 48: s.i.append_array(PackedInt32Array([k, k + 1 + q, k + 2 + q]))
			_k(B, Vector3(-28, 0, 6), Vector3(44, .55, 32)); for q in 26: var f := q * TAU / 26; _glaz(S, Vector3(-28 + cos(f) * 31.5 * (1.0 + .13 * sin(f * 3.0 + 1.0) + .08 * sin(f * 5.0)), .05, 6 + sin(f) * 23 * (1.0 + .13 * sin(f * 3.0 + 1.0) + .08 * sin(f * 5.0))), R.randf_range(.35, .8))
			var a := Vector3(58, 0, 4); S.obrot("kamien", a, [[7, 0], [7, .4], [0, .4]], 8, Color("d8ccb8")); _k(B, a, Vector3(11.5, .4, 11.5)); for q in 8: var f := q * TAU / 8; var p := a + Vector3(cos(f) * 5.8, .4, sin(f) * 5.8); S.obrot("gladki", p, [[.2, 0], [.16, .3], [.14, 3.4], [.22, 3.6]], 8, BI); _k(B, p, Vector3(.4, 3.4, .4))
			S.obrot("gladki", a + Vector3(0, 4.0, 0), [[7.2, 0], [4.0, 1.7], [.6, 2.9], [0, 3.6]], 16, Color("4f8f83")); B.E.obrot("gladki", a + Vector3(0, 4.0, 0), [[7.2, 0], [0, 3.4]], 8, Color("4f8f83")); S.box("beton", Vector3(58, .01, -60), Vector3(38, .04, 26), Color("c25a3f")); for s: float in [-1.0, 1.0]: S.box("gladki", Vector3(58 + s * 17, .045, -60), Vector3(.12, .01, 24), BI); S.box("gladki", Vector3(58, .045, -60 + s * 11), Vector3(34, .01, .12), BI)
			S.box("metal", Vector3(58, 0, -60), Vector3(.1, 1.05, 23), Color("e8e8e8")); _k(B, Vector3(58, 0, -60), Vector3(.2, 1.05, 23));
			for q in 22: var t := (q % 11) * 17.0 - 85.0; if absf(t) > 4: _lawka(B.N, Vector3(t, 0, -34.9 if q < 11 else 42.9), PI)
			B.ust(Transform3D()); for q in 14: var t := (q % 7) * 28.0 - 84.0; latarnia(S, Vector3(cx + t + 7, y, cz + (-41.2 if q < 7 else 49.2)), Vector3.ZERO, 1)
			for q in 5: latarnia(S, Vector3(cx + 3.2, y, cz - 64 + q * 32), Vector3.ZERO, 1)
			B.ust(M0); _drzewa(B, ["drzewo", "drzewo", "drzewo", "kokos", "sosna"], 150, -DX * .5 + 2, DX * .5 - 2, -DZ * .5 + 2, DZ * .5 - 2, Zj, .75, 1.35); for q in 900: var g := Vector3(R.randf_range(-DX * .5 + 1, DX * .5 - 1), 0, R.randf_range(-DZ * .5 + 1, DZ * .5 - 1)); if absf(g.x) > 3 and absf(g.z + 38) > 3 and absf(g.z - 46) > 3 and Vector2((g.x + 28) / 35.0, (g.z - 6) / 27.0).length() > 1.0: B.ro("trawa" if q % 9 else "kwiat", g, R.randf_range(.5, .95), Color.WHITE if q % 9 else [Color(1, .6, .7), Color(1, .9, .5), Color(.8, .7, 1)][q % 3])
		"stadion":
			B.ust(Transform3D()); plac(S, "chodnik", X0, Z0, X1, Z1, y + .012, Color("cfc3ae")); B.ust(M0); var n := 48; var a0 := 50.0; var b0 := 34.0; var KS := [Color("e8503c"), Color("f4f2ec"), Color("2f6fa8")]
			for g in 12: S.box("gladki", Vector3(-41.25 + g * 7.5, .02, 0), Vector3(7.5, .03, 56), Color("4f9a3a") if g % 2 else Color("5fae46")); B.E.box("gladki", Vector3(-41.25 + g * 7.5, .3, 0), Vector3(7.5, .03, 56), Color("4f9a3a") if g % 2 else Color("5fae46"))
			for q in [[0.0, 27.0, 88.0, .16], [0.0, -27.0, 88.0, .16], [-44.0, 0.0, .16, 54.0], [44.0, 0.0, .16, 54.0], [0.0, 0.0, .16, 54.0], [-30.0, 0.0, .16, 30.0], [30.0, 0.0, .16, 30.0], [-37.0, 15.0, 14.0, .16], [-37.0, -15.0, 14.0, .16], [37.0, 15.0, 14.0, .16], [37.0, -15.0, 14.0, .16]]: S.box("gladki", Vector3(q[0], .055, q[1]), Vector3(q[2], .012, q[3]), Color("f6f6f2"))
			S.obrot("gladki", Vector3(0, .05, 0), [[9.1, 0], [9.1, .015], [8.94, .015], [8.94, 0]], 32, Color("f6f6f2"))
			for s: float in [-1.0, 1.0]: for t: float in [-3.6, 3.6]: S.rura("gladki", Vector3(s * 44, 0, t), Vector3(s * 44, 2.44, t), .07, BI, 6); _k(B, Vector3(s * 44, 0, t), Vector3(.2, 2.4, .2))
			for s: float in [-1.0, 1.0]: S.rura("gladki", Vector3(s * 44, 2.44, -3.6), Vector3(s * 44, 2.44, 3.6), .07, BI, 6); S.box("gladki", Vector3(s * 45.6, 0, 0), Vector3(.03, 2.3, 7.2), Color(.95, .95, .95)); 
			for q in n:   # trybuny w ośmiu stopniach, cztery wejścia
				if q % 12 == 0: continue
				var f0 := (q - .5) * TAU / n; var f1 := (q + .5) * TAU / n; var e := func(f: float, d: float, h: float) -> Vector3: return Vector3(cos(f) * (a0 + d), h, sin(f) * (b0 + d))
				for k in 8: var d := k * 3.0; var h := 1.2 + k * 1.5; var h0 := 0.0 if k == 0 else h - 1.5; var c: Color = KS[(k / 3 + (q / 6) % 2) % 3]; S.q("beton", e.call(f1, d, h0), e.call(f0, d, h0), e.call(f0, d, h), e.call(f1, d, h), Color("b9b4a9")); S.q("gladki", e.call(f1, d, h), e.call(f0, d, h), e.call(f0, d + 3.0, h), e.call(f1, d + 3.0, h), c)
				var zz := 24.0; for u: Siatka in [B.W, B.E]: u.q("wieza", e.call(f0, zz, 0), e.call(f1, zz, 0), e.call(f1, zz, 16), e.call(f0, zz, 16), Color(.93, .92, .88, .55), Vector2.ZERO, Vector2(2.6, 5.3)); u.q("gladki", e.call(f0, zz + 1.5, 16.6), e.call(f1, zz + 1.5, 16.6), e.call(f1, 7, 19.4), e.call(f0, 7, 19.4), Color("f4f6f6")); u.q("gladki", e.call(f1, zz + 1.5, 16.4), e.call(f0, zz + 1.5, 16.4), e.call(f0, 7, 19.2), e.call(f1, 7, 19.2), Color("c2c8ca")); u.q("gladki", e.call(f0, zz, 16), e.call(f1, zz, 16), e.call(f1, zz + 1.5, 16.6), e.call(f0, zz + 1.5, 16.6), Color("d5dadc"))
				if q % 3 == 0: S.rura("metal", e.call((f0 + f1) * .5, 20, 11), e.call((f0 + f1) * .5, 9, 19), .16, Color("9aa1a4"), 6)
				if q % 12 in [1, 11]:
					var fb := f0 if q % 12 == 1 else f1
					for k in 8:
						var A: Vector3 = e.call(fb, k * 3.0, 0); var Bb: Vector3 = e.call(fb, k * 3.0 + 3.0, 0); var h := 1.2 + k * 1.5
						if q % 12 == 1: S.q("beton", A, Bb, Bb + Vector3(0, h, 0), A + Vector3(0, h, 0), Color("b1aba0"))
						else: S.q("beton", Bb, A, A + Vector3(0, h, 0), Bb + Vector3(0, h, 0), Color("b1aba0"))
				var p0: Vector3 = e.call(f0, 0, 0); var p1: Vector3 = e.call(f1, 0, 0); var p2: Vector3 = e.call(f0, 24, 0); var p3: Vector3 = e.call(f1, 24, 0); var wn := (p3 - p2); var ry := atan2(-wn.z, wn.x); var sr := (p0 + p1 + p2 + p3) * .25; _k(B, sr, Vector3((p1 - p0).length() + 1.0, 12, 23.4), ry)
			for a: float in [-1.0, 1.0]: for b: float in [-1.0, 1.0]: var o := Vector3(a * 88, 0, b * 66); S.obrot("metal", o, [[.9, 0], [.5, 34], [0, 34]], 8, Color("aab0b4")); S.box("gladki", o + Vector3(-a * .8, 33, -b * .6), Vector3(7, 5, .5), Color("4a5054"), atan2(-a, -b), true); for q in 8: S.box("neon", o + Vector3(-a * .8, 33.7 + (q / 4) * 2.2, -b * .6) + Basis(Vector3.UP, atan2(-a, -b)) * Vector3(-2.6 + (q % 4) * 1.75, 0, .3), Vector3(1.2, 1.3, .1), Color(1, .97, .88, .2), atan2(-a, -b), true); 
			for a: float in [-1.0, 1.0]: for b: float in [-1.0, 1.0]: _k(B, Vector3(a * 88, 0, b * 66), Vector3(1.6, 12, 1.6))
			B.ust(M0 * Transform3D(Basis(), Vector3(-84, 0, 70))); B.dom(16, 9, B.styl({kol = Color("f4f2ec"), pi = 0, ph = 4.2, att = 1.0, mar = Color("e8503c")})); _wejscie(B, "SPORT"); B.szyld("SPORT", "beb", 1.0, Vector3(0, 5.0, 4.8), Color("7dff8a"), 0, "neon", Color("26221f")); B.ust(M0); B.szyld("STADION VENTURA", "beb", 3.4, Vector3(0, 13.6, 60.2), Color("ffd24a"), 0, "neon", Color("2a2a30")); B.szyld("STADION VENTURA", "beb", 3.4, Vector3(0, 13.6, -60.2), Color("ffd24a"), PI, "neon", Color("2a2a30"))
			for q in 30: var o := Vector3(R.randf_range(-DX * .5 + 3, DX * .5 - 3), 0, R.randf_range(-DZ * .5 + 3, DZ * .5 - 3)); if Vector2(o.x / 82.0, o.z / 66.0).length() > 1.0 and Vector2(o.x + 84, o.z - 70).length() > 13 and Vector2(absf(o.x) - 88, absf(o.z) - 66).length() > 4 and absf(o.x) > 5 and absf(o.z) > 5: B.ro("drzewo" if q % 2 else "palma", o, R.randf_range(.75, 1.0)); _k(B, o, Vector3(.5, 3, .5))
	B.ust(Transform3D())

# boiska do siatkówki i rybacki pomost na szerokiej plaży zachodniej
func _plaza_zachod(B: Domy) -> void:
	var S := B.W; B.ust(Transform3D())
	for q in 3:
		var px := -496.0 + q * 27.0; var pz := 40.0; var hh := te.h(px, pz)
		for s: float in [-1.0, 1.0]: var o := Vector3(px, te.h(px, pz + s * 5) - .3, pz + s * 5.0); S.rura("gladki", o, o + Vector3(0, 2.9, 0), .06, Color("e8604c"), 7); kol.append([Transform3D(Basis(), o + Vector3(0, 1.4, 0)), Vector3(.25, 2.8, .25)])
		S.box("gladki", Vector3(px, hh + 1.55, pz), Vector3(.03, .9, 9.9), Color("f4f2ec"), 0, true)
		for s: float in [-1.0, 1.0]: S.box("gladki", Vector3(px + s * 9, hh + .06, pz), Vector3(.1, .05, 10), Color("2f8fd0")); S.box("gladki", Vector3(px, hh + .06, pz + s * 5), Vector3(18, .05, .1), Color("2f8fd0"))
	var y := 2.1; poklad(B, -563, 12.9, -557, 118, y, [0, 1, 0, 1]); poklad(B, -576, 118, -544, 126, y, [1, 1, 0, 1]); for q in 7: latarnia(S, Vector3(-562.4 if q % 2 else -557.6, y, 24 + q * 14), Vector3.ZERO, 1)
	for q in 3: latarnia(S, Vector3(-572 + q * 12, y, 125.2), Vector3.ZERO, 1)
	for q in 4: _lawka(B.N, Vector3(-572 + q * 8, y, 121), PI)
	for q in [[-568, 134, 0], [-548, 135, 1]]: B.lodz(Vector3(q[0], .1, q[1]), PI / 2, q[2]); kol.append([Transform3D(Basis(Vector3.UP, PI / 2), Vector3(q[0], .6, q[1])), Vector3(2.4, 2.4, 8.4)])
