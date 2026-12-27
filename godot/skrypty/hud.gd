# Ekran gry: dotyk (gałka z prawej, przyciski z lewej; w aucie strzałki z lewej, gaz i hamulec z prawej), napisy z lewej u góry, mapka z prawej
class_name Hud
extends Control

const GR := Color(.055, .1, .19)
const KO := Color("ff7a45")
const ZL := Color("ffc65a")
var gra: Node
var ik := {}
var fb: Font = load("res://czcionki/BebasNeue-Regular.ttf")
var ft: Font = grube()
var dotyk := false
var palce := {}           # palec -> {co, od, teraz}
var gal := Vector2.ZERO
var gal_s := Vector2.ZERO
var wcis := {}
var kam := Vector2.ZERO   # przesunięcie kamery z palca
var szczypta := 0.0
var B := {}               # id -> [środek, promień, ikona, podpis]
var napisy: Array = []    # [tekst, czas, kolor]
var miejsce := ""
var _mt := 0.0
var mapka := ColorRect.new()
var mm := ShaderMaterial.new()
var ml := 0.0
var mr := 0.0
var podp := 0.0
var _uk := ""
var mt := 0.0              # wcięcie u góry w pionie (aparat telefonu)
var pion := false
var kie_s := Vector2.ZERO   # środek poziomej gałki kierowania
var kasa_b := 0.0           # błysk po zmianie pieniędzy
var _kasa := 0.0
var wielki := ""            # duży napis na środku: odliczanie, GOL, KOSZ
var _wt := 0.0
var film := ""              # podpis pod filmem w kinie
var _fl := 0.0

static func grube() -> Font: return load("res://czcionki/Grandstander-Gruby.ttf")

func _ready() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE; dotyk = DisplayServer.is_touchscreen_available() or OS.has_feature("mobile"); podp = 0.0 if dotyk else 26.0
	for n in ["bieg", "skok", "wsiadz", "wysiadz", "gaz", "hamulec", "reczny", "klakson", "kamera", "lewo", "prawo", "pauza", "mapa", "postaw", "gwiazda", "auto", "strzalka", "drzwi", "reka", "rower", "lodz", "moneta", "paczka", "lapa", "radio", "cel", "kosz", "medal", "muszla", "krzeslo", "pomoc", "plecak", "cofnij", "radar", "kogut", "gada"]: ik[n] = load("res://ikony/%s.svg" % n)
	mm.shader = load("res://shadery/mapka.gdshader"); mm.set_shader_parameter("mapa", load("res://swiat/mapa.png")); mapka.material = mm; mapka.show_behind_parent = true; mapka.mouse_filter = MOUSE_FILTER_IGNORE; mapka.size = Vector2(176, 176); add_child(mapka)
	get_viewport().size_changed.connect(uklad); uklad.call_deferred()

func uklad() -> void:
	var ek := get_viewport_rect().size; pion = ek.y > ek.x; var pw := 1.62 if pion else 1.0; scale = Vector2(pw, pw); size = ek / pw   # w pionie wszystko większe, żeby palec trafiał
	var W := size.x; var H := size.y; var sk := W / maxf(1.0, DisplayServer.window_get_size().x); ml = 0; mr = 0; mt = 0; var dol := 60.0 if pion and dotyk else 0.0
	if OS.has_feature("mobile"): var s := DisplayServer.get_display_safe_area(); var w := DisplayServer.window_get_size(); ml = clampf(s.position.x * sk, 0, 110); mr = clampf((w.x - s.end.x) * sk, 0, 110); mt = clampf(s.position.y * sk, 0, 90)
	B.clear(); var P := func(id: String, x: float, y: float, r: float, i: String, pod := "") -> void:   # x ujemne: od prawej
		var xx := x + ml if x > 0 else W + x - mr; B[id] = [Vector2(W - xx if gra and gra.ust.strony else xx, H - y - dol), r, i, pod]
	if gra and gra.auto:
		if not gra.ust.galka_a:
			P.call("lewo", 98, 116, 62, "lewo"); P.call("prawo", 244, 116, 62, "prawo")
		kie_s = Vector2(W - 176 - mr if gra.ust.strony else 176 + ml, H - 118 - dol)
		P.call("gaz", -96, 158, 66, "gaz"); P.call("hamulec", -246, 112, 58, "hamulec"); P.call("reczny", -238, 248, 44, "reczny"); P.call("klakson", -96, 300, 42, "klakson"); P.call("wysiadz", 84, 262, 46, "wysiadz", "Wysiądź"); P.call("kamera", 196, 250, 40, "kamera"); P.call("postaw", 310, 250, 44, "postaw", "Postaw"); P.call("radio", 84, 372, 38, "radio"); P.call("akcja", 200, 362, 50, "reka")
	else: P.call("skok", 112, 116, 60, "skok", "Skok"); P.call("bieg", 258, 100, 54, "bieg", "Bieg"); P.call("wsiadz", 112, 270, 54, "wsiadz", "Wsiądź"); P.call("kamera", 252, 208, 38, "kamera"); P.call("akcja", 112, 270, 54, "reka")
	B["pauza"] = [Vector2(W - mr - 222, 42 + mt), 30, "pauza", ""]; mapka.position = Vector2(W - mr - 190, 14 + mt); _uk = "auto" if gra and gra.auto else "pieszo"; wcis.clear(); palce.clear(); gal = Vector2.ZERO

