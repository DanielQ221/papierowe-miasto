import re,sys
G=sys.argv[1]
def zam(s,a,b,n=1):
    c=s.count(a)
    if c<1 or (n and c!=n): raise SystemExit(f'nie pasuje ({c}): {a[:90]}')
    return s.replace(a,b)
# ---- teren: miasto trzy razy szersze, wzgórza i jezioro odsunięte
f=G+'/skrypty/teren.gd'; t=open(f).read()
t=zam(t,'const JEZ := Vector3(-15, 0, -565)','const JEZ := Vector3(-15, 0, -905)')
t=zam(t,'((x - 430.0) / 60.0','((x - 870.0) / 60.0'); t=zam(t,'((x - 650.0) / 95.0','((x - 1090.0) / 95.0'); t=zam(t,'smoothstep(720.0, 900.0, x)','smoothstep(1160.0, 1340.0, x)')
t=zam(t,'z += 40.0 * exp(-pow((x + 560.0) / 90.0, 2.0))','z += 40.0 * exp(-pow((x + 1000.0) / 90.0, 2.0)) + 30.0 * exp(-pow((x + 545.0) / 130.0, 2.0)) + 14.0 * exp(-pow((x - 590.0) / 90.0, 2.0))')
t=zam(t,'absf(x) - 338.0','absf(x) - 778.0'); t=zam(t,'maxf(-z - 348.0, z - 14.0)','maxf(-z - 603.0, z - 14.0)')
t=zam(t,'smoothstep(-370.0, -820.0, z)','smoothstep(-710.0, -1160.0, z)'); t=zam(t,'smoothstep(-380.0, -470.0, z)','smoothstep(-720.0, -810.0, z)')
t=zam(t,'(x - 645.0) / 120.0','(x - 1085.0) / 120.0'); t=zam(t,'(x - 600.0) / 110.0','(x - 1040.0) / 110.0'); t=zam(t,'smoothstep(-330.0, -430.0, z)','smoothstep(-690.0, -790.0, z)')
t=zam(t,'(x + 640.0) / 110.0','(x + 1080.0) / 110.0'); t=zam(t,'smoothstep(650.0, 900.0, absf(x))','smoothstep(1090.0, 1340.0, absf(x))')
t=zam(t,'smoothstep(480.0, 560.0, x) + smoothstep(-500.0, -540.0, x) * .5','smoothstep(920.0, 1000.0, x) + smoothstep(-940.0, -980.0, x) * .5'); t=zam(t,'if z < -400.0:','if z < -740.0:')
open(f,'w').write(t)
# ---- domy: warstwa E, czyli bardzo lekki widok z daleka
f=G+'/narzedzia/domy.gd'; t=open(f).read()
t=zam(t,'var Z := Siatka.new()          # świecące szyldy, bez cieni','var Z := Siatka.new()          # świecące szyldy, bez cieni\nvar E := Siatka.new()          # widok z bardzo daleka: same ściany i dachy')
t=zam(t,'func ust(t: Transform3D) -> void: W.T = t; N.T = t; F.T = t; Z.T = t','func ust(t: Transform3D) -> void: W.T = t; N.T = t; F.T = t; Z.T = t; E.T = t')
t=zam(t,'	if rodz == "pusta": W.q(m, a, a + r * sz, a + r * sz + u * H, a + u * H, c); return','	if rodz == "pusta": W.q(m, a, a + r * sz, a + r * sz + u * H, a + u * H, c); E.q(m, a, a + r * sz, a + r * sz + u * H, a + u * H, c); return\n	E.q("wieza", a, a + r * sz, a + r * sz + u * H, a + u * H, Color(c.r, c.g, c.b, .22) * _odc(m), Vector2.ZERO, Vector2(sz / maxf(1.0, roundf(sz / st.bw)), H / maxf(1.0, pi + 1.0)))')
t=zam(t,'func bryla(o: Vector3','# średnia barwa obrazka ściany, żeby z daleka kolor był ten sam\nfunc _odc(_m: String) -> Color: return Color(1, 1, 1, 1)\nfunc bryla(o: Vector3')
t=zam(t,'	W.q("dachpl", Vector3(-x, y, z), Vector3(x, y, z), Vector3(x, y, -z), Vector3(-x, y, -z), Color("b9b2a6"))\n','	W.q("dachpl", Vector3(-x, y, z), Vector3(x, y, z), Vector3(x, y, -z), Vector3(-x, y, -z), Color("b9b2a6"))\n	E.q("dachpl", Vector3(-x, H, z), Vector3(x, H, z), Vector3(x, H, -z), Vector3(-x, H, -z), Color("b9b2a6"))\n')
t=zam(t,'''	W.box("gladki", o + Vector3(0, -.22, 0), Vector3(x * 2, .22, z * 2), Color("e7dfd0"), 0, true)
''','''	W.box("gladki", o + Vector3(0, -.22, 0), Vector3(x * 2, .22, z * 2), Color("e7dfd0"), 0, true); E.box("gladki", o, Vector3(x * 1.3, wys * .75, z * 1.3), c.lerp(Color("8a4a34"), .4))
''')
t=zam(t,'	W.troj(sc, o + Vector3(x, 0, z)','	E.q("dachowka", o + Vector3(-x, 0, z), o + Vector3(x, 0, z), o + Vector3(x, wys, 0), o + Vector3(-x, wys, 0), c); E.q("dachowka", o + Vector3(x, 0, -z), o + Vector3(-x, 0, -z), o + Vector3(-x, wys, 0), o + Vector3(x, wys, 0), c)\n	W.troj(sc, o + Vector3(x, 0, z)')
t=zam(t,'			W.q("wieza", a, a + r * sz, a + r * sz + Vector3(0, y1 - y0, 0), a + Vector3(0, y1 - y0, 0), k, Vector2.ZERO, Vector2(pw, pole.y))','			W.q("wieza", a, a + r * sz, a + r * sz + Vector3(0, y1 - y0, 0), a + Vector3(0, y1 - y0, 0), k, Vector2.ZERO, Vector2(pw, pole.y)); E.q("wieza", a, a + r * sz, a + r * sz + Vector3(0, y1 - y0, 0), a + Vector3(0, y1 - y0, 0), k, Vector2.ZERO, Vector2(pw, pole.y))')
t=zam(t,'		W.q("dachpl", Vector3(-x, y1, z), Vector3(x, y1, z), Vector3(x, y1, -z), Vector3(-x, y1, -z), Color("a9a59d"));','		W.q("dachpl", Vector3(-x, y1, z), Vector3(x, y1, z), Vector3(x, y1, -z), Vector3(-x, y1, -z), Color("a9a59d")); E.box("gladki", Vector3(0, y1, 0), Vector3(b[0] + .4, .9, b[1] + .4), c.darkened(.08)); E.box("gladki", Vector3(0, y1 + .9, 0), Vector3(b[0] * .5, 2.6, b[1] * .45), c.darkened(.2));')
# okrągły wieżowiec
t=zam(t,'func willa(c: Color','''# okrągła wieża z n ścianek
func walec(rr: float, y0: float, y1: float, c: Color, pole: Vector2, szklo: float, n := 18) -> void:
	var k := Color(c.r, c.g, c.b, szklo); var H := Vector3(0, y1 - y0, 0); var p := []
	for i in n: p.append(Vector3(sin(TAU * i / n) * rr, y0, cos(TAU * i / n) * rr))
	for i in n:
		var a: Vector3 = p[i]; var b: Vector3 = p[(i + 1) % n]; var sz := a.distance_to(b)
		for q: Siatka in [W, E]: q.q("wieza", a, b, b + H, a + H, k, Vector2(i * sz, 0), Vector2(sz / maxf(1.0, roundf(sz / pole.x)), pole.y))
	for q: Siatka in [W, E]: q.obrot("gladki", Vector3(0, y1, 0), [[rr + .3, 0], [rr + .3, 1.1], [rr * .55, 1.1], [rr * .55, 3.6], [0, 3.8]], n, c.darkened(.1))
	bryla(Vector3(0, y0, 0), Vector3(rr * 1.75, y1 - y0, rr * 1.75))

func willa(c: Color''')
open(f,'w').write(t)
