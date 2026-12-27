shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled;
#include "res://shadery/kolor.gdshaderinc"
// Świecący pierścień miejsca, w którym można coś zrobić. Kolor z instancji albo z materiału.
uniform vec4 kol : source_color = vec4(1.);
varying vec3 vk;
void vertex() { vk = COLOR.rgb; }
void fragment() {
	float y = 1. - UV.y; float a = pow(clamp(1. - y, 0., 1.), 1.7) * (.55 + .25 * sin(TIME * 2.4 + y * 5.)); a += smoothstep(.05, .0, abs(y - fract(TIME * .35))) * .3 * (1. - y);
	ALBEDO = na_srgb(vk * kol.rgb * a, OUTPUT_IS_SRGB);
}
