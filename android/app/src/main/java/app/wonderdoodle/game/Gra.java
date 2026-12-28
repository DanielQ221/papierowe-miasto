package app.wonderdoodle.game;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageInfo;
import android.graphics.Insets;
import android.net.ConnectivityManager;
import android.net.LinkProperties;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.RouteInfo;
import android.net.Uri;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.provider.MediaStore;
import android.view.DisplayCutout;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.net.DatagramSocket;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.Socket;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

/** Okno gry: cały ekran bez pasków, a w środku te same pliki, co na stronie, czytane z telefonu bez internetu. */
public class Gra extends Activity {
    // ta domena jest zarezerwowana dla plików w aplikacji, więc zapis gry ma stały adres
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START = "https://" + HOST + "/gra/index.html";
    private static final int WYBOR = 1;

    private WebView web;
    private ValueCallback<Uri[]> czeka;
    private long padla;
    private volatile String brzegi = "0,0,0,0";
    private final Siec siec = new Siec(this::doGry, new Wifi());
    private static final int FOLDER = 21, UTWORY = 22;
    private Muzyka muzyka;
    private final StringBuilder poczta = new StringBuilder();

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        muzyka = new Muzyka(this);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::wstecz);
        }
        pokaz();
        PackageInfo w = WebView.getCurrentWebViewPackage();
        if (w != null && w.versionName != null) {
            try {
                if (Integer.parseInt(w.versionName.split("\\.")[0]) < 105) Toast.makeText(this, R.string.stary, Toast.LENGTH_LONG).show();
            } catch (NumberFormatException ignored) { }
        }
    }

    private void pokaz() {
        FrameLayout tlo = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.papier));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100); // powiększone litery w telefonie nie psują układu, bo gra sama dobiera wielkość
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setSupportZoom(false);
        web.addJavascriptInterface(new Telefon(), "Telefon");
        web.setWebViewClient(new Pliki());
        web.setWebChromeClient(new Okna());
        tlo.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        tlo.setOnApplyWindowInsetsListener((v, i) -> {
            wciecie(i);
            // klawiatura zasłania dół, więc okno wpisywania ma się zmieścić nad nią
            v.setPadding(0, 0, 0, Build.VERSION.SDK_INT >= 30 ? i.getInsets(WindowInsets.Type.ime()).bottom : 0);
            return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : i.consumeSystemWindowInsets();
        });
        setContentView(tlo);
        calyEkran();
        siec.szukaj(false); siec.stop();
        web.loadUrl(START);
    }

    /** Miejsce zajęte przez aparat w ekranie, żeby żaden przycisk pod nim nie zniknął. */
    private void wciecie(WindowInsets i) {
        int l = 0, g = 0, p = 0, d = 0;
        if (Build.VERSION.SDK_INT >= 30) {
            Insets q = i.getInsets(WindowInsets.Type.displayCutout());
            l = q.left; g = q.top; p = q.right; d = q.bottom;
        } else if (Build.VERSION.SDK_INT >= 28) {
            DisplayCutout c = i.getDisplayCutout();
            if (c != null) { l = c.getSafeInsetLeft(); g = c.getSafeInsetTop(); p = c.getSafeInsetRight(); d = c.getSafeInsetBottom(); }
        }
        float k = getResources().getDisplayMetrics().density;
        String n = String.format(Locale.US, "%.1f,%.1f,%.1f,%.1f", g / k, p / k, d / k, l / k);
        if (!n.equals(brzegi)) { brzegi = n; web.evaluateJavascript("window.dopasuj&&dopasuj()", null); }
    }

    @SuppressWarnings("deprecation")
    private void calyEkran() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override public void onWindowFocusChanged(boolean jest) { super.onWindowFocusChanged(jest); if (jest) calyEkran(); }
    @Override protected void onPause() { if (web != null) web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); calyEkran(); }
    @Override protected void onDestroy() { siec.szukaj(false); siec.stop(); if (web != null) web.destroy(); super.onDestroy(); }

    // Wstecz najpierw zamyka okna w grze, a dopiero z menu wychodzi
    private void wstecz() {
        if (web == null) return;
        web.evaluateJavascript("!!(window.wstecz&&wstecz())", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }
    // od Androida 13 działa wywołanie zarejestrowane w onCreate, to jest dla starszych
    @android.annotation.SuppressLint("GestureBackNavigation")
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { wstecz(); }

    // wiadomości z sieci zbierają się w paczkę i razem trafiają do gry
    private void doGry(String typ, int kto, String tekst) {
        synchronized (poczta) {
            boolean pusta = poczta.length() == 0;
            if (poczta.length() > 2_000_000) return; // gra stoi: nie ma po co zbierać dalej
            poczta.append(pusta ? "[" : ",[").append(Siec.js(typ)).append(',').append(kto).append(',').append(Siec.js(tekst)).append(']');
            if (!pusta) return;
        }
        runOnUiThread(() -> {
            String p; synchronized (poczta) { p = poczta.toString(); poczta.setLength(0); }
            if (web != null && !p.isEmpty()) web.evaluateJavascript("window.siec&&siec([" + p + "])", null);
        });
    }

    /** Droga do Wi-Fi: gdy ta sieć nie ma internetu, telefon sam wybrałby komórkową i nie znalazłby gry obok. */
    private class Wifi implements Siec.Droga {
        private WifiManager.MulticastLock zamek;
        @SuppressWarnings("deprecation") private Network siec() {
            ConnectivityManager m = getSystemService(ConnectivityManager.class); if (m == null) return null;
            for (Network n : m.getAllNetworks()) { NetworkCapabilities c = m.getNetworkCapabilities(n); if (c != null && (c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) || c.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET))) return n; }
            return null;
        }
        @Override public void zwiaz(Socket s) throws IOException { Network n = siec(); if (n != null) n.bindSocket(s); }
        @Override public void zwiaz(DatagramSocket s) throws IOException { Network n = siec(); if (n != null) n.bindSocket(s); }
        @Override public List<InetAddress> bramy() {
            List<InetAddress> z = new ArrayList<>(); Network n = siec(); ConnectivityManager m = getSystemService(ConnectivityManager.class);
            LinkProperties l = n == null ? null : m.getLinkProperties(n); if (l != null) for (RouteInfo r : l.getRoutes()) if (r.getGateway() instanceof Inet4Address && !r.getGateway().isAnyLocalAddress()) z.add(r.getGateway());
            return z;
        }
        // bez tego oszczędzający telefon nie słyszy pytań „kto gra w okolicy”
        @Override public synchronized void sluchaj(boolean tak) {
            if (zamek == null) { if (!tak) return; WifiManager w = getApplicationContext().getSystemService(WifiManager.class); if (w == null) return; zamek = w.createMulticastLock("gra"); zamek.setReferenceCounted(false); }
            if (tak) zamek.acquire(); else if (zamek.isHeld()) zamek.release();
        }
    }

    /** To, o co gra może poprosić telefon. */
    private class Telefon {
        @JavascriptInterface public String brzegi() { return brzegi; }
        @JavascriptInterface public void siecZaloz(String kod, String imie, boolean dorosli) { siec.zaloz(kod, imie.replace('\n', ' '), dorosli); }
        @JavascriptInterface public void siecSzukaj(boolean tak) { siec.szukaj(tak); }
        @JavascriptInterface public void siecPolacz(String ip, int port, String kod) { siec.polacz(ip, port, kod); }
        @JavascriptInterface public void siecWyslij(int kto, String tekst) { siec.wyslij(kto, tekst); }
        @JavascriptInterface public void siecRozlacz(int kto) { siec.rozlacz(kto); }
        @JavascriptInterface public void siecIlu(int ile) { siec.ile(ile); }
        @JavascriptInterface public void siecStop() { siec.stop(); }
        @JavascriptInterface public void udostepnij(String tekst) {
            runOnUiThread(() -> { try { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, tekst), null)); } catch (ActivityNotFoundException ignored) { } });
        }
        @JavascriptInterface public String muzykaLista() { return muzyka.lista(); }
        @JavascriptInterface public void muzykaFolder() { runOnUiThread(() -> { try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION), FOLDER); } catch (ActivityNotFoundException ignored) { } }); }
        @JavascriptInterface public void muzykaPliki() { runOnUiThread(() -> { try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("audio/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION), UTWORY); } catch (ActivityNotFoundException ignored) { } }); }
        @JavascriptInterface public void obrot(boolean poziom) {
            runOnUiThread(() -> setRequestedOrientation(poziom ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT));
        }
    }

    private class Pliki extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            String p = u.getPath() == null ? "" : u.getPath().substring(1);
            try {
                if (p.startsWith("moja-muzyka/")) return new WebResourceResponse("audio/mpeg", null, muzyka.otworz(p.substring(12)));
                WebResourceResponse o = new WebResourceResponse(typ(p), tekst(p) ? "utf-8" : null, getAssets().open(p));
                o.setResponseHeaders(Collections.singletonMap("Cache-Control", "no-cache"));
                return o;
            } catch (IOException | RuntimeException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
        }
        // gra nie otwiera żadnych innych stron
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
        // gdy telefonowi zabraknie pamięci, gra wstaje od nowa z ostatniego zapisu
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            ((ViewGroup) v.getParent()).removeView(v); v.destroy();
            // dwa razy w ciągu pół minuty oznacza, że telefon nie daje rady: lepiej wyjść, niż próbować bez końca
            long teraz = SystemClock.elapsedRealtime();
            if (padla > 0 && teraz - padla < 30000) { web = null; finish(); } else { padla = teraz; pokaz(); }
            return true;
        }
    }

    private static boolean tekst(String p) { return p.endsWith(".html") || p.endsWith(".js") || p.endsWith(".css") || p.endsWith(".webmanifest") || p.endsWith(".txt"); }
    private static String typ(String p) {
        switch (p.substring(p.lastIndexOf('.') + 1)) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css"; // z innym typem telefon odrzuca wygląd
            case "mp3": return "audio/mpeg";
            case "webp": return "image/webp";
            case "png": return "image/png";
            case "jpg": return "image/jpeg";
            case "woff2": return "font/woff2";
            case "bin": return "application/octet-stream"; // dane miasta San Ventura
            case "webmanifest": return "application/manifest+json";
            default: return "text/plain";
        }
    }

    // zdjęcie rysunku: aparat albo galeria, bez żadnych uprawnień dla gry
    private class Okna extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> f, FileChooserParams p) {
            if (czeka != null) czeka.onReceiveValue(null);
            czeka = f;
            Zdjecia.plik(Gra.this).delete();
            Intent aparat = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, Zdjecia.ADRES)
                .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            aparat.setClipData(ClipData.newRawUri("", Zdjecia.ADRES));
            Intent galeria = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
            Intent razem = Intent.createChooser(galeria, getString(R.string.zdjecie)).putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[] { aparat });
            try { startActivityForResult(razem, WYBOR); return true; }
            catch (ActivityNotFoundException e) { czeka = null; return false; }
        }
    }

    @Override protected void onActivityResult(int kod, int wynik, Intent dane) {
        super.onActivityResult(kod, wynik, dane);
        if (kod == FOLDER || kod == UTWORY) {
            if (wynik == RESULT_OK && dane != null) { muzyka.wybrane(dane, kod == FOLDER); if (web != null) web.evaluateJavascript("window.mojaMuzyka&&mojaMuzyka()", null); }
            return;
        }
        if (kod != WYBOR || czeka == null) return;
        Uri u = null;
        if (wynik == RESULT_OK) u = dane != null && dane.getData() != null ? dane.getData() : Zdjecia.plik(this).length() > 0 ? Zdjecia.ADRES : null;
        czeka.onReceiveValue(u == null ? null : new Uri[] { u });
        czeka = null;
    }
}
