# Menu: start, pauza, postać, ustawienia, mapa, sklepy, zajęcia i małe gry. W pionie wszystko jest większe i ułożone jedno pod drugim.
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
var pion := false
var gra_typ := "melodia"
var _wy: Array = []        # rozmowa: kto, co mówi, odpowiedzi
var _skl: Array = []       # sklep: nazwa, towary
var _kas: Label
var _zak := 0              # zakładka na ekranie zajęć
var _wybr := ""

func _ready() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE; var t := Theme.new(); t.default_font = ft; t.default_font_size = 24; theme = t; get_viewport().size_changed.connect(_uklad); _uklad()

func _uklad() -> void:
	var e := get_viewport_rect().size; var byl := pion; pion = e.y > e.x; var k := 1.58 if pion else 1.0; scale = Vector2(k, k); position = Vector2.ZERO; size = e / k
	if gra and byl != pion and str_ != "" and str_ != "gierka": otworz.call_deferred(str_)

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
	mapa_ = null; im = null; _kas = null
	if s in ["start", "pauza"]: skad = s
	elif str_ == "": skad = "gra"
	str_ = s; gra.stan_menu(s); if s == "": return
	box = Control.new(); box.set_anchors_preset(PRESET_FULL_RECT); box.mouse_filter = MOUSE_FILTER_STOP; add_child(box)
	var m := MarginContainer.new(); m.set_anchors_preset(PRESET_FULL_RECT); var ml: float = (30 if pion else 54) + gra.hud.ml; for q: Array in [["left", ml], ["right", (30 if pion else 54) + gra.hud.mr], ["top", 34 + gra.hud.mt], ["bottom", 34 + (40 if pion else 0)]]: m.add_theme_constant_override("margin_" + q[0], int(q[1]))
	m.mouse_filter = MOUSE_FILTER_IGNORE; call("_" + s, m)

func _tlo(a: float) -> void: var c := ColorRect.new(); c.set_anchors_preset(PRESET_FULL_RECT); c.color = Color(GR, a); c.mouse_filter = MOUSE_FILTER_IGNORE; box.add_child(c)

func _bok() -> void:   # ciemniejszy lewy brzeg pod napisy
	var t := TextureRect.new(); var g := GradientTexture2D.new(); var gg := Gradient.new(); gg.set_color(0, Color(GR, .62)); gg.set_color(1, Color(GR, 0)); g.gradient = gg; g.fill_to = Vector2(1, 0); t.texture = g; t.set_anchors_preset(PRESET_FULL_RECT); t.anchor_right = .62 if not pion else 1.0; t.stretch_mode = TextureRect.STRETCH_SCALE; t.mouse_filter = MOUSE_FILTER_IGNORE; box.add_child(t)

func _start(m: MarginContainer) -> void:
	_bok(); box.add_child(m); var v := VBoxContainer.new(); v.size_flags_horizontal = SIZE_SHRINK_BEGIN; v.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_theme_constant_override("separation", 13); m.add_child(v)
	var l := TextureRect.new(); l.texture = load("res://ikony/logo.png"); l.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; l.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT; l.custom_minimum_size = Vector2(620, 256); v.add_child(l)
	var g := guzik("Graj", gra.graj, true); v.add_child(g); g.grab_focus.call_deferred(); v.add_child(guzik("Postać: " + gra.imie(), otworz.bind("postac"))); v.add_child(guzik("Ustawienia", otworz.bind("ustawienia")))
	if not OS.has_feature("mobile") and not OS.has_feature("web"): v.add_child(guzik("Wyjdź z gry", func(): gra.zapisz(); get_tree().quit()))

