shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, fog_disabled, shadows_disabled, blend_mix;
uniform sampler2D szum : filter_linear_mipmap, repeat_enable;
uniform vec3 jasne : source_color = vec3(1.);
uniform vec3 ciemne : source_color = vec3(.6, .66, .75);
uniform vec3 blask : source_color = vec3(1., .8, .5);
uniform vec3 sl = vec3(0., 1., 0.);
uniform float ile = .5;
uniform float kryje = .95;
varying vec3 vd;
void vertex() { vd = VERTEX; }
float gest(vec2 u, float t) { vec4 a = textureLod(szum, u + vec2(t, t * .3), 0.), b = textureLod(szum, u * 3.1 - vec2(t * .6, 0.), 0.); return a.r * .72 + a.a * .16 + b.g * .2; }
void fragment() {
	vec3 d = normalize(vd); if (d.y < .012) discard; float t = TIME * .0009; vec2 u = d.xz / (d.y + .16) * .13; vec2 sd = normalize(sl.xz + vec2(.001)) * .02 * (1.1 - sl.y);
	float pr = 1. - ile * .72, g = gest(u, t), al = smoothstep(pr, pr + .13, g), g2 = gest(u + sd, t), g3 = gest(u + sd * 2.6, t);
	float cie = clamp((g - pr) * 2.2 + (g2 - pr) * 1.5 + (g3 - pr) * 1.2, 0., 1.); float s = max(dot(d, sl), 0.);
	vec3 k = mix(jasne, ciemne, smoothstep(.05, .95, cie)); k += blask * (pow(s, 5.) * .45 + pow(s, 60.) * 1.2) * (1. - cie * .8);
	float w2 = textureLod(szum, d.xz / (d.y + .3) * vec2(.05, .16) + t * .5, 0.).g; float pierz = smoothstep(.45, .95, w2) * .26 * (1. - al);
	ALBEDO = mix(jasne, k, step(.001, al)); ALPHA = clamp(al * kryje + pierz, 0., 1.) * smoothstep(.012, .14, d.y);
}
