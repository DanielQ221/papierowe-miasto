# Małe gry w budynkach: melodia, lody, strzał w dziesiątkę, trening, przepisy i taniec
class_name Gierki
extends Control

const GR := Color(.055, .1, .19)
const KO := Color("ff7a45")
const PAD := [Color("e8503c"), Color("f4b93a"), Color("3f9a5a"), Color("3f7fc8")]
const TYT := {melodia = ["Powtórz melodię", "Posłuchaj i dotykaj pól w tej samej kolejności."], lody = ["Złap lody", "Przesuwaj rożek w lewo i w prawo."], cel = ["Trafienie", "Dotknij, gdy kreska jest w zielonym polu."], trening = ["Trening", "Dotykaj na zmianę lewej i prawej strony."], quiz = ["Znasz przepisy?", "Wybierz dobrą odpowiedź."], taniec = ["Rytm", "Dotknij pola, gdy kółko dojdzie do obręczy."]}
const PYT := [
	["Jakie światło pozwala przejść przez ulicę?", "Zielone", "Czerwone", "Żółte"], ["Gdzie najlepiej przechodzić przez jezdnię?", "Na pasach", "Między autami", "Na zakręcie"], ["Co robisz przed wejściem na pasy?", "Patrzę w lewo, w prawo i znów w lewo", "Biegnę prosto", "Zamykam oczy"],
	["Który numer wzywa pomoc w całej Polsce?", "112", "555", "007"], ["Jak szybko wolno jechać autem w mieście?", "50 km/h", "90 km/h", "140 km/h"], ["Co zapinasz przed ruszeniem autem?", "Pasy", "Kurtkę", "Plecak"],
	["Jedzie karetka na sygnale. Co robi kierowca?", "Ustępuje jej drogi", "Ściga się z nią", "Staje na środku"], ["Co chroni głowę rowerzysty?", "Kask", "Czapka z daszkiem", "Okulary"], ["Po której stronie jeździmy w Polsce?", "Po prawej", "Po lewej", "Środkiem"],
	["Piłka wpadła na jezdnię. Co robisz?", "Staję i proszę dorosłego", "Biegnę po nią", "Rzucam drugą"], ["Co pomaga kierowcy zobaczyć cię w nocy?", "Odblask", "Ciemna kurtka", "Szalik"], ["Gdzie idziesz, gdy nie ma chodnika?", "Lewą stroną drogi", "Środkiem drogi", "Prawą stroną drogi"],
	["Co znaczy migające zielone światło?", "Zaraz będzie czerwone", "Można tańczyć", "Zepsuło się"], ["Gdzie siadają małe dzieci w aucie?", "W foteliku z tyłu", "Na kolanach z przodu", "W bagażniku"], ["Czy przez pasy wolno przebiegać?", "Nie, przechodzi się spokojnie", "Tak, zawsze", "Tylko w sobotę"]]
var gra: Node
var typ := "melodia"
var t := 0.0
var pkt := 0
var kon := -1.0
var ft: Font = Hud.grube()
var fb: Font = load("res://czcionki/BebasNeue-Regular.ttf")
var L: Array = []
var kro := 0
var pok := true
var bl := [0.0, 0.0, 0.0, 0.0]
var x := .5
var cx := .5
var ost := -1
var zle := 0
var kom := ""
var odp: Array = []
var hud_k: Callable
signal koniec(n: int)

func start(ty: String, g: Node) -> void:
	typ = ty; gra = g; set_anchors_preset(PRESET_FULL_RECT); mouse_filter = MOUSE_FILTER_STOP; process_mode = PROCESS_MODE_ALWAYS; focus_mode = FOCUS_ALL; grab_focus.call_deferred(); t = -1.2
	match typ:
		"melodia": for i in 12: L.append(randi() % 4)
		"quiz": var P := range(PYT.size()); P.shuffle(); L = P.slice(0, 5); _pytanie()
		"taniec": for i in 18: L.append({t = 1.2 + i * (.8 if i < 8 else .62) - (0.0 if i < 8 else -.18 * 8), k = randi() % 4, ok = 0})
	if typ == "melodia": kro = 0; ost = 1