func _pauza(m: MarginContainer) -> void:
	_tlo(.42); box.add_child(m); var h := BoxContainer.new(); h.vertical = pion; h.alignment = BoxContainer.ALIGNMENT_CENTER if pion else BoxContainer.ALIGNMENT_BEGIN; h.add_theme_constant_override("separation", 34 if pion else 60); m.add_child(h); var v := VBoxContainer.new(); v.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_theme_constant_override("separation", 12); h.add_child(v)
	v.add_child(napis("Przerwa", 60, Color("ffe2a0"), fb)); v.add_child(napis("%d zł, dzień %d, ukończono %d%%" % [gra.zaj.kasa, gra.zaj.dzien, gra.zaj.procent()], 22, Color("bff0c4"))); var g := guzik("Wróć do gry", gra.graj, true); v.add_child(g); g.grab_focus.call_deferred()
	if not gra.zaj.praca.is_empty(): v.add_child(guzik("Zakończ zajęcie", func(): gra.graj(); gra.zaj.rezygnuj()))
	v.add_child(guzik("Zajęcia", otworz.bind("prace"))); v.add_child(guzik("Mapa", otworz.bind("mapa")))
	if gra.auto == null: v.add_child(guzik("Postać: " + gra.imie(), otworz.bind("postac")))
	v.add_child(guzik("Ustawienia", otworz.bind("ustawienia"))); v.add_child(guzik("Ekran startowy", func(): gra.zapisz(); otworz("start")))
	var w := VBoxContainer.new(); w.alignment = BoxContainer.ALIGNMENT_CENTER; w.add_theme_constant_override("separation", 12); h.add_child(w); w.add_child(napis("Pora dnia", 34, Color.WHITE, fb)); var gr := GridContainer.new(); gr.columns = 2; gr.add_theme_constant_override("h_separation", 12); gr.add_theme_constant_override("v_separation", 12); w.add_child(gr)
	for q: Array in [["Ranek", 7.5], ["Południe", 12.0], ["Złota godzina", 18.3], ["Zachód", 19.8], ["Noc", 22.0], ["Noc po deszczu", 23.0]]: gr.add_child(guzik(q[0], func(): gra.pora(q[1], q[0] == "Noc po deszczu"); gra.graj(), false, 236))
	w.add_child(guzik("Wróć na promenadę", func(): gra.na_start(); gra.graj(), false, 484))
	if pion: w.alignment = BoxContainer.ALIGNMENT_BEGIN; v.alignment = BoxContainer.ALIGNMENT_BEGIN

func _postac(m: MarginContainer) -> void:
	box.add_child(m); var v := VBoxContainer.new(); v.size_flags_horizontal = SIZE_SHRINK_BEGIN; v.add_theme_constant_override("separation", 12); v.alignment = BoxContainer.ALIGNMENT_END if pion else BoxContainer.ALIGNMENT_CENTER; m.add_child(v)
	v.add_child(napis("Kim grasz?", 60, Color("ffe2a0"), fb)); im = napis(gra.imie(), 44, Color.WHITE, fb); v.add_child(im); var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 12); v.add_child(h)
	h.add_child(guzik("Poprzednia", func(): gra.zmien_postac(-1); im.text = gra.imie(), false, 160)); h.add_child(guzik("Następna", func(): gra.zmien_postac(1); im.text = gra.imie(), false, 160)); var g := guzik("Gotowe", func(): gra.zapisz(); wroc(), true, 332); v.add_child(g); g.grab_focus.call_deferred()

func _wiersz(v: Control, t: String, opc: Array, k: String, opis := "") -> void:
	var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 10); var l := napis(t, 25); l.custom_minimum_size.x = 300; (v if pion else h).add_child(l); v.add_child(h); var L: Array[Button] = []
	for q: Array in opc:
		var b := guzik(q[0], func(): gra.ust[k] = q[1]; gra.zastosuj(); for i in L.size(): _zazn(L[i], opc[i][1] == gra.ust[k]), false, 128); b.custom_minimum_size.y = 50; b.add_theme_font_size_override("font_size", 24); L.append(b); h.add_child(b)
	for i in L.size(): _zazn(L[i], opc[i][1] == gra.ust[k])

func _zazn(b: Button, on: bool) -> void: b.add_theme_stylebox_override("normal", sb(KO if on else Color(GR, .8))); b.add_theme_stylebox_override("hover", sb((KO if on else Color(GR, .8)).lightened(.12)))

