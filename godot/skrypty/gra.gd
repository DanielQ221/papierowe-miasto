# LITTLE CITY: SAN VENTURA, scena główna: gracz, kamera, auta, menu, ustawienia, zapis
extends Node3D

const BOH := ["h0", "h1", "h2", "h3", "h4", "h5", "h6", "h7", "h8", "h9", "h10"]
const START := Vector3(-22.5, 2.2, 10.6)
const ZATOKA := Vector3(-30.5, 2.14, 8.85)   # miejsce postojowe przy promenadzie, skosem do jezdni, żeby auto wyjechało na samym gazie
const ZATOKA_H := 2.18
const PLIK := "user://zapis.json"
var ust := {grafika = -1, ruch = 1.0, czas = 1.0, g_oto = .5, g_efe = .5, g_glo = .5, czul = 1.0, przepisy = true, strony = false, drgania = true, fps = false, odl_p = 1.0, odl_a = 1.0, galka_a = false, za_plecy = true, g_muz = .5, radio = 0}
var sw := Swiat.new()
var ruch := Ruch.new()
var ludzie := Ludzie.new()
var stali := Stali.new()
var zw := Zwierzeta.new()
var zaj := Zajecia.new()
var wn := Wnetrza.new()
var akcja := {}              # co można zrobić w tym miejscu: {t, op, ik, d, f}
var siedze := {}             # {typ, wr: skąd usiadł}
var zasl := ColorRect.new()
var stacja: int:
	get: return int(ust.radio)
	set(v): ust.radio = v
var gracz: Gracz
var dz := Dzwiek.new()
var hud := Hud.new()
var menu := Menu.new()
var kam := Camera3D.new()
var auto: Auto = null
var moje: Auto = null
var blisko: Auto = null
var lezy_auto := false
var trabi := false
var gramy := false
var stan := "start"
var kam_yaw := 1.85
var kam_pit := -.14
# odległość kamery: osobna pieszo i w aucie, zapamiętana w ustawieniach
const ODL := [["blisko", .68], ["zwykła", 1.0], ["daleka", 1.5], ["bardzo daleka", 2.3]]
var kam_odl: float:
	get: return ust.odl_a if auto else ust.odl_p
	set(v):
		if auto: ust.odl_a = v
		else: ust.odl_p = v
var _odl := 1.0
var pion := false            # telefon trzymany pionowo
var energia := 100.0         # siły na sprint, wracają same, szybciej po jedzeniu
var _wol := 0.0             # sekundy od ręcznego obrotu kamery
var _kp := Vector3.ZERO
var _kd := 4.2
var _fov := 60.0
var miejsca: Array[Dictionary] = []
var _dziel := ""
var _t := 0.0
var _pr := []
var _prk := -1
var _czk := {}
var _lez := 0.0
var _woda := 0.0
var _gw: Array[Node3D] = []
var poziom := 1
var skala := 1.0
var _fps := 0.0
var _fpn := 0
var zajety := false
var fpsl := Label.new()
var kto := "h1"

func _ready() -> void:
	process_mode = PROCESS_MODE_ALWAYS; _wczytaj(); get_tree().auto_accept_quit = true; get_tree().quit_on_go_back = false
	add_child(sw); ruch.name = "Ruch"; add_child(ruch); ludzie.name = "Ludzie"; add_child(ludzie); ludzie.add_child(stali); add_child(zw); add_child(zaj); add_child(wn); gracz = Gracz.new(kto); gracz.position = START; gracz.h = -PI * .45; add_child(gracz); kam.far = 6000; kam.near = .12; kam.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF; add_child(kam); kam.make_current(); dz.gra = self; add_child(dz)
	var w := CanvasLayer.new(); add_child(w); hud.gra = self; w.add_child(hud); zasl.set_anchors_preset(Control.PRESET_FULL_RECT); zasl.color = Color(.03, .04, .08, 0); zasl.mouse_filter = Control.MOUSE_FILTER_IGNORE; zasl.visible = false; w.add_child(zasl); menu.gra = self; w.add_child(menu); fpsl.position = Vector2(26, 690); w.add_child(fpsl)
	gracz.gra = self; gracz.krok.connect(dz.krok); gracz.plusk.connect(func(): dz.graj("plusk")); await get_tree().physics_frame; await get_tree().physics_frame
	zaj.z_zapisu(_czk.get("z", {}) if _czk.get("z", {}) is Dictionary else {}); moje = Auto.new(zaj.auto_r, Color(zaj.auto_k)); add_child(moje); _zatoka(); _moje_na_start(); ruch.start(sw, self); ludzie.start(sw, self); wn.start(self); zaj.start(self); stali.start(self); zw.start(self); gracz.ubierz(zaj.postac()); energia = zaj.kond; _miejsca(); zastosuj(); menu.otworz("start")

func _moje_na_start() -> void:
	moje.kto = null; moje.freeze = true; moje.zaparkowane = true; moje.v = 0; moje.global_transform = Transform3D(Basis(Vector3.UP, ZATOKA_H), ZATOKA + Vector3(0, .02, 0)); moje.reset_physics_interpolation()

func _zatoka() -> void:   # białe linie miejsca, na którym czeka auto gracza
	var m := StandardMaterial3D.new(); m.albedo_color = Color("e8e6e0"); m.roughness = .8
	var n := Node3D.new(); n.position = ZATOKA; n.rotation.y = ZATOKA_H; add_child(n)
	for q: Array in [[-1.25, 0.0, .1, 4.4], [1.25, 0.0, .1, 4.4], [0.0, -2.2, 2.6, .1]]:
		var b := BoxMesh.new(); b.size = Vector3(q[2], .012, q[3]); b.material = m; var w := MeshInstance3D.new(); w.mesh = b; w.position = Vector3(q[0], .008, q[1]); w.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; w.visibility_range_end = 90; n.add_child(w)

