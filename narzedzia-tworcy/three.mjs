// Buduje lib/three.min.js z pakietu npm „three”: zostają tylko klasy, których używa gra.
// Uruchomienie: npm i three@0.188.0 esbuild (w dowolnym folderze), a potem: node narzedzia-tworcy/three.mjs <ten folder>
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url'; import { createRequire } from 'module';
const T = path.resolve(process.argv[2] || '.'), R = path.resolve(import.meta.dirname, '..'), req = createRequire(path.join(T, 'x.js')), esbuild = req('esbuild'), THREE = await import(pathToFileURL(path.join(T, 'node_modules/three/build/three.module.js')).href);
const pliki = ['.', 'silnik', 'akcja'].flatMap(d => fs.existsSync(path.join(R, d)) ? fs.readdirSync(path.join(R, d)).filter(f => f.endsWith('.js') && f !== 'zasoby-dane.js').map(f => path.join(R, d, f)) : []);
const N = new Set(['REVISION', 'ShaderChunk', 'ShaderLib', 'ColorManagement', 'LinearSRGBColorSpace', 'NoColorSpace']);
for (const f of pliki) for (const m of fs.readFileSync(f, 'utf8').matchAll(/\b(?:TH|T3|THREE)\.([A-Z]\w+)/g)) N.add(m[1]);
const brak = [...N].filter(n => !(n in THREE)); if (brak.length) { console.error('nie ma w three:', brak.join(' ')); process.exit(1); }
const w = await esbuild.build({ stdin: { contents: `export { ${[...N].sort().join(', ')} } from 'three';`, resolveDir: T }, bundle: true, minify: true, format: 'iife', globalName: 'THREE', target: 'chrome85', legalComments: 'none', write: false, banner: { js: `/* three.js r${THREE.REVISION}, licencja MIT, https://threejs.org */` } });
fs.writeFileSync(path.join(R, 'lib/three.min.js'), w.outputFiles[0].contents); console.log('r' + THREE.REVISION, N.size, 'nazw', w.outputFiles[0].contents.length, 'bajtów');
