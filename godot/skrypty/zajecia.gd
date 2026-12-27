# Zajęcia w otwartym świecie: pieniądze, prace, wyścigi, muszle, nawigacja, sklepy, młyn, film i postępy
class_name Zajecia
extends Node3D

const STROJE := {"": ["Zwykły strój", 0], "plaza": ["Strój plażowy", 60], "sport": ["Strój sportowy", 80], "elegant": ["Elegancki strój", 150], "kurier": ["Strój kuriera", 90], "taxi": ["Strój taksówkarza", 90]}
const SALON := {miejski = ["Fala", 600], retro = ["Żółw 126", 450], auto = ["Bryza", 800], kombi = ["Bryza Kombi", 900], sedan = ["Komodor", 1200], pickup = ["Kaktus", 1300], van = ["Skrzynka", 1100], suv = ["Wydma", 1500], jeep = ["Skałołaz", 1700], sport = ["Kometa", 3000]}
const LAKIERY := [["Czerwony", "c8201c"], ["Pomarańczowy", "f07a2a"], ["Żółty", "f2b21c"], ["Zielony", "3f9a4a"], ["Morski", "2f8f7c"], ["Niebieski", "2a62b0"], ["Błękitny", "6db4e0"], ["Fioletowy", "7a4fb0"], ["Różowy", "f08aa8"], ["Biały", "f4f2ec"], ["Srebrny", "9aa5ab"], ["Czarny", "20242a"]]
const WLOSY := [["Własne", ""], ["Czarne", "1c1a1e"], ["Brązowe", "6a4028"], ["Rude", "c4552a"], ["Blond", "ecc76a"], ["Różowe", "ff7fb0"], ["Niebieskie", "4a8fe8"], ["Zielone", "4fb06a"], ["Fioletowe", "9a5fd0"]]
const FAKTY := ["Mewy piją słoną wodę. Sól usuwają przez dziób.", "Ośmiornica ma trzy serca.", "Muszla to domek, który ślimak morski buduje sam.", "Delfiny śpią tylko połową mózgu naraz.", "Fale robi głównie wiatr, a przypływy Księżyc.", "Rozgwiazda potrafi odbudować utracone ramię.", "Najdłuższy szlak rowerowy świata ma tysiące kilometrów.", "Żółwie morskie wracają na plażę, na której się urodziły.", "Pszczoła tańcem pokazuje, gdzie są kwiaty.", "Palma kokosowa żyje nawet sto lat.", "Światło latarni morskiej widać z ponad dwudziestu kilometrów.", "Gołąb potrafi wrócić do domu z bardzo daleka."]
const WYSCIGI := [
	{n = "Runda po Starym Mieście", typ = "auto", p = [[8, 0], [110, 0], [110, -85], [110, -170], [0, -170], [-110, -170], [-110, -85], [-110, 0], [-40, 0]], v = [11.5, 9.0, 6.5]},
	{n = "Promenada na czas", typ = "auto", p = [[-318, 0], [-220, 0], [-110, 0], [0, 0], [110, 0], [220, 0], [318, 0]], v = [17.0, 13.0, 9.5]},
	{n = "Nad jezioro", typ = "auto", trasa = [[0, -335], [-15, -625]], v = [12.0, 9.5, 7.0]},
	{n = "Droga do latarni", typ = "auto", trasa = [[325, 0], [655, 40]], v = [14.0, 11.0, 8.0]},
	{n = "Zatoka motorówką", typ = "lodz", p = [[141, 135], [70, 175], [-10, 205], [-95, 190], [-80, 120], [0, 135], [70, 120], [141, 150]], v = [13.0, 10.0, 7.5]},
	{n = "Rowerem po promenadzie", typ = "rower", p = [[-290, 10], [-230, 10], [-170, 10], [-110, 10], [-50, 10], [10, 10], [70, 10], [130, 10], [190, 10], [250, 10]], v = [8.6, 7.2, 5.5]},
	{n = "Bieg po plaży", typ = "bieg", p = [[-20, 30], [-50, 33], [-80, 30], [-110, 33], [-80, 40], [-50, 40], [-20, 34]], v = [5.6, 4.7, 3.8]}]
var gra: Node
var kasa := 50
var stroj := ""
var stroje: Array = [""]
var wlosy := ""
var garaz: Array = ["sport"]
var auto_r := "sport"
var auto_k := "d81f1c"
var muszle: Array = []
var medale := {}
var stat := {}
var kond := 100.0
var plecak := {}
var dzien := 1
var dni := {}
var lornetka := false
var rower_k := ""
# to, co właśnie trwa
var praca := {}
var cel = null               # dokąd prowadzi nawigacja
var cel_n := ""
var trasa := PackedVector3Array()
var pkty: Array[Dictionary] = []
var mus: Array[Dictionary] = []
var spec: Array[Auto] = []   # taksówka, karetka, autobus, traktor, jeep
var lodzie: Array[Lodz] = []
var rowery: Array[Dictionary] = []
var smieci: Array[Dictionary] = []
var osoby: Array[Dictionary] = []   # ludzie, którzy dają zadania
var brama: MeshInstance3D
var brama2: MeshInstance3D
var slup: MeshInstance3D
var pilka: RigidBody3D
var hus: Array[Dictionary] = []
var ogien: Node3D
var _t := 0.0
var _tg := 0.0
var film_ := {}
var mlyn_ := {}
var _pok: Node3D

# ── zapis ──
func do_zapisu() -> Dictionary: return {kasa = kasa, stroj = stroj, stroje = stroje, wlosy = wlosy, garaz = garaz, auto_r = auto_r, auto_k = auto_k, muszle = muszle, medale = medale, stat = stat, kond = kond, plecak = plecak, dzien = dzien, dni = dni, lornetka = lornetka, rower_k = rower_k}
func z_zapisu(d: Dictionary) -> void:
	for k: String in do_zapisu():
		if not d.has(k): continue
		var a = get(k); var b = d[k]
		if a is int or a is float:
			if b is int or b is float: set(k, int(b) if a is int else float(b))
		elif typeof(a) == typeof(b): set(k, b)
	kasa = maxi(0, kasa); if not STROJE.has(stroj): stroj = ""
	if not Auto.DANE.has(auto_r): auto_r = "sport"
	kond = clampf(kond, 100, 200); muszle = muszle.map(func(q): return int(q))

func wyglad() -> String: return gra.kto + ("_" + stroj if stroj != "" else "")
func kolor_wl() -> Color: return Color(wlosy) if wlosy != "" else Color(0, 0, 0, 0)
func postac() -> Postac: return Postac.new(wyglad(), kolor_wl())
func odswiez() -> void: gra.gracz.ubierz(postac()); if gra.auto and not gra.zajety: gra.auto.posadz(gra._kierowca())
func daj(n: int, z := "") -> void: kasa += n; gra.dz.graj("moneta", null, -4); gra.hud.kasa_b = 1.0; gra.powiedz("+%d zł%s" % [n, ": " + z if z != "" else ""], Color("ffd970"))
func zaplac(n: int) -> bool:
	if kasa < n: gra.powiedz("Brakuje ci %d zł. Zarobisz je w pracach z Ratusza." % (n - kasa)); gra.dz.graj("pudlo", null, -8); return false
	kasa -= n; gra.hud.kasa_b = 1.0; gra.dz.graj("kup", null, -4); return true
func licz(k: String, co: String) -> void:   # różne rzeczy liczone po jednym razie
	if not stat.has(k): stat[k] = []
	if stat[k] is Array and not co in stat[k]: stat[k].append(co)
func plus(k: String, n := 1) -> void: stat[k] = int(stat.get(k, 0)) + n
func raz_dziennie(k: String) -> bool:
	if int(dni.get(k, 0)) == dzien: return false
	dni[k] = dzien; return true

func postep() -> Array:   # [nazwa, ile, z ilu]
	var gw: int = gra.miejsca.filter(func(m): return m.ok).size(); var md := 0; for k: String in medale: md += 1 if medale[k].size() and medale[k][1] == 0 else 0
	return [["Gwiazdki", gw, gra.miejsca.size()], ["Muszelki", muszle.size(), mus.size()], ["Złote medale", md, WYSCIGI.size()], ["Odwiedzone wnętrza", stat.get("wnetrza", []).size(), Wnetrza.TYPY.size()], ["Pogłaskane zwierzęta", mini(25, stat.get("zwierzeta", []).size()), 25], ["Wykonane prace", mini(50, int(stat.get("prace", 0))), 50]]
func procent() -> int:
	var s := 0.0; var L := postep(); for q: Array in L: s += float(q[1]) / maxf(1, q[2])
	return int(s / L.size() * 100)

# ── start: rzeczy w świecie ──
func dodaj(p: Vector3, r: float, t: String, op: String, ik: String, f: Callable, jest := Callable()) -> Dictionary: var d := {p = p, r = r, t = t, op = op, ik = ik, f = f, jest = jest, dy = 1.6}; pkty.append(d); return d

func start(g: Node) -> void:
	gra = g; var D: Dictionary = g.sw.dane; brama = _brama(5.0, Color("ff9a3c")); brama2 = _brama(3.2, Color("5fb8ff")); slup = _brama(1.6, Color("5fe08a")); _muszle()
	# pojazdy, które zawsze stoją na swoim miejscu
	for q: Array in [["taxi", "f2b21c", 33.0, 5.4, PI * .5], ["karetka", "f4f2ec", 39.0, -257.6, PI * .5], ["bus", "2f8f7c", 230.0, -4.0, -PI * .5], ["jeep", "46513a", D.kemping.x, D.kemping.z, 0.0], ["traktor", "c8201c", D.farma.traktor[0], D.farma.traktor[2], D.farma.traktor[3]]]:
		var a := Auto.new(q[0], Color(q[1])); add_child(a); var p := Vector3(q[2], 0, q[3]); var h: float = q[4]
		if q[0] == "jeep": var s := _pobocze(p); p = s[0]; h = s[1]
		p.y = g.grunt(p + Vector3(0, 80, 0)) + .03
		if q[0] == "traktor": h = _wolny_kierunek(p, h)
		a.freeze = true; a.zaparkowane = true; a.global_transform = Transform3D(Basis(Vector3.UP, h), p); a.reset_physics_interpolation(); a.set_meta("dom", a.global_transform); spec.append(a)
	for q: Array in [["motorowka", 144.2, 107.5, 0.0], ["slizgacz", 138.35, 107.5, 0.0], ["motorowka", -139.5, 128.0, PI], ["slizgacz", -80.0, 74.0, .4]]:
		var a := Lodz.new(q[0]); add_child(a); a.freeze = true; a.global_transform = Transform3D(Basis(Vector3.UP, q[3]), Vector3(q[1], -.05, q[2])); a.dom = a.global_transform; a.reset_physics_interpolation(); lodzie.append(a)
	for i in 22:   # miejskie rowery: promenada, park, przystań, wzgórza
		var x := -300.0 + (i / 2) * 60.0; var p := Vector3(x + (i % 2) * .9, 2.14, 8.0); if i >= 20: p = Vector3(-262 + (i % 2) * .9, 2.14, -268.4)
		_stojak(p, PI * .06, Color(["2fa6a0", "f4b93a", "e8503c", "3f7fc8"][i % 4]))
	for i in WYSCIGI.size(): _start_wyscigu(i)
	if rower_k != "": _moj_rower()
	_osoby(); _place(); _pilka(); set_physics_process(true)

