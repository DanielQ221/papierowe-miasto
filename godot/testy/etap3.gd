# próby etapu 3: argument = część (radar, poscig, przepisy, wypadek, egzamin, …)
extends "res://testy/etap2.gd"
var P: Node
func _initialize() -> void:
	var cz := OS.get_cmdline_user_args()[0]; seed(int(OS.get_cmdline_user_args()[1]) if OS.get_cmdline_user_args().size() > 1 else 5); DirAccess.remove_absolute("user://zapis.json"); await start(); P = G.pol; G.ust.grafika = 0; G.zastosuj(); G.graj(); await czek(1)
	await call("p_" + cz); print("RAZEM ", cz, " bledow ", zle); quit()

func na_droge(p: Vector3, f: Vector3) -> void:   # gracz siedzi już w swoim aucie na jezdni
	if G.auto == null: G.moje.global_position = Vector3(-30, 2.2, 9); await tel(G.moje.wejscie(1.0)); G.blisko = G.moje; G.wsiadz(); await czek(3.0)
	G.auto.global_transform = Transform3D(Basis.looking_at(-f, Vector3.UP), p + Vector3(0, .25, 0)); G.auto.linear_velocity = Vector3.ZERO; G.auto.angular_velocity = Vector3.ZERO; G.auto.reset_physics_interpolation(); await czek(.5)

func puste(p: Vector3, r := 60.0) -> void:   # bez innych aut w pobliżu próby
	for a in G.ruch.auta.duplicate(): if a.global_position.distance_to(p) < r: G.ruch.auta.erase(a); a.queue_free()
	for a in G.ruch.stojace.duplicate(): if a.global_position.distance_to(p) < r: G.ruch.stojace.erase(a); a.queue_free()

func ster(cel: Vector3, v: float) -> void:   # kierowca testowy na klawiszach
	var a: Auto = G.auto; if a == null: return
	var l := a.global_transform.affine_inverse() * cel; var k := atan2(l.x, l.z); klaw(KEY_A, k > .035); klaw(KEY_D, k < -.035); if absf(k) > .5: v = minf(v, 7)
	klaw(KEY_W, a.v < v); klaw(KEY_S, a.v > v + 1.5); klaw(KEY_SPACE, false)
func pusc() -> void: for k in [KEY_A, KEY_D, KEY_W, KEY_S, KEY_SPACE]: klaw(k, false)
func stop() -> void:
	pusc()
	for i in 400:
		if G.auto == null or absf(G.auto.v) < .5: break
		klaw(KEY_S, G.auto.v > .8); await physics_frame
	pusc(); klaw(KEY_SPACE, true); await czek(.4); klaw(KEY_SPACE, false)

func jedz(L: Array, v: float, kiedy := Callable(), maks := 60.0) -> bool:   # po punktach; kiedy() przerywa
	var i := 0
	for k in int(maks * 60):
		if G.auto == null: return false
		var c: Vector3 = L[i]; if Vector2(c.x - G.auto.global_position.x, c.z - G.auto.global_position.z).length() < 5.0 + G.auto.v * .35: i += 1; if i >= L.size(): return false
		ster(L[i], v); await physics_frame
		if kiedy.is_valid() and kiedy.call(): return true
	return false

func ulica(p: Vector3, f: Vector3, od: float, do_: float) -> Array:   # punkty prawego pasa równolegle do ulicy
	var L := []; var d := od
	while d <= do_: L.append(p + f * d); d += 8.0
	return L

func mandat_przyjdzie(s := 40.0) -> bool:
	for i in int(s * 60): await physics_frame; if G.menu.str_ == "mandat": return true
	return false

func nad_ziemia(w: Node3D) -> float: return w.global_position.y - G.grunt(w.global_position + Vector3(0, .8, 0))

