package app.wonderdoodle.game;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Gra telefon z telefonem w jednej sieci Wi-Fi albo przez hotspot, bez internetu.
 * Jeden telefon otwiera grę (TCP), reszta pyta o nią w okolicy (UDP) i łączy się z nim.
 * Ta klasa tylko nosi linijki tekstu; zasady gry i sprawdzanie danych są w net.js.
 * Nie używa niczego z Androida, dlatego da się ją sprawdzić na zwykłym komputerze.
 */
class Siec {
    interface Sluchacz { void zdarzenie(String typ, int kto, String tekst); }
    /** To, co zależy od telefonu: którędy wyjść do Wi-Fi, gdy internet idzie przez sieć komórkową. */
    interface Droga {
        void zwiaz(Socket s) throws IOException;
        void zwiaz(DatagramSocket s) throws IOException;
        List<InetAddress> bramy();
        void sluchaj(boolean tak);
    }

    static final int PORT = 47631, GRACZY = 11, LINIA = 90000;
    private static final String PYTAM = "LITTLECITY?1", JEST = "LITTLECITY!1";

    private final Sluchacz s;
    private final Droga d;
    private final Map<Integer, Rura> rury = new ConcurrentHashMap<>();
    private final AtomicInteger numer = new AtomicInteger();
    private volatile ServerSocket serwer;
    private volatile DatagramSocket dzwonek, pytania;
    private volatile String kod = "", imie = "";
    private volatile boolean d18;
    private volatile int ilu = 1;

    Siec(Sluchacz s, Droga d) { this.s = s; this.d = d; }

    private static void watek(String n, Runnable r) { Thread t = new Thread(r, "gra-" + n); t.setDaemon(true); t.start(); }
    private static void zamknij(java.io.Closeable c) { if (c != null) try { c.close(); } catch (IOException ignored) { } }

    // ---------- ten telefon prowadzi grę ----------
    void zaloz(String k, String i, boolean dorosli) {
        stop(); kod = k; imie = i; d18 = dorosli; ilu = 1;
        watek("start", () -> {
            ServerSocket g = null; DatagramSocket u = null;
            try {
                try { g = new ServerSocket(); g.setReuseAddress(true); g.bind(new InetSocketAddress(PORT)); }
                catch (IOException e) { zamknij(g); g = new ServerSocket(0); }
                u = new DatagramSocket(null); u.setReuseAddress(true); u.setBroadcast(true); u.bind(new InetSocketAddress(PORT));
                serwer = g; dzwonek = u; d.sluchaj(true);
                final ServerSocket sg = g; final DatagramSocket su = u;
                watek("dzwonek", () -> odpowiadaj(su, sg.getLocalPort()));
                s.zdarzenie("gotowe", -1, "");
                while (serwer == sg) {
                    Socket c = sg.accept();
                    if (rury.size() >= GRACZY + 4) { zamknij(c); continue; }
                    watek("gosc", () -> gosc(c));
                }
            } catch (IOException e) {
                boolean moj = g != null && serwer == g;
                zamknij(g); if (u != null) u.close();
                if (moj || serwer == null && g == null) s.zdarzenie("blad", -1, "siec");
            }
        });
    }

    // kto pyta o gry w okolicy, dostaje kod, imię i liczbę graczy
    private void odpowiadaj(DatagramSocket u, int port) {
        byte[] b = new byte[256];
        while (!u.isClosed()) {
            try {
                DatagramPacket p = new DatagramPacket(b, b.length); u.receive(p);
                if (!PYTAM.equals(new String(p.getData(), 0, p.getLength(), StandardCharsets.UTF_8))) continue;
                byte[] o = (JEST + "\n" + kod + "\n" + (d18 ? 1 : 0) + "\n" + port + "\n" + ilu + "\n" + imie).getBytes(StandardCharsets.UTF_8);
                u.send(new DatagramPacket(o, o.length, p.getAddress(), p.getPort()));
            } catch (IOException e) { if (u.isClosed()) return; pauza(200); }
        }
    }

