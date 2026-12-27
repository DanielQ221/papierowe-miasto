# Piecze całe miasto do plików sceny. Uruchomienie: xvfb-run godot --path godot -s narzedzia/piecz.gd
extends SceneTree

const XS := [-330.0, -220.0, -110.0, 0.0, 110.0, 220.0, 330.0]
const ZS := [-340.0, -255.0, -170.0, -85.0, 0.0]
const Y := 2.0          # jezdnia
const YC := 2.14        # chodnik
const RN := 4.0         # zaokrąglenie narożnika
var te: Teren
var mat := {}
var kor := Node3D.new()
var R := RandomNumberGenerator.new()
var dane := {odcinki = [], wezly = [], latarnie = [], neony = [], parking = [], chodniki = [], przejscia = [], plamy = [], lodzie = [], swiatla = [], drzwi = [], budki = [], lawki = [], lezaki = [], domy = [], drogi_mapa = [], bloki_mapa = []}
var rosl: Array = []
var kol: Array = []
var kol_siatki: Array[PackedVector3Array] = []
var czc := {}
var g_siatki := {}

func hx(x: float) -> float: return 7.0 if x == 0.0 else 6.4
func hz(z: float) -> float: return 7.0 if z == 0.0 else 6.4

func tx(n: String) -> Texture2D: return load("res://tex/" + n)

func materialy() -> void:
	var sr := {tynk = [.835, .819, .806, .3], tynk2 = [.655, .624, .612, .3], cegla = [.626, .42, .299, .42], dachowka = [.518, .284, .153, .34], chodnik = [.436, .367, .305, .3], beton = [.505, .463, .416, .33], deski = [.297, .251, .218, .4], palma = [.597, .55, .493, .7], papa = [.325, .32, .306, .3], kamien = [.637, .564, .449, .36], kora = [.375, .303, .234, .5]}
	for k: String in sr:
		var m := ShaderMaterial.new(); m.shader = load("res://shadery/mur.gdshader"); m.set_shader_parameter("tk", tx(k + "_k.webp")); m.set_shader_parameter("tn", tx(k + "_n.webp")); var s: Array = sr[k]
		var l := Color(s[0], s[1], s[2]).srgb_to_linear(); m.set_shader_parameter("sr", Vector3(l.r, l.g, l.b) * 1.04); m.set_shader_parameter("skala", s[3]); m.set_shader_parameter("kontrast", .9); mat[k] = m
	mat.dachpl = mat.beton.duplicate(); mat.dachpl.set_shader_parameter("skala", .12); mat.dachpl.set_shader_parameter("sila", .3)
	for k in ["okno", "wieza", "neon"]: var m := ShaderMaterial.new(); m.shader = load("res://shadery/%s.gdshader" % k); mat[k] = m
	var d := ShaderMaterial.new(); d.shader = load("res://shadery/droga.gdshader"); d.set_shader_parameter("tk", tx("asfalt2_k.webp")); d.set_shader_parameter("tn", tx("asfalt2_n.webp")); d.set_shader_parameter("szum", tx("szum.png")); mat.droga = d
	var t := ShaderMaterial.new(); t.shader = load("res://shadery/teren.gdshader"); for q in [["t1", "trawa_k.webp"], ["t2", "piasek_k.webp"], ["t3", "skala_k.webp"], ["n2", "piasek_n.webp"], ["n3", "skala_n.webp"], ["szum", "szum.png"]]: t.set_shader_parameter(q[0], tx(q[1]))
	mat.teren = t
	var g := StandardMaterial3D.new(); g.vertex_color_use_as_albedo = true; g.vertex_color_is_srgb = true; g.roughness = .62; mat.gladki = g
	var me := g.duplicate(); me.metallic = .55; me.roughness = .38; mat.metal = me
	var sk := g.duplicate(); sk.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; sk.albedo_color = Color(1, 1, 1, .35); sk.roughness = .05; mat.szklo = sk
	var ba := g.duplicate(); ba.roughness = .06; ba.metallic = .1; ba.normal_enabled = true; ba.normal_texture = tx("fale.png"); ba.normal_scale = .25; ba.uv1_scale = Vector3(.35, .35, .35); mat.basen = ba
	var zm := ShaderMaterial.new(); zm.shader = load("res://shadery/szyld.gdshader"); zm.set_shader_parameter("tk", tx("napisy.png")); mat.szyld = zm
	var li := ShaderMaterial.new(); li.shader = load("res://shadery/lisc.gdshader"); li.set_shader_parameter("tk", tx("liscie.png")); mat.lisc = li
	var go := g.duplicate(); go.roughness = 1.0; mat.gora = go
	for k: String in mat: mat[k].resource_name = k

func szyldy(B: Domy, K: Node) -> void: if not B.Z.pusta(): wezel(B.Z.mesh(mat, false), "szyldy", K, 0, 380, false)

func wezel(m: ArrayMesh, nazwa: String, rodzic: Node, od := 0.0, do_ := 0.0, cien := true) -> MeshInstance3D:
	var o := MeshInstance3D.new(); o.mesh = m; o.name = nazwa; o.visibility_range_begin = od; o.visibility_range_end = do_
	if od > 0: o.visibility_range_begin_margin = 4.0
	if do_ > 0: o.visibility_range_end_margin = 4.0
	if not cien: o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	rodzic.add_child(o); o.owner = kor; return o

# ---------- rośliny ----------
func karta(s: Siatka, m: String, a: Vector3, b: Vector3, c: Vector3, d: Vector3, uv: Rect2, na: Callable, col: Color, wa: float, wb: float) -> void:
	var p := s.pw(m); var k := p.v.size(); var V := [a, b, c, d]; var U := [Vector2(uv.position.x, uv.end.y), uv.end, Vector2(uv.end.x, uv.position.y), uv.position]
	for i in 4: p.v.append(V[i]); p.n.append(na.call(V[i])); p.u.append(U[i]); p.u2.append(Vector2.ZERO); p.c.append(Color(col.r, col.g, col.b, wa if i < 2 else wb))
	p.i.append_array(PackedInt32Array([k, k + 2, k + 1, k, k + 3, k + 2]))

func rosliny() -> void:
	var U := func(x, y, w, h): return Rect2(x / 2048.0 + .002, y / 1024.0 + .002, w / 2048.0 - .004, h / 1024.0 - .004)
	var pio: Rect2 = U.call(0, 0, 512, 1024); var wac: Rect2 = U.call(512, 0, 512, 512); var suc: Rect2 = U.call(512, 512, 512, 512); var kep: Rect2 = U.call(1024, 0, 512, 512); var kwi: Rect2 = U.call(1024, 512, 512, 512); var sos: Rect2 = U.call(1536, 0, 512, 512); var tra: Rect2 = U.call(1536, 512, 512, 512)
	for dal in [false, true]:
		var n := "_d" if dal else ""
		# palma waszyngtonia: wysoki pień, wachlarze i zeschły kołnierz
		var s := Siatka.new(); var H := 15.0; var kr := Vector3(.25, H, 0)
		var pr := []; for i in (5 if dal else 12): var t := float(i) / (4 if dal else 11); pr.append([lerpf(.25, .16, t) + .15 * exp(-t * 22), H * t])
		s.obrot("palma", Vector3.ZERO, pr, 5 if dal else 9, Color("b7a58c"))
		var rr := RandomNumberGenerator.new(); rr.seed = 3; var ile := 13 if dal else 34; var sr := kr + Vector3(0, -.3, 0); var na := func(v): return (v - sr).normalized() * .8 + Vector3.UP * .2
		for i in ile:
			var f := i * 2.39996; var e := lerpf(1.35, -.55, pow(float(i) / ile, .8)) + rr.randf_range(-.1, .1); var d := Vector3(cos(f) * cos(e), sin(e), sin(f) * cos(e)); var bok := d.cross(Vector3.UP).normalized(); var gr := bok.cross(d); var L := rr.randf_range(2.0, 2.5) * (1.25 if dal else 1.0); var c := Color.WHITE.lerp(Color(.78, .85, .7), rr.randf()); var sz := 1.35 * (1.4 if dal else 1.0); var p0 := kr + d * .1; var p1 := kr + d * L * .55 - Vector3(0, .12, 0); var p2 := kr + d * L - Vector3(0, .5 + .3 * cos(e), 0)
			var mu := Rect2(wac.position.x, wac.position.y + wac.size.y * .5, wac.size.x, wac.size.y * .5); var mg := Rect2(wac.position, Vector2(wac.size.x, wac.size.y * .5))
			karta(s, "lisc", p0 - bok * sz, p0 + bok * sz, p1 + bok * sz + gr * .12, p1 - bok * sz + gr * .12, mu, na, c, .2, .6); karta(s, "lisc", p1 - bok * sz + gr * .12, p1 + bok * sz + gr * .12, p2 + bok * sz, p2 - bok * sz, mg, na, c, .6, 1.0)
		for i in (6 if dal else 14):
			var f := i * TAU / (6 if dal else 14) + .2; var d := Vector3(cos(f), 0, sin(f)); var bok := d.cross(Vector3.UP); var a := kr + d * .2 + Vector3(0, -.1, 0); var b := kr + d * .95 + Vector3(0, -2.1 - .5 * sin(i * 3.0), 0); karta(s, "lisc", b - bok * .85, b + bok * .85, a + bok * .85, a - bok * .85, Rect2(suc.position.x, suc.position.y, suc.size.x, suc.size.y), func(v): return (d + Vector3(0, .1, 0)).normalized(), Color(1, .96, .9), .3, 0)
		g_siatki["palma" + n] = s.mesh(mat, false)
		# palma kokosowa / daktylowa: pióropusze
		s = Siatka.new(); H = 9.0; pr = []; var osi := []
		for i in 9: var t := i / 8.0; osi.append([Vector3(1.3 * t * t, H * t, .2 * sin(t * 3)), lerpf(.3, .19, t) + .12 * exp(-t * 16)])
		for i in 8: var A: Vector3 = osi[i][0]; var B: Vector3 = osi[i + 1][0]; if not dal or i % 2 == 0: var B2: Vector3 = B if not dal else osi[i + 2][0]; _pien(s, A, B2, osi[i][1], osi[i + 1 if not dal else i + 2][1], 5 if dal else 8)
		kr = osi[8][0]; ile = 11 if dal else 26
		for i in ile:
			var f := i * 2.39996; var e := lerpf(1.25, -.35, pow(float(i) / ile, .9)); var L := rr.randf_range(3.6, 4.4); var sg := 3 if dal else 6; var p := kr; var c := Color.WHITE.lerp(Color(.8, .86, .66), rr.randf()); var sr2 := kr; var nb := func(v): return ((v - sr2).normalized() * .7 + Vector3.UP * .5).normalized()
			for g in sg:
				var ea := e - 1.75 * pow(float(g) / sg, 1.25); var d := Vector3(cos(f) * cos(ea), sin(ea), sin(f) * cos(ea)); var p2 := p + d * L / sg; var bok := Vector3(-sin(f), 0, cos(f)); var op := Vector3(0, -.42, 0) * (.6 + .5 * g / sg); var hw := .95 * (1.25 if dal else 1.0); var ya := pio.position.y + pio.size.y * (1.0 - float(g + 1) / sg); var yb := pio.size.y / sg; var px := pio.position.x; var hh := pio.size.x * .5; var wa := float(g) / sg; var wb := float(g + 1) / sg
				karta(s, "lisc", p - bok * hw + op, p, p2, p2 - bok * hw + op, Rect2(px, ya, hh, yb), nb, c, wa, wb); karta(s, "lisc", p, p + bok * hw + op, p2 + bok * hw + op, p2, Rect2(px + hh, ya, hh, yb), nb, c, wa, wb); p = p2
		if not dal: for i in 6: s.obrot("gladki", kr + Vector3(cos(i * 1.05) * .28, -.45, sin(i * 1.05) * .28), [[0, -.16], [.14, -.08], [.16, .04], [.08, .15], [0, .18]], 6, Color("7a8a3a") if i % 2 else Color("8a6236"))
		g_siatki["kokos" + n] = s.mesh(mat, false)
		# drzewo liściaste
		s = Siatka.new(); rr.seed = 8; _pien(s, Vector3.ZERO, Vector3(.1, 2.6, 0), .3, .2, 7, "kora"); 
		if not dal: for i in 6: var f := i * 1.05; _pien(s, Vector3(.1, 2.2 + .15 * i, 0), Vector3(.1 + cos(f) * 1.7, 4.2 + .3 * (i % 3), sin(f) * 1.7), .13, .05, 5, "kora")
		var sk := Vector3(.1, 4.9, 0); var pr3 := Vector3(2.7, 2.1, 2.7); _kepy(s, sk, pr3, 26 if dal else 74, 2.6 if dal else 1.75, kep, rr); g_siatki["drzewo" + n] = s.mesh(mat, false)
		s = Siatka.new(); rr.seed = 4; _kepy(s, Vector3(0, .1, 0), Vector3(.62, .62, .62), 6 if dal else 16, 1.25 if dal else .85, kep, rr); g_siatki["krzew" + n] = s.mesh(mat, false)
		s = Siatka.new(); rr.seed = 5; _kepy(s, Vector3(0, .2, 0), Vector3(.6, .5, .6), 6 if dal else 14, 1.2 if dal else .85, kwi, rr); g_siatki["kwiat" + n] = s.mesh(mat, false)
		# sosna
		s = Siatka.new(); _pien(s, Vector3.ZERO, Vector3(0, 11.5, 0), .28, .05, 5 if dal else 7, "kora"); var pi := 7 if dal else 15
		for i in pi:
			var t := float(i) / pi; var y := lerpf(2.2, 11.2, t); var L := lerpf(3.1, .7, pow(t, .85)); var il := 4 if dal else 7
			for j in il: var f := j * TAU / il + i * 1.3; var d := Vector3(cos(f), 0, sin(f)); var bok := Vector3(-sin(f), 0, cos(f)); var p0 := Vector3(0, y + .25, 0); var p1 := p0 + d * L + Vector3(0, -L * .34, 0); var hw := L * (.62 if dal else .46); karta_sosny(s, p0, p1, bok * hw, sos, Color.WHITE.lerp(Color(.75, .85, .75), rr.randf()), Vector3(0, y - 1.0, 0))
		g_siatki["sosna" + n] = s.mesh(mat, false)
	var t := Siatka.new()
	for i in 3: var f := i * PI / 3; var b := Vector3(cos(f), 0, sin(f)) * .42; karta(t, "lisc", -b, b, b + Vector3(0, .5, 0), -b + Vector3(0, .5, 0), Rect2(tra.position, tra.size), func(_v): return Vector3.UP, Color(.95, 1, .8), 0.0, .5)
	g_siatki["trawa"] = t.mesh(mat, false)

