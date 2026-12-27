# Motorówka i skuter wodny: pływają na czterech punktach wyporu, ster działa tylko z silnikiem w wodzie
class_name Lodz
extends Auto

const WYM := {motorowka = [[-1.03, -.26, -3.16], [1.03, 1.31, 2.78], [.42, .74, -.62]], slizgacz = [[-.85, -.26, -3.16], [.85, 1.31, 2.78], [0, .74, -.62]]}
var dom: Transform3D
var _pi := 0.0
var piana: GPUParticles3D
var w_wodzie := 0

func _init(r := "motorowka") -> void: rodz = r

func _ready() -> void:
	var w: Array = WYM[rodz]; opis = {mn = w[0], mx = w[1], seat = w[2], kola = [], n = rodz}; D = DANE[rodz]; var m: Node3D = (load("res://modele/auta/%s.glb" % rodz) as PackedScene).instantiate(); add_child(m); mat = ShaderMaterial.new(); mat.shader = load("res://shadery/auto.gdshader")
	for o: MeshInstance3D in m.find_children("*", "MeshInstance3D", true, false): o.material_override = Wnetrza.material(); cale = o
	mass = D[0]; var c := CollisionShape3D.new(); var b := BoxShape3D.new(); b.size = Vector3(w[1][0] * 1.9, .85, 5.6); c.shape = b; c.position = Vector3(0, .25, -.15); add_child(c)
	collision_layer = 4; collision_mask = 1 | 2 | 4 | 8; center_of_mass_mode = RigidBody3D.CENTER_OF_MASS_MODE_CUSTOM; center_of_mass = Vector3(0, 0, -.2); linear_damp = 0; angular_damp = 1.4; can_sleep = false; freeze_mode = RigidBody3D.FREEZE_MODE_KINEMATIC; var pm := PhysicsMaterial.new(); pm.friction = .1; pm.bounce = .2; physics_material_override = pm
	piana = GPUParticles3D.new(); piana.amount = 46; piana.lifetime = 1.3; piana.position = Vector3(0, .05, -3.0); piana.emitting = false; piana.local_coords = false; var pp := ParticleProcessMaterial.new(); pp.direction = Vector3(0, .8, -1); pp.spread = 26; pp.initial_velocity_min = 1.2; pp.initial_velocity_max = 3.4; pp.gravity = Vector3(0, -5, 0); pp.scale_min = .5; pp.scale_max = 1.5; pp.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX; pp.emission_box_extents = Vector3(.7, .05, .2); piana.process_material = pp
	var q := QuadMesh.new(); q.size = Vector2(.42, .42); var pm2 := StandardMaterial3D.new(); pm2.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; pm2.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; pm2.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES; var gt := GradientTexture2D.new(); var gr := Gradient.new(); gr.set_color(0, Color(1, 1, 1, .5)); gr.set_color(1, Color(1, 1, 1, 0)); gt.gradient = gr; gt.fill = GradientTexture2D.FILL_RADIAL; gt.fill_from = Vector2(.5, .5); gt.fill_to = Vector2(.5, 0); pm2.albedo_texture = gt; q.material = pm2; piana.draw_pass_1 = q; add_child(piana)

func przejmij(on: bool) -> void:
	gracz = on
	if on: freeze = false; contact_monitor = true; max_contacts_reported = 4
	else: gaz = 0; skret = 0; contact_monitor = false; piana.emitting = false

func wejscie(bok := 1.0) -> Vector3: return global_transform * Vector3((float(opis.mx[0]) + .5) * bok, .6, -.6)
func uwolnij() -> void: freeze = false

func _physics_process(dt: float) -> void:
	_pi += dt; var B := global_basis; v = linear_velocity.dot(B.z)
	if freeze: global_position.y = dom.origin.y + sin(_pi * 1.1 + dom.origin.x) * .035; rotation.z = sin(_pi * .9 + dom.origin.z) * .018; return
	w_wodzie = 0; var gr := mass * 9.8 * .25
	for q: Vector3 in [Vector3(.75, 0, 2.0), Vector3(-.75, 0, 2.0), Vector3(.75, 0, -2.3), Vector3(-.75, 0, -2.3)]:
		var r := B * q; var p := global_position + r; var fala := .05 * sin(_pi * 1.3 + p.x * .35 + p.z * .22) * (1.0 + absf(v) * .03); var gl := fala + .1 - p.y; if gl <= -.05: continue
		w_wodzie += 1; var pv := linear_velocity + angular_velocity.cross(r); apply_force(Vector3(0, clampf(gr * (1.0 + (gl - .1) * 3.4) - pv.y * mass * .8, 0, gr * 5), 0), r)
	if w_wodzie > 0:
		var f := B.z; f.y = 0; f = f.normalized(); var bok := f.cross(Vector3.UP); var av := absf(v); var ob := clampf(1.15 - pow(maxf(0, v) / D[2], 2.0), 0, 1)
		if gaz > 0: apply_central_force(f * D[1] * mass * gaz * ob); apply_torque(-B.x * mass * .55 * gaz * clampf(1.0 - av / 14.0, .25, 1))
		elif gaz < 0: apply_central_force(f * mass * gaz * (D[5] if v > .5 else 1.6 * clampf(1.0 - av / 4.0, 0, 1)))
		apply_central_force(-bok * linear_velocity.dot(bok) * mass * 1.5 - f * v * mass * (.1 if gaz > 0 else .3) * (2.5 if reczny else 1.0)); _sk = move_toward(_sk, skret, dt * 3)
		var mo := clampf(av / 5.0, 0, 1) * (1.0 if v > -.2 else -1.0) + (.35 * gaz if av < 4 else 0.0); apply_torque(Vector3.UP * (_sk * mo * D[3] * 1.05 - angular_velocity.y) * mass * 5.5); apply_torque(B.z * _sk * mass * clampf(av / 14.0, 0, 1) * -1.1); apply_torque((B.y.cross(Vector3.UP)) * mass * 9.0)
	na_ziemi = 4 if w_wodzie else 0; poslizg = 0; piana.emitting = gracz and v > 3.0 and w_wodzie > 1; piana.amount_ratio = clampf(v / 16.0, .15, 1)
	if gracz: _zderzenia()

func posadz(p: Postac) -> void:
	kto = p; if p.get_parent(): p.get_parent().remove_child(p)
	add_child(p); var s: Array = opis.seat; p.posadz(Vector3(s[0], 0, s[2]), 0, s[1] + .1)