func p_radar() -> void:
	for i in 400: if P.posty.is_empty(): P._nowy_post(); await physics_frame
	ok("jest posterunek", P.posty.size() == 1); if P.posty.is_empty(): return
	var q: Dictionary = P.posty[0]; var w: Node3D = q.w; print("     post ", q.a.global_position.snapped(Vector3.ONE), " policjant ", w.id, " nad ziemią %.2f" % nad_ziemia(w)); ok("policjant stoi na ziemi", absf(nad_ziemia(w)) < .12); ok("radar w dłoni", q.r.get_parent() == w.sk)
	var c: Array = Z.rzut(q.a.global_position); var r: Vector3 = q.f.cross(Vector3.UP); var pas: Vector3 = c[2] + r * 1.9; var kas: int = Z.kasa; Z.kasa = 200
	await na_droge(pas - q.f * 62.0, q.f); await puste(q.a.global_position); await czek(.2); print("     rd ", P.rd); ok("widzi drogę", P.rd.size() > 0 and P.rd.lim == 50, str(P.rd))
	var z := await jedz(ulica(pas - q.f * 62.0, q.f, 12, 120), 21.0, func(): return P.Z.size() > 0, 12); ok("radar łapie za szybką jazdę", z, "prędkość %.0f km/h, napis „%s”" % [G.auto.v * 3.6, P.rad_t]); await stop(); print("     gracz ", G.auto.global_position.snapped(Vector3.ONE), " Z ", P.Z.get("st")); var mx := 0.0
	var m := false
	for i in 2700:
		await physics_frame
		if i % 150 == 0 and P.Z.has("a"): var a0: Auto = P.Z.a; print("     t%d %s poz %s v %.1f gaz %.1f skr %.1f i %d/%d uk %.1f zab %.1f cof %.1f y %.2f fz %s" % [i / 60, P.Z.st, a0.global_position.snapped(Vector3.ONE * .1), a0.v, a0.gaz, a0.skret, P.Z.i, P.slad.size(), P.Z.get("uk", 0.0), P.Z.zab, P.Z.cof, a0.global_rotation.y, a0.freeze])
		if P.Z.has("a") and is_instance_valid(P.Z.a) and not P.Z.a.freeze: mx = maxf(mx, absf(P.Z.a.v))
		if G.menu.str_ == "mandat":
			m = true; break
	ok("policjant podchodzi z mandatem", m, "stan %s, radiowóz %.0f m od gracza, najszybciej %.0f km/h" % [P.Z.get("st"), P.plaski(P.Z.a.global_position, G.srodek()) if P.Z.has("a") else -1.0, mx * 3.6]); if not m: return
	var o: Node3D = P.Z.of; ok("policjant stoi przy oknie", o.global_position.distance_to(G.auto.wejscie(1.0)) < 1.3 and absf(nad_ziemia(o)) < .12, "%.2f m, nad ziemią %.2f" % [o.global_position.distance_to(G.auto.wejscie(1.0)), nad_ziemia(o)]); ok("radiowóz nie dotyka auta gracza", P.plaski(P.Z.a.global_position, G.auto.global_position) > 5.2, "%.1f m" % P.plaski(P.Z.a.global_position, G.auto.global_position)); var ra: Dictionary = P.rachunek(); print("     rachunek ", ra); P.przyjmuje(); await czek(.2)
	ok("mandat zapłacony", Z.kasa == 200 - ra.gra and P.suma() == ra.pk, "kasa %d, punkty %d" % [Z.kasa, P.suma()]); var a: Auto = P.Z.a
	for i in 1500: await physics_frame; if P.Z.is_empty(): break
	ok("kontrola skończona", P.Z.is_empty() and P.piesi.is_empty(), "stan %s, piesi %d" % [P.Z.get("st"), P.piesi.size()]); var p0 := a.global_position; await czek(8); ok("radiowóz wraca do ruchu", is_instance_valid(a) and a.freeze and a in G.ruch.auta and a.global_position.distance_to(p0) > 5, "%.1f m, tor %s" % [a.global_position.distance_to(p0), a.tor != null]); ok("syrena wyłączona", not P.kog(a).on)