func karta_sosny(s: Siatka, p0: Vector3, p1: Vector3, b: Vector3, uv: Rect2, c: Color, sr: Vector3) -> void:
	var p := s.pw("lisc"); var k := p.v.size(); var V := [p0 - b, p0 + b, p1 + b, p1 - b]; var U := [uv.position, Vector2(uv.position.x, uv.end.y), uv.end, Vector2(uv.end.x, uv.position.y)]
	for i in 4: p.v.append(V[i]); p.n.append(((V[i] - sr).normalized() + Vector3.UP * .4).normalized()); p.u.append(U[i]); p.u2.append(Vector2.ZERO); p.c.append(Color(c.r, c.g, c.b, 0.0 if i < 2 else .6))
	p.i.append_array(PackedInt32Array([k, k + 2, k + 1, k, k + 3, k + 2]))

func _pien(s: Siatka, a: Vector3, b: Vector3, r0: float, r1: float, n: int, m := "palma") -> void:
	var y := (b - a); var l := y.length(); y /= l; var x := (Vector3.RIGHT if absf(y.x) < .9 else Vector3.BACK).cross(y).normalized(); var Z := s.T; s.T = Z * Transform3D(Basis(x, y, x.cross(y)), a); s.obrot(m, Vector3.ZERO, [[r0, 0.0], [r1, l]], n, Color("a8967c") if m == "palma" else Color("8a7560")); s.T = Z

func _kepy(s: Siatka, o: Vector3, r: Vector3, ile: int, sz: float, uv: Rect2, rr: RandomNumberGenerator) -> void:
	var na := func(v): return (((v - o) / r) * .85 + Vector3(0, .25, 0)).normalized()
	for i in ile:
		var y := 1.0 - 2.0 * (i + .5) / ile; var f := i * 2.39996; var q := sqrt(maxf(0, 1 - y * y)); var d := Vector3(cos(f) * q, y, sin(f) * q); var p := o + d * r * rr.randf_range(.55, .92); if d.y < -.6: p.y += r.y * .3
		var n := (d + Vector3(rr.randf_range(-.5, .5), rr.randf_range(-.3, .5), rr.randf_range(-.5, .5))).normalized(); var a := n.cross(Vector3(.1, 1, .2)).normalized().rotated(n, rr.randf() * TAU); var b := n.cross(a); var h := sz * rr.randf_range(.8, 1.15) * .5; var cie := clampf(.62 + .38 * (d.y * .5 + .5) + rr.randf_range(-.06, .06), .5, 1.05); karta(s, "lisc", p - a * h - b * h, p + a * h - b * h, p + a * h + b * h, p - a * h + b * h, uv, na, Color(cie, cie, cie * .96), .5, .5)

func sadz() -> void:   # wszystkie rośliny w MultiMesh, w kratkach 120 m
	var kr := {}
	for r: Array in rosl:
		var p: Vector3 = r[1]; var k := "%s|%d|%d" % [r[0], floori(p.x / 120.0), floori(p.z / 120.0)]
		if not kr.has(k): kr[k] = []
		kr[k].append(r)
	var W := Node3D.new(); W.name = "Rosliny"; kor.add_child(W); W.owner = kor
	var zas := {palma = 95.0, kokos = 85.0, drzewo = 80.0, sosna = 70.0, krzew = 45.0, kwiat = 45.0, trawa = 0.0}; var koniec := {palma = 0.0, kokos = 0.0, drzewo = 0.0, sosna = 0.0, krzew = 260.0, kwiat = 200.0, trawa = 75.0}
	for k: String in kr:
		var L: Array = kr[k]; var ro: String = L[0][0]
		for dal in ([false] if ro == "trawa" else [false, true]):
			var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.mesh = g_siatki[ro + ("_d" if dal else "")]; mm.instance_count = L.size()
			for i in L.size(): var r: Array = L[i]; var s: float = r[3]; mm.set_instance_transform(i, Transform3D(Basis(Vector3.UP, r[2]).scaled(Vector3(s, s, s)), r[1])); mm.set_instance_color(i, r[4])
			var n := MultiMeshInstance3D.new(); n.multimesh = mm; n.name = k.replace("|", "_") + ("_d" if dal else ""); n.add_to_group("rosliny_" + ro, true)
			# granica zależy od środka kratki, więc dodajemy pół przekątnej
			if dal: n.visibility_range_begin = zas[ro] + 60.0; n.visibility_range_end = koniec[ro]
			else: n.visibility_range_end = zas[ro] + 60.0 if zas[ro] > 0 else koniec[ro]
			if ro == "trawa" or (dal and ro in ["krzew", "kwiat"]): n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			n.add_to_group("ros_dal" if dal else "ros_bli", true); n.set_meta("g", zas[ro] if zas[ro] > 0 else koniec[ro]); n.set_meta("k", koniec[ro])
			W.add_child(n); n.owner = kor
			if not dal and ro != "trawa":   # z bliska cień rzuca uproszczona roślina
				n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var c := MultiMeshInstance3D.new(); var m2: MultiMesh = mm.duplicate(); m2.mesh = g_siatki[ro + "_d"]; c.multimesh = m2; c.name = n.name + "_c"; c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY; c.visibility_range_end = n.visibility_range_end; c.add_to_group("ros_bli", true); c.set_meta("g", zas[ro]); c.set_meta("k", koniec[ro]); W.add_child(c); c.owner = kor

# ---------- ulice ----------
func odcinek(S: Siatka, P: PackedVector3Array, hw: float, typ: float, za: bool, zb: bool) -> void:
	var L := [0.0]; for i in range(1, P.size()): L.append(L[-1] + P[i].distance_to(P[i - 1]))
	var tot: float = L[-1]; var A := []
	for i in P.size():
		var d := (P[mini(i + 1, P.size() - 1)] - P[maxi(i - 1, 0)]); d.y = 0; d = d.normalized(); A.append(d.cross(Vector3.UP))
	var p := S.pw("droga"); var k := p.v.size(); var c := Color(hw / 20.0, typ, 1.0 if za else 0.0, 1.0 if zb else 0.0)
	for i in P.size():
		for s: float in [-1.0, 1.0]: p.v.append(P[i] + A[i] * hw * s); p.n.append(Vector3.UP); p.u.append(Vector2(hw * s, L[i])); p.u2.append(Vector2(L[i], tot - L[i])); p.c.append(c)
	for i in P.size() - 1: var a := k + i * 2; p.i.append_array(PackedInt32Array([a, a + 2, a + 1, a + 1, a + 2, a + 3]))

func plac(S: Siatka, m: String, x0: float, z0: float, x1: float, z1: float, y: float, c: Color) -> void:
	S.q(m, Vector3(x0, y, z1), Vector3(x1, y, z1), Vector3(x1, y, z0), Vector3(x0, y, z0), c, Vector2(x0, -z1))

func obrys(x0: float, z0: float, x1: float, z1: float, r: float) -> PackedVector2Array:   # zgodnie z ruchem wskazówek, z góry
	var o := PackedVector2Array(); var n := 6
	for q in [[x1 - r, z0 + r, -PI / 2], [x1 - r, z1 - r, 0.0], [x0 + r, z1 - r, PI / 2], [x0 + r, z0 + r, PI]]:
		for i in n + 1: var f: float = q[2] + PI / 2 * i / n; o.append(Vector2(q[0] + cos(f) * r, q[1] + sin(f) * r))
	return o

func kwartal(S: Siatka, x0: float, z0: float, x1: float, z1: float, sr: String, sc: Color, szer := 3.6) -> void:
	var A := obrys(x0, z0, x1, z1, RN); var B := obrys(x0 + .28, z0 + .28, x1 - .28, z1 - .28, RN - .28); var C := obrys(x0 + szer, z0 + szer, x1 - szer, z1 - szer, .8); var n := A.size(); var kr := Color("cfc8bb"); var ch := Color("cbbca6")
	for i in n:
		var j := (i + 1) % n; var a := A[i]; var b := A[j]
		S.q("beton", Vector3(b.x, Y - .1, b.y), Vector3(a.x, Y - .1, a.y), Vector3(a.x, YC, a.y), Vector3(b.x, YC, b.y), kr.darkened(.15)); _plat(S, "beton", a, b, B[j], B[i], kr); _plat(S, "chodnik", B[i], B[j], C[j], C[i], ch)
	plac(S, sr, x0 + szer - .05, z0 + szer - .05, x1 - szer + .05, z1 - szer + .05, YC, sc)

func _plat(S: Siatka, m: String, a: Vector2, b: Vector2, c: Vector2, d: Vector2, k: Color) -> void:
	var p := S.pw(m); var j := p.v.size()
	for q in [a, b, c, d]: p.v.append(Vector3(q.x, YC, q.y)); p.n.append(Vector3.UP); p.u.append(Vector2(q.x, -q.y)); p.u2.append(Vector2.ZERO); p.c.append(k)
	p.i.append_array(PackedInt32Array([j, j + 1, j + 2, j, j + 2, j + 3]))

func latarnia(S: Siatka, p: Vector3, d: Vector3, rodz := 0) -> void:   # d: kierunek ramienia nad jezdnią
	var c := Color("4d5355")
	if rodz == 0:
		S.obrot("metal", p, [[.16, 0], [.16, .5], [.09, .55], [.07, 7.6]], 7, c); S.rura("metal", p + Vector3(0, 7.5, 0), p + d * 2.3 + Vector3(0, 8.1, 0), .05, c); var g := p + d * 2.5 + Vector3(0, 8.0, 0); S.box("gladki", g, Vector3(.34, .14, .9) if absf(d.z) > .5 else Vector3(.9, .14, .34), c); S.box("neon", g + Vector3(0, -.05, 0), Vector3(.26, .05, .7) if absf(d.z) > .5 else Vector3(.7, .05, .26), Color(1, .84, .6, 0), 0, true)
		dane.latarnie.append([g.x, g.y - .2, g.z]); dane.plamy.append([p.x + d.x * 2.6, p.y + .05, p.z + d.z * 2.6, 9.5, 0])
	else:
		c = Color("2f3a38"); S.obrot("metal", p, [[.24, 0], [.2, .5], [.08, .7], [.06, 3.3], [.12, 3.35]], 8, c); S.obrot("neon", p + Vector3(0, 3.38, 0), [[.0, 0], [.2, .06], [.24, .24], [.16, .42], [0, .48]], 8, Color(1, .86, .62, 0)); S.obrot("metal", p + Vector3(0, 3.8, 0), [[.26, 0], [.1, .16], [0, .3]], 8, c); dane.latarnie.append([p.x, p.y + 3.5, p.z]); dane.plamy.append([p.x, p.y + .05, p.z, 6.0, 0])
	kol.append([Transform3D(Basis(), p + Vector3(0, 2, 0)), Vector3(.3, 4, .3)])

func ulice() -> void:
	var S := Siatka.new(); var D := Siatka.new()
	for j in ZS.size():
		for i in XS.size(): dane.wezly.append([XS[i], Y, ZS[j], hx(XS[i]), hz(ZS[j])]); var a: float = hx(XS[i]) + RN; var b: float = hz(ZS[j]) + RN; S.q("droga", Vector3(XS[i] - a, Y, ZS[j] + b), Vector3(XS[i] + a, Y, ZS[j] + b), Vector3(XS[i] + a, Y, ZS[j] - b), Vector3(XS[i] - a, Y, ZS[j] - b), Color(.4, 0, 0, 0))
	var wz := func(i, j): return j * XS.size() + i
	for j in ZS.size():
		for i in XS.size() - 1:
			var a: float = XS[i] + hx(XS[i]) + RN; var b: float = XS[i + 1] - hx(XS[i + 1]) - RN; var P := PackedVector3Array([Vector3(a, Y, ZS[j]), Vector3(b, Y, ZS[j])]); odcinek(S, P, hz(ZS[j]), .66 if ZS[j] == 0.0 else .4, true, true); dane.odcinki.append({a = wz.call(i, j), b = wz.call(i + 1, j), p = [[a, Y, ZS[j]], [b, Y, ZS[j]]], hw = hz(ZS[j]), pasy = 2 if ZS[j] == 0.0 else 1, v = 13.0 if ZS[j] == 0.0 else 11.0})
	for i in XS.size():
		for j in ZS.size() - 1:
			var a: float = ZS[j] + hz(ZS[j]) + RN; var b: float = ZS[j + 1] - hz(ZS[j + 1]) - RN; var P := PackedVector3Array([Vector3(XS[i], Y, a), Vector3(XS[i], Y, b)]); odcinek(S, P, hx(XS[i]), .66 if XS[i] == 0.0 else .4, true, true); dane.odcinki.append({a = wz.call(i, j), b = wz.call(i, j + 1), p = [[XS[i], Y, a], [XS[i], Y, b]], hw = hx(XS[i]), pasy = 2 if XS[i] == 0.0 else 1, v = 13.0 if XS[i] == 0.0 else 11.0})
	# drogi za miastem
	for dr: Dictionary in dane.drogi_poza:
		var P: PackedVector3Array = dr.P; odcinek(S, P, dr.hw, .25, false, false); var q := []; for p in P: q.append([snappedf(p.x, .01), snappedf(p.y, .01), snappedf(p.z, .01)])
		dane.odcinki.append({a = wz.call(dr.a[0], dr.a[1]), b = wz.call(dr.b[0], dr.b[1]), p = q, hw = dr.hw, pasy = 1, v = 14.0}); _barierki(D, P, dr.hw, dr.bar)
	kol_siatki.append(S.trojkaty(["droga"])); wezel(S.mesh(mat), "Jezdnie", kor, 0, 0, false); wezel(D.mesh(mat), "Barierki", kor)
	dane.erase("drogi_poza")

func _barierki(S: Siatka, P: PackedVector3Array, hw: float, tryb: int) -> void:
	for s: float in [-1.0, 1.0]:
		var pop := Vector3.INF; var licz := 0
		for i in range(1, P.size() - 1):
			var d := P[i + 1] - P[i - 1]; d.y = 0; d = d.normalized(); var n := d.cross(Vector3.UP) * s; var g := P[i] + n * (hw + .9); var spad := g.y - te.h(P[i].x + n.x * (hw + 15.0), P[i].z + n.z * (hw + 15.0)); var miasto := Teren.miasto(P[i].x, P[i].z)
			if spad > 1.8 and miasto < .92:
				var c := Color("c9a45c") if tryb else Color("b9bec0"); S.box("metal" if not tryb else "kamien", g - Vector3(0, .5, 0), Vector3(.2, 1.25, .2) if not tryb else Vector3(.5, 1.45, .5), Color("8d9294") if not tryb else Color("d9cdb6"), atan2(d.x, d.z))
				if pop != Vector3.INF and pop.distance_to(g) < 7.0:
					var m := (pop + g) * .5; var l := pop.distance_to(g); var B := Basis.looking_at(g - pop, Vector3.UP); var Z := S.T; S.T = Transform3D(B, m)
					if tryb: S.box("metal", Vector3(0, .62, 0), Vector3(.16, .16, l), Color("9c7a4a"), 0, true); S.box("metal", Vector3(0, .25, 0), Vector3(.1, .1, l), Color("9c7a4a"), 0, true)
					else: S.box("metal", Vector3(0, .32, 0), Vector3(.09, .32, l), c, 0, true)
					S.T = Z; kol.append([Transform3D(B, m + Vector3(0, .3, 0)), Vector3(.35, 1.4, l + .1)])
				pop = g
			else: pop = Vector3.INF
			if i % 9 == 4 and s > 0 and miasto < .9: var lp := P[i] - n * (hw + 1.3); lp.y = te.h(lp.x, lp.z) - .1; latarnia(S, lp, n)

