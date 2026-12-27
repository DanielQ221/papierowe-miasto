# Ruch uliczny: auta jeżdżą po pasach, stają na światłach, przed pieszymi i za innymi autami
class_name Ruch
extends Node3D

const TYPY := ["sedan", "miejski", "taxi", "auto", "suv", "kombi", "retro", "van", "sport", "pickup", "bus", "policja", "miejski", "auto", "sedan", "suv", "karetka", "kombi"]
var sw: Swiat
var gra: Node
var seg := []            # {a, b, P: PackedVector3Array, L: długości, dl, hw, pasy, v}
var wyj := {}            # węzeł -> [[odcinek, kierunek], …]
var auta: Array[Auto] = []
var stojace: Array[Auto] = []
var ile := 12
var ile_st := 10
var _n := 0
var zajete := {}         # skrzyżowanie bez świateł -> auto
var sygn := {}
var _st := 0.0
var R := RandomNumberGenerator.new()

func _ready() -> void: set_physics_process(gra != null)

func start(s: Swiat, g: Node) -> void:
	set_physics_process.call_deferred(true)
	sw = s; gra = g; R.randomize()
	for i in s.dane.odcinki.size():
		var o: Dictionary = s.dane.odcinki[i]; var P := PackedVector3Array(); for p: Array in o.p: P.append(Vector3(p[0], p[1], p[2]))
		var L := PackedFloat32Array([0.0]); for k in range(1, P.size()): L.append(L[-1] + P[k].distance_to(P[k - 1]))
		seg.append({a = int(o.a), b = int(o.b), P = P, L = L, dl = L[-1], hw = o.hw, pasy = int(o.pasy), v = o.v})
		for q: Array in [[int(o.a), 1], [int(o.b), -1]]:
			if not wyj.has(q[0]): wyj[q[0]] = []
			wyj[q[0]].append([i, q[1]])
	for q: Dictionary in s.syg: sygn[q.w] = q

func pkt(i: int, kier: int, pas: int, d: float) -> Array:   # punkt i kierunek na pasie, d od wjazdu
	var s: Dictionary = seg[i]; var t: float = d if kier > 0 else s.dl - d; t = clampf(t, 0, s.dl); var L: PackedFloat32Array = s.L; var P: PackedVector3Array = s.P; var k := clampi(L.bsearch(t) - 1, 0, P.size() - 2); var w := (t - L[k]) / maxf(L[k + 1] - L[k], .001); var kr := (P[k + 1] - P[k]).normalized()
	if P.size() > 2:
		var a := (P[k + 1] - P[maxi(k - 1, 0)]).normalized(); var b := (P[mini(k + 2, P.size() - 1)] - P[k]).normalized(); kr = a.lerp(b, w).normalized()
	kr *= kier; var of := 1.9 if s.pasy == 1 else (1.9 if pas == 0 else 5.2); if s.hw < 5: of = 2.1
	return [P[k].lerp(P[k + 1], w) + kr.cross(Vector3.UP).normalized() * of, kr]

func liczba(n: int, m: int) -> void:
	ile = n; ile_st = m
	while auta.size() > n: var a: Auto = auta.pop_back(); a.queue_free()
	while stojace.size() > m: var a: Auto = stojace.pop_back(); if not a.gracz: a.queue_free()

func _nowe() -> void:
	if auta.size() < ile:
		var a := Auto.new(TYPY[auta.size() % TYPY.size()], Color(Auto.KOLORY[R.randi() % Auto.KOLORY.size()])); if a.rodz in ["taxi", "policja", "karetka", "bus"]: a.kolor = {taxi = Color("f2b21c"), policja = Color("dde2e7"), karetka = Color("f4f2ec"), bus = Color("2f8f7c")}[a.rodz]
		add_child(a); a.freeze = true; auta.append(a); a.tor = {}; _postaw(a, auta.size() > 3); var id: String = _ktos() if not a.rodz in ["policja", "karetka"] else (Policja.LICZBY[R.randi() % 4] if a.rodz == "policja" else Policja.MED[R.randi() % 2]); var p := Postac.new(id); p.reczne = true; a.posadz(p); p.ap.advance(.4); a.set_meta("kier", id)
	elif stojace.size() < ile_st:
		var a := Auto.new(["auto", "miejski", "sedan", "suv", "sport", "kombi", "retro", "pickup", "van"][R.randi() % 9], Color(Auto.KOLORY[R.randi() % Auto.KOLORY.size()])); add_child(a); a.freeze = true; a.zaparkowane = true; stojace.append(a); _parkuj(a)