func _wolny_kierunek(p: Vector3, h: float) -> float:   # przodem tam, gdzie jest najwięcej miejsca
	var b := h; var nd := 0.0; var sp := get_world_3d().direct_space_state
	for i in 16:
		var a := h + i * TAU / 16; var f := Vector3(sin(a), 0, cos(a)); var m := 99.0
		for s: float in [-1.0, 0.0, 1.0]: var o := p + Vector3(f.z, 0, -f.x) * s + Vector3(0, 1.0, 0); var r := sp.intersect_ray(PhysicsRayQueryParameters3D.create(o, o + f * 30, 1 | 2)); m = minf(m, o.distance_to(r.position) if r else 30.0)
		if m > nd + .5: nd = m; b = a
	return b

func _pobocze(p: Vector3) -> Array:   # miejsce na poboczu najbliższej drogi
	var r := rzut(p); var q: Array = gra.ruch.pkt(r[0], 1, 0, r[1]); var bok: Vector3 = q[1].cross(Vector3.UP).normalized(); return [q[0] + bok * 3.3, atan2(q[1].x, q[1].z)]

func _brama(r: float, k: Color) -> MeshInstance3D:
	var c := CylinderMesh.new(); c.top_radius = r; c.bottom_radius = r; c.height = 1.0; c.radial_segments = 40; c.rings = 1; c.cap_top = false; c.cap_bottom = false; var m := ShaderMaterial.new(); m.shader = load("res://shadery/znak.gdshader"); m.set_shader_parameter("kol", k); var o := MeshInstance3D.new(); o.mesh = c; o.material_override = m; o.scale.y = 3.2 if r > 2 else 26.0; o.visible = false; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(o); return o

func _pokaz(o: MeshInstance3D, p, w := -1.0) -> void:
	o.visible = p != null
	if p != null: if w > 0: o.scale.y = w
		
	if p != null: o.position = (p as Vector3) + Vector3(0, o.scale.y * .5 - .05, 0)

# ── muszelki ──
func _muszle() -> void:
	var L := []; for i in 26: var x := -322.0 + i * 25.4; L.append([x, clampf(24.0 + 21.0 * fposmod(sin(i * 12.9) * 43.7, 1.0), 20, Teren.brzeg(x) - 7.0)])
	L += [[-150, 126], [-168, 60], [148, 94], [90, 95], [-15, -615], [62, -601], [672, 30], [655, -8], [-239, -286.6], [-280, -318], [0, -446], [8.6, -205], [275, -205], [-318, -161.5]]; var me: Mesh
	var g: Node3D = (load("res://modele/towary/muszla.glb") as PackedScene).instantiate(); me = (g.find_children("*", "MeshInstance3D", true, false)[0] as MeshInstance3D).mesh; g.free(); var s := .5 / maxf(.05, me.get_aabb().size.x)
	for i in L.size():
		var p := Vector3(L[i][0], 0, L[i][1]); p.y = gra.grunt(p + Vector3(0, 160, 0)); var o := MeshInstance3D.new(); o.mesh = me; o.material_override = Wnetrza.material(); o.scale = Vector3.ONE * s; o.position = p + Vector3(0, .12, 0); o.visibility_range_end = 70; add_child(o); mus.append({p = p, o = o, ok = i in muszle}); o.visible = not mus[-1].ok

# ── nawigacja po ulicach ──
func rzut(p: Vector3) -> Array:   # najbliższy punkt sieci dróg: [odcinek, odległość od początku, punkt]
	var b := [0, 0.0, p]; var nd := 1e12
	for i in gra.ruch.seg.size():
		var s: Dictionary = gra.ruch.seg[i]; var P: PackedVector3Array = s.P
		for k in P.size() - 1:
			var a := Vector2(P[k].x, P[k].z); var c := Vector2(P[k + 1].x, P[k + 1].z); var e := c - a; var l := e.length_squared(); if l < .01: continue
			var u := clampf((Vector2(p.x, p.z) - a).dot(e) / l, 0, 1); var q := a + e * u; var d := q.distance_squared_to(Vector2(p.x, p.z)); if d < nd: nd = d; b = [i, s.L[k] + sqrt(l) * u, P[k].lerp(P[k + 1], u)]
	return b

func _odc(i: int, od: float, do_: float) -> PackedVector3Array:
	var s: Dictionary = gra.ruch.seg[i]; var P: PackedVector3Array = s.P; var L := PackedVector3Array(); var w := signf(do_ - od); if w == 0: w = 1
	var na := func(d: float) -> Vector3:
		var k := clampi((s.L as PackedFloat32Array).bsearch(d) - 1, 0, P.size() - 2); return P[k].lerp(P[k + 1], clampf((d - s.L[k]) / maxf(.01, s.L[k + 1] - s.L[k]), 0, 1))
	var d := od; while (do_ - d) * w > 0: L.append(na.call(d)); d += w * 9.0
	L.append(na.call(do_)); return L

func droga(a: Vector3, b: Vector3) -> PackedVector3Array:
	var s := rzut(a); var e := rzut(b); var X: Array = gra.ruch.seg; if s[0] == e[0]: return _odc(s[0], s[1], e[1])
	var D := {}; var Z := {}; var got := {}; D[X[s[0]].a] = s[1]; D[X[s[0]].b] = X[s[0]].dl - s[1]
	while true:
		var n := -1; var nd := 1e12
		for k: int in D: if not got.has(k) and D[k] < nd: nd = D[k]; n = k
		if n < 0: break
		got[n] = true
		for q: Array in gra.ruch.wyj.get(n, []): var o: Dictionary = X[q[0]]; var m: int = o.b if q[1] > 0 else o.a; var d: float = nd + o.dl; if not D.has(m) or d < D[m] - .01: D[m] = d; Z[m] = [n, q[0], q[1]]
	var ea: float = D.get(X[e[0]].a, 1e9) + e[1]; var eb: float = D.get(X[e[0]].b, 1e9) + X[e[0]].dl - e[1]; var w: int = X[e[0]].a if ea < eb else X[e[0]].b; var K := []
	var c := w; while Z.has(c): K.push_front(Z[c]); c = Z[c][0]
	var R := _odc(s[0], s[1], 0.0 if X[s[0]].a == c else X[s[0]].dl)
	for q: Array in K: R.append_array(_odc(q[1], 0.0 if q[2] > 0 else X[q[1]].dl, X[q[1]].dl if q[2] > 0 else 0.0))
	R.append_array(_odc(e[0], 0.0 if w == X[e[0]].a else X[e[0]].dl, e[1])); return R

func prowadz(p, n := "") -> void: cel = p; cel_n = n; trasa = PackedVector3Array(); _tg = 0; _pokaz(slup, p)

# ── wyścigi ──
func _punkty(i: int) -> Array:
	var w: Dictionary = WYSCIGI[i]; if w.has("pp"): return w.pp
	if w.has("trasa"):
		var q := droga(Vector3(w.trasa[0][0], 0, w.trasa[0][1]), Vector3(w.trasa[1][0], 0, w.trasa[1][1])); var R := [q[0]]; var od := 0.0
		for k in range(1, q.size()): od += q[k].distance_to(q[k - 1]); if od > 62 or k == q.size() - 1: R.append(q[k]); od = 0
		return R
	return w.p.map(func(z): var v := Vector3(z[0], 0, z[1]); v.y = 0.0 if w.typ == "lodz" else gra.grunt(v + Vector3(0, 30, 0)); return v)

var _wp := {}
func punkty(i: int) -> Array:
	if not _wp.has(i): _wp[i] = _punkty(i)
	return _wp[i]
func dlug(i: int) -> float:
	var P := punkty(i); var d := 0.0; for k in range(1, P.size()): d += P[k].distance_to(P[k - 1]) * (1.18 if WYSCIGI[i].has("trasa") else 1.0)
	return d
func progi(i: int) -> Array: var d := dlug(i); return WYSCIGI[i].v.map(func(v): return roundf(d / v))

func _start_wyscigu(i: int) -> void:
	var w: Dictionary = WYSCIGI[i]; var p: Vector3 = punkty(i)[0]; var o := _brama(2.4, Color("ffd24a")); o.position = p + Vector3(0, .9, 0); o.scale.y = 1.8; o.visible = true; o.visibility_range_end = 220; _znaczek(p + Vector3(0, 3.0, 0), "cel", Color("ffd24a"))
	var d := dodaj(p, 3.6, "Start", w.n, "cel", wyscig.bind(i), func(): return praca.is_empty()); d.wys = i; d.dy = 3.0; d.poj = true

func _znaczek(p: Vector3, ik: String, k: Color) -> Sprite3D: var s := Sprite3D.new(); s.texture = load("res://ikony/%s.svg" % ik); s.pixel_size = .03; s.billboard = BaseMaterial3D.BILLBOARD_ENABLED; s.modulate = k; s.position = p; s.shaded = false; s.visibility_range_end = 90; s.no_depth_test = false; add_child(s); return s

func pasuje(t: String) -> bool:
	match t:
		"auto": return gra.auto != null and not gra.auto is Lodz
		"lodz": return gra.auto is Lodz
		"rower": return gra.auto == null and gra.gracz.row != null
	return gra.auto == null and gra.gracz.row == null

func wyscig(i: int) -> void:
	var w: Dictionary = WYSCIGI[i]; if not praca.is_empty(): gra.powiedz("Najpierw skończ to, co robisz."); return
	if not pasuje(w.typ): gra.powiedz({auto = "Przyjedź tu autem, to wyścig na czterech kołach.", lodz = "Przypłyń tu motorówką z przystani.", rower = "Przyjedź tu rowerem. Miejskie rowery stoją na promenadzie.", bieg = "To bieg. Odstaw pojazd i stań na starcie."}[w.typ]); return
	praca = {typ = "wyscig", n = w.n, i = 1, w = i, t = -3.0, poza = 0.0, tik = 4}; prowadz(null); gra.powiedz("Złoto: %d s, srebro: %d s, brąz: %d s." % progi(i))

