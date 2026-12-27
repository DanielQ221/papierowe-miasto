# Przedmioty trzymane w dłoni: radar i tarcza policjanta, torba ratownika, parasol. Punkt (0, 0, 0) to miejsce chwytu.
class_name Rekwizyt
extends Node3D

static var M := {}

static func mat(k: String, met := 0.0, em := 0.0) -> StandardMaterial3D:
	var n := "%s%s%s" % [k, met, em]; if M.has(n): return M[n]
	var m := StandardMaterial3D.new(); m.albedo_color = Color(k); m.roughness = .55 - met * .3; m.metallic = met; if em > 0: m.emission_enabled = true; m.emission = Color(k); m.emission_energy_multiplier = em
	M[n] = m; return m

func dodaj(me: Mesh, k: StandardMaterial3D, p: Vector3, r := Vector3.ZERO) -> void: var o := MeshInstance3D.new(); o.mesh = me; o.material_override = k; o.position = p; o.rotation = r; o.visibility_range_end = 90; add_child(o)
static func pud(x: float, y: float, z: float) -> BoxMesh: var b := BoxMesh.new(); b.size = Vector3(x, y, z); return b
static func wal(r1: float, r2: float, h: float, n := 16) -> CylinderMesh: var c := CylinderMesh.new(); c.top_radius = r1; c.bottom_radius = r2; c.height = h; c.radial_segments = n; c.rings = 1; return c

func _init(co: String, kol := "e8503c") -> void:
	match co:
		"radar":
			dodaj(pud(.08, .26, .11), mat("2b2a30"), Vector3(0, -.02, 0), Vector3(.12, 0, 0)); dodaj(pud(.15, .17, .34), mat("3a3d46"), Vector3(0, .17, .08)); dodaj(wal(.085, .1, .1), mat("5d6068", .4), Vector3(0, .17, .29), Vector3(PI * .5, 0, 0)); dodaj(wal(.066, .066, .02), mat("a9c9dc", .6), Vector3(0, .17, .345), Vector3(PI * .5, 0, 0)); dodaj(pud(.1, .07, .012), mat("7be06a", 0, 1.4), Vector3(0, .19, -.095)); dodaj(pud(.03, .05, .02), mat("c8452e"), Vector3(0, .06, .062))
		"tarcza":   # tarcza do zatrzymywania pojazdów
			dodaj(wal(.028, .03, .42, 8), mat("f4f2ec"), Vector3(0, .1, 0)); dodaj(wal(.2, .2, .035, 24), mat("d8261c"), Vector3(0, .46, 0), Vector3(PI * .5, 0, 0)); dodaj(wal(.135, .135, .045, 24), mat("fffaf0"), Vector3(0, .46, 0), Vector3(PI * .5, 0, 0))
		"torba":   # zielona apteczka z białym krzyżem
			dodaj(pud(.62, .42, .3), mat("1f8a4c"), Vector3(0, -.3, 0)); dodaj(wal(.02, .02, .3, 6), mat("26242b"), Vector3(0, -.02, 0), Vector3(0, 0, PI * .5)); for s: float in [-1, 1]: dodaj(wal(.02, .02, .1, 6), mat("26242b"), Vector3(.15 * s, -.06, 0)); dodaj(pud(.09, .26, .012), mat("fffaf0"), Vector3(0, -.3, .154 * s)); dodaj(pud(.26, .09, .012), mat("fffaf0"), Vector3(0, -.3, .154 * s))
		"parasol":
			dodaj(wal(.018, .018, 1.55, 6), mat("3a3d46", .5), Vector3(0, .62, 0)); dodaj(wal(.03, .035, .2, 8), mat("7a4a2c"), Vector3(0, -.04, 0)); dodaj(wal(.0, .03, .1, 8), mat("3a3d46", .5), Vector3(0, 1.53, 0)); dodaj(kopula(), mat(kol).duplicate(), Vector3(0, 1.12, 0)); (get_child(3) as MeshInstance3D).material_override.cull_mode = BaseMaterial3D.CULL_DISABLED

static var KOP: ArrayMesh
static func kopula() -> ArrayMesh:   # osiem płatów napiętych między drutami
	if KOP: return KOP
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); s.set_smooth_group(-1); var P := func(i: int, j: int) -> Vector3: var a := i * TAU / 16.0; var u := j / 5.0; var r := 1.02 * sin(u * 1.25) / sin(1.25) * (1.0 if i % 2 == 0 else 1.0 - .07 * u); return Vector3(cos(a) * r, .42 * cos(u * PI * .5) - (0.0 if i % 2 == 0 else -.045 * u * u), sin(a) * r)
	for i in 16:
		for j in 5: for q: Array in [[i, j], [i + 1, j + 1], [i, j + 1], [i, j], [i + 1, j], [i + 1, j + 1]]: s.add_vertex(P.call(q[0], q[1]))
	s.generate_normals(); KOP = s.commit(); return KOP
