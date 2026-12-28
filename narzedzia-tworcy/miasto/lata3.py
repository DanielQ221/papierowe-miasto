import sys
G=sys.argv[1]; f=G+'/narzedzia/piecz.gd'; t=open(f).read()
def z(a,b,n=1):
    global t
    c=t.count(a)
    if c!=n: raise SystemExit(f'lata3 ({c}) {a[:100]}')
    t=t.replace(a,b)
z('		if d.has("prosta"): y.fill(Y)\n','''		if d.has("prosta"): y.fill(Y)
		else:
			# łagodne podjazdy: na obwodnicy najwyżej 6 procent, na drogach w górach 13; nadmiar wzniesienia to wykop, a dołu nasyp
			var sm: float = .06 if d.has("pasy") else .13; var m := PackedFloat32Array([0.0])
			for i in range(1, n): m.append(m[i - 1] + Vector2(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z).length())
			for i in n: y[i] = minf(y[i], Y + sm * minf(m[i], m[n - 1] - m[i]))
			var lo := y.duplicate(); var hi := y.duplicate()
			for i in range(1, n): var s := sm * (m[i] - m[i - 1]); lo[i] = minf(lo[i], lo[i - 1] + s); hi[i] = maxf(hi[i], hi[i - 1] - s)
			for i in range(n - 2, -1, -1): var s := sm * (m[i + 1] - m[i]); lo[i] = minf(lo[i], lo[i + 1] + s); hi[i] = maxf(hi[i], hi[i + 1] - s)
			for i in n: y[i] = (lo[i] * 2 + hi[i]) / 3
			for pow_ in 14:
				var w := y.duplicate()
				for i in range(1, n - 1): w[i] = (y[i - 1] + y[i] * 2 + y[i + 1]) * .25
				y = w
''')
z('Vector2(-196, -900), Vector2(-168, -976), Vector2(-96, -1024), Vector2(0, -1022), Vector2(76, -980), Vector2(140, -926)','Vector2(-190, -896), Vector2(-160, -962), Vector2(-96, -1000), Vector2(-10, -1002), Vector2(72, -970), Vector2(140, -922)')
open(f,'w').write(t)
f=G+'/skrypty/teren.gd'; t=open(f).read()
z('	return lerpf(r[1] - .16, l, smoothstep(r[2] + 2.2, r[2] + 17.0, r[0]))','	return lerpf(r[1] - .16, l, smoothstep(r[2] + 2.2, r[2] + 2.2 + clampf(absf(l - r[1]) * 1.5, 14.8, 25.0), r[0]))')
open(f,'w').write(t)