func _pytanie() -> void: odp = [1, 2, 3]; odp.shuffle(); zle = 0; kom = ""
func ton(k: int) -> void: bl[k] = .32; gra.dz.graj("ton", null, -3, [.75, 1.0, 1.26, 1.5][k]); gra.dz.pula[gra.dz._i].pitch_scale = [.75, 1.0, 1.26, 1.5][k]

func pole(k: int) -> Rect2:   # cztery pola: melodia i taniec
	var s := size; var pi := s.y > s.x; var w := minf(s.x * (.2 if not pi else .42), 250.0); var od := 18.0
	if pi and typ == "melodia": return Rect2(s.x * .5 + (k % 2 - 1) * (w + od) + od * .5, s.y * .4 + (k / 2) * (w + od), w, w)
	if pi: w = s.x * .215; od = 14.0
	return Rect2(s.x * .5 + (k - 2) * (w + od) + od * .5, s.y * (.46 if typ == "melodia" else .66), w, w * (.95 if typ == "melodia" else .62))

func odpowiedz(i: int) -> Rect2: var w := minf(size.x - 80, 760); return Rect2((size.x - w) * .5, size.y * .42 + i * 96, w, 82)

func _gui_input(e: InputEvent) -> void:
	if e is InputEventMouseMotion: cx = clampf(e.position.x / size.x, .06, .94)
	elif e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT: cx = clampf(e.position.x / size.x, .06, .94); dotyk(e.position); accept_event()
	elif e is InputEventKey and e.pressed and not e.echo:
		var k: int = {KEY_1: 0, KEY_2: 1, KEY_3: 2, KEY_4: 3, KEY_A: 0, KEY_S: 1, KEY_D: 2, KEY_F: 3, KEY_LEFT: 0, KEY_RIGHT: 3}.get(e.keycode, -1)
		if e.keycode == KEY_SPACE: dotyk(Vector2(size.x * .5, size.y * .6)); accept_event()
		elif k >= 0: accept_event(); dotyk(odpowiedz(k).get_center() if typ == "quiz" else (Vector2(size.x * (.2 if k == 0 else .8), size.y * .6) if typ in ["trening", "lody"] else pole(k).get_center()))

func _input(e: InputEvent) -> void:   # drugi kciuk też się liczy
	if e is InputEventScreenTouch and e.pressed and e.index > 0: dotyk(e.position)

func dotyk(p: Vector2) -> void:
	if kon >= 0 or t < 0: return
	match typ:
		"melodia":
			if pok: return
			for k in 4:
				if not pole(k).has_point(p): continue
				ton(k); if L[kro] != k: gra.dz.graj("pudlo", null, -6); _stop(); return
				kro += 1; if kro >= ost: pkt = ost; ost += 1; kro = 0; pok = true; t = 0.0; if ost > L.size(): _stop()
				return
		"cel":
			var od := absf(_kr() - .5); if od < _sz() * .5: pkt += 1; gra.dz.graj("zbierz", null, -3); kom = "Trafione!"
			else: gra.dz.graj("pudlo", null, -8); kom = "Obok"
			kro += 1; if kro >= 8: _stop()
		"trening":
			var s := 0 if p.x < size.x * .5 else 1; if s != ost: ost = s; x = minf(1.0, x + .034); pkt += 1; bl[s] = .15; gra.dz.graj("tik", null, -9)
			else: x = maxf(0, x - .02)
		"quiz":
			if kom != "": return
			for i in 3:
				if not odpowiedz(i).has_point(p): continue
				zle = i + 1; if odp[i] == 1: pkt += 1; kom = "Dobrze!"; gra.dz.graj("zbierz", null, -2)
				else: kom = "Dobra odpowiedź: " + PYT[L[kro]][1]; gra.dz.graj("pudlo", null, -8)
				bl[0] = 1.5 if odp[i] == 1 else 2.8
		"taniec":
			for k in 4:
				if not pole(k).has_point(p): continue
				bl[k] = .2; var naj = null; for q: Dictionary in L: if q.ok == 0 and q.k == k and absf(q.t - t) < .3 and (naj == null or absf(q.t - t) < absf(naj.t - t)): naj = q
				if naj != null: naj.ok = 1; pkt += 1; ton(k); kom = "Super!" if absf(naj.t - t) < .13 else "Dobrze"
				else: kom = "Za szybko"
		"lody": pass