func _ktos() -> String: return ["M", "W"][R.randi() % 2] + str(R.randi() % 7)

func _daleko(p: Vector3, mn: float, mx: float) -> bool:
	var g: Vector3 = gra.srodek(); var d := Vector2(p.x - g.x, p.z - g.z).length(); if d < mn or d > mx: return false
	if d < 90 and gra.widzi(p): return false
	for a in auta: if a.global_position.distance_squared_to(p) < 130: return false
	for a in stojace: if a.global_position.distance_squared_to(p) < 60: return false
	for a: Auto in gra.pol.wozy: if a.global_position.distance_squared_to(p) < 130: return false
	return not (gra.auto and gra.auto.global_position.distance_squared_to(p) < 150)

func _postaw(a: Auto, daleko := true) -> bool:
	for pr in 30:
		var i := R.randi() % seg.size(); var kier := 1 if R.randf() < .5 else -1; var pas: int = R.randi() % seg[i].pasy; var d := R.randf_range(4, maxf(5.0, seg[i].dl - 30.0)); var q := pkt(i, kier, pas, d)
		if not _daleko(q[0], 45.0 if daleko else 18.0, 230.0): continue
		a.tor = {s = i, k = kier, p = pas, d = d, v = 8.0, cel = [], b = null, bt = 0.0, stoi = 0.0}; a.freeze = true; a.v = 8; a.global_transform = Transform3D(Basis.looking_at(-q[1], Vector3.UP), q[0] + Vector3(0, .02, 0)); a.reset_physics_interpolation(); _dalej(a); return true
	return false

func _parkuj(a: Auto) -> void:
	var L: Array = sw.dane.parking
	for pr in 40:
		var q: Array = L[R.randi() % L.size()]; var p := Vector3(q[0], q[1] + .02, q[2]); if not _daleko(p, 30.0, 170.0): continue
		a.freeze = true; a.zaparkowane = true; a.v = 0; a.global_transform = Transform3D(Basis(Vector3.UP, q[3]), p); a.reset_physics_interpolation(); return
	a.global_position = Vector3(0, -60, 900)

func _dalej(a: Auto) -> void:   # wybór następnej ulicy
	var t: Dictionary = a.tor; var s: Dictionary = seg[t.s]; var w: int = s.b if t.k > 0 else s.a; var L := []
	for q: Array in wyj[w]: if q[0] != t.s: L.append(q)
	if L.is_empty(): L = [[t.s, -t.k]]
	var kon: Vector3 = pkt(t.s, t.k, t.p, s.dl)[1]; var W := []
	for q: Array in L:
		var n: Vector3 = pkt(q[0], q[1], 0, 0)[1]; var pr := kon.dot(n); var bok := kon.cross(Vector3.UP).dot(n); if s.pasy == 2: if t.p == 0 and bok > .5 or t.p == 1 and bok < -.5: continue
		if a.rodz == "bus" and seg[q[0]].hw < 5: continue
		W.append(q); if pr > .7: W.append(q)
	if W.is_empty(): W = L
	var c: Array = W[R.randi() % W.size()]
	if t.get("tr", []).size(): c = t.tr.pop_front()
	var n2: Vector3 = pkt(c[0], c[1], 0, 0)[1]; var bok2 := kon.cross(Vector3.UP).dot(n2); var pas := 0; if seg[c[0]].pasy == 2: pas = 1 if bok2 > .5 else (0 if bok2 < -.5 else (t.p if s.pasy == 2 else R.randi() % 2))
	t.cel = [c[0], c[1], pas]; t.w = w; t.bok = bok2; t.erase("droga")

