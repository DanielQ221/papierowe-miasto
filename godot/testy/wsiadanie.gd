extends SceneTree
var G: Node
func czek(s: float) -> void: for i in int(s * 60): await physics_frame
func _initialize() -> void:
	seed(int(OS.get_cmdline_user_args()[0])); G = (load("res://sceny/gra.tscn") as PackedScene).instantiate(); root.add_child(G); while G.miejsca.is_empty(): await process_frame
	G.graj(); await czek(.5)
	for i in 14:
		var a: Node3D = G.moje; var p: Vector3 = a.global_transform * Vector3(2.4, 0, 0); G.gracz.global_position = Vector3(p.x, p.y + 2, p.z); G.gracz.velocity = Vector3.ZERO; G.gracz.reset_physics_interpolation(); await czek(.4)
		var b = G.blisko; var st = G.gracz.st; var zj = G.zajety; G.wsiadz(); var t := 0; while G.auto == null and t < 400: await physics_frame; t += 1
		print("WS ", i, " ", G.auto != null, " po ", t, " b ", b == a, b != null, " st ", st, " zajety ", zj, " g ", G.gracz.global_position.snapped(Vector3.ONE * .1), " auto ", a.global_position.snapped(Vector3.ONE * .1), " basis y ", snappedf(a.global_basis.y.y, .01), " v ", a.linear_velocity.length())
		if G.auto == null: print("  dalej st ", G.gracz.st, " zajety ", G.zajety, " y ", G.gracz.global_position)
		if G.auto: G.wysiadz(); await czek(2.5); print("   po wyjsciu g ", G.gracz.global_position.snapped(Vector3.ONE * .01), " auto ", a.global_position.snapped(Vector3.ONE * .01), " st ", G.gracz.st)
		for k in 200: if G.zajety: await physics_frame
	quit()
