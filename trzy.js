// Dopasowanie biblioteki three.js do gry. Biblioteka jest nowa, a barwy i siła świateł w grze zostają takie, jak je ustawiono:
// kolory z gry są zapisane „dla oka”, a przeliczanie na światło i filmowe odwzorowanie robi samo szkło gry (grafika.js).
const zakres = (a, od, ile) => { a.clearUpdateRanges(); if (ile >= 0) a.addUpdateRange(od, ile); a.needsUpdate = true; };
(() => {
  const TH = window.THREE; if (!TH) return; const C = TH.ShaderChunk, zm = (n, a, b) => { if (!C[n].includes(a)) console.warn('trzy.js: brak', n); C[n] = C[n].split(a).join(b); };
  TH.ColorManagement.enabled = false;
  // rampa cieniowania ma osobny ton dla czerwieni, zieleni i błękitu
  zm('gradientmap_pars_fragment', 'vec3( textureLod( gradientMap, coord, 0.0 ).r )', 'textureLod( gradientMap, coord, 0.0 ).rgb');
  // siła świateł bez dzielenia przez pi; lampy w pokojach gasną łagodnie do granicy zasięgu
  for (const n of ['toon', 'lambert']) zm(`lights_${n}_pars_fragment`, 'BRDF_Lambert( material.diffuseColor )', 'material.diffuseColor');
  zm('lights_pars_begin', 'float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );', 'if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) return pow( saturate( 1.0 - lightDistance / cutoffDistance ), decayExponent );\n\tfloat distanceFalloff = 1.0;');
  // ostatni krok szkła zapisany wprost, bo gra dokłada w tym miejscu odbicia i połysk
  for (const n of ['toon', 'lambert']) TH.ShaderLib[n].fragmentShader = TH.ShaderLib[n].fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor = vec4( outgoingLight, diffuseColor.a );');
  // widoczność liczy się z kuli modelu; liczenie jej z każdego punktu ruszającej się postaci zatrzymywałoby grę
  const kula = o => { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere; }, K = new TH.Sphere();
  TH.Frustum.prototype.intersectsObject = function (o) { return this.intersectsSphere(K.copy(kula(o)).applyMatrix4(o.matrixWorld)); };
  for (const n of ['SkinnedMesh', 'InstancedMesh']) TH[n].prototype.computeBoundingSphere = function () { this.boundingSphere = kula(this); };
})();
