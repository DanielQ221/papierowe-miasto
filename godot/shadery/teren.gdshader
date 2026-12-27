shader_type spatial;
#include "res://shadery/kolor.gdshaderinc"
// Ziemia: trawa, piasek, skała, ścieżka. COLOR: piasek, skała, ścieżka, zacienienie
uniform sampler2D t1 : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t2 : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t3 : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D n2 : filter_linear_mipmap, repeat_enable;
uniform sampler2D n3 : filter_linear_mipmap, repeat_enable;
uniform sampler2D szum : filter_linear_mipmap, repeat_enable;
varying vec3 vp;
varying vec3 vn;
void vertex() { vp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; vn = NORMAL; TANGENT = vec3(1., 0., 0.); BINORMAL = vec3(0., 0., -1.); }
void fragment() {
	vec3 s1 = texture(szum, vp.xz * .0052).rgb, s2 = texture(szum, vp.xz * .043).rgb; vec4 k = COLOR;
	vec3 tr = na_lin(texture(t1, vp.xz * .27).rgb, OUTPUT_IS_SRGB); float jt = dot(tr, vec3(.3, .6, .1)) / .21;
	vec3 g = mix(vec3(.075, .135, .026), vec3(.21, .235, .05), clamp(s1.r * 1.5 - .3 + (s2.g - .5) * .5, 0., 1.)) * mix(1., jt, .75);
	vec3 pi = na_lin(texture(t2, vp.xz * .23).rgb, OUTPUT_IS_SRGB) / vec3(.21, .16, .1) * vec3(.66, .545, .37) * (.86 + .28 * s2.r);
	pi *= mix(1., .55, smoothstep(.75, .15, vp.y + (s2.r - .5) * .3));
	vec3 st = abs(vn); vec3 sk = (st.x > st.z ? na_lin(texture(t3, vp.zy * .085).rgb, OUTPUT_IS_SRGB) : na_lin(texture(t3, vp.xy * .085).rgb, OUTPUT_IS_SRGB)) * 1.12; sk = mix(sk, na_lin(texture(t3, vp.xz * .085).rgb, OUTPUT_IS_SRGB), smoothstep(.6, .95, vn.y)) * vec3(1.06, 1., .92);
	vec3 sc = na_lin(texture(t2, vp.xz * .19).rgb, OUTPUT_IS_SRGB) / vec3(.21, .16, .1) * vec3(.3, .22, .14);
	float wp = smoothstep(.35, .65, k.r + (s2.g - .5) * .35), ws = smoothstep(.35, .62, k.g + (s2.r - .5) * .5), wd = smoothstep(.35, .65, k.b + (s2.g - .5) * .4);
	vec3 a = mix(g, sc, wd); a = mix(a, sk, ws); a = mix(a, pi, wp);
	ALBEDO = a * mix(.5, 1., k.a);
	NORMAL_MAP = vec3(mix(mix(vec2(.5) + (tr.rg - .3) * .2, texture(n3, vp.xz * .085).xy, ws), texture(n2, vp.xz * .23).xy, wp), 1.); NORMAL_MAP_DEPTH = 1.;
	ROUGHNESS = mix(.95, .55, wp * smoothstep(.6, .1, vp.y)); SPECULAR = .25;
	ALBEDO = na_srgb(ALBEDO, OUTPUT_IS_SRGB);
}