func jest(id: String) -> bool:
	if not B.has(id) or not gra.gramy: return false
	if id == "wsiadz": return gra.blisko != null
	if id == "postaw": return gra.lezy_auto
	if id == "akcja": return dotyk and not gra.akcja.is_empty()
	if film != "": return id == "pauza"
	if id in ["skok", "bieg"] and (not gra.siedze.is_empty() or gra.gracz.plynie and id == "skok"): return false
	if id in ["gaz", "hamulec", "lewo", "prawo", "reczny", "klakson", "radio", "wysiadz"] and gra.auto is Lodz and id == "reczny": return false
	return true if dotyk else id == "pauza"

func trafiony(p: Vector2) -> String:
	var naj := ""; var nd := 1.25
	for id: String in B:
		if not jest(id): continue
		var d: float = p.distance_to(B[id][0]) / B[id][1]; if d < nd: nd = d; naj = id
	return naj

func strefa_galki(p: Vector2) -> bool:
	var pr := p.x > size.x * .56; return (pr != bool(gra.ust.strony)) and p.y > size.y * .32

func _input(e: InputEvent) -> void:
	if gra == null: return
	if e is InputEventScreenTouch or e is InputEventScreenDrag: e = e.xformed_by(get_transform().affine_inverse())
	if e is InputEventScreenTouch:
		if not dotyk: dotyk = true; podp = 0
		if e.pressed:
			if not gra.gramy: return
			var id := trafiony(e.position)
			if mapka.get_rect().grow(4).has_point(e.position): gra.menu.otworz("mapa"); return
			if id != "":
				palce[e.index] = {co = id}; wcis[id] = true; gra.przycisk(id)
				if id in ["gaz", "hamulec", "skok", "wsiadz", "wysiadz"] and gra.ust.drgania: Input.vibrate_handheld(12)
			elif gra.auto and gra.ust.galka_a and strefa_kier(e.position) and not palce.values().any(func(q): return q.co == "kier"): palce[e.index] = {co = "kier"}; kie_s = Vector2(e.position.x, kie_s.y); gal = Vector2.ZERO
			elif gra.auto == null and strefa_galki(e.position) and not palce.values().any(func(q): return q.co == "galka"): palce[e.index] = {co = "galka"}; gal_s = Vector2(clampf(e.position.x, 120, size.x - 120), clampf(e.position.y, 120, size.y - 112)); _galka(e.position)
			else: palce[e.index] = {co = "kamera", p = e.position}
		elif palce.has(e.index):
			var q: Dictionary = palce[e.index]; palce.erase(e.index); if q.co == "galka" or q.co == "kier": gal = Vector2.ZERO
			elif q.co != "kamera" and not palce.values().any(func(z): return z.co == q.co): wcis.erase(q.co)
	elif e is InputEventScreenDrag and palce.has(e.index):
		var q: Dictionary = palce[e.index]
		if q.co == "galka": _galka(e.position)
		elif q.co == "kier": var kx: float = clampf((e.position.x - kie_s.x) / 86.0, -1, 1); gal = Vector2(signf(kx) * pow(absf(kx), 1.35), 0)
		elif q.co == "kamera":
			var inne := palce.values().filter(func(z): return z.co == "kamera" and z != q)
			if inne.is_empty(): kam += e.relative
			else: var a: float = q.p.distance_to(inne[0].p); q.p = e.position; szczypta += q.p.distance_to(inne[0].p) - a
			q.p = e.position
		elif q.co in ["lewo", "prawo", "gaz", "hamulec"]:   # przesuwanie kciuka między przyciskami
			var id := trafiony(e.position); var para: Array = ["lewo", "prawo"] if q.co in ["lewo", "prawo"] else ["gaz", "hamulec"]; if id != q.co and id in para: wcis.erase(q.co); q.co = id; wcis[id] = true