func _miejsca() -> void:
	var L := [["Molo i diabelski młyn", -150, 118, 8], ["Przystań", 142, 74, 6], ["Wieża zegarowa", 55, -14, 6], ["Plaża", -60, 34, 5], ["Wieżowce", 8.6, -212, 6], ["Aleja Palmowa", -275, -161.5, 6], ["Boisko", 275, -212, 8], ["Rynek", 275, -42, 7], ["Park", -275, -297, 8], ["Latarnia na cyplu", 672, 24, 14], ["Jezioro na wzgórzu", -15, -606, 6], ["Napis San Ventura", 0, -440, 8]]
	var gm := StandardMaterial3D.new(); gm.albedo_color = Color("ffc93c"); gm.metallic = .35; gm.roughness = .3; gm.emission_enabled = true; gm.emission = Color("ff9a1c"); gm.emission_energy_multiplier = .55; var gs := _gwiazda()
	for q: Array in L:
		var y := grunt(Vector3(q[1], 120, q[2])); var ok: bool = q[0] in _czk.get("miejsca", []); var p := Vector3(q[1], y, q[2]); var o := MeshInstance3D.new(); o.mesh = gs; o.material_override = gm; o.position = p + Vector3(0, 1.5, 0); o.visible = not ok; o.visibility_range_end = 160; add_child(o); _gw.append(o); miejsca.append({n = q[0], p = p, r = maxf(2.2, 0), ok = ok})

func _gwiazda() -> ArrayMesh:
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); var P := []; for i in 10: var r := .52 if i % 2 == 0 else .23; var a := PI * .5 + i * TAU / 10; P.append(Vector3(cos(a) * r, sin(a) * r, 0))
	for z: float in [.17, -.17]:
		for i in 10: var a: Vector3 = P[i]; var b: Vector3 = P[(i + 1) % 10]; var c := Vector3(0, 0, z); var t := [c, b, a] if z > 0 else [c, a, b]; for v: Vector3 in t: s.add_vertex(v)
	s.generate_normals(); return s.commit()

func grunt(p: Vector3, m := 1 | 2) -> float:
	var r := get_world_3d().direct_space_state.intersect_ray(PhysicsRayQueryParameters3D.create(p, p - Vector3(0, 400, 0), m)); return r.position.y if r else 2.0

# ── zapis i ustawienia ──
func _wczytaj() -> void:
	if FileAccess.file_exists(PLIK): var j = JSON.parse_string(FileAccess.get_file_as_string(PLIK)); if j is Dictionary: _czk = j
	if not _czk.get("ust") is Dictionary: _czk["ust"] = {}
	if not _czk.get("miejsca") is Array: _czk["miejsca"] = []
	for k: String in ust: if _czk.ust.has(k) and (_czk.ust[k] is float or _czk.ust[k] is int): ust[k] = _czk.ust[k] if not ust[k] is int else int(_czk.ust[k])
	kto = str(_czk.get("kto", "h1")); if not kto in BOH: kto = "h1"

func zapisz() -> void:
	if miejsca.is_empty(): return
	_czk = {wersja = 2, kto = kto, ust = ust, z = zaj.do_zapisu(), miejsca = miejsca.filter(func(m): return m.ok).map(func(m): return m.n)}; var f := FileAccess.open(PLIK, FileAccess.WRITE); if f: f.store_string(JSON.stringify(_czk))

func zastosuj() -> void:
	var mob := OS.has_feature("mobile"); poziom = int(ust.grafika) if int(ust.grafika) >= 0 else (1 if mob else 2); var p := poziom; var v := get_viewport()
	var Q: Dictionary = [{s = .62, c = 1024, d = 55.0, m = .55, a = 9, l = 12, st = 8, si = 8, ms = 0}, {s = .8, c = 2048, d = 72.0, m = .62, a = 12, l = 20, st = 11, si = 13, ms = 0}, {s = 1.0, c = 2048 if mob else 4096, d = 170.0, m = 1.0, a = 16, l = 30, st = 14, si = 20, ms = 1}, {s = 1.0, c = 4096, d = 260.0, m = 1.6, a = 22, l = 42, st = 20, si = 30, ms = 2}][p]
	skala = Q.s; v.scaling_3d_scale = skala; v.msaa_3d = [Viewport.MSAA_DISABLED, Viewport.MSAA_2X, Viewport.MSAA_4X][Q.ms]; v.screen_space_aa = Viewport.SCREEN_SPACE_AA_FXAA if p == 1 else Viewport.SCREEN_SPACE_AA_DISABLED
	RenderingServer.directional_shadow_atlas_set_size(Q.c, true); sw.slonce.directional_shadow_max_distance = Q.d; sw.slonce.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL if p == 0 else (DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS if p == 1 or mob else DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS); sw.env.glow_enabled = p > 0 and RenderingServer.get_current_rendering_method() != "gl_compatibility"
	var pc := RenderingServer.get_current_rendering_method() == "forward_plus"; sw.env.ssao_enabled = pc and p >= 2; sw.env.ssao_radius = 1.4; sw.env.ssao_intensity = 1.6; sw.env.ssr_enabled = pc and p >= 3; sw.env.ssil_enabled = false
	for n in get_tree().get_nodes_in_group("blisko"): n.visibility_range_end = 165.0 * Q.m
	for n in get_tree().get_nodes_in_group("daleko"): n.visibility_range_begin = 165.0 * Q.m
	for n in get_tree().get_nodes_in_group("ros_bli"): n.visibility_range_end = n.get_meta("g") * Q.m
	for n in get_tree().get_nodes_in_group("ros_dal"): n.visibility_range_begin = n.get_meta("g") * Q.m; n.visibility_range_end = n.get_meta("k") * maxf(.7, Q.m)
	ruch.liczba(int(Q.a * ust.ruch), int(Q.st * minf(1.2, ust.ruch))); ludzie.liczba(int(Q.l * ust.ruch)); stali.liczba(int(Q.si * ust.ruch)); Engine.max_fps = 60 if mob else 0
	for q: Array in [["Otoczenie", ust.g_oto], ["Efekty", ust.g_efe], ["Glosy", ust.g_glo], ["Muzyka", ust.g_muz]]: AudioServer.set_bus_volume_db(AudioServer.get_bus_index(q[0]), linear_to_db(maxf(.0001, q[1] * 1.6)))
	sw.tempo = ust.czas / 60.0; fpsl.visible = ust.fps; hud.uklad()

func imie() -> String:
	for q: Dictionary in Postac.spis().ludzie: if q.id == kto: return q.im
	return ""

func zmien_postac(o: int) -> void: kto = BOH[posmod(BOH.find(kto) + o, BOH.size())]; gracz.kto = kto; gracz.ubierz(zaj.postac()); if auto: auto.posadz(_kierowca())
func _kierowca() -> Postac:
	if auto.kto: auto.kto.queue_free()
	return zaj.postac()