func _ustawienia(m: MarginContainer) -> void:
	_tlo(.62); box.add_child(m); var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 9); m.add_child(v); var gl := HBoxContainer.new(); v.add_child(gl); var ty := napis("Ustawienia", 52, Color("ffe2a0"), fb); ty.size_flags_horizontal = SIZE_EXPAND_FILL; gl.add_child(ty); var g := guzik("Gotowe", func(): gra.zapisz(); wroc(), true, 190); gl.add_child(g); g.grab_focus.call_deferred()
	var s := ScrollContainer.new(); s.size_flags_vertical = SIZE_EXPAND_FILL; s.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED; v.add_child(s); var w := VBoxContainer.new(); w.add_theme_constant_override("separation", 10); w.size_flags_horizontal = SIZE_EXPAND_FILL; s.add_child(w); s.scroll_deadzone = 12
	var gf := [["Auto", -1], ["Niska", 0], ["Średnia", 1], ["Wysoka", 2]]; if not OS.has_feature("mobile"): gf.append(["Najwyższa", 3])
	_wiersz(w, "Grafika", gf, "grafika"); _wiersz(w, "Auta i ludzie", [["Mało", .55], ["Średnio", 1.0], ["Dużo", 1.5]], "ruch"); _wiersz(w, "Upływ czasu", [["Stoi", 0.0], ["Wolno", .5], ["Zwykły", 1.0], ["Szybko", 4.0]], "czas")
	_wiersz(w, "Otoczenie i morze", [["Cicho", 0.0], ["Średnio", .5], ["Głośno", 1.0]], "g_oto"); _wiersz(w, "Auta i kroki", [["Cicho", 0.0], ["Średnio", .5], ["Głośno", 1.0]], "g_efe"); _wiersz(w, "Głosy ludzi", [["Wyłącz", 0.0], ["Średnio", .5], ["Głośno", 1.0]], "g_glo")
	_wiersz(w, "Muzyka i radio", [["Wyłącz", 0.0], ["Średnio", .5], ["Głośno", 1.0]], "g_muz"); _wiersz(w, "Czułość kamery", [["Mała", .6], ["Zwykła", 1.0], ["Duża", 1.6]], "czul"); _wiersz(w, "Przepisy drogowe", [["Tak", true], ["Nie", false]], "przepisy"); _wiersz(w, "Kontrole policji", [["Tak", true], ["Nie", false]], "policja"); _wiersz(w, "Zmienna pogoda", [["Tak", true], ["Nie", false]], "pogoda"); _wiersz(w, "Strony przycisków", [["Zwykłe", false], ["Zamienione", true]], "strony"); if OS.has_feature("mobile"): _wiersz(w, "Drgania", [["Tak", true], ["Nie", false]], "drgania")
	_wiersz(w, "Kierowanie na ekranie", [["Strzałki", false], ["Gałka", true]], "galka_a"); _wiersz(w, "Kamera sama za plecy", [["Tak", true], ["Nie", false]], "za_plecy")
	_wiersz(w, "Licznik klatek", [["Nie", false], ["Tak", true]], "fps")

func _mapa(m: MarginContainer) -> void:
	_tlo(.7); box.add_child(m); var h := BoxContainer.new(); h.vertical = pion; h.add_theme_constant_override("separation", 26); m.add_child(h); mapa_ = Control.new(); mapa_.size_flags_horizontal = SIZE_EXPAND_FILL; mapa_.size_flags_vertical = SIZE_EXPAND_FILL; mapa_.clip_contents = true; mapa_.draw.connect(_rys_mape); mapa_.resized.connect(mapa_.queue_redraw); mapa_.gui_input.connect(_klik_mapy); h.add_child(mapa_)
	var v := VBoxContainer.new(); v.custom_minimum_size.x = 300; v.add_theme_constant_override("separation", 4); h.add_child(v); v.add_child(napis("San Ventura", 44, Color("ffe2a0"), fb)); v.add_child(napis("Dotknij mapy, a nawigacja\npoprowadzi cię na miejsce." if not pion else "Dotknij mapy, a nawigacja poprowadzi cię na miejsce.", 19, Color(1, 1, 1, .8)))
	var gr := GridContainer.new(); gr.columns = 2 if pion else 1; gr.add_theme_constant_override("h_separation", 26); gr.add_theme_constant_override("v_separation", 1); v.add_child(gr)
	for q: Dictionary in gra.miejsca: gr.add_child(napis(("%d. " % (gra.miejsca.find(q) + 1)) + (q.n if q.ok else "?"), 20, Color.WHITE if q.ok else Color(1, 1, 1, .6)))
	var r := Control.new(); r.size_flags_vertical = SIZE_EXPAND_FILL if not pion else SIZE_FILL; v.add_child(r)
	if gra.zaj.cel != null and gra.zaj.praca.is_empty(): v.add_child(guzik("Usuń cel", func(): gra.zaj.prowadz(null); otworz("mapa"), false, 300))
	var g := guzik("Wróć", _wstecz, true, 300); v.add_child(g); g.grab_focus.call_deferred()