func strefa_kier(p: Vector2) -> bool: return ((p.x < size.x * .46) != bool(gra.ust.strony)) and p.y > size.y * .5

func _galka(p: Vector2) -> void:
	var d := p - gal_s; var l := d.length(); if l > 118: gal_s = p - d / l * 118; d = p - gal_s
	gal = d.limit_length(96) / 96.0

func powiedz(t: String, k := Color.WHITE) -> void:
	for n: Array in napisy:
		if n[0] == t: n[1] = 4.5; return
	napisy.append([t, 4.5 + t.length() * .035, k]); if napisy.size() > 3: napisy.pop_front()

func nowe_miejsce(t: String) -> void: miejsce = t; _mt = 5.0

func _process(dt: float) -> void:
	if gra == null: return
	var u := "auto" if gra.auto else "pieszo"; if u != _uk: uklad()
	if gra.gramy:
		podp -= dt; _mt -= dt
		for n: Array in napisy: n[1] -= dt
	while napisy.size() and napisy[0][1] <= 0: napisy.pop_front()
	if B.has("akcja") and gra.auto == null: B.akcja[0].y = B.wsiadz[0].y - (124.0 if gra.blisko != null else 0.0)
	_wt -= dt; kasa_b = maxf(0, kasa_b - dt); _fl = move_toward(_fl, 1.0 if film != "" else 0.0, dt * 2); _kasa = gra.zaj.kasa if absf(gra.zaj.kasa - _kasa) < 1.0 else lerpf(_kasa, gra.zaj.kasa, minf(1, dt * 7))
	mapka.visible = gra.gramy and film == ""; if gra.gramy:
		var p: Vector3 = gra.srodek(); mm.set_shader_parameter("srodek", Vector2(p.x + 960, p.z + 960) / 1920.0); mm.set_shader_parameter("kat", gra.kam_yaw); mm.set_shader_parameter("skala", (170.0 + (absf(gra.auto.v) * 4.0 if gra.auto else 0.0)) / 1920.0)
	queue_redraw()

func tekst(p: Vector2, t: String, f: Font, r: int, k := Color.WHITE, wyr := 0) -> void:
	var w := f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, r).x; var q := p - Vector2(w * .5 if wyr == 1 else (w if wyr == 2 else 0.0), 0); draw_string_outline(f, q, t, HORIZONTAL_ALIGNMENT_LEFT, -1, r, 6, Color(GR, .75 * k.a)); draw_string(f, q, t, HORIZONTAL_ALIGNMENT_LEFT, -1, r, k)

func na_mapce(p: Vector3) -> Vector2:   # punkt świata na mapce, przycięty do brzegu
	var s: Vector3 = gra.srodek(); var d := Vector2(p.x - s.x, p.z - s.z).rotated(gra.kam_yaw) / (170.0 + (absf(gra.auto.v) * 4.0 if gra.auto else 0.0)) * 88.0; return mapka.position + Vector2(88, 88) + d.limit_length(80)

