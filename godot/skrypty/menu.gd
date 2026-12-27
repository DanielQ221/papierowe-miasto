# Menu: start, pauza, wybór postaci, ustawienia, mapa
class_name Menu
extends Control

const GR := Color(.055, .1, .19)
const KO := Color("ff7a45")
var gra: Node
var str_ := ""
var skad := "start"
var box: Control
var mapa_: Control
var fb: Font = load("res://czcionki/BebasNeue-Regular.ttf")
var ft: Font = Hud.grube()
var im: Label

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT); mouse_filter = MOUSE_FILTER_IGNORE; var t := Theme.new(); t.default_font = ft; t.default_font_size = 24; theme = t

func sb(k: Color, r := 16, ob := 0, ko := Color.WHITE) -> StyleBoxFlat:
	var s := StyleBoxFlat.new(); s.bg_color = k; s.set_corner_radius_all(r); s.set_border_width_all(ob); s.border_color = ko; s.content_margin_left = 22; s.content_margin_right = 22; s.content_margin_top = 10; s.content_margin_bottom = 10; return s

func guzik(t: String, f: Callable, gl := false, w := 330.0) -> Button:
	var b := Button.new(); b.text = t; b.custom_minimum_size = Vector2(w, 68 if gl else 58); b.add_theme_font_override("font", fb); b.add_theme_font_size_override("font_size", 36 if gl else 29); b.alignment = HORIZONTAL_ALIGNMENT_LEFT if w > 200 else HORIZONTAL_ALIGNMENT_CENTER
	var a := KO if gl else Color(GR, .74); b.add_theme_stylebox_override("normal", sb(a)); b.add_theme_stylebox_override("hover", sb(a.lightened(.14))); b.add_theme_stylebox_override("pressed", sb(Color("ffc65a") if gl else KO)); b.add_theme_stylebox_override("focus", sb(Color(0, 0, 0, 0), 16, 3, Color("ffe2a0")))
	for k in ["font_color", "font_hover_color", "font_focus_color"]: b.add_theme_color_override(k, Color.WHITE)
	b.add_theme_color_override("font_pressed_color", GR); b.pressed.connect(func(): gra.dz.graj("klik", null, -8); f.call()); return b

func napis(t: String, r := 24, k := Color.WHITE, f: Font = null) -> Label:
	var l := Label.new(); l.text = t; l.add_theme_font_override("font", f if f else ft); l.add_theme_font_size_override("font_size", r); l.add_theme_color_override("font_color", k); l.add_theme_color_override("font_outline_color", Color(GR, .75)); l.add_theme_constant_override("outline_size", 7); return l

func otworz(s: String) -> void:
	if box: box.queue_free(); box = null
	mapa_ = null; im = null
	if s in ["start", "pauza"]: skad = s
	elif s == "mapa" and str_ == "": skad = "gra"
	str_ = s; gra.stan_menu(s); if s == "": return
	box = Control.new(); box.set_anchors_preset(PRESET_FULL_RECT); box.mouse_filter = MOUSE_FILTER_STOP; add_child(box)
	var m := MarginContainer.new(); m.set_anchors_preset(PRESET_FULL_RECT); var ml: float = 54 + gra.hud.ml; for q: Array in [["left", ml], ["right", 54 + gra.hud.mr], ["top", 34], ["bottom", 34]]: m.add_theme_constant_override("margin_" + q[0], int(q[1]))
	m.mouse_filter = MOUSE_FILTER_IGNORE; call("_" + s, m)

func _tlo(a: float) -> void: var c := ColorRect.new(); c.set_anchors_preset(PRESET_FULL_RECT); c.color = Color(GR, a); c.mouse_filter = MOUSE_FILTER_IGNORE; box.add_child(c)

func _bok() -> void:   # ciemniejszy lewy brzeg pod napisy
	var t := TextureRect.new(); var g := GradientTexture2D.new(); var gg := Gradient.new(); gg.set_color(0, Color(GR, .62)); gg.set_color(1, Color(GR, 0)); g.gradient = gg; g.fill_to = Vector2(1, 0); t.texture = g; t.set_anchors_preset(PRESET_FULL_RECT); t.anchor_right = .62; t.stretch_mode = TextureRect.STRETCH_SCALE; t.mouse_filter = MOUSE_FILTER_IGNORE; box.add_child(t)

func _start(m: MarginContainer) -> void:
	_bok(); box.add_child(m); var v := VBoxContainer.new(); v.size_flags_horizontal = SIZE_SHRINK_BEGIN; v.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_theme_constant_override("separation", 13); m.add_child(v)
	var l := TextureRect.new(); l.texture = load("res://ikony/logo.png"); l.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; l.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT; l.custom_minimum_size = Vector2(620, 256); v.add_child(l)
	var g := guzik("Graj", gra.graj, true); v.add_child(g); g.grab_focus.call_deferred(); v.add_child(guzik("Postać: " + gra.imie(), otworz.bind("postac"))); v.add_child(guzik("Ustawienia", otworz.bind("ustawienia")))
	if not OS.has_feature("mobile") and not OS.has_feature("web"): v.add_child(guzik("Wyjdź z gry", func(): gra.zapisz(); get_tree().quit()))

