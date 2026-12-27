# Gracz pieszo: chód, trucht, bieg, skok, pływanie, upadek po potrąceniu, wchodzenie na krawężniki i schodki
class_name Gracz
extends CharacterBody3D

const G := 19.0
var gra: Node
var p: Postac
var kto := "h1"
var chce := Vector3.ZERO      # kierunek w świecie, długość 0..1
var bieg := false
var skocz := false
var st := "norm"              # norm, leci, wstaje, zajety, siedzi
var cz := 0.0
var h := 0.0
var _pow := 0.0               # czas w powietrzu
var _vy := 0.0
var _krok := 0.0
var _lad := 0.0
var plynie := false
var naw := "b"
var row: Rower = null         # rower, na którym jedzie
var _pl: Node3D = null        # pudło kuriera na plecach
var _vr := 0.0
signal krok(n: String, v: float)
signal plusk

func _init(k := "h1") -> void: kto = k

func _ready() -> void:
	var c := CollisionShape3D.new(); var s := CapsuleShape3D.new(); s.radius = .3; s.height = 1.7; c.shape = s; c.position.y = .85; add_child(c)
	collision_layer = 8; collision_mask = 1 | 2 | 4; floor_max_angle = deg_to_rad(48); floor_snap_length = .3; safe_margin = .02
	postac(kto)

func postac(k: String) -> void: kto = k; ubierz(Postac.new(k))

func ubierz(n: Postac) -> void:   # nowy wygląd w tym samym miejscu i pozie
	var w := p; var t := w.teraz if w else "stoi"; var mial := _pl != null; _pl = null; p = n
	if row and w: row.zdejmij(); w.queue_free(); row.wsadz(p)
	else:
		add_child(p); p.rotation.y = h; if w: p.transform = w.transform; p.visible = w.visible; w.queue_free(); p.graj(t, 1, 0)
	if mial: plecak(true)

func stoj() -> void: st = "zajety"; velocity = Vector3.ZERO; chce = Vector3.ZERO; if row == null: p.graj("stoi", 1, .15)

func wsiadz_rower(k: Color) -> void: row = Rower.new(k, .554); add_child(row); remove_child(p); row.wsadz(p); row.rotation.y = h; _vr = 0; st = "norm"; row.reset_physics_interpolation()
func zsiadz_rower() -> void: row.zdejmij(); row.queue_free(); row = null; add_child(p); p.transform = Transform3D(Basis(Vector3.UP, h), Vector3.ZERO); p.graj("stoi", 1, 0); velocity = Vector3.ZERO; p.reset_physics_interpolation()

func plecak(on: bool) -> void:   # pudło kuriera przypięte do pleców
	if _pl: _pl.queue_free(); _pl = null
	if not on: return
	var b := BoneAttachment3D.new(); b.bone_name = "k1"; p.sk.add_child(b); _pl = b; var K := [[Vector3(.74, .74, .5), Color("f07a2a"), Vector3(0, .42, -.62)], [Vector3(.76, .12, .52), Color("fff1d8"), Vector3(0, .62, -.62)], [Vector3(.09, .7, .72), Color("3a3f4a"), Vector3(.22, .42, -.02)], [Vector3(.09, .7, .72), Color("3a3f4a"), Vector3(-.22, .42, -.02)]]
	for q: Array in K.slice(0, 2): var o := MeshInstance3D.new(); var m := BoxMesh.new(); m.size = q[0]; var t := StandardMaterial3D.new(); t.albedo_color = q[1]; t.roughness = .7; o.mesh = m; o.material_override = t; o.position = q[2]; b.add_child(o)

func je(n: String) -> void:   # trzyma w dłoni to, co je albo pije
	if st != "norm" or row: return
	st = "zajety"; velocity = Vector3.ZERO; p.graj("je", 1, .2); var b := BoneAttachment3D.new(); b.bone_name = "k6"; p.sk.add_child(b); var m: Node3D = (load("res://modele/towary/%s.glb" % n) as PackedScene).instantiate(); var me: MeshInstance3D = m.find_children("*", "MeshInstance3D", true, false)[0]; me.material_override = Wnetrza.material(); var a := me.get_aabb(); m.scale = Vector3.ONE * .36 / maxf(.05, maxf(a.size.x, maxf(a.size.y, a.size.z))); m.position = Vector3(0, -.5, .1); m.rotation.x = PI * .5; b.add_child(m)
	await get_tree().create_timer(2.5).timeout; b.queue_free(); if st == "zajety" and not gra.zajety: st = "norm"

func przewroc(v: Vector3) -> void:
	if st != "norm": return
	if row: gra.zaj.z_roweru()
	st = "leci"; cz = 2.3; velocity = v; p.graj("spada", 1.2, .08)

