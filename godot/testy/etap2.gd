# próby etapu 2: argument = część (miejsca, kursy, prace, wyscigi, drzwi, zapis, wn0..wn3)
extends SceneTree
var G: Node
var Z: Node
var W: Node
var zle := 0
func ok(n: String, w: bool, i := "") -> void: print("OK   " if w else "BLAD ", n, "  ", i); if not w: zle += 1
func czek(s: float) -> void: for i in int(s * 60): await physics_frame
func tel(p: Vector3) -> void: G.gracz.global_position = p + Vector3(0, .05, 0); G.gracz.velocity = Vector3.ZERO; G.gracz.st = "norm"; G.gracz.reset_physics_interpolation(); await czek(.15)
func telg(p: Vector3) -> void: await tel(Vector3(p.x, G.grunt(p + Vector3(0, 1.6, 0)), p.z))
func start() -> void:
	RenderingServer.render_loop_enabled = false; G = (load("res://sceny/gra.tscn") as PackedScene).instantiate(); root.add_child(G); G.hud.hide()
	while G.miejsca.is_empty(): await process_frame
	Z = G.zaj; W = G.wn
func akcja() -> String: G._licz_akcje(); return str(G.akcja.get("t", ""))
func rob(co: String) -> void:
	var a := akcja(); ok("akcja „%s”" % co, a == co, a if a == co else "%s, zajęty %s, st %s, v %.1f, poz %s" % [a, G.zajety, G.gracz.st, G.auto.v if G.auto else 0.0, G.srodek().snapped(Vector3.ONE * .1)]); if a == co: G.wykonaj()
func _initialize() -> void:
	var cz := OS.get_cmdline_user_args()[0]; DirAccess.remove_absolute("user://zapis.json"); await start(); G.ust.grafika = 0; G.zastosuj(); G.graj(); await czek(1)
	match cz:
		"miejsca": await miejsca()
		"kursy": await kursy()
		"prace": await prace()
		"wyscigi": await wyscigi()
		"drzwi": await drzwi()
		"zapis": await zapis()
		"gierki": await gierki()
		_: await wnetrza(int(cz.right(1)))
	print("RAZEM ", cz, " bledow ", zle); quit()

func siedzi(n: String, wys: float, tol := .12) -> void:   # miednica na wysokości siedziska
	var m: float = G.gracz.p.global_position.y + 1.09 * G.gracz.p.skala(); ok(n, G.gracz.st == "siedzi", "st %s, miednica %.2f nad siedziskiem" % [G.gracz.st, m - wys])