func _draw() -> void:
	if gra == null or not gra.gramy: return
	var W := size.x; var H := size.y; var c := mapka.position + Vector2(88, 88)
	if _fl > 0: var fh := H * .11 * _fl; draw_rect(Rect2(0, 0, W, fh), Color(.02, .03, .05)); draw_rect(Rect2(0, H - fh, W, fh), Color(.02, .03, .05))
	if film != "":
		var fw := minf(W - 80, 900); draw_multiline_string_outline(ft, Vector2((W - fw) * .5, H * .89 - 34), film, HORIZONTAL_ALIGNMENT_CENTER, fw, 30, -1, 9, Color(GR, .9)); draw_multiline_string(ft, Vector2((W - fw) * .5, H * .89 - 34), film, HORIZONTAL_ALIGNMENT_CENTER, fw, 30); _guziki(W, H); return
	var tr: PackedVector3Array = gra.zaj.trasa   # droga do celu na mapce
	if tr.size() > 1:
		var pop := na_mapce_(tr[0]) - c
		for i in range(1, tr.size()):
			var q := na_mapce_(tr[i]) - c; var a := pop; var b := q; pop = q; if a.length() > 86 and b.length() > 86: continue
			if a.length() > 86: a = _utnij(b, a)
			elif b.length() > 86: b = _utnij(a, b)
			draw_line(c + a, c + b, Color(1, .62, .2, .95), 5, true)
	draw_arc(c, 88, 0, TAU, 72, Color(GR, .9), 7, true); draw_arc(c, 88, 0, TAU, 72, Color(1, 1, 1, .9), 2.5, true)
	for m: Dictionary in gra.miejsca: if not m.ok: var q := na_mapce(m.p); draw_circle(q, 8, Color(GR, .85), true, -1, true); draw_texture_rect(ik.gwiazda, Rect2(q - Vector2(7, 7), Vector2(14, 14)), false, ZL)
	for z: Array in gra.zaj.znaki(): if Vector2(z[0].x - gra.srodek().x, z[0].z - gra.srodek().z).length() < 175: var q := na_mapce(z[0]); draw_circle(q, 9, Color(GR, .85), true, -1, true); draw_texture_rect(ik[z[1]], Rect2(q - Vector2(7, 7), Vector2(14, 14)), false, z[2])
	if gra.zaj.cel != null: var q := na_mapce(gra.zaj.cel); draw_circle(q, 9.5, Color.WHITE, true, -1, true); draw_circle(q, 6.5, Color("ff5a3c"), true, -1, true)
	if gra.moje and gra.auto != gra.moje: var q := na_mapce(gra.moje.global_position); draw_circle(q, 10, KO, true, -1, true); draw_texture_rect(ik.auto, Rect2(q - Vector2(8, 8), Vector2(16, 16)), false)
	var n := c + Vector2(0, -88).rotated(gra.kam_yaw); draw_circle(n, 11, GR, true, -1, true); tekst(n + Vector2(0, 6), "N", fb, 17, ZL, 1)
	draw_set_transform(c, gra.kam_yaw - gra.kierunek(), Vector2.ONE); draw_texture_rect(ik.strzalka, Rect2(-13, -14, 26, 26), false, ZL); draw_set_transform(Vector2.ZERO)
	var g: float = gra.sw.godz; tekst(Vector2(c.x, c.y + 124), "%d:%02d" % [int(g), int(fposmod(g, 1.0) * 60)], fb, 27, Color.WHITE, 1)
	var ods: int = gra.miejsca.filter(func(m): return m.ok).size(); draw_texture_rect(ik.gwiazda, Rect2(c.x - 34, c.y + 132, 20, 20), false, ZL); tekst(Vector2(c.x - 10, c.y + 150), "%d / %d" % [ods, gra.miejsca.size()], fb, 21, ZL)
	var zl := "%d zł" % int(roundf(_kasa)); tekst(Vector2(c.x, c.y + 184), zl, fb, 27 + int(kasa_b * 7), Color("9ff0a8") if kasa_b <= 0 else Color("fff2a8"), 1)
	var y := 26.0 + mt; var x := 26.0 + ml; var zad: String = gra.zaj.opis()
	if zad != "":   # pasek bieżącego zadania
		var sz := ft.get_string_size(zad, HORIZONTAL_ALIGNMENT_LEFT, -1, 25).x; var wz := minf(sz + 62, W * (.56 if pion else .46)); draw_style_box(_pud(1.15), Rect2(x - 4, y - 4, wz, 46)); draw_texture_rect(ik.cel, Rect2(x + 6, y + 5, 28, 28), false, KO); draw_string(ft, Vector2(x + 44, y + 28), zad, HORIZONTAL_ALIGNMENT_LEFT, wz - 54, 25, Color.WHITE); y += 56
	if _mt > 0: var a := clampf(_mt, 0, 1) * clampf((5.0 - _mt) * 3, 0, 1); tekst(Vector2(x, y + 34), miejsce, fb, 46, Color(1, .96, .86, a)); draw_line(Vector2(x, y + 48), Vector2(x + 90 * a, y + 48), Color(KO, a), 4, true); y += 66
	for nn: Array in napisy:
		var a := clampf(nn[1] * 2, 0, 1); var w := minf(W * (.62 if pion else .44) - (30 if pion else 0), ft.get_string_size(nn[0], HORIZONTAL_ALIGNMENT_LEFT, -1, 23).x + 2); var hh := ft.get_multiline_string_size(nn[0], HORIZONTAL_ALIGNMENT_LEFT, w, 23).y
		draw_style_box(_pud(a), Rect2(x - 4, y, w + 30, hh + 18)); draw_multiline_string(ft, Vector2(x + 11, y + 8 + ft.get_ascent(23)), nn[0], HORIZONTAL_ALIGNMENT_LEFT, w, 23, -1, Color(nn[2], a)); y += hh + 26
	if dotyk and gra.auto and gra.ust.galka_a:
		var r2 := Rect2(kie_s - Vector2(128, 52), Vector2(256, 104)); var sty := StyleBoxFlat.new(); sty.bg_color = Color(GR, .34); sty.set_corner_radius_all(52); sty.set_border_width_all(3); sty.border_color = Color(1, 1, 1, .5); draw_style_box(sty, r2); draw_circle(kie_s + Vector2(gal.x * 78, 0), 42, Color(1, 1, 1, .85 if gal.x != 0 else .55), true, -1, true)
	if gra.auto == null and gra.energia < gra.zaj.kond - 1:
		var bx := Rect2(c.x - 60, c.y + 194, 120, 9); draw_rect(bx, Color(GR, .7)); draw_rect(Rect2(bx.position + Vector2(1.5, 1.5), Vector2(117 * gra.energia / gra.zaj.kond, 6)), KO if gra.energia < 25 else Color("7fd6a0"))
	if gra.auto:
		var v := int(absf(gra.auto.v) * 3.6 + .5); var li: int = gra.pol.rd.get("lim", 999); var k := Color.WHITE if v <= li + 3 else (ZL if v <= li + 10 else Color("ff8a70")); var sx := W * .5; var sy := H - (400.0 if pion and dotyk else 34.0); tekst(Vector2(sx + 6, sy), str(v), fb, 72, k, 2); tekst(Vector2(sx + 14, sy - 2), "km/h", fb, 26, Color(1, 1, 1, .85))
		var lm: int = gra.pol.rd.get("lim", 0); if lm > 0 and gra.ust.przepisy: var zc := Vector2(sx + 108, sy - 28); draw_circle(zc, 31, Color.WHITE, true, -1, true); draw_arc(zc, 26.5, 0, TAU, 48, Color("d8261c"), 8, true); var zs := fb.get_string_size(str(lm), HORIZONTAL_ALIGNMENT_LEFT, -1, 32).x; draw_string(fb, zc + Vector2(-zs * .5, 11.5), str(lm), HORIZONTAL_ALIGNMENT_LEFT, -1, 32, Color("15171d"))
		var rn: String = gra.pol.radar_napis(); if rn != "": tekst(Vector2(sx, sy - 82), rn, fb, 34, gra.pol.rad_k, 1)
	if _wt > 0: tekst(Vector2(W * .5, H * .4), wielki, fb, 130, Color(1, .86, .45, clampf(_wt * 3, 0, 1)), 1)
	_guziki(W, H)