func stan_menu(s: String) -> void:
	stan = s; gramy = s == ""; var st := not s in ["", "start"]; get_tree().paused = st and menu.skad != "start"; tryby()
	if gramy and not hud.dotyk: Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	else: Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	if not gramy: hud.wcis.clear(); hud.palce.clear(); hud.gal = Vector2.ZERO; trabi = false
	if s in LUSTRO and auto == null: gracz.process_mode = PROCESS_MODE_ALWAYS

const LUSTRO := ["postac", "moda", "szafa", "wlosy"]     # ekrany, na których widać bohatera z przodu
func tryby() -> void:   # w środku budynku ulica stoi, żeby telefon miał lżej
	var w := wn.srodek and zaj.film_.is_empty(); for n: Node in [sw, ruch, ludzie, zw, gracz, dz, zaj, wn]: n.process_mode = PROCESS_MODE_PAUSABLE
	if not stan in ["pauza", "ustawienia", "mapa"]: dz.process_mode = PROCESS_MODE_ALWAYS
	if w: for n: Node in [ruch, ludzie, zw]: n.process_mode = PROCESS_MODE_DISABLED

func zaslon(on: bool) -> void:
	zasl.visible = true; var t := create_tween(); t.tween_property(zasl, "color:a", 1.0 if on else 0.0, .22); await t.finished; if not on: zasl.visible = false

func graj() -> void:
	menu.otworz(""); zaj.po_sklepie(); if not _czk.has("kto"): zapisz()
	if hud.miejsce == "": hud.nowe_miejsce("San Ventura")

func pora(h: float, deszcz := false) -> void:
	sw.mokro = 1.0 if deszcz else 0.0; get_tree().root.set_meta("mokro", sw.mokro); sw.ustaw(h, true)

func na_start() -> void:
	if wn.srodek: wn._sprzataj()
	if not siedze.is_empty(): wstan()
	if gracz.row: zaj.z_roweru()
	if auto: _wysiadl(true)
	gracz.global_position = START; gracz.velocity = Vector3.ZERO; gracz.st = "norm"; gracz.reset_physics_interpolation(); kam_yaw = 1.85; _moje_na_start(); _kp = Vector3.ZERO

# ── pytania innych skryptów ──
func srodek() -> Vector3:
	if zaj.film_.has("p"): return zaj.film_.p
	return auto.global_position if auto else (gracz.global_position if gramy or stan != "start" else Vector3(kam.global_position.x, 2, minf(kam.global_position.z, 10)))
func kierunek() -> float: var b := auto.global_basis.z if auto else Vector3(sin(gracz.h), 0, cos(gracz.h)); return atan2(-b.x, -b.z)
func widzi(p: Vector3) -> bool: return kam.global_position.distance_to(p) < 190 and kam.is_position_in_frustum(p + Vector3(0, 1, 0))
func w_miescie(p: Vector3) -> bool: return Teren.miasto(p.x, p.z) > .6
func woda(p: Vector3) -> float: var j: Array = sw.dane.jezioro; return j[1] if Vector2(p.x - j[0], p.z - j[2]).length() < j[3] else 0.0
func od_drogi(p: Vector3) -> float:
	var d := 1e9; for s: Dictionary in ruch.seg: if s.P.size() > 2: for q: Vector3 in s.P: d = minf(d, Vector2(q.x - p.x, q.z - p.z).length_squared())
	return sqrt(d)
func powiedz(t: String, k := Color.WHITE) -> void: if t != "": hud.powiedz(t, k)
func stuk(p: Vector3, s: float) -> void: dz.graj("stuk" if s > .6 else "stuk_maly", p, lerpf(-12, 2, clampf(s, 0, 1)))

func przeszkody(a: Auto) -> Array:   # inne auta i ludzie na jezdni widziani przez kierowcę
	var k := Engine.get_physics_frames()
	if k != _prk:
		_prk = k; _pr.clear()
		for b: Auto in ruch.auta: _pr.append([b.global_position, b.opis.mx[2], b.opis.mx[0], b.global_basis.z, b.global_basis.z * b.v if b.freeze else b.linear_velocity, b])
		for b: Auto in ruch.stojace + zaj.spec: if not b.zaparkowane: _pr.append([b.global_position, b.opis.mx[2], b.opis.mx[0], b.global_basis.z, b.linear_velocity, b])
		if moje and not moje.zaparkowane or auto == moje and moje: _pr.append([moje.global_position, moje.opis.mx[2], moje.opis.mx[0], moje.global_basis.z, moje.linear_velocity, moje])
		for o: Dictionary in ludzie.os_:
			if o.p.y < -5 or o.os < 0 and o.st != "leci" and o.st != "skok": continue
			var k2: Vector3 = ludzie.dokad(o)   # przed idącym po pasach kierowca zwalnia wcześniej
			if k2 == Vector3.ZERO: _pr.append([o.p, .5, .75, Vector3.BACK, Vector3.ZERO, null])
			else: _pr.append([o.p + k2 * 1.7, 2.3, .6, k2, Vector3.ZERO, null])
		if auto == null: _pr.append([gracz.global_position, .6, .8, Vector3.BACK, Vector3.ZERO, null])
	var f := a.global_basis.z; var r := f.cross(Vector3.UP); var W := []
	for q: Array in _pr:
		if q[5] == a or q[0].distance_squared_to(a.global_position) > 1100: continue
		var c := absf(f.dot(q[3])); var s := absf(r.dot(q[3])); W.append([q[0], q[1] * c + q[2] * s, q[4].dot(f), q[1] * s + q[2] * c, q[5]])
	return W

# ── sterowanie ──
func przycisk(id: String) -> void:
	match id:
		"pauza": menu.otworz("pauza")
		"skok": gracz.skocz = true
		"wsiadz": wsiadz()
		"wysiadz": wysiadz()
		"kamera":
			var n := 0
			for i in ODL.size(): if ODL[i][1] > kam_odl + .06: n = i; break
			kam_odl = ODL[n][1]; _wol = 9; hud.powiedz("Kamera: %s" % ODL[n][0])
		"postaw": _postaw_auto()
		"akcja": wykonaj()
		"radio": stacja = wrapi(stacja + 1, -1, 3); hud.powiedz("Radio: %s" % (Dzwiek.STACJE[stacja][1] if stacja >= 0 else "wyłączone"))

