// Buduje wersję na komputer: node buduj.mjs [win|linux] [katalog wyjściowy]
// Potrzebne: node 20+, unzip, zip, python3 z PIL (ikona) i makensis (instalator dla Windows).
import fs from 'fs'; import path from 'path'; import { execFileSync as ex } from 'child_process'; import { createHash } from 'crypto'; import { fileURLToPath } from 'url';
const TU = path.dirname(fileURLToPath(import.meta.url)), REPO = path.join(TU, '..'), CEL = process.argv[2] || 'win', WYJ = path.resolve(process.argv[3] || path.join(TU, 'gotowe')), ROB = path.join(TU, 'build'), PK = JSON.parse(fs.readFileSync(path.join(TU, 'package.json')));
const ELECTRON = '45.8.2', SUMY = { win: '995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3', linux: 'fac4e412c83c71d4fe78c098aba46486db84e76e7511bce28dfe914ee2c737a3' }, PLAT = CEL === 'win' ? 'win32-x64' : 'linux-x64';
const licz = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
fs.mkdirSync(ROB, { recursive: true }); fs.mkdirSync(WYJ, { recursive: true });

// 1. silnik okna (Electron), sprawdzany sumą kontrolną
const zip = path.join(ROB, `electron-v${ELECTRON}-${PLAT}.zip`); if (!fs.existsSync(zip)) ex('curl', ['-sSfL', '-o', zip, `https://github.com/electron/electron/releases/download/v${ELECTRON}/electron-v${ELECTRON}-${PLAT}.zip`], { stdio: 'inherit' });
if (licz(zip) !== SUMY[CEL]) throw Error('Pobrany Electron ma inną sumę kontrolną niż powinien.');
const P = path.join(ROB, CEL === 'win' ? 'Wonderdoodle' : 'Wonderdoodle-linux'); fs.rmSync(P, { recursive: true, force: true }); fs.mkdirSync(P); ex('unzip', ['-q', zip, '-d', P]);
fs.rmSync(path.join(P, 'resources', 'default_app.asar'), { force: true }); const LOC = path.join(P, 'locales'); for (const f of fs.readdirSync(LOC)) if (!/^(pl|en-US)\./.test(f)) fs.rmSync(path.join(LOC, f));

// 2. te same pliki gry co na stronie i w telefonie
const A = path.join(P, 'resources', 'app'), G = path.join(A, 'gra'); fs.mkdirSync(G, { recursive: true });
for (const f of ['main.js', 'preload.js']) fs.copyFileSync(path.join(TU, f), path.join(A, f)); fs.writeFileSync(path.join(A, 'package.json'), JSON.stringify({ name: PK.name, productName: PK.productName, version: PK.version, main: PK.main, description: PK.description }));
for (const f of fs.readdirSync(REPO)) if (f === 'index.html' || f === 'manifest.webmanifest' || /\.(js|css)$/.test(f)) fs.copyFileSync(path.join(REPO, f), path.join(G, f));
for (const d of ['tex', 'glosy', 'silnik', 'lib', 'akcja', 'ikony', 'ventura', 'goscie', 'muzyka', 'intro']) fs.cpSync(path.join(REPO, d), path.join(G, d), { recursive: true });

// 3. ikona i nazwa programu
const ICO = path.join(ROB, 'ikona.ico'); ex('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGBA").save(sys.argv[2],sizes=[(s,s) for s in (16,24,32,48,64,128,256)])', path.join(REPO, 'ikony', 'ikona-512.png'), ICO]);
if (CEL !== 'win') { fs.renameSync(path.join(P, 'electron'), path.join(P, 'wonderdoodle')); console.log('gotowe ' + P); process.exit(0); }
const R = await import('resedit'), exe = R.NtExecutable.from(fs.readFileSync(path.join(P, 'electron.exe'))), res = R.NtExecutableResource.from(exe), ik = R.Data.IconFile.from(fs.readFileSync(ICO));
for (const g of R.Resource.IconGroupEntry.fromEntries(res.entries)) R.Resource.IconGroupEntry.replaceIconsForResource(res.entries, g.id, g.lang, ik.icons.map(i => i.data));
const vi = R.Resource.VersionInfo.fromEntries(res.entries)[0], [a, b, c] = PK.version.split('.').map(Number); vi.setFileVersion(a, b, c, 0, 1033); vi.setProductVersion(a, b, c, 0, 1033);
vi.setStringValues({ lang: 1033, codepage: 1200 }, { ProductName: PK.productName, FileDescription: PK.productName, CompanyName: PK.productName, LegalCopyright: PK.productName, OriginalFilename: 'Wonderdoodle.exe', InternalName: PK.productName }); vi.outputToResourceEntries(res.entries); res.outputResource(exe);
fs.writeFileSync(path.join(P, 'Wonderdoodle.exe'), Buffer.from(exe.generate())); fs.rmSync(path.join(P, 'electron.exe'));

// 4. listy plików dla instalatora, i sam instalator
const D = [''], F = []; (function idz(d) { for (const e of fs.readdirSync(path.join(P, d), { withFileTypes: true })) { const q = d ? d + '/' + e.name : e.name; if (e.isDirectory()) { D.push(q); idz(q); } else F.push(q); } })('');
const w = s => s.replace(/\//g, '\\').replace(/\$/g, '$$$$'), dir = q => q.includes('/') ? q.slice(0, q.lastIndexOf('/')) : '';
let I = '', ost = null; for (const q of [...F].sort((x, y) => dir(x) < dir(y) ? -1 : dir(x) > dir(y) ? 1 : 0)) { if (dir(q) !== ost) { ost = dir(q); I += `SetOutPath "$INSTDIR${ost ? '\\' + w(ost) : ''}"\n`; } I += `File "${path.join(P, q).replace(/\$/g, '$$$$')}"\n`; }
fs.writeFileSync(path.join(ROB, 'instaluj.nsh'), I); fs.writeFileSync(path.join(ROB, 'usun.nsh'), F.map(q => `Delete "$INSTDIR\\${w(q)}"\n`).join('') + D.slice(1).sort((x, y) => y.length - x.length).map(q => `RMDir "$INSTDIR\\${w(q)}"\n`).join(''));
const INST = path.join(WYJ, `LittleCity-${PK.version.replace(/\.0$/, '')}-instalator.exe`); ex('makensis', ['-V2', '-INPUTCHARSET', 'UTF8', `-DWERSJA=${PK.version}`, `-DWYJSCIE=${INST}`, `-DIKONA=${ICO}`, `-DLISTA=${ROB}`, path.join(TU, 'instalator.nsi')], { stdio: 'inherit' });
console.log(`plików ${F.length}, instalator ${(fs.statSync(INST).size / 1e6).toFixed(1)} MB ${licz(INST)}`);
