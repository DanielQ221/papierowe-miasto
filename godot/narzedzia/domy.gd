# Budynki: kamienice, wieżowce, wille, domki, wieża z zegarem, molo. W: zawsze, N: z bliska, F: z daleka
class_name Domy

var W := Siatka.new()
var N := Siatka.new()
var F := Siatka.new()
var Z := Siatka.new()          # świecące szyldy, bez cieni
static var ATL := {}
var R := RandomNumberGenerator.new()
var kol: Array = []          # kolizje: [Transform3D, wymiary]
var neony: Array = []        # [miejsce, kolor]
var rosl: Array = []         # [rodzaj, miejsce, obrót, skala, odcień]
var drz: Array = []          # drzwi wejściowe: [miejsce na progu, kierunek na zewnątrz]
var lawki: Array = []
var czc := {}
var tekst_cache := {}
const BIEL := Color("f3efe6")
const RAMA := Color("e9e4d8")

func ust(t: Transform3D) -> void: W.T = t; N.T = t; F.T = t; Z.T = t
func bryla(o: Vector3, r: Vector3) -> void: kol.append([W.T * Transform3D(Basis(), o + Vector3(0, r.y * .5, 0)), r])
func ro(k: String, p: Vector3, s := 1.0, c := Color.WHITE) -> void: rosl.append([k, W.T * p, R.randf() * TAU, s, c])
func wyb(a: Array): return a[R.randi() % a.size()]

func tekst(t: String, f: String, h: float, gl := .12) -> Array:
	var k := t + f + str(h)
	if not tekst_cache.has(k):
		var m := TextMesh.new(); m.font = czc[f]; m.text = t; m.font_size = 64; m.pixel_size = h / 46.0; m.depth = gl; m.curve_step = 6.0; tekst_cache[k] = [m.get_mesh_arrays(), m.get_aabb()]
	return tekst_cache[k]

# napis świecący na ścianie: o środek, przodem do +z w układzie lokalnym
func szyld(t: String, f: String, h: float, o: Vector3, c: Color, ry := 0.0, mat := "neon", tlo = null) -> void:
	var bs := Basis(Vector3.UP, ry); var a: Array
	if mat == "neon":
		if ATL.is_empty(): ATL = JSON.parse_string(FileAccess.get_file_as_string("res://narzedzia/napisy.json"))
		if not ATL.has(t + "|" + f): push_error("brak napisu w atlasie: " + t + " " + f); return
		var q: Array = ATL[t + "|" + f]; var x := bs * Vector3(q[4] * h * .5, 0, 0); var y := Vector3(0, q[5] * h * .5, 0); Z.T = W.T; Z.q("szyld", o - x - y, o + x - y, o + x + y, o - x + y, c); var U := Z.pw("szyld").u; var k := U.size() - 4; U[k] = Vector2(q[0], q[3]); U[k + 1] = Vector2(q[2], q[3]); U[k + 2] = Vector2(q[2], q[1]); U[k + 3] = Vector2(q[0], q[1]); a = [null, AABB(Vector3.ZERO, Vector3((q[4] - .8) * h, 0, 0))]
	else: a = tekst(t, f, h); W.dodaj(a[0], Transform3D(bs, o), mat, c)
	if tlo != null: var b: AABB = a[1]; W.box("gladki", o + Basis(Vector3.UP, ry) * Vector3(0, -h * .75, -.16), Vector3(b.size.x + h * .8, h * 1.5, .14), tlo, ry)
	if mat == "neon": neony.append([W.T * (o + Basis(Vector3.UP, ry) * Vector3(0, -.4, 2.2)), c])