func gladz(pk: Array, krok := 3.0) -> PackedVector3Array:   # krzywa Catmulla-Roma w równych krokach
	var o := PackedVector3Array(); var g := []
	for i in pk.size() - 1:
		var a: Vector2 = pk[maxi(0, i - 1)]; var b: Vector2 = pk[i]; var c: Vector2 = pk[i + 1]; var d: Vector2 = pk[mini(pk.size() - 1, i + 2)]
		for k in 24: g.append(b.cubic_interpolate(c, a, d, k / 24.0))
	g.append(pk[-1]); var zost := 0.0; o.append(Vector3(g[0].x, 0, g[0].y))
	for i in range(1, g.size()):
		var a: Vector2 = g[i - 1]; var b: Vector2 = g[i]; var l := a.distance_to(b); var t := krok - zost
		while t <= l: var p := a.lerp(b, t / l); o.append(Vector3(p.x, 0, p.y)); t += krok
		zost = l - (t - krok)
	var kn: Vector2 = pk[-1]; if o[-1].distance_to(Vector3(kn.x, 0, kn.y)) < 1.2: o.remove_at(o.size() - 1)
	o.append(Vector3(kn.x, 0, kn.y)); return o

func drogi_poza() -> void:
	var D := [
		{a = [6, 4], b = [6, 0], hw = 4.6, bar = 1, pk = [Vector2(340.4, 0), Vector2(385, -3), Vector2(440, -20), Vector2(500, -26), Vector2(556, -2), Vector2(610, 34), Vector2(655, 24), Vector2(690, -40), Vector2(686, -130), Vector2(640, -215), Vector2(560, -290), Vector2(450, -336), Vector2(385, -341), Vector2(340.4, -340)]},
		{a = [0, 4], b = [0, 2], hw = 4.6, bar = 1, pk = [Vector2(-340.4, 0), Vector2(-388, -2), Vector2(-446, -16), Vector2(-496, -58), Vector2(-512, -118), Vector2(-486, -168), Vector2(-430, -182), Vector2(-380, -171), Vector2(-340.4, -170)]},
		{a = [3, 0], b = [5, 0], hw = 4.4, bar = 0, pk = [Vector2(0, -350.4), Vector2(0, -392), Vector2(-28, -440), Vector2(-92, -472), Vector2(-160, -498), Vector2(-196, -560), Vector2(-168, -636), Vector2(-96, -684), Vector2(0, -682), Vector2(76, -640), Vector2(140, -586), Vector2(208, -540), Vector2(246, -478), Vector2(228, -410), Vector2(220, -378), Vector2(220, -350.4)]}]
	for d: Dictionary in D:
		var P := gladz(d.pk); var n := P.size(); var y := PackedFloat32Array(); for p in P: y.append(maxf(Y, te.bez_drog(p.x, p.z)))
		for pow_ in 70:
			var z := y.duplicate()
			for i in range(1, n - 1): z[i] = (y[i - 1] + y[i] * 2 + y[i + 1]) * .25
			y = z; for i in 6: y[i] = Y; y[n - 1 - i] = Y
		for i in n: P[i].y = y[i]
		d.P = P; te.dodaj_droge(P, d.hw); d.erase("pk")
	dane.drogi_poza = D

# ---------- kwartały ----------
var NAZWY := [["KAWIARNIA MEWA", "pac"], ["LODY", "mon"], ["PIZZA", "beb"], ["MODA", "beb"], ["KSIĄŻKI", "beb"], ["SIŁOWNIA", "beb"], ["WARSZTAT", "beb"], ["SALON AUT", "beb"], ["PIEKARNIA", "pac"], ["KWIATY", "pac"], ["BURGERY", "beb"], ["ROWERY", "beb"], ["APTEKA", "beb"], ["MUZYKA", "mon"], ["RYBY I FRYTKI", "beb"], ["ZABAWKI", "gra"], ["GALERIA", "beb"], ["KAWA", "pac"], ["FRYZJER", "beb"], ["SKLEP", "beb"], ["TACOS", "gra"], ["ARKADA", "mon"], ["SOKI", "pac"], ["OPTYK", "beb"], ["CUKIERNIA", "pac"], ["PŁYTY", "mon"], ["PASTA", "pac"], ["ZEGARKI", "beb"], ["WARZYWA", "gra"], ["HERBATA", "pac"]]
var nn := 0
var un_ := 0
const URZEDY := ["RATUSZ", "KINO MEWA", "SZPITAL", "POCZTA", "BANK VENTURA", "MUZEUM", "SZKOŁA", "RADIO MEWA", "KOMENDA", "TEATR"]
const NEO := [Color("ff4fa0"), Color("2fd6ff"), Color("ffb02e"), Color("ff5a3c"), Color("7dff8a"), Color("b48cff"), Color("fff0c0")]
var PAST := [Color("f7d9c4"), Color("f6c1a6"), Color("a9dcd3"), Color("f3e3a8"), Color("f2b5b8"), Color("c4d8ee"), Color("f6efe0"), Color("e6a07a"), Color("d8e6c0")]
var KREM := [Color("f1e6cf"), Color("ece0c8"), Color("e7d3b1"), Color("f5efe2"), Color("dcc7a2"), Color("e9d9c2")]
var CEG := [Color("a8543c"), Color("b5674a"), Color("8f4a3a"), Color("c07a56")]

func pierzeja(B: Domy, o: Vector3, r: Vector3, dl: float, gl: float, sty: String, pmin: int, pmax: int) -> void:   # ciąg domów wzdłuż ulicy; o lewy róg od ulicy
	var n := r.cross(Vector3.UP); var x := 0.0; var pop := -1
	while x < dl - 5.0:
		var w := minf(R.randf_range(11, 18), dl - x); if dl - x - w < 9.0: w = dl - x
		var pi := R.randi_range(pmin, pmax); if pi == pop: pi = pmin + (pi - pmin + 1) % (pmax - pmin + 1)
		pop = pi; var st := {}
		match sty:
			"pastel": st = B.styl({kol = PAST[R.randi() % PAST.size()], pi = pi, balkony = R.randi_range(0, 2), gzyms = 1, bar = Color("f4f1ea") if R.randf() < .5 else Color("2f7f7a"), mar = [Color("2f9c95"), Color("e8604c"), Color("f0a63a"), Color("3f7fc0")][R.randi() % 4], opaski = R.randf() < .5, szklane = R.randf() < .25, bw = R.randf_range(2.7, 3.4)})
			"krem": st = B.styl({mat = "tynk" if R.randf() < .7 else "kamien", kol = KREM[R.randi() % KREM.size()], pi = pi, gzyms = 2, pilastry = R.randf() < .4, balkony = 1 if R.randf() < .35 else 0, mar = [Color("2f6f5a"), Color("8f2f2a"), Color("c98a2e")][R.randi() % 3], bw = R.randf_range(2.5, 3.1), ow = 1.2, oh = 1.9})
			"cegla": st = B.styl({mat = "cegla", kol = CEG[R.randi() % CEG.size()], pi = pi, gzyms = 2, trim = Color("e6d8bd"), mar = [Color("2f6f5a"), Color("c8412f"), Color("e0b04a")][R.randi() % 3], bw = R.randf_range(2.6, 3.2), jasne = R.randf() < .5})
			"mix": pierzeja_mix(st); st = B.styl(_mix(pi))
		var Z := Transform3D(Basis(Vector3.UP, atan2(n.x, n.z)), o + r * (x + w * .5) - n * gl * .5); B.ust(Z); var ko := x < .1 or x + w > dl - .1
		B.dom(w - .04, gl, st, ["przod", "okna" if ko else "pusta", "okna", "okna" if ko else "pusta"])
		if R.randf() < .85:
			var q: Array = NAZWY[nn % NAZWY.size()]; nn += 1; var h := .66; if q[0].length() * .42 > w - 2: h = (w - 2.5) / q[0].length() * 1.7
			_wejscie(B, q[0]); var ciem := R.randf() < .5; B.szyld(q[0], q[1], h, Vector3(0, st.ph + .17 + h * .75, gl * .5 + (.4 if ciem else .31)), NEO[R.randi() % NEO.size()], 0, "neon", Color("2a2426") if ciem else null)
			if R.randf() < .4: var c: Color = NEO[R.randi() % NEO.size()]; var yb: float = st.ph + 1.2; B.W.box("gladki", Vector3(w * .5 - .8, yb, gl * .5 + .75), Vector3(.22, 3.2, 1.1), Color("2a2426"), 0, true); for s in 6: B.W.box("neon", Vector3(w * .5 - .8, yb + .25 + s * .48, gl * .5 + .75), Vector3(.26, .3, .8), c if s % 2 else Color("fff0c0"), 0, true)
		x += w

func _wejscie(B: Domy, n: String) -> void:   # drzwi, przez które gracz wchodzi do środka
	var d: Array = B.drz[-1]; var p: Vector3 = d[0]; var k: Vector3 = d[1]; dane.drzwi.append([n, snappedf(p.x, .01), snappedf(p.y, .01), snappedf(p.z, .01), snappedf(atan2(k.x, k.z), .001)])

func pierzeja_mix(_s: Dictionary) -> void: pass
func _mix(pi: int) -> Dictionary:
	var k := R.randi() % 3
	if k == 0: return {mat = "cegla", kol = CEG[R.randi() % CEG.size()], pi = pi, gzyms = 2, trim = Color("e6d8bd"), jasne = false}
	if k == 1: return {kol = KREM[R.randi() % KREM.size()], pi = pi, gzyms = 1, pilastry = true, ow = 1.6, bw = 2.7}
	return {mat = "beton", kol = Color("c9c3b8"), pi = pi, gzyms = 0, ow = 2.2, oh = 1.8, bw = 2.9, jasne = false, opaski = false}