func _kr() -> float: return .5 + .47 * sin(t * (2.1 + kro * .32) + kro * 1.3)
func _sz() -> float: return .3 - kro * .022
func _stop() -> void: kon = 0.0; gra.dz.graj("wygrana" if pkt > 2 else "stuk_maly", null, -5)

func _process(dt: float) -> void:
	queue_redraw(); var pt := t; t += dt; for i in 4: bl[i] = maxf(0, bl[i] - dt)
	if kon >= 0:
		kon += dt; if kon > 1.9: set_process(false); koniec.emit(pkt)
		return
	if t < 0: return
	match typ:
		"melodia":
			if not pok: return
			var od := .62 - minf(.26, ost * .03); var i := int((t - .5) / od); var j := int((pt - .5) / od) if pt >= .5 else -1; if t < .5 or i == j: return
			if i < ost: ton(L[i])
			else: pok = false; kro = 0
		"lody":
			if Input.is_physical_key_pressed(KEY_LEFT) or Input.is_physical_key_pressed(KEY_A): cx = maxf(.06, cx - dt * .9)
			if Input.is_physical_key_pressed(KEY_RIGHT) or Input.is_physical_key_pressed(KEY_D): cx = minf(.94, cx + dt * .9)
			x = lerpf(x, cx, minf(1, dt * 16)); if fposmod(t, .8) < dt and t < 24: L.append({x = randf_range(.1, .9), y = -.05, v = randf_range(.32, .46) + t * .008, k = randi() % 5})
			for q: Dictionary in L.duplicate():
				q.y += q.v * dt; if q.y > .74 and q.y < .84 and absf(q.x - x) * size.x < 70: L.erase(q); pkt += 1; gra.dz.graj("zbierz", null, -4)
				elif q.y > .97: L.erase(q); zle += 1; gra.dz.graj("plusk", null, -16)
			if zle >= 4 or t > 28: _stop()
		"cel": if t > 40: _stop()
		"trening": x = maxf(0, x - dt * .075); if t > 14: _stop()
		"quiz":
			if kom == "" or bl[0] > 0: return
			kro += 1; if kro >= L.size(): _stop()
			else: _pytanie()
		"taniec": if t > L[-1].t + 1.0: pkt = mini(pkt, 18); _stop()

func nap(p: Vector2, s: String, r: int, k := Color.WHITE, f: Font = null, wsz := -1.0) -> void:   # napis wyśrodkowany
	var ff := f if f else ft; var w := wsz if wsz > 0 else size.x - 40; draw_multiline_string_outline(ff, p - Vector2(w * .5, 0), s, HORIZONTAL_ALIGNMENT_CENTER, w, r, -1, 7, Color(GR, .8 * k.a)); draw_multiline_string(ff, p - Vector2(w * .5, 0), s, HORIZONTAL_ALIGNMENT_CENTER, w, r, -1, k)
func pud(r: Rect2, k: Color, ro := 22, ob := 0) -> void: var s := StyleBoxFlat.new(); s.bg_color = k; s.set_corner_radius_all(ro); s.set_border_width_all(ob); s.border_color = Color.WHITE; draw_style_box(s, r)