func _physics_process(dt: float) -> void:
	if gra == null: return
	if st == "zajety" or st == "siedzi": return
	cz -= dt; _lad -= dt; var pos := global_position; var wo: float = gra.woda(pos); plynie = pos.y < wo - 1.05 or (plynie and pos.y < wo - .85)
	var hv := Vector3(velocity.x, 0, velocity.z); var na := is_on_floor()
	if st == "leci":
		p.pochyl = move_toward(p.pochyl, 1.0, dt * 2.6); velocity.y -= G * dt; if na: hv *= pow(.04, dt); velocity.x = hv.x; velocity.z = hv.z
		if plynie: st = "norm"; p.pochyl = 0.0
		elif cz < 1.4 and na and p.teraz != "lezy": p.graj("lezy", 1, .25)
		if cz <= 0: st = "wstaje"; cz = 1.2; p.graj("wstaje", 1, .2)
		move_and_slide(); return
	if st == "wstaje": p.pochyl = move_toward(p.pochyl, 0.0, dt * 1.9); velocity = Vector3(0, -2, 0); move_and_slide(); if cz <= 0: st = "norm"; p.pochyl = 0.0
	if st == "wstaje": return
	if row: _na_rowerze(dt); return
	var m := minf(chce.length(), 1.0); var cel := 0.0
	if m > .08: cel = lerpf(.8, 2.0, m / .55) if m < .55 and not bieg else (7.2 if bieg else 4.3)
	if plynie: cel = minf(cel, 2.6 if bieg else 1.8)
	var w := chce.normalized() * cel if m > .08 else Vector3.ZERO; hv = hv.move_toward(w, dt * ((16.0 if m > .08 else 20.0) if na or plynie else 5.0)); velocity.x = hv.x; velocity.z = hv.z
	if plynie:
		if _pow > .25 and _vy < -3: plusk.emit()
		_pow = 0; velocity.y = move_toward(velocity.y, clampf((wo - 1.18 - pos.y) * 4.0, -2.0, 2.5), dt * 42)
	elif na:
		if _pow > .32 and _vy < -5.5: _lad = .28; p.graj("laduje", 1.4, .06); krok.emit(naw, 1.0)
		_pow = 0; velocity.y = -1.0
		if skocz: velocity.y = 6.6; _pow = .01; p.graj("skacze", 1.0, .06); _lad = 0
	else: velocity.y -= G * dt; _pow += dt
	skocz = false; _vy = velocity.y
	if na and hv.length() > .3: _schodek(hv, dt)
	move_and_slide()
	if hv.length() > .2: h = lerp_angle(h, atan2(hv.x, hv.z), minf(1.0, dt * 11)); p.rotation.y = h
	var v := Vector2(get_real_velocity().x, get_real_velocity().z).length()
	if plynie: p.graj("plynie" if v > .4 else "wodaStoi", clampf(v / 1.6, .7, 1.5) if v > .4 else 1.0, .3)
	elif _pow > .0 and not na:
		if _pow > .55 and p.teraz != "spada" and velocity.y < -4: p.graj("spada", 1, .25)
	elif _lad <= 0: p.idz(v if v > .15 else 0.0)
	if na and v > .5 and not plynie:
		_krok += v * dt / (.74 + v * .11); if _krok > 1: _krok -= 1; _podloze(); krok.emit(naw, clampf(v / 6.0, .3, 1.0))
	for i in get_slide_collision_count():   # popycha luźne auta tylko lekko
		var c := get_slide_collision(i); if c.get_collider() is Auto and not c.get_collider().freeze: c.get_collider().apply_central_force(-c.get_normal() * 300)

func _na_rowerze(dt: float) -> void:
	var m := minf(chce.length(), 1.0); var na := is_on_floor(); var wo: float = gra.woda(global_position); if global_position.y < wo - .45: gra.zaj.z_roweru(); gra.powiedz("Rower nie umie pływać!"); return
	var cel := (11.5 if bieg else 8.4) * m if m > .08 else 0.0; var dh := angle_difference(h, atan2(chce.x, chce.z)) if m > .08 else 0.0; if absf(dh) > 1.1: cel = minf(cel, 2.6)
	_vr = move_toward(_vr, cel, dt * (4.2 if cel > _vr else (3.0 if m > .08 else 6.5))); var sk := clampf(dh * 2.4, -1, 1); if _vr > .3: h += clampf(dh, -dt * lerpf(3.4, 1.9, clampf(_vr / 11.0, 0, 1)), dt * lerpf(3.4, 1.9, clampf(_vr / 11.0, 0, 1)))
	elif m > .08: h = rotate_toward(h, h + dh, dt * 2.6)
	var f := Vector3(sin(h), 0, cos(h)); velocity.x = f.x * _vr; velocity.z = f.z * _vr
	if na: velocity.y = 4.2 if skocz else -1.5
	else: velocity.y -= G * dt
	skocz = false; if na and _vr > .4: _schodek(Vector3(velocity.x, 0, velocity.z), dt)
	move_and_slide(); var v := Vector2(get_real_velocity().x, get_real_velocity().z).length(); if _vr > 2.5 and v < _vr * .4: _vr = maxf(v, 1.0)
	var n := get_floor_normal() if na else Vector3.UP; var po := -asin(clampf(n.dot(f), -.6, .6)); row.jedz(_vr, dt, sk, m > .08); row.rotation = Vector3(lerp_angle(row.rotation.x, -po, minf(1, dt * 8)), h, row.prz)

func _schodek(hv: Vector3, dt: float) -> void:
	var r := hv * dt; if not test_move(global_transform, r): return
	var kr := hv.normalized() * maxf(r.length(), .09); var t := global_transform.translated(Vector3(0, .42, 0)); if test_move(global_transform, Vector3(0, .42, 0)) or test_move(t, kr): return
	var q := KinematicCollision3D.new(); if test_move(t.translated(kr), Vector3(0, -.44, 0), q) and q.get_normal().y > .7: var up := .42 + q.get_travel().y; if up > .02: global_position += Vector3(0, up + .01, 0) + kr * .5

func _podloze() -> void:
	var q := PhysicsRayQueryParameters3D.create(global_position + Vector3(0, .4, 0), global_position - Vector3(0, .5, 0), 1 | 2); var r := get_world_3d().direct_space_state.intersect_ray(q)
	if not r: return
	if r.collider.collision_layer & 1: naw = "d" if global_position.z > 14 else "b"
	else: naw = "p" if r.position.y < 1.6 or not gra.w_miescie(global_position) and gra.od_drogi(global_position) > 7.5 else "b"
