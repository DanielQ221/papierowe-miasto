# Przepisy drogowe i służby: wykroczenia, punkty karne, patrole z radarem, zatrzymanie, pościg, karetka po potrąceniu.
# Bez broni i bez bicia: policjant ma tylko radar, tarczę i bloczek mandatowy.
class_name Policja
extends Node3D

const TAR := [[10, 50, 1], [15, 100, 2], [20, 200, 3], [25, 300, 5], [30, 400, 7], [40, 800, 9], [50, 1000, 11], [60, 1500, 13], [70, 2000, 14], [9999, 2500, 15]]   # o ile km/h za szybko, mandat, punkty
const WYK := {   # nazwa na mandacie, mandat, punkty, krótka lekcja, waga dla patroli
	"predkosc": ["Za szybka jazda", 0, 0, "Za szybko! Zdejmij nogę z gazu.", 1.0],
	"czerwone": ["Wjazd na czerwonym świetle", 500, 15, "Czerwone światło! Na czerwonym stajemy przed linią.", 2.0],
	"lewa": ["Jazda lewą stroną drogi", 250, 5, "Trzymaj się prawej strony. Lewym pasem jadą auta z przeciwka.", 1.5],
	"chodnik": ["Jazda autem po chodniku", 1500, 8, "Chodnik jest dla pieszych. Wróć na jezdnię.", 2.0],
	"pieszy": ["Nieustąpienie pieszemu na pasach", 1500, 15, "Pieszy na pasach ma pierwszeństwo. Zwolnij i przepuść go.", 2.5],
	"kolizja": ["Spowodowanie stłuczki", 1000, 10, "Stłuczka! Trzymaj odstęp od auta przed tobą.", 1.5],
	"potracenie": ["Potrącenie pieszego", 1500, 15, "Potrącony człowiek! Zatrzymaj się i pomóż: podejdź i zadzwoń pod 112.", 4.0],
	"ucieczka": ["Ucieczka przed kontrolą", 5000, 15, "Policja każe stanąć, a ty jedziesz dalej. Zaczyna się pościg!", 4.0]}
const LICZBY := ["M1_policja", "M4_policja", "W0_policja", "W4_policja"]
const MED := ["M2_medyk", "W3_medyk"]
const IM := {"M1_policja": "Policjant Adam", "M4_policja": "Policjant Piotr", "W0_policja": "Policjantka Ola", "W4_policja": "Policjantka Kasia"}
var gra: Node
var punkty: Array = []       # [[ile, dzień gry], …]; znikają po dziesięciu dniach
var dlug := 0
var prawko := true
var bez := 0.0               # metry bez wykroczenia
var rd := {}                 # droga pod kołami: {i, d, off, hw, zg, skrz, lim}
var uwaga := 0.0
var wozy: Array[Auto] = []   # radiowozy prowadzone po śladzie gracza
var posty: Array[Dictionary] = []
var piesi: Array[Postac] = []      # policjanci i ratownicy poza autem
var marsz: Array[Dictionary] = []
var slad := PackedVector3Array()
var Z := {}                  # kontrola albo pościg
var W := {}                  # wypadek
var _cd := {}
var _cz := {}
var _n := 0
var _tp := 6.0
var _tl := 0.0
var _tc := 0.0
var _ts := 0.0
var _rad := 0.0              # do kiedy na ekranie wynik z radaru
var rad_t := ""
var rad_k := Color.WHITE

func start(g: Node) -> void: gra = g; set_physics_process(true)
func _ready() -> void: set_physics_process(false)
func do_zapisu() -> Dictionary: return {punkty = punkty, dlug = dlug, prawko = prawko}
func z_zapisu(d: Dictionary) -> void:
	if d.get("punkty") is Array: for q in d.punkty: if q is Array and q.size() == 2: punkty.append([int(q[0]), int(q[1])])
	if d.get("dlug") is float: dlug = maxi(0, int(d.dlug))
	if d.get("prawko") is bool: prawko = d.prawko

func suma() -> int:
	punkty = punkty.filter(func(q): return gra.zaj.dzien - int(q[1]) < 10); var s := 0; for q: Array in punkty: s += int(q[0])
	return s
func plaski(a: Vector3, b: Vector3) -> float: return Vector2(a.x - b.x, a.z - b.z).length()
func czas() -> float: return gra.sw.czas
func sygnaly() -> Array[Auto]: return _syg
var _syg: Array[Auto] = []

func kog(a: Auto) -> Kogut:
	var k: Kogut = a.get_node_or_null("Kogut"); if k == null: k = Kogut.new(a); a.add_child(k)
	return k

func aktywne() -> bool: return gra.ust.przepisy and gra.gramy and gra.auto != null and not gra.auto is Lodz and gra.zaj.film_.is_empty() and not gra.zajety and gra.zaj.praca.get("typ", "") != "wyscig"
func uprzywilejowany() -> bool: return gra.zaj.praca.get("typ", "") == "karetka" and gra.auto != null and gra.auto.rodz == "karetka"

# ── co klatkę ──
func _physics_process(dt: float) -> void:
	_n += 1; if not gra.gramy: return
	_slady(); _syg.clear(); for a in wozy: if kog(a).on: _syg.append(a)
	if W.get("a") != null and is_instance_valid(W.a) and kog(W.a).on: _syg.append(W.a)
	if Z.get("st") == "dojazd": _syg.append(Z.a)
	if _n % 10 == 0: _droga()
	if aktywne(): _pilnuj(dt)
	else: _tl = 0; _tc = 0; _ts = 0
	uwaga = maxf(0, uwaga - dt * .03); _posty(dt); _marsz(dt)
	if Z.size(): _kontrola(dt)
	if W.size(): _wypadek(dt)
	if _n % 90 == 0: _porzadki()
	for w in piesi: if is_instance_valid(w): w.ap.advance(dt); w.mrugaj(dt)

func _slady() -> void:
	var p: Vector3 = gra.srodek(); if slad.is_empty(): slad.append(p); return
	var d := plaski(p, slad[-1])
	if d > 26:
		slad.clear(); slad.append(p)
		if Z.has("i"): Z.i = -1
	elif d > 2.4:
		slad.append(p); if slad.size() > 170: slad = slad.slice(40); for q: Dictionary in [Z, Z.get("dr", {})]: if q.has("i"): q.i = maxi(-1, q.i - 40)