func _uk() -> Array: var R := Rect2(-760, -760, 1590, 1010); var sk := minf(mapa_.size.x / R.size.x, mapa_.size.y / R.size.y); return [R, sk, Vector2((mapa_.size.x - R.size.x * sk) * .5, (mapa_.size.y - R.size.y * sk) * .5)]
func _klik_mapy(e: InputEvent) -> void:
	if not (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT): return
	if skad == "start" or gra.wn.srodek: return
	if not gra.zaj.praca.is_empty(): gra.powiedz("Najpierw skończ zajęcie."); return
	var u := _uk(); var q: Vector2 = (e.position - u[2]) / u[1] + u[0].position; if not u[0].has_point(q): return
	gra.dz.graj("klik", null, -8); var p := Vector3(q.x, 0, q.y); p.y = gra.grunt(p + Vector3(0, 250, 0)); gra.zaj.prowadz(p, "Cel z mapy"); gra.zaj.trasa = gra.zaj.droga(gra.srodek(), p); gra.zaj.trasa.append(p); mapa_.queue_redraw()

func _rys_mape() -> void:
	var t: Texture2D = load("res://swiat/mapa.png"); var R := Rect2(-760, -760, 1590, 1010); var s := mapa_.size; var sk := minf(s.x / R.size.x, s.y / R.size.y); var o := (s - R.size * sk) * .5; var N := 2048.0 / 1920.0
	mapa_.draw_texture_rect_region(t, Rect2(o, R.size * sk), Rect2((R.position + Vector2(960, 960)) * N, R.size * N)); var P := func(p: Vector3) -> Vector2: return o + (Vector2(p.x, p.z) - R.position) * sk
	var tr: PackedVector3Array = gra.zaj.trasa; for k in range(1, tr.size()): mapa_.draw_line(P.call(tr[k - 1]), P.call(tr[k]), Color(1, .55, .15), 6, true)
	for z: Array in gra.zaj.znaki(): var c: Vector2 = P.call(z[0]); mapa_.draw_circle(c, 12, GR, true, -1, true); mapa_.draw_texture_rect(gra.hud.ik[z[1]], Rect2(c - Vector2(9, 9), Vector2(18, 18)), false, z[2])
	if gra.zaj.cel != null: var c: Vector2 = P.call(gra.zaj.cel); mapa_.draw_circle(c, 13, Color.WHITE, true, -1, true); mapa_.draw_circle(c, 9, Color("ff5a3c"), true, -1, true)
	var i := 0
	for q: Dictionary in gra.miejsca:
		i += 1; var c: Vector2 = P.call(q.p); mapa_.draw_circle(c, 15, GR, true, -1, true); mapa_.draw_circle(c, 12.5, KO if q.ok else Color("5d6f8f"), true, -1, true); mapa_.draw_string(fb, c + Vector2(-20, 7), str(i), HORIZONTAL_ALIGNMENT_CENTER, 40, 20, Color.WHITE)
	if gra.moje and gra.auto != gra.moje: var c: Vector2 = P.call(gra.moje.global_position); mapa_.draw_circle(c, 14, GR, true, -1, true); mapa_.draw_texture_rect(gra.hud.ik.auto, Rect2(c - Vector2(10, 10), Vector2(20, 20)), false)
	var g: Vector2 = P.call(gra.srodek()); mapa_.draw_set_transform(g, -gra.kierunek(), Vector2.ONE); mapa_.draw_texture_rect(gra.hud.ik.strzalka, Rect2(-19, -20, 38, 38), false, Color("ffc65a")); mapa_.draw_set_transform(Vector2.ZERO)

func _unhandled_key_input(e: InputEvent) -> void:
	if not e.pressed or e.is_echo(): return
	if e.keycode == KEY_ESCAPE: _wstecz()

func wroc() -> void:
	if skad in ["start", "pauza"]: otworz(skad)
	else: gra.graj()

func _wstecz() -> void:
	match str_:
		"": otworz("pauza")
		"start": pass
		"pauza": gra.graj()
		"mandat": gra.pol.przyjmuje()
		"gierka": gra.graj(); if gra.zaj.po_quizie.is_valid(): gra.zaj.wynik("quiz", 0)
		"moda", "szafa", "wlosy", "warsztat": _cofnij_podglad(); gra.zapisz(); wroc()
		_: gra.zapisz(); wroc()

func _notification(w: int) -> void: if w == NOTIFICATION_WM_GO_BACK_REQUEST and gra: _wstecz()

