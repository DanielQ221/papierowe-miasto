# Wnętrza: drzwi w mieście, pokój z meblami, sprzedawca, goście i rzeczy, których można używać
class_name Wnetrza
extends Node3D

const Y := 900.0
const WYS := 3.4
const OB_Y := 1.495
const ZA := 7.0
const OB_Z := .058
# szyld nad drzwiami -> [pokój, nazwa, usługa, towary]
const TYPY := {
	"KAWIARNIA MEWA": ["kawiarnia", "Kawiarnia Mewa", "towar", ["kakao", "herbata", "ciastko", "tort", "kanapka", "nalesniki"]],
	"HERBATA": ["kawiarnia", "Herbaciarnia", "towar", ["herbata", "ciastko", "tort", "kanapka"]],
	"KAWA": ["kawiarnia", "Palarnia Kawy", "towar", ["kakao", "herbata", "paczek", "ciastko"]],
	"LODY": ["cukiernia", "Lodziarnia", "towar", ["lod", "koktajl", "lemoniada", "woda"]],
	"SOKI": ["cukiernia", "Bar z sokami", "towar", ["sok", "lemoniada", "koktajl", "woda", "jablko", "banan"]],
	"WATA CUKROWA": ["cukiernia", "Wata Cukrowa", "towar", ["lod", "ciastko", "paczek", "lemoniada"]],
	"CUKIERNIA": ["cukiernia", "Cukiernia", "towar", ["tort", "paczek", "ciastko", "kakao"]],
	"PIEKARNIA": ["piekarnia", "Piekarnia", "towar", ["bulka", "paczek", "kanapka", "ciastko", "kakao"]],
	"PIZZA": ["restauracja", "Pizzeria", "pizza", ["pizza", "salatka", "sok", "woda"]],
	"BURGERY": ["restauracja", "Burgery", "towar", ["kanapka", "salatka", "lemoniada", "woda"]],
	"RYBY I FRYTKI": ["restauracja", "Ryby i frytki", "towar", ["rybka", "salatka", "lemoniada"]],
	"TACOS": ["restauracja", "Tacos", "towar", ["kanapka", "salatka", "sok"]],
	"PASTA": ["restauracja", "Pasta", "towar", ["spaghetti", "zupa", "sok"]],
	"BAR SURFER": ["restauracja", "Bar Surfer", "towar", ["rybka", "pizza", "lemoniada", "koktajl", "lod"]],
	"SKLEP": ["sklep", "Sklep spożywczy", "towar", ["jablko", "banan", "bulka", "mleko", "ser", "jajko", "woda", "sok"]],
	"WARZYWA": ["sklep", "Warzywniak", "towar", ["jablko", "banan", "marchew", "pomidor", "truskawka", "sok"]],
	"KWIATY": ["kwiaciarnia", "Kwiaciarnia", "towar", ["bukiet"]],
	"ZABAWKI": ["zabawki", "Sklep z zabawkami", "towar", ["pluszak", "ksiazka", "muszla"]],
	"KSIĄŻKI": ["biblioteka", "Księgarnia", "towar", ["ksiazka", "kakao"]],
	"APTEKA": ["apteka", "Apteka", "apteka", []],
	"MODA": ["odziez", "Butik Moda", "moda", []],
	"FRYZJER": ["fryzjer", "Fryzjer", "wlosy", []],
	"ROWERY": ["rowery", "Sklep rowerowy", "rowery", []],
	"SALON AUT": ["salonaut", "Salon aut", "salon", []],
	"WARSZTAT": ["lakiernia", "Warsztat i lakiernia", "warsztat", []],
	"SIŁOWNIA": ["silownia", "Siłownia", "trening", []],
	"MUZYKA": ["muzyka", "Sklep muzyczny", "melodia", []],
	"PŁYTY": ["muzyka", "Płyty", "melodia", []],
	"ZEGARKI": ["zegarki", "Zegarmistrz", "zegar", []],
	"OPTYK": ["optyk", "Optyk", "optyk", []],
	"GALERIA": ["galeria", "Galeria obrazów", "zwiedzanie", []],
	"MUZEUM": ["galeria", "Muzeum miasta", "zwiedzanie", []],
	"ARKADA": ["arkada", "Salon gier", "arkada", []],
	"HOTEL PALMA": ["hotel", "Hotel Palma", "hotel", []],
	"RATUSZ": ["ratusz", "Ratusz", "ratusz", []],
	"BANK VENTURA": ["bank", "Bank Ventura", "bank", []],
	"KINO MEWA": ["kino", "Kino Mewa", "kino", []],
	"TEATR": ["teatr", "Teatr", "teatr", []],
	"RADIO MEWA": ["radio", "Radio Mewa", "radio", []],
	"SZPITAL": ["szpital", "Szpital", "szpital", []],
	"KOMENDA": ["komenda", "Komenda policji", "komenda", []],
	"POCZTA": ["poczta", "Poczta", "poczta", []],
	"SZKOŁA": ["szkola", "Szkoła", "szkola", []],
	"DOM": ["mieszkanie", "Twój dom", "", []],
	"FARMA": ["farma", "Dom na farmie", "farma", ["jajko", "mleko", "ser", "marchew", "pomidor"]]}