func bloki() -> void:
	for j in 4:
		for i in 6:
			var x0: float = XS[i] + hx(XS[i]); var x1: float = XS[i + 1] - hx(XS[i + 1]); var z0: float = ZS[j] + hz(ZS[j]); var z1: float = ZS[j + 1] - hz(ZS[j + 1]); var B := Domy.new(); B.R.seed = 100 + j * 10 + i; R.seed = 500 + j * 10 + i; B.czc = czc; var S := B.W; var ch := 3.6; var tr := Color(1, 1, 1)
			dane.bloki_mapa.append([x0, z0, x1, z1]); var rz := 3 - j   # rz 0: przy morzu
			var typ: String = [["hotel", "pastel", "krem", "zegar", "cegla", "rynek"], ["wille", "wille", "mix", "krem", "mix", "domki"], ["wille", "wille", "centrum", "centrum", "centrum", "boisko"], ["park", "wille", "centrum", "centrum", "mix", "domki"]][rz][i]
			var ziel := typ in ["wille", "domki", "park", "boisko"]; kwartal(S, x0, z0, x1, z1, "chodnik" if not ziel else "trawnik", Color("c9b79c") if not ziel else tr, ch); kol_siatki.append(S.trojkaty(["chodnik", "beton", "trawnik"]))
			var X0 := x0 + ch; var X1 := x1 - ch; var Z0 := z0 + ch; var Z1 := z1 - ch; var DX := X1 - X0; var DZ := Z1 - Z0; var y := YC
			match typ:
				"pastel", "krem", "cegla", "mix":
					var g := 13.0; var mi: int = {pastel = 1, krem = 2, cegla = 2, mix = 4}[typ]; var ma: int = {pastel = 3, krem = 4, cegla = 4, mix = 7}[typ]
					pierzeja(B, Vector3(X0, y, Z1), Vector3.RIGHT, DX, g, typ, mi, ma); pierzeja(B, Vector3(X1, y, Z0), Vector3.LEFT, DX, g, typ, mi, ma)
					var dz := DZ - 2 * g - 1.0; if dz > 12: pierzeja(B, Vector3(X1, y, Z1 - g - .5), Vector3.FORWARD, dz, g, typ, mi, ma); pierzeja(B, Vector3(X0, y, Z0 + g + .5), Vector3.BACK, dz, g, typ, mi, ma)
					for q in 5: B.ust(Transform3D(Basis(), Vector3(lerpf(X0 + 22, X1 - 22, q / 4.0), y, (Z0 + Z1) * .5))); B.ro("drzewo", Vector3.ZERO, R.randf_range(.8, 1.1))
				"hotel":
					B.ust(Transform3D(Basis(), Vector3(X0 + 26, y, Z1 - 24))); B.dom(44, 17, B.styl({kol = Color("f9ece0"), pi = 6, balkony = 2, szklane = true, gzyms = 1, bw = 3.6, ow = 2.4, oh = 2.0, ph = 5.0, mar = Color("2f9c95"), opaski = false, trim = Color("ffffff")})); _wejscie(B, "HOTEL PALMA"); B.szyld("HOTEL PALMA", "mon", 2.6, Vector3(0, 27.2, 7.6), Color("ff5fa8")); for q in 8: B.W.box("metal", Vector3(-9 + q * 2.6, 24.6, 7.4), Vector3(.12, 1.8, .12), Color("555"))
					for q in 7: B.ro("palma", Vector3(-24 + q * 8, 0, 13.5), R.randf_range(.75, .95))
					for q in 26: B.ro("kwiat" if q % 3 else "krzew", Vector3(-21 + q * 1.7, .35, 10.6), .7, Color(1, .7, .8) if q % 2 else Color(1, .9, .6))
					B.ust(Transform3D(Basis(), Vector3(0, 0, 0))); pierzeja(B, Vector3(X1 - 30, y, Z1), Vector3.RIGHT, 30, 14, "pastel", 1, 3); pierzeja(B, Vector3(X1, y, Z0), Vector3.LEFT, DX, 12, "pastel", 1, 2)
					B.ust(Transform3D(Basis(), Vector3(X0 + 30, y, Z0 + 24))); S.box("gladki", Vector3(0, .02, 0), Vector3(22, .12, 9), Color("f7f4ec")); S.box("basen", Vector3(0, .05, 0), Vector3(20.6, .12, 7.6), Color(.1, .74, .82))
				"zegar":
					B.ust(Transform3D(Basis(), Vector3((X0 + X1) * .5, y, Z1 - 30))); B.zegar(); B.szyld("SAN VENTURA", "beb", 1.3, Vector3(0, 7.2, 7.8), Color("8a6a3a"), 0, "gladki")
					for q in 14: var f := q * TAU / 14; if absf(cos(f)) > .3 or sin(f) < .2: B.ro("palma" if q % 2 else "kokos", Vector3(cos(f) * 19, 0, 4 + sin(f) * 17), R.randf_range(.7, .95))
					S.obrot("kamien", Vector3(0, 0, 20.5), [[5.2, 0], [5.2, .7], [4.7, .7], [4.7, .35]], 24, Color("e2d5bb")); S.obrot("basen", Vector3(0, .5, 20.5), [[4.8, 0], [0, .01]], 24, Color(.12, .6, .7)); S.obrot("kamien", Vector3(0, .3, 20.5), [[.7, 0], [.4, 1.5], [1.9, 1.9], [1.9, 2.05], [.3, 2.1], [.25, 3.0], [.9, 3.2], [.9, 3.3], [0, 3.4]], 16, Color("e2d5bb")); kol.append([S.T * Transform3D(Basis(), Vector3(0, 1, 20.5)), Vector3(8.6, 2.4, 8.6)])
					for q in 5: B.ust(Transform3D(Basis(), Vector3((X0 + X1) * .5 - 14 + q * 7, y, Z1 - 3.5))); _lawka(B.N, Vector3.ZERO, 0)
					pierzeja(B, Vector3(X1, y, Z0), Vector3.LEFT, DX, 13, "krem", 2, 4)
					pierzeja(B, Vector3(X0, y, Z1 - 26), Vector3.RIGHT, 16, 14, "cegla", 2, 3); pierzeja(B, Vector3(X1 - 16, y, Z1 - 26), Vector3.RIGHT, 16, 14, "krem", 2, 3)
				"rynek":
					pierzeja(B, Vector3(X1, y, Z0), Vector3.LEFT, DX, 13, "pastel", 1, 2); B.ust(Transform3D(Basis(), Vector3.ZERO)); plac(S, "beton", X0, Z0 + 14, X1, Z1, y + .015, Color("8d8a88"))
					for q in 12:
						for s in 2: var px := X0 + 5 + q * 7.0; var pz := Z0 + 21 + s * 26.0; if px < X1 - 3: S.box("gladki", Vector3(px - 3.4, y + .02, pz), Vector3(.12, .012, 5.4), Color("e8e6e0")); if R.randf() < .55: dane.parking.append([px, y + .02, pz, 0.0 if s == 0 else PI])
					B.ust(Transform3D(Basis(), Vector3(X1 - 16, y, Z1 - 9))); B.dom(18, 10, B.styl({kol = Color("f6efe0"), pi = 0, ph = 4.6, att = 1.4, mar = Color("e8604c")})); _wejscie(B, "BAR SURFER"); B.szyld("BAR SURFER", "pac", 1.5, Vector3(0, 6.6, 4.4), Color("ff5a3c")); S.box("metal", Vector3(-12, 0, 2), Vector3(.4, 9, .4), Color("555")); S.box("gladki", Vector3(-12, 8.4, 2), Vector3(6.4, 2.6, .5), Color("20344a"), 0, true); B.szyld("SAN VENTURA", "beb", 1.2, Vector3(-12, 9.7, 2.3), Color("ffd24a")); B.szyld("SAN VENTURA", "beb", 1.2, Vector3(-12, 9.7, 1.7), Color("ffd24a"), PI)
				"wille":
					for s in 2:
						var kx := 24.6; var ile := int(DX / kx); for q in ile: var wx := X0 + (DX - ile * kx) * .5 + (q + .5) * kx; B.ust(Transform3D(Basis(Vector3.UP, 0.0 if s == 0 else PI), Vector3(wx, y, Z1 - 15.4 if s == 0 else Z0 + 15.4))); B.willa([Color("f4ede0"), Color("efe0c8"), Color("f7f3ea"), Color("ead2b8"), Color("e9e4da")][R.randi() % 5], [Color("a5583a"), Color("8c4a34"), Color("b56a45")][R.randi() % 3], 1.0 if R.randf() < .5 else -1.0)
				"domki":
					for s in 2:
						var kx := 18.4; var ile := int(DX / kx); for q in ile: var wx := X0 + (DX - ile * kx) * .5 + (q + .5) * kx; B.ust(Transform3D(Basis(Vector3.UP, 0.0 if s == 0 else PI), Vector3(wx, y, Z1 - 13.4 if s == 0 else Z0 + 13.4))); B.domek([Color("e9dcc0"), Color("b9cfd6"), Color("f0e8d8"), Color("d9b79a"), Color("c5d3b0"), Color("e8c9b0")][R.randi() % 6], [Color("8c4a34"), Color("6a5a52"), Color("a5583a")][R.randi() % 3]); var dd: Array = B.drz[-1]; dane.domy.append([snappedf(dd[0].x, .01), snappedf(dd[0].y, .01), snappedf(dd[0].z, .01), snappedf(atan2(dd[1].x, dd[1].z), .001)])
				"centrum":
					var kl := (j * 7 + i * 3) % 5; var P := [Vector3(X0 + DX * .27, y, (Z0 + Z1) * .5), Vector3(X0 + DX * .74, y, (Z0 + Z1) * .5)]
					for q in 2:
						B.ust(Transform3D(Basis(), P[q])); var s := (kl + q * 2 + rz) % 6; S.box("kamien", Vector3.ZERO, Vector3(36, .3, 40), Color("d8ccb8")); kol.append([B.W.T * Transform3D(Basis(), Vector3(0, .15, 0)), Vector3(36, .3, 40)])
						B.ust(Transform3D(Basis(), P[q] + Vector3(0, .3, 0))); B.dom(30, 32, B.styl({mat = "kamien", kol = [Color("d8cbb4"), Color("c7b79c"), Color("e4dccc")][s % 3], pi = 1, ph = 5.4, fh = 4.2, bw = 4.0, ow = 2.8, oh = 2.8, markizy = false, opaski = false, gzyms = 1, jasne = false})); var un: String = URZEDY[un_ % URZEDY.size()]; un_ += 1; _wejscie(B, un); B.ust(Transform3D(Basis(), P[q] + Vector3(0, 9.6, 0)))
						match s:
							0: B.wieza([[25, 26, 0, 96]], Color("ece6d8"), Vector2(2.5, 3.6), .35, 2, 0)
							1: B.wieza([[25, 26, 0, 62], [20, 21, 62, 92], [14, 15, 92, 112]], Color("d8c9ae"), Vector2(2.6, 3.6), .4, 0, 1)
							2: B.wieza([[26, 27, 0, 84]], Color("c89a4a"), Vector2(3.0, 3.6), .95, 0, 3)
							3: B.wieza([[24, 24, 0, 70], [21, 21, 70, 104]], Color("8fa6b4"), Vector2(3.1, 3.7), .88, 3, 1)
							4: B.wieza([[27, 24, 0, 58], [18, 18, 58, 74]], Color("f3eee4"), Vector2(3.3, 3.6), .5, 1, 2)
							5: B.wieza([[24, 28, 0, 122]], Color("cfd4d6"), Vector2(2.7, 3.7), .6, 2, 1)
						B.ust(Transform3D(Basis(), P[q] + Vector3(0, .3, 0))); B.szyld(un, "beb", 1.5, Vector3(0, 6.75, 16.45), NEO[(i + q) % 7], 0, "neon", Color("26221f"))
					for q in 8: B.ust(Transform3D(Basis(), Vector3(lerpf(X0 + 1.5, X1 - 1.5, q / 7.0), y, Z1 - 1.2))); B.ro("palma" if i % 2 else "drzewo", Vector3.ZERO, R.randf_range(.75, .95))
					for q in 6: B.ust(Transform3D(Basis(), Vector3((X0 + X1) * .5, y, lerpf(Z0 + 5, Z1 - 5, q / 5.0)))); B.ro("drzewo", Vector3.ZERO, R.randf_range(.7, .95)); if q % 2: _lawka(B.N, Vector3(2.2, 0, 0), PI / 2)
				"park":
					B.ust(Transform3D(Basis(), Vector3((X0 + X1) * .5, y, (Z0 + Z1) * .5))); for q in 46: var a := R.randf() * TAU; var r := R.randf_range(.45, .98); var dv := Vector3(cos(a) * r * DX * .5, 0, sin(a) * r * DZ * .5); if not (dv.x > 14 and dv.z > 4): B.ro(["drzewo", "drzewo", "kokos", "palma"][q % 4], dv, R.randf_range(.75, 1.2))
					S.obrot("kamien", Vector3.ZERO, [[15.5, 0], [15.5, .3], [14.8, .3], [14.8, .05]], 30, Color("cfc0a4")); S.obrot("basen", Vector3(0, .12, 0), [[15, 0], [0, .01]], 30, Color(.08, .42, .46)); kol.append([S.T * Transform3D(Basis(), Vector3(0, .3, 0)), Vector3(21, .6, 21)]); for q in 10: var a := q * TAU / 10; _lawka(B.N, Vector3(cos(a) * 18, 0, sin(a) * 18), -a + PI / 2)
					for q in 420: var a := R.randf() * TAU; var r := R.randf_range(.38, 1.0); var tv := Vector3(cos(a) * r * DX * .5, 0, sin(a) * r * DZ * .5); if not (tv.x > 19 and tv.z > 7): B.ro("trawa", tv, R.randf_range(.5, .95))
					_plac_zabaw(B, Vector3(31, 0, 18.5))
				"boisko":
					B.ust(Transform3D(Basis(), Vector3((X0 + X1) * .5, y, (Z0 + Z1) * .5)))
					for s: float in [-1.0, 1.0]:
						S.box("beton", Vector3(s * 21, .01, 0), Vector3(34, .03, 22), Color("3f7f8c") if s < 0 else Color("b5583c")); for q in [[0, -10, 32, .12], [0, 10, 32, .12]]: S.box("gladki", Vector3(s * 21, .045, q[1]), Vector3(q[2], .01, q[3]), Color("f0eee6"))
						for q: float in [-16.0, 0.0, 16.0]: S.box("gladki", Vector3(s * 21 + q, .045, 0), Vector3(.12, .01, 20), Color("f0eee6"))
						for q: float in [-1.0, 1.0]: var k := Vector3(s * 21 + q * 16.4, 0, 0); S.box("metal", k, Vector3(.18, 3.6, .18), Color("555")); S.box("gladki", k + Vector3(-q * .9, 2.9, 0), Vector3(.08, 1.1, 1.8), Color("f4f2ec"), 0, true); S.box("metal", k + Vector3(-q * .45, 3.3, 0), Vector3(.9, .1, .1), Color("555"), 0, true); S.obrot("metal", k + Vector3(-q * 1.2, 3.05, 0), [[.24, 0], [.24, .04]], 12, Color("e8562e")); kol.append([S.T * Transform3D(Basis(), k + Vector3(0, 1.8, 0)), Vector3(.25, 3.6, .25)])
					for q in 34: var a := q * TAU / 34; B.ro("drzewo" if q % 3 else "palma", Vector3(clampf(cos(a) * 1.5, -1, 1) * (DX * .5 - 2), 0, clampf(sin(a) * 1.5, -1, 1) * (DZ * .5 - 2)), R.randf_range(.7, 1.0))
			_chodnik_rzeczy(B, x0, z0, x1, z1, rz, i, typ)
			rosl.append_array(B.rosl); kol.append_array(B.kol); for nq: Array in B.neony: var p: Vector3 = nq[0]; var c: Color = nq[1]; dane.neony.append([p.x, p.y, p.z, c.r, c.g, c.b])
			var K := Node3D.new(); K.name = "Blok_%d_%d_%s" % [i, rz, typ]; kor.add_child(K); K.owner = kor; mat.trawnik = mat.teren
			if S.p.has("trawnik"): for q in S.p.trawnik.c.size(): S.p.trawnik.c[q] = Color(0, 0, 0, 1)
			wezel(B.W.mesh(mat), "stale", K); szyldy(B, K); if not B.N.pusta(): wezel(B.N.mesh(mat), "blisko", K, 0, 165, false).add_to_group("blisko", true)
			if not B.F.pusta():
				var fm := B.F.mesh(mat); wezel(fm, "daleko", K, 165, 0).add_to_group("daleko", true); var cn := wezel(fm, "cien", K, 0, 165); cn.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY; cn.add_to_group("blisko", true)
			# obwód dla pieszych: 8 punktów, po dwa na róg
			var w := 1.9; var pz := RN + 3.2; dane.chodniki.append([[x0 + pz, z0 + w], [x1 - pz, z0 + w], [x1 - w, z0 + pz], [x1 - w, z1 - pz], [x1 - pz, z1 - w], [x0 + pz, z1 - w], [x0 + w, z1 - pz], [x0 + w, z0 + pz]])