func wstal(n: String) -> void: await czek(.4); ok(n + ": stoi na ziemi", G.gracz.st == "norm" and absf(G.gracz.global_position.y - G.grunt(G.gracz.global_position + Vector3(0, .6, 0))) < .12 and absf(G.gracz.p.rotation.x) < .01 and G.gracz.collision_mask == 7, "%s y %.2f" % [G.gracz.st, G.gracz.global_position.y])
func miejsca() -> void:
	var D: Dictionary = G.sw.dane
	for q: Dictionary in [Z.pkty.filter(func(d): return d.t == "Usiądź")[0], Z.pkty.filter(func(d): return d.t == "Połóż się")[3]]:
		await telg(q.p + Vector3(0, 0, .2)); q.f.call(); await czek(1.2); ok(q.t, G.gracz.st == "siedzi", "poch %.1f" % G.gracz.p.pochyl); await rob("Wstań"); await wstal(q.t)
	for t: String in ["Zjedź", "Pohuśtaj się", "Do namiotu", "Nakarm"]:
		var L: Array = Z.pkty.filter(func(d): return d.t == t); print("     ", t, ": ", L.size()); if L.is_empty(): continue
		await tel(L[0].p); ok(t + ": jest akcja", akcja() == t, akcja())
	var h: Dictionary = Z.pkty.filter(func(d): return "ś" in d.t and "uśta" in d.t)[0] if Z.pkty.any(func(d): return "uśta" in d.t) else {}
	if h.size(): await telg(h.p); h.f.call(); await czek(4); ok("huśtawka", G.gracz.st == "siedzi" and G.gracz.global_position.y > 1.5, "y %.2f" % G.gracz.global_position.y); G.wykonaj(); await wstal("huśtawka")
	var z: Array = Z.pkty.filter(func(d): return d.t == "Zjedź"); await tel(z[0].p); z[0].f.call(); await czek(2.5); await wstal("zjeżdżalnia")
	await telg(Vector3(-160, 2.6, 104)); Z.mlyn(); await czek(3); ok("młyn: jedzie", G.gracz.st == "siedzi" and Z.kasa == 45, "kasa %d y %.1f" % [Z.kasa, G.gracz.global_position.y]); var my := 0.0
	for i in 1500: await physics_frame; my = maxf(my, G.gracz.global_position.y)
	ok("młyn: na górze widać miasto", my > 20, "%.1f m" % my); await czek(1); await wstal("młyn po okrążeniu")
	# rower
	var r: Dictionary = Z.rowery[4]; await telg(r.p + Vector3(.8, 0, 0)); await rob("Jedź"); await czek(.3); ok("rower: jedzie", G.gracz.row != null); Input.action_press("ui_up"); G.kam_yaw = -PI * .5; klaw(KEY_W, true); await czek(3); klaw(KEY_W, false); var p0: Vector3 = r.p; ok("rower: przejechał", G.gracz.global_position.distance_to(p0) > 4, "%.0f m" % G.gracz.global_position.distance_to(p0)); await czek(1.5); await rob("Zsiądź"); await wstal("po rowerze")
	# łódki: wsiąść z pomostu, popłynąć, wysiąść na wodzie i przy pomoście
	for i in Z.lodzie.size():
		var a: Node3D = Z.lodzie[i]; var d: Vector3 = a.global_position; Z.na_lodz(a); await czek(1.2); ok("łódź %d: płynie z graczem" % i, G.auto == a); klaw(KEY_W, true); await czek(3); klaw(KEY_W, false); ok("łódź %d: ruszyła" % i, a.global_position.distance_to(d) > 6 and absf(a.global_position.y) < 1 and a.global_basis.y.y > .8, "%.0f m, y %.2f, pion %.2f" % [a.global_position.distance_to(d), a.global_position.y, a.global_basis.y.y])
		Z.z_lodzi(); var mn := 9.0
		for k in 150: await physics_frame; mn = minf(mn, G.gracz.global_position.y)
		if not G.gracz.plynie: ok("łódź %d: wyjście na pomost" % i, G.gracz.global_position.y > 1.2); a.global_transform = a.dom; continue
		ok("łódź %d: po wyjściu pływa" % i, G.gracz.plynie and G.gracz.global_position.y > -1.7 and mn > -2.6, "y %.2f, najgłębiej %.2f" % [G.gracz.global_position.y, mn])
		ok("łódź %d: można wrócić" % i, akcja() == "Płyń", akcja()); a.global_transform = a.dom; a.linear_velocity = Vector3.ZERO; await czek(.5); await tel(Vector3(d.x, 3, d.z))
	Z.na_lodz(Z.lodzie[0]); await czek(1.5); Z.z_lodzi(); await czek(.8); ok("wyjście z łodzi na pomost", not G.gracz.plynie and G.gracz.global_position.y > 1.2, str(G.gracz.global_position.snapped(Vector3.ONE * .1)))
	# piłka
	await telg(Vector3(Z.pilka.global_position.x, 2.1, -211.6)); await rob("Weź piłkę"); var tr := 0
	for i in 6:
		await tel(Vector3(242.2, G.grunt(Vector3(242.2, 6, -212.5)), -212.5)); if not Z.ma_pilke(): Z.wez_pilke()
		var k0: int = Z.kasa; Z.rzut_do_kosza(); await czek(3.4); tr += 1 if Z.kasa > k0 else 0
	ok("koszykówka: trafia z bliska", tr >= 2, "%d z 6" % tr)
	Z.film(); await czek(3); ok("film: trwa", not Z.film_.is_empty()); await czek(40); ok("film: skończony", Z.film_.is_empty() and G.kam.global_position.distance_to(G.gracz.global_position) < 12, "%.1f" % G.kam.global_position.distance_to(G.gracz.global_position))
func klaw(k: int, on: bool) -> void: var e := InputEventKey.new(); e.keycode = k; e.physical_keycode = k; e.pressed = on; Input.parse_input_event(e)