func _physics_process(dt: float) -> void:
	_n += 1; _st -= dt; if _st < 0: _st = .15; _nowe()
	var g: Vector3 = gra.srodek()
	for i in auta.size():
		var a := auta[i]; if a.gracz: continue
		if a.tor == null or a.tor.is_empty(): if not _postaw(a): a.global_position = Vector3(i * 8, -60, 900)
		if a.tor == null or a.tor.is_empty(): continue
		var d2 := a.global_position.distance_squared_to(g)
		if d2 > 260.0 * 260.0 or a.global_position.y < -20: _zwolnij(a); _postaw(a); continue
		if not a.freeze:
			if a.luzem <= 0 and a.linear_velocity.length() < .6: _wroc(a)
			continue
		_jedz(a, dt, (_n + i) % 5 == 0)
	if _n % 40 == 0:
		for a in stojace: if a.freeze and not a.gracz and a.global_position.distance_squared_to(g) > 200.0 * 200.0: _parkuj(a)

func _zwolnij(a: Auto) -> void:
	for k in zajete.keys(): if zajete[k] == a: zajete.erase(k)

func _wroc(a: Auto) -> void:   # po stłuczce kierowca wraca na pas
	if a.global_basis.y.y < .75:
		if a.global_position.distance_to(gra.srodek()) > 60 or not gra.widzi(a.global_position): _zwolnij(a); _postaw(a)
		return
	var t: Dictionary = a.tor; var naj := 1e9; var s: Dictionary = seg[t.s]
	for k in int(s.dl / 2): var q := pkt(t.s, t.k, t.p, k * 2.0); var d: float = q[0].distance_squared_to(a.global_position); if d < naj: naj = d; t.d = k * 2.0
	if naj > 400: _zwolnij(a); _postaw(a); return
	t.d = minf(t.d + 7.0, s.dl); t.b = null; t.pow = [a.global_transform, 0.0]; t.v = 0.0; a.freeze = true

func _jedz(a: Auto, dt: float, mysl: bool) -> void:
	var t: Dictionary = a.tor; var s: Dictionary = seg[t.s]
	if mysl: t.lim = _limit(a, t, s)
	var lim: float = t.get("lim", 8.0); var ha: bool = t.v > lim + .4; t.v = move_toward(t.v, lim, dt * (7.5 if t.v > lim else 3.2)); if lim < .1 and t.v < .1: t.v = 0.0; t.stoi += dt
	else: t.stoi = 0.0
	if t.stoi > 25.0 and not gra.widzi(a.global_position): _zwolnij(a); _postaw(a); return
	a.v = t.v; a.mat.set_shader_parameter("hamuje", 1.0 if ha or t.v < .05 else 0.0); var q: Array
	if t.has("pow"):   # łagodny powrót na tor
		var c := pkt(t.s, t.k, t.p, t.d); t.pow[1] += dt * .45; var k := smoothstep(0.0, 1.0, t.pow[1]); var cel := Transform3D(Basis.looking_at(-c[1], Vector3.UP), c[0] + Vector3(0, .02, 0)); a.v = 3; a.global_transform = (t.pow[0] as Transform3D).interpolate_with(cel, k); if t.pow[1] >= 1.0: t.erase("pow")
		return
	if t.b == null:
		t.d += t.v * dt
		if t.d >= s.dl:   # łuk przez skrzyżowanie
			var x := pkt(t.s, t.k, t.p, s.dl); var y := pkt(t.cel[0], t.cel[1], t.cel[2], 0); var l: float = x[0].distance_to(y[0]); var h: float = l * (.4 if absf(t.bok) > .5 else .33); t.b = [x[0], x[0] + x[1] * h, y[0] - y[1] * h, y[0], l * (1.08 if absf(t.bok) > .5 else 1.0)]; t.bt = (t.d - s.dl) / t.b[4]
		else: q = pkt(t.s, t.k, t.p, t.d)
	if t.b != null:
		t.bt += t.v * dt / t.b[4]
		if t.bt >= 1.0: var zo: float = (t.bt - 1.0) * t.b[4]; if zajete.get(t.w) == a: zajete.erase(t.w)
			
		if t.bt >= 1.0: t.s = t.cel[0]; t.k = t.cel[1]; t.p = t.cel[2]; t.d = (t.bt - 1.0) * t.b[4]; t.b = null; _dalej(a); q = pkt(t.s, t.k, t.p, t.d)
		else: var A: Vector3 = t.b[0]; var B: Vector3 = t.b[1]; var C: Vector3 = t.b[2]; var E: Vector3 = t.b[3]; var u: float = t.bt; q = [A.bezier_interpolate(B, C, E, u), A.bezier_derivative(B, C, E, u).normalized()]
	var u0: float = t.get("uk", 0.0); t.uk = move_toward(u0, t.get("uc", 0.0), dt * (minf(2.3, t.v * .42) if t.has("wym") else minf(1.1, t.v * .22))); var kr: Vector3 = q[1]
	if t.uk != 0.0 or u0 != 0.0: var pr: Vector3 = kr.cross(Vector3.UP).normalized(); q[0] += pr * t.uk; kr = (kr + pr * (t.uk - u0) / maxf(dt * t.v, .02)).normalized()
	var st := a.global_basis.z; var sk := st.signed_angle_to(kr, Vector3.UP); a._sk = lerpf(a._sk, clampf(sk * 5.0, -.55, .55), dt * 8); var n := st.slerp(kr, minf(1.0, dt * 9)) if st.dot(kr) > -.9 else kr
	a.global_transform = Transform3D(Basis.looking_at(-n, Vector3.UP), q[0] + Vector3(0, .02, 0))

