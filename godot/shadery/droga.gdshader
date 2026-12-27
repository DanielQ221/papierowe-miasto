shader_type spatial;
#include "res://shadery/kolor.gdshaderinc"
// Jezdnia: linie, przejścia i kałuże liczone w metrach. UV: w bok od osi, wzdłuż; UV2: odległość od początku i końca odcinka; COLOR: pół szerokości / 20, rodzaj, pasy na początku, pasy na końcu
uniform sampler2D tk : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D tn : filter_linear_mipmap, repeat_enable;
uniform sampler2D szum : filter_linear_mipmap, repeat_enable;
global uniform float mokro;
global uniform float noc;
varying flat vec4 vc;
varying vec3 vp;
void vertex() { vc = COLOR; vp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; TANGENT = vec3(1., 0., 0.); BINORMAL = vec3(0., 0., -1.); }
float ln(float x, float g, float w) { return 1. - smoothstep(g - w, g + w, abs(x)); }
void fragment() {
	vec2 u = vp.xz * .21; vec3 t = na_lin(texture(tk, u).rgb, OUTPUT_IS_SRGB), n = texture(tn, u).rgb, sz = texture(szum, vp.xz * .013).rgb, s2 = texture(szum, vp.xz * .11).rgb;
	vec3 a = mix(vec3(.115, .115, .12), t * .9, .55) * (.78 + .5 * sz.r);
	float x = UV.x, ax = abs(x), H = vc.r * 20., w = fwidth(UV.x) * .7 + .003, wy = fwidth(UV.y) * .7 + .003, B = min(UV2.x, UV2.y);
	if (vc.g > .1) {
		float pas = vc.g > .5 ? H * .5 : H, sl = abs(mod(ax, pas) - pas * .5);
		a *= 1. - .16 * exp(-pow((sl - .82) * 2.2, 2.)) + .05 * exp(-pow(sl * 1.4, 2.));
		float st = smoothstep(.25, .62, s2.g + .24), bi = 0., zo = 0., pz = max(vc.b * step(UV2.x, 9.), vc.a * step(UV2.y, 9.)), wol = 1. - pz * step(B, 7.1);
		bi = ln(ax - H + .38, .07, w) * wol;
		if (vc.g > .5) { zo = (ln(ax - .16, .065, w)) * wol; bi = max(bi, ln(ax - H * .5, .065, w) * wol * smoothstep(-wy, wy, .17 - abs(fract(UV.y / 9.) - .5))); }
		else if (vc.g > .3) bi = max(bi, ln(ax, .065, w) * wol * smoothstep(-wy, wy, .18 - abs(fract(UV.y / 6.) - .5)));
		else zo = ln(ax - .15, .06, w) * wol;
		if (pz > .5) { float zb = smoothstep(1.2 - wy, 1.2 + wy, B) * (1. - smoothstep(5.2 - wy, 5.2 + wy, B)); bi = max(bi, zb * smoothstep(-w, w, .25 - abs(fract(x) - .5)) * step(ax, H - .5)); bool pr = UV2.x < UV2.y ? x > 0. : x < 0.; if (pr) bi = max(bi, ln(B - 6.6, .22, wy) * step(ax, H - .3)); }
		a = mix(a, vec3(.74, .74, .71) * (.86 + .2 * s2.b), bi * st * .9); a = mix(a, vec3(.78, .46, .05), zo * st * .92);
	}
	float kal = smoothstep(.5, .66, sz.r * .6 + s2.r * .4 + mokro * .3) * mokro;
	ALBEDO = a * (1. - .42 * mokro);
	NORMAL_MAP = vec3(mix(n.xy, vec2(.5), kal), 1.); NORMAL_MAP_DEPTH = .7;
	ROUGHNESS = mix(mix(.86, .42, mokro), .07, kal); SPECULAR = mix(.35, .6, mokro);
	ALBEDO = na_srgb(ALBEDO, OUTPUT_IS_SRGB);
}
