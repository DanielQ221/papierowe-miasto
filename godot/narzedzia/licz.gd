extends SceneTree
func _initialize() -> void:
	var m: Node = (load("res://swiat/miasto.scn") as PackedScene).instantiate(); var o := {}
	for n in m.find_children("*", "GeometryInstance3D", true, false):
		var g: Mesh = n.mesh if n is MeshInstance3D else n.multimesh.mesh; var t := 0; var k: String = n.name.split("_")[0] + ("_d" if n.name.ends_with("_d") else ""); var naj := ""
		for s: int in g.get_surface_count(): var q: int = int(g.call("surface_get_array_index_len", s)) / 3; t += q; naj += "%s:%d " % [g.surface_get_name(s), q]
		var ile: int = n.multimesh.instance_count if n is MultiMeshInstance3D else 1
		if not o.has(k): o[k] = [0, 0, 0]
		o[k][0] += t * ile; o[k][1] += ile; o[k][2] = maxi(o[k][2], t)
		if k in ["stale", "blisko"] and t > 40000: print(n.get_parent().name, " ", n.name, " ", t, " ", naj)
	for k in o: print(k, " razem ", o[k][0], " sztuk ", o[k][1], " najwiekszy ", o[k][2])
	quit()
