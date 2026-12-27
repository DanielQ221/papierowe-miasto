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
var st := "norm"              # norm, leci, wstaje, zajety
var cz := 0.0
var h := 0.0
var _pow := 0.0               # czas w powietrzu
var _vy := 0.0
var _krok := 0.0
var _lad := 0.0
var plynie := false
var naw := "b"
signal krok(n: String, v: float)
signal plusk

func _init(k := "h1") -> void: kto = k

func _ready() -> void:
	var c := CollisionShape3D.new(); var s := CapsuleShape3D.new(); s.radius = .3; s.height = 1.7; c.shape = s; c.position.y = .85; add_child(c)
	collision_layer = 8; collision_mask = 1 | 2 | 4; floor_max_angle = deg_to_rad(48); floor_snap_length = .3; safe_margin = .02
	postac(kto)

func postac(k: String) -> void:
	kto = k; if p: p.queue_free()
	p = Postac.new(k); add_child(p); p.rotation.y = h

func przewroc(v: Vector3) -> void:
	if st != "norm": return
	st = "leci"; cz = 2.3; velocity = v; p.graj("spada", 1.2, .08)

func _physics_process(dt: float) -> void:
	if gra == null: return
	if st == "zajety": return
	cz -= dt; _lad -= dt; var pos := global_position; var wo: float = gra.woda(pos); plynie = pos.y < wo - 1.05 or (plynie and pos.y < wo - .85)
	var hv := Vector3(velocity.x, 0, velocity.z); var na := is_on_floor()
	if st == "leci":
		velocity.y -= G * dt; if na: hv *= pow(.04, dt); velocity.x = hv.x; velocity.z = hv.z
		if plynie: st = "norm"
		elif cz < 1.4 and na and p.teraz != "lezy": p.graj("lezy", 1, .25)
		if cz <= 0: st = "wstaje"; cz = 1.2; p.graj("wstaje", 1, .2)
		move_and_slide(); return
	if st == "wstaje": velocity = Vector3(0, -2, 0); move_and_slide(); if cz <= 0: st = "norm"
	if st == "wstaje": return
	var m := minf(chce.length(), 1.0); var cel := 0.0
	if m > .08: cel = lerpf(.8, 2.0, m / .55) if m < .55 and not bieg else (7.2 if bieg else 4.3)
	if plynie: cel = minf(cel, 2.6 if bieg else 1.8)
	var w := chce.normalized() * cel if m > .08 else Vector3.ZERO; hv = hv.move_toward(w, dt * ((16.0 if m > .08 else 20.0) if na or plynie else 5.0)); velocity.x = hv.x; velocity.z = hv.z
	if plynie:
		if _pow > .25 and _vy < -3: plusk.emit()
		_pow = 0; velocity.y = move_toward(velocity.y, clampf((wo - 1.18 - pos.y) * 4.0, -2.0, 2.5), dt * 18)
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

func _schodek(hv: Vector3, dt: float) -> void:
	var r := hv * dt; if not test_move(global_transform, r): return
	var kr := hv.normalized() * maxf(r.length(), .09); var t := global_transform.translated(Vector3(0, .42, 0)); if test_move(global_transform, Vector3(0, .42, 0)) or test_move(t, kr): return
	var q := KinematicCollision3D.new(); if test_move(t.translated(kr), Vector3(0, -.44, 0), q) and q.get_normal().y > .7: var up := .42 + q.get_travel().y; if up > .02: global_position += Vector3(0, up + .01, 0) + kr * .5

func _podloze() -> void:
	var q := PhysicsRayQueryParameters3D.create(global_position + Vector3(0, .4, 0), global_position - Vector3(0, .5, 0), 1 | 2); var r := get_world_3d().direct_space_state.intersect_ray(q)
	if not r: return
	if r.collider.collision_layer & 1: naw = "d" if global_position.z > 14 else "b"
	else: naw = "p" if r.position.y < 1.6 or not gra.w_miescie(global_position) and gra.od_drogi(global_position) > 7.5 else "b"
