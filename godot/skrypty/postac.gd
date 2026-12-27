# Bajkowa postać z poprzedniej gry: wygląd z pliku GLB, ruchy ze wspólnej biblioteki
class_name Postac
extends Node3D

static var RUCHY: AnimationLibrary
static var V := {}
static var SPIS := {}
static var MAT: StandardMaterial3D
var ap := AnimationPlayer.new()
var sk: Skeleton3D
var teraz := ""
var id := ""
var _mr := randf_range(1, 5)
var reczne := false      # czas animacji podaje kierownik tłumu

static func spis() -> Dictionary:
	if SPIS.is_empty(): SPIS = JSON.parse_string(FileAccess.get_file_as_string("res://modele/spis.json"))
	return SPIS

static func ruchy() -> AnimationLibrary:
	if RUCHY: return RUCHY
	RUCHY = AnimationLibrary.new(); var j: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://modele/ruchy.json"))
	for n: String in j.ruchy:
		var r: Dictionary = j.ruchy[n]; var d := Marshalls.base64_to_raw(r.d).to_float32_array(); var kl := d.size() / 75; var a := Animation.new(); a.length = (kl - 1) / 30.0; a.loop_mode = Animation.LOOP_LINEAR if r.petla else Animation.LOOP_NONE; V[n] = r.v
		for b in 18:
			var t := a.add_track(Animation.TYPE_ROTATION_3D); a.track_set_path(t, "Skeleton3D:k%d" % b)
			for k in kl: var i := k * 75 + b * 4; a.rotation_track_insert_key(t, k / 30.0, Quaternion(d[i], d[i + 1], d[i + 2], d[i + 3]).normalized())
		var p := a.add_track(Animation.TYPE_POSITION_3D); a.track_set_path(p, "Skeleton3D:k0")
		for k in kl: var i := k * 75 + 72; a.position_track_insert_key(p, k / 30.0, Vector3(d[i], d[i + 1], d[i + 2]))
		RUCHY.add_animation(n, a)
	return RUCHY

func _init(kto := "h1") -> void: id = kto

func _ready() -> void:
	var m: Node3D = (load("res://modele/ludzie/%s.glb" % id) as PackedScene).instantiate(); add_child(m); sk = m.find_children("*", "Skeleton3D", true, false)[0]
	if MAT == null: MAT = StandardMaterial3D.new(); MAT.vertex_color_use_as_albedo = true; MAT.roughness = .7; MAT.rim_enabled = true; MAT.rim = .35; MAT.rim_tint = .7; MAT.metallic_specular = .35
	for o: MeshInstance3D in m.find_children("*", "MeshInstance3D", true, false): o.material_override = MAT
	add_child(ap); ap.root_node = ap.get_path_to(sk.get_parent()); sk.name = "Skeleton3D"; ap.add_animation_library("", ruchy()); ap.playback_default_blend_time = .18
	if reczne: ap.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	graj("stoi"); ap.seek(randf() * 1.0)

func graj(n: String, tempo := 1.0, bl := -1.0) -> void:
	if n != teraz: teraz = n; ap.play(n, bl)
	ap.speed_scale = tempo

func idz(v: float) -> void:
	if v < .25: graj("stoi")
	elif v < 2.3: graj("idzie", clampf(v / 1.5, .6, 1.6))
	elif v < 4.9: graj("trucht", v / 3.4)
	else: graj("biegnie", v / 6.4)

func mrugaj(dt: float) -> void:
	_mr -= dt; if _mr < -.14: _mr = randf_range(1.6, 5)
	if sk.get_bone_count() > 11: sk.set_bone_pose_scale(11, Vector3(1, .12 if _mr < 0 else 1.0, 1))