func _droga() -> void:
	rd = {}; if gra.auto == null or gra.auto is Lodz: return
	var a: Auto = gra.auto; var p := a.global_position; var c: Array = gra.zaj.rzut(p); var s: Dictionary = gra.ruch.seg[c[0]]; var kr: Vector3 = gra.ruch.pkt(c[0], 1, 0, c[1])[1]; var zg := kr.dot(a.global_basis.z); if zg < 0: kr = -kr
	var d := plaski(p, c[2]); if d > s.hw + 7.0 or absf(p.y - c[2].y) > 6: return
	rd = {i = c[0], d = d, off = (p - c[2]).dot(kr.cross(Vector3.UP).normalized()), hw = s.hw, zg = absf(zg), skrz = c[1] < 3.0 or c[1] > s.dl - 3.0, lim = 50 if s.v < 13.5 else 90}

# ── wykroczenia ──
func _pilnuj(dt: float) -> void:
	var a: Auto = gra.auto; var v := absf(a.v); var km := v * 3.6; var p := a.global_position; bez += v * dt
	if bez > 2500.0: bez = 0.0; gra.zaj.daj(20, "bezpieczna jazda"); gra.zaj.plus("bezpieczne")
	if rd.is_empty(): _ts = 0; _tl = 0; _tc = 0; return
	var o := km - float(rd.lim); _ts = _ts + dt if o > 9 else maxf(0, _ts - dt * 2)
	if _ts > 1.8 and rd.d < rd.hw + 1: _ts = -6.0; if not uprzywilejowany(): gra.powiedz("Tu wolno jechać %d km/h." % rd.lim, Color("ffd9a0")); zlam("predkosc", int(o))
	if rd.off < -.9 and rd.d < rd.hw and rd.zg > .85 and v > 5 and not rd.skrz and a.v > 0: _tl += dt * (.4 if _wyprzedza(a) else 1.0)
	else: _tl = maxf(0, _tl - dt * 3)
	if _tl > 2.4: _tl = 0; zlam("lewa")
	if rd.d > rd.hw + .6 and rd.d < rd.hw + 4.6 and rd.zg > .8 and v > 4 and p.y > 2.0 and not rd.skrz and gra.w_miescie(p) and plaski(p, gra.ZATOKA) > 17: _tc += dt
	else: _tc = maxf(0, _tc - dt * 2)
	if _tc > .9: _tc = 0; zlam("chodnik")
	if v > 2 and gra.w_miescie(p): _swiatla(p, a.global_basis.z)

func _wyprzedza(a: Auto) -> bool:
	var f := a.global_basis.z; var r := f.cross(Vector3.UP)
	for b: Auto in gra.ruch.auta: var d := b.global_position - a.global_position; if absf(d.dot(f)) < 17 and d.dot(r) > 1.2 and d.dot(r) < 7: return true
	return false

func _swiatla(p: Vector3, f: Vector3) -> void:
	for s: Dictionary in gra.sw.syg:
		var w: Array = gra.sw.dane.wezly[s.w]; var dx: float = p.x - w[0]; var dz: float = p.z - w[2]; if absf(dx) > 30 or absf(dz) > 30: continue
		var os := 0 if absf(f.z) > absf(f.x) else 1; var od: float = absf(dz) - w[4] if os == 0 else absf(dx) - w[3]; var bok: float = absf(dx) - w[3] if os == 0 else absf(dz) - w[4]; var k: int = s.w
		if bok < 0 and od > 0 and od < 14 and (dz * f.z if os == 0 else dx * f.x) < 0: _cz[k] = os
		elif bok < 0 and od < -.5 and _cz.has(k): if gra.sw.stan(s, _cz[k]) == 0: zlam("czerwone")
			
		if od < -.5: _cz.erase(k)

func stawka(k: String, ile: int) -> Array:   # [mandat, punkty]
	if k != "predkosc": return [WYK[k][1], WYK[k][2]]
	for q: Array in TAR: if ile <= q[0]: return [q[1], q[2]]
	return [0, 0]

func zlam(k: String, ile := 0) -> void:
	if not aktywne() or czas() < _cd.get(k, 0.0) or uprzywilejowany() and k in ["predkosc", "czerwone", "lewa", "chodnik"]: return
	_cd[k] = czas() + (12.0 if k != "pieszy" else 5.0); bez = 0.0; gra.zaj.plus("wykroczenia"); if k != "predkosc": gra.powiedz(WYK[k][3], Color("ffd9a0"))
	if Z.size():
		if Z.k.size() < 5 and not Z.k.any(func(q): return q[0] == k) and Z.st in ["goni", "poscig", "lizak"]: Z.k.append([k, ile])
	else:
		if not gra.ust.policja: return
		var w = swiadek(); if w == null: uwaga += WYK[k][4]; if uwaga < 4.5 or slad.size() < 30: return
		uwaga = 0.0; zatrzymaj(w, k, ile)

func _widok(a: Vector3, b: Vector3) -> bool: return get_world_3d().direct_space_state.intersect_ray(PhysicsRayQueryParameters3D.create(a + Vector3(0, 2.2, 0), b + Vector3(0, 1.2, 0), 1)).is_empty()
func swiadek():   # patrol, który to widzi
	var p: Vector3 = gra.srodek()
	for q in posty: if q.st == "stoi" and q.w.global_position.distance_to(p) < 52 and _widok(q.w.global_position, p): return q
	for a: Auto in gra.ruch.auta: if a.rodz == "policja" and a.freeze and a.tor and not a.tor.get("syr", false) and a.global_position.distance_to(p) < 48 and _widok(a.global_position, p): return a
	return null

func stluczka(b: Node, s: float) -> void:
	if not b is Auto or not aktywne() or b in wozy: return
	var a: Auto = gra.auto; var d: Vector3 = (b.global_position - a.global_position).normalized(); var pv: Vector3 = a.przed; if s < 2.6 or pv.length() < 2.0 or d.dot(pv.normalized()) < .35: return
	if b.kto and czas() > _cd.get("krzyk", 0.0): _cd["krzyk"] = czas() + 9.0; gra.dz.graj("klakson1", b.global_position, -6); var t: String = gra.dz.mow(b.get_meta("kier", "M1"), "zlosc", b.global_position); if t != "": gra.powiedz(t)
	zlam("kolizja")

