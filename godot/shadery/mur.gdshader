shader_type spatial;
#include "res://shadery/kolor.gdshaderinc"
// Ściana, dach, bruk: tekstura w metrach razy kolor z wierzchołka
uniform sampler2D tk : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D tn : filter_linear_mipmap, repeat_enable;
uniform vec3 sr = vec3(.5);
uniform float skala = .33;
uniform float sila = 1.;
uniform float kontrast = 1.;
uniform float brud = 1.;
uniform float gladkosc = 0.;
global uniform float mokro;
varying vec3 vk;
varying vec3 vp;
varying float vd;
void vertex() {
	vk = pow(COLOR.rgb, vec3(2.2)); vd = COLOR.a;
	vec3 t = cross(vec3(0., 1., 0.), NORMAL);
	TANGENT = dot(t, t) > .02 ? normalize(t) : vec3(1., 0., 0.);
	BINORMAL = cross(NORMAL, TANGENT);
	vp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz;
}
void fragment() {
	vec2 u = UV * skala;
	vec3 t = na_lin(texture(tk, u).rgb, OUTPUT_IS_SRGB) / sr;
	vec3 n = texture(tn, u).rgb;
	float g = dot(na_lin(texture(tk, u * .137 + .31).rgb, OUTPUT_IS_SRGB) / sr, vec3(.333));
	ALBEDO = vk * mix(vec3(1.), t, kontrast) * mix(1., g, .28 * brud) * mix(.62, 1., vd);
	NORMAL_MAP = vec3(n.xy, 1.);
	NORMAL_MAP_DEPTH = sila;
	ROUGHNESS = clamp(n.b * (1. - gladkosc) - mokro * .35 * max(0., (INV_VIEW_MATRIX * vec4(NORMAL, 0.)).y), .12, 1.);
	SPECULAR = .4;
	AO = vd; AO_LIGHT_AFFECT = .25;
	ALBEDO = na_srgb(ALBEDO, OUTPUT_IS_SRGB);
}