# ściana z oknami: a lewy dolny róg, r kierunek w prawo, sz szerokość; st: opis
func sciana(a: Vector3, r: Vector3, sz: float, st: Dictionary, rodz: String) -> void:
	var n := r.cross(Vector3.UP); var u := Vector3.UP; var H: float = st.h; var m: String = st.mat; var c: Color = st.kol; var tr: Color = st.trim
	var ph: float = st.ph; var fh: float = st.fh; var pi: int = st.pi; var cd := Color(c.r, c.g, c.b, .55)
	if rodz == "pusta": W.q(m, a, a + r * sz, a + r * sz + u * H, a + u * H, c); return
	F.q(m, a, a + r * sz, a + r * sz + u * H, a + u * H, c)
	# parter
	if st.sklep and rodz == "przod":
		var ile := maxi(1, roundi(sz / 4.4)); var bw := sz / ile; var pp := .42; var dr := R.randi() % ile; var oh := ph - .95
		for i in ile:
			var x0 := i * bw; var q0 := a + r * (x0 + pp) - n * .3; var ww := bw - 2 * pp; var los := R.randf(); var ram := 1.0 if st.jasne else 0.0
			var kw := Color(los, .5, .97, ram); var pr := .45; if i == dr: pr = 0.02
			N.q("okno", q0 + u * pr, q0 + r * ww + u * pr, q0 + r * ww + u * oh, q0 + u * oh, kw, Vector2.ZERO, Vector2(ww, oh - pr)); F.q("okno", q0 + u * pr + n * .36, q0 + r * ww + u * pr + n * .36, q0 + r * ww + u * oh + n * .36, q0 + u * oh + n * .36, kw, Vector2.ZERO, Vector2(ww, oh - pr))
			if pr > .1: N.q("gladki", q0, q0 + r * ww, q0 + r * ww + u * pr, q0 + u * pr, st.cokol)
			for z: int in [0, 1]:   # filary i boki wnęki
				var f0 := a + r * (x0 + z * (bw - pp)); N.q(m, f0, f0 + r * pp, f0 + r * pp + u * oh, f0 + u * oh, cd, Vector2(x0 + z * (bw - pp), 0), Vector2.ZERO, c)
			if i == dr: _drzwi(q0 + r * ww * .5, r, n, minf(oh, 2.55), st.mar)
			N.q("gladki", q0 + n * .3, q0, q0 + u * oh, q0 + n * .3 + u * oh, tr); N.q("gladki", q0 + r * ww, q0 + r * ww + n * .3, q0 + r * ww + n * .3 + u * oh, q0 + r * ww + u * oh, tr)
			if st.markizy and R.randf() < .8:
				var k1: Color = st.mar; var k2 := Color("f7f2e8"); var ns := maxi(4, roundi(ww / .5)); var y1 := oh + .25; var y0 := oh - .5
				for s in ns:
					var xa := q0 + n * .32 + r * (ww * s / ns); var xb := xa + r * (ww / ns); var kk := k1 if s % 2 == 0 else k2
					N.q("gladki", xa + n * 1.25 + u * y0, xb + n * 1.25 + u * y0, xb + u * y1, xa + u * y1, kk); N.q("gladki", xb + n * 1.25 + u * y0, xa + n * 1.25 + u * y0, xa + u * y1, xb + u * y1, kk.darkened(.35)); N.q("gladki", xa + n * 1.25 + u * (y0 - .22), xb + n * 1.25 + u * (y0 - .22), xb + n * 1.25 + u * y0, xa + n * 1.25 + u * y0, kk)
		N.q(m, a + u * oh, a + r * sz + u * oh, a + r * sz + u * ph, a + u * ph, c)
		W.T = N.T; W.box("gladki", a + r * sz * .5 + n * .09 + u * (ph - .12), Vector3(sz, .26, .34), tr, atan2(-r.z, r.x))
	else: _pas(a, r, n, sz, 0.0, ph, st, true, rodz)
	for f in pi: _pas(a + u * (ph + f * fh), r, n, sz, ph + f * fh, fh, st, false, rodz, f)
	var Hp := ph + pi * fh; if H > Hp + .01: N.q(m, a + u * Hp, a + r * sz + u * Hp, a + r * sz + u * H, a + u * H, c)
	var rr := atan2(-r.z, r.x)
	if st.gzyms > 0:
		W.box("gladki", a + r * sz * .5 + n * .16 + u * (H - .5), Vector3(sz + .3, .34, .5), tr, rr, true); W.box("gladki", a + r * sz * .5 + n * .1 + u * (H - .16), Vector3(sz + .5, .16, .72), tr.darkened(.06), rr, true)
		if st.gzyms > 1:
			for i in int(sz / 1.05): N.listwa("gladki", a + r * (.5 + i * 1.05) + n * .2 + u * (H - .74), Vector3(.24, .24, .3), tr, rr, false)
	if st.pilastry:
		var k := maxi(1, roundi(sz / 6.5))
		for i in k + 1: W.box(m, a + r * clampf(sz * i / k, .3, sz - .3) + n * .08 + u * ph, Vector3(.6, H - ph - .5, .18), tr, rr)

# oszklone drzwi: futryna, skrzydło w kolorze markizy, klamka i próg
func _drzwi(o: Vector3, r: Vector3, n: Vector3, h: float, c: Color) -> void:
	var u := Vector3.UP; var ry := atan2(-r.z, r.x); var f := c.darkened(.45); var w := 1.16; drz.append([W.T * (o + n * .3), (W.T.basis * n).normalized()])
	for s: float in [-1.0, 1.0]:
		N.box("gladki", o + r * s * (w * .5 + .06) + n * .05, Vector3(.12, h, .12), f, ry); N.box("gladki", o + r * s * (w * .5 - .07) + n * .07 + u * .04, Vector3(.13, h - .14, .06), c, ry)
	N.box("gladki", o + n * .05 + u * (h - .1), Vector3(w + .24, .1, .12), f, ry, true); N.box("gladki", o + n * .07 + u * .04, Vector3(w - .26, .62, .06), c, ry); N.box("gladki", o + n * .07 + u * (h - .3), Vector3(w - .26, .18, .06), c, ry, true)
	N.box("metal", o + r * (w * .5 - .16) + n * .14 + u * .85, Vector3(.045, .62, .045), Color("e6c98a"), ry, true); N.box("beton", o + n * .16, Vector3(w + .3, .035, .5), Color("b9b2a6"), ry)