# ── posterunek z radarem ──
func _posty(dt: float) -> void:
	_tp -= dt; if _tp < 0 and posty.is_empty() and gra.ust.policja and gra.ust.przepisy and gra.ruch.ile > 3 and Z.is_empty(): _tp = 1.0; _nowy_post()
	var p: Vector3 = gra.srodek()
	for q in posty.duplicate():
		if q.st != "stoi": continue
		var d := plaski(q.w.global_position, p); if d > 260 or not gra.ust.policja: _zdejmij_post(q); continue
		var w: Postac = q.w; if d > 120: if w.visible: w.visible = false
			
		if d > 120: continue
		w.visible = true; w.ap.advance(dt); w.mrugaj(dt); var pieszo: bool = gra.auto == null; var blisko := pieszo and d < 4.0; var c := p - w.global_position; var cel := atan2(-q.f.x, -q.f.z) + sin(czas() * .35) * .12; if blisko or d < 34 and not pieszo and c.dot(q.f) < 6: cel = atan2(c.x, c.z)
		w.rotation.y = lerp_angle(w.rotation.y, cel, dt * 5); q.wz = move_toward(q.wz, 0.0 if blisko else 1.0, dt * 2.5); var k := smoothstep(0.0, 1.0, q.wz); var m := Vector3(-.13, lerpf(1.12, 1.9, k), lerpf(.34, .64, k)); w.siegnij(1, m); q.r.position = m; q.r.rotation.x = lerpf(.9, 0.0, k); if k > .3: w.siegnij(0, m + Vector3(.12, -.05, -.02))
		if not pieszo and aktywne(): _mierz(q, d, c)
		elif blisko and gra.gracz.velocity.length() < 1 and czas() > q.hej: q.hej = czas() + 25.0; var t: String = gra.dz.mow(w.id, "czesc", w.global_position); if t != "": gra.powiedz(t)

func _mierz(q: Dictionary, d: float, c: Vector3) -> void:
	var a: Auto = gra.auto; var v := absf(a.v) * 3.6; if d > 90: q.zm = 0
	if d > 42 or q.zm == 2 or v < 14 or absf(c.dot(q.f.cross(Vector3.UP))) > 15 or uprzywilejowany(): return
	if (_n % 6) or not _widok(q.w.global_position, a.global_position): return
	var lim := int(rd.get("lim", 50)); q.mx = maxf(q.mx if q.zm == 1 else 0.0, v); q.zm = 1
	if q.mx - lim > 6:
		q.zm = 2; _wynik("Radar: %d km/h" % int(q.mx), Color("ff8a70")); gra.dz.graj("aparat", q.w.global_position, 2); _cd["predkosc"] = 0.0; zlam("predkosc", int(q.mx - lim)); if Z.is_empty(): zatrzymaj(q, "predkosc", int(q.mx - lim))
	elif c.dot(q.f) > 3: q.zm = 2; _wynik("Radar: %d km/h" % int(q.mx), Color("9ff0a8")); gra.zaj.plus("przepisowo"); if gra.zaj.raz_dziennie("radar"): gra.zaj.daj(10, "przepisowa jazda")

func _wynik(t: String, k: Color) -> void: rad_t = t; rad_k = k; _rad = czas() + 3.5
func radar_napis() -> String: return rad_t if czas() < _rad else ""

func _nowy_post() -> void:
	var L: Array = gra.sw.dane.parking; var g: Vector3 = gra.srodek()
	for pr in 14:
		var q: Array = L[randi() % L.size()]; var p := Vector3(q[0], q[1] + .02, q[2]); var d := plaski(p, g); if d < 70 or d > 215 or d < 140 and gra.widzi(p): continue
		if (gra.ruch.stojace + gra.zaj.spec + gra.ruch.auta + [gra.moje]).any(func(a): return a and a.global_position.distance_squared_to(p) < 60): continue
		var f := Vector3(sin(q[3]), 0, cos(q[3])); var r := f.cross(Vector3.UP); var m := p - f * 1.7 + r * 2.15; m.y = 2.14
		var s := CapsuleShape3D.new(); s.radius = .4; s.height = 1.5; var z := PhysicsShapeQueryParameters3D.new(); z.shape = s; z.transform.origin = m + Vector3(0, 1.0, 0); z.collision_mask = 1 | 4; if not get_world_3d().direct_space_state.intersect_shape(z, 1).is_empty(): continue
		var a := Auto.new("policja", Color("dde2e7")); a.position = p; a.rotation.y = q[3]; a.freeze = true; add_child(a); a.zaparkowane = true; a.reset_physics_interpolation(); wozy.append(a); var id: String = LICZBY[randi() % LICZBY.size()]; a.set_meta("kier", id)
		var w := Postac.new(id); w.reczne = true; add_child(w); w.global_position = m; w.rotation.y = q[3] + PI; w.reset_physics_interpolation(); var ra := Rekwizyt.new("radar"); w.trzymaj(ra); posty.append({a = a, w = w, r = ra, f = f, st = "stoi", zm = 0, mx = 0.0, wz = 1.0, hej = 0.0}); return

func _zdejmij_post(q: Dictionary) -> void: posty.erase(q); wozy.erase(q.a); if is_instance_valid(q.w): q.w.queue_free(); q.a.queue_free(); _tp = 25.0
	
# ── kontrola i pościg ──
func zatrzymaj(w, k: String, ile := 0) -> void:
	if Z.size() or not gra.ust.policja: return
	Z = {st = "goni", a = null, k = [[k, ile]], t = 24.0, s = 0.0, i = -1, zab = 0.0, cof = 0.0, ile = 0, zg = 0.0, of = null, uc = false}
	if w is Dictionary:   # patrol z radarem: najpierw znak ręką, a gdy auto minie posterunek, za nim
		var q: Dictionary = w; Z.a = q.a; Z.f = q.f; q.st = "jedzie"; posty.erase(q); _tp = 40.0; q.r.queue_free(); var p: Postac = q.w; piesi.append(p); Z.of = p; kog(q.a).on = true; var c: Vector3 = gra.srodek() - p.global_position
		if c.dot(q.f) < -9.0:
			Z.st = "lizak"; Z.t = 0.0; var ta := Rekwizyt.new("tarcza"); p.trzymaj(ta); Z.ta = ta; gra.powiedz("Policjant daje znak. Zatrzymaj się przed nim, po prawej stronie.", Color("a8c8ff")); gra.dz.graj("gwizdek", p.global_position, 0); return
		_do_wozu()
	elif w is Auto: gra.ruch._zwolnij(w); gra.ruch.auta.erase(w); Z.a = w; wozy.append(w); _rusz(w)
	else:
		var a := _nowy_woz(); if a == null: Z = {}; return
		Z.a = a
	_wolaj()

func _do_wozu() -> void:   # policjant biegnie do radiowozu
	var a: Auto = Z.a; var p: Postac = Z.of; Z.of = null; Z.st = "wsiada"; if Z.has("ta"): Z.ta.queue_free(); Z.erase("ta")
	var T := a.global_transform; var mx: Array = a.opis.mx; idz(p, [T * Vector3(-float(mx[0]) - .6, 0, -float(mx[2]) - .7), T * Vector3(float(mx[0]) + .6, 0, -float(mx[2]) - .7), a.wejscie(1.0)], 5.2, func(): _wsiadl(a, p); if Z.get("a") == a: Z.st = "goni"; Z.t = 24.0; Z.s = 0.0; _rusz(a))

