# Miasto, niebo, pora dnia, woda i lampy
class_name Swiat
extends Node3D

const PORY := [   # godzina, zenit, horyzont przy słońcu, horyzont po drugiej stronie, słońce, moc słońca, blask, chmury jasne, chmury ciemne, światło otoczenia, mgła, kolor mgły
	[0.0, "060a1c", "10183a", "0c1330", "93abff", .62, "000000", "222b50", "0c1024", 3.7, .0011, "0d1430"],
	[4.8, "0a1230", "2a2c55", "141c42", "93abff", .55, "221030", "2c3158", "11162e", 3.2, .0012, "1a2044"],
	[6.0, "2f4f8c", "ff9f6a", "a88fb0", "ff9a5c", .75, "ff8a4a", "ffc3a0", "77688c", .75, .0013, "d99a86"],
	[7.5, "2f6fc0", "ffd9a8", "a9c4de", "ffd3a0", 1.75, "ffb878", "fff1df", "93a3bd", .85, .0009, "d9cfc4"],
	[11.0, "1c5fc4", "b9dcf2", "9ecbee", "fff1dc", 2.35, "fff0d0", "ffffff", "a9b8cc", .95, .00055, "bcd6ea"],
	[15.0, "1f62c2", "cfe0ea", "a0c8e8", "ffedd0", 2.3, "ffe6bc", "ffffff", "a8b4c6", .95, .0006, "c4d6e2"],
	[17.5, "2c69b8", "ffe3b0", "a6c4d8", "ffd292", 2.3, "ffc070", "fff3da", "9c9fb0", .8, .0006, "ecd8b8"],
	[19.0, "35629e", "ffc06a", "b7a9a4", "ffb062", 1.95, "ff9f40", "ffe0ac", "8a7c86", .7, .0008, "e8b680"],
	[20.0, "2b4480", "ff8638", "8f7480", "ff8038", 1.1, "ff7024", "ffac6a", "5f5068", .62, .001, "c97f68"],
	[20.9, "182554", "b8604e", "3c4270", "9a96d8", .45, "a05048", "87607a", "2c2c4e", 2.0, .0012, "4f4a68"],
	[22.0, "080d24", "1a2148", "0e1536", "93abff", .62, "100818", "262e56", "0e1228", 3.5, .0011, "121a3a"],
	[24.0, "060a1c", "10183a", "0c1330", "93abff", .62, "000000", "222b50", "0c1024", 3.7, .0011, "0d1430"]]
var godz := 17.8
var tempo := 1.0 / 60.0        # godzin gry na sekundę: doba trwa 24 minuty
var mokro := 0.0
var dane := {}
var env := Environment.new()
var slonce := DirectionalLight3D.new()
var niebo := ShaderMaterial.new()
var chm := ShaderMaterial.new()
var kopula := MeshInstance3D.new()
var kolo: Node3D
var gondole: Array[MeshInstance3D] = []
var lampy: Array[OmniLight3D] = []
var plamy: MultiMeshInstance3D
var smugi: MultiMeshInstance3D
var zap := RenderingServer.get_current_rendering_method() == "gl_compatibility"   # zapasowy obraz na starych telefonach: światła działają tam w sRGB, więc muszą być słabsze
var zap_o := .62
var zap_s := .42
var _t := 0.0
var _ost := -1.0
var _lt := 0.0
var noc := 0.0
var syg := []          # sygnalizatory: {w, faza, m: [materiały]}
var czas := 0.0
var morze: MeshInstance3D
var jezioro_y := 0.0