func _pas(a: Vector3, r: Vector3, n: Vector3, sz: float, y: float, h: float, st: Dictionary, parter: bool, rodz: String, nr := 0) -> void:
	var u := Vector3.UP; var m: String = st.mat; var c: Color = st.kol; var tr: Color = st.trim; var bw: float = st.bw; var ile := maxi(1, roundi(sz / bw)); bw = sz / ile
	var ow := minf(st.ow, bw - .5); var oh: float = minf(st.oh, h - .9); var y0: float = .85 if oh < 2.0 else .3; var g := .16; var rr := atan2(-r.z, r.x); var c0 := Color(c.r, c.g, c.b, .5 if parter else 1.0)
	N.q(m, a, a + r * sz, a + r * sz + u * y0, a + u * y0, c0, Vector2(0, y), Vector2.ZERO, c); N.q(m, a + u * (y0 + oh), a + r * sz + u * (y0 + oh), a + r * sz + u * h, a + u * h, c, Vector2(0, y + y0 + oh))
	var pion: bool = st.balkony > 0 and rodz == "przod" and not parter
	for i in ile:
		var x0 := i * bw + (bw - ow) * .5; var p := a + r * x0 + u * y0; var los := R.randf(); var bal: bool = pion and (i % 3 == 1 if st.balkony == 1 else true) and i > 0 - st.balkony and (ile < 3 or st.balkony > 1 or i < ile - 1)
		var kw := Color(los, 0.0, .5 if not parter else .3, 1.0 if st.jasne else 0.0); var pp := p; var o2 := oh
		if parter and rodz == "przod" and i == ile / 2: drz.append([W.T * (a + r * (x0 + ow * .5)), (W.T.basis * n).normalized()])
		if parter and rodz == "przod" and i == ile / 2: kw.g = 1.0; pp = p - u * y0; o2 = oh + y0
		if bal: pp = p - u * (y0 - .06); o2 = oh + y0 - .06
		if i == 0: N.q(m, a + u * y0, a + r * x0 + u * y0, a + r * x0 + u * (y0 + oh), a + u * (y0 + oh), c, Vector2(0, y + y0))
		var xk := (a + r * (x0 + ow)); var dk := bw - ow if i < ile - 1 else sz - x0 - ow
		N.q(m, xk + u * y0, xk + r * dk + u * y0, xk + r * dk + u * (y0 + oh), xk + u * (y0 + oh), c, Vector2(x0 + ow, y + y0))
		var s0 := pp - n * g; var s1 := s0 + r * ow
		N.q("okno", s0, s1, s1 + u * o2, s0 + u * o2, kw, Vector2.ZERO, Vector2(ow, o2)); F.q("okno", pp + n * .07, pp + r * ow + n * .07, pp + r * ow + n * .07 + u * o2, pp + n * .07 + u * o2, kw, Vector2.ZERO, Vector2(ow, o2))
		N.q("gladki", pp, s0, s0 + u * o2, pp + u * o2, tr.darkened(.1)); N.q("gladki", s1, pp + r * ow, pp + r * ow + u * o2, s1 + u * o2, tr.darkened(.1)); N.q("gladki", s0 + u * o2, s1 + u * o2, pp + r * ow + u * o2, pp + u * o2, tr.darkened(.3))
		if kw.g < .5 and not bal: N.listwa("gladki", p + r * ow * .5 + n * .06 - u * .1, Vector3(ow + .24, .1, .34), tr, rr)
		if st.opaski and kw.g < .5: N.listwa("gladki", p + r * ow * .5 + n * .05 + u * oh, Vector3(ow + .34, .2, .16), tr, rr)
		if st.okienn and not parter:
			for s: float in [-1.0, 1.0]: N.box("gladki", p + r * (ow * .5 + s * (ow * .5 + .24)) + n * .03, Vector3(.4, oh, .06), st.okol, rr, true)
		if bal:
			var b := a + r * (x0 + ow * .5); var bs := minf(bw * .92, ow + 1.3); N.box("gladki", b + n * .55 - u * .12, Vector3(bs, .16, 1.1), tr, rr, true)
			var ks: Color = st.bar; N.box("metal", b + n * 1.05 + u * .95, Vector3(bs, .06, .06), ks, rr, true)
			for s: float in [-1.0, 1.0]: N.box("metal", b + r * s * (bs * .5 - .03) + n * .55 + u * .95, Vector3(.05, .05, 1.0), ks, rr, true)
			if st.szklane: N.box("szklo", b + n * 1.05 + u * .06, Vector3(bs, .86, .03), Color(.6, .85, .85), rr)
			else:
				for s in int(bs / .22):
					var pb := b + r * (-bs * .5 + .1 + s * .22) + n * 1.05 + u * .04; N.q("metal", pb - r * .018, pb + r * .018, pb + r * .018 + u * .92, pb - r * .018 + u * .92, ks); N.q("metal", pb + r * .018, pb - r * .018, pb - r * .018 + u * .92, pb + r * .018 + u * .92, ks)
			if R.randf() < .55:
				for s in 3: ro("kwiat", b + n * 1.0 + r * (s - 1) * .5 + u * .5, .3, wyb([Color(1, .5, .6), Color(1, .85, .4), Color(1, .6, .3), Color(.95, .6, 1)]))