func _pauza(m: MarginContainer) -> void:
	_tlo(.42); box.add_child(m); var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 60); m.add_child(h); var v := VBoxContainer.new(); v.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_theme_constant_override("separation", 12); h.add_child(v)
	v.add_child(napis("Przerwa", 60, Color("ffe2a0"), fb)); var g := guzik("Wróć do gry", gra.graj, true); v.add_child(g); g.grab_focus.call_deferred()
	v.add_child(guzik("Mapa", otworz.bind("mapa"))); 
	if gra.auto == null: v.add_child(guzik("Postać: " + gra.imie(), otworz.bind("postac")))
	v.add_child(guzik("Ustawienia", otworz.bind("ustawienia"))); v.add_child(guzik("Ekran startowy", func(): gra.zapisz(); otworz("start")))
	var w := VBoxContainer.new(); w.alignment = BoxContainer.ALIGNMENT_CENTER; w.add_theme_constant_override("separation", 12); h.add_child(w); w.add_child(napis("Pora dnia", 34, Color.WHITE, fb)); var gr := GridContainer.new(); gr.columns = 2; gr.add_theme_constant_override("h_separation", 12); gr.add_theme_constant_override("v_separation", 12); w.add_child(gr)
	for q: Array in [["Ranek", 7.5], ["Południe", 12.0], ["Złota godzina", 18.3], ["Zachód", 19.8], ["Noc", 22.0], ["Noc po deszczu", 23.0]]: gr.add_child(guzik(q[0], func(): gra.pora(q[1], q[0] == "Noc po deszczu"); gra.graj(), false, 236))
	w.add_child(guzik("Wróć na promenadę", func(): gra.na_start(); gra.graj(), false, 484))

func _postac(m: MarginContainer) -> void:
	box.add_child(m); var v := VBoxContainer.new(); v.size_flags_horizontal = SIZE_SHRINK_BEGIN; v.add_theme_constant_override("separation", 12); v.alignment = BoxContainer.ALIGNMENT_CENTER; m.add_child(v)
	v.add_child(napis("Kim grasz?", 60, Color("ffe2a0"), fb)); im = napis(gra.imie(), 44, Color.WHITE, fb); v.add_child(im); var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 12); v.add_child(h)
	h.add_child(guzik("Poprzednia", func(): gra.zmien_postac(-1); im.text = gra.imie(), false, 160)); h.add_child(guzik("Następna", func(): gra.zmien_postac(1); im.text = gra.imie(), false, 160)); var g := guzik("Gotowe", func(): gra.zapisz(); otworz(skad), true, 332); v.add_child(g); g.grab_focus.call_deferred()

func _wiersz(v: Control, t: String, opc: Array, k: String, opis := "") -> void:
	var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 10); v.add_child(h); var l := napis(t, 25); l.custom_minimum_size.x = 300; h.add_child(l); var L: Array[Button] = []
	for q: Array in opc:
		var b := guzik(q[0], func(): gra.ust[k] = q[1]; gra.zastosuj(); for i in L.size(): _zazn(L[i], opc[i][1] == gra.ust[k]), false, 128); b.custom_minimum_size.y = 50; b.add_theme_font_size_override("font_size", 24); L.append(b); h.add_child(b)
	for i in L.size(): _zazn(L[i], opc[i][1] == gra.ust[k])

func _zazn(b: Button, on: bool) -> void: b.add_theme_stylebox_override("normal", sb(KO if on else Color(GR, .8))); b.add_theme_stylebox_override("hover", sb((KO if on else Color(GR, .8)).lightened(.12)))

