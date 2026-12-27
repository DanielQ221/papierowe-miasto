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

static func grube() -> Font: return load("res://czcionki/Grandstander-Gruby.ttf")

func _ready() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE; dotyk = DisplayServer.is_touchscreen_available() or OS.has_feature("mobile"); podp = 0.0 if dotyk else 26.0
	for n in ["bieg", "skok", "wsiadz", "wysiadz", "gaz", "hamulec", "reczny", "klakson", "kamera", "lewo", "prawo", "pauza", "mapa", "postaw", "gwiazda", "auto", "strzalka"]: ik[n] = load("res://ikony/%s.svg" % n)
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
		P.call("gaz", -96, 158, 66, "gaz"); P.call("hamulec", -246, 112, 58, "hamulec"); P.call("reczny", -238, 248, 44, "reczny"); P.call("klakson", -96, 300, 42, "klakson"); P.call("wysiadz", 84, 262, 46, "wysiadz", "Wysiądź"); P.call("kamera", 196, 250, 40, "kamera"); P.call("postaw", 310, 250, 44, "postaw", "Postaw")
	else: P.call("skok", 112, 116, 60, "skok", "Skok"); P.call("bieg", 258, 100, 54, "bieg", "Bieg"); P.call("wsiadz", 112, 270, 54, "wsiadz", "Wsiądź"); P.call("kamera", 232, 228, 40, "kamera")
	B["pauza"] = [Vector2(W - mr - 222, 42 + mt), 30, "pauza", ""]; mapka.position = Vector2(W - mr - 190, 14 + mt); _uk = "auto" if gra and gra.auto else "pieszo"; wcis.clear(); palce.clear(); gal = Vector2.ZERO

func jest(id: String) -> bool:
	if not B.has(id) or not gra.gramy: return false
	if id == "wsiadz": return gra.blisko != null
	if id == "postaw": return gra.lezy_auto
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
	mapka.visible = gra.gramy; if gra.gramy:
		var p: Vector3 = gra.srodek(); mm.set_shader_parameter("srodek", Vector2(p.x + 960, p.z + 960) / 1920.0); mm.set_shader_parameter("kat", gra.kam_yaw); mm.set_shader_parameter("skala", (170.0 + (absf(gra.auto.v) * 4.0 if gra.auto else 0.0)) / 1920.0)
	queue_redraw()

func tekst(p: Vector2, t: String, f: Font, r: int, k := Color.WHITE, wyr := 0) -> void:
	var w := f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, r).x; var q := p - Vector2(w * .5 if wyr == 1 else (w if wyr == 2 else 0.0), 0); draw_string_outline(f, q, t, HORIZONTAL_ALIGNMENT_LEFT, -1, r, 6, Color(GR, .75 * k.a)); draw_string(f, q, t, HORIZONTAL_ALIGNMENT_LEFT, -1, r, k)

func na_mapce(p: Vector3) -> Vector2:   # punkt świata na mapce, przycięty do brzegu
	var s: Vector3 = gra.srodek(); var d := Vector2(p.x - s.x, p.z - s.z).rotated(gra.kam_yaw) / (170.0 + (absf(gra.auto.v) * 4.0 if gra.auto else 0.0)) * 88.0; return mapka.position + Vector2(88, 88) + d.limit_length(80)