func _limit(a: Auto, t: Dictionary, s: Dictionary) -> float:
	var lim: float = s.v; var p := a.global_position; var f := a.global_basis.z; var r := f.cross(Vector3.UP); var do_k: float = s.dl - t.d; var dl: float = a.opis.mx[2]
	if t.get("syr", false): return _na_sygnale(a, t, s)
	t.uc = 0.0; t.erase("wym"); if gra.mokro() > .5: lim *= .88
	for w: Auto in gra.pol.sygnaly():   # ktoś jedzie na sygnale: zjazd na prawo i wolniej
		var d: Vector3 = w.global_position - p; var z := d.dot(f); if absf(d.dot(r)) < 9.0 and z > -46.0 and z < 40.0 and absf(d.y) < 5 and w.v > 2.0: t.uc = .8; lim = minf(lim, 4.0 if z < 0 or w.global_basis.z.dot(f) < 0 else lim)
	if t.b == null:
		if absf(t.get("bok", 0.0)) > .5: lim = minf(lim, 5.0 + maxf(0, do_k - 3) * .32)
		var stop: float = do_k - 7.2 - dl
		if sygn.has(t.w):
			var os := 0 if absf(f.z) > absf(f.x) else 1; var q := sw.stan(sygn[t.w], os); if stop > -1.5 and stop < 30 and (q != 2) and not (q == 1 and t.v * t.v / 15.0 > stop + .4): lim = minf(lim, sqrt(maxf(0, stop - .3) * 7.0) if stop > .5 else 0.0)
			elif stop < 6 and stop > -3 and t.get("bok", 0.0) < -.5 and _naprzeciw(a, f): lim = minf(lim, sqrt(maxf(0, stop - .3) * 7.0) if stop > .5 else 0.0)
		if stop > -1.2 and stop < 9 and _przetnie(a, t, stop): lim = minf(lim, sqrt(maxf(0, stop - .3) * 7.0) if stop > .5 else 0.0)
		if not sygn.has(t.w) and s.hw > 5 and do_k < 26:
			var z = zajete.get(t.w); if z != null and (not is_instance_valid(z) or z.global_position.distance_to(p) > 60 or z.gracz or z.tor == null or z != a and z.tor.get("stoi", 0.0) > 4.0): zajete.erase(t.w); z = null
			if z == null and do_k < 18: zajete[t.w] = a
			elif z != a and z != null and stop > -1: lim = minf(lim, sqrt(maxf(0, stop - .3) * 7.0) if stop > .5 else 0.0)
	else:
		lim = minf(lim, 6.0 if absf(t.bok) > .5 else 10.0)
		for m: float in [dl + 1.2, dl + 3.7, dl + 6.2, dl + 8.7, dl + 11.2]:   # czy ktoś wchodzi na pasy, na które skręcam
			var u: float = t.bt + m / t.b[4]; var q: Vector3 = (t.b[0] as Vector3).bezier_interpolate(t.b[1], t.b[2], t.b[3], u) if u < 1.0 else pkt(t.cel[0], t.cel[1], t.cel[2], (u - 1.0) * t.b[4])[0]
			for o: Dictionary in gra.ludzie.os_:
				if o.os < 0 and o.st == "idzie" or absf(o.p.x - q.x) > 7 or absf(o.p.z - q.z) > 7: continue
				var e := Vector2(o.p.x, o.p.z); var kd: Vector3 = gra.ludzie.dokad(o); var bl := Geometry2D.get_closest_point_to_segment(Vector2(q.x, q.z), e, e + Vector2(kd.x, kd.z) * 3.4); if bl.distance_to(Vector2(q.x, q.z)) < 2.4: lim = minf(lim, sqrt(maxf(0, m - dl - 1.6) * 6.0) if m - dl > 1.8 else 0.0)
			for b: Auto in auta:   # inne auto na tym samym skrzyżowaniu liczy się tylko wtedy, gdy stoi na moim łuku
				if not _razem(a, b): continue
				var bf: Vector3 = b.global_basis.z * (b.opis.mx[2] - .9); var bp := b.global_position; var bl := Geometry3D.get_closest_point_to_segment(Vector3(q.x, bp.y, q.z), bp - bf, bp + bf)
				if Vector2(bl.x - q.x, bl.z - q.z).length() < 2.15: lim = minf(lim, maxf(0.0, b.v * b.global_basis.z.dot(f)) + (sqrt(maxf(0, m - dl - 1.9) * 5.0) if m - dl > 2.0 else 0.0))
	for o: Array in gra.przeszkody(a):   # [miejsce, pół długości, prędkość wzdłuż, pół szerokości, auto]
		if o[4] != null and _razem(a, o[4]): continue
		var d: Vector3 = o[0] - p; var z := d.dot(f)
		if o[4] != null and t.b == null and s.hw > 5 and z < 26 and z > -dl - o[1] - 2.0 and _stoi(o[4]) and absf(d.dot(r) + t.get("uk", 0.0)) < o[3] + 1.25 and absf(d.y) < 3 and do_k > z + o[1] + dl + 13:   # zepsute albo zatrzymane auto: objazd, gdy z przeciwka pusto
			if t.get("uk", 0.0) < -1.2 or _pusto_obok(a, p, f, r, z + o[1]): t.uc = minf(-2.9, d.dot(r) + t.get("uk", 0.0) - o[3] - 1.45); t.wym = true; lim = minf(lim, 6.5); continue
			var ow: float = z - dl - o[1] - 6.5; lim = minf(lim, sqrt(maxf(0, ow) * 6.5) if ow > .2 else 0.0); continue
		if z < 0 or z > 26: continue
		var x := absf(d.dot(r)); if x > o[3] + 1.1 or absf(d.y) > 3: continue
		var od: float = z - dl - o[1] - 1.9; lim = minf(lim, maxf(0.0, o[2]) + sqrt(maxf(0, od) * 6.5) if od > .2 else 0.0)
	return lim