func _ustawienia(m: MarginContainer) -> void:
	_tlo(.62); box.add_child(m); var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 9); m.add_child(v); var gl := HBoxContainer.new(); v.add_child(gl); var ty := napis("Ustawienia", 52, Color("ffe2a0"), fb); ty.size_flags_horizontal = SIZE_EXPAND_FILL; gl.add_child(ty); var g := guzik("Gotowe", func(): gra.zapisz(); otworz(skad), true, 190); gl.add_child(g); g.grab_focus.call_deferred()
	var s := ScrollContainer.new(); s.size_flags_vertical = SIZE_EXPAND_FILL; s.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED; v.add_child(s); var w := VBoxContainer.new(); w.add_theme_constant_override("separation", 10); w.size_flags_horizontal = SIZE_EXPAND_FILL; s.add_child(w); s.scroll_deadzone = 12
	var gf := [["Auto", -1], ["Niska", 0], ["Średnia", 1], ["Wysoka", 2]]; if not OS.has_feature("mobile"): gf.append(["Najwyższa", 3])
	_wiersz(w, "Grafika", gf, "grafika"); _wiersz(w, "Auta i ludzie", [["Mało", .55], ["Średnio", 1.0], ["Dużo", 1.5]], "ruch"); _wiersz(w, "Upływ czasu", [["Stoi", 0.0], ["Wolno", .5], ["Zwykły", 1.0], ["Szybko", 4.0]], "czas")
	_wiersz(w, "Otoczenie i morze", [["Cicho", 0.0], ["Średnio", .5], ["Głośno", 1.0]], "g_oto"); _wiersz(w, "Auta i kroki", [["Cicho", 0.0], ["Średnio", .5], ["Głośno", 1.0]], "g_efe"); _wiersz(w, "Głosy ludzi", [["Wyłącz", 0.0], ["Średnio", .5], ["Głośno", 1.0]], "g_glo")
	_wiersz(w, "Czułość kamery", [["Mała", .6], ["Zwykła", 1.0], ["Duża", 1.6]], "czul"); _wiersz(w, "Podpowiedzi o przepisach", [["Tak", true], ["Nie", false]], "przepisy"); _wiersz(w, "Strony przycisków", [["Zwykłe", false], ["Zamienione", true]], "strony"); if OS.has_feature("mobile"): _wiersz(w, "Drgania", [["Tak", true], ["Nie", false]], "drgania")
	_wiersz(w, "Kierowanie na ekranie", [["Strzałki", false], ["Gałka", true]], "galka_a"); _wiersz(w, "Kamera sama za plecy", [["Tak", true], ["Nie", false]], "za_plecy")
	_wiersz(w, "Licznik klatek", [["Nie", false], ["Tak", true]], "fps")

func _mapa(m: MarginContainer) -> void:
	_tlo(.7); box.add_child(m); var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 26); m.add_child(h); mapa_ = Control.new(); mapa_.size_flags_horizontal = SIZE_EXPAND_FILL; mapa_.size_flags_vertical = SIZE_EXPAND_FILL; mapa_.clip_contents = true; mapa_.draw.connect(_rys_mape); mapa_.resized.connect(mapa_.queue_redraw); h.add_child(mapa_)
	var v := VBoxContainer.new(); v.custom_minimum_size.x = 300; v.add_theme_constant_override("separation", 5); h.add_child(v); v.add_child(napis("San Ventura", 46, Color("ffe2a0"), fb)); v.add_child(napis("Miejsca do odkrycia", 23))
	for q: Dictionary in gra.miejsca: v.add_child(napis(("%d. " % (gra.miejsca.find(q) + 1)) + (q.n if q.ok else "?"), 21, Color.WHITE if q.ok else Color(1, 1, 1, .6)))
	var r := Control.new(); r.size_flags_vertical = SIZE_EXPAND_FILL; v.add_child(r); var g := guzik("Wróć", _wstecz, true, 300); v.add_child(g); g.grab_focus.call_deferred()

func _rys_mape() -> void:
	var t: Texture2D = load("res://swiat/mapa.png"); var R := Rect2(-760, -760, 1590, 1010); var s := mapa_.size; var sk := minf(s.x / R.size.x, s.y / R.size.y); var o := (s - R.size * sk) * .5; var N := 2048.0 / 1920.0
	mapa_.draw_texture_rect_region(t, Rect2(o, R.size * sk), Rect2((R.position + Vector2(960, 960)) * N, R.size * N)); var P := func(p: Vector3) -> Vector2: return o + (Vector2(p.x, p.z) - R.position) * sk
	var i := 0
	for q: Dictionary in gra.miejsca:
		i += 1; var c: Vector2 = P.call(q.p); mapa_.draw_circle(c, 15, GR, true, -1, true); mapa_.draw_circle(c, 12.5, KO if q.ok else Color("5d6f8f"), true, -1, true); mapa_.draw_string(fb, c + Vector2(-20, 7), str(i), HORIZONTAL_ALIGNMENT_CENTER, 40, 20, Color.WHITE)
	if gra.moje and gra.auto != gra.moje: var c: Vector2 = P.call(gra.moje.global_position); mapa_.draw_circle(c, 14, GR, true, -1, true); mapa_.draw_texture_rect(gra.hud.ik.auto, Rect2(c - Vector2(10, 10), Vector2(20, 20)), false)
	var g: Vector2 = P.call(gra.srodek()); mapa_.draw_set_transform(g, -gra.kierunek(), Vector2.ONE); mapa_.draw_texture_rect(gra.hud.ik.strzalka, Rect2(-19, -20, 38, 38), false, Color("ffc65a")); mapa_.draw_set_transform(Vector2.ZERO)

func _unhandled_key_input(e: InputEvent) -> void:
	if not e.pressed or e.is_echo(): return
	if e.keycode == KEY_ESCAPE: _wstecz()

func _wstecz() -> void:
	match str_:
		"": otworz("pauza")
		"start": pass
		"pauza": gra.graj()
		"mapa":
			if skad == "pauza": otworz("pauza")
			else: gra.graj()
		_: gra.zapisz(); otworz(skad)

func _notification(w: int) -> void: if w == NOTIFICATION_WM_GO_BACK_REQUEST and gra: _wstecz()