func _wyscig(dt: float) -> void:
	var P := punkty(praca.w); var p: Vector3 = gra.srodek(); praca.t += dt; var w: Dictionary = WYSCIGI[praca.w]
	if praca.t < 0:
		var s := int(ceil(-praca.t)); if s != praca.tik: praca.tik = s; gra.hud.wielki = str(s); gra.hud._wt = .9; gra.dz.graj("tik", null, 0)
		if gra.auto: gra.auto.linear_velocity *= pow(.02, dt); gra.auto.gaz = 0
		if gra.auto == null: gra.gracz.velocity *= .5
	elif praca.tik > 0: praca.tik = 0; gra.hud.wielki = "START!"; gra.hud._wt = 1.0; gra.dz.graj("gwizdek", null, -6)
	var r := 6.5 if w.typ in ["auto", "lodz"] else 3.0; _pokaz(brama, P[praca.i], 3.4); brama.scale.x = r / 5.0; brama.scale.z = r / 5.0; _pokaz(brama2, P[praca.i + 1] if praca.i + 1 < P.size() else null, 2.4); cel = P[praca.i]; cel_n = "Punkt %d z %d" % [praca.i, P.size() - 1]
	if Vector2(P[praca.i].x - p.x, P[praca.i].z - p.z).length() < r + .8 and absf(P[praca.i].y - p.y) < 8:
		praca.i += 1; gra.dz.graj("zbierz", null, -2); trasa = PackedVector3Array(); _tg = 0
		if praca.i >= P.size(): _meta(); return
	praca.poza = praca.poza + dt if not pasuje(w.typ) else 0.0
	if praca.poza > 9.0: koniec(false, "Wyścig przerwany.")
	elif praca.t > progi(praca.w)[2] * 2.2: koniec(false, "Koniec czasu. Spróbuj jeszcze raz.")

func _meta() -> void:
	var T := progi(praca.w); var t: float = snappedf(praca.t, .1); var m := 3; for k in 3: if t <= T[k]: m = k; break
	var n: String = WYSCIGI[praca.w].n; var st: Array = medale.get(n, []); var nag: int = [300, 200, 100, 20][m]
	if st.size() and st[1] <= m: nag = maxi(10, nag / 5)
	if st.is_empty() or t < st[0]: medale[n] = [t, mini(m, st[1] if st.size() else 9)]
	gra.gracz.p.graj("cieszy") if gra.auto == null and gra.gracz.row == null else null; koniec(true, "Meta! Czas %s s. %s" % [str(t).replace(".", ","), ["Złoty medal!", "Srebrny medal!", "Brązowy medal!", "Tym razem bez medalu."][m]], nag)

func koniec(ok: bool, t: String, zl := 0) -> void:
	for k: String in ["klient", "chory"]: if praca.has(k) and is_instance_valid(praca[k]) and praca[k] != null: praca[k].queue_free()
	for q: Dictionary in praca.get("czeka", []): if is_instance_valid(q.w): q.w.queue_free()
	for s in smieci: s.o.queue_free()
	smieci.clear(); if gra.zw.pies.size(): gra.zw.usun(gra.zw.pies); gra.zw.pies = {}
	gra.gracz.plecak(false); praca = {}; prowadz(null); _pokaz(brama, null); _pokaz(brama2, null); gra.powiedz(t); if ok: plus("prace"); gra.dz.graj("wygrana", null, -2)
	else: gra.dz.graj("pudlo", null, -8)
	if zl > 0: daj(zl)
	gra.zapisz()

func rezygnuj() -> void: if not praca.is_empty(): koniec(praca.get("zar", 0) > 0, "Koniec pracy. Zarobione: %d zł." % praca.zar if praca.get("zar", 0) > 0 else "Zajęcie przerwane.")

# ── taksówka, karetka, autobus ──
func akcja_auto() -> Dictionary:
	var a: Auto = gra.auto; if absf(a.v) > (2.5 if a is Lodz else 1.2): return {}
	for d in pkty: if d.get("poj", false) and d.p.distance_squared_to(a.global_position) < d.r * d.r * 1.6 and d.jest.call(): return {t = d.t, op = d.op, ik = d.ik, d = 0.0, f = d.f}
	if praca.is_empty() and not a is Lodz and a.rodz in ["taxi", "karetka", "bus"]: return {t = "Do pracy", op = {taxi = "Kursy taksówką", karetka = "Pogotowie", bus = "Linia nadmorska"}[a.rodz], ik = "moneta", d = 0.0, f = kursy.bind(a.rodz)}
	return {}

func kursy(t: String) -> void:
	praca = {typ = t, etap = "szukaj", kurs = 0, zar = 0, poza = 0.0, auto = gra.auto, t = 0.0}; if t == "bus": _linia()
	else: gra.powiedz("Jedź po klienta. Prowadzi cię mapa." if t == "taxi" else "Ktoś potrzebuje pomocy! Jedź ostrożnie."); _klient()

func _chodnik(mn: float, mx: float) -> Vector3:   # losowe miejsce na chodniku w podanej odległości
	var W: PackedVector2Array = gra.ludzie.W; var g: Vector3 = gra.srodek(); var b := Vector3.ZERO; var nd := 1e9
	for i in 60:
		var k := randi() % 192; var q := W[k].lerp(W[k / 8 * 8 + (k + 1) % 8], randf_range(.25, .75)); var d := q.distance_to(Vector2(g.x, g.z)); var z := maxf(mn - d, d - mx); if z < nd: nd = z; b = Vector3(q.x, 2.14, q.y)
		if z <= 0: break
	return b

func _klient() -> void:
	var p := _chodnik(60, 190); var k := Postac.new(["M", "W", "B", "G"][randi() % 4] + str(randi() % 7)); add_child(k); k.global_position = p; k.graj("macha" if praca.typ == "taxi" else "chwieje"); var r := rzut(p); k.rotation.y = atan2(r[2].x - p.x, r[2].z - p.z); praca.klient = k; praca.etap = "szukaj"; prowadz(p, "Klient" if praca.typ == "taxi" else "Potrzebna pomoc")

func _kurs(dt: float) -> void:
	var a: Auto = praca.auto; praca.poza = praca.poza + dt if gra.auto != a else 0.0; if praca.poza > 25: koniec(praca.zar > 0, "Koniec pracy. Zarobione: %d zł." % praca.zar); return
	if gra.auto != a: return
	var k: Postac = praca.klient; praca.t += dt; var d := Vector2(cel.x - a.global_position.x, cel.z - a.global_position.z).length() if cel != null else 99.0
	match praca.etap:
		"szukaj": if d < 13.5 and absf(a.v) < .8: praca.etap = "wsiada"; _wsiada(k, a)
		"wiezie":
			if d < 12.0 and absf(a.v) < .8:
				var cz: float = praca.t; var baza := 12 + int(praca.dl * .07); var nap := maxi(0, int(baza * .5 * (1.0 - cz / (praca.dl / 7.0 + 14.0)))); praca.kurs += 1; praca.zar += baza + nap; var W: Transform3D = a.global_transform; k.get_parent().remove_child(k); add_child(k); k.scale = Vector3.ONE; k.global_position = W * Vector3(-float(a.opis.mx[0]) - .6, 0, 0); k.global_position.y = gra.grunt(k.global_position + Vector3(0, 1.4, 0)); k.rotation = Vector3(0, a.global_rotation.y - PI * .5, 0); k.graj("macha"); gra.dz.graj("drzwi", a.global_position, -6)
				get_tree().create_timer(3.5).timeout.connect(func(): if is_instance_valid(k): k.queue_free())
				daj(baza + nap, ("kurs" + (" z napiwkiem" if nap > 0 else "")) if praca.typ == "taxi" else "pomoc na czas"); plus("prace"); gra.zapisz(); _klient()

func _wsiada(k: Postac, a: Auto) -> void:
	prowadz(null); var A := k.global_position; var C := a.global_transform * Vector3(float(a.opis.mx[0]) * -1.0 - .5, 0, 0); if (a.global_transform.affine_inverse() * A).x > 0: C = a.global_transform * Vector3(float(a.opis.mx[0]) + .5, 0, -.6)
	C.y = A.y; var t := maxf(.3, A.distance_to(C) / 2.6); k.rotation.y = atan2(C.x - A.x, C.z - A.z); k.idz(2.6); a.reczny = true; var w := create_tween(); w.tween_property(k, "global_position", C, t); await w.finished
	if praca.is_empty() or not is_instance_valid(k) or praca.get("klient") != k: return
	gra.dz.graj("drzwi", a.global_position, -6); a.pasazer(k); var i := -1; var g := a.global_position
	if praca.typ == "karetka": i = gra.wn.gdzie("SZPITAL", g)
	else: for n in 60: i = randi() % gra.wn.drzwi.size(); var d: float = g.distance_to(gra.wn.drzwi[i][1]); if d > 140 and d < 520 and gra.wn.drzwi[i][1].z < 0 and gra.wn.drzwi[i][0] != "FARMA": break
	var p: Vector3 = gra.wn.prog(i); praca.etap = "wiezie"; praca.t = 0.0; prowadz(p, gra.wn.nazwa(i)); praca.dl = maxf(80, droga(g, p).size() * 9.0); var na: Vector3 = rzut(p)[2]; if Vector2(na.x - p.x, na.z - p.z).length() > 8.5: prowadz(na, gra.wn.nazwa(i)); gra.powiedz("%s: Poproszę do: %s." % ["Klient", gra.wn.nazwa(i)] if praca.typ == "taxi" else "Zawieź pacjenta do szpitala. Jedź spokojnie i szybko.")

func _linia() -> void:
	praca.cele = []; praca.i = 0; praca.czeka = []; var L := [[165, 7.3], [55, 7.3], [-55, 7.3], [-165, 7.3], [-275, 7.3], [-165, -7.4], [-55, -7.4], [55, -7.4], [165, -7.4], [275, -7.4]]
	for q: Array in L: praca.cele.append(Vector3(q[0], 2.14, q[1]))
	gra.powiedz("Linia nadmorska: zatrzymuj się przy ludziach na przystankach."); _przystanek()

func _przystanek() -> void:
	var p: Vector3 = praca.cele[praca.i]; prowadz(p, "Przystanek %d z %d" % [praca.i + 1, praca.cele.size()]); praca.czeka = []
	for i in 1 + randi() % 3: var k := Postac.new(["M", "W", "B", "G"][randi() % 4] + str(randi() % 7)); add_child(k); k.global_position = p + Vector3(i * .95 - .9, 0, signf(p.z) * .9); k.rotation.y = 0.0 if p.z < 0 else PI; praca.czeka.append({w = k})

func _bus(dt: float) -> void:
	var a: Auto = praca.auto; praca.poza = praca.poza + dt if gra.auto != a else 0.0; if praca.poza > 25: koniec(praca.zar > 0, "Koniec trasy. Zarobione: %d zł." % praca.zar); return
	if gra.auto != a or cel == null: return
	if Vector2(cel.x - a.global_position.x, cel.z - a.global_position.z).length() < 11 and absf(a.v) < .7:
		praca.t += dt; if praca.t < 1.6: return
		praca.t = 0.0; var n: int = praca.czeka.size(); gra.dz.graj("drzwi", a.global_position, -4)
		for q: Dictionary in praca.czeka: var k: Postac = q.w; k.idz(2.4); var c := a.global_position; k.rotation.y = atan2(c.x - k.global_position.x, c.z - k.global_position.z); var w := create_tween(); w.tween_property(k, "global_position", k.global_position.move_toward(Vector3(c.x, 2.05, c.z), 1.8), .7); w.tween_callback(k.queue_free)
		praca.czeka = []; praca.zar += 8 + n * 6; daj(8 + n * 6, "%d pasażer%s" % [n, "" if n == 1 else "ów" if n > 4 else "owie"] if n != 1 else "1 pasażer"); praca.i += 1; prowadz(null)
		if praca.i >= praca.cele.size(): koniec(true, "Cała linia obsłużona! Zarobione: %d zł." % praca.zar, 60)
		else: _przystanek()

