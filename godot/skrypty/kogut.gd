# Niebieskie światła i syrena na dachu radiowozu albo karetki
class_name Kogut
extends Node3D

var auto: Auto
var on := false: 
	set(v): on = v; if not v: _zgas()
var syrena := false          # dźwięk: krótka przerwa przy zatrzymanym aucie
var S := AudioStreamPlayer3D.new()
var L := OmniLight3D.new()
var K: Array[MeshInstance3D] = []
var t := randf() * 2.0

func _init(a: Auto) -> void: auto = a; name = "Kogut"
func _ready() -> void:
	var kar := auto.rodz == "karetka"; var p: Array = [Vector3(.5, 3.16, .1), Vector3(-.5, 3.16, .1)] if kar else [Vector3(.42, 1.99, -.36), Vector3(-.42, 1.99, -.36)]
	for q: Vector3 in p:
		var o := MeshInstance3D.new(); if kar: var s := SphereMesh.new(); s.radius = .2; s.height = .4; s.radial_segments = 12; s.rings = 6; o.mesh = s
		else: o.mesh = Rekwizyt.pud(.44, .15, .29)
		var m := StandardMaterial3D.new(); m.albedo_color = Color("1450ff"); m.emission_enabled = true; m.emission = Color("2a6bff"); m.emission_energy_multiplier = 0; m.roughness = .2; o.material_override = m; o.position = q; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.visible = false; add_child(o); K.append(o)
	L.position = Vector3(0, float(auto.opis.mx[1]) + .7, 0); L.omni_range = 15; L.light_color = Color("3f78ff"); L.light_energy = 0; L.visible = false; add_child(L)
	S.stream = load("res://dzwieki/syrena_k.wav" if kar else "res://dzwieki/syrena.wav"); (S.stream as AudioStreamWAV).loop_mode = AudioStreamWAV.LOOP_FORWARD; (S.stream as AudioStreamWAV).loop_end = int(S.stream.get_length() * S.stream.mix_rate); S.unit_size = 13; S.max_distance = 260; S.volume_db = -7; S.bus = "Efekty"; S.position.y = 1.8; S.doppler_tracking = AudioStreamPlayer3D.DOPPLER_TRACKING_PHYSICS_STEP; add_child(S)

func _zgas() -> void: for o in K: o.visible = false
	
func _process(dt: float) -> void:
	L.visible = on; var gr := on and syrena
	if gr and not S.playing: S.play()
	elif not gr and S.playing: S.stop()
	if not on: return
	t += dt; var f := fposmod(t * 2.1, 1.0); var a := (1.0 if fposmod(f * 6.0, 1.0) < .6 else .15) if f < .5 else 0.0; var b := (1.0 if fposmod(f * 6.0, 1.0) < .6 else .15) if f >= .5 else 0.0
	for i in 2: K[i].visible = true; (K[i].material_override as StandardMaterial3D).emission_energy_multiplier = [a, b][i] * 5.0
	L.light_energy = maxf(a, b) * 2.4; L.position.x = .5 if a > b else -.5