func na_mapce_(p: Vector3) -> Vector2: var s: Vector3 = gra.srodek(); return mapka.position + Vector2(88, 88) + Vector2(p.x - s.x, p.z - s.z).rotated(gra.kam_yaw) / (170.0 + (absf(gra.auto.v) * 4.0 if gra.auto else 0.0)) * 88.0

func _utnij(w: Vector2, z: Vector2) -> Vector2: return z.lerp(w, maxf(0, Geometry2D.segment_intersects_circle(z, w, Vector2.ZERO, 86.0)))

func _guziki(W: float, H: float) -> void:
	for id: String in B:
		if not jest(id): continue
		var q: Array = B[id]; var on := wcis.has(id); var r: float = q[1] * (1.06 if on else 1.0); var wazny := id in ["wsiadz", "postaw", "akcja"]; draw_circle(q[0], r, Color(KO, .92) if on or wazny else Color(GR, .46), true, -1, true); draw_arc(q[0], r, 0, TAU, 48, Color(1, 1, 1, .95 if on else .55), 2.5, true); var s := r * 1.04; var ak := id == "akcja"; draw_texture_rect(ik[q[2] if not ak else gra.akcja.ik], Rect2(q[0] - Vector2(s, s) * .5 - Vector2(0, 7 if q[3] != "" else 0), Vector2(s, s)), false)
		if ak: _podpis(q[0], r, gra.akcja.t, gra.akcja.op); continue
		if q[3] != "": tekst(q[0] + Vector2(0, r * .74), q[3], ft, 16, Color.WHITE, 1)
	if film != "":
		if not dotyk and gra.akcja.size(): _klawisz(Vector2(W * .5, 60), "F", gra.akcja.t)
		return
	if dotyk and gra.auto == null and (gra.siedze.is_empty() or gra.siedze.typ == "hus"):
		var akt := palce.values().any(func(q): return q.co == "galka"); var s := gal_s if akt else Vector2((168 + ml) if gra.ust.strony else W - mr - 168, H - 162 - (60.0 if pion else 0.0)); draw_circle(s, 104, Color(GR, .32), true, -1, true); draw_arc(s, 104, 0, TAU, 64, Color(1, 1, 1, .5), 2.5, true); draw_circle(s + gal * 78, 44, Color(1, 1, 1, .85 if akt else .5), true, -1, true)
	elif not dotyk:
		if gra.blisko != null: _klawisz(Vector2(W * .5, H - 120), "E", "Wsiądź do auta")
		if gra.akcja.size(): _klawisz(Vector2(W * .5, H - (164 if gra.blisko != null else 120) - (60 if gra.auto else 0)), "F" if gra.blisko != null or gra.auto else "E", gra.akcja.t + (": " + gra.akcja.op if gra.akcja.op != "" else ""))
		if gra.lezy_auto: _klawisz(Vector2(W * .5, H - 160), "R", "Postaw auto na koła")
		if podp > 0:
			var L := [["W A S D", "Jazda"], ["Spacja", "Hamulec ręczny"], ["H", "Klakson"], ["E", "Wysiądź"], ["T", "Radio"], ["Mysz", "Kamera"], ["Esc", "Menu"]] if gra.auto else [["W A S D", "Chodzenie"], ["Shift", "Bieg"], ["Spacja", "Skok"], ["E", "Wsiadanie i rzeczy obok"], ["Mysz", "Kamera"], ["M", "Mapa"], ["Esc", "Menu"]]; var yy := H - 34.0
			for i in range(L.size() - 1, -1, -1): _klawisz(Vector2(30, yy), L[i][0], L[i][1], clampf(podp, 0, 1), true); yy -= 40

