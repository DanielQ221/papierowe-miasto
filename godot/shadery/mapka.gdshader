shader_type canvas_item;
uniform sampler2D mapa : filter_linear_mipmap;
uniform vec2 srodek = vec2(.5);
uniform float kat = 0.;
uniform float skala = .1;
void fragment() {
	vec2 u = UV * 2. - 1.; float r = length(u); float c = cos(kat), s = sin(kat); vec2 w = mat2(vec2(c, -s), vec2(s, c)) * u * skala;
	COLOR = vec4(texture(mapa, srodek + w).rgb * mix(1., .82, smoothstep(.7, 1., r)), .94 * (1. - smoothstep(.985, 1., r)));
}