func _wolaj() -> void: gra.powiedz("Policja: proszę zjechać na prawo i zatrzymać się.", Color("a8c8ff")); gra.dz.graj("krotkofalowka", null, -8); if Z.get("a"): gra.dz.mow(Z.a.get_meta("kier", LICZBY[0]), "policja", Z.a.global_position)

func _rusz(a: Auto) -> void:
	a.tor = null; a.zaparkowane = false; a.prowadzi = true; var v := a.v; a.freeze = false; a.linear_velocity = a.global_basis.z * v; a.reczny = false; var k := kog(a); k.on = true; k.syrena = true; if a.kto == null: _kierowca(a)
func _kierowca(a: Auto) -> void: var p := Postac.new(a.get_meta("kier", LICZBY[0])); a.posadz(p)

func _nowy_woz() -> Auto:   # radiowóz wyjeżdża z tyłu, śladem gracza, zanim ktokolwiek go zobaczy
	var g: Vector3 = gra.srodek(); var naj := -1
	for i in range(slad.size() - 8, 0, -1): var d := plaski(slad[i], g); if d > 48 and (d > 110 or not gra.widzi(slad[i])) and _pusto(slad[i]): naj = i; break
	if naj < 0: return null
	var a := Auto.new("policja", Color("dde2e7")); var kr := slad[mini(naj + 2, slad.size() - 1)] - slad[naj]; a.position = slad[naj] + Vector3(0, .1, 0); a.rotation.y = atan2(kr.x, kr.z); add_child(a); a.reset_physics_interpolation(); a.set_meta("kier", LICZBY[randi() % LICZBY.size()]); wozy.append(a); a.v = 9.0; _rusz(a); return a

func _pusto(p: Vector3) -> bool:
	for a: Auto in gra.ruch.auta + gra.ruch.stojace + wozy + gra.zaj.spec: if a.global_position.distance_squared_to(p) < 56: return false
	return true

func _kontrola(dt: float) -> void:
	var a: Auto = Z.a; if not is_instance_valid(a): Z = {}; return
	var p: Vector3 = gra.srodek(); var dd := plaski(a.global_position, p); var v: float = absf(gra.auto.v) if gra.auto else gra.gracz.velocity.length()
	match Z.st:
		"dojazd":   # po wypadku radiowóz jedzie ulicami
			if a.tor == null or a.tor.is_empty() or not a.tor.get("syr", false): Z.st = "goni"; _przejmij(a)
			elif a.tor.get("przy", false) or dd < 24 and _widok(a.global_position, p): _przejmij(a); Z.st = "goni"
		"lizak":
			var o: Postac = Z.of; var c := p - o.global_position; Z.t += dt; o.rotation.y = lerp_angle(o.rotation.y, atan2(c.x, c.z), dt * 6); o.graj("stoi", 1, .2); var m := Vector3(-.3, 1.72 + sin(Z.t * 7.0) * .05, .42); o.siegnij(1, m); Z.ta.position = m; Z.s = Z.s + dt if v < .8 else 0.0
			if Z.s > .6 and c.length() < 36: Z.ta.queue_free(); Z.erase("ta"); Z.st = "wysiada"; Z.mp = p; Z.cel = _okno(); Z.idzie = true; idz(o, _obejdz(o.global_position, []), 2.3, _przy_oknie)
			elif c.dot(Z.f) > 3.0 or c.length() > 70 or Z.t > 16: _do_wozu(); _wolaj()
		"goni":
			_za(a, Z, dt, 9.0 + v * .25, v); if dd < 45 or v > 3: Z.t -= dt * (1.0 if dd < 60 else .6)
			Z.s = Z.s + dt if v < .8 else 0.0
			if Z.s > .8 and dd < 19 and absf(a.v) < 1.2: _wysiada()
			elif Z.t < 0 and v > 3 or gra.auto == null and dd > 40 and Z.t < 0: _poscig()
		"poscig":
			_za(a, Z, dt, 6.5, v); var bl := dd; if Z.has("dr"): if is_instance_valid(Z.dr.a): _za(Z.dr.a, Z.dr, dt, 13.0, v); bl = minf(bl, plaski(Z.dr.a.global_position, p))
			Z.t += dt; if Z.t > 9 and not Z.has("dr"): var b := _nowy_woz(); if b: Z.dr = {a = b, i = -1, zab = 0.0, cof = 0.0, ile = 0}
			Z.zg = Z.zg + dt if bl > 85 or bl > 40 and not _widok(a.global_position, p) else maxf(0, Z.zg - dt * 2); Z.s = Z.s + dt if v < 1.2 else 0.0
			if Z.s > 1.0 and bl < 18: if Z.has("dr") and dd > 20: var q: Auto = Z.dr.a; Z.dr.a = a; Z.a = q
			if Z.s > 1.0 and bl < 18: Z.uc = true; _wysiada()
			elif Z.zg > 15 or Z.t > 150: zgub()
		"wysiada":
			_stoj(a); if Z.has("dr") and is_instance_valid(Z.dr.a): _stoj(Z.dr.a)
			if plaski(p, Z.mp) > (11.0 if gra.auto else 40.0): _wraca_szybko(); return
			var o: Postac = Z.of; if o == null: return
			var c := _okno(); if Z.get("idzie", false) and plaski(c, Z.cel) > .8 and v < 1.0 and _n % 20 == 0: Z.cel = c; idz(o, [c], 3.0, _przy_oknie)
		"wsiada", "wraca", "rozmowa":
			if not a.freeze: _stoj(a)
			if Z.has("dr") and is_instance_valid(Z.dr.a): _stoj(Z.dr.a)

func _przejmij(a: Auto) -> void:
	gra.ruch._zwolnij(a); gra.ruch.auta.erase(a); if not a in wozy: wozy.append(a)
	_rusz(a)
func _stoj(a: Auto) -> void: a.gaz = 0.0 if a.v < 1 else -1.0; a.reczny = true; a.skret = 0