# ── kurier ──
func kurier(p: Vector3, pizza := false) -> void:
	if not praca.is_empty(): gra.powiedz("Najpierw skończ to, co robisz."); return
	var L := []; var od := p
	for n in 5:
		var b := -1; var nd := 1e9
		for t in 14: var i: int = randi() % gra.wn.drzwi.size(); var d: float = gra.wn.drzwi[i][1].distance_to(od); if d > 35 and d < nd and not i in L and gra.wn.drzwi[i][1].distance_to(p) < 330 and gra.wn.drzwi[i][0] != "FARMA": nd = d; b = i
		if b >= 0: L.append(b); od = gra.wn.drzwi[b][1]
	var dl := 0.0; od = p; for i: int in L: dl += od.distance_to(gra.wn.drzwi[i][1]) * 1.35; od = gra.wn.drzwi[i][1]
	praca = {typ = "kurier", cele = L, i = 0, t = roundf(dl / 5.2 + 45.0), zar = 0, pizza = pizza}; gra.gracz.plecak(true); prowadz(gra.wn.prog(L[0]), gra.wn.nazwa(L[0])); gra.powiedz("%s: %d adresów. Pieszo, rowerem albo autem, jak wolisz." % ["Gorąca pizza" if pizza else "Paczki", L.size()])

func _kurier(dt: float) -> void:
	praca.t -= dt; var p: Vector3 = gra.srodek(); if gra.wn.srodek: return
	if gra.auto == null and Vector2(cel.x - p.x, cel.z - p.z).length() < 1.5 and absf(cel.y - p.y) < 2:
		var n := 22 + (8 if praca.pizza else 0); praca.zar += n; praca.i += 1; daj(n, "doręczone"); gra.dz.graj("dzwonek", null, -10); if gra.gracz.row == null: gra.gracz.p.graj("siega", 1.2, .15); gra.gracz._lad = .8
		if praca.i >= praca.cele.size(): koniec(true, "Wszystko doręczone na czas!", 40)
		else: prowadz(gra.wn.prog(praca.cele[praca.i]), gra.wn.nazwa(praca.cele[praca.i]))
	elif praca.t < 0: koniec(praca.zar > 0, "Czas minął. Zarobione: %d zł." % praca.zar)

# ── sprzątanie plaży, zagubiony pies, jajka ──
func sprzatanie() -> void:
	if not praca.is_empty(): gra.powiedz("Najpierw skończ to, co robisz."); return
	praca = {typ = "plaza", n = 0}; var g := Vector3(-60, 0, 32); var K := ["d8503a", "3f7fc8", "f4b93a", "8a5a3a", "5fb06a"]
	for i in 12:
		var p := g + Vector3(randf_range(-55, 55), 0, randf_range(-10, 9)); p.y = gra.grunt(p + Vector3(0, 20, 0)); var o := MeshInstance3D.new(); var m := StandardMaterial3D.new(); m.albedo_color = Color(K[i % 5]); m.roughness = .4
		if i % 3 == 0: var c := CylinderMesh.new(); c.top_radius = .07; c.bottom_radius = .07; c.height = .24; o.mesh = c; o.rotation = Vector3(PI * .5, randf() * TAU, 0)
		elif i % 3 == 1: var c := BoxMesh.new(); c.size = Vector3(.26, .14, .2); o.mesh = c; o.rotation = Vector3(.2, randf() * TAU, .1)
		else: var c := CylinderMesh.new(); c.top_radius = .035; c.bottom_radius = .075; c.height = .32; o.mesh = c; o.rotation = Vector3(PI * .5, randf() * TAU, 0)
		o.material_override = m; o.position = p + Vector3(0, .07, 0); add_child(o); var z := _brama(.4, Color("5fe08a")); z.scale.y = .8; z.position = p + Vector3(0, .4, 0); z.visible = true; remove_child(z); o.add_child(z); z.top_level = true; z.global_position = p + Vector3(0, .4, 0); smieci.append({p = p, o = o})
	gra.powiedz("Zbierz 12 śmieci z plaży. Wystarczy podejść.")

func _plaza() -> void:
	if gra.auto or gra.gracz.row or gra.zajety: return
	var p: Vector3 = gra.gracz.global_position; var nd := 1e9; var c = null
	for s: Dictionary in smieci.duplicate():
		var d := Vector2(s.p.x - p.x, s.p.z - p.z).length()
		if d < 1.05: smieci.erase(s); s.o.queue_free(); praca.n += 1; gra.gracz.p.graj("kleczy", 1.4, .12); gra.gracz._lad = .42; gra.dz.graj("zbierz", null, -4); daj(6, "śmieć do kosza (%d z 12)" % praca.n)
		elif d < nd: nd = d; c = s.p
	if smieci.is_empty(): koniec(true, "Plaża lśni! Dziękujemy.", 50)
	elif c != null: cel = c; cel_n = "Zostało: %d" % smieci.size()

func pies() -> void:
	if not praca.is_empty(): gra.powiedz("Najpierw skończ to, co robisz."); return
	var L := [[-300, -110], [-190, -60], [-60, 34], [60, -30], [150, -60], [250, -120], [280, -200], [-20, -230], [-280, 30], [170, 30]]; var q: Array = L[randi() % L.size()]; var p := Vector3(q[0], 0, q[1]); p = Vector3(p.x, gra.grunt(p + Vector3(0, 6, 0)), p.z); if gra.grunt(p + Vector3(0, 80, 0)) > p.y + 1: var c := _chodnik(150, 330); p = c
	gra.zw.pies = gra.zw._nowe("pies1", p, "zguba", p, 1.0); gra.zw.pies.y = p.y; praca = {typ = "pies", etap = "szukaj", t = 240.0}; prowadz(p + Vector3(randf_range(-16, 16), 0, randf_range(-16, 16)), "Tu szczekał Reksio"); gra.powiedz("Pani Ola: Mój Reksio uciekł! Szukaj w zielonym kręgu i słuchaj szczekania.")
func pies_znaleziony() -> void: if praca.get("typ") == "pies": praca.etap = "wracaj"; gra.powiedz("Reksio znaleziony! Idzie za tobą. Odprowadź go do pani Oli."); prowadz(osoby[1].p, "Pani Ola")
func _pies(dt: float) -> void:
	praca.t -= dt; if praca.t < 0: koniec(false, "Reksio sam wrócił do domu. Spróbuj znowu."); return
	if praca.etap == "wracaj" and gra.srodek().distance_to(osoby[1].p) < 4.0: koniec(true, "Pani Ola: Dziękuję! Reksio już nie ucieknie.", 120)

# ── ludzie z zadaniami i miejsca, w których coś się robi ──
func _osoby() -> void:
	var D: Dictionary = gra.sw.dane; var f: Dictionary = D.farma
	for q: Array in [["W3", "Ratowniczka Iza", Vector3(-60, 0, 21), PI, "Sprzątanie", "kosz", sprzatanie], ["W5", "Pani Ola", Vector3(-262, 0, -290), PI * .5, "Pomóż", "lapa", pies], ["M2", "Gospodarz Wit", Vector3(f.wrota[0], 0, f.wrota[2]) + Vector3(sin(f.ry), 0, cos(f.ry)) * 3.2 + Vector3(cos(f.ry), 0, -sin(f.ry)) * 3.0, f.ry, "Pomóż", "moneta", farma]]:
		var p: Vector3 = q[2]; p.y = gra.grunt(p + Vector3(0, 60, 0)); var k := Postac.new(q[0]); add_child(k); k.position = p; k.rotation.y = q[3]; var b := StaticBody3D.new(); b.collision_layer = 1; var c := CollisionShape3D.new(); var s := CapsuleShape3D.new(); s.radius = .3; s.height = 1.7; c.shape = s; c.position.y = .85; b.add_child(c); k.add_child(b)
		var z := _znaczek(p + Vector3(0, 2.55, 0), q[5], Color("5fe08a")); osoby.append({w = k, p = p, n = q[1], z = z, h = q[3]}); dodaj(p, 2.3, q[4], q[1], q[5], q[6], func(): return praca.is_empty())

func farma() -> void:
	if not raz_dziennie("farma"): gra.powiedz("Gospodarz Wit: Na dziś wszystko zrobione. Przyjdź jutro albo weź traktor na przejażdżkę."); return
	var K: Array = gra.sw.dane.farma.kury; praca = {typ = "jajka", n = 0}
	var g: Node3D = (load("res://modele/towary/jajko.glb") as PackedScene).instantiate(); var me: Mesh = (g.find_children("*", "MeshInstance3D", true, false)[0] as MeshInstance3D).mesh; g.free(); var sk := .16 / me.get_aabb().size.y
	for i in 6: var a := i * TAU / 6 + .4; var p := Vector3(K[0] + cos(a) * (2.6 + i % 3), 0, K[1] + sin(a) * (2.6 + i % 3)); p.y = gra.grunt(p + Vector3(0, 40, 0), 2); var o := MeshInstance3D.new(); o.mesh = me; o.material_override = Wnetrza.material(); o.scale = Vector3.ONE * sk; o.position = p + Vector3(0, .02, 0); add_child(o); smieci.append({p = p, o = o})
	gra.powiedz("Gospodarz Wit: Kury zniosły sześć jajek koło kurnika. Pozbieraj je ostrożnie.")

func _jajka() -> void:
	var p: Vector3 = gra.gracz.global_position; if gra.auto: return
	for s: Dictionary in smieci.duplicate(): if Vector2(s.p.x - p.x, s.p.z - p.z).length() < .95: smieci.erase(s); s.o.queue_free(); praca.n += 1; gra.gracz.p.graj("kleczy", 1.4, .12); gra.gracz._lad = .42; gra.dz.graj("zbierz", null, -4); gra.powiedz("Jajka: %d z 6" % praca.n)
	if smieci.is_empty(): koniec(true, "Gospodarz Wit: Świetna robota, dziękuję!", 90)
	else: cel = smieci[0].p; cel_n = "Zostało: %d" % smieci.size()