func _draw() -> void:
	if gra == null or not gra.gramy: return
	var W := size.x; var H := size.y; var c := mapka.position + Vector2(88, 88)
	draw_arc(c, 88, 0, TAU, 72, Color(GR, .9), 7, true); draw_arc(c, 88, 0, TAU, 72, Color(1, 1, 1, .9), 2.5, true)
	for m: Dictionary in gra.miejsca: if not m.ok: var q := na_mapce(m.p); draw_circle(q, 8, Color(GR, .85), true, -1, true); draw_texture_rect(ik.gwiazda, Rect2(q - Vector2(7, 7), Vector2(14, 14)), false, ZL)
	if gra.moje and gra.auto != gra.moje: var q := na_mapce(gra.moje.global_position); draw_circle(q, 10, KO, true, -1, true); draw_texture_rect(ik.auto, Rect2(q - Vector2(8, 8), Vector2(16, 16)), false)
	var n := c + Vector2(0, -88).rotated(gra.kam_yaw); draw_circle(n, 11, GR, true, -1, true); tekst(n + Vector2(0, 6), "N", fb, 17, ZL, 1)
	draw_set_transform(c, gra.kam_yaw - gra.kierunek(), Vector2.ONE); draw_texture_rect(ik.strzalka, Rect2(-13, -14, 26, 26), false, ZL); draw_set_transform(Vector2.ZERO)
	var g: float = gra.sw.godz; tekst(Vector2(c.x, c.y + 124), "%d:%02d" % [int(g), int(fposmod(g, 1.0) * 60)], fb, 27, Color.WHITE, 1)
	var ods: int = gra.miejsca.filter(func(m): return m.ok).size(); draw_texture_rect(ik.gwiazda, Rect2(c.x - 34, c.y + 132, 20, 20), false, ZL); tekst(Vector2(c.x - 10, c.y + 150), "%d / %d" % [ods, gra.miejsca.size()], fb, 21, ZL)
	var y := 26.0 + mt; var x := 26.0 + ml
	if _mt > 0: var a := clampf(_mt, 0, 1) * clampf((5.0 - _mt) * 3, 0, 1); tekst(Vector2(x, y + 34), miejsce, fb, 46, Color(1, .96, .86, a)); draw_line(Vector2(x, y + 48), Vector2(x + 90 * a, y + 48), Color(KO, a), 4, true); y += 66
	for nn: Array in napisy:
		var a := clampf(nn[1] * 2, 0, 1); var w := minf(W * (.62 if pion else .44) - (30 if pion else 0), ft.get_string_size(nn[0], HORIZONTAL_ALIGNMENT_LEFT, -1, 23).x + 2); var hh := ft.get_multiline_string_size(nn[0], HORIZONTAL_ALIGNMENT_LEFT, w, 23).y
		draw_style_box(_pud(a), Rect2(x - 4, y, w + 30, hh + 18)); draw_multiline_string(ft, Vector2(x + 11, y + 8 + ft.get_ascent(23)), nn[0], HORIZONTAL_ALIGNMENT_LEFT, w, 23, -1, Color(nn[2], a)); y += hh + 26
	if dotyk and gra.auto and gra.ust.galka_a:
		var r2 := Rect2(kie_s - Vector2(128, 52), Vector2(256, 104)); var sty := StyleBoxFlat.new(); sty.bg_color = Color(GR, .34); sty.set_corner_radius_all(52); sty.set_border_width_all(3); sty.border_color = Color(1, 1, 1, .5); draw_style_box(sty, r2); draw_circle(kie_s + Vector2(gal.x * 78, 0), 42, Color(1, 1, 1, .85 if gal.x != 0 else .55), true, -1, true)
	if gra.auto == null and gra.energia < 99:
		var bx := Rect2(c.x - 60, c.y + 164, 120, 9); draw_rect(bx, Color(GR, .7)); draw_rect(Rect2(bx.position + Vector2(1.5, 1.5), Vector2(117 * gra.energia / 100.0, 6)), KO if gra.energia < 25 else Color("7fd6a0"))
	if gra.auto:
		var v := int(absf(gra.auto.v) * 3.6 + .5); var k := Color.WHITE if v <= 52 or not gra.w_miescie(gra.srodek()) else ZL; var sx := W * .5; var sy := H - (400.0 if pion and dotyk else 34.0); tekst(Vector2(sx + 6, sy), str(v), fb, 72, k, 2); tekst(Vector2(sx + 14, sy - 2), "km/h", fb, 26, Color(1, 1, 1, .85))
	for id: String in B:
		if not jest(id): continue
		var q: Array = B[id]; var on := wcis.has(id); var r: float = q[1] * (1.06 if on else 1.0); var wazny := id in ["wsiadz", "postaw"]; draw_circle(q[0], r, Color(KO, .92) if on or wazny else Color(GR, .46), true, -1, true); draw_arc(q[0], r, 0, TAU, 48, Color(1, 1, 1, .95 if on else .55), 2.5, true); var s := r * 1.04; draw_texture_rect(ik[q[2]], Rect2(q[0] - Vector2(s, s) * .5 - Vector2(0, 7 if q[3] != "" else 0), Vector2(s, s)), false)
		if q[3] != "": tekst(q[0] + Vector2(0, r * .74), q[3], ft, 16, Color.WHITE, 1)
	if dotyk and gra.auto == null:
		var akt := palce.values().any(func(q): return q.co == "galka"); var s := gal_s if akt else Vector2((168 + ml) if gra.ust.strony else W - mr - 168, H - 162 - (60.0 if pion else 0.0)); draw_circle(s, 104, Color(GR, .32), true, -1, true); draw_arc(s, 104, 0, TAU, 64, Color(1, 1, 1, .5), 2.5, true); draw_circle(s + gal * 78, 44, Color(1, 1, 1, .85 if akt else .5), true, -1, true)
	elif not dotyk:
		if gra.blisko != null: _klawisz(Vector2(W * .5, H - 120), "E", "Wsiądź do auta")
		if gra.lezy_auto: _klawisz(Vector2(W * .5, H - 160), "R", "Postaw auto na koła")
		if podp > 0:
			var L := [["W A S D", "Jazda"], ["Spacja", "Hamulec ręczny"], ["H", "Klakson"], ["E", "Wysiądź"], ["Mysz", "Kamera"], ["Esc", "Menu"]] if gra.auto else [["W A S D", "Chodzenie"], ["Shift", "Bieg"], ["Spacja", "Skok"], ["E", "Wsiadanie"], ["Mysz", "Kamera"], ["M", "Mapa"], ["Esc", "Menu"]]; var yy := H - 34.0
			for i in range(L.size() - 1, -1, -1): _klawisz(Vector2(30, yy), L[i][0], L[i][1], clampf(podp, 0, 1), true); yy -= 40

func _pud(a: float) -> StyleBoxFlat: var s := StyleBoxFlat.new(); s.bg_color = Color(GR, .68 * a); s.set_corner_radius_all(14); s.anti_aliasing = true; return s
func _klawisz(p: Vector2, k: String, t: String, a := 1.0, lewo := false) -> void:
	var w := fb.get_string_size(k, HORIZONTAL_ALIGNMENT_LEFT, -1, 22).x + 20; var wt := ft.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 20).x; var x := p.x if lewo else p.x - (w + wt + 12) * .5; var s := StyleBoxFlat.new(); s.bg_color = Color(1, .97, .9, a); s.set_corner_radius_all(7); draw_style_box(s, Rect2(x, p.y - 23, w, 31)); draw_string(fb, Vector2(x + 10, p.y), k, HORIZONTAL_ALIGNMENT_LEFT, -1, 22, Color(GR, a)); tekst(Vector2(x + w + 12, p.y), t, ft, 20, Color(1, 1, 1, a))
