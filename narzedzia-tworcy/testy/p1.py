import re
f=__import__('os').environ.get('GRA','../..')+'/game.js';s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""if (!Life.inside && !(you.y > 2)) see(you, you.car ? 2.4 : 1.9, you.car ? you.car.g.userData.len : .5, 'ty'); for (const o of traffic) if (o !== t && Math.abs(o.x - t.x) < 44 && Math.abs(o.z - t.z) < 44 && (Math.cos(o.h - t.h) > -.3 || o.mad > T && o.v < .5)) see(o, 2, o.g.userData.len);""",
"""// obrys widziany z auta t: pojazd stojący w poprzek zajmuje więcej drogi niż stojący wzdłuż
    const obrys = (o, l, w = .95) => { const s = Math.abs(Math.sin(o.h - t.h)), c = Math.abs(Math.cos(o.h - t.h)); return [s * l + c * w, c * l + s * w]; };
    if (!Life.inside && !(you.y > 2)) { if (you.car) { const [w, l] = obrys(you.car, you.car.g.userData.len); see(you, w + 1.45, l, 'ty'); } else see(you, 1.9, .5, 'ty'); } for (const o of traffic) if (o !== t && Math.abs(o.x - t.x) < 44 && Math.abs(o.z - t.z) < 44 && (Math.cos(o.h - t.h) > -.3 || o.mad > T && o.v < .5)) { const stoi = o.mad > T && Math.abs(o.v) < .5, [w, l] = stoi ? obrys(o, o.g.userData.len) : [.95, o.g.userData.len]; see(o, w + 1.05, l); }""")
r("map(o => ({ x: o.x, z: o.z, len: o.r, stat: 1 }))","map(o => ({ x: o.x, z: o.z, len: o.r, h: o.h, stat: 1 }))")
r("if (dy < 110) { for (const o of still2) see(o, 2.2, o.len);","if (dy < 110) { for (const o of still2) { if (o.h === undefined) see(o, 2.2, o.len); else { const [w, l] = obrys(o, o.len); see(o, w + 1.25, l); } }")
# blokada: po chwili kierowca cofa i omija, także przy skrzyżowaniu
r("if (!t.pass && t.block > 2.6 && !node &&","if (!t.pass && !(t.cof > 0) && t.block > (node ? 9 : 2.6) &&")
r("|| t.pt > 14 || node) t.pass = 0; }","|| t.pt > 14 || node && t.pt > 5) t.pass = 0; }\n    // stoi zderzak w zderzak: najpierw kawałek w tył, jeśli z tyłu jest miejsce\n    if (t.block > 3.2 && gap < 1.4 && !(t.cof > 0) && !(t.mad > T + 2) && !t.wrak && T - (t.cofT ?? -99) > 7) { t.cofT = T; t.cof = 3.4; }\n    if (t.cof > 0) { const z2 = o => { const a = al(o); return a < 0 && a > -L - 3.4 - (o.g ? o.g.userData.len || 1 : o.len || .5) && sd(o) < 1.9; }; if (traffic.some(o => o !== t && z2(o)) || foot.some(z2) || still2.some(z2) || !you.car && z2(you) || you.car && by !== 'ty' && z2(you.car)) t.cof = 0; }")
r("if (t.mad > T + 2 || t.wrak) top = 0;","if (t.mad > T + 2 || t.wrak) top = 0, t.cof = 0;")
r("if (gap < 1.2) t.v = Math.max(0, t.v - 9 * dt);","if (gap < 1.2) t.v = Math.max(0, t.v - 9 * dt); if (t.cof > 0) { t.v = Math.max(-1.7, Math.min(0, v0) - 1.6 * dt); t.cof += t.v * dt; if (t.cof <= 0) t.v = 0; }")
r("u.held = t.v < .4;","u.held = Math.abs(t.v) < .4;")
# kamera nad wysokim pojazdem
r("""if (e > wz) wz = e; } } you.wz =""","""if (e > wz) wz = e; } }
  // autobus albo ciężarówka między kamerą a graczem: patrzymy ponad dachem
  if (started) { const c0 = Math.cos(pt), s0 = Math.tan(pt), ks = -Math.sin(yaw), kc = -Math.cos(yaw), Br = Silnik.bryly; for (const c of ruchome()) { if (c === cr || Math.abs(c.x - you.x) > want + 7 || Math.abs(c.z - you.z) > want + 7) continue; const b = Br.z(c); if (b.r || b.y1 < ty - .2 || b.y1 - b.y0 > 9) continue; for (let q = 1.2; q < want * c0 + 1; q += .8) if (Br.wsrod(b, [you.x + ks * q, you.z + kc * q], .7)) { if (ty + s0 * q < b.y1 + .5) wz = Math.max(wz, Math.min(1.12, Math.atan2(b.y1 + .7 - ty, q))); break; } } }
  you.wz =""")
open(f,'w').write(s)
f=__import__('os').environ.get('GRA','../..')+'/models.js';s=open(f).read()
r("if (gl < 4.5) k = max(k, smoothstep(4.5, 3., gl));","float bl = clamp(uOko.w * .72, 4.5, 8.); if (gl < bl) k = max(k, smoothstep(bl, bl * .68, gl));")
open(f,'w').write(s)