func _unhandled_input(e: InputEvent) -> void:
	if not gramy: return
	if e is InputEventMouseMotion and e.device != InputEvent.DEVICE_ID_EMULATION and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED: hud.kam += e.relative * .8
	elif e is InputEventMouseButton and e.pressed and e.device != InputEvent.DEVICE_ID_EMULATION:
		if e.button_index == MOUSE_BUTTON_WHEEL_UP: kam_odl = maxf(.55, kam_odl * .92)
		elif e.button_index == MOUSE_BUTTON_WHEEL_DOWN: kam_odl = minf(2.8, kam_odl * 1.08)
		elif not hud.dotyk: Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	elif e is InputEventKey and e.pressed and not e.echo:
		match e.physical_keycode:
			KEY_E, KEY_ENTER:
				if auto: wysiadz()
				elif blisko: wsiadz()
				else: wykonaj()
			KEY_F: wykonaj()
			KEY_T: if auto: przycisk("radio")
			KEY_SPACE: gracz.skocz = auto == null
			KEY_M: menu.otworz("mapa"); get_viewport().set_input_as_handled()
			KEY_R: if lezy_auto: _postaw_auto()
			KEY_V, KEY_C: przycisk("kamera")
			KEY_P: menu.otworz("pauza")
	elif e is InputEventJoypadButton and e.pressed:
		match e.button_index:
			JOY_BUTTON_A: gracz.skocz = auto == null
			JOY_BUTTON_Y: przycisk("wysiadz" if auto else ("wsiadz" if blisko else "akcja"))
			JOY_BUTTON_B: if auto == null: wykonaj()
			JOY_BUTTON_DPAD_RIGHT: if auto: przycisk("radio")
			JOY_BUTTON_START: menu.otworz("pauza")
			JOY_BUTTON_BACK: menu.otworz("mapa")

func k(a: int, b := 0) -> float: return 1.0 if Input.is_physical_key_pressed(a) or (b and Input.is_physical_key_pressed(b)) else 0.0

func _steruj() -> void:
	var W: Dictionary = hud.wcis; var js := Vector2(Input.get_joy_axis(0, JOY_AXIS_LEFT_X), Input.get_joy_axis(0, JOY_AXIS_LEFT_Y)); if js.length() < .2: js = Vector2.ZERO
	if auto:
		auto.skret = clampf(k(KEY_A, KEY_LEFT) - k(KEY_D, KEY_RIGHT) + (1.0 if W.has("lewo") else 0.0) - (1.0 if W.has("prawo") else 0.0) - js.x - hud.gal.x, -1, 1)
		auto.gaz = clampf(k(KEY_W, KEY_UP) - k(KEY_S, KEY_DOWN) + (1.0 if W.has("gaz") else 0.0) - (1.0 if W.has("hamulec") else 0.0) + Input.get_joy_axis(0, JOY_AXIS_TRIGGER_RIGHT) - Input.get_joy_axis(0, JOY_AXIS_TRIGGER_LEFT), -1, 1)
		auto.reczny = Input.is_physical_key_pressed(KEY_SPACE) or W.has("reczny") or Input.is_joy_button_pressed(0, JOY_BUTTON_B); trabi = Input.is_physical_key_pressed(KEY_H) or W.has("klakson")
	else:
		var v: Vector2 = hud.gal + js + Vector2(k(KEY_D, KEY_RIGHT) - k(KEY_A, KEY_LEFT), k(KEY_S, KEY_DOWN) - k(KEY_W, KEY_UP)); v = v.limit_length(1.0); gracz.chce = Vector3(v.x, 0, v.y).rotated(Vector3.UP, kam_yaw); var sp: bool = Input.is_physical_key_pressed(KEY_SHIFT) or W.has("bieg") or Input.is_joy_button_pressed(0, JOY_BUTTON_X); trabi = false
		if energia <= 0: _zad = true
		elif energia > 22 or not sp: _zad = false
		gracz.bieg = sp and not _zad
		if not siedze.is_empty() and not zajety:
			_wst = _wst + 1.0 / 60.0 if v.length() > .5 else 0.0; if _wst > .25 and siedze.typ == "": wstan()
			return
		if not zaj.film_.is_empty(): gracz.chce = Vector3.ZERO; return
		if W.has("bieg") and v.length() < .1: gracz.chce = Vector3(sin(gracz.h), 0, cos(gracz.h))

# ── siadanie, leżenie i rzeczy do zrobienia w danym miejscu ──
var _wst := 0.0
func siad() -> bool:
	if zajety or gracz.st != "norm" or gracz.row or auto or gracz.plynie: return false
	siedze = {typ = "", wr = gracz.global_position}; gracz.st = "siedzi"; gracz.velocity = Vector3.ZERO; gracz.collision_layer = 0; gracz.collision_mask = 0; _wst = -.4; return true
func usiadz(p: Vector3, h: float, w: float) -> void:
	if not siad(): return
	gracz.global_position = p; gracz.h = h; gracz.p.posadz(Vector3.ZERO, h, w); gracz.reset_physics_interpolation()
func poloz(p: Vector3, h: float) -> void:
	if not siad(): return
	gracz.global_position = p; gracz.h = h; gracz.p.rotation = Vector3(0, h, 0); gracz.p.pochyl = 1.0; gracz.p.graj("lezy"); gracz.reset_physics_interpolation()
func wstan(gdzie = null) -> void:
	if siedze.is_empty() or zajety: return
	var w: Vector3 = siedze.wr; siedze = {}; var c := gracz.global_position + Vector3(sin(gracz.h), 0, cos(gracz.h)) * .75; c.y = w.y if absf(w.y - c.y) < 1.2 else c.y; if gdzie != null: w = gdzie
	elif _wolne(c, moje): w = c; w.y = maxf(grunt(c + Vector3(0, .9, 0)), c.y - .7)
	gracz.p.pochyl = 0.0; gracz.global_position = w + Vector3(0, .03, 0); gracz.p.transform = Transform3D(Basis(Vector3.UP, gracz.h), Vector3.ZERO); gracz.st = "norm"; gracz.p.graj("stoi", 1, .2); gracz.collision_layer = 8; gracz.collision_mask = 7; gracz.velocity = Vector3.ZERO; gracz.reset_physics_interpolation()

