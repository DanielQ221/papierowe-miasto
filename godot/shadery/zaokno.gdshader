shader_type spatial;
render_mode unshaded, shadows_disabled, fog_disabled;
#include "res://shadery/kolor.gdshaderinc"
// Widok za oknem wnętrza: niebo, domy naprzeciwko i palma, zależnie od pory dnia
global uniform float noc;
uniform float los = 0.;
float h(float n) { return fract(sin(n * 91.7 + los) * 437.5); }
void fragment() {
	vec2 p = vec2(UV.x, 1. - UV.y); vec3 d = mix(vec3(.86, .93, .97), vec3(.32, .6, .9), p.y), n = mix(vec3(.12, .13, .25), vec3(.02, .03, .1), p.y); vec3 k = mix(d, n, noc);
	float i = floor(p.x * 5. + los * 3.), w = .34 + .3 * h(i), f = fract(p.x * 5. + los * 3.);
	if (p.y < w) { vec3 m = mix(vec3(.93, .82, .66), vec3(.86, .6, .48), h(i + 9.)); k = mix(m, m * .1, noc); vec2 o = fract(vec2(f * 3., p.y * 9.)); if (o.x > .3 && o.x < .75 && o.y > .25 && o.y < .75 && p.y > .1) k = mix(vec3(.38, .5, .6), vec3(1., .78, .42) * step(.45, h(i * 7. + floor(f * 3.) + floor(p.y * 9.) * 13.)) + .03, noc); }
	vec2 q = p - vec2(.68, .62); float a = atan(q.y, q.x), r = length(q); float li = smoothstep(.36, .0, r) * step(.35, abs(sin(a * 4.))) * step(r, .32); float pn = step(abs(p.x - .68 + (p.y - .3) * .06), .013) * step(p.y, .62); k = mix(k, mix(vec3(.24, .5, .22), vec3(.02, .05, .03), noc), clamp(li * 2., 0., 1.)); k = mix(k, mix(vec3(.5, .38, .26), vec3(.04), noc), pn);
	if (p.y < .09) k = mix(vec3(.62, .6, .57), vec3(.06, .06, .08), noc);
	ALBEDO = na_srgb(pow(k, vec3(2.2)) * mix(1.15, .8, noc), OUTPUT_IS_SRGB);
}
