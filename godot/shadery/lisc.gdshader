shader_type spatial;
render_mode cull_disabled, depth_draw_opaque, specular_disabled;   // połysk dawał na telefonowym silniku czarne liście
#include "res://shadery/kolor.gdshaderinc"
// Liście palm, drzew, krzewów i trawy. COLOR.rgb: odcień, COLOR.a: jak mocno porusza wiatr
uniform sampler2D tk : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform float prog = .42;
uniform float sila = 1.;
global uniform float wiatr;
global uniform vec3 slonce;
varying vec3 vk;
void vertex() {
	vk = pow(COLOR.rgb, vec3(2.2)); vec3 o = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; float f = o.x * .11 + o.z * .13;
	vec3 r = vec3(sin(TIME * 1.1 + f) + .4 * sin(TIME * 2.7 + f * 3. + VERTEX.y), .35 * sin(TIME * 1.9 + f * 2.), cos(TIME * .9 + f * 1.3)) * COLOR.a * wiatr * sila * .16;
	VERTEX += (inverse(MODEL_MATRIX) * vec4(r, 0.)).xyz;
}
void fragment() {
	vec4 t = texture(tk, UV); if (!FRONT_FACING) NORMAL = -NORMAL;
	NORMAL = normalize(NORMAL + (VIEW_MATRIX * vec4(slonce, 0.)).xyz * .45); { float nv = dot(NORMAL, VIEW); if (nv < .15) NORMAL = normalize(NORMAL + VIEW * (.15 - nv)); }
	ALBEDO = min(t.rgb * vk * vec3(1.6, 1.5, 1.2), vec3(.95)); ALPHA = t.a; ALPHA_SCISSOR_THRESHOLD = prog;
	ROUGHNESS = .8; SPECULAR = 0.;
	ALBEDO = na_srgb(ALBEDO, OUTPUT_IS_SRGB);
}