func _ready() -> void:
	dane = JSON.parse_string(FileAccess.get_file_as_string("res://swiat/dane.json"))
	add_child((load("res://swiat/miasto.scn") as PackedScene).instantiate()); var m := get_node("Miasto")
	kolo = m.get_node("KoloMlyna"); var g: MeshInstance3D = m.get_node("Gondola"); var gk := [Color("e8503c"), Color("f4b93a"), Color("2fa6a0"), Color("3f7fc8")]
	for i in 12: var o := MeshInstance3D.new(); o.mesh = g.mesh; var mm: StandardMaterial3D = g.mesh.surface_get_material(0).duplicate(); mm.albedo_color = gk[i % 4]; o.material_override = mm; add_child(o); gondole.append(o)
	niebo.shader = load("res://shadery/niebo.gdshader"); var sk := Sky.new(); sk.sky_material = niebo; sk.process_mode = Sky.PROCESS_MODE_INCREMENTAL; sk.radiance_size = Sky.RADIANCE_SIZE_128
	env.background_mode = Environment.BG_SKY; env.sky = sk; env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY; env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY; env.tonemap_mode = Environment.TONE_MAPPER_ACES; env.tonemap_white = 6.0
	env.fog_enabled = true; env.fog_aerial_perspective = .45; env.fog_sky_affect = 0.0; env.fog_sun_scatter = .12; env.adjustment_enabled = true; env.adjustment_saturation = 1.12; env.adjustment_contrast = 1.03
	env.glow_enabled = true; env.glow_intensity = .55; env.glow_strength = 1.0; env.glow_bloom = .02; env.glow_hdr_threshold = 1.15; env.glow_blend_mode = Environment.GLOW_BLEND_MODE_SCREEN
	var we := WorldEnvironment.new(); we.environment = env; add_child(we)
	slonce.shadow_enabled = true; slonce.directional_shadow_blend_splits = true; slonce.light_angular_distance = 0.0; slonce.shadow_normal_bias = 1.4; slonce.shadow_bias = .05; slonce.sky_mode = DirectionalLight3D.SKY_MODE_LIGHT_ONLY; add_child(slonce)
	chm.shader = load("res://shadery/chmury.gdshader"); chm.set_shader_parameter("szum", load("res://tex/szum.png")); chm.render_priority = -100
	var ku := SphereMesh.new(); ku.radius = 3000; ku.height = 6000; ku.radial_segments = 32; ku.rings = 16; kopula.mesh = ku; kopula.material_override = chm; kopula.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; kopula.extra_cull_margin = 9000; add_child(kopula)
	var wo := ShaderMaterial.new(); wo.shader = load("res://shadery/woda.gdshader"); wo.set_shader_parameter("dno", load("res://swiat/dno.res")); wo.set_shader_parameter("fale", load("res://tex/fale.png")); wo.set_shader_parameter("szum", load("res://tex/szum.png")); wo.set_shader_parameter("pias", load("res://tex/piasek_k.webp"))
	morze = MeshInstance3D.new(); var pl := PlaneMesh.new(); pl.size = Vector2(9000, 9000); pl.subdivide_width = 24; pl.subdivide_depth = 24; morze.mesh = pl; morze.material_override = wo; morze.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(morze)
	var je: Array = dane.jezioro; jezioro_y = je[1]; var jm := MeshInstance3D.new(); var jp := PlaneMesh.new(); jp.size = Vector2(je[3] * 2, je[3] * 2); jm.mesh = jp; var jw: ShaderMaterial = wo.duplicate(); jw.set_shader_parameter("poziom", je[1]); jm.material_override = jw; jm.position = Vector3(je[0], je[1], je[2]); jm.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(jm)
	_plamy(); _smugi(); _sygnaly()
	for i in 8: var l := OmniLight3D.new(); l.omni_range = 13; l.omni_attenuation = 1.1; l.light_energy = 0; l.light_color = Color("ffcf94"); l.shadow_enabled = false; l.light_specular = 1.4; add_child(l); lampy.append(l)
	ustaw(godz, true)

func _plamy() -> void:
	var q := PlaneMesh.new(); q.size = Vector2(2, 2); var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.mesh = q; mm.instance_count = dane.plamy.size() + dane.neony.size(); var i := 0
	for p: Array in dane.plamy: mm.set_instance_transform(i, Transform3D(Basis().scaled(Vector3(p[3], 1, p[3])), Vector3(p[0], p[1] + .03, p[2]))); mm.set_instance_color(i, Color(1, .74, .42)); i += 1
	for p: Array in dane.neony: mm.set_instance_transform(i, Transform3D(Basis().scaled(Vector3(6, 1, 6)), Vector3(p[0], 2.2, p[2]))); mm.set_instance_color(i, Color(p[3], p[4], p[5]) * .9 if p[1] < 14.0 else Color.BLACK); i += 1
	plamy = MultiMeshInstance3D.new(); plamy.multimesh = mm; var m := ShaderMaterial.new(); m.shader = load("res://shadery/plama.gdshader"); m.render_priority = 1; plamy.material_override = m; plamy.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(plamy)