func _za(a: Auto, q: Dictionary, dt: float, odstep: float, v0: float) -> void:   # jazda śladem gracza
	var p := a.global_position; var c: Vector3 = gra.srodek(); var dd := plaski(p, c); var N := slad.size()
	if q.i < 0: var nd := 15.0; for i in N: var d := plaski(slad[i], p); if d < nd: nd = d; q.i = mini(N - 1, i + 2)
	while q.i >= 0 and q.i < N - 1 and plaski(slad[q.i], p) < 4.0 + absf(a.v) * .3 + absf(q.get("uk", 0.0)) * 1.8: q.i += 1
	var cel: Vector3 = slad[q.i] if q.i >= 0 and q.i < N - 1 else c; var l := a.global_transform.affine_inverse() * cel; var kat := atan2(l.x, l.z); var sp := clampf(v0 + (dd - odstep) * .8, 0, maxf(25.0, v0 + 9.0)); if dd < odstep + .5 and v0 < 2: sp = 0
	if absf(kat) > .9: sp = minf(sp, 5.5 if absf(kat) < 1.4 else 3.8)
	elif absf(kat) > .4: sp = minf(sp, 12.5)
	if q.i >= 0 and q.i + 7 < N: var e := slad[q.i + 7] - slad[q.i + 4]; var kk := absf(a.global_basis.z.signed_angle_to(Vector3(e.x, 0, e.z).normalized(), Vector3.UP)); sp = minf(sp, maxf(v0, 34.0 / (1.0 + kk * 2.2)))
	var f := a.global_basis.z; var r := f.cross(Vector3.UP); var uk: float = q.get("uk", 0.0); var naj := -1.0; var cu := 0.0   # którędy najszybciej: prosto, lewą czy prawą stroną kolumny
	for u: float in [0.0, -2.5, 2.3, -4.2]:
		var m := sp
		for o: Array in gra.przeszkody(a):
			if o[4] != null and o[4] == gra.auto: continue
			var d: Vector3 = o[0] - p; var z := d.dot(f); if z < 0 or z > 30 or absf(d.y) > 3: continue
			var x := d.dot(r); if absf(x - (u - uk)) > o[3] + 1.0 and (absf(x) > o[3] + .9 or z > 8.0): continue
			var od: float = z - a.opis.mx[2] - o[1] - 1.3; m = minf(m, maxf(0.0, o[2]) + sqrt(maxf(0, od) * 9.0))
		if m > naj + (1.5 if u != uk else 0.0): naj = m; cu = u
	sp = minf(sp, naj); q.uk = move_toward(uk, cu, dt * minf(3.0, .6 + absf(a.v) * .45)); if q.i >= 0 and q.i < N - 1 or dd > 16: l = a.global_transform.affine_inverse() * (cel + (slad[mini(N - 1, maxi(1, q.i) + 1)] - slad[maxi(0, q.i - 1)] if q.i > 0 and q.i < N - 1 else c - p).cross(Vector3.UP).normalized() * q.uk); kat = atan2(l.x, l.z)
	if q.cof > 0: q.cof -= dt; a.gaz = -1.0; a.reczny = false; a.skret = clampf(-kat * 1.6, -1, 1); return
	a.skret = clampf(kat * 2.1, -1, 1); var dv := sp - a.v; a.reczny = sp < .5 and a.v < 2.5; a.gaz = clampf(dv * .5, -1, 1); if a.v < 1.0 and dv < 0: a.gaz = 0
	q.zab = q.zab + dt * (1.0 if sp > 3 else .6) if (sp > 3 or naj < 1.0 and dd > odstep + 7) and absf(a.v) < .9 else maxf(0, q.zab - dt); if q.zab > 1.2: q.zab = 0; q.cof = 1.3 + q.ile * .7 if absf(kat) < 1.0 else 2.2; q.ile += 1
	if q.ile > 2 or dd > 105 or a.global_basis.y.y < .4: _dogon(a, q)

func _dogon(a: Auto, q: Dictionary) -> void:   # poza wzrokiem gracza radiowóz nadrabia drogę
	if gra.widzi(a.global_position) and plaski(a.global_position, gra.srodek()) < 120: return
	var g: Vector3 = gra.srodek()
	for i in range(slad.size() - 10, 0, -1):
		var d := plaski(slad[i], g); if d < 34 or d > 90 or gra.widzi(slad[i]) or not _pusto(slad[i]): continue
		var kr := slad[i + 2] - slad[i]; a.global_transform = Transform3D(Basis(Vector3.UP, atan2(kr.x, kr.z)), slad[i] + Vector3(0, .25, 0)); a.linear_velocity = a.global_basis.z * 12.0; a.angular_velocity = Vector3.ZERO; a.reset_physics_interpolation(); q.i = i + 2; q.ile = 0; q.zab = 0.0; return

func _okno() -> Vector3:   # gdzie staje policjant
	if gra.auto: var w: Vector3 = gra.auto.wejscie(1.0); w.y = gra.srodek().y; return w + gra.auto.global_basis.z * .25
	var g: Vector3 = gra.gracz.global_position; var d: Vector3 = (Z.a.global_position - g); d.y = 0; return g + d.normalized() * 1.25

func _wysiada() -> void:
	var a: Auto = Z.a; Z.st = "wysiada"; Z.mp = gra.srodek(); Z.idzie = false; kog(a).syrena = false; if Z.has("dr"): kog(Z.dr.a).syrena = false
	a.osobne(true); gra._drzwi(a, 1.0, true); await get_tree().create_timer(.4).timeout
	if Z.get("a") != a or not is_instance_valid(a): return
	if a.kto: a.kto.queue_free(); a.kto = null
	var o := Postac.new(a.get_meta("kier", LICZBY[0])); o.reczne = true; add_child(o); o.global_position = a.wejscie(1.0); o.global_position.y = gra.grunt(o.global_position + Vector3(0, 1.5, 0)); o.rotation.y = a.global_rotation.y; o.reset_physics_interpolation(); piesi.append(o); Z.of = o; await get_tree().create_timer(.35).timeout
	if is_instance_valid(a): gra._drzwi(a, 1.0, false)
	if Z.get("of") != o: return
	Z.cel = _okno(); Z.idzie = true; var T := a.global_transform; idz(o, _obejdz(o.global_position, [T * Vector3(float(a.opis.mx[0]) + .7, 0, float(a.opis.mx[2]) + .3)]), 2.1, _przy_oknie)

func _obejdz(p: Vector3, L: Array) -> Array:   # dojście do okna kierowcy dookoła auta, nigdy przez nie
	if gra.auto:
		var g: Auto = gra.auto; var x: float = g.opis.mx[0] + .65; var z: float = g.opis.mx[2] + .5; var l: Vector3 = g.global_transform.affine_inverse() * (L[-1] if L.size() else p)
		if l.x < x - .1: if absf(l.z) < z and l.x < -x + .3: L.append(g.global_transform * Vector3(l.x, 0, z * signf(l.z)))
		if l.x < x - .1: L.append(g.global_transform * Vector3(x, 0, z * (1.0 if l.z > 0 else -1.0)))
	L.append(Z.cel); return L

