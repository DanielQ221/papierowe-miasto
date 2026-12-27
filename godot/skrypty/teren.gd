# Kształt ziemi: płaskie miasto, plaża, cypel, wzgórza, jezioro i drogi wcięte w teren
class_name Teren

const PM := 2.0      # poziom miasta
const JEZ := Vector3(-15, 0, -565)
const JR := 58.0
var sz := FastNoiseLite.new()
var sz2 := FastNoiseLite.new()
var drogi := {}      # siatka 16 m -> punkty dróg [Vector3, pół szerokości]
var jy := 0.0

func _init() -> void:
	sz.seed = 11; sz.frequency = .0042; sz.fractal_octaves = 4
	sz2.seed = 5; sz2.frequency = .02; sz2.fractal_octaves = 3

static func brzeg(x: float) -> float:
	var z := 52.0 + 8.0 * sin(x * .012) + 5.0 * sin(x * .031 + 1.0)
	z = lerpf(z, 24.0, exp(-pow((x - 430.0) / 60.0, 2.0)) * .9)
	z += 150.0 * exp(-pow((x - 650.0) / 95.0, 2.0)) - 60.0 * smoothstep(720.0, 900.0, x)
	z += 40.0 * exp(-pow((x + 560.0) / 90.0, 2.0))
	return z

static func miasto(x: float, z: float) -> float:
	var dx := maxf(absf(x) - 338.0, 0.0); var dz := maxf(maxf(-z - 348.0, z - 14.0), 0.0); return 1.0 - smoothstep(0.0, 75.0, sqrt(dx * dx + dz * dz))

func lad(x: float, z: float) -> float:
	var h := 3.0 + 5.0 * sz.get_noise_2d(x, z) + 2.0
	var pn := smoothstep(-370.0, -820.0, z); h += pn * (46.0 + 120.0 * absf(sz.get_noise_2d(x * .8 + 900.0, z * .8))) + smoothstep(-380.0, -470.0, z) * (10.0 + 24.0 * sz.get_noise_2d(x * 1.7, z * 1.7 + 300.0))
	h += 40.0 * exp(-(pow((x - 645.0) / 120.0, 2.0) + pow((z + 20.0) / 150.0, 2.0))) * (1.0 + .35 * sz.get_noise_2d(x * 2.0, z * 2.0))
	h += 30.0 * exp(-(pow((x - 600.0) / 110.0, 2.0) + pow((z + 260.0) / 90.0, 2.0))) + 16.0 * smoothstep(-330.0, -430.0, z) * exp(-pow((x + 250.0) / 160.0, 2.0))
	h += 34.0 * exp(-(pow((x + 640.0) / 110.0, 2.0) + pow((z + 130.0) / 170.0, 2.0))) * (1.0 + .3 * sz.get_noise_2d(x * 2.0 + 77.0, z * 2.0)) + 60.0 * smoothstep(650.0, 900.0, absf(x))
	return maxf(h, 2.2) + sz2.get_noise_2d(x, z) * 1.6

func bez_drog(x: float, z: float) -> float:
	var d := brzeg(x) - z; var cy := smoothstep(480.0, 560.0, x) + smoothstep(-500.0, -540.0, x) * .5
	var m := miasto(x, z); var l := lad(x, z)
	if z < -400.0:
		var r := Vector2(x - JEZ.x, z - JEZ.z).length(); l = lerpf(jy - 5.0, l, smoothstep(JR * .55, JR * 1.5, r))
	l = lerpf(l, PM - .32, m)
	if d < 0.0: return maxf(-14.0, -.055 * minf(-d, 40.0) + minf(0.0, d + 40.0) * .16) - cy * minf(3.0, -d * .4)
	var szer := lerpf(46.0, 13.0, clampf(cy, 0.0, 1.0)); var pl := lerpf(1.45 * clampf(d / 38.0, 0.0, 1.0), l, smoothstep(szer * .82, szer * 1.25, d)) if cy < .02 and m > .02 else lerpf(0.0, l, smoothstep(0.0, szer, d))
	if m > .5 and z > 13.5: pl = 1.45 * clampf(d / (brzeg(x) - 13.5), 0.0, 1.0)
	return pl

func dodaj_droge(P: PackedVector3Array, hw: float) -> void:
	for p in P:
		var k := Vector2i(floori(p.x / 16.0), floori(p.z / 16.0))
		for a in range(-2, 3):
			for b in range(-2, 3):
				var kk := k + Vector2i(a, b)
				if not drogi.has(kk): drogi[kk] = []
				drogi[kk].append([p, hw])

func droga(x: float, z: float) -> Array:   # [odległość od osi, wysokość drogi, pół szerokości]
	var k := Vector2i(floori(x / 16.0), floori(z / 16.0)); if not drogi.has(k): return [99.0, 0.0, 4.0]
	var o := 1e9; var y := 0.0; var hw := 4.0; var W := 0.0; var Y := 0.0
	for q: Array in drogi[k]:
		var p: Vector3 = q[0]; var d := (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z)
		if d < o: o = d; hw = q[1]
	for q: Array in drogi[k]:
		var p: Vector3 = q[0]; var d := (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z)
		if d < o + 60.0: var w := exp(-(d - o) * .12); W += w; Y += w * p.y
	y = Y / W; return [sqrt(o), y, hw]

func h(x: float, z: float) -> float:
	var l := bez_drog(x, z); var r := droga(x, z); if r[0] > 40.0: return l
	return lerpf(r[1] - .16, l, smoothstep(r[2] + 2.2, r[2] + 17.0, r[0]))

func nor(x: float, z: float, e := 1.5) -> Vector3: return Vector3(h(x - e, z) - h(x + e, z), 2.0 * e, h(x, z - e) - h(x, z + e)).normalized()
