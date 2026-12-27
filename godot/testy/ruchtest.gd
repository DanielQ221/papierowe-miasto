# ruch uliczny i piesi przez kilka minut gry: nachodzenie, stanie, czerwone, potrącenia
extends SceneTree
var G: Node
func _initialize() -> void:
	var A := OS.get_cmdline_user_args(); seed(int(A[0])); G = (load("res://sceny/gra.tscn") as PackedScene).instantiate(); root.add_child(G); while G.miejsca.is_empty(): await process_frame
	G.ust.grafika = 2; G.zastosuj(); G.graj(); G.gracz.global_position = Vector3(float(A[1]), 2.2, float(A[2])); G.kam_yaw = 0.0
	var nach := {}; var st := 0; var n := 0; var vs := 0.0; var czer := 0; var pop := {}; var leci := 0; var pst := {}; var stoi := {}; var naj := 0.0; var pt := {}; var lud := {}; var dz := 0
	for f in int(float(A[3]) * 60):
		await physics_frame
		if f % 6: continue
		var L: Array = G.ruch.auta
		for i in L.size():
			var a = L[i]; if a.tor == null or a.tor.is_empty() or a.global_position.y < -20: continue
			n += 1; vs += a.v; if a.tor.stoi > naj: naj = a.tor.stoi; if a.tor.stoi > 40 and not stoi.has(i): stoi[i] = str(a.global_position.snapped(Vector3.ONE)) + " wezel " + str(a.tor.w) + " b " + str(a.tor.b != null); print("STOI ", a.rodz, " ", stoi[i])
			for j in range(i + 1, L.size()):
				var b = L[j]; if b.global_position.y < -20 or a.global_position.distance_to(b.global_position) > 9: continue
				if _nach(a, b): var k := str(i) + "-" + str(j); if not nach.has(k): nach[k] = 0; print("NACH ", a.rodz, " ", b.rodz, " ", a.global_position.snapped(Vector3.ONE * .1), " ", b.global_position.snapped(Vector3.ONE * .1), " kat ", snappedf(rad_to_deg(a.global_basis.z.angle_to(b.global_basis.z)), 1), " luk ", a.tor.b != null, b.tor.b != null, " wol ", not a.freeze, not b.freeze); nach[k] += 1
			for s in G.sw.syg:   # wjazd na czerwonym
				var w: Array = G.sw.dane.wezly[s.w]; var p: Vector3 = a.global_position; var wsr: bool = absf(p.x - w[0]) < w[3] + 1.0 and absf(p.z - w[2]) < w[4] + 1.0; var kk := str(i) + "s" + str(s.w)
				if wsr and not pop.get(kk, false): var os := 0 if absf(a.global_basis.z.z) > absf(a.global_basis.z.x) else 1; if G.sw.stan(s, os) in [0] and G.sw.stan(s, 1 - os) == 2: czer += 1
				pop[kk] = wsr
		for i in G.ludzie.os_.size():
			var o: Dictionary = G.ludzie.os_[i]; if o.p.y < -20: continue
			if o.st == "leci" and pst.get(i, "") != "leci": leci += 1; print("POTR ", o.p.snapped(Vector3.ONE * .1), " os ", o.os)
			pst[i] = o.st
			if f % 60 == 0: if lud.has(i) and lud[i].distance_to(o.p) < .05 and o.st == "idzie": dz += 1
			if f % 60 == 0: lud[i] = o.p
	print("WYNIK sr predkosc ", snappedf(vs / n, .1), " m/s, nachodzi par ", nach.size(), ", najdluzej stoi ", snappedf(naj, 1), " s, czerwone ", czer, ", potracenia ", leci, ", ludzie stoja ", dz, " aut ", G.ruch.auta.size(), " ludzi ", G.ludzie.os_.size()); quit()
func _nach(a, b) -> bool:   # dwa prostokąty na ziemi
	for q in [[a, b], [b, a]]:
		var t: Transform3D = q[0].global_transform.affine_inverse() * q[1].global_transform; var m: Array = q[0].opis.mx; var k: Array = q[1].opis.mx; var hx: float = m[0] - .22; var hz: float = m[2] - .1; var ex: float = absf(t.basis.x.x) * (k[0] - .22) + absf(t.basis.z.x) * (k[2] - .1); var ez: float = absf(t.basis.x.z) * (k[0] - .22) + absf(t.basis.z.z) * (k[2] - .1)
		if absf(t.origin.x) > hx + ex or absf(t.origin.z) > hz + ez: return false
	return true