func _przy_oknie() -> void:
	if Z.get("st") != "wysiada": return
	Z.idzie = false; var o: Postac = Z.of; var c: Vector3 = gra.srodek(); o.rotation.y = atan2(c.x - o.global_position.x, c.z - o.global_position.z); o.graj("gada", 1, .25); gra.dz.mow(o.id, "mandat", o.global_position); await get_tree().create_timer(1.1).timeout
	if Z.get("st") != "wysiada" or not gra.gramy: return
	if gra.auto and absf(gra.auto.v) > 1.5: return
	Z.st = "rozmowa"; gra.menu.mandat(rachunek())

func rachunek() -> Dictionary:
	var L := []; var kw := 0; var pk := 0
	for q: Array in Z.k: var s := stawka(q[0], q[1]); L.append([WYK[q[0]][0] + (" (o %d km/h)" % q[1] if q[0] == "predkosc" else ""), s[0], s[1]]); kw += s[0]; pk += s[1]
	if Z.uc: L.append([WYK.ucieczka[0], WYK.ucieczka[1], WYK.ucieczka[2]]); kw += 5000; pk += 15
	var g := maxi(5, int(roundf(kw / 50.0)) * 5); if Z.get("pomoc", false): g = maxi(5, g / 2)
	return {kto = IM.get(Z.a.get_meta("kier", ""), "Policjant"), L = L, kw = kw, pk = mini(pk, 24), gra = g, pomoc = Z.get("pomoc", false), lekkie = pk <= 7 and not Z.uc}

func zaplac(kwota: int, pk: int) -> void:   # przyjęty mandat
	gra.zaj.plus("mandaty"); var ile := mini(kwota, gra.zaj.kasa); gra.zaj.kasa -= ile; gra.hud.kasa_b = 1.0; dlug += kwota - ile; if pk > 0: punkty.append([pk, gra.zaj.dzien])
	gra.powiedz("Mandat zapłacony: %d zł." % ile if ile == kwota else "Zapłacono %d zł. Resztę, %d zł, oddasz w Komendzie." % [ile, dlug]); var s := suma()
	if s >= 24 and prawko: prawko = false; gra.powiedz("Masz %d punktów karnych. Prawo jazdy zatrzymane! Odzyskasz je po egzaminie." % s, Color("ff9a80"))
	elif pk > 0: gra.powiedz("Punkty karne: %d z 24." % s, Color("ffd9a0"))

func przyjmuje() -> void: var r := rachunek(); gra.graj(); zaplac(r.gra, r.pk); _po_rozmowie()
func tlumaczy() -> void:   # odpowiedzi z przepisów zamiast kary
	var r := rachunek(); gra.zaj.po_quizie = func(n: int):
		if n >= 4 and r.lekkie: gra.powiedz("%s: Znasz przepisy. Tym razem kończy się na pouczeniu." % r.kto, Color("9ff0a8")); gra.zaj.plus("pouczenia")
		elif n >= 4: gra.powiedz("%s: Dobrze, że znasz przepisy. Mandat niższy o połowę." % r.kto, Color("9ff0a8")); zaplac(maxi(5, r.gra / 2), r.pk)
		else: gra.powiedz("%s: Trzeba powtórzyć przepisy. Mandat zostaje." % r.kto); zaplac(r.gra, r.pk)
		_po_rozmowie()
	gra.zaj.gierka("quiz")

func _po_rozmowie() -> void:
	if Z.is_empty(): return
	Z.st = "wraca"; var a: Auto = Z.a; var o: Postac = Z.of; slad.clear(); for k: String in _cd: _cd[k] = czas() + 6.0
	if Z.has("dr"): _oddaj(Z.dr.a); Z.erase("dr")
	if is_instance_valid(o): o.graj("macha", 1, .2)
	if not prawko and gra.auto and not gra.zajety: gra._wysiadl(false)
	await get_tree().create_timer(1.3).timeout
	if not is_instance_valid(o) or not is_instance_valid(a): Z = {}; return
	var T := a.global_transform; idz(o, [T * Vector3(float(a.opis.mx[0]) + .7, 0, float(a.opis.mx[2]) + .3), a.wejscie(1.0)], 2.3, func(): _wsiadl(a, o); _oddaj(a); if Z.get("a") == a: Z = {})

func _wsiadl(a: Auto, o: Postac) -> void:
	piesi.erase(o); if is_instance_valid(o): o.queue_free()
	if is_instance_valid(a): a.osobne(false); gra.dz.graj("drzwi", a.global_position, -10); if a.kto == null: _kierowca(a)

func _oddaj(a: Auto) -> void:   # radiowóz wraca do zwykłego ruchu
	if not is_instance_valid(a): return
	var k := kog(a); k.on = false; k.syrena = false; wozy.erase(a); a.osobne(false); if a.kto == null: _kierowca(a)
	a.set_meta("ekstra", true); gra.ruch.przyjmij(a)

func _wraca_szybko() -> void:   # gracz odjechał w trakcie kontroli
	var a: Auto = Z.a; var o = Z.of; Z.of = null; Z.st = "wsiada"; _dodaj_ucieczke()
	if o and is_instance_valid(o):
		idz(o, [a.wejscie(1.0)], 6.2, func(): _wsiadl(a, o); if Z.get("a") == a: Z.st = "poscig"; Z.t = 0.0; Z.zg = 0.0; _rusz(a))
	else: _wsiadl(a, null); Z.st = "poscig"; Z.t = 0.0; _rusz(a)
	
func _dodaj_ucieczke() -> void: Z.uc = true; Z.t = 0.0; Z.s = 0.0; gra.powiedz(WYK.ucieczka[3], Color("ff9a80"))
func _poscig() -> void: Z.st = "poscig"; Z.zg = 0.0; _dodaj_ucieczke()

func zgub() -> void:   # pościg urwany: mandat przychodzi pocztą
	if Z.is_empty(): return
	if Z.st in ["wraca", "rozmowa"]: return
	var r := rachunek(); var of = Z.of; for a in [Z.a, Z.get("dr", {}).get("a")]: if a and is_instance_valid(a): _oddaj(a)
	if of and is_instance_valid(of): piesi.erase(of); of.queue_free()
	Z = {}; gra.powiedz("Patrol zapisał numer auta. Mandat przyszedł pocztą.", Color("ffd9a0")); zaplac(r.gra, r.pk); if not prawko and gra.auto and absf(gra.auto.v) < 2: gra._wysiadl(false)

# ── wypadek: 112, karetka, ratownicy ──
func potracony(o: Dictionary, v: float) -> void:
	if not aktywne(): return
	if W.size() or v < 3.4: zlam("pieszy"); return
	bez = 0.0; o.ranny = true; W = {o = o, st = "czeka", t = 0.0, a = null, med = [], pomoc = false, tel = false}; gra.powiedz(WYK.potracenie[3], Color("ff9a80")); gra.zaj.plus("wypadki")
	if gra.ust.policja and Z.is_empty(): _cd["pieszy"] = czas() + 20.0; W.pol = true