    private void gosc(Socket c) {
        try {
            c.setTcpNoDelay(true); c.setSoTimeout(6000);
            InputStream in = new BufferedInputStream(c.getInputStream());
            String l = linia(in, 200); // najpierw kod, dopiero potem gra
            if (l == null || !l.equals("LITTLECITY 1 " + kod)) { zamknij(c); return; }
            c.setSoTimeout(20000);
            int i = numer.incrementAndGet(); Rura r = new Rura(i, c); rury.put(i, r); r.wyslij("ok");
            s.zdarzenie("nowy", i, ""); czytaj(r, in);
        } catch (IOException e) { zamknij(c); }
    }

    // ---------- ten telefon dołącza ----------
    void polacz(String ip, int port, String k) {
        stop();
        watek("lacze", () -> {
            Socket c = new Socket();
            try {
                try { d.zwiaz(c); } catch (IOException e) { zamknij(c); c = new Socket(); }
                try { c.connect(new InetSocketAddress(InetAddress.getByName(ip), port), 4000); }
                catch (IOException e) { zamknij(c); c = new Socket(); c.connect(new InetSocketAddress(InetAddress.getByName(ip), port), 4000); } // na przykład przez własny hotspot
                c.setTcpNoDelay(true); c.setSoTimeout(6000);
                Rura r = new Rura(0, c); r.wyslij("LITTLECITY 1 " + k);
                InputStream in = new BufferedInputStream(c.getInputStream());
                if (!"ok".equals(linia(in, 200))) throw new IOException("kod");
                c.setSoTimeout(20000); rury.put(0, r); s.zdarzenie("jest", 0, ""); czytaj(r, in);
            } catch (IOException e) { zamknij(c); s.zdarzenie("koniec", 0, ""); s.zdarzenie("blad", 0, "net"); }
        });
    }

    // ---------- szukanie gier w okolicy ----------
    void szukaj(boolean tak) {
        DatagramSocket st = pytania; pytania = null; if (st != null) st.close(); if (!tak) return;
        watek("szukam", () -> {
            DatagramSocket u;
            try { u = new DatagramSocket(); u.setBroadcast(true); u.setSoTimeout(250); } catch (IOException e) { return; }
            try { d.zwiaz(u); } catch (IOException ignored) { }
            pytania = u; byte[] q = PYTAM.getBytes(StandardCharsets.UTF_8), b = new byte[512];
            long nast = 0; int runda = 0; boolean ktos = false;
            while (pytania == u && !u.isClosed()) {
                if (System.nanoTime() > nast) {
                    nast = System.nanoTime() + 1_500_000_000L; runda++;
                    // niektóre routery gubią pytanie do wszystkich, więc po chwili pytamy każdy adres po kolei
                    for (InetAddress a : adresy(!ktos && runda % 4 == 3)) try { u.send(new DatagramPacket(q, q.length, a, PORT)); } catch (IOException | RuntimeException ignored) { }
                }
                try {
                    DatagramPacket p = new DatagramPacket(b, b.length); u.receive(p);
                    String[] o = new String(p.getData(), 0, p.getLength(), StandardCharsets.UTF_8).split("\n", 6);
                    if (o.length < 6 || !JEST.equals(o[0])) continue; ktos = true;
                    s.zdarzenie("gra", 0, "{\"kod\":" + js(o[1]) + ",\"d18\":" + ("1".equals(o[2]) ? 1 : 0) + ",\"port\":" + liczba(o[3]) + ",\"ile\":" + liczba(o[4]) + ",\"imie\":" + js(o[5]) + ",\"ip\":" + js(p.getAddress().getHostAddress()) + "}");
                } catch (IOException e) { /* cisza: pytamy dalej */ }
            }
            u.close();
        });
    }

