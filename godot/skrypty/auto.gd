# Samochód: bryła sztywna na czterech sprężynach, opony z ograniczoną przyczepnością. Kierowca z ruchu ulicznego prowadzi go po torze.
class_name Auto
extends RigidBody3D

const DANE := {   # masa, przyspieszenie, prędkość m/s, skręt, przyczepność, hamulec, napęd na tył
	auto = [1300, 7.2, 38, .62, 1.05, 11, 0], miejski = [980, 6.6, 33, .7, 1.05, 11, 0], sedan = [1550, 7.6, 41, .58, 1.0, 11, 1], kombi = [1500, 6.8, 37, .58, 1.0, 10.5, 0], suv = [1950, 6.8, 36, .56, .96, 10, 1], sport = [1250, 11.5, 56, .56, 1.25, 14, 1],
	van = [2000, 5.4, 32, .56, .9, 9.5, 1], bus = [6500, 3.6, 25, .52, .9, 8, 1], taxi = [1550, 7.2, 40, .6, 1.0, 11, 1], policja = [1600, 9.0, 47, .6, 1.12, 12, 1], pickup = [1850, 6.8, 36, .56, .95, 10, 1], retro = [900, 5.0, 27, .62, .95, 9, 1], karetka = [2400, 6.4, 38, .56, .95, 10, 1], straz = [7500, 4.6, 29, .5, .92, 8.5, 1], jeep = [1500, 7.6, 36, .6, 1.05, 10.5, 1], traktor = [2600, 3.6, 11, .8, 1.1, 8, 1],
	motorowka = [900, 5.2, 19, 1.0, 1.0, 3, 1], slizgacz = [620, 7.5, 25, 1.25, 1.0, 3, 1]}
const KOLORY := ["c8201c", "f4f2ec", "20242a", "2a62b0", "e9a21c", "2f8f7c", "8d9aa2", "e8dcc0", "7a1f2a", "f07a2a", "4c86c6", "46513a"]
static var KSZTALTY := {}
var rodz := "auto"
var kolor := Color("c8201c")
var opis := {}
var D: Array
var kola: Array[Node3D] = []
var hub: Array[Vector3] = []
var rk := .4
var mat: ShaderMaterial
var cale: MeshInstance3D
var osobno: Array[Node3D] = []
var drzwi: Array[Node3D] = []
var gaz := 0.0
var skret := 0.0
var reczny := false
var _sk := 0.0
var obr := 0.0
var sprz := PackedFloat32Array([1, 1, 1, 1])
var na_ziemi := 0
var poslizg := 0.0
var v := 0.0             # prędkość do przodu
var kto: Node3D = null    # kierowca na fotelu
var gracz := false
var prowadzi := false     # radiowóz w pościgu: prowadzi go kierowca z gry
var tor = null           # stan auta w ruchu ulicznym
var luzem := 0.0
var zaparkowane := false
var _uderz := 0.0
signal uderzenie(sila: float, w: Node)

func _init(r := "auto", k := Color("c8201c")) -> void: rodz = r; kolor = k

func _ready() -> void:
	opis = Postac.spis().auta[rodz]; D = DANE[rodz]; var m: Node3D = (load("res://modele/auta/%s.glb" % rodz) as PackedScene).instantiate(); add_child(m)
	mat = ShaderMaterial.new(); mat.shader = load("res://shadery/auto.gdshader"); mat.set_shader_parameter("lakier", kolor)
	for o: MeshInstance3D in m.find_children("*", "MeshInstance3D", true, false):
		for s in o.mesh.get_surface_count():
			if o.mesh.surface_get_material(s).resource_name == "nadwozie": o.set_surface_override_material(s, mat)
		if o.name.begins_with("kolo"): kola.append(o)
		elif o.name == "cale": cale = o
		else:
			osobno.append(o); o.visible = false; if o.name.begins_with("czesc") and absf(o.position.x) > .7: drzwi.append(o)
	kola.sort_custom(func(a, b): return str(a.name) < str(b.name))
	for q: Array in opis.kola: hub.append(Vector3(q[0], q[1], q[2]))
	rk = hub[0].y; mass = D[0]; var mn: Array = opis.mn; var mx: Array = opis.mx; var dl: float = mx[2] - mn[2]; var sz: float = minf(mx[0] - mn[0], 2.3) - .16; var wys: float = mx[1]
	var kl := rodz
	if not KSZTALTY.has(kl):
		var a := BoxShape3D.new(); var niski := wys < 2.5; a.size = Vector3(sz, (wys * .5 if niski else wys - .35) - .32, dl - .08); var b := BoxShape3D.new(); b.size = Vector3(sz * .78, wys * .5, dl * .5); KSZTALTY[kl] = [a, b, niski]
	var K: Array = KSZTALTY[kl]; var c1 := CollisionShape3D.new(); c1.shape = K[0]; c1.position = Vector3(0, .32 + K[0].size.y * .5, (mx[2] + mn[2]) * .5); add_child(c1)
	if K[2]: var c2 := CollisionShape3D.new(); c2.shape = K[1]; c2.position = Vector3(0, wys * .7, -dl * .05); add_child(c2)
	collision_layer = 4; collision_mask = 1 | 2 | 4 | 8; center_of_mass_mode = RigidBody3D.CENTER_OF_MASS_MODE_CUSTOM; center_of_mass = Vector3(0, .42, .05); angular_damp = .6; linear_damp = .02; can_sleep = true; continuous_cd = true
	var pm := PhysicsMaterial.new(); pm.friction = .25; pm.bounce = .12; physics_material_override = pm; freeze_mode = RigidBody3D.FREEZE_MODE_KINEMATIC