func _draw() -> void:
	var s := size; var c := s * .5; draw_rect(Rect2(Vector2.ZERO, s), Color(GR, .8)); nap(Vector2(c.x, s.y * .13), TYT[typ][0], 62, Color("ffe2a0"), fb); nap(Vector2(c.x, s.y * .13 + 44), TYT[typ][1], 26, Color(1, 1, 1, .9))
	if typ != "quiz": nap(Vector2(c.x, s.y * .13 + 92), {melodia = "Nutki: %d", lody = "Gałki: %d", cel = "Trafienia: %d z 8", trening = "Powtórzenia: %d", taniec = "Kroki: %d z 18"}[typ] % pkt, 30, KO.lightened(.3))
	match typ:
		"melodia": for k in 4: pud(pole(k), PAD[k].lightened(.45) if bl[k] > 0 else PAD[k].darkened(.25 if pok else 0.0), 26, 5 if bl[k] > 0 else 0)
		"taniec":
			for k in 4:
				var r := pole(k); pud(r, PAD[k].lightened(.35) if bl[k] > 0 else PAD[k].darkened(.2), 22); var o := Vector2(r.get_center().x, r.position.y - 46); draw_arc(o, 34, 0, TAU, 40, Color.WHITE, 4, true)
				for q: Dictionary in L: if q.k == k and q.ok == 0 and q.t - t < 1.5 and q.t - t > -.3: draw_circle(o - Vector2(0, (q.t - t) * s.y * .27), 27, PAD[k].lightened(.25), true, -1, true)
			nap(Vector2(c.x, s.y * .97), kom, 30)
		"cel":
			var w := minf(s.x - 100, 860); var r := Rect2(c.x - w * .5, s.y * .52, w, 74); pud(r, Color(1, 1, 1, .16), 37); pud(Rect2(c.x - w * _sz() * .5, r.position.y, w * _sz(), 74), Color("3f9a5a"), 18); var kx := r.position.x + w * _kr(); pud(Rect2(kx - 7, r.position.y - 16, 14, 106), Color("fff2d0"), 7); nap(Vector2(c.x, s.y * .52 + 150), kom, 34)
		"trening":
			var h := s.y * .42; var r := Rect2(c.x - 48, s.y * .42, 96, h); pud(r, Color(1, 1, 1, .15), 30); pud(Rect2(r.position.x + 8, r.end.y - 8 - (h - 16) * x, 80, maxf(24, (h - 16) * x)), KO.lerp(Color("5fe08a"), x), 24)
			for i in 2: var p := Vector2(s.x * (.22 if i == 0 else .78), s.y * .62); draw_circle(p, 86 + bl[i] * 90, Color(1, 1, 1, .85) if ost != i else Color(1, 1, 1, .2), true, -1, true); nap(p + Vector2(0, 16), "Lewa" if i == 0 else "Prawa", 40, GR if ost != i else Color.WHITE, fb, 200)
			nap(Vector2(c.x, s.y * .97), "Jeszcze %d s" % maxi(0, int(ceil(14 - maxf(0, t)))), 30)
		"lody":
			for q: Dictionary in L: draw_circle(Vector2(q.x * s.x, q.y * s.y), 34, [Color("ff9ac0"), Color("fff0c8"), Color("9a6a48"), Color("9fe0b0"), Color("8fc8ff")][q.k], true, -1, true); draw_circle(Vector2(q.x * s.x - 10, q.y * s.y - 12), 9, Color(1, 1, 1, .55), true, -1, true)
			var p := Vector2(x * s.x, s.y * .82); draw_colored_polygon(PackedVector2Array([p + Vector2(-58, -8), p + Vector2(58, -8), p + Vector2(0, 120)]), Color("d89a52")); pud(Rect2(p.x - 64, p.y - 22, 128, 24), Color("f0b46a"), 10); for i in mini(pkt, 3): draw_circle(p + Vector2((i - 1) * 34, -40), 32, [Color("ff9ac0"), Color("fff0c8"), Color("8fc8ff")][i], true, -1, true)
			for i in 4: draw_circle(Vector2(s.x - 60 - i * 40, 60), 14, Color(1, 1, 1, .2) if i < zle else KO, true, -1, true)
		"quiz":
			var P: Array = PYT[L[mini(kro, L.size() - 1)]]; nap(Vector2(c.x, s.y * .13 + 92), "Pytanie %d z 5" % mini(5, kro + 1), 26, KO.lightened(.3)); nap(Vector2(c.x, s.y * .35), P[0], 36, Color.WHITE, null, minf(s.x - 60, 980))
			for i in 3: var r := odpowiedz(i); pud(r, _kol(i), 20); nap(Vector2(c.x, r.get_center().y + 10), P[odp[i]], 29, Color.WHITE, null, r.size.x - 20)
	if t < 0 and typ != "quiz": nap(Vector2(c.x, s.y * .36), "Uwaga...", 54, Color.WHITE, fb)
	if kon >= 0: pud(Rect2(c.x - 230, s.y * .42, 460, 150), Color(GR, .96), 30, 4); nap(Vector2(c.x, s.y * .42 + 66), "Brawo!" if pkt > 2 else "Koniec", 60, Color("ffe2a0"), fb, 440); nap(Vector2(c.x, s.y * .42 + 116), "Wynik: %d" % pkt, 34, Color.WHITE, null, 440)

func _kol(i: int) -> Color:
	if kom == "": return Color(1, 1, 1, .17)
	return Color("3f9a5a") if odp[i] == 1 else (Color("b8483a") if zle == i + 1 else Color(1, 1, 1, .1))
