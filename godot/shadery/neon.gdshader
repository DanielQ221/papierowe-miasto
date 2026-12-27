shader_type spatial;
render_mode unshaded;
#include "res://shadery/kolor.gdshaderinc"
// Szyldy i lampy: COLOR.rgb kolor, COLOR.a czy świeci także w dzień
global uniform float noc;
void fragment() { vec3 k = pow(COLOR.rgb, vec3(2.8)); float s = mix(.6 + .5 * COLOR.a, 2.1, smoothstep(.05, .7, noc)); ALBEDO = k * s;
	ALBEDO = na_srgb(ALBEDO, OUTPUT_IS_SRGB);
}
