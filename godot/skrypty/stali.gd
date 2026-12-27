# Ludzie, którzy nie chodzą: siedzą na ławkach, opalają się, rozmawiają, tańczą. Do tego rowerzyści na promenadzie.
class_name Stali
extends Node3D

var gra: Node
var M: Array[Dictionary] = []      # miejsca: {p, h, r: rodzaj, w: postać albo null, id}
var kol: Array[Dictionary] = []    # rowerzyści
var ile := 10
var _t := 0.0
var _n := 0

func start(g: Node) -> void:
	gra = g; var D: Dictionary = g.sw.dane; var R := RandomNumberGenerator.new(); R.seed = 77; var kto := func() -> String: return ["M", "W", "B", "G"][R.randi() % 4] + str(R.randi() % 7)
	for q: Array in D.lawki: if R.randf() < .5:
		var s := 1.0 if R.randf() < .5 else -1.0; var o := Vector3(q[0], q[1], q[2]); var b := Vector3(cos(q[3]), 0, -sin(q[3])); g.ludzie.zajete[o] = s; M.append({p = o + b * s * .45, h = q[3], r = "siedzi", id = kto.call(), w = null})
	for q: Array in D.lezaki: if R.randf() < .3: var o := Vector3(q[0], q[1], q[2]); g.ludzie.zajete[o] = 0.0; M.append({p = o, h = 0.0, r = "opala", id = ["M", "W"][R.randi() % 2] + str(R.randi() % 7), w = null})
	for q: Array in [[-262, 12.0], [-175, 12.0], [-98, 12.0], [-35, 12.0], [28, 12.0], [92, 12.0], [160, 12.0], [255, 12.0], [50, -20], [272, -30], [280, -50], [-270, -300], [-150, 40], [-152, 84], [120, 56], [8, -214], [40, -88.5], [-100, -88.5], [215, -166.5], [-215, -166.5], [100, -251.5]]:
		var p := Vector3(q[0], 0, q[1]); p.y = g.grunt(Vector3(p.x, 6, p.z)); var a := R.randf() * TAU; var d := Vector3(sin(a), 0, cos(a)) * .55
		for s: float in [-1.0, 1.0]: M.append({p = p + d * s, h = a + (PI if s > 0 else 0.0), r = "gada", id = kto.call(), w = null})
	for i in 7: var a := i * TAU / 7; var p := Vector3(-150 + cos(a) * 3.4, 0, 22 + sin(a) * 2.6); p.y = g.grunt(p + Vector3(0, 5, 0)); M.append({p = p, h = a, r = "tanczy", id = kto.call(), w = null})
	set_physics_process(true)

func liczba(n: int) -> void:
	ile = n; var L := M.filter(func(m): return m.w != null)
	while L.size() > n: var m: Dictionary = L.pop_back(); m.w.queue_free(); m.w = null
	while kol.size() > maxi(1, n / 5): var o: Dictionary = kol.pop_back(); o.w.queue_free()

func _ready() -> void: set_physics_process(false)

func _nowy_rower() -> void:
	var g: Vector3 = gra.srodek(); if absf(g.z - 12) > 110 or absf(g.x) > 420: return
	var kier := 1.0 if randf() < .5 else -1.0; var x := clampf(g.x - kier * randf_range(60, 95), -322, 322); if gra.widzi(Vector3(x, 2, 12.5)): return
	var r := Rower.new(Color(["2fa6a0", "f4b93a", "e8503c", "3f7fc8", "f08aa8"][randi() % 5]), .554); add_child(r); var id: String = ["M", "W", "B", "G"][randi() % 4] + str(randi() % 7); var p := Postac.new(id); r.wsadz(p); r.position = Vector3(x, 2.14, 12.45 + kier * .28); r.rotation.y = kier * PI * .5; r.reset_physics_interpolation(); kol.append({w = r, k = kier, v = 0.0, vm = randf_range(3.6, 5.4), s = 0.0})


func _physics_process(dt: float) -> void:
	_n += 1; _t -= dt; var g: Vector3 = gra.srodek(); var gp: Vector3 = gra.gracz.global_position
	if _t < 0:
		_t = .22; var zy := 0; var naj := {}; var nd := 62.0 * 62.0
		for m in M:
			var d := Vector2(m.p.x - g.x, m.p.z - g.z).length_squared() + absf(m.p.y - g.y) * 20.0
			if m.w != null: zy += 1; if d > 82.0 * 82.0: m.w.queue_free(); m.w = null
				
			if m.w == null and d < nd: if not (d > 900 and gra.widzi(m.p) and d < 1600): nd = d; naj = m
				
		if zy < ile and naj.size(): _postaw(naj)
		if kol.size() < maxi(1, ile / 5): _nowy_rower()
	for i in M.size():
		var m := M[i]; if m.w == null: continue
		var w: Postac = m.w; var d2: float = m.p.distance_squared_to(g); var kr := 2 if d2 < 500 else 4; if (_n + i) % kr: continue
		w.ap.advance(dt * kr); w.mrugaj(dt * kr)
		if m.r == "gada" and gra.auto == null:   # odsuwa się, gdy ktoś chce przejść
			var z := Vector2(m.p.x - gp.x, m.p.z - gp.z); if z.length() < .7 and absf(gp.y - m.p.y) < 1.5: var n := z.normalized() * dt * kr * 1.6; m.p.x += n.x; m.p.z += n.y; w.position = m.p
	for i in range(kol.size() - 1, -1, -1):
		var o := kol[i]; var r: Rower = o.w; var p := r.position; var cel: float = o.vm; var dx: float = (gp.x - p.x) * o.k
		if gra.auto == null and dx > -.6 and dx < 5.0 and absf(gp.z - p.z) < .85 and absf(gp.y - p.y) < 1.6:
			cel = maxf(0, dx - 1.9) * .9; if o.v > 1.2 and o.s < gra.sw.czas: o.s = gra.sw.czas + 6.0; gra.dz.graj("dzwonek", p, -4)
		if gra.auto and gra.auto.global_position.distance_to(p) < 7: cel = 0.0
		for q in kol: if q != o and q.k == o.k: var ddx: float = (q.w.position.x - p.x) * o.k; if ddx > 0 and ddx < 4: cel = minf(cel, q.v * .8)
		o.v = move_toward(o.v, cel, dt * (5.0 if cel < o.v else 1.8)); r.position.x += o.v * o.k * dt; r.jedz(o.v, dt)
		if absf(p.x) > 326 or absf(p.x - g.x) > 130 or absf(g.z - 12) > 150: if not gra.widzi(p) or absf(p.x) > 326: r.queue_free(); kol.remove_at(i)

func _postaw(m: Dictionary) -> void:
	var w := Postac.new(m.id); w.reczne = true; add_child(w); m.w = w
	match m.r:
		"siedzi": w.posadz(m.p, m.h, .46)
		"opala": w.position = m.p + Vector3(0, .26, .16); w.pochyl = 1.0; w.graj("lezy")
		_: w.position = m.p; w.rotation.y = m.h; w.graj(m.r)
	w.ap.advance(randf() * 1.5); w.reset_physics_interpolation()
