extends SceneTree
# Zapis całego miasta: siatki, rośliny, bryły zderzeń, podłoże
var KAT := OS.get_environment("ROB") + "/gen/wyj/"
var f: FileAccess
var M := []
func w(b: PackedByteArray) -> Array: var p := f.get_position(); f.store_buffer(b); return [p, b.size()]
func siatka(a: Array, T: Transform3D) -> Dictionary:
	var d := {}; var v: PackedVector3Array = T * (a[0] as PackedVector3Array); var B := T.basis.orthonormalized(); var n := PackedVector3Array(); for q: Vector3 in a[1]: n.append(B * q)
	d.v = w(v.to_byte_array()); d.n = w(n.to_byte_array())
	if a[3] != null: d.c = w((a[3] as PackedColorArray).to_byte_array())
	if a[4] != null: d.u = w((a[4] as PackedVector2Array).to_byte_array())
	if a[5] != null: d.u2 = w((a[5] as PackedVector2Array).to_byte_array())
	var ix: PackedInt32Array = a[12] if a[12] != null else PackedInt32Array(range(v.size())); d.i = w(ix.to_byte_array()); d.nv = v.size(); d.ni = ix.size(); return d
func _initialize() -> void:
	f = FileAccess.open(KAT + "surowe.bin", FileAccess.WRITE)
	var m: Node = (load("res://swiat/miasto.scn") as PackedScene).instantiate(); root.add_child(m); await process_frame; var R := {siatki = [], rosliny = [], wzory = {}, bryly = [], podloze = [], wezly = []}
	for n in m.find_children("*", "", true, false):
		if n is MeshInstance3D:
			var sciezka := str(m.get_path_to(n))
			for s in n.mesh.get_surface_count():
				var a: Array = n.mesh.surface_get_arrays(s); var mt = n.mesh.surface_get_material(s); var ruch: bool = sciezka.contains("KoloMlyna") or sciezka.contains("Gondola"); var d := siatka(a, n.global_transform if not ruch else Transform3D()); d.p = sciezka; d.m = mt.resource_name if mt else "-"; d.od = n.visibility_range_begin; d.do = n.visibility_range_end; var o: Vector3 = n.global_position; d.o = [o.x, o.y, o.z]; R.siatki.append(d)
		elif n is MultiMeshInstance3D:
			var na := str(n.name); if na.ends_with("_d") or na.ends_with("_c"): continue
			var ro := na.split("_")[0]; var mm: MultiMesh = n.multimesh; var L := []
			for i in mm.instance_count: var t := mm.get_instance_transform(i); var c := mm.get_instance_color(i); L.append([snappedf(t.origin.x, .001), snappedf(t.origin.y, .001), snappedf(t.origin.z, .001), snappedf(t.basis.get_euler().y, .001), snappedf(t.basis.get_scale().x, .001), snappedf(c.r, .001), snappedf(c.g, .001), snappedf(c.b, .001), snappedf(c.a, .001)])
			R.rosliny.append([ro, L])
			for k in ["", "_d"]:
				var kk: String = ro + k; if R.wzory.has(kk): continue
				var z = m.get_node_or_null("Rosliny/" + na + k); if z == null: continue
				var ws := []; for s in z.multimesh.mesh.get_surface_count(): var mt = z.multimesh.mesh.surface_get_material(s); var d := siatka(z.multimesh.mesh.surface_get_arrays(s), Transform3D()); d.m = mt.resource_name if mt else "-"; d.prog = mt.get_shader_parameter("prog") if mt is ShaderMaterial and mt.get_shader_parameter("prog") != null else 0; ws.append(d)
				R.wzory[kk] = ws
		elif n is CollisionShape3D:
			var t: Transform3D = n.global_transform
			if n.shape is BoxShape3D: var b := t.basis; var s: Vector3 = n.shape.size; R.bryly.append([t.origin.x, t.origin.y, t.origin.z, s.x, s.y, s.z, b.x.x, b.x.y, b.x.z, b.y.x, b.y.y, b.y.z, b.z.x, b.z.y, b.z.z])
			elif n.shape is ConcavePolygonShape3D: R.podloze.append(w((n.shape as ConcavePolygonShape3D).get_faces().to_byte_array()))
	var j := FileAccess.open(KAT + "surowe.json", FileAccess.WRITE); j.store_string(JSON.stringify(R)); j.close(); f.close(); print("siatki ", R.siatki.size(), " bryly ", R.bryly.size(), " wzory ", R.wzory.keys()); quit()