func _stoi(b: Auto) -> bool: return not b.freeze and not b in auta and b.linear_velocity.length_squared() < .16
func _pusto_obok(a: Auto, p: Vector3, f: Vector3, r: Vector3, dal: float) -> bool:   # czy lewy pas jest wolny na czas omijania
	for o: Array in gra.przeszkody(a):
		var d: Vector3 = o[0] - p; var z := d.dot(f); var x := d.dot(r); if x > -1.4 - (0.0 if o[4] else -.6) or x < -7.0 or absf(d.y) > 3: continue
		var v: float = o[4].v * o[4].global_basis.z.dot(f) if o[4] else 0.0; if z > -8.0 and z < dal + (34.0 if v < -.5 else 8.0) or v > 2.0 and z < 0 and z > -22.0: return false
	return true

# punkty toru przez skrzyżowanie: 5 m przed, łuk, 8 m za
func _tor(t: Dictionary) -> PackedVector3Array:
	if t.has("droga"): return t.droga
	var x := pkt(t.s, t.k, t.p, seg[t.s].dl); var y := pkt(t.cel[0], t.cel[1], t.cel[2], 0); var h: float = x[0].distance_to(y[0]) * (.4 if absf(t.bok) > .5 else .33); var A: Vector3 = x[0]; var E: Vector3 = y[0]; var L := PackedVector3Array([A - x[1] * 5.0, A - x[1] * 2.5])
	for i in 9: L.append(A.bezier_interpolate(A + x[1] * h, E - y[1] * h, E, i / 8.0))
	for d: float in [2.5, 5.0, 8.0]: L.append(E + y[1] * d)
	t.droga = L; return L

