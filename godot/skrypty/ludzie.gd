# Przechodnie: chodzą po chodnikach i pasach, uskakują przed autami, przewracają się, machają do gracza
class_name Ludzie
extends Node3D

var sw: Swiat
var gra: Node
var W := PackedVector2Array()      # punkty chodników
var S := {}                        # punkt -> [[sąsiad, oś ulicy do przejścia albo -1, skrzyżowanie], …]
var os_: Array[Dictionary] = []
var zajete := {}                   # ławka albo leżak -> strona, po której ktoś już siedzi
var ile := 16
var R := RandomNumberGenerator.new()
var _t := 0.0
var _n := 0
const HEJ := ["Cześć!", "Dzień dobry!", "Ładna pogoda, prawda?", "Hej! Idziesz na plażę?", "Uważaj na auta!", "Lody na promenadzie są pyszne!", "Widziałeś diabelski młyn?", "Miłego dnia!", "Z góry widać całe miasto."]
const OJ := ["Ojej! Uważaj!", "Hej, patrz, jak jedziesz!", "Uff, było blisko!", "Au! Nic mi nie jest."]

func _ready() -> void: set_physics_process(gra != null)

func start(s: Swiat, g: Node) -> void:
	set_physics_process.call_deferred(true)
	sw = s; gra = g; R.randomize(); var B: Array = s.dane.chodniki; var sy := {}; for q: Dictionary in s.syg: sy[q.w] = true
	for b: Array in B: for p: Array in b: W.append(Vector2(p[0], p[1]))
	var ln := func(a, b, o, w): 
		for q: Array in [[a, b], [b, a]]:
			if not S.has(q[0]): S[q[0]] = []
			S[q[0]].append([q[1], o, w])
	for i in B.size(): for k in 8: ln.call(i * 8 + k, i * 8 + (k + 1) % 8, -1, -1)
	for j in 4:
		for i in 6:
			var b := (j * 6 + i) * 8   # bloki zapisane rzędami od północy
			if i < 5: ln.call(b + 2, b + 8 + 7, 0, j * 7 + i + 1); ln.call(b + 3, b + 8 + 6, 0, (j + 1) * 7 + i + 1)
			if j < 3: ln.call(b + 4, b + 48 + 1, 1, (j + 1) * 7 + i + 1); ln.call(b + 5, b + 48, 1, (j + 1) * 7 + i)
	var pop := -1
	for i in 6:   # promenada
		var b := (18 + i) * 8
		for k: int in [5, 4]:
			W.append(Vector2(W[b + k].x, 10.6)); var n := W.size() - 1; ln.call(b + k, n, 1, 28 + i + (1 if k == 4 else 0)); if pop >= 0: ln.call(pop, n, -1, -1)
			pop = n

func liczba(n: int) -> void:
	ile = n
	while os_.size() > n:
		var o: Dictionary = os_.pop_back(); if o.has("pies"): gra.zw.usun(o.pies)
		o.w.queue_free()

func _nowy() -> void:
	var T := ["M", "W", "B", "G"]; var k := os_.size(); var id: String = T[k % 4] + str((k / 4 * 3 + k) % 7); var p := Postac.new(id); p.reczne = true; add_child(p); var o := {w = p, p = Vector3(0, -50, 900), os = -1, sk = -1, a = 0, b = 0, t = 0.0, v = 1.5, bok = 0.0, st = "idzie", cz = 0.0, h = 0.0, vy = Vector3.ZERO, dz = id[0] in ["B", "G"], hej = 0.0}; os_.append(o); _postaw(o, k > 5)
	if k % 7 == 4 and gra.zw and gra.zw.gra: gra.zw.pies_dla(o)

func _postaw(o: Dictionary, daleko := true) -> void:
	if o.has("pies"): o.pies.p.y = -60
	for pr in 25:
		var a := R.randi() % W.size(); var q: Array = S[a][R.randi() % S[a].size()]; if q[1] >= 0: continue
		var t := R.randf(); var p := W[a].lerp(W[q[0]], t); var g: Vector3 = gra.srodek(); var d := p.distance_to(Vector2(g.x, g.z)); if d < (24.0 if daleko else 8.0) or d > (75.0 if pr < 14 else 110.0): continue
		if daleko and d < 60 and gra.widzi(Vector3(p.x, 2, p.y)): continue
		o.a = a; o.b = q[0]; o.t = t; o.v = R.randf_range(1.25, 1.8) * (1.0 if not o.dz else R.randf_range(1, 1.7)); o.bok = R.randf_range(-.1, 1.0); o.st = "idzie"; o.os = -1; o.p = Vector3(p.x, 2.14, p.y); o.w.visible = true; o.w.position = o.p; o.w.reset_physics_interpolation(); return
	o.w.visible = false; o.p = Vector3(0, -50, 900)