# ── ekrany zajęć i sklepów ──
func lista(t: String, tlo := .62) -> VBoxContainer:   # tytuł, pieniądze, przycisk Gotowe i przewijana treść
	var m := MarginContainer.new(); m.set_anchors_preset(PRESET_FULL_RECT); for q: Array in [["left", (30 if pion else 54) + gra.hud.ml], ["right", (30 if pion else 54) + gra.hud.mr], ["top", 26 + gra.hud.mt], ["bottom", 26 + (40 if pion else 0)]]: m.add_theme_constant_override("margin_" + q[0], int(q[1]))
	m.mouse_filter = MOUSE_FILTER_IGNORE; _tlo(tlo); box.add_child(m); var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 12); m.add_child(v); var gl := HBoxContainer.new(); gl.add_theme_constant_override("separation", 18); v.add_child(gl)
	var ty := napis(t, 50 if not pion else 44, Color("ffe2a0"), fb); ty.size_flags_horizontal = SIZE_EXPAND_FILL; gl.add_child(ty); _kas = napis("%d zł" % gra.zaj.kasa, 38, Color("9ff0a8"), fb); gl.add_child(_kas); var g := guzik("Gotowe", _wstecz, true, 190); gl.add_child(g); g.grab_focus.call_deferred()
	var s := ScrollContainer.new(); s.size_flags_vertical = SIZE_EXPAND_FILL; s.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED; s.scroll_deadzone = 12; v.add_child(s); var w := VBoxContainer.new(); w.add_theme_constant_override("separation", 12); w.size_flags_horizontal = SIZE_EXPAND_FILL; s.add_child(w); return w

func boczny(t: String) -> VBoxContainer:   # lista z boku, żeby było widać bohatera
	_bok(); var m := MarginContainer.new(); m.set_anchors_preset(PRESET_FULL_RECT); for q: Array in [["left", (30 if pion else 54) + gra.hud.ml], ["right", 30], ["top", 24 + gra.hud.mt], ["bottom", 24 + (40 if pion else 0)]]: m.add_theme_constant_override("margin_" + q[0], int(q[1]))
	m.mouse_filter = MOUSE_FILTER_IGNORE; box.add_child(m); var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 10); v.size_flags_horizontal = SIZE_FILL if pion else SIZE_SHRINK_BEGIN; v.alignment = BoxContainer.ALIGNMENT_END if pion else BoxContainer.ALIGNMENT_BEGIN; m.add_child(v)
	var gl := HBoxContainer.new(); gl.add_theme_constant_override("separation", 20); v.add_child(gl); var ty := napis(t, 50, Color("ffe2a0"), fb); ty.size_flags_horizontal = SIZE_EXPAND_FILL; gl.add_child(ty); _kas = napis("%d zł" % gra.zaj.kasa, 38, Color("9ff0a8"), fb); gl.add_child(_kas)
	var s := ScrollContainer.new(); s.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED; s.scroll_deadzone = 12; s.custom_minimum_size = Vector2(440, 0); if pion: s.custom_minimum_size.y = 620
	else: s.size_flags_vertical = SIZE_EXPAND_FILL
	v.add_child(s); var w := VBoxContainer.new(); w.add_theme_constant_override("separation", 9); w.size_flags_horizontal = SIZE_EXPAND_FILL; s.add_child(w); v.add_child(guzik("Gotowe", _wstecz, true, 440)); return w

func pieniadze() -> void: if _kas: _kas.text = "%d zł" % gra.zaj.kasa
func _panel(k := .8) -> StyleBoxFlat: var s := sb(Color(GR, k), 18); s.content_margin_left = 12; s.content_margin_right = 12; return s

func karta(gr: Container, obr: String, t: String, pod: String, gz: String, f: Callable, w := 0.0, wys := 118.0) -> Button:
	var p := PanelContainer.new(); p.add_theme_stylebox_override("panel", _panel()); p.size_flags_horizontal = SIZE_EXPAND_FILL; p.custom_minimum_size.x = w; gr.add_child(p); var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 5); p.add_child(v)
	if obr != "" and ResourceLoader.exists(obr): var r := TextureRect.new(); r.texture = load(obr); r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; r.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED; r.custom_minimum_size.y = wys; r.mouse_filter = MOUSE_FILTER_IGNORE; v.add_child(r)
	var l := napis(t, 25); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; v.add_child(l); if pod != "": var l2 := napis(pod, 18, Color("ffe2a0")); l2.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; v.add_child(l2)
	var b := guzik(gz, f, false, 150); b.custom_minimum_size.y = 50; b.add_theme_font_size_override("font_size", 26); v.add_child(b); p.mouse_filter = MOUSE_FILTER_PASS; b.mouse_filter = MOUSE_FILTER_PASS; return b