func przejmij(on: bool) -> void:   # auto gracza ma osobne drzwi i kierownicę
	gracz = on; cale.visible = not on; for o in osobno: o.visible = on
	if on: tor = null; zaparkowane = false; freeze = false; sleeping = false; contact_monitor = true; max_contacts_reported = 6
	else: gaz = 0; skret = 0; reczny = true; contact_monitor = false

func osobne(on: bool) -> void: cale.visible = not on; for o in osobno: o.visible = on
func fotel() -> Vector3: var s: Array = opis.seat; return Vector3(s[0], s[1], s[2])
func wejscie(bok := 1.0) -> Vector3: return global_transform * Vector3((float(opis.mx[0]) + .55) * bok, .1, fotel().z + .1)

func uwolnij() -> void:   # zderzenie wyrywa auto z toru
	if freeze: var pv := v; freeze = false; linear_velocity = global_basis.z * pv; luzem = 6.0; zaparkowane = false

func _physics_process(dt: float) -> void:
	if freeze:
		_kola_na_torze(dt); return
	if not gracz and not prowadzi and linear_velocity.length_squared() < .02 and angular_velocity.length_squared() < .02 and na_ziemi >= 3:
		if luzem <= 0 and tor == null: freeze = true
	luzem = maxf(0, luzem - dt); if not gracz and not prowadzi: gaz = 0; reczny = true
	var B := global_basis; var up := B.y; var sp := get_world_3d().direct_space_state; var com := global_transform * center_of_mass; v = linear_velocity.dot(B.z); var av := absf(v)
	var mk: float = D[3] / (1.0 + av * .052); _sk = move_toward(_sk, skret * mk, dt * (2.6 if absf(skret) > .05 else 4.0)); na_ziemi = 0; poslizg = 0; var N0 := mass * 9.8 * .25; var ks := N0 / .1; var cs := .62 * sqrt(ks * mass * .25); var skok := .2
	for i in 4:
		var h := hub[i]; var a := global_transform * (h + Vector3(0, skok, 0)); var L := skok * 2 + h.y; var q := PhysicsRayQueryParameters3D.create(a, a - up * L, 1 | 2, [get_rid()]); var hit := sp.intersect_ray(q); var d := L
		if hit: d = a.distance_to(hit.position)
		var com_ := clampf((L - d) / skok, 0.0, 1.9); var dl := (com_ - sprz[i]) * skok / dt; sprz[i] = com_
		if not hit: continue
		na_ziemi += 1; var r: Vector3 = hit.position - com; var pv := linear_velocity + angular_velocity.cross(r); var F := clampf((com_ - 1.0) * skok * ks + N0 + dl * cs, 0.0, N0 * 4.5); if com_ > 1.45: F += (com_ - 1.45) * skok * ks * 3
		apply_force(up * F, a - com + center_of_mass_offset())
		var n: Vector3 = hit.normal; var f := B.z if h.z < 0 else B.z.rotated(up, _sk); f = (f - n * f.dot(n)).normalized(); var s := f.cross(n) * -1.0; var vl := pv.dot(s); var vf := pv.dot(f); var tyl := h.z < 0; var mu: float = D[4] * _naw(hit); if tyl and reczny: mu *= .42
		var Fmax := F * mu; var sa := absf(vl) / maxf(absf(vf), 1.6); var Fl := -signf(vl) * minf(Fmax * minf(sa / .13, 1.0) * lerpf(1.0, .86, clampf((sa - .2) * 2.0, 0, 1)), absf(vl) * mass * .25 / dt * .5); var Ff := 0.0
		var nap: bool = tyl == (D[6] == 1)
		if gaz > 0: 
			if v < -.6: Ff = D[5] * mass * .25 * gaz
			elif nap: Ff = D[1] * (1.35 if prowadzi else 1.0) * mass * .5 * gaz * clampf(1.15 - pow(maxf(0, v) / D[2], 2.0), 0, 1)
		elif gaz < 0:
			if v > .6: Ff = D[5] * mass * .25 * gaz
			elif nap: Ff = D[1] * .55 * mass * .5 * gaz * clampf(1.0 - av / 9.0, 0, 1)
		else: Ff = -clampf(vf, -1, 1) * mass * .25 * .55
		if reczny and tyl: Ff = -clampf(vf * 1.5, -1, 1) * mass * .25 * D[5] * .75
		if gaz == 0 and av < .6: Ff = -signf(vf) * minf(Fmax * minf(absf(vf) / .15, 1.0), absf(vf) * mass * .25 / dt * .5)   # stoi w miejscu także na pochyłości
		var zos := sqrt(maxf(Fmax * Fmax * .16, Fmax * Fmax - Fl * Fl)); var w := Vector2(Fl, clampf(Ff, -zos, zos)); poslizg = maxf(poslizg, maxf(clampf((sa - .17) * 3.0, 0, 1) * clampf(absf(vl) * .3, 0, 1), .8 if absf(Ff) > Fmax and av > 3 else 0.0))
		apply_force(s * w.x + f * w.y, hit.position + up * .22 - com + center_of_mass_offset())
	if na_ziemi > 0: apply_central_force(-linear_velocity * (av * .42 + 8.0) * mass / 1300.0); apply_torque(-up * angular_velocity.dot(up) * mass * .9)
	elif gracz: apply_torque(B.x * -Input.get_axis("ui_down", "ui_up") * mass * 1.2 if false else Vector3.ZERO)
	_kola(dt); mat.set_shader_parameter("hamuje", 1.0 if (gaz < 0 and v > .5) or (reczny and gracz) else 0.0)
	if gracz: _zderzenia()

