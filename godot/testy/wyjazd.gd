# Czy auto gracza wyjeżdża ze swojego miejsca na samym gazie i o nic nie zahacza
extends SceneTree
var G: Node
func _initialize() -> void:
	G = (load("res://sceny/gra.tscn") as PackedScene).instantiate(); root.add_child(G); while G.miejsca.is_empty(): await process_frame
	G.graj(); for i in 30: await physics_frame
	var sp: PhysicsDirectSpaceState3D = G.get_world_3d().direct_space_state; var w := []; var s := SphereShape3D.new(); s.radius = .12
	for x in range(-400, -200, 2): for z: float in [7.6, 8.0, 8.4, 8.8, 9.6, 11.4]:
		var q := PhysicsShapeQueryParameters3D.new(); q.shape = s; q.transform.origin = Vector3(x * .1, 3.0, z); q.collision_mask = 1; if not sp.intersect_shape(q, 1).is_empty(): w.append(Vector2(x * .1, z))
	print("PRZESZKODY ", w); var a = G.moje; var p: Vector3 = a.global_transform * Vector3(1.6, 0, -.3); G.gracz.global_position = Vector3(p.x, 2.2, p.z); G.gracz.velocity = Vector3.ZERO; G.gracz.reset_physics_interpolation(); for i in 24: await physics_frame
	G.wsiadz(); for i in 150: await physics_frame
	var kol := {}; a.contact_monitor = true; a.max_contacts_reported = 8; Input.action_press("przod") if InputMap.has_action("przod") else null
	for i in 110:
		G.hud.wcis["gaz"] = true; await physics_frame
		for b in a.get_colliding_bodies(): kol[b.name] = kol.get(b.name, 0) + 1
		if i % 22 == 0: print("  ", a.global_position.snapped(Vector3.ONE * .1), " v ", snappedf(a.v, .1), " gaz ", a.gaz)
	print("WYJAZD wsiadl ", G.auto != null, " v ", snappedf(a.v, .1), " miejsce ", a.global_position.snapped(Vector3.ONE * .1), " kolizje ", kol); quit()