func p_poscig() -> void:
	await na_droge(Vector3(-100, 2, -83.1 - 0), Vector3(-1, 0, 0)); var y := -86.9; await puste(G.auto.global_position, 40)
	var T := []; for x in range(-100, -205, -10): T.append(Vector3(x, 2, y))
	for z in range(-95, -160, -10): T.append(Vector3(-218.1, 2, z))
	for x in range(-210, -120, 10): T.append(Vector3(x, 2, -168.1))
	for z in range(-160, -95, 10): T.append(Vector3(-111.9, 2, z))
	var O := T.slice(1) + T.slice(1) + T.slice(1); await na_droge(T[0], Vector3(-1, 0, 0)); await jedz(O.slice(0, 26), 14, Callable(), 40); Z.kasa = 1000
	P.zatrzymaj(null, "czerwone"); ok("radiowóz wyjeżdża za graczem", P.Z.size() > 0 and P.Z.a != null); if P.Z.is_empty(): return
	var naj := 999.0; var st := {}; var prz := [0]; var od := []
	var t0 := G.sw.czas as float; await jedz(O.slice(24), 15, func(): 
		st[P.Z.get("st", "brak")] = true; if P.Z.has("a") and is_instance_valid(P.Z.a): var d: float = P.plaski(P.Z.a.global_position, G.srodek()); od.append(d); if P.Z.a.global_basis.y.y < .5: prz[0] += 1
		if od.size() % 90 == 0 and P.Z.has("a"): var a0: Auto = P.Z.a; print("     %s poz %s v %.1f gaz %.1f skr %.2f i %d/%d uk %.1f zab %.1f ile %d cof %.1f gracz %s v %.1f" % [P.Z.st, a0.global_position.snapped(Vector3.ONE * .1), a0.v, a0.gaz, a0.skret, P.Z.i, P.slad.size(), P.Z.get("uk", 0.0), P.Z.zab, P.Z.ile, P.Z.cof, G.srodek().snapped(Vector3.ONE), G.auto.v])
		return G.sw.czas - t0 > 45, 50)
	od.sort(); ok("po nieposłuszeństwie jest pościg", st.has("poscig"), str(st.keys())); ok("radiowóz trzyma się za graczem", od.size() > 0 and od[od.size() / 2] < 60, "mediana %.0f m, najbliżej %.0f m" % [od[od.size() / 2], od[0]]); ok("radiowóz się nie przewraca", prz[0] < 20, str(prz[0]))
	await stop(); ok("po zatrzymaniu przychodzi policjant", await mandat_przyjdzie(45), "stan %s" % P.Z.get("st")); if G.menu.str_ != "mandat": return
	var r: Dictionary = P.rachunek(); ok("na mandacie jest ucieczka", r.L.any(func(q): return "Ucieczka" in q[0]), str(r)); P.przyjmuje(); await czek(1); ok("prawo jazdy zatrzymane", not P.prawko, "punkty %d" % P.suma()); await czek(3); ok("gracz wysiadł", G.auto == null and G.gracz.st == "norm")
	for i in 1500: await physics_frame; if P.Z.is_empty(): break
	ok("po pościgu spokój", P.Z.is_empty() and P.wozy.all(func(a): return not P.kog(a).on), str(P.Z.get("st")))
	G._szukaj(); await czek(.3); G.blisko = G.moje; G.wsiadz(); await czek(.2); ok("bez prawa jazdy nie rusza", G.auto == null and G.menu.str_ == "wybor", G.menu.str_); G.menu._wy[2][0][1].call(); await czek(.2); ok("egzamin to quiz", G.menu.str_ == "gierka"); Z.wynik("quiz", 5); G.graj(); await czek(.3); ok("egzamin oddaje prawo jazdy", P.prawko and P.suma() == 0)
	G.zapisz(); var j: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("user://zapis.json")); ok("zapis ma część o przepisach", j.has("pol"), str(j.get("pol")))

func p_przepisy() -> void:
	G.ust.policja = false; await na_droge(Vector3(20, 2, -86.9), Vector3(-1, 0, 0)); await puste(Vector3(60, 2, -85), 90); var W0 := func() -> int: return int(Z.stat.get("wykroczenia", 0))
	await na_droge(Vector3(100, 2, -86.9), Vector3(-1, 0, 0)); var n: int = W0.call(); await jedz(ulica(Vector3(100, 2, -86.9), Vector3(-1, 0, 0), 5, 78), 12, Callable(), 14); ok("przepisowa jazda bez uwag", W0.call() == n, "%d" % (W0.call() - n)); await stop()
	await na_droge(Vector3(97, 2, -83.1), Vector3(-1, 0, 0)); n = W0.call(); await jedz(ulica(Vector3(97, 2, -83.1), Vector3(-1, 0, 0), 5, 78), 12, func(): return W0.call() > n, 14); ok("lewa strona wykryta", P._cd.has("lewa"), str(P._cd)); await stop()
	await na_droge(Vector3(96, 2.3, -93.7), Vector3(-1, 0, 0)); await jedz(ulica(Vector3(96, 2.3, -93.7), Vector3(-1, 0, 0), 5, 60), 7, func(): return P._cd.has("chodnik"), 12); ok("chodnik wykryty", P._cd.has("chodnik"), str(P._cd) + " " + str(G.auto.global_position.snapped(Vector3.ONE * .1)) + str(P.rd)); await stop()
	for os in 2:   # czerwone i zielone na tym samym skrzyżowaniu
		for cz in [true, false]:
			P._cd.clear(); await na_droge(Vector3(-83, 2, -166.0 - 5.9), Vector3(-1, 0, 0)); await puste(Vector3(-110, 2, -170), 70); var s: Dictionary = G.sw.syg.filter(func(q): return q.w == 16)[0]; while (G.sw.stan(s, 1) == 0) != cz or G.sw.stan(s, 1) in [1, 3]: G.sw.czas += .25
			G.sw.czas += 1.0; await jedz(ulica(Vector3(-83, 2, -171.9), Vector3(-1, 0, 0), 5, 60), 11, Callable(), 7); ok("światło %s" % ("czerwone" if cz else "zielone"), P._cd.has("czerwone") == cz, str(P._cd)); await stop()
		break
	var b = null; await na_droge(Vector3(96, 2, -86.9), Vector3(-1, 0, 0)); await puste(Vector3(60, 2, -85), 90); P._cd.clear(); b = Auto.new("sedan"); b.position = Vector3(60, 2.02, -86.9); b.rotation.y = -PI * .5; b.freeze = true; G.ruch.add_child(b); b.tor = {}; await czek(.2); await jedz(ulica(Vector3(96, 2, -86.9), Vector3(-1, 0, 0), 5, 60), 9, func(): return P._cd.has("kolizja"), 7); ok("stłuczka wykryta", P._cd.has("kolizja"), str(P._cd) + " %s %s v %.1f" % [b.global_position.snapped(Vector3.ONE * .1), G.auto.global_position.snapped(Vector3.ONE * .1), G.auto.v]); await stop(); b.queue_free()

