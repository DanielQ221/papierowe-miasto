# Składanie siatek: każda powierzchnia (materiał) ma własne tablice wierzchołków. Długości w metrach.
class_name Siatka

class Pow:
	var v := PackedVector3Array()
	var n := PackedVector3Array()
	var u := PackedVector2Array()
	var u2 := PackedVector2Array()
	var c := PackedColorArray()
	var i := PackedInt32Array()

var p := {}
var T := Transform3D()

func pw(m: String) -> Pow:
	if not p.has(m): p[m] = Pow.new()
	return p[m]

# czworokąt: a lewy dół, b prawy dół, c prawa góra, d lewa góra, patrząc z zewnątrz
func q(m: String, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col := Color.WHITE, u0 := Vector2.ZERO, uv2 := Vector2.ZERO, col2 = null) -> void:
	var s := pw(m); var k := s.v.size(); a = T * a; b = T * b; c = T * c; d = T * d
	var nn := (b - a).cross(d - a)
	if nn.length_squared() < 1e-10: nn = (b - a).cross(c - a)
	nn = nn.normalized()
	var w := (b - a).length(); var h := (d - a).length(); var ex := (b - a) / maxf(w, 1e-5); var wc := (c - a).dot(ex); var wd := (d - a).dot(ex); var hy := sqrt(maxf(0.0, h * h - wd * wd))
	s.v.append(a); s.v.append(b); s.v.append(c); s.v.append(d)
	for j in 4: s.n.append(nn); s.u2.append(uv2)
	s.u.append(u0); s.u.append(u0 + Vector2(w, 0)); s.u.append(u0 + Vector2(wc, hy)); s.u.append(u0 + Vector2(wd, hy))
	var g: Color = col if col2 == null else col2
	s.c.append(col); s.c.append(col); s.c.append(g); s.c.append(g)
	s.i.append_array(PackedInt32Array([k, k + 2, k + 1, k, k + 3, k + 2]))

func troj(m: String, a: Vector3, b: Vector3, c: Vector3, col := Color.WHITE) -> void:
	var s := pw(m); var k := s.v.size(); a = T * a; b = T * b; c = T * c; var nn := (b - a).cross(c - a).normalized(); var ex := (b - a).normalized(); var ey := nn.cross(ex)
	for w: Vector3 in [a, b, c]: s.v.append(w); s.n.append(nn); s.u2.append(Vector2.ZERO); s.c.append(col); s.u.append(Vector2((w - a).dot(ex), (w - a).dot(ey)))
	s.i.append_array(PackedInt32Array([k, k + 2, k + 1]))

# prostopadłościan: o środek podstawy, r wymiary
func box(m: String, o: Vector3, r: Vector3, col := Color.WHITE, ry := 0.0, spod := false, gora := true) -> void:
	var Z := T; T = T * Transform3D(Basis(Vector3.UP, ry), o); var x := r.x * .5; var z := r.z * .5; var y := r.y; var d := Color(col.r, col.g, col.b, col.a)
	q(m, Vector3(-x, 0, z), Vector3(x, 0, z), Vector3(x, y, z), Vector3(-x, y, z), d)
	q(m, Vector3(x, 0, z), Vector3(x, 0, -z), Vector3(x, y, -z), Vector3(x, y, z), d)
	q(m, Vector3(x, 0, -z), Vector3(-x, 0, -z), Vector3(-x, y, -z), Vector3(x, y, -z), d)
	q(m, Vector3(-x, 0, -z), Vector3(-x, 0, z), Vector3(-x, y, z), Vector3(-x, y, -z), d)
	if gora: q(m, Vector3(-x, y, z), Vector3(x, y, z), Vector3(x, y, -z), Vector3(-x, y, -z), d)
	if spod: q(m, Vector3(-x, 0, -z), Vector3(x, 0, -z), Vector3(x, 0, z), Vector3(-x, 0, z), d)
	T = Z

# skrzynka przy ścianie: bez tylnej ścianki
func listwa(m: String, o: Vector3, r: Vector3, col: Color, ry := 0.0, gora := true) -> void:
	var Z := T; T = T * Transform3D(Basis(Vector3.UP, ry), o); var x := r.x * .5; var z := r.z * .5; var y := r.y
	q(m, Vector3(-x, 0, z), Vector3(x, 0, z), Vector3(x, y, z), Vector3(-x, y, z), col); q(m, Vector3(x, 0, z), Vector3(x, 0, -z), Vector3(x, y, -z), Vector3(x, y, z), col); q(m, Vector3(-x, 0, -z), Vector3(-x, 0, z), Vector3(-x, y, z), Vector3(-x, y, -z), col); q(m, Vector3(-x, 0, -z), Vector3(x, 0, -z), Vector3(x, 0, z), Vector3(-x, 0, z), col)
	if gora: q(m, Vector3(-x, y, z), Vector3(x, y, z), Vector3(x, y, -z), Vector3(-x, y, -z), col)
	T = Z