# mebel -> [co robi, podpis, ikona, zasięg]
const RZECZY := {
	krzeslo = ["siad", "Usiądź", "krzeslo"], krzesloRzez = ["siad", "Usiądź", "krzeslo"], krzesloWys = ["siad", "Usiądź", "krzeslo"], fotel = ["siad", "Usiądź", "krzeslo"], fotelBuj = ["siad", "Usiądź", "krzeslo"], fotelKoc = ["siad", "Usiądź", "krzeslo"], fotelNowy = ["siad", "Usiądź", "krzeslo"], fotelfr = ["siad", "Usiądź", "krzeslo"], sofa = ["siad", "Usiądź", "krzeslo"], sofaDuza = ["siad", "Usiądź", "krzeslo"], sofaKoc = ["siad", "Usiądź", "krzeslo"], sofaSkora = ["siad", "Usiądź", "krzeslo"], lawaDrew = ["siad", "Usiądź", "krzeslo"], hoker = ["siad", "Usiądź", "krzeslo"], pufa = ["siad", "Usiądź", "krzeslo"],
	lozkoPoj = ["sen", "Śpij", "krzeslo"], szafa = ["szafa", "Szafa", "reka"], wieszak = ["moda", "Ubrania", "reka"], przymierz = ["moda", "Przymierz", "reka"], stolUbr = ["moda", "Ubrania", "reka"], lodowka = ["lodowka", "Lodówka", "reka"], tv = ["film", "Obejrzyj", "reka"], pianino = ["melodia", "Zagraj", "radio"],
	magnetofon = ["muzyka", "Muzyka", "radio"], radio = ["muzyka", "Muzyka", "radio"], grajek = ["muzyka", "Muzyka", "radio"], automat = ["automat", "Zagraj", "gwiazda"], bilard = ["cel", "Zagraj", "gwiazda"], bieznia = ["trening", "Ćwicz", "bieg"], sztanga = ["trening", "Ćwicz", "bieg"], hantle = ["trening", "Ćwicz", "bieg"],
	lustroSt = ["lustro", "Lustro", "reka"], lustroSc = ["lustro", "Lustro", "reka"], lustrofr = ["lustro", "Lustro", "reka"], toaletka = ["lustro", "Lustro", "reka"], mapaSc = ["mapa", "Mapa", "mapa"], regal = ["czytaj", "Poczytaj", "pomoc"], regalDrew = ["czytaj", "Poczytaj", "pomoc"], tablica = ["quiz", "Zadanie", "pomoc"], makieta = ["opis", "Obejrzyj", "pomoc"], obraz = ["opis", "Obejrzyj", "pomoc"], posagDom = ["opis", "Obejrzyj", "pomoc"], globus = ["opis", "Obejrzyj", "pomoc"], akwarium = ["opis", "Obejrzyj", "pomoc"], skrzyniaSk = ["opis", "Obejrzyj", "pomoc"], zegarSto = ["opis", "Obejrzyj", "pomoc"], autoWyst = ["salon", "Obejrzyj", "auto"], konik = ["cel", "Pobujaj się", "gwiazda"]}
