shader_type spatial;
#include "res://shadery/kolor.gdshaderinc"
// Ściana wieżowca z siatką okien. UV: metry, UV2: szerokość i wysokość pola, COLOR.rgb: kolor muru, COLOR.a: ile szkła
global uniform float noc;
global uniform vec3 kol_slonca;
varying flat vec2 vs;
varying flat vec4 vc;
float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { vs = max(UV2, vec2(.5)); vc = vec4(pow(COLOR.rgb, vec3(2.2)), COLOR.a); }
void fragment() {
	vec2 q = UV / vs, c = floor(q), f = fract(q), w = fwidth(q) + .0001;
	vec2 sz = vec2(mix(.52, .93, vc.a), mix(.5, .9, vc.a)) * .5;
	vec2 d = abs(f - .5), k = 1. - smoothstep(sz - w * .7, sz + w * .7, d);
	float da = smoothstep(.35, 1.1, max(w.x, w.y)), m = mix(k.x * k.y, sz.x * sz.y * 4., da);
	float r = h2(c + floor(vc.rg * 90.)), r2 = h2(c.yx + 7.3), zal = smoothstep(.25 + .6 * r, .27 + .6 * r, f.y) * step(.55, r2);
	vec3 szk = mix(vec3(.2, .27, .33), vc.rgb * .55 + vec3(.05, .08, .1), .4) * mix(.75 + .5 * r, 1., da);
	szk = mix(szk, vec3(.5, .48, .43), zal * .5 * (1. - da));
	ALBEDO = mix(vc.rgb * (.9 + .12 * step(.12, f.y)), szk, m);
	METALLIC = m * .72; SPECULAR = .6; ROUGHNESS = mix(.78, .09 + .05 * r, m);
	NORMAL.xy += (vec2(r, r2) - .5) * .035 * m * (1. - da); NORMAL = normalize(NORMAL);
	float bi = step(.62, h2(vec2(c.y, floor(c.x / 5.)))), sw = step(1. - .52 * smoothstep(.05, 1., noc), r2 * .7 + bi * .3);
	vec3 cie = mix(vec3(1., .72, .38), vec3(.82, .9, 1.), step(.66, h2(vec2(c.y, 3.))));
	EMISSION = cie * mix(sw, .3 * noc, da) * m * (.45 + .6 * r) * 1.1 * step(.02, noc);
	ALBEDO = na_srgb(ALBEDO, OUTPUT_IS_SRGB); EMISSION = na_srgb(EMISSION, OUTPUT_IS_SRGB);
}