# odbicia lamp i neonów na mokrej jezdni: pas światła w miejscu, w którym widać lustrzane odbicie
func _smugi() -> void:
	var q := PlaneMesh.new(); q.size = Vector2(2, 2); var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.use_custom_data = true; mm.mesh = q; var L := []
	for p: Array in dane.latarnie: L.append([p[0], p[1], p[2], 1.0, .74, .42, .8])
	for p: Array in dane.neony: if p[1] < 14.0: L.append([p[0], p[1], p[2], p[3], p[4], p[5], 1.6])
	mm.instance_count = L.size()
	for i in L.size(): var p: Array = L[i]; mm.set_instance_transform(i, Transform3D()); mm.set_instance_custom_data(i, Color(p[0], p[1], p[2], p[6])); mm.set_instance_color(i, Color(p[3], p[4], p[5]))
	mm.custom_aabb = AABB(Vector3(-1000, -10, -1000), Vector3(2000, 200, 2000)); smugi = MultiMeshInstance3D.new(); smugi.multimesh = mm; var m := ShaderMaterial.new(); m.shader = load("res://shadery/smuga.gdshader"); m.render_priority = 2; smugi.material_override = m; smugi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(smugi)

func _sygnaly() -> void:
	var kol := [Color(1, .1, .06), Color(1, .62, .05), Color(.1, 1, .35)]; var ku := SphereMesh.new(); ku.radius = .13; ku.height = .26; ku.radial_segments = 8; ku.rings = 4
	for s: Dictionary in dane.swiatla:
		var ms := [[], []]
		for os in 2:
			for k in 3: var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.set_meta("k", kol[k]); ms[os].append(m)
		for g: Array in s.g:
			for k in 3: var o := MeshInstance3D.new(); o.mesh = ku; o.material_override = ms[int(g[4])][k]; o.position = Vector3(g[0], g[1] + .98 - k * .38, g[2]); o.visibility_range_end = 220; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(o)
		syg.append({w = int(s.w), m = ms, f = (int(s.w) * 7) % 22, st = [-1, -1]})

# stan światła dla osi 0 (północ-południe) i 1 (wschód-zachód): 0 czerwone, 1 żółte, 2 zielone, 3 czerwone z żółtym
func stan(s: Dictionary, os: int) -> int:
	var t := fposmod(czas + s.f + os * 14.0, 28.0); return 2 if t < 10.0 else (1 if t < 12.0 else (0 if t < 27.0 else 3))

static func km(a: String, b: String, t: float) -> Color: return Color(a).srgb_to_linear().lerp(Color(b).srgb_to_linear(), t)

