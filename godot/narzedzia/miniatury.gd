# Zdjęcia towarów i aut do sklepów: godot --path . -s narzedzia/miniatury.gd  -> modele/mini/*.webp
extends SceneTree
func _initialize() -> void: _rob()
func _rob() -> void:
	DirAccess.make_dir_recursive_absolute("res://modele/mini"); var v := SubViewport.new(); v.transparent_bg = true; v.own_world_3d = true; v.msaa_3d = Viewport.MSAA_4X; v.render_target_update_mode = SubViewport.UPDATE_ALWAYS; root.add_child(v)
	var c := Camera3D.new(); c.fov = 24; v.add_child(c); var e := Environment.new(); e.background_mode = Environment.BG_COLOR; e.background_color = Color(0, 0, 0, 0); e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; e.ambient_light_color = Color("dfe8ff"); e.ambient_light_energy = .55; c.environment = e
	var l := DirectionalLight3D.new(); l.rotation = Vector3(-.9, .6, 0); l.light_energy = .75; l.light_color = Color("fff0dc"); v.add_child(l)
	var L := []; for n: String in JSON.parse_string(FileAccess.get_file_as_string("res://modele/towary.json")): L.append(["towary/" + n, n, Vector2i(192, 192), Vector3(.35, .55, 1)])
	for n in ["auto", "miejski", "sedan", "kombi", "suv", "sport", "van", "pickup", "retro", "jeep", "traktor"]: L.append(["auta/" + n, "a_" + n, Vector2i(384, 216), Vector3(.85, .38, 1)])
	L.append(["auta/rower", "a_rower", Vector2i(384, 216), Vector3(1, .25, .35)]); L.append(["auta/motorowka", "a_motorowka", Vector2i(384, 216), Vector3(.85, .45, 1)])
	for q: Array in L:
		v.size = q[2]; var m: Node3D
		if q[0].begins_with("auta/") and q[1] != "a_rower" and q[1] != "a_motorowka": m = Auto.new(q[1].substr(2), Color(Auto.KOLORY[(L.find(q) * 3) % Auto.KOLORY.size()])); m.freeze = true
		else: m = load("res://modele/%s.glb" % q[0]).instantiate()
		v.add_child(m); await process_frame; var b := AABB(); var i := 0
		for o: MeshInstance3D in m.find_children("*", "MeshInstance3D", true, false):
			if not o.visible: continue
			for s in o.mesh.get_surface_count(): var mt := o.get_active_material(s); if mt is StandardMaterial3D: mt.vertex_color_use_as_albedo = true
			var a: AABB = o.global_transform * o.get_aabb(); b = a if i == 0 else b.merge(a); i += 1
		var r := b.size.length() * .5; var d: Vector3 = q[3].normalized(); c.look_at_from_position(b.get_center() + d * r / tan(deg_to_rad(12.0)) * (1.02 if q[2].x == 192 else .72), b.get_center()); c.near = .01
		for k in 4: await process_frame
		await RenderingServer.frame_post_draw; v.get_texture().get_image().save_webp("res://modele/mini/%s.webp" % q[1], true, .9); m.free()
	print("miniatury ", L.size()); quit()
