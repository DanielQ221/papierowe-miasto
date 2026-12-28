// LITTLE CITY: SAN VENTURA na komputer: okno z grą. Gra leży w katalogu obok (gra/) i działa bez internetu.
const { app, BrowserWindow, protocol, net, Menu, ipcMain, session, shell } = require('electron');
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const GRA = path.join(__dirname, 'gra'), ADRES = 'wonderdoodle://gra/index.html';

// mocna karta graficzna na laptopach z dwiema i dźwięk od razu po starcie
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
// własny adres, stały dla wszystkich wersji: dzięki temu zapisy gry zostają po aktualizacji
protocol.registerSchemesAsPrivileged([{ scheme: 'wonderdoodle', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

// zapisy z wcześniejszych wersji leżą w katalogu o starej nazwie gry, więc on się nie zmienia (chyba że ktoś poda własny katalog)
if (!app.commandLine.hasSwitch('user-data-dir')) app.setPath('userData', path.join(app.getPath('appData'), 'Wonderdoodle'));

const PLIK = () => path.join(app.getPath('userData'), 'okno.json');
const czytaj = () => { try { return JSON.parse(fs.readFileSync(PLIK(), 'utf8')); } catch { return {}; } };
let okno = null;

// własna muzyka gracza do radia w autach: zwykły folder w bibliotece Muzyka
const MUZYKA = () => { const f = path.join(app.getPath('music'), 'Little City - moja muzyka'); try { fs.mkdirSync(f, { recursive: true }); } catch {} return f; }, MUZ = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac)$/i;
function utwory(d = MUZYKA(), pod = '', g = 0) { const L = []; let p = []; try { p = fs.readdirSync(path.join(d, pod), { withFileTypes: true }); } catch {} for (const q of p) { const n = pod ? pod + '/' + q.name : q.name; if (q.isDirectory() && g < 3) L.push(...utwory(d, n, g + 1)); else if (q.isFile() && MUZ.test(q.name)) L.push(n); } return L.slice(0, 400); }

function otworz() {
  const o = { pelny: true, w: 1280, h: 720, ...czytaj() };
  okno = new BrowserWindow({
    width: Math.max(800, o.w), height: Math.max(450, o.h), minWidth: 640, minHeight: 360, fullscreen: !!o.pelny, title: 'LITTLE CITY: SAN VENTURA', backgroundColor: '#fffaf0', autoHideMenuBar: true, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, backgroundThrottling: true }
  });
  const pokaz = () => { if (okno && !okno.isVisible()) okno.show(); }; okno.once('ready-to-show', pokaz); setTimeout(pokaz, 5000); // okno pojawia się także wtedy, gdy karta graficzna długo się budzi
  okno.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && (k.key === 'F11' || k.key === 'Enter' && k.alt)) { e.preventDefault(); okno.setFullScreen(!okno.isFullScreen()); } });
  // gra niczego nie otwiera na zewnątrz
  okno.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  okno.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('wonderdoodle://gra/')) e.preventDefault(); });
  // najpierw okno znika (gra sama się wtedy zapisuje), a dopiero potem program się kończy
  let koniec = 0;
  okno.on('close', e => { if (koniec) return; koniec = 1; e.preventDefault(); try { const [w, h] = okno.isFullScreen() ? [o.w, o.h] : okno.getSize(); fs.writeFileSync(PLIK(), JSON.stringify({ pelny: okno.isFullScreen(), w, h })); } catch {} okno.hide(); setTimeout(() => { try { okno.webContents.session.flushStorageData(); } catch {} setTimeout(() => okno && okno.destroy(), 250); }, 450); });
  okno.on('closed', () => { okno = null; });
  okno.loadURL(ADRES);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (okno) { if (okno.isMinimized()) okno.restore(); okno.focus(); } });
  ipcMain.on('zamknij', () => okno && okno.close());
  ipcMain.handle('muzyka', () => utwory()); ipcMain.on('folder', () => shell.openPath(MUZYKA()));
  ipcMain.on('pelny', () => okno && okno.setFullScreen(!okno.isFullScreen()));
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    protocol.handle('wonderdoodle', async q => {
      const u = new URL(q.url); if (u.host === 'gra' && u.pathname.startsWith('/moja-muzyka/')) { const d = MUZYKA(), f = path.normalize(path.join(d, decodeURIComponent(u.pathname.slice(13)))); return f.startsWith(d + path.sep) && MUZ.test(f) && fs.existsSync(f) ? net.fetch(pathToFileURL(f).toString()) : new Response('', { status: 404 }); }
      const p = path.normalize(path.join(GRA, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)));
      if (u.host !== 'gra' || p !== GRA && !p.startsWith(GRA + path.sep) || !fs.existsSync(p)) return new Response('', { status: 404 });
      return net.fetch(pathToFileURL(p).toString());
    });
    session.defaultSession.setSpellCheckerDictionaryDownloadURL('http://127.0.0.1:9/'); session.defaultSession.setSpellCheckerLanguages([]); session.defaultSession.setSpellCheckerEnabled(false); // żadnego pobierania słownika
    // z internetu korzysta tylko „Gra razem”: łączy graczy przez publiczny serwer PeerJS; wszystko inne jest zablokowane
    session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (q, dalej) => { let ok = false; try { const u = new URL(q.url); ok = u.host === '0.peerjs.com' && /^(https|wss):$/.test(u.protocol); } catch {} dalej({ cancel: !ok }); });
    // i tylko te zgody, których gra potrzebuje
    const ZGODY = new Set(['media', 'fullscreen', 'pointerLock', 'screen-wake-lock']); session.defaultSession.setPermissionRequestHandler((w, co, dalej) => dalej(ZGODY.has(co))); session.defaultSession.setPermissionCheckHandler((w, co) => ZGODY.has(co));
    otworz();
  });
  app.on('window-all-closed', () => app.quit());
}