func siatka(w: Container, kol: int) -> GridContainer: var g := GridContainer.new(); g.columns = kol; g.size_flags_horizontal = SIZE_EXPAND_FILL; g.add_theme_constant_override("h_separation", 12); g.add_theme_constant_override("v_separation", 12); w.add_child(g); return g

func sklep(t: String, L: Array) -> void: _skl = [t, L]; otworz("sklep")
func _sklep(_m: MarginContainer) -> void:
	var w := lista(_skl[0]); var gr := siatka(w, 2 if pion else 4); var T := Zajecia.towary()
	for n: String in _skl[1]: var q: Array = T[n]; karta(gr, "res://modele/mini/%s.webp" % n, q[0], "Siły +%d" % int(q[2] * 1.6) if q[2] > 0 else "Prezent do plecaka", "%d zł" % q[1], func(): gra.zaj.kup(n); pieniadze())

func wybor(kto: String, t: String, L: Array) -> void: _wy = [kto, t, L]; otworz("wybor")
func _wybor(_m: MarginContainer) -> void:
	_tlo(.35); var c := CenterContainer.new(); c.set_anchors_preset(PRESET_FULL_RECT); c.mouse_filter = MOUSE_FILTER_IGNORE; box.add_child(c); var p := PanelContainer.new(); p.add_theme_stylebox_override("panel", sb(Color(GR, .94), 26)); c.add_child(p); var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 12); p.add_child(v)
	v.add_child(napis(_wy[0], 42, Color("ffe2a0"), fb)); var l := napis(_wy[1], 25); l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; l.custom_minimum_size.x = 560; v.add_child(l); var pi := true
	for q: Array in _wy[2]:
		var f: Callable = q[1]; var b := guzik(q[0], func(): f.call(); if str_ == "wybor": gra.graj()
			, pi, 560); v.add_child(b); if pi: b.grab_focus.call_deferred()
		pi = false
	v.add_child(guzik("Dziękuję, nic więcej" if _wy[2].size() else "Dziękuję", gra.graj, false, 560))

var _man := {}
func mandat(d: Dictionary) -> void: _man = d; otworz("mandat")
func _mandat(_m: MarginContainer) -> void:   # bloczek mandatowy
	_tlo(.42); var c := CenterContainer.new(); c.set_anchors_preset(PRESET_FULL_RECT); c.mouse_filter = MOUSE_FILTER_IGNORE; box.add_child(c); var p := PanelContainer.new(); var st := sb(Color("fdf6e6"), 14, 3, Color("2b4a8f")); st.content_margin_left = 30; st.content_margin_right = 30; st.content_margin_top = 18; st.content_margin_bottom = 22; p.add_theme_stylebox_override("panel", st); c.add_child(p); var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 9); p.add_child(v); var sz := 660.0 if not pion else 610.0
	var N := func(t: String, r: int, k := Color("22304f"), f: Font = null) -> Label: var l := napis(t, r, k, f); l.add_theme_constant_override("outline_size", 0); return l
	var gl := HBoxContainer.new(); gl.custom_minimum_size.x = sz; v.add_child(gl); var ty: Label = N.call("Mandat", 52, Color("2b4a8f"), fb); ty.size_flags_horizontal = SIZE_EXPAND_FILL; gl.add_child(ty); var kt: Label = N.call(_man.kto, 24); gl.add_child(kt); v.add_child(HSeparator.new())
	for q: Array in _man.L: var h := HBoxContainer.new(); v.add_child(h); var a: Label = N.call(q[0], 25); a.size_flags_horizontal = SIZE_EXPAND_FILL; a.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; a.custom_minimum_size.x = sz - 250; h.add_child(a); var b: Label = N.call("%d zł, %d pkt" % [q[1], q[2]], 25, Color("b0322a")); b.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT; b.custom_minimum_size.x = 230; h.add_child(b)
	v.add_child(HSeparator.new()); var o: Label = N.call("Tyle kosztuje to na prawdziwej drodze. W grze płacisz jedną dziesiątą%s: %d zł. Punkty karne po tym mandacie: %d z 24." % [", a za pomoc połowę tego" if _man.pomoc else "", _man.gra, mini(24, gra.pol.suma() + _man.pk)], 22); o.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; o.custom_minimum_size.x = sz; v.add_child(o)
	var bx := BoxContainer.new(); bx.vertical = pion; bx.add_theme_constant_override("separation", 12); v.add_child(bx); var g := guzik("Przyjmuję, %d zł" % _man.gra, gra.pol.przyjmuje, true, sz if pion else sz * .46); bx.add_child(g); g.grab_focus.call_deferred(); bx.add_child(guzik("Odpowiem na pytania z przepisów", gra.pol.tlumaczy, false, sz if pion else sz * .54 - 12))

