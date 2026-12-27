shader_type spatial;
#include "res://shadery/kolor.gdshaderinc"
// Okno albo witryna. UV: metry od lewego dolnego rogu, UV2: wymiary, COLOR: los, rodzaj (0 okno, .5 witryna, 1 drzwi), szansa na światło, jasność ramy
global uniform float noc;
varying flat vec4 vc;
varying flat vec2 vs;
void vertex() { vc = COLOR; vs = UV2.x < .01 ? vec2(4., 4.2) : UV2; }
float ram(vec2 p, vec2 s, float g, vec2 w) { vec2 d = min(p, s - p); vec2 k = smoothstep(vec2(g) - w, vec2(g) + w, d); return 1. - k.x * k.y; }
float slup(float x, float g, float w) { return 1. - smoothstep(g - w, g + w, abs(x)); }
void fragment() {
	vec2 p = UV, w = fwidth(UV) * .7 + .002;
	bool wit = vc.g > .3 && vc.g < .7, drz = vc.g > .7;
	float r1 = fract(vc.r * 7.31), r2 = fract(vc.r * 13.7), r3 = fract(vc.r * 29.3);
	float g = wit ? .06 : .055, f = ram(p, vs, g, w);
	if (!wit && vs.x > .85) f = max(f, slup(p.x - vs.x * .5, .028, w.x));
	if (!wit && vs.y > 1.3) f = max(f, slup(p.y - vs.y * .68, .024, w.y));
	if (wit) { float k = max(1., floor(vs.x / 1.9 + .3)); float q = vs.x / k; f = max(f, slup(mod(p.x + q * .5, q) - q * .5, .035, w.x)); f = max(f, slup(p.y - vs.y * .8, .03, w.y)); }
	// wnętrze: zasłony, półki, sufit
	vec3 wn = mix(vec3(.05, .06, .075), vec3(.13, .12, .11), p.y / vs.y);
	float zas = 0.;
	if (!wit && !drz) { float sz = vs.x * (.1 + .2 * r1); zas = max(1. - smoothstep(sz - .02, sz + .02, p.x), smoothstep(vs.x - sz - .02, vs.x - sz + .02, p.x)); if (r2 > .72) zas = max(zas, smoothstep(vs.y * (.35 + .5 * r3), vs.y * (.35 + .5 * r3) + .02, p.y)); }
	vec3 kz = mix(vec3(.62, .57, .48), mix(vec3(.55, .3, .25), vec3(.35, .45, .5), r3), step(.6, r1)) * (.8 + .2 * sin(p.x * 46.));
	wn = mix(wn, kz * .5, zas);
	float gl = 0.;
	if (wit) {   // wnętrze sklepu liczone z kierunku patrzenia: prawdziwa głębia bez dodatkowych brył
		vec3 up = (VIEW_MATRIX * vec4(0., 1., 0., 0.)).xyz, pr = normalize(cross(up, NORMAL)); vec3 d = vec3(-dot(VIEW, pr), -dot(VIEW, up), max(dot(VIEW, NORMAL), .04));
		const float D = 3.4; float tz = D / d.z, tx = ((d.x > 0. ? vs.x + .5 : -.5) - p.x) / (abs(d.x) < 1e-3 ? 1e-3 : d.x), ty = ((d.y > 0. ? vs.y + .15 : -.45) - p.y) / (abs(d.y) < 1e-3 ? 1e-3 : d.y); float t = min(tz, min(tx, ty)); vec3 q = vec3(p, 0.) + d * t; gl = clamp(q.z / D, 0., 1.);
		vec3 sc = mix(vec3(.62, .52, .4), mix(vec3(.36, .5, .5), vec3(.62, .4, .36), r3), step(.45, r1));
		if (t == ty) wn = d.y > 0. ? vec3(.55, .53, .5) + .9 * step(.8, sin(q.z * 4.5)) : vec3(.3, .19, .11) * (.85 + .15 * step(.5, fract(q.x * 3.)));
		else {
			float u = t == tz ? q.x : q.z; float pk = q.y / .62, k = floor(pk), fy = fract(pk), ku = floor(u / .27 + k * 3.), los = fract(sin(ku * 12.9 + k * 78.2 + r1 * 40.) * 437.5); wn = sc * (.7 + .1 * sin(q.y * 9.));
			if (r2 < .42) { if (q.y < vs.y * .74 && fract(u / 2.2 + r2) < .8) { wn *= .5; if (fy < .09) wn = vec3(.42, .27, .15); else if (fy < .32 + .5 * los && abs(fract(u / .27 + k * 3.) - .5) < .4) wn = mix(vec3(.6, .5, .4), .5 + .4 * cos(6.28 * (vec3(.0, .28, .55) + los * 1.7)), .35) * .75; } }
			else if (r2 < .72) { vec2 z = vec2(fract(u / 1.3 + r1) - .5, (q.y - vs.y * .5) / 1.1); float l2 = fract(sin(floor(u / 1.3 + r1) * 17.3 + r1 * 90.) * 97.1); if (abs(z.x) < .33 && abs(z.y) < .5) wn = abs(z.x) < .28 && abs(z.y) < .43 ? mix(sc, .45 + .4 * cos(6.28 * (vec3(.05, .3, .5) + l2 + z.y * .4)), .6) * .85 : vec3(.16, .11, .08); if (q.y < .8) wn = vec3(.34, .2, .12); }
			else { wn *= .75; if (q.y < .95) wn = vec3(.3, .17, .1) * (.8 + .3 * step(.5, fract(u / .5))); vec2 z = vec2((fract(u / 1.1) - .5) * 1.1, q.y - vs.y * .72); wn += vec3(1.5, 1.05, .55) * (step(length(z), .15) + .25 * exp(-dot(z, z) * 7.)); }
		}
		wn *= mix(1., .5, gl) * .34;
	}
	vec3 rama = mix(vec3(.9, .89, .86), vec3(.09, .1, .11), step(vc.a, .5));
	ALBEDO = mix(wn + vec3(.1, .14, .17) * (wit ? .25 : 1.), rama, f);
	float szk = 1. - f;
	METALLIC = szk * (wit ? .25 : .5); SPECULAR = .8; ROUGHNESS = mix(.6, .06, szk);
	NORMAL.xy += (vec2(r1, r2) - .5) * .03 * szk; NORMAL = normalize(NORMAL);
	float sw = step(1. - vc.b * smoothstep(.02, .9, noc), r2) ;
	vec3 cie = mix(vec3(1., .62, .26), vec3(1., .84, .58), r3); if (r1 > .9) cie = vec3(.55, .72, 1.);
	vec3 em = cie * (wit ? 1.15 : .7 + .5 * r1) * mix(1., .5, zas) * (.55 + .6 * p.y / vs.y);
	if (wit) em = mix(vec3(1.), cie, .55) * wn * 5.2;
	EMISSION = em * sw * szk * .62;
	ALBEDO = na_srgb(ALBEDO, OUTPUT_IS_SRGB); EMISSION = na_srgb(EMISSION, OUTPUT_IS_SRGB);
}