const OPISY := {makieta = "Makieta San Ventura: widać zatokę, molo i każdy wieżowiec.", obraz = "Obraz „Zachód słońca nad zatoką”. Malarz siedział na końcu mola.", posagDom = "Rzeźba morskiego wiatru z białego kamienia.", globus = "Globus. San Ventura leży nad ciepłym oceanem.", akwarium = "Rybki z naszej zatoki. Pomarańczowa to błazenek.", skrzyniaSk = "Stara skrzynia, którą morze wyrzuciło na plażę sto lat temu.", zegarSto = "Tik-tak. Ten zegar chodzi co do sekundy."}
static var DANE := {}
static var MB: StandardMaterial3D
var gra: Node
var drzwi: Array = []        # [szyld, miejsce, kierunek na zewnątrz]
var znaki: MultiMeshInstance3D
var srodek := false
var typ: Array = []
var szyld := ""
var _dr := -1
var pok: Node3D
var W := 10.0
var D := 7.0
var npc: Array = []          # [Postac, miejsce, imię, główny]
var goscie: Array = []
var rzeczy: Array = []       # [rodzaj, miejsce, kąt, wysokość siedziska, zajęte]
var env := Environment.new()
var _gada := 0.0
var muz := -1
var przod: Array = []         # okna, drzwi i listwy ściany frontowej, chowane, gdy kamera stoi za nimi
var front: StaticBody3D      # ściana z drzwiami: kamera może przez nią zajrzeć jak do domku dla lalek

static func dane() -> Dictionary:
	if DANE.is_empty(): DANE = JSON.parse_string(FileAccess.get_file_as_string("res://modele/wnetrza.json"))
	return DANE

static func material() -> StandardMaterial3D:
	if MB == null: MB = StandardMaterial3D.new(); MB.vertex_color_use_as_albedo = true; MB.roughness = .7; MB.metallic_specular = .4
	return MB

func start(g: Node) -> void:
	gra = g
	for q: Array in g.sw.dane.drzwi: if TYPY.has(q[0]): drzwi.append([q[0], Vector3(q[1], q[2], q[3]), float(q[4])])
	var dm: Array = g.sw.dane.domy[0]; drzwi.append(["DOM", Vector3(dm[0], dm[1], dm[2]), float(dm[3])])
	var fa: Dictionary = g.sw.dane.farma; var wr: Array = fa.wrota; drzwi.append(["FARMA", Vector3(wr[0], wr[1], wr[2]), float(fa.ry)]); drzwi[-1][1].y = g.grunt(prog(drzwi.size() - 1) + Vector3(0, 1.2, 0))
	var c := CylinderMesh.new(); c.top_radius = .52; c.bottom_radius = .52; c.height = .75; c.radial_segments = 20; c.rings = 1; c.cap_top = false; c.cap_bottom = false; var m := ShaderMaterial.new(); m.shader = load("res://shadery/znak.gdshader"); c.material = m
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.mesh = c; mm.instance_count = drzwi.size()
	for i in drzwi.size(): mm.set_instance_transform(i, Transform3D(Basis(), prog(i) + Vector3(0, .4, 0))); mm.set_instance_color(i, Color("ff9a3c") if drzwi[i][0] != "DOM" else Color("5fe08a"))
	znaki = MultiMeshInstance3D.new(); znaki.multimesh = mm; znaki.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(znaki)
	env.background_mode = Environment.BG_COLOR; env.background_color = Color("241d1a"); env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; env.ambient_light_color = Color("fff0dc"); env.ambient_light_energy = .62; env.tonemap_mode = Environment.TONE_MAPPER_ACES; env.tonemap_white = 6.0; env.adjustment_enabled = true; env.adjustment_saturation = 1.12
	if g.sw.zap: env.tonemap_mode = Environment.TONE_MAPPER_LINEAR; env.ambient_light_energy = .42; env.adjustment_enabled = false

func prog(i: int) -> Vector3: var a: float = drzwi[i][2]; return (drzwi[i][1] as Vector3) + Vector3(sin(a), 0, cos(a)) * .85
func nazwa(i: int) -> String: return TYPY[drzwi[i][0]][1]
# najbliższe drzwi z danym szyldem
func gdzie(sz: String, p: Vector3) -> int:
	var n := -1; var nd := 1e9
	for i in drzwi.size(): if drzwi[i][0] == sz: var d: float = p.distance_squared_to(drzwi[i][1]); if d < nd: nd = d; n = i
	return n

func akcja_miasto() -> Dictionary:
	var p: Vector3 = gra.gracz.global_position
	for i in drzwi.size():
		var q := prog(i); if absf(q.x - p.x) > 1.4 or absf(q.z - p.z) > 1.4 or absf(q.y - p.y) > 1.6: continue
		return {t = "Wejdź", op = nazwa(i), ik = "drzwi", d = Vector2(q.x - p.x, q.z - p.z).length(), f = wejdz.bind(i)}
	return {}