func do_auta(a: Node3D) -> bool:   # podejście i wsiadanie
	var p: Vector3 = a.global_transform * Vector3(a.opis.mx[0] + .7, 0, .2); await telg(p + Vector3(0, .6, 0)); await czek(.4); if G.blisko != a: print("     blisko ", G.blisko, " gracz ", G.gracz.global_position.snapped(Vector3.ONE * .1), " auto ", a.global_position.snapped(Vector3.ONE * .1))
	G.wsiadz(); await czek(3); return G.auto == a
func auto_na(p: Vector3) -> void:   # auto na jezdni przy celu
	var r: Array = Z.rzut(p); G.auto.global_position = r[2] + Vector3(0, .15, 0); G.auto.linear_velocity = Vector3.ZERO; G.auto.angular_velocity = Vector3.ZERO; G.auto.reset_physics_interpolation(); await czek(.5)
func kursy() -> void:
	for n in 2:
		var a: Node3D = Z.spec[n]; ok("wsiada: " + a.rodz, await do_auta(a)); if G.auto != a: continue
		await rob("Do pracy")
		for k in 2:
			await auto_na(Z.cel)
			for i in 900:
				if Z.praca.etap == "wiezie": break
				await physics_frame
			ok("%s: klient %d wsiadł" % [a.rodz, k + 1], Z.praca.etap == "wiezie", "%s, do %s" % [Z.praca.etap, Z.cel_n]); if Z.praca.etap != "wiezie": print("     cel ", Z.cel, " klient ", Z.praca.klient.global_position, " auto ", a.global_position); break
			var kk: int = Z.kasa; await auto_na(Z.cel); await czek(1); ok("%s: kurs %d zapłacony" % [a.rodz, k + 1], Z.kasa > kk, "%d zł, odległość od drogi %.1f" % [Z.kasa - kk, a.global_position.distance_to(Z.cel) if Z.cel != null else 0.0])
		Z.rezygnuj(); ok("koniec pracy", Z.praca.is_empty()); G._wysiadl(true); await czek(1)
	var b: Node3D = Z.spec[2]; ok("wsiada: bus", await do_auta(b)); if G.auto != b: return
	await rob("Do pracy"); var k0: int = Z.kasa
	for i in 10:
		if Z.praca.is_empty(): break
		await auto_na(Z.cel + Vector3(0, 0, -signf(Z.cel.z) * 3.4)); await czek(2.6)
	ok("autobus: cała linia", Z.praca.is_empty() and Z.kasa - k0 > 200, "%d zł" % (Z.kasa - k0)); G._wysiadl(true); await czek(1)
	for n in [3, 4]:
		var a: Node3D = Z.spec[n]; ok("wsiada: " + a.rodz, await do_auta(a)); if G.auto != a: continue
		klaw(KEY_W, true); var vm := 0.0
		for i in 150: await physics_frame; vm = maxf(vm, a.v)
		klaw(KEY_W, false); ok("jedzie: " + a.rodz, vm > 4, "%.1f" % vm); G._wysiadl(true); await czek(1)

