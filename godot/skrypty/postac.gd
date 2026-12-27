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
var cialo: Node3D
var pochyl := 0.0:        # 0 stoi, 1 leży na plecach
	set(v): pochyl = v; if cialo: var a := v * PI * .5; cialo.rotation.x = -a; cialo.position = Vector3(0, sin(a) * .3 * skala() / .66, sin(a) * 1.05 * skala())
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

const WLOSY := ["8a4b2a", "e0a63c", "2f2320", "3b2a24", "c9c3bd", "6d625c", "5a3b28", "7a4a2c", "1f1715", "a63f22", "3b2a24"]
var wlosy := Color(0, 0, 0, 0)     # nowy kolor włosów od fryzjera

func _init(kto := "h1", wl := Color(0, 0, 0, 0)) -> void: id = kto; wlosy = wl

func skala() -> float:
	var k := id.split("_")[0]
	for q: Dictionary in spis().ludzie: if q.id == k: return q.skala
	return .65

# posadzenie na krześle, ławce albo sofie: miejsce mebla na podłodze, kąt, wysokość siedziska
func posadz(m: Vector3, kat: float, wys: float) -> void:
	var k := skala(); rotation = Vector3(0, kat, 0); position = m + Vector3(0, wys - 1.36 * k, 0) - Vector3(sin(kat), 0, cos(kat)) * (.17 * k - .02); graj("siedzi")

func _ready() -> void:
	var m: Node3D = (load("res://modele/%s/%s.glb" % ["stroje" if "_" in id else "ludzie", id]) as PackedScene).instantiate(); add_child(m); cialo = m; sk = m.find_children("*", "Skeleton3D", true, false)[0]
	if MAT == null: MAT = StandardMaterial3D.new(); MAT.vertex_color_use_as_albedo = true; MAT.roughness = .7; MAT.rim_enabled = true; MAT.rim = .35; MAT.rim_tint = .7; MAT.metallic_specular = .35
	for o: MeshInstance3D in m.find_children("*", "MeshInstance3D", true, false): o.material_override = MAT; if wlosy.a > .5: o.mesh = Rower.zamien(o.mesh, Color(WLOSY[int(id.substr(1).split("_")[0])]), wlosy, .6)
	add_child(ap); ap.root_node = ap.get_path_to(sk.get_parent()); sk.name = "Skeleton3D"; ap.add_animation_library("", ruchy()); ap.playback_default_blend_time = .18
	if reczne: ap.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	graj("stoi"); ap.seek(randf() * 1.0); if pochyl > 0: pochyl = pochyl

func graj(n: String, tempo := 1.0, bl := -1.0) -> void:
	if n != teraz: teraz = n; ap.play(n, bl)
	ap.speed_scale = tempo

func idz(v: float) -> void:
	if v < .25: graj("stoi")
	elif v < 2.3: graj("idzie", clampf(v / 1.5, .6, 1.6))
	elif v < 4.9: graj("trucht", v / 3.4)
	else: graj("biegnie", v / 6.4)

# dłoń do podanego miejsca (układ szkieletu): bok 0 lewa, 1 prawa. Wołać po przeliczeniu animacji.
func siegnij(bok: int, cel: Vector3, lok := .35) -> void:
	var a := 3 + bok * 2; var b := a + 1; var P := sk.get_bone_global_pose(sk.get_bone_parent(a)); var S := P * sk.get_bone_pose_position(a); var l1 := sk.get_bone_pose_position(b).length(); var l2 := .5; var d := cel - S; var dl := clampf(d.length(), .25, l1 + l2 - .01); var n := d.normalized()
	var u := (l1 * l1 + dl * dl - l2 * l2) / (2.0 * dl); var hh := sqrt(maxf(0.0, l1 * l1 - u * u)); var w := Vector3((1.0 if bok == 0 else -1.0) * lok, -1, -.15); w = (w - n * w.dot(n)).normalized(); var E := S + n * u + w * hh
	var q1 := Quaternion(Vector3.DOWN, (E - S).normalized()); var q2 := Quaternion(Vector3.DOWN, (S + n * dl - E).normalized()); sk.set_bone_pose_rotation(a, P.basis.get_rotation_quaternion().inverse() * q1); sk.set_bone_pose_rotation(b, q1.inverse() * q2)

# przedmiot w dłoni; miejsce podaje się przy każdym siegnij przez .position
func trzymaj(r: Node3D) -> void: sk.add_child(r)

func mrugaj(dt: float) -> void:
	_mr -= dt; if _mr < -.14: _mr = randf_range(1.6, 5)
	if sk.get_bone_count() > 11: sk.set_bone_pose_scale(11, Vector3(1, .12 if _mr < 0 else 1.0, 1))