# ── wejście i wyjście ──
func wejdz(i: int) -> void:
	if gra.zajety or srodek: return
	_dr = i; szyld = drzwi[i][0]; typ = TYPY[szyld]; gra.zajety = true; var g: Gracz = gra.gracz; g.stoj(); gra.dz.graj("drzwi", g.global_position, -8); await gra.zaslon(true)
	srodek = true; _zbuduj(); gra.kam.environment = env; gra.sw.visible = false; gra.ruch.visible = false; gra.ludzie.visible = false; gra.zw.visible = false; gra.zaj.visible = false; znaki.visible = false; gra.tryby()
	g.global_position = pok.position + Vector3(0, .02, D * .5 - 1.35); g.h = PI; g.p.rotation.y = PI; g.st = "norm"; g.velocity = Vector3.ZERO; g.reset_physics_interpolation(); gra.kam_yaw = 0; gra.kam_pit = -.16; gra._kp = Vector3.ZERO; gra._wol = 0; gra.zajety = false
	await get_tree().physics_frame; await gra.zaslon(false); gra.hud.nowe_miejsce(typ[1]); gra.zaj.licz("wnetrza", szyld)
	if npc.size() and is_instance_valid(npc[0][0]): npc[0][0].graj("macha"); _gada = 2.0; gra.powiedz(gra.dz.mow(npc[0][0].id, "czesc", npc[0][0].global_position))

func wyjdz() -> void:
	if gra.zajety or not srodek: return
	gra.zajety = true; var g: Gracz = gra.gracz; g.stoj(); gra.dz.graj("drzwi", g.global_position, -8); await gra.zaslon(true); _sprzataj()
	var a: float = drzwi[_dr][2]; g.global_position = prog(_dr) + Vector3(sin(a), .05, cos(a)) * .5; g.global_position.y = gra.grunt(g.global_position + Vector3(0, 1.4, 0)) + .03; g.h = a; g.p.rotation.y = a; g.st = "norm"; g.velocity = Vector3.ZERO; g.reset_physics_interpolation(); gra.kam_yaw = a + PI; gra.kam_pit = -.12; gra._kp = Vector3.ZERO; gra._wol = 0; gra.zajety = false; await get_tree().physics_frame; await gra.zaslon(false)

func _sprzataj() -> void:
	srodek = false; muz = -1; przod.clear(); gra.dz.radio(-1); npc.clear(); goscie.clear(); rzeczy.clear(); if pok: pok.queue_free(); pok = null
	gra.kam.environment = null; gra.sw.visible = true; gra.ruch.visible = true; gra.ludzie.visible = true; gra.zw.visible = true; gra.zaj.visible = true; znaki.visible = true; gra.tryby()

# ── budowa pokoju ──
func _q(s: SurfaceTool, a: Vector3, r: Vector3, u: Vector3, n: Vector3, uv := 0.0) -> void:   # prostokąt: róg, bok, wysokość, strona widoczna
	var P := [a, a + r, a + r + u, a + u]; var T := [Vector2(0, 1), Vector2(1, 1), Vector2(1, 0), Vector2(0, 0)]; if uv > 0: for i in 4: T[i] = Vector2(T[i].x * r.length(), T[i].y * u.length()) * uv
	var ko := [0, 1, 2, 0, 2, 3] if r.cross(u).dot(n) < 0 else [0, 2, 1, 0, 3, 2]
	for i: int in ko: s.set_normal(n); s.set_uv(T[i]); s.add_vertex(P[i])

func _siatka(m: Material, f: Callable, pr := false) -> void:
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); f.call(s); var o := MeshInstance3D.new(); o.mesh = s.commit(); o.material_override = m; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; pok.add_child(o); if pr: przod.append(o)

func _pud(s: SurfaceTool, c: Vector3, r: Vector3) -> void:
	for n: Vector3 in [Vector3.RIGHT, Vector3.LEFT, Vector3.UP, Vector3.DOWN, Vector3.BACK, Vector3.FORWARD]:
		if n == Vector3.BACK and c.z > D * .5 - .2: continue   # od strony ulicy ściana jest przezroczysta
		var a := Vector3.UP if absf(n.y) < .5 else Vector3.BACK; var b := n.cross(a).abs(); var h := r * .5; _q(s, c + n * h - a * h - b * h, b * r, a * r, n)