func _licz_akcje() -> void:
	akcja = {}; if zajety or not gramy: return
	if not zaj.film_.is_empty(): akcja = {t = "Pomiń film", op = "", ik = "cofnij", d = 0.0, f = zaj.film_koniec}
	elif not siedze.is_empty(): akcja = {t = "Wysiądź" if siedze.typ == "mlyn" else "Wstań", op = "", ik = "cofnij", d = 0.0, f = zaj.mlyn_koniec if siedze.typ == "mlyn" else wstan}
	elif auto: akcja = zaj.akcja_auto()
	elif gracz.st != "norm": return
	elif wn.srodek: akcja = wn.akcja()
	else:
		var nd := 99.0; var L := [zaj.akcja()]; if gracz.row == null and not gracz.plynie: L.append(wn.akcja_miasto()); L.append(zw.akcja())
		for q: Dictionary in L: if q.size() and q.d < nd: nd = q.d; akcja = q

func wykonaj() -> void: _licz_akcje(); if akcja.size(): var f: Callable = akcja.f; akcja = {}; f.call()

func nowe_moje() -> void:   # wybrane auto czeka na najbliższym miejscu postojowym
	var p := gracz.global_position; if p.y > 700: p = wn.prog(wn._dr)
	var L: Array = sw.dane.parking.duplicate(); L.sort_custom(func(a, b): return Vector2(a[0] - p.x, a[2] - p.z).length_squared() < Vector2(b[0] - p.x, b[2] - p.z).length_squared()); if moje: moje.queue_free()
	moje = Auto.new(zaj.auto_r, Color(zaj.auto_k)); add_child(moje); moje.freeze = true; moje.zaparkowane = true
	for q: Array in L:
		var c := Vector3(q[0], q[1] + .02, q[2]); if not (ruch.stojace + zaj.spec + ruch.auta).all(func(a): return a.global_position.distance_squared_to(c) > 40): continue
		moje.global_transform = Transform3D(Basis(Vector3.UP, q[3]), c); break
	moje.reset_physics_interpolation()

# ── wsiadanie i wysiadanie ──
var _zad := false
func _odl_auta(a: Auto) -> float: var l := a.global_transform.affine_inverse() * gracz.global_position; var m: Array = a.opis.mx; return Vector2(maxf(0, absf(l.x) - m[0]), maxf(0, absf(l.z) - m[2])).length()

func _szukaj() -> void:
	blisko = null; if auto or zajety or gracz.st != "norm" or gracz.plynie or gracz.row or wn.srodek: return
	var nd := 1.7; var L: Array = ruch.stojace + zaj.spec; if moje: L.append(moje)
	for a: Auto in L:
		if a.global_position.distance_squared_to(gracz.global_position) > 60 or a.global_basis.y.y < .6 or a.linear_velocity.length() > 2: continue
		var d := _odl_auta(a); if d < nd: nd = d; blisko = a

func _wolne(p: Vector3, a: Auto) -> bool:
	var s := CapsuleShape3D.new(); s.radius = .3; s.height = 1.4; var q := PhysicsShapeQueryParameters3D.new(); q.shape = s; q.transform.origin = p + Vector3(0, 1.05, 0); q.collision_mask = 1 | 4; q.exclude = [a.get_rid(), gracz.get_rid()]; return get_world_3d().direct_space_state.intersect_shape(q, 1).is_empty()

func _drzwi(a: Auto, bok: float, otw: bool) -> void:
	for d in a.drzwi: if signf(d.position.x) == bok: var t := create_tween(); t.tween_property(d, "rotation:y", -1.05 * bok if otw else 0.0, .28).set_trans(Tween.TRANS_SINE); dz.graj("drzwi", a.global_position, -6 if not otw else -13)

func wsiadz() -> void:
	if blisko == null or zajety: return
	var a := blisko; zajety = true; blisko = null; gracz.st = "zajety"; gracz.velocity = Vector3.ZERO; gracz.collision_layer = 0; gracz.collision_mask = 0; a.przejmij(true); a.reczny = true; a.gaz = 0
	var l := a.global_transform.affine_inverse() * gracz.global_position; var bok := 1.0 if l.x >= -.3 else -1.0; if not _wolne(a.wejscie(bok), a): bok = -bok
	var c := a.wejscie(bok); c.y = grunt(c + Vector3(0, 1.5, 0)); var pr := [gracz.global_position]; if signf(l.x) != bok or absf(l.z) > a.opis.mx[2] - .2: var rog := Vector3(bok * (a.opis.mx[0] + .6), 0, signf(l.z) * (a.opis.mx[2] + .5)); if signf(l.x) != bok: pr.append(a.global_transform * Vector3(signf(l.x) * (a.opis.mx[0] + .6), 0, rog.z)); 
	if pr.size() > 1 or absf(l.z) > a.opis.mx[2]: pr.append(a.global_transform * Vector3(bok * (a.opis.mx[0] + .6), 0, signf(l.z) * (a.opis.mx[2] + .5)))
	pr.append(c); for i in range(1, pr.size()):
		var A: Vector3 = pr[i - 1]; var C: Vector3 = pr[i]; C.y = c.y; var r := C - A; r.y = 0; var cz := r.length() / 4.2; if cz < .03: continue
		gracz.p.idz(3.4); var h0 := gracz.h; var h1 := atan2(r.x, r.z); var tw := create_tween(); tw.tween_method(func(t: float): gracz.global_position = A.lerp(C, t); gracz.h = lerp_angle(h0, h1, minf(1, t * cz / .15 + .1)); gracz.p.rotation.y = gracz.h, 0.0, 1.0, cz); await tw.finished
	gracz.p.graj("stoi"); gracz.h = a.global_rotation.y - PI * .5 * bok; gracz.p.rotation.y = gracz.h; _drzwi(a, bok, true); await get_tree().create_timer(.3).timeout
	var A2 := gracz.global_position; var B2 := a.global_transform * Vector3(bok * .75, .25, a.fotel().z); gracz.p.graj("siedzi", 1, .22); var t2 := create_tween(); t2.tween_method(func(t: float): gracz.global_position = A2.lerp(B2, t), 0.0, 1.0, .22); await t2.finished
	gracz.visible = false; auto = a; a.posadz(zaj.postac()); zaj.licz("jazdy", a.rodz); _drzwi(a, bok, false); dz.graj("rozrusznik", null, -8); dz.bieg = 0; zajety = false; _wol = 9; _kp = Vector3.ZERO if false else _kp
	if not a.uderzenie.is_connected(_uderzyl): a.uderzenie.connect(_uderzyl)
	if hud.dotyk == false: hud.podp = maxf(hud.podp, 14)

