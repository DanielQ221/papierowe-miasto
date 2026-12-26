R=__import__('os').environ.get('GRA','../..')+'/'
def ed(f,L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('game.js',[
# cel jazdy: najpierw punkty objazdu
("if (t.rover) { while (p.length < 12) plan(t); if (reached(p[0])) p.shift(); n = p[0]; nx2 = p[3]; }",
 "if (t.obj && t.obj.i >= t.obj.P.length) { if (t.rover) p.splice(0, t.obj.gi); else t.i = t.obj.gi; t.obj = null; }\n    if (t.obj) { const e = t.obj; n = e.P[e.i]; if (Math.hypot(n[0] - t.x, n[1] - t.z) < 1.3) e.i++; nx2 = n; } else if (t.rover) { while (p.length < 12) plan(t); if (reached(p[0])) p.shift(); n = p[0]; nx2 = p[3]; }"),
("let kx = fx, kz = fz; if (t.pass) {","let kx = fx, kz = fz; const obj = t.obj; if (obj) { const e = Math.atan2(n[0] - t.x, n[1] - t.z); kx = Math.sin(e); kz = Math.cos(e); } else if (t.pass) {"),
("const see = (o, w, l, k) => { const a","const see = (o, w, l, k) => { if (obj && obj.O.has(k ? you.car : o) && Math.abs(k ? you.car.v : o.v || 0) < 1) return; const a"),
("(Math.cos(o.h - t.h) > -.3 || o.mad > T && o.v < .5)) {","(Math.cos(o.h - t.h) > -.3 || o.obj || obj || o.mad > T && o.v < .5)) {"),
("if (dy < 110) { for (const o of still2) {","if (dy < 110) { if (!obj) for (const o of still2) {"),
("if (!t.pass && !(t.cof > 0) && t.block > (node ? 9 : 2.6) &&","""// blisko gracza kierowca szuka objazdu, a daleko wystarczy zwykłe wyminięcie
    const wolna = () => !traffic.some(o => o !== t && o.v > 1.5 && Math.hypot(o.x - t.x, o.z - t.z) < 34 && (o.x - t.x) * fx + (o.z - t.z) * fz > -8 && Math.cos(o.h - t.h) < .5) && !foot.some(o => o !== you && Math.hypot(o.x - t.x, o.z - t.z) < 9);
    if (obj) { obj.st = t.v < .3 ? (obj.st || 0) + dt : 0; if (obj.st > 3.5 || (obj.t += dt) > 25) { t.obj = null; t.block = 3; } }
    else if (dy < 58 && t.block > 2.4 && !(t.cof > 0) && T - (t.objT ?? -99) > 2.5 && planT !== T && !(t.mad > T + 2) && !t.wrak) { planT = T; t.objT = T; if (gap < 2.8 && T - (t.cofT ?? -99) > 12) { t.cofT = T; t.cof = 2.8; } else if (wolna()) t.obj = objazd(t, still2); }
    if (dy >= 58 && !obj && !t.pass && !(t.cof > 0) && t.block > 2.6 && !node &&"""),
("    if (t.block > 3.2 && gap < 1.4 && !(t.cof > 0) && !(t.mad > T + 2) && !t.wrak && T - (t.cofT ?? -99) > 7) { t.cofT = T; t.cof = 3.4; }\n",""),
("if (t.pass) top = Math.min(top, 5);","if (t.pass) top = Math.min(top, 5); if (obj) top = Math.min(top, 3.4);"),
("t.h += st * Math.min(1, dt * 6) * (t.v > .05 ? 1 : 0);","t.h += obj ? clamp(st * Math.min(1, dt * 6), -1.7 * dt, 1.7 * dt) * (t.v > .05 ? 1 : 0) : st * Math.min(1, dt * 6) * (t.v > .05 ? 1 : 0);"),
("top = 0, t.cof = 0;","top = 0, t.cof = 0, t.obj = null;"),
("function traffics(dt, W) {","""// objazd wokół tego, co stoi na drodze: punkty, po których przejedzie auto t, i miejsce powrotu na trasę
let planT = -1;
function objazd(t, still2) {
  const Br = Silnik.bryly, p = t.p, L = t.g.userData.len, O = new Set(), B = []; for (const c of ruchome()) { if (c === t || Math.abs(c.x - t.x) > 24 || Math.abs(c.z - t.z) > 24 || Math.abs(c.v || 0) > .8) continue; O.add(c); B.push(Br.z(c)); } if (you.car && Math.abs(you.car.v) < .8) { O.add(you.car); B.push(Br.z(you.car)); }
  const K2 = still2.filter(o => o.h === undefined && Math.abs(o.x - t.x) < 24 && Math.abs(o.z - t.z) < 24), stoi = (x, z, m) => B.some(b => b.r ? Math.hypot(x - b.x, z - b.z) < b.r + m : Br.wsrod(b, [x, z], m)) || K2.some(o => Math.hypot(x - o.x, z - o.z) < o.len + m * .6);
  // cel: pierwszy punkt trasy za przeszkodą
  let gi = -1, G = null, d = 0, X = t.x, Z = t.z; const od = t.rover ? 0 : 1, zapas = L + 1.6; for (let k = od; k < (t.rover ? p.length : 26); k++) { const q = t.rover ? p[k] : p[(t.i + k) % p.length]; d += Math.hypot(q[0] - X, q[1] - Z); X = q[0]; Z = q[1]; if (d > 34) break; if (d > L + 5 && !stoi(X, Z, zapas)) { gi = t.rover ? k : (t.i + k) % p.length; G = q; break; } } if (!G) return null;
  for (const m of [1.75, 1.4, 1.15]) { const P = Silnik.droga.szukaj(t.x, t.z, G[0], G[1], (x, z) => Road.at(x, z).d < 4.7 && !stoi(x, z, m)); if (P && P.length) return { P, i: 0, gi, O, t: 0 }; } return null;
}
function traffics(dt, W) {"""),
])
ed('index.html',[('<script src="silnik/nawierzchnie.js"></script>','<script src="silnik/nawierzchnie.js"></script>\n<script src="silnik/droga.js"></script>')])