func _plac_zabaw(B: Domy, o: Vector3) -> void:   # huśtawki (siedziska ruszają się w grze), zjeżdżalnia, piaskownica
	var S := B.W; var N := B.N; var Z := S.T; var X := Z * Transform3D(Basis(), o); B.ust(X); var c1 := Color("e8503c"); var c2 := Color("2f8fd0"); var c3 := Color("f4b93a")
	S.box("gladki", Vector3(0, .005, 0), Vector3(21, .03, 17), Color("d9955c")); S.box("gladki", Vector3(0, .012, 0), Vector3(20.4, .03, 16.4), Color("e3a56c"))
	for s: float in [-2.9, 2.9]: for t: float in [-1.0, 1.0]: S.rura("metal", Vector3(-5.5 + s, 0, -4.5 + t * 1.1), Vector3(-5.5 + s, 2.75, -4.5), .06, c2, 7); kol.append([X * Transform3D(Basis(), Vector3(-5.5 + s, 1.3, -4.5 + t * .7)), Vector3(.2, 2.6, .5)])
	S.rura("metal", Vector3(-8.6, 2.75, -4.5), Vector3(-2.4, 2.75, -4.5), .07, c1, 7); var g := X * Vector3(-5.5, 2.75, -4.5); dane.hustawki = [[g.x - 1.3, g.y, g.z], [g.x + 1.3, g.y, g.z]]
	# zjeżdżalnia: wieżyczka z daszkiem, schodki z tyłu, ślizg do przodu
	var w := Vector3(5, 0, -3.5); for a: float in [-.8, .8]: for b: float in [-.8, .8]: S.box("gladki", w + Vector3(a, 0, b), Vector3(.13, 3.1, .13), c3)
	S.box("deski", w + Vector3(0, 1.5, 0), Vector3(1.8, .12, 1.8), Color("c49a68"), 0, true); B.kopert(w + Vector3(0, 3.1, 0), 1.7, 1.7, .9, c1, .25, "gladki"); kol.append([X * Transform3D(Basis(), w + Vector3(0, 1.55, 0)), Vector3(1.8, .14, 1.8)])
	for s: float in [-.85, .85]: S.box("gladki", w + Vector3(s, 1.62, 0), Vector3(.06, .8, 1.7), c2, 0, true); kol.append([X * Transform3D(Basis(), w + Vector3(s, 2.0, 0)), Vector3(.08, .8, 1.7)])
	for i in 6: S.box("deski", w + Vector3(0, .25 * i, -2.55 + i * .3), Vector3(1.0, .26, .32), Color("c49a68"), 0, true); kol.append([X * Transform3D(Basis(), w + Vector3(0, .125 * (i + 1), -2.55 + i * .3)), Vector3(1.0, .25 * (i + 1), .3)])
	var P := [Vector3(0, 1.62, .9), Vector3(0, 1.3, 1.5), Vector3(0, .5, 2.9), Vector3(0, .3, 3.6), Vector3(0, .28, 4.1)]
	for i in 4:
		var a: Vector3 = w + P[i]; var b: Vector3 = w + P[i + 1]; S.q("gladki", b + Vector3(-.42, 0, 0), b + Vector3(.42, 0, 0), a + Vector3(.42, 0, 0), a + Vector3(-.42, 0, 0), c2); S.q("gladki", a + Vector3(-.42, -.05, 0), a + Vector3(.42, -.05, 0), b + Vector3(.42, -.05, 0), b + Vector3(-.42, -.05, 0), c2.darkened(.3))
		for s: float in [-.45, .45]: S.rura("gladki", a + Vector3(s, .12, 0), b + Vector3(s, .12, 0), .06, c3, 6)
	var sl := X * w; dane.zjezdzalnia = [sl.x, sl.y, sl.z]
	kol.append([X * Transform3D(Basis(Vector3.RIGHT, .52), w + Vector3(0, .8, 2.2)), Vector3(.95, .1, 2.9)])
	# piaskownica i bujak na sprężynie
	for q in [[0, -1.9, 4.0, .3], [0, 1.9, 4.0, .3], [-1.9, 0, .3, 4.0], [1.9, 0, .3, 4.0]]: S.box("deski", Vector3(-5 + q[0], 0, 4 + q[1]), Vector3(q[2], .32, q[3]), Color("c49a68")); kol.append([X * Transform3D(Basis(), Vector3(-5 + q[0], .16, 4 + q[1])), Vector3(q[2], .32, q[3])])
	S.box("gladki", Vector3(-5, .03, 4), Vector3(3.6, .13, 3.6), Color("ecd9a4")); S.obrot("gladki", Vector3(-5.6, .15, 4.3), [[.55, 0], [.4, .25], [.12, .42], [0, .45]], 12, Color("e6cf94")); S.obrot("gladki", Vector3(-4.2, .16, 3.4), [[.12, 0], [.16, .26], [.13, .26], [.11, .05]], 10, c1)
	S.obrot("metal", Vector3(4.5, 0, 4.5), [[.16, 0], [.16, .4]], 8, Color("555a5e")); S.box("gladki", Vector3(4.5, .4, 4.5), Vector3(.34, .45, 1.2), c3, 0, true); S.box("gladki", Vector3(4.5, .8, 5.05), Vector3(.3, .42, .34), c1, 0, true); kol.append([X * Transform3D(Basis(), Vector3(4.5, .5, 4.5)), Vector3(.4, 1.0, 1.4)])
	for q: Array in [[0.0, 7.2, PI], [-9.0, 0.0, PI / 2], [9.3, 1.0, -PI / 2]]: _lawka(N, Vector3(q[0], 0, q[1]), q[2] + PI if false else q[2])
	B.ust(Z)

func _lawka(S: Siatka, p: Vector3, ry: float) -> void:
	var Z := S.T; S.T = Z * Transform3D(Basis(Vector3.UP, ry), p); for i in 3: S.box("deski", Vector3(0, .44, -.16 + i * .17), Vector3(1.9, .05, .14), Color("b98a58"), 0, true)
	for i in 2: S.box("deski", Vector3(0, .62 + i * .2, .26 + i * .05), Vector3(1.9, .14, .05), Color("b98a58"), 0, true)
	for s: float in [-.75, .75]: S.box("metal", Vector3(s, 0, 0), Vector3(.08, .44, .5), Color("33383a")); S.box("metal", Vector3(s, .44, .28), Vector3(.07, .5, .06), Color("33383a"))
	var lp := S.T.origin; var lk := S.T.basis * Vector3.FORWARD; dane.lawki.append([snappedf(lp.x, .01), snappedf(lp.y, .01), snappedf(lp.z, .01), snappedf(atan2(lk.x, lk.z), .001)])
	kol.append([S.T * Transform3D(Basis(), Vector3(0, .35, .05)), Vector3(1.9, .7, .6)]); S.T = Z

func _chodnik_rzeczy(B: Domy, x0: float, z0: float, x1: float, z1: float, rz: int, i: int, typ: String) -> void:
	B.ust(Transform3D()); var S := B.W; var y := YC; var aleja := (rz == 1 or rz == 2) and i < 2
	for s in 4:   # 0 południe, 1 wschód, 2 północ, 3 zachód
		var a: Vector3 = [Vector3(x0, y, z1), Vector3(x1, y, z1), Vector3(x1, y, z0), Vector3(x0, y, z0)][s]; var r: Vector3 = [Vector3.RIGHT, Vector3.FORWARD, Vector3.LEFT, Vector3.BACK][s]; var n := r.cross(Vector3.UP); var L := x1 - x0 if s % 2 == 0 else z1 - z0; var morze := rz == 0 and s == 0; var pal := morze or aleja and ((rz == 1 and s == 2) or (rz == 2 and s == 0)) or (absf(a.x) < 8 and s % 2 == 1)
		var x := 13.0; var k := 0
		while x < L - 12.0:
			var p := a + r * x - n * .95
			if k % 3 == 1: latarnia(S, p, n)
			else:
				B.ust(Transform3D(Basis(), p)); B.ro("palma" if pal else ("drzewo" if (i + s) % 2 else "kokos"), Vector3.ZERO, R.randf_range(.95, 1.2) if pal else R.randf_range(.62, .8)); B.ust(Transform3D()); S.box("gladki", p + Vector3(0, -.1, 0), Vector3(1.3, .115, 1.3), Color("5a4632")); kol.append([Transform3D(Basis(), p + Vector3(0, 1.5, 0)), Vector3(.55, 3, .55)])
			if k % 5 == 3: S.obrot("metal", p + r * 2.0, [[.26, 0], [.3, .85], [.32, .9], [.2, 1.02], [0, 1.06]], 8, Color("2f6b5e")); kol.append([Transform3D(Basis(), p + r * 2.0 + Vector3(0, .5, 0)), Vector3(.55, 1, .55)])
			if k % 7 == 5: S.obrot("gladki", p + r * 2.2, [[.2, 0], [.16, .1], [.15, .5], [.2, .52], [.16, .66], [0, .74]], 8, Color("c8412f"))
			x += 8.4 if pal else 9.6; k += 1
		# auta zaparkowane przy krawężniku
		if (s % 2 == 0 and not morze and not (rz == 3 and s == 2)) or (s % 2 == 1 and absf(a.x) > 8 and absf(a.x) < 325):
			var q := 19.0
			while q < L - 19.0:
				if R.randf() < .3: var p := a + r * q + n * 1.35; dane.parking.append([p.x, Y, p.z, atan2(-r.x, -r.z)])
				q += 7.4

func sygnalizacja() -> void:
	var S := Siatka.new(); var ZN := [0, 2, 4]
	for j in ZS.size():
		for i in range(1, XS.size() - 1):
			if not (XS[i] == 0.0 or ZS[j] == 0.0 or ZS[j] == -170.0) or ZS[j] == -340.0: continue
			var zap := []
			for s in 4:   # auto jadące w kierunku d zatrzymuje się przed skrzyżowaniem; słup po prawej
				var d: Vector3 = [Vector3.BACK, Vector3.RIGHT, Vector3.FORWARD, Vector3.LEFT][s]; if ZS[j] == 0.0 and s == 2: continue
				var r := d.cross(Vector3.UP); var hs: float = hx(XS[i]) if s % 2 == 0 else hz(ZS[j]); var hd: float = hz(ZS[j]) if s % 2 == 0 else hx(XS[i]); var o := Vector3(XS[i], YC, ZS[j]) - d * (hd + RN + 7.4) + r * (hs + .8); S.obrot("metal", o, [[.14, 0], [.09, .4], [.08, 5.6]], 7, Color("3d4446")); S.rura("metal", o + Vector3(0, 5.5, 0), o + Vector3(0, 5.7, 0) - r * 4.2, .055, Color("3d4446")); kol.append([Transform3D(Basis(), o + Vector3(0, 2, 0)), Vector3(.3, 4, .3)])
				for g: Vector3 in [o + Vector3(0, 3.0, 0) - r * .25, o + Vector3(0, 4.95, 0) - r * 4.0]: var ry := atan2(-d.x, -d.z); S.box("gladki", g, Vector3(.42, 1.2, .3), Color("1f2224"), ry, true); zap.append([g.x - d.x * .17, g.y, g.z - d.z * .17, ry, s % 2])
			dane.swiatla.append({w = j * XS.size() + i, g = zap})
	wezel(S.mesh(mat), "Sygnalizacja", kor, 0, 260)

# ---------- nabrzeże ----------
func nabrzeze() -> void:
	var B := Domy.new(); B.czc = czc; B.R.seed = 77; R.seed = 78; var S := B.W; var z := 7.0; var y := YC
	# promenada z murkiem
	for q in 14:
		var a := -340.0 + q * 680.0 / 14; var b := a + 680.0 / 14; S.q("beton", Vector3(a, Y - .1, z), Vector3(b, Y - .1, z), Vector3(b, y, z), Vector3(a, y, z), Color("bdb5a8")); S.T = Transform3D(); plac(S, "chodnik", a, z, b, z + 6.0, y, Color("d2bfa2")); 
	# murek z przejściami na plażę, na molo i na przystań
	var prz := [[-157.0, -143.0, 0], [137.0, 146.0, 0]]; for q in 13: var xs := -312.0 + q * 52.0; if absf(xs + 150) > 14 and absf(xs - 141) > 12: prz.append([xs - 2.2, xs + 2.2, 1])
	prz.sort_custom(func(m, n): return m[0] < n[0]); var od := -340.0
	for q: Array in prz + [[340.0, 340.0, 0]]:
		if q[0] - od > .1: var mu := Vector3((od + q[0]) * .5, .2, z + 6.2); S.box("kamien", mu, Vector3(q[0] - od, y + .35 - .2, .5), Color("d9c8a6")); S.box("gladki", Vector3(mu.x, y + .35, mu.z), Vector3(q[0] - od + .1, .09, .62), Color("efe4cc"), 0, true); kol.append([Transform3D(Basis(), Vector3(mu.x, 1.3, mu.z)), Vector3(q[0] - od, 2.5, .5)])
		od = q[1]
		if q[2]:   # cztery schodki i pochylnia do chodzenia
			var sx: float = (q[0] + q[1]) * .5
			for s in 5: S.box("kamien", Vector3(sx, .9, z + 6.25 + s * .42), Vector3(4.4, y - .9 - s * .16, .44), Color("dccbaa"))
			for s: float in [-2.35, 2.35]: S.box("kamien", Vector3(sx + s, .9, z + 7.0), Vector3(.3, y - .55, 2.2), Color("d9c8a6")); kol.append([Transform3D(Basis(), Vector3(sx + s, 1.5, z + 7.0)), Vector3(.3, 1.9, 2.2)])
			kol_siatki.append(PackedVector3Array([Vector3(sx - 2.2, y, z + 5.9), Vector3(sx + 2.2, y, z + 5.9), Vector3(sx + 2.2, 1.2, z + 8.6), Vector3(sx - 2.2, y, z + 5.9), Vector3(sx + 2.2, 1.2, z + 8.6), Vector3(sx - 2.2, 1.2, z + 8.6)]))
	var pz := S.pw("beton"); for k in pz.n.size(): pz.n[k] = Vector3(0, 0, -1) if absf(pz.n[k].z) > .5 else pz.n[k]
	# bok od strony jezdni: czworokąty odwrócone
	S.pw("beton").i.reverse()
	kol_siatki.append(S.trojkaty(["chodnik"]))
	var x := -330.0; var k := 0
	while x < 332.0:
		var p := Vector3(x, y, z + 1.3)
		if k % 3 == 0: latarnia(S, p, Vector3.FORWARD)
		else: B.ust(Transform3D(Basis(), p)); B.ro("palma", Vector3.ZERO, R.randf_range(1.0, 1.3)); B.ust(Transform3D()); S.box("gladki", p + Vector3(0, -.1, 0), Vector3(1.4, .115, 1.4), Color("5a4632")); kol.append([Transform3D(Basis(), p + Vector3(0, 1.5, 0)), Vector3(.55, 3, .55)])
		if k % 4 == 1: _lawka(B.N, p + Vector3(4, 0, 2.6), PI)
		if k % 9 == 4: _lada(B, Vector3(x + 5, y, z + 3.4))
		x += 8.2; k += 1
	# plaża: parasole, leżaki, wieże ratowników, kamienie
	for q in 150:
		var px := R.randf_range(-320, 320); if absf(px + 150) < 16 or (px > 70 and px < 215): continue
		var bz := Teren.brzeg(px); var pzz := R.randf_range(17, bz - 9); var h := te.h(px, pzz); var c: Color = [Color("e8503c"), Color("f4b93a"), Color("2fa6a0"), Color("f6f2e8"), Color("3f7fc8"), Color("f08fb0")][R.randi() % 6]; var o := Vector3(px, h, pzz); var ob := R.randf() * TAU
		S.rura("gladki", o, o + Vector3(.12, 2.15, 0), .03, Color("eee8dc"), 5); var s := S.pw("gladki"); 
		for w in 8: var f := w * TAU / 8 + ob; var g := (w + 1) * TAU / 8 + ob; var top := o + Vector3(.13, 2.5, 0); var p1 := o + Vector3(.13 + cos(f) * 1.35, 2.0, sin(f) * 1.35); var p2 := o + Vector3(.13 + cos(g) * 1.35, 2.0, sin(g) * 1.35); var cc := c if w % 2 else Color("faf6ec"); S.troj("gladki", p2, p1, top, cc); S.troj("gladki", p1, p2, top - Vector3(0, .03, 0), cc.darkened(.3))
		if R.randf() < .8: for w in 2: var l := o + Vector3(cos(ob) * 1.1 * (w * 2 - 1), .02, .5); dane.lezaki.append([snappedf(l.x, .01), snappedf(l.y, .01), snappedf(l.z, .01)]); B.N.box("gladki", l + Vector3(0, .22, 0), Vector3(.62, .07, 1.5), c.lightened(.3), .1, true); B.N.box("gladki", l + Vector3(0, .24, -.95), Vector3(.62, .5, .08), c.lightened(.3), .1, true); B.N.box("deski", l, Vector3(.55, .22, 1.3), Color("b08a5c"), .1)
	for px in [-255.0, -60.0, 40.0, 262.0]:
		var bz := Teren.brzeg(px); var o := Vector3(px, te.h(px, bz - 11) - .1, bz - 11); for a: float in [-1.1, 1.1]: for b: float in [-1.1, 1.1]: S.box("gladki", o + Vector3(a, 0, b), Vector3(.14, 2.6, .14), Color("f4f0e6"))
		S.box("deski", o + Vector3(0, 2.4, 0), Vector3(3.2, .14, 3.2), Color("c7a27a"), 0, true); S.box("gladki", o + Vector3(0, 2.54, -.3), Vector3(2.1, 2.0, 2.0), Color("e8503c")); S.box("okno", o + Vector3(0, 3.3, -.3), Vector3(2.14, .9, 2.04), Color(.2, .5, 0, 1)); B.kopert(o + Vector3(0, 4.7, -.3), 2.4, 2.4, .8, Color("faf6ec"), .3, "gladki"); kol.append([Transform3D(Basis(), o + Vector3(0, 2.2, 0)), Vector3(3.0, 4.6, 3.0)])
	_molo(B); _przystan(B)
	for px in range(-318, 330, 4):   # głazy przy pomoście i na końcach plaży
		if absf(px - 142) < 78 and absf(px - 142) > 64 or absf(px) > 300: for w in 2: var g := Vector3(px + R.randf_range(-2, 2), 0, Teren.brzeg(px) + R.randf_range(-5, 3)); _glaz(S, g + Vector3(0, te.h(g.x, g.z) - .3, 0), R.randf_range(.7, 1.7))
	rosl.append_array(B.rosl); kol.append_array(B.kol); for nq: Array in B.neony: var p: Vector3 = nq[0]; var c: Color = nq[1]; dane.neony.append([p.x, p.y, p.z, c.r, c.g, c.b])
	var K := Node3D.new(); K.name = "Nabrzeze"; kor.add_child(K); K.owner = kor; wezel(B.W.mesh(mat), "stale", K); szyldy(B, K); wezel(B.N.mesh(mat), "blisko", K, 0, 420)