func _mat(k: Color, tx := "", r := .8) -> StandardMaterial3D:
	var m := StandardMaterial3D.new(); m.albedo_color = k; m.roughness = r; if tx != "" and ResourceLoader.exists("res://tex/%s.webp" % tx): m.albedo_texture = load("res://tex/%s.webp" % tx); m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	return m

func _bryla(b: StaticBody3D, p: Vector3, r: Vector3, h := 0.0) -> void:
	var c := CollisionShape3D.new(); var s := BoxShape3D.new(); s.size = r; c.shape = s; c.position = p; c.rotation.y = h; b.add_child(c)

func _zbuduj() -> void:
	var J: Dictionary = dane()[typ[0]]; W = J.w; D = J.d; pok = Node3D.new(); var pd := prog(_dr); pok.position = Vector3(pd.x, Y, pd.z); add_child(pok); var los := absi(hash(szyld + str(_dr)))
	var x := W * .5; var z := D * .5; var up := Vector3.UP; var S := [[Vector3(-x, 0, -z), Vector3(W, 0, 0), Vector3.BACK], [Vector3(-x, 0, z), Vector3(W, 0, 0), Vector3.FORWARD], [Vector3(-x, 0, -z), Vector3(0, 0, D + ZA), Vector3.RIGHT], [Vector3(x, 0, -z), Vector3(0, 0, D + ZA), Vector3.LEFT]]   # boki, podłoga i sufit sięgają za ścianę z drzwiami, żeby kamera nie widziała pustki
	_siatka(_mat(Color.WHITE, "wn_s_" + J.sciana), func(s: SurfaceTool): for q: Array in S: _q(s, q[0], q[1], up * WYS, q[2], .42))
	_siatka(_mat(Color.WHITE, "wn_p_" + J.podloga, .45), func(s: SurfaceTool): _q(s, Vector3(-x, 0, -z), Vector3(W, 0, 0), Vector3(0, 0, D + ZA), up, .42))
	_siatka(_mat(Color("f7f2e8")), func(s: SurfaceTool):
		_q(s, Vector3(-x, WYS, -z), Vector3(W, 0, 0), Vector3(0, 0, D + ZA), Vector3.DOWN)
		for q: Array in S:
			if q[2] == Vector3.FORWARD: continue
			var d: Vector3 = q[1]; var c: Vector3 = q[0] + d * .5; var n: Vector3 = q[2]; var r := d.abs()
			_pud(s, c + n * .02 + up * .06, r + n.abs() * .04 + up * .12); _pud(s, c + n * .04 + up * (WYS - .06), r + n.abs() * .08 + up * .12))
	_siatka(_mat(Color("f7f2e8")), func(s: SurfaceTool): _pud(s, Vector3(0, .06, z - .02), Vector3(W, .12, .04)); _pud(s, Vector3(0, WYS - .06, z - .04), Vector3(W, .12, .08)), true)
	if J.lam is Array:   # niska boazeria pod tapetą
		var dr: bool = J.lam[1] == "drewno"; _siatka(_mat(Color(J.lam[0]) if not dr else Color(J.lam[0]).lightened(.35), "wn_s_boazeria" if dr else "", .6), func(s: SurfaceTool): for q: Array in S: _q(s, q[0] + q[2] * .012, q[1], up * .95, q[2], .5))
		_siatka(_mat(Color(J.lam[0]).darkened(.25), "", .5), func(s: SurfaceTool): for q: Array in S.slice(0, 1) + S.slice(2): _pud(s, q[0] + q[1] * .5 + q[2] * .02 + up * .97, q[1].abs() + q[2].abs() * .04 + up * .06))
	# drzwi wyjściowe i okna w ścianie frontowej, za nimi widok na ulicę
	var ra := _mat(Color("f3ede0"), "", .5); var ko := ShaderMaterial.new(); ko.shader = load("res://shadery/zaokno.gdshader"); ko.set_shader_parameter("los", fposmod(los * .137, 5.0)); var ok := minf(2.6, x - 1.6); var szo := ok > 1.0
	_siatka(ko, func(s: SurfaceTool):
		_q(s, Vector3(-.46, .75, z - .035), Vector3(.92, 0, 0), up * 1.45, Vector3.FORWARD)
		if szo: for b: float in [-1.0, 1.0]: _q(s, Vector3(b * (1.15 + ok * .5) - ok * .5, 1.05, z - .03), Vector3(ok, 0, 0), up * 1.45, Vector3.FORWARD), true)
	_siatka(_mat(Color(J.okno) if J.okno else Color("a5583a"), "", .5), func(s: SurfaceTool):
		_pud(s, Vector3(0, .38, z - .04), Vector3(1.1, .74, .06)); _pud(s, Vector3(0, 2.26, z - .04), Vector3(1.1, .14, .06)); for b: float in [-1.0, 1.0]: _pud(s, Vector3(b * .5, 1.17, z - .04), Vector3(.1, 2.32, .06)), true)
	_siatka(ra, func(s: SurfaceTool):
		for b: float in [-1.0, 1.0]: _pud(s, Vector3(b * .63, 1.22, z - .05), Vector3(.14, 2.44, .1))
		_pud(s, Vector3(0, 2.42, z - .05), Vector3(1.4, .14, .1))
		if szo:
			for b: float in [-1.0, 1.0]:
				var c := b * (1.15 + ok * .5); for e: float in [-1.0, 1.0]: _pud(s, Vector3(c + e * ok * .5, 1.77, z - .05), Vector3(.09, 1.62, .1)); _pud(s, Vector3(c, 1.77 + e * .76, z - .05), Vector3(ok + .09, .09, .1))
				_pud(s, Vector3(c, 1.77, z - .045), Vector3(.05, 1.5, .06)); _pud(s, Vector3(c, .98, z - .11), Vector3(ok + .24, .06, .22)), true)
	_siatka(_mat(Color("e6c98a"), "", .25), func(s: SurfaceTool): _pud(s, Vector3(.4, 1.05, z - .1), Vector3(.05, .28, .05)), true)
	_siatka(_mat(Color("8a4a3a")), func(s: SurfaceTool): _q(s, Vector3(-.6, .008, z - 1.0), Vector3(1.2, 0, 0), Vector3(0, 0, .85), up))
	# lampy
	var la := StandardMaterial3D.new(); la.albedo_color = Color("fff3dc"); la.emission_enabled = true; la.emission = Color("ffe9c4"); la.emission_energy_multiplier = 1.5; var il := 2 if W < 10.6 else 3
	for i in il:
		var lx := (float(i) + .5) / il * W - x; var cy := CylinderMesh.new(); cy.top_radius = .3; cy.bottom_radius = .36; cy.height = .1; cy.radial_segments = 20; var o := MeshInstance3D.new(); o.mesh = cy; o.material_override = la; o.position = Vector3(lx, WYS - .06, 0); pok.add_child(o)
		var l := OmniLight3D.new(); l.position = Vector3(lx, WYS - .55, 0); l.omni_range = 8.5; l.omni_attenuation = .9; l.light_energy = (.55 if gra.sw.zap else 1.15) * 2.0 / il; l.light_color = Color("ffe6c4"); l.light_specular = .5; pok.add_child(l)
	# meble
	var m: Node3D = (load("res://modele/wnetrza/%s.glb" % typ[0]) as PackedScene).instantiate(); for o: MeshInstance3D in m.find_children("*", "MeshInstance3D", true, false): o.material_override = material()
	pok.add_child(m); var b := StaticBody3D.new(); b.collision_layer = 1; b.collision_mask = 0; pok.add_child(b); front = StaticBody3D.new(); front.collision_layer = 1; pok.add_child(front); _bryla(b, Vector3(0, -.5, 0), Vector3(W + 2, 1, D + 2)); _bryla(b, Vector3(0, WYS + .5, 0), Vector3(W + 2, 1, D + 2)); for e: float in [-1.0, 1.0]: _bryla(b, Vector3(e * (x + .5), WYS * .5, 0), Vector3(1, WYS + 1, D + 2)); _bryla(b if e < 0 else front, Vector3(0, WYS * .5, e * (z + .5)), Vector3(W + 2, WYS + 1, 1))
	for q: Array in J.bryly: _bryla(b, Vector3(q[0], q[5] * .5, q[1]), Vector3(q[2] * 2, maxf(.2, q[5]), q[3] * 2), q[4])
	for q: Array in J.rzeczy:
		if q.size() > 4 and q[4] is String: _napis(q); continue
		if q[0] == "obraz": _obraz(q, los)
		if RZECZY.has(q[0]): rzeczy.append([q[0], pok.position + Vector3(q[1], 0, q[2]), q[3] * PI * .5, q[4] if q.size() > 4 else .45, false])
	for q: Array in J.rowery: var r: Node3D = (load("res://modele/auta/rower.glb") as PackedScene).instantiate(); Rower.maluj(r, Color(Auto.KOLORY[(los + J.rowery.find(q) * 3) % 12])); r.position = Vector3(q[0], 0, q[1]); r.rotation.y = PI * .5; r.scale = Vector3.ONE * .84; pok.add_child(r)
	if szyld == "SALON AUT": for q: Array in J.rzeczy: if q[0] == "podest": gra.zaj.wystawa(pok, Vector3(q[1], .14, q[2]))
	if szyld == "WARSZTAT" and gra.moje: gra.zaj.pokaz_auto(pok, Vector3(-1.9, 0, .05), PI * .5)
	# ludzie: sprzedawcy i goście na wolnych krzesłach
	for q: Array in J.npc:
		var id := _ktory(q[0], los); var p := Postac.new(id); pok.add_child(p); p.position = Vector3(q[1], 0, q[2]); p.rotation.y = q[3] * PI * .5 if absf(q[3] - roundf(q[3])) < .001 else float(q[3]); _bryla(b, p.position + Vector3(0, .9, 0), Vector3(.5, 1.8, .5)); npc.append([p, pok.position + p.position, q[0], npc.is_empty(), p.rotation.y])
	var wol := rzeczy.filter(func(q): return RZECZY[q[0]][0] == "siad" and q[0] != "hoker"); wol.shuffle()
	if szyld != "DOM": for i in mini(wol.size(), 1 + los % 3): var id: String = ["M", "W", "B", "G"][(los + i) % 4] + str((los / 7 + i * 3) % 7); var p := Postac.new(id); pok.add_child(p); p.posadz(wol[i][1] - pok.position + _brzeg(wol[i]), wol[i][2], wol[i][3]); wol[i][4] = true; goscie.append(p)