# czy na skrzyżowaniu jest auto, którego dalsza droga przetnie moją
func _przetnie(a: Auto, t: Dictionary, stop: float) -> bool:
	if t.cel.is_empty(): return false
	var L := _tor(t)
	for b: Auto in auta:
		if b == a or not b.freeze or b.tor == null or b.tor.is_empty() or b.tor.get("w", -1) != t.w or b.tor.cel.is_empty(): continue
		var z: Dictionary = b.tor; if z.s == t.s and z.k == t.k: continue
		var od := 0
		if z.b != null: od = 1 + int(z.bt * 8.0)
		else:
			var sb: float = seg[z.s].dl - z.d - 7.2 - b.opis.mx[2]; if z.v < 1.0 or sb > 8.0: continue
			if sb > 0.0 and (sb > stop or (sb == stop and a.get_instance_id() < b.get_instance_id())): continue
			if sb > 0.0 and sygn.has(t.w) and not z.get("syr", false): var fb := b.global_basis.z; if sw.stan(sygn[t.w], 0 if absf(fb.z) > absf(fb.x) else 1) != 2: continue
		var Z := _tor(z); var pr := 3.6 if a.opis.mx[2] > 3.6 or b.opis.mx[2] > 3.6 else 3.0; pr *= pr
		for i in range(od, Z.size()): for q in L: if q.distance_squared_to(Z[i]) < pr: return true
	return false

func _razem(a: Auto, b: Auto) -> bool:   # oba auta są na łuku tego samego skrzyżowania
	return b != a and b.freeze and a.tor.b != null and b.tor != null and not b.tor.is_empty() and b.tor.b != null and b.tor.get("w", -1) == a.tor.w

func _naprzeciw(a: Auto, f: Vector3) -> bool:
	for b in auta:
		if b == a or b.tor == null or b.tor.is_empty() or b.tor.get("w", -1) != a.tor.w: continue
		if b.global_basis.z.dot(f) < -.8 and b.v > 1.5 and (b.tor.b != null or seg[b.tor.s].dl - b.tor.d < 26): return true
	return false