func styl(d := {}) -> Dictionary:
	var s := {mat = "tynk", kol = BIEL, trim = RAMA, cokol = Color("6d625a"), ph = 4.2, fh = 3.3, pi = 3, sklep = true, jasne = true, markizy = true, mar = Color("c8412f"), gzyms = 1, pilastry = false, bw = 2.9, ow = 1.35, oh = 1.75, balkony = 0, szklane = false, bar = Color("2c2b2e"), opaski = true, okienn = false, okol = Color("3f7a6a"), h = 0.0}
	for k in d: s[k] = d[k]
	s.h = s.ph + s.pi * s.fh + (d.att if d.has("att") else .9); return s

# prostokątny budynek z płaskim dachem; przód na +z, środek podstawy w (0,0,0)
func dom(w: float, d: float, st: Dictionary, boki := ["przod", "okna", "okna", "okna"]) -> void:
	var x := w * .5; var z := d * .5; var H: float = st.h
	sciana(Vector3(-x, 0, z), Vector3.RIGHT, w, st, boki[0]); sciana(Vector3(x, 0, z), Vector3.FORWARD, d, st, boki[1]); sciana(Vector3(x, 0, -z), Vector3.LEFT, w, st, boki[2]); sciana(Vector3(-x, 0, -z), Vector3.BACK, d, st, boki[3])
	bryla(Vector3.ZERO, Vector3(w, H, d)); dach(w, d, H, st)

func dach(w: float, d: float, H: float, st: Dictionary) -> void:
	var x := w * .5; var z := d * .5; var g := .28; var y := H - .75; var c: Color = st.kol
	W.q("dachpl", Vector3(-x, y, z), Vector3(x, y, z), Vector3(x, y, -z), Vector3(-x, y, -z), Color("b9b2a6"))
	for s in [[Vector3(0, H, z - g * .5), Vector3(w, .06, g)], [Vector3(0, H, -z + g * .5), Vector3(w, .06, g)], [Vector3(x - g * .5, H, 0), Vector3(g, .06, d)], [Vector3(-x + g * .5, H, 0), Vector3(g, .06, d)]]: W.box("gladki", s[0], s[1], st.trim)
	for s in [[Vector3(-x + g, y, z - g), Vector3(x - g, y, z - g), 1], [Vector3(x - g, y, -z + g), Vector3(-x + g, y, -z + g), 1], [Vector3(x - g, y, z - g), Vector3(x - g, y, -z + g), 1], [Vector3(-x + g, y, -z + g), Vector3(-x + g, y, z - g), 1]]: N.q("tynk", s[1], s[0], s[0] + Vector3(0, .75, 0), s[1] + Vector3(0, .75, 0), c)
	for i in int(clampf(w * d / 70.0, 1, 6)):
		var p := Vector3(R.randf_range(-x + 1.8, x - 1.8), y, R.randf_range(-z + 1.8, z - 1.8)); var k := R.randf()
		if k < .55: W.box("gladki", p, Vector3(1.7, 1.1, 1.2), Color("c9ccca")); N.box("metal", p + Vector3(0, 1.1, 0), Vector3(1.1, .08, 1.0), Color("6d7070"))
		elif k < .75: W.obrot("metal", p, [[.35, 0], [.35, 1.2], [.6, 1.3], [.6, 1.5], [0, 1.65]], 8, Color("aab0b2"))
		elif k < .9 and w > 9: W.box("tynk", p, Vector3(3.0, 2.5, 3.0), c.darkened(.05)); W.box("gladki", p + Vector3(0, 2.5, 0), Vector3(3.3, .14, 3.3), st.trim)
		elif st.pi > 1: W.obrot("deski", p + Vector3(0, 1.6, 0), [[1.2, 0], [1.2, 2.1], [1.3, 2.12], [0, 2.9]], 10, Color("a5805a")); for q in 4: N.box("metal", p + Vector3(cos(q * 1.57 + .8), 0, sin(q * 1.57 + .8)), Vector3(.12, 1.7, .12), Color("4a4644"))

# dach czterospadowy z dachówki
func kopert(o: Vector3, w: float, d: float, wys: float, c: Color, ok := .8, mat := "dachowka") -> void:
	var x := w * .5 + ok; var z := d * .5 + ok; var k := maxf(0.0, x - z); var g := maxf(0.0, z - x); var A := o + Vector3(-x, 0, z); var B := o + Vector3(x, 0, z); var C := o + Vector3(x, 0, -z); var D := o + Vector3(-x, 0, -z); var P := o + Vector3(-k, wys, g); var Q := o + Vector3(k, wys, -g)
	if x >= z: W.q(mat, A, B, Q, P, c); W.q(mat, C, D, P, Q, c); W.troj(mat, B, C, Q, c); W.troj(mat, D, A, P, c)
	else: P = o + Vector3(0, wys, g); Q = o + Vector3(0, wys, -g); W.troj(mat, A, B, P, c); W.troj(mat, C, D, Q, c); W.q(mat, B, C, Q, P, c); W.q(mat, D, A, P, Q, c)
	W.box("gladki", o + Vector3(0, -.22, 0), Vector3(x * 2, .22, z * 2), Color("e7dfd0"), 0, true)