func akcja() -> Dictionary:   # rzeczy do zrobienia pieszo
	var p: Vector3 = gra.gracz.global_position
	if W.get("st") in ["czeka", "jedzie"] and not W.pomoc and W.o.p.distance_to(p) < 2.6: return {t = "Pomóż", op = "Zadzwoń pod 112", ik = "pomoc", d = 0.0, f = pomoz}
	for q in posty: if q.st == "stoi" and q.w.global_position.distance_to(p) < 2.2: return {t = "Porozmawiaj", op = IM.get(q.w.id, "Policjant"), ik = "gada", d = .3, f = rozmowa.bind(q)}
	return {}

func pomoz() -> void:
	if W.is_empty(): return
	var g: Gracz = gra.gracz; W.pomoc = true; W.tel = true; if Z.size(): Z.pomoc = true
	g.stoj(); var c: Vector3 = W.o.p - g.global_position; g.h = atan2(c.x, c.z); g.p.rotation.y = g.h; g.p.graj("kleczy", 1, .3); gra.powiedz("112, słucham. Mów spokojnie: co się stało, gdzie i ile osób potrzebuje pomocy.", Color("a8c8ff")); await get_tree().create_timer(3.4).timeout
	if g.st == "zajety": g.st = "norm"
	gra.powiedz("Karetka już jedzie. Zostań przy poszkodowanej osobie.", Color("9ff0a8"))

func rozmowa(q: Dictionary) -> void:
	var s := suma(); var t := "Dzień dobry! Mierzę prędkość, żeby wszyscy wrócili cało do domu. " + ("Masz czyste konto, tak trzymaj." if s == 0 else "Masz %d punktów karnych z 24." % s); gra.menu.wybor(IM.get(q.w.id, "Policjant"), t, [["Zapytaj mnie o przepisy", gra.zaj.gierka.bind("quiz")]])

func _sluzba(r: String, cel: Vector3, od: float) -> Auto:   # najbliższe auto służb albo nowe, które właśnie wyjechało z bazy
	var a: Auto = null; var nd := 230.0
	for b: Auto in gra.ruch.auta: if b.rodz == r and b.freeze and b.tor and not b.tor.is_empty() and not b.tor.has("pow"): var d := plaski(b.global_position, cel); if d > 26 and d < nd: nd = d; a = b
	if a == null:
		a = Auto.new(r, Color("dde2e7") if r == "policja" else Color("f4f2ec")); a.position = Vector3(0, -60, 900); gra.ruch.add_child(a); a.freeze = true; a.tor = {}; var id: String = LICZBY[randi() % 4] if r == "policja" else MED[0]; a.set_meta("kier", id); a.set_meta("ekstra", true); _kierowca(a); gra.ruch.auta.append(a)
		if not gra.ruch._postaw(a): return a
	a.tor.syr = true; if not gra.ruch.wyslij(a, cel, od): a.tor.syr = false
	var k := kog(a); k.on = true; k.syrena = true; return a

func _wypadek(dt: float) -> void:
	W.t += dt; var o: Dictionary = W.o; var p: Vector3 = gra.srodek()
	if not o.get("ranny", false) and W.st != "wraca": _koniec_wypadku(); return
	if W.st != "wraca" and not W.pomoc and W.get("pol", false) and plaski(p, o.p) > 70 and Z.is_empty(): W.pol = false; var w = swiadek(); zatrzymaj(w, "potracenie"); if Z.size() and Z.st == "goni": _poscig()
	match W.st:
		"czeka":
			if W.tel and W.t > 2.5 or W.t > 7.0:
				if not W.tel: gra.powiedz("Ktoś z przechodniów zadzwonił po karetkę.")
				W.st = "jedzie"; W.t = 0.0; W.a = _sluzba("karetka", o.p, 8.5)
				if W.get("pol", false) and Z.is_empty(): W.pol = false; var b := _sluzba("policja", o.p, 19.0); if b.tor.get("syr", false): Z = {st = "dojazd", a = b, k = [["potracenie", 0]], t = 40.0, s = 0.0, i = -1, zab = 0.0, cof = 0.0, ile = 0, zg = 0.0, of = null, uc = false, pomoc = W.pomoc}
		"jedzie":
			var a: Auto = W.a; if not is_instance_valid(a): W.st = "czeka"; W.t = 0.0; return
			if a.tor == null or a.tor.is_empty() or not a.tor.get("syr", false): if W.t > 3: W.t = 0; W.a = _sluzba("karetka", o.p, 8.5); return
			if a.tor.get("przy", false) or plaski(a.global_position, o.p) < 13 and a.v < 1: _ratownicy(a)
			elif W.t > 38 and a.tor.get("tr", []).size() and not gra.widzi(a.global_position): a.tor.d = gra.ruch.seg[a.tor.s].dl - 1.0
			elif W.t > 90: o.erase("ranny"); o.st = "wstaje"; o.cz = 1.25; o.w.graj("wstaje", 1, .2)
		"ratuja":
			if W.t > 5.0 and W.get("przy", 0) >= 1 or W.t > 25: W.st = "wraca"; W.t = 0.0; _wstal()

func _ratownicy(a: Auto) -> void:
	W.st = "ratuja"; W.t = -30.0; W.przy = 0; var o: Dictionary = W.o; kog(a).syrena = false; a.set_meta("czeka", true); var T := a.global_transform; var i := 0
	for id: String in MED:
		var m := Postac.new(id); m.reczne = true; add_child(m); var bok := 1.0 if i == 0 else -1.0; var s := T * Vector3(bok * (float(a.opis.mx[0]) + .6), .1, .9); s.y = gra.grunt(s + Vector3(0, 1.4, 0)); m.global_position = s; m.rotation.y = a.global_rotation.y; m.reset_physics_interpolation(); piesi.append(m); W.med.append(m); var L := []
		if i == 0: var to := Rekwizyt.new("torba"); m.trzymaj(to); m.set_meta("t", to)
		var gl := Vector3(sin(o.h), 0, cos(o.h)); var b := gl.cross(Vector3.UP) * (.95 if i == 0 else -.95); if ((s - o.p) as Vector3).dot(gl.cross(Vector3.UP)) < 0: b = -b
		var kon: Vector3 = o.p + b - gl * (.3 if i == 0 else .1); L.append(T * Vector3(bok * (float(a.opis.mx[0]) + .7), 0, float(a.opis.mx[2]) + .7)); if plaski(L[0], kon) > plaski(s, kon) + 1.0: L.clear()
		L.append(kon); idz(m, L, 3.6, func(): if W.size() and is_instance_valid(m): m.rotation.y = atan2(o.p.x - kon.x, o.p.z - kon.z); m.graj("kleczy", 1, .3); W.przy += 1; W.t = 0.0; if W.przy == 1: gra.dz.mow(id, "medyk", m.global_position)
			); i += 1

