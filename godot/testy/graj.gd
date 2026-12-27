# Automatyczne granie: scenariusz z argumentu, zdjęcia do folderu z
extends SceneTree
var G: Node
var ile_kl := 5
var O := "user://"
func _initialize() -> void:
	DirAccess.remove_absolute("user://zapis.json"); RenderingServer.render_loop_enabled = false
	G = (load("res://sceny/gra.tscn") as PackedScene).instantiate(); root.add_child(G); G.hud.hide(); _graj()
func fot(n: String) -> void:
	G.hud.show(); RenderingServer.render_loop_enabled = true; for i in ile_kl: await process_frame
	await RenderingServer.frame_post_draw; root.get_texture().get_image().save_jpg(O + n + ".jpg", .9); print("FOT ", n, " tr ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME), " wyw ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME)); RenderingServer.render_loop_enabled = false; G.hud.hide()
func czek(s: float) -> void: for i in int(s * 60): await physics_frame
func kl(k: int, on: bool) -> void: var e := InputEventKey.new(); e.keycode = k; e.physical_keycode = k; e.pressed = on; Input.parse_input_event(e)
func _graj() -> void:
	while G.miejsca.is_empty(): await process_frame
	var A := OS.get_cmdline_user_args()
	for a in A[0].split(";"):
		var q := a.split(":")
		match q[0]:
			"fot": await fot(q[1])
			"cz": await czek(float(q[1]))
			"graj": G.graj()
			"menu": G.menu.otworz(q[1])
			"dotyk": G.hud.dotyk = true; G.hud.uklad()
			"kl": ile_kl = int(q[1])
			"pora": G.pora(float(q[1]), q.size() > 2)
			"k+": kl(OS.find_keycode_from_string(q[1]), true)
			"k-": kl(OS.find_keycode_from_string(q[1]), false)
			"tel": var p := q[1].split_floats(","); G.gracz.global_position = Vector3(p[0], G.grunt(Vector3(p[0], 200, p[1])) + .05, p[1]); G.gracz.reset_physics_interpolation(); if p.size() > 2: G.kam_yaw = p[2]
			"kam": var p := q[1].split_floats(","); G.kam_yaw = p[0]; G.kam_pit = p[1]; G._wol = -99; if p.size() > 2: G.kam_odl = p[2]
			"st": var p: Vector3 = G.srodek(); print("ST poz ", p.snapped(Vector3.ONE * .01), " st ", G.gracz.st, " ruch ", G.gracz.p.teraz, " v ", snappedf(G.gracz.velocity.length(), .01), " auto ", G.auto != null, (" " + str(snappedf(G.auto.v, .1)) + " z " + str(G.auto.na_ziemi)) if G.auto else "", " blisko ", G.blisko != null, " aut ", G.ruch.auta.size(), " ludzi ", G.ludzie.os_.size())
			"zap": G.sw.zap_o = float(q[1]); G.sw.zap_s = float(q[2]); G.sw.ustaw(G.sw.godz, true)
			"kod":
				var sh: Shader = load("res://shadery/" + q[1] + ".gdshader")
				if not has_meta(q[1]): set_meta(q[1], sh.code)
				sh.code = get_meta(q[1]).replace("SPECULAR = .4;", "SPECULAR = .4; " + q[2].replace("#", ";"))
			"env": G.sw.env.set(q[1], str_to_var(q[2]))
			"sl": G.sw.slonce.set(q[1], str_to_var(q[2]))
			"wez": await wez()
			"akcja": print("AKCJA ", G.akcja.get("t"), " ", G.akcja.get("op")); G.wykonaj()
			"w": print("ZMIENNA ", q[1], " = ", _wart(q[1]))
			"uruchom": var e := Expression.new(); print("  ", q[1], ": ", e.parse(q[1].replace("|", ";").replace("$", ":"), ["G", "Z", "W"])); print("  = ", e.execute([G, G.zaj, G.wn], self))
			"drzwi": await G.wn.wejdz(G.wn.gdzie(q[1], G.gracz.global_position))
			"idz": G.gracz.global_position = Vector3(float(q[1].split(",")[0]), float(q[1].split(",")[1]), float(q[1].split(",")[2])); G.gracz.reset_physics_interpolation(); G._kp = Vector3.ZERO
			"bohater": G.kto = q[1]; G.gracz.postac(q[1])
			"ust": G.ust[q[1]] = float(q[2]) if q[1] != "grafika" else int(q[2]); G.zastosuj()
	quit()
func _wart(q: String): var e := Expression.new(); e.parse(q, ["G", "Z", "W"]); return e.execute([G, G.zaj, G.wn], self)
func wez() -> void:   # podejdź do własnego auta i wsiądź
	var a: Node3D = G.moje; var p: Vector3 = a.global_transform * Vector3(2.4, 0, 0); G.gracz.global_position = Vector3(p.x, G.grunt(p + Vector3(0, 2, 0)) + .05, p.z); G.gracz.reset_physics_interpolation(); await czek(.4); print("blisko ", G.blisko != null); G.wsiadz(); await czek(2.5)