func wysiadz() -> void:
	if auto == null or zajety: return
	if absf(auto.v) > 4.5: powiedz("Najpierw zwolnij."); return
	if auto is Lodz: zaj.z_lodzi(); return
	_wysiadl(false)

# Zderzenia gracza wracają dopiero, gdy stoi już obok auta. Włączone od razu przeciągają go przez karoserię i przewracają auto.
func _twardy() -> void:
	await get_tree().physics_frame; await get_tree().physics_frame; await get_tree().physics_frame
	if auto == null and gracz.st != "zajety": gracz.collision_layer = 8; gracz.collision_mask = 7

func _wysiadl(natychmiast: bool) -> void:
	if auto is Lodz: zaj.z_lodzi(); return
	var a := auto; zajety = true; a.gaz = 0; a.reczny = true; a.skret = 0; trabi = false; var bok := 1.0
	for b: float in [1.0, -1.0]: if _wolne(a.wejscie(b), a): bok = b; break
	var c := a.wejscie(bok); if not _wolne(c, a): c = a.global_transform * Vector3(0, .1, -a.opis.mx[2] - .8)
	c.y = grunt(c + Vector3(0, 1.6, 0)) + .03
	if not natychmiast: _drzwi(a, bok, true); await get_tree().create_timer(.3).timeout
	if a.kto: a.kto.queue_free(); a.kto = null
	auto = null; gracz.global_position = c; gracz.h = a.global_rotation.y + PI * .5 * bok; gracz.p.rotation.y = gracz.h; gracz.visible = true; _twardy(); gracz.velocity = Vector3.ZERO; gracz.st = "norm"; gracz.p.graj("stoi", 1, 0); gracz.reset_physics_interpolation()
	if not natychmiast: await get_tree().create_timer(.25).timeout; _drzwi(a, bok, false); await get_tree().create_timer(.3).timeout
	a.przejmij(false); if a != moje and not a in ruch.stojace and not a in zaj.spec: ruch.stojace.append(a)
	zajety = false

func _uderzyl(s: float, _w: Node) -> void: stuk(auto.global_position if auto else srodek(), clampf(s / 9.0, .15, 1.0)); if ust.drgania and hud.dotyk and s > 4: Input.vibrate_handheld(40)

func _na_droge() -> void:   # ratunek, gdyby auto wypadło poza świat
	var naj := 1e9; var q: Array = []
	for i in ruch.seg.size(): for d in range(6, int(ruch.seg[i].dl) - 6, 8): var c := ruch.pkt(i, 1, 0, d); var o: float = c[0].distance_squared_to(auto.global_position); if o < naj: naj = o; q = c
	auto.linear_velocity = Vector3.ZERO; auto.angular_velocity = Vector3.ZERO; auto.global_transform = Transform3D(Basis.looking_at(-q[1], Vector3.UP), q[0] + Vector3(0, .3, 0)); auto.reset_physics_interpolation()

func _postaw_auto() -> void:
	if auto == null: return
	var p := auto.global_position; var y := auto.global_rotation.y; auto.linear_velocity = Vector3.ZERO; auto.angular_velocity = Vector3.ZERO; auto.global_transform = Transform3D(Basis(Vector3.UP, y), Vector3(p.x, grunt(p + Vector3(0, 2, 0)) + .2, p.z)); auto.reset_physics_interpolation(); lezy_auto = false; _lez = 0

# ── co klatkę ──
func _physics_process(dt: float) -> void:
	if miejsca.is_empty() or get_tree().paused: return
	if gramy and not zajety: _steruj()
	elif not gramy: gracz.chce = Vector3.ZERO; if auto: auto.gaz = 0; auto.reczny = true
	if auto:
		gracz.global_position = auto.global_position; _lez = _lez + dt if auto.global_basis.y.y < .45 and auto.linear_velocity.length() < 2.5 or auto.na_ziemi == 0 and auto.linear_velocity.length() < .8 else 0.0; lezy_auto = _lez > 1.0
		if auto is Lodz: _woda = 0
		elif auto.global_position.y < woda(auto.global_position) - .55: _woda += dt; auto.linear_velocity *= pow(.12, dt)
		else: _woda = 0
		if _woda > .9: _utopil()
		elif not auto is Lodz and auto.global_position.y < grunt(auto.global_position + Vector3(0, 60, 0), 2) - 4: _na_droge()
		if auto and ust.przepisy and not auto is Lodz: _przepisy()
	elif wn.srodek: lezy_auto = false
	else: lezy_auto = false; _granice(); if gracz.st == "norm" and gramy: _potracenie()
	var pr := auto == null and gracz.bieg and gracz.velocity.length() > 4.5; energia = clampf(energia - dt * (3.6 if gracz.row else 5.5) if pr else energia + dt * (9.0 if gracz.velocity.length() < 2.5 else 5.0), 0, zaj.kond)
	_t += dt; if _t < .12: return
	_t = 0; _szukaj(); _licz_akcje(); var p := srodek(); if not gramy or wn.srodek or not zaj.film_.is_empty(): return
	for i in miejsca.size():
		var m := miejsca[i]; if m.ok: continue
		if Vector2(m.p.x - p.x, m.p.z - p.z).length() < (3.4 if auto else 2.0) and absf(m.p.y - p.y) < 4: m.ok = true; _gw[i].visible = false; dz.graj("odkrycie", null, -3); var n: int = miejsca.filter(func(q): return q.ok).size(); hud.nowe_miejsce(m.n); hud.powiedz("Odkryte miejsce: %s. Masz %d z %d gwiazdek." % [m.n, n, miejsca.size()] if n < miejsca.size() else "Znasz już całe San Ventura! Masz wszystkie gwiazdki.", Color("ffc65a")); zaj.daj(50, "nowe miejsce"); zapisz()
	var d := dzielnica(p); if d != _dziel: _dziel = d; hud.nowe_miejsce(d)