func _place() -> void:
	var D: Dictionary = gra.sw.dane; var p := func(a: Array) -> Vector3: return Vector3(a[0], a[1], a[2])
	for q: Array in D.lawki: var o: Vector3 = p.call(q); var h: float = q[3]; dodaj(o + Vector3(sin(h), 0, cos(h)) * .35, 1.35, "Usiądź", "", "krzeslo", _lawka.bind(o, h)).law = o
	for q: Array in D.lezaki: var o: Vector3 = p.call(q); dodaj(o, 1.25, "Połóż się", "", "krzeslo", func(): gra.poloz(o + Vector3(0, .26, .16), 0.0)).law = o
	for q: Array in D.budki:   # budki na promenadzie: sprzedawca w środku, kupuje się przy ladzie
		var o := Vector3(q[1], q[2], q[3]); var k := Postac.new(["W1", "M4", "W6", "M1", "W2", "M5", "W0", "M3", "W4"][D.budki.find(q) % 9]); add_child(k); k.position = o + Vector3(0, .1, 0); k.rotation.y = PI; osoby.append({w = k, p = k.position, n = "Sprzedawca", z = null, h = PI})
		dodaj(o + Vector3(0, 0, -1.6), 2.1, "Kup", q[0].capitalize(), "moneta", func(): gra.menu.sklep(q[0].capitalize(), {LODY = ["lod", "koktajl", "woda", "lemoniada"], SOKI = ["sok", "lemoniada", "woda", "banan"], GOFRY = ["nalesniki", "ciastko", "paczek", "kakao"]}[q[0]])).dy = 2.0
	var kp: Vector3 = gra.sw.kolo.position; dodaj(Vector3(kp.x, gra.grunt(Vector3(kp.x + 5.5, 6, kp.z + 3.0)), kp.z + 3.0), 4.5, "Przejażdżka", "Diabelski młyn, 5 zł", "gwiazda", mlyn).dy = 3.0
	if D.has("hustawki"):
		for q: Array in D.hustawki:
			var n := Node3D.new(); n.position = p.call(q); add_child(n); var m := StandardMaterial3D.new(); m.albedo_color = Color("5a3a26"); var li := StandardMaterial3D.new(); li.albedo_color = Color("9aa1a6"); li.metallic = .6; li.roughness = .4
			for s: float in [-.27, .27]: var c := CylinderMesh.new(); c.top_radius = .014; c.bottom_radius = .014; c.height = 2.2; c.radial_segments = 6; var o := MeshInstance3D.new(); o.mesh = c; o.material_override = li; o.position = Vector3(s, -1.1, 0); n.add_child(o)
			var b := BoxMesh.new(); b.size = Vector3(.62, .05, .3); var o2 := MeshInstance3D.new(); o2.mesh = b; o2.material_override = m; o2.position.y = -2.2; n.add_child(o2); var h := {n = n, a = .12 if hus.is_empty() else 0.0, f = randf() * 3, kto = false}; hus.append(h); dodaj(n.position - Vector3(0, 2.7, 0), 1.3, "Huśtaj się", "", "gwiazda", _hustawka.bind(h)).law = n.position
	if D.has("zjezdzalnia"): var z: Vector3 = p.call(D.zjezdzalnia); var d := dodaj(z + Vector3(0, 1.7, .4), 1.5, "Zjedź", "", "gwiazda", _zjazd.bind(z)); d.dy = .8
	var k: Array = D.kemping.klody; for q: Array in k: var o: Vector3 = p.call(q); dodaj(o, 1.5, "Usiądź", "Przy ognisku", "krzeslo", func(): gra.usiadz(o, q[3], .5)).law = o
	_ognisko(p.call(D.kemping.ognisko)); dodaj(p.call([D.kemping.x + cos(.5) * 8.5, D.kemping.y, D.kemping.z + sin(.5) * 8.5]), 3.0, "Prześpij się", "W namiocie", "krzeslo", func(): spij("Noc pod gwiazdami. Dzień dobry!")).dy = 3.0
	var kr: Array = D.farma.pastwisko; dodaj(Vector3(D.farma.x, D.farma.y, D.farma.z), 7.0, "Nakarm", "Zwierzęta na farmie", "lapa", nakarm, func(): return int(dni.get("karma", 0)) != dzien and praca.is_empty()).dy = 4.0; kr = kr

func _lawka(o: Vector3, h: float) -> void:   # siada po wolnej stronie ławki
	var b := Vector3(cos(h), 0, -sin(h)); var g: Vector3 = gra.gracz.global_position; var s := 1.0 if (g - o).dot(b) > 0 else -1.0; if gra.ludzie.zajete.has(o): s = -gra.ludzie.zajete[o]
	gra.usiadz(o + b * s * .45, h, .46)

func nakarm() -> void:
	if not raz_dziennie("karma"): return
	var g: Gracz = gra.gracz; gra.zajety = true; g.stoj(); g.p.graj("siega"); for o in gra.zw.L: if o.typ == "farma": o.st = "stoi"; o.cz = 7.0; gra.zw._graj(o, "je")
	await get_tree().create_timer(2.2).timeout; g.st = "norm"; gra.zajety = false; plus("prace"); daj(30, "zwierzęta najedzone"); gra.zapisz()

func _ognisko(p: Vector3) -> void:
	ogien = Node3D.new(); ogien.position = p; add_child(ogien); var l := OmniLight3D.new(); l.light_color = Color("ff9a4a"); l.omni_range = 9; l.position.y = .9; l.light_energy = 2; ogien.add_child(l); ogien.set_meta("l", l); var a := AudioStreamPlayer3D.new(); var s: AudioStreamWAV = load("res://dzwieki/ognisko.wav"); s.loop_mode = AudioStreamWAV.LOOP_FORWARD; s.loop_end = int(s.get_length() * s.mix_rate); a.stream = s; a.unit_size = 4; a.max_distance = 30; a.bus = "Efekty"; ogien.add_child(a); a.play()
	var g := GPUParticles3D.new(); g.amount = 26; g.lifetime = .9; var pp := ParticleProcessMaterial.new(); pp.direction = Vector3.UP; pp.spread = 12; pp.initial_velocity_min = .7; pp.initial_velocity_max = 1.5; pp.gravity = Vector3(0, .8, 0); pp.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_SPHERE; pp.emission_sphere_radius = .22; pp.scale_min = .5; pp.scale_max = 1.2; var cu := CurveTexture.new(); var c := Curve.new(); c.add_point(Vector2(0, .5)); c.add_point(Vector2(.25, 1)); c.add_point(Vector2(1, 0)); cu.curve = c; pp.scale_curve = cu; var cr := GradientTexture1D.new(); var gr := Gradient.new(); gr.set_color(0, Color(1, .85, .35, .9)); gr.set_color(1, Color(.95, .2, .05, 0)); cr.gradient = gr; pp.color_ramp = cr; g.process_material = pp
	var q := QuadMesh.new(); q.size = Vector2(.5, .62); var m := StandardMaterial3D.new(); m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES; m.vertex_color_use_as_albedo = true; var gt := GradientTexture2D.new(); var g2 := Gradient.new(); g2.set_color(0, Color(1, 1, 1, .8)); g2.set_color(1, Color(1, 1, 1, 0)); gt.gradient = g2; gt.fill = GradientTexture2D.FILL_RADIAL; gt.fill_from = Vector2(.5, .5); gt.fill_to = Vector2(.5, 0); m.albedo_texture = gt; q.material = m; g.draw_pass_1 = q; g.position.y = .3; g.visibility_range_end = 120; ogien.add_child(g)

func _hustawka(h: Dictionary) -> void: if gra.siad(): h.kto = true; h.a = maxf(h.a, .25); gra.siedze.merge({typ = "hus", h = h}, true); gra.gracz.p.graj("siedzi")
func _zjazd(z: Vector3) -> void:
	if not gra.siad(): return
	var g: Gracz = gra.gracz; g.h = 0; g.p.rotation.y = 0; g.p.graj("siedzi"); gra.zajety = true; var P := [z + Vector3(0, 1.62, .7), z + Vector3(0, 1.3, 1.5), z + Vector3(0, .5, 2.9), z + Vector3(0, .3, 3.7)]; var k := g.p.skala(); for i in 4: P[i].y += .12 - 1.36 * k
	g.global_position = P[0]; g.reset_physics_interpolation(); var t := create_tween(); for i in range(1, 4): t.tween_property(g, "global_position", P[i], [0, .45, .55, .3][i])
	await t.finished; gra.zajety = false; gra.wstan(z + Vector3(0, 0, 4.7))

# koszykówka: podnosisz piłkę, stajesz i rzucasz; im bliżej i spokojniej, tym celniej
const KOSZE := [Vector3(238.8, 5.19, -212.5), Vector3(269.2, 5.19, -212.5), Vector3(280.8, 5.19, -212.5), Vector3(311.2, 5.19, -212.5)]
var _kosz := {}
func _pilka() -> void:
	for i in 4: var b := StaticBody3D.new(); b.collision_layer = 1; var bc := CollisionShape3D.new(); var bs := BoxShape3D.new(); bs.size = Vector3(.1, 1.1, 1.8); bc.shape = bs; b.add_child(bc); var bm := PhysicsMaterial.new(); bm.bounce = .4; b.physics_material_override = bm; add_child(b); b.position = KOSZE[i] + Vector3(-.3 if i % 2 == 0 else .3, -.15, 0)   # tablice
	pilka = RigidBody3D.new(); var c := CollisionShape3D.new(); var s := SphereShape3D.new(); s.radius = .15; c.shape = s; pilka.add_child(c); var o := MeshInstance3D.new(); var m := SphereMesh.new(); m.radius = .15; m.height = .3; m.radial_segments = 20; m.rings = 12; o.mesh = m; var mt := ShaderMaterial.new(); mt.shader = load("res://shadery/pilka.gdshader"); o.material_override = mt; pilka.add_child(o); pilka.mass = .6; pilka.collision_layer = 16; pilka.collision_mask = 1 | 2 | 4; pilka.linear_damp_mode = RigidBody3D.DAMP_MODE_REPLACE; pilka.linear_damp = .15; pilka.angular_damp = .8; var pm := PhysicsMaterial.new(); pm.bounce = .62; pm.friction = .7; pilka.physics_material_override = pm; pilka.continuous_cd = true; add_child(pilka); _pilka_srodek()
func _pilka_srodek() -> void: pilka.freeze = false; pilka.global_position = Vector3(254, gra.grunt(Vector3(254, 8, -212.5)) + .3, -212.5); pilka.linear_velocity = Vector3.ZERO; pilka.angular_velocity = Vector3.ZERO; pilka.reset_physics_interpolation()

func ma_pilke() -> bool: return _kosz.get("st") == "ma"
func wez_pilke() -> void: _kosz = {st = "ma"}; pilka.freeze = true; pilka.collision_layer = 0; gra.dz.graj("zbierz", null, -8)
func odloz_pilke() -> void: if ma_pilke(): _kosz = {}; pilka.freeze = false; pilka.collision_layer = 16; pilka.linear_velocity = gra.gracz.velocity
func rzut_do_kosza() -> void:
	var g: Gracz = gra.gracz; var p := g.global_position; var k: Vector3 = KOSZE[0]; for q: Vector3 in KOSZE: if q.distance_squared_to(p) < k.distance_squared_to(p): k = q
	var od := Vector2(k.x - p.x, k.z - p.z).length(); g.stoj(); g.h = atan2(k.x - p.x, k.z - p.z); g.p.rotation.y = g.h; g.p.graj("skacze", 1, .08); _kosz.st = "rzut"; await get_tree().create_timer(.22).timeout
	var A := p + Vector3(sin(g.h) * .35, 1.85, cos(g.h) * .35); var bl := clampf((od - 3.0) * .045, .02, .34) * (1.0 if g.velocity.length() < .5 else 2.0); var B := k + Vector3(randf_range(-1, 1) * bl, 0, randf_range(-1, 1) * bl); var T := .62 + od * .062; var v := (B - A) / T + Vector3(0, .5 * 9.8 * T, 0); pilka.freeze = false; pilka.global_position = A; pilka.reset_physics_interpolation(); pilka.linear_damp = 0; pilka.linear_velocity = v; pilka.angular_velocity = Vector3(-6, 0, 0); _kosz = {st = "leci", k = k, t = 0.0, y = A.y}; await get_tree().create_timer(.3).timeout; g.st = "norm"; pilka.collision_layer = 16

