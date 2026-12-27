# próba jazdy: rozpędzanie, hamowanie, skręt, ręczny, uderzenie w ścianę, krawężnik, dachowanie
extends SceneTree
var G: Node
var a
func cz(s: float) -> void: for i in int(s * 60): await physics_frame
func ster(g: float, s: float, r := false) -> void: a.gaz = g; a.skret = s; a.reczny = r
func post(p: Vector3, y: float) -> void: a.global_transform = Transform3D(Basis(Vector3.UP, y), p); a.linear_velocity = Vector3.ZERO; a.angular_velocity = Vector3.ZERO; a._sk = 0; ster(0, 0); await cz(.8)
func _initialize() -> void:
	G = (load("res://sceny/gra.tscn") as PackedScene).instantiate(); root.add_child(G); while G.miejsca.is_empty(): await process_frame
	G.ust.ruch = 0.0; G.zastosuj(); G.graj(); G.set_physics_process(false); await cz(.3)
	for rodz in OS.get_cmdline_user_args():
		if a: a.queue_free(); await cz(.1)
		a = load("res://skrypty/auto.gd").new(rodz, Color.RED); G.add_child(a); a.przejmij(true); await post(Vector3(-320, 2.1, -1.9), PI * .5)
		var y0: float = a.global_position.y; ster(1, 0); var t60 := 0.0; var t100 := 0.0; var t := 0.0
		while t < 14 and a.global_position.x < 260: await cz(.05); t += .05; if t60 == 0 and a.v * 3.6 > 60: t60 = t
		if a.v * 3.6 > 100: t100 = 1
		var vm: float = a.v * 3.6; var x0: float = a.global_position.x; ster(-1, 0); while a.v > 1: await cz(.05)
		print("JZ %-8s stoi y %.2f, 0-60 %.1f s, po %.1f s %d km/h, hamowanie %.0f m, tor z %.2f, pochyl %.2f" % [rodz, y0, t60, t, vm, a.global_position.x - x0, a.global_position.z, a.global_basis.y.y])
		await post(Vector3(20, 1.6, 24), PI * .5) # plaża
		await post(Vector3(-20, 2.1, -1.9), PI * .5); ster(1, 0); while a.v < 11: await cz(.05)
		var h0: float = a.global_rotation.y; ster(.3, 1); await cz(1.5); print("   skret przy 40 km/h w 1.5 s: %d stopni, v %.0f, poslizg %.2f" % [rad_to_deg(angle_difference(h0, a.global_rotation.y)), a.v * 3.6, a.poslizg])
		await post(Vector3(-20, 2.1, -1.9), PI * .5); ster(1, 0); while a.v < 16: await cz(.05)
		h0 = a.global_rotation.y; ster(0, 1, true); await cz(1.2); print("   reczny przy 58: obrot %d stopni, v %.0f, y %.2f" % [rad_to_deg(angle_difference(h0, a.global_rotation.y)), a.linear_velocity.length() * 3.6, a.global_basis.y.y])
		await post(Vector3(-60, 2.1, -4), PI); ster(1, 0); var mz := 0.0; for i in 200: await cz(.02); mz = minf(mz, a.global_position.z)
		print("   sciana: zatrzymany z %.1f, v %.1f, y.y %.2f" % [mz, a.v, a.global_basis.y.y])
		await post(Vector3(-60, 5.4, -1.9), PI * .5); a.global_transform.basis = Basis(Vector3.FORWARD, PI); await cz(2.5); print("   na dachu y %.2f up %.2f" % [a.global_position.y, a.global_basis.y.y])
	quit()
