shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, shadows_disabled, cull_disabled, world_vertex_coords;
// Odbicie światła na mokrej jezdni. INSTANCE_CUSTOM: miejsce światła i jego siła, COLOR: kolor
global uniform float noc;
global uniform float mokro;
varying flat vec3 kol;
void vertex() {
	vec3 L = INSTANCE_CUSTOM.xyz, C = CAMERA_POSITION_WORLD; float gy = 2.165, c = max(C.y - gy, .2), h = max(L.y - gy, .4); vec2 p = UV * 2. - 1., d = L.xz - C.xz; float D = length(d); vec2 u = d / max(D, .01); float k = c / (c + h);
	vec2 P = C.xz + d * k; float dl = clamp(D * k * .5, .8, 11.), sz = .28 + .02 * D; P += u * p.y * dl + vec2(-u.y, u.x) * p.x * sz;
	VERTEX = vec3(P.x, gy, P.y); kol = pow(COLOR.rgb, vec3(2.2)) * INSTANCE_CUSTOM.w * mokro * noc * smoothstep(95., 45., D); if (C.y < gy) VERTEX = vec3(0.);
}
void fragment() { vec2 p = UV * 2. - 1.; float f = exp(-p.x * p.x * 5.) * pow(max(0., 1. - p.y * p.y), 1.5) * (.75 + .25 * sin(p.y * 21. + TIME * .7)); ALBEDO = kol * f * .55; }