func _graj_kosz(dt: float) -> void:
	var g: Gracz = gra.gracz
	match _kosz.get("st", ""):
		"ma":
			if gra.auto or g.st != "norm" or g.plynie or g.row: odloz_pilke(); return
			var v := g.velocity.length(); _kosz.f = _kosz.get("f", 0.0) + dt * (7.0 + v); var y := absf(cos(_kosz.f)) * .72 + .18; pilka.global_position = g.global_position + Vector3(sin(g.h), 0, cos(g.h)) * .42 + Vector3(-cos(g.h), 0, sin(g.h)) * .3 + Vector3(0, y if v > .4 else .95, 0); if v > .4 and sin(_kosz.f) * sin(_kosz.f - dt * (7.0 + v)) < 0: pass
			if v > .4 and y < .25 and gra.sw.czas - _kosz.get("s", 0.0) > .25: _kosz.s = gra.sw.czas; gra.dz.graj("stuk_maly", pilka.global_position, -12, 1.4)
			if Vector2(g.global_position.x - 275, g.global_position.z + 212).length() > 60: odloz_pilke(); _pilka_srodek()
		"leci":
			_kosz.t += dt; var p := pilka.global_position; var k: Vector3 = _kosz.k; if _kosz.y >= k.y and p.y < k.y and Vector2(p.x - k.x, p.z - k.z).length() < .27:
				gra.hud.wielki = "KOSZ!"; gra.hud._wt = 1.4; gra.dz.graj("wygrana", null, -8); plus("kosze"); daj(3, "celny rzut"); pilka.linear_velocity = Vector3(0, -2.5, 0); _kosz = {}; g.p.graj("cieszy"); g._lad = .8; return
			_kosz.y = p.y; if _kosz.t > 3.0: _kosz = {}
		_: if pilka.global_position.distance_to(Vector3(275, 2, -212)) > 70 or pilka.global_position.y < -3: _pilka_srodek()

# ── rowery ──
func _stojak(p: Vector3, h: float, k: Color, moj := false) -> Dictionary:
	var r := Rower.new(k, .554); add_child(r); p.y = gra.grunt(p + Vector3(0, 1.5, 0)); r.position = p; r.rotation = Vector3(0, h, .12); r.reset_physics_interpolation(); var d := {w = r, p = p, h = h, k = k, dom = p, dh = h, moj = moj}; rowery.append(d); return d

func na_rower(d: Dictionary) -> void:
	if gra.zajety or gra.gracz.row: return
	rowery.erase(d); var k: Color = d.k; gra.gracz.global_position = d.p + Vector3(0, .03, 0); gra.gracz.h = d.h; d.w.queue_free(); gra.gracz.wsiadz_rower(k); gra.gracz.set_meta("rd", d); gra.dz.graj("dzwonek", null, -8); gra._wol = 0; licz("jazdy", "rower")

func z_roweru() -> void:
	var g: Gracz = gra.gracz; if g.row == null: return
	var d: Dictionary = g.get_meta("rd"); g.zsiadz_rower(); var f := Vector3(sin(g.h), 0, cos(g.h)); var b := Vector3(cos(g.h), 0, -sin(g.h)); var n := _stojak(g.global_position, g.h, d.k, d.moj); n.dom = d.dom; n.dh = d.dh; for s: float in [.75, -.75]: if not g.test_move(g.global_transform, b * s): g.global_position += b * s; break
	g.reset_physics_interpolation(); f = f

# ── łodzie ──
func na_lodz(a: Lodz) -> void:
	if gra.zajety: return
	var g: Gracz = gra.gracz; gra.zajety = true; g.stoj(); g.collision_layer = 0; g.collision_mask = 0; var A := g.global_position; var B := a.global_transform * Vector3(0, .35, -.6); g.h = atan2(B.x - A.x, B.z - A.z); g.p.rotation.y = g.h; g.p.graj("skacze", 1, .08); var t := create_tween(); t.tween_method(func(u: float): g.global_position = A.lerp(B, u) + Vector3(0, sin(u * PI) * .7, 0), 0.0, 1.0, .55); await t.finished
	g.visible = false; a.przejmij(true); gra.auto = a; a.posadz(postac()); gra.dz.graj("rozrusznik", null, -8); gra.dz.bieg = 0; gra.zajety = false; gra._wol = 9; licz("jazdy", a.rodz); if not a.uderzenie.is_connected(gra._uderzyl): a.uderzenie.connect(gra._uderzyl)

func z_lodzi() -> void:
	var a: Lodz = gra.auto; var g: Gracz = gra.gracz; var naj := Vector3.INF; var nd := 1e9
	for i in 24:   # pomost, brzeg albo skok do wody
		for r: float in [2.2, 3.2, 4.2]:
			var f := i * TAU / 24; var p := a.global_position + Vector3(cos(f) * r, 0, sin(f) * r); var y: float = gra.grunt(Vector3(p.x, 3.4, p.z)); if y < -.5 or y > 2.9 or y == 2.0: continue
			p.y = y + .04; var d := a.global_position.distance_to(p); if d < nd and gra._wolne(p, a): nd = d; naj = p
	if a.kto: a.kto.queue_free(); a.kto = null
	a.linear_velocity = Vector3.ZERO; a.angular_velocity = Vector3.ZERO; gra.auto = null; g.visible = true; if naj == Vector3.INF: naj = a.global_transform * Vector3(-float(a.opis.mx[0]) - .9, 0, 0); naj.y = -1.0; gra.dz.graj("plusk")
	g.global_position = naj; g.h = a.global_rotation.y; g.p.rotation.y = g.h; g.velocity = Vector3.ZERO; g.st = "norm"; g.p.graj("stoi", 1, 0); g.reset_physics_interpolation(); a.przejmij(false); gra._twardy()

# ── młyn i film ──
func mlyn() -> void:
	if gra.zajety or not mlyn_.is_empty() or not zaplac(5): return
	if not gra.siad(): return
	var naj := 0; for i in 12: if gra.sw.gondole[i].position.y < gra.sw.gondole[naj].position.y: naj = i
	mlyn_ = {i = naj, a = 0.0, wr = gra.gracz.global_position}; gra.siedze.typ = "mlyn"; gra.gracz.p.graj("siedzi"); gra.gracz.p.visible = true; gra.kam_pit = -.05; licz("jazdy", "mlyn"); gra.powiedz("Rozejrzyj się! Z góry widać całe San Ventura.")

const UJECIA := [[Vector3(-300, 9, 60), Vector3(-90, 14, 70), Vector3(-200, 10, -20), Vector3(0, 12, -30), "San Ventura. Miasto, w którym zawsze jest lato."], [Vector3(215, 6, 150), Vector3(100, 13, 152), Vector3(150, 3, 80), Vector3(140, 5, 60), "Rano rybacy wracają do przystani."], [Vector3(0, 9, -90), Vector3(0, 60, -120), Vector3(10, 26, -260), Vector3(10, 40, -300), "Wieżowce śródmieścia łapią pierwsze słońce."], [Vector3(-330, 12, -150), Vector3(-250, 9, -161), Vector3(-200, 8, -165), Vector3(-120, 9, -165), "Aleja Palmowa pachnie kwiatami."], [Vector3(60, 60, -500), Vector3(-60, 58, -490), Vector3(-15, 36, -565), Vector3(-15, 36, -565), "Nad jeziorem słychać tylko kaczki."], [Vector3(560, 24, 235), Vector3(612, 34, 215), Vector3(672, 50, 20), Vector3(672, 54, 20), "A wieczorem latarnia pokazuje drogę do domu."]]
func film() -> void:
	if gra.zajety or not film_.is_empty(): return
	film_ = {t = 0.0, i = 0, h = gra.sw.godz}; await gra.zaslon(true); gra.sw.visible = true; gra.ruch.visible = true; gra.ludzie.visible = true; gra.kam.environment = null; gra.tryby(); gra.sw.ustaw([7.5, 9.0, 12.0, 17.5, 17.8, 19.8][0], true); gra.hud.film = UJECIA[0][4]; gra.dz.radio(2); await gra.zaslon(false)
func film_koniec() -> void:
	if film_.is_empty() or film_.get("kon", false): return
	film_.kon = true; await gra.zaslon(true); gra.sw.ustaw(film_.h, true); film_ = {}; gra.hud.film = ""; gra.dz.radio(gra.wn.muz if gra.wn.srodek else -1); if gra.wn.srodek: gra.sw.visible = false; gra.ruch.visible = false; gra.ludzie.visible = false; gra.kam.environment = gra.wn.env
	gra._kp = Vector3.ZERO; gra.tryby(); await gra.zaslon(false)
func film_kam(dt: float, c: Camera3D) -> void:
	if not film_.has("kon"): film_.t += dt
	var i := mini(int(film_.t / 6.0), UJECIA.size() - 1); if i != film_.i: film_.i = i; gra.sw.ustaw([7.5, 9.0, 12.0, 17.5, 17.8, 19.8][i], true); gra.hud.film = UJECIA[i][4]
	var u := clampf(film_.t / 6.0 - i, 0, 1); var q: Array = UJECIA[i]; c.fov = 48; c.global_position = (q[0] as Vector3).lerp(q[1], u); c.look_at((q[2] as Vector3).lerp(q[3], u)); film_.p = q[2]; if film_.t > UJECIA.size() * 6.0: film_koniec()

