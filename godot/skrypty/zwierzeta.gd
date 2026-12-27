# Zwierzęta: psy na spacerze, koty, stada gołębi, mewy, farma, las i kaczki na jeziorze
class_name Zwierzeta
extends Node3D

static var DANE := {}
static var BIB := {}
const GLOS := {pies = "hau", kot = "miau", krowa = "muu", owca = "bee", koza = "bee", kon = "ihaha", kura = "ko", kaczka = "kwa", gesia = "kwa", golab = "gru", swinka = "chrum"}
const NAZWA := {pies = "psa", kot = "kota", krowa = "krowę", owca = "owieczkę", koza = "kozę", kon = "konia", kura = "kurkę", swinka = "świnkę"}
var gra: Node
var L: Array[Dictionary] = []
var stref: Array = []        # [środek, promień, [gatunki], rodzaj, wielokąt]
var pies: Dictionary = {}    # zagubiony pies z zadania
var _n := 0
var _t := 0.0
var _gl := 3.0

static func dane() -> Dictionary:
	if DANE.is_empty(): DANE = JSON.parse_string(FileAccess.get_file_as_string("res://modele/zwierzeta.json"))
	return DANE

static func ruchy(n: String) -> AnimationLibrary:
	if BIB.has(n): return BIB[n]
	var z: Dictionary = dane()[n]; var B := AnimationLibrary.new(); var kk: int = z.kosci
	for r: String in z.ruchy:
		var q: Dictionary = z.ruchy[r]; var b := Marshalls.base64_to_raw(q.d); var T: Array = q.t; var a := Animation.new(); a.length = T[-1]; a.loop_mode = Animation.LOOP_LINEAR; var sr := kk * 10
		for k in kk:
			var ro := a.add_track(Animation.TYPE_ROTATION_3D); a.track_set_path(ro, "Skeleton3D:k%d" % k); var po := a.add_track(Animation.TYPE_POSITION_3D); a.track_set_path(po, "Skeleton3D:k%d" % k); var sk := -1; var p0 := Vector3.INF
			for f in T.size():
				var i := (f * sr + k * 10) * 2; a.rotation_track_insert_key(ro, T[f], Quaternion(b.decode_half(i), b.decode_half(i + 2), b.decode_half(i + 4), b.decode_half(i + 6)).normalized())
				var p := Vector3(b.decode_half(i + 8), b.decode_half(i + 10), b.decode_half(i + 12)); if p.distance_squared_to(p0) > 1e-7 or f == T.size() - 1: a.position_track_insert_key(po, T[f], p); p0 = p
				var s := Vector3(b.decode_half(i + 14), b.decode_half(i + 16), b.decode_half(i + 18)); if sk < 0 and not s.is_equal_approx(Vector3.ONE): sk = a.add_track(Animation.TYPE_SCALE_3D); a.track_set_path(sk, "Skeleton3D:k%d" % k)
				if sk >= 0: a.scale_track_insert_key(sk, T[f], s)
		B.add_animation(r, a)
	BIB[n] = B; return B

func start(g: Node) -> void:
	gra = g; var D: Dictionary = g.sw.dane; var fa: Dictionary = D.farma; var P := PackedVector2Array(); for q: Array in fa.pastwisko: P.append(Vector2(q[0], q[1]))
	var sr := Vector2.ZERO; for q in P: sr += q / P.size()
	stref.append([Vector3(sr.x, fa.y, sr.y), 9.0, ["krowa0", "owca0", "kon0", "owca0", "koza0", "krowa0", "swinka0", "owca0"], "farma", P])
	stref.append([Vector3(fa.kury[0], fa.y, fa.kury[1]), 4.5, ["kura0", "kura0", "kura0", "gesia0", "kura0"], "farma", null])
	var ke: Dictionary = D.kemping; stref.append([Vector3(ke.x, ke.y, ke.z), 26.0, ["sarna0", "krolik0", "lis0", "jezyk0", "sarna0"], "las", null])
	stref.append([Vector3(-280, 20, -430), 30.0, ["sarna0", "krolik0", "sarna0", "krolik0"], "las", null]); stref.append([Vector3(170, 20, -520), 30.0, ["lis0", "sarna0", "krolik0", "jezyk0"], "las", null])
	var j: Array = D.jezioro; stref.append([Vector3(j[0], j[1], j[2] + 8.0), 22.0, ["kaczka0", "kaczka0", "kaczka0", "gesia0"], "woda", null])
	for q: Array in [[55, 2.14, -24], [-275, 2.14, -300], [-60, 2.14, 10], [8.6, 2.14, -212], [272, 2.14, -36], [-150, 2.3, 60]]: stref.append([Vector3(q[0], q[1], q[2]), 5.0, ["golab0", "golab0", "golab0", "golab0", "golab0", "golab0"], "stado", null])
	for q: Array in [[-245, -118, "kot0"], [-160, -238, "kot1"], [250, -270, "kot2"], [-55, -85, "kot3"], [300, -330, "kot0"], [160, -84, "kot1"]]: stref.append([Vector3(q[0], 2.14, q[1]), 5.0, [q[2]], "kot", null])
	for q: Array in [[-60, 70], [140, 90], [-160, 95], [250, 60], [660, 60]]: stref.append([Vector3(q[0], 13, q[1]), 26.0, ["golab0", "golab0", "golab0"], "mewy", null])
	for i in stref.size(): stref[i].append(false)