# ── auta na sygnale ──
# jazda środkiem między pasami, ostrożnie przez skrzyżowania; staje przy celu
func _na_sygnale(a: Auto, t: Dictionary, s: Dictionary) -> float:
	var lim: float = 16.5; var p := a.global_position; var f := a.global_basis.z; var r := f.cross(Vector3.UP); var dl: float = a.opis.mx[2]; t.uc = -2.2 if s.hw > 5 else -1.0; t.stoi = 0.0
	if t.b != null: lim = 6.5 if absf(t.bok) > .5 else 11.0
	else:
		var do_k: float = s.dl - t.d; lim = minf(lim, 9.0 + maxf(0, do_k - 9) * .3 if absf(t.get("bok", 0.0)) <= .5 else 5.5 + maxf(0, do_k - 3) * .32)
		if t.has("kon") and t.tr.is_empty() and t.s == t.kon[0]:
			var od: float = t.kon[1] - t.d; if od < 34: t.uc = .5
			if od < 45: lim = minf(lim, sqrt(maxf(0, od) * 6.0))
			if od < .7: t.przy = true; return 0.0
	for o: Array in gra.przeszkody(a):
		var d: Vector3 = o[0] - p; var z := d.dot(f); if z < 0 or z > 24: continue
		if absf(d.dot(r)) > o[3] + 1.0 or absf(d.y) > 3: continue
		var od: float = z - dl - o[1] - 1.4; lim = minf(lim, maxf(0.0, o[2]) + (sqrt(maxf(0, od) * 6.5) if od > .2 else 0.0))
	return lim

# droga po sieci ulic do wskazanego miejsca
func wyslij(a: Auto, cel: Vector3, odstep := 9.0) -> bool:
	var t: Dictionary = a.tor; if t == null or t.is_empty(): return false
	var c: Array = gra.zaj.rzut(cel); var ks: int = c[0]; var k0: Array = [t.s, t.k] if t.b == null else [t.cel[0], t.cel[1]]; var K := {}; var skad := {}; var Q := [[0.0, k0]]; K[k0] = 0.0; var mety := []
	if t.b == null and t.s == ks: var u: float = c[1] if t.k > 0 else seg[ks].dl - c[1]; if u - odstep > t.d + 6: t.tr = []; t.kon = [ks, u - odstep]; t.erase("przy"); return true
	while Q.size():
		var im := 0; for i in Q.size(): if Q[i][0] < Q[im][0]: im = i
		var q: Array = Q.pop_at(im); var e: Array = q[1]; if q[0] > K[e]: continue
		if e[0] == ks and e != k0: mety.append(e); break
		var w: int = seg[e[0]].b if e[1] > 0 else seg[e[0]].a
		for n: Array in wyj[w]:
			if n[0] == e[0]: continue
			var kl: float = q[0] + seg[n[0]].dl + 20.0; var kn := [n[0], n[1]]
			if not K.has(kn) or kl < K[kn]: K[kn] = kl; skad[kn] = e; Q.append([kl, kn])
	if mety.is_empty(): return false
	var L := []; var e: Array = mety[0]
	while e != k0: L.push_front(e); e = skad[e]
	var kie: int = mety[0][1]; var u2: float = c[1] if kie > 0 else seg[ks].dl - c[1]; t.erase("przy"); t.tr = L; t.kon = [ks, clampf(u2 - odstep, 3.0, seg[ks].dl - 1.0)]; if t.b == null: _dalej(a)
	return true

# auto z własnej jazdy wraca do ruchu na najbliższy pas
func przyjmij(a: Auto) -> void:
	var c: Array = gra.zaj.rzut(a.global_position); var s: Dictionary = seg[c[0]]; var kier := 1 if pkt(c[0], 1, 0, c[1])[1].dot(a.global_basis.z) >= 0 else -1; a.prowadzi = false; a.gaz = 0; a.skret = 0; a.reczny = true; a.linear_velocity = Vector3.ZERO; a.angular_velocity = Vector3.ZERO
	a.tor = {s = c[0], k = kier, p = int(s.pasy) - 1, d = minf((c[1] if kier > 0 else s.dl - c[1]) + 8.0, s.dl), v = 0.0, cel = [], b = null, bt = 0.0, stoi = 0.0, pow = [a.global_transform, 0.0]}; a.freeze = true; a.zaparkowane = false; if not a in auta: auta.append(a)
	_dalej(a)