# ── usługi w środku ──
func usluga(co: String, typ: Array, im: String) -> void:
	var m: Menu = gra.menu; var W: Callable = m.wybor
	match co:
		"towar": m.sklep(typ[1], typ[3])
		"farma": m.sklep(typ[1], typ[3])
		"pizza": W.call(im, "Witamy w pizzerii! Zjesz coś, czy pomożesz w dostawach?", [["Kupuję", m.sklep.bind(typ[1], typ[3])], ["Rozwiozę pizzę", func(): gra.graj(); kurier(gra.srodek(), true)]])
		"moda": m.otworz("moda")
		"wlosy": m.otworz("wlosy")
		"salon": m.otworz("salon")
		"warsztat": m.otworz("warsztat")
		"rowery": m.otworz("rowery")
		"apteka": W.call(im, "Witaminy dodają sił na dłużej. Szklanka wody też.", [["Witaminy, 15 zł", func(): if zaplac(15): gra.energia = kond; gra.powiedz("Pełne siły!"); gra.graj()], ["Woda, 2 zł", func(): if zaplac(2): gra.graj(); zjedz("woda")]])
		"trening": W.call(im, "Trening zwiększa siły na bieg. Masz teraz %d punktów, najwięcej można mieć 200." % int(kond), [["Trenuję, 5 zł", func(): if zaplac(5): gierka("trening")]])
		"melodia": W.call(im, "Umiesz powtórzyć melodię? Za każdą dobrą nutkę dam złotówkę.", [["Zagram", gierka.bind("melodia")], ["Posłucham muzyki", func(): gra.graj(); gra.wn.uzyj(["grajek", Vector3.ZERO, 0, 0, false])]])
		"zegar": W.call(im, "Mój zegar potrafi przestawić całe miasto. Która ma być godzina?", [["Ranek", _godz.bind(7.5)], ["Południe", _godz.bind(12.0)], ["Zachód słońca", _godz.bind(19.2)], ["Noc", _godz.bind(22.5)]])
		"optyk": W.call(im, "Lornetka już wisi na twojej szyi. Muszelki w pobliżu widać na mapce." if lornetka else "Lornetka pokazuje na mapce muszelki, które są blisko. Kosztuje 120 zł.", [] if lornetka else [["Kupuję lornetkę", func(): if zaplac(120): lornetka = true; gra.powiedz("Masz lornetkę! Muszelki w pobliżu są już na mapce."); gra.zapisz(); gra.graj()]])
		"zwiedzanie": gra.powiedz("%s: Proszę oglądać spokojnie. Podejdź do każdego eksponatu." % im)
		"arkada": W.call(im, "Automat „Złap lody” kosztuje 2 zł. Za każdą złapaną gałkę oddaję złotówkę.", [["Gram, 2 zł", func(): if zaplac(2): gierka("lody")]])
		"hotel": W.call(im, "Pokój z widokiem na morze kosztuje 20 zł. Do kiedy chcesz odpocząć?", [["Do rana, 20 zł", func(): if zaplac(20): spij("Dzień dobry! Śniadanie czeka na dole.")], ["Do wieczora, 20 zł", func(): if zaplac(20): spij("Dobry wieczór!", 19.5)]])
		"ratusz": m.otworz("prace")
		"bank": var ok := raz_dziennie("bank"); if ok: daj(40, "kieszonkowe na dziś"); gra.zapisz()
		"kino": W.call(im, "Bilet na film o naszym mieście kosztuje 8 zł.", [["Poproszę bilet, 8 zł", func(): if zaplac(8): gra.graj(); film()]])
		"teatr": W.call(im, "Brakuje nam tancerza! Trafiaj w rytm, a publiczność zapłaci.", [["Tańczę", gierka.bind("taniec")]])
		"radio": W.call(im, "Co ma grać w całym mieście? Radio działa też w każdym aucie.", [["Palma FM", stacja.bind(0)], ["Fala 88", stacja.bind(1)], ["Radio Mewa", stacja.bind(2)], ["Cisza", stacja.bind(-1)]])
		"szpital": var ile: float = gra.energia; gra.energia = kond; gra.powiedz("%s: %s" % [im, "Badanie skończone, siły wróciły." if ile < kond - 5 else "Zdrowie na medal! Pij dużo wody."])
		"komenda": gra.pol.biuro(im)
		"szkola": W.call(im, "Dziś w szkole przepisy drogowe. Za każdą dobrą odpowiedź są 4 zł.", ([] if gra.pol.prawko else [["Egzamin na prawo jazdy", gra.pol.egzamin]]) + [["Zaczynamy", gierka.bind("quiz")]])
		"poczta": W.call(im, "Pięć paczek czeka na kuriera. Za każdą płacimy 22 zł.", [["Biorę paczki", func(): gra.graj(); kurier(gra.srodek())]])
	if co == "bank" and int(dni.get("bank", 0)) == dzien: gra.powiedz("%s: Następne kieszonkowe jutro. Masz na koncie %d zł." % [im, kasa])

func _godz(h: float) -> void: gra.graj(); gra.sw.ustaw(h, true); gra.powiedz("Zegar przestawiony na %d:%02d." % [int(h), int(fposmod(h, 1) * 60)])
func stacja(n: int) -> void: gra.stacja = n; gra.graj(); gra.wn.muz = n; gra.dz.radio(n); gra.powiedz("Gra: %s" % Dzwiek.STACJE[n][1] if n >= 0 else "Cisza w eterze.")
func ciekawostka() -> void: gra.powiedz("Z książki: " + FAKTY[randi() % FAKTY.size()])
func lodowka() -> void:
	if raz_dziennie("lodowka"): zjedz(["jablko", "mleko", "kanapka", "banan"][randi() % 4]); gra.zapisz()
	else: gra.powiedz("Lodówka pusta. Rano znowu będzie coś dobrego.")
func gierka(t: String) -> void: gra.menu.gra_typ = t; gra.menu.otworz("gierka")
var po_quizie := Callable()
func wynik(t: String, n: int) -> void:
	if t == "quiz" and po_quizie.is_valid(): var f := po_quizie; po_quizie = Callable(); f.call.call_deferred(n); return
	match t:
		"trening": var o := kond; kond = minf(200, kond + n * 1.5); gra.energia = kond; gra.powiedz("Dobry trening! Siły: %d (było %d)." % [int(kond), int(o)])
		"cel": gra.powiedz("Trafienia: %d z 8. Dobra zabawa!" % n)
		"taniec": if n > 0: daj(n * 5, "występ w teatrze")
			
		"quiz": if n > 0: daj(n * 4, "%d dobrych odpowiedzi z 5" % n)
			
		"lody", "melodia": if n > 0: daj(mini(n, 40), "gra")
			
	plus("gry"); gra.zapisz()

func spij(t: String, h := 7.5) -> void:
	if gra.zajety: return
	gra.graj(); gra.zajety = true; gra.gracz.stoj(); await gra.zaslon(true); if h < 12: dzien += 1
	gra.sw.ustaw(h, true); gra.energia = kond; gra.sw.mokro = 0.0; gra.zapisz(); await get_tree().create_timer(.6).timeout; gra.gracz.st = "norm"; gra.zajety = false; await gra.zaslon(false); gra.powiedz(t); gra.powiedz("Dzień %d. Gra zapisana." % dzien)

func zjedz(n: String) -> void:
	var q: Array = towary()[n]; if q[2] <= 0: return
	gra.energia = minf(kond, gra.energia + q[2] * 1.6); gra.powiedz("%s. Smacznego!" % q[0]); if gra.auto == null and gra.gracz.st == "norm" and gra.gracz.row == null and not gra.gracz.plynie: gra.gracz.je(n)

static var TOW := {}
static func towary() -> Dictionary:
	if TOW.is_empty(): TOW = JSON.parse_string(FileAccess.get_file_as_string("res://modele/towary.json"))
	return TOW

func kup(n: String) -> void:
	var q: Array = towary()[n]; if not zaplac(q[1]): return
	if q[2] > 0: gra.energia = minf(kond, gra.energia + q[2] * 1.6); plecak["_je"] = n
	else: plecak[n] = int(plecak.get(n, 0)) + 1
	gra.zapisz()

func po_sklepie() -> void:   # po wyjściu z menu widać, jak bohater je
	if plecak.has("_je"): var n: String = plecak._je; plecak.erase("_je"); if gra.auto == null and gra.gracz.st == "norm" and gra.gracz.row == null: gra.gracz.je(n)

func podaruj(o: Dictionary) -> void:
	for n: String in ["bukiet", "pluszak", "ksiazka", "muszla"]:
		if int(plecak.get(n, 0)) <= 0: continue
		plecak[n] = int(plecak[n]) - 1; gra.gracz.p.graj("siega", 1.2, .15); gra.gracz._lad = .9; o.st = "macha"; o.cz = 4.0; o.w.graj("cieszy"); o.hej = 20.0; plus("prezenty"); gra.powiedz("%s: Dla mnie? Dziękuję, jaka niespodzianka!" % towary()[n][0]); gra.dz.graj("zbierz", null, -4); gra.zapisz(); return

func pokaz_auto(w: Node3D, p: Vector3, h: float) -> void: _pok = Auto.new(auto_r, Color(auto_k)); (_pok as Auto).freeze = true; _pok.position = p; _pok.rotation.y = h; w.add_child(_pok); (_pok as Auto).set_physics_process(false)
func wystawa(w: Node3D, p: Vector3) -> void: var a := Auto.new(["sport", "jeep", "retro", "sedan"][dzien % 4], Color(LAKIERY[dzien * 5 % 12][1])); a.freeze = true; a.position = p; a.rotation.y = .7; w.add_child(a); a.set_physics_process(false)
func podglad(k: String) -> void:   # lakier na aucie w warsztacie, jeszcze przed zapłatą
	gra.moje.mat.set_shader_parameter("lakier", Color(k)); if is_instance_valid(_pok) and _pok: _pok.mat.set_shader_parameter("lakier", Color(k))
func lakier(k: String) -> void: auto_k = k; gra.moje.kolor = Color(k); podglad(k)
func kup_rower(k: String) -> void:
	for d in rowery.duplicate(): if d.moj: d.w.queue_free(); rowery.erase(d)
	rower_k = k; _moj_rower(); var d: Dictionary = rowery[-1]; var p: Vector3 = gra.wn.prog(gra.wn._dr); var h: float = gra.wn.drzwi[gra.wn._dr][2]; d.p = p + Vector3(sin(h), 0, cos(h)) * 1.3 + Vector3(cos(h), 0, -sin(h)) * 1.4; d.p.y = gra.grunt(d.p + Vector3(0, 1.5, 0)); d.h = h + PI * .5; d.w.position = d.p; d.w.rotation.y = d.h; d.w.reset_physics_interpolation(); gra.powiedz("Rower czeka przed sklepem!"); gra.zapisz()
func _moj_rower() -> void: var i: int = gra.wn.drzwi.size() - 2; var p: Vector3 = gra.wn.prog(i); var h: float = gra.wn.drzwi[i][2]; _stojak(p + Vector3(sin(h), 0, cos(h)) * 1.0 + Vector3(cos(h), 0, -sin(h)) * 1.7, h + PI * .5, Color(rower_k), true)