func p_wypadek() -> void:
	Z.kasa = 500; await na_droge(Vector3(100, 2, -86.9), Vector3(-1, 0, 0)); await puste(Vector3(60, 2, -85), 90); for i in 200: if G.ludzie.os_.size() < 6: await physics_frame
	var o: Dictionary = G.ludzie.os_[1]; await jedz(ulica(Vector3(100, 2, -86.9), Vector3(-1, 0, 0), 5, 12), 11, Callable(), 6); o.p = Vector3(G.auto.global_position.x - 17, 2.05, -86.9); o.st = "macha"; o.cz = 9.0; o.w.position = o.p; o.w.visible = true
	for i in 240:
		ster(Vector3(-20, 2, -86.9), 9.5); await physics_frame; o.vy = Vector3.ZERO; o.st = "macha"; o.cz = 9.0; o.p = Vector3(G.auto.global_position.x - 14, 2.05, -86.9)
		if G.auto.v > 9: break
	o.st = "idzie"; o.p = G.auto.global_position + Vector3(-2.3, 0, .3); G.ludzie._auta(o, o.p); await physics_frame
	ok("potrącenie zauważone", P.W.size() > 0, "stan %s" % o.st); await stop(); if P.W.is_empty(): return
	await czek(2.5); ok("poszkodowany leży", o.st == "czeka" and o.w.pochyl > .9, "%s %.2f y %.2f" % [o.st, o.w.pochyl, o.p.y]); G.wysiadz(); await czek(1.6); await tel(o.p + Vector3(.9, .1, .9)); await rob("Pomóż"); await czek(4.5); ok("gracz wstał po telefonie", G.gracz.st == "norm", G.gracz.st); var naj := 999.0; var ktos := false; var pol := false; var mand := false
	for i in 60 * 80:
		await physics_frame; if P.W.has("a") and P.W.a and is_instance_valid(P.W.a): naj = minf(naj, P.plaski(P.W.a.global_position, o.p))
		if P.W.get("st") == "ratuja" and P.W.get("przy", 0) == 2: ktos = true; if P.Z.get("a"): pol = true
		if G.menu.str_ == "mandat": mand = true; var r: Dictionary = P.rachunek(); ok("mandat niższy za pomoc", r.pomoc and r.gra <= 75, str(r)); P.przyjmuje()
		if P.W.is_empty() and P.Z.is_empty() and i > 600: break
	ok("karetka przyjechała", naj < 14, "%.1f m" % naj); ok("ratownicy pomagali", ktos); ok("policja też przyjechała i dała mandat", mand, "stan %s" % P.Z.get("st")); ok("poszkodowany wstał", not o.get("ranny", false) and o.st in ["idzie", "macha", "wstaje"], str(o.st)); ok("po wypadku spokój", P.W.is_empty() and P.Z.is_empty() and P.piesi.is_empty() and P.marsz.is_empty(), "%s %s %d" % [P.W.get("st"), P.Z.get("st"), P.piesi.size()])
