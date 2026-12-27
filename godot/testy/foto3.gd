# zdjęcia scen etapu 3: argument = scena
extends "res://testy/etap3.gd"
var kat := ""
func _initialize() -> void:
	var A := OS.get_cmdline_user_args(); kat = A[1]; seed(int(A[2]) if A.size() > 2 else 5); DirAccess.remove_absolute("user://zapis.json"); await start(); P = G.pol; G.hud.show(); G.ust.grafika = 1; G.zastosuj(); G.graj(); await czek(1)
	await call("f_" + A[0]); quit()

var kam_: Camera3D
func zdj(n: String, oko := Vector3.ZERO, cel := Vector3.ZERO, hud := true) -> void:
	RenderingServer.render_loop_enabled = true; var st: Camera3D = root.get_camera_3d()
	if oko != Vector3.ZERO: kam_ = Camera3D.new(); kam_.fov = 50; kam_.attributes = st.attributes; kam_.environment = st.environment; G.add_child(kam_); kam_.look_at_from_position(oko, cel); kam_.make_current(); G.hud.visible = hud
	for i in 4: await process_frame
	await RenderingServer.frame_post_draw; root.get_texture().get_image().save_jpg(kat + "/" + n + ".jpg", .9); print("FOT ", n)
	if oko != Vector3.ZERO: st.make_current(); kam_.queue_free(); G.hud.show()
	RenderingServer.render_loop_enabled = false

func obok(w: Node3D, przod: float, bok: float, gora: float) -> Vector3: var f := w.global_basis.z; return w.global_position + f * przod + f.cross(Vector3.UP) * bok + Vector3(0, gora, 0)

func f_radar() -> void:
	for i in 400: if P.posty.is_empty(): P._nowy_post(); await physics_frame
	var q: Dictionary = P.posty[0]; await puste(q.a.global_position, 40); var c: Array = Z.rzut(q.a.global_position); var r: Vector3 = q.f.cross(Vector3.UP); var pas: Vector3 = c[2] + r * 1.9
	await tel(pas - q.f * 14 + r * 5.4); await czek(1.5); await zdj("r1", obok(q.w, 3.2, 1.4, 1.7), q.w.global_position + Vector3(0, 1.1, 0), false); await zdj("r2", obok(q.w, 7.5, 3.5, 2.6), q.w.global_position + Vector3(0, 1.0, 0))
	await na_droge(pas - q.f * 62.0, q.f); await jedz(ulica(pas - q.f * 62.0, q.f, 12, 120), 21.0, func(): return P.Z.size() > 0, 12); await zdj("r3"); await stop(); await czek(.1); var o: Node3D = P.Z.of; await zdj("r4", obok(o, 3.4, -1.2, 1.7), o.global_position + Vector3(0, 1.1, 0))
	for i in 1800: await physics_frame; if P.Z.get("st") == "wysiada" and P.marsz.is_empty(): break
	await czek(.6); await zdj("r5", obok(o, -1.2, 3.8, 1.9), o.global_position + Vector3(0, 1.0, 0)); await zdj("r6"); await mandat_przyjdzie(5); await zdj("r7")

func f_poscig() -> void:
	var T := []; for x in range(-100, -205, -10): T.append(Vector3(x, 2, -86.9))
	for z in range(-95, -160, -10): T.append(Vector3(-218.1, 2, z))
	for x in range(-210, -120, 10): T.append(Vector3(x, 2, -168.1))
	for z in range(-160, -95, 10): T.append(Vector3(-111.9, 2, z))
	var O := T.slice(1) + T.slice(1); await na_droge(T[0], Vector3(-1, 0, 0)); await jedz(O.slice(0, 22), 14, Callable(), 40); P.zatrzymaj(null, "czerwone"); P.Z.t = 6.0; await jedz(O.slice(20), 13, func(): return P.Z.st == "poscig" and P.Z.t > 3 and P.plaski(P.Z.a.global_position, G.srodek()) < 26, 40); await zdj("p1"); var a: Auto = P.Z.a; await zdj("p2", obok(a, 9, 3.5, 2.4), a.global_position + Vector3(0, .8, 0)); await stop(); await mandat_przyjdzie(40); await zdj("p3"); P.przyjmuje(); await czek(.3); G.menu.otworz("pauza"); await czek(.2); await zdj("p4"); G.graj(); G.blisko = G.moje; await czek(3); G.blisko = G.moje; G.wsiadz(); await czek(.2); await zdj("p5")

func f_wypadek() -> void:
	await na_droge(Vector3(100, 2, -86.9), Vector3(-1, 0, 0)); await puste(Vector3(60, 2, -85), 90); var o: Dictionary = G.ludzie.os_[1]; o.w.visible = true
	for i in 240:
		ster(Vector3(-20, 2, -86.9), 9.5); await physics_frame; o.vy = Vector3.ZERO; o.st = "macha"; o.cz = 9.0; o.p = Vector3(G.auto.global_position.x - 14, 2.05, -86.9)
		if G.auto.v > 9: break
	o.st = "idzie"; o.p = G.auto.global_position + Vector3(-2.3, 0, .3); G.ludzie._auta(o, o.p); await physics_frame; await stop(); await czek(2); G.wysiadz(); await czek(1.6); await tel(o.p + Vector3(.9, .1, .9)); G._licz_akcje(); await czek(.2); await zdj("w1"); G._licz_akcje(); G.wykonaj(); await czek(1.5); await zdj("w2", o.p + Vector3(3.5, 2, 2.5), o.p + Vector3(0, .5, 0), false)
	for i in 4000: await physics_frame; if P.W.get("st") == "ratuja" and P.W.get("przy", 0) == 2: break
	await czek(1.5); await zdj("w3", o.p + Vector3(4.5, 2.6, 4.5), o.p + Vector3(0, .5, 0), false); await zdj("w4", o.p + Vector3(-9, 4.0, 5), o.p + Vector3(2, .5, 0)); await zdj("w5")
