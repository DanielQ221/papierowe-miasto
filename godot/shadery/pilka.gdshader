shader_type spatial;
#include "res://shadery/kolor.gdshaderinc"
// piłka do koszykówki: pomarańczowa, z czarnymi szwami
void fragment() {
	vec2 u = UV * vec2(4., 2.); float a = min(abs(fract(u.x) - .5), abs(u.y - 1.) * .7); float b = abs(abs(fract(u.x * .5) - .5) - .25 - .06 * sin(UV.y * 3.1416)); float s = min(a, b);
	ALBEDO = na_lin(mix(vec3(.12, .08, .07), vec3(.86, .42, .16), smoothstep(.012, .03, s)), OUTPUT_IS_SRGB); ROUGHNESS = .7;
}