func mow(o: Dictionary, L: Array, kat := "") -> void:   # nagrany głos z tym samym napisem, a gdy głosu brak, sam napis
	if o.hej > 0: return
	o.hej = 14.0; if kat == "czesc": kat = "noc" if sw.noc > .7 and R.randf() < .4 else ["czesc", "czesc", "gadka"][R.randi() % 3]
	var t: String = gra.dz.mow(o.w.id, kat, o.p) if kat != "" else ""; gra.powiedz(t if t != "" else L[R.randi() % L.size()])


func _physics_process(dt: float) -> void:
	_t -= dt; _n += 1; if _t < 0 and os_.size() < ile: _t = .1; _nowy()
	var g: Vector3 = gra.srodek(); var gp: Vector3 = gra.gracz.global_position; var pieszo: bool = gra.auto == null
	for i in os_.size():
		var o := os_[i]; var w: Postac = o.w; var p: Vector3 = o.p; var d2 := Vector2(p.x - g.x, p.z - g.z).length_squared()
		if d2 > 118.0 * 118.0: if (_n + i) % 20 == 0: o.erase("ranny"); w.pochyl = 0.0; _postaw(o)
		if d2 > 118.0 * 118.0: continue
		var kr := 1 if d2 < 900 else (2 if d2 < 3600 else 4); o.cz -= dt; o.hej = maxf(0, o.hej - dt)
		match o.st:
			"idzie":
				var A := W[o.a]; var B := W[o.b]; var dl := A.distance_to(B); var kie := (B - A) / dl; var sr := Vector2(-kie.y, kie.x); var cel_v: float = o.v
				if o.os >= 0: cel_v = maxf(1.75, cel_v)
				if o.os >= 0 and o.t * dl < 1.2 and not _wolno(o): cel_v = 0.0
				o.vt = move_toward(o.get("vt", o.v), cel_v, dt * 4); if pieszo and Vector2(gp.x - p.x, gp.z - p.z).length() < 2.6 and gra.gracz.velocity.length() < .6 and o.hej <= 0: o.st = "macha"; o.cz = 2.2; mow(o, HEJ, "czesc"); w.graj("macha"); continue
				o.t += o.vt * dt / dl; if o.t >= 1.0: _dalej(o)
				var c := W[o.a].lerp(W[o.b], clampf(o.t, 0, 1)); var srb := _srodek_bloku(o); var wo: Vector2 = (srb - c).normalized() * (1.0 + clampf(o.bok, 0, 1) * .3 if o.a >= 192 else o.bok) if o.os < 0 else sr * (o.bok - .4) * 1.5; var np := Vector3(c.x + wo.x, 2.14 if o.os < 0 else 2.0, c.y + wo.y); var ru := np - p; ru.y = 0; var l := ru.length(); var mx: float = (o.vt + .6) * dt if o.vt > .05 else 0.0; if l > mx: np = p + ru / maxf(l, .001) * mx; np.y = lerpf(p.y, 2.14 if o.os < 0 else 2.0, .2)
				o.p = np; if ru.length() > .004: o.h = lerp_angle(o.h, atan2(ru.x, ru.z), dt * 7)
				w.idz(o.vt)
				if pieszo:   # nie przenika przez gracza
					var z := Vector2(o.p.x - gp.x, o.p.z - gp.z); if z.length() < .62 and absf(gp.y - o.p.y) < 1.5: var n := z.normalized() * .62; o.p.x = gp.x + n.x; o.p.z = gp.z + n.y
				if (_n + i) % 3 == 0: _auta(o, p)
			"macha":
				o.h = lerp_angle(o.h, atan2(gp.x - p.x, gp.z - p.z), dt * 6); if o.cz <= 0: o.st = "idzie"
			"skok":
				o.p += o.vy * dt; o.vy.y -= 12 * dt; if o.p.y < 2.0: o.p.y = 2.14; o.vy = Vector3.ZERO
				if o.cz <= 0: o.st = "idzie"; mow(o, OJ, "uwaga")
			"leci":
				w.pochyl = move_toward(w.pochyl, 1.0, dt * 2.6); o.p += o.vy * dt; o.vy.y -= 14 * dt; if o.p.y <= 2.05: o.p.y = 2.05; o.vy *= pow(.02, dt); o.vy.y = 0; if o.cz < 1.6 and w.teraz != "lezy": w.graj("lezy", 1, .25)
				if o.cz <= 0 and o.get("ranny", false): o.st = "czeka"; o.p.y = 2.05; continue
				if o.cz <= 0: o.st = "wstaje"; o.cz = 1.25; w.graj("wstaje", 1, .2)
			"czeka":   # leży i czeka na ratowników
				w.pochyl = move_toward(w.pochyl, 1.0, dt * 2.6); if o.p.y > 2.06: o.p.y = maxf(2.05, o.p.y - dt * 4)
				if w.teraz != "lezy" and o.cz < 0: w.graj("lezy", 1, .25)
			"wstaje":
				w.pochyl = move_toward(w.pochyl, 0.0, dt * 1.9); if o.cz <= 0: w.pochyl = 0.0; o.st = "idzie"; o.hej = 0.0; mow(o, OJ, "wstaje")
		w.position = o.p; w.rotation.y = o.h
		if (_n + i) % kr == 0: w.ap.advance(dt * kr); if d2 < 300: w.mrugaj(dt * kr)