func prace() -> void:
	for pz: bool in [false, true]:
		await telg(Vector3(-20, 3, 8)); var k0: int = Z.kasa; Z.kurier(G.srodek(), pz); ok("kurier: start", Z.praca.get("cele", []).size() == 5, "%d s" % int(Z.praca.t))
		for i in 5: if Z.praca.size() and Z.cel != null: await tel(Z.cel); await czek(.4)
		ok("kurier: doręczone", Z.praca.is_empty() and Z.kasa - k0 >= 150, "%d zł" % (Z.kasa - k0))
	await telg(Z.osoby[0].p + Vector3(1.4, 0, 0)); await rob("Sprzątanie"); var k1: int = Z.kasa
	await czek(.3)
	for i in 14: if Z.praca.size() and Z.cel != null: await telg(Z.cel + Vector3(0, .5, 0)); await czek(.7)
	ok("plaża posprzątana", Z.praca.is_empty() and Z.kasa - k1 == 122, "%d zł" % (Z.kasa - k1))
	for i in 3:
		await telg(Z.osoby[1].p + Vector3(1.4, 0, 0)); await rob("Pomóż"); var o: Dictionary = G.zw.pies; if o.is_empty(): ok("pies jest", false); continue
		await telg(Vector3(o.p.x if o.p is Vector3 else o.w.position.x, 6, o.p.z if o.p is Vector3 else o.w.position.z) + Vector3(.7, 0, 0)); await czek(.5); var pp: Vector3 = G.gracz.global_position; ok("pies: akcja", akcja() == "Pogłaszcz", "%s, %s" % [akcja(), pp.snapped(Vector3.ONE)]); if akcja() == "Pogłaszcz": G.wykonaj()
		await czek(2.5); ok("pies: znaleziony", Z.praca.get("etap") == "wracaj"); klaw(KEY_W, true); await czek(3); klaw(KEY_W, false); await czek(2); var d: float = G.gracz.global_position.distance_to(o.w.global_position); ok("pies: idzie za graczem", d < 7, "%.1f m" % d); await telg(Z.osoby[1].p + Vector3(1.4, 0, 0)); await czek(.5); ok("pies: oddany", Z.praca.is_empty())
	await telg(Z.osoby[2].p + Vector3(1.2, 0, 0)); await rob("Pomóż"); ok("farma: jajka", Z.smieci.size() == 6)
	for s: Dictionary in Z.smieci.duplicate(): await tel(s.p); await czek(.7)
	ok("farma: koniec", Z.praca.is_empty(), str(Z.praca)); await telg(Z.osoby[2].p + Vector3(1.2, 0, 0)); await rob("Pomóż"); ok("farma: raz dziennie", Z.praca.is_empty())
	var m: Dictionary = Z.mus[0]; var k2: int = Z.kasa; await tel(m.p); await czek(.5); ok("muszelka", Z.kasa == k2 + 10 and Z.muszle.size() == 1)
	var gl := 0; for t in 5: var L: Array = G.zw.L if "L" in G.zw else []; print("     zwierzęta: ", L.size()); break

func wyscigi() -> void:
	for i in Z.WYSCIGI.size():
		var w: Dictionary = Z.WYSCIGI[i]; var P: Array = Z.punkty(i); var T: Array = Z.progi(i); var zlep := P.filter(func(q): return w.typ != "lodz" and absf(G.grunt(q + Vector3(0, 30, 0)) - q.y) > 1.5).size(); ok("trasa: " + w.n, P.size() > 3 and T[0] < T[1] and T[1] < T[2] and zlep == 0, "%d punktów, %.0f m, %s s, zasłoniętych %d" % [P.size(), Z.dlug(i), T, zlep])
		match w.typ:
			"auto": await do_auta(Z.spec[4])
			"lodz": Z.na_lodz(Z.lodzie[0]); await czek(1)
			"rower": Z.na_rower(Z.rowery[0]); await czek(.3)
		if w.typ in ["auto", "lodz"] and G.auto == null: ok("jest w pojeździe: " + w.typ, false); continue
		if w.typ == "rower": ok("jest na rowerze", G.gracz.row != null and G.auto == null)
		var g: Node3D = G.auto if G.auto else G.gracz; g.global_position = P[0] + Vector3(0, .3, 0); g.reset_physics_interpolation(); await czek(.4); if G.auto: G.auto.linear_velocity = Vector3.ZERO; G.auto.v = 0.0
		await rob("Start"); await czek(3.4); var n := 0
		while Z.praca.size() and n < 60:
			n += 1; var c: Vector3 = Z.cel; var od: Vector3 = g.global_position; if G.auto and Vector2(c.x - od.x, c.z - od.z).length() > 1: g.global_basis = Basis(Vector3.UP, atan2(c.x - od.x, c.z - od.z)); g.set("angular_velocity", Vector3.ZERO)
			g.global_position = c + Vector3(0, .3, 0); (g as Variant).set("linear_velocity", Vector3.ZERO); g.reset_physics_interpolation(); await czek(.25)
		ok("meta: " + w.n, Z.medale.has(w.n), str(Z.medale.get(w.n)))
		if G.auto: G._wysiadl(true); await czek(1)
		if G.gracz.row: Z.z_roweru(); await czek(.3)