func _gierka(_m: MarginContainer) -> void:
	var g := Gierki.new(); box.add_child(g); g.set_anchors_and_offsets_preset(PRESET_FULL_RECT); g.start(gra_typ, gra); g.koniec.connect(func(n: int): gra.zaj.wynik(gra_typ, n); gra.graj()); var b := guzik("Koniec", _wstecz, false, 150); b.position = Vector2(26 + gra.hud.ml, 24 + gra.hud.mt); b.focus_mode = FOCUS_NONE; box.add_child(b)

func _cofnij_podglad() -> void:
	if str_ == "warsztat": gra.zaj.lakier(gra.zaj.auto_k)
	else: gra.zaj.odswiez()

func _moda(_m: MarginContainer) -> void: _ubrania(true)
func _szafa(_m: MarginContainer) -> void: _ubrania(false)
func _ubrania(sk: bool) -> void:
	var z: Zajecia = gra.zaj; var w := boczny("Butik" if sk else "Szafa"); _wybr = z.stroj; var G := {}; var ods := func():
		for k: String in G: var b: Button = G[k]; b.text = Zajecia.STROJE[k][0] + ("" if k in z.stroje else "  %d zł" % Zajecia.STROJE[k][1]) + ("  (na sobie)" if k == z.stroj else ""); _zazn(b, k == _wybr)
	for k: String in Zajecia.STROJE:
		if not sk and not k in z.stroje: continue
		var b := guzik("", func():
			if _wybr == k or k in z.stroje:
				if not k in z.stroje: if z.zaplac(Zajecia.STROJE[k][1]): z.stroje.append(k)
				if k in z.stroje: z.stroj = k; gra.zapisz()
			_wybr = k; gra.gracz.ubierz(Postac.new(gra.kto + ("_" + k if k != "" else ""), z.kolor_wl())); gra.gracz.p.graj("cieszy" if z.stroj == k else "stoi"); pieniadze(); ods.call(), false, 440)
		G[k] = b; w.add_child(b)
	ods.call(); w.add_child(napis("Dotknij raz, żeby przymierzyć,\ndrugi raz, żeby kupić." if sk else "Nowe stroje kupisz w butiku.", 20, Color(1, 1, 1, .85)))

func _wlosy(_m: MarginContainer) -> void:
	var z: Zajecia = gra.zaj; var w := boczny("Fryzjer"); w.add_child(napis("Nowy kolor kosztuje 15 zł.\nPierwsze dotknięcie to próba.", 20, Color(1, 1, 1, .85))); _wybr = z.wlosy; var gr := siatka(w, 2)
	for q: Array in Zajecia.WLOSY:
		var b := guzik(q[0], func():
			if _wybr == q[1] and z.wlosy != q[1]: if z.zaplac(15 if q[1] != "" else 0): z.wlosy = q[1]; gra.zapisz(); gra.powiedz("Nowa fryzura gotowa!")
			_wybr = q[1]; gra.gracz.ubierz(Postac.new(z.wyglad(), Color(q[1]) if q[1] != "" else Color(0, 0, 0, 0))); pieniadze(), false, 212); gr.add_child(b); if q[1] != "": b.add_theme_stylebox_override("normal", sb(Color(q[1]).darkened(.12)))

func _warsztat(_m: MarginContainer) -> void:
	var z: Zajecia = gra.zaj; var w := boczny("Lakiernia"); w.add_child(napis("Malowanie kosztuje 50 zł.\nPierwsze dotknięcie to próba.", 20, Color(1, 1, 1, .85))); _wybr = z.auto_k; var gr := siatka(w, 2)
	for q: Array in Zajecia.LAKIERY:
		var b := guzik(q[0], func():
			if _wybr == q[1] and z.auto_k != q[1]: if z.zaplac(50): z.auto_k = q[1]; gra.zapisz(); gra.powiedz("Auto ma nowy lakier: %s." % q[0].to_lower())
			_wybr = q[1]; z.podglad(q[1]); pieniadze(), false, 212); gr.add_child(b); b.add_theme_stylebox_override("normal", sb(Color(q[1]).darkened(.1)))

