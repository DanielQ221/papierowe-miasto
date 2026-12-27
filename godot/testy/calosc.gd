# próby zachowań: argument = część (a/b/c)
extends SceneTree
var G: Node
var zle := 0
func ok(n: String, w: bool, i := "") -> void: print("OK   " if w else "BLAD ", n, "  ", i); if not w: zle += 1
func czek(s: float) -> void: for i in int(s * 60): await physics_frame
func palec(i: int, p: Vector2, on: bool) -> void: var e := InputEventScreenTouch.new(); e.index = i; e.position = p; e.pressed = on; root.push_input(e, true)
func ciag(i: int, p: Vector2, r: Vector2) -> void: var e := InputEventScreenDrag.new(); e.index = i; e.position = p; e.relative = r; root.push_input(e, true)
func tel(x: float, z: float, y := 200.0) -> void: G.gracz.global_position = Vector3(x, G.grunt(Vector3(x, y, z)) + .05, z); G.gracz.velocity = Vector3.ZERO; G.gracz.st = "norm"; G.gracz.reset_physics_interpolation()
func przycisk(n: String) -> Vector2: return G.hud.B[n][0]
func wez() -> void: var a: Node3D = G.moje; var p: Vector3 = a.global_transform * Vector3(2.4, 0, 0); tel(p.x, p.z, p.y + 2); await czek(.4); var opis := "st %s blisko %s zajety %s gracz %s auto %s up %.2f v %.1f" % [G.gracz.st, G.blisko != null, G.zajety, G.gracz.global_position.snapped(Vector3.ONE * .1), a.global_position.snapped(Vector3.ONE * .1), a.global_basis.y.y, a.linear_velocity.length()]; G.wsiadz(); await czek(2.5); if G.auto == null: print("     nie wsiadl: ", opis, " teraz st ", G.gracz.st, " zajety ", G.zajety)
func start() -> void:
	RenderingServer.render_loop_enabled = false; G = (load("res://sceny/gra.tscn") as PackedScene).instantiate(); root.add_child(G); G.hud.hide(); while G.miejsca.is_empty(): await process_frame
func _initialize() -> void:
	var cz := OS.get_cmdline_user_args()[0]; DirAccess.remove_absolute("user://zapis.json"); await start(); G.ust.grafika = 1; G.zastosuj(); G.graj(); G.hud.dotyk = true; G.hud.uklad(); await czek(1)
	match cz:
		"a": await dotyk()
		"b": await woda()
		"c": await gwiazdy()
		"d": await ludzie()
	print("RAZEM ", cz, " bledow ", zle); quit()