func drzwi() -> void:
	var b := 0
	for i in W.drzwi.size():
		var q: Vector3 = W.prog(i); var g: float = G.grunt(q + Vector3(0, 1.4, 0)); await tel(Vector3(q.x, g, q.z)); var p: Vector3 = G.gracz.global_position; var o := Vector2(p.x - q.x, p.z - q.z).length()
		if akcja() != "Wejdź" or o > .5 or absf(p.y - q.y) > .4: b += 1; print("     drzwi ", i, " ", W.drzwi[i][0], " ", q.snapped(Vector3.ONE * .1), " akcja ", akcja(), " przesunięty o %.2f, y %.2f" % [o, p.y - q.y])
	ok("wszystkie drzwi dostępne", b == 0, "%d z %d złych" % [b, W.drzwi.size()])

func wnetrza(cz: int) -> void:
	var T: Array = W.TYPY.keys(); Z.kasa = 9999
	for n in T.size():
		if n % 4 != cz: continue
		var sz: String = T[n]; var i: int = W.gdzie(sz, Vector3.ZERO); if i < 0: ok("są drzwi " + sz, false); continue
		await tel(W.prog(i)); await W.wejdz(i); await czek(.5); var p: Vector3 = G.gracz.global_position; ok("wnętrze " + sz, W.srodek and p.distance_to(W.pok.position) < 12 and absf(p.y - W.pok.position.y) < .3, "%d osób, %d rzeczy" % [W.npc.size() + W.goscie.size(), W.rzeczy.size()])
		var f: Vector3 = p; klaw(KEY_W, true); await czek(.8); klaw(KEY_W, false); klaw(KEY_D, true); await czek(.6); klaw(KEY_D, false); await czek(.3); ok("  da się iść", G.gracz.global_position.distance_to(f) > .8, "%.1f m" % G.gracz.global_position.distance_to(f))
		for q: Array in W.rzeczy.duplicate():
			if q[4]: continue
			var l: Vector3 = q[1] - W.pok.position; if absf(l.x) > W.W * .5 or absf(l.z) > W.D * .5: ok("  rzecz w pokoju " + q[0], false, str(l))
			if q[0] in ["ekran", "ekranK"] or W.RZECZY[q[0]][0] in ["film", "sen"]: continue
			W.uzyj(q); await czek(.25); if G.menu.visible and paused: G.graj()
			await czek(.15); if G.gracz.st == "siedzi": G.wstan(); await czek(.2); ok("  wstał z " + q[0], G.gracz.st == "norm" and absf(G.gracz.global_position.y - W.pok.position.y) < .2, "y %.2f" % (G.gracz.global_position.y - W.pok.position.y))
			if G.gracz.st == "zajety": await czek(1.6)
		for q: Array in W.npc.duplicate(): await tel(q[1] + (W.pok.position + Vector3(0, 0, W.D * .5 - 1.4) - q[1]).normalized() * 1.2); W.rozmawiaj(q); await czek(.2); if paused: G.menu._wstecz() if false else G.graj()
			
		G.gracz.st = "norm"; await tel(W.pok.position + Vector3(0, 0, W.D * .5 - .6)); await rob("Wyjdź"); await czek(1.6); var w: Vector3 = W.prog(i); ok("wyszedł z " + sz, not W.srodek and G.gracz.global_position.distance_to(w) < 1.6 and G.gracz.st == "norm" and G.sw.visible, "%.1f m od progu" % G.gracz.global_position.distance_to(w))

func gierki() -> void:
	for ty: String in ["melodia", "lody", "cel", "trening", "quiz", "taniec"]:
		var k0: int = Z.kasa; var s0: float = Z.kond; Z.gierka(ty); await process_frame; await process_frame; var g: Control = null
		for o in G.menu.find_children("*", "Control", true, false): if o is Gierki: g = o
		ok("gra jest: " + ty, g != null); if g == null: continue
		var wy := [-1]; g.koniec.connect(func(n: int): wy[0] = n); var n := 0; var bok := 0
		while wy[0] < 0 and n < 4200 and is_instance_valid(g):
			n += 1; await process_frame; if not is_instance_valid(g) or g.kon >= 0 or g.t < 0: continue
			match ty:
				"melodia": if not g.pok and n % 8 == 0: g.dotyk(g.pole(g.L[g.kro]).get_center())
				"lody": if g.L.size(): var q: Dictionary = g.L.reduce(func(a, b): return a if a.y > b.y and a.y < .8 else b); g.cx = q.x
				"cel": if absf(g._kr() - .5) < .05: g.dotyk(Vector2.ZERO); for i in 20: await process_frame
				"trening": if n % 6 == 0: bok = 1 - bok; g.dotyk(Vector2(g.size.x * (.2 + .6 * bok), g.size.y * .6))
				"quiz": if g.kom == "": g.dotyk(g.odpowiedz(g.odp.find(1)).get_center())
				"taniec": for q: Dictionary in g.L: if q.ok == 0 and absf(q.t - g.t) < .02: g.dotyk(g.pole(q.k).get_center())
		await process_frame; await process_frame; ok("wygrana: " + ty, wy[0] > 2 and (Z.kasa > k0 or Z.kond > s0 or ty == "cel") and not paused, "wynik %d, +%d zł, siły %.0f" % [wy[0], Z.kasa - k0, Z.kond])