func _lada(B: Domy, o: Vector3) -> void:   # budka z lodami
	B.ust(Transform3D(Basis(), o)); var S := B.W; var c: Color = [Color("f2b5b8"), Color("a9dcd3"), Color("f3e3a8")][R.randi() % 3]; S.box("gladki", Vector3.ZERO, Vector3(3.0, 1.1, 2.2), c); S.box("gladki", Vector3(0, 1.1, .1), Vector3(3.3, .08, 2.6), Color("faf6ec"), 0, true); for a: float in [-1.4, 1.4]: for b: float in [-1.0, 1.0]: S.box("gladki", Vector3(a, 1.1, b), Vector3(.1, 1.5, .1), Color("faf6ec"))
	B.kopert(Vector3(0, 2.65, 0), 3.2, 2.4, .7, c, .4, "gladki"); var bn: String = ["LODY", "SOKI", "GOFRY"][dane.budki.size() % 3]; dane.budki.append([bn, o.x, o.y, o.z]); B.szyld(bn, "pac", .55, Vector3(0, 2.62, -1.75), NEO[R.randi() % 4], PI); B.bryla(Vector3.ZERO, Vector3(3.0, 2.6, 2.2)); B.ust(Transform3D())

func _glaz(S: Siatka, o: Vector3, r: float) -> void:
	var Z := S.T; S.T = Transform3D(Basis.from_euler(Vector3(R.randf_range(-.3, .3), R.randf() * TAU, R.randf_range(-.3, .3))).scaled(Vector3(R.randf_range(.8, 1.3), R.randf_range(.6, .9), R.randf_range(.8, 1.2))), o); var p := []; for i in 5: var f := PI * i / 4; p.append([sin(f) * r * R.randf_range(.88, 1.08), -cos(f) * r]); S.obrot("kamien", Vector3.ZERO, p, 6, Color("8f7f6c").lerp(Color("a99a84"), R.randf())); S.T = Z

func poklad(B: Domy, x0: float, z0: float, x1: float, z1: float, y: float, por := [1, 1, 1, 1]) -> void:   # pomost na palach
	var S := B.W; S.T = Transform3D(); var dl := z1 - z0 > x1 - x0
	S.box("deski", Vector3((x0 + x1) * .5, y - .3, (z0 + z1) * .5), Vector3(x1 - x0, .3, z1 - z0), Color("c49a70"), 0, true); kol.append([Transform3D(Basis(), Vector3((x0 + x1) * .5, y - .4, (z0 + z1) * .5)), Vector3(x1 - x0, .8, z1 - z0)])
	var L := z1 - z0 if dl else x1 - x0; var il := int(L / 4.0)
	for i in il + 1: for s in 2: var px := (x0 + .3 if s == 0 else x1 - .3) if dl else x0 + L * i / il; var pz := z0 + L * i / il if dl else (z0 + .3 if s == 0 else z1 - .3); if te.h(px, pz) < y - .6: S.obrot("deski", Vector3(px, te.h(px, pz) - .6, pz), [[.2, 0], [.2, y - te.h(px, pz) + .55], [0, y - te.h(px, pz) + .6]], 6, Color("7a5c40"))
	for s in 4:
		if not por[s]: continue
		var a: Vector3 = [Vector3(x0, y, z1), Vector3(x1, y, z1), Vector3(x1, y, z0), Vector3(x0, y, z0)][s]; var b: Vector3 = [Vector3(x1, y, z1), Vector3(x1, y, z0), Vector3(x0, y, z0), Vector3(x0, y, z1)][s]; var l := a.distance_to(b); var d := (b - a) / l; var wn := d.cross(Vector3.UP) * -.15; var ry := atan2(-d.z, d.x)
		for i in int(l / 2.4) + 1: S.box("deski", a + d * minf(i * 2.4, l) + wn, Vector3(.14, 1.1, .14), Color("a27a54"))
		for h: float in [.5, .98]: S.box("deski", (a + b) * .5 + wn + Vector3(0, h, 0), Vector3(l, .09, .07), Color("b58a62"), ry, true)
		kol.append([Transform3D(Basis(Vector3.UP, ry), (a + b) * .5 + wn + Vector3(0, .6, 0)), Vector3(l, 1.2, .16)])

func _przystan(B: Domy) -> void:   # przystań w kształcie litery U z łodziami
	var y := 1.75; poklad(B, 138, 12.9, 145, 92, y, [0, 1, 0, 1]); poklad(B, 84, 92, 139, 98, y, [1, 0, 0, 1]); poklad(B, 139, 92, 143.4, 98, y, [0, 0, 0, 0]); poklad(B, 143.4, 92, 200, 98, y, [1, 1, 0, 0]); poklad(B, 140, 98, 142.4, 113, 1.42, [0, 0, 0, 0]); poklad(B, 84, 66, 89, 92, y, [0, 1, 1, 1]); poklad(B, 195, 60, 200, 92, y, [0, 1, 1, 1]); poklad(B, 104, 74, 106.4, 92, .9, [0, 0, 0, 0]); poklad(B, 121, 74, 123.4, 92, .9, [0, 0, 0, 0]); poklad(B, 159, 74, 161.4, 92, .9, [0, 0, 0, 0]); poklad(B, 177, 74, 179.4, 92, .9, [0, 0, 0, 0])
	B.W.T = Transform3D(); for q in [[100.6, 82, 0, 1], [109.8, 83, PI, 2], [117.6, 81, 0, 2], [127, 82, PI, 1], [155.4, 82, 0, 2], [165, 83, PI, 1], [173.6, 82, 0, 1], [183, 81, PI, 2], [92.5, 78, 0, 1], [191.2, 76, 0, 2]]: B.lodz(Vector3(q[0], .1, q[1]), q[2], q[3]); kol.append([Transform3D(Basis(), Vector3(q[0], .6, q[1])), Vector3(2.4, 2.4, 8.4)])
	for q in 8: latarnia(B.W, Vector3(139 if q % 2 else 144, y, 18 + q * 10), Vector3.ZERO, 1)
	for q in 5: latarnia(B.W, Vector3(90 + q * 26, y, 97), Vector3.ZERO, 1)
	for q in 7: dane.lodzie.append([[-240, 95, 0], [30, 110, 0], [60, 150, 2], [250, 120, 2], [-80, 170, 2], [330, 170, 1], [-300, 140, 1]][q])

func _molo(B: Domy) -> void:   # molo z diabelskim młynem
	var y := 2.3; poklad(B, -156, 12.9, -144, 90, y, [0, 1, 0, 1]); poklad(B, -178, 90, -122, 132, y, [1, 1, 0, 1]); var S := B.W
	B.ust(Transform3D(Basis(Vector3.UP, PI), Vector3(-134, y, 100))); B.dom(14, 8, B.styl({kol = Color("f2b5b8"), pi = 0, ph = 4.2, att = 1.0, mar = Color("e8604c")})); _wejscie(B, "ARKADA"); B.szyld("ARKADA", "mon", 1.5, Vector3(0, 5.9, 3.6), Color("2fd6ff"))
	B.ust(Transform3D(Basis(Vector3.UP, PI), Vector3(-134, y, 122))); B.dom(12, 7, B.styl({kol = Color("a9dcd3"), pi = 0, ph = 4.0, att = 1.0, mar = Color("3f7fc0")})); _wejscie(B, "WATA CUKROWA"); B.szyld("WATA CUKROWA", "pac", 1.0, Vector3(0, 5.5, 3.1), Color("ff4fa0")); B.ust(Transform3D())
	for q in 7: latarnia(S, Vector3(-155 if q % 2 else -145, y, 20 + q * 10), Vector3.ZERO, 1)
	for q in [[-177, 91], [-123, 91], [-177, 131], [-123, 131], [-150, 131]]: latarnia(S, Vector3(q[0], y, q[1]), Vector3.ZERO, 1)
	S.box("deski", Vector3(-150, y, 14.2), Vector3(.4, 5.4, .4), Color("8a6544")); S.T = Transform3D(); for s: float in [-6.4, 6.4]: S.box("gladki", Vector3(-150 + s, Y, 13.6), Vector3(.6, 6.6, .6), Color("f4f0e6")); kol.append([Transform3D(Basis(), Vector3(-150 + s, Y + 2, 13.6)), Vector3(.6, 4, .6)])
	S.p.deski.v.resize(S.p.deski.v.size()); S.box("gladki", Vector3(-150, Y + 5.6, 13.6), Vector3(13.4, 1.9, .5), Color("1f4f6e"), 0, true); B.szyld("MOLO SAN VENTURA", "beb", 1.25, Vector3(-150, Y + 6.55, 13.25), Color("ffd24a"), PI); B.szyld("MOLO SAN VENTURA", "beb", 1.25, Vector3(-150, Y + 6.55, 13.95), Color("ffd24a"))
	for s: float in [-1.0, 1.0]: for q: float in [-5.0, 5.0]: S.rura("metal", Vector3(-164 + q, y, 112 + s * 2.2), Vector3(-164, y + 13.5, 112 + s * 1.5), .2, Color("f4f0e6"), 6)
	kol.append([Transform3D(Basis(), Vector3(-164, y + 1, 112)), Vector3(11, 2, 5.4)])
	# koło młyna osobno, bo się kręci
	var K := Siatka.new(); var RR := 11.0
	for s: float in [-1.0, 1.0]:
		for i in 24: var a := TAU * i / 24; var b := TAU * (i + 1) / 24; K.rura("gladki", Vector3(cos(a) * RR, sin(a) * RR, s), Vector3(cos(b) * RR, sin(b) * RR, s), .13, Color("f4f0e6"), 5); K.box("neon", Vector3(cos(a) * RR, sin(a) * RR - .15, s * 1.16), Vector3(.3, .3, .14), [Color(1, .3, .5, .3), Color(1, .8, .25, .3), Color(.25, .8, 1, .3)][i % 3], 0, true)
		for i in 12: var a := TAU * i / 12; K.rura("metal", Vector3(0, 0, s), Vector3(cos(a) * RR, sin(a) * RR, s), .06, Color("dfe2e4"), 4); K.rura("neon", Vector3(cos(a) * 2.0, sin(a) * 2.0, s * 1.08), Vector3(cos(a) * RR * .95, sin(a) * RR * .95, s * 1.08), .05, [Color(1, .35, .55, 0), Color(.3, .85, 1, 0)][i % 2], 4)
	K.rura("metal", Vector3(0, 0, -1.7), Vector3(0, 0, 1.7), .45, Color("c8412f"), 10); var m := wezel(K.mesh(mat), "KoloMlyna", kor); m.position = Vector3(-164, y + 13.5, 112)
	var G := Siatka.new(); G.obrot("gladki", Vector3(0, -2.1, 0), [[.9, 0], [1.15, .5], [1.15, 1.0], [1.0, 1.0], [1.0, .2]], 10, Color.WHITE); G.obrot("gladki", Vector3(0, -.3, 0), [[1.3, 0], [.1, .55]], 10, Color("faf6ec")); for s: float in [-1.0, 1.0]: G.rura("metal", Vector3(s, -1.2, 0), Vector3(s, -.3, 0), .04, Color("888"), 4)
	wezel(G.mesh(mat), "Gondola", kor).visible = false