func dwusp(o: Vector3, w: float, d: float, wys: float, c: Color, sc: String, kc: Color, ok := .55) -> void:  # kalenica wzdłuż x
	var x := w * .5; var z := d * .5; var e := ok * wys / z; var y := Vector3(0, wys, 0)
	W.q("dachowka", o + Vector3(-x - ok, -e, z + ok), o + Vector3(x + ok, -e, z + ok), o + Vector3(x + ok, wys, 0), o + Vector3(-x - ok, wys, 0), c); W.q("dachowka", o + Vector3(x + ok, -e, -z - ok), o + Vector3(-x - ok, -e, -z - ok), o + Vector3(-x - ok, wys, 0), o + Vector3(x + ok, wys, 0), c)
	W.q("gladki", o + Vector3(x + ok, -e, z + ok), o + Vector3(-x - ok, -e, z + ok), o + Vector3(-x - ok, wys - .02, 0), o + Vector3(x + ok, wys - .02, 0), Color("cfc6b6")); W.q("gladki", o + Vector3(-x - ok, -e, -z - ok), o + Vector3(x + ok, -e, -z - ok), o + Vector3(x + ok, wys - .02, 0), o + Vector3(-x - ok, wys - .02, 0), Color("cfc6b6"))
	W.troj(sc, o + Vector3(x, 0, z), o + Vector3(x, 0, -z), o + Vector3(x, wys, 0), kc); W.troj(sc, o + Vector3(-x, 0, -z), o + Vector3(-x, 0, z), o + Vector3(-x, wys, 0), kc)

# wieżowiec: bryły [w, d, od, do]
func wieza(bry: Array, c: Color, pole: Vector2, szklo: float, zeb := 0.0, czubek := 0) -> void:
	var k := Color(c.r, c.g, c.b, szklo); var top := 0.0; var tw := 0.0; var td := 0.0
	for b: Array in bry:
		var x: float = b[0] * .5; var z: float = b[1] * .5; var y0: float = b[2]; var y1: float = b[3]; var L := [[Vector3(-x, y0, z), Vector3.RIGHT, b[0]], [Vector3(x, y0, z), Vector3.FORWARD, b[1]], [Vector3(x, y0, -z), Vector3.LEFT, b[0]], [Vector3(-x, y0, -z), Vector3.BACK, b[1]]]
		for s: Array in L:
			var sz: float = s[2]; var a: Vector3 = s[0]; var r: Vector3 = s[1]; var n := r.cross(Vector3.UP); var pw := sz / maxf(1.0, roundf(sz / pole.x))
			W.q("wieza", a, a + r * sz, a + r * sz + Vector3(0, y1 - y0, 0), a + Vector3(0, y1 - y0, 0), k, Vector2.ZERO, Vector2(pw, pole.y))
			if zeb > 0:
				var il := roundi(sz / pw); var kr := maxi(1, roundi(zeb))
				for i in range(0, il + 1, kr): W.box("gladki", a + r * (i * pw) + n * .18, Vector3(.42, y1 - y0 + .8, .5), c, atan2(-r.z, r.x), false)
		W.q("dachpl", Vector3(-x, y1, z), Vector3(x, y1, z), Vector3(x, y1, -z), Vector3(-x, y1, -z), Color("a9a59d")); W.box("gladki", Vector3(0, y1, 0), Vector3(b[0] + .4, .9, b[1] + .4), c.darkened(.08)); W.box("gladki", Vector3(0, y1 + .9, 0), Vector3(b[0] * .5, 2.6, b[1] * .45), c.darkened(.2))
		bryla(Vector3(0, y0, 0), Vector3(b[0], y1 - y0, b[1])); if y1 > top: top = y1; tw = b[0]; td = b[1]
	if czubek == 1: W.obrot("metal", Vector3(0, top + 3, 0), [[.5, 0], [.35, 9], [.12, 18], [0, 19]], 6, Color("d5d8da")); W.box("neon", Vector3(0, top + 21.6, 0), Vector3(.7, .7, .7), Color(1, .12, .08, 0), 0, true)
	if czubek == 2: kopert(Vector3(0, top + 1, 0), tw * .82, td * .82, tw * .55, Color("4f8f83"), .2, "gladki"); W.obrot("metal", Vector3(0, top + tw * .5, 0), [[.3, 0], [.06, 9]], 6, Color("e6d9a8"))
	if czubek == 3: W.box("neon", Vector3(0, top + .95, td * .5 + .25), Vector3(tw, .3, .1), Color(.35, .85, 1, 0)); W.box("neon", Vector3(0, top + .95, -td * .5 - .25), Vector3(tw, .3, .1), Color(.35, .85, 1, 0)); W.box("neon", Vector3(tw * .5 + .25, top + .95, 0), Vector3(.1, .3, td), Color(.35, .85, 1, 0)); W.box("neon", Vector3(-tw * .5 - .25, top + .95, 0), Vector3(.1, .3, td), Color(.35, .85, 1, 0))