func _podpis(p: Vector2, r: float, t: String, op: String) -> void:   # napis obok przycisku akcji, po tej stronie, gdzie jest miejsce
	var le := p.x < size.x * .5; var x := p.x + (r + 14 if le else -r - 14); tekst(Vector2(x, p.y + (-2 if op != "" else 9)), t, ft, 27, Color.WHITE, 0 if le else 2); if op != "": tekst(Vector2(x, p.y + 25), op, ft, 20, Color("ffe2a0"), 0 if le else 2)

func _pud(a: float) -> StyleBoxFlat: var s := StyleBoxFlat.new(); s.bg_color = Color(GR, .68 * a); s.set_corner_radius_all(14); s.anti_aliasing = true; return s
func _klawisz(p: Vector2, k: String, t: String, a := 1.0, lewo := false) -> void:
	var w := fb.get_string_size(k, HORIZONTAL_ALIGNMENT_LEFT, -1, 22).x + 20; var wt := ft.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 20).x; var x := p.x if lewo else p.x - (w + wt + 12) * .5; var s := StyleBoxFlat.new(); s.bg_color = Color(1, .97, .9, a); s.set_corner_radius_all(7); draw_style_box(s, Rect2(x, p.y - 23, w, 31)); draw_string(fb, Vector2(x + 10, p.y), k, HORIZONTAL_ALIGNMENT_LEFT, -1, 22, Color(GR, a)); tekst(Vector2(x + w + 12, p.y), t, ft, 20, Color(1, 1, 1, a))