    private Set<InetAddress> adresy(boolean kazdy) {
        Set<InetAddress> z = new LinkedHashSet<>(d.bramy());
        try {
            z.add(InetAddress.getByName("255.255.255.255"));
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!n.isUp()) continue;
                for (InterfaceAddress a : n.getInterfaceAddresses()) {
                    if (!(a.getAddress() instanceof java.net.Inet4Address)) continue;
                    if (a.getBroadcast() != null) z.add(a.getBroadcast());
                    if (n.isLoopback()) { z.add(a.getAddress()); continue; }
                    if (!kazdy || !a.getAddress().isSiteLocalAddress() || a.getNetworkPrefixLength() < 22) continue;
                    byte[] w = a.getAddress().getAddress();
                    for (int i = 1; i < 255; i++) { byte[] v = w.clone(); v[3] = (byte) i; if (v[3] != w[3]) z.add(InetAddress.getByAddress(v)); }
                }
            }
        } catch (IOException ignored) { }
        return z;
    }

    // ---------- rura: linijki w obie strony ----------
    private class Rura {
        final int i; final Socket c; final ArrayBlockingQueue<String> q = new ArrayBlockingQueue<>(400);
        Rura(int i, Socket c) {
            this.i = i; this.c = c;
            watek("pisze" + i, () -> {
                try {
                    OutputStream o = new BufferedOutputStream(c.getOutputStream(), 16384);
                    while (!c.isClosed()) {
                        String t = q.take(); if (t.isEmpty()) break;
                        do { o.write(t.getBytes(StandardCharsets.UTF_8)); o.write('\n'); t = q.poll(); } while (t != null && !t.isEmpty());
                        o.flush(); if (t != null) break;
                    }
                } catch (IOException | InterruptedException ignored) { }
                zamknij(c);
            });
        }
        // zator dłuższy niż kilkanaście sekund znaczy, że tamten telefon zniknął
        void wyslij(String t) { if (t.isEmpty() || t.indexOf('\n') >= 0) return; if (!q.offer(t)) zamknij(c); }
        void koniec() { if (!q.offer("")) zamknij(c); }
    }

    private void czytaj(Rura r, InputStream in) {
        try { String l; while ((l = linia(in, LINIA)) != null) s.zdarzenie("dane", r.i, l); } catch (IOException ignored) { }
        zamknij(r.c); r.q.offer(""); if (rury.remove(r.i, r)) s.zdarzenie("koniec", r.i, "");
    }

    private static String linia(InputStream in, int max) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream(256); int c;
        while ((c = in.read()) >= 0) { if (c == '\n') return new String(o.toByteArray(), StandardCharsets.UTF_8); if (o.size() >= max) throw new IOException("za długa"); o.write(c); }
        return null;
    }

    void wyslij(int i, String t) { Rura r = rury.get(i); if (r != null) r.wyslij(t); }
    void rozlacz(int i) { Rura r = rury.get(i); if (r != null) r.koniec(); }
    void ile(int n) { ilu = n; }
    boolean dziala() { return serwer != null || !rury.isEmpty() || pytania != null; }

    void stop() {
        ServerSocket g = serwer; serwer = null; zamknij(g);
        DatagramSocket u = dzwonek; dzwonek = null; if (u != null) u.close();
        for (Rura r : new ArrayList<>(rury.values())) if (rury.remove(r.i, r)) r.koniec();
        d.sluchaj(false);
    }

    private static void pauza(int ms) { try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } }
    private static int liczba(String t) { try { return Integer.parseInt(t.trim()); } catch (NumberFormatException e) { return 0; } }
    /** Tekst w cudzysłowie, bezpieczny w środku skryptu. */
    static String js(String t) {
        StringBuilder b = new StringBuilder(t.length() + 16).append('"');
        for (int i = 0; i < t.length(); i++) {
            char c = t.charAt(i);
            if (c == '"' || c == '\\') b.append('\\').append(c);
            else if (c < 32 || c == '<' || c == 0x2028 || c == 0x2029) b.append(String.format("\\u%04x", (int) c));
            else b.append(c);
        }
        return b.append('"').toString();
    }
}
