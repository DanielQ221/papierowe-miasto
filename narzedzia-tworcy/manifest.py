# Tworzy PROJECT_MANIFEST.json: wersje, zależności i sumy plików. Uruchom w folderze gry: python3 narzedzia-tworcy/manifest.py
import json, hashlib, subprocess, re, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
pliki = [f for f in subprocess.check_output(['git', 'ls-files', '--cached', '--others', '--exclude-standard'], text=True).split('\n') if f and f != 'PROJECT_MANIFEST.json']
suma = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
opis = lambda f: next((l[2:].strip()[:160] for l in open(f, encoding='utf8').read().split('\n')[:6] if l.startswith('//')), '')
g = open('android/app/build.gradle').read(); pc = json.load(open('pc/package.json')); el = re.search(r"(\d+\.\d+\.\d+)", open('pc/buduj.mjs').read()).group(1)
grupy = {}
for f in pliki:
    k = f.split('/')[0] if '/' in f else '(główny)'; d = grupy.setdefault(k, {'pliki': 0, 'bajty': 0}); d['pliki'] += 1; d['bajty'] += os.path.getsize(f)
kod = [f for f in re.findall(r'<script src="([^"]+)"', open('index.html').read())]
M = {
  'nazwa': 'LITTLE CITY: SAN VENTURA', 'wersja': re.search(r"versionName '([^']+)'", g).group(1), 'data': '2026-12-28',
  'repozytorium': 'https://github.com/DanielQ221/papierowe-miasto', 'galaz': 'main',
  'poprzednia_stabilna': {'wersja': '6.4', 'commit': '7aac627'},
  'platformy': {
    'przegladarka': 'WebGL 2, Chrome, Edge, Firefox, Safari', 
    'android': {'id': 'app.wonderdoodle.game', 'versionCode': int(re.search(r'versionCode (\d+)', g).group(1)), 'minSdk': 26, 'targetSdk': 36},
    'windows': {'wersja': pc['version'], 'electron': el, 'instalator': 'NSIS', 'system': 'Windows 10 lub nowszy, 64 bity'}},
  'zaleznosci': {'w_grze': {'three.js': 'r188 (lib/three.min.js, własna paczka z narzedzia-tworcy/three.mjs)', 'peerjs': 'lib/peerjs.min.js, tylko gra razem'}, 'do_budowania': {'android': 'JDK 17+, Android SDK 36, Gradle 8.14', 'windows': 'Node.js 20+, Python 3 z Pillow, makensis, ' + ', '.join(f'{k} {v}' for k, v in pc['devDependencies'].items())}, 'do_testow': 'Node.js, Playwright z Chromium'},
  'poza_repozytorium': ['klucz podpisu aplikacji i hasło (wonderdoodle-klucz-tajny.zip)', 'gotowe pliki APK, AAB i instalator'],
  'dokumenty': [f for f in pliki if f.endswith('.md') and '/' not in f],
  'foldery': grupy, 'razem': {'pliki': len(pliki), 'bajty': sum(d['bajty'] for d in grupy.values())},
  'kolejnosc_skryptow': kod,
  'najwazniejsze_pliki': [{'plik': f, 'opis': opis(f), 'bajty': os.path.getsize(f), 'sha256': suma(f)} for f in ['index.html', 'ekran.css', *[k for k in kod if k in pliki], *sorted(f for f in pliki if f.startswith('akcja/') and f.endswith('.js')), 'android/app/build.gradle', 'pc/main.js', 'pc/preload.js', 'pc/buduj.mjs', 'pc/instalator.nsi'] if os.path.exists(f)],
}
json.dump(M, open('PROJECT_MANIFEST.json', 'w', encoding='utf8'), ensure_ascii=False, indent=2)
print(M['wersja'], M['razem'], len(M['najwazniejsze_pliki']), 'plików z sumami, electron', el)