func willa(c: Color, da: Color, odb: float) -> void:   # działka 24 x 30, przód na +z
	var st := styl({kol = c, sklep = false, ph = 3.4, fh = 3.1, pi = 1, att = .25, gzyms = 0, bw = 3.4, ow = 2.1, oh = 1.9, opaski = false, balkony = 1, bar = Color("3b3a3c"), jasne = odb > 0, trim = Color("f5f1e8"), szklane = R.randf() < .5}); var Z := W.T; var s := signf(odb)
	ust(Z * Transform3D(Basis(), Vector3(-2.5 * s, 0, -2))); _bryla_willi(12, 9.5, st); kopert(Vector3(0, st.h, 0), 12, 9.5, 2.1, da, 1.0)
	W.box("kamien", Vector3(3.6 * s, 0, -2.0), Vector3(1.1, st.h + 2.6, 1.1), Color("c9b89d")); bryla(Vector3.ZERO, Vector3(12, st.h, 9.5))
	var s2 := styl({kol = c, sklep = false, ph = 3.3, pi = 0, att = .1, gzyms = 0, bw = 3.2, ow = 2.4, oh = 2.0, opaski = false, jasne = odb > 0, trim = Color("f5f1e8")})
	ust(Z * Transform3D(Basis(), Vector3(6.6 * s, 0, .6))); _bryla_willi(6.4, 8, s2, false); kopert(Vector3(0, s2.h, 0), 6.4, 8, 1.5, da, .8); bryla(Vector3.ZERO, Vector3(6.4, s2.h, 8))
	W.box("gladki", Vector3(0, 0, 4.02), Vector3(4.6, 2.5, .08), Color("dcd6c8")); for i in 4: N.box("gladki", Vector3(0, .3 + i * .6, 4.07), Vector3(4.6, .05, .04), Color("b9b2a2"))
	ust(Z); W.box("kamien", Vector3(-2.5 * s, 0, 4.4), Vector3(4.4, .18, 3.0), Color("d9ccb4"), 0); for q: float in [-1.8, 1.8]: W.box("kamien", Vector3(-2.5 * s + q, .18, 5.5), Vector3(.5, 3.0, .5), Color("e6dcc6"))
	W.box("gladki", Vector3(-2.5 * s, 3.18, 4.6), Vector3(4.6, .22, 2.9), Color("f5f1e8"), 0, true)
	var chod := Color("d8cdb9"); W.box("chodnik", Vector3(6.6 * s, 0, 10), Vector3(5.0, .05, 10.4), chod); W.box("chodnik", Vector3(-2.5 * s, 0, 10.4), Vector3(1.8, .05, 9.2), chod)
	for i in 10: ro("krzew", Vector3(-11.4 + i * 1.15 if s > 0 else 11.4 - i * 1.15, .45, 14.3), R.randf_range(.8, 1.0))
	for i in 24: ro("krzew", Vector3(-11.6 if i % 2 == 0 else 11.6, .5, 13.6 - (i / 2) * 2.2), R.randf_range(.9, 1.15))
	for i in 12: ro("kwiat", Vector3(-2.5 * s + R.randf_range(-5.6, 5.6), .3, R.randf_range(3.4, 4.0)), R.randf_range(.45, .7), wyb([Color(1, .55, .7), Color(1, .9, .5), Color(.8, .6, 1), Color(1, 1, 1)]))
	ro("palma", Vector3(-9.6 * s, 0, 9.5), R.randf_range(.62, .8)); ro("drzewo", Vector3(-9.0 * s, 0, -10.5), R.randf_range(.8, 1.05)); ro("kokos", Vector3(9.8 * s, 0, -9.0), R.randf_range(.7, .95))
	W.box("chodnik", Vector3(-3 * s, 0, -11), Vector3(11, .05, 6.4), Color("e6dccb")); W.box("gladki", Vector3(-3 * s, .02, -11), Vector3(8.2, .1, 3.9), Color("f7f4ec")); W.box("basen", Vector3(-3 * s, .05, -11), Vector3(7.6, .09, 3.3), Color(.1, .72, .8))

func _bryla_willi(w: float, d: float, st: Dictionary, okna := true) -> void:
	var x := w * .5; var z := d * .5
	if okna: sciana(Vector3(-x, 0, z), Vector3.RIGHT, w, st, "przod")
	else: sciana(Vector3(-x, 0, z), Vector3.RIGHT, w, st, "pusta")
	sciana(Vector3(x, 0, z), Vector3.FORWARD, d, st, "okna"); sciana(Vector3(x, 0, -z), Vector3.LEFT, w, st, "okna"); sciana(Vector3(-x, 0, -z), Vector3.BACK, d, st, "okna")