# ---------- okolice ----------
func okolice() -> void:
	var B := Domy.new(); B.czc = czc; B.R.seed = 9; R.seed = 10; var S := B.W
	var wol := func(x, z, m): return te.droga(x, z)[0] > m and Vector2(x - Teren.JEZ.x, z - Teren.JEZ.z).length() > Teren.JR * 1.12
	var pl := []; domy_o = pl; var wf := _plaski(-250, 300, -720, -390, 24, 40, 21.0); wolne.append([wf, 27.0]); var wk := _plaski(-150, 130, -700, -430, 14, 34, 11.0) if false else _kemp_miejsce(); wolne.append([wk, 13.0])
	var n := 0; var pr := 0
	while n < 16 and pr < 4000:   # wille na zachodzie i na cyplu, gospodarstwa na północy
		pr += 1; var st := n % 3; var x := R.randf_range(-600, -385) if st == 0 else (R.randf_range(400, 660) if st == 1 else R.randf_range(-260, 290)); var z := R.randf_range(-230, -10) if st < 2 else R.randf_range(-720, -400); var r := te.droga(x, z)
		if r[0] < 21 or r[0] > 34 or Teren.miasto(x, z) > .5 or Teren.brzeg(x) - z < 40 or not wol.call(x, z, 20): continue
		var zle := false; for q: Vector3 in pl: if Vector2(q.x - x, q.z - z).length() < 38: zle = true
		for q: Array in wolne: if Vector2(q[0].x - x, q[0].z - z).length() < q[1] + 14: zle = true
		if zle: continue
		var naj := Vector3.ZERO; var o := 1e9; for q: Array in te.drogi.get(Vector2i(floori(x / 16.0), floori(z / 16.0)), []): var dd := Vector2(q[0].x - x, q[0].z - z).length(); if dd < o: o = dd; naj = q[0]
		var ry := atan2(naj.x - x, naj.z - z); var h := -1e9; for a: int in [-9, 0, 9]: for b: int in [-8, 0, 8]: h = maxf(h, te.h(x + a, z + b))
		if h - te.h(x, z) > 5.0: continue
		var p := Vector3(x, h, z); pl.append(p); B.ust(Transform3D(Basis(Vector3.UP, ry), p)); S.box("kamien", Vector3(0, -7, -1.5), Vector3(17, 7.02, 13), Color("b7a68c")); B.kol.append([B.W.T * Transform3D(Basis(), Vector3(0, -3.5, -1.5)), Vector3(17, 7, 13)])
		var c: Color = [Color("f4ede0"), Color("efe0c8"), Color("e4b48a"), Color("f7f3ea")][R.randi() % 4]; var stl := B.styl({kol = c, sklep = false, ph = 3.2, fh = 3.0, pi = 1 if st < 2 else R.randi() % 2, att = .2, gzyms = 0, bw = 3.2, ow = 1.8, oh = 1.7, balkony = 1 if st < 2 else 0, trim = Color("f5f1e8"), okienn = st == 2, okol = Color("4f7a5a")}); B.dom(13, 9.5, stl); B.kopert(Vector3(0, stl.h - .02, 0), 13, 9.5, 2.6, Color("b5512f"), 1.0)
		for q in 9: var a := R.randf() * TAU; var w := Vector3(cos(a) * R.randf_range(10, 15), 0, sin(a) * R.randf_range(9, 13)); var g := B.W.T * w; if te.droga(g.x, g.z)[0] > 6: rosl.append([["drzewo", "krzew", "palma", "sosna"][q % 4] if st < 2 else ["drzewo", "sosna", "krzew"][q % 3], Vector3(g.x, te.h(g.x, g.z) - .1, g.z), R.randf() * TAU, R.randf_range(.7, 1.1), Color.WHITE])
		n += 1
	print("domy w okolicy ", n)
	var dom_bl := func(x, z):
		for q: Vector3 in pl:
			if absf(q.x - x) < 14 and absf(q.z - z) < 14: return true
		for q: Array in wolne: if Vector2(q[0].x - x, q[0].z - z).length() < q[1]: return true
		return false
	var las := FastNoiseLite.new(); las.seed = 21; las.frequency = .011; var ile := 0
	for i in 9000:
		var x := R.randf_range(-760, 780); var z := R.randf_range(-860, 160); if Teren.miasto(x, z) > .35: continue
		var h := te.h(x, z); if h < 2.4 or not wol.call(x, z, 7.5) or dom_bl.call(x, z): continue
		var g := las.get_noise_2d(x, z); var st := te.nor(x, z).y; if st < .72: continue
		var poln := z < -380; if g < (-.02 if poln else .05) and R.randf() < .9: continue
		var k := "sosna" if poln and R.randf() < .7 else ("drzewo" if R.randf() < .7 else ("palma" if h < 25 else "drzewo")); rosl.append([k, Vector3(x, h - .15, z), R.randf() * TAU, R.randf_range(.75, 1.35), Color(1, 1, 1).lerp(Color(.8, .92, .7), R.randf())]); ile += 1; if te.droga(x, z)[0] < 14: kol.append([Transform3D(Basis(), Vector3(x, h + 1.5, z)), Vector3(.5, 3.4, .5)])
	for i in 2600:   # krzaki i trawa przy drogach
		var x := R.randf_range(-560, 700); var z := R.randf_range(-700, 60); if Teren.miasto(x, z) > .5: continue
		var d: float = te.droga(x, z)[0]; if d < 6.5 or d > 26 or dom_bl.call(x, z): continue
		var h := te.h(x, z); if h < 2.2: continue
		rosl.append(["krzew" if R.randf() < .3 else "trawa", Vector3(x, h - .05, z), R.randf() * TAU, R.randf_range(.7, 1.5), Color(1, 1, .9)])
	for i in 150: var x := R.randf_range(-700, 760); var z := R.randf_range(-800, 170); var h := te.h(x, z); if h > .2 and Teren.miasto(x, z) < .1 and wol.call(x, z, 9) and not dom_bl.call(x, z): var r := R.randf_range(.8, 3.0); _glaz(S, Vector3(x, h - r * .25, z), r); if te.droga(x, z)[0] < 20: kol.append([Transform3D(Basis(), Vector3(x, h + r * .2, z)), Vector3(r * 1.5, r * 1.2, r * 1.5)])
	print("drzewa ", ile)
	# wielki napis na wzgórzu
	var nap := "SAN VENTURA"; for i in nap.length():
		if nap[i] == " ": continue
		var x := -70.0 + i * 13.0; var z := -452.0 + absf(i - 5) * 1.5; var h := te.h(x, z); B.ust(Transform3D(Basis(), Vector3(x, h + 1.0, z))); B.szyld(nap[i], "beb", 11.0, Vector3(0, 7, 0), Color("fbf8f0"), 0, "gladki"); for s: float in [-2.0, 2.0]: S.box("metal", Vector3(s, -3, -.8), Vector3(.25, 9, .25), Color("777"))
	B.ust(Transform3D()); _pomost_jezioro(B); _farma(B); _kemping(B)
	rosl.append_array(B.rosl); kol.append_array(B.kol); var K := Node3D.new(); K.name = "Okolice"; kor.add_child(K); K.owner = kor; wezel(B.W.mesh(mat), "stale", K); wezel(B.N.mesh(mat), "blisko", K); 

func _plaski(x0: float, x1: float, z0: float, z1: float, od: float, do_: float, r: float) -> Vector3:   # najrówniejsze miejsce w podanej odległości od drogi
	var naj := 1e9; var o := Vector3.ZERO; var x := x0
	while x < x1:
		var z := z0
		while z < z1:
			var d: float = te.droga(x, z)[0]
			if d > od and d < do_ and Vector2(x - Teren.JEZ.x, z - Teren.JEZ.z).length() > Teren.JR * 1.5 + r:
				var a := 1e9; var b := -1e9; for i in 9: for q: float in [.5, 1.0]: var h := te.h(x + cos(i * .7) * r * q, z + sin(i * .7) * r * q); a = minf(a, h); b = maxf(b, h)
				var zle := false; for q: Vector3 in domy_o: if Vector2(q.x - x, q.z - z).length() < r + 16: zle = true
				if not zle and b - a < naj: naj = b - a; o = Vector3(x, te.h(x, z), z)
			z += 6.0
		x += 6.0
	print("równe miejsce ", o, " różnica ", naj); return o

func _kemp_miejsce() -> Vector3:   # nad jeziorem, na równej trawie
	var naj := 1e9; var o := Vector3.ZERO
	for i in 120:
		for r: float in [1.3, 1.4, 1.5, 1.6, 1.7]:
			var f := i * TAU / 120; var x := Teren.JEZ.x + cos(f) * Teren.JR * r; var z := Teren.JEZ.z + sin(f) * Teren.JR * r; if te.droga(x, z)[0] < 15: continue
			var a := 1e9; var b := -1e9; for k in 8: for q: float in [5.0, 10.0]: var h := te.h(x + cos(k * .785) * q, z + sin(k * .785) * q); a = minf(a, h); b = maxf(b, h)
			if a > te.jy + .5 and b - a < naj: naj = b - a; o = Vector3(x, te.h(x, z), z)
	print("kemping ", o, " różnica ", naj); return o

var domy_o: Array = []
var wolne: Array = []      # koła bez drzew: farma i kemping
func _farma(B: Domy) -> void:
	var S := B.W; var o: Vector3 = wolne[0][0]; var pd := Vector3.ZERO; var naj := 1e9
	for q: Array in te.drogi.get(Vector2i(floori(o.x / 16.0), floori(o.z / 16.0)), []) + te.drogi.get(Vector2i(floori(o.x / 16.0) + 1, floori(o.z / 16.0)), []) + te.drogi.get(Vector2i(floori(o.x / 16.0) - 1, floori(o.z / 16.0)), []) + te.drogi.get(Vector2i(floori(o.x / 16.0), floori(o.z / 16.0) + 1), []) + te.drogi.get(Vector2i(floori(o.x / 16.0), floori(o.z / 16.0) - 1), []): var d := Vector2(q[0].x - o.x, q[0].z - o.z).length(); if d < naj: naj = d; pd = q[0]
	var ry := atan2(pd.x - o.x, pd.z - o.z); var X := Transform3D(Basis(Vector3.UP, ry), o); var na := func(x: float, z: float) -> Vector3: var p := X * Vector3(x, 0, z); return Vector3(p.x, te.h(p.x, p.z), p.z)
	# stodoła: czerwone deski, białe obramowania, dwuspadowy dach, wrota
	var s: Vector3 = na.call(-11.0, -9.0); var y := s.y; for a: float in [-6, 0, 6]: for b: float in [-4.5, 0, 4.5]: y = maxf(y, na.call(-11.0 + a, -9.0 + b).y)
	B.ust(Transform3D(Basis(Vector3.UP, ry), Vector3(s.x, y + .1, s.z))); S.box("kamien", Vector3(0, -3, 0), Vector3(12.6, 3.0, 9.6), Color("a89a86")); var cz := Color("b8402f"); var bi := Color("f6f1e6"); S.box("deski", Vector3.ZERO, Vector3(12, 4.2, 9), cz.lightened(.25)); B.dwusp(Vector3(0, 4.2, 0), 12, 9, 3.4, Color("8a5a44"), "deski", cz.lightened(.25), .7); B.bryla(Vector3(0, -3, 0), Vector3(12.6, 3.0, 9.6)); B.bryla(Vector3.ZERO, Vector3(12, 5.4, 9))
	for q: float in [-5.95, 5.95]: for t: float in [-4.45, 4.45]: S.box("gladki", Vector3(q, 0, t), Vector3(.3, 4.2, .3), bi)
	S.box("gladki", Vector3(0, 0, 4.52), Vector3(4.2, 3.5, .1), bi); for t: float in [-1.0, 1.0]: S.box("deski", Vector3(t, .05, 4.56), Vector3(1.9, 3.3, .1), cz.lightened(.1)); for k: float in [-1.0, 1.0]: var a := Vector3(t - k * .85, .2, 4.63); S.rura("gladki", a, a + Vector3(k * 1.7, 2.95, 0), .06, bi, 4)
	S.box("gladki", Vector3(0, 5.1, 4.55), Vector3(1.5, 1.4, .1), bi); S.box("gladki", Vector3(0, 5.2, 4.6), Vector3(1.25, 1.2, .1), Color("4a3a30")); var wp := B.W.T * Vector3(0, 0, 4.6); dane.farma = {x = o.x, y = o.y, z = o.z, ry = ry, wrota = [wp.x, wp.y, wp.z], pastwisko = [], kury = []}
	# silos i beczka
	B.ust(Transform3D(Basis(), na.call(-20.5, -10.0) - Vector3(0, .6, 0))); S.obrot("metal", Vector3.ZERO, [[1.9, 0], [1.9, 8.2], [1.6, 9.2], [.8, 9.9], [0, 10.1]], 16, Color("c9ced0")); for i in 5: S.obrot("metal", Vector3(0, 1.4 + i * 1.5, 0), [[1.95, 0], [1.98, .08], [1.95, .16]], 16, Color("9aa1a4")); kol.append([B.W.T * Transform3D(Basis(), Vector3(0, 4, 0)), Vector3(3.6, 9, 3.6)])
	# pastwisko z białym płotem, za płotem krowy, owce i konie
	B.ust(Transform3D()); var R0 := [[2.0, -17.0], [24.0, -17.0], [24.0, 4.0], [2.0, 4.0]]
	for e in 4:
		var a: Array = R0[e]; var b: Array = R0[(e + 1) % 4]; var L := Vector2(b[0] - a[0], b[1] - a[1]).length(); var il := roundi(L / 2.6); var pop: Vector3 = na.call(a[0], a[1])
		for i in range(1, il + 1): var t := float(i) / il; var p: Vector3 = na.call(lerpf(a[0], b[0], t), lerpf(a[1], b[1], t)); S.box("gladki", p - Vector3(0, .3, 0), Vector3(.14, 1.55, .14), bi, ry); for h: float in [.45, .95]: S.rura("gladki", pop + Vector3(0, h, 0), p + Vector3(0, h, 0), .055, bi, 5); 
		pop = na.call(a[0], a[1]); for i in range(1, il + 1): var t := float(i) / il; var p: Vector3 = na.call(lerpf(a[0], b[0], t), lerpf(a[1], b[1], t)); kol.append([Transform3D(Basis.looking_at(p - pop, Vector3.UP), (p + pop) * .5 + Vector3(0, .7, 0)), Vector3(.16, 1.9, p.distance_to(pop) + .1)]); pop = p
		var g: Vector3 = na.call(a[0] + (2.0 if a[0] < 10 else -2.0), a[1] + (2.0 if a[1] < -5 else -2.0)); dane.farma.pastwisko.append([g.x, g.z])
	# koryto, bele siana, grządki, kurnik
	var k0: Vector3 = na.call(6.0, -1.0); S.box("deski", k0, Vector3(2.6, .55, .8), Color("9a744c"), ry); S.box("basen", k0 + Vector3(0, .42, 0), Vector3(2.4, .06, .6), Color(.15, .5, .6), ry); kol.append([Transform3D(Basis(Vector3.UP, ry), k0 + Vector3(0, .3, 0)), Vector3(2.6, .6, .8)])
	for q: Array in [[-3.0, -12.0, 0.0], [-3.2, -10.0, 1.2], [-2.6, -11.0, 2.2], [-3.4, 1.5, 0.0]]:
		var p: Vector3 = na.call(q[0], q[1]); if q[2] == 2.2: p.y += 1.25
		var Zz := S.T; S.T = Transform3D(Basis(Vector3.UP, ry) * Basis(Vector3.BACK, PI / 2), p + Vector3(0, .65, 0)); S.obrot("gladki", Vector3(0, -.6, 0), [[0, 0], [.65, 0], [.68, .1], [.68, 1.1], [.65, 1.2], [0, 1.2]], 14, Color("dcb65a")); S.T = Zz; kol.append([Transform3D(Basis(Vector3.UP, ry), p + Vector3(0, .6, 0)), Vector3(1.25, 1.2, 1.3)])
	for i in 5:
		for j in 9: var p: Vector3 = na.call(-20.0 + i * 1.7, 3.0 + j * 1.1); if j == 4: S.box("gladki", p - Vector3(0, .28, 0), Vector3(1.1, .42, 10.4), Color("5a3f2a"), ry)
		for j in 9: var p: Vector3 = na.call(-20.0 + i * 1.7, 3.0 + j * 1.1); rosl.append([["krzew", "kwiat"][i % 2], p + Vector3(0, .16, 0), j * 1.3, .36, [Color(.8, 1, .6), Color(1, .75, .45), Color(1, .5, .4)][i % 3]])
	var ku: Vector3 = na.call(-7.0, 7.5); B.ust(Transform3D(Basis(Vector3.UP, ry), ku)); S.box("deski", Vector3(0, .3, 0), Vector3(2.4, 1.3, 1.8), Color("e0b878")); B.dwusp(Vector3(0, 1.6, 0), 2.4, 1.8, .8, Color("a5583a"), "deski", Color("e0b878"), .3); S.box("gladki", Vector3(.5, .35, .92), Vector3(.5, .6, .06), Color("3a2a20")); for a: float in [-1.0, 1.0]: for b: float in [-.7, .7]: S.box("deski", Vector3(a, -.3, b), Vector3(.14, .6, .14), Color("8a6244"))
	B.bryla(Vector3.ZERO, Vector3(2.4, 2.0, 1.8)); dane.farma.kury = [ku.x, ku.z]; B.ust(Transform3D()); var tr: Vector3 = na.call(-3.5, 6.0); dane.farma.traktor = [tr.x, tr.y, tr.z, ry]
	var tb: Vector3 = na.call(-1.0, 13.0); S.box("deski", tb + Vector3(0, -.2, 0), Vector3(.18, 2.6, .18), Color("8a6244"), ry); S.box("deski", tb + Vector3(0, 1.6, 0), Vector3(2.6, .8, .1), Color("c49a68"), ry, true)