func _rowery(_m: MarginContainer) -> void:
	var z: Zajecia = gra.zaj; var w := lista("Sklep rowerowy"); var l := napis("Własny rower za 90 zł czeka przed sklepem, a potem pod twoim domem. Miejskie rowery na promenadzie są darmowe.", 22); l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; w.add_child(l); var gr := siatka(w, 2 if pion else 4)
	for q: Array in Zajecia.LAKIERY.slice(0, 9): var b := karta(gr, "res://modele/mini/a_rower.webp", q[0], "Mój rower" if z.rower_k == q[1] else "", "90 zł", func(): if z.zaplac(90): z.kup_rower(q[1]); gra.graj()
		); b.add_theme_stylebox_override("normal", sb(Color(q[1]).darkened(.1)))

func _salon(_m: MarginContainer) -> void:
	var z: Zajecia = gra.zaj; var w := lista("Salon aut"); var gr := siatka(w, 1 if pion else 3)
	for r: String in Zajecia.SALON:
		var q: Array = Zajecia.SALON[r]; var ma := r in z.garaz; var D: Array = Auto.DANE[r]; karta(gr, "res://modele/mini/a_%s.webp" % r, q[0], "%d km/h, przyspieszenie %d z 10" % [int(D[2] * 3.6), int(minf(10, D[1] * .85))], ("Jeździsz nim" if z.auto_r == r else "Wybieram") if ma else "%d zł" % q[1], func():
			if not r in z.garaz: if z.zaplac(q[1]): z.garaz.append(r)
			if r in z.garaz: z.wybierz_auto(r); gra.zapisz(); gra.powiedz("%s czeka na najbliższym parkingu. Pokazuje go mapa." % q[0]); gra.graj()
			, 0, 150)

func _prace(_m: MarginContainer) -> void:
	var z: Zajecia = gra.zaj; var w := lista("Zajęcia w San Ventura"); var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 10); w.add_child(h); var i := 0
	for t: String in ["Prace", "Wyścigi", "Postępy"]: var b := guzik(t, func(): _zak = ["Prace", "Wyścigi", "Postępy"].find(t); otworz("prace"), false, 190); _zazn(b, i == _zak); h.add_child(b); i += 1
	if _zak == 2:
		w.add_child(napis("Ukończono %d%% gry" % z.procent(), 36, Color("ffe2a0"), fb))
		for q: Array in z.postep(): var r := HBoxContainer.new(); r.add_theme_constant_override("separation", 14); w.add_child(r); var l := napis(q[0], 25); l.custom_minimum_size.x = 330; r.add_child(l); var pb := ProgressBar.new(); pb.max_value = q[2]; pb.value = q[1]; pb.show_percentage = false; pb.custom_minimum_size = Vector2(230, 22); pb.size_flags_vertical = SIZE_SHRINK_CENTER; pb.size_flags_horizontal = SIZE_EXPAND_FILL; pb.add_theme_stylebox_override("background", sb(Color(1, 1, 1, .15), 11)); pb.add_theme_stylebox_override("fill", sb(KO, 11)); r.add_child(pb); r.add_child(napis("%d z %d" % [q[1], q[2]], 24))
		var pl := []; for n: String in z.plecak: if Zajecia.towary().has(n) and int(z.plecak[n]) > 0: pl.append("%s ×%d" % [Zajecia.towary()[n][0], int(z.plecak[n])])
		w.add_child(napis("Plecak: " + (", ".join(pl) if pl.size() else "pusty"), 24)); w.add_child(napis("Prezent z plecaka możesz podarować spotkanej osobie.", 20, Color(1, 1, 1, .8))); return
	for q: Array in z.lista_prac(_zak):   # [ikona, nazwa, opis, miejsce]
		var p := PanelContainer.new(); p.add_theme_stylebox_override("panel", _panel()); w.add_child(p); var r := HBoxContainer.new(); r.add_theme_constant_override("separation", 14); p.add_child(r); var t := TextureRect.new(); t.texture = gra.hud.ik[q[0]]; t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED; t.custom_minimum_size = Vector2(44, 44); r.add_child(t)
		var v := VBoxContainer.new(); v.size_flags_horizontal = SIZE_EXPAND_FILL; v.add_theme_constant_override("separation", 1); r.add_child(v); v.add_child(napis(q[1], 26)); var l := napis(q[2], 19, Color("ffe2a0")); l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; v.add_child(l); var c: Vector3 = q[3]; var b := guzik("Prowadź", func(): gra.graj(); z.prowadz(c, q[1]); gra.powiedz("Nawigacja: %s. Trasę widać na mapce." % q[1]), false, 150); b.size_flags_vertical = SIZE_SHRINK_CENTER; b.disabled = not z.praca.is_empty() or skad == "start"; r.add_child(b)