func lista_prac(z: int) -> Array:
	var p: Vector3 = gra.srodek(); var d := func(sz: String) -> Vector3: return gra.wn.prog(gra.wn.gdzie(sz, p))
	if z == 0: return [["auto", "Taksówkarz", "Wsiądź do taksówki i woź klientów. Płacą za kurs i dają napiwki.", spec[0].global_position], ["pomoc", "Karetka", "Zawieź chorych do szpitala, spokojnie i na czas.", spec[1].global_position], ["auto", "Kierowca autobusu", "Linia nadmorska, dziesięć przystanków.", spec[2].global_position], ["paczka", "Kurier", "Pięć paczek z poczty, pieszo, rowerem albo autem.", d.call("POCZTA")], ["paczka", "Dostawca pizzy", "Gorąca pizza pod pięć adresów.", d.call("PIZZA")], ["kosz", "Sprzątanie plaży", "Ratowniczka Iza płaci za każdy śmieć w koszu.", osoby[0].p], ["lapa", "Zagubiony pies", "Pani Ola w parku szuka Reksia.", osoby[1].p], ["moneta", "Pomoc na farmie", "Jajka do zebrania i zwierzęta do nakarmienia. Raz dziennie.", osoby[2].p], ["moneta", "Kieszonkowe", "W banku czeka 40 zł na każdy dzień.", d.call("BANK VENTURA")], ["gwiazda", "Taniec w teatrze", "Trafiaj w rytm, a publiczność zapłaci.", d.call("TEATR")], ["pomoc", "Quiz w szkole", "Pięć pytań o przepisy drogowe.", d.call("SZKOŁA")], ["cel", "Koszykówka", "Na boisku leży piłka. Za każdy kosz są 3 zł.", KOSZE[0] + Vector3(7, -3, 0)]]
	var L := []; for i in WYSCIGI.size(): var w: Dictionary = WYSCIGI[i]; var T := progi(i); var m: Array = medale.get(w.n, []); L.append(["medal" if m.size() and m[1] < 3 else "cel", w.n, "%s. Złoto %d s, srebro %d s, brąz %d s. %s" % [{auto = "Autem", lodz = "Motorówką", rower = "Rowerem", bieg = "Biegiem"}[w.typ], T[0], T[1], T[2], "Twój czas: %s s." % str(m[0]).replace(".", ",") if m.size() else "Jeszcze bez wyniku."], punkty(i)[0]])
	return L
func wybierz_auto(r: String) -> void: auto_r = r; gra.nowe_moje()

# ── najbliższa rzecz do zrobienia pieszo ──
func akcja() -> Dictionary:
	var p: Vector3 = gra.gracz.global_position; var naj := {}; var nd := 99.0
	if gra.gracz.row:
		for d in pkty: if d.has("wys") and d.p.distance_squared_to(p) < 16 and d.jest.call(): return {t = d.t, op = d.op, ik = d.ik, d = 0.0, f = d.f}
		return {t = "Zsiądź", op = "", ik = "rower", d = 0.0, f = z_roweru}
	for a in lodzie: if a.global_position.distance_squared_to(p) < 30 and a.global_basis.y.y > .5: var l := a.global_transform.affine_inverse() * p; var d := Vector2(maxf(0, absf(l.x) - 1.0), maxf(0, absf(l.z) - 2.9)).length(); if d < 2.3 and d < nd: nd = d; naj = {t = "Płyń", op = "Motorówka" if a.rodz == "motorowka" else "Skuter wodny", ik = "lodz", d = d * .5, f = na_lodz.bind(a)}
	if gra.gracz.plynie: return naj
	if ma_pilke(): return {t = "Rzuć", op = "Do kosza", ik = "cel", d = 0.0, f = rzut_do_kosza}
	if _kosz.is_empty() and pilka.global_position.distance_squared_to(p) < 3.2: return {t = "Weź piłkę", op = "Koszykówka", ik = "cel", d = .2, f = wez_pilke}
	for d in pkty:
		var r: Vector3 = d.p - p; if absf(r.x) > d.r or absf(r.z) > d.r or absf(r.y) > d.dy: continue
		var l := Vector2(r.x, r.z).length(); if l > d.r or l * 1.0 > nd or d.jest.is_valid() and not d.jest.call(): continue
		nd = l; naj = {t = d.t, op = d.op, ik = d.ik, d = l, f = d.f}
	for d in rowery: var l: float = d.p.distance_to(p); if l < 1.5 and l < nd: nd = l; naj = {t = "Jedź", op = "Rower", ik = "rower", d = l, f = na_rower.bind(d)}
	if naj.is_empty() and (int(plecak.get("bukiet", 0)) + int(plecak.get("pluszak", 0)) + int(plecak.get("ksiazka", 0)) + int(plecak.get("muszla", 0))) > 0:
		for o: Dictionary in gra.ludzie.os_: if o.st in ["macha", "idzie"] and o.os < 0 and o.p.distance_squared_to(p) < 4.5: return {t = "Podaruj", op = "Prezent z plecaka", ik = "plecak", d = 1.0, f = podaruj.bind(o)}
	return naj

func znaki() -> Array:   # punkty na mapce: [miejsce, ikona, kolor]
	var L := []; if praca.is_empty(): for d in pkty: if d.has("wys"): L.append([d.p, "cel", Color("ffd24a")])
	for i in 3: if praca.is_empty(): L.append([osoby[i].p, ["kosz", "lapa", "moneta"][i], Color("5fe08a")])
	for a in spec: if a != gra.auto: L.append([a.global_position, "auto", Color("8fd0ff")])
	L.append([lodzie[0].global_position, "lodz", Color("8fd0ff")]); L.append([gra.wn.drzwi[-2][1], "drzwi", Color("5fe08a")])
	if lornetka: for m in mus: if not m.ok and m.p.distance_squared_to(gra.srodek()) < 6400: L.append([m.p, "muszla", Color("ff9ac0")])
	return L + gra.pol.znaki()

func opis() -> String:   # pasek zadania na ekranie
	var sl: String = gra.pol.opis(); if sl != "": return sl
	if praca.is_empty(): return cel_n if cel != null else ""
	var t := cel_n; match praca.typ:
		"wyscig": return "%s   %s" % [_mmss(maxf(0, praca.t)), t]
		"kurier", "pies": return "%s   %s" % [_mmss(praca.t), t]
	return t
func _mmss(t: float) -> String: return "%d:%02d" % [int(t) / 60, int(t) % 60]

# ── co klatkę ──
func _ready() -> void: set_physics_process(false)
func _physics_process(dt: float) -> void:
	if gra == null: return
	_t += dt; var p: Vector3 = gra.srodek(); var g: Gracz = gra.gracz
	if not mlyn_.is_empty(): _mlyn(dt)
	for h in hus:
		h.f += dt * 2.1; if h.kto: h.a = move_toward(h.a, .85 if g.chce.length() > .2 else .45, dt * .12)
		else: h.a = move_toward(h.a, .05, dt * .06)
		h.n.rotation.x = sin(h.f) * h.a
		if h.kto and gra.siedze.get("typ") == "hus": var b: Basis = h.n.global_basis; g.global_position = h.n.global_position + b * Vector3(0, -2.17 - 1.36 * g.p.skala(), 0) if false else h.n.global_position + b.y * -2.17 - Vector3(0, 1.36 * g.p.skala(), 0).rotated(Vector3.RIGHT, h.n.rotation.x); g.p.rotation = Vector3(h.n.rotation.x, 0, 0)
		elif h.kto: h.kto = false; g.p.rotation = Vector3(0, g.h, 0)
	if ogien: var nl: OmniLight3D = ogien.get_meta("l"); nl.visible = p.distance_squared_to(ogien.position) < 6400; nl.light_energy = (1.6 + .5 * sin(_t * 13) * sin(_t * 7.3)) * (.35 + .65 * gra.sw.noc)
	if gra.wn.srodek and praca.get("typ") == "kurier": _kurier(dt)
	if gra.wn.srodek or not gra.gramy: return
	_graj_kosz(dt)
	match praca.get("typ", ""):
		"wyscig": _wyscig(dt)
		"taxi", "karetka": _kurs(dt)
		"bus": _bus(dt)
		"kurier": _kurier(dt)
		"plaza": _plaza()
		"pies": _pies(dt)
		"jajka": _jajka()
	_tg -= dt
	if cel != null and _tg < 0:
		_tg = .8; if gra.auto is Lodz or praca.get("typ") in ["plaza", "jajka"] or p.distance_to(cel) < 40: trasa = PackedVector3Array([p, cel])
		else: trasa = droga(p, cel); trasa.append(cel)
		if praca.is_empty() and Vector2(p.x - cel.x, p.z - cel.z).length() < 7: prowadz(null); gra.powiedz("Jesteś na miejscu.")
	if Engine.get_physics_frames() % 8: return
	for i in mus.size():
		var m := mus[i]; if m.ok: continue
		if m.p.distance_squared_to(p) < (9.0 if gra.auto else 1.7): m.ok = true; m.o.visible = false; muszle.append(i); gra.dz.graj("zbierz", null, 0); daj(10, "muszelka %d z %d" % [muszle.size(), mus.size()]); if muszle.size() == mus.size(): daj(1000, "wszystkie muszelki!")
	for a in spec:   # porzucony pojazd wraca na swoje miejsce
		if a != gra.auto and praca.get("auto") != a and a.global_position.distance_squared_to((a.get_meta("dom") as Transform3D).origin) > 9 and a.global_position.distance_to(p) > 130: a.freeze = true; a.zaparkowane = true; a.v = 0; a.global_transform = a.get_meta("dom"); a.reset_physics_interpolation()
	for a in lodzie: if a != gra.auto and not a.freeze and a.global_position.distance_to(p) > 120: a.linear_velocity = Vector3.ZERO; a.angular_velocity = Vector3.ZERO; a.freeze = true; a.global_transform = a.dom; a.reset_physics_interpolation()
	for d in rowery: if d.p.distance_squared_to(d.dom) > 4 and d.p.distance_to(p) > 140: d.p = d.dom; d.h = d.dh; d.w.position = d.p; d.w.rotation.y = d.h; d.w.reset_physics_interpolation()

func _process(dt: float) -> void:
	if gra == null: return
	var p: Vector3 = gra.srodek()
	for m in mus: if m.o.visible and m.p.distance_squared_to(p) < 5000: m.o.rotation.y += dt * 1.5
	for o in osoby:
		var d: float = o.p.distance_squared_to(p); o.w.visible = d < 8000; if o.z: o.z.visible = praca.is_empty(); o.z.position.y = o.p.y + 2.55 + sin(_t * 2) * .08
		if d < 1500: o.w.mrugaj(dt); var bl := d < 12 and gra.auto == null; o.w.rotation.y = lerp_angle(o.w.rotation.y, atan2(p.x - o.p.x, p.z - o.p.z) if bl else o.h, minf(1, dt * 5)); o.w.graj("macha" if d < 40 and d > 12 and o.z else ("gada" if bl and o.z else "stoi"))

func _mlyn(dt: float) -> void:
	mlyn_.a += dt * .3; gra.sw.kolo.rotation.z += dt * .18; var q: Vector3 = gra.sw.gondole[mlyn_.i].position; var g: Gracz = gra.gracz; g.global_position = q + Vector3(0, -1.75, 0); g.h = 0; g.p.rotation = Vector3(0, 0, 0)
	if mlyn_.a >= TAU: mlyn_koniec()
func mlyn_koniec() -> void: var w: Vector3 = mlyn_.wr; mlyn_ = {}; gra.wstan(w)