func _nowe(n: String, p: Vector3, typ: String, dom: Vector3, r: float, wie = null) -> Dictionary:
	var m: Node3D = (load("res://modele/zwierzeta/%s.glb" % n) as PackedScene).instantiate(); var sk: Skeleton3D = m.find_children("*", "Skeleton3D", true, false)[0]; for o: MeshInstance3D in m.find_children("*", "MeshInstance3D", true, false): o.material_override = Wnetrza.material() if typ != "mewy" else _bialy(); o.visibility_range_end = 150
	var w := Node3D.new(); add_child(w); w.add_child(m); var ap := AnimationPlayer.new(); w.add_child(ap); ap.root_node = ap.get_path_to(sk.get_parent()); sk.name = "Skeleton3D"; ap.add_animation_library("", ruchy(n)); ap.playback_default_blend_time = .22; ap.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	var z: Dictionary = dane()[n]; var o := {n = n, gat = z.gat, im = z.im, w = w, ap = ap, p = p, h = randf() * TAU, st = "stoi", cz = randf() * 4, cel = p, v = 0.0, typ = typ, dom = dom, r = r, wie = wie, z = z, teraz = "", y = p.y, los = randf(), pan = null, idle = "stoi"}
	if typ != "mewy" and typ != "woda": o.p.y = gra.grunt(Vector3(p.x, p.y + 25, p.z))
	if typ == "mewy": w.scale = Vector3.ONE * 1.5
	w.position = o.p; _graj(o, "stoi"); ap.advance(randf() * 2); L.append(o); return o

static var _BI: StandardMaterial3D
static func _bialy() -> StandardMaterial3D:
	if _BI == null: _BI = StandardMaterial3D.new(); _BI.albedo_color = Color("f4f5f6"); _BI.roughness = .8
	return _BI

func _graj(o: Dictionary, n: String, t := 1.0) -> void:
	if not o.z.ruchy.has(n): n = "lezy" if n == "siad" else "stoi"
	if o.teraz != n: o.teraz = n; o.ap.play(n)
	o.ap.speed_scale = t

# pies idący obok przechodnia
func pies_dla(o: Dictionary) -> void: var d := _nowe("pies%d" % (randi() % 4), o.p + Vector3(.8, 0, 0), "smycz", o.p, 1.0); d.pan = o; o.pies = d; var s := MeshInstance3D.new(); var c := CylinderMesh.new(); c.top_radius = .012; c.bottom_radius = .012; c.height = 1.0; c.radial_segments = 5; c.rings = 1; s.mesh = c; var m := StandardMaterial3D.new(); m.albedo_color = Color("7a2f24"); s.material_override = m; s.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(s); d.smycz = s
func usun(o: Dictionary) -> void:
	if o.has("smycz"): o.smycz.queue_free()
	o.w.queue_free(); L.erase(o)