func domek(c: Color, da: Color, mat := "tynk") -> void:   # osiedlowy domek, działka 18 x 26
	var st := styl({mat = mat, kol = c, sklep = false, ph = 3.1, pi = 0, att = 0.0, gzyms = 0, bw = 3.0, ow = 1.5, oh = 1.35, opaski = true, okienn = false}); var Z := W.T; ust(Z * Transform3D(Basis(), Vector3(-1.5, .35, -2)))
	W.box("beton", Vector3(0, -.35, 0), Vector3(11.3, .35, 8.3), Color("a49c90")); _bryla_willi(11, 8, st); dwusp(Vector3(0, st.h, 0), 11, 8, 2.3, da, mat, c); bryla(Vector3(0, -.35, 0), Vector3(11, st.h + .3, 8))
	W.box("deski", Vector3(-2.2, -.2, 5.1), Vector3(5.4, .2, 2.2), Color("c7a27a")); for q: float in [-4.7, .3]: W.box("gladki", Vector3(q, 0, 6.0), Vector3(.16, 2.6, .16), BIEL)
	W.q("dachowka", Vector3(-5.2, 2.55, 6.4), Vector3(.8, 2.55, 6.4), Vector3(.8, 3.15, 4.0), Vector3(-5.2, 3.15, 4.0), da); W.q("gladki", Vector3(.8, 2.5, 6.4), Vector3(-5.2, 2.5, 6.4), Vector3(-5.2, 3.1, 4.0), Vector3(.8, 3.1, 4.0), BIEL.darkened(.15))
	W.box("cegla", Vector3(3.6, 2.4, -1.5), Vector3(.9, 3.6, .7), Color("b0705a")); ust(Z)
	W.box("beton", Vector3(6.4, 0, 5.5), Vector3(3.4, .05, 14.6), Color("c2bbb0")); W.box("chodnik", Vector3(-3.7, 0, 8.4), Vector3(1.4, .05, 8.6), Color("cfc5b4"))
	for i in 12: N.box("gladki", Vector3(-8.7 + i * .96, 0, 12.7), Vector3(.1, .95, .1), BIEL); N.box("gladki", Vector3(-8.7 + i * .96 + .48, .3, 12.7), Vector3(.96, .08, .05), BIEL); N.box("gladki", Vector3(-8.7 + i * .96 + .48, .7, 12.7), Vector3(.96, .08, .05), BIEL)
	for i in 7: ro("krzew" if i % 3 else "kwiat", Vector3(-6.6 + i * 1.7, .3, 3.0 if i > 4 else 2.7), R.randf_range(.5, .75), Color(1, .8, .9))
	ro(wyb(["drzewo", "palma", "drzewo", "kokos"]), Vector3(-7.0, 0, 8.6), R.randf_range(.6, .85)); ro("drzewo", Vector3(4.5, 0, -10), R.randf_range(.7, 1.0))

func zegar() -> void:   # biała wieża z zielonym hełmem
	var c := Color("f6f1e4"); var st := styl({kol = c, sklep = false, ph = 5.2, fh = 4.2, pi = 1, att = 1.4, gzyms = 2, bw = 4.6, ow = 1.6, oh = 2.7, pilastry = true, trim = Color("fffaf0")}); dom(17, 15, st)
	W.box("tynk", Vector3(0, st.h - .8, 0), Vector3(8.6, 12.0, 8.6), c); W.box("gladki", Vector3(0, st.h + 11, 0), Vector3(9.6, .5, 9.6), Color("fffaf0"), 0, true); var y: float = st.h + 11.5; W.box("tynk", Vector3(0, y, 0), Vector3(7.4, 6.6, 7.4), c); W.box("gladki", Vector3(0, y + 6.6, 0), Vector3(8.6, .5, 8.6), Color("fffaf0"), 0, true)
	for i in 4:
		var Z := W.T; var B := Basis(Vector3.UP, i * PI / 2); ust(Z * Transform3D(B, Vector3.ZERO))
		W.T = W.T * Transform3D(Basis(Vector3.RIGHT, PI / 2), Vector3(0, y + 3.3, 3.7)); W.obrot("gladki", Vector3.ZERO, [[2.35, 0], [2.35, .16], [2.0, .2], [2.0, .1]], 24, Color("3f3a36")); W.obrot("neon", Vector3(0, .1, 0), [[2.0, 0], [0.0, .01]], 24, Color(1, .95, .82, .55)); W.T = N.T
		for h in 12: var f := TAU * h / 12; W.box("gladki", Vector3(sin(f) * 1.7, y + 3.3 + cos(f) * 1.7 - .1, 3.83), Vector3(.12, .2, .03), Color("2b2624"))
		W.box("gladki", Vector3(0, y + 3.2, 3.84), Vector3(.12, 1.5, .03), Color("2b2624")); W.box("gladki", Vector3(.45, y + 3.24, 3.84), Vector3(1.0, .14, .03), Color("2b2624"))
		W.box("okno", Vector3(0, st.h + 2.4, 4.31), Vector3(1.4, 4.2, .02), Color(.3, 0, .8, 1)); ust(Z)
		for q in [[-3, 3], [3, 3]]: W.box("gladki", B * Vector3(q[0], y + 7.1, q[1]), Vector3(.9, 4.2, .9), c)
	y += 7.1; W.box("gladki", Vector3(0, y + 4.2, 0), Vector3(8.0, .5, 8.0), Color("fffaf0"), 0, true); W.obrot("gladki", Vector3(0, y + 4.7, 0), [[3.7, 0], [3.6, 1.2], [3.1, 2.4], [2.2, 3.5], [1.1, 4.2], [.5, 4.5], [.5, 5.6], [.7, 5.7], [0, 7.4]], 16, Color("5fa392")); W.obrot("metal", Vector3(0, y + 11.9, 0), [[.1, 0], [.04, 3.2]], 5, Color("e8cf7a"))

