// Tryb zapasowy (Compatibility) liczy kolory w sRGB, a materiały gry liczą liniowo. Główny tryb nie płaci za to nic: warunek jest stały.
vec3 na_lin(vec3 c, bool s) { return s ? pow(c, vec3(2.2)) : c; }
vec3 na_srgb(vec3 c, bool s) { return s ? pow(max(c, vec3(0.)), vec3(.4545)) : c; }
