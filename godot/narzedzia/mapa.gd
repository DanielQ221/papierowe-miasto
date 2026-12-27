# Dane do mapki: wysokości terenu i obrysy budynków -> swiat/mapa.png robi narzedzia/mapa.py
extends SceneTree
func _initialize() -> void:
	var P: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://swiat/dane.json")); var K := []
	var m: Node = (load("res://swiat/miasto.scn") as PackedScene).instantiate(); root.add_child(m); await process_frame; await physics_frame; await physics_frame
	for c: CollisionShape3D in m.find_children("*", "CollisionShape3D", true, false):
		if c.shape is BoxShape3D: var t := c.global_transform; var s: Vector3 = (c.shape as BoxShape3D).size; if s.x * s.z > 14: K.append([t.origin.x, t.origin.z, s.x, s.z, t.basis.get_euler().y, t.origin.y + s.y * .5])
	var sp := (root as Window).world_3d.direct_space_state; var W := PackedFloat32Array(); var N := 512
	for j in N:
		for i in N:
			var x := -960.0 + (i + .5) * 1920.0 / N; var z := -960.0 + (j + .5) * 1920.0 / N; var h := sp.intersect_ray(PhysicsRayQueryParameters3D.create(Vector3(x, 400, z), Vector3(x, -80, z), 2)); W.append(h.position.y if h else -30.0)
	var f := FileAccess.open(OS.get_cmdline_user_args()[0], FileAccess.WRITE); f.store_buffer(W.to_byte_array()); f.close()
	f = FileAccess.open(OS.get_cmdline_user_args()[1], FileAccess.WRITE); f.store_string(JSON.stringify(K)); f.close(); print("mapa ", K.size()); quit()