func _srodek_bloku(o: Dictionary) -> Vector2:
	var b: int = o.a / 8; if b >= 24: return Vector2(W[o.a].x, 30)
	return (W[b * 8] + W[b * 8 + 4]) * .5

# kierunek osoby, która weszła już na jezdnię; zero, gdy stoi przy krawężniku albo nie idzie
func dokad(o: Dictionary) -> Vector3:
	if o.os < 0 or o.st != "idzie" or o.get("vt", 0.0) < .3: return Vector3.ZERO
	var k := W[o.b] - W[o.a]; var dl := k.length(); if o.t * dl < 1.0: return Vector3.ZERO
	k /= dl; return Vector3(k.x, 0, k.y) if (1.0 - o.t) * dl > 2.0 else Vector3.ZERO

func _wolno(o: Dictionary) -> bool:
	for q: Dictionary in sw.syg: if q.w == o.sk: return sw.stan(q, o.os) == 0 and fposmod(sw.czas + q.f + (1 - o.os) * 14.0, 28.0) < 4.5
	for a: Auto in gra.ruch.auta: if a.v > 1.0 and a.global_position.distance_to(o.p) < maxf(17.0, a.v * 1.6 + 5.0) and (o.p - a.global_position).dot(a.global_basis.z) > 0: return false
	return not (gra.auto and gra.auto.linear_velocity.length() > 3 and gra.auto.global_position.distance_to(o.p) < 25)

func _dalej(o: Dictionary) -> void:
	var pop: int = o.a; o.a = o.b; o.t = 0.0; var L := []; for q: Array in S[o.a]: if q[0] != pop: L.append(q)
	if L.is_empty(): L = S[o.a]
	var q: Array = L[R.randi() % L.size()]; o.b = q[0]; o.os = q[1]; o.sk = q[2]

func _auta(o: Dictionary, p: Vector3) -> void:
	var L: Array = gra.ruch.auta.duplicate(); if gra.auto: L.append(gra.auto)
	for a: Auto in L:
		var d: Vector3 = p - a.global_position; if d.length_squared() > 160 or absf(d.y) > 2.5: continue
		var f: Vector3 = a.global_basis.z; var v: Vector3 = f * a.v if a.freeze else a.linear_velocity; var sp := v.length(); if sp < 2.2: continue
		var n := v / sp; var z := d.dot(n); var r := n.cross(Vector3.UP); var x := d.dot(r); var pl: float = a.opis.mx[2]
		if z > -pl and z < pl + .35 and absf(x) < 1.22: o.st = "leci"; o.cz = 2.6; o.vy = n * minf(sp * .55, 7) + r * signf(x) * 1.5 + Vector3.UP * minf(2.0 + sp * .16, 4.5); o.w.graj("spada", 1.2, .08); gra.stuk(p, .5); o.hej = 0.0; mow(o, OJ, "ala"); if a == gra.auto: gra.pol.potracony(o, sp)
		if o.st == "leci": return
		if z > 0 and z < 3.0 + sp * .55 and absf(x) < 1.9 and (a == gra.auto or not a.freeze): o.st = "skok"; o.cz = .55; o.vy = r * (1.0 if x >= 0 else -1.0) * 4.6 + Vector3.UP * 2.6; o.w.graj("skacze", 1.0, .06); o.h = atan2(o.vy.x, o.vy.z); if a == gra.auto and o.os >= 0: gra.pol.zlam("pieszy")
		if o.st == "skok": return