func _wstal() -> void:
	var o: Dictionary = W.o; o.erase("ranny"); if o.st == "czeka": o.st = "wstaje"; o.cz = 1.25; o.w.graj("wstaje", 1, .2)
	gra.powiedz("Ratownicy pomogli. Skończyło się na siniaku." + (" Dziękują ci za telefon pod 112." if W.pomoc else ""), Color("9ff0a8")); if W.pomoc: gra.zaj.plus("pomoc")
	var a: Auto = W.a; var L: Array = W.med; await get_tree().create_timer(1.4).timeout
	var ile := [L.size()]
	for m: Postac in L: if is_instance_valid(m): var s := a.wejscie(1.0 if L.find(m) == 0 else -1.0); idz(m, [s], 2.6, func(): piesi.erase(m); m.queue_free(); ile[0] -= 1; if ile[0] <= 0: _odjazd(a); _koniec_wypadku())

func _odjazd(a: Auto) -> void: if is_instance_valid(a): a.remove_meta("czeka"); kog(a).on = false; kog(a).syrena = false; if a.tor: for k: String in ["syr", "kon", "przy", "tr"]: a.tor.erase(k)
func _koniec_wypadku() -> void:
	if W.is_empty(): return
	for m in W.med: if is_instance_valid(m): piesi.erase(m); m.queue_free()
	if W.a: _odjazd(W.a)
	W = {}

# ── marsz policjantów i ratowników ──
func idz(w: Postac, L: Array, v: float, f := Callable()) -> void: marsz = marsz.filter(func(m): return m.w != w); marsz.append({w = w, L = L, v = v, f = f, t = 0.0})
func _marsz(dt: float) -> void:
	for m in marsz.duplicate():
		if not is_instance_valid(m.w): marsz.erase(m); continue
		var w: Postac = m.w; var d: Vector3 = m.L[0] - w.global_position; d.y = 0; var l := d.length(); var k: float = m.v * dt; m.t += dt
		if l <= k + .03 or m.t > 25:
			w.global_position.x = m.L[0].x; w.global_position.z = m.L[0].z; m.L.pop_front(); if m.t > 25: m.L.clear()
			if m.L.is_empty(): marsz.erase(m); w.graj("stoi", 1, .2); if m.f.is_valid(): m.f.call()
			continue
		w.global_position += d / l * k; w.rotation.y = lerp_angle(w.rotation.y, atan2(d.x, d.z), minf(1, dt * 9)); w.idz(m.v); if _n % 4 == 0: var y: float = gra.grunt(w.global_position + Vector3(0, .9, 0)); if absf(y - w.global_position.y) < .8: w.global_position.y = lerpf(w.global_position.y, y, .6)
		if w.has_meta("t"): var c := Vector3(-.42, .95, .1); w.siegnij(1, c); w.get_meta("t").position = c

func _porzadki() -> void:   # dodatkowe radiowozy znikają, gdy nikt nie patrzy
	for a: Auto in gra.ruch.auta.duplicate(): if a.has_meta("ekstra") and a.tor and not a.tor.get("syr", false) and gra.ruch.auta.size() > gra.ruch.ile and plaski(a.global_position, gra.srodek()) > 110 and not gra.widzi(a.global_position): gra.ruch._zwolnij(a); gra.ruch.auta.erase(a); a.queue_free()

# ── ekran, mapa, biuro ──
func opis() -> String:
	match Z.get("st", ""):
		"lizak": return "Zatrzymaj się przed policjantem"
		"goni", "dojazd": return "Zjedź na prawo i stań" if Z.st == "goni" else ("Poczekaj na policję" if W.size() else "")
		"poscig": return "Pościg! Zatrzymaj się"
		"wysiada", "wsiada": return "Poczekaj na policjanta"
	if W.get("st") in ["czeka", "jedzie"]: return "Pomóż poszkodowanej osobie" if not W.pomoc else "Poczekaj na karetkę"
	return ""
func znaki() -> Array:
	var L := []; for q in posty: if q.st == "stoi": L.append([q.w.global_position, "radar", Color("8fb8ff")])
	for a in wozy: if kog(a).on: L.append([a.global_position, "kogut", Color("6f9cff") if fposmod(czas() * 2.0, 1.0) < .5 else Color("ff7a70")])
	if W.size(): L.append([W.o.p, "pomoc", Color("ff9a80")])
	return L

func egzamin() -> void:
	gra.zaj.po_quizie = func(n: int):
		if n >= 4: prawko = true; punkty.clear(); gra.dz.graj("wygrana", null, -4); gra.powiedz("Egzamin zdany! Prawo jazdy wraca, a punkty znikają.", Color("9ff0a8"))
		else: gra.powiedz("Było %d z 5. Do zdania trzeba 4. Spróbuj jeszcze raz." % n)
		gra.zapisz()
	gra.zaj.gierka("quiz")
func szkolenie() -> void:
	if not gra.zaj.zaplac(20): return
	gra.zaj.po_quizie = func(n: int):
		if n >= 3: var z := 6; while z > 0 and punkty.size(): var q: Array = punkty[0]; var b := mini(z, int(q[0])); q[0] -= b; z -= b; if q[0] <= 0: punkty.pop_front()
		gra.powiedz("Szkolenie zaliczone. Punkty karne: %d z 24." % suma() if n >= 3 else "Szkolenie niezaliczone, potrzebne są 3 dobre odpowiedzi."); gra.zapisz()
	gra.zaj.gierka("quiz")
func biuro(im: String) -> void:
	var s := suma(); var L := []; if not prawko: L.append(["Zdaję egzamin na prawo jazdy", egzamin])
	if dlug > 0: L.append(["Płacę zaległe mandaty: %d zł" % dlug, func(): if gra.zaj.zaplac(dlug): dlug = 0; gra.powiedz("Wszystkie mandaty zapłacone."); gra.zapisz(); gra.graj()])
	if s > 0 and prawko: L.append(["Szkolenie: 6 punktów mniej, 20 zł", szkolenie])
	L.append(["Quiz o przepisach", gra.zaj.gierka.bind("quiz")]); gra.menu.wybor(im, "Punkty karne: %d z 24.%s%s" % [s, "" if prawko else " Prawo jazdy jest zatrzymane.", " Do zapłaty zostało %d zł." % dlug if dlug > 0 else " Jedź tak dalej!" if s == 0 else ""], L)