func _ktory(im: String, los: int) -> String:   # z imienia: kobieta albo mężczyzna
	if im == "Tosia": return "G2"
	if im == "Ignacy": return "B3"
	if im == "Pani doktor Ewa": return "h9"
	if im == "Aspirant Zuza": return "h7"
	return ("W" if im.begins_with("Pani") or im.ends_with("ka Lidka") or im.contains("Fela") or im.contains("Jagna") or im.contains("Ola") or im.contains("Maja") else "M") + str((los + im.length()) % 7)

var _ob := 0
func _obraz(q: Array, los: int) -> void:   # widok miasta w ramie
	var a: float = q[3] * PI * .5; var o := MeshInstance3D.new(); var m := QuadMesh.new(); m.size = Vector2(.92, .75); o.mesh = m; var t := StandardMaterial3D.new(); t.albedo_texture = load("res://tex/obraz%d.webp" % ((los + _ob) % 6)); _ob += 1; t.uv1_scale.x = .85; t.uv1_offset.x = .075; t.roughness = .8; o.material_override = t; o.position = Vector3(q[1], OB_Y, q[2]) + Vector3(sin(a), 0, cos(a)) * OB_Z; o.rotation.y = a; pok.add_child(o)

func _brzeg(q: Array) -> Vector3: return Vector3(sin(q[2]), 0, cos(q[2])) * (.3 if q[0] == "lawaDrew" else 0.0)   # głęboka ława: siada się na jej brzegu