func lodz(o: Vector3, ry: float, rodz: int) -> void:
	var Z := W.T; W.T = Z * Transform3D(Basis(Vector3.UP, ry), o); var kad: Color = wyb([Color("fafaf6"), Color("fafaf6"), Color("2d5a86"), Color("b8402f"), Color("f1e3c0")]); var L: float = [4.2, 8.5, 9.5][rodz]; var B: float = [1.5, 2.6, 2.7][rodz]; var H: float = [.55, 1.0, .95][rodz]
	var n := 7; var A := []
	for i in n + 1: var t := float(i) / n; var w := B * .5 * (1.0 - pow(maxf(0.0, t * 1.12 - .12), 2.6)) * (.86 + .14 * minf(1.0, t * 4)); A.append([w, -L * .5 + L * t, H + .35 * t * t])
	var dk := Color("8a5a34") if rodz == 0 else Color("c89a62")
	for i in n:
		var a: Array = A[i]; var b: Array = A[i + 1]
		for s: float in [-1.0, 1.0]:
			var p0 := Vector3(s * a[0] * .55, -.5, a[1]); var p1 := Vector3(s * b[0] * .55, -.5, b[1]); var p2 := Vector3(s * b[0], b[2], b[1]); var p3 := Vector3(s * a[0], a[2], a[1])
			if s > 0: W.q("gladki", p1, p0, p3, p2, kad if rodz else dk)
			else: W.q("gladki", p0, p1, p2, p3, kad if rodz else dk)
			if rodz == 0:
				if s > 0: W.q("gladki", p0, p1, p2, p3, dk.darkened(.3))
				else: W.q("gladki", p1, p0, p3, p2, dk.darkened(.3))
		var y := .08 if rodz == 0 else -.06; W.q("deski" if rodz else "gladki", Vector3(-a[0], a[2] + y - (.5 if rodz == 0 else 0.0), a[1]), Vector3(a[0], a[2] + y - (.5 if rodz == 0 else 0.0), a[1]), Vector3(b[0], b[2] + y - (.5 if rodz == 0 else 0.0), b[1]), Vector3(-b[0], b[2] + y - (.5 if rodz == 0 else 0.0), b[1]), Color("d9b27c") if rodz else dk.darkened(.2))
	W.q("gladki", Vector3(-A[0][0] * .55, -.5, A[0][1]), Vector3(-A[0][0], A[0][2], A[0][1]), Vector3(A[0][0], A[0][2], A[0][1]), Vector3(A[0][0] * .55, -.5, A[0][1]), kad.darkened(.1) if rodz else dk); W.q("gladki", Vector3(A[0][0] * .55, -.5, A[0][1]), Vector3(A[0][0], A[0][2], A[0][1]), Vector3(-A[0][0], A[0][2], A[0][1]), Vector3(-A[0][0] * .55, -.5, A[0][1]), kad.darkened(.1) if rodz else dk)
	if rodz == 0: for z: float in [-.9, .5]: W.box("gladki", Vector3(0, .42, z), Vector3(1.3, .06, .3), Color("b98a56"))
	if rodz == 1: W.box("gladki", Vector3(0, .95, -.2), Vector3(1.9, 1.0, 2.8), Color("fbfaf5")); W.box("okno", Vector3(0, 1.25, -.2), Vector3(1.94, .5, 2.84), Color(.2, .5, 0, 0)); W.box("gladki", Vector3(0, 1.95, -.4), Vector3(2.1, .1, 3.2), kad.lightened(.2) if kad.v < .8 else Color("e4e6e4"), 0, true)
	if rodz == 2:
		W.box("gladki", Vector3(0, .95, .2), Vector3(1.6, .55, 2.6), Color("fbfaf5")); W.rura("metal", Vector3(0, .8, .9), Vector3(0, 11.0, .9), .07, Color("dfe2e4"), 6); W.rura("metal", Vector3(0, 2.0, .9), Vector3(0, 2.0, -3.4), .06, Color("dfe2e4")); W.box("gladki", Vector3(0, 2.02, -1.2), Vector3(.34, .3, 4.0), wyb([Color("2f62a0"), Color("b8402f"), Color("f4f1e8")]))
		W.rura("metal", Vector3(0, 10.9, .9), Vector3(0, 1.3, 4.6), .015, Color("9aa"), 3); W.rura("metal", Vector3(0, 10.9, .9), Vector3(0, 1.0, -4.6), .015, Color("9aa"), 3)
	W.T = Z