func _losuj(o: Dictionary) -> Vector3:
	for i in 12:
		var a := randf() * TAU; var r: float = sqrt(randf()) * o.r; var q: Vector3 = o.dom + Vector3(cos(a) * r, 0, sin(a) * r)
		if o.wie is PackedVector2Array: var P: PackedVector2Array = o.wie; var u := randf(); var v := randf(); var b := P[0].lerp(P[1], u).lerp(P[3].lerp(P[2], u), v); q = Vector3(b.x, 0, b.y)
		if o.typ == "las" and gra.od_drogi(q) < 9.0: continue
		return q
	return o.p

func _physics_process(dt: float) -> void:
	if gra == null: return
	_n += 1; _t -= dt; _gl -= dt; var g: Vector3 = gra.srodek(); var gp: Vector3 = gra.gracz.global_position; var pie: bool = gra.auto == null
	if _t < 0:   # zwierzęta istnieją tylko w pobliżu gracza
		_t = .5
		for s: Array in stref:
			var d := Vector2(s[0].x - g.x, s[0].z - g.z).length()
			if not s[5] and d < 115:
				s[5] = true
				for n: String in s[2]:
					var a := randf() * TAU; var o := _nowe(n, s[0] + Vector3(cos(a), 0, sin(a)) * randf() * minf(s[1], 6.0), s[3], s[0], s[1], s[4])
					if s[4]: var c := _losuj(o); o.p = Vector3(c.x, gra.grunt(Vector3(c.x, s[0].y + 25, c.z), 2), c.z); o.y = o.p.y
			elif s[5] and d > 150:
				s[5] = false
				for o: Dictionary in L.duplicate(): if o.dom == s[0]: usun(o)
	for i in range(L.size() - 1, -1, -1):
		var o := L[i]; var d2: float = o.p.distance_squared_to(g); var kr := 1 if d2 < 700 else (2 if d2 < 3000 else 5); o.cz -= dt
		match o.typ:
			"mewy": _mewa(o, dt)
			"woda": _plywa(o, dt)
			"smycz": if not is_instance_valid(o.pan.w): usun(o)
			"zguba": _zguba(o, dt, gp)
			_: _zyje(o, dt, gp, pie)
		if not is_instance_valid(o.w) or o.w.is_queued_for_deletion(): continue
		if o.typ == "smycz": _smycz(o, dt)
		o.w.position = o.p; o.w.rotation.y = o.h
		if (_n + i) % kr == 0: o.ap.advance(dt * kr)
		if _gl < 0 and d2 < 340 and GLOS.has(o.gat) and randf() < .3: _gl = randf_range(5, 13); glos(o)

func glos(o: Dictionary) -> void: if GLOS.has(o.gat): gra.dz.graj("hau2" if o.gat == "pies" and o.z.wys < .4 else GLOS[o.gat], o.p + Vector3(0, .4, 0), -5)

func _ruch(o: Dictionary, cel: Vector3, v: float, dt: float) -> bool:   # idzie do celu, zwraca true na miejscu
	var r: Vector3 = cel - o.p; r.y = 0; var l := r.length(); if l < .25 + v * .06: o.v = move_toward(o.v, 0, dt * 6); return true
	var kh := atan2(r.x, r.z); var dh := absf(angle_difference(o.h, kh)); o.h = rotate_toward(o.h, kh, dt * (2.4 + v * .8)); o.v = move_toward(o.v, v * (1.0 if dh < .8 else .35), dt * 5); var k := Vector3(sin(o.h), 0, cos(o.h)); o.p += k * o.v * dt
	if (_n + int(o.los * 7)) % 4 == 0: o.y = gra.grunt(o.p + Vector3(0, 1.6, 0))
	o.p.y = lerpf(o.p.y, o.y, minf(1, dt * 9)); var R: Dictionary = o.z.ruchy
	if o.v > (R.idzie.v + R.biegnie.v) * .42: _graj(o, "biegnie", clampf(o.v / R.biegnie.v, .5, 1.6))
	else: _graj(o, "idzie", clampf(o.v / R.idzie.v, .45, 1.9))
	return false