func dotyk() -> void:
	var W: Vector2 = G.hud.size; var p0: Vector3 = G.gracz.global_position; var gs: Vector2 = Vector2(W.x * .86, W.y * .72)
	palec(0, gs, true); ciag(0, gs + Vector2(0, -90), Vector2(0, -90)); await czek(1.5); var d: float = G.gracz.global_position.distance_to(p0); ok("galka: idzie do przodu", d > 2, "%.1f m, ruch %s" % [d, G.gracz.p.teraz]); palec(0, gs, false); await czek(.6); ok("puszczenie galki: staje", G.gracz.velocity.length() < .2)
	var y0: float = G.gracz.global_position.y; palec(1, przycisk("skok"), true); var my := y0; for i in 40: await physics_frame; my = maxf(my, G.gracz.global_position.y)
	palec(1, przycisk("skok"), false); await czek(.7); ok("przycisk skoku", my - y0 > .5, "%.2f m" % (my - y0))
	var ky: float = G.kam_yaw; palec(2, W * Vector2(.45, .4), true); ciag(2, W * Vector2(.55, .4), Vector2(W.x * .1, 0)); await czek(.2); palec(2, W * Vector2(.55, .4), false); ok("obrot kamery palcem", absf(angle_difference(ky, G.kam_yaw)) > .1, "%.2f" % angle_difference(ky, G.kam_yaw))
	await wez(); ok("wsiadanie", G.auto != null); if G.auto == null: return
	var b: Dictionary = G.hud.B; print("     przyciski w aucie: ", b.keys()); var gz := "gaz" if b.has("gaz") else ""; G.auto.global_transform = Transform3D(Basis(Vector3.UP, PI * .5), Vector3(-90, 2.1, 1.9)); G.auto.linear_velocity = Vector3.ZERO; G.auto.reset_physics_interpolation(); await czek(.3); p0 = G.auto.global_position; palec(0, przycisk(gz), true); await czek(3); ok("gaz", G.auto.v > 8, "%.1f m/s" % G.auto.v)
	var h0: float = G.auto.global_rotation.y; palec(1, przycisk("lewo"), true); await czek(.7); ok("skret w lewo", angle_difference(h0, G.auto.global_rotation.y) > .1, "%.2f" % angle_difference(h0, G.auto.global_rotation.y)); palec(1, przycisk("lewo"), false); palec(0, przycisk(gz), false)
	palec(0, przycisk("hamulec"), true); await czek(.4); while G.auto.v > .3: await physics_frame
	palec(0, przycisk("hamulec"), false); await czek(.5); print("     v ", snappedf(G.auto.v, .1)); palec(3, przycisk("wysiadz"), true); await physics_frame; palec(3, Vector2.ZERO, false); await czek(1.6); ok("wysiadanie", G.auto == null and G.gracz.visible); var gg: Vector3 = G.gracz.global_position; ok("stoi na ziemi", absf(gg.y - G.grunt(gg + Vector3(0, 1, 0))) < .15, str(gg.snapped(Vector3.ONE * .1)))
	palec(4, przycisk("pauza"), true); await process_frame; palec(4, przycisk("pauza") if G.hud.B.has("pauza") else Vector2.ZERO, false); await process_frame; ok("pauza", paused); G.graj(); for i in 3: await process_frame
	ok("wznowienie", not paused and G.gramy)
func woda() -> void:
	tel(-60, 70); await czek(1.5); ok("plywa", G.gracz.plynie, "%s y %.2f" % [G.gracz.p.teraz, G.gracz.global_position.y])
	G.kam_yaw = 0.0; var ev := InputEventKey.new(); ev.keycode = KEY_W; ev.physical_keycode = KEY_W; ev.pressed = true; var gdzie: Vector3 = G.gracz.global_position; Input.parse_input_event(ev); await czek(4); print("     plynal ", snappedf(gdzie.distance_to(G.gracz.global_position), .1), " m w ", (G.gracz.global_position - gdzie).snapped(Vector3.ONE * .1)); G.kam_yaw = PI; await czek(3); print("     potem ", G.gracz.global_position.snapped(Vector3.ONE * .1)); ev = ev.duplicate(); ev.pressed = false; Input.parse_input_event(ev)
	G.auto = null; await wez(); ok("wsiada", G.auto != null); G.auto.global_transform = Transform3D(Basis(), Vector3(-60, 1.6, 45)); G.auto.linear_velocity = Vector3(0, 0, 12); G.auto.reset_physics_interpolation(); 
	for i in 20:
		await czek(.25); if i % 5 == 4: print("       ", G.auto != null, G.gracz.global_position.snapped(Vector3.ONE * .1), G.gracz.plynie, G.gracz.p.teraz, G.moje.global_position.snapped(Vector3.ONE * .1))
	ok("auto w wodzie: gracz wyplynal", G.auto == null and G.gracz.visible and absf(G.gracz.global_position.y) < 2.5, G.gracz.p.teraz); await czek(6); ok("laweta oddala auto", G.moje.global_position.y > 1.5, str(G.moje.global_position.snapped(Vector3.ONE)))
	await wez(); ok("wsiada znowu", G.auto != null); G.auto.global_transform = Transform3D(Basis(Vector3.FORWARD, PI), Vector3(-20, 4.6, -1.9)); G.auto.linear_velocity = Vector3.ZERO; G.auto.reset_physics_interpolation(); await czek(3.5); ok("dachowanie wykryte", G.lezy_auto, "up %.2f y %.2f" % [G.auto.global_basis.y.y, G.auto.global_position.y]); G._postaw_auto(); await czek(1); ok("postawione na kola", G.auto.global_basis.y.y > .95 and G.auto.na_ziemi == 4, "y %.2f" % G.auto.global_position.y)
	G._wysiadl(true); await czek(1); var a: Node3D = G.moje; a.rotation = Vector3.ZERO; await czek(1); G.gracz.global_position = a.global_position + Vector3(0, 2.2, 0); G.gracz.velocity = Vector3.ZERO; var my := 0.0; var m2 := 0.0
	for i in 300: await physics_frame; my = maxf(my, a.global_position.y); m2 = maxf(m2, G.gracz.global_position.y) if i > 60 else m2
	ok("stanie na dachu auta spokojne", my < 2.4 and m2 < 5, "auto y %.2f gracz %.2f" % [my, m2])
	G.gracz.global_position = a.global_position + Vector3(0, .4, 0); await czek(2); ok("gracz wewnatrz auta nie wystrzela", a.global_position.y < 2.6 and G.gracz.global_position.y < 6, "auto %.2f gracz %.2f" % [a.global_position.y, G.gracz.global_position.y])