# bryła obrotowa: profil [[promień, wysokość], …]
func obrot(m: String, o: Vector3, prof: Array, n: int, col := Color.WHITE, obr := 0.0, gladko := true) -> void:
	var s := pw(m); var k := s.v.size(); var L := prof.size()
	for j in L:
		var r: float = prof[j][0]; var y: float = prof[j][1]; var a: int = maxi(0, j - 1); var b: int = mini(L - 1, j + 1); var dr: float = prof[b][0] - prof[a][0]; var dy: float = prof[b][1] - prof[a][1]; var l := maxf(1e-5, sqrt(dr * dr + dy * dy))
		for i in n + 1:
			var f := TAU * i / n + obr; var cs := cos(f); var sn := sin(f)
			s.v.append(T * (o + Vector3(cs * r, y, sn * r))); s.n.append((T.basis * Vector3(cs * dy / l, -dr / l, sn * dy / l)).normalized()); s.u.append(Vector2(TAU * maxf(r, .3) * i / n, y)); s.u2.append(Vector2.ZERO); s.c.append(prof[j][2] if prof[j].size() > 2 else col)
	for j in L - 1:
		for i in n:
			var a := k + j * (n + 1) + i; var b := a + 1; var c := a + n + 1; var d := c + 1
			s.i.append_array(PackedInt32Array([a, b, c, b, d, c]))

# rura między punktami
func rura(m: String, a: Vector3, b: Vector3, r: float, col := Color.WHITE, n := 5) -> void:
	var Z := T; var y := (b - a); var l := y.length(); y /= l; var x := (Vector3.RIGHT if absf(y.x) < .9 else Vector3.BACK).cross(y).normalized(); T = T * Transform3D(Basis(x, y, x.cross(y)), a); obrot(m, Vector3.ZERO, [[r, 0.0], [r, l]], n, col); T = Z

func dodaj(tab: Array, tr0: Transform3D, m: String, col: Color) -> void:
	var s := pw(m); var k := s.v.size(); var X := T * tr0; var V: PackedVector3Array = tab[Mesh.ARRAY_VERTEX]; var N: PackedVector3Array = tab[Mesh.ARRAY_NORMAL]
	for j in V.size(): s.v.append(X * V[j]); s.n.append((X.basis * N[j]).normalized()); s.u.append(Vector2(V[j].x, V[j].y)); s.u2.append(Vector2.ZERO); s.c.append(col)
	var I = tab[Mesh.ARRAY_INDEX]
	if I == null or I.size() == 0:
		for j in V.size(): s.i.append(k + j)
	else:
		for j: int in I: s.i.append(k + j)

func pusta() -> bool: return p.is_empty()

func mesh(mat: Dictionary, zmniejsz := true) -> ArrayMesh:
	var g := ArrayMesh.new()
	for m: String in p:
		var s: Pow = p[m]; if s.i.is_empty(): continue
		var a := []; a.resize(Mesh.ARRAY_MAX); a[Mesh.ARRAY_VERTEX] = s.v; a[Mesh.ARRAY_NORMAL] = s.n; a[Mesh.ARRAY_TEX_UV] = s.u; a[Mesh.ARRAY_COLOR] = s.c; a[Mesh.ARRAY_INDEX] = s.i
		if m in ["okno", "wieza", "droga"]: a[Mesh.ARRAY_TEX_UV2] = s.u2
		g.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a, [], {}, Mesh.ARRAY_FLAG_COMPRESS_ATTRIBUTES if zmniejsz else 0)
		g.surface_set_name(g.get_surface_count() - 1, m)
		if mat.has(m): g.surface_set_material(g.get_surface_count() - 1, mat[m])
		else: push_error("brak materiału " + m)
	return g

func trojkaty(nazwy: Array) -> PackedVector3Array:
	var o := PackedVector3Array()
	for m: String in nazwy:
		if p.has(m):
			var s: Pow = p[m]
			for j: int in s.i: o.append(s.v[j])
	return o