func _cena(t: String) -> String:   # na tablicy te same ceny co przy kasie
	if not "=" in t: return t
	var a := t.split("="); var c := a[1]; for n: String in Zajecia.towary(): var w: Array = Zajecia.towary()[n]; if (w[0] as String).to_lower().begins_with(a[0].to_lower().left(5)): c = str(int(w[1]))
	return "%s   %s zł" % [a[0], c]

func _napis(q: Array) -> void:   # napisy na tablicach i plakatach
	var L: PackedStringArray = (q[4] as String).split("|"); var a: float = q[3] * PI * .5; var n := Vector3(sin(a), 0, cos(a)); var ty: String = q[0]; var y0: float = {szyldSc = 2.01, tablicaMenu = 1.82, plakatSc = 1.5 + (L.size() - 1) * .125}[ty]; var kr: float = {szyldSc = .33, tablicaMenu = .168, plakatSc = .25}[ty]; var sz: float = {szyldSc = 1.6, tablicaMenu = 1.08, plakatSc = .58}[ty]
	for i in L.size():
		var l := Label3D.new(); var t := _cena(L[i]); var tyt := i == 0 and ty != "szyldSc"; var f: Font = load("res://czcionki/BebasNeue-Regular.ttf") if tyt else Hud.grube(); l.text = t; l.font = f; l.font_size = 64; var w := f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 64).x; l.pixel_size = minf(kr * (.0125 if tyt else .0102), sz / maxf(1.0, w)); l.outline_size = 0; l.modulate = Color("fff6e4"); l.double_sided = false; l.position = Vector3(q[1], y0 - i * kr, q[2]) + n * .075; l.rotation.y = a; pok.add_child(l)