func ustaw(h: float, teraz := false) -> void:
	godz = fposmod(h, 24.0); if not teraz and absf(godz - _ost) < .02: return
	_ost = godz; var i := 0
	while i < PORY.size() - 2 and PORY[i + 1][0] <= godz: i += 1
	var a: Array = PORY[i]; var b: Array = PORY[i + 1]; var t: float = smoothstep(0.0, 1.0, (godz - a[0]) / (b[0] - a[0])); var L := func(k): return lerpf(a[k], b[k], t)
	var dz := godz > 5.6 and godz < 20.55; var f := clampf((godz - 5.6) / 14.95, 0, 1); var el := sin(f * PI); var kat := deg_to_rad(-1.5 + 60.0 * pow(el, .85)); var az := lerpf(-.35, PI + .55, f)   # wschód: +x, zachód nad morzem
	var d := Vector3(cos(az) * cos(kat), sin(kat), (sin(az) * .55 + .45 * smoothstep(.5, 1.0, f)) * cos(kat)).normalized()
	if not dz: d = Vector3(-.45, .62, .5).normalized()
	var ds := d if d.y > .07 or not dz else Vector3(d.x, .07, d.z).normalized()
	slonce.look_at_from_position(ds * 100, Vector3.ZERO, Vector3.UP); slonce.light_color = km(a[4], b[4], t).linear_to_srgb(); slonce.light_energy = L.call(5) * (1.0 if not dz else clampf(minf(godz - 5.6, 20.55 - godz) * 3.0, .15, 1.0))
	niebo.set_shader_parameter("zenit", km(a[1], b[1], t).linear_to_srgb()); niebo.set_shader_parameter("hor", km(a[2], b[2], t).linear_to_srgb()); niebo.set_shader_parameter("hor2", km(a[3], b[3], t).linear_to_srgb()); niebo.set_shader_parameter("blask", km(a[6], b[6], t).linear_to_srgb()); niebo.set_shader_parameter("sl", d); niebo.set_shader_parameter("moc", 1.0 if dz else .25); niebo.set_shader_parameter("ksiezyc", 0.0 if dz else 1.0)
	noc = 1.0 - smoothstep(4.8, 6.4, godz) if godz < 12 else smoothstep(18.4, 20.9, godz); niebo.set_shader_parameter("gw", smoothstep(.75, 1.0, noc))
	chm.set_shader_parameter("jasne", km(a[7], b[7], t).linear_to_srgb()); chm.set_shader_parameter("ciemne", km(a[8], b[8], t).linear_to_srgb()); chm.set_shader_parameter("blask", (km(a[6], b[6], t) * (1.0 if dz else .1)).linear_to_srgb()); chm.set_shader_parameter("sl", d)
	env.ambient_light_energy = L.call(9); env.fog_density = L.call(10); env.fog_light_color = km(a[11], b[11], t).linear_to_srgb(); env.fog_light_energy = 1.0; env.ambient_light_color = Color("38447a"); if zap: env.ambient_light_energy *= zap_o; slonce.light_energy *= zap_s; env.tonemap_mode = Environment.TONE_MAPPER_LINEAR; env.adjustment_enabled = false
	env.ambient_light_sky_contribution = lerpf(1.0, .3, noc); env.tonemap_exposure = lerpf(1.0, 1.25, noc)
	RenderingServer.global_shader_parameter_set("noc", noc); RenderingServer.global_shader_parameter_set("slonce", d); RenderingServer.global_shader_parameter_set("mokro", mokro); if smugi: smugi.visible = noc > .2 and mokro > .1; plamy.visible = noc > .05

func _process(dt: float) -> void:
	czas += dt; _t += dt; godz = fposmod(godz + dt * tempo, 24.0)
	if _t > .4: _t = 0; ustaw(godz)
	var c := get_viewport().get_camera_3d(); if c == null: return
	kopula.global_position = c.global_position
	kolo.rotation.z += dt * .12
	for i in 12: var a := kolo.rotation.z + TAU * i / 12; gondole[i].position = kolo.position + Vector3(cos(a), sin(a), 0) * 11.0
	for s: Dictionary in syg:
		for os in 2:
			var q := stan(s, os)
			if q != s.st[os]: s.st[os] = q; for k in 3: var on: bool = (k == 0 and (q == 0 or q == 3)) or (k == 1 and (q == 1 or q == 3)) or (k == 2 and q == 2); var m: StandardMaterial3D = s.m[os][k]; var kk: Color = m.get_meta("k"); m.albedo_color = kk * 2.6 if on else kk.darkened(.88)
	_lt -= dt
	if _lt < 0: _lt = .25; _lampy(c.global_position - c.global_basis.z * 9.0)

func _lampy(p: Vector3) -> void:   # prawdziwe światła tylko przy najbliższych latarniach i neonach
	if noc < .12:
		for l in lampy: l.visible = false
		return
	var L := []
	for q: Array in dane.latarnie: var d := Vector2(q[0] - p.x, q[2] - p.z).length_squared(); if d < 2500.0: L.append([d, q])
	for q: Array in dane.neony: var d := Vector2(q[0] - p.x, q[2] - p.z).length_squared() * 1.3; if d < 2000.0 and q[1] < 14: L.append([d, q])
	L.sort_custom(func(a, b): return a[0] < b[0])
	for i in lampy.size():
		var l := lampy[i]; l.visible = i < L.size(); if not l.visible: continue
		var q: Array = L[i][1]; var pos := Vector3(q[0], q[1], q[2]); var zan := 1.0 - smoothstep(900.0, 2300.0, L[i][0]); l.position = pos; var ne := q.size() > 3; l.light_color = Color(q[3], q[4], q[5]) if ne else Color("ffcf94"); l.omni_range = 9.0 if ne else 13.0; l.light_energy = (2.2 if ne else 3.2) * noc * zan
