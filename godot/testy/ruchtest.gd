# ruch uliczny i piesi przez kilka minut gry: nachodzenie, stanie, czerwone, potrącenia
extends SceneTree
var G: Node
func _initialize() -> void:
	var A := OS.get_cmdline_user_args(); seed(int(A[0])); G = (load("res://sceny/gra.tscn") as PackedScene).instantiate(); root.add_child(G); while G.miejsca.is_empty(): await process_frame
	G.ust.grafika = 2; G.zastosuj(); G.graj(); G.gracz.global_position = Vector3(float(A[1]), 2.2, float(A[2])); G.kam_yaw = 0.0
	var nach := {}; var st := 0; var n := 0; var vs := 0.0; var czer := 0; var pop := {}; var leci := 0; var pst := {}; var stoi := {}; var naj := 0.0; var pt := {}; var lud := {}; var dz := 0; var hist := {}; var hs := {}
	for f in int(float(A[3]) * 60):
		await physics_frame
		if f % 6: continue
		var L: Array = G.ruch.auta
		for i in L.size():
			var a = L[i]; if a.tor == null or a.tor.is_empty() or a.global_position.y < -20: continue
			n += 1; vs += a.v; if a.tor.stoi > naj: naj = a.tor.stoi; if a.tor.stoi > 22 and not stoi.has(i): stoi[i] = str(a.global_position.snapped(Vector3.ONE)) + " wezel " + str(a.tor.w) + " b " + str(a.tor.b != null); print("STOI ", _kto([a], a.global_position), " f ", f); _wokol(L, a)
			for j in range(i + 1, L.size()):
				var b = L[j]; if b.global_position.y < -20 or a.global_position.distance_to(b.global_position) > 9: continue
				if _nach(a, b): var k := str(i) + "-" + str(j); if not nach.has(k): nach[k] = 0; print("NACH ", a.rodz, " ", b.rodz, " ", a.global_position.snapped(Vector3.ONE * .1), " ", b.global_position.snapped(Vector3.ONE * .1), " kat ", snappedf(rad_to_deg(a.global_basis.z.angle_to(b.global_basis.z)), 1), " luk ", a.tor.b != null, b.tor.b != null, " wol ", not a.freeze, not b.freeze); nach[k] += 1
			if a.tor.b == null and G.ruch.sygn.has(a.tor.w) and a.freeze:   # przejazd linii na czerwonym
				var ln: float = G.ruch.seg[a.tor.s].dl - a.tor.d - 7.2 - a.opis.mx[2]; var kl := str(a.tor.s) + "/" + str(a.tor.k); var po: Array = pop.get(i, ["", 0.0]); if po[0] == kl and po[1] > -1.0 and ln <= -1.0 and G.sw.stan(G.ruch.sygn[a.tor.w], 0 if absf(a.global_basis.z.z) > absf(a.global_basis.z.x) else 1) in [0, 3]: czer += 1; print("CZERWONE ", _kto(L, a.global_position), " f ", f, " auto ", hs.get(i))
				pop[i] = [kl, ln]; var hh: Array = hs.get_or_add(i, []); hh.append([snappedf(ln, .1), snappedf(a.v, .1), snappedf(a.tor.get("lim", 0.0), .1), G.sw.stan(G.ruch.sygn[a.tor.w], 0 if absf(a.global_basis.z.z) > absf(a.global_basis.z.x) else 1)]); if hh.size() > 30: hh.pop_front()
		for a in L: if a.tor: var ha: Array = hist.get_or_add(a, []); ha.append([snappedf(a.global_position.x, .1), snappedf(a.global_position.z, .1), snappedf(a.v, .1), snappedf(a.tor.get("lim", 0.0), .1), a.tor.b != null]); if ha.size() > 24: ha.pop_front()
		for i in G.ludzie.os_.size():
			var o: Dictionary = G.ludzie.os_[i]; if o.p.y < -20: continue
			if o.st == "leci" and pst.get(i, "") != "leci": leci += 1
			if o.st == "leci" and pst.get(i, "") != "leci":
				print("POTR ", o.p.snapped(Vector3.ONE * .1), " os ", o.os, " ", _kto(L, o.p), " f ", f)
				var nb = null
				for a in L: if nb == null or a.global_position.distance_squared_to(o.p) < nb.global_position.distance_squared_to(o.p): nb = a
				print("  auto ", hist.get(nb)); print("  pieszy ", hist.get("o" + str(i)))
			pst[i] = o.st; var ho: Array = hist.get_or_add("o" + str(i), []); ho.append([snappedf(o.p.x, .1), snappedf(o.p.z, .1), o.st, o.os, snappedf(o.t, .01), snappedf(o.get("vt", 0.0), .1)]); if ho.size() > 24: ho.pop_front()
			if f % 60 == 0: if lud.has(i) and lud[i].distance_to(o.p) < .05 and o.st == "idzie": dz += 1
			if f % 60 == 0: lud[i] = o.p
	print("WYNIK sr predkosc ", snappedf(vs / n, .1), " m/s, nachodzi par ", nach.size(), ", najdluzej stoi ", snappedf(naj, 1), " s, czerwone ", czer, ", potracenia ", leci, ", ludzie stoja ", dz, " aut ", G.ruch.auta.size(), " ludzi ", G.ludzie.os_.size()); quit()
func _wokol(L: Array, a) -> void:
	for b in L: if b != a and b.global_position.distance_to(a.global_position) < 22: print("  auto ", _kto([b], b.global_position), " swiatlo ", G.sw.stan(G.ruch.sygn[b.tor.w], 0 if absf(b.global_basis.z.z) > absf(b.global_basis.z.x) else 1) if G.ruch.sygn.has(b.tor.w) else -1)
	for o in G.ludzie.os_: if o.p.distance_to(a.global_position) < 16: print("  pieszy ", o.p.snapped(Vector3.ONE * .1), " ", o.st, " os ", o.os, " vt ", snappedf(o.get("vt", 0), .1), " t ", snappedf(o.t, .01))
func _kto(L: Array, p: Vector3) -> String:
	var n = null
	for a in L: if n == null or a.global_position.distance_squared_to(p) < n.global_position.distance_squared_to(p): n = a
	return str(n.rodz, " ", n.global_position.snapped(Vector3.ONE * .1), " kier ", n.global_basis.z.snapped(Vector3.ONE * .1), " v ", snappedf(n.v, .1), " luk ", n.tor.b != null, " bt ", snappedf(n.tor.bt, .01), " bok ", snappedf(n.tor.bok, .1), " wol ", not n.freeze, " d ", snappedf(n.tor.d, .1), "/", snappedf(G.ruch.seg[n.tor.s].dl, .1), " stoi ", snappedf(n.tor.stoi, .1))
func _nach(a, b) -> bool:   # dwa prostokąty na ziemi
	for q in [[a, b], [b, a]]:
		var t: Transform3D = q[0].global_transform.affine_inverse() * q[1].global_transform; var m: Array = q[0].opis.mx; var k: Array = q[1].opis.mx; var hx: float = m[0] - .22; var hz: float = m[2] - .1; var ex: float = absf(t.basis.x.x) * (k[0] - .22) + absf(t.basis.z.x) * (k[2] - .1); var ez: float = absf(t.basis.x.z) * (k[0] - .22) + absf(t.basis.z.z) * (k[2] - .1)
		if absf(t.origin.x) > hx + ex or absf(t.origin.z) > hz + ez: return false
	return true