# ── działanie rzeczy ──
func akcja() -> Dictionary:
	var g: Gracz = gra.gracz; var p := g.global_position; var l := p - pok.position
	if l.z > D * .5 - .95 and absf(l.x) < .95: return {t = "Wyjdź", op = "Na ulicę", ik = "drzwi", d = 0.0, f = wyjdz}
	var naj := {}; var nd := 9.0
	for q: Array in npc:
		var d := Vector2(p.x - q[1].x, p.z - q[1].z).length(); if d < (2.15 if q[3] else 1.7) and d - .8 < nd: nd = d - .8; naj = {t = "Rozmawiaj" if not q[3] or typ[2] == "" else ("Kup" if typ[2] in ["towar", "pizza", "apteka", "farma"] else "Zapytaj"), op = q[2], ik = "pomoc", d = d, f = rozmawiaj.bind(q)}
	for q: Array in rzeczy:
		if q[4]: continue
		var d := Vector2(p.x - q[1].x, p.z - q[1].z).length(); if d < 1.5 and d < nd: nd = d; var r: Array = RZECZY[q[0]]; naj = {t = r[1], op = "", ik = r[2], d = d, f = uzyj.bind(q)}
	return naj

func rozmawiaj(q: Array) -> void:
	var p: Postac = q[0]; var g: Gracz = gra.gracz; p.rotation.y = atan2(g.global_position.x - q[1].x, g.global_position.z - q[1].z); p.graj("gada"); _gada = 5.0
	if q[3] and typ[2] != "": gra.zaj.usluga(typ[2], typ, q[2]); return
	var t: String = gra.dz.mow(p.id, "gadka", q[1]); gra.powiedz("%s: %s" % [q[2], t if t != "" else "Miło cię widzieć!"])

func uzyj(q: Array) -> void:
	var z: Zajecia = gra.zaj; var g: Gracz = gra.gracz; var r: Array = RZECZY[q[0]]
	match r[0]:
		"siad": gra.usiadz(q[1] + _brzeg(q), q[2], q[3])
		"sen": z.spij("Dzień dobry! Wyspane i pełne sił.")
		"szafa": gra.menu.otworz("szafa")
		"moda": gra.menu.otworz("moda")
		"lustro": gra.menu.skad = "gra"; gra.menu.otworz("postac")
		"lodowka": z.lodowka()
		"film": z.film()
		"melodia": z.gierka("melodia")
		"automat": z.gierka("lody")
		"cel", "trening": z.gierka("trening" if r[0] == "trening" else "cel")
		"muzyka": muz = (muz + 1) % 3; gra.dz.radio(muz); gra.powiedz("Gra: %s" % Dzwiek.STACJE[muz][1])
		"mapa": gra.menu.skad = "gra"; gra.menu.otworz("mapa")
		"czytaj": g.st = "zajety"; g.p.graj("trzyma"); z.ciekawostka(); await get_tree().create_timer(1.6).timeout; if g.st == "zajety": g.st = "norm"
		"quiz": z.gierka("quiz")
		"salon": gra.menu.otworz("salon")
		"opis": gra.powiedz(OPISY[q[0]])

func _process(dt: float) -> void:
	if not srodek: return
	var za: bool = gra.kam.global_position.z < pok.position.z + D * .5 - .05; for o: MeshInstance3D in przod: o.visible = za
	if npc.is_empty(): return
	if _gada > 0:
		_gada -= dt; if _gada <= 0: for q: Array in npc: q[0].graj("stoi"); q[0].rotation.y = q[4]
	for q: Array in npc: q[0].mrugaj(dt)
	for p: Postac in goscie: p.mrugaj(dt)
