shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled;
// Krąg światła na ziemi pod latarnią i przed autem
global uniform float noc;
global uniform float mokro;
varying vec3 vk;
void vertex() { vk = COLOR.rgb; }
void fragment() { vec2 p = UV * 2. - 1.; float d = max(0., 1. - dot(p, p)); ALBEDO = vk * d * d * .13 * smoothstep(.1, .8, noc); }
