# Rower: koła i pedały kręcą się tak szybko, jak jedzie, a nogi kolarza trzymają się pedałów
class_name Rower
extends Node3D

const RK := .4125
var kolor := Color("e8503c")
var cz := {}
var faza := 0.0
var obr := 0.0
var prz := 0.0       # przechył w zakręcie
var kto: Postac = null
var skala := .84
static var KOPIE := {}

func _init(k := Color("e8503c"), s := .554) -> void: kolor = k; skala = s / .66

# kopia siatki z zamienioną jedną barwą (rama roweru, włosy bohatera)
static func zamien(me: Mesh, z: Color, na: Color, od_y := -9.0) -> Mesh:
	var kl := "%s|%s|%s" % [me.resource_path if me.resource_path != "" else str(me.get_instance_id()), z.to_html(), na.to_html()]; if KOPIE.has(kl): return KOPIE[kl]
	var a := (me as ArrayMesh).surface_get_arrays(0); var C: PackedColorArray = a[Mesh.ARRAY_COLOR]; var P: PackedVector3Array = a[Mesh.ARRAY_VERTEX]; var zl := z.srgb_to_linear(); var nl := na.srgb_to_linear(); var zz := Vector3(zl.r, zl.g, zl.b); var dl := zz.length(); var y0 := me.get_aabb().position.y + me.get_aabb().size.y * od_y if od_y > -5 else -1e9
	for i in C.size():
		if P[i].y < y0: continue
		var c := Vector3(C[i].r, C[i].g, C[i].b); var l := c.length(); if l < .001 or l > dl * 2.3 or l < dl * .42: continue
		if (c / l).dot(zz / dl) > .994: var u := l / dl; C[i] = Color(minf(1, nl.r * u), minf(1, nl.g * u), minf(1, nl.b * u), C[i].a)
	a[Mesh.ARRAY_COLOR] = C; var m := ArrayMesh.new(); m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a, [], {}, me.surface_get_format(0) & (Mesh.ARRAY_FLAG_USE_8_BONE_WEIGHTS)); KOPIE[kl] = m; return m

static func maluj(r: Node3D, k: Color) -> void:
	for o: MeshInstance3D in r.find_children("*", "MeshInstance3D", true, false): o.material_override = Wnetrza.material(); if o.name in ["rama", "widelec"]: o.mesh = zamien(o.mesh, Color("e8503c"), k)

func _ready() -> void:
	var m: Node3D = (load("res://modele/auta/rower.glb") as PackedScene).instantiate(); add_child(m); maluj(m, kolor); scale = Vector3.ONE * skala
	for n in ["rama", "widelec", "kolo_p", "kolo_t", "korba", "pedal_l", "pedal_p"]: cz[n] = m.find_child(n, true, false)

func wsadz(p: Postac) -> void:
	kto = p; if p.get_parent(): p.get_parent().remove_child(p)
	add_child(p); p.scale = Vector3.ONE / skala; p.position = Vector3(0, .231, -.3465); p.rotation = Vector3.ZERO; p.graj("rower", 0.0); p.ap.seek(0, true)

func zdejmij() -> Postac: var p := kto; kto = null; remove_child(p); p.scale = Vector3.ONE; p.position = Vector3.ZERO; return p

func jedz(v: float, dt: float, sk := 0.0, pedaluj := true) -> void:
	obr = fposmod(obr + v * dt / (RK * skala), TAU); cz.kolo_p.rotation.x = obr; cz.kolo_t.rotation.x = obr; cz.widelec.rotation.y = lerpf(cz.widelec.rotation.y, sk * .5, minf(1, dt * 8)); prz = lerpf(prz, clampf(-sk * v * .06, -.34, .34), minf(1, dt * 5))
	if pedaluj: faza = fposmod(faza + minf(v * 1.15, 8.0) * dt, TAU)
	cz.korba.rotation.x = faza; cz.pedal_l.rotation.x = -faza; cz.pedal_p.rotation.x = -faza
	if kto: kto.ap.seek(faza / TAU * kto.ap.current_animation_length, true); kto.mrugaj(dt)