func center_of_mass_offset() -> Vector3: return global_basis * center_of_mass
func _naw(hit: Dictionary) -> float:
	var y: float = hit.position.y; if hit.collider.name == "Podloze" and y < 1.62: return .62
	return .8 if Engine.get_main_loop().root.get_meta("mokro", 0.0) > .5 else 1.0

var _pv := Vector3.ZERO
var przed := Vector3.ZERO   # prędkość tuż przed uderzeniem
func _zderzenia() -> void:
	var dv := (_pv - linear_velocity).length(); przed = _pv; _pv = linear_velocity; _uderz -= .016
	var w: Node = null
	for b in get_colliding_bodies():
		if b is Auto: w = b
		if b is Auto and b.freeze: b.uwolnij(); b.apply_central_impulse((b.global_position - global_position).normalized() * mass * clampf(_pv.length(), 1, 14) * .35)
	if dv > 2.2 and _uderz < 0: _uderz = .25; uderzenie.emit(dv, w)

func _kola(dt: float) -> void:
	obr += v * dt / rk
	for i in 4: var h := hub[i]; kola[i].position = h + Vector3(0, clampf((sprz[i] - 1.0) * .2, -.16, .12), 0); kola[i].basis = Basis(Vector3.UP, _sk if h.z > 0 else 0.0) * Basis(Vector3.RIGHT, obr * rk / hub[i].y)

func _kola_na_torze(dt: float) -> void:
	if tor == null or absf(v) < .02: return
	obr += v * dt / rk
	for i in 4: kola[i].basis = Basis(Vector3.UP, _sk if hub[i].z > 0 else 0.0) * Basis(Vector3.RIGHT, obr * rk / hub[i].y)

func pasazer(p: Postac) -> void:   # drugi fotel
	if p.get_parent(): p.get_parent().remove_child(p)
	add_child(p); var s := fotel(); p.scale = Vector3.ONE * .82; p.position = Vector3(-s.x, s.y - .74, s.z - .08); p.rotation = Vector3.ZERO; p.graj("siedzi")

func posadz(p: Postac) -> void:
	kto = p; if p.get_parent(): p.get_parent().remove_child(p)
	add_child(p); var s := fotel(); p.scale = Vector3.ONE * .82; p.position = Vector3(s.x, s.y - .74, s.z - .08); p.rotation = Vector3.ZERO; p.graj("siedzi")
