shader_type spatial;
render_mode unshaded, depth_draw_never, shadows_disabled;
#include "res://shadery/kolor.gdshaderinc"
// Świecący napis: R litery, G poświata, B rdzeń rurki. COLOR.rgb: kolor
uniform sampler2D tk : filter_linear_mipmap_anisotropic, repeat_disable;
global uniform float noc;
void fragment() {
	vec3 t = texture(tk, UV).rgb, k = pow(COLOR.rgb, vec3(2.4)); float n = smoothstep(.05, .7, noc), l = smoothstep(.3, .62, t.r);
	vec3 li = mix(k * .92, mix(k * 2.1, vec3(1.3, 1.2, 1.1), t.b * .28), n);
	float po = t.g * t.g * .55 * n; ALBEDO = mix(k * 1.5, li, l); ALPHA = max(l, po);
	ALBEDO = na_srgb(ALBEDO, OUTPUT_IS_SRGB);
}
