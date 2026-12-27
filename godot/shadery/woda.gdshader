shader_type spatial;
render_mode specular_schlick_ggx;
// Morze: kolor z głębokości dna (mapa wysokości), piana przy brzegu, drobne fale
uniform sampler2D dno : filter_linear, repeat_disable;
uniform sampler2D fale : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D szum : filter_linear_mipmap, repeat_enable;
uniform sampler2D pias : source_color, filter_linear_mipmap, repeat_enable;
uniform float poziom = 0.;
uniform vec4 zakres = vec4(-900., -900., 1800., 1200.);
global uniform vec3 kol_nieba;
global uniform vec3 kol_slonca;
global uniform vec3 slonce;
global uniform float noc;
varying vec3 vp;
void vertex() { vp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; TANGENT = vec3(1., 0., 0.); BINORMAL = vec3(0., 0., -1.); }
void fragment() {
	vec2 p = vp.xz; float od = length(vp - CAMERA_POSITION_WORLD);
	vec2 u = (p - zakres.xy) / zakres.zw; vec2 br = smoothstep(vec2(0.), vec2(.02), u) * smoothstep(vec2(0.), vec2(.02), 1. - u);
	float gl = mix(14., poziom - texture(dno, u).r, br.x * br.y);
	vec2 a = texture(fale, p * .11 + TIME * vec2(.021, .016)).xy - .5, b = texture(fale, p.yx * .037 - TIME * vec2(.009, .013)).xy - .5, c = texture(fale, p * .009 + TIME * vec2(.003, -.002)).xy - .5;
	vec2 n = a * .55 + b * .85 + c * .9; float dal = smoothstep(30., 500., od);
	float fala = sin(TIME * .7 + texture(szum, p * .01).r * 7.) * .5 + .5, g2 = gl - fala * .16 + n.x * .12;
	vec3 pi = texture(pias, (p + n * 3.) * .23).rgb / vec3(.21, .16, .1) * vec3(.34, .26, .16);
	vec3 pl = vec3(.015, .33, .34), gle = vec3(.004, .075, .13); float t1 = 1. - exp(-max(g2, 0.) * .95), t2 = 1. - exp(-max(gl - .8, 0.) * .27);
	vec3 k = mix(pi, pl, t1); k = mix(k, gle, t2);
	float s = texture(szum, p * .16 + n * .3 + TIME * .012).g, pn = smoothstep(.34, .0, g2) * smoothstep(.36, .6, s + .16 * smoothstep(.2, 0., g2)), li = smoothstep(.11, 0., abs(g2 - .5 - .5 * fala)) * smoothstep(.45, .62, s) * .75;
	float pia = clamp(pn + li, 0., 1.) * step(gl, 3.);
	ALBEDO = mix(k * .85, vec3(.86, .9, .9), pia);
	NORMAL_MAP = vec3(.5 + n * mix(1., .55, dal), 1.); NORMAL_MAP_DEPTH = mix(.5, .16, dal);
	ROUGHNESS = mix(mix(.1, .3, dal), .8, pia); SPECULAR = .75; METALLIC = 0.;
}
