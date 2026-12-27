shader_type sky;
uniform vec3 zenit : source_color = vec3(.12, .3, .68);
uniform vec3 hor : source_color = vec3(.6, .75, .9);
uniform vec3 hor2 : source_color = vec3(.55, .7, .9);
uniform vec3 blask : source_color = vec3(1., .8, .5);
uniform vec3 sl = vec3(0., 1., 0.);
uniform float moc = 1.;
uniform float gw = 0.;
uniform float ksiezyc = 0.;
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
void sky() {
	vec3 d = EYEDIR; float y = max(d.y, 0.), s = max(dot(d, sl), 0.), bo = dot(normalize(d.xz + vec2(.0001)), normalize(sl.xz + vec2(.0001))) * .5 + .5;
	vec3 h = mix(hor2, hor, bo * bo); vec3 c = mix(h, zenit, 1. - pow(1. - y, 2.6)); c = mix(c, h, exp(-y * 9.) * .75);
	c += blask * (pow(s, 6.) * .16 + pow(s, 40.) * .35 + pow(s, 400.) * .8) * moc * smoothstep(-.12, .02, d.y);
	if (d.y < 0.) c = mix(h, h * .42, smoothstep(0., -.35, d.y));
	if (!AT_CUBEMAP_PASS) {
		c += blask * smoothstep(.99955, .99985, s) * 9. * moc * step(-.002, d.y) * (1. - ksiezyc);
		if (ksiezyc > .5) c += vec3(.85, .9, 1.) * smoothstep(.9994, .99955, s) * 1.6;
		if (gw > .01 && d.y > .02) { vec3 q = floor(d * 190.); float r = h3(q); if (r > .9962) c += vec3(.8, .88, 1.) * gw * smoothstep(.5, .1, length(fract(d * 190.) - .5)) * (.4 + 1.4 * fract(r * 991.)) * smoothstep(.02, .3, d.y); }
	}
	COLOR = c;
}
