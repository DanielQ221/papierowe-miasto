shader_type spatial;
#include "res://shadery/kolor.gdshaderinc"
// Nadwozie auta. COLOR.rgb: kolor, COLOR.a: 0 reszta, .1 kierunkowskaz, .2 guma, .4 metal, .6 lakier, .8 reflektor, 1 światło stop
uniform vec3 lakier : source_color = vec3(.8, .1, .08);
uniform float hamuje = 0.;
uniform float brudny = 0.;
global uniform float noc;
global uniform float mokro;
varying flat float kod;
varying vec3 vk;
void vertex() { kod = COLOR.a; vk = COLOR.rgb; }
bool jest(float a) { return abs(kod - a) < .05; }
void fragment() {
	ALBEDO = vk; ROUGHNESS = .6; METALLIC = 0.; SPECULAR = .45;
	if (jest(.6)) { ALBEDO = vk * lakier; ROUGHNESS = .32; METALLIC = .28; SPECULAR = .6; CLEARCOAT = 1.; CLEARCOAT_ROUGHNESS = .06; }
	else if (jest(.4)) { ROUGHNESS = .24; METALLIC = .85; ALBEDO = vk * .8; }
	else if (jest(.2)) { ROUGHNESS = .92; }
	else if (jest(.8)) { ROUGHNESS = .15; EMISSION = vec3(1., .93, .78) * noc * 2.6; }
	else if (jest(1.)) { ROUGHNESS = .2; EMISSION = vec3(1., .04, .02) * (noc * .8 + hamuje * 2.6); }
	ALBEDO = na_srgb(ALBEDO, OUTPUT_IS_SRGB); EMISSION = na_srgb(EMISSION, OUTPUT_IS_SRGB);
}