func _zyje(o: Dictionary, dt: float, gp: Vector3, pie: bool) -> void:
	var d := Vector2(o.p.x - gp.x, o.p.z - gp.z).length(); var R: Dictionary = o.z.ruchy; var szyb: float = gra.gracz.velocity.length() if pie else absf(gra.auto.v)
	if o.typ == "stado" and o.st != "leci" and (d < 3.2 and szyb > 1.5 or d < 7 and not pie and szyb > 2):   # całe stado zrywa się do lotu
		gra.dz.graj("skrzydla", o.p, -4, randf_range(.9, 1.2)); var u: Vector3 = o.p - gp; u.y = 0; u = u.normalized().rotated(Vector3.UP, randf_range(-.7, .7)); o.st = "leci"; o.cz = randf_range(5, 8); o.kier = u; _graj(o, "leci", 1.7)
		for q in L: if q.typ == "stado" and q.dom == o.dom and q.st != "leci": q.cz = randf_range(0, .5); q.st = "zaraz"; q.kier = u.rotated(Vector3.UP, randf_range(-.6, .6))
	match o.st:
		"stoi":
			o.v = 0; if o.typ == "las" and d < (9.0 if szyb > 3 else 5.5): o.st = "ucieka"; var u: Vector3 = o.p - gp; u.y = 0; o.cel = o.p + u.normalized().rotated(Vector3.UP, randf_range(-.6, .6)) * 24.0; o.cz = 5.0; return
			if o.cz <= 0:
				if randf() < .5: o.st = "idzie"; o.cel = _losuj(o); o.cz = 14.0
				else: o.idle = ["stoi", "je", "je", "lezy", "siad"][randi() % 5] if o.typ != "stado" else ["je", "je", "stoi"][randi() % 3]; o.cz = randf_range(3, 9); _graj(o, o.idle)
		"glask": o.h = rotate_toward(o.h, atan2(gp.x - o.p.x, gp.z - o.p.z), dt * 3); if o.cz <= 0: o.st = "stoi"; o.cz = 2.0
		"idzie":
			if d < .9 and pie: o.st = "stoi"; o.cz = 2.0; _graj(o, "stoi"); return
			if _ruch(o, o.cel, R.idzie.v * (1.0 if o.typ != "stado" else .7), dt) or o.cz <= 0: o.st = "stoi"; o.cz = randf_range(2, 7); _graj(o, "je" if randf() < .6 and o.typ != "kot" else "stoi")
		"ucieka":
			if _ruch(o, o.cel, R.biegnie.v, dt) or o.cz <= 0: o.st = "stoi"; o.cz = 3.0; _graj(o, "stoi")
		"zaraz": if o.cz <= 0: o.st = "leci"; o.cz = randf_range(5, 8); _graj(o, "leci", 1.7)
		"leci":
			var t: float = o.cz; if t > 2.5: o.p += (o.kier * 5.5 + Vector3(0, 2.6 if o.p.y < o.dom.y + 9 else 0.0, 0)) * dt; o.kier = (o.kier as Vector3).rotated(Vector3.UP, dt * .9 * (1 if o.los > .5 else -1)); o.h = atan2(o.kier.x, o.kier.z)
			else:   # wraca na miejsce
				var c: Vector3 = o.dom + Vector3(cos(o.los * 40), 0, sin(o.los * 40)) * o.r * o.los; c.y = o.dom.y; var r: Vector3 = c - o.p; var l := r.length(); if l > .3: o.p += r / l * minf(l, 6.5 * dt); o.h = rotate_toward(o.h, atan2(r.x, r.z), dt * 5); o.cz = maxf(o.cz, .2)
				else: o.st = "stoi"; o.cz = randf_range(1, 4); o.p.y = gra.grunt(o.p + Vector3(0, 1.5, 0)); o.y = o.p.y; _graj(o, "je")

func _mewa(o: Dictionary, dt: float) -> void:
	var a: float = gra.sw.czas * (.22 + .1 * o.los) * (1.0 if o.los > .5 else -1.0) + o.los * 31.0; var r: float = o.r * (.45 + .55 * o.los); var q := Vector3(o.dom.x + cos(a) * r, o.dom.y + sin(a * 1.7) * 2.6 + o.los * 5.0, o.dom.z + sin(a) * r); var k: Vector3 = q - o.p; if k.length() > 20: o.p = q
	else: o.p = q; if k.length() > .001: o.h = lerp_angle(o.h, atan2(k.x, k.z), dt * 6)
	_graj(o, "leci", 1.0 if sin(a * 3.0) > -.3 else .12)