func dzielnica(p: Vector3) -> String:
	if p.z > 14 and p.y < 12 and (p.z > Teren.brzeg(p.x) + 14 and absf(p.x + 150) > 30 and not (p.x > 78 and p.x < 206 and p.z < 125)): return "Zatoka"
	if Vector2(p.x - 260, p.z + 396).length() < 42: return "Farma Wita"
	if Vector2(p.x - 62, p.z + 590).length() < 34: return "Pole namiotowe"
	if p.z > 14 and absf(p.x) < 345 and p.y < 12: return "Molo" if absf(p.x + 150) < 32 and p.z > 50 else ("Przystań" if p.x > 78 and p.x < 206 and p.z > 52 else "Plaża")
	if w_miescie(p): return "Promenada" if p.z > -13 else ("Willowe Wzgórze" if p.x < -110 else ("Śródmieście" if p.z < -170 and p.x < 220 else ("Osiedle Wschodnie" if p.x > 220 else "Stare Miasto")))
	return "Wzgórza" if p.z < -345 else ("Cypel" if p.x > 0 else "Zachodnie Klify")

func _granice() -> void:
	var p := gracz.global_position; var q := Vector3(clampf(p.x, -870, 870), p.y, clampf(p.z, -870, 430)); if q != p: gracz.global_position = q; powiedz("Dalej jest już tylko horyzont. Wracajmy do miasta.")
	if p.y < -25: gracz.global_position = START; gracz.velocity = Vector3.ZERO; gracz.reset_physics_interpolation()

func _utopil() -> void:
	var a := auto; _woda = 0; powiedz("Auto wpadło do wody! Płyń do brzegu."); dz.graj("plusk"); if a.kto: a.kto.queue_free(); a.kto = null
	auto = null; gracz.add_collision_exception_with(a); var bk := a.global_basis.x; bk.y = 0; gracz.global_position = a.global_position + bk.normalized() * (a.opis.mx[0] + .7); gracz.global_position.y = maxf(woda(a.global_position) - 1.0, grunt(gracz.global_position + Vector3(0, 3, 0)) + .05); gracz.visible = true; _twardy(); gracz.st = "norm"; gracz.velocity = Vector3.ZERO; gracz.reset_physics_interpolation(); a.przejmij(false); await get_tree().create_timer(6.0).timeout
	gracz.remove_collision_exception_with(a)
	if a == moje: _moje_na_start(); powiedz("Laweta odstawiła twoje auto na promenadę.")
	elif a in zaj.spec: a.freeze = true; a.zaparkowane = true; a.v = 0; a.global_transform = a.get_meta("dom"); a.reset_physics_interpolation()
	else: a.freeze = true; ruch._parkuj(a)

func _potracenie() -> void:
	var p := gracz.global_position
	for a: Auto in ruch.auta:
		if a.v < 2.0 and a.freeze: continue
		var l := a.global_transform.affine_inverse() * p; if absf(l.x) < a.opis.mx[0] + .3 and absf(l.z) < a.opis.mx[2] + .4 and absf(l.y) < 1.6:
			var v: Vector3 = a.global_basis.z * a.v if a.freeze else a.linear_velocity; if v.length() < 2: continue
			gracz.przewroc(v.normalized() * minf(v.length() * .7, 7) + a.global_basis.x * signf(l.x) * 1.6 + Vector3(0, 3.0, 0)); stuk(p, .5); powiedz("Uważaj na auta! Przechodź na zielonym."); return

var _cz := {}
func _przepisy() -> void:   # krótka podpowiedź po wjeździe na czerwonym
	var p := auto.global_position; var f := auto.global_basis.z; if auto.v < 2 or not w_miescie(p): return
	for s: Dictionary in sw.syg:
		var w: Array = sw.dane.wezly[s.w]; var dx: float = p.x - w[0]; var dz_: float = p.z - w[2]; var os := 0 if absf(f.z) > absf(f.x) else 1; var od: float = absf(dz_) - w[4] if os == 0 else absf(dx) - w[3]; var bok: float = absf(dx) - w[3] if os == 0 else absf(dz_) - w[4]
		var klucz: int = s.w; var przed: bool = bok < 0 and od > 0 and od < 14 and (dz_ * f.z if os == 0 else dx * f.x) < 0
		if przed: _cz[klucz] = os
		elif bok < 0 and od < -.5 and _cz.has(klucz):
			if sw.stan(s, _cz[klucz]) == 0: powiedz("Czerwone światło! Na czerwonym stajemy przed linią.")
			_cz.erase(klucz)

func _process(dt: float) -> void:
	for o in _gw: if o.visible: o.rotation.y += dt * 1.6
	_kamera(minf(dt, .05)); _odslon(); _fpn += 1; _fps += dt
	if _fps > 2.5:
		var f := _fpn / _fps; _fpn = 0; _fps = 0; if ust.fps: fpsl.text = "%d kl./s, obraz %d%%" % [int(f), int(get_viewport().scaling_3d_scale * 100)]
		if OS.has_feature("mobile") and gramy: var v := get_viewport(); v.scaling_3d_scale = clampf(v.scaling_3d_scale + (-.07 if f < 32 else (.04 if f > 54 else 0.0)), .5, skala)

var _skryte: Array = []
func _odslon() -> void:   # kto stanie tuż przed obiektywem, nie zasłania widoku
	var c := kam.global_position; var f := -kam.global_basis.z; var ce := Vector2(f.x, f.z).normalized(); var zas := maxf(1.1, _kd * .55); var pol := _kd > 2.0
	var bl := func(w: Node3D) -> bool:
		var p := w.global_position; if c.y - p.y < -.4 or c.y - p.y > 3.2: return false
		var d := Vector2(p.x - c.x, p.z - c.z); if d.length() < 1.1: return true
		var z := d.dot(ce); return pol and z > 0 and z < zas and absf(d.dot(ce.orthogonal())) < .42
	for w in _skryte.duplicate():
		if not is_instance_valid(w): _skryte.erase(w)
		elif not bl.call(w):
			w.visible = w.global_position.y > -5; _skryte.erase(w)
	if wn.srodek or not zaj.film_.is_empty(): return
	for o: Dictionary in ludzie.os_: if o.w.visible and bl.call(o.w): o.w.visible = false; _skryte.append(o.w)
	for o: Dictionary in stali.M: if o.w and o.w.visible and bl.call(o.w): o.w.visible = false; _skryte.append(o.w)