func gwiazdy() -> void:
	for i in G.miejsca.size():
		var m: Dictionary = G.miejsca[i]; var y: float = G.grunt(m.p + Vector3(0, 1.2, 0)); G.gracz.global_position = m.p + Vector3(0, .1, 0); G.gracz.st = "norm"; G.gracz.velocity = Vector3.ZERO; await czek(1.2); var g: Vector3 = G.gracz.global_position
		ok("gwiazda " + m.n, m.ok and absf(g.y - m.p.y) < 1.5 and Vector2(g.x - m.p.x, g.z - m.p.z).length() < 1 and not G.gracz.plynie, "%s y gruntu %.1f, gracz y %.1f, dzielnica %s" % [m.p.snapped(Vector3.ONE), y, g.y, G.dzielnica(g)])
	G.kto = "h4"; G.gracz.postac("h4"); if G.has_method("zapisz"): G.zapisz()
	G.queue_free(); await process_frame; await process_frame; await start(); var n: int = G.miejsca.filter(func(q): return q.ok).size(); ok("zapis i odczyt", n == 12 and G.kto == "h4", "%d gwiazdek, %s" % [n, G.kto])
func ludzie() -> void:
	tel(-60, 10); await czek(8); var L: Array = G.ludzie.os_; var o: Dictionary
	for q: Dictionary in L: if q.st == "idzie" and q.os < 0 and q.p.y > 0: o = q; break
	var fr: Vector3 = o.w.global_basis.z; tel(o.p.x + fr.x * 1.6, o.p.z + fr.z * 1.6, o.p.y + 1); var mach := false; var naj := 9.0
	for i in 180: await physics_frame; mach = mach or o.st == "macha"; naj = minf(naj, Vector2(o.p.x - G.gracz.global_position.x, o.p.z - G.gracz.global_position.z).length())
	ok("przechodzien wita", mach, "najblizej %.2f m, napis %s" % [naj, G.hud.napisy.map(func(q): return q[0])]); ok("nie wchodzi w gracza", naj > .45)
	await wez(); var sk := 0; var tr := 0
	for q: Dictionary in L:
		if q.st != "idzie" or q.p.y < 0: continue
		var f: Vector3 = Vector3(1, 0, 0); G.auto.global_transform = Transform3D(Basis(Vector3.UP, PI * .5), q.p - f * (16.0 if sk == 0 else 5.0) + Vector3(0, .1, 0)); G.auto.linear_velocity = f * 11; G.auto.reset_physics_interpolation(); var s := []
		for i in 330: await physics_frame; if s.is_empty() or s[-1] != q.st: s.append(q.st)
		print("     auto na pieszego: ", s, " y ", snappedf(q.p.y, .01), " napis ", G.hud.napisy.map(func(z): return z[0])); sk += 1; if sk == 3: break
	# auto ruchu przed stojącym graczem
	G._wysiadl(true); await czek(1); var a: Node3D = null
	for b in G.ruch.auta: if b.v > 5 and b.tor.b == null: a = b; break
	if a == null: print("     brak auta do proby"); return
	var pp: Vector3 = a.global_position + a.global_basis.z * 26; tel(pp.x, pp.z, pp.y + 2); var mn := 99.0
	for i in 600: await physics_frame; mn = minf(mn, a.global_position.distance_to(G.gracz.global_position))
	ok("auto staje przed graczem", G.gracz.st == "norm" and mn > 2.0, "najblizej %.1f m" % mn)