func _plywa(o: Dictionary, dt: float) -> void:
	if o.cz <= 0: o.cz = randf_range(5, 12); o.cel = _losuj(o)
	var r: Vector3 = o.cel - o.p; r.y = 0; if r.length() > .5: o.h = rotate_toward(o.h, atan2(r.x, r.z), dt * .9); o.p += Vector3(sin(o.h), 0, cos(o.h)) * .55 * dt
	o.p.y = o.dom.y - .13 + sin(gra.sw.czas * 1.7 + o.los * 9) * .015; _graj(o, "lezy", .6)

func _smycz(o: Dictionary, dt: float) -> void:
	var c: Dictionary = o.pan; var b := Vector3(cos(c.h), 0, -sin(c.h)); var f := Vector3(sin(c.h), 0, cos(c.h)); var cel: Vector3 = c.p + b * .75 + f * .55; o.w.visible = c.w.visible and c.p.y > -5; o.smycz.visible = o.w.visible
	if o.p.distance_to(cel) > 6: o.p = cel; o.y = c.p.y
	var od := Vector2(cel.x - o.p.x, cel.z - o.p.z).length(); if od > .35: _ruch(o, cel, clampf(od * 2.2, .6, 5.0), dt)
	else: o.v = 0; o.h = rotate_toward(o.h, c.h, dt * 2); _graj(o, "stoi" if c.st != "macha" else "siad")
	var A: Vector3 = c.p + b * .34 + Vector3(0, .82, 0) * (c.w.scale.y); var B: Vector3 = o.p + Vector3(sin(o.h) * o.z.dl * .3, o.z.wys * .8, cos(o.h) * o.z.dl * .3); var r := B - A; if r.length() > .05: var s: MeshInstance3D = o.smycz; s.position = (A + B) * .5; s.basis = Basis(Quaternion(Vector3.UP, r.normalized())).scaled(Vector3(1, r.length(), 1))

func _zguba(o: Dictionary, dt: float, gp: Vector3) -> void:   # pies z zadania: czeka, a znaleziony biegnie za graczem
	if o.st != "za": if o.cz <= 0: o.cz = randf_range(2, 4); glos(o)
	if o.st != "za": _graj(o, "siad"); return
	var d := Vector2(gp.x - o.p.x, gp.z - o.p.z).length(); if d > 45: o.p = gp + Vector3(1.5, 0, 1.5); o.y = gra.grunt(o.p + Vector3(0, 2, 0))
	if d > 1.7: _ruch(o, gp, clampf((d - 1.0) * 1.6, .8, 8.0), dt)
	else: o.v = 0; _graj(o, "siad")

func akcja() -> Dictionary:
	var p: Vector3 = gra.gracz.global_position; var naj := {}; var nd := 1.7
	for o in L:
		if not NAZWA.has(o.gat) or o.st in ["leci", "ucieka"] or o.typ in ["las", "mewy", "woda"]: continue
		var d: float = Vector2(p.x - o.p.x, p.z - o.p.z).length() - o.z.sz; if d < nd and absf(o.p.y - p.y) < 1.4: nd = d; naj = {t = "Pogłaszcz", op = NAZWA[o.gat].capitalize() if o.typ != "zguba" else "Reksia", ik = "lapa", d = d + .3, f = glaszcz.bind(o)}
	return naj

func glaszcz(o: Dictionary) -> void:
	var g: Gracz = gra.gracz; if gra.zajety: return
	gra.zajety = true; g.stoj(); g.h = atan2(o.p.x - g.global_position.x, o.p.z - g.global_position.z); g.p.rotation.y = g.h; g.p.graj("kleczy" if o.z.wys < .9 else "siega", 1, .25); if o.typ != "smycz" and o.typ != "zguba": o.st = "glask"; o.cz = 2.8; _graj(o, "siad" if o.gat in ["pies", "kot"] else "stoi")
	await get_tree().create_timer(.7).timeout; glos(o); await get_tree().create_timer(1.5).timeout; g.st = "norm"; g.p.graj("stoi", 1, .3); gra.zajety = false; gra.zaj.licz("zwierzeta", o.n + str(o.dom.snapped(Vector3.ONE)))
	if o.typ == "zguba" and o.st != "za": o.st = "za"; gra.zaj.pies_znaleziony()