func zapis() -> void:
	Z.kasa = 777; Z.stroj = "sport"; Z.stroje.append("sport"); Z.wlosy = "d81f1c"; Z.muszle = [1, 5]; Z.medale["x"] = [12.5, 1]; Z.auto_r = "jeep"; Z.garaz.append("jeep"); Z.plecak["bukiet"] = 2; Z.kond = 130.0; Z.dzien = 4; Z.lornetka = true; Z.rower_k = "3f7fc8"; G.kto = "h4"; G.zapisz(); G.queue_free(); await process_frame; await process_frame; await start(); G.graj(); await czek(.5)
	ok("zapis: wszystko wraca", Z.kasa == 777 and Z.stroj == "sport" and Z.wlosy == "d81f1c" and Z.muszle == [1, 5] and Z.medale.has("x") and Z.auto_r == "jeep" and Z.plecak.get("bukiet") == 2 and Z.kond == 130 and Z.dzien == 4 and Z.lornetka and Z.rower_k == "3f7fc8" and G.kto == "h4", str(Z.do_zapisu())); ok("zapis: auto to jeep", G.moje.rodz == "jeep"); ok("zapis: mój rower przed domem", Z.rowery.any(func(d): return d.moj)); ok("zapis: strój na bohaterze", "sport" in G.gracz.p.id, G.gracz.p.id)
	# zapis z wersji 0.1 i zapis uszkodzony
	for q: Array in [["0.1", JSON.stringify({kto = "h3", ust = {grafika = 1, g_mus = .5}, gwiazdki = [0, 2], miejsca = [0, 2]})], ["uszkodzony", "{\"kto\": \"h2\", \"z\": {\"kasa\": \"abc\", \"kond\": null, \"medale\": 5}, \"miejsca\": 7"], ["dziwny", JSON.stringify({kto = 5, ust = 3, z = [1], miejsca = "x"})]]:
		G.queue_free(); await process_frame; await process_frame; var f := FileAccess.open("user://zapis.json", FileAccess.WRITE); f.store_string(q[1]); f.close(); await start(); G.graj(); await czek(.5); ok("zapis %s: gra rusza" % q[0], G.gramy and Z.kasa >= 0 and Z.auto_r == "sport", "%s, %d zł, %d gwiazdek" % [G.kto, Z.kasa, G.miejsca.filter(func(m): return m.ok).size()])
	# każde menu daje się otworzyć i zamknąć, w poziomie i w pionie
	for r: Vector2i in [Vector2i(1280, 720), Vector2i(720, 1600)]:
		root.size = r; await process_frame; await process_frame
		for s: String in ["start", "pauza", "postac", "ustawienia", "mapa", "moda", "szafa", "wlosy", "warsztat", "rowery", "salon", "prace"]:
			G.menu.otworz(s); await process_frame; await process_frame; var B: Array = G.menu.find_children("*", "Button", true, false).filter(func(b): return b.is_visible_in_tree()); var poza := B.filter(func(b): var R: Rect2 = b.get_global_rect(); return R.position.x < -1 or R.end.x > root.get_visible_rect().size.x + 1).size(); ok("menu %s %dx%d" % [s, r.x, r.y], B.size() > 0 and poza == 0, "%d przycisków, %d poza ekranem" % [B.size(), poza]); G.graj(); await process_frame