func _kemping(B: Domy) -> void:
	var S := B.W; var o: Vector3 = wolne[1][0]; var na := func(x: float, z: float) -> Vector3: return Vector3(o.x + x, te.h(o.x + x, o.z + z), o.z + z)
	var K := [Color("e8863c"), Color("2f8fb0"), Color("7ba84a"), Color("d8504a")]; dane.kemping = {x = o.x, y = o.y, z = o.z, ognisko = [], klody = []}
	for i in 4:
		var f := .5 + i * 1.35; var p: Vector3 = na.call(cos(f) * 8.5, sin(f) * 8.5); var ry := atan2(-cos(f), -sin(f)); B.ust(Transform3D(Basis(Vector3.UP, ry), p - Vector3(0, .06, 0))); var c: Color = K[i]; var w := 1.35; var h := 1.65; var l := 1.5
		var A := Vector3(-w, 0, l); var C := Vector3(w, 0, l); var D := Vector3(w, 0, -l); var E := Vector3(-w, 0, -l); var P := Vector3(0, h, l); var Q := Vector3(0, h, -l)
		S.q("gladki", E, A, P, Q, c); S.q("gladki", C, D, Q, P, c.lightened(.1)); S.q("gladki", A, E, Q, P, c.darkened(.4)); S.q("gladki", D, C, P, Q, c.darkened(.4)); S.troj("gladki", D, E, Q, c.darkened(.15)); S.troj("gladki", Vector3(-w, 0, l - .02), Vector3(-.35, 0, l - .02), P, c.lightened(.25)); S.troj("gladki", Vector3(.35, 0, l - .02), Vector3(w, 0, l - .02), P, c.lightened(.25)); S.box("gladki", Vector3(0, .02, 0), Vector3(w * 1.7, .08, l * 1.9), Color("c9b48a")); S.rura("deski", Vector3(0, 0, l + .03), P + Vector3(0, .12, .03), .035, Color("c49a68")); B.bryla(Vector3(0, 0, -.1), Vector3(2.0, 1.5, 2.7))
	B.ust(Transform3D()); var g: Vector3 = na.call(0, 0); for i in 9: var f := i * TAU / 9; _glaz(S, na.call(cos(f) * .75, sin(f) * .75), .22)
	for i in 5: var f := i * TAU / 5; S.rura("deski", g + Vector3(cos(f) * .5, .05, sin(f) * .5), g + Vector3(0, .5, 0), .07, Color("6a4a32"), 6)
	dane.kemping.ognisko = [g.x, g.y, g.z]
	for i in 3: var f := 2.2 + i * 1.5; var p: Vector3 = na.call(cos(f) * 2.6, sin(f) * 2.6); var b := Vector3(-sin(f), 0, cos(f)); S.rura("kora", p + Vector3(0, .28, 0) - b * 1.1, p + Vector3(0, .28, 0) + b * 1.1, .24, Color("8a7058"), 9); kol.append([Transform3D(Basis.looking_at(b, Vector3.UP), p + Vector3(0, .25, 0)), Vector3(.46, .5, 2.2)]); dane.kemping.klody.append([p.x, p.y, p.z, atan2(-cos(f), -sin(f))])

func _pomost_jezioro(B: Domy) -> void: var y := te.jy + .7; var o := Teren.JEZ; B.W.T = Transform3D(); B.W.box("deski", Vector3(o.x, y - .2, o.z - 40), Vector3(3, .2, 26), Color("b58a62"), 0, true); kol.append([Transform3D(Basis(), Vector3(o.x, y - .3, o.z - 40)), Vector3(3, .6, 26)]); B.lodz(Vector3(o.x + 3.2, te.jy + .1, o.z - 34), 0, 0)

func ziemia() -> void:
	var K := Node3D.new(); K.name = "Teren"; kor.add_child(K); K.owner = kor; var C := 100.0
	for a in range(-9, 9):
		for b in range(-9, 4):
			var x0 := a * C; var z0 := b * C; var mn := 1e9; var mx := -1e9; var blisko := false; var brz := false
			for i in 11: for j in 11: var x := x0 + i * 10.0; var z := z0 + j * 10.0; var h := te.h(x, z); mn = minf(mn, h); mx = maxf(mx, h); if te.droga(x, z)[0] < 24.0: blisko = true
			if mx < -7.0: continue
			if absf(x0 + 50) < 330 and z0 + 50 < 0 and z0 + 50 > -340 and mx - mn < .3: continue   # pod miastem ziemi nie widać
			brz = mn < 2.6 and mx > -4.0; var n := 33 if blisko else (25 if brz else 14); if mx - mn < .4: n = 2
			var S := Siatka.new(); var p := S.pw("teren"); var st := C / (n - 1)
			for j in n: for i in n:
				var x := x0 + i * st; var z := z0 + j * st; var h := te.h(x, z); var nr := te.nor(x, z, 2.0); var pi := 0.0; var sk := smoothstep(.86, .68, nr.y); var d := Teren.brzeg(x) - z; var cy := clampf(smoothstep(480.0, 560.0, x) + smoothstep(-500.0, -540.0, x) * .5, 0, 1)
				pi = clampf(smoothstep(2.6, 1.6, h) * (1.0 - cy * .85), 0, 1) if z > -120 else 0.0; if cy > .3 and h < 3.0: sk = maxf(sk, cy)
				if h > 90: sk = maxf(sk, smoothstep(90.0, 150.0, h) * .6)
				var je := Vector2(x - Teren.JEZ.x, z - Teren.JEZ.z).length(); var sc := 1.0 if je < Teren.JR * 1.6 and h < te.jy + .5 else 0.0; var dr := te.droga(x, z); if dr[0] < dr[2] + 1.6: sc = .7
				p.v.append(Vector3(x, h, z)); p.n.append(nr); p.u.append(Vector2.ZERO); p.u2.append(Vector2.ZERO); p.c.append(Color(pi, sk, sc, 1))
			for j in n - 1: for i in n - 1: var q := j * n + i; p.i.append_array(PackedInt32Array([q, q + 1, q + n, q + 1, q + n + 1, q + n]))
			if mn > -7.0 or blisko: kol_siatki.append(S.trojkaty(["teren"]))
			for e in 4:   # fartuch zasłania szpary między kawałkami
				for i in n - 1:
					var ia: int = [i, (n - 1) * n + i, i * n, i * n + n - 1][e]; var ib: int = [i + 1, (n - 1) * n + i + 1, (i + 1) * n, (i + 1) * n + n - 1][e]; var k := p.v.size()
					for q in [ia, ib]: for d in 2: p.v.append(p.v[q] - Vector3(0, 3.0 * d, 0)); p.n.append(p.n[q]); p.u.append(Vector2.ZERO); p.u2.append(Vector2.ZERO); p.c.append(p.c[q])
					p.i.append_array(PackedInt32Array([k, k + 1, k + 2, k + 2, k + 1, k + 3, k, k + 2, k + 1, k + 2, k + 3, k + 1]))
			var im0 := ImporterMesh.new(); var am := S.mesh(mat, false); im0.add_surface(Mesh.PRIMITIVE_TRIANGLES, am.surface_get_arrays(0), [], {}, mat.teren, "teren"); if n > 10: im0.generate_lods(25, 60, [])
			var m := wezel(im0.get_mesh(), "z_%d_%d" % [a, b], K); m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if mx - mn > 6 else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# mapa dna dla wody
	var W := 900; var H := 600; var im := Image.create(W, H, false, Image.FORMAT_RF)
	for j in H: for i in W: im.set_pixel(i, j, Color(te.h(-900 + (i + .5) * 2.0, -900 + (j + .5) * 2.0), 0, 0))
	im.convert(Image.FORMAT_RH); ResourceSaver.save(ImageTexture.create_from_image(im), "res://swiat/dno.res")
	# góry i wyspy w oddali
	var S := Siatka.new(); var sz := FastNoiseLite.new(); sz.seed = 3; sz.frequency = .0011; sz.fractal_octaves = 5
	_dal(S, sz, 0.0, 0.0, 2300.0, 1500.0, 240)
	for q in [[-900, 1300, 420, 95], [500, 1900, 600, 150], [1500, 900, 520, 170], [-1900, 700, 600, 210], [80, 1150, 150, 34], [-420, 780, 110, 26]]: _wyspa(S, sz, q)
	wezel(S.mesh(mat, false), "Oddal", kor, 0, 0, false)

func _dal(S: Siatka, sz: FastNoiseLite, _x: float, _z: float, r1: float, gr: float, n: int) -> void:
	var p := S.pw("gora"); var k := p.v.size(); var M := 9
	for i in n + 1:
		var f := lerpf(PI * .93, TAU + PI * .07, float(i) / n)
		for j in M:
			var t := float(j) / (M - 1); var r := lerpf(880.0, r1 + gr, t); var x := cos(f) * r; var z := sin(f) * r; var kr := smoothstep(0.0, .16, float(i) / n) * smoothstep(1.0, .84, float(i) / n); var h := (30.0 + 470.0 * pow(t, 1.1) * (.35 + absf(sz.get_noise_2d(x, z)) * 1.7) * sin(minf(1.0, t * 1.12) * PI * .62)) * kr - 6.0; if j == 0: h = minf(h, 20.0) - 30.0
			p.v.append(Vector3(x, h, z)); p.u.append(Vector2.ZERO); p.u2.append(Vector2.ZERO); p.c.append(Color("6f7a4c").lerp(Color("8a7458"), clampf(t * 1.1 + sz.get_noise_2d(x * 4, z * 4), 0, 1)))
	_norm(p, k, n + 1, M)

func _wyspa(S: Siatka, sz: FastNoiseLite, q: Array) -> void:
	var p := S.pw("gora"); var k := p.v.size(); var M := 8; var n := 40
	for i in n + 1:
		var f := -TAU * i / n
		for j in M: var t := float(j) / (M - 1); var x: float = q[0] + cos(f) * q[2] * t; var z: float = q[1] + sin(f) * q[2] * t * .6; var fz := sin(TAU * i / n * 3.0) * .08; var h: float = q[3] * pow(maxf(0, 1.0 - t * (1 + fz)), 1.2) * (.75 + 1.2 * sz.get_noise_2d(x * 5, z * 5)) - (3.0 if j == M - 1 else 0.0) + (3.0 if j < M - 1 else 0.0); p.v.append(Vector3(x, h, z)); p.u.append(Vector2.ZERO); p.u2.append(Vector2.ZERO); p.c.append(Color("5f7a3e").lerp(Color("d9c49a"), smoothstep(.8, .95, t)))
	_norm(p, k, n + 1, M)

func _norm(p: Siatka.Pow, k: int, n: int, M: int) -> void:
	for i in n: for j in M: var a := k + mini(i + 1, n - 1) * M + j; var b := k + maxi(i - 1, 0) * M + j; var c := k + i * M + mini(j + 1, M - 1); var d := k + i * M + maxi(j - 1, 0); var v := (p.v[a] - p.v[b]).cross(p.v[c] - p.v[d]).normalized(); p.n.append(v if v.y > 0 else -v)
	for i in n - 1: for j in M - 1:
		var a := k + i * M + j; var b := a + M; var q := (p.v[b] - p.v[a]).cross(p.v[a + 1] - p.v[a])
		p.i.append_array(PackedInt32Array([a, a + 1, b, b, a + 1, b + 1]) if q.y > 0 else PackedInt32Array([a, b, a + 1, b, b + 1, a + 1]))

func kolizje() -> void:
	var C := {}
	var cialo := func(k): 
		if not C.has(k): var b := StaticBody3D.new(); b.name = "Kol_%d_%d" % [k.x, k.y]; b.collision_layer = 1; b.collision_mask = 0; kor.add_child(b); b.owner = kor; C[k] = b
		return C[k]
	for q: Array in kol:
		var r: Vector3 = q[1]; if r.x < .05: continue
		var s := CollisionShape3D.new(); var b := BoxShape3D.new(); b.size = r; s.shape = b; s.transform = q[0]; var bo: Node = cialo.call(Vector2i(floori(s.position.x / 150.0), floori(s.position.z / 150.0))); bo.add_child(s); s.owner = kor
	var T := StaticBody3D.new(); T.name = "Podloze"; T.collision_layer = 2; T.collision_mask = 0; kor.add_child(T); T.owner = kor; var il := 0
	for f in kol_siatki:
		if f.size() < 3: continue
		var s := CollisionShape3D.new(); var c := ConcavePolygonShape3D.new(); c.set_faces(f); c.backface_collision = true; s.shape = c; T.add_child(s); s.owner = kor; il += f.size() / 3
	print("kolizje: bryly ", kol.size(), " trojkaty podloza ", il)

func _initialize() -> void:
	var t0 := Time.get_ticks_msec(); DirAccess.make_dir_recursive_absolute("res://swiat"); R.seed = 1; kor.name = "Miasto"
	for q in [["beb", "BebasNeue-Regular"], ["mon", "Monoton-Regular"], ["pac", "Pacifico-Regular"], ["gra", "Grandstander"]]: czc[q[0]] = load("res://czcionki/%s.ttf" % q[1])
	var zap := (czc.mon as FontFile); zap.fallbacks = [czc.beb]; te = Teren.new(); te.jy = 0; te.jy = snappedf(te.lad(Teren.JEZ.x, Teren.JEZ.z) - 6.0, .1); print("jezioro ", te.jy); dane.jezioro = [Teren.JEZ.x, te.jy, Teren.JEZ.z, Teren.JR * 1.5]
	materialy(); rosliny(); drogi_poza(); ulice(); print("ulice ", Time.get_ticks_msec() - t0); bloki(); print("bloki ", Time.get_ticks_msec() - t0); sygnalizacja(); nabrzeze(); okolice(); print("okolice ", Time.get_ticks_msec() - t0); ziemia(); print("ziemia ", Time.get_ticks_msec() - t0); sadz(); kolizje()
	var tro := 0; for n in kor.find_children("*", "MeshInstance3D", true, false): for s in n.mesh.get_surface_count(): tro += n.mesh.surface_get_array_index_len(s) / 3
	var ps := PackedScene.new(); ps.pack(kor); var e := ResourceSaver.save(ps, "res://swiat/miasto.scn", ResourceSaver.FLAG_COMPRESS); var f := FileAccess.open("res://swiat/dane.json", FileAccess.WRITE); f.store_string(JSON.stringify(dane)); f.close(); print("zapis ", e, " trojkaty ", tro, " rosliny ", rosl.size(), " neony ", dane.neony.size(), " parking ", dane.parking.size(), " czas ", Time.get_ticks_msec() - t0); kor.free(); quit()
