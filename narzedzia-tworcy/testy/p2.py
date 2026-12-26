R=__import__('os').environ.get('GRA','../..')+'/'
def ed(f,L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('story.js',[("beacon.position.set(m.at[0], .1, m.at[1]);","beacon.position.set(m.at[0], .1, m.at[1]); beacon.material.opacity = gr.zBliska(...m.at);")])
ed('city.js',[("beacon.position.set(q[0], World.y(q[0], q[1]) - .2, q[1]);","beacon.position.set(q[0], World.y(q[0], q[1]) - .2, q[1]); beacon.material.opacity = g.zBliska(q[0], q[1]);")])
ed('game.js',[
("widac: (x, z) => {","zBliska: (x, z) => clamp((Math.hypot(x - cam.position.x, z - cam.position.z) - 5) / 11, .1, 1), widac: (x, z) => {"),
# omijanie: patrzymy tam, dokąd auto skręca, a nie prosto w przeszkodę
("const see = (o, w, l, k) => { const a = al(o); if (a > 0 && a < reach + l && sd(o) < w) {","""let kx = fx, kz = fz; if (t.pass) { const e = Math.atan2(n[0] + (t.off || 0) * fz - t.x, n[1] - (t.off || 0) * fx - t.z); kx = Math.sin(e); kz = Math.cos(e); }
    const see = (o, w, l, k) => { const a = (o.x - t.x) * kx + (o.z - t.z) * kz; if (t.pass) w -= .5; if (a > 0 && a < reach + l && Math.abs((o.x - t.x) * kz - (o.z - t.z) * kx) < w) {"""),
("return a > -L - 4 && a < 9 && s < -1 && s > -6; };","return a > -L - 4 && a < 9 && s < 1.9 && s > -6; };"),
])