func _kamera(dt: float) -> void:
	var c := kam; _wol += dt
	if not zaj.film_.is_empty(): zaj.film_kam(dt, c); return
	if stan == "start" or (stan == "ustawienia" and menu.skad == "start"):
		var t := sw.czas * .02; c.fov = 50; var o := Vector3(-120 + sin(t) * 150, 26 + sin(t * 1.7) * 6, 96 + cos(t * .9) * 16); c.global_position = o if _kp == Vector3.ZERO or stan == "start" else o; c.look_at(Vector3(-10 + sin(t) * 60, 24, -150)); _kp = Vector3.ZERO; return
	if stan in LUSTRO and auto == null:
		var g := gracz.global_position; var p := g + Vector3(0, 1.15, 0); var od := Vector3(sin(gracz.h), 0, cos(gracz.h)).rotated(Vector3.UP, .35); var pn := get_viewport().get_visible_rect().size.y > get_viewport().get_visible_rect().size.x; c.fov = 60 if pn else 42; var qs := PhysicsRayQueryParameters3D.create(p, p + od * 3.9, 1 | 2); var tr := get_world_3d().direct_space_state.intersect_ray(qs); var ol := 3.6 if not tr else maxf(1.2, p.distance_to(tr.position) - .3); if ol < 3: c.fov += 14
		c.global_position = c.global_position.lerp(p + od * ol + Vector3(0, .25, 0), 1.0 if _kp == Vector3.ZERO or _wol > 90 else minf(1, dt * 5)); _kp = c.global_position; c.look_at(p + (Vector3(0, -.75, 0) if pn else od.cross(Vector3.UP) * (.95 if ol > 3 else .6))); return
	var r := hud.kam * .0042 * float(ust.czul); hud.kam = Vector2.ZERO; var jr := Vector2(Input.get_joy_axis(0, JOY_AXIS_RIGHT_X), Input.get_joy_axis(0, JOY_AXIS_RIGHT_Y)); if jr.length() > .2: r += jr * dt * 2.6
	if gramy and r.length() > .0005: kam_yaw -= r.x; kam_pit = clampf(kam_pit - r.y, -1.2, .5); _wol = 0
	if hud.szczypta != 0: kam_odl = clampf(kam_odl * exp(-hud.szczypta * .0036), .55, 2.8); hud.szczypta = 0; _wol = minf(_wol, 0)
	_odl = lerpf(_odl, kam_odl, minf(1, dt * 7)); pion = get_viewport().get_visible_rect().size.y > get_viewport().get_visible_rect().size.x; var spok := -.1 if pion else -.15
	var cel: Vector3; var odl: float; var fov := 74.0 if pion else 63.0
	if auto:
		cel = auto.get_global_transform_interpolated().origin + Vector3(0, auto.opis.mx[1] * .5 + .85, 0); odl = (4.9 + float(auto.opis.mx[2]) * 1.25) * _odl * (1.22 if pion else 1.0); var v := auto.linear_velocity; v.y = 0; var f := auto.global_basis.z; var kr := f if v.length() < 3 or auto.v < 0 else v.normalized().slerp(f, .35) if v.normalized().dot(f) > -.5 else f
		if _wol > 1.2: var u := clampf((_wol - 1.2) * .8, 0, 1); kam_yaw = lerp_angle(kam_yaw, atan2(-kr.x, -kr.z), minf(1, dt * lerpf(1.7, 3.8, clampf(v.length() / 18, 0, 1)) * u)); kam_pit = lerpf(kam_pit, spok - .04 - .05 * clampf(_odl - 1.0, 0, 1.5) + asin(clampf(f.y, -.5, .5)) * .6, minf(1, dt * 1.8 * u))
		fov = lerpf(fov, fov + 15, clampf(v.length() / 48, 0, 1))
	else:
		cel = gracz.get_global_transform_interpolated().origin + Vector3(0, .9 if gracz.st == "leci" else (1.25 if gracz.plynie else (1.8 if pion else 1.62)), 0); odl = (6.1 if pion else 5.0) * _odl; if wn.srodek: odl = minf(odl, 5.2 if pion else 4.1)
		# kamera sama płynie za plecy idącego; gdy bohater biegnie w stronę kamery, zostaje na miejscu
		var gv := Vector2(gracz.velocity.x, gracz.velocity.z).length()
		if ust.za_plecy and _wol > .7 and gv > .8 and gracz.st == "norm" and gramy:
			var u := clampf((_wol - .7) * 1.2, 0, 1); var da := wrapf(gracz.h + PI - kam_yaw, -PI, PI); kam_yaw += sin(da) * dt * u * lerpf(.9, 2.3, clampf(gv / 6.5, 0, 1)); kam_pit = lerpf(kam_pit, spok - .05 * clampf(_odl - 1.0, 0, 1.5), minf(1, dt * .9 * u))
		if gracz.bieg and gv > 5: fov += 5
	if _kp == Vector3.ZERO: _kp = cel; _kd = odl
	_kp.x = cel.x; _kp.z = cel.z; _kp.y = lerpf(_kp.y, cel.y, minf(1, dt * 14)); if absf(_kp.y - cel.y) > 2: _kp.y = cel.y
	var b := Basis.from_euler(Vector3(kam_pit, kam_yaw, 0)); var kier := b.z; var bok := b.x * (.3 if auto == null and _odl < 1.3 and not pion else 0.0); var A := _kp + bok; var q := PhysicsShapeQueryParameters3D.new(); var ku := SphereShape3D.new(); ku.radius = .22; q.shape = ku; q.transform.origin = A; q.motion = kier * odl; q.collision_mask = 2 if siedze.get("typ") == "mlyn" else 1 | 2; if wn.srodek and wn.front: q.exclude = [wn.front.get_rid()]
	var m := get_world_3d().direct_space_state.cast_motion(q); var dd := maxf(.5, odl * m[0]); _kd = dd if dd < _kd else lerpf(_kd, dd, minf(1, dt * 4)); var poz := A + kier * _kd
	var wo := woda(poz); if poz.y < wo + .25: poz.y = wo + .25
	c.fov = lerpf(c.fov, fov, minf(1, dt * 3)); c.global_transform = Transform3D(b, poz); gracz.p.visible = _kd > .9 or auto != null
